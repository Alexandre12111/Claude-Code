#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Générateur de la maquette « page d'accueil AFI » (Python 3, aucune dépendance).

    python3 build.py

Lit src/template.html, puis :
  1. applique la typographie française dans le <body> (espaces insécables
     avant ? ! : ; % et entre un nombre et son unité), uniquement dans le
     texte visible et dans les attributs lus par l'utilisateur ;
  2. remplace {{img:nom}} par l'image src/assets/nom.webp encodée en base64 ;
  3. remplace {{svg:nom}} par le contenu de src/assets/nom.svg.

Le résultat est un fichier HTML autonome (maquette-accueil-afi.html) qui
s'ouvre d'un double clic, sans dossier d'images à côté.
Le script affiche ensuite un contrôle SEO rapide (title, meta description, H1).
"""
import base64
import html
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src", "template.html")
ASSETS = os.path.join(ROOT, "src", "assets")
OUT = os.path.join(ROOT, "maquette-accueil-afi.html")

NBSP = "\u00a0"
UNITS = r"(?:h|kW|Mo|min|bar|ans|jours|mois|°C|m³|kg|€)"
ATTRS = ("alt", "title", "placeholder", "aria-label", "data-toast")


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


def main():
    src = open(SRC, encoding="utf-8").read()

    # 1. Typographie, dans le body seulement
    head, sep, body = src.partition("<body>")
    if not sep:
        sys.exit("Balise <body> introuvable dans le gabarit.")
    page = head + sep + typo_body(body)

    # 2. Images WebP en base64
    used = set()

    def img(m):
        name = m.group(1)
        path = os.path.join(ASSETS, name + ".webp")
        if not os.path.exists(path):
            sys.exit(f"Image manquante : {path}")
        used.add(name + ".webp")
        data = base64.b64encode(open(path, "rb").read()).decode("ascii")
        return "data:image/webp;base64," + data

    page = re.sub(r"\{\{img:([\w-]+)\}\}", img, page)

    # 3. SVG en ligne
    def svg(m):
        name = m.group(1)
        path = os.path.join(ASSETS, name + ".svg")
        if not os.path.exists(path):
            sys.exit(f"SVG manquant : {path}")
        used.add(name + ".svg")
        raw = open(path, encoding="utf-8").read()
        return re.sub(r"<\?xml[^>]*\?>\s*", "", raw).strip()

    page = re.sub(r"\{\{svg:([\w-]+)\}\}", svg, page)

    left = re.findall(r"\{\{[^}]+\}\}", page)
    if left:
        sys.exit(f"Marqueurs non remplacés : {left}")

    open(OUT, "w", encoding="utf-8").write(page)

    # Contrôles
    unused = sorted(set(os.listdir(ASSETS)) - used)
    title = html.unescape(re.search(r"<title>(.*?)</title>", page, re.S).group(1))
    desc = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', page).group(1))
    h1 = re.findall(r"<h1\b", page)
    h2 = re.findall(r"<h2\b", page)
    ids = re.findall(r'\sid="([^"]+)"', page)
    dup = sorted({i for i in ids if ids.count(i) > 1})
    imgs = re.findall(r"<img\b[^>]*>", page)
    no_alt = [i[:80] for i in imgs if not re.search(r'\salt="', i)]
    body = page.split("<body>", 1)[1]
    broken = sorted({a for a in re.findall(r'href="#([\w-]+)"', body) if a not in ids})

    size = os.path.getsize(OUT) / 1024
    print(f"Écrit : {os.path.relpath(OUT, ROOT)} ({size:.0f} Ko, {len(used)} ressources intégrées)")
    print(f"Title : {len(title)} caractères · {title}")
    print(f"Meta description : {len(desc)} caractères")
    print(f"H1 : {len(h1)} · H2 : {len(h2)} · images : {len(imgs)} (sans alt : {len(no_alt)})")
    if broken:
        print(f"ATTENTION ancres sans cible : {broken}")
    if dup:
        print(f"ATTENTION identifiants en double : {dup}")
    if unused:
        print(f"Ressources non utilisées : {', '.join(unused)}")


if __name__ == "__main__":
    main()
