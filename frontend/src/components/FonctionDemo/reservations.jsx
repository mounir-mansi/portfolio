import { useState } from "react";
import { Frame, Succes, Champ, Pas } from "./ui";
import { hasard, cle as cleJour, prochainsJours, jourCourt, jourLong, telValide } from "./outils";

// Réservation de table : date, service, personnes, heure, coordonnées. Un créneau réservé n'est plus proposé.
const SERVICES = { midi: ["12:00", "12:30", "13:00", "13:30"], soir: ["19:00", "19:30", "20:00", "20:30", "21:00", "21:30"] };

export function Reservation() {
  const [jours] = useState(() => prochainsJours(7));
  const [jour, setJour] = useState(0);
  const [service, setService] = useState("soir");
  const [personnes, setPersonnes] = useState(2);
  const [heure, setHeure] = useState(null);
  const [nom, setNom] = useState("");
  const [tel, setTel] = useState("");
  const [pris, setPris] = useState([]);
  const [fini, setFini] = useState(false);

  const j = jours[jour];
  const complet = (h) => pris.includes(`${cleJour(j)}-${h}`) || hasard(`resa-${cleJour(j)}-${h}-${personnes > 4 ? "g" : "p"}`) < 0.3;
  const pret = heure && nom.trim().length > 1 && telValide(tel);

  const envoyer = (e) => {
    e.preventDefault();
    if (!pret) return;
    setPris((p) => [...p, `${cleJour(j)}-${heure}`]);
    setFini(true);
  };
  const recommencer = () => { setFini(false); setHeure(null); setNom(""); setTel(""); };

  return (
    <Frame marque="Maison Camille" sous="Bistrot · Toulouse" accent="#b45309">
      {fini ? (
        <Succes
          titre="Table réservée"
          lignes={[["Quand", `${jourLong(j)}, ${heure}`], ["Pour", `${personnes} personne${personnes > 1 ? "s" : ""}`], ["Nom", nom]]}
          texte="Une confirmation est envoyée par email au client, et vous recevez la réservation. Le créneau n'est plus proposé."
          action="Faire une autre réservation"
          onAction={recommencer}
        />
      ) : (
        <form onSubmit={envoyer} className="fd-form">
          <p className="fd-label">Choisissez le jour</p>
          <div className="fd-days" role="radiogroup" aria-label="Jour">
            {jours.map((d, i) => (
              <button key={cleJour(d)} type="button" role="radio" aria-checked={i === jour} className={`fd-day${i === jour ? " is-on" : ""}`} onClick={() => { setJour(i); setHeure(null); }}>
                <small>{i === 0 ? "Auj." : jourCourt(d)}</small><b>{d.getDate()}</b>
              </button>
            ))}
          </div>

          <div className="fd-split">
            <div>
              <p className="fd-label">Service</p>
              <div className="fd-seg" role="radiogroup" aria-label="Service">
                {["midi", "soir"].map((s) => <button key={s} type="button" role="radio" aria-checked={service === s} className={service === s ? "is-on" : ""} onClick={() => { setService(s); setHeure(null); }}>{s === "midi" ? "Midi" : "Soir"}</button>)}
              </div>
            </div>
            <div>
              <p className="fd-label">Personnes</p>
              <Pas valeur={personnes} min={1} max={10} onChange={(n) => { setPersonnes(n); setHeure(null); }} label="personnes" />
            </div>
          </div>

          <p className="fd-label">Heure</p>
          <div className="fd-slots">
            {SERVICES[service].map((h) => (
              <button key={h} type="button" disabled={complet(h)} className={`fd-slot${heure === h ? " is-on" : ""}`} onClick={() => setHeure(h)}>
                {h}{complet(h) && <small>Complet</small>}
              </button>
            ))}
          </div>

          <div className="fd-split">
            <Champ label="Nom" id="resa-nom"><input id="resa-nom" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" placeholder="Votre nom" /></Champ>
            <Champ label="Téléphone" id="resa-tel"><input id="resa-tel" type="tel" value={tel} onChange={(e) => setTel(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="06 12 34 56 78" /></Champ>
          </div>

          <button type="submit" className="fd-btn" disabled={!pret}>
            {heure ? `Réserver pour ${heure}` : "Choisissez une heure"}
          </button>
        </form>
      )}
    </Frame>
  );
}

// Prise de rendez-vous : prestation, jour, créneau. Un créneau pris est bloqué pour les autres clients.
const PRESTATIONS = [
  { id: "vidange", nom: "Vidange et filtres", duree: 45, prix: "dès 69 €" },
  { id: "freins", nom: "Contrôle des freins", duree: 60, prix: "dès 39 €" },
  { id: "pneus", nom: "Pneus : montage", duree: 90, prix: "dès 25 € / pneu" },
  { id: "diag", nom: "Diagnostic électronique", duree: 30, prix: "49 €" },
];
const HEURES = ["08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];

export function RendezVous() {
  const [jours] = useState(() => prochainsJours(6, true));
  const [prestation, setPrestation] = useState(PRESTATIONS[0].id);
  const [jour, setJour] = useState(0);
  const [heure, setHeure] = useState(null);
  const [nom, setNom] = useState("");
  const [tel, setTel] = useState("");
  const [plaque, setPlaque] = useState("");
  const [pris, setPris] = useState([]);
  const [fini, setFini] = useState(false);

  const j = jours[jour];
  const p = PRESTATIONS.find((x) => x.id === prestation);
  const pris_ = (h) => pris.includes(`${cleJour(j)}-${h}`) || hasard(`rdv-${cleJour(j)}-${h}`) < 0.32;
  const pret = heure && nom.trim().length > 1 && telValide(tel);

  const envoyer = (e) => {
    e.preventDefault();
    if (!pret) return;
    setPris((x) => [...x, `${cleJour(j)}-${heure}`]);
    setFini(true);
  };
  const recommencer = () => { setFini(false); setHeure(null); setNom(""); setTel(""); setPlaque(""); };

  return (
    <Frame marque="Garage du Canal" sous="Entretien et réparation" accent="#0f766e">
      {fini ? (
        <Succes
          titre="Rendez-vous confirmé"
          lignes={[["Prestation", p.nom], ["Quand", `${jourLong(j)}, ${heure}`], ["Durée prévue", `${p.duree} min`], ["Véhicule", plaque || "—"]]}
          texte="Le client reçoit une confirmation par email, vous recevez le rendez-vous, et ce créneau est bloqué : retournez à l'agenda pour le voir."
          action="Revenir à l'agenda"
          onAction={recommencer}
        />
      ) : (
        <form onSubmit={envoyer} className="fd-form">
          <p className="fd-label">Prestation</p>
          <div className="fd-cards">
            {PRESTATIONS.map((x) => (
              <button key={x.id} type="button" className={`fd-card${prestation === x.id ? " is-on" : ""}`} aria-pressed={prestation === x.id} onClick={() => setPrestation(x.id)}>
                <strong>{x.nom}</strong><small>{x.duree} min · {x.prix}</small>
              </button>
            ))}
          </div>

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
              <button key={h} type="button" disabled={pris_(h)} className={`fd-slot${heure === h ? " is-on" : ""}`} onClick={() => setHeure(h)}>
                {h}{pris_(h) && <small>Pris</small>}
              </button>
            ))}
          </div>

          <div className="fd-split">
            <Champ label="Nom" id="rdv-nom"><input id="rdv-nom" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" placeholder="Votre nom" /></Champ>
            <Champ label="Téléphone" id="rdv-tel"><input id="rdv-tel" type="tel" value={tel} onChange={(e) => setTel(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="06 12 34 56 78" /></Champ>
          </div>
          <Champ label="Immatriculation (facultatif)" id="rdv-plaque"><input id="rdv-plaque" value={plaque} onChange={(e) => setPlaque(e.target.value.toUpperCase())} placeholder="AB-123-CD" maxLength={9} /></Champ>

          <button type="submit" className="fd-btn" disabled={!pret}>{heure ? `Confirmer le rendez-vous de ${heure}` : "Choisissez un créneau"}</button>
        </form>
      )}
    </Frame>
  );
}
