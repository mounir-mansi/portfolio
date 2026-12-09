import { useEffect, useState, useSyncExternalStore } from "react";
import "./FonctionMock.css";

// Aperçus animés des fonctions sur mesure (réservation, rendez-vous, commande, paiement, avis, devis, fidélité).
// Ce sont des illustrations : les données sont fictives et l'écran se rejoue en boucle. Mouvement réduit ou prérendu : l'écran final, fixe.
const REDUIT = "(prefers-reduced-motion: reduce)";
const mouvementAutorise = () => !window.matchMedia(REDUIT).matches;
const abonnerMouvement = (rappel) => {
  const mq = window.matchMedia(REDUIT);
  mq.addEventListener("change", rappel);
  return () => mq.removeEventListener("change", rappel);
};

// Numéro d'étape qui défile de 0 à n - 1 en boucle ; l'écran final (n - 1) reste affiché si l'animation est coupée
function useEtape(n, ms) {
  const mouvement = useSyncExternalStore(abonnerMouvement, mouvementAutorise, () => false);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!mouvement) return undefined;
    const id = setInterval(() => setI((x) => (x + 1) % n), ms);
    return () => clearInterval(id);
  }, [n, ms, mouvement]);
  return mouvement ? i : n - 1;
}

const on = (condition, base, actif) => (condition ? `${base} ${actif}` : base);

function Cadre({ titre, children }) {
  return (
    <div className="fm">
      <div className="fm-bar" aria-hidden="true"><i /><i /><i /><span>{titre}</span></div>
      <div className="fm-body">{children}</div>
    </div>
  );
}

function Reservation() {
  const s = useEtape(6, 1100);
  const jours = ["Ven 12", "Sam 13", "Dim 14"];
  const heures = ["19:00", "19:30", "20:00", "20:30", "21:00"];
  return (
    <Cadre titre="Réserver une table">
      <p className="fm-label">Date</p>
      <div className="fm-row">{jours.map((j, i) => <span key={j} className={on(s >= 1 && i === 1, "fm-chip", "is-on")}>{j}</span>)}</div>
      <p className="fm-label">Personnes</p>
      <div className="fm-row"><span className="fm-chip fm-chip--sq">−</span><strong className="fm-num">{s >= 1 ? 4 : 2}</strong><span className="fm-chip fm-chip--sq">+</span></div>
      <p className="fm-label">Heure</p>
      <div className="fm-row">{heures.map((h, i) => <span key={h} className={on(s >= 2 && i === 2, "fm-chip", "is-on") + (i === 4 ? " is-off" : "")}>{h}</span>)}</div>
      <span className={on(s === 3, "fm-btn", "is-press") + (s >= 4 ? " is-done" : "")}>{s >= 4 ? "✓ Réservation envoyée" : "Réserver"}</span>
      <p className={on(s >= 4, "fm-note", "is-show")}>Confirmation envoyée par email au client et à vous.</p>
    </Cadre>
  );
}

function RendezVous() {
  const s = useEtape(4, 1400);
  const jours = ["Lun", "Mar", "Mer", "Jeu", "Ven"];
  const heures = ["09:00", "10:30", "14:00", "15:30"];
  const pris = new Set(["0-0", "1-2", "2-1", "3-3", "4-0", "4-1"]);
  return (
    <Cadre titre="Prendre rendez-vous">
      <div className="fm-grid" style={{ "--cols": jours.length }}>
        {jours.map((j) => <b key={j} className="fm-head">{j}</b>)}
        {heures.flatMap((h, r) => jours.map((j, c) => {
          const cle = `${c}-${r}`;
          const choisi = c === 2 && r === 2;
          const bloque = pris.has(cle) || (choisi && s >= 2);
          return <span key={cle} className={on(bloque, "fm-slot", "is-off") + (choisi && s >= 1 ? (s >= 2 ? " is-booked" : " is-on") : "")}>{choisi && s >= 2 ? "Pris" : h}</span>;
        }))}
      </div>
      <p className="fm-legend"><i className="is-on" /> votre créneau <i className="is-off" /> déjà pris : bloqué</p>
      <p className={on(s >= 2, "fm-note", "is-show")}>✓ Rendez-vous confirmé, le créneau n'est plus proposé.</p>
    </Cadre>
  );
}

function Commande() {
  const s = useEtape(5, 1200);
  const lignes = [["Baguette tradition", "1,30 €"], ["Croissant", "1,20 €"], ["Tarte aux fraises", "18,00 €"]];
  const qte = [s >= 1 ? 2 : 0, s >= 2 ? 3 : 0, s >= 2 ? 1 : 0];
  const total = (qte[0] * 1.3 + qte[1] * 1.2 + qte[2] * 18).toFixed(2).replace(".", ",");
  return (
    <Cadre titre="Commander à retirer">
      {lignes.map(([nom, prix], i) => (
        <div key={nom} className="fm-line">
          <span>{nom}<small>{prix}</small></span>
          <em className={on(qte[i] > 0, "fm-qty", "is-on")}>× {qte[i]}</em>
        </div>
      ))}
      <p className="fm-label">Retrait</p>
      <div className="fm-row">{["12:15", "12:30", "12:45"].map((h, i) => <span key={h} className={on(s >= 3 && i === 1, "fm-chip", "is-on")}>{h}</span>)}</div>
      <div className="fm-total"><span>Total</span><strong>{total} €</strong></div>
      <span className={"fm-btn" + (s >= 4 ? " is-done" : "")}>{s >= 4 ? "✓ Commande envoyée" : "Commander · payer au retrait"}</span>
    </Cadre>
  );
}

function Paiement() {
  const s = useEtape(6, 1100);
  const numero = ["", "4242", "4242 4242", "4242 4242 4242 4242", "4242 4242 4242 4242", "4242 4242 4242 4242"][s];
  return (
    <Cadre titre="Paiement sécurisé">
      <div className="fm-total"><span>Votre commande</span><strong>24,50 €</strong></div>
      <p className="fm-label">Numéro de carte</p>
      <div className="fm-field">{numero || <span className="fm-ph">•••• •••• •••• ••••</span>}{s >= 1 && s <= 3 && <b className="fm-caret" />}</div>
      <div className="fm-row"><span className="fm-field fm-field--s">{s >= 3 ? "12 / 28" : <span className="fm-ph">MM / AA</span>}</span><span className="fm-field fm-field--s">{s >= 3 ? "•••" : <span className="fm-ph">CVC</span>}</span></div>
      <span className={on(s === 4, "fm-btn", "is-press") + (s >= 5 ? " is-done" : "")}>{s >= 5 ? "✓ Paiement accepté" : "Payer 24,50 €"}</span>
      <p className="fm-secure"><i aria-hidden="true" /> Paiement sécurisé par Stripe</p>
    </Cadre>
  );
}

function Avis() {
  const s = useEtape(3, 1700);
  return (
    <Cadre titre="Vos avis clients">
      <div className="fm-stars-big" aria-hidden="true">★★★★★</div>
      <p className="fm-label">Les avis de vos vrais clients, dès l'accueil</p>
      {[0, 1, 2].map((i) => (
        <div key={i} className={on(s === i, "fm-review", "is-on")}>
          <span className="fm-stars" aria-hidden="true">★★★★★</span>
          <i className="fm-skel" style={{ width: `${88 - i * 10}%` }} />
          <i className="fm-skel" style={{ width: `${62 + i * 8}%` }} />
          <small>Avis de votre client</small>
        </div>
      ))}
    </Cadre>
  );
}

function Devis() {
  const s = useEtape(6, 1100);
  return (
    <Cadre titre="Demande de devis">
      <p className="fm-label">Votre besoin</p>
      <div className="fm-field">{s >= 1 ? "Fuite sous l'évier" : <span className="fm-ph">Choisir…</span>}<em aria-hidden="true">▾</em></div>
      <i className="fm-skel" style={{ width: "92%" }} /><i className="fm-skel" style={{ width: "70%" }} />
      <p className="fm-label">Photos</p>
      <div className="fm-row">{[0, 1, 2].map((i) => <span key={i} className={on(s >= i + 2, "fm-photo", "is-on")} />)}</div>
      <span className={"fm-btn" + (s >= 5 ? " is-done" : "")}>{s >= 5 ? "✓ Demande envoyée" : "Envoyer ma demande"}</span>
      <p className={on(s >= 5, "fm-note", "is-show")}>Vous recevez la demande complète par email.</p>
    </Cadre>
  );
}

function Fidelite() {
  const s = useEtape(6, 900);
  const remplis = Math.min(2 + s, 7);
  return (
    <Cadre titre="Carte de fidélité">
      <div className="fm-loyalty">
        <strong>Votre commerce</strong>
        <div className="fm-stamps">{Array.from({ length: 10 }, (_, i) => <span key={i} className={on(i < remplis, "fm-stamp", "is-on")}>{i < remplis ? "✓" : i + 1}</span>)}</div>
      </div>
      <p className="fm-note is-show">Plus que {10 - remplis} tampons pour la prochaine récompense.</p>
      <p className="fm-label">Vos offres partent par email ou WhatsApp</p>
      <div className="fm-row"><span className="fm-chip is-on">−10 % ce week-end</span></div>
    </Cadre>
  );
}

function PanelAdmin() {
  const s = useEtape(5, 1200);
  const horaires = "Lun–Sam : 11h–23h";
  const texte = ["", horaires.slice(0, 6), horaires.slice(0, 12), horaires, horaires][s];
  return (
    <Cadre titre="Votre espace admin">
      <p className="fm-label">Page d'accueil · Horaires</p>
      <div className="fm-field">{texte || <span className="fm-ph">Écrire ici…</span>}{s >= 1 && s <= 2 && <b className="fm-caret" />}</div>
      <p className="fm-label">Photo du haut de page</p>
      <div className="fm-row"><span className="fm-photo is-on" /><span className="fm-chip">Changer la photo</span></div>
      <span className={on(s === 3, "fm-btn", "is-press") + (s >= 4 ? " is-done" : "")}>{s >= 4 ? "✓ Modification en ligne" : "Enregistrer"}</span>
      <p className="fm-secure"><i aria-hidden="true" /> Accès protégé par identifiant et mot de passe</p>
    </Cadre>
  );
}

function PackBlog() {
  const s = useEtape(5, 1200);
  const titre = "Nos nouveautés de l'hiver";
  const texte = ["", titre.slice(0, 8), titre.slice(0, 17), titre, titre][s];
  return (
    <Cadre titre="Nouvel article">
      <p className="fm-label">Titre</p>
      <div className="fm-field">{texte || <span className="fm-ph">Titre de l'article</span>}{s >= 1 && s <= 2 && <b className="fm-caret" />}</div>
      <p className="fm-label">Texte</p>
      <i className="fm-skel" style={{ width: "96%" }} /><i className="fm-skel" style={{ width: "88%" }} /><i className="fm-skel" style={{ width: "64%" }} />
      <span className={on(s === 3, "fm-btn", "is-press") + (s >= 4 ? " is-done" : "")}>{s >= 4 ? "✓ Article publié" : "Publier"}</span>
      <p className={on(s >= 4, "fm-note", "is-show")}>Visible sur la page d'actualités de votre site.</p>
    </Cadre>
  );
}

function Modifications() {
  const s = useEtape(4, 1500);
  return (
    <Cadre titre="Votre message">
      <div className={on(s >= 0, "fm-bubble", "is-in")}>Pouvez-vous changer mes horaires de vacances ?</div>
      <div className={on(s >= 1, "fm-bubble fm-bubble--me", "is-in")}>Je m'en occupe.</div>
      <div className={on(s >= 2, "fm-bubble fm-bubble--me", "is-in")}>✓ C'est modifié, vous pouvez vérifier sur votre site.</div>
      <p className={on(s >= 3, "fm-note", "is-show")}>Une petite modification : environ 30 minutes.</p>
    </Cadre>
  );
}

function EmailsPro() {
  const s = useEtape(3, 1700);
  return (
    <Cadre titre="contact@votre-commerce.fr">
      {[0, 1, 2].map((i) => (
        <div key={i} className={on(s === i, "fm-mail", "is-on")}>
          <span className="fm-avatar" aria-hidden="true">{["M", "S", "L"][i]}</span>
          <span className="fm-mail-text"><i className="fm-skel" style={{ width: `${70 - i * 8}%` }} /><i className="fm-skel" style={{ width: `${50 + i * 10}%` }} /></span>
          {s === i && <em className="fm-badge">Nouveau</em>}
        </div>
      ))}
      <p className="fm-secure"><i aria-hidden="true" /> Vos messages arrivent dans la boîte de vos clients</p>
    </Cadre>
  );
}

const MOCKS = { paneladmin: PanelAdmin, packblog: PackBlog, modifications: Modifications, emailspro: EmailsPro, reservation: Reservation, rendezvous: RendezVous, commande: Commande, paiement: Paiement, avis: Avis, devis: Devis, fidelite: Fidelite };
const DESCRIPTIONS = {
  paneladmin: "Aperçu animé : vous changez un texte dans votre espace admin, puis vous l'enregistrez.",
  packblog: "Aperçu animé : vous écrivez un article dans votre admin, puis vous le publiez.",
  modifications: "Aperçu animé : vous écrivez ce que vous voulez changer, et la modification est faite.",
  emailspro: "Aperçu animé : une boîte mail à votre nom de domaine qui reçoit des messages.",
  reservation: "Aperçu animé : un client choisit la date, le nombre de personnes et l'heure, puis réserve.",
  rendezvous: "Aperçu animé : un client choisit un créneau libre, qui est ensuite bloqué.",
  commande: "Aperçu animé : un client compose sa commande et choisit son créneau de retrait.",
  paiement: "Aperçu animé : un client paie sa commande par carte, de façon sécurisée.",
  avis: "Aperçu animé : les avis de vos clients affichés sur votre site.",
  devis: "Aperçu animé : un client décrit son besoin, joint des photos et envoie sa demande.",
  fidelite: "Aperçu animé : une carte de fidélité numérique dont les tampons se remplissent.",
};

export default function FonctionMock({ kind }) {
  const Mock = MOCKS[kind];
  if (!Mock) return null;
  return (
    <div role="img" aria-label={DESCRIPTIONS[kind]}>
      <Mock />
    </div>
  );
}
