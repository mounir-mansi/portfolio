import { useSyncExternalStore } from "react";

// Thèmes du site : sombre (par défaut), clair « encre & lime » (blanc cassé, boutons noirs, lime en surlignage), clair « forêt » (blanc cassé + vert sapin), clair « ardoise » (crème + bleu ardoise).
// Les couleurs de chaque thème sont dans index.css (:root[data-theme="…"]). Le choix est gardé dans le navigateur (localStorage).
export const THEMES = ["dark", "encre", "foret", "ardoise"];
const CLE = "mandev-theme";
const EVENEMENT = "mandev-theme";

export function themeActuel() {
  if (typeof document === "undefined") return "dark";
  const t = document.documentElement.getAttribute("data-theme");
  return THEMES.includes(t) ? t : "dark";
}

export function choisirTheme(id) {
  if (!THEMES.includes(id)) return;
  if (id === "dark") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", id);
  try {
    window.localStorage.setItem(CLE, id);
  } catch {
    /* stockage bloqué (navigation privée…) : le thème vaut pour la page en cours */
  }
  window.dispatchEvent(new Event(EVENEMENT));
}

const abonner = (rappel) => {
  window.addEventListener(EVENEMENT, rappel);
  return () => window.removeEventListener(EVENEMENT, rappel);
};

// Thème en cours ; « dark » côté prérendu (le script d'avant affichage corrige l'attribut dans le navigateur)
export const useTheme = () => useSyncExternalStore(abonner, themeActuel, () => "dark");
