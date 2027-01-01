import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { collecterSeo } from "./ssrHead";
import { blogDescription } from "../data/blog";
import { LANGS, alternatesPour } from "./langues";

const SITE = "https://mandev.fr";

// Balises SEO propres à chaque page et langue : canonical, hreflang (langues où la page existe) et description.
export default function useSeoTags(lang, route) {
  const { t, i18n } = useTranslation();

  // Une page peut avoir sa propre description (seo.<route>, ou celle d'un article du blog), sinon celle du site
  const own = (route ? t(`seo.${route}`, { defaultValue: "" }) : "") || blogDescription(route);
  // Fiche projet (projets/12) : sa description vient de la base et est posée par la page elle-même (usePageDescription)
  const ficheProjet = /^projets\/[^/]+/.test(route || "");
  const description = ficheProjet ? null : own || t("meta.description");

  // Prérendu : mêmes valeurs que celles posées par les effets ci-dessous, déposées dans le collecteur
  if (import.meta.env.SSR && LANGS.includes(lang)) {
    const path = route ? `/${route}` : "";
    collecterSeo({
      canonical: `${SITE}/${lang}${path}`,
      alternates: alternatesPour(SITE, route),
      description: description !== "meta.description" ? description : null,
    });
  }

  useEffect(() => {
    if (!LANGS.includes(lang)) return;
    const path = route ? `/${route}` : "";

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = `${SITE}/${lang}${path}`;

    // Les pages prérendues ont déjà leurs hreflang : on les remplace pour éviter les doublons
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => link.remove());
    // Seulement les langues où la page existe vraiment (aucune balise pour une page française seule)
    const created = alternatesPour(SITE, route).map(([hreflang, href]) => {
      const link = document.createElement("link");
      link.rel = "alternate";
      link.hreflang = hreflang;
      link.href = href;
      document.head.appendChild(link);
      return link;
    });
    return () => created.forEach((link) => link.remove());
  }, [lang, route]);

  useEffect(() => {
    if (!description || description === "meta.description") return;
    ["meta[name='description']", "meta[property='og:description']", "meta[name='twitter:description']"].forEach((selector) => {
      document.querySelector(selector)?.setAttribute("content", description);
    });
    // og:title / twitter:title suivent le titre de l'onglet ; og:url et og:locale suivent la page
    const path = route ? `/${route}` : "";
    document.querySelector("meta[property='og:url']")?.setAttribute("content", `${SITE}/${lang}${path}`);
  }, [description, i18n.language, route, lang]);
}
