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
          f'<symbol id="i-cab" viewBox="0 0 32 32"><path d="M4 12 16 5l12 7M6 12h20M8 14.5v9M13 14.5v9M19 14.5v9M24 14.5v9M5 26h22M4 28.5h24"/></symbol><symbol id="i-visio" viewBox="0 0 32 32"><path d="M4 8.5h17v13H4zM21 13.5l6.5-3.5v10l-6.5-3.5M9 26h7M12.5 21.5V26"/></symbol><symbol id="i-tel" viewBox="0 0 32 32"><path d="M10 4.5h3.5l2 6-2.8 2a14 14 0 0 0 7.8 7.8l2-2.8 6 2V23a3 3 0 0 1-3 3C14.5 26 6 17.5 6 7.5a3 3 0 0 1 3-3z"/></symbol><symbol id="i-gav" viewBox="0 0 32 32"><path d="M16 4a12 12 0 1 1 0 24 12 12 0 1 1 0-24M16 9v7l5 3"/></symbol><symbol id="i-perq" viewBox="0 0 32 32"><path d="M13.5 5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 1 1 0-17M19.8 19.8 27.5 27.5"/></symbol><symbol id="i-def" viewBox="0 0 32 32"><path d="M16 5v21.5M10 27h12M6 9.5h20M6 9.5 3 17h6zM26 9.5 23 17h6zM3 17a3 3 0 0 0 6 0M23 17a3 3 0 0 0 6 0"/></symbol><symbol id="i-conv" viewBox="0 0 32 32"><path d="M4 8h24v16H4zM4 8.5l12 9 12-9"/></symbol><symbol id="i-pin" viewBox="0 0 32 32"><path d="M16 28s-9-8.5-9-15a9 9 0 0 1 18 0c0 6.5-9 15-9 15zM16 10a3 3 0 1 1 0 6 3 3 0 1 1 0-6"/></symbol><symbol id="i-cal" viewBox="0 0 32 32"><path d="M5 8h22v19H5zM5 13h22M11 5v6M21 5v6"/></symbol><filter id="duo" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".33 .33 .33 0 0 .33 .33 .33 0 0 .33 .33 .33 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues=".047 .42 .96"/><feFuncG type="table" tableValues=".074 .40 .92"/><feFuncB type="table" tableValues=".118 .36 .84"/></feComponentTransfer></filter></defs></svg>')


def logo(cls="", tag=True, label=None):
    """Logo complet (lettres, nom en bande, mention) par empilement des symboles."""
    vb = VB_FULL if tag else VB_MONO
    aria = f'role="img" aria-label="{label}"' if label else 'aria-hidden="true"'
    t = '<use href="#ccp-T" class="lg-t" width="1112.9" height="558.2" x="-70" y="-409.6"/>' if tag else ""
    return (f'<svg class="lg {cls}" viewBox="{vb}" {aria} focusable="false">'
            f'<use href="#ccp-L" class="lg-l" width="1112.9" height="558.2" x="-70" y="-409.6"/>'
            f'<use href="#ccp-N" class="lg-n" width="1112.9" height="558.2" x="-70" y="-409.6"/>{t}</svg>')


def icon(name, cls="ic"):
    return f'<svg class="{cls}" aria-hidden="true" focusable="false"><use href="#i-{name}"/></svg>'


def loader():
    return f"""<div class="ld" aria-hidden="true">
  <div class="ld-in">{logo("ld-logo")}<p class="ld-c"><span class="ld-n">0</span><i><b></b></i><span>Paris · Essonne</span></p><p class="ld-p">De la première heure <em>au délibéré</em></p></div>
  <div class="ld-cur"><i></i><i></i></div>
</div>"""



# ----------------------------------------------------------------------------- Chrome (français et anglais)
ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"]
NAV_EN = [("charles-culioli-paoli-avocat", "The firm"), ("expertises", "Practice areas"), ("interventions", "Courts"),
          ("honoraires", "Fees"), ("contact", "Contact")]
TX = {
    "fr": dict(skip="Aller au contenu", home="Charles Culioli-Paoli, avocat pénaliste, accueil", nav="Navigation principale",
               urg="Urgence pénale", rdv="Prendre rendez-vous", menu="Menu", tagline="Avocat pénaliste · Paris",
               flag=" · maquette comparative, contenus soumis à la validation de Me Culioli-Paoli",
               other="en", other_href="en.html", other_label="English version", other_short="EN", fab="Urgence",
               ft_rdv="Sur rendez-vous, au cabinet ou en visioconférence", ft_cab="Cabinet", ft_exp="Expertises", ft_jur="Juridictions",
               ft_join="Joindre", legal="Mentions légales", privacy="Confidentialité",
               copy="Charles Culioli-Paoli, avocat au Barreau de Paris", disclaimer="Informations générales ne constituant pas une consultation juridique.",
               urg_lab="Urgence pénale", urg_h="Garde à vue, perquisition, <em>déferrement</em>",
               urg_p="Une personne placée en garde à vue peut demander l'assistance d'un avocat dès le début de la mesure (article 63-3-1 du Code de procédure pénale). Communiquez aux enquêteurs le nom de Me Charles Culioli-Paoli, ou appelez le cabinet.",
               urg_tmp="numéro provisoire", urg_wa="Écrire sur WhatsApp", urg_more="Que faire maintenant", close="Fermer", ft_note=""),
    "en": dict(skip="Skip to content", home="Charles Culioli-Paoli, criminal defence lawyer, home", nav="Main navigation",
               urg="Criminal emergency", rdv="Book an appointment", menu="Menu", tagline="Criminal defence · Paris",
               flag=" · comparative mock-up, content subject to Charles Culioli-Paoli's approval",
               other="fr", other_href="index.html", other_label="Version française", other_short="FR", fab="Emergency",
               ft_rdv="By appointment, at the office or by video call", ft_cab="The firm", ft_exp="Practice areas", ft_jur="Courts",
               ft_join="Contact", legal="Legal notice", privacy="Privacy",
               copy="Charles Culioli-Paoli, member of the Paris Bar", disclaimer="General information only, not legal advice.",
               urg_lab="Criminal emergency", urg_h="Police custody, search, <em>referral</em>",
               urg_p="A person held in police custody (garde à vue) may ask to be assisted by a lawyer from the very start of the measure (Article 63-3-1 of the French Code of Criminal Procedure). Give the investigators the name of Charles Culioli-Paoli, or call the office.",
               urg_tmp="provisional number", urg_wa="Message on WhatsApp", urg_more="What to do now (in French)", close="Close",
               ft_note="The detailed pages of the site are currently in French. An English version of each page can be prepared."),
}


def wordmark(cls="", lang="fr"):
    return (f'<span class="wm {cls}"><span class="wm-n">Culioli<span class="wm-h">-</span>Paoli</span>'
            f'<span class="wm-s">{TX[lang]["tagline"]}</span></span>')


def band(txt="Charles Culioli-Paoli"):
    """Filet repris de la bande du logo : deux traits, le nom espacé au centre."""
    return (f'<div class="bd" aria-hidden="true"><i></i><svg class="bd-m" viewBox="{VB_MONO}"><use href="#ccp-L" width="1112.9" height="558.2" x="-70" y="-409.6"/></svg>'
            f'<span>{txt}</span><i></i></div>')


def chrome_top(active, lang="fr"):
    t = TX[lang]
    nav = NAV if lang == "fr" else NAV_EN
    hl = ' hreflang="fr"' if lang == "en" else ""
    links = "".join(f'<li><a href="{h(s)}"{hl}{" aria-current=\"page\"" if s == active else ""}><span class="rl"><span>{l}</span><span aria-hidden="true">{l}</span></span></a></li>' for s, l in nav)
    mlinks = "".join(f'<li><a href="{h(s)}"{hl}{" aria-current=\"page\"" if s == active else ""}><span>{ROMAN[i]}</span><b>{l}</b>{ARR}</a></li>' for i, (s, l) in enumerate(nav))
    return f"""{SPRITE}
{loader()}
<a class="skip" href="#contenu">{t["skip"]}</a>
<div class="print-h">{logo("lg--pr", tag=False)}<p>Charles Culioli-Paoli · {t["tagline"]}<br>{SITE["address"]} · {SITE["url"].replace("https://", "")}</p></div>
<div class="veil" aria-hidden="true">{logo("veil-logo", tag=False)}</div>
<div class="sp" aria-hidden="true"><i></i></div>
<div class="cur" aria-hidden="true"><i></i></div>
<div class="mock-flag"><b>Univers F · Institution</b><span class="mf-l">{t["flag"]}</span></div>
<header class="hd">
  <div class="hd-in">
    <a class="hd-logo" href="{"index.html" if lang == "fr" else "en.html"}" aria-label="{t["home"]}">{logo("lg--hd", tag=False)}<span class="hd-sep" aria-hidden="true"></span>{wordmark(lang=lang)}</a>
    <nav class="hd-nav" aria-label="{t["nav"]}"><ul>{links}</ul></nav>
    <div class="hd-r">
      <a class="hd-lang" href="{t["other_href"]}" hreflang="{t["other"]}" lang="{t["other"]}" aria-label="{t["other_label"]}">{t["other_short"]}</a>
      <button class="hd-urg" type="button" data-urgence aria-haspopup="dialog"><i></i>{t["urg"]}</button>
      <a class="hd-rdv" href="rendez-vous.html"{hl}>{t["rdv"]}</a>
      <button class="hd-menu" type="button" aria-expanded="false" aria-controls="mnav"><span>{t["menu"]}</span><b aria-hidden="true"><i></i><i></i></b></button>
    </div>
  </div>
</header>
<nav class="mnav" id="mnav" aria-label="{t["menu"]}" hidden>
  <svg class="mnav-fil" viewBox="{VB_MONO}" aria-hidden="true" focusable="false"><use href="#ccp-L" width="1112.9" height="558.2" x="-70" y="-409.6"/></svg>
  <p class="mnav-k">{t["tagline"]}</p>
  <ul>{mlinks}</ul>
  <p class="mnav-f">{SITE["address"]}{T}<a class="hd-lang" href="{t["other_href"]}" hreflang="{t["other"]}" lang="{t["other"]}">{t["other_label"]}</a></p>
  <div class="mnav-cta"><a class="btn btn--light" href="rendez-vous.html"{hl}>{"Rendez-vous" if lang == "fr" else "Appointment"} {ARR}</a><a class="mnav-urg" href="urgence-penale.html"{hl}><i></i>{t["urg"]}</a></div>
</nav>
<a class="fab-urg" href="urgence-penale.html"{hl}><i></i>{t["fab"]}</a>
<nav class="mbar" aria-label="{"Accès rapide" if lang == "fr" else "Quick access"}"><a class="mbar-r" href="rendez-vous.html"{hl}>{icon("cal")}<span>{"Rendez-vous" if lang == "fr" else "Appointment"}</span></a><a class="mbar-u" href="urgence-penale.html"{hl}><i></i><span>{t["urg"]}</span></a></nav>"""


def chrome_bottom(lang="fr"):
    s, t = SITE, TX[lang]
    hl = ' hreflang="fr"' if lang == "en" else ""
    exp = "".join(f'<li><a href="{h(x["slug"])}"{hl}>{x["nav"] if lang == "fr" else EN_EXP[k][0]}</a></li>' for k, x in enumerate(EXPERTISES))
    gav = "Garde à vue" if lang == "fr" else "Police custody"
    note = f'<p class="ft-note">{t["ft_note"]}</p>' if t["ft_note"] else ""
    return f"""<footer class="ft">
  <div class="wrap">
    {band()}
    <div class="ft-top">
      <a class="ft-logo" href="{"index.html" if lang == "fr" else "en.html"}" aria-label="{t["home"]}">{logo("lg--ft")}</a>
      <p class="ft-addr">{s["address"]}{T}<br>{t["ft_rdv"]}</p>
    </div>{note}
    <div class="ft-grid">
      <div><h2>{t["ft_cab"]}</h2><ul><li><a href="charles-culioli-paoli-avocat.html"{hl}>Charles Culioli-Paoli</a></li><li><a href="honoraires.html"{hl}>{"Honoraires" if lang == "fr" else "Fees"}</a></li><li><a href="rendez-vous.html"{hl}>{t["rdv"]}</a></li><li><a href="contact.html"{hl}>Contact</a></li></ul></div>
      <div><h2>{t["ft_exp"]}</h2><ul>{exp}<li><a href="avocat-garde-a-vue-paris.html"{hl}>{gav}</a></li></ul></div>
      <div><h2>{t["ft_jur"]}</h2><ul><li><a href="avocat-penaliste-paris.html"{hl}>Paris</a></li><li><a href="avocat-penaliste-essonne.html"{hl}>Essonne</a></li><li><a href="etablissements-penitentiaires.html"{hl}>{"Établissements pénitentiaires" if lang == "fr" else "Prisons"}</a></li><li><a href="avocat-centre-penitentiaire-fleury-merogis.html"{hl}>Fleury-Mérogis</a></li></ul></div>
      <div><h2>{t["ft_join"]}</h2><ul><li>{EMAIL}{EMAIL_T}</li><li><a class="ft-urg" href="urgence-penale.html"{hl}><i></i>{t["urg"]}</a></li><li><a href="{s["whatsapp"]}" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="{t["other_href"]}" hreflang="{t["other"]}" lang="{t["other"]}">{t["other_label"]}</a></li></ul></div>
    </div>
    <div class="ft-end"><span>© {datetime.date.today().year} {t["copy"]}{T}. {t["disclaimer"]}</span>
      <span><a href="mentions-legales.html"{hl}>{t["legal"]}</a><a href="mentions-legales.html#donnees"{hl}>{t["privacy"]}</a></span></div>
  </div>
  <p class="ft-giant" aria-hidden="true">Culioli-Paoli</p>
</footer>
<dialog class="urg-dlg" id="urgence" aria-labelledby="urg-t">
  <button class="urg-x" type="button" data-urg-close aria-label="{t["close"]}"><i></i><i></i></button>
  <p class="lab">{t["urg_lab"]}{T}</p>
  <h2 id="urg-t">{t["urg_h"]}</h2>
  <p>{t["urg_p"]}</p>
  <p class="urg-tel"><a href="tel:{s["tel"]}">{s["tel_display"]}</a><span class="todo">{t["urg_tmp"]}</span></p>
  <p class="urg-links"><a class="lk" href="urgence-penale.html"{hl}>{t["urg_more"]} {ARR}</a><a class="lk" href="{s["whatsapp"]}" target="_blank" rel="noopener">{t["urg_wa"]} {ARR}</a></p>
</dialog>"""


# ----------------------------------------------------------------------------- Composants des pages intérieures
def page_head(title_html, intro, crumbs_items, img=None, meta=None, actions=True, label=None):
    m = ""
    if meta:
        m = '<dl class="ph-meta">' + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in meta) + "</dl>"
        num = re.search(r"(\d+)", label or "")
        kind = "Fiche d'expertise" if (label or "").startswith("Expertise") else "Fiche"
        ref = f"Réf. CCP · {num.group(1)}" if num else "Réf. CCP"
        m = f'<div class="fiche-d" data-rv><p class="fiche-h"><span>{kind}</span><span>{ref}</span></p>{m}</div>'
    act = ('<p class="ph-act" data-rv><a class="btn" href="rendez-vous.html">Prendre rendez-vous ' + ARR + '</a>'
           '<button class="hd-urg" type="button" data-urgence><i></i>Urgence pénale</button></p>') if actions else ""
    lab = f'<p class="lab" data-rv>{label}</p>' if label else ""
    return f"""<section class="ph"><svg class="ph-fil" viewBox="{VB_MONO}" aria-hidden="true" focusable="false"><use href="#ccp-L" width="1112.9" height="558.2" x="-70" y="-409.6"/></svg><div class="wrap">
  {B.crumbs(crumbs_items)}
  <div class="ph-grid">
    <div class="ph-l">{lab}<h1 data-lines>{title_html}</h1></div>
    <div class="ph-r"><p class="ph-intro" data-rv>{intro}</p>{act}</div>
  </div>{m}
</div></section>"""


def cta_band(title="Parlons de <em>votre dossier</em>"):
    return f"""<section class="cta"><div class="wrap">{band()}<div class="cta-in">
  <h2 data-lines>{title}</h2>
  <p class="cta-r"><a class="btn btn--light" href="rendez-vous.html">Prendre rendez-vous {ARR}</a><a class="hd-urg" href="urgence-penale.html"><i></i>Urgence pénale</a></p>
</div></div></section>"""


def method_list():
    li = "".join(f'<li data-rv><span class="n">{ROMAN[i - 1]}</span><b>{a}</b><span>{b}</span></li>' for i, (a, b) in enumerate(METHOD, 1))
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
  <summary data-hk="{s}"><span class="acc-n">{k:02d}</span><{tag} class="acc-t">{n}</{tag}>{PLUS}</summary>
  <div class="acc-b"><div class="acc-in">
    <p class="acc-intro">{intro}</p>{p}
    <p class="acc-j"><span>Juridictions</span>{re.sub("<[^>]+>", "", juri)}</p>
    <a class="lk" href="{h(s)}">Voir l'expertise {ARR}</a>
  </div></div>
</details>"""
    return f'<div class="acc">{out}</div>' + hover_imgs([s for s, *_ in exp_items(gav)])


def hover_imgs(slugs):
    im = "".join(f'<img data-k="{s}" src="assets/img/{IMG[s]}" alt="" width="600" height="750" loading="lazy" decoding="async">' for s in slugs if s in IMG)
    return f'<div class="hov" aria-hidden="true">{im}</div>'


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
def home_form(lang="fr"):
    if lang == "en":
        prof = "".join(f'<label class="chip"><input type="radio" name="profil" value="{v}"><span>{v}</span></label>'
                       for v in ("Person under investigation", "Victim", "Relative of the person concerned", "Company or executive"))
        dom = "".join(f'<label class="chip"><input type="radio" name="domaine" value="{n}"><span>{n}</span></label>' for n, *_ in EN_EXP) + \
            '<label class="chip"><input type="radio" name="domaine" value="Not sure"><span>Not sure</span></label>'
        return f"""<form id="contact-form" class="form hf" novalidate data-err="Please complete the required fields and accept the privacy policy.">
      <fieldset><legend>You are</legend><div class="chips">{prof}</div></fieldset>
      <fieldset><legend>Area concerned</legend><div class="chips">{dom}</div></fieldset>
      <div class="hf-grid">
        <div class="field"><label for="nom">Full name</label><input id="nom" name="nom" autocomplete="name" required></div>
        <div class="field"><label for="email">Email address</label><input id="email" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="tel">Phone</label><input id="tel" name="tel" type="tel" autocomplete="tel" inputmode="tel" required></div>
      </div>
      <div class="field"><label for="message">Your situation, in a few lines</label><textarea id="message" name="message" rows="4" required aria-describedby="msg-help"></textarea><span class="help" id="msg-help">Type of proceedings, court, any deadline. Please do not attach documents.</span></div>
      <label class="check"><input type="checkbox" id="rgpd" name="rgpd"> <span>I agree that my data may be used by the firm to contact me. It is never shared with third parties. <a href="mentions-legales.html#donnees" hreflang="fr">Privacy policy</a></span></label>
      <span class="err" id="rgpd-err" aria-live="polite"></span>
      <button class="btn btn--light hf-send" type="submit">Send the request {ARR}</button>
    </form>
    <div class="form-success" id="form-success" tabindex="-1" hidden><p class="lab">Mock-up</p><h3>Request ready to be sent</h3><p>No data is transmitted in this mock-up. On the live site, the firm will confirm receipt by email.</p></div>"""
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


def filigree(cls="fil"):
    return f'<svg class="{cls}" viewBox="{VB_MONO}" aria-hidden="true" focusable="false"><use href="#ccp-L" width="1112.9" height="558.2" x="-70" y="-409.6"/></svg>'


def quote(txt, who, note):
    words = " ".join(f'<span class="w">{w}</span>' for w in txt.split())
    return f"""<section class="qt" aria-label="Citation"><div class="wrap qt-in">
  <span class="qt-m" aria-hidden="true">“</span>
  <figure class="qt-f"><blockquote>{words}</blockquote><figcaption data-rv><b>{who}</b>{note}</figcaption></figure>
</div></section>"""


def bio_dialog(lang="fr"):
    parc = "".join(f'<li><b>{a}</b><span>{b}{T}</span></li>' for a, b in (PARCOURS if lang == "fr" else PARCOURS_EN))
    if lang == "en":
        p1 = f"A graduate of Sciences Po Law School and holder of an LL.M. from Harvard Law School{T}, Charles Culioli-Paoli trained in criminal defence at the firms Fedida &amp; Associés and Schapira Associés, after working at the Paris public prosecutor's office{T}."
        p2 = f"He was sworn in in 2025{T} and practises independently, in general criminal law, white-collar crime, extradition and international mutual assistance, sentence adjustment and cybercrime."
        lab, more, close, alt = "Background", "Full page (in French)", "Close", "Portrait of Charles Culioli-Paoli"
    else:
        p1 = f"Diplômé de l'École de droit de Sciences Po et titulaire d'un LL.M. de la Harvard Law School{T}, Charles Culioli-Paoli s'est formé à la défense pénale au sein des cabinets Fedida &amp; Associés et Schapira Associés, après une expérience au parquet de Paris{T}."
        p2 = f"Il a prêté serment en 2025{T} et exerce à titre individuel. Il intervient en droit pénal général, en droit pénal des affaires, en matière d'extradition et d'entraide pénale internationale, en aménagement de peine et en cybercriminalité."
        lab, more, close, alt = "Parcours", "Lire la page complète", "Fermer", "Portrait de Charles Culioli-Paoli"
    return f"""<dialog class="bio" id="bio" aria-labelledby="bio-t">
  <button class="urg-x" type="button" data-bio-close aria-label="{close}"><i></i><i></i></button>
  <div class="bio-grid">
    <figure class="bio-pic"><img src="assets/img/charles-portrait.webp" alt="{alt}" width="900" height="1200" loading="lazy" decoding="async"></figure>
    <div class="bio-txt">
      <p class="lab">{lab}</p>
      <h2 id="bio-t">Charles <em>Culioli-Paoli</em></h2>
      <p class="bio-lead">{p1}</p>
      <p>{p2}</p>
      <ol class="av-list">{parc}</ol>
      <p><a class="lk" href="charles-culioli-paoli-avocat.html"{' hreflang="fr"' if lang == "en" else ""}>{more} {ARR}</a></p>
    </div>
  </div>
</dialog>"""


FRISE = {
    "fr": [("Paris", "Master en droit", "École de droit de Sciences Po", "Formation juridique fondamentale, à Paris."),
           ("Cambridge, Massachusetts", "LL.M.", "Harvard Law School", "Master of Laws, ouverture au droit comparé et à la pratique anglo-saxonne."),
           ("Paris", "Ministère public", "Parquet de Paris", "Expérience au sein du parquet, du côté de l'accusation."),
           ("Paris", "Défense pénale", "Fedida &amp; Associés, Schapira Associés", "Formation au sein de cabinets de défense pénale."),
           ("Paris", "Prestation de serment", "Barreau de Paris", "Serment prêté en 2025, exercice à titre individuel.")],
    "en": [("Paris", "Master of Laws", "Sciences Po Law School", "Core legal training, in Paris."),
           ("Cambridge, Massachusetts", "LL.M.", "Harvard Law School", "Master of Laws, comparative law and common law practice."),
           ("Paris", "Prosecution service", "Paris public prosecutor's office", "Experience on the side of the prosecution."),
           ("Paris", "Criminal defence", "Fedida &amp; Associés, Schapira Associés", "Trained within criminal defence firms."),
           ("Paris", "Sworn in", "Paris Bar", "Sworn in in 2025, independent practice.")],
}


def frise(lang="fr"):
    li = "".join(f'<li class="fr-i"><span class="fr-n">{ROMAN[i]}</span><p class="fr-k">{k}</p><h3>{a}</h3><p class="fr-p"><b>{b}</b>{T}</p><p class="fr-d">{d}</p></li>'
                 for i, (k, a, b, d) in enumerate(FRISE[lang]))
    lab, h2, note = (("Parcours", "Un parcours <em>entre Paris et Harvard</em>", "ordre chronologique à confirmer") if lang == "fr"
                     else ("Background", "A path <em>between Paris and Harvard</em>", "chronological order to be confirmed"))
    return f"""<section class="fr" aria-labelledby="fr-t"><div class="fr-pin">
  <div class="wrap fr-head"><div><p class="lab" data-rv>{lab}</p><h2 id="fr-t" class="h-sec" data-lines>{h2}</h2></div><p class="fr-note"><span class="todo">{note}</span></p></div>
  <div class="fr-track"><div class="fr-line" aria-hidden="true"><i></i></div><ol class="fr-list" aria-label="{lab}">{li}</ol></div>
  <div class="wrap fr-c" aria-hidden="true"><span><b>I</b> / {ROMAN[len(FRISE[lang]) - 1]}</span><i><em></em></i><span class="fr-sw">{"Faire glisser" if lang == "fr" else "Swipe"}</span></div>
</div></section>"""


PROC = [
    ("Enquête", "Enquête préliminaire ou de flagrance, menée par la police ou la gendarmerie sous l'autorité du procureur de la République.",
     "Conseil dès la convocation, préparation et assistance des auditions libres.", "gav"),
    ("Garde à vue", "Mesure de vingt-quatre heures, renouvelable une fois dans le régime de droit commun, pendant laquelle la personne est entendue par les enquêteurs.",
     "Entretien confidentiel, présence aux auditions, observations écrites.", "gav"),
    ("Décision du parquet", "À l'issue de l'enquête, le procureur décide : classement, alternative aux poursuites, convocation, comparution immédiate ou ouverture d'une information.",
     "Défense lors du déferrement, demande de délai en comparution immédiate.", "def"),
    ("Instruction", "Le juge d'instruction conduit l'information judiciaire : mise en examen ou statut de témoin assisté, contrôle judiciaire ou détention provisoire.",
     "Accès au dossier, demandes d'actes, requêtes en nullité, demandes de mise en liberté.", "perq"),
    ("Jugement", "Audience devant le tribunal correctionnel, la cour criminelle départementale ou la cour d'assises.",
     "Lecture intégrale du dossier, préparation de l'audience, plaidoirie.", "def"),
    ("Appel", "La décision peut être contestée devant la cour d'appel, dans des délais courts : dix jours en principe en matière correctionnelle.",
     "Analyse de la décision, conseil sur l'opportunité de l'appel, défense devant la cour.", "conv"),
    ("Exécution de la peine", "Le juge de l'application des peines peut aménager la peine : détention à domicile sous surveillance électronique, semi-liberté, libération conditionnelle.",
     "Demandes d'aménagement, audiences devant le juge de l'application des peines.", "cal"),
]


PROC_EN = [
    ("Investigation", "A preliminary or flagrante delicto investigation, conducted by the police or the gendarmerie under the authority of the public prosecutor.",
     "Advice from the first summons, preparation and assistance at voluntary interviews."),
    ("Police custody", "A twenty-four hour measure, renewable once under the ordinary regime, during which the person is questioned by investigators.",
     "Confidential interview, presence at questioning, written observations."),
    ("Prosecutor's decision", "At the end of the investigation, the prosecutor decides: no further action, alternative measures, summons, immediate trial or a judicial inquiry.",
     "Defence when brought before the prosecutor, request for an adjournment in immediate trial."),
    ("Judicial inquiry", "The investigating judge leads the inquiry: formal charge or assisted witness status, judicial supervision or pre-trial detention.",
     "Access to the case file, requests for investigative steps, motions to annul, applications for release."),
    ("Trial", "Hearing before the criminal court, the departmental criminal court or the assize court.",
     "Full reading of the case file, trial preparation, pleading."),
    ("Appeal", "The decision may be challenged before the court of appeal within short deadlines: ten days as a rule for criminal offences.",
     "Analysis of the decision, advice on whether to appeal, defence before the court."),
    ("Enforcement of the sentence", "The sentence enforcement judge may adjust the sentence: electronic monitoring at home, day release, parole.",
     "Applications for sentence adjustment, hearings before the sentence enforcement judge."),
]


def procedure(lang="fr"):
    en = lang == "en"
    rows = PROC_EN if en else [(a, d, r) for a, d, r, _ in PROC]
    who = "The firm" if en else "Le cabinet"
    li = "".join(f'<li class="pr-i"><span class="pr-n">{ROMAN[i]}</span><div><h3>{a}</h3><p>{d}</p><p class="pr-role"><span>{who}</span>{r}</p></div></li>'
                 for i, (a, d, r) in enumerate(rows))
    lab, h2, txt = (("Criminal procedure", "Proceedings <em>in seven stages</em>",
                     "From the investigation to the enforcement of the sentence, the firm acts at every stage. General guidance under French law, wording to be approved by the firm.")
                    if en else ("Procédure pénale", "La procédure <em>en sept étapes</em>",
                                "De l'enquête à l'exécution de la peine, le cabinet intervient à chaque étape. Repères généraux, formulation à valider par le cabinet."))
    return f"""<section class="sec pr" aria-labelledby="pr-t"><div class="wrap pr-grid">
  <div class="pr-aside">
    <p class="lab" data-rv>{lab}</p>
    <h2 id="pr-t" class="h-sec" data-lines>{h2}</h2>
    <p class="pr-txt" data-rv>{txt}</p>
    <div class="pr-big" aria-hidden="true"><span class="pr-cur">I</span><span class="pr-of">/ VII</span></div>
    <div class="pr-bar" aria-hidden="true"><i></i></div>
  </div>
  <ol class="pr-list">{li}</ol>
</div></section>"""


def home_body():
    pil = "".join(f'<li data-rv><span class="pi-n">{ROMAN[k]}</span><h3>{a}</h3><p>{b}</p></li>' for k, (a, b) in enumerate(PILLARS))
    parc = "".join(f'<li><b>{a}</b><span>{b}{T}</span></li>' for a, b in PARCOURS)
    meth = "".join(f'<li data-rv><span class="mt-n">{ROMAN[i]}</span><h3>{a}</h3><p>{b}</p></li>' for i, (a, b) in enumerate(METHOD))
    return f"""
<section class="hb" aria-labelledby="hb-t">
  <figure class="hb-img"><img src="assets/img/charles-tribunal.webp" alt="" width="1600" height="1000" fetchpriority="high" decoding="async"></figure>
  <div class="hb-cover" aria-hidden="true"><div class="hb-flap"><div class="hb-flap-f">
    <p class="cv-k"><span>Dossier</span><span>Réf. CCP</span></p>
    <svg class="cv-m" viewBox="{VB_MONO}"><use href="#ccp-L" width="1112.9" height="558.2" x="-70" y="-409.6"/></svg>
    <p class="cv-n">Charles Culioli-Paoli</p><p class="cv-s">Avocat pénaliste · Paris · Essonne</p>
    <p class="cv-h"><i></i>Ouvrir le dossier</p>
  </div><div class="hb-flap-b"></div></div></div>
  <div class="hb-lamp" aria-hidden="true"></div>
  <div class="hb-in wrap">
    <p class="hb-k" data-hb>Charles Culioli-Paoli · Avocat au Barreau de Paris{T}</p>
    <h1 id="hb-t" class="hb-h1" data-hb>Avocat pénaliste<br><em>à Paris</em></h1>
    <p class="hb-lede" data-hb>Défense pénale des personnes et des entreprises, de l'enquête à l'exécution de la peine, devant les juridictions de Paris et de l'Essonne.</p>
    <p class="hb-act" data-hb><a class="btn btn--light" href="rendez-vous.html">Prendre rendez-vous {ARR}</a><a class="hd-urg" href="urgence-penale.html"><i></i>Urgence pénale</a></p>
  </div>
  <ul class="hb-bar wrap" data-hb>
    <li><span class="k">Barreau</span>Paris{T}</li>
    <li><span class="k">Territoires</span>Paris et Essonne</li>
    <li><span class="k">Langues</span>Français, anglais, espagnol, arabe, corse{T}</li>
  </ul>
</section>


<section class="sec exp" id="expertises-accueil" aria-labelledby="exp-t"><div class="wrap split">
  <div class="split-l">
    <p class="lab" data-rv>Expertises</p>
    <h2 id="exp-t" class="h-sec" data-lines>Les expertises <em>et spécialités</em></h2>
    <p class="split-txt" data-rv>Personnes mises en cause, victimes, dirigeants : le cabinet intervient à chaque étape de la procédure pénale.</p>
    <p data-rv><a class="lk" href="expertises.html">Toutes les expertises {ARR}</a></p>
  </div>
  <div class="split-r" data-rv>{accordion(True)}{exp_cards()}</div>
</div></section>

{procedure()}

<section class="sec av" aria-labelledby="av-t"><div class="wrap av-grid">
  <figure class="av-pic" data-par><img src="assets/img/charles-salle-pas-perdus.webp" alt="Charles Culioli-Paoli en robe dans la salle des pas perdus du tribunal judiciaire de Paris" width="1600" height="1200" loading="lazy" decoding="async"></figure>
  <div class="av-txt">
    <p class="lab" data-rv>L'avocat</p>
    <h2 id="av-t" class="h-sec" data-lines>Charles <em>Culioli-Paoli</em></h2>
    <p class="av-role" data-rv>Avocat au Barreau de Paris{T}</p>
    <p class="av-lede" data-rv>Avocat pénaliste indépendant, il assiste les personnes mises en cause et les victimes, de l'enquête à l'exécution de la peine, et suit personnellement chaque dossier.</p>
    {signature("fr", True)}
    <p class="av-act" data-rv><button class="btn" type="button" data-bio>Voir son parcours {PLUS}</button><a class="lk" href="charles-culioli-paoli-avocat.html">Page du cabinet {ARR}</a></p>
  </div>
</div></section>

{quote("La défense pénale demande de connaître le dossier mieux que quiconque, d'être présent quand tout se décide, et de dire la vérité à la personne défendue.", "Charles Culioli-Paoli", '<span class="todo">formulation à valider</span>')}

{frise()}


{map3d_f()}

<section class="ct" id="rencontrer" aria-labelledby="ct-t"><div class="wrap">{band()}<div class="ct-grid">
  <div class="ct-l">
    <p class="lab" data-rv>Contact</p>
    <h2 id="ct-t" class="h-sec" data-lines>Nous <em>rencontrer</em></h2>
    <dl class="ct-dl" data-rv>
      <div><dt>{icon("pin")}Adresse</dt><dd>{SITE["address"]}{T}</dd></div>
      <div><dt>{icon("cal")}Rendez-vous</dt><dd><a class="ct-a" href="rendez-vous.html">Au cabinet, en visioconférence ou par téléphone {ARR}</a></dd></div>
      <div><dt>{icon("conv")}Email</dt><dd>{EMAIL}{EMAIL_T}</dd></div>
      <div><dt>{icon("gav")}Urgence</dt><dd><a class="hd-urg" href="urgence-penale.html"><i></i>Garde à vue, déferrement</a></dd></div>
    </dl>
  </div>
  <div class="ct-form" data-rv>
    <p class="lab">Écrire au cabinet</p>
    {home_form()}
  </div>
</div></div></section>

{bio_dialog()}"""


# ----------------------------------------------------------------------------- Version anglaise de l'accueil
EN_EXP = [
    ("General criminal law", "The core of the firm's practice: defending people under investigation and supporting victims, from the first investigative step to the judgment.",
     ["Police custody and voluntary interviews", "Preliminary investigation and judicial inquiry", "Immediate trial and pre-trial detention", "Complaints, civil party claims, compensation"],
     "Criminal court, investigating judge, liberty and custody judge"),
    ("White-collar crime", "Defending executives, managers and companies targeted by an economic or financial investigation, with the discretion these cases require.",
     ["Misuse of company assets and breach of trust", "Money laundering and tax fraud", "Corruption, favouritism, unlawful taking of interest", "Searches and interviews on company premises"],
     "National financial prosecutor's office, financial divisions, criminal court"),
    ("Extradition", "Assisting people arrested in France under a European arrest warrant or an extradition request from a non-EU state.",
     ["Appearance before the public prosecutor general and first hearing", "Consent to or opposition to surrender", "Defence before the investigation chamber", "Judicial supervision or house arrest"],
     "Investigation chamber of the court of appeal, Conseil d'État for the extradition decree"),
    ("International criminal law", "Criminal proceedings that cross borders, handled together with foreign colleagues and, where needed, in English or Spanish.",
     ["Interpol red notices and requests to the CCF", "Mutual legal assistance and European investigation orders", "Defence of foreign nationals prosecuted in France", "Coordination with a lawyer abroad"],
     "French courts, Commission for the Control of Interpol's Files"),
    ("Sentence adjustment", "The defence continues after conviction: obtaining an adjustment suited to the convicted person's personal and professional situation.",
     ["Home detention under electronic monitoring", "Day release and outside placement", "Parole and leave of absence", "Appeals before the sentence enforcement chamber"],
     "Sentence enforcement judge and court, sentence enforcement chamber"),
    ("Cybercrime", "Criminal law applied to the digital world, for companies and individuals who are victims as well as for people under investigation.",
     ["Hacking and attacks on information systems", "Ransomware and CEO fraud", "Online fraud and identity theft", "Cyberharassment and distribution of images"],
     "Paris public prosecutor's office, specialised investigation units, criminal court"),
    ("Advocacy at trial", "A hearing is prepared long in advance: a full reading of the case file, preparation of witnesses and examination, then the closing speech.",
     ["Criminal court and immediate trial", "Departmental criminal court", "Assize court, at first instance and on appeal", "Defence of the accused and of civil parties"],
     "Criminal court, departmental criminal court, assize court"),
]
PARCOURS_EN = [("Paris Bar", "Sworn in in 2025"), ("Fedida &amp; Associés, Schapira Associés", "Criminal defence firms, Paris"),
               ("Paris public prosecutor's office", "Prosecution service"), ("LL.M., Harvard Law School", "Cambridge, Massachusetts"),
               ("Master of Laws, Sciences Po Law School", "Paris")]
PILLARS_EN = [("Independent", "One lawyer, one firm. Every case is handled personally, from the first hour to the final decision."),
              ("Available", f"Police custody, search, referral to the prosecutor: an on-call service is organised for criminal emergencies{T}."),
              ("Demanding", "A full reading of the case file, scrutiny of every procedural step, meticulous preparation for the hearing."),
              ("Discreet", "Professional secrecy covers every exchange. Meetings take place at the office or by video call.")]
METHOD_EN = [("Listen", "A first confidential conversation to understand the situation, the deadlines and your expectations."),
             ("Read", "A complete reading of the proceedings and a review of the lawfulness of each step."),
             ("Decide", "The options are set out clearly. The strategy is decided with you."),
             ("Defend", "Presence at interviews and hearings, information at every stage, follow-up until the decision.")]


def accordion_en():
    out = ""
    for k, ((s, *_), (n, intro, pts, juri)) in enumerate(zip(exp_items(), EN_EXP), 1):
        li = "".join(f"<li>{x}</li>" for x in pts)
        out += f"""<details class="acc-i"{" open" if k == 1 else ""}>
  <summary data-hk="{s}"><span class="acc-n">{k:02d}</span><h3 class="acc-t">{n}</h3>{PLUS}</summary>
  <div class="acc-b"><div class="acc-in">
    <p class="acc-intro">{intro}</p><ul class="acc-pts">{li}</ul>
    <p class="acc-j"><span>Courts</span>{juri}</p>
    <a class="lk" href="{h(s)}" hreflang="fr">Read more (in French) {ARR}</a>
  </div></div>
</details>"""
    return f'<div class="acc">{out}</div>' + hover_imgs([s for s, *_ in exp_items()])


def home_en():
    pil = "".join(f'<li data-rv><span class="pi-n">{ROMAN[k]}</span><h3>{a}</h3><p>{b}</p></li>' for k, (a, b) in enumerate(PILLARS_EN))
    parc = "".join(f'<li><b>{a}</b><span>{b}{T}</span></li>' for a, b in PARCOURS_EN)
    meth = "".join(f'<li data-rv><span class="mt-n">{ROMAN[i]}</span><h3>{a}</h3><p>{b}</p></li>' for i, (a, b) in enumerate(METHOD_EN))
    return f"""
<section class="hb" aria-labelledby="hb-t">
  <figure class="hb-img"><img src="assets/img/charles-tribunal.webp" alt="" width="1600" height="1000" fetchpriority="high" decoding="async"></figure>
  <div class="hb-cover" aria-hidden="true"><div class="hb-flap"><div class="hb-flap-f">
    <p class="cv-k"><span>Case file</span><span>Réf. CCP</span></p>
    <svg class="cv-m" viewBox="{VB_MONO}"><use href="#ccp-L" width="1112.9" height="558.2" x="-70" y="-409.6"/></svg>
    <p class="cv-n">Charles Culioli-Paoli</p><p class="cv-s">Criminal defence lawyer · Paris</p>
    <p class="cv-h"><i></i>Open the file</p>
  </div><div class="hb-flap-b"></div></div></div>
  <div class="hb-lamp" aria-hidden="true"></div>
  <div class="hb-in wrap">
    <p class="hb-k" data-hb>Charles Culioli-Paoli · Member of the Paris Bar{T}</p>
    <h1 id="hb-t" class="hb-h1" data-hb>Criminal defence<br><em>lawyer in Paris</em></h1>
    <p class="hb-lede" data-hb>Criminal defence for individuals and companies, from the investigation to the enforcement of the sentence, before the courts of Paris and the Essonne.</p>
    <p class="hb-act" data-hb><a class="btn btn--light" href="rendez-vous.html" hreflang="fr">Book an appointment {ARR}</a><button class="hd-urg" type="button" data-urgence><i></i>Criminal emergency</button></p>
  </div>
  <ul class="hb-bar wrap" data-hb>
    <li><span class="k">Bar</span>Paris{T}</li>
    <li><span class="k">Areas</span>Paris and the Essonne</li>
    <li><span class="k">Languages</span>French, English, Spanish, Arabic, Corsican{T}</li>
  </ul>
</section>


<section class="sec exp" aria-labelledby="exp-t"><div class="wrap split">
  <div class="split-l">
    <p class="lab" data-rv>Practice areas</p>
    <h2 id="exp-t" class="h-sec" data-lines>Practice areas <em>and expertise</em></h2>
    <p class="split-txt" data-rv>People under investigation, victims, executives: the firm acts at every stage of French criminal proceedings, in French, English or Spanish.</p>
  </div>
  <div class="split-r" data-rv>{accordion_en()}{exp_cards("en")}</div>
</div></section>

{procedure("en")}

<section class="sec av" aria-labelledby="av-t"><div class="wrap av-grid">
  <figure class="av-pic" data-par><img src="assets/img/charles-salle-pas-perdus.webp" alt="Charles Culioli-Paoli in his gown in the main hall of the Paris court" width="1600" height="1200" loading="lazy" decoding="async"></figure>
  <div class="av-txt">
    <p class="lab" data-rv>The lawyer</p>
    <h2 id="av-t" class="h-sec" data-lines>Charles <em>Culioli-Paoli</em></h2>
    <p class="av-role" data-rv>Member of the Paris Bar{T}</p>
    <p class="av-lede" data-rv>An independent criminal defence lawyer, he assists people under investigation and victims, from the investigation to the enforcement of the sentence, and handles every case personally.</p>
    {signature("en", True)}
    <p class="av-act" data-rv><button class="btn" type="button" data-bio>His background {PLUS}</button></p>
  </div>
</div></section>

{quote("Criminal defence means knowing the case file better than anyone, being present when everything is decided, and telling the client the truth.", "Charles Culioli-Paoli", '<span class="todo">wording to be approved</span>')}

{frise("en")}


<section class="ct" id="contact-en" aria-labelledby="ct-t"><div class="wrap">{band()}<div class="ct-grid">
  <div class="ct-l">
    <p class="lab" data-rv>Contact</p>
    <h2 id="ct-t" class="h-sec" data-lines>Meet <em>the firm</em></h2>
    <dl class="ct-dl" data-rv>
      <div><dt>Address</dt><dd>{SITE["address"]}{T}</dd></div>
      <div><dt>Meetings</dt><dd>At the office, by video call or by phone</dd></div>
      <div><dt>Email</dt><dd>{EMAIL}{EMAIL_T}</dd></div>
      <div><dt>Emergency</dt><dd><button class="hd-urg" type="button" data-urgence><i></i>Police custody, referral</button></dd></div>
    </dl>
  </div>
  <div class="ct-form" data-rv>
    <p class="lab">Write to the firm</p>
    {home_form("en")}
  </div>
</div></div></section>

{bio_dialog("en")}"""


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


# ----------------------------------------------------------------------------- Page Urgence pénale
UG_TABS = [
    ("gav", "Garde à vue", "Un proche vient d'être placé en garde à vue", [
        ("Droits notifiés dès le début", "La personne est informée de ses droits : garder le silence, être assistée d'un avocat, être examinée par un médecin, faire prévenir un proche.", "Art. 63-1 CPP"),
        ("Prévenir un proche", "Elle peut faire prévenir un proche et son employeur. Les enquêteurs disposent d'un délai pour le faire.", "Art. 63-2 CPP"),
        ("L'avocat dès la première heure", "Elle peut demander l'assistance d'un avocat dès le début de la mesure. Un proche peut aussi désigner l'avocat : la personne confirme ensuite ce choix.", "Art. 63-3-1 CPP"),
        ("Ce que vous pouvez faire", "Appelez le cabinet en indiquant le nom de la personne, le service d'enquête et l'heure du placement si vous la connaissez.", ""),
    ]),
    ("perq", "Perquisition", "Une perquisition a lieu ou vient d'avoir lieu", [
        ("Rester calme et observer", "Ne vous opposez pas physiquement aux enquêteurs. Notez l'heure d'arrivée, le service et le nom de l'officier si possible.", ""),
        ("Les objets saisis", "Demandez à relire le procès-verbal et vérifiez l'inventaire des objets et documents saisis avant de signer.", ""),
        ("Le secret professionnel", "Certains lieux et documents bénéficient de protections particulières. L'avocat vérifiera la régularité des opérations.", "Formulation à valider"),
        ("Ce que vous pouvez faire", "Appelez le cabinet dès la fin des opérations, ou pendant si une personne est placée en garde à vue.", ""),
    ]),
    ("def", "Déferrement", "Une personne est présentée au tribunal à l'issue de la garde à vue", [
        ("Présentation au magistrat", "À l'issue de la garde à vue, la personne peut être conduite devant le procureur de la République puis, le cas échéant, devant un juge.", ""),
        ("Comparution immédiate", "La personne peut demander un délai pour préparer sa défense. L'audience est alors renvoyée à une date ultérieure.", "Art. 397-1 CPP"),
        ("Préparer les garanties", "Justificatifs de domicile, d'emploi, de formation, de situation familiale : ces pièces comptent pour éviter une détention.", ""),
        ("Ce que vous pouvez faire", "Rassemblez ces documents et appelez le cabinet pour les transmettre à l'avocat avant l'audience.", ""),
    ]),
    ("conv", "Convocation", "Vous avez reçu une convocation de police ou de gendarmerie", [
        ("Audition libre", "Vous pouvez être entendu librement. Vous pouvez quitter les lieux à tout moment et être assisté d'un avocat.", "Art. 61-1 CPP"),
        ("Ne pas y aller seul", "Préparer l'audition avec un avocat permet de connaître le cadre de la procédure et vos droits.", ""),
        ("Conserver la convocation", "Gardez le document : il indique le service, la date et parfois la qualification des faits.", ""),
        ("Ce que vous pouvez faire", "Prenez rendez-vous avant la date indiquée, au cabinet, en visioconférence ou par téléphone.", ""),
    ]),
]


def urgence_body():
    s = SITE
    tabs = "".join(f'<button class="ug-tab" type="button" role="tab" id="ugt-{k}" aria-controls="ugp-{k}" aria-selected="{"true" if i == 0 else "false"}"{"" if i == 0 else " tabindex=\"-1\""}>{icon(k)}<span>{ROMAN[i]}</span>{n}</button>'
                   for i, (k, n, *_) in enumerate(UG_TABS))
    panels = ""
    for i, (k, n, sub, steps) in enumerate(UG_TABS):
        li = "".join(f'<li><span class="ug-n">{ROMAN[j]}</span><div><h3>{a}</h3><p>{b}</p>{f"<span class=\"ref\">{r}</span>" if r else ""}</div></li>' for j, (a, b, r) in enumerate(steps))
        panels += f'<div class="ug-p" role="tabpanel" id="ugp-{k}" aria-labelledby="ugt-{k}"{"" if i == 0 else " data-hidden"}><h2 class="ug-ph">{n} <em>{sub}</em></h2><ol class="ug-steps">{li}</ol></div>'
    return f"""<section class="ug-hero" aria-labelledby="ug-t"><svg class="ph-fil" viewBox="{VB_MONO}" aria-hidden="true" focusable="false"><use href="#ccp-L" width="1112.9" height="558.2" x="-70" y="-409.6"/></svg><div class="wrap">
  {B.crumbs([("Urgence pénale", "")])}
  <div class="ug-grid">
    <div>
      <p class="lab" data-rv><i class="ug-dot" aria-hidden="true"></i>Permanence pénale{T}</p>
      <h1 id="ug-t" data-lines>Urgence pénale : garde à vue, <em>perquisition, déferrement</em></h1>
      <p class="ug-lede" data-rv>Une personne placée en garde à vue peut demander l'assistance d'un avocat dès le début de la mesure. Un proche peut désigner Me Charles Culioli-Paoli : il suffit de communiquer son nom aux enquêteurs, ou d'appeler le cabinet.</p>
    </div>
    <div class="ug-call" data-rv>
      <p class="ug-k">{icon("tel")}Appeler le cabinet</p>
      <a class="ug-tel" href="tel:{s["tel"]}">{s["tel_display"]}</a>
      <p class="ug-tmp"><span class="todo">numéro provisoire</span><span class="todo">horaires de permanence à confirmer</span></p>
      <p class="ug-alt"><a class="btn btn--light" href="tel:{s["tel"]}">Appeler maintenant {ARR}</a><a class="lk" href="{s["whatsapp"]}" target="_blank" rel="noopener">Écrire sur WhatsApp {ARR}</a></p>
    </div>
  </div>
</div></section>

<section class="sec ug" aria-labelledby="ug-s"><div class="wrap">
  <div class="ug-head"><p class="lab" data-rv>Que faire maintenant</p><h2 id="ug-s" class="h-sec" data-lines>Quatre situations, <em>les bons réflexes</em></h2></div>
  <div class="ug-tabs" role="tablist" aria-label="Situations d'urgence">{tabs}</div>
  <div class="ug-panels">{panels}</div>
  <p class="note ug-note">Repères généraux issus du Code de procédure pénale, sans valeur de consultation. Formulation à valider par le cabinet. Les textes sont consultables sur <a href="https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006071154/" target="_blank" rel="noopener">Légifrance</a>.</p>
</div></section>
{hours_simple()}
{cta_band("Pas d'urgence immédiate ? <em>Prenons rendez-vous</em>")}"""


# ----------------------------------------------------------------------------- Page Rendez-vous
BK_OBJ = ["Premier rendez-vous", "Convocation reçue", "Proche détenu ou poursuivi", "Dossier en cours", "Entreprise ou dirigeant", "Autre demande"]
BK_FMT = [("cab", "Au cabinet", f"Paris 8e{T}", "Rencontre en personne, dans un cadre confidentiel."),
          ("visio", "Visioconférence", "Lien sécurisé", "Depuis chez vous, en France ou à l'étranger."),
          ("tel", "Téléphone", "Le cabinet vous appelle", "Pour un premier échange rapide.")]


def rdv_body():
    obj = "".join(f'<label class="chip"><input type="radio" name="objet" value="{v}"{" required" if i == 0 else ""}><span>{v}</span></label>' for i, v in enumerate(BK_OBJ))
    fmt = "".join(f'<label class="bk-card"><input type="radio" name="format" value="{k}"{" required" if i == 0 else ""}><span class="bk-c-n">{ROMAN[i]}</span>{icon(k, "ic bk-ic")}<b>{a}</b><span class="bk-c-s">{s}</span><span class="bk-c-d">{d}</span></label>' for i, (k, a, s, d) in enumerate(BK_FMT))
    steps = ["Objet", "Format", "Date", "Coordonnées", "Récapitulatif"]
    prog = "".join(f'<li{" aria-current=\"step\"" if i == 0 else ""}><span>{ROMAN[i]}</span>{n}</li>' for i, n in enumerate(steps))
    nav = lambda i: (f'<div class="bk-nav">' + (f'<button class="btn btn--ghost" type="button" data-bk-prev>Retour</button>' if i else "<span></span>")
                     + (f'<button class="btn" type="button" data-bk-next>Continuer {ARR}</button>' if i < 4 else f'<button class="btn" type="submit">Confirmer la demande {ARR}</button>') + "</div>")
    return page_head("Prendre rendez-vous <em>avec le cabinet</em>",
                     "Choisissez l'objet, le format et un créneau : <strong>Me Charles Culioli-Paoli</strong> confirme personnellement chaque rendez-vous. Pour une garde à vue en cours, utilisez la ligne d'urgence.",
                     [("Prendre rendez-vous", "")], actions=False, label="Rendez-vous") + f"""
<section class="sec sec--tight bk-sec"><div class="wrap bk-grid">
  <form class="bk" id="bk" novalidate data-err="Merci de compléter cette étape pour continuer.">
    <ol class="bk-prog" aria-label="Étapes">{prog}</ol>
    <p class="bk-live sr-only" aria-live="polite"></p>

    <fieldset class="bk-s" data-step="0"><legend class="bk-h"><span>I</span>Quel est l'objet du rendez-vous ?</legend>
      <div class="chips">{obj}</div>
      <p class="bk-urg"><i class="ug-dot" aria-hidden="true"></i>Garde à vue ou déferrement en cours ? <a href="urgence-penale.html">N'attendez pas un rendez-vous {ARR}</a></p>
      <span class="err" aria-live="polite"></span>{nav(0)}</fieldset>

    <fieldset class="bk-s" data-step="1"><legend class="bk-h"><span>II</span>Sous quel format ?</legend>
      <div class="bk-cards">{fmt}</div>
      <span class="err" aria-live="polite"></span>{nav(1)}</fieldset>

    <fieldset class="bk-s" data-step="2"><legend class="bk-h"><span>III</span>Quel créneau vous convient ?</legend>
      <p class="bk-demo"><span class="todo">créneaux de démonstration</span> Les disponibilités réelles seront reliées à l'agenda du cabinet.</p>
      <div class="bk-days" role="radiogroup" aria-label="Jour"></div>
      <div class="bk-slots" role="radiogroup" aria-label="Heure"></div>
      <noscript><div class="field"><label for="bk-date-nj">Date et heure souhaitées</label><input id="bk-date-nj" name="souhait"></div></noscript>
      <span class="err" aria-live="polite"></span>{nav(2)}</fieldset>

    <fieldset class="bk-s" data-step="3"><legend class="bk-h"><span>IV</span>Vos coordonnées</legend>
      <div class="hf-grid">
        <div class="field"><label for="bk-nom">Nom et prénom</label><input id="bk-nom" name="nom" autocomplete="name" required></div>
        <div class="field"><label for="bk-email">Adresse email</label><input id="bk-email" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="bk-tel">Téléphone</label><input id="bk-tel" name="tel" type="tel" autocomplete="tel" inputmode="tel" required></div>
      </div>
      <div class="field"><label for="bk-msg">En quelques mots (facultatif)</label><textarea id="bk-msg" name="message" rows="3" aria-describedby="bk-help"></textarea><span class="help" id="bk-help">Nature de la procédure, juridiction, échéance. Ne joignez aucune pièce.</span></div>
      <label class="check"><input type="checkbox" name="rgpd" required> <span>J'accepte que mes données soient utilisées pour organiser ce rendez-vous. Elles ne sont jamais transmises à des tiers. <a href="mentions-legales.html#donnees">Politique de confidentialité</a></span></label>
      <span class="err" aria-live="polite"></span>{nav(3)}</fieldset>

    <fieldset class="bk-s" data-step="4"><legend class="bk-h"><span>V</span>Récapitulatif</legend>
      <dl class="bk-sum"><div><dt>Objet</dt><dd data-sum="objet">À préciser</dd></div><div><dt>Format</dt><dd data-sum="format">À préciser</dd></div>
        <div><dt>Créneau</dt><dd data-sum="slot">À préciser</dd></div><div><dt>Coordonnées</dt><dd data-sum="who">À préciser</dd></div></dl>
      <p class="note">Le rendez-vous est confirmé par le cabinet, par email, dans les meilleurs délais. Les honoraires font l'objet d'une convention écrite présentée avant toute intervention.</p>
      {nav(4)}</fieldset>
  </form>
  <div class="bk-done" id="bk-done" tabindex="-1" hidden>
    <svg class="bk-seal" viewBox="{VB_MONO}" aria-hidden="true"><use href="#ccp-L" width="1112.9" height="558.2" x="-70" y="-409.6"/></svg>
    <p class="lab">Maquette</p><h2>Demande de rendez-vous <em>enregistrée</em></h2>
    <p class="bk-done-r"></p>
    <p>Dans la maquette, aucune donnée n'est transmise. Sur le site final, le cabinet confirme le créneau par email et envoie, pour une visioconférence, un lien sécurisé.</p>
    <p><a class="lk" href="index.html">Retour à l'accueil {ARR}</a></p>
  </div>
  <aside class="bk-side" aria-label="Informations pratiques">
    <div class="fiche-d"><p class="fiche-h"><span>Informations pratiques</span><span>Cabinet</span></p>
    <dl class="ph-meta"><div><dt>Adresse</dt><dd>{SITE["address"]}{T}</dd></div><div><dt>Durée</dt><dd>Environ une heure{T}</dd></div>
      <div><dt>Langues</dt><dd>Français, anglais, espagnol{T}</dd></div><div><dt>Honoraires</dt><dd><a href="honoraires.html">Convention écrite préalable</a></dd></div></dl></div>
    <div class="bk-side-u"><p class="lab">Urgence</p><p>Une garde à vue ne peut pas attendre un rendez-vous.</p><a class="hd-urg" href="urgence-penale.html"><i></i>Urgence pénale</a></div>
  </aside>
</div></section>"""


NEW_PAGES = [
    dict(slug="urgence-penale", nav="Urgence pénale", schema_label="WebPage", kw="urgence avocat pénaliste Paris",
         title="Urgence pénale à Paris : garde à vue | Culioli-Paoli",
         desc="Garde à vue, perquisition, déferrement à Paris ou en Essonne : les bons réflexes et la ligne d'urgence de Me Charles Culioli-Paoli, avocat pénaliste.",
         h1_plain="Urgence pénale : garde à vue, perquisition, déferrement"),
    dict(slug="rendez-vous", nav="Prendre rendez-vous", schema_label="WebPage", kw="rendez-vous avocat pénaliste Paris",
         title="Rendez-vous avocat pénaliste à Paris | Culioli-Paoli",
         desc="Prenez rendez-vous avec Me Charles Culioli-Paoli, avocat pénaliste à Paris : au cabinet, en visioconférence ou par téléphone, en quelques étapes.",
         h1_plain="Prendre rendez-vous avec le cabinet"),
    dict(slug="404", nav="Pièce introuvable", schema_label="WebPage", kw="page introuvable", noindex=True,
         title="Pièce introuvable : page non trouvée | Culioli-Paoli",
         desc="La page demandée ne figure pas au dossier. Retrouvez les expertises, la ligne d'urgence pénale et la prise de rendez-vous du cabinet Culioli-Paoli.",
         h1_plain="Pièce introuvable"),
    dict(slug="en", nav="English", schema_label="LegalService", kw="criminal defence lawyer Paris", lang="en",
         title="Criminal defence lawyer in Paris | Charles Culioli-Paoli",
         desc="Charles Culioli-Paoli, criminal defence lawyer in Paris: police custody, investigations, white-collar crime, extradition. Assistance in English.",
         h1_plain="Criminal defence lawyer in Paris"),
]
BODIES["urgence-penale"] = urgence_body
BODIES["rendez-vous"] = rdv_body
BODIES["en"] = home_en


def notfound_body():
    return f"""<section class="nf" aria-labelledby="nf-t"><span class="ph-kw" aria-hidden="true">404</span><div class="wrap nf-in">
  <p class="lab" data-rv>Erreur 404</p>
  <h1 id="nf-t" data-lines>Pièce <em>introuvable</em></h1>
  <p class="nf-p" data-rv>La page demandée ne figure pas au dossier. Elle a peut-être été déplacée, ou l'adresse contient une erreur.</p>
  <ul class="nf-l" data-rv>
    <li><a class="lk" href="index.html">Retour à l'accueil {ARR}</a></li>
    <li><a class="lk" href="expertises.html">Les expertises {ARR}</a></li>
    <li><a class="lk" href="rendez-vous.html">Prendre rendez-vous {ARR}</a></li>
    <li><a class="hd-urg" href="urgence-penale.html"><i></i>Urgence pénale</a></li>
  </ul>
</div></section>"""


BODIES["404"] = notfound_body


# ----------------------------------------------------------------------------- Rendu
def render(p, body):
    lang = p.get("lang", "fr")
    robots = "noindex, nofollow" if p.get("noindex") else "index, follow, max-image-preview:large"
    og = SITE["url"] + "/assets/og/" + p["slug"] + ".jpg"
    active = {"guide-amenagement-de-peine": "", "etablissements-penitentiaires": "interventions", "avocat-penaliste-essonne": "interventions",
              "avocat-centre-penitentiaire-fleury-merogis": "interventions"}.get(p["slug"], p["slug"] if p["slug"] in dict(NAV) else ("expertises" if p.get("group") in ("expertise", "procedure") else ""))
    alt = ""
    if p["slug"] in ("index", "en"):
        alt = (f'<link rel="alternate" hreflang="fr" href="{L.prod("index")}">\n'
               f'<link rel="alternate" hreflang="en" href="{SITE["url"]}/en/">\n'
               f'<link rel="alternate" hreflang="x-default" href="{L.prod("index")}">\n')
    canon = SITE["url"] + "/en/" if p["slug"] == "en" else L.prod(p["slug"])
    jl = B.jsonld(dict(p, nav=p.get("nav", ""), crumbs=p.get("crumbs", [])))
    return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(p["title"])}</title>
<meta name="description" content="{E(p["desc"])}">
<meta name="robots" content="{robots}">
<link rel="canonical" href="{canon}">
{alt}<meta property="og:type" content="{"article" if p.get("schema") == "Article" else "website"}">
<meta property="og:locale" content="{"en_GB" if lang == "en" else "fr_FR"}">
<meta property="og:site_name" content="Charles Culioli-Paoli, avocat">
<meta property="og:title" content="{E(p["title"])}">
<meta property="og:description" content="{E(p["desc"])}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="{og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0E1520">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..600&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;1,8..60,400&family=Manrope:wght@400;500;600&family=Mrs+Saint+Delafield&display=swap">
<link rel="icon" href="{B.FAVICON}">
<link rel="stylesheet" href="assets/site.css">
<script>try{{if(sessionStorage.getItem("ccp-v")==="1")document.documentElement.classList.add("veil-in")}}catch(e){{}}</script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer></script>
<script src="https://unpkg.com/lenis@1.1.13/dist/lenis.min.js" defer></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" defer></script>
<script type="application/ld+json">
{jl}
</script>
</head>
<body class="pg-{p["slug"]}">
{chrome_top(active, lang)}
<main id="contenu" data-slug="{p["slug"]}" data-lang="{lang}">
{L.local_links(body)}
</main>
{chrome_bottom(lang)}
<script src="assets/site.js" defer></script>
</body>
</html>
"""


def dropcap(body):
    """Lettrine sur le premier paragraphe de prose des pages intérieures."""
    if '<p class="lede-l">' in body:
        return body.replace('<p class="lede-l">', '<p class="lede-l dc">', 1)
    return re.sub(r'(<div class="prose[^"]*"[^>]*>\s*(?:<h2[^>]*>.*?</h2>\s*)?)<p>', r'\1<p class="dc">', body, count=1, flags=re.S)


KW = {"avocat-penaliste-paris": "Paris", "avocat-droit-penal-des-affaires": "Affaires", "avocat-extradition": "Extradition",
      "avocat-droit-penal-international": "International", "avocat-amenagement-de-peine": "Peine", "avocat-cybercriminalite": "Cyber",
      "avocat-plaidoirie-penale": "Audience", "avocat-garde-a-vue-paris": "Garde à vue", "avocat-penaliste-essonne": "Essonne",
      "avocat-centre-penitentiaire-fleury-merogis": "Fleury", "charles-culioli-paoli-avocat": "Cabinet", "interventions": "Juridictions",
      "honoraires": "Honoraires", "contact": "Contact", "expertises": "Expertises", "etablissements-penitentiaires": "Détention",
      "ressources": "Ressources", "guide-amenagement-de-peine": "Guide", "urgence-penale": "Urgence", "rendez-vous": "Rendez-vous"}


def inner_dress(slug, body):
    """Ouverture propre à chaque page : mot-clé en filigrane, puis bande photographique révélée au défilement."""
    kw = KW.get(slug)
    if kw:
        span = f'<span class="ph-kw" aria-hidden="true">{kw}</span>'
        body = re.sub(r'(<section class="(?:ph|ug-hero)"[^>]*>)<svg class="ph-fil".*?</svg>', r"\1" + span, body, count=1, flags=re.S)
    img = IMG.get(slug)
    if img and '<section class="ph">' in body:
        i = body.index('<section class="ph">')
        j = body.index("</section>", i) + len("</section>")
        fig = (f'<figure class="ph-ph"><div class="ph-ph-in"><img src="assets/img/{img}" alt="" width="1600" height="1000" loading="lazy" decoding="async"></div></figure>')
        body = body[:j] + fig + body[j:]
    return body


# ----------------------------------------------------------------------------- Signatures des pages intérieures
def signature(lang="fr", small=False):
    """Signature manuscrite PROVISOIRE : tracé typographique, à remplacer par la signature réelle (fichier SVG du client)."""
    tmp = "Signature provisoire · à remplacer par la signature réelle" if lang == "fr" else "Temporary signature · to be replaced with the real one"
    return f"""<figure class="sig{" sig--s" if small else ""}" data-sig>
  <svg class="sig-svg" viewBox="0 0 560 150" aria-hidden="true" focusable="false"><text x="14" y="104" textLength="520" lengthAdjust="spacingAndGlyphs">Charles Culioli-Paoli</text></svg>
  <figcaption class="sig-tmp">{tmp}</figcaption>
</figure>"""


def exp_cards(lang="fr"):
    """Mobile : les expertises en grandes cartes photographiques à faire glisser (l'accordéon reste sur ordinateur)."""
    items = exp_items(True)
    go = "Voir l'expertise" if lang == "fr" else "Read more"
    hl = ' hreflang="fr"' if lang == "en" else ""
    out = ""
    for k, (sl, n, intro, *_r) in enumerate(items, 1):
        if lang == "en":
            n, intro = (EN_EXP[k - 1][0], EN_EXP[k - 1][1]) if k - 1 < len(EN_EXP) else ("Police custody", "The rights of a person in police custody and the lawyer's role from the first hour.")
        txt = re.sub("<[^>]+>", "", intro)
        txt = txt.split(". ")[0].rstrip(".") + "."
        im = f'<img src="assets/img/{IMG[sl]}" alt="" width="600" height="750" loading="lazy" decoding="async">' if sl in IMG else ""
        out += (f'<li class="exc-i"><a href="{h(sl)}"{hl}><span class="exc-ph">{im}</span><span class="exc-n">{k:02d}</span>'
                f'<span class="exc-t">{n}</span><span class="exc-p">{txt}</span><span class="exc-go">{go} {ARR}</span></a></li>')
    lab = "Expertises" if lang == "fr" else "Practice areas"
    return f"""<div class="exc"><ol class="exc-l" aria-label="{lab}" tabindex="0">{out}</ol>
<p class="exc-c" aria-hidden="true"><b>01</b><span>/ {len(items):02d}</span><i><em></em></i></p></div>"""


CONV = [
    ("I", "Le forfait", "Adapté aux interventions bien délimitées.",
     [("Exemples", "Assistance en garde à vue, audience correctionnelle, requête en aménagement de peine"),
      ("Montant", 'Fixé dans la convention, avant toute diligence<span class="todo">montants à confirmer</span>')]),
    ("II", "Le temps passé", "Adapté aux dossiers dont la durée est difficile à prévoir.",
     [("Exemples", "Information judiciaire, droit pénal des affaires"),
      ("Taux horaire", 'Précisé dans la convention<span class="todo">taux à confirmer</span>'),
      ("Suivi", "Relevé détaillé des diligences communiqué")]),
    ("III", "L'honoraire complémentaire de résultat", "Il peut s'ajouter à un honoraire fixe lorsque la convention le prévoit.",
     [("Principe", "Toujours en complément d'un honoraire fixe"),
      ("Limite", "La loi interdit un honoraire fixé uniquement en fonction du résultat")]),
]


def conventions():
    cards = ""
    for n, t, d, kv in CONV:
        dl = "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in kv)
        cards += f"""<li class="cvn-c" data-rv>
  <p class="cvn-h"><span>Convention · {n}</span><span>Réf. CCP · HON</span></p>
  <h3>{t}</h3><p class="cvn-d">{d}</p><dl class="cvn-kv">{dl}</dl>
  <p class="cvn-f" aria-hidden="true"><span>Lu et approuvé</span><i></i></p>
</li>"""
    return f"""<section class="chap chap--wide"><span class="chap-num">II.</span><div class="chap-head" style="grid-column:3/13"><span class="label">Conventions</span><h2 id="trois-modes-de-convention" data-split>Trois modes <em>de convention</em></h2></div>
  <div class="chap-body"><ol class="cvn">{cards}</ol>
  <p class="small muted cvn-note">Chaque mission fait l'objet d'une convention d'honoraires écrite (article 10 de la loi n° 71-1130 du 31 décembre 1971). Aucun montant n'est affiché tant que le cabinet ne l'a pas validé.</p></div></section>"""


def sign_honoraires(body):
    i = body.index("<h3>Le forfait</h3>")
    j = body.index("<h3>L'aide juridictionnelle</h3>")
    body = body[:i] + body[j:]
    k = body.index("</section></div></section>", body.index('<section class="doc">'))
    return body[:k] + "</section>" + conventions() + "</div></section>" + body[k + len("</section></div></section>"):]


PLAN = """<svg class="pl8" viewBox="0 0 600 520" role="img" aria-labelledby="pl8-t">
  <title id="pl8-t">Plan stylisé du 8e arrondissement situant le cabinet rue du Faubourg Saint-Honoré, entre l'Étoile et le parc Monceau</title>
  <defs><pattern id="pl8-g" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><path d="M0 0H26V26" fill="none" class="pl8-blk"/></pattern></defs>
  <rect width="600" height="520" class="pl8-bg"/>
  <rect width="600" height="520" fill="url(#pl8-g)"/>
  <text x="572" y="150" class="pl8-arr" text-anchor="end">VIII<tspan dy="-80" font-size="44">e</tspan></text>
  <path d="M-10 468 C 110 430 210 500 330 470 S 520 418 612 452" class="pl8-seine"/>
  <text class="pl8-l pl8-l--w"><textPath href="#pl8-sp" startOffset="58%">La Seine</textPath></text>
  <path id="pl8-sp" d="M-10 468 C 110 430 210 500 330 470 S 520 418 612 452" fill="none"/>
  <ellipse cx="330" cy="168" rx="58" ry="40" class="pl8-park"/>
  <text x="330" y="172" class="pl8-l" text-anchor="middle">Parc Monceau</text>
  <g class="pl8-av">
    <path d="M118 312 L 196 196"/><path d="M118 312 L 290 186"/><path d="M118 312 L 470 404"/><path d="M118 312 L 40 210"/>
    <path d="M118 312 L 20 330"/><path d="M118 312 L 60 430"/><path d="M118 312 L 170 440"/><path d="M118 312 L 300 300"/>
  </g>
  <path id="pl8-fsh" d="M196 196 C 270 232 360 280 498 360" class="pl8-main"/>
  <text class="pl8-l"><textPath href="#pl8-fsh" startOffset="18%">Rue du Faubourg Saint-Honoré</textPath></text>
  <text class="pl8-l pl8-l--s"><textPath href="#pl8-ce" startOffset="30%">Champs-Élysées</textPath></text>
  <path id="pl8-ce" d="M118 312 L 470 404" fill="none"/>
  <circle cx="118" cy="312" r="20" class="pl8-pl"/><text x="118" y="352" class="pl8-l" text-anchor="middle">Étoile</text>
  <rect x="458" y="392" width="26" height="26" class="pl8-pl"/><text x="471" y="440" class="pl8-l" text-anchor="middle">Concorde</text>
  <g class="pl8-pin" transform="translate(206 204)"><circle r="30" class="pl8-halo"/><circle r="9" class="pl8-dot"/><path d="M-14 -14 L -46 -58 H -150" class="pl8-lead"/>
    <text x="-150" y="-68" class="pl8-cab">Le cabinet</text></g>
</svg>"""


def contact_panels():
    rows = [("pin", "Adresse", f"{SITE['address']}{T}"),
            ("pin", "Bureau secondaire", f"Massy, Essonne{T}"),
            ("cal", "Rendez-vous", f'<a class="ct-a" href="rendez-vous.html">Au cabinet, en visioconférence ou par téléphone {ARR}</a>'),
            ("conv", "E-mail", f"{EMAIL}{EMAIL_T}"),
            ("def", "Langues", f"Français, anglais, espagnol, arabe, corse{T}"),
            ("gav", "Urgence pénale", '<button class="hd-urg" type="button" data-urgence><i></i>Afficher le numéro</button>')]
    dl = "".join(f"<div><dt>{icon(i)}{a}</dt><dd>{b}</dd></div>" for i, a, b in rows)
    q = SITE["address"].replace(" ", "+").replace(",", "")
    return f"""<section class="ctp" aria-labelledby="ctp-t"><div class="wrap ctp-grid">
  <div class="ctp-l">
    <p class="lab" data-rv>Coordonnées</p>
    <h2 id="ctp-t" class="h-sec" data-lines>Le cabinet, <em>Paris 8e</em></h2>
    <dl class="ct-dl ctp-dl" data-rv>{dl}</dl>
  </div>
  <figure class="ctp-map" data-rv>{PLAN}
    <figcaption><span>Plan stylisé, sans échelle, à titre indicatif.</span><a class="lk" href="https://www.openstreetmap.org/search?query={q}" target="_blank" rel="noopener">Ouvrir un plan détaillé {ARR}</a></figcaption>
  </figure>
</div></section>"""


def sign_contact(body):
    i = body.index('<section class="doc">')
    body = body[:i] + contact_panels() + body[i:]
    a = body.index('<section class="chap"><span class="chap-num">II.</span>')
    b = body.index("</section>", body.index("</dl></div>", a)) + len("</section>")
    return body[:a] + body[b:]


JUR_IMG = [("jur-tj", "charles-tribunal.webp"), ("jur-ca", "charles-salle-pas-perdus.webp"), ("jur-jap", "notes-carnet.webp"),
           ("jur-pen", "galerie-couloir.webp"), ("jur-enq", "paris-rue-haussmannienne.webp")]
DEP = {"75": "Paris", "91": "Essonne", "92": "Hauts-de-Seine", "93": "Seine-Saint-Denis", "94": "Val-de-Marne", "77": "Seine-et-Marne", "78": "Yvelines", "95": "Val-d'Oise"}


def sign_repertoire(slug, body):
    """Juridictions et établissements : tableaux traités en répertoire, avec aperçu au survol."""
    if slug == "interventions":
        keys = iter(k for k, _ in JUR_IMG)
        body = body.replace('<div class="table-wrap"><table>', '<div class="table-wrap rep"><table>', 1)
        body = re.sub(r"<tr><th scope=\"row\">", lambda m: f'<tr data-hk="{next(keys, "")}"><th scope="row">', body)
        im = "".join(f'<img data-k="{k}" src="assets/img/{f}" alt="" width="600" height="750" loading="lazy" decoding="async">' for k, f in JUR_IMG)
        body += f'<div class="hov" aria-hidden="true">{im}</div>'
    elif slug == "etablissements-penitentiaires":
        body = body.replace('<div class="table-wrap"><table>', '<div class="table-wrap rep rep--etab"><table>', 1)
        seen = []

        def tag(m):
            d = re.search(r"\((\d\d)\)", m.group(0))
            d = d.group(1) if d else ""
            if d and d not in seen:
                seen.append(d)
            return m.group(0).replace("<tr ", f'<tr data-hk="dep-{d}" ', 1) if d else m.group(0)
        body = re.sub(r'<tr data-region="[a-z]+">.*?</tr>', tag, body, flags=re.S)
        cards = "".join(f'<div class="hov-t" data-k="dep-{d}"><b>{d}</b><span>{DEP.get(d, "")}</span></div>' for d in seen)
        body += f'<div class="hov hov--t" aria-hidden="true">{cards}</div>'
    return body


def sign_cabinet(body):
    blk = f"""<section class="sig-s" aria-label="Signature"><div class="wrap sig-in">
  <p class="sig-q" data-rv>Chaque dossier est suivi personnellement, de la première heure à la décision définitive.</p>
  {signature("fr")}
  <p class="sig-n">Charles Culioli-Paoli<span>Avocat au Barreau de Paris{T}</span></p>
</div></section>"""
    i = body.index('<section class="cta">')
    return body[:i] + blk + body[i:]


SIGN = {"honoraires": lambda b: sign_honoraires(b), "contact": lambda b: sign_contact(b),
        "interventions": lambda b: sign_repertoire("interventions", b),
        "etablissements-penitentiaires": lambda b: sign_repertoire("etablissements-penitentiaires", b),
        "charles-culioli-paoli-avocat": lambda b: sign_cabinet(b)}


def main():
    n = 0
    for p in list(B.PAGES) + NEW_PAGES:
        slug = p["slug"]
        if slug in BODIES:
            body = BODIES[slug]()
        elif p.get("sections"):
            body = B.expertise_page(p)
        else:
            continue
        body = re.sub(r'<figure class="ph-(?:band|img)".*?</figure>', "", body, flags=re.S)
        body = B.anchors(body)
        body = re.sub(r'href="(?:/contact/|contact\.html)"([^>]*)>(\s*)Prendre rendez-vous', r'href="rendez-vous.html"\1>\2Prendre rendez-vous', body)
        if slug not in ("index", "en"):
            body = dropcap(body)
            body = inner_dress(slug, body)
        if slug in SIGN:
            body = SIGN[slug](body)
        # tableaux défilants : atteignables au clavier et nommés
        body = re.sub(r'<div class="table-wrap([^"]*)">', r'<div class="table-wrap\1" tabindex="0" role="region" aria-label="Tableau">', body)
        open(os.path.join(HERE, h(slug)), "w", encoding="utf-8").write(render(p, body))
        n += 1
    og = []
    for p in list(B.PAGES) + NEW_PAGES:
        if p["slug"] in BODIES or p.get("sections"):
            og.append(dict(slug=p["slug"], h1=re.sub("<[^>]+>", "", p.get("h1_plain", "")), nav=p.get("nav", ""), lang=p.get("lang", "fr")))
    json.dump(og, open(os.path.join(HERE, "og_pages.json"), "w"), ensure_ascii=False)
    for p in NEW_PAGES:
        print(p["slug"], len(p["title"]), len(p["desc"]))
    print(n, "pages écrites")


if __name__ == "__main__":
    main()
