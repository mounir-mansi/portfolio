const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/auth");
const { upload, uploadFixed } = require("../middleware/handleUpload");

const { login, logout, me } = require("../controllers/authController");
const { submitContact, updateBrief, requireBriefToken, receiveFile, uploadBriefFile, deleteBriefFile, downloadBriefFile, getMessages, markRead, deleteMessage, replyMessage } = require("../controllers/contactController");
const { getProjects, getAllProjects, getProjectById, createProject, updateProject, deleteProject, toggleVisible } = require("../controllers/projectController");
const { getSkills, createSkill, updateSkill, deleteSkill } = require("../controllers/skillController");
const { getSections, uploadSection } = require("../controllers/sectionController");
const { getReviews, submitReview, getAllReviews, setReviewStatus, deleteReview } = require("../controllers/reviewController");
const { createPaiementSession } = require("../controllers/paiementController");
const { getSuivi, envoyerElements, enregistrerValidation } = require("../controllers/suiviController");

// Auth
router.post("/login", login);
router.post("/logout", logout);
router.get("/admin/me", verifyToken, me);

// Contact
router.post("/contact", submitContact);
router.patch("/contact/brief", updateBrief);
router.post("/contact/brief/files", requireBriefToken, receiveFile, uploadBriefFile);
router.delete("/contact/brief/files/:fileId", requireBriefToken, deleteBriefFile);
router.get("/admin/messages/:id/files/:fileId", verifyToken, downloadBriefFile);
router.get("/admin/messages", verifyToken, getMessages);
router.patch("/admin/messages/:id/read", verifyToken, markRead);
router.delete("/admin/messages/:id", verifyToken, deleteMessage);
router.post("/admin/messages/:id/reply", verifyToken, replyMessage);

// Avis clients (dépôt public, publication après validation dans l'admin)
router.get("/api/reviews", getReviews);
router.post("/api/reviews", submitReview);
router.get("/admin/reviews", verifyToken, getAllReviews);
router.patch("/admin/reviews/:id/status", verifyToken, setReviewStatus);
router.delete("/admin/reviews/:id", verifyToken, deleteReview);

// Page de paiement intégrée : session Stripe créée à partir d'un lien personnel signé
router.post("/api/paiement/session", createPaiementSession);

// Page de suivi du projet d'un client : avancement lu à partir d'un lien personnel signé
router.post("/api/suivi", getSuivi);
router.post("/api/suivi/elements", envoyerElements);
router.post("/api/suivi/validation", enregistrerValidation);

// Projets
router.get("/api/projects", getProjects);
router.get("/api/projects/:id", getProjectById);
router.get("/admin/projects", verifyToken, getAllProjects);
router.post("/admin/projects", verifyToken, upload("projects").single("image"), createProject);
router.put("/admin/projects/:id", verifyToken, upload("projects").single("image"), updateProject);
router.patch("/admin/projects/:id/visible", verifyToken, toggleVisible);
router.delete("/admin/projects/:id", verifyToken, deleteProject);

// Skills
router.get("/api/skills", getSkills);
router.post("/admin/skills", verifyToken, createSkill);
router.put("/admin/skills/:id", verifyToken, updateSkill);
router.delete("/admin/skills/:id", verifyToken, deleteSkill);

// Sections
router.get("/api/sections", getSections);
router.post("/admin/sections/:slot", verifyToken, (req, res, next) => {
  uploadFixed(`sections/${req.params.slot}`)(req, res, next);
}, uploadSection);

module.exports = router;
