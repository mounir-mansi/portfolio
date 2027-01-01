import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TOUS_VILLES as VILLES, TOUS_ACTIVITES as ACTIVITES } from "../src/data/metiers.js";

const fr = JSON.parse(readFileSync(new URL("../src/i18n/locales/fr.json", import.meta.url), "utf8")).metiers;

test("hub Toulouse : la grille des communes couvre toutes les autres pages ville, celle des activités toutes les pages métier", () => {
  const g = fr.toulouse.grilles;
  assert.ok(Array.isArray(g) && g.length === 2, "deux grilles (communes, activités)");
  const adresses = (i) => g[i].items.map((x) => x.to);
  const villes = VILLES.filter((v) => v.slug !== "creation-site-internet-toulouse").map((v) => `/fr/${v.slug}`);
  assert.deepEqual([...adresses(0)].sort(), villes.sort(), "communes");
  const activites = ACTIVITES.map((a) => `/fr/${a.slug}`).sort();
  assert.deepEqual([...adresses(1)].sort(), activites, "activités");
  for (const grille of g) {
    assert.ok(grille.title && grille.title.length > 8);
    for (const it of grille.items) {
      assert.ok(it.label && it.label.length > 2, it.to);
      assert.ok(it.angle && it.angle.length >= 25 && it.angle.length <= 110, `${it.to} : angle de ${it.angle?.length} caractères (25 à 110 attendus)`);
    }
  }
});

test("hub Toulouse : title, méta et titre de page ne changent pas", () => {
  assert.equal(fr.toulouse.seo_title, "Création de site internet à Toulouse dès 390 €");
  assert.equal(fr.toulouse.title_a, "Un site internet clé en main pour les commerces et les entreprises de");
  assert.equal(fr.toulouse.title_em, "Toulouse");
  assert.equal(fr.toulouse.title_b, "et de son agglomération.");
});
