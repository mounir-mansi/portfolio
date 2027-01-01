// Génère public/sitemap.xml (4 langues, avec hreflang). À relancer quand on ajoute une page : npm run sitemap
// Les pages de détail de projet (/projets/:id) viennent de la base : elles ne sont pas listées ici.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { METIERS, SLUGS_FR_SEUL } from "../src/data/metiers.js";
import { SERVICES_SLUG, OFFRES_SLUG, SERVICE_PAGES } from "../src/data/services.js";
import { BLOG_PUBLIC, BLOG_SLUG, BLOG_ARTICLES } from "../src/data/blog.js";

const SITE = "https://mandev.fr";
const LANGS = ["fr", "en", "it", "es"];
// Dates de dernière modification réelles (scripts/pages-etat.json, tenu par scripts/indexnow.mjs) : page absente de l'état = pas de lastmod
// SITEMAP_ETAT : autre fichier d'état (sur le serveur, hors de git) ; SITEMAP_SORTIE : autre fichier de sortie (sans toucher à public/ ni à llms.txt)
const FICHIER_ETAT = process.env.SITEMAP_ETAT ? process.env.SITEMAP_ETAT : new URL("./pages-etat.json", import.meta.url);
const ETAT = existsSync(FICHIER_ETAT) ? JSON.parse(readFileSync(FICHIER_ETAT, "utf8")) : {};
const lastmod = (loc) => (ETAT[loc] ? `\n    <lastmod>${ETAT[loc].lastmod}</lastmod>` : "");

// CGV et confidentialité ne sont pas listées : ces pages sont en noindex (une page noindex n'a rien à faire dans un sitemap)
const PAGES = ["", "/projets", "/a-propos", "/contact", "/mentions-legales"];

const entry = (lang, page) => {
  const alternates = [
    ...LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}/${l}${page}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/fr${page}"/>`,
  ].join("\n");
  return `  <url>\n    <loc>${SITE}/${lang}${page}</loc>${lastmod(`${SITE}/${lang}${page}`)}\n${alternates}\n  </url>`;
};

// Offres, Services, pages dédiées à un service, pages par métier et par zone : 4 langues, avec hreflang
const pagesOffre = [SERVICES_SLUG, OFFRES_SLUG, ...SERVICE_PAGES.map((s) => s.slug), ...METIERS.filter((m) => !m.frSeul).map((m) => m.slug)];
const offreUrls = pagesOffre.flatMap((slug) => LANGS.map((lang) => entry(lang, `/${slug}`)));

// Pages métier v2 : en français seulement, sans hreflang (la page n'existe pas dans les autres langues)
const metiersFrUrls = [...SLUGS_FR_SEUL].map((slug) => `  <url>
    <loc>${SITE}/fr/${slug}</loc>${lastmod(`${SITE}/fr/${slug}`)}
  </url>`);

// Blog : en français seulement, et seulement une fois publié (BLOG_PUBLIC dans src/data/blog.js) : caché tant qu'il est en relecture
const blogUrls = BLOG_PUBLIC
  ? [BLOG_SLUG, ...BLOG_ARTICLES.map((a) => `${BLOG_SLUG}/${a.slug}`)].map((chemin) => `  <url>
    <loc>${SITE}/fr/${chemin}</loc>${lastmod(`${SITE}/fr/${chemin}`)}
  </url>`)
  : [];

const urls = [...PAGES.flatMap((page) => LANGS.map((lang) => entry(lang, page))), ...offreUrls, ...metiersFrUrls, ...blogUrls];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;

writeFileSync(process.env.SITEMAP_SORTIE ? process.env.SITEMAP_SORTIE : new URL("../public/sitemap.xml", import.meta.url), xml);
console.log(`sitemap.xml écrit : ${urls.length} URL`);
if (process.env.SITEMAP_SORTIE) process.exit(0); // mode serveur : rien d'autre à réécrire (llms.txt est suivi par git)

// llms.txt : la liste des pages par activité et par zone suit METIERS (entre les repères <!-- metiers:debut --> et <!-- metiers:fin -->)
const fr = JSON.parse(readFileSync(new URL("../src/i18n/locales/fr.json", import.meta.url), "utf8"));
const fichierLlms = new URL("../public/llms.txt", import.meta.url);
const liste = METIERS.map((m) => `- [${fr.metiers[m.key].meta_title}](${SITE}/fr/${m.slug})`).join("\n");
const llms = readFileSync(fichierLlms, "utf8");
const debut = "<!-- metiers:debut -->";
const fin = "<!-- metiers:fin -->";
if (!llms.includes(debut) || !llms.includes(fin)) throw new Error("repères metiers:debut / metiers:fin absents de public/llms.txt");
const avant = llms.slice(0, llms.indexOf(debut) + debut.length);
const apres = llms.slice(llms.indexOf(fin));
writeFileSync(fichierLlms, `${avant}\n${liste}\n${apres}`);
console.log(`llms.txt mis à jour : ${METIERS.length} pages par activité et par zone`);
