// Stockage des données de suivi d'un client, sur disque, HORS dépôt git (le dépôt est public) et hors du site servi au public :
//   <dossier>/<client>.json           état des étapes (écrit par Mounir)
//   <dossier>/<client>.elements.json  réponses du formulaire « éléments à fournir » (écrit par le client via la page de suivi)
//   <dossier>/<client>.validations.json  réponses « je valide » / « je demande des changements » (écrit par le client)
//   <dossier>/<client>.logo.<ext>     logo envoyé par le client (jamais servi : il n'est que joint à l'e-mail de Mounir)
// SUIVI_DIR permet de déplacer le dossier (tests).
const fs = require("fs");
const path = require("path");

const dossier = () => process.env.SUIVI_DIR || path.join(__dirname, "..", "..", "data", "suivi");
const ID_VALIDE = /^[a-z0-9-]{1,40}$/;

function lireJson(fichier) {
  try {
    return JSON.parse(fs.readFileSync(fichier, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return null;
    throw err;
  }
}

const lireClient = (id) => lireJson(path.join(dossier(), `${id}.json`));
const lireValidations = (id) => lireJson(path.join(dossier(), `${id}.validations.json`)) || {};
const lireElements = (id) => lireJson(path.join(dossier(), `${id}.elements.json`));

// Écriture en deux temps (fichier temporaire puis renommage) : un arrêt en cours d'écriture ne laisse jamais un fichier tronqué.
function ecrireAtomique(fichier, contenu) {
  const tmp = `${fichier}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, contenu, { mode: 0o640 });
  fs.renameSync(tmp, fichier);
}

function ecrireElements(id, donnees) {
  ecrireAtomique(path.join(dossier(), `${id}.elements.json`), JSON.stringify(donnees, null, 2));
}

function ecrireValidation(id, etape, donnees) {
  const toutes = lireValidations(id);
  toutes[etape] = donnees;
  ecrireAtomique(path.join(dossier(), `${id}.validations.json`), JSON.stringify(toutes, null, 2));
}

// Un seul logo par client : l'ancien est supprimé quand un nouveau arrive.
function ecrireLogo(id, buffer, ext) {
  const dir = dossier();
  for (const f of fs.readdirSync(dir)) {
    if (f.startsWith(`${id}.logo.`)) fs.unlinkSync(path.join(dir, f));
  }
  ecrireAtomique(path.join(dir, `${id}.logo.${ext}`), buffer);
}

module.exports = { dossier, ID_VALIDE, lireClient, lireElements, ecrireElements, ecrireLogo, lireValidations, ecrireValidation };
