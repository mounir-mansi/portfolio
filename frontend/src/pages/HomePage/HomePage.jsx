import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Layout from "../../components/Layout/Layout";
import { metiersParCle } from "../../data/metiers";
import WorkCard from "../../components/WorkCard/WorkCard";
import useReveal from "../../utils/useReveal";
import usePageTitle from "../../utils/usePageTitle";
import QuoteSection from "../../components/QuickQuote/QuoteSection";
import HeroQuote from "../../components/HeroQuote/HeroQuote";
import Faq from "../../components/Faq/Faq";
import DemoStrip from "../../components/DemoStrip/DemoStrip";
import { OfferSchema, StepSchema } from "../../components/Schemas/Schemas";
import Reviews from "../../components/Reviews/Reviews";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF, CONTACT_WHATSAPP_HREF } from "../../utils/contactInfo";
import { vatArticle } from "../../data/legal";
import "./HomePage.css";

const pad = (n) => String(n + 1).padStart(2, "0");

// Réalisations mises en avant sur l'accueil, dans cet ordre : trois des sites de démonstration (données de data/metiers.js)
const REALISATIONS = metiersParCle(["restaurant", "artisan", "barbier"]);

// Offres de l'accueil, dans l'ordre de home.services : Site 1 page + Contact, Site 3 pages, Site 5 pages et plus, Maintenance.
// Les trois sites sont côte à côte ; la maintenance (dernière carte) occupe toute la largeur en dessous sur grand écran.
const OFFER_KINDS = [0, 3, 1, 2]; // dessin de chaque carte (voir OfferSchema)
const FEATURED_OFFER = 2; // « Recommandé » : le site 5 pages et plus
const WIDE_OFFER = 3; // la maintenance ; son bouton mène à la page Contact, ceux des sites à la demande de maquette

export default function HomePage() {
  const { t } = useTranslation();
  const { lang = "fr" } = useParams();
  const { hash, key } = useLocation();
  const lp = (path) => `/${lang}${path}`;

  usePageTitle(t("meta.home"), { full: true });
  useReveal([lang]);

  // Défilement vers l'ancre (#services) après navigation depuis une autre page
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el && el.getClientRects().length > 0) {
      el.scrollIntoView();
    } else if (hash === "#devis") {
      // Grand écran : le formulaire est dans le hero, la section #devis n'apparaît qu'après l'envoi.
      // Mobile : #devis ouvre la modale, la page ne bouge pas.
      const first = document.getElementById("hero-quote-name");
      if (first && first.getClientRects().length > 0) {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        first.focus({ preventScroll: true });
      }
    }
    // `key` change à chaque clic sur un lien, même vers la même ancre : le défilement se refait
  }, [hash, key]);

  const services = t("home.services", { returnObjects: true });

  // Mobile : les packs défilent horizontalement ; les onglets au-dessus montrent les trois packs et suivent le défilement
  const servicesRef = useRef(null);
  const [activeService, setActiveService] = useState(0);
  const servicesStart = (grid) => parseFloat(getComputedStyle(grid).paddingLeft) || 0;
  const onServicesScroll = (e) => {
    const grid = e.currentTarget;
    const start = servicesStart(grid);
    let best = 0;
    let bestDistance = Infinity;
    [...grid.children].forEach((card, i) => {
      const distance = Math.abs(card.offsetLeft - start - grid.scrollLeft);
      if (distance < bestDistance) { best = i; bestDistance = distance; }
    });
    setActiveService(best);
  };
  const goToService = (i) => {
    const grid = servicesRef.current;
    const card = grid?.children[i];
    if (!grid || !card) return;
    grid.scrollTo({ left: card.offsetLeft - servicesStart(grid), behavior: "smooth" });
  };
  const steps = t("home.steps", { returnObjects: true });

  return (
    <Layout>
      {/* HERO */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div className="hero-main">
            <p className="eyebrow hero-eyebrow reveal">
              <span className="pulse" aria-hidden="true" /> {t("home.eyebrow")}
            </p>
            <h1 id="hero-title" className="hero-title reveal" style={{ "--delay": "80ms" }}>
              {t("home.title_a")} <em>{t("home.title_em")}</em> {t("home.title_b")}
            </h1>
            <p className="hero-sub reveal" style={{ "--delay": "160ms" }}>{t("home.sub")}</p>
            <div className="hero-ctas reveal" style={{ "--delay": "240ms" }}>
              <Link to={{ pathname: lp(""), hash: "#devis" }} className="btn-primary">
                {t("home.cta_quote")} <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <p className="hero-offer reveal" style={{ "--delay": "280ms" }}>{t("home.offer")}</p>
            <p className="hero-preview reveal" style={{ "--delay": "300ms" }}>{t("home.offer_preview")}</p>
            <div className="hero-call reveal" style={{ "--delay": "320ms" }}>
              <span className="hero-call-label">{t("home.call")}</span>
              {/* Icônes téléphone et WhatsApp — Font Awesome Free 6.4.0 (CC BY 4.0), en SVG */}
              <a className="hero-call-btn" href={`tel:${CONTACT_PHONE_HREF}`}>
                <svg viewBox="0 0 512 512" aria-hidden="true" focusable="false">
                  <path d="M164.9 24.6c-7.7-18.6-28-28.5-47.4-23.2l-88 24C12.1 30.2 0 46 0 64C0 311.4 200.6 512 448 512c18 0 33.8-12.1 38.6-29.5l24-88c5.3-19.4-4.6-39.7-23.2-47.4l-96-40c-16.3-6.8-35.2-2.1-46.3 11.6L304.7 368C234.3 334.7 177.3 277.7 144 207.3L193.3 167c13.7-11.2 18.4-30 11.6-46.3l-40-96z" />
                </svg>
                {CONTACT_PHONE_DISPLAY}
              </a>
              <a className="hero-call-btn hero-call-btn--wa" href={CONTACT_WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 448 512" aria-hidden="true" focusable="false">
                  <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
                </svg>
                WhatsApp
              </a>
            </div>
          </div>

          <HeroQuote />
        </div>
      </section>

      {/* SITES DE DÉMONSTRATION : bandeau défilant */}
      <DemoStrip />

      {/* QUI EST DERRIÈRE MANDEV : preuve de sérieux sous le bandeau de démos (sans photo) */}
      <section id="about-me" className="block about-me" aria-labelledby="about-me-title">
        <div className="container about-me-inner reveal">
          <h2 id="about-me-title" className="about-me-title">{t("home.about_title")}</h2>
          <div className="about-me-body">
            <p>{t("home.about_text")}</p>
            <p className="about-me-strong">{t("home.about_text2")}</p>
            <p className="about-me-links">
              <Link to={lp("/a-propos")}>{t("home.about_more")} <span aria-hidden="true">→</span></Link>
              <Link to={lp("/mentions-legales")}>{t("legal.mentions")}</Link>
            </p>
          </div>
        </div>
      </section>

      {/* MAQUETTE GRATUITE */}
      <QuoteSection />

      {/* SERVICES */}
      <section id="services" className="block">
        <div className="container">
          <header className="block-head reveal">
            <h2 className="block-title">{t("home.services_title")}</h2>
          </header>

          {Array.isArray(services) && (
            <div className="services-tabs" role="group" aria-label={t("home.services_title")}>
              {services.map((s, i) => (
                <button
                  key={s.name}
                  type="button"
                  className={`services-tab${i === activeService ? " is-active" : ""}`}
                  aria-pressed={i === activeService}
                  onClick={() => goToService(i)}
                >
                  <span className="services-tab-name">{s.tab || s.name}</span>
                  <span className="services-tab-price">{s.price}</span>
                </button>
              ))}
            </div>
          )}

          <div className="services" ref={servicesRef} onScroll={onServicesScroll}>
            {Array.isArray(services) && services.map((s, i) => (
              <article key={s.name} className={`service reveal${i === FEATURED_OFFER ? " service--featured" : ""}${i === WIDE_OFFER ? " service--wide" : ""}`} style={{ "--delay": `${i * 90}ms` }}>
                {i === FEATURED_OFFER && <span className="service-badge">{t("home.popular")}</span>}
                <div className="service-head">
                  {OFFER_KINDS[i] !== undefined && <OfferSchema kind={OFFER_KINDS[i]} />}
                  <h3 className="service-name">{s.name}</h3>
                </div>
                <p className="service-price">
                  {s.price_prefix && <span className="service-price-prefix">{s.price_prefix}</span>}
                  <strong>{s.price}</strong>
                </p>
                <p className="service-desc">{s.desc}</p>
                <ul className="service-list">
                  {s.items.map((it) => <li key={it}>{it}</li>)}
                </ul>
                {s.note && <p className="service-note">{s.note}</p>}
                {i < WIDE_OFFER ? (
                  <Link to={{ pathname: lp(""), hash: "#devis" }} className={`service-link ${i === FEATURED_OFFER ? "btn-primary" : "btn-outline"}`}>
                    {t("home.services_cta")} <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <Link to={lp("/contact")} className="service-link btn-outline">
                    {t("home.services_cta_contact")} <span aria-hidden="true">→</span>
                  </Link>
                )}
              </article>
            ))}
          </div>
          <p className="services-note">{t("home.price_note", { article: vatArticle() })}</p>
          <aside className="services-shop" aria-labelledby="services-shop-title">
            <h3 id="services-shop-title" className="services-shop-title">{t("home.services_shop_title")}</h3>
            <p>{t("home.services_shop_text")}</p>
            <Link to={lp("/fonctions-sur-mesure")}>{t("home.services_shop_link")} <span aria-hidden="true">→</span></Link>
          </aside>
          {lang === "fr" && (
            <p className="services-more">
              <Link to="/fr/offres">{t("home.services_calc")} <span aria-hidden="true">→</span></Link>
            </p>
          )}
          {lang === "fr" && (
            <p className="services-more">
              <Link to="/fr/services">{t("home.services_more")} <span aria-hidden="true">→</span></Link>
            </p>
          )}
        </div>
      </section>

      {/* PROCESS */}
      <section id="process" className="block">
        <div className="container">
          <header className="block-head reveal">
            <h2 className="block-title">{t("home.process_title")}</h2>
          </header>

          <ol className="steps">
            {Array.isArray(steps) && steps.map((s, i) => (
              <li key={s.title} className="step reveal" style={{ "--delay": `${i * 90}ms` }}>
                <div className="step-head">
                  <span className="step-num">{pad(i)}</span>
                  {i < 4 && <StepSchema n={i} />}
                </div>
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <Faq />

      {/* RÉALISATIONS */}
      <section id="work" className="block block--raised">
        <div className="container">
          <header className="block-head reveal">
            <h2 className="block-title">{t("home.work_title")}</h2>
          </header>

          <ul className="projects-grid">
            {REALISATIONS.map((m, i) => <WorkCard key={m.key} m={m} delay={i * 90} />)}
          </ul>
        </div>
      </section>

      {/* AVIS (invisible tant que src/data/reviews.js est vide) */}
      <Reviews />

      {/* APPEL FINAL */}
      <section className="block final">
        <div className="container final-inner reveal">
          <h2 className="final-title">{t("home.final_title")}</h2>
          <Link to={{ pathname: lp(""), hash: "#devis" }} className="btn-primary">
            {t("home.cta_quote")} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </Layout>
  );
}
