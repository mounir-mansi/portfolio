// Fabrique le lien personnel de paiement d'un client (page /fr/paiement).
// Usage : node scripts/lien-paiement.js <site1|site3|site5> <email-du-client> [jours] [--local]
//   jours   : durée de validité du lien (7 par défaut)
//   --local : lien vers http://localhost:5173 (test) au lieu de https://mandev.fr
// Il faut PAIEMENT_SECRET dans backend/.env (32 caractères minimum). Le lien ne contient aucun prix : le serveur le fixe.
require("dotenv").config();
const { FORMULES, OCCURRENCES } = require("../src/lib/paiementFormules");
const { signer } = require("../src/lib/lienPaiement");

const args = process.argv.slice(2);
const local = args.includes("--local");
const [formule, email, joursArg] = args.filter((a) => !a.startsWith("--"));
const jours = joursArg === undefined ? 7 : Number(joursArg);

function arreter(message) {
  console.error(message);
  console.error("Usage : node scripts/lien-paiement.js <site1|site3|site5> <email> [jours] [--local]");
  process.exit(1);
}

if (!formule || !Object.hasOwn(FORMULES, formule)) arreter(`Formule inconnue : ${formule || "(vide)"}. Choix : ${Object.keys(FORMULES).join(", ")}`);
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) arreter(`Email invalide : ${email || "(vide)"}`);
if (!Number.isFinite(jours) || jours <= 0 || jours > 60) arreter("La durée doit être comprise entre 1 et 60 jours.");

let token;
try {
  token = signer({ formule, email, expire: Date.now() + jours * 24 * 3600 * 1000 });
} catch (err) {
  arreter(err.message);
}

const f = FORMULES[formule];
const site = local ? "http://localhost:5173" : "https://mandev.fr";
console.log(`${f.nom} : ${f.mensualite / 100} € par mois pendant ${OCCURRENCES} mois (${(f.mensualite * OCCURRENCES) / 100} € au total)`);
console.log(`Client : ${email} | valable ${jours} jour(s)`);
console.log(`\nLien à envoyer au client :\n${site}/fr/paiement?c=${token}`);
