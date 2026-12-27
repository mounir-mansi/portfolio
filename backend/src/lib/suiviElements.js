// Validation du formulaire « éléments à fournir » de la page de suivi. Tout vient du visiteur : tout est vérifié ici.
const MAX = { societe: 120, forme: 60, pays: 60, numero: 60, tva: 40, adresse: 300, fournisseur: 120, emailReception: 120, message: 1000 };
const REQUIS = { societe: "le nom de la société", pays: "le pays", fournisseur: "le nom du fournisseur", emailReception: "l'adresse e-mail de réception" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DOMAINE = /^(?=.{4,100}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;
const NB_DOMAINES = 3;

// Retire les caractères de contrôle (sauf le retour à la ligne des messages) et les espaces autour.
const nettoyer = (v, multiligne) => {
  if (typeof v !== "string") return "";
  const sans = multiligne ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "") : v.replace(/[\u0000-\u001f\u007f]/g, " ");
  return sans.trim();
};

// Retourne { valeurs, erreurs } : erreurs vide = tout est bon.
function valider(corps) {
  const c = corps && typeof corps === "object" ? corps : {};
  const valeurs = {};
  const erreurs = {};

  for (const [champ, max] of Object.entries(MAX)) {
    const v = nettoyer(c[champ], champ === "message" || champ === "adresse");
    valeurs[champ] = v;
    if (v.length > max) erreurs[champ] = `Ce champ est trop long (${max} caractères au maximum).`;
    else if (REQUIS[champ] && !v) erreurs[champ] = `Indiquez ${REQUIS[champ]}.`;
  }
  if (valeurs.emailReception && !erreurs.emailReception && !EMAIL.test(valeurs.emailReception)) {
    erreurs.emailReception = "Cette adresse e-mail n'est pas valide.";
  }

  valeurs.domaines = [];
  for (let i = 1; i <= NB_DOMAINES; i += 1) {
    let d = nettoyer(c[`domaine${i}`]).toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
    if (d && !DOMAINE.test(d)) erreurs[`domaine${i}`] = "Ce nom de domaine n'est pas valide (exemple : monsite.fr).";
    valeurs.domaines.push(d);
  }
  return { valeurs, erreurs };
}

module.exports = { valider, MAX, NB_DOMAINES };
