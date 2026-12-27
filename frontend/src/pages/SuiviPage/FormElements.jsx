import { useState } from "react";
import { apiEnvoi } from "../../utils/api";

// Formulaire « Éléments à me fournir » de la page de suivi : le client remplit ses informations et envoie son logo.
// Le lien signé voyage dans l'en-tête x-suivi-lien. Tant que l'étape n'est pas terminée, il peut renvoyer pour corriger.

const MAX_LOGO = 2 * 1024 * 1024;
const taille = (o) => (o >= 1024 * 1024 ? `${(o / 1024 / 1024).toFixed(1).replace(".", ",")}\u00a0Mo` : `${Math.max(1, Math.round(o / 1024))}\u00a0Ko`);
const dateHeure = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("fr-FR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

function Champ({ id, label, requis, aide, erreur, children }) {
  return (
    <div className={`suivi-champ${erreur ? " has-erreur" : ""}`}>
      <label htmlFor={id}>{label}{requis && <span className="suivi-requis" aria-hidden="true"> *</span>}</label>
      {children}
      {aide && !erreur && <p className="suivi-aide">{aide}</p>}
      {erreur && <p className="suivi-erreur-champ" id={`${id}-err`}>{erreur}</p>}
    </div>
  );
}

export default function FormElements({ lien, elements, prerempli, modifiable, onEnregistre }) {
  // Tant que le client n'a rien envoyé, on affiche ce que Mounir sait déjà (prérempli) ; ensuite ses propres réponses.
  const e = elements || prerempli || {};
  const logoRecu = !(elements && elements.logo) && Boolean(prerempli && prerempli.logoRecu);
  const [envoi, setEnvoi] = useState(false);
  const [erreurs, setErreurs] = useState({});
  const [retour, setRetour] = useState(null); // { ok, texte }

  const champ = (nom, extra = {}) => ({
    id: `el-${nom}`, name: nom, defaultValue: e[nom] || "", "aria-invalid": erreurs[nom] ? "true" : undefined,
    "aria-describedby": erreurs[nom] ? `el-${nom}-err` : undefined, ...extra,
  });

  async function soumettre(ev) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const fichier = form.elements.logo.files[0];
    if (fichier && fichier.size > MAX_LOGO) {
      setErreurs({ logo: "Le logo dépasse 2 Mo." });
      setRetour({ ok: false, texte: "Certains champs sont à corriger." });
      return;
    }
    setEnvoi(true);
    setErreurs({});
    setRetour(null);
    try {
      const res = await apiEnvoi("/api/suivi/elements", new FormData(form), { "x-suivi-lien": lien });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.elements) {
        onEnregistre(data.elements);
        setRetour({ ok: true, texte: "Merci, j'ai bien reçu vos informations. Vous pouvez les corriger et les renvoyer tant que cette étape n'est pas terminée." });
        form.elements.logo.value = "";
      } else {
        setErreurs(data.erreurs || {});
        setRetour({ ok: false, texte: data.error || "L'envoi a échoué. Réessayez, ou écrivez-moi." });
      }
    } catch {
      setRetour({ ok: false, texte: "Impossible de joindre le serveur. Vérifiez votre connexion et réessayez." });
    } finally {
      setEnvoi(false);
    }
  }

  // Étape terminée : on montre ce qui a été envoyé, sans possibilité de le changer
  if (!modifiable) {
    if (!elements) return null;
    return (
      <section className="suivi-form" aria-labelledby="suivi-form-titre">
        <h2 id="suivi-form-titre">Ce que vous m'avez envoyé</h2>
        <dl className="suivi-recu">
          {[["Société", e.societe], ["Forme juridique", e.forme], ["Pays", e.pays], ["Numéro d'entreprise", e.numero], ["TVA", e.tva],
            ["Adresse", e.adresse], ["Fournisseur", e.fournisseur], ["E-mail de réception", e.emailReception],
            ["Noms de domaine", (e.domaines || []).filter(Boolean).join(", ")], ["Logo", e.logo ? `${e.logo.nom} (${taille(e.logo.taille)})` : ""]]
            .filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </section>
    );
  }

  return (
    <section className="suivi-form" id="elements" aria-labelledby="suivi-form-titre">
      <h2 id="suivi-form-titre">Éléments à me fournir</h2>
      {elements && e.envoyeLe && <p className="suivi-recu-date" role="status">Envoyé le {dateHeure(e.envoyeLe)}. Vous pouvez corriger ci-dessous.</p>}

      {!elements && prerempli && <p className="suivi-recu-date" role="note">J'ai déjà rempli ce que je savais{logoRecu ? " et j'ai bien reçu votre logo" : ""}. Vérifiez, complétez le reste, puis envoyez.</p>}

      <form onSubmit={soumettre} noValidate encType="multipart/form-data">
        <fieldset disabled={envoi}>
          <legend>Votre société</legend>
          <Champ id="el-societe" label="Nom de la société" requis erreur={erreurs.societe}><input type="text" maxLength={120} autoComplete="organization" {...champ("societe")} /></Champ>
          <div className="suivi-duo">
            <Champ id="el-forme" label="Forme juridique" erreur={erreurs.forme} aide="Exemple : SRL, SAS, société individuelle"><input type="text" maxLength={60} {...champ("forme")} /></Champ>
            <Champ id="el-pays" label="Pays" requis erreur={erreurs.pays}><input type="text" maxLength={60} autoComplete="country-name" {...champ("pays")} /></Champ>
          </div>
          <div className="suivi-duo">
            <Champ id="el-numero" label="Numéro d'entreprise" erreur={erreurs.numero} aide="Si la société est déjà immatriculée"><input type="text" maxLength={60} {...champ("numero")} /></Champ>
            <Champ id="el-tva" label="Numéro de TVA" erreur={erreurs.tva}><input type="text" maxLength={40} {...champ("tva")} /></Champ>
          </div>
          <Champ id="el-adresse" label="Adresse de la société" erreur={erreurs.adresse}><textarea rows={3} maxLength={300} autoComplete="street-address" {...champ("adresse")} /></Champ>
        </fieldset>

        <fieldset disabled={envoi}>
          <legend>Votre boutique</legend>
          <Champ id="el-fournisseur" label="Nom de votre fournisseur" requis erreur={erreurs.fournisseur}><input type="text" maxLength={120} {...champ("fournisseur")} /></Champ>
          <Champ id="el-emailReception" label="Adresse e-mail qui reçoit les demandes de vos clients" requis erreur={erreurs.emailReception} aide="Celle à laquelle vous répondez aux messages du formulaire de contact">
            <input type="email" maxLength={120} autoComplete="email" {...champ("emailReception")} />
          </Champ>
          {[1, 2, 3].map((n) => (
            <Champ key={n} id={`el-domaine${n}`} label={`Nom de domaine ${n}`} erreur={erreurs[`domaine${n}`]} aide={n === 1 ? "Exemple : monsite.fr (laissez vide s'il n'est pas encore acheté)" : undefined}>
              <input type="text" inputMode="url" autoCapitalize="none" spellCheck="false" maxLength={100} {...champ(`domaine${n}`, { defaultValue: (e.domaines && e.domaines[n - 1]) || "" })} />
            </Champ>
          ))}
        </fieldset>

        <fieldset disabled={envoi}>
          <legend>Logo</legend>
          <Champ id="el-logo" label="Votre logo" erreur={erreurs.logo} aide="PNG, JPG ou WebP, 2 Mo maximum">
            <input type="file" id="el-logo" name="logo" accept="image/png,image/jpeg,image/webp" aria-invalid={erreurs.logo ? "true" : undefined} aria-describedby={erreurs.logo ? "el-logo-err" : undefined} />
          </Champ>
          {logoRecu && <p className="suivi-logo-actuel">Votre logo est déjà reçu : vous n'avez rien à envoyer. Choisissez un fichier seulement si vous voulez m'en donner un autre.</p>}
          {e.logo && <p className="suivi-logo-actuel">Logo déjà envoyé : {e.logo.nom} ({taille(e.logo.taille)}). Choisissez un autre fichier seulement pour le remplacer.</p>}
          <Champ id="el-message" label="Autre chose à me dire ?" erreur={erreurs.message}><textarea rows={3} maxLength={1000} {...champ("message")} /></Champ>
        </fieldset>

        <div className="suivi-envoi">
          <button type="submit" className="suivi-bouton" disabled={envoi}>{envoi ? "Envoi…" : elements ? "Renvoyer mes informations" : "Envoyer mes informations"}</button>
          {retour && <p className={retour.ok ? "suivi-retour is-ok" : "suivi-retour is-ko"} role={retour.ok ? "status" : "alert"}>{retour.texte}</p>}
        </div>
      </form>
    </section>
  );
}
