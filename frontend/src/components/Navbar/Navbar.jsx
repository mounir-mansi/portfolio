import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../utils/useAuth";
import LangMenu from "../LangMenu/LangMenu";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF } from "../../utils/contactInfo";
import { ACTIVITES } from "../../data/metiers";
import { OFFRES_SLUG, SERVICES_SLUG, SERVICE_PAGES, FONCTIONS_PAGE } from "../../data/services";
import { BLOG_PUBLIC, BLOG_SLUG } from "../../data/blog";
import "./Navbar.css";

const LANGS = ["fr", "en", "it", "es"];

// Adresse d'une page de service à partir de sa clé (services.js)
const slugDe = (cle) => SERVICE_PAGES.find((s) => s.key === cle)?.slug;

// Colonnes du menu « Offres » (français) : titre (nav.*), pages (clé de SERVICE_PAGES, libellé footer.short.<clé>)
const COLONNES_OFFRES = [
  { id: "create", titre: "nav.col_create", pages: ["site3", "site5", "formule24", "domaine"] },
  { id: "after", titre: "nav.col_after", pages: ["maintenance", "referencement", "refonte"] },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(null); // { id, path } : le sous-menu ouvert et la page où il a été ouvert
  const burgerRef = useRef(null);
  const navRef = useRef(null);
  const delai = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { lang = "fr" } = useParams();
  const fr = lang === "fr";

  // Le sous-menu se referme tout seul quand la page change (bouton retour du navigateur compris)
  const menuOuvert = menu && menu.path === location.pathname ? menu.id : null;

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => () => clearTimeout(delai.current), []);

  // Échap ferme le menu et rend le focus au bouton concerné
  useEffect(() => {
    if (!open && !menuOuvert) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (menuOuvert) {
        navRef.current?.querySelector(`[data-menu-trigger="${menuOuvert}"]`)?.focus();
        setMenu(null);
      } else {
        setOpen(false);
        burgerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, menuOuvert]);

  // Un clic en dehors du menu déroulant le referme
  useEffect(() => {
    if (!menuOuvert) return undefined;
    const onClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setMenu(null);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [menuOuvert]);

  const lp = (path) => `/${lang}${path}`;

  const isActive = (path) => location.pathname.startsWith(`/${lang}/${path}`);

  // Garde la page, la recherche et l'ancre en changeant de langue
  const switchLang = (newLang) => {
    const parts = location.pathname.split("/");
    parts[1] = newLang;
    const path = parts.join("/") || `/${newLang}`;
    navigate(`${path}${location.search}${location.hash}`);
    close();
  };

  const close = () => {
    setOpen(false);
    setMenu(null);
  };

  // Clic de souris sur ordinateur : le survol vient d'ouvrir le menu, le clic ne doit pas le refermer (e.detail vaut 0 au clavier, qui ouvre et ferme)
  const basculer = (id, e) => {
    const sourisOrdinateur = Boolean(e) && e.detail > 0 && window.innerWidth > 860;
    setMenu(menuOuvert === id && !sourisOrdinateur ? null : { id, path: location.pathname });
  };

  // Ordinateur seulement : le sous-menu s'ouvre au survol (un petit délai évite qu'il se ferme en traversant l'espace entre le bouton et le panneau)
  const survol = (id) => ({
    onMouseEnter: () => {
      if (window.innerWidth <= 860) return;
      clearTimeout(delai.current);
      setMenu({ id, path: location.pathname });
    },
    onMouseLeave: () => {
      if (window.innerWidth <= 860) return;
      clearTimeout(delai.current);
      delai.current = setTimeout(() => setMenu((m) => (m && m.id === id ? null : m)), 140);
    },
    // Le focus clavier qui sort du sous-menu le referme
    onBlur: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setMenu((m) => (m && m.id === id ? null : m));
    },
  });

  const estActif = (slugs) => slugs.some((slug) => slug && isActive(slug));
  const slugsOffres = [OFFRES_SLUG, SERVICES_SLUG, FONCTIONS_PAGE, ...COLONNES_OFFRES.flatMap((c) => c.pages.map(slugDe))];
  const slugsMetiers = ACTIVITES.map((m) => m.slug);

  // Autres langues : les pages d'offres n'existent qu'en français, on garde les liens d'origine
  const NAV_LINKS = [
    { to: { pathname: lp(""), hash: "#services" }, label: t("nav.offers"), key: "services" },
    { to: lp("/fonctions-sur-mesure"), label: t("nav.custom"), key: "fonctions", active: isActive("fonctions-sur-mesure") },
    { to: lp("/projets"), label: t("nav.projects"), key: "projets", active: isActive("projets") },
    { to: lp("/a-propos"), label: t("nav.about"), key: "a-propos", active: isActive("a-propos") },
  ];

  const lien = (to, label, actif, cle) => (
    <li key={cle}>
      <Link to={to} className={actif ? "active" : ""} aria-current={actif ? "page" : undefined} onClick={close}>
        {label}
      </Link>
    </li>
  );

  const declencheur = (id, label, actif) => (
    <button
      type="button"
      className={`nav-trigger${actif ? " active" : ""}`}
      data-menu-trigger={id}
      aria-expanded={menuOuvert === id}
      aria-controls={`menu-${id}`}
      onClick={(e) => basculer(id, e)}
    >
      {label} <span className="nav-caret" aria-hidden="true" />
    </button>
  );

  return (
    <header className="navbar">
      <nav className="navbar-inner" aria-label={t("nav.aria_main")} ref={navRef}>
        <Link to={lp("")} className="wordmark" onClick={close} aria-label="ManDev Web">
          <img className="wordmark-mark" src="/favicon.svg" alt="" width="36" height="36" />
          mandev
        </Link>

        {/* Mobile : le drapeau sort du menu et se place à côté des deux traits (caché sur ordinateur, voir Navbar.css) */}
        <div className="nav-lang-mobile">
          <LangMenu lang={lang} langs={LANGS} onSelect={switchLang} listId="lang-menu-list-mobile" />
        </div>

        <button
          ref={burgerRef}
          className="burger"
          onClick={() => setOpen((o) => !o)}
          aria-label={t("nav.aria_menu")}
          aria-expanded={open}
        >
          <span className={`burger-bars ${open ? "is-open" : ""}`} />
        </button>

        <ul className={`nav-links ${open ? "open" : ""}`}>
          {fr ? (
            <>
              {/* OFFRES : trois colonnes (créer, fonctions sur mesure, après la mise en ligne) */}
              <li className={`nav-item${menuOuvert === "offres" ? " is-open" : ""}`} {...survol("offres")}>
                {declencheur("offres", t("nav.menu_offers"), estActif(slugsOffres))}
                <div className="nav-panel" id="menu-offres">
                  <div className="nav-panel-inner">
                    <div className="nav-cols">
                      <div className="nav-col">
                        <p className="nav-col-title">{t(COLONNES_OFFRES[0].titre)}</p>
                        <ul>
                          {COLONNES_OFFRES[0].pages.map((cle) => lien(lp(`/${slugDe(cle)}`), t(`footer.short.${cle}`), isActive(slugDe(cle)), cle))}
                        </ul>
                      </div>
                      <div className="nav-col">
                        <p className="nav-col-title">{t("nav.col_custom")}</p>
                        <p className="nav-col-text">{t("nav.custom_desc")}</p>
                        <ul>
                          {lien(lp(`/${FONCTIONS_PAGE}`), t("nav.all_functions"), isActive(FONCTIONS_PAGE), "fonctions")}
                        </ul>
                      </div>
                      <div className="nav-col">
                        <p className="nav-col-title">{t(COLONNES_OFFRES[1].titre)}</p>
                        <ul>
                          {COLONNES_OFFRES[1].pages.map((cle) => lien(lp(`/${slugDe(cle)}`), t(`footer.short.${cle}`), isActive(slugDe(cle)), cle))}
                          {lien(lp(`/${SERVICES_SLUG}`), t("nav.all_services"), isActive(SERVICES_SLUG), "services")}
                        </ul>
                      </div>
                    </div>
                    <Link to={lp(`/${OFFRES_SLUG}`)} className="nav-panel-all" onClick={close}>
                      {t("nav.all_offers")} <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </li>

              {/* MON MÉTIER */}
              <li className={`nav-item${menuOuvert === "metiers" ? " is-open" : ""}`} {...survol("metiers")}>
                {declencheur("metiers", t("nav.menu_trades"), estActif(slugsMetiers))}
                <div className="nav-panel" id="menu-metiers">
                  <div className="nav-panel-inner">
                    <p className="nav-col-title">{t("nav.all_trades")}</p>
                    <ul className="nav-trades">
                      {ACTIVITES.map((m) => lien(lp(`/${m.slug}`), t(`footer.short.${m.key}`), isActive(m.slug), m.key))}
                    </ul>
                  </div>
                </div>
              </li>

              {lien(lp("/projets"), t("nav.work"), isActive("projets"), "projets")}
              {BLOG_PUBLIC && lien(lp(`/${BLOG_SLUG}`), t("nav.blog"), isActive(BLOG_SLUG), "blog")}
              {lien(lp("/a-propos"), t("nav.about"), isActive("a-propos"), "a-propos")}
            </>
          ) : (
            NAV_LINKS.map((l) => lien(l.to, l.label, l.active, l.key))
          )}
          {user && (
            <>
              <li>
                <Link to="/admin" onClick={close}>{t("nav.admin")}</Link>
              </li>
              <li>
                <button className="btn-logout" onClick={() => { logout(); close(); }}>
                  {t("nav.logout")}
                </button>
              </li>
            </>
          )}
          <li className="nav-lang-desktop">
            <LangMenu lang={lang} langs={LANGS} onSelect={switchLang} />
          </li>
          <li className="nav-phone-item">
            <a className="nav-phone" href={`tel:${CONTACT_PHONE_HREF}`} onClick={close}>{CONTACT_PHONE_DISPLAY}</a>
          </li>
          <li>
            <Link
              to={location.pathname.endsWith("/contact") ? lp("/contact") : { pathname: lp(""), hash: "#devis" }}
              className="btn-cta"
              onClick={close}
            >
              {t("nav.quote")} <span aria-hidden="true">↗</span>
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
