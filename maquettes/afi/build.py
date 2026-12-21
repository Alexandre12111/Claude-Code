#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Générateur de la maquette du site AFI (Python 3, aucune dépendance).

    python3 build.py

Assemble un prototype navigable en un seul fichier HTML (maquette-site-afi.html) :
  1. src/template.html fournit l’en-tête, le pied de page, les styles et les scripts ;
  2. chaque page devient une « vue » (<div class="view" data-route="/produits">) :
     l’accueil vient de src/pages/accueil.html, les autres pages sont générées
     par src/pages_produits.py, src/pages_services.py et src/pages_afi.py ;
  3. la typographie française est appliquée au texte visible (espaces insécables
     avant ? ! : ; % et entre un nombre et son unité) ;
  4. chaque image src/assets/nom.webp n’est intégrée qu’une fois (base64) :
     les balises <img> la reçoivent quand leur page s’affiche.

Le script affiche ensuite un contrôle SEO par page (title, meta, H1, mot-clé)
et vérifie les liens internes, les ancres et les identifiants en double.
Il écrit aussi seo-pages.md, le tableau des balises SEO de chaque page.
"""
import base64
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRCDIR = os.path.join(ROOT, "src")
SRC = os.path.join(SRCDIR, "template.html")
ASSETS = os.path.join(SRCDIR, "assets")
OUT = os.path.join(ROOT, "maquette-site-afi.html")
SEO = os.path.join(ROOT, "seo-pages.md")

sys.dont_write_bytecode = True
sys.path.insert(0, SRCDIR)
import pages_afi  # noqa: E402
import pages_produits  # noqa: E402
import pages_services  # noqa: E402

NBSP = "\u00a0"
UNITS = r"(?:h|kW|Mo|min|bar|ans|jours|mois|semaines|°C|m³|m³/h|kg|€|µm|mg/m³|L|dB)"
ATTRS = ("alt", "title", "placeholder", "aria-label", "data-toast", "data-title", "data-desc")


def typo(text):
    """Typographie française sur un fragment de texte (sans balises)."""
    text = re.sub(r"[ \t]+([?!;:%»])", NBSP + r"\1", text)
    text = re.sub(r"«[ \t]+", "«" + NBSP, text)
    text = re.sub(r"(\d)[ \t]+(" + UNITS + r")(?![\wÀ-ÿ])", r"\1" + NBSP + r"\2", text)
    text = re.sub(r"(\d)[ \t]+(\d{3})(?!\d)", r"\1" + NBSP + r"\2", text)  # 1 630 → 1 630 insécable
    return text


PLACES = r"(Île-de-France|Eure-et-Loir|Seine-et-Marne|Seine-Saint-Denis|Val-de-Marne|Hauts-de-Seine|Val-d’Oise)"


def typo_text(text):
    """Texte visible : typographie, puis noms de lieux composés insécables."""
    return re.sub(PLACES, r'<span class="nowrap">\1</span>', typo(text))


def typo_attrs(tag):
    def fix(m):
        return m.group(1) + typo(m.group(2)) + m.group(3)
    pattern = r'(\s(?:' + "|".join(ATTRS) + r')=")([^"]*)(")'
    return re.sub(pattern, fix, tag)


def typo_body(body):
    """Parcourt le <body> balise par balise ; ignore <script>, <style> et <svg>."""
    out, skip = [], None
    for part in re.split(r"(<[^>]+>)", body):
        if part.startswith("<"):
            m = re.match(r"<(/?)([a-zA-Z0-9-]+)", part)
            if m:
                closing, name = m.group(1) == "/", m.group(2).lower()
                if skip and closing and name == skip:
                    skip = None
                elif not skip and not closing and name in ("script", "style", "svg") and not part.endswith("/>"):
                    skip = name
            out.append(part if skip else typo_attrs(part))
        else:
            out.append(part if skip else typo_text(part))
    return "".join(out)


# ---------- Pages ----------
def collect():
    home = dict(route="/", nav="", label="Accueil", parent=None,
                title="Air comprimé industriel en Île-de-France | Compresseurs AFI",
                desc="Air comprimé industriel en Île-de-France, Eure, Eure-et-Loir et Loiret : vente, installation, maintenance et location de compresseurs. Stock au dépôt (78).",
                focus="air comprimé industriel", schema="LocalBusiness + FAQPage + WebSite",
                html=open(os.path.join(SRCDIR, "pages", "accueil.html"), encoding="utf-8").read())
    prod, serv, afi = pages_produits.views(), pages_services.views(), pages_afi.views()
    by = {v["route"]: v for v in afi}
    groups = [
        ("Produits", [(v["route"], v["label"]) for v in prod]),
        ("Services", [(v["route"], v["label"]) for v in serv]),
        ("AFI", [("/", "Accueil")] + [(r, by[r]["label"]) for r in ("/qui-sommes-nous", "/marques", "/realisations", "/actualites", "/actualites/detecter-fuites-air-comprime", "/contact")]),
        ("Informations", [(r, by[r]["label"]) for r in ("/mentions-legales", "/politique-de-confidentialite", "/cookies")]),
    ]
    plan = dict(route="/plan-du-site", nav="", label="Plan du site", parent=None, title="Plan du site | AFI Air Fluides Industrie",
                desc="Plan du site d’AFI Air Fluides Industrie : toutes les pages produits, services, réalisations, actualités et informations pratiques en un coup d’œil.",
                focus="", schema="WebPage", html=pages_afi.sitemap(groups))
    afi_main = [v for v in afi if v["route"] != "/404"]
    return [home] + prod + serv + afi_main + [plan, by["/404"]]


def wrap(v):
    a = lambda s: html.escape(s, quote=True)
    hidden = "" if v["route"] == "/" else " hidden"
    return (f'<div class="view" data-route="{a(v["route"])}" data-nav="{a(v["nav"])}" data-title="{a(v["title"])}" '
            f'data-desc="{a(v["desc"])}"{hidden}>\n{v["html"]}\n</div>')


# ---------- Contrôles ----------
def plain(fragment):
    t = re.sub(r"<[^>]+>", " ", fragment)
    t = html.unescape(t).replace(NBSP, " ").replace("'", "’")
    return re.sub(r"\s+", " ", t).strip()


def has_kw(text, kw):
    """Mot-clé présent, en tolérant le pluriel (compresseur → compresseurs)."""
    if not kw:
        return True
    words = kw.replace("'", "’").split()
    pat = r"\s+".join(re.escape(w) + r"[sx]?" for w in words)
    return re.search(r"(?<![\wÀ-ÿ])" + pat + r"(?![\wÀ-ÿ])", text, re.I) is not None


def main():
    src = open(SRC, encoding="utf-8").read()
    views = collect()
    src = src.replace("{{views}}", "\n".join(wrap(v) for v in views))

    # 1. Typographie, dans le body seulement
    head, sep, body = src.partition("<body>")
    if not sep:
        sys.exit("Balise <body> introuvable dans le gabarit.")
    page = head + sep + typo_body(body)

    # 2. Images : intégrées une fois, appelées par leur nom
    used = set()

    def need(name):
        path = os.path.join(ASSETS, name + ".webp")
        if not os.path.exists(path):
            sys.exit(f"Image manquante : {path}")
        used.add(name)

    def src_attr(m):
        need(m.group(1))
        return f'data-img="{m.group(1)}"'

    page = re.sub(r'src="\{\{img:([\w-]+)\}\}"', src_attr, page)
    left = re.findall(r"\{\{img:([\w-]+)\}\}", page)
    if left:
        sys.exit(f"Images hors attribut src : {left}")
    data = {n: base64.b64encode(open(os.path.join(ASSETS, n + ".webp"), "rb").read()).decode("ascii") for n in sorted(used)}
    page = page.replace("{{imgdata}}", "<script>window.AFI_IMG=" + json.dumps(data, separators=(",", ":")) + ";</script>")

    # 3. SVG en ligne (carte de la zone d’intervention)
    def svg(m):
        path = os.path.join(ASSETS, m.group(1) + ".svg")
        if not os.path.exists(path):
            sys.exit(f"SVG manquant : {path}")
        used.add(m.group(1))
        return re.sub(r"<\?xml[^>]*\?>\s*", "", open(path, encoding="utf-8").read()).strip()

    page = re.sub(r"\{\{svg:([\w-]+)\}\}", svg, page)

    left = re.findall(r"\{\{[^}]+\}\}", page)
    if left:
        sys.exit(f"Marqueurs non remplacés : {left}")
    open(OUT, "w", encoding="utf-8").write(page)

    # ---------- Rapport ----------
    body = page.split("<body>", 1)[1].split("<script>window.AFI_IMG", 1)[0]
    ids = re.findall(r'\sid="([^"]+)"', body)
    dup = sorted({i for i in ids if ids.count(i) > 1})
    routes = {v["route"] for v in views}
    hrefs = re.findall(r'href="#([^"]*)"', body)
    bad_routes = sorted({h for h in hrefs if h.startswith("/") and h.rstrip("/") not in routes and h != "/"})
    bad_ids = sorted({h for h in hrefs if h and not h.startswith("/") and h not in ids})
    imgs = re.findall(r"<img\b[^>]*>", body)
    no_alt = [i[:90] for i in imgs if not re.search(r'\salt="', i)]
    unused = sorted({f[:-5] for f in os.listdir(ASSETS) if f.endswith(".webp")} - used)

    blocks = re.split(r'(?=<div class="view" data-route=")', body)[1:]
    rows, problems = [], []
    print(f"{'Page':<46} {'Title':>5} {'Meta':>5} {'H1':>3} {'H2':>3}  Mot-clé (title, meta, H1, intro)")
    for v, blk in zip(views, blocks):
        h1s = re.findall(r"<h1\b[^>]*>(.*?)</h1>", blk, re.S)
        h2 = len(re.findall(r"<h2\b", blk))
        lead = re.search(r'<p class="lead">(.*?)</p>', blk, re.S)
        h1 = plain(h1s[0]) if h1s else ""
        kw = v["focus"]
        flags = [has_kw(v["title"], kw), has_kw(v["desc"], kw), has_kw(h1, kw), has_kw(plain(lead.group(1)) if lead else "", kw)]
        mark = " ".join("ok" if f else "--" for f in flags) if kw else "(sans mot-clé)"
        lt, ld = len(v["title"]), len(v["desc"])
        print(f"{v['route']:<46} {lt:>5} {ld:>5} {len(h1s):>3} {h2:>3}  {mark}")
        if len(h1s) != 1:
            problems.append(f"{v['route']} : {len(h1s)} H1")
        if kw and not all(flags):
            problems.append(f"{v['route']} : mot-clé « {kw} » absent de " + ", ".join(n for n, f in zip(("title", "meta", "H1", "intro"), flags) if not f))
        if kw and not (45 <= lt <= 62 and 135 <= ld <= 162):
            problems.append(f"{v['route']} : longueurs title {lt}, meta {ld}")
        rows.append((v, h1))

    size = os.path.getsize(OUT) / 1024
    print(f"\nÉcrit : {os.path.relpath(OUT, ROOT)} ({size:.0f} Ko, {len(views)} pages, {len(used)} images intégrées une fois)")
    print(f"Images : {len(imgs)} balises (sans alt : {len(no_alt)})")
    for p in problems:
        print("ATTENTION", p)
    if bad_routes:
        print(f"ATTENTION liens vers des pages inexistantes : {bad_routes}")
    if bad_ids:
        print(f"ATTENTION ancres sans cible : {bad_ids}")
    if dup:
        print(f"ATTENTION identifiants en double : {dup}")
    if unused:
        print(f"Images non utilisées : {', '.join(unused)}")

    # Tableau SEO pour la mise en place sous WordPress et Rank Math
    md = ["# Balises SEO des pages de la maquette AFI", "",
          "Généré par `python3 build.py`. Une ligne par page, à reprendre dans Rank Math (SEO Title, meta description, Focus Keyword, Schema).", "",
          "| Adresse (slug) | SEO Title | Meta description | H1 | Mot-clé principal | Schema |", "|---|---|---|---|---|---|"]
    for v, h1 in rows:
        esc = lambda s: s.replace("|", "\\|")
        md.append(f"| `{v['route']}` | {esc(v['title'])} ({len(v['title'])}) | {esc(v['desc'])} ({len(v['desc'])}) | {esc(h1)} | {v['focus'] or '—'} | {v['schema'] or '—'} |")
    open(SEO, "w", encoding="utf-8").write("\n".join(md) + "\n")
    print(f"Écrit : {os.path.relpath(SEO, ROOT)}")


if __name__ == "__main__":
    main()
