import { useClient } from "./outils";
import { Reservation, RendezVous } from "./reservations";
import { Commande, Paiement } from "./commandes";
import { PaiementRdv } from "./paiementrdv";
import { Avis, Devis, Fidelite } from "./autres";
import { PanelAdmin, PackBlog, Modifications, EmailsPro } from "./options";
import "./FonctionDemo.css";

// Démos interactives des fonctions sur mesure et des options : le visiteur les essaie vraiment (rien n'est envoyé ni enregistré).
const DEMOS = {
  reservation: Reservation, rendezvous: RendezVous, commande: Commande, paiement: Paiement, paiementrdv: PaiementRdv, avis: Avis, devis: Devis, fidelite: Fidelite,
  paneladmin: PanelAdmin, packblog: PackBlog, modifications: Modifications, emailspro: EmailsPro,
};

export default function FonctionDemo({ kind }) {
  const Demo = DEMOS[kind];
  const client = useClient();
  if (!Demo) return null;
  // Prérendu : un cadre vide de la bonne taille (les dates et les saisies n'existent que dans le navigateur)
  if (!client) return <div className="fd fd-vide" aria-hidden="true" />;
  return <Demo />;
}
