// Formules payables en 24 mensualités par prélèvement SEPA sur la page /fr/paiement.
// Prix en centimes, TVA non applicable (art. 293 B du CGI). Doivent rester alignés sur frontend/src/data/services.js (TARIFS)
// et sur stripe-mandev/formules.mjs : on ne change un prix qu'à un seul endroit d'abord (le site), puis ici.
const OCCURRENCES = 24;

const FORMULES = {
  site1: { nom: "Site 1 page + Contact", mensualite: 3900 },
  site3: { nom: "Site 3 pages", mensualite: 4900 },
  site5: { nom: "Site 5 pages et plus", mensualite: 6900 },
};

module.exports = { FORMULES, OCCURRENCES };
