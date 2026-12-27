// Fabrique le lien personnel de suivi du projet d'un client (page /fr/suivi).
// Usage : node scripts/lien-suivi.js <client> <email-du-client> [jours] [--local]
//   client  : nom du fichier backend/data/suivi/<client>.json (ex. demo)
//   jours   : validité du lien (365 par défaut)
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { signer } = require("../src/lib/lienPaiement");

const args = process.argv.slice(2);
const local = args.includes("--local");
const [client, email, joursArg] = args.filter((a) => !a.startsWith("--"));
const jours = joursArg === undefined ? 365 : Number(joursArg);

function arreter(message) {
  console.error(message);
  console.error("Usage : node scripts/lien-suivi.js <client> <email> [jours] [--local]");
  process.exit(1);
}

if (!client || !/^[a-z0-9-]{1,40}$/.test(client)) arreter(`Nom de client invalide : ${client || "(vide)"}`);
if (!fs.existsSync(path.join(__dirname, "..", "data", "suivi", `${client}.json`))) arreter(`Fichier introuvable : backend/data/suivi/${client}.json`);
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) arreter(`Email invalide : ${email || "(vide)"}`);
if (!Number.isFinite(jours) || jours <= 0 || jours > 730) arreter("La durée doit être comprise entre 1 et 730 jours.");

let token;
try {
  token = signer({ formule: `suivi:${client}`, email, expire: Date.now() + jours * 24 * 3600 * 1000 });
} catch (err) {
  arreter(err.message);
}
const site = local ? "http://localhost:5173" : "https://mandev.fr";
console.log(`Suivi de ${client} | valable ${jours} jour(s)`);
console.log(`\nLien à envoyer au client :\n${site}/fr/suivi?c=${token}`);
