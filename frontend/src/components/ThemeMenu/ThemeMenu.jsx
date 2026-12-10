import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { THEMES, choisirTheme, useTheme } from "../../utils/theme";
import "./ThemeMenu.css";

// Pastille ronde : le fond du thème et sa couleur d'accent
function Pastille({ id }) {
  return <span className={`theme-swatch theme-swatch--${id}`} aria-hidden="true" />;
}

// Bouton rond avec la pastille du thème en cours ; il ouvre la liste des trois thèmes (comme le sélecteur de langue).
// `listId` : la barre du haut (mobile) et le menu (ordinateur) ont chacun leur sélecteur, avec des identifiants distincts.
export default function ThemeMenu({ listId = "theme-menu-list" }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="theme-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="theme-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-label={`${t("nav.theme_aria")} (${t(`nav.theme_${theme}`)})`}
        aria-expanded={open}
        aria-controls={listId}
      >
        <Pastille id={theme} />
      </button>

      {open && (
        <ul id={listId} className="theme-list">
          {THEMES.map((id) => (
            <li key={id}>
              <button
                type="button"
                className={`theme-option ${id === theme ? "is-active" : ""}`}
                aria-current={id === theme ? "true" : undefined}
                onClick={() => { choisirTheme(id); setOpen(false); }}
              >
                <Pastille id={id} />
                <span>{t(`nav.theme_${id}`)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
