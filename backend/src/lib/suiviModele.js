// Étapes affichées au client sur la page /fr/suivi. Le modèle est commun ; l'état de chaque étape est dans backend/data/suivi/<client>.json.
// Statuts : fait | encours | client (le client doit agir) | avenir.
// « client » : phrase affichée quand c'est au client de jouer.
const PHASES = [
  {
    titre: "Démarrage",
    etapes: [
      { id: "contrat", titre: "Contrat signé" },
      { id: "sepa", titre: "Autorisation de prélèvement SEPA signée" },
      {
        id: "elements",
        titre: "Éléments à me fournir",
        client: "Logo, informations de votre société (forme, pays, numéro d'entreprise, TVA), nom de votre fournisseur, adresse e-mail qui recevra les demandes des clients, et les 3 noms de domaine à votre nom.",
        boutique: true,
      },
      { id: "prelevement", titre: "Premier prélèvement" },
    ],
  },
  {
    titre: "Maquette",
    etapes: [
      { id: "maquette", titre: "Maquette de votre site" },
      { id: "valid-maquette", titre: "Validation de la maquette", client: "Regardez la maquette et dites-moi si elle vous convient, ou ce que vous voulez changer." },
    ],
  },
  {
    titre: "Installation",
    boutique: true,
    etapes: [
      { id: "serveur", titre: "Serveur" },
      { id: "prestashop", titre: "PrestaShop et thème personnalisé" },
      { id: "module", titre: "Module de synchronisation et licence" },
      { id: "fournisseur", titre: "Connexion au fournisseur et catalogue" },
      { id: "legal", titre: "Pages légales et vérification d'âge" },
    ],
  },
  {
    titre: "Vente",
    boutique: true,
    etapes: [
      { id: "livraison", titre: "Livraison, frais de port et taxes" },
      { id: "emails", titre: "E-mails de commande et d'expédition" },
      { id: "stripe", titre: "Connexion Stripe et test de paiement" },
    ],
  },
  {
    titre: "Mise en ligne",
    etapes: [
      { id: "valid-final", titre: "Relecture et validation avant ouverture", client: "Parcourez le site et dites-moi si je peux l'ouvrir au public." },
      { id: "domaines", titre: "Noms de domaine et HTTPS" },
      { id: "en-ligne", titre: "Mise en ligne" },
      { id: "test-reel", titre: "Commande réelle de test", boutique: true },
    ],
  },
  {
    titre: "Après la mise en ligne",
    etapes: [
      { id: "acces", titre: "Sauvegardes, remise des accès et prise en main" },
      { id: "suivi15", titre: "Suivi pendant 15 jours" },
    ],
  },
];

const STATUTS = ["fait", "encours", "client", "avenir"];

// Assemble le modèle et l'état d'un client. Une étape « boutique » n'apparaît que si le client a une boutique.
function assembler(client) {
  const etats = (client && client.etapes) || {};
  const boutique = Boolean(client && client.boutique);
  let total = 0;
  let faites = 0;
  const phases = PHASES.filter((p) => boutique || !p.boutique)
    .map((p) => ({
      titre: p.titre,
      etapes: p.etapes
        .filter((e) => boutique || !e.boutique)
        .map((e) => {
          const e2 = etats[e.id] || {};
          const statut = STATUTS.includes(e2.statut) ? e2.statut : "avenir";
          total += 1;
          if (statut === "fait") faites += 1;
          return {
            id: e.id,
            titre: e.titre,
            statut,
            date: typeof e2.date === "string" ? e2.date : "",
            note: typeof e2.note === "string" ? e2.note : "",
            aFaire: statut === "client" && e.client ? e.client : "",
          };
        }),
    }))
    .filter((p) => p.etapes.length > 0);
  return { phases, total, faites };
}

module.exports = { PHASES, STATUTS, assembler };
