// Pages « Site internet pour [métier] ». Chaque métier a son adresse (/fr/<slug>) et ses textes dans fr.json (metiers.<key>).
// Pour en ajouter un : une entrée ici, un bloc metiers.<key> dans fr.json, puis `npm run sitemap`.
// Chemin (sans extension) des fichiers générés par scripts/enregistrer-demos.mjs : /demos/<sous-domaine>.webp (affiche) et .webm (vidéo)
export const demoMedia = (m) => `/demos/${new URL(m.demo.url).hostname.split(".")[0]}`;

// Les métiers demandés, dans l'ordre des clés (ex. metiersParCle(["restaurant", "barbier"]))
export const metiersParCle = (cles) => cles.map((cle) => METIERS.find((m) => m.key === cle));

export const METIERS = [
  {
    slug: "site-pizzeria",
    key: "pizzeria",
    // Site de démonstration montré sur la page (voir public/ pour l'image)
    demo: { name: "Il Subito", url: "https://ilsubito.mandev.fr", image: "/main-ilsubito.webp" },
  },
  {
    slug: "site-coiffeur-barbier",
    key: "barbier",
    demo: { name: "Le Cercle Barbier", url: "https://cerclebarbier.mandev.fr", image: "/main-cerclebarbier.webp" },
  },
  {
    slug: "site-restaurant",
    key: "restaurant",
    demo: { name: "Maison Camille", url: "https://restaurant.mandev.fr", image: "/main-restaurant.webp" },
  },
  {
    slug: "site-boulangerie-patisserie",
    key: "boulangerie",
    demo: { name: "Maison Lévain", url: "https://boulangerie.mandev.fr", image: "/main-boulangerie.webp" },
  },
  {
    slug: "site-artisan-batiment",
    key: "artisan",
    demo: { name: "Garonne Plomberie Chauffage", url: "https://plombier.mandev.fr", image: "/main-plombier.webp" },
  },
  {
    slug: "site-garage",
    key: "garage",
    demo: { name: "Garage du Canal", url: "https://garage.mandev.fr", image: "/main-garage.webp" },
  },
  // Pages métier « v2 » : français seulement (frSeul), démo montrée juste après le hero (demoApresHero), textes riches (sections, faq étendue).
  // Elles sont mises en ligne deux par semaine : une page absente de cette liste n'existe pas encore, et les liens vers elle sont masqués (voir lienPublie).
  {
    slug: "site-coach-sportif",
    key: "coach",
    v2: true,
    frSeul: true,
    demoApresHero: true,
    demo: { name: "Studio Cadence", url: "https://coach.mandev.fr", image: "/main-coach.webp" },
  },
  {
    slug: "site-auto-ecole",
    key: "autoecole",
    v2: true,
    frSeul: true,
    demoApresHero: true,
    demo: { name: "Auto-école Boussole", url: "https://auto-ecole.mandev.fr", image: "/main-autoecole.webp" },
  },
  {
    slug: "site-institut-de-beaute",
    key: "institut",
    v2: true,
    frSeul: true,
    demoApresHero: true,
    demo: { name: "Institut Camélia", url: "https://institut.mandev.fr", image: "/main-institut.webp" },
  },
  {
    slug: "site-massage-spa",
    key: "massage",
    v2: true,
    frSeul: true,
    demoApresHero: true,
    demo: { name: "Maison Ambre", url: "https://massage.mandev.fr", image: "/main-massage.webp" },
  },
  {
    slug: "site-yoga-pilates",
    key: "yoga",
    v2: true,
    frSeul: true,
    demoApresHero: true,
    demo: { name: "Prana Studio", url: "https://yoga.mandev.fr", image: "/main-yoga.webp" },
  },
  {
    slug: "site-onglerie-cils",
    key: "onglerie",
    v2: true,
    frSeul: true,
    demoApresHero: true,
    demo: { name: "L'Atelier", url: "https://onglerie.mandev.fr", image: "/main-onglerie.webp" },
  },
  // Pages par ville (champ `ville`) : listées à part dans le pied de page, avec un lien vers les autres villes.
  // Elles reprennent la démo d'un métier déjà présent plus haut : DemoStrip écarte les doublons.
  {
    slug: "creation-site-internet-toulouse",
    key: "toulouse",
    ville: "Toulouse",
    demo: { name: "Le Cercle Barbier", url: "https://cerclebarbier.mandev.fr", image: "/main-cerclebarbier.webp" },
  },
  {
    slug: "creation-site-internet-muret",
    key: "muret",
    ville: "Muret",
    demo: { name: "Garage du Canal", url: "https://garage.mandev.fr", image: "/main-garage.webp" },
  },
  {
    slug: "creation-site-internet-colomiers",
    key: "colomiers",
    ville: "Colomiers",
    demo: { name: "Maison Lévain", url: "https://boulangerie.mandev.fr", image: "/main-boulangerie.webp" },
  },
  {
    slug: "creation-site-internet-blagnac",
    key: "blagnac",
    ville: "Blagnac",
    demo: { name: "Maison Camille", url: "https://restaurant.mandev.fr", image: "/main-restaurant.webp" },
  },
  // Villes ajoutées en décembre 2026 : français seulement (frSeul), comme les pages métier v2.
  {
    slug: "creation-site-internet-tournefeuille",
    key: "tournefeuille",
    ville: "Tournefeuille",
    frSeul: true,
    demo: { name: "Maison Lévain", url: "https://boulangerie.mandev.fr", image: "/main-boulangerie.webp" },
  },
  {
    slug: "creation-site-internet-balma",
    key: "balma",
    ville: "Balma",
    frSeul: true,
    demo: { name: "Garonne Plomberie Chauffage", url: "https://plombier.mandev.fr", image: "/main-plombier.webp" },
  },
  {
    slug: "creation-site-internet-cugnaux",
    key: "cugnaux",
    ville: "Cugnaux",
    frSeul: true,
    demo: { name: "Le Cercle Barbier", url: "https://cerclebarbier.mandev.fr", image: "/main-cerclebarbier.webp" },
  },
  {
    slug: "creation-site-internet-ramonville",
    key: "ramonville",
    ville: "Ramonville",
    frSeul: true,
    demo: { name: "Studio Cadence", url: "https://coach.mandev.fr", image: "/main-coach.webp" },
  },
  {
    slug: "creation-site-internet-labege",
    key: "labege",
    ville: "Labège",
    frSeul: true,
    demo: { name: "Studio Cadence", url: "https://coach.mandev.fr", image: "/main-coach.webp" },
  },
  {
    slug: "creation-site-internet-castanet-tolosan",
    key: "castanet-tolosan",
    ville: "Castanet-Tolosan",
    frSeul: true,
    demo: { name: "Institut Camélia", url: "https://institut.mandev.fr", image: "/main-institut.webp" },
  },
  {
    slug: "creation-site-internet-portet-sur-garonne",
    key: "portet-sur-garonne",
    ville: "Portet-sur-Garonne",
    frSeul: true,
    demo: { name: "Garage du Canal", url: "https://garage.mandev.fr", image: "/main-garage.webp" },
  },
  {
    slug: "creation-site-internet-l-union",
    key: "l-union",
    ville: "L'Union",
    frSeul: true,
    demo: { name: "Garonne Plomberie Chauffage", url: "https://plombier.mandev.fr", image: "/main-plombier.webp" },
  },
  {
    slug: "creation-site-internet-plaisance-du-touch",
    key: "plaisance-du-touch",
    ville: "Plaisance-du-Touch",
    frSeul: true,
    demo: { name: "Prana Studio", url: "https://yoga.mandev.fr", image: "/main-yoga.webp" },
  },
  {
    slug: "creation-site-internet-saint-orens-de-gameville",
    key: "saint-orens-de-gameville",
    ville: "Saint-Orens-de-Gameville",
    frSeul: true,
    demo: { name: "Maison Ambre", url: "https://massage.mandev.fr", image: "/main-massage.webp" },
  },
  {
    slug: "creation-site-internet-fonsorbes",
    key: "fonsorbes",
    ville: "Fonsorbes",
    frSeul: true,
    demo: { name: "Garonne Plomberie Chauffage", url: "https://plombier.mandev.fr", image: "/main-plombier.webp" },
  },
  {
    slug: "creation-site-internet-leguevin",
    key: "leguevin",
    ville: "Léguevin",
    frSeul: true,
    demo: { name: "Maison Lévain", url: "https://boulangerie.mandev.fr", image: "/main-boulangerie.webp" },
  },
  {
    slug: "creation-site-internet-pibrac",
    key: "pibrac",
    ville: "Pibrac",
    frSeul: true,
    demo: { name: "Maison Camille", url: "https://restaurant.mandev.fr", image: "/main-restaurant.webp" },
  },
  {
    slug: "creation-site-internet-escalquens",
    key: "escalquens",
    ville: "Escalquens",
    frSeul: true,
    demo: { name: "Garage du Canal", url: "https://garage.mandev.fr", image: "/main-garage.webp" },
  },
  {
    slug: "creation-site-internet-montauban",
    key: "montauban",
    ville: "Montauban",
    frSeul: true,
    demo: { name: "Le Cercle Barbier", url: "https://cerclebarbier.mandev.fr", image: "/main-cerclebarbier.webp" },
  },
  {
    slug: "creation-site-internet-albi",
    key: "albi",
    ville: "Albi",
    frSeul: true,
    demo: { name: "Maison Camille", url: "https://restaurant.mandev.fr", image: "/main-restaurant.webp" },
  },
];

// Pages par ville et pages par activité, séparées (pied de page, liens entre villes)
export const VILLES = METIERS.filter((m) => m.ville);
export const ACTIVITES = METIERS.filter((m) => !m.ville);

// Pages disponibles en français seulement (pas de traduction en, it, es) : leur adresse sans segment de langue
export const SLUGS_FR_SEUL = new Set(METIERS.filter((m) => m.frSeul).map((m) => m.slug));

// Cette page métier est-elle visible dans cette langue ? (les pages françaises seules disparaissent des menus des autres langues)
export const visiblePour = (m, lang) => !m.frSeul || lang === "fr";

// Les 8 pages métier « v2 » ; celles qui ne sont pas (encore) dans METIERS ne sont pas publiées
const PAGES_V2 = ["site-coach-sportif", "site-auto-ecole", "site-institut-de-beaute", "site-massage-spa", "site-yoga-pilates", "site-onglerie-cils", "site-tatoueur", "site-photographe"];

// Un lien vers une page métier v2 n'est affiché que si la page est publiée (présente dans METIERS) : pas de lien mort.
// Les autres adresses (offres, villes, blog…) ne sont pas concernées.
export const lienPublie = (chemin) => {
  const slug = String(chemin).split("#")[0].replace(/^\/fr\//, "");
  return !PAGES_V2.includes(slug) || METIERS.some((m) => m.slug === slug);
};
