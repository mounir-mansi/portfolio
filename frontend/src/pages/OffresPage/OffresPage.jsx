import { useEffect, useId, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Link, Navigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Layout from "../../components/Layout/Layout";
import useReveal from "../../utils/useReveal";
import usePageTitle from "../../utils/usePageTitle";
import { collecterJsonLd, faqJsonLd } from "../../utils/ssrHead";
import { vatArticle } from "../../data/legal";
import { OFFRES_SLUG, TARIFS, prixSite } from "../../data/services";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF, CONTACT_WHATSAPP_HREF } from "../../utils/contactInfo";
import "../MetierPage/MetierPage.css";
import "../ServicesPage/ServicesPage.css";
import "./OffresPage.css";

// Pages proposées à cocher (Accueil et Contact sont toujours incluses). Les libellés sont dans fr.json (offres_page.page_labels).
const PAGES_CHOIX = ["services", "galerie", "apropos", "tarifs", "carte", "equipe", "avis", "zone"];
const PAGES_PERSO_MAX = 6;

const formatEuro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const euro = (n) => formatEuro.format(n);

// Prix qui défile vers sa nouvelle valeur (450 ms). Sans animation si le visiteur l'a coupée : la valeur est affichée directement.
function Montant({ valeur }) {
  const [reduit] = useState(() => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches));
  const [affiche, setAffiche] = useState(valeur);
  const courant = useRef(valeur);

  useEffect(() => {
    if (reduit) return undefined;
    const de = courant.current;
    if (de === valeur) return undefined;
    const debut = performance.now();
    let image;
    const pas = (maintenant) => {
      const k = Math.min(1, (maintenant - debut) / 450);
      const v = Math.round(de + (valeur - de) * (1 - Math.pow(1 - k, 3)));
      courant.current = v;
      setAffiche(v);
      if (k < 1) image = requestAnimationFrame(pas);
    };
    image = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(image);
  }, [valeur, reduit]);

  return <>{euro(reduit ? valeur : affiche)}</>;
}

// Page « Offres » : le simulateur de prix. Les textes existent seulement en français : les autres langues renvoient vers la version française.
export default function OffresPage() {
  const { lang = "fr" } = useParams();
  if (lang !== "fr") return <Navigate to={`/fr/${OFFRES_SLUG}`} replace />;
  return <OffresContent />;
}

function OffresContent() {
  const { t, i18n } = useTranslation();
  const o = (path, options) => t(`offres_page.${path}`, options);
  const idNouveau = useId();

  usePageTitle(o("meta_title"));
  useReveal([i18n.language]);

  const [choisies, setChoisies] = useState(() => new Set(["services"]));
  const [perso, setPerso] = useState([]);
  const [nouveau, setNouveau] = useState("");
  const [admin, setAdmin] = useState(false);
  const [blog, setBlog] = useState(false);
  const [emailsPro, setEmailsPro] = useState(false);
  const { search, hash } = useLocation();
  // Arrivée depuis une carte de prix (#simulateur) : on descend jusqu au simulateur
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  // Les cartes de prix des pages « site » arrivent ici avec ?mode=comptant ou ?mode=mensuel
  const [mode, setMode] = useState(() => (new URLSearchParams(search).get("mode") === "comptant" ? "comptant" : "mensuel"));
  const [copie, setCopie] = useState(false);

  const pages = 2 + choisies.size + perso.length;
  const prix = prixSite({ pages, admin, blog, emailsPro });
  const mensuel = mode === "mensuel";

  const basculer = (cle) => setChoisies((avant) => {
    const apres = new Set(avant);
    if (apres.has(cle)) apres.delete(cle); else apres.add(cle);
    return apres;
  });

  const ajouterPerso = () => {
    if (perso.length >= PAGES_PERSO_MAX) return;
    const nom = nouveau.trim() || `${o("custom_label")} ${perso.length + 1}`;
    setPerso((avant) => [...avant, { id: `${Date.now()}-${avant.length}`, nom }]);
    setNouveau("");
  };

  const nomsPages = [
    o("page_labels.accueil"),
    o("page_labels.contact"),
    ...PAGES_CHOIX.filter((cle) => choisies.has(cle)).map((cle) => o(`page_labels.${cle}`)),
    ...perso.map((p) => p.nom),
  ];
  const libellePages = o(pages > 1 ? "pages_count_other" : "pages_count_one", { count: pages });
  const optionsChoisies = [
    prix.adminInclus ? null : admin || prix.adminImpose ? o("opt_admin") : null,
    blog ? o("opt_blog") : null,
    emailsPro ? o("opt_emails") : null,
  ].filter(Boolean);
  const resume = [
    o(mensuel ? "summary_24" : "summary_cash", { pages: libellePages, list: nomsPages.join(", "), price: euro(mensuel ? prix.mensuel : prix.comptant) }),
    optionsChoisies.length > 0 ? o("summary_options", { options: optionsChoisies.join(", ") }) : null,
  ].filter(Boolean).join(" ");

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(resume);
      setCopie(true);
      setTimeout(() => setCopie(false), 2500);
    } catch {
      setCopie(false);
    }
  };

  const faq = o("faq", { returnObjects: true });
  const cards = o("cards", { returnObjects: true });

  // Prérendu : données structurées déposées dans le collecteur (les effets ne tournent pas côté serveur)
  if (import.meta.env.SSR) {
    if (Array.isArray(faq) && faq.length > 0) collecterJsonLd("offres-faq-jsonld", faqJsonLd(faq));
    collecterJsonLd("offres-breadcrumb-jsonld", {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ManDev Web", item: "https://mandev.fr/fr" },
        { "@type": "ListItem", position: 2, name: o("meta_title"), item: `https://mandev.fr/fr/${OFFRES_SLUG}` },
      ],
    });
  }

  useEffect(() => {
    if (!Array.isArray(faq) || faq.length === 0) return undefined;
    document.getElementById("offres-faq-jsonld")?.remove(); // la page prérendue en contient déjà un
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "offres-faq-jsonld";
    script.textContent = JSON.stringify(faqJsonLd(faq));
    document.head.appendChild(script);
    return () => script.remove();
  }, [faq]);

  if (!Array.isArray(faq) || !Array.isArray(cards)) return null;

  const supplement = (comptant, parMois) => (mensuel ? `+${euro(parMois)} / ${o("month_short")}` : `+${euro(comptant)}`);

  return (
    <Layout hideFooterCta alterne>
      {/* HERO */}
      <section className="hero" aria-labelledby="offres-title">
        <div className="container hero-grid">
          <div className="hero-main">
            <p className="eyebrow hero-eyebrow reveal">
              <span className="pulse" aria-hidden="true" /> {o("eyebrow")}
            </p>
            <h1 id="offres-title" className="hero-title reveal" style={{ "--delay": "80ms" }}>
              {o("title_a")} <em>{o("title_em")}</em> {o("title_b")}
            </h1>
            <p className="hero-sub reveal" style={{ "--delay": "160ms" }}>{o("sub")}</p>
            <div className="hero-ctas off-hero-ctas reveal" style={{ "--delay": "240ms" }}>
              <a href="#simulateur" className="btn-primary">{o("sim_title")} <span aria-hidden="true">↓</span></a>
              <Link to="/fr/contact" className="btn-outline">{o("cta_call")}</Link>
            </div>
            <div className="hero-call reveal" style={{ "--delay": "320ms" }}>
              <span className="hero-call-label">{t("home.call")}</span>
              <a className="hero-call-btn" href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE_DISPLAY}</a>
              <a className="hero-call-btn hero-call-btn--wa" href={CONTACT_WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </div>
          </div>
        </div>
      </section>

      {/* SIMULATEUR */}
      <section id="simulateur" className="block block--raised off-block" aria-labelledby="off-sim-title">
        <div className="container">
          <header className="block-head reveal">
            <h2 id="off-sim-title" className="block-title">{o("sim_title")}</h2>
          </header>

          <div className="off-sim">
            <div className="off-panel">
              {/* Les pages */}
              <fieldset className="off-group">
                <legend className="off-legend">{o("pages_title")}</legend>
                <p className="off-hint">{o("pages_hint")}</p>
                <div className="off-chips">
                  {["accueil", "contact"].map((cle) => (
                    <label key={cle} className="off-chip off-chip--locked">
                      <input type="checkbox" checked disabled readOnly />
                      <span>{o(`page_labels.${cle}`)}</span>
                      <small>{o(`locked_${cle}`)}</small>
                    </label>
                  ))}
                  {PAGES_CHOIX.map((cle) => (
                    <label key={cle} className="off-chip">
                      <input type="checkbox" checked={choisies.has(cle)} onChange={() => basculer(cle)} />
                      <span>{o(`page_labels.${cle}`)}</span>
                    </label>
                  ))}
                  {perso.map((p) => (
                    <span key={p.id} className="off-chip off-chip--custom">
                      <span>{p.nom}</span>
                      <button
                        type="button"
                        className="off-chip-remove"
                        aria-label={o("custom_remove", { name: p.nom })}
                        onClick={() => setPerso((avant) => avant.filter((x) => x.id !== p.id))}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                {perso.length < PAGES_PERSO_MAX && (
                  <div className="off-custom">
                    <label htmlFor={idNouveau} className="off-custom-label">{o("custom_label")}</label>
                    <div className="off-custom-row">
                      <input
                        id={idNouveau}
                        type="text"
                        value={nouveau}
                        maxLength={40}
                        placeholder={o("custom_placeholder")}
                        onChange={(e) => setNouveau(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ajouterPerso(); } }}
                      />
                      <button type="button" className="btn-outline off-custom-add" onClick={ajouterPerso}>
                        + {o("custom_add")}
                      </button>
                    </div>
                  </div>
                )}
              </fieldset>

              {/* Les options */}
              <fieldset className="off-group">
                <legend className="off-legend">{o("options_title")}</legend>
                <label className={`off-option${prix.adminInclus ? " is-included" : ""}`}>
                  <input
                    type="checkbox"
                    checked={prix.adminInclus || prix.adminImpose || admin}
                    disabled={prix.adminInclus || prix.adminImpose}
                    onChange={(e) => setAdmin(e.target.checked)}
                  />
                  <span className="off-option-text">
                    <strong>{o("opt_admin")}</strong>
                    <small>{prix.adminImpose ? o("opt_admin_needed") : o("opt_admin_text")}</small>
                  </span>
                  <span className="off-option-price">{prix.adminInclus ? o("opt_admin_included") : supplement(TARIFS.adminComptant, TARIFS.adminMensuel)}</span>
                </label>
                <label className="off-option">
                  <input type="checkbox" checked={blog} onChange={(e) => setBlog(e.target.checked)} />
                  <span className="off-option-text">
                    <strong>{o("opt_blog")}</strong>
                    <small>{o("opt_blog_text")}</small>
                  </span>
                  <span className="off-option-price">+{euro(TARIFS.blog)}</span>
                </label>
                <label className="off-option">
                  <input type="checkbox" checked={emailsPro} onChange={(e) => setEmailsPro(e.target.checked)} />
                  <span className="off-option-text">
                    <strong>{o("opt_emails")}</strong>
                    <small>{o("opt_emails_text")}</small>
                  </span>
                  <span className="off-option-price">+{euro(TARIFS.emailsPro)}</span>
                </label>
              </fieldset>

              {/* Le mode de paiement */}
              <fieldset className="off-group">
                <legend className="off-legend">{o("mode_title")}</legend>
                <div className="off-seg">
                  <label className={mensuel ? "" : "is-on"}>
                    <input type="radio" name="mode" value="comptant" checked={!mensuel} onChange={() => setMode("comptant")} />
                    <span>{o("mode_cash")}</span>
                  </label>
                  <label className={mensuel ? "is-on" : ""}>
                    <input type="radio" name="mode" value="mensuel" checked={mensuel} onChange={() => setMode("mensuel")} />
                    <span>{o("mode_24")}</span>
                  </label>
                </div>
              </fieldset>
            </div>

            {/* Le résultat */}
            <aside className="off-result" aria-labelledby="off-result-title">
              <p className="eyebrow" id="off-result-title">{o("result_title")}</p>
              <p className="off-count">{libellePages}</p>
              <p className="off-names">{nomsPages.join(" · ")}</p>
              {pages < 3 && (
                <p className="off-warn">
                  {o("entry_note", { cash: euro(TARIFS.base3 - TARIFS.base2), month: euro(TARIFS.mensuel3 - TARIFS.mensuel2) })}
                </p>
              )}

              <p className="off-price">
                <strong><Montant valeur={mensuel ? prix.mensuel : prix.comptant} /></strong>
                <span>{mensuel ? o("price_24") : o("price_cash")}</span>
              </p>
              {prix.adminInclus && <p className="off-line">{o("admin_line")}</p>}
              {prix.uniques > 0 && <p className="off-line">{o("once_options", { amount: euro(prix.uniques) })}</p>}
              {mensuel && <p className="off-line off-line--total">{o("total_24", { amount: euro(prix.total24) })}</p>}
              <p className="off-note">{mensuel ? o("note_24") : o("note_cash")}</p>

              {/* Annonce vocale du total, sans lire chaque image du défilement des chiffres */}
              <p className="off-sr" aria-live="polite">{resume}</p>

              <div className="off-actions">
                <Link to="/fr/contact" className="btn-primary">{o("quote")} <span aria-hidden="true">↗</span></Link>
                <button type="button" className="btn-outline" onClick={copier}>{copie ? o("copied") : o("copy")}</button>
              </div>
              <p className="off-vat">{t("home.price_note", { article: vatArticle() })}</p>
            </aside>
          </div>
        </div>
      </section>

      {/* LE DÉTAIL DE CHAQUE OFFRE */}
      <section className="block metier-points" aria-labelledby="off-details-title">
        <div className="container">
          <header className="block-head reveal">
            <h2 id="off-details-title" className="block-title">{o("details_title")}</h2>
          </header>
          <ul className="metier-grid">
            {cards.map((card, i) => (
              <li key={card.slug} className="metier-card reveal" style={{ "--delay": `${i * 70}ms` }}>
                <h3><Link to={`/fr/${card.slug}`}>{card.name}</Link></h3>
                <p>{card.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="block faq" aria-labelledby="offres-faq-title">
        <div className="container faq-grid">
          <h2 id="offres-faq-title" className="block-title reveal">{t("faq.title")}</h2>
          <div className="faq-list reveal" style={{ "--delay": "100ms" }}>
            {faq.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* APPEL À L'ACTION FINAL */}
      <section className="block metier-final" aria-labelledby="offres-final-title">
        <div className="container metier-final-inner reveal">
          <h2 id="offres-final-title" className="block-title">{o("final_title")}</h2>
          <p>{o("final_text")}</p>
          <Link to="/fr/contact" className="btn-primary">
            {t("nav.contact")} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </Layout>
  );
}
