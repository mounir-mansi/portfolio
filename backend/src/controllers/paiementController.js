const Stripe = require("stripe");
const { FORMULES, OCCURRENCES } = require("../lib/paiementFormules");
const { verifier, identifiant } = require("../lib/lienPaiement");
const { mentionTva } = require("../lib/mentionTva");

// Un abonnement dans l'un de ces états = l'autorisation du client est bien enregistrée : le lien a déjà servi.
// « incomplete », « incomplete_expired » et « canceled » ne comptent pas : le client peut réessayer avec le même lien.
const ETATS_DEJA_PAYE = ["trialing", "active", "past_due", "unpaid", "paused"];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const euros = (centimes) => `${centimes / 100} €`.replace(".", ",");

function urlSite() {
  return process.env.SITE_URL || (process.env.NODE_ENV === "production" ? "https://mandev.fr" : "http://localhost:5173");
}

// Page /fr/paiement : crée la session Stripe « intégrée » à partir d'un lien personnel signé.
// Le montant vient de FORMULES (serveur), jamais du navigateur. La clé secrète reste ici, dans STRIPE_SECRET_KEY.
async function createPaiementSession(req, res) {
  const lien = verifier(req.body && req.body.c);
  if (!lien) return res.status(400).json({ error: "Ce lien de paiement est invalide ou a expiré." });

  const formule = Object.hasOwn(FORMULES, lien.formule) ? FORMULES[lien.formule] : null;
  if (!formule || !EMAIL_REGEX.test(lien.email)) {
    return res.status(400).json({ error: "Ce lien de paiement est invalide ou a expiré." });
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    console.error("paiement : STRIPE_SECRET_KEY manquante");
    return res.status(503).json({ error: "Le paiement est momentanément indisponible. Écrivez-moi, je vous renvoie un lien." });
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const idLien = identifiant(req.body.c);

    // Ce lien a-t-il déjà donné un abonnement ? (si Stripe ne répond pas, on s'arrête : mieux vaut réessayer que créer un doublon)
    const existants = await stripe.subscriptions.search({ query: `metadata['lien']:'${idLien}'`, limit: 10 });
    if (existants.data.some((s) => ETATS_DEJA_PAYE.includes(s.status))) {
      return res.status(409).json({
        dejaUtilise: true,
        error: "Ce lien a déjà été utilisé : votre autorisation de prélèvement est bien enregistrée. Il n'y a rien d'autre à faire.",
      });
    }

    const total = formule.mensualite * OCCURRENCES;
    const session = await stripe.checkout.sessions.create({
      ui_mode: "embedded_page", // paquet stripe 23 : l'ancienne valeur « embedded » est refusée
      mode: "subscription",
      allowed_payment_method_types: ["sepa_debit"], // paquet stripe 23 : ancien nom « payment_method_types » refusé
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: formule.mensualite,
            recurring: { interval: "month" },
            product_data: {
              name: `${formule.nom} : ${OCCURRENCES} mensualités`,
              description: `Hébergement et maintenance compris. ${mentionTva()}`,
            },
          },
        },
      ],
      customer_email: lien.email,
      billing_address_collection: "required",
      locale: "fr",
      return_url: `${urlSite()}/fr/paiement-reussi?type=mensualites&session_id={CHECKOUT_SESSION_ID}`,
      custom_text: {
        submit: {
          message: `${euros(formule.mensualite)} par mois pendant ${OCCURRENCES} mois, soit ${euros(total)} au total. ManDev Web.`,
        },
      },
      subscription_data: {
        metadata: { formule: lien.formule, mode: "mensualites", occurrences: String(OCCURRENCES), lien: idLien },
      },
      metadata: { lien: idLien },
    });

    res.json({
      clientSecret: session.client_secret,
      formule: { nom: formule.nom, mensualite: formule.mensualite / 100, mensualites: OCCURRENCES, total: total / 100 },
      email: lien.email,
    });
  } catch (err) {
    // On ne journalise que le message de Stripe, jamais la clé ni le corps de la requête
    console.error("paiement : création de session refusée :", err && err.message);
    res.status(502).json({ error: "Le paiement n'a pas pu démarrer. Réessayez dans un instant ou écrivez-moi." });
  }
}

module.exports = { createPaiementSession };
