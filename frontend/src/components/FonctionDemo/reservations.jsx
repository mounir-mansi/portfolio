import { useState } from "react";
import { Frame, Succes, Champ, Pas, Duo, ProFrame, Stats } from "./ui";
import { hasard, cle as cleJour, prochainsJours, jourCourt, jourLong, telValide } from "./outils";

// Identifiant d'une réservation ajoutée pendant la démo (au-dessus de ceux des réservations d'exemple)
let dernierId = 100000;
const nouvelId = () => ++dernierId;

const libelleJour = (cle) => new Date(`${cle}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }).replace(".", "");

// ---------- Réservation de table ----------
// Vue client : le formulaire sur le site. Vue commerçant : le planning du service, créneau par créneau, avec la capacité de la salle.
// Les deux vues partagent les mêmes réservations : un créneau plein côté commerçant est « Complet » côté client.
const SERVICES = { midi: ["12:00", "12:30", "13:00", "13:30"], soir: ["19:00", "19:30", "20:00", "20:30", "21:00", "21:30"] };
const CAPACITE = 24; // couverts par créneau de 30 minutes
const TAILLES = [2, 2, 2, 2, 3, 4, 4, 5, 6];
const NOMS = ["Martin", "Bernard", "Dubois", "Thomas", "Robert", "Petit", "Durand", "Leroy", "Moreau", "Simon", "Laurent", "Lefebvre", "Michel", "Garcia", "David", "Bertrand", "Roux", "Vincent", "Fournier", "Morel", "Girard", "Mercier", "Blanc", "Guerin"];

const couverts = (liste, cle, heure) => liste.filter((r) => r.cle === cle && r.heure === heure).reduce((somme, r) => somme + r.personnes, 0);

// Réservations d'exemple pour les 7 prochains jours : toujours les mêmes pour un jour donné, plus chargées le vendredi et le samedi
function generer(jours) {
  const maintenant = new Date();
  const auj = cleJour(maintenant);
  const hhmm = `${String(maintenant.getHours()).padStart(2, "0")}:${String(maintenant.getMinutes()).padStart(2, "0")}`;
  const liste = [];
  let id = 1;
  for (const d of jours) {
    const cle = cleJour(d);
    const fort = d.getDay() === 5 || d.getDay() === 6 ? 0.3 : 0;
    for (const h of [...SERVICES.midi, ...SERVICES.soir]) {
      const cible = Math.round(CAPACITE * Math.min(1, 0.25 + 0.8 * hasard(`rempli-${cle}-${h}`) + (h >= "19:00" ? fort : 0)));
      let somme = 0;
      for (let i = 0; i < 6; i++) {
        const taille = TAILLES[Math.floor(hasard(`taille-${cle}-${h}-${i}`) * TAILLES.length)];
        if (somme + taille > cible || somme + taille > CAPACITE) break;
        const nom = `${hasard(`civ-${cle}-${h}-${i}`) < 0.5 ? "M." : "Mme"} ${NOMS[Math.floor(hasard(`nom-${cle}-${h}-${i}`) * NOMS.length)]}`;
        const passe = cle === auj && h < hhmm;
        liste.push({
          id: id++, cle, heure: h, nom, personnes: taille,
          tel: `06 ${String(10 + Math.floor(hasard(`t1-${id}`) * 89))} ${String(10 + Math.floor(hasard(`t2-${id}`) * 89))} ${String(10 + Math.floor(hasard(`t3-${id}`) * 89))} ${String(10 + Math.floor(hasard(`t4-${id}`) * 89))}`,
          source: hasard(`src-${cle}-${h}-${i}`) < 0.25 ? "téléphone" : "site",
          statut: passe ? (hasard(`abs-${id}`) < 0.08 ? "absente" : "arrivée") : "confirmée",
        });
        somme += taille;
      }
      // Les soirs de forte affluence, le créneau se remplit jusqu'au bout : il est complet
      if (cible >= CAPACITE - 1 && somme < CAPACITE) {
        const reste = CAPACITE - somme;
        liste.push({ id: id++, cle, heure: h, nom: `Mme ${NOMS[Math.floor(hasard(`reste-${cle}-${h}`) * NOMS.length)]}`, personnes: reste, tel: `06 ${String(10 + Math.floor(hasard(`r1-${id}`) * 89))} ${String(10 + Math.floor(hasard(`r2-${id}`) * 89))} ${String(10 + Math.floor(hasard(`r3-${id}`) * 89))} ${String(10 + Math.floor(hasard(`r4-${id}`) * 89))}`, source: "site", statut: "confirmée" });
        somme += reste;
      }
    }
  }
  return liste;
}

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
  const complet = (h) => couverts(reservations, cleJour(j), h) + personnes > CAPACITE;
  const pret = heure && nom.trim().length > 1 && telValide(tel);

  const envoyer = (e) => {
    e.preventDefault();
    if (!pret) return;
    onAjouter({ id: nouvelId(), cle: cleJour(j), heure, nom: nom.trim(), personnes, tel, source: "site", statut: "confirmée", nouveau: true });
    setFini(true);
  };
  const recommencer = () => { setFini(false); setHeure(null); setNom(""); setTel(""); };

  return (
    <Frame marque="Maison Camille" sous="Bistrot · Toulouse" accent="#b45309" variante="client" note="Ce que voit votre client sur votre site. Rien n'est envoyé ni enregistré.">
      {fini ? (
        <Succes
          titre="Table réservée"
          lignes={[["Quand", `${jourLong(j)}, ${heure}`], ["Pour", `${personnes} personne${personnes > 1 ? "s" : ""}`], ["Nom", nom]]}
          texte="Le client reçoit une confirmation par email. Vous recevez la réservation : voyez-la dans le planning de la vue commerçant."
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
                {["midi", "soir"].map((x) => <button key={x} type="button" role="radio" aria-checked={service === x} className={service === x ? "is-on" : ""} onClick={() => { setService(x); setHeure(null); }}>{x === "midi" ? "Midi" : "Soir"}</button>)}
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

// Planning du commerçant : les créneaux en bande horizontale, en dessous les tables réservées sur le créneau choisi
const STATUTS = { confirmée: "Confirmée", arrivée: "Arrivée", absente: "Absente" };
const personnesTexte = (n) => `${n} personne${n > 1 ? "s" : ""}`;

function ReservationPro({ reservations, jours, onChange }) {
  const [jour, setJour] = useState(0);
  const [service, setService] = useState("soir");
  const [heureSel, setHeureSel] = useState(SERVICES.soir[0]);
  const [choix, setChoix] = useState(null);
  const [ajout, setAjout] = useState(false);
  const [nom, setNom] = useState("");
  const [personnes, setPersonnes] = useState(2);

  const cle = cleJour(jours[jour]);
  const creneaux = SERVICES[service];
  const duJour = reservations.filter((r) => r.cle === cle && creneaux.includes(r.heure));
  const total = duJour.reduce((somme, r) => somme + r.personnes, 0);
  const tables = reservations.filter((r) => r.cle === cle && r.heure === heureSel);
  const occupes = tables.reduce((somme, r) => somme + r.personnes, 0);
  const place = CAPACITE - occupes;

  const allerAuJour = (i) => { setJour(i); setChoix(null); setAjout(false); };
  const changerService = (x) => { setService(x); setHeureSel(SERVICES[x][0]); setChoix(null); setAjout(false); };
  const ajouter = (e) => {
    e.preventDefault();
    if (nom.trim().length < 2 || personnes > place) return;
    onChange({ type: "ajouter", reservation: { id: nouvelId(), cle, heure: heureSel, nom: nom.trim(), personnes, tel: "à la demande", source: "téléphone", statut: "confirmée", nouveau: true } });
    setNom(""); setAjout(false);
  };

  return (
    <ProFrame sous="Maison Camille · Planning des réservations">
      <div className="fd-form">
        <div className="fd-daynav">
          <button type="button" aria-label="Jour précédent" disabled={jour === 0} onClick={() => allerAuJour(jour - 1)}>‹</button>
          <strong>{libelleJour(cle)}{jour === 0 ? " · aujourd'hui" : ""}</strong>
          <button type="button" aria-label="Jour suivant" disabled={jour === jours.length - 1} onClick={() => allerAuJour(jour + 1)}>›</button>
        </div>
        <div className="fd-seg" role="radiogroup" aria-label="Service">
          {["midi", "soir"].map((x) => <button key={x} type="button" role="radio" aria-checked={service === x} className={service === x ? "is-on" : ""} onClick={() => changerService(x)}>{x === "midi" ? "Service du midi" : "Service du soir"}</button>)}
        </div>
        <p className="fd-sumline"><b>{total}</b> couverts · <b>{duJour.length}</b> réservations · <b>{Math.round((total / (CAPACITE * creneaux.length)) * 100)} %</b> de remplissage</p>

        <div className="fd-strip" role="tablist" aria-label="Créneaux">
          {creneaux.map((h) => {
            const somme = couverts(reservations, cle, h);
            return (
              <button key={h} type="button" role="tab" aria-selected={heureSel === h} className={`fd-sbtn${heureSel === h ? " is-on" : ""}${somme >= CAPACITE - 1 ? " is-full" : ""}`} onClick={() => { setHeureSel(h); setChoix(null); setAjout(false); }}>
                <b>{h}</b>
                <i aria-hidden="true"><u style={{ width: `${Math.min(100, (somme / CAPACITE) * 100)}%` }} /></i>
                <small>{somme}/{CAPACITE}</small>
              </button>
            );
          })}
        </div>

        <div className="fd-tablehead"><strong>Créneau de {heureSel}</strong><small>{occupes}/{CAPACITE} couverts{place <= 1 ? " · complet" : ""}</small></div>
        <ul className="fd-tables">
          {tables.length === 0 && <li className="fd-empty">Aucune réservation sur ce créneau.</li>}
          {tables.map((r, i) => (
            <li key={r.id} className={`fd-table is-${r.statut}${r.nouveau ? " is-new" : ""}${choix === r.id ? " is-sel" : ""}`}>
              <button type="button" className="fd-table-main" aria-expanded={choix === r.id} onClick={() => setChoix(choix === r.id ? null : r.id)}>
                <span className="fd-tbadge">T{i + 1}</span>
                <span className="fd-tinfo"><strong>{r.nom}</strong><small>{personnesTexte(r.personnes)} · via {r.source}</small></span>
                <span className={`fd-pill${r.statut === "arrivée" ? " fd-pill--ok" : r.statut === "absente" ? " fd-pill--no" : r.nouveau ? " fd-pill--new" : ""}`}>{r.nouveau && r.statut === "confirmée" ? "Nouvelle" : STATUTS[r.statut]}</span>
              </button>
              {choix === r.id && (
                <div className="fd-actions">
                  <small>{r.tel}</small>
                  <button type="button" className="fd-mini" onClick={() => onChange({ type: "statut", id: r.id, statut: "arrivée" })}>Arrivé</button>
                  <button type="button" className="fd-mini" onClick={() => onChange({ type: "statut", id: r.id, statut: "absente" })}>Absent</button>
                  <button type="button" className="fd-mini" onClick={() => { onChange({ type: "retirer", id: r.id }); setChoix(null); }}>Annuler</button>
                </div>
              )}
            </li>
          ))}
        </ul>

        {ajout ? (
          <form className="fd-add" onSubmit={ajouter}>
            <Champ label="Nom" id="pro-nom"><input id="pro-nom" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Nom du client" /></Champ>
            <div className="fd-split">
              <div><small>Personnes</small><Pas valeur={personnes} min={1} max={12} onChange={setPersonnes} label="personnes" /></div>
              <button type="submit" className="fd-btn" disabled={nom.trim().length < 2 || personnes > place}>{personnes > place ? `Plus que ${Math.max(place, 0)} place${place > 1 ? "s" : ""}` : "Ajouter"}</button>
            </div>
          </form>
        ) : (
          <button type="button" className="fd-btn fd-btn--ghost" onClick={() => setAjout(true)}>+ Réservation prise par téléphone</button>
        )}
      </div>
    </ProFrame>
  );
}

export function Reservation() {
  const [role, setRole] = useState("client");
  const [jours] = useState(() => prochainsJours(7));
  const [reservations, setReservations] = useState(() => generer(prochainsJours(7)));
  const modifier = (op) => setReservations((l) => {
    if (op.type === "ajouter") return [...l, op.reservation];
    if (op.type === "retirer") return l.filter((r) => r.id !== op.id);
    return l.map((r) => (r.id === op.id ? { ...r, statut: op.statut } : r));
  });
  return (
    <Duo
      role={role}
      onRole={setRole}
      client={<ReservationClient reservations={reservations} onAjouter={(r) => modifier({ type: "ajouter", reservation: r })} />}
      pro={<ReservationPro reservations={reservations} jours={jours} onChange={modifier} />}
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
    onAjouter({ id: nouvelId(), cle: cleJour(j), heure, prestation: p.nom, nom: nom.trim(), plaque, nouveau: true });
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
  const [aConfirmer, setAConfirmer] = useState(null); // le rendez-vous dont on demande confirmation
  const [prevenu, setPrevenu] = useState(null); // le dernier client prévenu
  const tries = [...rdvs].sort((a, b) => `${a.cle}${a.heure}`.localeCompare(`${b.cle}${b.heure}`));
  const annuler = (r) => {
    onAnnuler(r.id);
    setAConfirmer(null);
    setPrevenu(r.nom);
  };
  return (
    <ProFrame sous="Garage du Canal · Agenda">
      <div className="fd-form">
        <Stats items={[[rdvs.length, "rendez-vous"], [rdvs.filter((r) => r.nouveau).length, "nouveaux"], ["Lun.–sam.", "ouvert"]]} />
        {prevenu && <p className="fd-thanks" role="status">✓ Rendez-vous annulé. {prevenu} a reçu un email avec un lien pour choisir un autre créneau.</p>}
        <p className="fd-label">Votre agenda</p>
        <ul className="fd-rows">
          {tries.length === 0 && <li className="fd-empty">Aucun rendez-vous pour le moment.</li>}
          {tries.map((r) => (
            <li key={r.id} className={`fd-row${r.nouveau ? " is-new" : ""}`}>
              <span><strong>{libelleJour(r.cle)} · {r.heure}</strong><small>{r.prestation} · {r.nom}{r.plaque ? ` · ${r.plaque}` : ""}</small></span>
              {aConfirmer === r.id ? (
                <span className="fd-confirm">
                  <small>{r.nom} sera prévenu par email et pourra choisir un autre créneau.</small>
                  <button type="button" className="fd-mini" onClick={() => annuler(r)}>Annuler et prévenir</button>
                  <button type="button" className="fd-mini" onClick={() => setAConfirmer(null)}>Garder</button>
                </span>
              ) : (
                <button type="button" className="fd-mini" onClick={() => { setPrevenu(null); setAConfirmer(r.id); }}>Annuler</button>
              )}
            </li>
          ))}
        </ul>
        <small>Un rendez-vous annulé libère le créneau sur votre site, et le client est prévenu avec un lien pour en reprendre un autre.</small>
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
