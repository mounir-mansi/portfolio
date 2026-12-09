import { useSyncExternalStore } from "react";

// Fonctions communes des démos interactives : dates, formats, hasard stable.
// Les démos ne s'affichent que dans le navigateur (dates du jour, saisies) : le prérendu n'en garde que le cadre.
const sansAbonnement = () => () => {};
export const useClient = () => useSyncExternalStore(sansAbonnement, () => true, () => false);

// Nombre pseudo-aléatoire stable entre 0 et 1 pour une clé (créneaux « complets » toujours les mêmes pour un jour donné)
export function hasard(cle) {
  let h = 2166136261;
  for (let i = 0; i < cle.length; i++) h = Math.imul(h ^ cle.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

export const cle = (date) => date.toISOString().slice(0, 10);

// Les n prochains jours (aujourd'hui compris) ; sansDimanche : on saute le dimanche (garage)
export function prochainsJours(n, sansDimanche = false) {
  const jours = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  while (jours.length < n) {
    if (!(sansDimanche && d.getDay() === 0)) jours.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return jours;
}

export const jourCourt = (d) => d.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "");
export const jourLong = (d) => d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
export const euros = (centimes) => `${(centimes / 100).toFixed(2).replace(".", ",")} €`;
export const chiffres = (texte) => texte.replace(/\D/g, "");
export const telValide = (texte) => chiffres(texte).length >= 9;

