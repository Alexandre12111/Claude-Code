/* Chargé avant l'affichage : thème et montants masqués, communs aux trois applications (sombre par défaut). */
(function () {
  var r = document.documentElement, g = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  r.dataset.theme = g("aurea-theme") === "light" ? "light" : "dark";
  if (g("aurea-discret") === "1" || (g("aurea-discret") === null && g("iv-hide"))) r.classList.add("discret");
})();
