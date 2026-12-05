#!/usr/bin/env python3
"""Culioli-Paoli · Univers E « Maison ».

Version comparative de l'univers D : mêmes contenus, mêmes données SEO,
mise en forme reprise de zéro dans l'esprit des grands cabinets et des agences
d'architecture. Peu de texte sur l'accueil, deux scènes 3D (péristyle, plaque
de laiton), le reste en typographie et en photographie.

Les contenus sont importés depuis ../culioli-paoli-signature (source unique).
"""
import datetime
import html
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SIG = os.path.join(os.path.dirname(HERE), "culioli-paoli-signature")
sys.path.insert(0, SIG)
import build as B  # noqa: E402

L, SITE, E, T, ARR = B.L, B.SITE, B.E, B.T, B.ARR
EMAIL, EMAIL_T, h = B.EMAIL, B.EMAIL_T, B.h
EXPERTISES, DETAILS, IMG, ARTICLES, METHOD = B.EXPERTISES, B.DETAILS, B.IMG, B.ARTICLES, B.METHOD
ARR = '<span class="arr" aria-hidden="true"></span>'
ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"]

NAV = [("charles-culioli-paoli-avocat", "Le cabinet"), ("expertises", "Expertises"), ("interventions", "Lieux"),
       ("honoraires", "Honoraires"), ("contact", "Contact")]


# ----------------------------------------------------------------------------- Chrome
def wordmark(cls=""):
    return (f'<span class="wm {cls}"><span class="wm-n">Culioli<span class="wm-h">-</span>Paoli</span>'
            f'<span class="wm-s">Avocat à la Cour</span></span>')


def chrome_top(active):
    links = "".join(f'<li><a href="{h(s)}"{" aria-current=\"page\"" if s == active else ""}>{l}</a></li>' for s, l in NAV)
    mlinks = "".join(f'<li><a href="{h(s)}"><span>{ROMAN[i]}</span>{l}</a></li>' for i, (s, l) in enumerate(NAV))
    return f"""<a class="skip" href="#contenu">Aller au contenu</a>
<div class="veil" aria-hidden="true"></div>
<div class="mock-flag"><b>Univers E · Maison</b><span class="mf-l"> · maquette comparative, contenus soumis à la validation de Me Culioli-Paoli</span></div>
<header class="hd">
  <div class="hd-in">
    <a class="hd-logo" href="index.html" aria-label="Culioli-Paoli, avocat, accueil">{wordmark()}</a>
    <nav class="hd-nav" aria-label="Navigation principale"><ul>{links}</ul></nav>
    <div class="hd-r">
      <button class="hd-urg" type="button" data-urgence aria-haspopup="dialog"><i></i>Urgence pénale</button>
      <button class="hd-menu" type="button" aria-expanded="false" aria-controls="mnav"><span>Menu</span><b aria-hidden="true"><i></i><i></i></b></button>
    </div>
  </div>
</header>
<nav class="mnav" id="mnav" aria-label="Menu" hidden>
  <ul>{mlinks}</ul>
  <p class="mnav-f">{SITE["address"]}{T}<br><button type="button" class="hd-urg" data-urgence><i></i>Urgence pénale</button></p>
</nav>"""


def chrome_bottom():
    s = SITE
    exp = "".join(f'<li><a href="{h(x["slug"])}">{x["nav"]}</a></li>' for x in EXPERTISES)
    return f"""<footer class="ft">
  <div class="wrap">
    <div class="ft-top">
      <a class="ft-logo" href="index.html">{wordmark("wm--l")}</a>
      <p class="ft-addr">{s["address"]}{T}<br>Sur rendez-vous, au cabinet ou en visioconférence</p>
    </div>
    <div class="ft-grid">
      <div><h2>Cabinet</h2><ul><li><a href="charles-culioli-paoli-avocat.html">Me Charles Culioli-Paoli</a></li><li><a href="honoraires.html">Honoraires</a></li><li><a href="contact.html">Contact</a></li></ul></div>
      <div><h2>Expertises</h2><ul>{exp}<li><a href="avocat-garde-a-vue-paris.html">Garde à vue</a></li></ul></div>
      <div><h2>Lieux</h2><ul><li><a href="avocat-penaliste-paris.html">Paris</a></li><li><a href="avocat-penaliste-essonne.html">Essonne</a></li><li><a href="etablissements-penitentiaires.html">Établissements pénitentiaires</a></li><li><a href="avocat-centre-penitentiaire-fleury-merogis.html">Fleury-Mérogis</a></li></ul></div>
      <div><h2>Joindre</h2><ul><li>{EMAIL}{EMAIL_T}</li><li><button class="hd-urg" type="button" data-urgence><i></i>Urgence pénale</button></li><li><a href="{s["whatsapp"]}" target="_blank" rel="noopener">WhatsApp</a></li></ul></div>
    </div>
    <div class="ft-end"><span>© {datetime.date.today().year} Charles Culioli-Paoli, avocat au Barreau de Paris{T}. Informations générales ne constituant pas une consultation juridique.</span>
      <span><a href="mentions-legales.html">Mentions légales</a><a href="mentions-legales.html#donnees">Confidentialité</a></span></div>
  </div>
</footer>
<dialog class="urg-dlg" id="urgence" aria-labelledby="urg-t">
  <button class="urg-x" type="button" data-urg-close aria-label="Fermer"><i></i><i></i></button>
  <p class="lab">Urgence pénale{T}</p>
  <h2 id="urg-t">Garde à vue, perquisition, <em>déferrement</em></h2>
  <p>Une personne placée en garde à vue peut demander l'assistance d'un avocat dès le début de la mesure (article 63-3-1 du Code de procédure pénale). Communiquez aux enquêteurs le nom de Me Charles Culioli-Paoli, ou appelez le cabinet.</p>
  <p class="urg-tel"><a href="tel:{s["tel"]}">{s["tel_display"]}</a><span class="todo">numéro provisoire</span></p>
  <p><a class="lk" href="{s["whatsapp"]}" target="_blank" rel="noopener">Écrire sur WhatsApp {ARR}</a></p>
</dialog>"""


# ----------------------------------------------------------------------------- Composants réutilisés par les pages intérieures
def page_head(title_html, intro, crumbs_items, img=None, meta=None, actions=True, label=None):
    m = ""
    if meta:
        m = '<dl class="ph-meta" data-rv>' + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in meta) + "</dl>"
    act = ('<p class="ph-act" data-rv><a class="lk" href="contact.html">Prendre rendez-vous ' + ARR + '</a>'
           '<button class="hd-urg" type="button" data-urgence><i></i>Urgence pénale</button></p>') if actions else ""
    lab = f'<p class="lab" data-rv>{label}</p>' if label else ""
    pic = (f'<figure class="ph-band" data-band><img src="assets/img/{img}" alt="" width="1600" height="1000" fetchpriority="high"></figure>') if img else ""
    return f"""<section class="ph"><div class="wrap">
  {B.crumbs(crumbs_items)}
  <div class="ph-grid">
    <div class="ph-l">{lab}<h1 data-lines>{title_html}</h1></div>
    <div class="ph-r"><p class="ph-intro" data-rv>{intro}</p>{act}</div>
  </div>{m}
</div></section>{pic}"""


def cta_band(title="Parlons de <em>votre dossier</em>"):
    return f"""<section class="cta"><div class="wrap cta-in">
  <h2 data-lines>{title}</h2>
  <p class="cta-r"><a class="lk lk--l" href="contact.html">Prendre rendez-vous {ARR}</a><button class="hd-urg" type="button" data-urgence><i></i>Urgence pénale</button></p>
</div></section>"""


def method_list():
    li = "".join(f'<li data-rv><span class="n">{i:02d}</span><b>{a}</b><span>{b}</span></li>' for i, (a, b) in enumerate(METHOD, 1))
    return f'<ol class="method">{li}</ol>'


def hours_simple():
    li = "".join(f'<li data-rv><span class="t">{k}</span><div><h3>{t}</h3><p>{d}</p><span class="ref">{r}</span></div></li>' for k, t, d, r in B.HOURS)
    return f"""<section class="sec sec--tight" aria-labelledby="hours-t"><div class="wrap two">
  <div class="two-l"><p class="lab">Garde à vue · repères</p><h2 id="hours-t" data-lines>Les heures <em>qui comptent</em></h2>
    <p class="note">Repères généraux issus du Code de procédure pénale, hors régimes dérogatoires. Formulation à valider par le cabinet.</p></div>
  <ol class="hours">{li}</ol>
</div></section>"""


def index_list(gav=False, tag="h3"):
    items = [(x["slug"], x["nav"], re.sub("<[^>]+>", "", DETAILS[x["slug"]]["intro"]), DETAILS[x["slug"]]["juri"]) for x in EXPERTISES]
    if gav:
        items.append(("avocat-garde-a-vue-paris", "Garde à vue", "Les droits de la personne gardée à vue et le rôle de l'avocat dès la première heure.", "Commissariats et brigades de Paris et de l'Essonne"))
    rows = "".join(
        f'<li><a href="{h(s)}"><span class="ix-n">{ROMAN[k]}</span>'
        f'<{tag} class="ix-t">{n}</{tag}><span class="ix-d">{re.sub("<[^>]+>", "", j)}</span><span class="ix-a">{ARR}</span></a></li>'
        for k, (s, n, d, j) in enumerate(items))
    return f'<div class="ix ix--plain"><ol class="ix-list">{rows}</ol></div>'


def wheel_section(gav=False, head_tag="h2", dark=True):
    return f"""<section class="sec" aria-labelledby="wheel-t"><div class="wrap">
  <div class="sec-h"><p class="lab">Expertises</p><{head_tag} id="wheel-t" data-lines>Le droit pénal, <em>sous tous ses angles</em></{head_tag}></div>
  {index_list(gav, "h3")}
</div></section>"""


# Remplacements dans le module de contenu : les pages intérieures gardent leur texte, pas leurs effets.
B.page_head = page_head
B.cta_band = cta_band
B.cube_method = method_list
B.hours_section = hours_simple
_map3d = B.map3d_section


def map3d_maison(zone=None):
    m = _map3d(zone)
    for a, b in (('class="label"', 'class="lab"'), ('btn-line', 'lk'), ('data-split', 'data-lines')):
        m = m.replace(a, b)
    return m


B.map3d_section = map3d_maison
B.wheel_section = wheel_section


# ----------------------------------------------------------------------------- Accueil
def tour_cards():
    """Cartels des expertises, accrochés aux colonnes pendant la traversée du péristyle."""
    out = ""
    for k, x in enumerate(EXPERTISES):
        j = re.sub("<[^>]+>", "", DETAILS[x["slug"]]["juri"])
        out += (f'<a class="hx-card" href="{h(x["slug"])}" data-k="{k}" data-side="{-1 if k % 2 == 0 else 1}">'
                f'<span class="hx-card-n">{ROMAN[k]}</span><span class="hx-card-t">{x["nav"]}</span>'
                f'<span class="hx-card-d">{j}</span><span class="hx-card-a">Découvrir {ARR}</span></a>')
    return out


PARCOURS = [("LL.M., Harvard Law School", "Cambridge, Massachusetts"),
            ("Master en droit, École de droit de Sciences Po", "Paris"),
            ("Fedida &amp; Associés, Schapira Associés", "Cabinets de défense pénale, Paris"),
            ("Parquet de Paris", "Ministère public"),
            ("Barreau de Paris", "Prestation de serment en 2025")]


def home_form():
    prof = "".join(f'<label class="chip"><input type="radio" name="profil" value="{v}"><span>{v}</span></label>'
                   for v in ("Personne mise en cause", "Victime", "Proche d'une personne concernée", "Entreprise ou dirigeant"))
    return f"""<form id="contact-form" class="form hf" novalidate>
      <fieldset><legend>Vous êtes</legend><div class="chips">{prof}</div></fieldset>
      <fieldset><legend>Domaine concerné</legend><div class="chips">{B.DOM_CHIPS}</div></fieldset>
      <div class="field"><label for="message">Votre situation, en quelques lignes</label><textarea id="message" name="message" rows="4" required aria-describedby="msg-help"></textarea><span class="help" id="msg-help">Nature de la procédure, juridiction, échéance éventuelle. Ne joignez aucune pièce.</span></div>
      <div class="hf-grid">
        <div class="field"><label for="nom">Nom et prénom</label><input id="nom" name="nom" autocomplete="name" required></div>
        <div class="field"><label for="email">Adresse email</label><input id="email" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="tel">Téléphone</label><input id="tel" name="tel" type="tel" autocomplete="tel" inputmode="tel" required></div>
      </div>
      <label class="check"><input type="checkbox" id="rgpd" name="rgpd"> <span>J'accepte que mes données soient utilisées pour être recontacté par le cabinet. Elles ne sont jamais transmises à des tiers. <a href="mentions-legales.html#donnees">Politique de confidentialité</a></span></label>
      <span class="err" id="rgpd-err" aria-live="polite"></span>
      <button class="hf-send" type="submit">Envoyer la demande {ARR}</button>
    </form>
    <div class="form-success" id="form-success" tabindex="-1" hidden><p class="lab">Maquette</p><h3>Demande prête à être envoyée</h3><p>Dans la maquette, aucune donnée n'est transmise. Sur le site final, le cabinet confirmera la réception par email.</p></div>"""


def home_body():
    parc = "".join(f'<li data-rv><b>{a}</b><span>{b}{T}</span></li>' for a, b in PARCOURS)
    return f"""
<section class="hx" aria-label="Présentation">
  <div class="hx-stage">
    <figure class="hx-fallback"><img src="assets/img/architecture-blanche.webp" alt="" width="1600" height="1000" fetchpriority="high"></figure>
    <div class="hx-gl" aria-hidden="true"></div>
    <div class="hx-copy wrap">
      <h1 class="hx-h1"><span class="hx-name" data-hx>Culioli<span class="wm-h">-</span>Paoli</span><span class="hx-sub" data-hx>Avocat pénaliste à Paris</span></h1>
      <p class="hx-txt" data-hx>Défense pénale des personnes et des entreprises, devant les juridictions de Paris et de l'Essonne.</p>
      <p class="hx-scroll" data-hx><i></i>Entrer</p>
    </div>
    <nav class="hx-cards" aria-label="Expertises du cabinet">{tour_cards()}</nav>
    <div class="hx-end wrap" aria-hidden="true">
      <p class="lab">À la barre</p>
      <p class="hx-end-t">Chaque dossier se prépare <em>pour l'audience.</em></p>
      <a class="lk" href="avocat-plaidoirie-penale.html" tabindex="-1">La plaidoirie {ARR}</a>
    </div>
    <div class="hx-prog" aria-hidden="true"><span>Péristyle</span><i><b></b></i><span>Salle d'audience</span></div>
  </div>
</section>

<section class="sec ix-sec" aria-labelledby="ix-t"><div class="wrap">
  <div class="sec-h"><p class="lab">Expertises</p><h2 id="ix-t" class="sr-only">Expertises du cabinet</h2></div>
  {index_list()}
</div></section>

<section class="sec who" aria-labelledby="who-t"><div class="wrap who-grid">
  <figure class="who-pic" data-who><img src="assets/img/charles-salle-pas-perdus.webp" alt="Me Charles Culioli-Paoli en robe dans la salle des pas perdus du tribunal judiciaire de Paris" width="1600" height="1200" loading="lazy"><figcaption>Tribunal judiciaire de Paris</figcaption></figure>
  <div class="who-txt">
    <p class="lab" data-rv><span class="lab-n">I</span>Le cabinet</p>
    <h2 id="who-t" data-lines>Me Charles <em>Culioli-Paoli</em></h2>
    <p class="who-lede" data-rv>Avocat pénaliste indépendant, il assiste les personnes mises en cause et les victimes, de l'enquête à l'exécution de la peine, et suit personnellement chaque dossier.</p>
    <ol class="who-list">{parc}</ol>
    <p class="who-lang" data-rv><span>Langues</span>Français, anglais, espagnol, arabe, corse{T}</p>
    <p data-rv><a class="lk" href="charles-culioli-paoli-avocat.html">Le parcours complet {ARR}</a></p>
  </div>
</div></section>

{map3d_maison().replace('<p class="lab">', '<p class="lab" data-rv><span class="lab-n">II</span>', 1)}

<section class="plq" id="rencontrer" aria-labelledby="plq-t"><div class="wrap plq-grid">
  <div class="plq-l">
    <p class="lab" data-rv><span class="lab-n">III</span>Nous rencontrer</p>
    <h2 id="plq-t" data-lines>{SITE["address"].replace(", ", ",<br>")}</h2>
    <p data-rv class="note">Adresse à confirmer. Rendez-vous au cabinet ou en visioconférence.</p>
    <div class="plq-stage"><div class="plq-gl" aria-hidden="true"></div>
      <div class="plq-flat" aria-hidden="true"><span>Charles Culioli-Paoli</span><small>Avocat à la Cour</small></div></div>
    <p class="plq-act" data-rv><button class="hd-urg" type="button" data-urgence><i></i>Urgence pénale</button><a class="lk" href="{SITE["whatsapp"]}" target="_blank" rel="noopener">WhatsApp {ARR}</a></p>
  </div>
  <div class="plq-form" data-rv>
    <p class="lab">Écrire au cabinet</p>
    {home_form()}
  </div>
</div></section>"""


def expertises_hub():
    return page_head("Sept expertises, <em>une seule exigence</em>",
                     "Le cabinet de <strong>Me Charles Culioli-Paoli</strong> intervient du premier acte d'enquête à l'exécution de la peine, pour les personnes mises en cause comme pour les victimes, à Paris et en Essonne.",
                     [("Expertises", "")], label="Expertises") + f"""
<section class="sec sec--tight"><div class="wrap">{index_list(True, "h2")}
  <p class="note" style="margin-top:3rem;max-width:60ch">Les domaines présentés sont des domaines d'activité dominante. Ils ne constituent pas des mentions de spécialisation délivrées par le Conseil national des barreaux.</p>
</div></section>""" + cta_band()


BODIES = dict(B.BODIES)
BODIES["index"] = home_body
BODIES["expertises"] = expertises_hub


# ----------------------------------------------------------------------------- Rendu
def render(p, body):
    robots = "noindex, nofollow" if p.get("noindex") else "index, follow, max-image-preview:large"
    og = SITE["url"] + "/assets/img/" + IMG.get(p["slug"], "charles-tribunal.webp")
    active = {"guide-amenagement-de-peine": "ressources", "etablissements-penitentiaires": "interventions", "avocat-penaliste-essonne": "interventions",
              "avocat-centre-penitentiaire-fleury-merogis": "interventions"}.get(p["slug"], p["slug"] if p["slug"] in dict(NAV) else ("expertises" if p.get("group") in ("expertise", "procedure") else ""))
    return f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(p["title"])}</title>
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
<meta name="theme-color" content="#ECE6DB">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Display&family=Libre+Caslon+Text:ital,wght@0,400;1,400&family=Hanken+Grotesk:wght@300..600&display=swap">
<link rel="icon" href="{B.FAVICON}">
<link rel="stylesheet" href="assets/site.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer></script>
<script src="https://unpkg.com/lenis@1.1.13/dist/lenis.min.js" defer></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" defer></script>
<script type="application/ld+json">
{B.jsonld(p)}
</script>
</head>
<body class="pg-{p["slug"]}">
{chrome_top(active)}
<main id="contenu" data-slug="{p["slug"]}">
{L.local_links(body)}
</main>
{chrome_bottom()}
<script src="assets/site.js" defer></script>
</body>
</html>
"""


def band_for(p, body):
    """Pages d'expertise et de lieu : une photographie pleine largeur sous l'en-tête."""
    img = IMG.get(p["slug"])
    if not img or 'class="ph-band"' in body:
        return body
    fig = f'<figure class="ph-band" data-band><img src="assets/img/{img}" alt="" width="1600" height="1000" loading="lazy"></figure>'
    return body.replace("</div></section>", "</div></section>" + fig, 1)


def main():
    n = 0
    for p in B.PAGES:
        slug = p["slug"]
        if slug in BODIES:
            body = BODIES[slug]()
        elif p.get("sections"):
            body = B.expertise_page(p) if p.get("group") in ("expertise", "procedure") else band_for(p, B.expertise_page(p))
        else:
            continue
        if p.get("group") in ("expertise", "procedure"):
            body = re.sub(r'<figure class="ph-band".*?</figure>', "", body, flags=re.S)
        body = B.anchors(body)
        open(os.path.join(HERE, h(slug)), "w", encoding="utf-8").write(render(p, body))
        n += 1
    print(n, "pages écrites")


if __name__ == "__main__":
    main()
