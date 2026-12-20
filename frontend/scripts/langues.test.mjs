import { test } from "node:test";
import assert from "node:assert/strict";
import { languesDisponibles, alternatesPour } from "../src/utils/langues.js";
import { routes, composer, controler } from "./prerender.mjs";
import { METIERS } from "../src/data/metiers.js";
import { SERVICES_SLUG, OFFRES_SLUG, SERVICE_PAGES } from "../src/data/services.js";
import { BLOG_SLUG, BLOG_ARTICLES } from "../src/data/blog.js";

const SITE = "https://mandev.fr";
const QUATRE = ["fr", "en", "it", "es"];

test("languesDisponibles : pages traduites = 4 langues", () => {
  for (const route of ["", "contact", "a-propos", "mentions-legales", "confidentialite", "cgv", "projets", "projets/7", "fonctions-sur-mesure"]) {
    assert.deepEqual(languesDisponibles(route), QUATRE, route || "accueil");
  }
});

test("languesDisponibles : seul le blog reste en français", () => {
  const frSeul = [BLOG_SLUG, ...BLOG_ARTICLES.map((a) => `${BLOG_SLUG}/${a.slug}`)];
  assert.ok(frSeul.length >= 2, "le blog et au moins un article");
  for (const route of frSeul) assert.deepEqual(languesDisponibles(route), ["fr"], route);
});

test("languesDisponibles : offres, services, services détaillés, métiers et zones = 4 langues", () => {
  const traduites = [SERVICES_SLUG, OFFRES_SLUG, ...SERVICE_PAGES.map((s) => s.slug), ...METIERS.filter((m) => !m.frSeul).map((m) => m.slug)];
  assert.ok(traduites.length > 30, "la liste couvre bien les pages de l'offre");
  for (const route of traduites) assert.deepEqual(languesDisponibles(route), QUATRE, route);
});

test("languesDisponibles : pages métier v2 = français seulement", () => {
  const frSeul = METIERS.filter((m) => m.frSeul);
  assert.ok(frSeul.length >= 2, "coach et auto-école au moins");
  for (const m of frSeul) {
    assert.deepEqual(languesDisponibles(m.slug), ["fr"], m.slug);
    assert.deepEqual(alternatesPour(SITE, m.slug), [], m.slug);
  }
});

test("alternatesPour : 4 langues + x-default pour une page traduite, aucune balise pour une page française seule", () => {
  assert.deepEqual(alternatesPour(SITE, "contact"), [
    ["fr", `${SITE}/fr/contact`], ["en", `${SITE}/en/contact`], ["it", `${SITE}/it/contact`], ["es", `${SITE}/es/contact`], ["x-default", `${SITE}/fr/contact`],
  ]);
  assert.equal(alternatesPour(SITE, "").length, 5);
  assert.equal(alternatesPour(SITE, "services").length, 5);
  assert.equal(alternatesPour(SITE, METIERS[0].slug).length, 5);
  assert.deepEqual(alternatesPour(SITE, "blog"), []);
  assert.deepEqual(alternatesPour(SITE, "blog/cout-site-internet-toulouse"), []);
});

test("cohérence avec le prérendu : toute page prérendue hors français est une page traduite", () => {
  for (const url of routes({ projets: [7] })) {
    const [, lang, ...reste] = url.split("/");
    if (lang === "fr") continue;
    assert.deepEqual(languesDisponibles(reste.join("/")), QUATRE, `${url} existe en ${lang} donc doit déclarer ses 4 langues`);
  }
});

const MODELE = `<!doctype html><html lang="fr"><head><title>x</title><meta name="description" content="d" /><meta property="og:title" content="o" /><meta property="og:url" content="u" /><link rel="canonical" href="c" /></head><body><div id="root"></div></body></html>`;
const MOTS = Array.from({ length: 80 }, (_, i) => `mot${i}`).join(" ");
const rendu = (canonical, alternates) => ({ html: `<h1>T</h1><p>${MOTS}</p>`, head: { title: "T", description: "D", canonical, alternates, jsonld: [] } });

test("controler : une page française seule n'a AUCUN hreflang, une page traduite en a 5", () => {
  const blog = "/fr/blog/cout-site-internet-toulouse";
  const sans = composer(MODELE, blog, rendu(`${SITE}${blog}`, []));
  controler(blog, sans);
  const avec = composer(MODELE, blog, rendu(`${SITE}${blog}`, alternatesPour(SITE, "contact")));
  assert.throws(() => controler(blog, avec), /hreflang/);
  const traduite = composer(MODELE, "/en/contact", rendu(`${SITE}/en/contact`, alternatesPour(SITE, "contact")));
  controler("/en/contact", traduite);
  assert.throws(() => controler("/en/contact", composer(MODELE, "/en/contact", rendu(`${SITE}/en/contact`, []))), /hreflang/);
});
