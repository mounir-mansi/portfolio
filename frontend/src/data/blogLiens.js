// Maillage interne : pour chaque article du blog, les pages du site vers lesquelles il renvoie (bloc « Pour aller plus loin »).
// Ce fichier est à part de blog.js et des textes (src/content/blog/*.md) : ceux-ci sont régénérés par generer-blog.mjs,
// ce qui aurait effacé ces liens. Les adresses doivent exister (contrôle dans scripts/blog.test.mjs).
export const BLOG_LIENS = {
  "agence-web-ou-freelance-toulouse": [
    { to: "/fr/offres", label: "Offres et prix : calculez le prix de votre site" },
    { to: "/fr/creation-site-internet-toulouse", label: "Création de site internet à Toulouse" },
    { to: "/fr/formule-24-mois", label: "Payer son site en 24 mensualités" },
  ],
  "avis-google-comment-en-obtenir": [
    { to: "/fr/avis-clients-site-internet", label: "Afficher et suivre les avis clients sur votre site" },
    { to: "/fr/referencement-local", label: "Référencement local : fiche Google, avis et réglages du site" },
    { to: "/fr/site-coiffeur-barbier", label: "Site pour coiffeur et barbier" },
  ],
  "checklist-lancement-site-internet": [
    { to: "/fr/offres", label: "Offres et prix" },
    { to: "/fr/domaine-a-votre-nom", label: "Nom de domaine à votre nom" },
    { to: "/fr/maintenance-site-internet", label: "Maintenance de site internet" },
  ],
  "cout-site-internet-toulouse": [
    { to: "/fr/offres", label: "Offres et prix : calculez le prix de votre site" },
    { to: "/fr/formule-24-mois", label: "Payer son site en 24 mensualités" },
    { to: "/fr/creation-site-internet-muret", label: "Création de site internet à Muret" },
  ],
  "couts-caches-site-internet": [
    { to: "/fr/maintenance-site-internet", label: "Maintenance de site internet à 19 € par mois" },
    { to: "/fr/domaine-a-votre-nom", label: "Nom de domaine à votre nom" },
    { to: "/fr/offres", label: "Offres et prix" },
  ],
  "creation-site-internet-etapes": [
    { to: "/fr/offres", label: "Offres et prix" },
    { to: "/fr/site-3-pages", label: "Site internet 3 pages" },
    { to: "/fr/creation-site-internet-toulouse", label: "Création de site internet à Toulouse" },
  ],
  "creer-son-site-soi-meme-ou-professionnel": [
    { to: "/fr/offres", label: "Offres et prix : calculez le prix de votre site" },
    { to: "/fr/site-1-page", label: "Site internet 1 page + Contact" },
    { to: "/fr/formule-24-mois", label: "Payer son site en 24 mensualités" },
  ],
  "refonte-site-internet-signes": [
    { to: "/fr/refonte-site-internet", label: "Refonte de site internet" },
    { to: "/fr/maintenance-site-internet", label: "Maintenance de site internet" },
    { to: "/fr/creation-site-internet-toulouse", label: "Création de site internet à Toulouse" },
  ],
  "site-internet-invisible-google": [
    { to: "/fr/referencement-local", label: "Référencement local" },
    { to: "/fr/refonte-site-internet", label: "Refonte de site internet" },
    { to: "/fr/creation-site-internet-tournefeuille", label: "Création de site internet à Tournefeuille" },
  ],
  "site-vitrine-ou-e-commerce": [
    { to: "/fr/site-3-pages", label: "Site internet 3 pages" },
    { to: "/fr/commande-avec-paiement-en-ligne", label: "Commande à retirer avec paiement par carte" },
    { to: "/fr/offres", label: "Offres et prix" },
  ],
  "strategie-coiffeur-institut-remplir-agenda": [
    { to: "/fr/creation-site-internet-cugnaux", label: "Création de site internet à Cugnaux" },
    { to: "/fr/site-garage", label: "Site pour garage : devis et prise de rendez-vous" },
  ],
  "strategie-restaurant-remplir-salle": [
    { to: "/fr/site-restaurant", label: "Site pour restaurant" },
    { to: "/fr/reservation-en-ligne", label: "Réservation en ligne pour votre site" },
    { to: "/fr/creation-site-internet-blagnac", label: "Création de site internet à Blagnac" },
  ],
  "visibilite-locale-systeme-complet": [
    { to: "/fr/creation-site-internet-toulouse", label: "Création de site internet à Toulouse" },
    { to: "/fr/avis-clients-site-internet", label: "Avis clients sur votre site" },
    { to: "/fr/creation-site-internet-colomiers", label: "Création de site internet à Colomiers" },
  ],
  "erreurs-seo-petits-commerces-toulouse": [
    { to: "/fr/referencement-local", label: "Référencement local : fiche Google, avis et réglages du site" },
    { to: "/fr/creation-site-internet-toulouse", label: "Création de site internet à Toulouse" },
    { to: "/fr/offres", label: "Offres et prix : calculez le prix de votre site" },
  ],
  "visiteurs-quittent-site-sans-contact": [
    { to: "/fr/demande-de-devis-en-ligne", label: "Demande de devis en ligne" },
    { to: "/fr/prise-de-rendez-vous-en-ligne", label: "Prise de rendez-vous en ligne" },
    { to: "/fr/site-artisan-batiment", label: "Site pour artisan du bâtiment" },
  ],
};

export const liensBlog = (slug) => BLOG_LIENS[slug] || [];
