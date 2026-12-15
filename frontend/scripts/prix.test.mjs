import { test } from "node:test";
import assert from "node:assert/strict";
import { prixSite, TARIFS } from "../src/data/services.js";

// Grille validée le 08/12/2026, complétée le 15/12/2026 : Site 1 page + Contact 390 € / 39 € par mois, Site 3 pages 490 € / 49 € par mois,
// 4 pages 640 € / 55 €, 5 pages et plus (panel admin inclus) 990 € / 69 €, page supplémentaire 150 € (6 € par mois),
// panel admin sur 3 ou 4 pages +190 € ou +10 € par mois. Maintenance 19 € par mois en comptant (1er mois offert).
const cas = [
  { pages: 2, comptant: 390, mensuel: 39 },
  { pages: 3, comptant: 490, mensuel: 49 },
  { pages: 4, comptant: 640, mensuel: 55 },
  { pages: 5, comptant: 990, mensuel: 69 },
  { pages: 6, comptant: 1140, mensuel: 75 },
  { pages: 7, comptant: 1290, mensuel: 81 },
  { pages: 8, comptant: 1440, mensuel: 87 },
];

test("prixSite : la grille comptant et mensuelle", () => {
  for (const c of cas) {
    const p = prixSite({ pages: c.pages });
    assert.equal(p.comptant, c.comptant, `${c.pages} pages, comptant`);
    assert.equal(p.mensuel, c.mensuel, `${c.pages} pages, mensuel`);
  }
});

test("prixSite : panel admin en option sur 3 et 4 pages, inclus à partir de 5", () => {
  const trois = prixSite({ pages: 3, admin: true });
  assert.equal(trois.comptant, 680);
  assert.equal(trois.mensuel, 59);
  const quatre = prixSite({ pages: 4, admin: true });
  assert.equal(quatre.comptant, 830);
  assert.equal(quatre.mensuel, 65);
  const cinq = prixSite({ pages: 5, admin: true });
  assert.equal(cinq.comptant, 990, "l'admin est déjà compris dans 5 pages");
  assert.equal(cinq.mensuel, 69);
  assert.equal(cinq.adminInclus, true);
});

test("prixSite : 4 pages avec admin restent moins chères que 5 pages", () => {
  const quatre = prixSite({ pages: 4, admin: true });
  const cinq = prixSite({ pages: 5 });
  assert.ok(quatre.comptant < cinq.comptant);
  assert.ok(quatre.mensuel < cinq.mensuel);
});

test("prixSite : le pack blog impose le panel admin sur 3 ou 4 pages", () => {
  const trois = prixSite({ pages: 3, blog: true });
  assert.equal(trois.adminImpose, true);
  assert.equal(trois.comptant, 490 + 190, "panel admin ajouté");
  assert.equal(trois.mensuel, 49 + 10);
  assert.equal(trois.comptantTotal, 490 + 190 + 190, "site + admin + blog");
  assert.equal(trois.total24, 59 * 24 + 190);
  const cinq = prixSite({ pages: 5, blog: true });
  assert.equal(cinq.adminImpose, false, "déjà compris dès 5 pages");
  assert.equal(cinq.comptant, 990);
});

test("prixSite : options uniques et total sur 24 mois", () => {
  const p = prixSite({ pages: 5, blog: true, emailsPro: true });
  assert.equal(p.uniques, TARIFS.blog + TARIFS.emailsPro);
  assert.equal(p.comptantTotal, 990 + 190 + 90);
  assert.equal(p.total24, 69 * 24 + 280);
  const seul = prixSite({ pages: 3, emailsPro: true });
  assert.equal(seul.comptantTotal, 490 + 90, "emails pro seuls : pas de panel admin imposé");
  assert.equal(prixSite({ pages: 3 }).total24, 1176);
});

test("maintenance à 19 € : en comptant avec la maintenance, le total sur 24 mois reste inférieur aux 24 mensualités", () => {
  assert.equal(TARIFS.maintenance, 19);
  for (const c of cas) {
    const comptantEtMaintenance = c.comptant + TARIFS.maintenance * (TARIFS.mois - 1); // 1er mois offert
    const mensualites = c.mensuel * TARIFS.mois;
    assert.ok(comptantEtMaintenance < mensualites, `${c.pages} pages : ${comptantEtMaintenance} contre ${mensualites}`);
  }
});

test("formule d'entrée : Accueil + Contact à 390 € ou 39 € par mois, 100 € de moins que le site 3 pages", () => {
  const entree = prixSite({ pages: 2 });
  assert.equal(entree.comptant, 390);
  assert.equal(entree.mensuel, 39);
  assert.equal(entree.total24, 936);
  assert.equal(prixSite({ pages: 3 }).comptant - entree.comptant, 100);
  // 390 € + 23 mois de maintenance (1er mois offert) = 827 €
  assert.equal(entree.comptant + TARIFS.maintenance * (TARIFS.mois - 1), 827);
});
