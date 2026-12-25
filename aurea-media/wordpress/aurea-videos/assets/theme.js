/* Chargé avant l'affichage : thème commun aux applications Aurea (sombre par défaut). */
(function () {
  var r = document.documentElement, g = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  r.dataset.theme = g("aurea-theme") === "light" ? "light" : "dark";
})();
