import { useState } from "react";
import { Frame, Succes, Champ, Pas, Duo, ProFrame, Stats } from "./ui";
import { hasard, cle as cleJour, prochainsJours, jourCourt, jourLong, telValide } from "./outils";

const libelleJour = (cle) => new Date(`${cle}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }).replace(".", "");

// ---------- Réservation de table ----------
// Vue client : le formulaire sur le site (jour, service, personnes, heure, coordonnées).
// Vue commerçant : la liste des réservations ; annuler une réservation libère le créneau chez le client.
const SERVICES = { midi: ["12:00", "12:30", "13:00", "13:30"], soir: ["19:00", "19:30", "20:00", "20:30", "21:00", "21:30"] };

function ReservationClient({ reservations, onAjouter }) {
  const [jours] = useState(() => prochainsJours(7));
  const [jour, setJour] = useState(0);
  const [service, setService] = useState("soir");
  const [personnes, setPersonnes] = useState(2);
  const [heure, setHeure] = useState(null);
  const [nom, setNom] = useState("");
  const [tel, setTel] = useState("");
  const [fini, setFini] = useState(false);

  const j = jours[jour];
  const complet = (h) => reservations.some((r) => r.cle === cleJour(j) && r.heure === h) || hasard(`resa-${cleJour(j)}-${h}-${personnes > 4 ? "g" : "p"}`) < 0.3;
  const pret = heure && nom.trim().length > 1 && telValide(tel);

  const envoyer = (e) => {
    e.preventDefault();
    if (!pret) return;
    onAjouter({ id: Date.now(), cle: cleJour(j), heure, nom: nom.trim(), personnes, nouveau: true });
    setFini(true);
  };
  const recommencer = () => { setFini(false); setHeure(null); setNom(""); setTel(""); };

  return (
    <Frame marque="Maison Camille" sous="Bistrot · Toulouse" accent="#b45309" variante="client" note="Ce que voit votre client sur votre site. Rien n'est envoyé ni enregistré.">
      {fini ? (
        <Succes
          titre="Table réservée"
          lignes={[["Quand", `${jourLong(j)}, ${heure}`], ["Pour", `${personnes} personne${personnes > 1 ? "s" : ""}`], ["Nom", nom]]}
          texte="Le client reçoit une confirmation par email. Vous recevez la réservation : voyez-la dans la vue commerçant."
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
          <button type="submit" className="fd-btn" disabled={!pret}>{heure ? `Réserver pour ${heure}` : "Choisissez une heure"}</button>
        </form>
      )}
    </Frame>
  );
}

function ReservationPro({ reservations, onAnnuler }) {
  const triees = [...reservations].sort((a, b) => `${a.cle}${a.heure}`.localeCompare(`${b.cle}${b.heure}`));
  const couverts = reservations.reduce((s, r) => s + r.personnes, 0);
  return (
    <ProFrame sous="Maison Camille · Réservations">
      <div className="fd-form">
        <Stats items={[[reservations.length, "réservations"], [couverts, "couverts"], [reservations.filter((r) => r.nouveau).length, "nouvelles"]]} />
        <p className="fd-label">Vos réservations</p>
        <ul className="fd-rows">
          {triees.length === 0 && <li className="fd-empty">Aucune réservation pour le moment.</li>}
          {triees.map((r) => (
            <li key={r.id} className={`fd-row${r.nouveau ? " is-new" : ""}`}>
              <span><strong>{libelleJour(r.cle)} · {r.heure}</strong><small>{r.nom} · {r.personnes} pers.{r.nouveau ? " · nouvelle" : ""}</small></span>
              <button type="button" className="fd-mini" onClick={() => onAnnuler(r.id)}>Annuler</button>
            </li>
          ))}
        </ul>
        <small>Annulez une réservation : le créneau redevient disponible sur votre site.</small>
      </div>
    </ProFrame>
  );
}

export function Reservation() {
  const [role, setRole] = useState("client");
  const [reservations, setReservations] = useState(() => {
    const auj = cleJour(prochainsJours(1)[0]);
    return [{ id: 1, cle: auj, heure: "19:30", nom: "Mme Martin", personnes: 4 }, { id: 2, cle: auj, heure: "20:00", nom: "M. Benali", personnes: 2 }];
  });
  return (
    <Duo
      role={role}
      onRole={setRole}
      client={<ReservationClient reservations={reservations} onAjouter={(r) => setReservations((l) => [...l, r])} />}
      pro={<ReservationPro reservations={reservations} onAnnuler={(id) => setReservations((l) => l.filter((r) => r.id !== id))} />}
    />
  );
}

// ---------- Prise de rendez-vous ----------
// Vue client : trois étapes (prestation, créneau, coordonnées). Vue commerçant : l'agenda ; annuler libère le créneau.
const PRESTATIONS = [
  { id: "vidange", nom: "Vidange et filtres", duree: 45, prix: "dès 69 €" },
  { id: "freins", nom: "Contrôle des freins", duree: 60, prix: "dès 39 €" },
  { id: "pneus", nom: "Pneus : montage", duree: 90, prix: "dès 25 € / pneu" },
  { id: "diag", nom: "Diagnostic électronique", duree: 30, prix: "49 €" },
];
const HEURES = ["08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];

function RendezVousClient({ rdvs, onAjouter }) {
  const [jours] = useState(() => prochainsJours(6, true));
  const [etape, setEtape] = useState(1);
  const [prestation, setPrestation] = useState(PRESTATIONS[0].id);
  const [jour, setJour] = useState(0);
  const [heure, setHeure] = useState(null);
  const [nom, setNom] = useState("");
  const [tel, setTel] = useState("");
  const [plaque, setPlaque] = useState("");
  const [fini, setFini] = useState(false);

  const j = jours[jour];
  const p = PRESTATIONS.find((x) => x.id === prestation);
  const indisponible = (h) => rdvs.some((r) => r.cle === cleJour(j) && r.heure === h) || hasard(`rdv-${cleJour(j)}-${h}`) < 0.32;
  const pret = nom.trim().length > 1 && telValide(tel);

  const envoyer = (e) => {
    e.preventDefault();
    if (!heure || !pret) return;
    onAjouter({ id: Date.now(), cle: cleJour(j), heure, prestation: p.nom, nom: nom.trim(), plaque, nouveau: true });
    setFini(true);
  };
  // Retour à l'agenda : même prestation, le créneau qui vient d'être pris n'est plus proposé
  const revenir = () => { setFini(false); setEtape(2); setHeure(null); setNom(""); setTel(""); setPlaque(""); };

  return (
    <Frame marque="Garage du Canal" sous="Entretien et réparation" accent="#0f766e" variante="client" note="Ce que voit votre client sur votre site. Rien n'est envoyé ni enregistré.">
      {fini ? (
        <Succes
          titre="Rendez-vous confirmé"
          lignes={[["Prestation", p.nom], ["Quand", `${jourLong(j)}, ${heure}`], ["Durée prévue", `${p.duree} min`], ["Véhicule", plaque || "—"]]}
          texte="Le client reçoit une confirmation par email. Vous recevez le rendez-vous : voyez-le dans la vue commerçant. Ce créneau est bloqué."
          action="Revenir à l'agenda"
          onAction={revenir}
        />
      ) : (
        <form onSubmit={envoyer} className="fd-form">
          <ol className="fd-progress" aria-label="Étapes">
            {["Prestation", "Créneau", "Vos infos"].map((t, i) => <li key={t} className={etape > i + 1 ? "is-done" : etape === i + 1 ? "is-on" : ""}><b>{i + 1}</b>{t}</li>)}
          </ol>

          {etape === 1 && (
            <>
              <p className="fd-label">Que souhaitez-vous faire ?</p>
              <div className="fd-cards fd-cards--one">
                {PRESTATIONS.map((x) => (
                  <button key={x.id} type="button" className={`fd-card${prestation === x.id ? " is-on" : ""}`} aria-pressed={prestation === x.id} onClick={() => setPrestation(x.id)}>
                    <strong>{x.nom}</strong><small>{x.duree} min · {x.prix}</small>
                  </button>
                ))}
              </div>
              <button type="button" className="fd-btn" onClick={() => setEtape(2)}>Choisir un créneau</button>
            </>
          )}

          {etape === 2 && (
            <>
              <p className="fd-chosen"><span><strong>{p.nom}</strong><small>{p.duree} min · {p.prix}</small></span><button type="button" className="fd-link" onClick={() => setEtape(1)}>Modifier</button></p>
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
                  <button key={h} type="button" disabled={indisponible(h)} className={`fd-slot${heure === h ? " is-on" : ""}`} onClick={() => setHeure(h)}>
                    {h}{indisponible(h) && <small>Pris</small>}
                  </button>
                ))}
              </div>
              <button type="button" className="fd-btn" disabled={!heure} onClick={() => setEtape(3)}>{heure ? `Continuer · ${heure}` : "Choisissez un créneau"}</button>
            </>
          )}

          {etape === 3 && (
            <>
              <p className="fd-chosen"><span><strong>{p.nom}</strong><small>{jourLong(j)}, {heure}</small></span><button type="button" className="fd-link" onClick={() => setEtape(2)}>Modifier</button></p>
              <div className="fd-split">
                <Champ label="Nom" id="rdv-nom"><input id="rdv-nom" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" placeholder="Votre nom" /></Champ>
                <Champ label="Téléphone" id="rdv-tel"><input id="rdv-tel" type="tel" value={tel} onChange={(e) => setTel(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="06 12 34 56 78" /></Champ>
              </div>
              <Champ label="Immatriculation (facultatif)" id="rdv-plaque"><input id="rdv-plaque" value={plaque} onChange={(e) => setPlaque(e.target.value.toUpperCase())} placeholder="AB-123-CD" maxLength={9} /></Champ>
              <button type="submit" className="fd-btn" disabled={!pret}>Confirmer le rendez-vous</button>
            </>
          )}
        </form>
      )}
    </Frame>
  );
}

function RendezVousPro({ rdvs, onAnnuler }) {
  const tries = [...rdvs].sort((a, b) => `${a.cle}${a.heure}`.localeCompare(`${b.cle}${b.heure}`));
  return (
    <ProFrame sous="Garage du Canal · Agenda">
      <div className="fd-form">
        <Stats items={[[rdvs.length, "rendez-vous"], [rdvs.filter((r) => r.nouveau).length, "nouveaux"], ["Lun.–sam.", "ouvert"]]} />
        <p className="fd-label">Votre agenda</p>
        <ul className="fd-rows">
          {tries.length === 0 && <li className="fd-empty">Aucun rendez-vous pour le moment.</li>}
          {tries.map((r) => (
            <li key={r.id} className={`fd-row${r.nouveau ? " is-new" : ""}`}>
              <span><strong>{libelleJour(r.cle)} · {r.heure}</strong><small>{r.prestation} · {r.nom}{r.plaque ? ` · ${r.plaque}` : ""}</small></span>
              <button type="button" className="fd-mini" onClick={() => onAnnuler(r.id)}>Annuler</button>
            </li>
          ))}
        </ul>
        <small>Annulez un rendez-vous : le créneau redevient disponible sur votre site.</small>
      </div>
    </ProFrame>
  );
}

export function RendezVous() {
  const [role, setRole] = useState("client");
  const [rdvs, setRdvs] = useState(() => {
    const auj = cleJour(prochainsJours(1, true)[0]);
    return [{ id: 1, cle: auj, heure: "09:30", prestation: "Vidange et filtres", nom: "M. Lopez", plaque: "AB-123-CD" }, { id: 2, cle: auj, heure: "15:00", prestation: "Pneus : montage", nom: "Mme Roux", plaque: "" }];
  });
  return (
    <Duo
      role={role}
      onRole={setRole}
      client={<RendezVousClient rdvs={rdvs} onAjouter={(r) => setRdvs((l) => [...l, r])} />}
      pro={<RendezVousPro rdvs={rdvs} onAnnuler={(id) => setRdvs((l) => l.filter((r) => r.id !== id))} />}
    />
  );
}
