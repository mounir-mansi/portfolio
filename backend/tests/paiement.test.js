// Page de paiement intégrée : lien signé + création de la session Stripe (Stripe est simulé : aucun appel réseau).
require("dotenv").config(); // même base que les autres tests (stockage, email), puis nos valeurs factices par-dessus
process.env.PAIEMENT_SECRET = "secret-de-test-".padEnd(48, "x");
process.env.STRIPE_SECRET_KEY = "sk_test_cle_factice_pour_les_tests";
process.env.SITE_URL = "https://exemple.test";

// L'application charge l'envoi d'emails : on le simule comme dans les autres tests (aucune clé Resend nécessaire ici)
jest.mock("../src/lib/emailSender", () => ({
  sendContactNotification: jest.fn().mockResolvedValue(undefined),
  sendBriefNotification: jest.fn().mockResolvedValue(undefined),
  sendReply: jest.fn().mockResolvedValue(undefined),
  sendReviewNotification: jest.fn().mockResolvedValue(undefined),
}));

const mockCreate = jest.fn();
const mockSearch = jest.fn();
jest.mock("stripe", () => jest.fn().mockImplementation(() => ({ checkout: { sessions: { create: mockCreate } }, subscriptions: { search: mockSearch } })));

const request = require("supertest");
const app = require("../src/app");
const { signer, verifier } = require("../src/lib/lienPaiement");
const { mentionTva } = require("../src/lib/mentionTva");

const EMAIL = "client@exemple.fr";
const dans = (jours) => Date.now() + jours * 24 * 3600 * 1000;
const lien = (formule = "site3", expire = dans(7), email = EMAIL) => signer({ formule, email, expire });

beforeEach(() => {
  mockCreate.mockReset();
  mockSearch.mockReset();
  mockSearch.mockResolvedValue({ data: [] });
  mockCreate.mockResolvedValue({ client_secret: "cs_test_secret_factice" });
});

describe("lien de paiement signé", () => {
  test("un lien valide se relit tel quel", () => {
    const lu = verifier(lien("site5"));
    expect(lu).toMatchObject({ formule: "site5", email: EMAIL });
  });

  test("un lien expiré est refusé", () => {
    expect(verifier(lien("site3", Date.now() - 1000))).toBeNull();
  });

  test("un lien modifié est refusé (formule changée, signature intacte)", () => {
    const [payload, signature] = lien("site1").split(".");
    const falsifie = Buffer.from(JSON.stringify({ f: "site5", e: EMAIL, x: dans(7) })).toString("base64url");
    expect(verifier(`${falsifie}.${signature}`)).toBeNull();
    expect(verifier(`${payload}.${signature}x`)).toBeNull();
  });

  test("n'importe quelle valeur étrangère est refusée", () => {
    for (const v of [undefined, null, 42, "", "abc", "a.b.c", ".", "a.", ".b", "x".repeat(700)]) {
      expect(verifier(v)).toBeNull();
    }
  });
});

describe("POST /api/paiement/session", () => {
  test("lien valide : session intégrée, prix fixé par le serveur, clé secrète jamais renvoyée", async () => {
    const res = await request(app).post("/api/paiement/session").send({ c: lien("site3") });
    expect(res.status).toBe(200);
    expect(res.body.clientSecret).toBe("cs_test_secret_factice");
    expect(res.body.formule).toEqual({ nom: "Site 3 pages", mensualite: 49, mensualites: 24, total: 1176 });
    expect(res.body.email).toBe(EMAIL);
    expect(JSON.stringify(res.body)).not.toContain("sk_");

    expect(mockCreate).toHaveBeenCalledTimes(1);
    const p = mockCreate.mock.calls[0][0];
    expect(p.ui_mode).toBe("embedded_page");
    expect(p.mode).toBe("subscription");
    expect(p.allowed_payment_method_types).toEqual(["sepa_debit"]);
    expect(p.customer_email).toBe(EMAIL);
    expect(p.line_items[0].price_data.unit_amount).toBe(4900);
    expect(p.line_items[0].price_data.recurring).toEqual({ interval: "month" });
    expect(p.subscription_data.metadata).toMatchObject({ formule: "site3", mode: "mensualites", occurrences: "24" });
    expect(p.subscription_data.metadata.lien).toMatch(/^[0-9a-f]{24}$/);
    expect(p.metadata.lien).toBe(p.subscription_data.metadata.lien);
    expect(p.return_url).toBe("https://exemple.test/fr/paiement-reussi?type=mensualites&session_id={CHECKOUT_SESSION_ID}");
  });

  test.each([["site1", 3900], ["site5", 6900]])("formule %s : %i centimes", async (formule, centimes) => {
    await request(app).post("/api/paiement/session").send({ c: lien(formule) });
    expect(mockCreate.mock.calls[0][0].line_items[0].price_data.unit_amount).toBe(centimes);
  });

  test("le montant envoyé par le navigateur est ignoré", async () => {
    await request(app).post("/api/paiement/session").send({ c: lien("site1"), montant: 1, mensualite: 1, formule: "site5" });
    expect(mockCreate.mock.calls[0][0].line_items[0].price_data.unit_amount).toBe(3900);
  });

  test.each([
    ["sans lien", {}],
    ["lien vide", { c: "" }],
    ["lien inventé", { c: "abc.def" }],
    ["lien expiré", { c: signer({ formule: "site3", email: EMAIL, expire: Date.now() - 1000 }) }],
    ["formule inconnue", { c: signer({ formule: "site9", email: EMAIL, expire: Date.now() + 100000 }) }],
    ["email invalide", { c: signer({ formule: "site3", email: "pas-un-email", expire: Date.now() + 100000 }) }],
    ["formule héritée de l'objet (proto)", { c: signer({ formule: "constructor", email: EMAIL, expire: Date.now() + 100000 }) }],
  ])("refus 400 : %s", async (_nom, corps) => {
    const res = await request(app).post("/api/paiement/session").send(corps);
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/invalide ou a expiré/);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  test("Stripe refuse : message générique, rien de technique renvoyé", async () => {
    const espion = jest.spyOn(console, "error").mockImplementation(() => {});
    mockCreate.mockRejectedValue(new Error("The payment method type provided: sepa_debit is invalid"));
    const res = await request(app).post("/api/paiement/session").send({ c: lien("site3") });
    expect(res.status).toBe(502);
    expect(res.body.error).toMatch(/n'a pas pu démarrer/);
    expect(JSON.stringify(res.body)).not.toMatch(/sepa_debit|sk_/);
    espion.mockRestore();
  });

  test("clé Stripe absente côté serveur : 503", async () => {
    const espion = jest.spyOn(console, "error").mockImplementation(() => {});
    const cle = process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_SECRET_KEY;
    const res = await request(app).post("/api/paiement/session").send({ c: lien("site3") });
    process.env.STRIPE_SECRET_KEY = cle;
    espion.mockRestore();
    expect(res.status).toBe(503);
    expect(mockCreate).not.toHaveBeenCalled();
  });
});

describe("un lien = un abonnement", () => {
  const post = (c) => request(app).post("/api/paiement/session").send({ c });

  test.each(["trialing", "active", "past_due"])("abonnement déjà %s : 409, aucune nouvelle session", async (status) => {
    mockSearch.mockResolvedValue({ data: [{ status }] });
    const res = await post(lien("site3"));
    expect(res.status).toBe(409);
    expect(res.body.dejaUtilise).toBe(true);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  test.each(["incomplete", "incomplete_expired", "canceled"])("abonnement %s : le client peut réessayer avec le même lien", async (status) => {
    mockSearch.mockResolvedValue({ data: [{ status }] });
    const res = await post(lien("site3"));
    expect(res.status).toBe(200);
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  test("aucun abonnement (paiement échoué ou page fermée) : le lien fonctionne", async () => {
    const res = await post(lien("site3"));
    expect(res.status).toBe(200);
  });

  test("la recherche porte sur l'empreinte du lien, pas sur l'email ni le lien brut", async () => {
    const c = lien("site3");
    await post(c);
    const requete = mockSearch.mock.calls[0][0].query;
    expect(requete).toMatch(/^metadata\['lien'\]:'[0-9a-f]{24}'$/);
    expect(requete).not.toContain(c);
    expect(requete).not.toContain("exemple.fr");
  });

  test("Stripe ne répond pas à la recherche : on s'arrête (502), pas de doublon risqué", async () => {
    const espion = jest.spyOn(console, "error").mockImplementation(() => {});
    mockSearch.mockRejectedValue(new Error("search indisponible"));
    const res = await post(lien("site3"));
    espion.mockRestore();
    expect(res.status).toBe(502);
    expect(mockCreate).not.toHaveBeenCalled();
  });
});

describe("mention de TVA", () => {
  test("avant le 1er janvier 2027 : article 293 B du CGI", () => {
    expect(mentionTva(new Date("2026-12-31T12:00:00"))).toBe("TVA non applicable, art. 293 B du CGI.");
  });
  test("à partir du 1er janvier 2027 : article L. 223-3 du CIBS", () => {
    expect(mentionTva(new Date("2027-01-01T00:00:00"))).toBe("TVA non applicable, article L. 223-3 du CIBS.");
    expect(mentionTva(new Date("2027-06-15T12:00:00"))).toContain("CIBS");
  });
  test("la session Stripe reprend la mention du jour dans la description du produit", async () => {
    await request(app).post("/api/paiement/session").send({ c: lien("site3") });
    expect(mockCreate.mock.calls[0][0].line_items[0].price_data.product_data.description).toContain(mentionTva());
  });
});
