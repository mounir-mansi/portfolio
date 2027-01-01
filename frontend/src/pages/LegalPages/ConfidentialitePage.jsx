import LegalPage from "./LegalPage";
import { LEGAL } from "../../data/legal";

export default function ConfidentialitePage() {
  return (
    <LegalPage titleKey="legal.privacy" updated="15 décembre 2026" noindex>
      <h2>Responsable du traitement</h2>
      <p>
        Le responsable du traitement des données personnelles collectées sur ce site est{" "}
        <strong>{LEGAL.publisher}</strong>, exerçant sous le nom {LEGAL.brand} ({LEGAL.status}, SIREN {LEGAL.siren}).
        Contact : <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.
      </p>

      <h2>Données collectées</h2>
      <ul>
        <li>
          <strong>Demande de maquette gratuite :</strong> nom, nom du commerce, numéro de téléphone, activité et, si
          vous le souhaitez, adresse email. Vous pouvez ensuite préciser, de façon facultative, les pages souhaitées,
          votre style (fond clair ou sombre, couleurs), l'échéance et un créneau de rappel. Vous pouvez aussi importer, de
          façon facultative, votre menu ou votre carte (PDF ou photos) et votre logo : ces fichiers sont stockés
          dans un espace privé, accessibles uniquement par moi, et supprimés avec votre demande.
        </li>
        <li>
          <strong>Formulaire de contact :</strong> nom, adresse email et message.
        </li>
        <li>
          <strong>Dépôt d'un avis :</strong> prénom, nom, note, texte de l'avis, métier ou commerce et adresse email
          (ces deux derniers facultatifs). Seuls votre prénom, l'initiale de votre nom, votre métier, la note, votre avis
          et sa date sont publiés. Votre nom complet et votre email ne sont jamais affichés.
        </li>
        <li>
          <strong>Formulaires de mes publicités Instagram et Facebook :</strong> si vous répondez à l'un de ces
          formulaires, les informations qu'il demande (par exemple votre nom, votre numéro de téléphone, votre adresse
          email et vos réponses) me sont transmises par Meta. Elles ne servent qu'à répondre à votre demande.
        </li>
        <li>
          <strong>Échanges directs</strong> (téléphone, WhatsApp, email) : les informations que vous choisissez de
          me transmettre.
        </li>
        <li>
          <strong>Données techniques :</strong> comme tout serveur web, le serveur enregistre l'adresse IP, la date et
          la page demandée, pour assurer la sécurité et le bon fonctionnement du site.
        </li>
      </ul>

      <h2>Pourquoi ces données sont utilisées</h2>
      <ul>
        <li>
          Répondre à votre demande, vous rappeler, vous envoyer la maquette ou un devis, ou réaliser l'audit demandé
          (mesures précontractuelles).
        </li>
        <li>Assurer le suivi de la relation commerciale et des prestations (exécution du contrat).</li>
        <li>Publier votre avis, après relecture, avec votre consentement (case cochée sur le formulaire).</li>
        <li>Protéger le site contre les abus et les intrusions (intérêt légitime).</li>
      </ul>
      <p>Vos données ne sont ni vendues ni utilisées à des fins publicitaires.</p>

      <h2>Qui y a accès</h2>
      <p>
        Moi-même, ainsi que des prestataires techniques strictement nécessaires au fonctionnement du site :
      </p>
      <ul>
        <li>{LEGAL.host.name} : hébergement du site et de la base de données ;</li>
        <li>Cloudflare : réseau de diffusion et stockage des images ;</li>
        <li>Resend : envoi des notifications par email lorsqu'un formulaire est soumis ;</li>
        <li>
          Meta Platforms Ireland Limited : affichage de mes publicités sur Instagram et Facebook et transmission des
          formulaires que vous y remplissez. Meta traite aussi vos données pour son propre compte, selon sa{" "}
          <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer">
            politique de confidentialité
          </a>
          .
        </li>
      </ul>
      <p>
        Certains de ces prestataires sont établis hors de l'Union européenne. Les transferts sont encadrés par les
        garanties prévues par le RGPD (par exemple les clauses contractuelles types).
      </p>

      <h2>Durée de conservation</h2>
      <ul>
        <li>Demandes restées sans suite : 3 ans à compter du dernier contact.</li>
        <li>
          Demandes reçues par un formulaire Instagram ou Facebook : Meta les conserve selon sa propre politique ; je les
          enregistre pour les traiter, puis la durée ci-dessus s'applique.
        </li>
        <li>
          Clients : pendant la durée de la relation contractuelle, puis pendant les durées légales de conservation des
          documents comptables.
        </li>
        <li>Avis : tant que vous n'en demandez pas le retrait ou la suppression.</li>
      </ul>

      <h2>Vos droits</h2>
      <p>
        Vous pouvez demander l'accès à vos données, leur rectification, leur effacement, la limitation ou l'opposition à
        leur traitement, ainsi que leur portabilité. Écrivez-moi à{" "}
        <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> : je réponds dans un délai d'un mois. Si vous estimez que
        vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL (
        <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer">www.cnil.fr</a>).
      </p>

      <h2>Cookies et traceurs</h2>
      <p>
        Ce site n'utilise ni cookie publicitaire ni outil de mesure d'audience. Un cookie technique de connexion est
        utilisé uniquement pour l'espace d'administration, qui n'est pas destiné aux visiteurs. Mes publicités
        Instagram et Facebook sont gérées par Meta, qui applique ses propres règles : ce site ne dépose aucun traceur
        de Meta.
      </p>
      <p>
        Pendant que vous remplissez le formulaire de contact, un brouillon de votre message peut être conservé
        temporairement dans le stockage de votre navigateur, jusqu'à la fermeture de l'onglet. Il n'est pas transmis
        tant que vous n'envoyez pas le formulaire.
      </p>
      <p>
        Les polices et les icônes du site sont hébergées sur le site lui-même : aucun serveur tiers n'est contacté pour
        l'afficher, et votre adresse IP ne leur est donc pas transmise.
      </p>
    </LegalPage>
  );
}
