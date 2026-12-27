// Mention de franchise en base de TVA (micro-entreprise). Même règle que frontend/src/data/legal.js (vatArticle) :
// l'article 293 B du CGI est recodifié « article L. 223-3 du CIBS » à partir du 1er janvier 2027 (impots.gouv.fr).
const CIBS_DEPUIS = new Date("2027-01-01T00:00:00");

function mentionTva(date = new Date()) {
  return date >= CIBS_DEPUIS ? "TVA non applicable, article L. 223-3 du CIBS." : "TVA non applicable, art. 293 B du CGI.";
}

module.exports = { mentionTva };
