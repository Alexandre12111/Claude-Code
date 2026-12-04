#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Univers D « Signature » · générateur du site de Me Charles Culioli-Paoli (Python 3, sans dépendance).

    python3 build.py

Nouvelle direction artistique « Noir & Cinabre ». Les informations du client proviennent
des modules de données de la maquette précédente (content.py, pages_*.py, territoires.py,
expertise_details.py, ressources_data.py) : elles sont conservées à l'identique et
réorganisées dans de nouveaux gabarits. Les données sont prêtes à être migrées vers un CMS.
"""
import datetime
import html
import json
import os
import re

import legacy_build as L
from content import PAGES, SITE, GUIDE, MENTIONS
from logo_data import LOGO


def logo_sprite():
    """Tracés du logo définis une fois par page, réutilisés par le chargement et le pied de page."""
    L_ = LOGO; x0, x1 = -40, L_["w"] + 40
    top = f'<clipPath id="lg-ct" clipPathUnits="userSpaceOnUse"><rect x="{x0}" y="{L_["top"] - 60}" width="{x1 - x0}" height="{L_["band_y"] - L_["top"] + 60}"/></clipPath>'
    yb = L_["band_y"] + L_["band_h"]
    bot = f'<clipPath id="lg-cb" clipPathUnits="userSpaceOnUse"><rect x="{x0}" y="{yb}" width="{x1 - x0}" height="{60 - yb}"/></clipPath>'
    return (f'<svg class="lg-sprite" width="0" height="0" aria-hidden="true" focusable="false"><defs>'
            f'<path id="lg-m" d="{L_["mono"]}"/><path id="lg-n" d="{L_["name"]}"/><path id="lg-s" d="{L_["sub"]}"/>{top}{bot}</defs></svg>')


def logo_svg(cls="", tag=True, label=True, name=True):
    """Logo CCP : monogramme coupé par le bandeau du nom, mention « Avocat pénaliste »."""
    L_ = LOGO; p = 8
    h_ = (L_["bottom"] if tag else 4) - L_["top"] + 2 * p
    lab = 'role="img" aria-label="Charles Culioli-Paoli, avocat pénaliste"' if label else 'aria-hidden="true"'
    s_ = f'<use class="lg-s" href="#lg-s" transform="translate({L_["sub_x"]} 0)"/>' if tag else ""
    return (f'<svg class="logo-ccp {cls}" viewBox="{-p} {L_["top"] - p} {L_["w"] + 2 * p} {h_:.1f}" {lab} focusable="false">'
            f'<g class="lg-h lg-top"><use href="#lg-m" clip-path="url(#lg-ct)"/></g>'
            f'<g class="lg-h lg-bot"><use href="#lg-m" clip-path="url(#lg-cb)"/></g>'
            + (f'<use class="lg-n" href="#lg-n"/>' if name else
               f'<rect class="lg-r" x="0" y="{L_["band_y"] + L_["band_h"] / 2 - 7:.1f}" width="{L_["w"]}" height="14"/>')
            + f'{s_}</svg>')
from pages_expertises import EXPERTISES, GAV
from pages_lieux import ESSONNE, FLEURY, ETAB
from pages_cabinet import HONORAIRES
from expertise_details import DETAILS
from ressources_data import THEMES, FEATURED, ARTICLES
from territoires import PARIS, ESSONNE as ESS_PINS, FACTS
from ccp_icons import geo, geo_map
from geo_shapes import GEO as _GEO
from geo3d_data import GEO3D
GEO_TF = {k: v["tf"] for k, v in _GEO.items() if v.get("tf")}
GEO_D = {k: v["d"] for k, v in _GEO.items()}
from home import HOME_FAQ
from icons import icon

ROOT = os.path.dirname(os.path.abspath(__file__))
E = html.escape
TODAY = datetime.date.today().isoformat()
T = '<span class="todo">à confirmer</span>'
EMAIL = "contact@cabinet-exemple.fr"
EMAIL_T = '<span class="todo">e-mail de démonstration</span>'
ARR = '<span class="arr" aria-hidden="true"></span>'

IMG = {
    "avocat-penaliste-paris": "paris-rue-haussmannienne.webp",
    "avocat-droit-penal-des-affaires": "affaires-tours.webp",
    "avocat-extradition": "extradition-avion.webp",
    "avocat-droit-penal-international": "international-aile-avion.webp",
    "avocat-amenagement-de-peine": "paris-rue-tour-eiffel.webp",
    "avocat-cybercriminalite": "cyber-circuit.webp",
    "avocat-plaidoirie-penale": "plaidoirie-bibliotheque.webp",
    "avocat-garde-a-vue-paris": "louvre-nuit.webp",
    "avocat-penaliste-essonne": "cartes-anciennes.webp",
    "avocat-centre-penitentiaire-fleury-merogis": "galerie-couloir.webp",
}
THEME_OF = {"avocat-penaliste-paris": "procedure", "avocat-droit-penal-des-affaires": "affaires", "avocat-extradition": "international",
            "avocat-droit-penal-international": "international", "avocat-amenagement-de-peine": "peines", "avocat-cybercriminalite": "cyber",
            "avocat-plaidoirie-penale": "procedure", "avocat-garde-a-vue-paris": "procedure", "avocat-penaliste-essonne": "procedure",
            "avocat-centre-penitentiaire-fleury-merogis": "peines"}
TH = dict(THEMES)
ART_IMG = {k: v.replace("stock-", "") for k, v in [(a[0], a[4]) for a in ARTICLES]}

NAV = [("index", "Accueil", "charles-tribunal.webp"), ("charles-culioli-paoli-avocat", "Le cabinet", "charles-portrait.webp"),
       ("expertises", "Expertises", "architecture-blanche.webp"), ("interventions", "Lieux d'intervention", "cartes-anciennes.webp"),
       ("ressources", "Publications", "bibliotheque-lecteur.webp"), ("honoraires", "Honoraires", "signature-document.webp"),
       ("contact", "Contact", "paris-toits-eiffel.webp")]
METHOD = [("Écouter", "Un premier échange confidentiel pour comprendre la situation, les échéances et vos attentes."),
          ("Lire", "Une lecture intégrale de la procédure et un contrôle de la régularité de chaque acte."),
          ("Décider", "Les options sont exposées clairement. La stratégie se décide avec vous."),
          ("Défendre", "Présence aux auditions et aux audiences, information à chaque étape, suivi jusqu'à la décision.")]


MONO_PATHS = [
    ("c1", "M31.3 12.7A16 16 0 1 0 31.3 35.3"),
    ("c2", "M69.3 12.7A16 16 0 1 0 69.3 35.3"),
    ("bar", "M77 24H90"),
    ("p", "M98 41V7H106A8.5 8.5 0 0 1 106 24H98"),
]


def mono(cls="mono", label=None):
    """Monogramme C·C—P dessiné en traits, animable trait par trait."""
    paths = "".join(f'<path class="m-{k}" d="{d}" pathLength="1"/>' for k, d in MONO_PATHS)
    aria = f'role="img" aria-label="{label}"' if label else 'aria-hidden="true"'
    return (f'<svg class="{cls}" viewBox="0 0 112 48" {aria} fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'
            f'{paths}<circle class="m-dot" cx="36.6" cy="24" r="1.9" fill="currentColor" stroke="none"/></svg>')


FAVICON = ("data:image/svg+xml," + __import__("urllib.parse", fromlist=["quote"]).quote(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -32 128 112"><rect x="-8" y="-32" width="128" height="112" rx="18" fill="#0B0B0B"/>'
    '<g fill="none" stroke="#F1EDE4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'
    '<path d="M31.3 12.7A16 16 0 1 0 31.3 35.3"/><path d="M69.3 12.7A16 16 0 1 0 69.3 35.3"/><path d="M77 24H90" stroke="#C2412B"/><path d="M98 41V7H106A8.5 8.5 0 0 1 106 24H98"/></g></svg>'))

SHORT = {"interventions": "Lieux d'intervention", "ressources": "Publications", "avocat-penaliste-essonne": "Essonne",
         "guide-amenagement-de-peine": "Aménagement de peine, le guide", "avocat-penaliste-paris": "Droit pénal général"}


def h(slug):
    return "index.html" if slug in ("", "index") else f"{slug}.html"


def fix_img(s):
    return s.replace("assets/img/stock-", "assets/img/")


# ----------------------------------------------------------------------------- Chrome
def ct_titles():
    d = {h(p["slug"])[:-5]: SHORT.get(p["slug"], p.get("nav", "")) for p in PAGES}
    d.update({"direction-artistique": "Direction artistique", "plan-seo": "Plan SEO"})
    return E(json.dumps(d, ensure_ascii=False), quote=True)


def chrome_top(active):
    links = "".join(
        f'<li><a href="{h(s)}"{" aria-current=\"page\"" if s == active else ""}><span>{i:02d}</span><i>{l}</i></a></li>'
        for i, (s, l, _) in enumerate(NAV, 1))
    previews = "".join(f'<img src="assets/img/{im}" alt="" width="900" height="1100" loading="lazy">' for _, _, im in NAV)
    return f"""<a class="skip" href="#contenu">Aller au contenu</a>
{logo_sprite()}
<div class="preloader" aria-hidden="true">
  <div class="pl-mark">{logo_svg("logo-ccp--pl", label=False)}</div>
  <div class="pl-foot"><p class="pl-name">Barreau de Paris<br>Paris et Essonne</p><p class="pl-count">000</p></div>
  <div class="pl-bar"><i></i></div>
</div>
<div class="curtain" aria-hidden="true" data-titles="{ct_titles()}"><span class="ct-k">Pièce suivante</span><span class="ct-t">Culioli-Paoli</span></div>
<script>try{{var t=sessionStorage.getItem("ccp-ct");if(t)document.querySelector(".curtain .ct-t").textContent=t}}catch(e){{}}</script>
<div class="mock-flag"><b>Univers D · Signature</b><span class="mf-l"> · maquette de travail, contenus soumis à la validation de Me Culioli-Paoli</span> · <a href="direction-artistique.html">Direction artistique</a> · <a href="plan-seo.html">Plan SEO</a></div>
<header class="site-header">
  <div class="wrap">
    <a class="logo" href="index.html" aria-label="Accueil, Charles Culioli-Paoli, avocat" data-magnetic=".2">
      <span class="logo-mark">{logo_svg("logo-ccp--head", tag=False, label=False, name=False)}</span><span class="logo-txt">Charles Culioli-Paoli<br>Avocat pénaliste</span><span class="logo-name" aria-hidden="true">Culioli<em>-</em>Paoli</span>
    </a>
    <div class="head-right">
      <button class="head-link head-search" type="button" data-search aria-haspopup="dialog" aria-controls="search" aria-label="Rechercher dans le site"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M12.6 12.6 17 17"/></svg><span class="hs-t">Rechercher</span><kbd class="hs-k">⌘K</kbd></button>
      <button class="head-link head-urg" type="button" data-urgence aria-haspopup="dialog"><i></i>Urgence pénale</button>
      <a class="head-link" href="contact.html">Rendez-vous</a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-magnetic=".3"><span>Menu</span><span class="bars"><i></i><i></i></span></button>
    </div>
  </div>
</header>
<nav class="menu" id="menu" aria-label="Menu principal" aria-hidden="true">
  <ul class="menu-list">{links}</ul>
  <div class="menu-side">
    <div class="menu-preview">{previews}</div>
    <div class="menu-info">
      <div><b>Cabinet</b>{SITE["address"]}{T}</div>
      <div><b>Urgence pénale</b><button class="urg" type="button" data-urgence><i></i>Afficher le numéro</button></div>
      <div><b>Écrire</b>{EMAIL}{EMAIL_T}</div>
    </div>
  </div>
</nav>"""


def chrome_bottom():
    s = SITE
    exp = "".join(f'<li><a href="{h(x["slug"])}">{x["nav"]}</a></li>' for x in EXPERTISES)
    return f"""<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div><h2>Cabinet</h2><address>Me Charles Culioli-Paoli<br>Avocat au Barreau de Paris{T}<br>{s["address"]}{T}<br>Bureau secondaire à Massy{T}</address>
        <p style="margin-top:1rem">{EMAIL}{EMAIL_T}</p></div>
      <div><h2>Expertises</h2><ul>{exp}<li><a href="avocat-garde-a-vue-paris.html">Garde à vue</a></li></ul></div>
      <div><h2>Lieux</h2><ul><li><a href="interventions.html">Paris et Essonne</a></li><li><a href="avocat-penaliste-paris.html">Paris</a></li><li><a href="avocat-penaliste-essonne.html">Essonne</a></li><li><a href="etablissements-penitentiaires.html">Établissements pénitentiaires</a></li><li><a href="avocat-centre-penitentiaire-fleury-merogis.html">Fleury-Mérogis</a></li></ul></div>
      <div><h2>Cabinet</h2><ul><li><a href="charles-culioli-paoli-avocat.html">Le cabinet</a></li><li><a href="ressources.html">Publications</a></li><li><a href="honoraires.html">Honoraires</a></li><li><a href="contact.html">Contact</a></li><li><button class="urg" type="button" data-urgence style="padding:0"><i></i>Urgence pénale</button></li></ul></div>
    </div>
    <div class="foot-end"><span class="label">Barreau de Paris · Paris et Essonne</span><a class="label foot-top" href="#contenu">Haut de page</a></div>
    <a class="foot-logo" href="index.html">{logo_svg("logo-ccp--foot")}</a>
    <div class="foot-legal"><span>© {datetime.date.today().year} Charles Culioli-Paoli, avocat. Informations générales ne constituant pas une consultation juridique. Photographies : Unsplash, portraits du cabinet.</span>
      <span><a href="mentions-legales.html">Mentions légales</a><a href="mentions-legales.html#donnees">Confidentialité</a><a href="mentions-legales.html#cookies">Cookies</a></span></div>
  </div>
</footer>
<dialog class="search-dlg" id="search" aria-labelledby="search-t">
  <div class="sd-in">
    <div class="sd-bar">
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M12.6 12.6 17 17"/></svg>
      <label id="search-t" for="search-q" class="sr-only">Rechercher dans le site</label>
      <input id="search-q" type="search" placeholder="Garde à vue, Évry, détention provisoire…" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="search-res" aria-autocomplete="list">
      <button class="sd-close" type="button" data-search-close aria-label="Fermer la recherche"><kbd>Échap</kbd></button>
    </div>
    <div class="sd-res" id="search-res" role="listbox" aria-label="Résultats"></div>
    <p class="sd-foot"><span><kbd>↑</kbd><kbd>↓</kbd> naviguer</span><span><kbd>↵</kbd> ouvrir</span><span class="sd-n" aria-live="polite"></span></p>
  </div>
</dialog>
<dialog class="urgence" id="urgence" aria-labelledby="urg-title">
  <div class="urg-in">
    <p class="urg-word" aria-hidden="true">Urgence</p>
    <button class="urg-close" type="button" data-urg-close aria-label="Fermer">{icon("close")}</button>
    <p class="label">Urgence pénale · 24h/24, 7j/7{T}</p>
    <h2 id="urg-title">Garde à vue, perquisition, <em>déferrement</em></h2>
    <p>Une personne placée en garde à vue peut demander l'assistance d'un avocat dès le début de la mesure (article 63-3-1 du Code de procédure pénale). Communiquez aux enquêteurs le nom de Me Charles Culioli-Paoli, ou appelez directement le cabinet.</p>
    <button class="btn-fill urg-reveal" id="urg-reveal" type="button" data-n="{s["tel"]}" data-d="{s["tel_display"]}">Afficher le numéro d'urgence</button>
    <div class="urg-number" id="urg-number" hidden>
      <a class="tel" href="#">…</a>
      <div class="row"><a class="btn-line" href="{s["whatsapp"]}" target="_blank" rel="noopener">WhatsApp {ARR}</a><button class="btn-line" type="button" id="urg-copy">Copier le numéro</button></div>
    </div>
    <p class="urg-note" style="margin-top:1.2rem">Numéro provisoire de maquette<span class="todo">numéro à fournir</span></p>
  </div>
</dialog>
<nav class="mbar" aria-label="Actions rapides">
  <button type="button" class="u" data-urgence><i></i>Urgence</button>
  <a href="{s["whatsapp"]}" target="_blank" rel="noopener">WhatsApp</a>
  <a href="contact.html">Rendez-vous</a>
</nav>"""


def crumbs(items):
    li = '<li><a href="index.html">Accueil</a></li>' + "".join(
        (f'<li><a href="{h(s)}">{l}</a></li>' if s else f'<li aria-current="page">{l}</li>') for l, s in items)
    return f'<ol class="crumbs" aria-label="Fil d\'Ariane">{li}</ol>'


def page_head(title_html, intro, crumbs_items, img=None, meta=None, actions=True, label=None):
    pic = f'<figure class="ph-img"><img src="assets/img/{img}" alt="" width="1200" height="900" fetchpriority="high"></figure>' if img else ""
    m = ""
    if meta:
        m = '<dl class="ph-meta" data-hero-rise>' + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in meta) + "</dl>"
    act = ('<div class="ph-actions" data-hero-rise><a class="btn-fill" href="contact.html" data-magnetic=".15">Prendre rendez-vous</a>'
           '<button class="urg" type="button" data-urgence><i></i>Urgence pénale</button></div>') if actions else ""
    lab = f'<p class="label" data-hero-rise style="color:var(--mineral);margin-bottom:1.4rem">{label}</p>' if label else ""
    return f"""<section class="ph"><div class="wrap">
{crumbs(crumbs_items)}
<div class="ph-grid">
  <div class="ph-txt">{lab}<h1 data-split>{title_html}</h1><p class="intro" data-hero-rise>{intro}</p>{act}</div>
  {pic}
</div>{m}
</div></section>"""


def art_card(a, cls="", pic=None):
    title, url, theme, mins, img, ex = a
    pic = bool(url) if pic is None else pic
    img = img.replace("stock-", "")
    tag = "a" if url else "div"
    href = f' href="{h(url.strip("/")) if url else ""}"' if url else ""
    soon = "" if url else '<span class="soon">À paraître</span>'
    cur = f' data-cursor="Lire · {mins} min"' if url else ""
    return (f'<{tag} class="art{(" " + cls) if cls else ""}{"" if url else " is-soon"}{"" if pic else " no-img"}"{href}{cur} data-k="{E(title)} {TH[theme]} {E(ex)}" data-c="{theme}">'
            + (f'<figure data-mask><img src="assets/img/{img}" alt="" width="1200" height="800" loading="lazy">{soon}</figure>' if pic else soon) +
            f'<div class="meta"><span class="label">{TH[theme]}</span><span class="mono-num">{mins} min</span></div>'
            f'<h3>{title}</h3><p>{ex}</p></{tag}>')


# ----------------------------------------------------------------------------- Accueil
def xl_list(tag="h3", gav=False):
    """Liste d'expertises avec aperçu qui suit le curseur et ouverture cinématographique."""
    items = [(x["slug"], x["nav"], DETAILS[x["slug"]]["intro"]) for x in EXPERTISES]
    if gav:
        items.append(("avocat-garde-a-vue-paris", "Garde à vue", "Les droits de la personne gardée à vue et le rôle de l'avocat dès la première heure."))
    rows, prevs = "", ""
    for i, (slug, nav, intro) in enumerate(items, 1):
        rows += (f'<li><a href="{h(slug)}" data-cursor="Découvrir"><span class="n">{i:02d}</span><{tag}>{nav}</{tag}>'
                 f'<p>{intro}</p><span class="go" aria-hidden="true"></span></a></li>')
    return f'<ul class="xl">{rows}</ul>', ""


SITUATIONS = [
    ("Un proche vient d'être placé en garde à vue", "Garde à vue", "avocat-garde-a-vue-paris"),
    ("Vous êtes convoqué pour une audition", "Droit pénal général", "avocat-penaliste-paris"),
    ("Votre entreprise est visée par une enquête", "Droit pénal des affaires", "avocat-droit-penal-des-affaires"),
    ("Vous devez comparaître devant le tribunal", "Plaidoirie", "avocat-plaidoirie-penale"),
    ("Une personne est visée par un mandat d'arrêt européen", "Extradition", "avocat-extradition"),
    ("Vous faites l'objet d'une notice rouge Interpol", "Droit pénal international", "avocat-droit-penal-international"),
    ("Vous êtes condamné, ou un proche est détenu", "Aménagement de peine", "avocat-amenagement-de-peine"),
    ("Votre société a subi une cyberattaque", "Cybercriminalité", "avocat-cybercriminalite"),
]


def situations_section():
    """Entrée par situation : la personne choisit ce qui lui arrive, pas une catégorie juridique."""
    rows = "".join(
        f'<li><a href="{h(slug)}"><span class="si-n">{k + 1:02d}</span><span class="si-t">{t}</span><span class="si-d">{d}</span><span class="si-a" aria-hidden="true">{ARR}</span></a></li>'
        for k, (t, d, slug) in enumerate(SITUATIONS))
    return f"""
<section class="situ" aria-labelledby="situ-t"><div class="wrap">
  <div class="situ-head">
    <p class="label">Votre situation</p>
    <h2 id="situ-t" data-split>Que vous <em>arrive-t-il</em>&nbsp;?</h2>
    <p class="situ-sub">Choisissez la situation la plus proche de la vôtre : vous arrivez directement sur la page qui vous concerne.</p>
  </div>
  <ol class="situ-list">{rows}</ol>
</div></section>"""


def wheel_section(gav=False, head_tag="h2", dark=True):
    """Les expertises en fiches de dossier : tout est visible, un clic ouvre la page."""
    items = [(x["slug"], x["nav"], DETAILS[x["slug"]]["intro"]) for x in EXPERTISES]
    if gav:
        items.append(("avocat-garde-a-vue-paris", "Garde à vue", "Les droits de la personne gardée à vue et le rôle de l'avocat dès la première heure."))
    n = len(items)
    cards = ""
    for k, (slug, nav, intro) in enumerate(items):
        img = IMG.get(slug, "charles-tribunal.webp")
        cards += (f'<li class="xf{" xf--wide" if k == 0 and n % 2 else ""}"><a href="{h(slug)}">'
                  f'<span class="xf-tab">Dossier {k + 1:02d}</span>'
                  f'<figure class="xf-img"><img src="assets/img/{img}" alt="" width="1200" height="800" loading="lazy"></figure>'
                  f'<span class="xf-body"><{"h3" if head_tag == "h2" else "h2"} class="xf-t">{nav}</{"h3" if head_tag == "h2" else "h2"}>'
                  f'<span class="xf-p">{re.sub("<[^>]+>", "", intro)}</span>'
                  f'<span class="xf-a">Ouvrir le dossier {ARR}</span></span></a></li>')
    return f"""
<section class="xfiles{" dark" if dark else ""}" aria-labelledby="wheel-t"><div class="wrap">
  <div class="xf-head">
    <p class="label">Expertises · {n:02d} dossiers</p>
    <{head_tag} id="wheel-t" data-split>Le droit pénal, <em>sous tous ses angles</em></{head_tag}>
    <p class="xf-sub">Chaque dossier présente la procédure, le rôle de l'avocat et les questions les plus fréquentes.</p>
  </div>
  <ul class="xf-grid" style="--n:{n}">{cards}</ul>
</div></section>"""


def geo_xy(key, lon, lat):
    k, sc, ox, oy = GEO_TF[key]
    return round(lon * k * sc + ox, 2), round(-lat * sc + oy, 2)


def geo3d_json():
    """Contours réels + repères projetés dans le repère des cartes WebGL (embarqués dans la page)."""
    def pins(key, rows):
        tf = GEO3D[key]["tf"]
        out = []
        for lon, lat, num, main, name, info in rows:
            out.append({"x": round((lon - tf["lon0"]) * tf["kx"] * tf["k"], 2), "y": round((lat - tf["lat0"]) * tf["k"], 2),
                        "n": num, "m": bool(main), "t": re.sub("<[^>]+>", "", name),
                        "i": re.sub(r"\s+", " ", re.sub("<[^>]+>", " ", info)).strip()})
        return out
    data = {"p": {"s": GEO3D["paris"]["shapes"], "pins": pins("paris", PARIS)},
            "e": {"s": GEO3D["essonne"]["shapes"], "pins": pins("essonne", ESS_PINS)}}
    return '<script type="application/json" class="geo3d-data">' + json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>"


def map3d_section(zone=None):
    """Table cartographique en 3D : Paris et l'Essonne posées en perspective, repères debout. zone = "p" ou "e" pour une page de territoire."""
    def plate(key, pins, zone, on):
        d = GEO_D[key]
        needles = ""
        for lon, lat, num, main, name, info in pins:
            x, y = geo_xy(key, lon, lat)
            needles += (f'<button type="button" class="needle{" is-main" if main else ""}" style="left:{x}%;top:{y}%" data-name="{E(re.sub("<[^>]+>", "", name))}" data-info="{E(re.sub("<[^>]+>", " ", info))}" aria-label="{E(re.sub("<[^>]+>", "", name))}">'
                        f'<span class="nd-base"></span><span class="nd-stick"><span class="nd-head">{num}</span></span></button>')
        return (f'<div class="plate{" is-on" if on else ""}" data-zone="{zone}"><svg class="plate-map" viewBox="0 0 100 100" aria-hidden="true"><path d="{d}"/></svg>'
                f'<div class="plate-pins">{needles}</div><span class="plate-k">{ "75" if zone == "p" else "91"}</span></div>')
    if zone == "e":
        head = ("Essonne · 91", "Le cabinet <em>en Essonne</em>",
                "Le tribunal judiciaire d'Évry-Courcouronnes juge les affaires pénales du département. Le cabinet intervient dans les commissariats de l'Essonne et au centre pénitentiaire de Fleury-Mérogis.",
                f'<div class="map3d-card" aria-live="polite"><b>{re.sub("<[^>]+>", "", ESS_PINS[0][4])}</b><span>{re.sub("<[^>]+>", " ", ESS_PINS[0][5])}</span></div>',
                plate("essonne", ESS_PINS, "e", True))
    elif zone == "p":
        head = ("Paris · 75", "Le cabinet <em>à Paris</em>",
                "Le cabinet est installé dans le 8<sup>e</sup> arrondissement, à proximité du tribunal judiciaire des Batignolles et du Palais de justice de l'île de la Cité.",
                '<div class="map3d-card" aria-live="polite"><b>Le cabinet</b><span>Paris 8<sup>e</sup>, adresse à confirmer</span></div>',
                plate("paris", PARIS, "p", True))
    else:
        head = ("Lieux d'intervention", "Paris <em>et</em> l'Essonne",
                "Tribunaux, commissariats, cour d'appel et établissements pénitentiaires : le cabinet intervient au plus près des juridictions.",
                '''<div class="map3d-tabs" role="tablist" aria-label="Choisir un territoire">
      <button type="button" role="tab" aria-selected="true" data-zone="p"><span>75</span>Paris</button>
      <button type="button" role="tab" aria-selected="false" data-zone="e"><span>91</span>Essonne</button>
    </div>
    <div class="map3d-card" aria-live="polite"><b>Le cabinet</b><span>Paris 8<sup>e</sup>, adresse à confirmer</span></div>''',
                plate("paris", PARIS, "p", True) + plate("essonne", ESS_PINS, "e", False))
    return f"""
<section class="map3d{" map3d--zone" if zone else ""}"{f' data-zone="{zone}"' if zone else ""} aria-labelledby="map3d-t"><div class="wrap map3d-grid">
  <div class="map3d-txt">
    <p class="label">{head[0]}</p>
    <h2 id="map3d-t" data-split>{head[1]}</h2>
    <p class="map3d-lede">{head[2]}</p>
    {head[3]}
    <p class="map3d-links"><a class="btn-line" href="interventions.html">Toutes les juridictions {ARR}</a><a class="btn-line" href="etablissements-penitentiaires.html">Établissements {ARR}</a></p>
  </div>
  <div class="map3d-stage" aria-hidden="false">
    <div class="map3d-tilt"><div class="map3d-table">{head[4]}</div></div>
    <p class="map3d-hint">Survolez ou touchez un repère</p>{geo3d_json()}
    <p class="map3d-src">Contours : Ville de Paris (ODbL), IGN et Etalab</p>
  </div>
</div></section>"""


DECK = [
    # (rubrique, grand titre, image, légende, texte, repères, à confirmer)
    ("Portrait", None, "charles-salle-pas-perdus.webp", "Tribunal judiciaire de Paris",
     "Avocat pénaliste indépendant, Charles Culioli-Paoli défend les personnes mises en cause comme les victimes, de la garde à vue à l'exécution de la peine.",
     ["Paris et Essonne", "Un interlocuteur unique", "Chaque dossier suivi personnellement"], False),
    ("Formation", "LL.M.", None, "Harvard Law School",
     "Master of Laws à Cambridge, Massachusetts : common law et procédure pénale américaine.",
     ["Cambridge, Massachusetts", "Common law", "Procédure pénale américaine"], True),
    ("Formation", "Master", None, "École de droit de Sciences Po",
     "Master en droit à Paris, orienté contentieux et international.",
     ["Paris", "Contentieux", "International"], True),
    ("Expérience", "Défense", None, "Cabinets de défense pénale",
     "Expérience au sein de cabinets parisiens consacrés à la défense pénale.",
     ["Fedida & Associés", "Schapira Associés", "Paris"], True),
    ("Expérience", "Parquet", None, "Parquet de Paris",
     "Expérience au ministère public, du côté de l'accusation.",
     ["Ministère public", "Tribunal judiciaire de Paris"], True),
    ("Barreau", "2025", None, "Barreau de Paris",
     "Prestation de serment en 2025. Barreau de New York mentionné sur sa fiche professionnelle.",
     ["Barreau de Paris", "Barreau de New York"], True),
    ("Langues", "FR · EN · ES · AR · CO", None, "Cinq langues de travail",
     "Échanges possibles en anglais et en espagnol avec les clients et les interlocuteurs étrangers.",
     ["Français, anglais, espagnol", "Arabe, corse"], True),
    ("Domaines", "07", None, "Domaines d'activité dominante",
     "De l'enquête à l'exécution de la peine, à Paris et en Essonne.",
     [x["nav"] for x in EXPERTISES], False),
]


def deck_section():
    """Le cabinet en cartes 3D : un paquet que l'on fait défiler en cliquant."""
    cards = ""
    for k, (lab, big, img, cap, txt, facts, tc) in enumerate(DECK):
        if img:
            inner = f'<img src="assets/img/{img}" alt="Me Charles Culioli-Paoli en robe dans la salle des pas perdus du tribunal judiciaire de Paris" width="1600" height="1200" loading="lazy">'
        else:
            inner = f'<span class="dk-big">{big}</span>'
        da = f' data-txt="{html.escape(txt)}" data-facts="{html.escape("|".join(facts))}"' + (' data-tc="1"' if tc else "")
        cards += f'<li class="dk-card{" dk-card--img" if img else ""}" style="--k:{k}"{da}><span class="dk-lab">{lab}</span>{inner}<span class="dk-cap">{cap}</span><span class="dk-num">{k + 1:02d} / {len(DECK):02d}</span></li>'
    toc = "".join(f'<li><button type="button" data-k="{k + 1}"><span>{k + 1:02d}</span>{cap}</button></li>' for k, (lab, big, img, cap, txt, facts, tc) in enumerate(DECK))
    return f"""
<section class="dark deck-sec"><div class="wrap deck-grid">
  <div class="deck-txt">
    <p class="label" style="color:var(--mineral)">Le cabinet</p>
    <h2 data-split>Un avocat, <em>un dossier</em>, une voix.</h2>
    <p class="lede" style="color:var(--mineral)">Avocat pénaliste indépendant, Charles Culioli-Paoli suit personnellement chaque dossier, du premier échange jusqu'à la décision.</p>
    <p class="book-hint">Choisissez un chapitre : le carnet s'ouvre à la bonne page.</p>
    <ol class="book-toc" aria-label="Sommaire du carnet">{toc}</ol>
    <div class="wheel-ctrl book-ctrl"><button type="button" class="wheel-btn book-prev" aria-label="Page précédente"><span aria-hidden="true">←</span></button><span class="wheel-count book-count" aria-hidden="true"><b>00</b> / {len(DECK):02d}</span><button type="button" class="wheel-btn deck-next book-next" aria-label="Page suivante"><span aria-hidden="true">→</span></button></div>
    <p class="book-note" aria-live="polite"><b></b><span></span></p>
    <p class="deck-ctrl"><a class="btn-line" href="charles-culioli-paoli-avocat.html" style="color:var(--paper)">Le parcours complet {ARR}</a></p>
  </div>
  <div class="deck-stage"><ul class="deck" aria-label="Parcours en cartes">{cards}</ul></div>
</div></section>"""


def cube_method():
    """Méthode en cube 3D : quatre faces qui tournent au fil du défilement."""
    faces = "".join(f'<div class="face" style="--f:{i}"><span class="n">{i + 1:02d}</span><b>{a}</b></div>' for i, (a, b) in enumerate(METHOD))
    meth = "".join(f'<li><span class="n">{i:02d}</span><b>{a}</b><span>{b}</span></li>' for i, (a, b) in enumerate(METHOD, 1))
    return f'<div class="cube-wrap"><div class="cube-stage" aria-hidden="true"><div class="cube">{faces}</div></div><ol class="method method--cube">{meth}</ol></div>'


HOURS = [
    ("0 h", "Placement en garde à vue", "Les droits sont notifiés immédiatement : se taire, être assisté d'un avocat, être examiné par un médecin, faire prévenir un proche.", "Article 63-1 du Code de procédure pénale"),
    ("30 min", "Entretien avec l'avocat", "Un entretien confidentiel de trente minutes, avant les premières auditions, pour comprendre la situation et préparer la suite.", "Article 63-4 du Code de procédure pénale"),
    ("Auditions", "L'avocat est présent", "Assistance aux auditions et aux confrontations, questions en fin d'audition, observations écrites versées au dossier.", "Articles 63-4-2 et 63-4-3 du Code de procédure pénale"),
    ("24 h", "Fin ou prolongation", "La mesure prend fin, ou peut être prolongée de vingt-quatre heures sur autorisation écrite du procureur de la République.", "Article 63 du Code de procédure pénale"),
    ("48 h", "Défèrement", "Présentation au procureur : classement, convocation, comparution immédiate ou ouverture d'une information judiciaire.", "Hors régimes dérogatoires"),
    ("Audience", "Le jugement", "Lecture complète du dossier, préparation de la plaidoirie, puis suivi de la décision et des recours.", "Tribunal correctionnel, cour d'appel"),
]


def hours_section():
    li = "".join(f'<li data-k="{k}"><span class="t">{k}</span><div><h3>{t}</h3><p>{d}</p><span class="ref">{r}</span></div></li>' for k, t, d, r in HOURS)
    return f"""
<section class="hours" aria-labelledby="hours-t"><div class="hours-pin"><div class="wrap hours-grid">
  <div class="hours-left">
    <p class="label">Garde à vue · repères</p>
    <h2 id="hours-t" data-split>Les heures <em>qui comptent</em></h2>
    <p class="hours-big" aria-hidden="true"><span>{HOURS[0][0]}</span></p>
    <div class="hours-bar" aria-hidden="true"><i></i></div>
    <p class="hours-note">Repères généraux issus du Code de procédure pénale, hors régimes dérogatoires. Formulation à valider par le cabinet.</p>
    <a class="btn-line" href="avocat-garde-a-vue-paris.html">Avocat en garde à vue {ARR}</a>
  </div>
  <ol class="hours-list">{li}</ol>
</div></div></section>"""


def home_body():
    xl, prevs = xl_list()
    pm = geo("paris", "Carte de Paris")
    em = geo("essonne", "Carte de l'Essonne")
    return f"""
<section class="hero hero--plain" aria-label="Présentation">
  <div class="hero-portrait"><img src="assets/img/charles-portrait.webp" width="400" height="400" alt="Portrait de Me Charles Culioli-Paoli, avocat pénaliste à Paris" fetchpriority="high"></div>
  <div class="wrap hero-main">
    <p class="label" data-hero-rise>Me Charles Culioli-Paoli · Barreau de Paris{T}</p>
    <h1 class="hero-h1" data-hero-rise>Avocat pénaliste <em>à Paris et en Essonne</em></h1>
    <p class="hero-lede" data-hero-rise>Garde à vue, convocation, instruction, audience, exécution de la peine : le cabinet défend les personnes mises en cause et les victimes, à chaque étape de la procédure.</p>
    <div class="hero-cta" data-hero-rise>
      <a class="btn-solid" href="contact.html">Prendre rendez-vous {ARR}</a>
      <button class="btn-ghost" type="button" data-urgence><i></i>Urgence garde à vue</button>
    </div>
    <ul class="hero-proof" data-hero-rise><li>Sciences Po</li><li>Harvard Law School</li><li>Parquet de Paris</li><li>Paris · Essonne</li></ul>
  </div>
  <a class="hero-card" href="avocat-garde-a-vue-paris.html" data-hero-rise>
    <img src="assets/img/louvre-nuit.webp" alt="" width="1200" height="800">
    <span><b>Un proche est en garde à vue&nbsp;?</b><small>Ses droits et le rôle de l'avocat, heure par heure</small></span>
    <i aria-hidden="true">→</i>
  </a>
</section>

{situations_section()}

{wheel_section()}

<section class="manifesto manifesto--s"><div class="wrap ms-grid">
  <div class="ms-q">
    <p class="label">Méthode</p>
    <p class="manifesto-text">Lire le dossier <em>entièrement</em>, en éprouver chaque pièce, puis le rendre <em>audible</em> devant le juge.</p>
    <p class="ms-sign">Charles Culioli-Paoli, avocat pénaliste. Formulation à valider avec le cabinet.</p>
  </div>
  <dl class="ms-facts">
    <div><dt>07</dt><dd>domaines du droit pénal</dd></div>
    <div><dt>02</dt><dd>départements : Paris et Essonne</dd></div>
    <div><dt>01</dt><dd>interlocuteur, du premier échange à la décision</dd></div>
    <div><dt>05</dt><dd>langues de travail{T}</dd></div>
  </dl>
</div></section>

{map3d_section()}

{deck_section()}"""


# ----------------------------------------------------------------------------- Le cabinet
def cabinet_body():
    meth = "".join(f'<li><span class="n">{i:02d}</span><b>{a}</b><span>{b}</span></li>' for i, (a, b) in enumerate(METHOD, 1))
    return page_head("Charles Culioli-Paoli, <em>avocat</em>",
                     "Avocat pénaliste indépendant installé à Paris, <strong>Charles Culioli-Paoli</strong> a construit sa pratique entre la formation académique de Sciences Po et de Harvard Law School et l'expérience concrète des cabinets pénalistes et du Parquet de Paris.",
                     [("Le cabinet", "")], img="charles-portrait.webp", label="Le cabinet",
                     meta=[("Barreau", "Paris · New York" + T), ("Prestation de serment", "2025" + T), ("Langues", "Français, anglais, espagnol, arabe, corse" + T)]) + f"""
<section class="doc"><div class="wrap">
  <div class="chap"><span class="chap-num">I.</span><div class="chap-head"><span class="label">Portrait</span><h2 data-split>Défendre, c'est d'abord <em>comprendre</em></h2></div>
    <div class="chap-body prose"><p class="lede-l">Charles Culioli-Paoli exerce en droit pénal, aux côtés des personnes mises en cause comme des victimes.</p>
      <p>Sa pratique couvre l'ensemble de la chaîne pénale : garde à vue, enquête, information judiciaire, audience et exécution des peines. Il porte une attention particulière aux dossiers qui exigent une lecture technique, comme le droit pénal des affaires ou la cybercriminalité, et à ceux qui franchissent les frontières : extradition, mandat d'arrêt européen, entraide pénale internationale.</p>
      <p>Chaque dossier est suivi personnellement. La personne défendue a un interlocuteur unique, qui lui explique la procédure, les risques et les choix possibles.</p>
      <p class="small muted">Texte de présentation proposé, à réécrire avec Me Culioli-Paoli pour refléter sa voix.</p></div></div>
  <div class="chap"><span class="chap-num">II.</span><div class="chap-head"><span class="label">Parcours</span><h2 data-split>Paris, Cambridge, <em>le Parquet</em></h2></div>
    <div class="chap-body"><ol class="pts" data-rise data-stagger>
      <li><span><b style="font:400 1.3rem/1.2 var(--serif)">LL.M., Harvard Law School</b><br><span class="muted small">Cambridge, Massachusetts. Common law et procédure pénale américaine.{T}</span></span></li>
      <li><span><b style="font:400 1.3rem/1.2 var(--serif)">Master en droit, École de droit de Sciences Po</b><br><span class="muted small">Paris. Contentieux et international.{T}</span></span></li>
      <li><span><b style="font:400 1.3rem/1.2 var(--serif)">Fedida &amp; Associés</b><br><span class="muted small">Cabinet de défense pénale, Paris{T}</span></span></li>
      <li><span><b style="font:400 1.3rem/1.2 var(--serif)">Schapira Associés</b><br><span class="muted small">Cabinet de défense pénale, Paris{T}</span></span></li>
      <li><span><b style="font:400 1.3rem/1.2 var(--serif)">Parquet de Paris</b><br><span class="muted small">Ministère public{T}</span></span></li>
      <li><span><b style="font:400 1.3rem/1.2 var(--serif)">Barreau de Paris</b><br><span class="muted small">Prestation de serment en 2025 · Barreau de New York mentionné sur sa fiche professionnelle{T}</span></span></li>
    </ol></div></div>
  <div class="chap chap--wide"><span class="chap-num">III.</span><div class="chap-head" style="grid-column:3/13"><span class="label">Méthode</span><h2 data-split>Écouter, lire, <em>décider</em>, défendre</h2></div>
    <div class="chap-body">{cube_method()}</div></div>
  <div class="chap"><span class="chap-num">IV.</span><div class="chap-head"><span class="label">Vision</span><h2 data-split>Ce que la défense <em>exige</em></h2></div>
    <div class="chap-body"><p class="callout">La défense pénale demande de connaître le dossier mieux que quiconque, d'être présent quand tout se décide, et de dire la vérité à la personne défendue.<small>Formulation proposée, à valider.</small></p>
      <dl class="kv"><div><dt>Rigueur</dt><dd>Lecture complète de la procédure et contrôle de chaque acte.</dd></div><div><dt>Disponibilité</dt><dd>Intervention rapide en garde à vue.</dd></div>
      <div><dt>Discrétion</dt><dd>Le secret professionnel comme règle de travail.</dd></div><div><dt>International</dt><dd>Échanges en anglais et en espagnol.</dd></div></dl></div></div>
  <div class="chap"><span class="chap-num">V.</span><div class="chap-head"><span class="label">Engagements</span><h2 data-split>Déontologie</h2></div>
    <div class="chap-body prose"><p>Honoraires fixés par une convention écrite, secret professionnel, information régulière sur l'avancement du dossier. Les domaines présentés sont des domaines d'activité dominante et non des mentions de spécialisation délivrées par le Conseil national des barreaux.</p>
      <p class="small muted">Distinctions et publications : aucune à ce jour dans la documentation du cabinet. Bloc prévu pour les ajouter.</p>
      <p><a href="honoraires.html">Les honoraires du cabinet</a></p></div></div>
</div></section>""" + cta_band()


def cta_band(title="Parlons de <em>votre dossier</em>"):
    return f"""<section class="dark cta-band"><div class="wrap">
  <p class="label" style="color:var(--mineral)">Contact</p>
  <h2 data-split style="margin-top:1.2rem">{title}</h2>
  <div class="row"><a class="btn-round" href="contact.html" data-magnetic=".35" data-orbit>Prendre<br>rendez-vous</a><button class="urg" type="button" data-urgence><i></i>Urgence pénale · 24h/24</button></div>
</div></section>"""


# ----------------------------------------------------------------------------- Expertises
def expertises_hub():
    xl, prevs = xl_list("h2", gav=True)
    return page_head("Sept expertises, <em>une seule exigence</em>",
                     "Le cabinet de <strong>Me Charles Culioli-Paoli</strong> intervient du premier acte d'enquête à l'exécution de la peine, pour les personnes mises en cause comme pour les victimes, à Paris et en Essonne.",
                     [("Expertises", "")], label="Expertises") + f"""
{wheel_section(gav=True, dark=False)}<section class="doc" style="padding-top:0"><div class="wrap">
  <p class="small muted" style="margin-top:2rem;max-width:60ch">Les domaines présentés sont des domaines d'activité dominante. Ils ne constituent pas des mentions de spécialisation délivrées par le Conseil national des barreaux.</p>
</div></section>""" + cta_band()


def expertise_page(p):
    slug = p["slug"]
    d = DETAILS.get(slug)
    img = IMG.get(slug, "architecture-blanche.webp")
    title = p.get("h1", p["h1_plain"])
    meta = [(re.sub("<[^>]+>", "", a), b) for a, b in p.get("aside", [])][:3]
    crumbs_items = [(l, s) for l, s in p.get("crumbs", [])] + [(p["nav"], "")]
    head = page_head(title, p["intro"], crumbs_items, meta=meta, label=p.get("cote", "Expertise").replace("Expertise · ", "Expertise "))
    chapters, n = [], 0
    roman = ["I.", "II.", "III.", "IV.", "V.", "VI.", "VII.", "VIII.", "IX."]
    toc = []

    def chap(cid, label, title_html, body, wide=False):
        nonlocal n
        toc.append((cid, re.sub("<[^>]+>", "", title_html)))
        chapters.append(f'<section class="chap{" chap--wide" if wide else ""}" id="{cid}"><span class="chap-num">{roman[n]}</span>'
                        f'<div class="chap-head"{" style=\"grid-column:3/13\"" if wide else ""}><span class="label">{label}</span><h2 data-split>{title_html}</h2></div>'
                        f'<div class="chap-body">{body}</div></section>')
        n += 1

    if d:
        chap("domaine", "Le domaine", "Ce que recouvre <em>cette expertise</em>",
             f'<p class="lede-l">{d["intro"]}</p><dl class="kv"><div><dt>Juridictions</dt><dd>{d["juri"]}</dd></div><div><dt>À savoir</dt><dd>{d["note"]}</dd></div></dl>')
        chap("situations", "Situations", "Quand faire appel <em>au cabinet</em>",
             '<ol class="pts">' + "".join(f"<li>{t}</li>" for t in d["points"]) + "</ol>")
    for sid, stitle, shtml in p["sections"]:
        chap(sid, "Accompagnement", stitle, f'<div class="prose">{fix_img(shtml)}</div>')
    meth = "".join(f'<li><span class="n">{i:02d}</span><b>{a}</b><span>{b}</span></li>' for i, (a, b) in enumerate(METHOD, 1))
    chap("methode", "Méthode", "Comment le cabinet <em>intervient</em>", cube_method(), wide=True)
    if p.get("faq"):
        chap("faq", "Questions fréquentes", "Vos <em>questions</em>",
             '<div class="faq">' + "".join(f"<details><summary>{q}</summary><div><p>{a}</p></div></details>" for q, a in p["faq"]) + "</div>")
    th = THEME_OF.get(slug, "procedure")
    reads = [a for a in ARTICLES if a[2] == th][:3]
    if len(reads) < 3:
        reads += [a for a in ARTICLES if a not in reads][: 3 - len(reads)]
    rel = "".join(f'<a class="btn-line" href="{h(s)}" style="margin-right:2rem">{t} {ARR}</a>' for s, t, _ in p.get("related", []))
    chap("lectures", "Publications", "Pour <em>aller plus loin</em>",
         '<div class="reads">' + "".join(art_card(a, pic=False) for a in reads) + f'</div><p style="margin-top:2.4rem;display:flex;flex-wrap:wrap;gap:.6rem 0">{rel}</p>', wide=True)
    nav = "".join(f'<li><a href="#{a}">{b}</a></li>' for a, b in toc)
    if slug == "avocat-garde-a-vue-paris":
        head += hours_section()
    if slug in ("avocat-penaliste-paris", "avocat-penaliste-essonne"):
        head += map3d_section("p" if slug == "avocat-penaliste-paris" else "e")
    return head + f"""
<section class="doc"><div class="wrap">
  <nav class="toc" aria-label="Sommaire" style="position:static;margin-bottom:1rem"><p class="label muted">Sur cette page</p><ol style="display:flex;flex-wrap:wrap;gap:0 2rem;border:0">{nav}</ol></nav>
  {"".join(chapters)}
</div></section>""" + cta_band("Une mesure est <em>en cours</em>&nbsp;?" if slug == "avocat-garde-a-vue-paris" else "Parlons de <em>votre situation</em>")


# ----------------------------------------------------------------------------- Lieux
def legend(pins, two=False):
    li = "".join(f'<li><span class="k">{n}</span><span><b>{name}</b><span>{info}</span></span></li>' for _, _, n, _, name, info in pins)
    return f'<ol class="legend{" legend--2" if two else ""}">{li}</ol>'


def atlas_list(pins, zone):
    return "".join(
        f'<li data-pin="{zone}{n}" tabindex="0"><span class="k">{n}</span><span><b>{name}</b><span>{info}</span></span></li>'
        for _, _, n, _, name, info in pins)


def lieux_body():
    pm = geo_map("paris", [(a, b, n, m) for a, b, n, m, *_ in PARIS], "Carte de Paris avec le cabinet et les juridictions", pid="p")
    em = geo_map("essonne", [(a, b, n, m) for a, b, n, m, *_ in ESS_PINS], "Carte de l'Essonne avec les villes où intervient le cabinet", pid="e")
    facts = "".join(f"<tr><th scope=\"row\">{a}</th><td>{b}</td><td>{c}</td></tr>" for a, b, c in FACTS)
    return page_head("Paris et l'Essonne, <em>au plus près des juridictions</em>",
                     "Le cabinet de <strong>Me Charles Culioli-Paoli</strong> intervient à Paris et dans les villes de l'Essonne : commissariats, tribunaux, cour d'appel et établissements pénitentiaires.",
                     [("Lieux d'intervention", "")], label="Lieux d'intervention",
                     meta=[("Cabinet", SITE["address"] + T), ("Bureau", "Massy, Essonne" + T), ("Cour d'appel", "Paris")]) + f"""
<section class="atlas-sec"><div class="wrap">
  <div class="atlas" data-atlas>
    <div class="atlas-head">
      <div class="atlas-tabs" role="tablist" aria-label="Choisir un territoire">
        <button type="button" role="tab" aria-selected="true" data-zone="p"><span>75</span>Paris</button>
        <button type="button" role="tab" aria-selected="false" data-zone="e"><span>91</span>Essonne</button>
      </div>
      <p class="atlas-hint">Survolez un repère ou un nom pour afficher le lieu.</p>
    </div>
    <div class="atlas-stage">
      <figure class="atlas-map is-on" data-zone="p">{pm}</figure>{geo3d_json()}
      <figure class="atlas-map" data-zone="e">{em}</figure>
      <div class="atlas-card" aria-live="polite"><span class="k"></span><b></b><span class="i"></span></div>
    </div>
    <div class="atlas-lists">
      <div class="atlas-list is-on" data-zone="p"><p class="lede-l">Le cabinet est installé dans le 8<sup>e</sup> arrondissement, à proximité du tribunal judiciaire des Batignolles et du Palais de justice de l'île de la Cité.</p><ol>{atlas_list(PARIS, "p")}</ol>
        <p class="atlas-links"><a class="btn-line" href="avocat-penaliste-paris.html">Avocat pénaliste à Paris {ARR}</a><a class="btn-line" href="avocat-garde-a-vue-paris.html">Garde à vue {ARR}</a></p></div>
      <div class="atlas-list" data-zone="e"><p class="lede-l">Le tribunal judiciaire d'Évry-Courcouronnes juge les affaires pénales du département. Le cabinet intervient dans les commissariats de l'Essonne et au centre pénitentiaire de Fleury-Mérogis.</p><ol>{atlas_list(ESS_PINS, "e")}</ol>
        <p class="small muted">Liste des services d'enquête à vérifier avant publication.</p>
        <p class="atlas-links"><a class="btn-line" href="avocat-penaliste-essonne.html">Avocat pénaliste en Essonne {ARR}</a><a class="btn-line" href="avocat-centre-penitentiaire-fleury-merogis.html">Fleury-Mérogis {ARR}</a></p></div>
    </div>
  </div>
</div></section>
<section class="doc"><div class="wrap">
  <section class="chap chap--wide"><span class="chap-num">§</span><div class="chap-head" style="grid-column:3/13"><span class="label">Repères</span><h2 data-split>Les juridictions <em>compétentes</em></h2></div>
    <div class="chap-body"><div class="table-wrap"><table><thead><tr><th scope="col">Juridiction</th><th scope="col">Paris</th><th scope="col">Essonne</th></tr></thead><tbody>{facts}</tbody></table></div>
      <p style="margin-top:2rem"><a class="btn-line" href="etablissements-penitentiaires.html">Les établissements pénitentiaires {ARR}</a></p></div></section>
</div></section>""" + cta_band()


def etab_body():
    rows = "".join(
        f'<tr data-region="{r}"><th scope="row">{n}</th><td>{l}</td><td>{t}</td><td>{f"<a class=\"btn-line\" href=\"{h(u.strip(chr(47)))}\">Lire {ARR}</a>" if u else "<span class=\"muted small\">À paraître</span>"}</td></tr>'
        for r, n, l, t, _, u, _ in ETAB)
    return page_head("Défendre une personne <em>détenue</em>",
                     "Détention provisoire, demande de mise en liberté, commission de discipline, aménagement de peine : <strong>Me Charles Culioli-Paoli</strong> se rend dans les établissements pénitentiaires pour rencontrer les personnes qu'il défend.",
                     [("Lieux d'intervention", "interventions"), ("Établissements pénitentiaires", "")], img="galerie-couloir.webp", label="Établissements pénitentiaires") + f"""
<section class="doc"><div class="wrap">
  <section class="chap"><span class="chap-num">I.</span><div class="chap-head"><span class="label">Intervention</span><h2 data-split>Ce que l'avocat <em>peut faire</em></h2></div>
    <div class="chap-body"><ol class="pts"><li>Personne en détention provisoire : demandes de mise en liberté, appel devant la chambre de l'instruction, préparation des interrogatoires.</li><li>Personne condamnée : aménagement de peine, libération conditionnelle, permissions de sortir.</li><li>Vie en détention : assistance devant la commission de discipline, recours contre certaines décisions de l'administration pénitentiaire.</li></ol>
      <p style="margin-top:2rem"><a class="btn-line" href="avocat-amenagement-de-peine.html">Avocat en aménagement de peine {ARR}</a></p></div></section>
  <section class="chap chap--wide"><span class="chap-num">II.</span><div class="chap-head" style="grid-column:3/13"><span class="label">Établissements</span><h2 data-split>Où le cabinet <em>se rend</em></h2>
    <div class="cats" role="group" aria-label="Filtrer" style="justify-content:flex-start;margin-top:1.6rem"><button type="button" data-f="all" aria-pressed="true">Tous</button><button type="button" data-f="pe" aria-pressed="false">Paris et Essonne</button><button type="button" data-f="idf" aria-pressed="false">Autres départements franciliens</button></div></div>
    <div class="chap-body"><div class="table-wrap"><table><thead><tr><th scope="col">Établissement</th><th scope="col">Commune</th><th scope="col">Type</th><th scope="col">Page</th></tr></thead><tbody>{rows}</tbody></table></div>
      <p class="small muted" style="margin-top:1rem">Dénominations officielles à vérifier sur le site du ministère de la Justice avant publication.</p></div></section>
</div></section>""" + cta_band("Un proche est <em>détenu</em>&nbsp;?")


# ----------------------------------------------------------------------------- Publications
def blog_body():
    cats = '<button type="button" data-cat="all" aria-pressed="true">Tout</button>' + "".join(
        f'<button type="button" data-cat="{k}" aria-pressed="false">{v}</button>' for k, v in THEMES)
    feat = FEATURED
    grid = "".join(art_card(a) for a in ARTICLES)
    return page_head("Publications <em>juridiques</em>",
                     "Des analyses et des guides rédigés par <strong>Me Charles Culioli-Paoli</strong> pour comprendre une procédure, connaître ses droits et préparer sa défense. Chaque publication renvoie vers l'expertise concernée.",
                     [("Publications", "")], img="bibliotheque-lecteur.webp", label="Publications · N° 01", actions=False) + f"""
<section class="dark shelf-sec" aria-labelledby="shelf-t"><div class="wrap">
  <div class="shelf-head"><p class="label" style="color:var(--mineral)">Bibliothèque</p><h2 id="shelf-t" data-split>Les publications <em>du cabinet</em></h2>
    <p class="shelf-hint">Survolez un ouvrage pour le tirer du rayon, cliquez pour l'ouvrir.</p></div>
  <div class="shelf-stage"></div>
  <p class="shelf-card" aria-live="polite"><span class="label"></span><b></b><a class="btn-line" href="#publications">Lire {ARR}</a></p>
</div></section>
<section class="doc" id="publications" style="padding-top:clamp(3rem,6vw,5rem)"><div class="wrap">
  <div class="mag-grid">
    <div class="mag-feat">{art_card(feat)}</div>
    <div class="mag-side"><p class="label">Sélection</p>{art_card(ARTICLES[0], pic=False)}{art_card(ARTICLES[1], pic=False)}</div>
  </div>
  <div class="blog-tools" style="margin-top:clamp(3rem,6vw,5rem)">
    <div class="search"><label for="blog-q">Rechercher une publication</label><input id="blog-q" type="search" placeholder="garde à vue, extradition, prescription…" autocomplete="off"></div>
    <div class="cats" role="group" aria-label="Catégories">{cats}</div>
  </div>
  <div class="blog-grid">{art_card(feat)}{grid}</div>
  <p class="blog-empty" hidden>Aucune publication ne correspond à votre recherche.</p>
  <p class="small muted" style="margin-top:3rem;max-width:62ch">Ligne éditoriale prévue : que risque-t-on, comment se déroule la procédure, quels délais de prescription, quels recours, comment se défendre. Chaque article renverra vers l'expertise concernée et vers la prise de contact.</p>
</div></section>""" + cta_band("Une question sur <em>votre procédure</em>&nbsp;?")


def article_body():
    m = re.search(r'<article class="prose">(.*?)</article>', GUIDE["body"], re.S)
    prose = fix_img(m.group(1)).replace("{{FAQ}}", "")
    prose = prose.replace("{{{{ARROW}}}}", "").replace("{{ARROW}}", "")
    ids = re.findall(r'<h2 id="([^"]+)"[^>]*>(.*?)</h2>', prose)
    toc = "".join(f'<li><a href="#{a}">{re.sub("<[^>]+>", "", b)}</a></li>' for a, b in ids) + '<li><a href="#faq">Questions fréquentes</a></li>'
    faq = '<h2 id="faq">Questions fréquentes</h2><div class="faq">' + "".join(f"<details><summary>{q}</summary><div><p>{a}</p></div></details>" for q, a in GUIDE["faq"]) + "</div>"
    reads = "".join(art_card(a, pic=False) for a in [x for x in ARTICLES if x[2] == "peines"][:1] + ARTICLES[:2])
    return page_head("Aménagement de peine : <em>conditions, procédure et délais</em>",
                     "Ce guide présente les principales mesures d'<strong>aménagement de peine</strong>, les conditions prévues par le Code de procédure pénale et la manière de préparer une demande devant le juge de l'application des peines.",
                     [("Publications", "ressources"), ("Aménagement de peine", "")], img="notes-carnet.webp", label="Guide · Exécution des peines · 6 min",
                     meta=[("Auteur", "Me Charles Culioli-Paoli"), ("Mise à jour", "Novembre 2026"), ("Expertise", '<a href="avocat-amenagement-de-peine.html" style="text-decoration:underline">Aménagement de peine</a>')], actions=False) + f"""
<div class="read-progress" aria-hidden="true"><i></i></div>
<div class="wrap article">
  <nav class="toc" aria-label="Sommaire"><p class="label muted">Sommaire</p><ol>{toc}</ol></nav>
  <article class="prose">{prose}{faq}
    <div class="author"><img src="assets/img/charles-portrait.webp" alt="" width="400" height="400" loading="lazy"><div><b>Me Charles Culioli-Paoli</b><p>Avocat pénaliste au Barreau de Paris{T}. LL.M. de Harvard Law School, Master de Sciences Po. Intervient en aménagement de peine à Paris et en Essonne.</p><p style="margin-top:.8rem"><a href="contact.html">Prendre rendez-vous</a></p></div></div>
  </article>
</div>
<section class="doc" style="padding-top:0"><div class="wrap"><section class="chap chap--wide"><span class="chap-num">+</span><div class="chap-head" style="grid-column:3/13"><span class="label">Publications</span><h2 data-split>À lire <em>ensuite</em></h2></div><div class="chap-body"><div class="reads">{reads}</div></div></section></div></section>""" + cta_band()


# ----------------------------------------------------------------------------- Honoraires, contact, mentions
def honoraires_body():
    m = re.search(r'<div class="sec-main prose">(.*?)</div>\s*</div></section>', HONORAIRES["body"], re.S)
    prose = m.group(1) if m else ""
    return page_head("Des honoraires <em>clairs et convenus par écrit</em>",
                     "La loi impose une <strong>convention d'honoraires</strong> écrite entre l'avocat et son client. Elle précise le montant ou le mode de calcul des honoraires avant toute intervention.",
                     [("Honoraires", "")], img="signature-document.webp", label="Honoraires",
                     meta=[("Premier rendez-vous", "Modalités à préciser" + T), ("Taux horaire indicatif", "À préciser" + T), ("Paiement", "Échelonnement possible" + T)]) + f"""
<section class="doc"><div class="wrap"><section class="chap"><span class="chap-num">I.</span><div class="chap-head"><span class="label">Principes</span><h2 data-split>Comment sont fixés <em>les honoraires</em></h2></div>
<div class="chap-body prose">{prose}</div></section></div></section>""" + cta_band("Obtenir une <em>estimation</em>")


DOM_CHIPS = "".join(f'<label class="chip"><input type="radio" name="domaine" value="{v}"><span>{v}</span></label>'
                    for v in [x["nav"] for x in EXPERTISES] + ["Je ne sais pas"])


def contact_body():
    return page_head("Écrire <em>au cabinet</em>",
                     "Pour une situation urgente, utilisez la <strong>ligne d'urgence pénale</strong>. Pour toute autre demande, décrivez brièvement votre situation : le cabinet vous répond pour organiser un premier entretien.",
                     [("Contact", "")], img="paris-toits-eiffel.webp", label="Contact", actions=False,
                     meta=[("Cabinet", SITE["address"] + T), ("Téléphone", SITE["tel_display"] + '<span class="todo">provisoire</span>'), ("E-mail", EMAIL + EMAIL_T)]) + f"""
<section class="doc"><div class="wrap">
  <section class="chap chap--wide"><span class="chap-num">I.</span><div class="chap-head" style="grid-column:3/13"><span class="label">Formulaire</span><h2 data-split>Exposer <em>votre situation</em></h2></div>
  <div class="chap-body">
    <form id="contact-form" class="form conv" novalidate>
      <div class="conv-top" aria-hidden="true"><span class="conv-count"><b>01</b> / 05</span><span class="conv-bar"><i></i></span></div>
      <fieldset class="step" data-step="profil"><legend><span class="q-n">01</span>Vous êtes…</legend>
        <div class="chips"><label class="chip"><input type="radio" name="profil" value="Personne mise en cause"><span>Personne mise en cause</span></label><label class="chip"><input type="radio" name="profil" value="Victime"><span>Victime</span></label><label class="chip"><input type="radio" name="profil" value="Proche d'une personne concernée"><span>Proche d'une personne concernée</span></label><label class="chip"><input type="radio" name="profil" value="Entreprise ou dirigeant"><span>Entreprise ou dirigeant</span></label></div><span class="err" aria-live="polite"></span></fieldset>
      <fieldset class="step" data-step="objet"><legend><span class="q-n">02</span>Quelle est votre demande ?</legend>
        <div class="chips"><label class="chip"><input type="radio" name="objet" value="Premier rendez-vous"><span>Premier rendez-vous</span></label><label class="chip"><input type="radio" name="objet" value="Convocation reçue"><span>Convocation reçue</span></label><label class="chip"><input type="radio" name="objet" value="Proche détenu"><span>Proche détenu</span></label><label class="chip"><input type="radio" name="objet" value="Dossier en cours"><span>Dossier en cours</span></label><label class="chip"><input type="radio" name="objet" value="Autre demande"><span>Autre demande</span></label></div><span class="err" aria-live="polite"></span></fieldset>
      <fieldset class="step" data-step="domaine"><legend><span class="q-n">03</span>Quel domaine est concerné ?</legend>
        <div class="chips">{DOM_CHIPS}</div><span class="err" aria-live="polite"></span></fieldset>
      <fieldset class="step" data-step="message"><legend><span class="q-n">04</span>Décrivez votre situation</legend>
        <div class="field"><label for="message">En quelques lignes</label><textarea id="message" name="message" required aria-describedby="msg-help"></textarea><span class="help" id="msg-help">Nature de la procédure, juridiction, échéance éventuelle. Ne joignez aucune pièce.</span><span class="err" aria-live="polite"></span></div></fieldset>
      <fieldset class="step" data-step="coord"><legend><span class="q-n">05</span>Comment vous recontacter ?</legend>
        <div class="conv-grid">
          <div class="field"><label for="nom">Nom et prénom</label><input id="nom" name="nom" autocomplete="name" required><span class="err" aria-live="polite"></span></div>
          <div class="field"><label for="email">Adresse email</label><input id="email" name="email" type="email" autocomplete="email" required><span class="err" aria-live="polite"></span></div>
          <div class="field"><label for="tel">Téléphone</label><input id="tel" name="tel" type="tel" autocomplete="tel" inputmode="tel" required><span class="err" aria-live="polite"></span></div>
        </div>
        <p class="confid"><b>Confidentialité.</b> Ce formulaire sert uniquement à une première prise de contact. Les informations détaillées et les documents sensibles seront échangés directement avec l'avocat, dans un cadre couvert par le secret professionnel.</p>
        <label class="check"><input type="checkbox" id="rgpd" name="rgpd"> <span>J'accepte que mes données soient utilisées pour être recontacté par le cabinet. Elles ne sont jamais transmises à des tiers. <a href="mentions-legales.html#donnees" style="text-decoration:underline">Politique de confidentialité</a></span></label><span class="err" id="rgpd-err" aria-live="polite"></span>
        <button class="btn-fill conv-send" type="submit" data-cursor="Envoyer">Envoyer la demande</button></fieldset>
      <div class="conv-nav"><button type="button" class="btn-line conv-prev">Retour</button><button type="button" class="btn-fill conv-next">Continuer</button></div>
    </form>
    <div class="form-success" id="form-success" tabindex="-1" hidden><p class="label">Maquette</p><h2 style="font-size:2rem;margin-top:.6rem">Demande prête à être envoyée</h2><p>Dans la maquette, aucune donnée n'est transmise. Sur le site final, le cabinet confirmera la réception par email.</p></div>
  </div></section>
  <section class="chap"><span class="chap-num">II.</span><div class="chap-head"><span class="label">Informations pratiques</span><h2 data-split>Où <em>nous trouver</em></h2></div>
    <div class="chap-body"><dl class="kv">
      <div><dt>Cabinet</dt><dd>{SITE["address"]}{T}</dd></div><div><dt>Bureau secondaire</dt><dd>Massy, Essonne{T}</dd></div>
      <div><dt>Rendez-vous</dt><dd>Au cabinet ou en visioconférence</dd></div><div><dt>Langues</dt><dd>Français, anglais, espagnol, arabe, corse</dd></div>
      <div><dt>Interventions</dt><dd><a href="interventions.html" style="text-decoration:underline">Paris et villes de l'Essonne</a></dd></div><div><dt>Urgence pénale</dt><dd><button class="urg" type="button" data-urgence style="padding:0"><i></i>Afficher le numéro</button></dd></div>
      <div><dt>WhatsApp</dt><dd><a href="{SITE["whatsapp"]}" target="_blank" rel="noopener" style="text-decoration:underline">Écrire sur WhatsApp</a></dd></div><div><dt>E-mail</dt><dd>{EMAIL}{EMAIL_T}</dd></div>
    </dl></div></section>
</div></section>"""


def mentions_body():
    m = re.search(r'<div class="prose">(.*)</div></div></section>', MENTIONS["body"], re.S)
    prose = m.group(1) if m else ""
    return page_head("Mentions <em>légales</em>", "Éditeur, hébergement, données personnelles et cookies.", [("Mentions légales", "")], actions=False) + f"""
<section class="doc"><div class="wrap"><section class="chap chap--wide"><span class="chap-num">§</span><div class="chap-head" style="grid-column:3/13"><span class="label">Informations</span><h2>Cadre <em>légal</em></h2></div><div class="chap-body prose">{prose}<p>E-mail de contact : {EMAIL}{EMAIL_T}</p></div></section></div></section>"""


def direction_body():
    return page_head("Direction artistique <em>Noir &amp; Cinabre</em>",
                     "Univers D, conçu de zéro : seules les informations du client ont été reprises des maquettes précédentes.", [("Direction artistique", "")], actions=False, label="Document de travail · non indexé") + """
<section class="doc"><div class="wrap">
<section class="chap"><span class="chap-num">I.</span><div class="chap-head"><span class="label">Idée</span><h2>Un dossier, <em>une voix</em></h2></div><div class="chap-body prose">
<p class="lede-l">Le site se lit comme une plaidoirie : une ouverture monumentale, un manifeste, puis les pièces du dossier, une à une.</p>
<p>Noir profond et papier ivoire, gris minéral pour les informations secondaires, un seul accent rouge cinabre : celui de l'urgence, des numéros de chapitre et des liens. Pas d'or, pas de dégradé, pas de carte générique. Photographies en noir et blanc neutre, portraits compris, avec un grain de papier discret.</p></div></section>
<section class="chap"><span class="chap-num">II.</span><div class="chap-head"><span class="label">Typographie</span><h2>EB Garamond <em>et</em> Hanken Grotesk</h2></div><div class="chap-body prose">
<p>EB Garamond, un Garamond d'édition, pour les titres et les italiques ; Hanken Grotesk, une linéale sobre, pour le texte, la navigation et l'interface. Le nom de l'avocat est composé sur toute la largeur de l'écran à l'accueil.</p></div></section>
<section class="chap"><span class="chap-num">III.</span><div class="chap-head"><span class="label">Mouvement</span><h2>Lent, <em>précis</em>, utile</h2></div><div class="chap-body"><ol class="pts">
<li>Préchargement : initiales C·C–P, compteur relié au chargement réel des images, sortie en rideau.</li>
<li>Curseur : point cinabre et anneau à inertie, libellés contextuels (Découvrir, Lire, Écrire), effet magnétique sur les boutons ronds.</li>
<li>Défilement fluide (Lenis), titres révélés mot par mot, manifeste qui s'allume au défilement, images dévoilées par masque, parallaxe du portrait.</li>
<li>Expertises : liste interactive, image flottante qui suit le curseur, texte décalé et mis en italique au survol.</li>
<li>Territoires : défilement horizontal épinglé sur ordinateur, glissement natif sur mobile.</li>
<li>Menu plein écran ouvert en cercle depuis le bouton, aperçus photographiques au survol, et transitions de page en rideau.</li>
<li>Préférence « réduire les animations » respectée : tout le contenu reste visible sans mouvement.</li></ol></div></section>
<section class="chap"><span class="chap-num">IV.</span><div class="chap-head"><span class="label">Technique</span><h2>Statique, <em>prêt pour un CMS</em></h2></div><div class="chap-body prose">
<p>Pages HTML générées à partir de données structurées (expertises, publications, lieux, cabinet), avec GSAP, ScrollTrigger et Lenis. Les données et les gabarits sont prêts à être portés en Next.js avec un CMS headless : un type de contenu par expertise, publication, lieu et établissement. SEO : URL dédiées, titres et descriptions personnalisés, données structurées, fil d'Ariane, sitemap, maillage entre publications, expertises et contact.</p></div></section>
</div></section>"""


# ----------------------------------------------------------------------------- Rendu
BODIES = {
    "index": home_body, "charles-culioli-paoli-avocat": cabinet_body, "expertises": expertises_hub, "interventions": lieux_body,
    "etablissements-penitentiaires": etab_body, "ressources": blog_body, "guide-amenagement-de-peine": article_body,
    "honoraires": honoraires_body, "contact": contact_body, "mentions-legales": mentions_body,
}
ACTIVE = {"index": "index", "charles-culioli-paoli-avocat": "charles-culioli-paoli-avocat", "expertises": "expertises", "ressources": "ressources",
          "guide-amenagement-de-peine": "ressources", "honoraires": "honoraires", "contact": "contact", "interventions": "interventions",
          "etablissements-penitentiaires": "interventions", "avocat-penaliste-essonne": "interventions", "avocat-centre-penitentiaire-fleury-merogis": "interventions"}


def jsonld(p):
    data = json.loads(L.jsonld(p))
    for g in data["@graph"]:
        if "areaServed" in g and isinstance(g["areaServed"], list):
            g["areaServed"] = ["Paris", "Essonne"]
        if g.get("@type") == "Person":
            g["image"] = SITE["url"] + "/assets/img/charles-portrait.webp"
        if isinstance(g.get("@type"), list):
            g["image"] = SITE["url"] + "/assets/img/charles-tribunal.webp"
            g["email"] = EMAIL
    return json.dumps(data, ensure_ascii=False, indent=1)


def pieces(body):
    """Numérotation éditoriale : chaque chapitre devient une pièce du dossier."""
    n = [0]
    def num(m):
        n[0] += 1
        return f'<span class="chap-num"><span class="piece-k">Pièce</span>{n[0]:02d}</span>'
    return re.sub(r'<span class="chap-num">[^<]*</span>', num, body)


def render(p, body):
    s = SITE
    robots = "noindex, nofollow" if p.get("noindex") else "index, follow, max-image-preview:large"
    og = s["url"] + "/assets/img/" + IMG.get(p["slug"], "charles-tribunal.webp")
    return f"""<!doctype html>
<html lang="fr" class="curtain-in">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(p["title"])}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="{E(p["desc"])}">
<meta name="robots" content="{robots}">
<link rel="canonical" href="{L.prod(p["slug"])}">
<meta property="og:type" content="{"article" if p.get("schema") == "Article" else "website"}">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Charles Culioli-Paoli, avocat">
<meta property="og:title" content="{E(p["title"])}">
<meta property="og:description" content="{E(p["desc"])}">
<meta property="og:url" content="{L.prod(p["slug"])}">
<meta property="og:image" content="{og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0B0B0B">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Hanken+Grotesk:wght@300..600&display=swap">
<link rel="icon" href="{FAVICON}">
<link rel="stylesheet" href="assets/site.css">
<script>try{{if(sessionStorage.getItem("ccp-visited")&&!sessionStorage.getItem("ccp-curtain"))document.documentElement.classList.remove("curtain-in")}}catch(e){{}}</script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer></script>
<script src="https://unpkg.com/lenis@1.1.13/dist/lenis.min.js" defer></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" defer></script>
<script type="application/ld+json">
{jsonld(p)}
</script>
</head>
<body>
{chrome_top(ACTIVE.get(p["slug"], "expertises" if p.get("group") in ("expertise", "procedure") else ""))}
<main id="contenu" data-slug="{p["slug"]}" data-page-title="{E(SHORT.get(p["slug"], p.get("nav", "")))}">
{L.local_links(body)}
</main>
{chrome_bottom()}
<script src="assets/site.js" defer></script>
</body>
</html>
"""


def seo_plan_body(pages):
    rows = "".join(
        f'<tr><th scope="row">{E(p["nav"])}<br><span class="muted small">/{"" if p["slug"] == "index" else p["slug"] + "/"}</span></th>'
        f'<td>{E(p["kw"])}</td><td>{E(p["title"])} <span class="muted small">({len(p["title"])})</span></td><td>{E(p["desc"])} <span class="muted small">({len(p["desc"])})</span></td></tr>'
        for p in pages if not p.get("noindex"))
    return page_head("Plan <em>SEO</em>", "Mot-clé principal, title et meta description de chaque page indexable.", [("Plan SEO", "")], actions=False) + f"""
<section class="doc"><div class="wrap"><div class="table-wrap"><table><thead><tr><th>Page</th><th>Mot-clé</th><th>Title</th><th>Meta description</th></tr></thead><tbody>{rows}</tbody></table></div></div></section>"""


def slugify(t):
    import unicodedata
    t = unicodedata.normalize("NFD", html.unescape(re.sub("<[^>]+>", " ", t))).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:48].strip("-")


def txt(t):
    return re.sub(r"\s+", " ", html.unescape(re.sub("<[^>]+>", " ", re.sub(r"</?sup>", "", t)))).replace(" ,", ",").replace(" .", ".").strip()


def anchors(body):
    """Ancres stables sur les h2 et les questions, pour que la recherche mène au bon passage."""
    used = set(re.findall(r'id="([^"]+)"', body))
    def uid(base):
        k, i = base or "section", 2
        while k in used:
            k = f"{base}-{i}"; i += 1
        used.add(k); return k
    body = re.sub(r"<h2(?![^>]*\bid=)([^>]*)>(.*?)</h2>", lambda m: f'<h2 id="{uid(slugify(m.group(2)))}"{m.group(1)}>{m.group(2)}</h2>', body, flags=re.S)
    body = re.sub(r"<details(?![^>]*\bid=)([^>]*)><summary>(.*?)</summary>", lambda m: f'<details id="{uid("q-" + slugify(m.group(2)))}"{m.group(1)}><summary>{m.group(2)}</summary>', body, flags=re.S)
    return body


LIEUX = {"interventions", "etablissements-penitentiaires", "avocat-penaliste-paris", "avocat-penaliste-essonne", "avocat-centre-penitentiaire-fleury-merogis"}


def search_index(pages):
    idx, seen = [], set()
    from collections import Counter
    cnt = Counter(txt(t) for p, body in pages for t in set(re.findall(r"<h2[^>]*>(.*?)</h2>", body, re.S)))
    generic = {t for t, n in cnt.items() if n >= 3} | {"Vos questions", "Questions fréquentes", "À lire ensuite", "Pour aller plus loin"}
    def add(g, t, d, u, k=""):
        if (t, u) in seen or not t: return
        seen.add((t, u)); idx.append({"g": g, "t": t, "d": d[:150], "u": u, "k": k})
    for p, body in pages:
        slug, href = p["slug"], h(p["slug"])
        name = txt(SHORT.get(slug, p.get("nav", "")))
        g = "Lieux" if slug in LIEUX else "Expertises" if p.get("group") in ("expertise", "procedure") else "Publications" if slug == "guide-amenagement-de-peine" else "Pages"
        add(g, name, p["desc"], href, p.get("kw", ""))
        for m in re.finditer(r'<h2 id="([^"]+)"[^>]*>(.*?)</h2>', body, re.S):
            t = txt(m.group(2))
            if t and t.lower() != name.lower() and t not in generic and not t.endswith("?"):
                end = body.find("<h2", m.end()); chunk = body[m.end():(end if end > 0 else m.end() + 1600)][:1600]
                nxt = re.search(r'<p(?![^>]*class="[^"]*(?:label|hint|note|card|ctrl|links))[^>]*>(.*?)</p>', chunk, re.S)
                add("Dans les pages", t, name + (" · " + txt(nxt.group(1)) if nxt else ""), f"{href}#{m.group(1)}")
        for m in re.finditer(r'<details id="([^"]+)"[^>]*><summary>(.*?)</summary>\s*<div>(.*?)</div>', body, re.S):
            add("Questions", txt(m.group(2)), txt(m.group(3)), f"{href}#{m.group(1)}", name)
        if slug == "ressources":
            for m in re.finditer(r'<a class="art[^"]*" href="([^"]+)"[^>]*>(?:(?!</a>).)*?<span class="label">(.*?)</span>(?:(?!</a>).)*?<h3[^>]*>(.*?)</h3>\s*<p>(.*?)</p>', body, re.S):
                if m.group(1).endswith(".html"):
                    add("Publications", txt(m.group(3)), txt(m.group(2)) + " · " + txt(m.group(4)), m.group(1))
    return idx


def inject_search(idx):
    js = os.path.join(ROOT, "assets", "site.js")
    src = open(js, encoding="utf-8").read()
    data = json.dumps(idx, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    src2 = re.sub(r"/\*@SEARCH\*/.*?/\*@\*/", lambda m: "/*@SEARCH*/" + data + "/*@*/", src, count=1, flags=re.S)
    if src2 != src:
        open(js, "w", encoding="utf-8").write(src2)


def main():
    out, bodies = [], []
    for p in PAGES:
        slug = p["slug"]
        if slug in BODIES:
            body = BODIES[slug]()
        elif p.get("sections"):
            body = expertise_page(p)
        else:
            continue
        body = anchors(body)
        open(os.path.join(ROOT, h(slug)), "w", encoding="utf-8").write(render(p, body))
        out.append(p)
        if not p.get("noindex"):
            bodies.append((p, body))
    extra = [({"slug": "direction-artistique", "nav": "Direction artistique", "title": "Direction artistique | Univers Signature", "desc": "Document de travail.", "noindex": True}, direction_body()),
             ({"slug": "plan-seo", "nav": "Plan SEO", "title": "Plan SEO | Univers Signature", "desc": "Document de travail.", "noindex": True}, seo_plan_body(PAGES))]
    for p, body in extra:
        open(os.path.join(ROOT, h(p["slug"])), "w", encoding="utf-8").write(render(p, body))
    urls = "".join(f"<url><loc>{L.prod(p['slug'])}</loc><lastmod>{TODAY}</lastmod></url>\n" for p in out if not p.get("noindex"))
    open(os.path.join(ROOT, "sitemap.xml"), "w").write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n')
    open(os.path.join(ROOT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE['url']}/sitemap.xml\n")
    idx = search_index(bodies)
    inject_search(idx)
    print(len(out) + len(extra), "pages écrites,", len(idx), "entrées de recherche")


if __name__ == "__main__":
    main()
