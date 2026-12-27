// Lien de paiement personnel : « formule + email du client + date d'expiration », signé avec PAIEMENT_SECRET.
// Personne ne peut changer la formule, l'email ni la date sans casser la signature ; seul le script lien-paiement.js
// (lancé par Mounir, qui connaît PAIEMENT_SECRET) en fabrique. Le prix n'est jamais dans le lien : il vient du serveur.
const crypto = require("crypto");

const MAX_TOKEN = 600;

function secret() {
  const s = process.env.PAIEMENT_SECRET;
  if (!s || s.length < 32) throw new Error("PAIEMENT_SECRET manquante ou trop courte (32 caractères minimum)");
  return s;
}

function empreinte(payload) {
  return crypto.createHmac("sha256", secret()).update(payload).digest();
}

// expire : date limite en millisecondes (Date.now() + durée)
function signer({ formule, email, expire }) {
  const payload = Buffer.from(JSON.stringify({ f: formule, e: email, x: expire })).toString("base64url");
  return `${payload}.${empreinte(payload).toString("base64url")}`;
}

// Retourne { formule, email, expire } ou null (jamais de détail sur la raison : lien invalide, falsifié ou expiré).
function verifier(token) {
  if (typeof token !== "string" || token.length === 0 || token.length > MAX_TOKEN) return null;
  const morceaux = token.split(".");
  if (morceaux.length !== 2 || !morceaux[0] || !morceaux[1]) return null;
  const [payload, signature] = morceaux;

  const attendue = empreinte(payload);
  const recue = Buffer.from(signature, "base64url");
  if (recue.length !== attendue.length || !crypto.timingSafeEqual(recue, attendue)) return null;

  let data;
  try {
    data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (!data || typeof data.f !== "string" || typeof data.e !== "string" || !Number.isFinite(data.x)) return null;
  if (data.x < Date.now()) return null;
  return { formule: data.f, email: data.e, expire: data.x };
}

// Empreinte stable d'un lien : copiée dans l'abonnement Stripe pour savoir si ce lien a déjà servi (un lien = un abonnement).
function identifiant(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex").slice(0, 24);
}

module.exports = { signer, verifier, identifiant };
