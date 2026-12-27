const fs = require("fs");
const path = require("path");
const { verifier } = require("../lib/lienPaiement");
const { assembler } = require("../lib/suiviModele");

// Données des clients : hors dépôt (dossier ignoré par git, le dépôt est public). SUIVI_DIR permet de le déplacer (tests).
const dossier = () => process.env.SUIVI_DIR || path.join(__dirname, "..", "..", "data", "suivi");
const PREFIXE = "suivi:";
const ID_VALIDE = /^[a-z0-9-]{1,40}$/;
const ERREUR = "Ce lien de suivi est invalide ou a expiré.";

// Page /fr/suivi : renvoie l'avancement du projet d'un client à partir d'un lien personnel signé (même signature que le paiement,
// mais la « formule » du lien est « suivi:<client> », donc un lien de paiement ne donne jamais accès à un suivi et inversement).
function getSuivi(req, res) {
  const lien = verifier(req.body && req.body.c);
  if (!lien || !lien.formule.startsWith(PREFIXE)) return res.status(400).json({ error: ERREUR });

  const id = lien.formule.slice(PREFIXE.length);
  if (!ID_VALIDE.test(id)) return res.status(400).json({ error: ERREUR });

  let client;
  try {
    client = JSON.parse(fs.readFileSync(path.join(dossier(), `${id}.json`), "utf8"));
  } catch (err) {
    if (err.code !== "ENOENT") console.error("suivi : lecture impossible", id, err.message);
    return res.status(err.code === "ENOENT" ? 400 : 500).json({ error: err.code === "ENOENT" ? ERREUR : "Le suivi est momentanément indisponible." });
  }

  const { phases, total, faites } = assembler(client);
  res.set("Cache-Control", "no-store");
  res.json({
    nom: String(client.nom || ""),
    contact: String(client.contact || ""),
    maj: String(client.maj || ""),
    message: String(client.message || ""),
    phases,
    total,
    faites,
  });
}

module.exports = { getSuivi };
