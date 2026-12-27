const multer = require("multer");
const { verifier } = require("../lib/lienPaiement");
const { assembler } = require("../lib/suiviModele");
const { ID_VALIDE, lireClient, lireElements, ecrireElements, ecrireLogo } = require("../lib/suiviStockage");
const { valider, MAX, NB_DOMAINES } = require("../lib/suiviElements");
const { detectFileType } = require("../lib/fileType");
const { sendSuiviElements } = require("../lib/emailSender");

const PREFIXE = "suivi:";
const ERREUR = "Ce lien de suivi est invalide ou a expiré.";
const MAX_LOGO = 2 * 1024 * 1024;
const TYPES_LOGO = ["jpg", "png", "webp"]; // pas de SVG (il peut contenir du code), pas de PDF

// Identifiant du client d'après un lien signé (même signature que le paiement, mais la « formule » du lien est « suivi:<client> » :
// un lien de paiement ne donne jamais accès à un suivi et inversement). Retourne null si le lien ne vaut rien.
function clientDuLien(token) {
  const lien = verifier(token);
  if (!lien || !lien.formule.startsWith(PREFIXE)) return null;
  const id = lien.formule.slice(PREFIXE.length);
  return ID_VALIDE.test(id) ? id : null;
}

// Ce que le client a déjà envoyé (jamais de chemin de fichier : seulement le nom et la taille du logo).
function elementsPublics(e) {
  if (!e) return null;
  return {
    societe: e.societe || "", forme: e.forme || "", pays: e.pays || "", numero: e.numero || "", tva: e.tva || "",
    adresse: e.adresse || "", fournisseur: e.fournisseur || "", emailReception: e.emailReception || "",
    domaines: Array.isArray(e.domaines) ? e.domaines.map(String) : [], message: e.message || "",
    envoyeLe: e.envoyeLe || "", logo: e.logo ? { nom: String(e.logo.nom), taille: Number(e.logo.taille) } : null,
  };
}

// Ce que Mounir sait déjà et affiche prérempli dans le formulaire (rubrique « prerempli » du fichier du client). Liste blanche stricte.
function preremplisPublics(p) {
  if (!p || typeof p !== "object") return null;
  const out = {};
  for (const k of Object.keys(MAX)) if (typeof p[k] === "string" && p[k]) out[k] = p[k].slice(0, MAX[k]);
  if (Array.isArray(p.domaines)) out.domaines = p.domaines.filter((d) => typeof d === "string").slice(0, NB_DOMAINES).map((d) => d.slice(0, 100));
  if (p.logoRecu === true) out.logoRecu = true;
  return Object.keys(out).length ? out : null;
}

const etapeElementsFaite = (client) => Boolean(client && client.etapes && client.etapes.elements && client.etapes.elements.statut === "fait");

function chargerClient(id, res) {
  try {
    const client = lireClient(id);
    if (!client) res.status(400).json({ error: ERREUR });
    return client;
  } catch (err) {
    console.error("suivi : lecture impossible", id, err.message);
    res.status(500).json({ error: "Le suivi est momentanément indisponible." });
    return null;
  }
}

// POST /api/suivi : avancement du projet + ce que le client a déjà envoyé.
function getSuivi(req, res) {
  const id = clientDuLien(req.body && req.body.c);
  if (!id) return res.status(400).json({ error: ERREUR });
  const client = chargerClient(id, res);
  if (!client) return;

  let elements = null;
  try {
    elements = elementsPublics(lireElements(id));
  } catch (err) {
    console.error("suivi : lecture des éléments impossible", id, err.message);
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
    elements,
    prerempli: preremplisPublics(client.prerempli),
    elementsModifiable: !etapeElementsFaite(client),
  });
}

// POST /api/suivi/elements (multipart) : le lien signé est dans l'en-tête « x-suivi-lien », vérifié AVANT de lire le fichier.
function verifierLien(req, res, next) {
  const id = clientDuLien(req.get("x-suivi-lien"));
  if (!id) return res.status(400).json({ error: ERREUR });
  req.suiviId = id;
  next();
}

const recevoirLogo = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_LOGO, files: 1, fields: 20, fieldSize: 4000 } }).single("logo");

function lireFichier(req, res, next) {
  recevoirLogo(req, res, (err) => {
    if (!err) return next();
    if (err.code === "LIMIT_FILE_SIZE") return res.status(413).json({ error: "Le logo dépasse 2 Mo.", erreurs: { logo: "Le logo dépasse 2 Mo." } });
    return res.status(400).json({ error: "Envoi invalide." });
  });
}

async function enregistrerElements(req, res) {
  const id = req.suiviId;
  const client = chargerClient(id, res);
  if (!client) return;
  if (etapeElementsFaite(client)) {
    return res.status(409).json({ error: "Cette étape est terminée. Écrivez-moi si quelque chose doit changer." });
  }

  const { valeurs, erreurs } = valider(req.body);

  let logoRecu = null;
  if (req.file) {
    const type = detectFileType(req.file.buffer);
    if (!type || !TYPES_LOGO.includes(type.ext)) erreurs.logo = "Le logo doit être une image PNG, JPG ou WebP.";
    else logoRecu = { buffer: req.file.buffer, ext: type.ext, mime: type.mime };
  }
  if (Object.keys(erreurs).length > 0) return res.status(422).json({ error: "Certains champs sont à corriger.", erreurs });

  try {
    const avant = lireElements(id);
    let logo = avant && avant.logo ? avant.logo : null;
    if (logoRecu) {
      ecrireLogo(id, logoRecu.buffer, logoRecu.ext);
      logo = { nom: `logo.${logoRecu.ext}`, taille: logoRecu.buffer.length };
    }
    const enregistre = { ...valeurs, logo, envoyeLe: new Date().toISOString() };
    ecrireElements(id, enregistre);

    // L'e-mail à Mounir ne doit jamais faire échouer l'envoi du client : les données sont déjà enregistrées.
    try {
      await sendSuiviElements({ nomClient: String(client.nom || id), valeurs: enregistre, logo: logoRecu });
    } catch (err) {
      console.error("suivi : e-mail de notification en échec", err.message);
    }
    return res.json({ ok: true, elements: elementsPublics(enregistre) });
  } catch (err) {
    console.error("suivi : enregistrement impossible", id, err.message);
    return res.status(500).json({ error: "L'enregistrement a échoué. Réessayez, ou écrivez-moi." });
  }
}

module.exports = { getSuivi, envoyerElements: [verifierLien, lireFichier, enregistrerElements] };
