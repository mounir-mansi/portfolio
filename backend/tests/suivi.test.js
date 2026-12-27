// Page de suivi client : lien signé, avancement, formulaire « éléments à fournir » avec logo. Données dans un dossier temporaire.
require("dotenv").config();
const fs = require("fs");
const os = require("os");
const path = require("path");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "suivi-"));
process.env.SUIVI_DIR = dir;
process.env.PAIEMENT_SECRET = "secret-de-test-".padEnd(48, "x");

const mockNotif = jest.fn().mockResolvedValue(undefined);
jest.mock("../src/lib/emailSender", () => ({
  sendContactNotification: jest.fn().mockResolvedValue(undefined),
  sendBriefNotification: jest.fn().mockResolvedValue(undefined),
  sendReply: jest.fn().mockResolvedValue(undefined),
  sendReviewNotification: jest.fn().mockResolvedValue(undefined),
  sendSuiviElements: (...a) => mockNotif(...a),
}));

const request = require("supertest");
const app = require("../src/app");
const { signer } = require("../src/lib/lienPaiement");
const { assembler } = require("../src/lib/suiviModele");
const { valider } = require("../src/lib/suiviElements");

const lien = (formule, delta = 60000) => signer({ formule, email: "a@b.fr", expire: Date.now() + delta });
const ecrireClient = (id, obj) => fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(obj));
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 1)]);
const VALIDE = {
  societe: "Boutique Demo SRL", forme: "SRL", pays: "Belgique", numero: "BE 0123.456.789", tva: "BE0123456789",
  adresse: "1 rue Test\n1000 Bruxelles", fournisseur: "Fournisseur Test", emailReception: "contact@boutique-demo.be",
  domaine1: "https://www.Boutique-Demo.fr/", domaine2: "boutique-demo.com", domaine3: "",
};

beforeEach(() => {
  mockNotif.mockClear();
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f));
  ecrireClient("demo", { nom: "Boutique Demo", boutique: true, etapes: { maquette: { statut: "fait" }, elements: { statut: "client" } } });
});

describe("avancement", () => {
  const lire = (c) => request(app).post("/api/suivi").send({ c });

  test("lien valide : renvoie l'avancement", async () => {
    const r = await lire(lien("suivi:demo"));
    expect(r.status).toBe(200);
    expect(r.body.nom).toBe("Boutique Demo");
    expect(r.body.faites).toBe(1);
    expect(r.body.elements).toBeNull();
    expect(r.body.elementsModifiable).toBe(true);
    expect(r.headers["cache-control"]).toBe("no-store");
  });
  test("lien de paiement, expiré, falsifié, client inconnu ou chemin piégé : refusés", async () => {
    for (const c of [lien("site5"), lien("suivi:demo", -1000), lien("suivi:demo") + "a", lien("suivi:inconnu"), lien("suivi:../../.env"), "", undefined]) {
      expect((await lire(c)).status).toBe(400);
    }
  });
  test("préremplissage : liste blanche, types vérifiés, rien d'autre n'est exposé", async () => {
    ecrireClient("demo", { nom: "Boutique Demo", boutique: true, etapes: {}, secret: "ne-pas-exposer",
      prerempli: { domaines: ["a.fr", "b.com", "c.be", "d.org", 42], logoRecu: true, societe: "Demo SRL", pays: 12, inconnu: "x" } });
    const r = await lire(lien("suivi:demo"));
    expect(r.body.prerempli).toEqual({ societe: "Demo SRL", domaines: ["a.fr", "b.com", "c.be"], logoRecu: true });
    expect(JSON.stringify(r.body)).not.toContain("ne-pas-exposer");
  });
  test("sans préremplissage : null", async () => expect((await lire(lien("suivi:demo"))).body.prerempli).toBeNull());
  test("l'étape « elements » faite verrouille la modification", async () => {
    ecrireClient("demo", { nom: "Boutique Demo", boutique: true, etapes: { elements: { statut: "fait" } } });
    expect((await lire(lien("suivi:demo"))).body.elementsModifiable).toBe(false);
  });
});

describe("modèle d'étapes", () => {
  test("sans boutique : pas d'étapes boutique", () => {
    const { phases } = assembler({ boutique: false, etapes: {} });
    expect(phases.flatMap((p) => p.etapes).some((e) => e.id === "stripe")).toBe(false);
  });
  test("statut inconnu devient « avenir »", () => {
    const { phases } = assembler({ boutique: true, etapes: { elements: { statut: "bidon" } } });
    expect(phases[0].etapes[0].statut).toBe("avenir");
  });
  test("contrat, SEPA et premier prélèvement ne sont plus affichés au client", () => {
    const ids = assembler({ boutique: true, etapes: {} }).phases.flatMap((p) => p.etapes).map((e) => e.id);
    expect(ids).not.toEqual(expect.arrayContaining(["contrat"]));
    expect(ids).not.toEqual(expect.arrayContaining(["sepa"]));
    expect(ids).not.toEqual(expect.arrayContaining(["prelevement"]));
  });
});

describe("validation du formulaire", () => {
  test("valeurs correctes, domaines normalisés", () => {
    const { valeurs, erreurs } = valider(VALIDE);
    expect(erreurs).toEqual({});
    expect(valeurs.domaines).toEqual(["boutique-demo.fr", "boutique-demo.com", ""]);
    expect(valeurs.adresse).toContain("\n");
  });
  test("champs obligatoires, e-mail et domaine invalides", () => {
    const { erreurs } = valider({ emailReception: "pas-un-mail", domaine1: "pas un domaine" });
    expect(Object.keys(erreurs).sort()).toEqual(["domaine1", "emailReception", "fournisseur", "pays", "societe"]);
  });
  test("champ trop long refusé, corps absent sans plantage", () => {
    expect(valider({ ...VALIDE, societe: "x".repeat(121) }).erreurs.societe).toMatch(/trop long/);
    expect(valider(undefined).erreurs.societe).toBeDefined();
  });
});

describe("envoi du formulaire", () => {
  const envoyer = (token, champs = VALIDE, fichier) => {
    let r = request(app).post("/api/suivi/elements");
    if (token !== null) r = r.set("x-suivi-lien", token);
    for (const [k, v] of Object.entries(champs)) r = r.field(k, v);
    if (fichier) r = r.attach("logo", fichier.buffer, fichier.nom);
    return r;
  };

  test("sans lien ou avec un mauvais lien : refusé, rien n'est écrit", async () => {
    expect((await envoyer(null)).status).toBe(400);
    expect((await envoyer(lien("site3"))).status).toBe(400);
    expect(fs.existsSync(path.join(dir, "demo.elements.json"))).toBe(false);
  });
  test("envoi complet avec logo PNG : enregistré, e-mail envoyé, relu par la page", async () => {
    const r = await envoyer(lien("suivi:demo"), VALIDE, { buffer: PNG, nom: "mon-logo.png" });
    expect(r.status).toBe(200);
    expect(r.body.elements.logo).toEqual({ nom: "logo.png", taille: PNG.length });
    expect(fs.readFileSync(path.join(dir, "demo.logo.png")).equals(PNG)).toBe(true);
    expect(mockNotif).toHaveBeenCalledTimes(1);
    expect(mockNotif.mock.calls[0][0].logo.ext).toBe("png");
    const lu = await request(app).post("/api/suivi").send({ c: lien("suivi:demo") });
    expect(lu.body.elements.societe).toBe("Boutique Demo SRL");
    expect(lu.body.elements.domaines[0]).toBe("boutique-demo.fr");
    expect(lu.body.elements.envoyeLe).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
  test("correction sans nouveau logo : l'ancien logo est conservé", async () => {
    await envoyer(lien("suivi:demo"), VALIDE, { buffer: PNG, nom: "a.png" });
    const r = await envoyer(lien("suivi:demo"), { ...VALIDE, societe: "Nouveau nom" });
    expect(r.status).toBe(200);
    expect(r.body.elements.societe).toBe("Nouveau nom");
    expect(r.body.elements.logo.nom).toBe("logo.png");
  });
  test("nouveau logo d'un autre format : l'ancien fichier est supprimé", async () => {
    await envoyer(lien("suivi:demo"), VALIDE, { buffer: PNG, nom: "a.png" });
    const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64, 2)]);
    await envoyer(lien("suivi:demo"), VALIDE, { buffer: JPG, nom: "b.jpg" });
    expect(fs.readdirSync(dir).filter((f) => f.startsWith("demo.logo."))).toEqual(["demo.logo.jpg"]);
  });
  test("SVG, PDF ou faux PNG refusés (type vérifié sur le contenu)", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    const pdf = Buffer.from("%PDF-1.4 contenu de test........");
    const faux = Buffer.from("ceci n'est pas une image du tout");
    for (const [buffer, nom] of [[svg, "logo.svg"], [pdf, "logo.pdf"], [faux, "logo.png"]]) {
      const r = await envoyer(lien("suivi:demo"), VALIDE, { buffer, nom });
      expect(r.status).toBe(422);
      expect(r.body.erreurs.logo).toMatch(/PNG, JPG ou WebP/);
    }
    expect(fs.existsSync(path.join(dir, "demo.elements.json"))).toBe(false);
  });
  test("logo de plus de 2 Mo refusé", async () => {
    const gros = Buffer.concat([PNG, Buffer.alloc(2 * 1024 * 1024)]);
    const r = await envoyer(lien("suivi:demo"), VALIDE, { buffer: gros, nom: "gros.png" });
    expect(r.status).toBe(413);
    expect(fs.existsSync(path.join(dir, "demo.elements.json"))).toBe(false);
  });
  test("champs invalides : 422 avec le détail, rien d'écrit, pas d'e-mail", async () => {
    const r = await envoyer(lien("suivi:demo"), { ...VALIDE, emailReception: "x", pays: "" });
    expect(r.status).toBe(422);
    expect(Object.keys(r.body.erreurs).sort()).toEqual(["emailReception", "pays"]);
    expect(mockNotif).not.toHaveBeenCalled();
  });
  test("étape terminée : modification refusée (409)", async () => {
    ecrireClient("demo", { nom: "Boutique Demo", boutique: true, etapes: { elements: { statut: "fait" } } });
    expect((await envoyer(lien("suivi:demo"))).status).toBe(409);
  });
  test("e-mail de notification en échec : les données du client sont quand même enregistrées", async () => {
    mockNotif.mockRejectedValueOnce(new Error("Resend indisponible"));
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    const r = await envoyer(lien("suivi:demo"));
    expect(r.status).toBe(200);
    expect(fs.existsSync(path.join(dir, "demo.elements.json"))).toBe(true);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
