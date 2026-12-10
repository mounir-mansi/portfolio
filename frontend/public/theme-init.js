// Applique le thème choisi (sombre, clair « encre & lime ») avant l'affichage, pour éviter un flash.
// Chargé en tête de page, même origine : aucune règle de sécurité à assouplir.
(function () {
  try {
    var valides = { dark: "dark", encre: "encre", light: "encre" };
    var demande = new URLSearchParams(window.location.search).get("theme");
    var choix = valides[demande] || valides[window.localStorage.getItem("mandev-theme")];
    if (choix && choix !== "dark") document.documentElement.setAttribute("data-theme", choix);
  } catch {
    /* stockage bloqué : thème sombre par défaut */
  }
})();
