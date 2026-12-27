import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import Layout from "../../components/Layout/Layout";
import usePageTitle from "../../utils/usePageTitle";
import useNoindex from "../../utils/useNoindex";
import { apiFetch } from "../../utils/api";
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF } from "../../utils/contactInfo";
import { LEGAL, vatMention } from "../../data/legal";
import { STRIPE_PUBLISHABLE_KEY } from "../../data/stripePublic";
import "./PaiementCheckoutPage.css";

// Page /fr/paiement?c=… : le client autorise son prélèvement SEPA sans quitter mandev.fr (formulaire Stripe intégré, une seule colonne).
// Le lien « c » est fabriqué par Mounir (backend/scripts/lien-paiement.js) : il fixe la formule et l'email, le prix vient du serveur.
// Français seulement, jamais indexée. Le retour après paiement est la page /fr/paiement-reussi existante.

// « 1 176 € » : espaces insécables ordinaires (l'espace fine du français est presque invisible dans la police du site),
// donc jamais de « € » seul en début de ligne.
const prix = (n) => `${new Intl.NumberFormat("fr-FR", { useGrouping: "always" }).format(n).replace(/\u202f/g, "\u00a0")}\u00a0€`;

const INCLUS = [
  "Création du site, avec les retouches pendant la réalisation",
  "Hébergement sécurisé, sauvegardes et mises à jour",
  "Nom de domaine à votre nom",
  "Support par e-mail, réponse sous 48 h",
];

export default function PaiementCheckoutPage() {
  const { lang = "fr" } = useParams();
  const [params] = useSearchParams();
  const lien = params.get("c");
  const [etat, setEtat] = useState(lien ? "chargement" : "invalide"); // chargement | pret | deja | invalide | erreur
  const [session, setSession] = useState(null);
  const [message, setMessage] = useState("");
  const [stripe, setStripe] = useState(null);
  const lance = useRef(false);

  usePageTitle("Autoriser le prélèvement SEPA");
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
        <h1 className="page-title">Autoriser le prélèvement SEPA</h1>
        {etat === "pret" && (
          <p className="page-intro">
            Vous autorisez {LEGAL.brand} à prélever {prix(f.mensualite)} par mois pendant {f.mensualites}&nbsp;mois, soit {prix(f.total)} au total,
            conformément au contrat de votre formule.
          </p>
        )}
        {etat === "chargement" && <p className="page-intro" role="status">Préparation du paiement…</p>}
      </header>

      <div className="page-body container payer-body">
        {etat === "pret" && (
          <>
            <dl className="payer-recap">
              <div><dt>Formule</dt><dd>{f.nom}</dd></div>
              <div><dt>Durée</dt><dd>{f.mensualites}&nbsp;mois</dd></div>
              <div><dt>Mensualité</dt><dd className="payer-fort">{prix(f.mensualite)}<span>/&nbsp;mois</span></dd></div>
              <div className="payer-recap-total"><dt>Total</dt><dd className="payer-fort">{prix(f.total)}</dd></div>
            </dl>
            <p className="payer-note">Prix nets : {vatMention()}.</p>

            <section className="payer-bloc" aria-labelledby="payer-inclus">
              <h2 id="payer-inclus">Ce que comprend votre mensualité</h2>
              <ul>{INCLUS.map((i) => <li key={i}>{i}</li>)}</ul>
            </section>

            <div className="payer-checkout">
              <EmbeddedCheckoutProvider stripe={stripe} options={{ clientSecret: session.clientSecret }}>
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </div>

            <section className="payer-bloc" aria-labelledby="payer-sepa">
              <h2 id="payer-sepa">Prélèvement SEPA : vos droits</h2>
              <ul>
                <li>Vous êtes prévenu par e-mail jusqu'à 2&nbsp;jours avant chaque prélèvement.</li>
                <li>Vous pouvez demander à votre banque le remboursement d'un prélèvement autorisé pendant 8&nbsp;semaines.</li>
                <li>Les prélèvements s'arrêtent d'eux-mêmes après la {f.mensualites}ᵉ mensualité : aucune reconduction automatique.</li>
                <li>La référence unique de votre mandat vous est envoyée par Stripe, le prestataire de paiement, dès la validation.</li>
              </ul>
            </section>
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

        <footer className="payer-identite">
          <p>
            <strong>{LEGAL.brand}</strong> · {LEGAL.publisher}, {LEGAL.status.toLowerCase()} · SIRET {LEGAL.siret}<br />
            {LEGAL.address}
          </p>
          <p>
            <Link to={`/${lang}/cgv`}>Conditions générales de vente</Link> · <Link to={`/${lang}/confidentialite`}>Confidentialité</Link> · <Link to={`/${lang}/mentions-legales`}>Mentions légales</Link>
          </p>
          <p>Une question ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ou <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE_DISPLAY}</a>.</p>
        </footer>
      </div>
    </Layout>
  );
}
