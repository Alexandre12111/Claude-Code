# -*- coding: utf-8 -*-
"""Branche les pages Expertises et Ressources communes et le filtre des ressources dans les deux maquettes."""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILTER_JS = '''  /* Filtres des ressources */
  var themeBtns = $$("[data-rs]");
  themeBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      themeBtns.forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      var f = b.getAttribute("data-rs");
      $$(".rs-grid [data-theme]").forEach(function (c) { c.hidden = f !== "all" && c.getAttribute("data-theme") !== f; });
    });
  });

  /* Filtres établissements */'''

for d in ["culioli-paoli", "culioli-paoli-editorial"]:
    p = os.path.join(ROOT, d, "content.py")
    c = open(p, encoding="utf-8").read()
    old = 'CABINET["body"] = CABINET_BODY\nEXP_HUB["body"] = _eh\nRESSOURCES["body"] = lambda p: _rb(p, RES)'
    if old in c:
        c = c.replace(old, 'CABINET["body"] = CABINET_BODY\nimport hub_pages  # noqa: E402\nEXP_HUB["body"] = lambda p: hub_pages.expertises_hub(p, EXPERTISES)\nRESSOURCES["body"] = hub_pages.ressources_body')
    c = c.replace('"h1_plain": "Les domaines d\'intervention", "body": None,', '"h1_plain": "Sept domaines d\'intervention en droit pénal", "body": None,')
    c = c.replace('"h1_plain": "Comprendre le droit pénal, thème par thème", "body": None,', '"h1_plain": "Comprendre le droit pénal avant d\'agir", "body": None,')
    open(p, "w", encoding="utf-8").write(c)
    j = os.path.join(ROOT, d, "assets", "site.js")
    s = open(j, encoding="utf-8").read()
    if "data-rs" not in s:
        s = s.replace("  /* Filtres établissements */", FILTER_JS, 1)
        open(j, "w", encoding="utf-8").write(s)
    print(d, "hub_pages" in c, "data-rs" in s)
