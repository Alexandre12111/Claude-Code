#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Assemble une maquette multipage en UN seul fichier HTML autonome.

    python3 bundle_single.py <dossier_maquette> <fichier_sortie.html> "<titre>"

Chaque page devient un <template>, les liens internes sont interceptés,
le CSS et le JS sont intégrés, les images sont embarquées en base64.
"""
import base64
import glob
import json
import os
import re
import sys

src, out, title = sys.argv[1], sys.argv[2], sys.argv[3]
css = open(os.path.join(src, "assets/site.css"), encoding="utf-8").read()
js = open(os.path.join(src, "assets/site.js"), encoding="utf-8").read()

pages, used = {}, set()
for f in sorted(glob.glob(os.path.join(src, "*.html"))):
    slug = os.path.basename(f)[:-5]
    raw = open(f, encoding="utf-8").read()
    bm = re.search(r'<body(?: class="([^"]*)")?>(.*)</body>', raw, re.S)
    bcls, body = bm.group(1) or "", bm.group(2)
    body = re.sub(r'<script src="assets/site.js" defer></script>', "", body)
    t = __import__("html").unescape(re.search(r"<title>(.*?)</title>", raw).group(1))
    fonts = re.findall(r'<link rel="stylesheet" href="(https://fonts[^"]+)">', raw)
    for m in re.findall(r'assets/img/([\w\-.]+\.(?:webp|svg))', body):
        used.add(m)
    body = re.sub(r'\s(?:srcset|sizes)="[^"]*"', "", body)
    body = re.sub(r'src="assets/img/([\w\-.]+\.(?:webp|svg))"', r'data-img="\1"', body)
    body = re.sub(r'url\((?:&quot;|\')?assets/img/([\w\-.]+\.webp)(?:&quot;|\')?\)', lambda m: 'var(--img-' + m.group(1).replace('.', '_') + ')', body)
    pages[slug] = {"title": t, "html": body, "cls": bcls}

imgs = {}
for name in sorted(used):
    with open(os.path.join(src, "assets/img", name), "rb") as fh:
        imgs[name] = base64.b64encode(fh.read()).decode()

cdn_scripts = "".join(f'<script src="{u}"></script>' for u in dict.fromkeys(
    u for f in sorted(glob.glob(os.path.join(src, "*.html")))
    for u in re.findall(r'<script src="(https://[^"]+)"', open(f, encoding="utf-8").read().split("<body")[0])))

_fv = re.search(r'<link rel="icon" href="([^"]+)">', open(os.path.join(src, "index.html"), encoding="utf-8").read()) if os.path.exists(os.path.join(src, "index.html")) else None
fav_link = f'<link rel="icon" href="{_fv.group(1)}">' if _fv else ""
font_links = "".join(f'<link rel="stylesheet" href="{u}">' for u in dict.fromkeys(
    u for f in glob.glob(os.path.join(src, "*.html"))
    for u in re.findall(r'<link rel="stylesheet" href="(https://fonts[^"]+)">', open(f, encoding="utf-8").read())))

assets = {}
for sub, mime in (("tex", "image/webp"), ("models", "model/gltf-binary")):
    d = os.path.join(src, "assets", sub)
    if os.path.isdir(d):
        for name in sorted(os.listdir(d)):
            with open(os.path.join(d, name), "rb") as fh:
                assets[sub + "/" + name] = [mime, base64.b64encode(fh.read()).decode()]

# sprite SVG commun à toutes les pages : sorti une seule fois du gabarit de chaque page
sprite = ""
sps = {re.search(r'<svg class="sprite".*?</svg>', pg["html"], re.S).group(0) if '<svg class="sprite"' in pg["html"] else None for pg in pages.values()}
if len(sps) == 1 and None not in sps:
    sprite = sps.pop()
    for pg in pages.values():
        pg["html"] = pg["html"].replace(sprite, "", 1)

templates = "".join(f'<template id="tpl-{s}">{p["html"]}</template>' for s, p in pages.items())
titles = json.dumps({s: p["title"] for s, p in pages.items()}, ensure_ascii=False)
bclasses = json.dumps({s: p["cls"] for s, p in pages.items()})

doc = f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="robots" content="noindex, nofollow">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
{font_links}
{fav_link}
<style>{css}</style>
{cdn_scripts}
</head>
<body>
{sprite}
<div id="app"></div>
{templates}
<script id="img-data" type="application/json">{json.dumps(imgs)}</script>
<script id="asset-data" type="application/json">{json.dumps(assets)}</script>
<script>
(function () {{
  var TITLES = {titles}, BCLS = {bclasses};
  var DATA = JSON.parse(document.getElementById("img-data").textContent), URLS = {{}};
  Object.keys(DATA).forEach(function (k) {{
    var bin = atob(DATA[k]), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    URLS[k] = URL.createObjectURL(new Blob([arr], {{ type: /\\.svg$/.test(k) ? "image/svg+xml" : "image/webp" }}));
    document.documentElement.style.setProperty("--img-" + k.replace(/\\./g, "_"), "url(" + URLS[k] + ")");
  }});
  var AD = JSON.parse(document.getElementById("asset-data").textContent); window.__ASSETS = {{}};
  Object.keys(AD).forEach(function (k) {{
    var bin = atob(AD[k][1]), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    window.__ASSETS[k] = URL.createObjectURL(new Blob([arr], {{ type: AD[k][0] }}));
  }});
  function siteJs() {{
{js}
  }}
  var app = document.getElementById("app");
  function show(slug, anchor) {{
    var tpl = document.getElementById("tpl-" + slug) || document.getElementById("tpl-index");
    app.innerHTML = tpl.innerHTML;
    app.querySelectorAll("[data-img]").forEach(function (im) {{ im.src = URLS[im.getAttribute("data-img")] || ""; }});
    document.title = TITLES[slug] || TITLES.index;
    document.body.className = BCLS[slug] || "";
    siteJs();
    var target = anchor && document.getElementById(anchor);
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
  }}
  document.addEventListener("click", function (e) {{
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented) return;
    var m = a.getAttribute("href").match(/^([a-z0-9\\-]+)\\.html(?:#([a-z0-9\\-]+))?$/);
    if (!m) return;
    e.preventDefault();
    try {{ history.replaceState(null, "", "#" + m[1]); }} catch (err) {{}}
    show(m[1], m[2]);
  }});
  window.__SPA = function (href) {{
    var m = href.match(/^([a-z0-9\\-]+)\\.html(?:#([a-z0-9\\-]+))?$/);
    if (!m) {{ location.href = href; return; }}
    window.__fromSPA = true;
    try {{ history.replaceState(null, "", "#" + m[1]); }} catch (err) {{}}
    show(m[1], m[2]);
  }};
  var start = (location.hash || "").slice(1);
  show(document.getElementById("tpl-" + start) ? start : "index");
}})();
</script>
</body>
</html>
"""
open(out, "w", encoding="utf-8").write(doc)
print(out, round(os.path.getsize(out) / 1e6, 2), "Mo,", len(pages), "pages,", len(imgs), "images")
