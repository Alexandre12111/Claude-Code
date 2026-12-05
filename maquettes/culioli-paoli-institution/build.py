#!/usr/bin/env python3
"""Culioli-Paoli · Univers F « Institution ».

Troisième proposition, reprise de zéro côté design, dans l'esprit des sites de grands
cabinets de contentieux : grande photographie d'ouverture, manifeste en quatre mots,
expertises en accordéon, fiche de l'avocat avec parcours détaillé en fenêtre, méthode,
carte des juridictions et formulaire de contact en pied de page.

Les contenus sont importés depuis ../culioli-paoli-signature (source unique).
"""
import datetime
import os
import json
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SIG = os.path.join(os.path.dirname(HERE), "culioli-paoli-signature")
sys.path.insert(0, SIG)
import build as B  # noqa: E402

L, SITE, E, T = B.L, B.SITE, B.E, B.T
EMAIL, EMAIL_T, h = B.EMAIL, B.EMAIL_T, B.h
EXPERTISES, DETAILS, IMG, METHOD = B.EXPERTISES, B.DETAILS, B.IMG, B.METHOD
ARR = '<span class="arr" aria-hidden="true"></span>'
PLUS = '<span class="pl" aria-hidden="true"><i></i><i></i></span>'

NAV = [("charles-culioli-paoli-avocat", "Le cabinet"), ("expertises", "Expertises"), ("interventions", "Juridictions"),
       ("honoraires", "Honoraires"), ("contact", "Contact")]

PARCOURS = [("Barreau de Paris", "Prestation de serment en 2025"),
            ("Fedida &amp; Associés, Schapira Associés", "Cabinets de défense pénale, Paris"),
            ("Parquet de Paris", "Ministère public"),
            ("LL.M., Harvard Law School", "Cambridge, Massachusetts"),
            ("Master en droit, École de droit de Sciences Po", "Paris")]

PILLARS = [("Indépendant", "Un avocat, un cabinet. Chaque dossier est suivi personnellement, de la première heure à la décision définitive."),
           ("Disponible", f"Garde à vue, perquisition, déferrement : une permanence est organisée pour les urgences pénales{T}."),
           ("Exigeant", "Lecture intégrale de la procédure, contrôle de chaque acte, préparation minutieuse de l'audience."),
           ("Discret", "Le secret professionnel couvre chaque échange. Les rendez-vous ont lieu au cabinet ou en visioconférence.")]


# ----------------------------------------------------------------------------- Logo (monogramme CCP fourni, vectorisé et allégé)
_LP = json.load(open(os.path.join(HERE, "logo_paths.json"), encoding="utf-8"))
VB_FULL, VB_MONO = "-70 -409.6 1112.9 558.2", "-70 -409.6 1112.9 479.6"
SPRITE = (f'<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false"><defs>'
          f'<mask id="ccp-m" maskUnits="userSpaceOnUse" x="-70" y="-409.6" width="1112.9" height="558.2"><rect x="-70" y="-409.6" width="1112.9" height="558.2" fill="#fff"/><rect x="-70" y="-198.2" width="1112.9" height="68.8" fill="#000"/></mask>'
          f'<symbol id="ccp-L" viewBox="{VB_FULL}"><path mask="url(#ccp-m)" d="{_LP["letters"]}"/></symbol>'
          f'<symbol id="ccp-N" viewBox="{VB_FULL}"><path d="{_LP["name"]}"/></symbol>'
          f'<symbol id="ccp-T" viewBox="{VB_FULL}"><g transform="{_LP["tag_tr"]}">' + "".join(f'<path d="{d}"/>' for d in _LP["tag"]) + '</g></symbol>'
          f'</defs></svg>')


def logo(cls="", tag=True, label=None):
    """Logo complet (lettres, nom en bande, mention) par empilement des symboles."""
    vb = VB_FULL if tag else VB_MONO
    aria = f'role="img" aria-label="{label}"' if label else 'aria-hidden="true"'
    t = '<use href="#ccp-T" class="lg-t" width="1112.9" height="558.2" x="-70" y="-409.6"/>' if tag else ""
    return (f'<svg class="lg {cls}" viewBox="{vb}" {aria} focusable="false">'
            f'<use href="#ccp-L" class="lg-l" width="1112.9" height="558.2" x="-70" y="-409.6"/>'
            f'<use href="#ccp-N" class="lg-n" width="1112.9" height="558.2" x="-70" y="-409.6"/>{t}</svg>')


def loader():
    return f"""<div class="ld" aria-hidden="true">
  <div class="ld-in">{logo("ld-logo")}<p class="ld-c"><span class="ld-n">0</span><i><b></b></i><span>Paris · Essonne</span></p></div>
  <div class="ld-cur"><i></i><i></i></div>
</div>"""


# ----------------------------------------------------------------------------- Chrome
def wordmark(cls=""):
    return (f'<span class="wm {cls}"><span class="wm-n">Culioli<span class="wm-h">-</span>Paoli</span>'
            f'<span class="wm-s">Avocat pénaliste · Paris</span></span>')


def chrome_top(active):
    links = "".join(f'<li><a href="{h(s)}"{" aria-current=\"page\"" if s == active else ""}>{l}</a></li>' for s, l in NAV)
    mlinks = "".join(f'<li><a href="{h(s)}"><span>{i:02d}</span>{l}</a></li>' for i, (s, l) in enumerate(NAV, 1))
    return f"""{SPRITE}
{loader()}
<a class="skip" href="#contenu">Aller au contenu</a>
<div class="veil" aria-hidden="true"></div>
<div class="mock-flag"><b>Univers F · Institution</b><span class="mf-l"> · maquette comparative, contenus soumis à la validation de Me Culioli-Paoli</span></div>
<header class="hd">
  <div class="hd-in">
    <a class="hd-logo" href="index.html" aria-label="Charles Culioli-Paoli, avocat pénaliste, accueil">{logo("lg--hd", tag=False)}<span class="hd-sep" aria-hidden="true"></span>{wordmark()}</a>
    <nav class="hd-nav" aria-label="Navigation principale"><ul>{links}</ul></nav>
    <div class="hd-r">
      <button class="hd-urg" type="button" data-urgence aria-haspopup="dialog"><i></i>Urgence pénale</button>
      <a class="hd-rdv" href="contact.html">Prendre rendez-vous</a>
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
      <a class="ft-logo" href="index.html" aria-label="Charles Culioli-Paoli, avocat pénaliste, accueil">{logo("lg--ft")}</a>
      <p class="ft-addr">{s["address"]}{T}<br>Sur rendez-vous, au cabinet ou en visioconférence</p>
    </div>
    <div class="ft-grid">
      <div><h2>Cabinet</h2><ul><li><a href="charles-culioli-paoli-avocat.html">Charles Culioli-Paoli</a></li><li><a href="honoraires.html">Honoraires</a></li><li><a href="ressources.html">Ressources</a></li><li><a href="contact.html">Contact</a></li></ul></div>
      <div><h2>Expertises</h2><ul>{exp}<li><a href="avocat-garde-a-vue-paris.html">Garde à vue</a></li></ul></div>
      <div><h2>Juridictions</h2><ul><li><a href="avocat-penaliste-paris.html">Paris</a></li><li><a href="avocat-penaliste-essonne.html">Essonne</a></li><li><a href="etablissements-penitentiaires.html">Établissements pénitentiaires</a></li><li><a href="avocat-centre-penitentiaire-fleury-merogis.html">Fleury-Mérogis</a></li></ul></div>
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


# ----------------------------------------------------------------------------- Composants des pages intérieures
def page_head(title_html, intro, crumbs_items, img=None, meta=None, actions=True, label=None):
    m = ""
    if meta:
        m = '<dl class="ph-meta" data-rv>' + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in meta) + "</dl>"
    act = ('<p class="ph-act" data-rv><a class="btn" href="contact.html">Prendre rendez-vous ' + ARR + '</a>'
           '<button class="hd-urg" type="button" data-urgence><i></i>Urgence pénale</button></p>') if actions else ""
    lab = f'<p class="lab" data-rv>{label}</p>' if label else ""
    return f"""<section class="ph"><div class="wrap">
  {B.crumbs(crumbs_items)}
  <div class="ph-grid">
    <div class="ph-l">{lab}<h1 data-lines>{title_html}</h1></div>
    <div class="ph-r"><p class="ph-intro" data-rv>{intro}</p>{act}</div>
  </div>{m}
</div></section>"""


def cta_band(title="Parlons de <em>votre dossier</em>"):
    return f"""<section class="cta"><div class="wrap cta-in">
  <h2 data-lines>{title}</h2>
  <p class="cta-r"><a class="btn btn--light" href="contact.html">Prendre rendez-vous {ARR}</a><button class="hd-urg" type="button" data-urgence><i></i>Urgence pénale</button></p>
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


def exp_items(gav=False):
    items = [(x["slug"], x["nav"], DETAILS[x["slug"]]["intro"], DETAILS[x["slug"]].get("points") or [], DETAILS[x["slug"]]["juri"]) for x in EXPERTISES]
    if gav:
        items.append(("avocat-garde-a-vue-paris", "Garde à vue", "Les droits de la personne gardée à vue et le rôle de l'avocat dès la première heure.", [],
                      "Commissariats et brigades de Paris et de l'Essonne"))
    return items


def accordion(gav=False, tag="h3", open_first=True):
    """Expertises en accordéon : titre, puis résumé, points clés et lien vers la page."""
    out = ""
    for k, (s, n, intro, pts, juri) in enumerate(exp_items(gav), 1):
        p = "".join(f"<li>{re.sub('<[^>]+>', '', x if isinstance(x, str) else x[0])}</li>" for x in pts[:4])
        p = f'<ul class="acc-pts">{p}</ul>' if p else ""
        out += f"""<details class="acc-i"{" open" if (open_first and k == 1) else ""}>
  <summary><span class="acc-n">{k:02d}</span><{tag} class="acc-t">{n}</{tag}>{PLUS}</summary>
  <div class="acc-b"><div class="acc-in">
    <p class="acc-intro">{intro}</p>{p}
    <p class="acc-j"><span>Juridictions</span>{re.sub("<[^>]+>", "", juri)}</p>
    <a class="lk" href="{h(s)}">Voir l'expertise {ARR}</a>
  </div></div>
</details>"""
    return f'<div class="acc">{out}</div>'


def wheel_section(gav=False, head_tag="h2", dark=True):
    return f"""<section class="sec" aria-labelledby="wheel-t"><div class="wrap split">
  <div class="split-l"><p class="lab">Expertises</p><{head_tag} id="wheel-t" class="h-sec" data-lines>Le droit pénal, <em>sous tous ses angles</em></{head_tag}></div>
  <div class="split-r">{accordion(gav, "h3", False)}</div>
</div></section>"""


B.page_head = page_head
B.cta_band = cta_band
B.cube_method = method_list
B.hours_section = hours_simple
_map3d = B.map3d_section


def map3d_f(zone=None):
    m = _map3d(zone)
    for a, b in (('class="label"', 'class="lab"'), ('btn-line', 'lk'), ('data-split', 'data-lines')):
        m = m.replace(a, b)
    return m


B.map3d_section = map3d_f
B.wheel_section = wheel_section


# ----------------------------------------------------------------------------- Accueil
def home_form():
    prof = "".join(f'<label class="chip"><input type="radio" name="profil" value="{v}"><span>{v}</span></label>'
                   for v in ("Personne mise en cause", "Victime", "Proche d'une personne concernée", "Entreprise ou dirigeant"))
    return f"""<form id="contact-form" class="form hf" novalidate>
      <fieldset><legend>Vous êtes</legend><div class="chips">{prof}</div></fieldset>
      <fieldset><legend>Domaine concerné</legend><div class="chips">{B.DOM_CHIPS}</div></fieldset>
      <div class="hf-grid">
        <div class="field"><label for="nom">Nom et prénom</label><input id="nom" name="nom" autocomplete="name" required></div>
        <div class="field"><label for="email">Adresse email</label><input id="email" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="tel">Téléphone</label><input id="tel" name="tel" type="tel" autocomplete="tel" inputmode="tel" required></div>
      </div>
      <div class="field"><label for="message">Votre situation, en quelques lignes</label><textarea id="message" name="message" rows="4" required aria-describedby="msg-help"></textarea><span class="help" id="msg-help">Nature de la procédure, juridiction, échéance éventuelle. Ne joignez aucune pièce.</span></div>
      <label class="check"><input type="checkbox" id="rgpd" name="rgpd"> <span>J'accepte que mes données soient utilisées pour être recontacté par le cabinet. Elles ne sont jamais transmises à des tiers. <a href="mentions-legales.html#donnees">Politique de confidentialité</a></span></label>
      <span class="err" id="rgpd-err" aria-live="polite"></span>
      <button class="btn btn--light hf-send" type="submit">Envoyer la demande {ARR}</button>
    </form>
    <div class="form-success" id="form-success" tabindex="-1" hidden><p class="lab">Maquette</p><h3>Demande prête à être envoyée</h3><p>Dans la maquette, aucune donnée n'est transmise. Sur le site final, le cabinet confirmera la réception par email.</p></div>"""


def home_body():
    pil = "".join(f'<li data-rv><span class="pi-n">{k:02d}</span><h3>{a}</h3><p>{b}</p></li>' for k, (a, b) in enumerate(PILLARS, 1))
    parc = "".join(f'<li><b>{a}</b><span>{b}{T}</span></li>' for a, b in PARCOURS)
    meth = "".join(f'<li data-rv><span class="mt-n">{i:02d}</span><h3>{a}</h3><p>{b}</p></li>' for i, (a, b) in enumerate(METHOD, 1))
    return f"""
<section class="hb" aria-labelledby="hb-t">
  <figure class="hb-img"><img src="assets/img/charles-tribunal.webp" alt="" width="1600" height="1000" fetchpriority="high"></figure>
  <div class="hb-in wrap">
    <p class="hb-k" data-hb>Charles Culioli-Paoli · Avocat au Barreau de Paris{T}</p>
    <h1 id="hb-t" class="hb-h1" data-hb>Avocat pénaliste<br><em>à Paris</em></h1>
    <p class="hb-lede" data-hb>Défense pénale des personnes et des entreprises, de l'enquête à l'exécution de la peine, devant les juridictions de Paris et de l'Essonne.</p>
    <p class="hb-act" data-hb><a class="btn btn--light" href="contact.html">Prendre rendez-vous {ARR}</a><button class="hd-urg" type="button" data-urgence><i></i>Urgence pénale</button></p>
  </div>
  <ul class="hb-bar wrap" data-hb>
    <li><span class="k">Barreau</span>Paris{T}</li>
    <li><span class="k">Territoires</span>Paris et Essonne</li>
    <li><span class="k">Langues</span>Français, anglais, espagnol, arabe, corse{T}</li>
  </ul>
</section>

<section class="sec mf" aria-labelledby="mf-t"><div class="wrap">
  <p class="lab" data-rv>Le cabinet</p>
  <h2 id="mf-t" class="mf-h" data-lines>Un cabinet de défense pénale à vos côtés, <em>de la première audition jusqu'au délibéré.</em></h2>
  <ol class="mf-list">{pil}</ol>
</div></section>

<section class="sec exp" id="expertises-accueil" aria-labelledby="exp-t"><div class="wrap split">
  <div class="split-l">
    <p class="lab" data-rv>Expertises</p>
    <h2 id="exp-t" class="h-sec" data-lines>Les expertises <em>et spécialités</em></h2>
    <p class="split-txt" data-rv>Personnes mises en cause, victimes, dirigeants : le cabinet intervient à chaque étape de la procédure pénale.</p>
    <p data-rv><a class="lk" href="expertises.html">Toutes les expertises {ARR}</a></p>
  </div>
  <div class="split-r" data-rv>{accordion(True)}</div>
</div></section>

<section class="sec av" aria-labelledby="av-t"><div class="wrap av-grid">
  <figure class="av-pic" data-par><img src="assets/img/charles-salle-pas-perdus.webp" alt="Charles Culioli-Paoli en robe dans la salle des pas perdus du tribunal judiciaire de Paris" width="1600" height="1200" loading="lazy"></figure>
  <div class="av-txt">
    <p class="lab" data-rv>L'avocat</p>
    <h2 id="av-t" class="h-sec" data-lines>Charles <em>Culioli-Paoli</em></h2>
    <p class="av-role" data-rv>Avocat au Barreau de Paris{T}</p>
    <p class="av-lede" data-rv>Avocat pénaliste indépendant, il assiste les personnes mises en cause et les victimes, de l'enquête à l'exécution de la peine, et suit personnellement chaque dossier.</p>
    <ol class="av-list" data-rv>{parc}</ol>
    <p class="av-act" data-rv><button class="btn" type="button" data-bio>Voir son parcours {PLUS}</button><a class="lk" href="charles-culioli-paoli-avocat.html">Page du cabinet {ARR}</a></p>
  </div>
</div></section>

<section class="sec mt" aria-labelledby="mt-t"><div class="wrap">
  <div class="mt-h"><p class="lab" data-rv>Méthode</p><h2 id="mt-t" class="h-sec" data-lines>Quatre temps, <em>un seul interlocuteur</em></h2></div>
  <ol class="mt-list">{meth}</ol>
</div></section>

{map3d_f()}

<section class="ct" id="rencontrer" aria-labelledby="ct-t"><div class="wrap ct-grid">
  <div class="ct-l">
    <p class="lab" data-rv>Contact</p>
    <h2 id="ct-t" class="h-sec" data-lines>Nous <em>rencontrer</em></h2>
    <dl class="ct-dl" data-rv>
      <div><dt>Adresse</dt><dd>{SITE["address"]}{T}</dd></div>
      <div><dt>Rendez-vous</dt><dd>Au cabinet ou en visioconférence</dd></div>
      <div><dt>Email</dt><dd>{EMAIL}{EMAIL_T}</dd></div>
      <div><dt>Urgence</dt><dd><button class="hd-urg" type="button" data-urgence><i></i>Garde à vue, déferrement</button></dd></div>
    </dl>
  </div>
  <div class="ct-form" data-rv>
    <p class="lab">Écrire au cabinet</p>
    {home_form()}
  </div>
</div></section>

<dialog class="bio" id="bio" aria-labelledby="bio-t">
  <button class="urg-x" type="button" data-bio-close aria-label="Fermer"><i></i><i></i></button>
  <div class="bio-grid">
    <figure class="bio-pic"><img src="assets/img/charles-portrait.webp" alt="Portrait de Charles Culioli-Paoli" width="900" height="1200" loading="lazy"></figure>
    <div class="bio-txt">
      <p class="lab">Parcours</p>
      <h2 id="bio-t">Charles <em>Culioli-Paoli</em></h2>
      <p>Diplômé de l'École de droit de Sciences Po et titulaire d'un LL.M. de la Harvard Law School{T}, Charles Culioli-Paoli s'est formé à la défense pénale au sein des cabinets Fedida &amp; Associés et Schapira Associés, après une expérience au parquet de Paris{T}.</p>
      <p>Il a prêté serment en 2025{T} et exerce à titre individuel. Il intervient en droit pénal général, en droit pénal des affaires, en matière d'extradition et d'entraide pénale internationale, en aménagement de peine et en cybercriminalité.</p>
      <ol class="av-list">{parc}</ol>
      <p><a class="lk" href="charles-culioli-paoli-avocat.html">Lire la page complète {ARR}</a></p>
    </div>
  </div>
</dialog>"""


def expertises_hub():
    return page_head("Sept expertises, <em>une seule exigence</em>",
                     "Le cabinet de <strong>Me Charles Culioli-Paoli</strong> intervient du premier acte d'enquête à l'exécution de la peine, pour les personnes mises en cause comme pour les victimes, à Paris et en Essonne.",
                     [("Expertises", "")], label="Expertises") + f"""
<section class="sec sec--tight"><div class="wrap">{accordion(True, "h2")}
  <p class="note" style="margin-top:3rem;max-width:60ch">Les domaines présentés sont des domaines d'activité dominante. Ils ne constituent pas des mentions de spécialisation délivrées par le Conseil national des barreaux.</p>
</div></section>""" + cta_band()


BODIES = dict(B.BODIES)
BODIES["index"] = home_body
BODIES["expertises"] = expertises_hub


# ----------------------------------------------------------------------------- Rendu
def render(p, body):
    robots = "noindex, nofollow" if p.get("noindex") else "index, follow, max-image-preview:large"
    og = SITE["url"] + "/assets/img/" + IMG.get(p["slug"], "charles-tribunal.webp")
    active = {"guide-amenagement-de-peine": "", "etablissements-penitentiaires": "interventions", "avocat-penaliste-essonne": "interventions",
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
<meta name="theme-color" content="#0E1520">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;1,8..60,400&family=Manrope:wght@400;500;600&display=swap">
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


def main():
    n = 0
    for p in B.PAGES:
        slug = p["slug"]
        if slug in BODIES:
            body = BODIES[slug]()
        elif p.get("sections"):
            body = B.expertise_page(p)
        else:
            continue
        body = re.sub(r'<figure class="ph-(?:band|img)".*?</figure>', "", body, flags=re.S)
        body = B.anchors(body)
        open(os.path.join(HERE, h(slug)), "w", encoding="utf-8").write(render(p, body))
        n += 1
    print(n, "pages écrites")


if __name__ == "__main__":
    main()
