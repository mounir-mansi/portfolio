import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import Layout from "../../components/Layout/Layout";
import usePageTitle from "../../utils/usePageTitle";
import useNoindex from "../../utils/useNoindex";
import { apiFetch } from "../../utils/api";
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF } from "../../utils/contactInfo";
import { STRIPE_PUBLISHABLE_KEY } from "../../data/stripePublic";
import "./PaiementCheckoutPage.css";

// Page /fr/paiement?c=… : le client autorise son prélèvement SEPA sans quitter mandev.fr (formulaire Stripe intégré, une seule colonne).
// Le lien « c » est fabriqué par Mounir (backend/scripts/lien-paiement.js) : il fixe la formule et l'email, le prix vient du serveur.
// Français seulement, jamais indexée. Le retour après paiement est la page /fr/paiement-reussi existante.
// « 1 176 € » : espace insécable ordinaire (l'espace fine du français est presque invisible dans la police du site)
const prix = (n) => `${new Intl.NumberFormat("fr-FR", { useGrouping: "always" }).format(n).replace(/\u202f/g, "\u00a0")} €`;

export default function PaiementCheckoutPage() {
  const [params] = useSearchParams();
  const lien = params.get("c");
  const [etat, setEtat] = useState(lien ? "chargement" : "invalide"); // chargement | pret | deja | invalide | erreur
  const [session, setSession] = useState(null);
  const [message, setMessage] = useState("");
  const [stripe, setStripe] = useState(null);
  const lance = useRef(false);

  usePageTitle("Autoriser le prélèvement");
  useNoindex();

  useEffect(() => {
    // Un seul appel par ouverture de la page (le mode strict de React rejoue les effets en développement)
    if (!lien || lance.current) return;
    lance.current = true;
    (async () => {
      try {
        const res = await apiFetch("/api/paiement/session", { method: "POST", body: JSON.stringify({ c: lien }) });
        const data = await res.json().catch(() => ({}));
        if (res.status === 409 && data.dejaUtilise) {
          // Lien déjà utilisé : l'autorisation est enregistrée, ce n'est pas une erreur
          setMessage(data.error);
          setEtat("deja");
          return;
        }
        if (!res.ok || !data.clientSecret) {
          setMessage(data.error || "Le paiement n'a pas pu démarrer.");
          setEtat(res.status === 400 ? "invalide" : "erreur");
          return;
        }
        setStripe(loadStripe(STRIPE_PUBLISHABLE_KEY));
        setSession(data);
        setEtat("pret");
      } catch {
        setMessage("Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.");
        setEtat("erreur");
      }
    })();
  }, [lien]);

  const f = session && session.formule;

  return (
    <Layout>
      <header className="page-head container payer-head">
        <p className="eyebrow">Paiement sécurisé</p>
        <h1 className="page-title">Autoriser votre prélèvement</h1>
        {etat === "pret" && (
          <p className="page-intro">
            Vous autorisez ManDev Web à prélever {prix(f.mensualite)} par mois pendant {f.mensualites} mois sur votre compte bancaire.
          </p>
        )}
        {etat === "chargement" && <p className="page-intro" role="status">Préparation du paiement…</p>}
      </header>

      <div className="page-body container payer-body">
        {etat === "pret" && (
          <>
            <dl className="payer-recap">
              <div><dt>Formule</dt><dd>{f.nom}</dd></div>
              <div><dt>Mensualité</dt><dd>{prix(f.mensualite)}</dd></div>
              <div><dt>Durée</dt><dd>{f.mensualites} mois</dd></div>
              <div><dt>Total</dt><dd>{prix(f.total)}</dd></div>
            </dl>
            <p className="payer-note">Hébergement et maintenance compris. TVA non applicable, art. 293 B du CGI.</p>
            <div className="payer-checkout">
              <EmbeddedCheckoutProvider stripe={stripe} options={{ clientSecret: session.clientSecret }}>
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </div>
          </>
        )}

        {etat === "deja" && (
          <div className="payer-deja" role="status">
            <p className="payer-deja-coche" aria-hidden="true">✓</p>
            <p>{message}</p>
          </div>
        )}

        {(etat === "invalide" || etat === "erreur") && (
          <div className="payer-erreur" role="alert">
            <p>{etat === "invalide" ? (message || "Ce lien de paiement est invalide ou a expiré.") : message}</p>
            <p>Écrivez-moi, je vous renvoie un lien : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ou <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE_DISPLAY}</a>.</p>
          </div>
        )}

        <p className="payer-contact">
          Une question ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ou <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE_DISPLAY}</a>.
        </p>
      </div>
    </Layout>
  );
}
