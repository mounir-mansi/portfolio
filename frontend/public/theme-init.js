// Applique le thème choisi (sombre, clair forêt, clair ardoise) avant l'affichage, pour éviter un flash.
// Chargé en tête de page, même origine : aucune règle de sécurité à assouplir.
(function () {
  try {
    var valides = { dark: "dark", foret: "foret", ardoise: "ardoise", encre: "encre", light: "foret" };
    var demande = new URLSearchParams(window.location.search).get("theme");
    var choix = valides[demande] || valides[window.localStorage.getItem("mandev-theme")];
    if (choix && choix !== "dark") document.documentElement.setAttribute("data-theme", choix);
  } catch {
    /* stockage bloqué : thème sombre par défaut */
  }
})();
