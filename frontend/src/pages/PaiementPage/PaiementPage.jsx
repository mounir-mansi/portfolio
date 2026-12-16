import { Link, useParams, useSearchParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import usePageTitle from "../../utils/usePageTitle";
import useNoindex from "../../utils/useNoindex";
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF } from "../../utils/contactInfo";
import "./PaiementPage.css";

// Page de retour après un paiement Stripe (lien envoyé au client). Français seulement, jamais indexée.
// ?type= : comptant (1re moitié par carte) | solde (2e moitié, à la livraison) | mensualites (SEPA, 24 mois) | maintenance (SEPA)
// Route paiement-annule : le client a quitté la page de paiement sans payer.
const CONTENUS = {
  comptant: {
    titre: "Paiement reçu, merci !",
    intro: "Votre première moitié est payée par carte et votre commande est confirmée. Stripe vous envoie le reçu par e-mail.",
    etapes: [
      "Je vous écris sous 24 h pour la suite : contenus, photos, logo.",
      "La seconde moitié est à régler à la livraison du site : je vous envoie le lien à ce moment-là.",
    ],
  },
  solde: {
    titre: "Solde reçu, merci !",
    intro: "Votre paiement est complet. Stripe vous envoie le reçu par e-mail.",
    etapes: [
      "Je vous envoie les accès et les fichiers de votre site.",
      "Dites-moi ce qui vous plaît et ce que vous voulez changer.",
    ],
  },
  annule: {
    titre: "Paiement non terminé",
    intro: "Vous avez quitté la page de paiement : rien n'a été débité. Vous pouvez reprendre avec le lien que je vous ai envoyé, ou m'écrire si vous avez une question.",
    etapes: [
      "Le lien de paiement reste valable 24 h.",
      "Besoin d'un nouveau lien ? Dites-le-moi, je vous en renvoie un.",
    ],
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
  defaut: {
    titre: "Merci, c'est enregistré !",
    intro: "Votre paiement ou votre mandat de prélèvement est bien enregistré. Stripe vous envoie la confirmation par e-mail.",
    etapes: ["Je vous écris sous 24 h pour la suite."],
  },
};

export default function PaiementPage({ annule = false }) {
  const { lang = "fr" } = useParams();
  const [params] = useSearchParams();
  const type = params.get("type");
  const c = annule ? CONTENUS.annule : Object.hasOwn(CONTENUS, type) ? CONTENUS[type] : CONTENUS.defaut;
  usePageTitle(annule ? "Paiement non terminé" : "Paiement enregistré");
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
        <p className="paiement-contact">
          Une question ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ou <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE_DISPLAY}</a>.
        </p>
        <div className="paiement-actions">
          <Link to={`/${lang}`} className="btn-primary">Retour à l'accueil</Link>
        </div>
      </div>
    </Layout>
  );
}
