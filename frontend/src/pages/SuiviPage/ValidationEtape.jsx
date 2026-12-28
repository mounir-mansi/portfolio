import { useState } from "react";
import { apiFetch } from "../../utils/api";

// Étape de validation (maquette) de la page de suivi : accès à la maquette, puis « Je valide » ou « Je demande des changements » avec remarques.
// Le client peut changer d'avis tant que Mounir n'a pas terminé l'étape. Le lien signé voyage dans le corps de la requête.

const dateHeure = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("fr-FR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

export default function ValidationEtape({ lien, etape, reponse, onEnregistre }) {
  const [decision, setDecision] = useState(reponse ? reponse.decision : "");
  const [commentaire, setCommentaire] = useState(reponse ? reponse.commentaire : "");
  const [envoi, setEnvoi] = useState(false);
  const [retour, setRetour] = useState(null); // { ok, texte }

  async function soumettre(ev) {
    ev.preventDefault();
    if (!decision) return setRetour({ ok: false, texte: "Choisissez « Je valide » ou « Je demande des changements »." });
    if (decision === "changements" && !commentaire.trim()) return setRetour({ ok: false, texte: "Dites-moi ce que vous voulez changer." });
    setEnvoi(true);
    setRetour(null);
    try {
      const res = await apiFetch("/api/suivi/validation", { method: "POST", body: JSON.stringify({ c: lien, etape: etape.id, decision, commentaire }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.validation) {
        onEnregistre(etape.id, data.validation);
        setRetour({ ok: true, texte: "Merci, j'ai bien reçu votre réponse. Vous pouvez encore la modifier." });
      } else {
        setRetour({ ok: false, texte: data.error || "L'envoi a échoué. Réessayez, ou écrivez-moi." });
      }
    } catch {
      setRetour({ ok: false, texte: "Impossible de joindre le serveur. Vérifiez votre connexion et réessayez." });
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="suivi-form suivi-validation">
      {etape.lien && (
        <p className="suivi-maquette">
          <a className="suivi-maquette-lien" href={etape.lien} target="_blank" rel="noopener noreferrer">Ouvrir la maquette</a>
          {(etape.identifiant || etape.motdepasse) && (
            <span className="suivi-acces">
              {etape.identifiant && <span>Identifiant : <strong>{etape.identifiant}</strong></span>}
              {etape.motdepasse && <span>Mot de passe : <strong>{etape.motdepasse}</strong></span>}
            </span>
          )}
        </p>
      )}
      {reponse && <p className="suivi-note" role="status">Votre réponse du {dateHeure(reponse.le)} : {reponse.decision === "valide" ? "vous validez" : "vous demandez des changements"}.</p>}
      <form onSubmit={soumettre} noValidate>
        <fieldset disabled={envoi}>
          <legend className="suivi-sr">Votre avis sur la maquette</legend>
          <div className="suivi-choix" role="radiogroup" aria-label="Votre avis">
            <label className={`suivi-radio${decision === "valide" ? " is-actif" : ""}`}>
              <input type="radio" name={`decision-${etape.id}`} value="valide" checked={decision === "valide"} onChange={() => setDecision("valide")} />
              <span>Je valide</span>
            </label>
            <label className={`suivi-radio${decision === "changements" ? " is-actif" : ""}`}>
              <input type="radio" name={`decision-${etape.id}`} value="changements" checked={decision === "changements"} onChange={() => setDecision("changements")} />
              <span>Je demande des changements</span>
            </label>
          </div>
          <div className="suivi-champ">
            <label htmlFor={`rem-${etape.id}`}>Vos remarques{decision === "changements" ? <span className="suivi-requis" aria-hidden="true"> *</span> : " (facultatif)"}</label>
            <textarea id={`rem-${etape.id}`} rows={3} maxLength={2000} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} placeholder="Ce qui vous plaît, ce que vous voulez changer…" />
          </div>
        </fieldset>
        <div className="suivi-envoi">
          <button type="submit" className="suivi-bouton" disabled={envoi}>{envoi ? "Envoi…" : reponse ? "Renvoyer ma réponse" : "Envoyer ma réponse"}</button>
          {retour && <p className={retour.ok ? "suivi-retour is-ok" : "suivi-retour is-ko"} role={retour.ok ? "status" : "alert"}>{retour.texte}</p>}
        </div>
      </form>
    </div>
  );
}
