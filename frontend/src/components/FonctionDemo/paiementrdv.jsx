import { useEffect, useState } from "react";
import { Frame, Succes, Champ } from "./ui";
import { cle as cleJour, prochainsJours, jourCourt, jourLong, euros, chiffres } from "./outils";

// Démo « paiement d'un acompte à la réservation » : le client choisit une prestation, un créneau, puis règle l'acompte par carte.
// Aucune vraie carte n'est demandée, rien n'est envoyé ni enregistré. Prix en centimes.
const PRESTATIONS = [
  { id: "coupe", nom: "Coupe et brushing", duree: 45, prix: 3500, acompte: 0 },
  { id: "couleur", nom: "Couleur et coupe", duree: 150, prix: 9500, acompte: 3000 },
  { id: "mariage", nom: "Coiffure de mariage (essai)", duree: 90, prix: 12000, acompte: 5000 },
];
const HEURES = ["09:00", "10:30", "14:00", "15:30", "17:00"];
const PRIS = { 0: ["10:30", "15:30"], 1: ["09:00"], 2: ["14:00", "17:00"] };

const groupes = (texte) => chiffres(texte).slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
const echeance = (texte) => { const c = chiffres(texte).slice(0, 4); return c.length > 2 ? `${c.slice(0, 2)} / ${c.slice(2)}` : c; };

export function PaiementRdv() {
  const [etape, setEtape] = useState("prestation");
  const [prestation, setPrestation] = useState("couleur");
  const [jour, setJour] = useState(0);
  const [heure, setHeure] = useState(null);
  const [nom, setNom] = useState("");
  const [numero, setNumero] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");

  const jours = prochainsJours(6, true);
  const p = PRESTATIONS.find((x) => x.id === prestation);
  const j = jours[jour];
  const pris = PRIS[jour % 3] || [];
  const reste = p.prix - p.acompte;
  const pret = nom.trim().length > 1 && chiffres(numero).length === 16 && chiffres(exp).length === 4 && chiffres(cvc).length === 3;

  useEffect(() => {
    if (etape !== "attente") return undefined;
    const id = setTimeout(() => setEtape("ok"), 1500);
    return () => clearTimeout(id);
  }, [etape]);

  const recommencer = () => { setEtape("prestation"); setHeure(null); setJour(0); setNom(""); setNumero(""); setExp(""); setCvc(""); };

  // Une prestation sans acompte se confirme directement : pas d'écran de carte
  const continuerCreneau = () => (p.acompte > 0 ? setEtape("carte") : setEtape("ok"));

  return (
    <Frame marque="Salon Éclat" sous="Coiffure · Toulouse" accent="#9d174d" variante="client" note="Ce que voit votre cliente. Aucune vraie carte n'est demandée, rien n'est envoyé ni enregistré.">
      {etape === "ok" ? (
        <Succes
          titre={p.acompte > 0 ? "Rendez-vous confirmé" : "Rendez-vous confirmé, rien à payer en ligne"}
          lignes={[
            ["Prestation", p.nom],
            ["Jour", `${jourLong(j)}, ${heure}`],
            ...(p.acompte > 0 ? [["Acompte payé", euros(p.acompte)], ["Reste à régler au salon", euros(reste)]] : [["Prix", euros(p.prix)]]),
          ]}
          texte={p.acompte > 0
            ? "Le créneau est bloqué. La cliente reçoit sa confirmation et son reçu par email ; l'acompte est rendu si elle annule dans le délai fixé par le salon."
            : "Cette prestation courte ne demande pas d'acompte : vous choisissez, prestation par prestation, celles qui en demandent un."}
          action="Nouvelle réservation"
          onAction={recommencer}
        />
      ) : etape === "prestation" ? (
        <div className="fd-form">
          <p className="fd-label">Que souhaitez-vous faire ?</p>
          <div className="fd-cards fd-cards--one">
            {PRESTATIONS.map((x) => (
              <button key={x.id} type="button" className={`fd-card${prestation === x.id ? " is-on" : ""}`} aria-pressed={prestation === x.id} onClick={() => setPrestation(x.id)}>
                <strong>{x.nom}</strong>
                <small>{x.duree} min · {euros(x.prix)}{x.acompte > 0 ? ` · acompte ${euros(x.acompte)}` : ""}</small>
              </button>
            ))}
          </div>
          <button type="button" className="fd-btn" onClick={() => setEtape("creneau")}>Choisir un créneau</button>
        </div>
      ) : etape === "creneau" ? (
        <div className="fd-form">
          <p className="fd-chosen"><span><strong>{p.nom}</strong><small>{p.duree} min · {euros(p.prix)}</small></span><button type="button" className="fd-link" onClick={() => setEtape("prestation")}>Modifier</button></p>
          <p className="fd-label">Jour</p>
          <div className="fd-days" role="radiogroup" aria-label="Jour">
            {jours.map((d, i) => (
              <button key={cleJour(d)} type="button" role="radio" aria-checked={i === jour} className={`fd-day${i === jour ? " is-on" : ""}`} onClick={() => { setJour(i); setHeure(null); }}>
                <small>{i === 0 ? "Auj." : jourCourt(d)}</small><b>{d.getDate()}</b>
              </button>
            ))}
          </div>
          <p className="fd-label">Créneau</p>
          <div className="fd-slots fd-slots--agenda">
            {HEURES.map((h) => (
              <button key={h} type="button" disabled={pris.includes(h)} className={`fd-slot${heure === h ? " is-on" : ""}`} onClick={() => setHeure(h)}>
                {h}{pris.includes(h) && <small>Pris</small>}
              </button>
            ))}
          </div>
          <button type="button" className="fd-btn" disabled={!heure} onClick={continuerCreneau}>
            {!heure ? "Choisissez un créneau" : p.acompte > 0 ? `Continuer · acompte ${euros(p.acompte)}` : "Confirmer le rendez-vous"}
          </button>
        </div>
      ) : (
        <form className="fd-form" onSubmit={(e) => { e.preventDefault(); if (pret && etape === "carte") setEtape("attente"); }}>
          <button type="button" className="fd-link" onClick={() => setEtape("creneau")} disabled={etape === "attente"}>← Modifier mon créneau</button>
          <p className="fd-chosen"><span><strong>{p.nom}</strong><small>{jourLong(j)}, {heure}</small></span></p>
          <div className="fd-recap-total fd-recap-total--solo"><span>Acompte à payer maintenant</span><b>{euros(p.acompte)}</b></div>
          <small>Reste {euros(reste)} à régler au salon. Acompte rendu si vous annulez dans le délai indiqué.</small>
          <Champ label="Nom sur la carte" id="acompte-nom"><input id="acompte-nom" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="cc-name" placeholder="Prénom Nom" /></Champ>
          <Champ label="Numéro de carte" id="acompte-num"><input id="acompte-num" value={numero} onChange={(e) => setNumero(groupes(e.target.value))} inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" maxLength={19} /></Champ>
          <div className="fd-split">
            <Champ label="Expiration" id="acompte-exp"><input id="acompte-exp" value={exp} onChange={(e) => setExp(echeance(e.target.value))} inputMode="numeric" autoComplete="off" placeholder="MM / AA" maxLength={7} /></Champ>
            <Champ label="Code" id="acompte-cvc"><input id="acompte-cvc" value={cvc} onChange={(e) => setCvc(chiffres(e.target.value).slice(0, 3))} inputMode="numeric" autoComplete="off" placeholder="123" maxLength={3} /></Champ>
          </div>
          <button type="button" className="fd-link" onClick={() => { setNom("Alex Martin"); setNumero("4242 4242 4242 4242"); setExp("12 / 30"); setCvc("123"); }}>Remplir avec une carte de test</button>
          <button type="submit" className="fd-btn" disabled={!pret || etape === "attente"}>
            {etape === "attente" ? "Paiement en cours…" : `Payer l'acompte · ${euros(p.acompte)}`}
          </button>
        </form>
      )}
    </Frame>
  );
}
