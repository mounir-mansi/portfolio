import { Link, Navigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import ExempleSite from "./ExempleSite";
import Layout from "../../components/Layout/Layout";
import useReveal from "../../utils/useReveal";
import FonctionBody from "./FonctionBody";
import usePageTitle from "../../utils/usePageTitle";
import { collecterJsonLd, faqJsonLd } from "../../utils/ssrHead";
import { vatArticle } from "../../data/legal";
import { OFFRES_SLUG } from "../../data/services";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF, CONTACT_WHATSAPP_HREF } from "../../utils/contactInfo";
import "../MetierPage/MetierPage.css";
import "../ServicesPage/ServicesPage.css";

// Page dédiée à un service (refonte, maintenance, référencement local) : même structure pour les trois, textes dans fr.json (service_pages.<key>).
// Les textes existent seulement en français : les autres langues renvoient vers la version française.
// Site de démonstration montré en haut des pages « site »
const DEMOS_HERO = {
  site1: { slug: "plombier", name: "Garonne Plomberie Chauffage" },
  site3: { slug: "boulangerie", name: "Maison Lévain" },
  site5: { slug: "restaurant", name: "Maison Camille" },
  formule24: { slug: "garage", name: "Garage du Canal" },
  domaine: { slug: "plombier", name: "Garonne Plomberie Chauffage" },
};

export default function ServiceDetailPage({ service }) {
  const { lang = "fr" } = useParams();
  if (lang !== "fr" && !service.multilang) return <Navigate to={`/fr/${service.slug}`} replace />;
  return <ServiceDetailContent service={service} lang={lang} />;
}

function ServiceDetailContent({ service, lang }) {
  const { t, i18n } = useTranslation();
  const p = (path, options) => t(`service_pages.${service.key}.${path}`, options);
  const c = (path, options) => t(`service_pages.common.${path}`, options);
  const url = `https://mandev.fr/${lang}/${service.slug}`;
  const idScript = `service-${service.key}-faq-jsonld`;

  usePageTitle(p("meta_title"));
  useReveal([i18n.language]);

  const steps = p("steps", { returnObjects: true });
  const points = p("points", { returnObjects: true });
  const timeline = i18n.exists(`service_pages.${service.key}.timeline`) ? p("timeline", { returnObjects: true }) : null;
  const prices = i18n.exists(`service_pages.${service.key}.prices`) ? p("prices", { returnObjects: true }) : null;
  const faq = p("faq", { returnObjects: true });

  // Prérendu : données structurées déposées dans le collecteur (les effets ne tournent pas côté serveur)
  if (import.meta.env.SSR) {
    if (Array.isArray(faq) && faq.length > 0) collecterJsonLd(idScript, faqJsonLd(faq));
    collecterJsonLd(`service-${service.key}-service-jsonld`, {
      "@context": "https://schema.org",
      "@type": "Service",
      name: p("meta_title"),
      serviceType: p("meta_title"),
      url,
      description: p("sub"),
      provider: { "@id": "https://mandev.fr/#service" },
      areaServed: [{ "@type": "City", name: "Toulouse" }, { "@type": "Country", name: "France" }],
    });
    collecterJsonLd(`service-${service.key}-breadcrumb-jsonld`, {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ManDev Web", item: `https://mandev.fr/${lang}` },
        ...(lang === "fr" ? [{ "@type": "ListItem", position: 2, name: t("services_page.meta_title"), item: "https://mandev.fr/fr/services" }] : []),
        { "@type": "ListItem", position: lang === "fr" ? 3 : 2, name: p("meta_title"), item: url },
      ],
    });
  }

  useEffect(() => {
    if (!Array.isArray(faq) || faq.length === 0) return;
    document.getElementById(idScript)?.remove(); // la page prérendue en contient déjà un
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = idScript;
    script.textContent = JSON.stringify(faqJsonLd(faq));
    document.head.appendChild(script);
    return () => script.remove();
  }, [faq, idScript]);

  if (!Array.isArray(steps) || !Array.isArray(points)) return null;

  // Les fonctions sur mesure et les options du site ont leur propre mise en page : aperçu animé, offre, démo, étapes
  if (service.groupe === "fonction" || service.groupe === "option") {
    return <FonctionBody service={service} lang={lang} p={p} c={c} t={t} prices={Array.isArray(prices) ? prices : []} points={points} steps={steps} faq={faq} />;
  }

  // Pages « site » : demande d un site de démonstration en haut de page (au lieu de la liste d étapes)
  const ordreSite = service.groupe === "site";
  const puces = i18n.exists(`service_pages.${service.key}.hero_chips`) ? p("hero_chips", { returnObjects: true }) : null;
  const demoHero = DEMOS_HERO[service.key];
  // La maintenance et la refonte n'ont qu'une offre : même carte large que les pages de fonctions
  // Maintenance et refonte : le bouton du haut de page mène à la page contact (les autres pages ouvrent le formulaire de devis)
  const versContact = ["maintenance", "refonte"].includes(service.key);
  // Page « fonctions sur mesure » : neuf fonctions en vignettes (nom, prix, accroche, lien vers leur page)
  const hub = service.key === "fonctions";
  const uneCarteLarge = ["maintenance", "refonte"].includes(service.key) && Array.isArray(prices) && prices.length === 1;
  const blocPrix = Array.isArray(prices) ? (
    <section className={`block block--raised metier-offer${ordreSite ? " svc-prix" : ""}`} aria-labelledby="service-prices-title">
            <div className="container">
              <header className="block-head reveal">
                <h2 id="service-prices-title" className="block-title">{p("prices_title")}</h2>
              </header>
              {uneCarteLarge ? (
                <div className="fn-offers fn-offers--one">
                  {prices.map((row) => (
                    <article key={row.name} className="fn-offer reveal">
                      <div className="fn-offer-head">
                        <h3 className="fn-offer-name">{row.name}</h3>
                        <p className="fn-offer-price"><strong>{row.price}</strong> <span>{row.unit}</span></p>
                        <p className="fn-offer-tagline">{row.tagline}</p>
                        <Link to={`/${lang}/contact`} className="btn-primary fn-offer-cta">
                          {c("fn_offer_cta")} <span aria-hidden="true">↗</span>
                        </Link>
                      </div>
                      <div className="fn-offer-body">
                        <ul className="metier-checks fn-offer-items">
                          {row.items.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
              <div className={`svc-plans svc-plans--two${prices.length > 2 ? " svc-plans--many" : ""}${hub ? " svc-plans--hub" : ""}`}>
                {prices.map((row, i) => (
                  <article key={row.name} className={`svc-plan reveal${row.badge ? " svc-plan--featured" : ""}`} style={{ "--delay": `${i * 90}ms` }}>
                    {row.badge && <span className="svc-plan-badge">{row.badge}</span>}
                  <h3 className="svc-plan-name">{row.name}</h3>
                    <p className="svc-plan-price"><strong>{row.price}</strong> <span>{row.unit}</span></p>
                    <p className="svc-plan-tagline">{row.tagline}</p>
                    {hub ? (
                      <Link to={`/${lang}/${row.page}`} className="svc-more svc-plan-demo">
                        {p("hub_link")} <span aria-hidden="true">→</span>
                      </Link>
                    ) : (
                      <ul className="metier-checks svc-plan-items">
                        {row.items.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    )}
                    {row.note && <p className="svc-plan-note">{row.note}</p>}
                  {row.mode && (
                    <Link to={{ pathname: `/${lang}/${OFFRES_SLUG}`, search: `?mode=${row.mode}`, hash: "#simulateur" }} className={`svc-plan-cta ${row.badge ? "btn-primary" : "btn-outline"}`}>
                      {row.cta || c("plan_cta")} <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                  {row.demo_url && (
                      <a className="svc-more svc-plan-demo" href={row.demo_url} target="_blank" rel="noopener noreferrer">
                        {row.demo_label} <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </article>
                ))}
              </div>
              )}
              <p className="metier-note svc-plans-note">{t("home.price_note", { article: vatArticle() })}</p>
            </div>
          </section>
  ) : null;
  const blocPoints = (
    <section className={`block metier-points${ordreSite ? " svc-points" : ""}`} aria-labelledby="service-points-title">
          <div className="container">
            <header className="block-head reveal">
              <h2 id="service-points-title" className="block-title">{p("points_title")}</h2>
            </header>
            <ul className="metier-grid">
              {points.map((point, i) => (
                <li key={point.name} className="metier-card reveal" style={{ "--delay": `${i * 70}ms` }}>
                  <h3>{point.name}</h3>
                  <p>{point.text}</p>
                {point.link && (
                  <Link to={`/${lang}/${point.link}`} className="svc-more">
                    {point.link_label} <span aria-hidden="true">↗</span>
                  </Link>
                )}
                </li>
              ))}
            </ul>
          </div>
        </section>
  );

  return (
    <Layout hideFooterCta alterne>
      {/* HERO : les étapes se cochent une par une à l'arrivée */}
      <section className="hero" aria-labelledby="service-title">
        <div className="container hero-grid svc-hero-grid">
          <div className="hero-main">
            <p className="eyebrow hero-eyebrow reveal">
              <span className="pulse" aria-hidden="true" /> {p("eyebrow")}
            </p>
            <h1 id="service-title" className="hero-title reveal" style={{ "--delay": "80ms" }}>
              {p("title_a")} <em>{p("title_em")}</em> {p("title_b")}
            </h1>
            <p className="hero-sub reveal" style={{ "--delay": "160ms" }}>{p("sub")}</p>
            <div className="hero-ctas reveal" style={{ "--delay": "240ms" }}>
              <Link to={versContact ? `/${lang}/contact` : { pathname: `/${lang}`, hash: "#devis" }} className="btn-primary">
                {c("cta")} <span aria-hidden="true">↗</span>
              </Link>
              <Link to={`/${lang}/contact`} className="btn-outline">{c("cta_question")}</Link>
            </div>
            <p className="hero-offer reveal" style={{ "--delay": "280ms" }}>{p("hero_price")}</p>
            <div className="hero-call reveal" style={{ "--delay": "320ms" }}>
              <span className="hero-call-label">{t("home.call")}</span>
              <a className="hero-call-btn" href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE_DISPLAY}</a>
              <a className="hero-call-btn hero-call-btn--wa" href={CONTACT_WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </div>
          </div>

          {Array.isArray(puces) && demoHero ? (
            <ExempleSite slug={demoHero.slug} legende={c("hero_demo_caption", { name: demoHero.name })} alt={c("hero_demo_alt", { name: demoHero.name })} puces={puces} />
          ) : (
            <aside className="svc-index" aria-label={p("aside_title")}>
              <p className="eyebrow svc-index-title">{p("aside_title")}</p>
              <ol>
                {steps.map((step, i) => (
                  <li key={step.name} style={{ "--i": i }}>
                    <div className="svc-index-row">
                      <span className="svc-index-check" aria-hidden="true">✓</span>
                      <span className="svc-index-name">{step.name}</span>
                      <span className="svc-index-price">{step.short}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </aside>
          )}
        </div>
      </section>

      {/* Pages « site » : les bénéfices d abord, puis les prix. Les autres pages : prix, puis points */}
      {ordreSite ? <>{blocPoints}{blocPrix}</> : <>{blocPrix}{blocPoints}</>}

      {/* COMMENT ÇA SE PASSE */}
      <section className="block block--raised metier-offer" aria-labelledby="service-steps-title">
        <div className="container">
          <header className="block-head reveal">
            <h2 id="service-steps-title" className="block-title">{c("steps_title")}</h2>
          </header>
          <dl className="metier-offer-list">
            {steps.map((step, i) => (
              <div key={step.name} className="metier-offer-row reveal" style={{ "--delay": `${i * 70}ms` }}>
                <dt>{String(i + 1).padStart(2, "0")} · {step.name}</dt>
                <dd>{step.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* DÉLAIS RÉALISTES (référencement) */}
      {Array.isArray(timeline) && (
        <section className="block metier-offer" aria-labelledby="service-timeline-title">
          <div className="container">
            <header className="block-head reveal">
              <h2 id="service-timeline-title" className="block-title">{p("timeline_title")}</h2>
            </header>
            <dl className="metier-offer-list">
              {timeline.map((row, i) => (
                <div key={row.when} className="metier-offer-row reveal" style={{ "--delay": `${i * 70}ms` }}>
                  <dt>{row.when}</dt>
                  <dd>{row.text}</dd>
                </div>
              ))}
            </dl>
            <p className="metier-note svc-plans-note reveal">{p("timeline_note")}</p>
          </div>
        </section>
      )}

      {/* FAQ */}
      {Array.isArray(faq) && (
        <section className="block faq" aria-labelledby="service-faq-title">
          <div className="container faq-grid">
            <h2 id="service-faq-title" className="block-title reveal">{t("faq.title")}</h2>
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
      )}

      {/* APPEL À L'ACTION FINAL */}
      <section className="block metier-final" aria-labelledby="service-final-title">
        <div className="container metier-final-inner reveal">
          <h2 id="service-final-title" className="block-title">{p("final_title")}</h2>
          <p>{p("final_text")}</p>
          <div className="hero-ctas">
            <Link to={`/${lang}/contact`} className="btn-primary">
              {t("nav.contact")} <span aria-hidden="true">↗</span>
            </Link>
            {/* Les pages Services n'existent qu'en français : les autres langues reviennent aux offres de l'accueil */}
            <Link to={lang === "fr" ? "/fr/services" : { pathname: `/${lang}`, hash: "#services" }} className="btn-outline">{c("all_services")}</Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
