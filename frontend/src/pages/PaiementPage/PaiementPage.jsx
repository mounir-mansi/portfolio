import { Link, useParams, useSearchParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import usePageTitle from "../../utils/usePageTitle";
import useNoindex from "../../utils/useNoindex";
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF } from "../../utils/contactInfo";
import { PAIEMENT_LIENS } from "../../data/paiementLiens";
import "./PaiementPage.css";

// Pages de retour après un paiement Stripe (lien envoyé au client). Français seulement, jamais indexées.
// /paiement-reussi?type= : comptant (1re moitié par carte) | mensualites (SEPA, 24 mois) | maintenance (SEPA)
// /paiement-annule?f=formule&m=mode : le paiement n'a pas abouti (page fermée, retour arrière). Bouton « Réessayer » = lien Stripe permanent.
const CONTENUS = {
  comptant: {
    titre: "Paiement reçu, merci !",
    intro: "Votre première moitié est payée par carte et votre commande est confirmée. Stripe vous envoie le reçu par e-mail.",
    etapes: ["Je vous écris sous 24 h pour la suite : contenus, photos, logo."],
  },
  mensualites: {
    titre: "Compte bancaire enregistré, merci !",
    intro: "Votre mandat de prélèvement SEPA est enregistré. Le premier prélèvement arrive dans quelques jours (le délai bancaire est normal), puis chaque mois pendant 24 mois. Stripe vous envoie la confirmation par e-mail.",
    etapes: [
      "Je vous écris sous 24 h pour la suite : contenus, photos, logo.",
      "Hébergement et maintenance sont compris dans votre mensualité.",
    ],
  },
  maintenance: {
    titre: "Maintenance activée, merci !",
    intro: "Votre mandat de prélèvement SEPA est enregistré. Le premier mois est offert : le premier prélèvement n'a lieu qu'après 30 jours. Stripe vous envoie la confirmation par e-mail.",
    etapes: [
      "Une petite modification par mois est comprise.",
      "Écrivez-moi quand vous voulez la faire.",
    ],
  },
  annule: {
    titre: "Le paiement n'a pas abouti",
    intro: "Rien n'a été débité. Vous pouvez recommencer tout de suite avec le bouton ci-dessous.",
    etapes: [
      "Carte refusée, plafond atteint ou fonds insuffisants : essayez une autre carte, ou contactez votre banque.",
      "Validation de votre banque non terminée (code reçu par SMS ou application) : relancez le paiement et validez jusqu'au bout.",
      "Vous avez fermé la page ou fait retour sans payer : le bouton rouvre le paiement.",
      "Lien expiré ou introuvable : le bouton fonctionne toujours.",
    ],
  },
  defaut: {
    titre: "Merci, c'est enregistré !",
    intro: "Votre paiement ou votre mandat de prélèvement est bien enregistré. Stripe vous envoie la confirmation par e-mail.",
    etapes: ["Je vous écris sous 24 h pour la suite."],
  },
};

// Lien de reprise : formule (f) + mode (m) donnés par le lien de paiement d'origine
function lienReessayer(f, m) {
  const cle = f === "maintenance" || f === "modifs" ? `${f}_mensuel` : `${f}_${m}`;
  return Object.hasOwn(PAIEMENT_LIENS, cle) ? PAIEMENT_LIENS[cle] : null;
}

export default function PaiementPage({ annule = false }) {
  const { lang = "fr" } = useParams();
  const [params] = useSearchParams();
  const type = params.get("type");
  const c = annule ? CONTENUS.annule : Object.hasOwn(CONTENUS, type) ? CONTENUS[type] : CONTENUS.defaut;
  const reessayer = annule ? lienReessayer(params.get("f"), params.get("m")) : null;
  usePageTitle(annule ? "Paiement non abouti" : "Paiement enregistré");
  useNoindex();

  return (
    <Layout>
      <header className="page-head container paiement-head">
        <p className="paiement-coche" aria-hidden="true">{annule ? "!" : "✓"}</p>
        <h1 className="page-title">{c.titre}</h1>
        <p className="page-intro">{c.intro}</p>
      </header>

      <div className="page-body container paiement-body">
        <ul className="paiement-etapes">
          {c.etapes.map((e) => <li key={e}>{e}</li>)}
        </ul>
        <div className="paiement-actions">
          {annule ? (
            <>
              {reessayer ? (
                <a href={reessayer} className="btn-primary">Réessayer le paiement</a>
              ) : (
                <Link to={`/${lang}/contact`} className="btn-primary">Me demander un nouveau lien</Link>
              )}
              <a href={`mailto:${CONTACT_EMAIL}`} className="btn-outline">Me écrire</a>
            </>
          ) : (
            <Link to={`/${lang}`} className="btn-primary">Retour à l'accueil</Link>
          )}
        </div>
        <p className="paiement-contact">
          Une question ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ou <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE_DISPLAY}</a>.
        </p>
      </div>
    </Layout>
  );
}
