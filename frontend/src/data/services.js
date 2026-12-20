// Page « Services » (/fr/services) : les prestations autour du site. Les textes et les prix sont dans fr.json (services_page).
// Chaque id sert d'ancre dans la page (#maintenance…) et de clé dans services_page.items.
// `page` : adresse de la page dédiée au service (voir SERVICE_PAGES), quand elle existe.
export const SERVICES = [
  { id: "maintenance", page: "maintenance-site-internet" },
  { id: "refonte", page: "refonte-site-internet" },
  { id: "contenu" },
  { id: "domaine-email" },
  { id: "seo-local", page: "referencement-local" },
];

export const SERVICES_SLUG = "services";

// Page « Offres » (/fr/offres) : le simulateur de prix (pages choisies, comptant ou 24 mensualités, options)
export const OFFRES_SLUG = "offres";

// Pages dédiées à un service (/fr/<slug>). Les textes sont dans fr.json (service_pages.<key>).
// multilang : page traduite dans les 4 langues (les autres ne le sont qu'en français).
// groupe : colonne du menu et du pied de page : « site » (créer mon site), « fonction » (fonctions sur mesure),
// « option » (options du site), « apres » (après la mise en ligne), « hub » (la page qui liste toutes les fonctions).
export const SERVICE_PAGES = [
  { slug: "site-1-page", key: "site1", groupe: "site" },
  { slug: "site-3-pages", key: "site3", groupe: "site" },
  { slug: "site-5-pages", key: "site5", groupe: "site" },
  { slug: "formule-24-mois", key: "formule24", groupe: "site" },
  { slug: "domaine-a-votre-nom", key: "domaine", groupe: "site" },
  { slug: "reservation-en-ligne", key: "reservation", groupe: "fonction" },
  { slug: "prise-de-rendez-vous-en-ligne", key: "rendezvous", groupe: "fonction" },
  { slug: "paiement-reservation-en-ligne", key: "paiementrdv", groupe: "fonction" },
  { slug: "commande-a-retirer", key: "commande", groupe: "fonction" },
  { slug: "commande-avec-paiement-en-ligne", key: "paiement", groupe: "fonction" },
  { slug: "avis-clients-site-internet", key: "avis", groupe: "fonction" },
  { slug: "demande-de-devis-en-ligne", key: "devis", groupe: "fonction" },
  { slug: "fidelite-clients", key: "fidelite", groupe: "fonction" },
  { slug: "panel-admin", key: "paneladmin", groupe: "option" },
  { slug: "pack-blog", key: "packblog", groupe: "option" },
  { slug: "modifications-de-site", key: "modifications", groupe: "option" },
  { slug: "emails-professionnels", key: "emailspro", groupe: "option" },
  { slug: "maintenance-site-internet", key: "maintenance", groupe: "apres" },
  { slug: "refonte-site-internet", key: "refonte", groupe: "apres" },
  { slug: "referencement-local", key: "referencement", groupe: "apres" },
  { slug: "fonctions-sur-mesure", key: "fonctions", groupe: "hub", multilang: true },
];

// Pages d'un groupe, dans l'ordre de SERVICE_PAGES
export const pagesDuGroupe = (groupe) => SERVICE_PAGES.filter((p) => p.groupe === groupe);

// Page « Aller plus loin » liée depuis /fr/services
export const FONCTIONS_PAGE = "fonctions-sur-mesure";

// Grille de prix du simulateur et des pages (une seule source, comme dans les textes : Site 1 page + Contact dès 390 €, Site 3 pages dès 490 €, 5 pages et plus dès 990 €).
export const TARIFS = {
  base2: 390, // comptant, formule d'entrée : Accueil (une page en 6 sections) + Contact avec formulaire (décidé le 15/12/2026)
  base3: 490, // comptant, 3 pages
  page4: 640, // comptant, 4 pages
  base5: 990, // comptant, 5 pages, panel admin inclus
  pageEnPlus: 150, // comptant, chaque page supplémentaire
  adminComptant: 190, // panel admin sur 3 ou 4 pages
  blog: 190, // pack blog, paiement unique
  emailsPro: 90, // mise en place des emails pro, paiement unique
  maintenance: 19, // par mois, en comptant (1er mois offert) ; comprise dans la mensualité en 24 mois. Une petite modification par mois incluse.
  mensuel2: 39, // 24 mois, formule d'entrée (Accueil + Contact), maintenance comprise
  mensuel3: 49, // 24 mois, 3 pages, maintenance comprise
  mensuel4: 55, // 24 mois, 4 pages
  mensuel5: 69, // 24 mois, 5 pages, panel admin inclus
  mensuelPageEnPlus: 6, // 24 mois, chaque page au-delà de 5
  adminMensuel: 10, // panel admin sur 3 ou 4 pages, par mois pendant 24 mois
  mois: 24,
};

// Prix d'une configuration : nombre de pages (Accueil et Contact comptés), panel admin demandé, options.
// Renvoie { comptant, mensuel, total24, adminInclus } ; les options uniques (blog, emails pro) se paient en une fois dans les deux formules.
export function prixSite({ pages, admin = false, blog = false, emailsPro = false }) {
  const n = Math.max(2, Math.floor(pages));
  const adminInclus = n >= 5;
  // Le pack blog se publie depuis le panel admin : sur 3 ou 4 pages, choisir le blog ajoute donc le panel admin
  const adminImpose = blog && !adminInclus;
  const avecAdmin = adminInclus || admin || adminImpose;
  let comptant;
  let mensuel;
  if (n <= 2) {
    comptant = TARIFS.base2;
    mensuel = TARIFS.mensuel2;
  } else if (n === 3) {
    comptant = TARIFS.base3;
    mensuel = TARIFS.mensuel3;
  } else if (n === 4) {
    comptant = TARIFS.page4;
    mensuel = TARIFS.mensuel4;
  } else {
    comptant = TARIFS.base5 + (n - 5) * TARIFS.pageEnPlus;
    mensuel = TARIFS.mensuel5 + (n - 5) * TARIFS.mensuelPageEnPlus;
  }
  if (!adminInclus && avecAdmin) {
    comptant += TARIFS.adminComptant;
    mensuel += TARIFS.adminMensuel;
  }
  const uniques = (blog ? TARIFS.blog : 0) + (emailsPro ? TARIFS.emailsPro : 0);
  return {
    pages: n,
    adminInclus,
    adminImpose,
    comptant,
    mensuel,
    uniques,
    total24: mensuel * TARIFS.mois + uniques,
    comptantTotal: comptant + uniques,
  };
}
