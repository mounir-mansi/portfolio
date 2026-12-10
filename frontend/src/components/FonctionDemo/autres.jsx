import { useEffect, useRef, useState } from "react";
import { Frame, Succes, Champ, Pas, Duo, ProFrame, Stats } from "./ui";
import { telValide } from "./outils";

// Affichage des avis : note moyenne, répartition, avis ; le visiteur peut aussi en laisser un. Avis d'exemple, pour la démonstration.
const AVIS = [
  { id: 1, nom: "Sophie L.", note: 5, texte: "Accueil chaleureux et délais respectés. Je recommande sans hésiter.", quand: "il y a 2 jours" },
  { id: 2, nom: "Karim B.", note: 5, texte: "Travail soigné, et on m'a expliqué chaque étape. Très bon contact.", quand: "il y a 1 semaine", source: "Google" },
  { id: 3, nom: "Hélène M.", note: 4, texte: "Très bien dans l'ensemble, un peu d'attente le samedi.", quand: "il y a 2 semaines" },
  { id: 4, nom: "Julien R.", note: 5, texte: "Rapide, efficace, prix clair dès le départ.", quand: "il y a 1 mois", source: "Google" },
  { id: 5, nom: "Nadia F.", note: 3, texte: "Correct, mais j'aurais aimé être prévenue du retard.", quand: "il y a 1 mois" },
];

const Etoiles = ({ n, taille }) => <span className={`fd-stars${taille ? " fd-stars--lg" : ""}`} role="img" aria-label={`${n} sur 5`}>{"★".repeat(Math.round(n))}<i>{"★".repeat(5 - Math.round(n))}</i></span>;

function AvisClient({ liste, onPublier }) {
  const [vue, setVue] = useState("liste");
  const [filtre, setFiltre] = useState(0);
  const [note, setNote] = useState(5);
  const [nom, setNom] = useState("");
  const [texte, setTexte] = useState("");
  const [merci, setMerci] = useState(false);
  const [google, setGoogle] = useState(false);

  const moyenne = liste.length ? liste.reduce((s, x) => s + x.note, 0) / liste.length : 0;
  const montres = filtre ? liste.filter((x) => x.note === filtre) : liste;
  const publier = (e) => {
    e.preventDefault();
    if (nom.trim().length < 2 || texte.trim().length < 5) return;
    onPublier({ id: Date.now(), nom: nom.trim(), note, texte: texte.trim(), quand: "à l'instant", visible: true, nouveau: true });
    setNom(""); setTexte(""); setNote(5); setFiltre(0); setMerci(true); setVue("liste");
  };

  return (
    <Frame marque="Chez Lucie" sous="Coiffure · Toulouse" accent="#92400e" variante="client" note="Ce que voit votre client. Avis d'exemple : sur votre site, ce sont vos vrais avis.">
      {vue === "liste" ? (
        <div className="fd-form">
          <div className="fd-rating">
            <b>{moyenne.toFixed(1).replace(".", ",")}</b>
            <span><Etoiles n={moyenne} taille /><small>{liste.length} avis</small></span>
            <ul aria-label="Répartition des notes">
              {[5, 4, 3, 2, 1].map((n) => { const k = liste.filter((x) => x.note === n).length; return <li key={n}><small>{n}</small><i><u style={{ width: `${liste.length ? (k / liste.length) * 100 : 0}%` }} /></i></li>; })}
            </ul>
          </div>
          {merci && <p className="fd-thanks" role="status">✓ Merci ! Votre avis apparaît en haut de la liste.</p>}
          <div className="fd-tabs" role="group" aria-label="Filtrer">
            {[0, 5, 4, 3].map((n) => <button key={n} type="button" aria-pressed={filtre === n} className={filtre === n ? "is-on" : ""} onClick={() => setFiltre(n)}>{n === 0 ? "Tous" : `${n} ★`}</button>)}
          </div>
          <ul className="fd-reviews">
            {montres.slice(0, 2).map((x) => (
              <li key={x.id} className="fd-review">
                <div><b>{x.nom}</b><small>{x.quand}{x.source ? ` · ${x.source}` : ""}</small></div>
                <Etoiles n={x.note} />
                <p>{x.texte}</p>
              </li>
            ))}
            {montres.length === 0 && <li className="fd-review"><p>Aucun avis à afficher.</p></li>}
          </ul>
          <button type="button" className="fd-btn" onClick={() => { setMerci(false); setGoogle(false); setVue("formulaire"); }}>Laisser un avis</button>
          <button type="button" className="fd-btn fd-btn--ghost" onClick={() => setGoogle(true)}>Laisser un avis sur Google ↗</button>
          {google && <small role="status">Sur votre site, ce bouton ouvre votre fiche Google : vos clients y écrivent leur avis public.</small>}
        </div>
      ) : (
        <form className="fd-form" onSubmit={publier}>
          <button type="button" className="fd-link" onClick={() => setVue("liste")}>← Retour aux avis</button>
          <p className="fd-label">Votre note</p>
          <div className="fd-rate" role="radiogroup" aria-label="Votre note">
            {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={note === n} aria-label={`${n} étoile${n > 1 ? "s" : ""}`} className={n <= note ? "is-on" : ""} onClick={() => setNote(n)}>★</button>)}
          </div>
          <Champ label="Votre prénom" id="avis-nom"><input id="avis-nom" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Prénom" /></Champ>
          <Champ label="Votre avis" id="avis-texte"><textarea id="avis-texte" rows={3} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Racontez votre expérience" /></Champ>
          <button type="submit" className="fd-btn" disabled={nom.trim().length < 2 || texte.trim().length < 5}>Publier mon avis</button>
        </form>
      )}
    </Frame>
  );
}

// Vue commerçant : tous les avis, avec un interrupteur « visible sur le site »
function AvisPro({ avis, onBascule }) {
  const visibles = avis.filter((x) => x.visible);
  const moyenne = visibles.length ? visibles.reduce((s, x) => s + x.note, 0) / visibles.length : 0;
  return (
    <ProFrame sous="Chez Lucie · Avis clients">
      <div className="fd-form">
        <Stats items={[[visibles.length, "avis affichés"], [moyenne.toFixed(1).replace(".", ","), "note moyenne"], [avis.length - visibles.length, "masqués"]]} />
        <p className="fd-label">Vos avis</p>
        <ul className="fd-rows">
          {avis.map((x) => (
            <li key={x.id} className={`fd-row${x.nouveau ? " is-new" : ""}`}>
              <span><strong>{x.nom} · <Etoiles n={x.note} />{x.source ? ` · ${x.source}` : ""}{x.nouveau ? " · nouveau" : ""}</strong><small>{x.texte}</small></span>
              <label className="fd-switch"><input type="checkbox" checked={x.visible} aria-label={`Afficher l'avis de ${x.nom}`} onChange={() => onBascule(x.id)} /><span aria-hidden="true" /></label>
            </li>
          ))}
        </ul>
        <small>Ajoutez, modifiez ou masquez vos avis vous-même : l'interrupteur les affiche sur votre site.</small>
      </div>
    </ProFrame>
  );
}

export function Avis() {
  const [role, setRole] = useState("client");
  const [avis, setAvis] = useState(() => AVIS.map((x) => ({ ...x, visible: true })));
  return (
    <Duo
      role={role}
      onRole={setRole}
      client={<AvisClient liste={avis.filter((x) => x.visible)} onPublier={(x) => setAvis((l) => [x, ...l])} />}
      pro={<AvisPro avis={avis} onBascule={(id) => setAvis((l) => l.map((x) => (x.id === id ? { ...x, visible: !x.visible } : x)))} />}
    />
  );
}

// Demande de devis : trois étapes (besoin, photos, coordonnées). Les photos s'affichent vraiment, mais ne quittent pas l'appareil.
const TYPES = ["Fuite d'eau", "Chauffe-eau", "Chaudière", "Salle de bain", "Autre"];

function DevisClient({ onAjouter }) {
  const [etape, setEtape] = useState(1);
  const [type, setType] = useState(null);
  const [urgent, setUrgent] = useState(false);
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState([]);
  const [nom, setNom] = useState("");
  const [tel, setTel] = useState("");
  const [ville, setVille] = useState("");

  // Les aperçus de photos sont des adresses locales : on les libère à la sortie de la démo (et à chaque retrait ou nouvelle demande)
  const photosRef = useRef([]);
  useEffect(() => { photosRef.current = photos; }, [photos]);
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const ajouter = (e) => {
    const nouvelles = [...e.target.files].filter((f) => f.type.startsWith("image/")).slice(0, 3 - photos.length).map((f) => ({ id: `${f.name}-${f.size}-${Math.random()}`, url: URL.createObjectURL(f) }));
    setPhotos((p) => [...p, ...nouvelles]);
    e.target.value = "";
  };
  const retirer = (id) => setPhotos((p) => { const x = p.find((q) => q.id === id); if (x) URL.revokeObjectURL(x.url); return p.filter((q) => q.id !== id); });
  const recommencer = () => { photos.forEach((p) => URL.revokeObjectURL(p.url)); setEtape(1); setType(null); setUrgent(false); setDescription(""); setPhotos([]); setNom(""); setTel(""); setVille(""); };

  return (
    <Frame marque="Garonne Plomberie" sous="Plomberie · Chauffage" accent="#1d4ed8" variante="client" note="Ce que voit votre client sur votre site. Rien n'est envoyé ni enregistré.">
      {etape === 4 ? (
        <Succes
          titre="Demande envoyée"
          lignes={[["Besoin", `${type}${urgent ? " (urgent)" : ""}`], ["Photos", `${photos.length}`], ["Contact", `${nom}, ${ville}`]]}
          texte="L'artisan reçoit la demande complète par email, photos comprises. Voyez-la dans la vue commerçant."
          action="Nouvelle demande"
          onAction={recommencer}
        />
      ) : (
        <form className="fd-form" onSubmit={(e) => {
          e.preventDefault();
          if (etape === 3 && nom.trim().length > 1 && telValide(tel) && ville.trim()) {
            onAjouter({ id: Date.now(), type, urgent, description: description.trim() || "Pas de description", photos: photos.length, nom: nom.trim(), ville: ville.trim(), repondu: false, nouveau: true });
            setEtape(4);
          }
        }}>
          <ol className="fd-progress" aria-label="Étapes">
            {["Besoin", "Détails", "Contact"].map((t, i) => <li key={t} className={etape > i + 1 ? "is-done" : etape === i + 1 ? "is-on" : ""}><b>{i + 1}</b>{t}</li>)}
          </ol>
          {etape === 1 && (
            <>
              <p className="fd-label">De quoi s'agit-il ?</p>
              <div className="fd-chips">{TYPES.map((t) => <button key={t} type="button" aria-pressed={type === t} className={`fd-chip${type === t ? " is-on" : ""}`} onClick={() => setType(t)}>{t}</button>)}</div>
              <label className="fd-check"><input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} /> C'est urgent</label>
              <button type="button" className="fd-btn" disabled={!type} onClick={() => setEtape(2)}>Continuer</button>
            </>
          )}
          {etape === 2 && (
            <>
              <Champ label="Décrivez votre besoin" id="dev-desc"><textarea id="dev-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex. : fuite sous l'évier depuis ce matin" /></Champ>
              <p className="fd-label">Photos (3 maximum)</p>
              <div className="fd-photos">
                {photos.map((p) => <span key={p.id} className="fd-photo"><img src={p.url} alt="" /><button type="button" aria-label="Retirer cette photo" onClick={() => retirer(p.id)}>×</button></span>)}
                {photos.length < 3 && <label className="fd-photo fd-photo--add"><input type="file" accept="image/*" multiple onChange={ajouter} /><span>+<small>Ajouter</small></span></label>}
              </div>
              <div className="fd-split">
                <button type="button" className="fd-btn fd-btn--ghost" onClick={() => setEtape(1)}>Retour</button>
                <button type="button" className="fd-btn" onClick={() => setEtape(3)}>Continuer</button>
              </div>
            </>
          )}
          {etape === 3 && (
            <>
              <Champ label="Nom" id="dev-nom"><input id="dev-nom" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" placeholder="Votre nom" /></Champ>
              <div className="fd-split">
                <Champ label="Téléphone" id="dev-tel"><input id="dev-tel" type="tel" value={tel} onChange={(e) => setTel(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="06 12 34 56 78" /></Champ>
                <Champ label="Ville" id="dev-ville"><input id="dev-ville" value={ville} onChange={(e) => setVille(e.target.value)} autoComplete="address-level2" placeholder="Toulouse" /></Champ>
              </div>
              <div className="fd-split">
                <button type="button" className="fd-btn fd-btn--ghost" onClick={() => setEtape(2)}>Retour</button>
                <button type="submit" className="fd-btn" disabled={nom.trim().length < 2 || !telValide(tel) || !ville.trim()}>Envoyer ma demande</button>
              </div>
            </>
          )}
        </form>
      )}
    </Frame>
  );
}

function DevisPro({ demandes, onRepondre }) {
  return (
    <ProFrame sous="Garonne Plomberie · Demandes de devis">
      <div className="fd-form">
        <Stats items={[[demandes.length, "demandes"], [demandes.filter((d) => !d.repondu).length, "à traiter"], [demandes.filter((d) => d.repondu).length, "répondues"]]} />
        <p className="fd-label">Vos demandes</p>
        <ul className="fd-rows">
          {demandes.map((d) => (
            <li key={d.id} className={`fd-row${d.nouveau ? " is-new" : ""}`}>
              <span><strong>{d.type}{d.urgent ? " · urgent" : ""}{d.nouveau ? " · nouvelle" : ""}</strong><small>{d.description} · {d.photos} photo{d.photos > 1 ? "s" : ""} · {d.nom}, {d.ville}</small></span>
              {d.repondu ? <span className="fd-pill fd-pill--ok">Répondu ✓</span> : <button type="button" className="fd-mini" onClick={() => onRepondre(d.id)}>Répondre</button>}
            </li>
          ))}
        </ul>
        <small>Chaque demande arrive complète, avec ses photos, et par email.</small>
      </div>
    </ProFrame>
  );
}

export function Devis() {
  const [role, setRole] = useState("client");
  const [demandes, setDemandes] = useState([
    { id: 1, type: "Chauffe-eau", urgent: true, description: "Plus d'eau chaude depuis hier", photos: 2, nom: "M. Garcia", ville: "Blagnac", repondu: false },
  ]);
  return (
    <Duo
      role={role}
      onRole={setRole}
      client={<DevisClient onAjouter={(d) => setDemandes((l) => [d, ...l])} />}
      pro={<DevisPro demandes={demandes} onRepondre={(id) => setDemandes((l) => l.map((d) => (d.id === id ? { ...d, repondu: true, nouveau: false } : d)))} />}
    />
  );
}

// Carte de fidélité : le client scanne un QR code en caisse, un tampon s'ajoute ; à dix, une récompense.
export function Fidelite() {
  const [role, setRole] = useState("client");
  const [vue, setVue] = useState("carte");
  const [tampons, setTampons] = useState(6);
  const [objectif, setObjectif] = useState(10);
  const [cadeau, setCadeau] = useState("Café offert");
  const [whatsapp, setWhatsapp] = useState(true);
  const [canal, setCanal] = useState("WhatsApp");
  const [message, setMessage] = useState("−10 % ce week-end sur les boissons chaudes");
  const [envoye, setEnvoye] = useState(null);

  const gagne = tampons >= objectif;
  const restant = objectif - tampons;
  const ajouter = () => { if (!gagne) setTampons((t) => t + 1); };
  const utiliser = () => setTampons(0);
  const envoyer = (e) => {
    e.preventDefault();
    if (message.trim().length < 5) return;
    setEnvoye({ canal, message: message.trim() });
  };

  return (
    <div className="fd-duo">
      <div className="fd-roles" role="group" aria-label="Point de vue">
        <button type="button" aria-pressed={role === "client"} className={role === "client" ? "is-on" : ""} onClick={() => setRole("client")}>Vue client</button>
        <button type="button" aria-pressed={role === "pro"} className={role === "pro" ? "is-on" : ""} onClick={() => setRole("pro")}>Vue commerçant</button>
      </div>

      {role === "client" ? (
        <Frame marque="Chez Lucie" sous="Café · Toulouse" accent="#7c3aed" variante="client" note="Ce que voit votre client : sa carte vit dans son téléphone. Rien n'est enregistré ici.">
          <div className="fd-form">
            <div className="fd-seg" role="tablist" aria-label="Sections">
              {[["carte", "Ma carte"], ["offres", "Mes offres"]].map(([id, nom]) => (
                <button key={id} type="button" role="tab" aria-selected={vue === id} className={vue === id ? "is-on" : ""} onClick={() => setVue(id)}>{nom}</button>
              ))}
            </div>

            {vue === "carte" ? (
              <>
                <div className={`fd-loyalty${gagne ? " is-won" : ""}`}>
                  <div className="fd-loyalty-top"><strong>Carte de fidélité</strong><small>{objectif} tampons : {cadeau.toLowerCase()}</small></div>
                  <div className="fd-stamps">
                    {Array.from({ length: objectif }, (_, i) => <span key={i} className={`fd-stamp${i < tampons ? " is-on" : ""}`}>{i < tampons ? "✓" : i + 1}</span>)}
                  </div>
                  <p>{gagne ? `Bravo ! ${cadeau}.` : `Plus que ${restant} tampon${restant > 1 ? "s" : ""} avant : ${cadeau.toLowerCase()}.`}</p>
                </div>
                {gagne
                  ? <button type="button" className="fd-btn" onClick={utiliser}>Utiliser ma récompense</button>
                  : <button type="button" className="fd-btn" onClick={ajouter}>Scanner le QR code en caisse</button>}
              </>
            ) : (
              <>
                <ul className="fd-offers">
                  {envoye && <li className="is-new"><span><strong>{envoye.message}</strong><small>Reçu par {envoye.canal} à l'instant</small></span><i>Nouveau</i></li>}
                  <li><span><strong>−10 % ce week-end</strong><small>Sur toutes les boissons chaudes</small></span><i>Sam.–dim.</i></li>
                  <li><span><strong>Un gâteau offert</strong><small>Pour votre anniversaire</small></span><i>Sur demande</i></li>
                </ul>
                <label className="fd-switch"><input type="checkbox" checked={whatsapp} onChange={(e) => setWhatsapp(e.target.checked)} /><span aria-hidden="true" /> Recevoir les offres par WhatsApp</label>
              </>
            )}
          </div>
        </Frame>
      ) : (
        <Frame marque="Espace commerçant" sous="Chez Lucie · Fidélité et offres" initiale="⚙" accent="#0f172a" variante="pro" note="Ce que vous voyez, vous seul : le client n'y a pas accès. Les réglages se retrouvent sur sa carte.">
          <div className="fd-form">
            <ul className="fd-stats" aria-label="Statistiques">
              <li><b>128</b><small>cartes actives</small></li>
              <li><b>342</b><small>visites ce mois</small></li>
              <li><b>14</b><small>récompenses</small></li>
            </ul>
            <p className="fd-label">Votre programme</p>
            <div className="fd-split">
              <div><small>Tampons pour une récompense</small><Pas valeur={objectif} min={5} max={15} onChange={(n) => setObjectif(n)} label="tampons" /></div>
              <Champ label="Récompense" id="fid-cadeau"><input id="fid-cadeau" value={cadeau} onChange={(e) => setCadeau(e.target.value)} maxLength={26} /></Champ>
            </div>
            <form className="fd-form" onSubmit={envoyer}>
              <p className="fd-label">Nouvelle campagne</p>
              <div className="fd-seg" role="radiogroup" aria-label="Canal">
                {["WhatsApp", "Email"].map((c) => <button key={c} type="button" role="radio" aria-checked={canal === c} className={canal === c ? "is-on" : ""} onClick={() => { setCanal(c); setEnvoye(null); }}>{c}</button>)}
              </div>
              <Champ label="Message" id="fid-msg"><input id="fid-msg" value={message} onChange={(e) => { setMessage(e.target.value); setEnvoye(null); }} maxLength={70} /></Champ>
              <button type="submit" className="fd-btn" disabled={message.trim().length < 5}>Envoyer à 128 clients</button>
              {envoye && <p className="fd-thanks" role="status">✓ Campagne envoyée par {envoye.canal}. Vos clients la voient dans « Mes offres ».</p>}
            </form>
          </div>
        </Frame>
      )}
    </div>
  );
}
