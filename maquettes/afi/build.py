#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Générateur de la maquette du site AFI (Python 3, et esbuild pour réduire le code livré).

    npm install -g esbuild      une seule fois
    python3 build.py            le fichier à livrer
    python3 build.py --lisible  le même, code non réduit, pour chercher un défaut

Assemble un prototype navigable en un seul fichier HTML (maquette-site-afi.html) :
  1. src/template.html fournit l’en-tête, le pied de page et l’écran d’ouverture ;
     les styles viennent de src/css/*.css et les scripts de src/js/*.js ;
  2. chaque page devient une « vue » (<div class="view" data-route="/produits">) :
     l’accueil vient de src/pages/accueil.html, les autres pages sont générées
     par src/pages_produits.py, src/pages_services.py et src/pages_afi.py
     (src/pages_location.py, prévue pour 2028, est en attente) ;
  3. la typographie française est appliquée au texte visible (espaces insécables
     avant ? ! : ; % et entre un nombre et son unité) ;
  4. chaque image src/assets/nom.webp n’est intégrée qu’une fois (base64) :
     les balises <img> la reçoivent quand leur page s’affiche ; les polices
     de src/polices/ sont intégrées aussi, le fichier ne charge rien du réseau ;
  5. la page est réduite pour la mise en ligne : styles et scripts minifiés,
     commentaires et retours à la ligne superflus retirés. Les sources de src/
     restent commentées, c’est là que le site se modifie.

Le script affiche ensuite un contrôle SEO par page (title, meta, H1, mot-clé)
et vérifie les liens internes, les ancres et les identifiants en double.
Il écrit aussi seo-pages.md, le tableau des balises SEO de chaque page.
"""
import base64
import html
import json
import os
import re
import shutil
import subprocess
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
import pages_location  # noqa: E402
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


# ---------- Styles, scripts et logo ----------
def read(*path):
    return open(os.path.join(SRCDIR, *path), encoding="utf-8").read().strip()


# Pages en pause, retirées du site, des menus et du plan. Enlever une route de la liste remet sa page.
EN_PAUSE = ["/realisations",           # en attente des vrais projets d’AFI
            "/location-compresseur"]   # rubrique prévue pour 2028
# Pages qui ont leurs propres styles ou scripts : src/css/pages/<nom>.css, src/js/pages/<nom>.js
PROPRES = {"/realisations": "realisations", "/location-compresseur": "location"}


def propres(genre):
    """Styles ou scripts réservés à une page, seulement si elle est en ligne."""
    noms = [nom for route, nom in PROPRES.items() if route not in EN_PAUSE]
    return [read(genre, "pages", f"{n}.{genre}") for n in noms if os.path.exists(os.path.join(SRCDIR, genre, "pages", f"{n}.{genre}"))]


def styles():
    return "\n\n".join([read("css", f) for f in sorted(os.listdir(os.path.join(SRCDIR, "css"))) if f.endswith(".css")] + propres("css"))


# ---------- Réduction du code livré ----------
ESBUILD = None if "--lisible" in sys.argv else os.environ.get("ESBUILD") or shutil.which("esbuild")


def reduire(code, genre):
    """Style ou script minifié par esbuild ; rendu tel quel si l’outil est absent ou avec --lisible."""
    if not ESBUILD or not code.strip():
        return code
    r = subprocess.run([ESBUILD, f"--loader={genre}", "--minify", "--charset=utf8", "--legal-comments=none", "--log-level=warning"], input=code.encode("utf-8"), capture_output=True)
    if r.returncode or r.stderr:
        sys.exit(f"esbuild ({genre}) : {r.stderr.decode('utf-8', 'replace')}")
    return r.stdout.decode("utf-8").strip()


def reduire_html(page):
    """Balisage sans commentaires ni blancs superflus. Un blanc reste un blanc, les espaces insécables sont gardées, le contenu des scripts, styles et zones de texte aussi."""
    parts = re.split(r"(<(?:script|style|textarea|pre)\b.*?</(?:script|style|textarea|pre)>)", page, flags=re.S)
    for i in range(0, len(parts), 2):
        parts[i] = re.sub(r"[ \t\r\n\f]+", " ", re.sub(r"<!--.*?-->", "", parts[i], flags=re.S))
    page = "".join(parts).strip()
    return re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', lambda m: m.group(1) + json.dumps(json.loads(m.group(2)), ensure_ascii=False, separators=(",", ":")) + m.group(3), page, flags=re.S)


# Polices intégrées (sous-ensemble latin, licence SIL Open Font 1.1) : même rendu partout, même hors connexion
POLICES = [("Saira", "saira", "400 700", "normal"), ("Barlow", "barlow-400", "400", "normal"), ("Barlow", "barlow-500", "500", "normal"), ("Barlow", "barlow-600", "600", "normal"),
           ("Barlow", "barlow-600i", "600", "italic"), ("JetBrains Mono", "jetbrains-mono", "400 600", "normal")]


def polices():
    regles = []
    for famille, fichier, graisse, style in POLICES:
        with open(os.path.join(SRCDIR, "polices", fichier + ".woff2"), "rb") as f:
            donnees = base64.b64encode(f.read()).decode("ascii")
        regles.append(f"@font-face{{font-family:'{famille}';font-style:{style};font-weight:{graisse};font-display:block;src:url(data:font/woff2;base64,{donnees}) format('woff2')}}")
    return "\n".join(regles)


LOGO_VARS = {"url(#afS)": "s", "url(#afA1)": "a1", "url(#afA2)": "a2", "url(#afF)": "f", "url(#afF2)": "f2", "url(#afI)": "i", "url(#afD)": "d",
             "url(#afW1)": "w1", "url(#afW2)": "w2", "url(#afT)": "tb", "#0A2147": "t", "#7E828A": "l"}


def logo_sprite():
    """Le logo vectoriel devient un symbole dont chaque couleur peut être remplacée (version blanche en CSS)."""
    svg = read("assets", "logo-afi.svg")
    defs = re.search(r"<defs>(.*?)</defs>", svg, re.S).group(1)
    groups = re.search(r"</defs>(.*)</svg>", svg, re.S).group(1)
    for fill, var in LOGO_VARS.items():
        groups = groups.replace(f'fill="{fill}"', f'style="fill:var(--l-{var},{fill})"')
    uses = "".join(f'<use href="#{g}"/>' for g in ("lg-w", "lg-a", "lg-f", "lg-i", "lg-s", "lg-t"))
    return (f'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>{defs}{groups}</defs>'
            f'<symbol id="logo-afi" viewBox="40 96 1692 660">{uses}</symbol></svg>')


def favicon():
    """Icône d’onglet : le A et la vague du logo en blanc sur le dégradé bleu."""
    svg = read("assets", "logo-afi.svg")
    d = lambda g: " ".join(re.findall(r'd="([^"]+)"', re.search(rf'<g id="{g}">(.*?)</g>', svg, re.S).group(1)))
    out = ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop stop-color='#0B3A80'/><stop offset='1' stop-color='#0A7ED6'/></linearGradient>"
           f"<rect width='64' height='64' rx='16' fill='url(#g)'/><clipPath id='c'><rect width='64' height='64' rx='16'/></clipPath><g clip-path='url(#c)'><g transform='translate(-23.6 -5.2) scale(.0775)' fill='#fff'><path d='{d('lg-a')}'/><path d='{d('lg-s')}'/></g></g></svg>")
    return "data:image/svg+xml," + out.replace("%", "%25").replace("#", "%23").replace("<", "%3C").replace(">", "%3E").replace('"', "'")


# ---------- Pages ----------
def collect():
    home = dict(route="/", nav="", label="Accueil", parent=None,
                title="Air comprimé industriel en Île-de-France | Compresseurs AFI",
                desc="Air comprimé industriel en Île-de-France, Eure, Eure-et-Loir et Loiret : vente, installation, maintenance et dépannage de compresseurs. Stock au dépôt (78).",
                focus="air comprimé industriel", schema="LocalBusiness + FAQPage + WebSite",
                html=read("pages", "accueil.html").replace("{{gammes}}", pages_produits.gammes()))
    actives = lambda vues: [v for v in vues if v["route"] not in EN_PAUSE]
    prod, serv, afi = pages_produits.views(), actives(pages_services.views() + pages_location.views()), actives(pages_afi.views())
    by = {v["route"]: v for v in afi}
    groups = [
        ("Produits", [(v["route"], v["label"]) for v in prod]),
        ("Services", [(v["route"], v["label"]) for v in serv]),
        ("AFI", [("/", "Accueil")] + [(r, by[r]["label"]) for r in ("/qui-sommes-nous", "/marques", "/realisations", "/actualites", "/actualites/detecter-fuites-air-comprime", "/contact") if r in by]),
        ("Informations", [(r, by[r]["label"]) for r in ("/mentions-legales", "/politique-de-confidentialite", "/cookies")]),
    ]
    plan = dict(route="/plan-du-site", nav="", label="Plan du site", parent=None, title="Plan du site | AFI Air Fluides Industrie",
                desc="Plan du site d’AFI Air Fluides Industrie : toutes les pages produits, services, marques, actualités et informations pratiques en un coup d’œil.",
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
    for r in EN_PAUSE:
        src = re.sub(rf'<li[^>]*><a[^>]*href="#{re.escape(r)}"[^>]*>[^<]*</a></li>\s*', "", src)

    # Pictogrammes jamais appelés (pages en pause) : absents du fichier
    for sid in re.findall(r'<symbol id="([\w-]+)"', src):
        if f'"#{sid}"' not in src:
            src = re.sub(rf'\s*<symbol id="{sid}".*?</symbol>', "", src, count=1, flags=re.S)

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
    page = re.sub(r'data-ph="\{\{img:([\w-]+)\}\}"', lambda m: src_attr(m).replace("data-img", "data-ph"), page)  # photos affichées au survol
    left = re.findall(r"\{\{img:([\w-]+)\}\}", page)
    if left:
        sys.exit(f"Images hors attribut src : {left}")
    data = {n: base64.b64encode(open(os.path.join(ASSETS, n + ".webp"), "rb").read()).decode("ascii") for n in sorted(used)}
    page = page.replace("{{imgdata}}", "<script>window.AFI_IMG=" + json.dumps(data, separators=(",", ":")) + ";</script>")

    # 3. SVG en ligne (carte de la zone d’intervention) : identifiants propres à chaque exemplaire
    seen = {}

    def svg(m):
        name = m.group(1)
        path = os.path.join(ASSETS, name + ".svg")
        if not os.path.exists(path):
            sys.exit(f"SVG manquant : {path}")
        used.add(name)
        code = re.sub(r"<\?xml[^>]*\?>\s*", "", open(path, encoding="utf-8").read()).strip()
        seen[name] = seen.get(name, 0) + 1
        if seen[name] > 1:
            for i in sorted(set(re.findall(r'\sid="([^"]+)"', code)), key=len, reverse=True):
                code = re.sub(rf'(id="|#|labelledby="|describedby="| ){re.escape(i)}(?=["\s)])', rf"\g<1>{i}-{seen[name]}", code)
        return code

    page = re.sub(r"\{\{svg:([\w-]+)\}\}", svg, page)

    # 4. Logo, icône d’onglet, styles et scripts
    page = page.replace("{{logo}}", logo_sprite()).replace("{{favicon}}", favicon()).replace("{{css}}", polices() + "\n" + reduire(styles(), "css"))
    page = page.replace("{{js-pages}}", "\n".join(reduire(c, "js") for c in propres("js")))
    page = re.sub(r"\{\{js:([\w-]+)\}\}", lambda m: reduire(read("js", m.group(1) + ".js"), "js"), page)

    left = re.findall(r"\{\{[^}]+\}\}", page)
    if left:
        sys.exit(f"Marqueurs non remplacés : {left}")

    # 5. Mise en production
    if ESBUILD:
        page = reduire_html(page)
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
    if not ESBUILD:
        print("Code non réduit (--lisible)" if "--lisible" in sys.argv else "ATTENTION esbuild introuvable : code livré avec ses commentaires (npm install -g esbuild)")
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
