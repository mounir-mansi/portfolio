import { test } from "node:test";
import assert from "node:assert/strict";
import { TOUS_METIERS, METIERS, estPublie, lienPublie } from "../src/data/metiers.js";

test("publication échelonnée : une page datée n'existe qu'à partir de sa date", () => {
  const p = { slug: "x", publieLe: "2027-01-10" };
  assert.equal(estPublie(p, "2027-01-09"), false);
  assert.equal(estPublie(p, "2027-01-10"), true);
  assert.equal(estPublie({ slug: "y" }, "2000-01-01"), true, "sans date : toujours publiée");
});

test("publication échelonnée : au plus deux villes et deux métiers par date, dates au bon format", () => {
  const parDate = {};
  for (const m of TOUS_METIERS.filter((x) => x.publieLe)) {
    assert.match(m.publieLe, /^\d{4}-\d{2}-\d{2}$/, m.slug);
    const k = `${m.publieLe}|${m.ville ? "ville" : "metier"}`;
    parDate[k] = (parDate[k] || 0) + 1;
  }
  for (const [k, n] of Object.entries(parDate)) assert.ok(n <= 2, `${k} : ${n} pages (2 maximum)`);
});

test("publication échelonnée : METIERS ne garde que les pages publiées, et les liens vers les autres sont masqués", () => {
  const nonPubliees = TOUS_METIERS.filter((m) => !METIERS.includes(m));
  for (const m of nonPubliees) assert.equal(lienPublie(`/fr/${m.slug}`), false, m.slug);
  for (const m of METIERS) assert.equal(lienPublie(`/fr/${m.slug}`), true, m.slug);
});
