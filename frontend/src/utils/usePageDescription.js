import { useEffect } from "react";
import { collecterDescription } from "./ssrHead";

// Description de page (résultat Google, aperçu de partage) quand le texte vient de la base et non de fr.json : fiche projet.
// Coupée à 155 caractères, à la fin d'un mot. Prérendu : déposée dans le collecteur ; navigateur : copiée dans les balises.
const SELECTEURS = ["meta[name='description']", "meta[property='og:description']", "meta[name='twitter:description']"];

export function couper(texte, max = 155) {
  const propre = String(texte || "").replace(/\s+/g, " ").trim();
  if (propre.length <= max) return propre;
  const coupe = propre.slice(0, max - 1);
  return `${coupe.slice(0, coupe.lastIndexOf(" ") > 80 ? coupe.lastIndexOf(" ") : coupe.length)}…`;
}

export default function usePageDescription(texte) {
  const description = couper(texte);

  if (import.meta.env.SSR) collecterDescription(description);

  useEffect(() => {
    if (!description) return;
    SELECTEURS.forEach((selector) => document.querySelector(selector)?.setAttribute("content", description));
  }, [description]);
}
