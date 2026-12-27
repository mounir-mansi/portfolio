const fs = require("fs");
const os = require("os");
const path = require("path");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "suivi-"));
fs.writeFileSync(path.join(dir, "demo.json"), JSON.stringify({ nom: "Boutique Demo", boutique: true, etapes: { contrat: { statut: "fait" }, sepa: { statut: "fait" }, elements: { statut: "client" } } }));
process.env.SUIVI_DIR = dir;
process.env.PAIEMENT_SECRET = "x".repeat(40);
const { signer } = require("../src/lib/lienPaiement");
const { getSuivi } = require("../src/controllers/suiviController");
const { assembler } = require("../src/lib/suiviModele");

function appeler(c) {
  const res = { code: 200, body: null, headers: {} };
  res.status = (n) => { res.code = n; return res; };
  res.json = (b) => { res.body = b; return res; };
  res.set = (k, v) => { res.headers[k] = v; };
  getSuivi({ body: { c } }, res);
  return res;
}
const lien = (formule, delta = 60000) => signer({ formule, email: "a@b.fr", expire: Date.now() + delta });

describe("suivi client", () => {
  test("lien valide : renvoie l'avancement", () => {
    const r = appeler(lien("suivi:demo"));
    expect(r.code).toBe(200);
    expect(r.body.nom).toBe("Boutique Demo");
    expect(r.body.faites).toBe(2);
    expect(r.headers["Cache-Control"]).toBe("no-store");
  });
  test("lien de paiement refusé", () => expect(appeler(lien("site5")).code).toBe(400));
  test("lien expiré refusé", () => expect(appeler(lien("suivi:demo", -1000)).code).toBe(400));
  test("lien falsifié refusé", () => expect(appeler(lien("suivi:demo") + "a").code).toBe(400));
  test("client inexistant refusé", () => expect(appeler(lien("suivi:inconnu")).code).toBe(400));
  test("chemin piégé refusé", () => {
    expect(appeler(lien("suivi:../../.env")).code).toBe(400);
    expect(appeler(lien("suivi:../package")).code).toBe(400);
  });
  test("sans boutique : pas d'étapes boutique", () => {
    const { phases } = assembler({ boutique: false, etapes: {} });
    expect(phases.flatMap((p) => p.etapes).some((e) => e.id === "stripe")).toBe(false);
  });
  test("statut inconnu devient « avenir »", () => {
    const { phases } = assembler({ boutique: true, etapes: { contrat: { statut: "bidon" } } });
    expect(phases[0].etapes[0].statut).toBe("avenir");
  });
});
