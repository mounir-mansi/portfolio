import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import HoverVideo from "../../components/HoverVideo/HoverVideo";
import FonctionDemo from "../../components/FonctionDemo/FonctionDemo";
import { vatArticle } from "../../data/legal";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF, CONTACT_WHATSAPP_HREF } from "../../utils/contactInfo";
import "../MetierPage/MetierPage.css";
import "../ServicesPage/ServicesPage.css";
import "./FonctionBody.css";

// Site de démonstration qui montre la fonction (fichiers d'aperçu : /demos/<sous-domaine>.webp et .webm)
const DEMOS = {
  reservation: { slug: "restaurant", name: "Maison Camille", url: "https://restaurant.mandev.fr" },
  rendezvous: { slug: "garage", name: "Garage du Canal", url: "https://garage.mandev.fr" },
  commande: { slug: "boulangerie", name: "Maison Lévain", url: "https://boulangerie.mandev.fr" },
  paiement: { slug: "ilsubito", name: "Il Subito", url: "https://ilsubito.mandev.fr" },
  devis: { slug: "plombier", name: "Garonne Plomberie Chauffage", url: "https://plombier.mandev.fr" },
};

// Page d'une fonction sur mesure : une démo à essayer, le prix et ce qu'il contient, la démo en vrai, les étapes et les questions.
// Les textes viennent de fr.json (service_pages.<clé>) ; la page parente (ServiceDetailPage) gère le titre, les données structurées et l'animation à l'arrivée.
export default function FonctionBody({ service, lang, p, c, t, prices, points, steps, faq }) {
  const demo = DEMOS[service.key];

  // Les cartes « Ce que vous obtenez » restent sur une ligne : si elles ne tiennent pas côte à côte, c'est une frise qu'on fait défiler
  const frise = useRef(null);
  const scene = useRef(null);
  // Le haut de page tient dans l écran : la démo (taille variable selon son état) se réduit si besoin, texte intact
  useEffect(() => {
    const el = scene.current;
    if (!el) return undefined;
    const ajuster = () => {
      el.style.zoom = "";
      if (!window.matchMedia("(min-width: 1000px) and (min-height: 600px)").matches) return;
      const dispo = window.innerHeight - 72 - 72; // barre de navigation + marges haut et bas du hero
      const naturel = el.getBoundingClientRect().height;
      if (naturel > dispo) el.style.zoom = String(Math.max(0.55, dispo / naturel));
    };
    ajuster();
    const observateur = new ResizeObserver(ajuster);
    observateur.observe(el);
    window.addEventListener("resize", ajuster);
    return () => { observateur.disconnect(); window.removeEventListener("resize", ajuster); };
  }, []);
  const [defile, setDefile] = useState(false);
  useEffect(() => {
    const el = frise.current;
    if (!el) return undefined;
    const mesurer = () => setDefile(el.scrollWidth > el.clientWidth + 2);
    mesurer();
    const observateur = new ResizeObserver(mesurer);
    observateur.observe(el);
    return () => observateur.disconnect();
  }, [points.length]);
  const avancer = (sens) => frise.current?.scrollBy({ left: sens * frise.current.clientWidth * 0.8, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <Layout hideFooterCta alterne>
      {/* HERO : le texte à gauche, l'aperçu animé de la fonction à droite */}
      <section className="hero fn-hero" aria-labelledby="service-title">
        <div className="container hero-grid fn-hero-grid">
          <div className="hero-main">
            <p className="eyebrow hero-eyebrow reveal">
              <span className="pulse" aria-hidden="true" /> {p("eyebrow")}
            </p>
            <h1 id="service-title" className="hero-title reveal" style={{ "--delay": "80ms" }}>
              {p("title_a")} <em>{p("title_em")}</em> {p("title_b")}
            </h1>
            <p className="hero-sub reveal" style={{ "--delay": "160ms" }}>{p("sub")}</p>
            <div className="hero-ctas reveal" style={{ "--delay": "240ms" }}>
              <Link to={`/${lang}/contact`} className="btn-primary">
                {c("cta")} <span aria-hidden="true">↗</span>
              </Link>
              <a href="#fonction-prix" className="btn-outline">{c("fn_see_price")}</a>
            </div>
            <p className="hero-offer reveal" style={{ "--delay": "280ms" }}>{p("hero_price")}</p>
          </div>

          <div ref={scene} className="fn-stage reveal" style={{ "--delay": "200ms" }}>
            <FonctionDemo kind={service.key} />
            <p className="fn-caption">{c("fn_caption")}</p>
          </div>
        </div>
      </section>

      {/* PRIX ET CONTENU : une carte large par offre, le prix à côté de ce qu'il comprend */}
      <section id="fonction-prix" className="block block--raised fn-block" aria-labelledby="fn-prices-title">
        <div className="container">
          <header className="block-head reveal">
            <h2 id="fn-prices-title" className="block-title">{p("prices_title")}</h2>
          </header>
          <div className={`fn-offers${prices.length === 1 ? " fn-offers--one" : ""}${["avis", "modifications"].includes(service.key) ? " fn-offers--dense" : ""}`}>
            {prices.map((row, i) => (
              <article key={row.name} className="fn-offer reveal" style={{ "--delay": `${i * 90}ms` }}>
                <div className="fn-offer-head">
                  <h3 className="fn-offer-name">{row.name}</h3>
                  <p className="fn-offer-price"><strong>{row.price}</strong> <span>{row.unit}</span></p>
                  <p className="fn-offer-tagline">{row.tagline}</p>
                  <Link to={`/${lang}/contact`} className="btn-primary fn-offer-cta">
                    {row.cta || c("fn_offer_cta")} <span aria-hidden="true">↗</span>
                  </Link>
                </div>
                <div className="fn-offer-body">
                  <ul className="metier-checks fn-offer-items">
                    {row.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                  {row.link_url && (
                    <Link to={row.link_url} className="fn-offer-link">
                      {row.link_label} <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
          <p className="metier-note fn-note">{t("home.price_note", { article: vatArticle() })}</p>
        </div>
      </section>

      {/* CE QUE VOUS OBTENEZ */}
      <section className="block fn-block" aria-labelledby="fn-points-title">
        <div className="container">
          <header className="block-head block-head--row reveal">
            <div>
              <h2 id="fn-points-title" className="block-title">{p("points_title")}</h2>
            </div>
            {defile && (
              <div className="fn-points-nav">
                <button type="button" onClick={() => avancer(-1)} aria-label={c("fn_prev")}>←</button>
                <button type="button" onClick={() => avancer(1)} aria-label={c("fn_next")}>→</button>
              </div>
            )}
          </header>
          <ul className="fn-points" ref={frise} style={{ "--n": points.length }} tabIndex={defile ? 0 : undefined} aria-label={defile ? p("points_title") : undefined}>
            {points.map((point, i) => (
              <li key={point.name} className="fn-point reveal" style={{ "--delay": `${i * 70}ms` }}>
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

      {/* LA DÉMO EN VRAI */}
      {demo && (
        <section className="block block--raised fn-block fn-demo" aria-labelledby="fn-demo-title">
          <div className="container fn-demo-grid">
            <div className="fn-demo-text reveal">
              <h2 id="fn-demo-title" className="block-title">{c("fn_demo_title")}</h2>
              <p className="svc-desc">{c("fn_demo_text", { name: demo.name })}</p>
              <a className="btn-primary" href={demo.url} target="_blank" rel="noopener noreferrer">
                {c("fn_demo_cta", { name: demo.name })} <span aria-hidden="true">↗</span>
              </a>
            </div>
            <a className="fn-demo-media reveal" style={{ "--delay": "120ms" }} href={demo.url} target="_blank" rel="noopener noreferrer"
              aria-label={c("fn_demo_cta", { name: demo.name })}>
              <HoverVideo poster={`/demos/${demo.slug}.webp`} src={`/demos/${demo.slug}.webm`} axis="y" alt={c("fn_demo_alt", { name: demo.name })} />
              <span className="fn-demo-hint" aria-hidden="true">{c("fn_demo_hint")}</span>
            </a>
          </div>
        </section>
      )}

      {/* LES ÉTAPES */}
      <section className="block fn-block" aria-labelledby="fn-steps-title">
        <div className="container">
          <header className="block-head reveal">
            <h2 id="fn-steps-title" className="block-title">{p("steps_title", { defaultValue: c("fn_steps_title") })}</h2>
          </header>
          <ol className="fn-steps">
            {steps.map((step, i) => (
              <li key={step.name} className="fn-step reveal" style={{ "--delay": `${i * 90}ms` }}>
                <span className="fn-step-n" aria-hidden="true">{i + 1}</span>
                <h3>{step.name}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      {Array.isArray(faq) && (
        <section className="block block--raised faq" aria-labelledby="service-faq-title">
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
          <div className="hero-ctas fn-final-ctas">
            <Link to={`/${lang}/contact`} className="btn-primary">
              {t("nav.contact")} <span aria-hidden="true">↗</span>
            </Link>
            <a className="hero-call-btn" href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE_DISPLAY}</a>
            <a className="hero-call-btn hero-call-btn--wa" href={CONTACT_WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        </div>
      </section>
    </Layout>
  );
}
