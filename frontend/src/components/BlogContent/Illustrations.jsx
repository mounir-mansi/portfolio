// Illustrations dessinées pour les articles du blog : même fond sombre et même vert que le site, aucune image de tiers.
// Elles sont insérées par une ligne « {fiche-google} » ou « {carte-fidelite} » dans le texte de l'article.
// Ce sont des schémas : « Votre commerce » est un nom de remplacement, aucun chiffre ni avis réel n'est montré.

const trace = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" };

function Etoiles() {
  return (
    <span className="fig-etoiles" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((n) => (
        <svg key={n} viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
          <path d="m12 2.8 2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.6 6.4 19.8l1.3-6.2L3 9.3l6.3-.7z" />
        </svg>
      ))}
    </span>
  );
}

const Pastille = ({ n }) => <span className="fiche-badge" aria-hidden="true">{n}</span>;

const LEGENDE_FICHE = [
  ["Nom et catégorie", "le vrai nom de votre commerce et la bonne catégorie principale."],
  ["Photos réelles", "devanture, intérieur, équipe, réalisations."],
  ["Boutons utiles", "site web, itinéraire, appel : le client agit en un geste."],
  ["Horaires à jour", "y compris les jours fériés et les fermetures exceptionnelles."],
  ["Nom, adresse, téléphone", "écrits de la même façon que sur votre site."],
  ["Avis", "avec une réponse à chacun."],
];

// Fiche Google schématique : six repères numérotés, avec leur légende à côté
export function FicheGoogle() {
  return (
    <figure className="blog-fig blog-fiche" role="group" aria-label="Schéma d'une fiche Google complète, avec six repères">
      <div className="fiche" aria-hidden="true">
        <div className="fiche-tete">
          <div>
            <p className="fiche-nom">Votre commerce</p>
            <p className="fiche-sous"><Etoiles /> Vos avis · Votre catégorie</p>
          </div>
          <Pastille n="1" />
        </div>

        <div className="fiche-photos">
          <span className="fiche-photo">
            <svg viewBox="0 0 24 24" width="26" height="26" {...trace}><path d="M4 8.5h3l1.5-2h7l1.5 2h3V19H4z" /><circle cx="12" cy="13.5" r="3.2" /></svg>
          </span>
          <span className="fiche-photo">
            <svg viewBox="0 0 24 24" width="26" height="26" {...trace}><path d="M4 8.5h3l1.5-2h7l1.5 2h3V19H4z" /><circle cx="12" cy="13.5" r="3.2" /></svg>
          </span>
          <Pastille n="2" />
        </div>

        <div className="fiche-actions">
          <span>Site web</span><span>Itinéraire</span><span>Appeler</span>
          <Pastille n="3" />
        </div>

        <div className="fiche-ligne">
          <svg viewBox="0 0 24 24" width="20" height="20" {...trace}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
          <p><span className="fiche-ouvert">Ouvert</span> · Ferme à 18:00</p>
          <Pastille n="4" />
        </div>

        <div className="fiche-ligne">
          <svg viewBox="0 0 24 24" width="20" height="20" {...trace}><path d="M12 21s6.5-5.7 6.5-11A6.5 6.5 0 0 0 5.5 10c0 5.3 6.5 11 6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>
          <p>Votre adresse · Votre téléphone</p>
          <Pastille n="5" />
        </div>

        <div className="fiche-ligne">
          <svg viewBox="0 0 24 24" width="20" height="20" {...trace}><path d="M4 5.5h16v10.5H9.5L5.5 20v-4H4z" /></svg>
          <p><Etoiles /> Vos avis, avec réponses</p>
          <Pastille n="6" />
        </div>
      </div>

      <ol className="fiche-legende">
        {LEGENDE_FICHE.map(([titre, texte], i) => (
          <li key={titre}>
            <span className="fiche-badge" aria-hidden="true">{i + 1}</span>
            <span><strong>{titre}</strong> : {texte}</span>
          </li>
        ))}
      </ol>
      <figcaption>Une fiche Google complète : les six points à vérifier.</figcaption>
    </figure>
  );
}

const TAMPONS = 10;
const REMPLIS = 7;

// Carte de fidélité numérique à tampons, sur un téléphone, avec ce que voit le commerçant
export function CarteFidelite() {
  return (
    <figure className="blog-fig blog-carte" role="group" aria-label="Exemple de carte de fidélité numérique à tampons, affichée sur un téléphone">
      <div className="telephone" aria-hidden="true">
        <div className="carte">
          <div className="carte-tete">
            <span className="carte-logo">V</span>
            <div>
              <p className="carte-nom">Votre commerce</p>
              <p className="carte-sous">Carte de fidélité</p>
            </div>
          </div>
          <ol className="tampons">
            {Array.from({ length: TAMPONS }, (_, n) => (
              <li key={n} className={n < REMPLIS ? "tampon tampon--plein" : "tampon"}>
                {n < REMPLIS && (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m6 12.5 4 4 8-9" /></svg>
                )}
              </li>
            ))}
          </ol>
          <p className="carte-reste">Plus que {TAMPONS - REMPLIS} tampons pour votre récompense</p>
        </div>
      </div>

      <div className="carte-legende">
        <p className="carte-legende-titre">Ce que vous voyez, côté commerce</p>
        <ul>
          <li>Vos clients et leurs visites, dans une base de données.</li>
          <li>Des statistiques de fréquentation et de récompenses distribuées.</li>
          <li>Des campagnes d'offres par e-mail ou WhatsApp.</li>
        </ul>
      </div>
      <figcaption>Exemple de carte à tampons, aux couleurs du commerce.</figcaption>
    </figure>
  );
}
