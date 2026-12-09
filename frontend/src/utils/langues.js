// Quelles langues existent pour une page ? Une seule règle, partagée par le navigateur (useSeoTags), le prérendu
// (scripts/prerender.mjs) et son contrôle. Les balises hreflang ne doivent relier que des pages qui EXISTENT :
// pour une page française seule, /en/… répond 200 mais renvoie l'accueil français (canonical /fr), pas une vraie traduction.
// Imports avec extension .js : ce fichier est aussi chargé directement par Node (prérendu et tests).
import { METIERS } from "../data/metiers.js";
import { SERVICES_SLUG, OFFRES_SLUG, SERVICE_PAGES } from "../data/services.js";
import { BLOG_SLUG } from "../data/blog.js";

export const LANGS = ["fr", "en", "it", "es"];

// Premier segment des pages qui n'existent qu'en français : Services, services non traduits, pages par métier et zone, blog.
// Tout le reste (accueil, projets, contact, pages légales, services traduits…) est considéré comme traduit : liste « français seulement »
// plutôt que liste « traduit », pour qu'une page inconnue garde le comportement habituel (4 langues).
const FRANCAIS_SEULEMENT = new Set([
  SERVICES_SLUG,
  OFFRES_SLUG,
  ...SERVICE_PAGES.filter((s) => !s.multilang).map((s) => s.slug),
  ...METIERS.map((m) => m.slug),
  BLOG_SLUG,
]);

// route : chemin sans le segment de langue ("", "contact", "projets/7", "blog/mon-article")
export function languesDisponibles(route) {
  const premier = String(route || "").replace(/^\/+/, "").split("/")[0];
  return FRANCAIS_SEULEMENT.has(premier) ? ["fr"] : LANGS;
}

// Balises hreflang d'une page : [langue, adresse]. Aucune pour une page française seule (rien à relier).
export function alternatesPour(site, route) {
  const langues = languesDisponibles(route);
  if (langues.length < 2) return [];
  const chemin = route ? `/${String(route).replace(/^\/+/, "")}` : "";
  return [...langues.map((l) => [l, `${site}/${l}${chemin}`]), ["x-default", `${site}/fr${chemin}`]];
}
