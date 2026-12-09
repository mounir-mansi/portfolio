// Briques communes des démos interactives : cadre clair façon « outil vendu au client », confirmation, champs.
export function Frame({ marque, sous, accent = "#c2410c", encre = "#fff", initiale, children, variante, note = "Démo : essayez, rien n'est envoyé ni enregistré." }) {
  return (
    <div className={`fd${variante ? ` fd--${variante}` : ""}`} style={{ "--fd-accent": accent, "--fd-ink": encre }}>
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

// Connexion ou création de compte avec Google (simulée : aucun vrai compte n'est utilisé)
const LogoGoogle = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true" width="18" height="18">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

export function ConnexionGoogle({ compte, onConnect }) {
  if (compte) {
    return <p className="fd-google fd-google--ok" role="status"><LogoGoogle /> Connecté avec Google · alex.martin@gmail.com</p>;
  }
  return (
    <button type="button" className="fd-google" onClick={onConnect}>
      <LogoGoogle /> Continuer avec Google
    </button>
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

// Vue client / vue commerçant : le même produit vu des deux côtés, avec les mêmes données
export function Duo({ role, onRole, client, pro }) {
  return (
    <div className="fd-duo">
      <div className="fd-roles" role="group" aria-label="Point de vue">
        <button type="button" aria-pressed={role === "client"} className={role === "client" ? "is-on" : ""} onClick={() => onRole("client")}>Vue client</button>
        <button type="button" aria-pressed={role === "pro"} className={role === "pro" ? "is-on" : ""} onClick={() => onRole("pro")}>Vue commerçant</button>
      </div>
      {role === "client" ? client : pro}
    </div>
  );
}

// Espace de gestion du commerçant : bandeau sombre, bien distinct du site vu par le client
export function ProFrame({ sous, children }) {
  return (
    <Frame marque="Espace commerçant" sous={sous} initiale="⚙" accent="#0f172a" variante="pro" note="Ce que vous voyez, vous seul : le client n'y a pas accès.">
      {children}
    </Frame>
  );
}

export function Stats({ items }) {
  return (
    <ul className="fd-stats" aria-label="Chiffres">
      {items.map(([valeur, nom]) => <li key={nom}><b>{valeur}</b><small>{nom}</small></li>)}
    </ul>
  );
}
