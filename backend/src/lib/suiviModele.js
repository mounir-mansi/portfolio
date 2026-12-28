// Étapes affichées au client sur la page /fr/suivi. Le modèle est commun ; l'état de chaque étape est dans backend/data/suivi/<client>.json.
// Statuts : fait | encours | client (le client doit agir) | avenir.
// « client » : phrase affichée quand c'est au client de jouer.
const PHASES = [
  {
    titre: "Démarrage",
    etapes: [
      {
        id: "elements",
        titre: "Éléments à me fournir",
        client: "Quand vous aurez finalisé la création de votre société, cliquez sur « Éléments à me fournir » ci-dessous pour remplir : informations de votre société, fournisseur, adresse e-mail de réception, noms de domaine.",
        boutique: true,
      },
    ],
  },
  {
    titre: "Maquette",
    etapes: [
      { id: "maquette", titre: "Maquette de votre site" },
      { id: "valid-maquette", titre: "Validation de la maquette", validation: true, client: "Regardez la maquette, puis dites-moi ci-dessous si elle vous convient ou ce que vous voulez changer." },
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
            // Réponse du client possible tant que l'étape n'est pas terminée (voir POST /api/suivi/validation)
            validable: Boolean(e.validation) && statut !== "fait",
            // Accès à une maquette en ligne : lien https uniquement, identifiant et mot de passe écrits par Mounir dans le fichier du client
            lien: typeof e2.lien === "string" && /^https:\/\/[^\s]+$/.test(e2.lien) ? e2.lien.slice(0, 200) : "",
            identifiant: typeof e2.identifiant === "string" ? e2.identifiant.slice(0, 60) : "",
            motdepasse: typeof e2.motdepasse === "string" ? e2.motdepasse.slice(0, 100) : "",
          };
        }),
    }))
    .filter((p) => p.etapes.length > 0);
  return { phases, total, faites };
}

module.exports = { PHASES, STATUTS, assembler };
