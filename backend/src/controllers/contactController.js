const crypto = require("crypto");
const multer = require("multer");
const prisma = require("../lib/prisma");
const storage = require("../lib/briefStorage");
const { detectFileType, MIME_BY_EXT, FILE_ID_REGEX } = require("../lib/fileType");
const { sendContactNotification, sendBriefNotification, sendReply } = require("../lib/emailSender");
const { LABELS: PROPOSITION_LABELS } = require("../lib/propositions");
const { clean, HONEYPOT_FIELD, hasLink } = require("../lib/antispam");

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_MENU_FILES = 3;
const BRIEF_TTL_MS = 2 * 60 * 60 * 1000;
const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");

// Valeurs autorisées pour le brief (le reste est refusé)
const BRIEF_OPTIONS = {
  pack: ["vitrine-1", "vitrine", "vitrine-plus", "indecis"],
  pages: ["accueil", "services", "realisations", "apropos", "tarifs", "avis", "contact", "menu", "commande", "autre"],
  theme: ["clair", "sombre", "indifferent"],
  echeance: ["asap", "1mois", "2-3mois", "pas-presse"],
  creneau: ["matin", "apres-midi", "soir", "peu-importe"],
};

// Pages au maximum selon le type de site choisi dans le brief (voir PATCH /contact/brief)
const PAGES_MAX = { "vitrine-1": 2, vitrine: 3, "vitrine-plus": 10 };

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_SEPARATORS = /[\s.\-()]/g;
const PHONE_REGEX = /^\+?\d{8,15}$/;
const MAX = { name: 100, email: 254, phone: 30, activity: 100, company: 100, message: 2000 };

// Anti-spam (champ piège, refus des liens) : voir lib/antispam.js

// Liste d'identifiants de propositions (cases cochées) : retourne le tableau sans doublon, ou null si une valeur est inconnue.
// Object.hasOwn : « constructor » ou « toString » ne doivent pas passer pour des propositions.
function pickIds(value) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > Object.keys(PROPOSITION_LABELS).length) return null;
  if (!value.every((v) => typeof v === "string" && Object.hasOwn(PROPOSITION_LABELS, v))) return null;
  return [...new Set(value)];
}

// Le code du prospect est aléatoire (lettres minuscules et chiffres) : il ne contient aucune donnée personnelle.
const PROSPECT_CODE_REGEX = /^[a-z0-9]{6,12}$/;

// Page /fr/proposition : lien personnalisé reçu dans un email de prospection.
// Seul le nom est requis ; téléphone et message sont facultatifs ; au moins une case ou un message.
async function submitProposition(req, res) {
  const body = req.body || {};
  const name = clean(body.name);
  const phone = clean(body.phone);
  const message = clean(body.message);
  const code = clean(body.code).toLowerCase();
  const propositions = pickIds(body.propositions);
  const ajouts = pickIds(body.ajouts);

  if (!name) return res.status(400).json({ error: "Votre nom est requis." });
  if (name.length > MAX.name) return res.status(400).json({ error: "Nom trop long." });
  if (phone && (phone.length > MAX.phone || !PHONE_REGEX.test(phone.replace(PHONE_SEPARATORS, ""))))
    return res.status(400).json({ error: "Téléphone invalide." });
  if (message.length > MAX.message) return res.status(400).json({ error: "Message trop long." });
  if (code && !PROSPECT_CODE_REGEX.test(code)) return res.status(400).json({ error: "Lien invalide." });
  if (!propositions || !ajouts) return res.status(400).json({ error: "Choix invalides." });
  if (!propositions.length && !ajouts.length && !message)
    return res.status(400).json({ error: "Cochez au moins une proposition ou écrivez un message." });
  if (hasLink(name, message))
    return res.status(400).json({ error: "Les liens ne sont pas acceptés dans ce formulaire.", code: "LINKS" });

  try {
    await prisma.contactMessage.create({
      data: {
        name,
        phone: phone || null,
        message: message || null,
        source: "proposition",
        propositions,
        ajouts,
        prospectCode: code || null,
      },
    });

    // Email best-effort (pas bloquant)
    sendContactNotification({ name, phone, message, source: "proposition", propositions, ajouts, prospectCode: code }).catch((err) =>
      console.error("Email notification error:", err)
    );

    res.json({ ok: true });
  } catch (err) {
    console.error("proposition error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
}

// Trois formulaires alimentent cette route :
// - "contact" (page Contact) : nom, email et message requis
// - "devis" (demande de maquette sur l'accueil) : nom, téléphone et activité requis, email facultatif
// - "proposition" (page /fr/proposition, lien d'un email de prospection) : nom requis, voir submitProposition
async function submitContact(req, res) {
  const body = req.body || {};

  // Champ piège rempli : c'est un robot. On répond comme si tout allait bien, sans rien enregistrer ni envoyer.
  if (clean(body[HONEYPOT_FIELD])) return res.json({ ok: true });

  if (body.source === "proposition") return submitProposition(req, res);

  const source = body.source === "devis" ? "devis" : "contact";
  const name = clean(body.name);
  const email = clean(body.email);
  const phone = clean(body.phone);
  const activity = clean(body.activity);
  const company = clean(body.company);
  const message = clean(body.message);

  if (source === "devis") {
    if (!name || !phone || !activity)
      return res.status(400).json({ error: "Nom, téléphone et activité sont requis." });
  } else if (!name || !email || !message) {
    return res.status(400).json({ error: "Tous les champs sont requis." });
  }

  if (name.length > MAX.name)
    return res.status(400).json({ error: "Nom trop long." });
  if (email && (email.length > MAX.email || !EMAIL_REGEX.test(email)))
    return res.status(400).json({ error: "Email invalide." });
  if (phone && (phone.length > MAX.phone || !PHONE_REGEX.test(phone.replace(PHONE_SEPARATORS, ""))))
    return res.status(400).json({ error: "Téléphone invalide." });
  if (activity.length > MAX.activity)
    return res.status(400).json({ error: "Activité trop longue." });
  if (company.length > MAX.company)
    return res.status(400).json({ error: "Nom du commerce trop long." });
  if (message.length > MAX.message)
    return res.status(400).json({ error: "Message trop long." });
  if (hasLink(name, company, activity, message))
    return res.status(400).json({ error: "Les liens ne sont pas acceptés dans ce formulaire.", code: "LINKS" });

  try {
    // Demande de maquette : on remet au visiteur un jeton à durée limitée pour compléter son brief.
    // Seule l'empreinte du jeton est stockée.
    const token = source === "devis" ? crypto.randomBytes(24).toString("hex") : null;

    await prisma.contactMessage.create({
      data: {
        name,
        email: email || null,
        phone: phone || null,
        activity: activity || null,
        company: company || null,
        message: message || null,
        source,
        briefTokenHash: token ? sha256(token) : null,
        briefExpiresAt: token ? new Date(Date.now() + BRIEF_TTL_MS) : null,
      },
    });

    // Email best-effort (pas bloquant)
    sendContactNotification({ name, email, phone, activity, company, message, source }).catch((err) =>
      console.error("Email notification error:", err)
    );

    res.json(token ? { ok: true, token } : { ok: true });
  } catch (err) {
    console.error("contact error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
}

// Complète une demande de maquette avec le brief (pages, style, échéance...).
// Chaque champ est facultatif ; `final: true` marque le brief comme terminé et déclenche l'email récapitulatif.
async function updateBrief(req, res) {
  const body = req.body || {};
  const token = typeof body.token === "string" ? body.token : "";
  if (!/^[a-f0-9]{48}$/.test(token))
    return res.status(401).json({ error: "Lien expiré." });

  const row = await prisma.contactMessage.findUnique({ where: { briefTokenHash: sha256(token) } });
  if (!row || !row.briefExpiresAt || row.briefExpiresAt < new Date())
    return res.status(401).json({ error: "Lien expiré." });

  const data = {};

  if (body.pack !== undefined) {
    if (!BRIEF_OPTIONS.pack.includes(body.pack)) return res.status(400).json({ error: "Valeur invalide." });
    data.pack = body.pack;
  }

  if (body.pages !== undefined) {
    if (!Array.isArray(body.pages) || body.pages.length > BRIEF_OPTIONS.pages.length)
      return res.status(400).json({ error: "Pages invalides." });
    if (!body.pages.every((p) => BRIEF_OPTIONS.pages.includes(p)))
      return res.status(400).json({ error: "Pages invalides." });
    data.pages = [...new Set(body.pages)];

  }
  for (const key of ["theme", "echeance", "creneau"]) {
    if (body[key] === undefined) continue;
    if (!BRIEF_OPTIONS[key].includes(body[key]))
      return res.status(400).json({ error: "Valeur invalide." });
    data[key] = body[key];
  }
  for (const [key, max] of [["pagesAutre", 300]]) {
    if (body[key] === undefined) continue;
    if (typeof body[key] !== "string" || body[key].length > max)
      return res.status(400).json({ error: "Texte invalide ou trop long." });
    data[key] = body[key].trim() || null;
  }
  // Nombre de pages : cases cochées + pages ajoutées à la main. « vitrine-1 » est le Site 1 page + Contact (Accueil et Contact, 2 pages au maximum), « vitrine » est le Site 3 pages (3 pages au maximum), « vitrine-plus »
  // le Site 5 pages et plus (10 pages au maximum dans le formulaire : au-delà, on en parle ensemble). Les identifiants gardent leur ancien nom.
  const packFinal = data.pack || row.pack;
  const limitePages = PAGES_MAX[packFinal];
  if (limitePages && (data.pack !== undefined || data.pages !== undefined || data.pagesAutre !== undefined)) {
    const pages = data.pages !== undefined ? data.pages : row.pages;
    const autre = data.pagesAutre !== undefined ? data.pagesAutre : row.pagesAutre;
    const added = autre ? autre.split(",").map((x) => x.trim()).filter(Boolean).length : 0;
    const total = pages.filter((p) => p !== "autre").length + (pages.includes("autre") ? Math.max(added, 1) : 0);
    if (total > limitePages) return res.status(400).json({ error: `${limitePages} pages maximum.` });
  }

  // Couleurs de la charte : uniquement des codes #RRGGBB (6 au maximum), le front convertit les rgb(...)
  if (body.couleurs !== undefined) {
    if (typeof body.couleurs !== "string") return res.status(400).json({ error: "Couleurs invalides." });
    const value = body.couleurs.trim();
    if (value && !/^#[0-9a-f]{6}(, ?#[0-9a-f]{6}){0,5}$/i.test(value))
      return res.status(400).json({ error: "Couleurs invalides." });
    data.couleurs = value ? value.toUpperCase().replace(/, ?/g, ", ") : null;
  }

  // Police de la charte : un nom (80 caractères, lettres, chiffres, espaces, tiret, apostrophe, point, virgule)
  if (body.police !== undefined) {
    if (typeof body.police !== "string") return res.status(400).json({ error: "Police invalide." });
    const police = body.police.trim();
    if (police.length > 80 || (police && !/^[\p{L}\p{N} .,'’\-+&]+$/u.test(police)))
      return res.status(400).json({ error: "Police invalide." });
    data.police = police || null;
  }

  if (body.aLogo !== undefined) {
    if (typeof body.aLogo !== "boolean") return res.status(400).json({ error: "Valeur invalide." });
    data.aLogo = body.aLogo;
  }
  if (body.final === true) data.briefDone = true;

  try {
    const updated = await prisma.contactMessage.update({ where: { id: row.id }, data });

    if (body.final === true && !row.briefDone) {
      sendBriefNotification(updated).catch((err) => console.error("Brief email error:", err));
    }
    res.json({ ok: true });
  } catch (err) {
    console.error("brief error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
}

// ---- Fichiers importés par le visiteur (menu, logo) ----

async function requireBriefToken(req, res, next) {
  const token = req.get("x-brief-token") || "";
  if (!/^[a-f0-9]{48}$/.test(token)) return res.status(401).json({ error: "Lien expiré." });
  try {
    const row = await prisma.contactMessage.findUnique({ where: { briefTokenHash: sha256(token) } });
    if (!row || !row.briefExpiresAt || row.briefExpiresAt < new Date())
      return res.status(401).json({ error: "Lien expiré." });
    req.briefRow = row;
    next();
  } catch (err) {
    console.error("brief token error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
}

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_BYTES, files: 1, fields: 0 },
}).single("file");

function receiveFile(req, res, next) {
  memoryUpload(req, res, (err) => {
    if (!err) return next();
    if (err.code === "LIMIT_FILE_SIZE")
      return res.status(413).json({ error: "Fichier trop volumineux (10 Mo maximum)." });
    return res.status(400).json({ error: "Fichier invalide." });
  });
}

async function uploadBriefFile(req, res) {
  const row = req.briefRow;
  const kind = req.query.kind;
  if (!["menu", "logo"].includes(kind)) return res.status(400).json({ error: "Type de fichier invalide." });
  if (!req.file) return res.status(400).json({ error: "Aucun fichier reçu." });

  const type = detectFileType(req.file.buffer);
  if (!type) return res.status(400).json({ error: "Format non accepté (PDF, JPEG, PNG ou WebP)." });
  if (kind === "menu" && row.menuFiles.length >= MAX_MENU_FILES)
    return res.status(400).json({ error: "3 fichiers maximum." });

  const fileId = `${crypto.randomBytes(16).toString("hex")}.${type.ext}`;
  try {
    await storage.put(`brief/${row.id}/${fileId}`, req.file.buffer, type.mime);

    if (kind === "menu") {
      await prisma.contactMessage.update({ where: { id: row.id }, data: { menuFiles: { push: fileId } } });
    } else {
      await prisma.contactMessage.update({ where: { id: row.id }, data: { logoFile: fileId, aLogo: true } });
      if (row.logoFile) await storage.remove(`brief/${row.id}/${row.logoFile}`);
    }
    res.json({ ok: true, fileId });
  } catch (err) {
    console.error("upload error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
}

async function deleteBriefFile(req, res) {
  const row = req.briefRow;
  const { fileId } = req.params;
  if (!FILE_ID_REGEX.test(fileId)) return res.status(400).json({ error: "Fichier invalide." });

  try {
    if (row.menuFiles.includes(fileId)) {
      await prisma.contactMessage.update({ where: { id: row.id }, data: { menuFiles: row.menuFiles.filter((f) => f !== fileId) } });
    } else if (row.logoFile === fileId) {
      await prisma.contactMessage.update({ where: { id: row.id }, data: { logoFile: null } });
    } else {
      return res.status(404).json({ error: "Fichier introuvable." });
    }
    await storage.remove(`brief/${row.id}/${fileId}`);
    res.json({ ok: true });
  } catch (err) {
    console.error("delete file error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
}

// Téléchargement par l'admin (route protégée) : toujours en pièce jointe, jamais affiché ni exécuté dans le navigateur
async function downloadBriefFile(req, res) {
  const { fileId } = req.params;
  if (!FILE_ID_REGEX.test(fileId)) return res.status(400).json({ error: "Fichier invalide." });
  try {
    const row = await prisma.contactMessage.findUnique({ where: { id: Number(req.params.id) } });
    const menuIndex = row ? row.menuFiles.indexOf(fileId) : -1;
    if (!row || (menuIndex === -1 && row.logoFile !== fileId)) return res.status(404).json({ error: "Fichier introuvable." });

    const ext = fileId.split(".")[1];
    const buffer = await storage.get(`brief/${row.id}/${fileId}`);
    const name = menuIndex === -1 ? `logo.${ext}` : `menu-${menuIndex + 1}.${ext}`;
    res.set({
      "Content-Type": MIME_BY_EXT[ext],
      "Content-Disposition": `attachment; filename="${name}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    });
    res.send(buffer);
  } catch (err) {
    console.error("download error:", err);
    res.status(404).json({ error: "Fichier introuvable." });
  }
}

async function getMessages(req, res) {
  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
}

async function markRead(req, res) {
  try {
    const msg = await prisma.contactMessage.update({
      where: { id: Number(req.params.id) },
      data: { read: true },
    });
    res.json(msg);
  } catch {
    res.status(404).json({ error: "Message introuvable" });
  }
}

async function deleteMessage(req, res) {
  try {
    const existing = await prisma.contactMessage.findUnique({ where: { id: Number(req.params.id) } });
    if (existing) {
      const ids = [...(existing.menuFiles || []), existing.logoFile].filter(Boolean);
      await Promise.all(ids.map((fileId) => storage.remove(`brief/${existing.id}/${fileId}`)));
    }
    await prisma.contactMessage.delete({
      where: { id: Number(req.params.id) },
    });
    res.json({ ok: true });
  } catch {
    res.status(404).json({ error: "Message introuvable" });
  }
}

async function replyMessage(req, res) {
  const { replyMessage: reply } = req.body;
  if (!reply?.trim())
    return res.status(400).json({ error: "Réponse vide" });

  try {
    const msg = await prisma.contactMessage.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!msg) return res.status(404).json({ error: "Message introuvable" });
    if (!msg.email)
      return res.status(400).json({ error: "Aucun email pour ce contact : rappelez-le par téléphone." });

    await sendReply({ to: msg.email, name: msg.name, replyMessage: reply });

    await prisma.contactMessage.update({
      where: { id: msg.id },
      data: { replied: true, read: true },
    });

    res.json({ ok: true });
  } catch (err) {
    console.error("reply error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
}

module.exports = { submitContact, updateBrief, requireBriefToken, receiveFile, uploadBriefFile, deleteBriefFile, downloadBriefFile, getMessages, markRead, deleteMessage, replyMessage };
