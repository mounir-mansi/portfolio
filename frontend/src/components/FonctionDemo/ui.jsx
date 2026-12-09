// Briques communes des démos interactives : cadre clair façon « outil vendu au client », confirmation, champs.
export function Frame({ marque, sous, accent = "#c2410c", encre = "#fff", initiale, children, note = "Démo : essayez, rien n'est envoyé ni enregistré." }) {
  return (
    <div className="fd" style={{ "--fd-accent": accent, "--fd-ink": encre }}>
      <header className="fd-head">
        <span className="fd-logo" aria-hidden="true">{initiale || marque[0]}</span>
        <span className="fd-brand"><strong>{marque}</strong><small>{sous}</small></span>
      </header>
      <div className="fd-body">{children}</div>
      <p className="fd-foot">{note}</p>
    </div>
  );
}

// Écran de confirmation : coche animée, titre, lignes de récapitulatif, bouton pour recommencer
export function Succes({ titre, lignes, texte, action, onAction }) {
  return (
    <div className="fd-ok" role="status">
      <span className="fd-tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
      <h3>{titre}</h3>
      {lignes && <dl>{lignes.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      {texte && <p>{texte}</p>}
      <button type="button" className="fd-btn fd-btn--ghost" onClick={onAction}>{action}</button>
    </div>
  );
}

export function Champ({ label, id, children }) {
  return (
    <label className="fd-field" htmlFor={id}>
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Pas({ valeur, min = 0, max = 99, onChange, label }) {
  return (
    <span className="fd-stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(min, valeur - 1))} disabled={valeur <= min} aria-label={`Moins : ${label}`}>−</button>
      <output aria-live="polite">{valeur}</output>
      <button type="button" onClick={() => onChange(Math.min(max, valeur + 1))} disabled={valeur >= max} aria-label={`Plus : ${label}`}>+</button>
    </span>
  );
}
