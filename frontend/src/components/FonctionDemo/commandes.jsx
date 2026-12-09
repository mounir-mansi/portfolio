import { useEffect, useState } from "react";
import { Frame, Succes, Champ, Pas, ConnexionGoogle, Duo, ProFrame, Stats } from "./ui";
import { euros, telValide, chiffres } from "./outils";

// Panier partagé par les deux démos : { id: quantité }
const total = (articles, panier) => articles.reduce((s, a) => s + (panier[a.id] || 0) * a.prix, 0);
const nombre = (panier) => Object.values(panier).reduce((s, q) => s + q, 0);
const resume = (articles, panier) => articles.filter((a) => panier[a.id]).map((a) => `${panier[a.id]} × ${a.nom}`).join(", ");

function Ligne({ article, quantite, onChange }) {
  return (
    <li className="fd-product">
      <span><strong>{article.nom}</strong><small>{article.desc}</small></span>
      <b>{euros(article.prix)}</b>
      <Pas valeur={quantite} onChange={onChange} label={article.nom} />
    </li>
  );
}

// ---------- Commande à retirer ----------
// Vue client : la carte, le retrait, la confirmation. Vue commerçant : les commandes reçues, à marquer « prête ».
const CARTE = {
  Pains: [
    { id: "bag", nom: "Baguette tradition", desc: "Cuite ce matin", prix: 130 },
    { id: "cam", nom: "Pain de campagne", desc: "Levain, 800 g", prix: 480 },
    { id: "ses", nom: "Pain aux céréales", desc: "Graines, 500 g", prix: 390 },
  ],
  Viennoiseries: [
    { id: "cro", nom: "Croissant", desc: "Pur beurre", prix: 120 },
    { id: "pac", nom: "Pain au chocolat", desc: "Deux barres", prix: 135 },
    { id: "chs", nom: "Chausson aux pommes", desc: "Fait maison", prix: 150 },
  ],
  Pâtisseries: [
    { id: "tar", nom: "Tarte aux fraises", desc: "4 parts", prix: 1800 },
    { id: "eclc", nom: "Éclair café", desc: "À l'unité", prix: 380 },
    { id: "par", nom: "Paris-Brest", desc: "Individuel", prix: 420 },
  ],
};
const TOUS = Object.values(CARTE).flat();
const CRENEAUX = ["12:00", "12:30", "13:00", "16:00", "16:30", "17:00", "17:30", "18:00"];

function CommandeClient({ onAjouter, numero }) {
  const [categorie, setCategorie] = useState("Pains");
  const [panier, setPanier] = useState({});
  const [etape, setEtape] = useState("carte");
  const [jour, setJour] = useState("Aujourd'hui");
  const [heure, setHeure] = useState(null);
  const [nom, setNom] = useState("");
  const [tel, setTel] = useState("");
  const [compte, setCompte] = useState(false);

  const n = nombre(panier);
  const pret = heure && nom.trim().length > 1 && telValide(tel);
  const regler = (id, q) => setPanier((p) => ({ ...p, [id]: q }));
  const recommencer = () => { setPanier({}); setEtape("carte"); setHeure(null); setNom(""); setTel(""); setCompte(false); };
  const valider = (e) => {
    e.preventDefault();
    if (!pret) return;
    onAjouter({ id: numero, nom: nom.trim(), resume: resume(TOUS, panier), retrait: `${jour} ${heure}`, montant: total(TOUS, panier), prete: false, nouveau: true });
    setEtape("ok");
  };

  return (
    <Frame marque="Maison Lévain" sous="Boulangerie · Pâtisserie" accent="#a16207" variante="client" note="Ce que voit votre client sur votre site. Rien n'est envoyé ni enregistré.">
      {etape === "ok" ? (
        <Succes
          titre="Commande envoyée"
          lignes={[["Commande", `n° ${numero}`], ["À retirer", `${jour}, ${heure}`], ["Montant", euros(total(TOUS, panier))], ["Paiement", "en boutique, au retrait"]]}
          texte="La boulangerie reçoit la commande tout de suite, et le client reçoit une confirmation par email. Voyez-la dans la vue commerçant."
          action="Nouvelle commande"
          onAction={recommencer}
        />
      ) : etape === "carte" ? (
        <div className="fd-form">
          <div className="fd-tabs" role="tablist" aria-label="Catégories">
            {Object.keys(CARTE).map((c) => <button key={c} type="button" role="tab" aria-selected={categorie === c} className={categorie === c ? "is-on" : ""} onClick={() => setCategorie(c)}>{c}</button>)}
          </div>
          <ul className="fd-products">
            {CARTE[categorie].map((a) => <Ligne key={a.id} article={a} quantite={panier[a.id] || 0} onChange={(q) => regler(a.id, q)} />)}
          </ul>
          <button type="button" className="fd-btn fd-btn--bar" disabled={n === 0} onClick={() => setEtape("retrait")}>
            <span>{n === 0 ? "Votre panier est vide" : `Voir mon panier · ${n} article${n > 1 ? "s" : ""}`}</span>
            {n > 0 && <b>{euros(total(TOUS, panier))}</b>}
          </button>
        </div>
      ) : (
        <form className="fd-form" onSubmit={valider}>
          <button type="button" className="fd-link" onClick={() => setEtape("carte")}>← Modifier ma commande</button>
          <ConnexionGoogle compte={compte} onConnect={() => { setCompte(true); setNom("Alex Martin"); setTel("06 12 34 56 78"); }} />
          <ul className="fd-recap">
            {TOUS.filter((a) => panier[a.id]).map((a) => <li key={a.id}><span>{panier[a.id]} × {a.nom}</span><b>{euros(panier[a.id] * a.prix)}</b></li>)}
            <li className="fd-recap-total"><span>Total à régler en boutique</span><b>{euros(total(TOUS, panier))}</b></li>
          </ul>
          <p className="fd-label">Retrait</p>
          <div className="fd-seg" role="radiogroup" aria-label="Jour de retrait">
            {["Aujourd'hui", "Demain"].map((j) => <button key={j} type="button" role="radio" aria-checked={jour === j} className={jour === j ? "is-on" : ""} onClick={() => setJour(j)}>{j}</button>)}
          </div>
          <div className="fd-slots">
            {CRENEAUX.map((h) => <button key={h} type="button" className={`fd-slot${heure === h ? " is-on" : ""}`} onClick={() => setHeure(h)}>{h}</button>)}
          </div>
          <div className="fd-split">
            <Champ label="Nom" id="cmd-nom"><input id="cmd-nom" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" placeholder="Votre nom" /></Champ>
            <Champ label="Téléphone" id="cmd-tel"><input id="cmd-tel" type="tel" value={tel} onChange={(e) => setTel(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="06 12 34 56 78" /></Champ>
          </div>
          <button type="submit" className="fd-btn" disabled={!pret}>{heure ? `Commander · retrait à ${heure}` : "Choisissez l'heure de retrait"}</button>
        </form>
      )}
    </Frame>
  );
}

// Liste des commandes de l'espace commerçant (retrait ou paiement)
function CommandesPro({ commandes, sous, stats, onPrete, paiement }) {
  return (
    <ProFrame sous={sous}>
      <div className="fd-form">
        <Stats items={stats} />
        <p className="fd-label">{paiement ? "Commandes payées" : "Commandes à préparer"}</p>
        <ul className="fd-rows">
          {commandes.map((c) => (
            <li key={c.id} className={`fd-row${c.nouveau ? " is-new" : ""}`}>
              <span><strong>n° {c.id} · {c.nom}{c.nouveau ? " · nouvelle" : ""}</strong><small>{c.resume} · {paiement ? euros(c.montant) : c.retrait}</small></span>
              {paiement
                ? <span className="fd-pill fd-pill--ok">Payée</span>
                : c.prete
                  ? <span className="fd-pill fd-pill--ok">Prête ✓</span>
                  : <button type="button" className="fd-mini" onClick={() => onPrete(c.id)}>Marquer prête</button>}
            </li>
          ))}
        </ul>
        <small>{paiement ? "Chaque commande arrive déjà payée par carte." : "Le client est prévenu quand sa commande est prête."}</small>
      </div>
    </ProFrame>
  );
}

export function Commande() {
  const [role, setRole] = useState("client");
  const [commandes, setCommandes] = useState([
    { id: 1040, nom: "M. Dupont", resume: "2 × Baguette tradition, 1 × Croissant", retrait: "Aujourd'hui 12:30", montant: 380, prete: true },
    { id: 1041, nom: "Mme Garcia", resume: "1 × Tarte aux fraises", retrait: "Aujourd'hui 17:00", montant: 1800, prete: false },
  ]);
  const apreparer = commandes.filter((c) => !c.prete).length;
  return (
    <Duo
      role={role}
      onRole={setRole}
      client={<CommandeClient numero={Math.max(...commandes.map((c) => c.id)) + 1} onAjouter={(c) => setCommandes((l) => [...l, c])} />}
      pro={
        <CommandesPro
          commandes={commandes}
          sous="Maison Lévain · Commandes"
          stats={[[commandes.length, "commandes"], [apreparer, "à préparer"], [euros(commandes.reduce((s, c) => s + c.montant, 0)), "du jour"]]}
          onPrete={(id) => setCommandes((l) => l.map((c) => (c.id === id ? { ...c, prete: true, nouveau: false } : c)))}
        />
      }
    />
  );
}

// ---------- Commande avec paiement par carte (Stripe) ----------
const PIZZAS = [
  { id: "mar", nom: "Margherita", desc: "Tomate, mozzarella, basilic", prix: 850 },
  { id: "dia", nom: "Diavola", desc: "Salami piquant, mozzarella", prix: 950 },
  { id: "qua", nom: "Quattro Formaggi", desc: "Quatre fromages", prix: 1100 },
  { id: "tir", nom: "Tiramisu maison", desc: "Dessert", prix: 500 },
];

const groupes = (texte) => chiffres(texte).slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
const echeance = (texte) => { const c = chiffres(texte).slice(0, 4); return c.length > 2 ? `${c.slice(0, 2)} / ${c.slice(2)}` : c; };

function PaiementClient({ onAjouter, numero }) {
  const [panier, setPanier] = useState({ mar: 1, dia: 1 });
  const [etape, setEtape] = useState("panier");
  const [nom, setNom] = useState("");
  const [numeroCarte, setNumeroCarte] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [compte, setCompte] = useState(false);

  const montant = total(PIZZAS, panier);
  const pret = nom.trim().length > 1 && chiffres(numeroCarte).length === 16 && chiffres(exp).length === 4 && chiffres(cvc).length === 3;

  useEffect(() => {
    if (etape !== "attente") return undefined;
    const id = setTimeout(() => {
      onAjouter({ id: numero, nom: nom.trim(), resume: resume(PIZZAS, panier), montant, nouveau: true });
      setEtape("ok");
    }, 1500);
    return () => clearTimeout(id);
  }, [etape]); // eslint-disable-line react-hooks/exhaustive-deps

  const recommencer = () => { setPanier({ mar: 1, dia: 1 }); setEtape("panier"); setNom(""); setNumeroCarte(""); setExp(""); setCvc(""); setCompte(false); };

  return (
    <Frame marque="Il Subito" sous="Pizzeria · Toulouse" accent="#4f46e5" variante="client" note="Ce que voit votre client. Aucune vraie carte n'est demandée, rien n'est envoyé ni enregistré.">
      {etape === "ok" ? (
        <Succes
          titre="Paiement accepté"
          lignes={[["Commande", `n° ${numero}`], ["Montant payé", euros(montant)], ["Carte", `•••• ${chiffres(numeroCarte).slice(-4)}`]]}
          texte="La pizzeria reçoit la commande déjà payée, et le client reçoit son reçu par email. Voyez-la dans la vue commerçant."
          action="Nouvelle commande"
          onAction={recommencer}
        />
      ) : etape === "panier" ? (
        <div className="fd-form">
          <ul className="fd-products">
            {PIZZAS.map((a) => <Ligne key={a.id} article={a} quantite={panier[a.id] || 0} onChange={(q) => setPanier((p) => ({ ...p, [a.id]: q }))} />)}
          </ul>
          <button type="button" className="fd-btn fd-btn--bar" disabled={nombre(panier) === 0} onClick={() => setEtape("paiement")}>
            <span>{nombre(panier) === 0 ? "Votre panier est vide" : "Passer au paiement"}</span>
            {nombre(panier) > 0 && <b>{euros(montant)}</b>}
          </button>
        </div>
      ) : (
        <form className="fd-form" onSubmit={(e) => { e.preventDefault(); if (pret && etape === "paiement") setEtape("attente"); }}>
          <button type="button" className="fd-link" onClick={() => setEtape("panier")} disabled={etape === "attente"}>← Modifier ma commande</button>
          <ConnexionGoogle compte={compte} onConnect={() => { setCompte(true); setNom("Alex Martin"); }} />
          <div className="fd-recap-total fd-recap-total--solo"><span>Total à payer</span><b>{euros(montant)}</b></div>
          <Champ label="Nom sur la carte" id="pay-nom"><input id="pay-nom" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="cc-name" placeholder="Prénom Nom" /></Champ>
          <Champ label="Numéro de carte" id="pay-num"><input id="pay-num" value={numeroCarte} onChange={(e) => setNumeroCarte(groupes(e.target.value))} inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" maxLength={19} /></Champ>
          <div className="fd-split">
            <Champ label="Expiration" id="pay-exp"><input id="pay-exp" value={exp} onChange={(e) => setExp(echeance(e.target.value))} inputMode="numeric" autoComplete="off" placeholder="MM / AA" maxLength={7} /></Champ>
            <Champ label="Code" id="pay-cvc"><input id="pay-cvc" value={cvc} onChange={(e) => setCvc(chiffres(e.target.value).slice(0, 3))} inputMode="numeric" autoComplete="off" placeholder="123" maxLength={3} /></Champ>
          </div>
          <button type="button" className="fd-link" onClick={() => { setNom("Alex Martin"); setNumeroCarte("4242 4242 4242 4242"); setExp("12 / 30"); setCvc("123"); }}>Remplir avec une carte de test</button>
          <button type="submit" className="fd-btn" disabled={!pret || etape === "attente"}>
            {etape === "attente" ? <><i className="fd-spin" aria-hidden="true" /> Paiement en cours…</> : `Payer ${euros(montant)}`}
          </button>
          <p className="fd-secure"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></svg> Paiement sécurisé par Stripe</p>
        </form>
      )}
    </Frame>
  );
}

export function Paiement() {
  const [role, setRole] = useState("client");
  const [commandes, setCommandes] = useState([
    { id: 2085, nom: "M. Rossi", resume: "1 × Margherita, 1 × Tiramisu maison", montant: 1350 },
    { id: 2086, nom: "Mme Leroy", resume: "2 × Diavola", montant: 1900 },
  ]);
  return (
    <Duo
      role={role}
      onRole={setRole}
      client={<PaiementClient numero={Math.max(...commandes.map((c) => c.id)) + 1} onAjouter={(c) => setCommandes((l) => [...l, c])} />}
      pro={
        <CommandesPro
          paiement
          commandes={commandes}
          sous="Il Subito · Commandes payées"
          stats={[[commandes.length, "commandes"], [euros(commandes.reduce((s, c) => s + c.montant, 0)), "encaissé"], [commandes.filter((c) => c.nouveau).length, "nouvelles"]]}
        />
      }
    />
  );
}
