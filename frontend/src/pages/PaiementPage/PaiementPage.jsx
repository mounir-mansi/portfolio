import { Link, useParams, useSearchParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import usePageTitle from "../../utils/usePageTitle";
import useNoindex from "../../utils/useNoindex";
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF } from "../../utils/contactInfo";
import "./PaiementPage.css";

// Page de retour après un paiement Stripe (lien envoyé au client). Français seulement, jamais indexée.
// ?type= : comptant (carte, 2 fois) | mensualites (prélèvement SEPA, 24 mois) | maintenance (prélèvement SEPA)
const CONTENUS = {
  comptant: {
    titre: "Paiement reçu, merci !",
    intro: "Votre première part est payée par carte. La seconde sera prélevée automatiquement un mois plus tard. Stripe vous envoie le reçu par e-mail.",
    etapes: [
      "Je vous écris sous 24 h pour la suite : contenus, photos, logo.",
      "Votre site est livré une fois les deux parts payées.",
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

export default function PaiementPage() {
  const { lang = "fr" } = useParams();
  const [params] = useSearchParams();
  const type = params.get("type");
  const c = Object.hasOwn(CONTENUS, type) ? CONTENUS[type] : CONTENUS.defaut;
  usePageTitle("Paiement enregistré");
  useNoindex();

  return (
    <Layout>
      <header className="page-head container paiement-head">
        <p className="paiement-coche" aria-hidden="true">✓</p>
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
