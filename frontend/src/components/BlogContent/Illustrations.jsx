// Illustrations dessinées pour les articles du blog, insérées par une ligne « {fiche-google} » ou « {carte-fidelite} ».
// Ce sont des schémas : aucun logo, aucune photo, aucun chiffre ni avis réel. « Votre commerce » est un nom de remplacement.

const trace = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" };

function Etoiles({ taille = 14 }) {
  return (
    <span className="fig-etoiles" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((n) => (
        <svg key={n} viewBox="0 0 24 24" width={taille} height={taille} fill="currentColor">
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

// Fiche Google schématique, aux couleurs de Google sur fond blanc : six repères numérotés, avec leur légende à côté
export function FicheGoogle() {
  return (
    <figure className="blog-fig blog-fiche" role="group" aria-label="Schéma d'une fiche Google complète, avec six repères">
      <div className="fiche" aria-hidden="true">
        <div className="fiche-tete">
          <div>
            <p className="fiche-nom">Votre commerce</p>
            <p className="fiche-sous"><Etoiles /> <span>Vos avis · Votre catégorie</span></p>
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
          <span>
            <svg viewBox="0 0 24 24" width="16" height="16" {...trace}><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5S9.4 5.9 12 3.5z" /></svg>
            Site web
          </span>
          <span>
            <svg viewBox="0 0 24 24" width="16" height="16" {...trace}><path d="M12 3.5 20.5 12 12 20.5 3.5 12z" /><path d="M8.8 14v-2.4c0-.9.7-1.6 1.6-1.6h4.1m0 0-1.8-1.8m1.8 1.8-1.8 1.8" /></svg>
            Itinéraire
          </span>
          <span>
            <svg viewBox="0 0 24 24" width="16" height="16" {...trace}><path d="M6.6 4h3l1.4 3.6-1.9 1.3a11 11 0 0 0 5 5l1.3-1.9 3.6 1.4v3c0 1-.8 1.8-1.8 1.8C10.6 18.2 5.8 13.4 4.8 5.8 4.8 4.8 5.6 4 6.6 4z" /></svg>
            Appeler
          </span>
          <Pastille n="3" />
        </div>

        <div className="fiche-ligne">
          <span className="fiche-icone"><svg viewBox="0 0 24 24" width="18" height="18" {...trace}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg></span>
          <p><span className="fiche-ouvert">Ouvert</span> · Ferme à 18:00</p>
          <Pastille n="4" />
        </div>

        <div className="fiche-ligne">
          <span className="fiche-icone"><svg viewBox="0 0 24 24" width="18" height="18" {...trace}><path d="M12 21s6.5-5.7 6.5-11A6.5 6.5 0 0 0 5.5 10c0 5.3 6.5 11 6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg></span>
          <p>Votre adresse · Votre téléphone</p>
          <Pastille n="5" />
        </div>

        <div className="fiche-ligne">
          <span className="fiche-icone"><svg viewBox="0 0 24 24" width="18" height="18" {...trace}><path d="M12 3.8l2.5 5.3 5.7.7-4.2 3.9 1.1 5.7L12 16.6 6.9 19.4 8 13.7 3.8 9.8l5.7-.7z" /></svg></span>
          <p><Etoiles taille={13} /> <span>Avis et réponses</span></p>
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

// Faux QR code : un motif fixe (toujours le même, serveur et navigateur) avec les trois repères d'angle
const N = 21;
const CELLULES_QR = (() => {
  const cellules = [];
  const dansRepere = (x, y, ox, oy) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
  const reperePlein = (x, y, ox, oy) => {
    const lx = x - ox;
    const ly = y - oy;
    const bord = lx === 0 || lx === 6 || ly === 0 || ly === 6;
    const centre = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4;
    return bord || centre;
  };
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let plein;
      if (dansRepere(x, y, 0, 0)) plein = reperePlein(x, y, 0, 0);
      else if (dansRepere(x, y, N - 7, 0)) plein = reperePlein(x, y, N - 7, 0);
      else if (dansRepere(x, y, 0, N - 7)) plein = reperePlein(x, y, 0, N - 7);
      else if ((x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9)) plein = false; // marge des repères
      else plein = Math.abs((x * 73856093) ^ (y * 19349663) ^ (x * y * 83492791)) % 7 < 3;
      if (plein) cellules.push([x, y]);
    }
  }
  return cellules;
})();

function FauxQr() {
  return (
    <svg className="cf-qr-dessin" viewBox={`0 0 ${N} ${N}`} shapeRendering="crispEdges" aria-hidden="true">
      {CELLULES_QR.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}
    </svg>
  );
}

const TAMPONS = 10;
const REMPLIS = 7;

// Carte de fidélité numérique à tampons, dans un téléphone, aux couleurs d'une boulangerie fictive, avec ce que voit le commerçant
export function CarteFidelite() {
  return (
    <figure className="blog-fig blog-carte" role="group" aria-label="Exemple de carte de fidélité numérique à tampons, affichée sur un téléphone">
      <div className="tel" aria-hidden="true">
        <div className="tel-ecran">
          <span className="tel-ilot" />
          <p className="tel-titre">Ma carte</p>

          <div className="cf">
            <div className="cf-marque">
              <span className="cf-logo">L</span>
              <div>
                <p className="cf-nom">Maison Lévain</p>
                <p className="cf-sous">Boulangerie artisanale</p>
              </div>
            </div>

            <ol className="cf-tampons">
              {Array.from({ length: TAMPONS }, (_, n) => {
                const dernier = n === TAMPONS - 1;
                const plein = n < REMPLIS;
                return (
                  <li key={n} className={`cf-tampon${plein ? " cf-tampon--plein" : ""}${dernier ? " cf-tampon--cadeau" : ""}`}>
                    {plein && <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="m6 12.5 4 4 8-9" /></svg>}
                    {dernier && (
                      <svg viewBox="0 0 24 24" width="18" height="18" {...trace}><path d="M4.5 10h15v9.5h-15zM3.5 7h17v3h-17zM12 7v12.5" /><path d="M12 7c-1.2-3-4.8-3.2-4.8-1.1C7.2 7 9 7 12 7zm0 0c1.2-3 4.8-3.2 4.8-1.1C16.8 7 15 7 12 7z" /></svg>
                    )}
                  </li>
                );
              })}
            </ol>

            <div className="cf-progres">
              <p><strong>{REMPLIS}</strong> / {TAMPONS}</p>
              <span className="cf-barre"><span style={{ width: `${(REMPLIS / TAMPONS) * 100}%` }} /></span>
            </div>
            <p className="cf-reste">Plus que {TAMPONS - REMPLIS} tampons : une viennoiserie offerte</p>
          </div>

          <div className="cf-qr">
            <FauxQr />
            <p>Présentez ce code en caisse pour recevoir votre tampon</p>
          </div>
          <span className="tel-barre" />
        </div>
      </div>

      <div className="carte-legende">
        <p className="carte-couleurs">
          <span className="cf-pastilles"><i /><i /><i /></span>
          Aux couleurs et au logo de votre commerce
        </p>
        <p className="carte-legende-titre">Ce que vous voyez, côté commerce</p>
        <ul>
          <li>Vos clients et leurs visites, dans une base de données.</li>
          <li>Des statistiques de fréquentation et de récompenses distribuées.</li>
          <li>Des campagnes d'offres par e-mail ou WhatsApp.</li>
        </ul>
      </div>
      <figcaption>Exemple de carte à tampons, aux couleurs d'une boulangerie.</figcaption>
    </figure>
  );
}
