import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Navigate, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import HomePage from "./pages/HomePage/HomePage";
import AboutPage from "./pages/AboutPage/AboutPage";
import NotFoundPage from "./pages/NotFoundPage/NotFoundPage";
import ProjectsPage from "./pages/ProjectsPage/ProjectsPage";
import ContactPage from "./pages/ContactPage/ContactPage";
import PropositionPage from "./pages/PropositionPage/PropositionPage";
import PaiementPage from "./pages/PaiementPage/PaiementPage";
import PaiementCheckoutPage from "./pages/PaiementCheckoutPage/PaiementCheckoutPage";
import SuiviPage from "./pages/SuiviPage/SuiviPage";
import AvisPage from "./pages/AvisPage/AvisPage";
import ProjectDetailPage from "./pages/ProjectDetailPage/ProjectDetailPage";
import MentionsLegalesPage from "./pages/LegalPages/MentionsLegalesPage";
import ConfidentialitePage from "./pages/LegalPages/ConfidentialitePage";
import CgvPage from "./pages/LegalPages/CgvPage";
import MetierPage from "./pages/MetierPage/MetierPage";
import ServicesPage from "./pages/ServicesPage/ServicesPage";
import OffresPage from "./pages/OffresPage/OffresPage";
import ServiceDetailPage from "./pages/ServiceDetailPage/ServiceDetailPage";
import BlogPage from "./pages/BlogPage/BlogPage";
import BlogArticlePage from "./pages/BlogArticlePage/BlogArticlePage";
import { BLOG_SLUG } from "./data/blog";
import { METIERS, SLUGS_FR_SEUL } from "./data/metiers";
import { SERVICES_SLUG, OFFRES_SLUG, SERVICE_PAGES } from "./data/services";
import useSeoTags from "./utils/useSeoTags";

// Connexion et admin sont chargés à la demande : leurs icônes (Font Awesome) ne pèsent pas sur les pages publiques
const ConnexionScreen = lazy(() => import("./pages/ConnexionScreen/ConnexionScreen"));
const AdminScreen = lazy(() => import("./pages/AdminScreen/AdminScreen"));

const LANGS = ["fr", "en", "it", "es"];

// L'ancienne page Compétences vit désormais dans À propos
function SkillsRedirect() {
  const { lang } = useParams();
  return <Navigate to={`/${lang}/a-propos#stack`} replace />;
}

function LangRouter() {
  const { lang } = useParams();
  const { i18n } = useTranslation();
  const { pathname, hash } = useLocation();
  // Page courante sans le segment de langue : changer de langue ne remonte pas la page
  const route = pathname.split("/").slice(2).join("/");
  useSeoTags(lang, route);

  useEffect(() => {
    if (LANGS.includes(lang)) {
      i18n.changeLanguage(lang);
      document.documentElement.lang = lang;
    }
  }, [lang, i18n]);

  // Remonte en haut à chaque changement de page, sauf pour les liens d'ancre (#services)
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [route]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!LANGS.includes(lang)) {
    return <Navigate to="/fr" replace />;
  }
  // Pages métier v2 : français seulement, les autres langues renvoient vers la page française (pas de doublon)
  if (lang !== "fr" && SLUGS_FR_SEUL.has(route.replace(/\/+$/, ""))) {
    return <Navigate to={`/fr/${route.replace(/\/+$/, "")}${hash}`} replace />;
  }

  return (
    <Routes>
      <Route index element={<HomePage />} />
      <Route path="a-propos" element={<AboutPage />} />
      <Route path="competences" element={<SkillsRedirect />} />
      <Route path="projets" element={<ProjectsPage />} />
      <Route path="projets/:id" element={<ProjectDetailPage />} />
      <Route path="contact" element={<ContactPage />} />
      <Route path="proposition" element={<PropositionPage />} />
      <Route path="paiement" element={<PaiementCheckoutPage />} />
      <Route path="suivi" element={<SuiviPage />} />
      <Route path="paiement-reussi" element={<PaiementPage />} />
      <Route path="paiement-annule" element={<PaiementPage annule />} />
      <Route path="avis" element={<AvisPage />} />
      <Route path="mentions-legales" element={<MentionsLegalesPage />} />
      <Route path="confidentialite" element={<ConfidentialitePage />} />
      <Route path="cgv" element={<CgvPage />} />
      <Route path={SERVICES_SLUG} element={<ServicesPage />} />
      <Route path={OFFRES_SLUG} element={<OffresPage />} />
      {SERVICE_PAGES.map((service) => (
        <Route key={service.slug} path={service.slug} element={<ServiceDetailPage service={service} />} />
      ))}
      {METIERS.map((metier) => (
        <Route key={metier.slug} path={metier.slug} element={<MetierPage metier={metier} />} />
      ))}
      <Route path={BLOG_SLUG} element={<BlogPage />} />
      <Route path={`${BLOG_SLUG}/:slug`} element={<BlogArticlePage />} />
      <Route path="connexion" element={<ConnexionScreen />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Navigate to="/fr" replace />} />
        <Route path="/connexion" element={<ConnexionScreen />} />
        <Route path="/admin" element={<AdminScreen />} />
        <Route path="/:lang/*" element={<LangRouter />} />
      </Routes>
    </Suspense>
  );
}
