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
          f'<symbol id="i-cab" viewBox="0 0 32 32"><path d="M4 12 16 5l12 7M6 12h20M8 14.5v9M13 14.5v9M19 14.5v9M24 14.5v9M5 26h22M4 28.5h24"/></symbol><symbol id="i-visio" viewBox="0 0 32 32"><path d="M4 8.5h17v13H4zM21 13.5l6.5-3.5v10l-6.5-3.5M9 26h7M12.5 21.5V26"/></symbol><symbol id="i-tel" viewBox="0 0 32 32"><path d="M10 4.5h3.5l2 6-2.8 2a14 14 0 0 0 7.8 7.8l2-2.8 6 2V23a3 3 0 0 1-3 3C14.5 26 6 17.5 6 7.5a3 3 0 0 1 3-3z"/></symbol><symbol id="i-gav" viewBox="0 0 32 32"><path d="M16 4a12 12 0 1 1 0 24 12 12 0 1 1 0-24M16 9v7l5 3"/></symbol><symbol id="i-perq" viewBox="0 0 32 32"><path d="M13.5 5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 1 1 0-17M19.8 19.8 27.5 27.5"/></symbol><symbol id="i-def" viewBox="0 0 32 32"><path d="M16 5v21.5M10 27h12M6 9.5h20M6 9.5 3 17h6zM26 9.5 23 17h6zM3 17a3 3 0 0 0 6 0M23 17a3 3 0 0 0 6 0"/></symbol><symbol id="i-conv" viewBox="0 0 32 32"><path d="M4 8h24v16H4zM4 8.5l12 9 12-9"/></symbol><symbol id="i-pin" viewBox="0 0 32 32"><path d="M16 28s-9-8.5-9-15a9 9 0 0 1 18 0c0 6.5-9 15-9 15zM16 10a3 3 0 1 1 0 6 3 3 0 1 1 0-6"/></symbol><symbol id="i-cal" viewBox="0 0 32 32"><path d="M5 8h22v19H5zM5 13h22M11 5v6M21 5v6"/></symbol><filter id="duo" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".33 .33 .33 0 0 .33 .33 .33 0 0 .33 .33 .33 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues=".078 .47 .95"/><feFuncG type="table" tableValues=".066 .44 .925"/><feFuncB type="table" tableValues=".056 .395 .87"/></feComponentTransfer></filter></defs></svg>')


FAVICON = ("data:image/svg+xml," + __import__("urllib.parse", fromlist=["quote"]).quote(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-170 -609.6 1312.9 879.6"><rect x="-170" y="-609.6" width="1312.9" height="879.6" rx="150" fill="#0E1520"/>'
    f'<path fill="#C9A86A" d="{_LP["letters"]}"/></svg>'))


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
    links = "".join(f'<li{" class=\"has-mega\"" if s == "expertises" else ""}><a href="{h(s)}"{hl}{" aria-current=\"page\"" if s == active else ""}><span class="rl"><span>{l}</span><span aria-hidden="true">{l}</span></span></a>{mega(lang) if s == "expertises" else ""}</li>' for s, l in nav)
    mlinks = "".join(f'<li><a href="{h(s)}"{hl}{" aria-current=\"page\"" if s == active else ""}><span>{ROMAN[i]}</span><b>{l}</b>{ARR}</a>{mnav_sub(lang) if s == "expertises" else ""}</li>' for i, (s, l) in enumerate(nav))
    return f"""{SPRITE}
{loader()}
<a class="skip" href="#contenu">{t["skip"]}</a>
<div class="print-h">{logo("lg--pr", tag=False)}<p>Charles Culioli-Paoli · {t["tagline"]}<br>{SITE["address"]} · {SITE["url"].replace("https://", "")}</p></div>
<div class="veil" aria-hidden="true">{logo("veil-logo", tag=False)}</div>
<div class="sp" aria-hidden="true"><i></i></div>
<div class="cur" aria-hidden="true"><i></i></div>
<div class="mock-flag"><button class="mf-b" type="button" aria-expanded="false"><b>Univers F<span class="mf-x"> · Institution</span></b></button><span class="mf-l">{t["flag"]}</span></div>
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


def exp_names(lang="fr"):
    items = exp_items(True)
    if lang == "fr":
        return [(sl, n) for sl, n, *_ in items]
    en = [x[0] for x in EN_EXP] + ["Police custody"]
    return [(sl, en[k] if k < len(en) else n) for k, (sl, n, *_) in enumerate(items)]


def mega(lang="fr"):
    """Panneau des expertises sous l'entrée « Expertises » du menu."""
    hl = ' hreflang="fr"' if lang == "en" else ""
    li = "".join(f'<li><a href="{h(sl)}"{hl}><span>{k:02d}</span>{n}</a></li>' for k, (sl, n) in enumerate(exp_names(lang), 1))
    k, all_, urg, txt = (("Expertises", "Toutes les expertises", "Urgence pénale",
                          "Personnes mises en cause, victimes, dirigeants : le cabinet intervient à chaque étape de la procédure pénale.")
                         if lang == "fr" else
                         ("Practice areas", "All practice areas", "Criminal emergency",
                          "People under investigation, victims, executives: the firm acts at every stage of criminal proceedings."))
    return f"""<div class="mega"><div class="mega-in">
  <p class="mega-k">{k}</p>
  <ol class="mega-l">{li}</ol>
  <div class="mega-r"><svg class="mega-m" viewBox="{VB_MONO}" aria-hidden="true" focusable="false"><use href="#ccp-L" width="1112.9" height="558.2" x="-70" y="-409.6"/></svg>
    <p>{txt}</p><a class="lk" href="expertises.html"{hl}>{all_} {ARR}</a><a class="mega-u" href="urgence-penale.html"{hl}><i></i>{urg}</a></div>
</div></div>"""


def mnav_sub(lang="fr"):
    hl = ' hreflang="fr"' if lang == "en" else ""
    li = "".join(f'<li><a href="{h(sl)}"{hl}><span>{k:02d}</span>{n}</a></li>' for k, (sl, n) in enumerate(exp_names(lang), 1))
    lab = "Les huit expertises" if lang == "fr" else "The eight practice areas"
    return f'<details class="mnav-sub"><summary>{lab}{PLUS}</summary><ul>{li}</ul></details>'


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
      <div class="ft-card"><p class="fiche-h"><span>{"Cabinet" if lang == "fr" else "Office"}</span><span>Réf. CCP</span></p><p class="ft-addr">{s["address"]}{T}</p><p class="ft-rdv">{t["ft_rdv"]}</p><p class="ft-hr"><span>{"Horaires" if lang == "fr" else "Hours"}</span>{"Du lundi au vendredi" if lang == "fr" else "Monday to Friday"}{T}</p></div>
    </div>{note}
    <div class="ft-grid">
      <div><h2>{t["ft_cab"]}</h2><ul><li><a href="charles-culioli-paoli-avocat.html"{hl}>Charles Culioli-Paoli</a></li><li><a href="honoraires.html"{hl}>{"Honoraires" if lang == "fr" else "Fees"}</a></li><li><a href="rendez-vous.html"{hl}>{t["rdv"]}</a></li><li><a href="contact.html"{hl}>Contact</a></li></ul></div>
      <div><h2>{t["ft_exp"]}</h2><ul>{exp}<li><a href="avocat-garde-a-vue-paris.html"{hl}>{gav}</a></li></ul></div>
      <div><h2>{t["ft_jur"]}</h2><ul><li><a href="avocat-penaliste-paris.html"{hl}>Paris</a></li><li><a href="avocat-penaliste-essonne.html"{hl}>Essonne</a></li><li><a href="etablissements-penitentiaires.html"{hl}>{"Établissements pénitentiaires" if lang == "fr" else "Prisons"}</a></li><li><a href="avocat-centre-penitentiaire-fleury-merogis.html"{hl}>Fleury-Mérogis</a></li></ul></div>
      <div><h2>{t["ft_join"]}</h2><ul><li>{EMAIL}{EMAIL_T}</li><li><a class="ft-urg" href="urgence-penale.html"{hl}><i></i>{t["urg"]}</a></li><li><a href="{s["whatsapp"]}" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="{t["other_href"]}" hreflang="{t["other"]}" lang="{t["other"]}">{t["other_label"]}</a></li></ul></div>
    </div>
    <div class="ft-end"><span>© {datetime.date.today().year} {t["copy"]}{T}. {t["disclaimer"]}</span>
      <span><a href="mentions-legales.html"{hl}>{t["legal"]}</a><a href="mentions-legales.html#donnees"{hl}>{t["privacy"]}</a><a href="brief-photo.html"{hl}>{"Brief photo (document de travail)" if lang == "fr" else "Photo brief (working document)"}</a><button class="ft-theme" type="button" data-theme-t data-l="{"Thème sombre|Thème clair" if lang == "fr" else "Dark theme|Light theme"}">{"Thème sombre" if lang == "fr" else "Dark theme"}</button></span></div>
  </div>
  <svg class="ft-mono" viewBox="{VB_MONO}" aria-hidden="true" focusable="false"><use href="#ccp-L" width="1112.9" height="558.2" x="-70" y="-409.6"/></svg>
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
    else:
        m = '<div class="fiche-d fiche-d--min" data-rv><p class="fiche-h"><span>Fiche</span><span>Réf. CCP</span></p></div>'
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
    return f"""<section class="cta"><div class="wrap"><div class="cta-in">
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


def accordion(gav=False, tag="h3", open_first=True, imgs=True):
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
    return f'<div class="acc">{out}</div>' + (hover_imgs([s for s, *_ in exp_items(gav)]) if imgs else "")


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
SEAL = '<svg class="bk-seal" viewBox="-70 -409.6 1112.9 479.6" aria-hidden="true" focusable="false"><use href="#ccp-L" width="1112.9" height="558.2" x="-70" y="-409.6"/></svg>'


def home_form(lang="fr"):
    if lang == "en":
        prof = "".join(f'<label class="chip"><input type="radio" name="profil" value="{v}"><span>{v}</span></label>'
                       for v in ("Person under investigation", "Victim", "Relative of the person concerned", "Company or executive"))
        dom = "".join(f'<label class="chip"><input type="radio" name="domaine" value="{n}"><span>{n}</span></label>' for n, *_ in EN_EXP) + \
            '<label class="chip"><input type="radio" name="domaine" value="Not sure"><span>Not sure</span></label>'
        return f"""<form id="contact-form" class="form hf" novalidate data-err="Please complete the required fields and accept the privacy policy."><p class="fiche-h frm-h"><span>Write to the firm</span><span>Réf. CCP · Contact</span></p>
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
    <div class="form-success" id="form-success" tabindex="-1" hidden>{SEAL}<p class="lab">Mock-up</p><h3>Request ready to be sent</h3><p>No data is transmitted in this mock-up. On the live site, the firm will confirm receipt by email.</p></div>"""
    prof = "".join(f'<label class="chip"><input type="radio" name="profil" value="{v}"><span>{v}</span></label>'
                   for v in ("Personne mise en cause", "Victime", "Proche d'une personne concernée", "Entreprise ou dirigeant"))
    return f"""<form id="contact-form" class="form hf" novalidate><p class="fiche-h frm-h"><span>Formulaire</span><span>Réf. CCP · Contact</span></p>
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
    <div class="form-success" id="form-success" tabindex="-1" hidden>{SEAL}<p class="lab">Maquette</p><h3>Demande prête à être envoyée</h3><p>Dans la maquette, aucune donnée n'est transmise. Sur le site final, le cabinet confirmera la réception par email.</p></div>"""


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


FR_LOGO = {"École de droit de Sciences Po": ("logo-sciences-po.svg", "Sciences Po", 359, 56),
           "Sciences Po Law School": ("logo-sciences-po.svg", "Sciences Po", 359, 56),
           "Harvard Law School": ("logo-harvard-law-school.svg", "Harvard Law School", 214, 75)}


def fr_logo(org):
    if org not in FR_LOGO:
        return '<span class="fr-lg fr-lg--none" aria-hidden="true"></span>'
    f, alt, w, hh = FR_LOGO[org]
    return f'<span class="fr-lg"><img src="assets/img/{f}" alt="{alt}" width="{w}" height="{hh}" loading="lazy" decoding="async"></span>'


def frise(lang="fr"):
    li = "".join(f'<li class="fr-i"><span class="fr-n">{ROMAN[i]}</span>{fr_logo(b)}<p class="fr-k">{k}</p><h3>{a}</h3><p class="fr-p"><b>{b}</b>{T}</p><p class="fr-d">{d}</p></li>'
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
  <div class="split-r" data-rv>{accordion(True, imgs=False)}{exp_cards(imgs=False)}</div>
</div></section>

{map3d_f()}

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


<section class="ct" id="rencontrer" aria-labelledby="ct-t"><div class="wrap"><div class="ct-grid">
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


def accordion_en(imgs=True):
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
    return f'<div class="acc">{out}</div>' + (hover_imgs([s for s, *_ in exp_items()]) if imgs else "")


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
  <div class="split-r" data-rv>{accordion_en(False)}{exp_cards("en", False)}</div>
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


<section class="ct" id="contact-en" aria-labelledby="ct-t"><div class="wrap"><div class="ct-grid">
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


HUB_GROUPS = [("L'enquête", ["avocat-garde-a-vue-paris", "avocat-penaliste-paris"]),
              ("L'audience", ["avocat-plaidoirie-penale"]),
              ("Après la condamnation", ["avocat-amenagement-de-peine"]),
              ("International", ["avocat-extradition", "avocat-droit-penal-international"]),
              ("Domaines spécialisés", ["avocat-droit-penal-des-affaires", "avocat-cybercriminalite"])]


def hub_index():
    items = {x[0]: x for x in exp_items(True)}
    seen, out, k = [], "", 0
    groups = [(t, [x for x in sl if x in items]) for t, sl in HUB_GROUPS]
    rest = [x for x in items if not any(x in sl for _, sl in groups)]
    if rest:
        groups.append(("Autres expertises", rest))
    for g, (title, slugs) in enumerate(groups):
        rows = ""
        for sl in slugs:
            k += 1
            _, n, intro, pts, juri = items[sl]
            seen.append(sl)
            txt = re.sub("<[^>]+>", "", intro).split(". ")[0].rstrip(".") + "."
            tags = "".join(f"<li>{re.sub('<[^>]+>', '', x if isinstance(x, str) else x[0])}</li>" for x in pts[:4])
            tags = f'<ul class="hx-tags">{tags}</ul>' if tags else ""
            rows += (f'<li class="hx" data-rv><a href="{h(sl)}" data-hk="{sl}"><span class="hx-n">{k:02d}</span>'
                     f'<span class="hx-m"><h3 class="hx-t">{n}</h3><span class="hx-p">{txt}</span>{tags}</span>'
                     f'<span class="hx-j"><span>Juridictions</span>{re.sub("<[^>]+>", "", juri)}</span><span class="hx-go">{ARR}</span></a></li>')
        out += (f'<section class="hxg" aria-labelledby="hxg-{g}"><header class="hxg-h" data-rv><span class="hxg-n">{ROMAN[g]}</span>'
                f'<h2 id="hxg-{g}">{title}</h2><span class="hxg-c">{len(slugs):02d} expertise{"s" if len(slugs) > 1 else ""}</span></header><ol class="hx-l">{rows}</ol></section>')
    return out + hover_imgs(seen)


def expertises_hub():
    n = len(exp_items(True))
    return page_head("Huit expertises, <em>une seule exigence</em>",
                     "Le cabinet de <strong>Me Charles Culioli-Paoli</strong> intervient du premier acte d'enquête à l'exécution de la peine, pour les personnes mises en cause comme pour les victimes, à Paris et en Essonne.",
                     [("Expertises", "")], label="Expertises",
                     meta=[("Expertises", f"{n:02d} domaines"), ("Territoires", "Paris et Essonne"),
                           ("Publics", "Personnes mises en cause, victimes, entreprises")]) + f"""
<section class="sec hub"><div class="wrap">
  <div class="hub-h"><p class="lab" data-rv>Sommaire</p><p class="hub-k" data-rv>Classées selon l'étape de la procédure<span class="todo">classement à valider</span></p></div>
  {hub_index()}
  <aside class="hub-note" data-rv><p class="fiche-h"><span>Mention</span><span>Réf. CCP</span></p><p>Les domaines présentés sont des domaines d'activité dominante. Ils ne constituent pas des mentions de spécialisation délivrées par le Conseil national des barreaux.</p></aside>
</div></section>""" + situations() + cta_band()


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
    <p class="fiche-h frm-h"><span>Demande de rendez-vous</span><span>Réf. CCP · RDV</span></p>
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
</div><svg class="nf-m" viewBox="{VB_MONO}" aria-hidden="true" focusable="false"><use href="#ccp-L" width="1112.9" height="558.2" x="-70" y="-409.6"/></svg></section>"""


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
<link rel="icon" href="{FAVICON}">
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
      "honoraires": "Honoraires", "contact": "Contact", "etablissements-penitentiaires": "Détention",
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


def exp_cards(lang="fr", imgs=True):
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
        im = f'<img src="assets/img/{IMG[sl]}" alt="" width="600" height="750" loading="lazy" decoding="async">' if (imgs and sl in IMG) else ""
        out += (f'<li class="exc-i"><a href="{h(sl)}"{hl}><span class="exc-ph">{im}</span><span class="exc-n">{k:02d}</span>'
                f'<span class="exc-t">{n}</span><span class="exc-p">{txt}</span><span class="exc-go">{go} {ARR}</span></a></li>')
    lab = "Expertises" if lang == "fr" else "Practice areas"
    return f"""<div class="exc{"" if imgs else " exc--txt"}"><ol class="exc-l" aria-label="{lab}" tabindex="0">{out}</ol>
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
    return hon_steps() + f"""<section class="chap chap--wide"><span class="chap-num">III.</span><div class="chap-head" style="grid-column:3/13"><span class="label">Conventions</span><h2 id="trois-modes-de-convention" data-split>Trois modes <em>de convention</em></h2></div>
  <div class="chap-body"><ol class="cvn">{cards}</ol>
  <p class="small muted cvn-note">Chaque mission fait l'objet d'une convention d'honoraires écrite (article 10 de la loi n° 71-1130 du 31 décembre 1971). Aucun montant n'est affiché tant que le cabinet ne l'a pas validé.</p></div></section>"""


HON_STEPS = [
    ("Premier échange", "Les honoraires sont présentés lors du premier échange. Ils tiennent compte de la complexité du dossier, du temps à consacrer, de l'urgence et des diligences nécessaires."),
    ("Convention écrite", "La convention précise le montant ou le mode de calcul des honoraires avant toute intervention, comme l'impose l'article 10 de la loi du 31 décembre 1971."),
    ("Suivi", "Lorsque la convention retient le temps passé, un relevé détaillé des diligences est communiqué."),
]


def hon_steps():
    li = "".join(f'<li class="hs-i" data-rv><span class="hs-n">{k:02d}</span><h3>{a}</h3><p>{b}</p></li>' for k, (a, b) in enumerate(HON_STEPS, 1))
    return f"""<section class="chap chap--wide" id="deroule"><span class="chap-num">II.</span><div class="chap-head" style="grid-column:3/13"><span class="label">Déroulé</span><h2 id="du-premier-echange-au-suivi" data-split>Du premier échange <em>au suivi</em></h2></div>
  <div class="chap-body"><ol class="hs" aria-label="Trois étapes">{li}</ol></div></section>"""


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


# ----------------------------------------------------------------------------- Accueil : entrée par situation
SIT = {
    "fr": [("J'ai reçu une convocation de la police", "Audition libre ou garde à vue : préparer l'entretien", "avocat-garde-a-vue-paris", False),
           ("Un proche est en garde à vue", "Les bons réflexes et la ligne d'urgence", "urgence-penale", True),
           ("Un proche est détenu", "Détention provisoire, aménagement de peine, parloirs", "etablissements-penitentiaires", False),
           ("Je suis victime d'une infraction", "Plainte, constitution de partie civile, indemnisation", "avocat-penaliste-paris", False),
           ("Mon entreprise est mise en cause", "Enquête, perquisition, responsabilité du dirigeant", "avocat-droit-penal-des-affaires", False),
           ("Une demande d'extradition me vise", "Mandat d'arrêt européen, extradition hors Union", "avocat-extradition", False)],
    "en": [("I have been summoned by the police", "Voluntary interview or custody: preparing for it", "avocat-garde-a-vue-paris", False),
           ("A relative is in police custody", "What to do and the emergency line", "urgence-penale", True),
           ("A relative is in detention", "Pre-trial detention, sentence adjustment, visits", "etablissements-penitentiaires", False),
           ("I am the victim of an offence", "Complaint, civil party claim, compensation", "avocat-penaliste-paris", False),
           ("My company is under investigation", "Investigation, search, liability of executives", "avocat-droit-penal-des-affaires", False),
           ("An extradition request concerns me", "European arrest warrant, extradition outside the EU", "avocat-extradition", False)],
}


def situations(lang="fr"):
    en = lang == "en"
    hl = ' hreflang="fr"' if en else ""
    li = "".join(f'<li data-rv><a class="sit-a{" sit-a--u" if u else ""}" href="{h(sl)}"{hl}><span class="sit-n">{ROMAN[i]}</span>'
                 f'<span class="sit-t">{t}</span><span class="sit-s">{"<i></i>" if u else ""}{d}</span>{ARR}</a></li>'
                 for i, (t, d, sl, u) in enumerate(SIT[lang]))
    lab, h2, note = (("Your situation", "Where <em>are you now?</em>", "Entry points to be approved by the firm") if en
                     else ("Votre situation", "Où en <em>êtes-vous&nbsp;?</em>", "Entrées à valider par le cabinet"))
    return f"""<section class="sec sit" aria-labelledby="sit-t"><div class="wrap">
  <div class="sit-head"><div><p class="lab" data-rv>{lab}</p><h2 id="sit-t" class="h-sec" data-lines>{h2}</h2></div><p class="sit-note"><span class="todo">{note}</span></p></div>
  <ul class="sit-l">{li}</ul>
</div></section>"""


# ----------------------------------------------------------------------------- Pages expertises : expertise suivante
def next_expertise(slug):
    items = exp_items(True)
    slugs = [x[0] for x in items]
    if slug not in slugs:
        return ""
    k = slugs.index(slug)
    ns, nn = items[(k + 1) % len(items)][:2]
    im = f'<img src="assets/img/{IMG[ns]}" alt="" width="1600" height="1000" loading="lazy" decoding="async">' if ns in IMG else ""
    return f"""<section class="nx" aria-label="Expertise suivante"><a class="nx-a" href="{h(ns)}">
  <span class="nx-ph" aria-hidden="true">{im}</span>
  <span class="nx-in wrap"><span class="nx-k">Expertise suivante · {(k + 2 if k + 1 < len(items) else 1):02d} / {len(items):02d}</span>
  <span class="nx-t">{nn}</span><span class="nx-go">Lire l'expertise {ARR}</span></span>
</a></section>"""


# ----------------------------------------------------------------------------- Gravures au trait (évocations provisoires)
def _hatch(x0, y0, x1, y1, step=5):
    """Hachures à 45° découpées dans un rectangle."""
    out, hh, c = [], y1 - y0, x0 - (y1 - y0)
    while c < x1:
        ax, ay = c, y1
        if ax < x0:
            ay, ax = y1 - (x0 - ax), x0
        bx, by = c + hh, y0
        if bx > x1:
            by, bx = y0 + (bx - x1), x1
        if ay > by and bx > ax:
            out.append(f"M{ax:.1f} {ay:.1f}L{bx:.1f} {by:.1f}")
        c += step
    return "".join(out)


def grav_paris():
    """Tribunal de Paris (Batignolles) : volumes empilés en retrait, façades vitrées, terrasses plantées."""
    blocks = [(30, 386, 370, 440), (118, 272, 300, 386), (138, 172, 280, 272), (156, 88, 262, 172)]
    p, lt, sh = [], [], []
    for x0, y0, x1, y1 in blocks:
        p.append(f"M{x0} {y1}V{y0}H{x1}V{y1}")
        for x in range(x0 + 6, x1, 6):
            lt.append(f"M{x} {y0 + 3}V{y1}")
        for y in range(y0 + 14, y1, 14):
            lt.append(f"M{x0} {y}H{x1}")
        sh.append(_hatch(x1 - (x1 - x0) * 0.28, y0, x1, y1, 4))
    trees = ""
    for x0, y0, x1, _ in blocks[:3]:
        lt.append(f"M{x0} {y0 - 6}H{x1}")  # garde-corps des terrasses
        for x in range(x0 + 4, x1, 10):
            lt.append(f"M{x} {y0}V{y0 - 6}")
    canopy = "M146 80H272M150 80V88M268 80V88M158 72H260M164 72V80M254 72V80"
    ground = "M0 440H400" + "".join(f"M{x} 446L{x + 10} 456" for x in range(4, 396, 9))
    return f"""<svg class="grv-s" viewBox="0 0 400 470" aria-hidden="true" focusable="false">
  <path class="g-lt" d="{''.join(lt)}"/><path class="g-sh" d="{''.join(sh)}"/>
  <path class="g-st" d="{''.join(p)}{canopy}{ground}"/><g class="g-tr">{trees}</g></svg>"""


def grav_cite():
    """Palais de la Cité : avant-corps à colonnes sur un grand degré, ailes à baies cintrées, combles."""
    st, lt, sh = [], [], []
    st.append("M0 372H520")
    for i in range(6):
        y = 372 - i * 7
        w = 300 - i * 18
        st.append(f"M{260 - w / 2} {y}H{260 + w / 2}V{y - 7}")
    st.append("M40 330V158H480V330")  # corps
    st.append("M176 330V128H344V330")  # avant-corps
    st.append("M170 128H350V112H170Z M176 112V96H344V112")  # entablement et attique
    st.append("M40 158L58 118H176M344 118H462L480 158")  # combles
    for x in range(70, 160, 34):
        st.append(f"M{x} 118V108H{x + 14}V118")  # lucarnes
    for x in range(364, 450, 34):
        st.append(f"M{x} 118V108H{x + 14}V118")
    cols = [196, 236, 276, 316]
    for c in cols:
        st.append(f"M{c} 330V146M{c + 10} 330V146M{c - 3} 146H{c + 13}V140H{c - 3}Z")
        for k in range(1, 5):
            lt.append(f"M{c + 2 * k} 148V328")
    for a, b in zip(cols, cols[1:] + [336]):
        if b - a > 20:
            sh.append(_hatch(a + 12, 150, b - 2, 330, 3.5))
    for wx0 in (54, 364):
        for i in range(3):
            x = wx0 + i * 36
            for y0 in (176, 254):
                st.append(f"M{x} {y0 + 52}V{y0 + 12}A11 11 0 0 1 {x + 22} {y0 + 12}V{y0 + 52}Z")
                sh.append(_hatch(x + 2, y0 + 10, x + 20, y0 + 50, 3))
    for y in range(166, 330, 10):
        lt.append(f"M40 {y}H176M344 {y}H480")
    sh.append(_hatch(170, 112, 350, 128, 3))
    return f"""<svg class="grv-s" viewBox="0 0 520 400" aria-hidden="true" focusable="false">
  <path class="g-lt" d="{''.join(lt)}"/><path class="g-sh" d="{''.join(sh)}"/><path class="g-st" d="{''.join(st)}"/></svg>"""


def gravures():
    return f"""<section class="grv" aria-labelledby="grv-t"><div class="wrap">
  <div class="grv-head"><p class="lab" data-rv>Les lieux</p><h2 id="grv-t" class="h-sec" data-lines>Là où <em>se joue la défense</em></h2></div>
  <div class="grv-g">
    <figure class="grv-f" data-rv>{grav_paris()}<figcaption><b>Tribunal de Paris</b><span>Batignolles, Paris 17e</span></figcaption></figure>
    <figure class="grv-f" data-rv>{grav_cite()}<figcaption><b>Palais de la Cité</b><span>Cour d'appel de Paris, île de la Cité</span></figcaption></figure>
  </div>
  <p class="grv-tmp">Évocations au trait, illustrations provisoires : à confier à un illustrateur (voir le brief)</p>
</div></section>"""


# ----------------------------------------------------------------------------- Document de travail : brief photo et illustration
SHOTS = [
    ("Portrait d'ouverture", "Accueil, grande image d'ouverture", "16:10 paysage",
     "Charles en robe ou en costume sombre, cadré à droite pour laisser respirer le titre à gauche. Lumière naturelle latérale, fond de bureau légèrement flou."),
    ("Portrait éditorial", "Section « L'avocat », page « Le cabinet »", "4:5 vertical",
     "Trois quarts, regard hors champ ou caméra, attitude posée. Une version en robe, une version en costume."),
    ("Les mains et le dossier", "Honoraires, rendez-vous", "3:2",
     "Mains sur un dossier fermé, stylo, carnet. Aucun texte lisible à l'image."),
    ("La robe", "Cartes d'expertises, pages intérieures", "4:5",
     "Robe posée sur un dossier de chaise ou un portemanteau, détail du rabat et des boutons."),
    ("Matières", "Fonds de section, bandeaux", "1:1 et 3:2",
     "Gros plans de papier, de cuir, de laiton et de bois du bureau, en lumière rasante."),
    ("Le bureau", "Contact, rendez-vous", "16:9",
     "Vue d'ensemble du bureau en lumière du matin, sans personne, sans document visible."),
    ("L'entrée de l'immeuble", "Contact", "4:5 vertical",
     "Porte et plaque, rue du Faubourg Saint-Honoré, à confirmer selon l'accord de la copropriété."),
    ("En mouvement", "Urgence pénale, parcours", "3:2",
     "Charles marchant, serviette à la main, lumière de fin de journée. Visage net ou de dos, selon préférence."),
    ("Les juridictions", "Juridictions, pages locales", "16:9",
     "Extérieurs du tribunal de Paris et du tribunal d'Évry-Courcouronnes, sans personne identifiable, autorisations à vérifier."),
]


def brief_body():
    rows = "".join(f'<tr><th scope="row"><span class="bf-n">{ROMAN[i]}</span>{a}</th><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for i, (a, b, c, d) in enumerate(SHOTS))
    return page_head("Brief <em>photo et illustration</em>",
                     "Document de travail pour le photographe et l'illustrateur : intentions, liste des images, contraintes et livrables. Il remplace les images d'illustration de la maquette.",
                     [("Brief photo", "")], actions=False, label="Document de travail · non indexé") + f"""
<section class="doc"><div class="wrap">
<section class="chap"><span class="chap-num">I.</span><div class="chap-head"><span class="label">Intention</span><h2 id="intention" data-split>Une série, <em>pas des images</em></h2></div><div class="chap-body prose">
<p class="lede-l">Une trentaine d'images cohérentes, prises en une demi-journée, qui racontent un avocat présent, précis et discret.</p>
<p>Lumière naturelle, de préférence le matin, contraste doux. Couleurs neutres et chaudes, sans filtre : le site applique lui-même le traitement bichrome marine et papier. Prévoir de l'espace libre dans le cadre pour accueillir les titres.</p>
</div></section>
<section class="chap chap--wide"><span class="chap-num">II.</span><div class="chap-head" style="grid-column:3/13"><span class="label">Liste des plans</span><h2 id="liste-des-plans" data-split>Neuf plans <em>et leur emplacement</em></h2></div>
<div class="chap-body"><div class="table-wrap rep"><table><thead><tr><th scope="col">Plan</th><th scope="col">Emplacement</th><th scope="col">Format</th><th scope="col">Indications</th></tr></thead><tbody>{rows}</tbody></table></div></div></section>
<section class="chap"><span class="chap-num">III.</span><div class="chap-head"><span class="label">Contraintes</span><h2 id="contraintes" data-split>Déontologie <em>et discrétion</em></h2></div><div class="chap-body prose">
<ul><li>Aucun document lisible à l'image : le secret professionnel s'applique aussi aux photographies.</li>
<li>Aucune personne reconnaissable autre que Me Culioli-Paoli sans autorisation écrite.</li>
<li>Pas de mise en scène de menottes, de barreaux ou de clichés judiciaires.</li>
<li>Prises de vue dans les juridictions et port de la robe hors audience : autorisations et usages à vérifier auprès des juridictions et du barreau.</li></ul>
</div></section>
<section class="chap"><span class="chap-num">IV.</span><div class="chap-head"><span class="label">Illustration</span><h2 id="illustration" data-split>Gravures <em>au trait</em></h2></div><div class="chap-body prose">
<p>Quatre dessins à l'encre, trait unique et hachures, sans couleur : le tribunal de Paris, le palais de la Cité, le tribunal d'Évry-Courcouronnes et la façade du cabinet. Les évocations de la page Juridictions donnent le registre attendu.</p>
<p>Livraison en fichiers vectoriels (SVG), pour le site, les courriers et les cartes de visite.</p>
</div></section>
<section class="chap"><span class="chap-num">V.</span><div class="chap-head"><span class="label">Livrables</span><h2 id="livrables" data-split>Formats <em>et droits</em></h2></div><div class="chap-body"><dl class="kv">
<div><dt>Photographies</dt><dd>25 à 30 images retouchées, 3 000 px minimum côté long, sRGB, fichiers bruts conservés</dd></div>
<div><dt>Illustrations</dt><dd>4 dessins vectoriels, déclinaisons trait seul</dd></div>
<div><dt>Droits</dt><dd>Site, réseaux, impression : étendue et durée à négocier<span class="todo">à confirmer</span></dd></div>
<div><dt>Calendrier</dt><dd>Une demi-journée de prise de vue<span class="todo">à confirmer</span></dd></div>
</dl></div></section>
</div></section>"""


NEW_PAGES.append(dict(slug="brief-photo", nav="Brief photo", schema_label="WebPage", kw="brief photo", noindex=True,
                      title="Brief photo et illustration : document de travail | CCP",
                      desc="Document de travail du cabinet Culioli-Paoli : intentions, liste des plans, contraintes déontologiques et livrables pour le photographe et l'illustrateur.",
                      h1_plain="Brief photo et illustration"))
BODIES["brief-photo"] = brief_body


# ----------------------------------------------------------------------------- Typographie française
_TAG = re.compile(r"(<[^>]+>)")


def typo(html, lang="fr"):
    """Espaces fines insécables, apostrophes et guillemets typographiques, dans le texte seulement."""
    out, skip = [], None
    for part in _TAG.split(html):
        if part.startswith("<"):
            m = re.match(r"<(/?)(script|style|textarea|title)\b", part, re.I)
            if m:
                skip = None if m.group(1) else m.group(2).lower()
            out.append(part)
            continue
        if skip or not part.strip():
            out.append(part)
            continue
        t = re.sub(r"(\w)'(?=\w)", "\\1\u2019", part)
        t = re.sub(r"\b((?:[Aa]rticles?|[Aa]rt\.)(?:\s|&nbsp;|\u00a0)+(?:[LRD]\.?\s?)?\d[\d\-\.]*(?:\s(?:et suivants|bis|ter))?)", r'<span class="ref">\1</span>', t)
        if lang == "fr":
            t = re.sub(r"(?:&nbsp;| |\u00a0)([;:!?])", "\u202f\\1", t)
            t = re.sub(r"«(?:&nbsp;| |\u00a0)?", "«\u202f", t)
            t = re.sub(r"(?:&nbsp;| |\u00a0)?»", "\u202f»", t)
            t = re.sub(r"\bn° ", "n°\u00a0", t)
            t = re.sub(r"(\d) (%|€)", "\\1\u00a0\\2", t)
        out.append(t)
    return "".join(out)


# ----------------------------------------------------------------------------- Pages intérieures : familles, rythme, réassurance
EXP_SLUGS = [x[0] for x in exp_items(True)]
LIEUX = {"avocat-penaliste-essonne": "91", "avocat-centre-penitentiaire-fleury-merogis": "91", "interventions": "75 · 91", "etablissements-penitentiaires": "75 · 91"}
MID_IMG = {"avocat-penaliste-paris": "charles-salle-pas-perdus.webp", "avocat-droit-penal-des-affaires": "notes-carnet.webp",
           "avocat-extradition": "paris-pont-alexandre-iii.webp", "avocat-droit-penal-international": "paris-rue-haussmannienne.webp",
           "avocat-amenagement-de-peine": "galerie-couloir.webp", "avocat-cybercriminalite": "notes-carnet.webp",
           "avocat-plaidoirie-penale": "charles-tribunal.webp", "avocat-garde-a-vue-paris": "paris-rue-tour-eiffel.webp"}


def family(slug):
    if slug in EXP_SLUGS:
        return "exp"
    if slug in LIEUX:
        return "lieu"
    if slug == "charles-culioli-paoli-avocat":
        return "cab"
    return ""


def exp_index():
    """Hub : les expertises en grandes vignettes photographiques, aperçu au survol."""
    out = ""
    for k, (sl, n, intro, *_r) in enumerate(exp_items(True), 1):
        txt = re.sub("<[^>]+>", "", intro).split(". ")[0].rstrip(".") + "."
        im = f'<img src="assets/img/{IMG[sl]}" alt="" width="1200" height="900" loading="lazy" decoding="async">' if sl in IMG else ""
        out += (f'<li class="xi" data-rv><a href="{h(sl)}"><span class="xi-ph">{im}</span><span class="xi-n">{k:02d}</span>'
                f'<h2 class="xi-t">{n}</h2><span class="xi-p">{txt}</span><span class="xi-go">Voir l\'expertise {ARR}</span></a></li>')
    return f'<ol class="xi-l">{out}</ol>'


def fiche_cards(items, kicker="Fiche"):
    li = ""
    for i, (t, d) in enumerate(items):
        li += (f'<li class="cvn-c" data-rv><p class="cvn-h"><span>{kicker} · {ROMAN[i]}</span><span>Réf. CCP</span></p>'
               f'<h3>{t}</h3><p class="cvn-d">{d}</p></li>')
    return f'<ol class="cvn cvn--{len(items)}">{li}</ol>'


def fiche_section(lab, h2, hid, items, kicker, tone=""):
    return f"""<section class="sec fsec{" fsec--" + tone if tone else ""}" aria-labelledby="{hid}"><div class="wrap">
  <div class="fsec-h"><p class="lab" data-rv>{lab}</p><h2 id="{hid}" class="h-sec" data-lines>{h2}</h2></div>
  {fiche_cards(items, kicker)}
</div></section>"""


REPERES = {
    "avocat-penaliste-essonne": ("Repères pratiques", "Le tribunal <em>d'Évry-Courcouronnes</em>", [
        ("Adresse", 'Tribunal judiciaire, 9 rue des Mazières, 91000 Évry-Courcouronnes<span class="todo">à confirmer</span>'),
        ("Compétence pénale", "Tribunal correctionnel, juges d'instruction, juge des libertés et de la détention, juge de l'application des peines."),
        ("En appel", "Les appels sont portés devant la cour d'appel de Paris."),
        ("Le cabinet", f'Paris 8e, bureau secondaire à Massy{T}')]),
    "avocat-centre-penitentiaire-fleury-merogis": ("Repères pratiques", "Le centre <em>pénitentiaire</em>", [
        ("Adresse", 'Centre pénitentiaire, avenue des Peupliers, 91700 Fleury-Mérogis<span class="todo">à confirmer</span>'),
        ("Prévenus", "Entretien au parloir avocat sur permis de communiquer délivré par le magistrat saisi du dossier."),
        ("Condamnés", "Entretien sur présentation de la carte professionnelle et du justificatif de désignation."),
        ("Juge compétent", "Le juge de l'application des peines du tribunal judiciaire d'Évry-Courcouronnes.")]),
}

ASSUR = {
    "rendez-vous": ("Avant le rendez-vous", "Ce qu'il faut <em>savoir</em>", [
        ("Confidentialité", "Tout ce qui est dit au cabinet est couvert par le secret professionnel, dès le premier échange."),
        ("Réponse", f'Le cabinet confirme le rendez-vous par e-mail ou par téléphone{T}'),
        ("Documents à apporter", "Convocation, décision ou pièces de procédure en votre possession. Liste indicative.")]),
    "urgence-penale": ("En cas d'appel", "Ce qu'il faut <em>transmettre</em>", [
        ("Qui", "Le nom complet de la personne concernée et, si possible, sa date de naissance."),
        ("Où", "Le service d'enquête : commissariat ou brigade de gendarmerie, et la ville."),
        ("Depuis quand", "L'heure approximative du début de la mesure et le motif, s'il est connu."),
        ("Confidentialité", "Les échanges avec le cabinet sont couverts par le secret professionnel.")]),
}


ILL = {'avocat-garde-a-vue-paris': '<circle pathLength="1" cx="200" cy="200" r="150"/><circle pathLength="1" cx="200" cy="200" r="164"/><line pathLength="1" x1="200.0" y1="50.0" x2="200.0" y2="64.0"/><line pathLength="1" x1="215.7" y1="50.8" x2="215.1" y2="56.8"/><line pathLength="1" x1="231.2" y1="53.3" x2="229.9" y2="59.1"/><line pathLength="1" x1="246.4" y1="57.3" x2="244.5" y2="63.0"/><line pathLength="1" x1="261.0" y1="63.0" x2="258.6" y2="68.4"/><line pathLength="1" x1="275.0" y1="70.1" x2="268.0" y2="82.2"/><line pathLength="1" x1="288.2" y1="78.6" x2="284.6" y2="83.5"/><line pathLength="1" x1="300.4" y1="88.5" x2="296.4" y2="93.0"/><line pathLength="1" x1="311.5" y1="99.6" x2="307.0" y2="103.6"/><line pathLength="1" x1="321.4" y1="111.8" x2="316.5" y2="115.4"/><line pathLength="1" x1="329.9" y1="125.0" x2="317.8" y2="132.0"/><line pathLength="1" x1="337.0" y1="139.0" x2="331.6" y2="141.4"/><line pathLength="1" x1="342.7" y1="153.6" x2="337.0" y2="155.5"/><line pathLength="1" x1="346.7" y1="168.8" x2="340.9" y2="170.1"/><line pathLength="1" x1="349.2" y1="184.3" x2="343.2" y2="184.9"/><line pathLength="1" x1="350.0" y1="200.0" x2="336.0" y2="200.0"/><line pathLength="1" x1="349.2" y1="215.7" x2="343.2" y2="215.1"/><line pathLength="1" x1="346.7" y1="231.2" x2="340.9" y2="229.9"/><line pathLength="1" x1="342.7" y1="246.4" x2="337.0" y2="244.5"/><line pathLength="1" x1="337.0" y1="261.0" x2="331.6" y2="258.6"/><line pathLength="1" x1="329.9" y1="275.0" x2="317.8" y2="268.0"/><line pathLength="1" x1="321.4" y1="288.2" x2="316.5" y2="284.6"/><line pathLength="1" x1="311.5" y1="300.4" x2="307.0" y2="296.4"/><line pathLength="1" x1="300.4" y1="311.5" x2="296.4" y2="307.0"/><line pathLength="1" x1="288.2" y1="321.4" x2="284.6" y2="316.5"/><line pathLength="1" x1="275.0" y1="329.9" x2="268.0" y2="317.8"/><line pathLength="1" x1="261.0" y1="337.0" x2="258.6" y2="331.6"/><line pathLength="1" x1="246.4" y1="342.7" x2="244.5" y2="337.0"/><line pathLength="1" x1="231.2" y1="346.7" x2="229.9" y2="340.9"/><line pathLength="1" x1="215.7" y1="349.2" x2="215.1" y2="343.2"/><line pathLength="1" x1="200.0" y1="350.0" x2="200.0" y2="336.0"/><line pathLength="1" x1="184.3" y1="349.2" x2="184.9" y2="343.2"/><line pathLength="1" x1="168.8" y1="346.7" x2="170.1" y2="340.9"/><line pathLength="1" x1="153.6" y1="342.7" x2="155.5" y2="337.0"/><line pathLength="1" x1="139.0" y1="337.0" x2="141.4" y2="331.6"/><line pathLength="1" x1="125.0" y1="329.9" x2="132.0" y2="317.8"/><line pathLength="1" x1="111.8" y1="321.4" x2="115.4" y2="316.5"/><line pathLength="1" x1="99.6" y1="311.5" x2="103.6" y2="307.0"/><line pathLength="1" x1="88.5" y1="300.4" x2="93.0" y2="296.4"/><line pathLength="1" x1="78.6" y1="288.2" x2="83.5" y2="284.6"/><line pathLength="1" x1="70.1" y1="275.0" x2="82.2" y2="268.0"/><line pathLength="1" x1="63.0" y1="261.0" x2="68.4" y2="258.6"/><line pathLength="1" x1="57.3" y1="246.4" x2="63.0" y2="244.5"/><line pathLength="1" x1="53.3" y1="231.2" x2="59.1" y2="229.9"/><line pathLength="1" x1="50.8" y1="215.7" x2="56.8" y2="215.1"/><line pathLength="1" x1="50.0" y1="200.0" x2="64.0" y2="200.0"/><line pathLength="1" x1="50.8" y1="184.3" x2="56.8" y2="184.9"/><line pathLength="1" x1="53.3" y1="168.8" x2="59.1" y2="170.1"/><line pathLength="1" x1="57.3" y1="153.6" x2="63.0" y2="155.5"/><line pathLength="1" x1="63.0" y1="139.0" x2="68.4" y2="141.4"/><line pathLength="1" x1="70.1" y1="125.0" x2="82.2" y2="132.0"/><line pathLength="1" x1="78.6" y1="111.8" x2="83.5" y2="115.4"/><line pathLength="1" x1="88.5" y1="99.6" x2="93.0" y2="103.6"/><line pathLength="1" x1="99.6" y1="88.5" x2="103.6" y2="93.0"/><line pathLength="1" x1="111.8" y1="78.6" x2="115.4" y2="83.5"/><line pathLength="1" x1="125.0" y1="70.1" x2="132.0" y2="82.2"/><line pathLength="1" x1="139.0" y1="63.0" x2="141.4" y2="68.4"/><line pathLength="1" x1="153.6" y1="57.3" x2="155.5" y2="63.0"/><line pathLength="1" x1="168.8" y1="53.3" x2="170.1" y2="59.1"/><line pathLength="1" x1="184.3" y1="50.8" x2="184.9" y2="56.8"/><path pathLength="1" d="M200 200V96M200 200L268 236"/><circle pathLength="1" cx="200" cy="200" r="6"/>', 'avocat-penaliste-paris': '<circle pathLength="1" cx="200" cy="80" r="9"/><path pathLength="1" d="M200 89V330M150 330H250M172 330L200 304L228 330M86 122H314M86 122L58 214M86 122L114 214M314 122L286 214M314 122L342 214"/><path pathLength="1" d="M50 214Q86 256 122 214ZM278 214Q314 256 350 214Z"/><path pathLength="1" d="M120 352H280"/>', 'avocat-plaidoirie-penale': '<path pathLength="1" d="M118 92H282M118 100H282"/><circle pathLength="1" cx="146" cy="118" r="17"/><circle pathLength="1" cx="146" cy="118" r="7"/><circle pathLength="1" cx="254" cy="118" r="17"/><circle pathLength="1" cx="254" cy="118" r="7"/><path pathLength="1" d="M163 118Q200 140 237 118M156 134H244"/><line pathLength="1" x1="162" y1="134" x2="162" y2="318"/><line pathLength="1" x1="175" y1="134" x2="175" y2="318"/><line pathLength="1" x1="188" y1="134" x2="188" y2="318"/><line pathLength="1" x1="200" y1="134" x2="200" y2="318"/><line pathLength="1" x1="212" y1="134" x2="212" y2="318"/><line pathLength="1" x1="225" y1="134" x2="225" y2="318"/><line pathLength="1" x1="238" y1="134" x2="238" y2="318"/><path pathLength="1" d="M150 318H250M140 332H260M128 346H272"/>', 'avocat-amenagement-de-peine': '<circle pathLength="1" cx="128" cy="200" r="58"/><circle pathLength="1" cx="128" cy="200" r="26"/><circle pathLength="1" cx="128" cy="200" r="70"/><path pathLength="1" d="M186 192H330V208H186M300 208V244H316V226H330V208M268 208V232H282V208"/>', 'avocat-extradition': '<circle pathLength="1" cx="96" cy="282" r="6"/><circle pathLength="1" cx="96" cy="282" r="20"/><circle pathLength="1" cx="96" cy="282" r="36"/><circle pathLength="1" cx="306" cy="122" r="6"/><circle pathLength="1" cx="306" cy="122" r="20"/><circle pathLength="1" cx="306" cy="122" r="36"/><path pathLength="1" d="M108 268Q170 70 292 128" stroke-dasharray=".015 .02"/><path pathLength="1" d="M40 340H360M60 352H340"/>', 'avocat-droit-penal-international': '<circle pathLength="1" cx="200" cy="200" r="140"/><ellipse pathLength="1" cx="200" cy="200" rx="110" ry="140"/><ellipse pathLength="1" cx="200" cy="200" rx="70" ry="140"/><ellipse pathLength="1" cx="200" cy="200" rx="28" ry="140"/><path pathLength="1" d="M200 60V340"/><ellipse pathLength="1" cx="200" cy="105" rx="102.8" ry="6.1"/><ellipse pathLength="1" cx="200" cy="150" rx="130.8" ry="11.8"/><ellipse pathLength="1" cx="200" cy="200" rx="140.0" ry="18.0"/><ellipse pathLength="1" cx="200" cy="250" rx="130.8" ry="11.8"/><ellipse pathLength="1" cx="200" cy="295" rx="102.8" ry="6.1"/><circle pathLength="1" cx="200" cy="200" r="160"/>', 'avocat-droit-penal-des-affaires': '<path pathLength="1" d="M84 144L200 82L316 144ZM124 136L200 96L276 136M84 152H316M84 162H316"/><path pathLength="1" d="M103 168V298M121 168V298"/><path pathLength="1" d="M147 168V298M165 168V298"/><path pathLength="1" d="M191 168V298M209 168V298"/><path pathLength="1" d="M235 168V298M253 168V298"/><path pathLength="1" d="M279 168V298M297 168V298"/><path pathLength="1" d="M90 306H310M76 320H324M64 334H336"/>', 'avocat-cybercriminalite': '<rect pathLength="1" x="142" y="192" width="116" height="104" rx="6"/><path pathLength="1" d="M164 192V156A36 36 0 0 1 236 156V192"/><circle pathLength="1" cx="200" cy="232" r="11"/><path pathLength="1" d="M200 243V268M258 220H312V160M258 268H330M142 244H88V314M142 210H70"/><circle pathLength="1" cx="312" cy="152" r="8"/><circle pathLength="1" cx="338" cy="268" r="8"/><circle pathLength="1" cx="88" cy="322" r="8"/><circle pathLength="1" cx="62" cy="210" r="8"/>'}


def ill(slug, cls="ph-ill"):
    g = ILL.get(slug)
    return f'<svg class="{cls}" viewBox="0 0 400 400" aria-hidden="true" focusable="false"><g>{g}</g></svg>' if g else ""


def ph_family(slug, body):
    """Ouvertures par famille : photographie pleine page (expertises), département en grand (lieux), portrait (cabinet)."""
    fam = family(slug)
    if fam == "exp" and slug in IMG:
        bg = f'<figure class="ph-bg" aria-hidden="true" data-par><img src="assets/img/{IMG[slug]}" alt="" width="1600" height="1000" fetchpriority="high" decoding="async"></figure>'
        body = body.replace('<section class="ph">', '<section class="ph ph--photo">' + bg + ill(slug), 1)
        body = re.sub(r'<figure class="ph-ph">.*?</figure>', "", body, count=1, flags=re.S)
    elif fam == "lieu":
        body = body.replace('<section class="ph">', '<section class="ph ph--lieu">', 1)
        body = re.sub(r'<span class="ph-kw" aria-hidden="true">[^<]*</span>', f'<span class="ph-kw ph-dep" aria-hidden="true">{LIEUX[slug]}</span>', body, count=1)
    elif fam == "cab":
        body = body.replace('<section class="ph">', '<section class="ph ph--portrait">', 1)
        fig = ('<figure class="ph-pt" data-rv><img src="assets/img/charles-robe.webp" alt="Portrait de Charles Culioli-Paoli en robe d\'avocat" '
               'width="900" height="1317" fetchpriority="high" decoding="async"><figcaption>Charles Culioli-Paoli</figcaption></figure>')
        body = re.sub(r'(<div class="ph-r">.*?</div>)', lambda m: m.group(1) + fig, body, count=1, flags=re.S)
        body = re.sub(r'<figure class="ph-ph">.*?</figure>', "", body, count=1, flags=re.S)
    return body


def key_points(slug, body):
    it = {x[0]: x for x in exp_items(True)}.get(slug)
    pts = [re.sub("<[^>]+>", "", x if isinstance(x, str) else x[0]) for x in (it[3] if it else [])][:4]
    if len(pts) < 3 or '<section class="doc">' not in body:
        return body
    li = "".join(f'<li class="kp-i" data-rv><span class="kp-n">{k:02d}</span><p>{t}</p></li>' for k, t in enumerate(pts, 1))
    sec = (f'<section class="kp" aria-labelledby="kp-t"><div class="wrap"><div class="kp-h"><p class="lab" id="kp-t">Points clés</p>'
           f'<a class="lk" href="#situations">Le détail</a></div><ol class="kp-l kp-l--{len(pts)}">{li}</ol></div></section>')
    i = body.index('<section class="doc">')
    return body[:i] + sec + body[i:]


def exp_rhythm(slug, body):
    """Expertises : chapitres-listes en fiches, photographie à mi-parcours, moins de bandes teintées."""
    def fi(m):
        blk = m.group(0)
        if re.search(r'<div class="chap-body"><div class="prose">\s*<ul>(?:(?!<h3|<p).)*</ul>\s*</div></div>', blk, re.S):
            blk = blk.replace('<section class="chap"', '<section class="chap chap--fi"', 1)
        return blk
    body = re.sub(r'<section class="chap" id="[^"]*">.*?</section>', fi, body, flags=re.S)
    mi = MID_IMG.get(slug)
    anchor = '<section class="chap chap--wide" id="methode">'
    if mi and anchor in body:
        fig = (f'</div></section><figure class="mid-ph" aria-hidden="true" data-par><img src="assets/img/{mi}" alt="" width="1600" height="1000" loading="lazy" decoding="async"></figure>'
               f'<section class="doc"><div class="wrap">')
        body = body.replace(anchor, fig + anchor, 1)
    return body


def cab_portrait(body):
    """Le cabinet : parcours en frise, vision en citation pleine page et engagements en fiches."""
    a = body.index('<div class="chap"><span class="chap-num">II.</span>')
    b = body.index('<div class="chap', a + 10)
    fr = frise().replace('<p class="fr-note">', '<p class="fr-note"><span class="fr-x">Également inscrit au barreau de New York selon sa fiche professionnelle</span>', 1)
    ph = ('<figure class="mid-ph mid-ph--cap" data-par><img src="assets/img/charles-salle-pas-perdus.webp" alt="Charles Culioli-Paoli en robe dans la salle des pas perdus du tribunal judiciaire de Paris" width="1600" height="1200" loading="lazy" decoding="async">'
          '<figcaption><span>Tribunal judiciaire de Paris</span><span>Salle des pas perdus</span></figcaption></figure>')
    body = body[:a] + "</div></section>" + ph + fr + '<section class="doc"><div class="wrap">' + body[b:]
    a = body.index('<div class="chap"><span class="chap-num">IV.</span>')
    b = body.index('<div class="chap"><span class="chap-num">V.</span>')
    kv = re.findall(r"<dt>(.*?)</dt><dd>(.*?)</dd>", body[a:b])
    q = quote("La défense pénale demande de connaître le dossier mieux que quiconque, d'être présent quand tout se décide, et de dire la vérité à la personne défendue.",
              "Charles Culioli-Paoli", '<span class="todo">formulation à valider</span>')
    body = (body[:a] + "</div></section>" + q + fiche_section("Vision", "Ce que la défense <em>exige</em>", "ce-que-la-defense-exige", kv, "Engagement", "stone")
            + '<section class="doc"><div class="wrap">' + body[b:])
    n = iter(ROMAN)
    return re.sub(r'(<div class="chap(?: chap--wide)?"><span class="chap-num">)[IVX]+\.', lambda m: m.group(1) + next(n) + ".", body)


def guide_revue(body):
    """Guides : lettrine, chapitres numérotés, notes de marge, citation mise en avant, tableau en fiches."""
    a = body.find('<article class="prose">')
    if a < 0:
        return body
    b = body.index("</article>", a)
    art = body[a:b]
    art = re.sub(r'(<article class="prose">\s*<h2[^>]*>.*?</h2>\s*)<p>', r'\1<p class="dc">', art, count=1, flags=re.S)
    n = [0]

    def note(m):
        n[0] += 1
        t = m.group(1)
        return (f'<sup class="mn-r" aria-hidden="true">{n[0]}</sup><span class="mn" role="note"><b>{n[0]}</b>'
                f'{t[0].upper() + t[1:]}</span>')
    art = re.sub(r"\s*\(((?:article|articles) [^()]+?)\)", note, art)

    def fiches(m):
        heads = re.findall(r"<th>(.*?)</th>", m.group(0))
        rows = re.findall(r"<tr>(.*?)</tr>", m.group(0).split("<tbody>")[1], re.S)
        li = ""
        for i, r in enumerate(rows):
            cells = re.findall(r"<td>(.*?)</td>", r, re.S)
            kv = "".join(f"<div><dt>{heads[j]}</dt><dd>{c}</dd></div>" for j, c in enumerate(cells[1:], 1))
            li += (f'<li class="cvn-c"><p class="cvn-h"><span>{heads[0]} · {ROMAN[i]}</span><span>Réf. CCP</span></p>'
                   f'<h3>{re.sub("<[^>]+>", "", cells[0])}</h3><dl class="cvn-kv">{kv}</dl></li>')
        return f'<ol class="cvn gfi">{li}</ol>'
    art = re.sub(r'<div class="table-wrap[^"]*"[^>]*><table>.*?</table></div>', fiches, art, flags=re.S)
    art = art.replace('<div class="callout">', '<div class="callout pq">', 1)
    return body[:a] + art + body[b:]


def ressources_une(body):
    return body.replace('<div class="mag-feat">', '<div class="mag-feat"><p class="mag-k">À la une</p>', 1)


def contact_fiche(body):
    body = body.replace('<div class="conv-top" aria-hidden="true">',
                        '<p class="fiche-h frm-h"><span>Exposé de la situation</span><span>Réf. CCP · Contact</span></p><div class="conv-top" aria-hidden="true">', 1)
    body = re.sub(r'<span class="q-n">0(\d)</span>', lambda m: f'<span class="q-n">{ROMAN[int(m.group(1)) - 1]}</span>', body)
    return body.replace('<div class="form-success" id="form-success" tabindex="-1" hidden>', '<div class="form-success" id="form-success" tabindex="-1" hidden>' + SEAL, 1)


def mentions_fiches(body):
    a = body.index('<section class="doc">')
    b = body.rindex("</section></div></section>") + len("</section></div></section>")
    doc = body[a:b]
    pr = doc[doc.index('<div class="chap-body prose">') + len('<div class="chap-body prose">'):doc.rindex("</div></section></div></section>")]
    parts = re.split(r'<h2 id="([^"]+)"[^>]*>(.*?)</h2>', pr)
    li = ""
    for i in range(1, len(parts), 3):
        hid, t, c = parts[i], parts[i + 1], parts[i + 2].strip()
        li += (f'<li class="cvn-c" data-rv><p class="cvn-h"><span>Article · {ROMAN[i // 3]}</span><span>Réf. CCP</span></p>'
               f'<h3 id="{hid}">{t}</h3><div class="cvn-d">{c}</div></li>')
    sec = f"""<section class="sec fsec ml" aria-labelledby="cadre-legal"><div class="wrap">
  <div class="fsec-h"><p class="lab" data-rv>Informations</p><h2 id="cadre-legal" class="h-sec" data-lines>Cadre <em>légal</em></h2></div>
  <ol class="cvn ml-f">{li}</ol>
</div></section>"""
    return body[:a] + sec + body[b:]


def jur_lists(atlas):
    cols = ""
    for z, (k, t) in (("p", ("75", "Paris")), ("e", ("91", "Essonne"))):
        m = re.search(r'<div class="atlas-list[^"]*" data-zone="' + z + r'">(.*?)</div>\s*(?=<div class="atlas-list|</div>)', atlas, re.S)
        if not m:
            continue
        blk = m.group(1)
        ol = re.search(r"<ol>.*?</ol>", blk, re.S).group(0)
        ol = re.sub(r' data-pin="[^"]*" tabindex="0"', "", ol)
        cnt = iter(range(99))
        ol = re.sub(r"<li>(.*?)</li>", lambda m: f'<li><button type="button" class="jl-b" data-z="{z}" data-j="{next(cnt)}">{m.group(1)}</button></li>', ol, flags=re.S)
        lk = re.search(r'<p class="atlas-links">(.*?)</p>', blk, re.S)
        lk = lk.group(1).replace("btn-line", "lk") if lk else ""
        ol = ol.replace("<ol>", '<ol class="jl-l">', 1)
        cols += f'<div class="jl-c" data-rv><h3><span>{k}</span>{t}</h3>{ol}<p class="jl-a">{lk}</p></div>'
    return f"""<section class="sec jl" aria-labelledby="jl-t"><div class="wrap">
  <div class="fsec-h"><p class="lab" data-rv>Répertoire</p><h2 id="jl-t" class="h-sec" data-lines>Les lieux <em>d'intervention</em></h2></div>
  <div class="jl-g">{cols}</div>
</div></section>"""


def maps_everywhere(slug, body):
    if '<section class="atlas-sec">' in body:
        i = body.index('<section class="atlas-sec">')
        j = body.index("</section>", i) + len("</section>")
        body = body[:i] + jur_lists(body[i:j]) + map3d_f() + body[j:]
    if '<figure class="ctp-map"' in body:
        body = re.sub(r'\s*<figure class="ctp-map".*?</figure>', "", body, count=1, flags=re.S)
        body = body.replace('<section class="ctp"', '<section class="ctp ctp--solo"', 1)
        k = body.index("</section>", body.index('<section class="ctp')) + len("</section>")
        body = body[:k] + map3d_f("p") + body[k:]
    # pages de territoire : la carte quitte l'ouverture (deux blocs foncés) pour le milieu de page
    m = re.search(r'<section class="map3d map3d--zone".*?</section>\s*(?=<section)', body, re.S)
    if m and slug in ("avocat-penaliste-paris", "avocat-penaliste-essonne"):
        blk = m.group(0)
        body = body[:m.start()] + body[m.end():]
        mp = re.search(r'</div></section><figure class="mid-ph".*?</figure><section class="doc"><div class="wrap">', body, re.S)
        if mp:
            body = body[:mp.start()] + "</div></section>" + blk + '<section class="doc"><div class="wrap">' + body[mp.end():]
        elif '<section class="doc">' in body:
            i = body.index('<section class="doc">')
            body = body[:i] + blk + body[i:]
    return body


def dedupe_ids(body):
    seen = {}

    def f(m):
        i = m.group(1)
        seen[i] = seen.get(i, 0) + 1
        return m.group(0) if seen[i] == 1 else f' id="{i}-{seen[i]}"'
    return re.sub(r' id="([^"]+)"', f, body)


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
        if body.count('id="methode"') > 1:
            body = body.replace('<section class="chap" id="methode">', '<section class="chap" id="accompagnement">', 1)
        body = ph_family(slug, body)
        if family(slug) == "exp":
            body = exp_rhythm(slug, body)
            body = key_points(slug, body)
        if slug == "charles-culioli-paoli-avocat":
            body = cab_portrait(body)
        if slug in REPERES:
            lab, h2, items = REPERES[slug]
            i = body.index('<section class="doc">')
            body = body[:i] + fiche_section(lab, h2, "reperes-pratiques", items, "Repère", "stone") + body[i:]
        if slug in ASSUR:
            lab, h2, items = ASSUR[slug]
            k = body.rfind('<section class="cta">') if slug == "urgence-penale" and '<section class="cta">' in body else len(body)
            body = body[:k] + fiche_section(lab, h2, "a-savoir", items, "Repère", "stone") + body[k:]
        if slug.startswith("guide-"):
            body = guide_revue(body)
        if slug == "ressources":
            body = ressources_une(body)
        if slug == "contact":
            body = contact_fiche(body)
        if slug == "mentions-legales":
            body = mentions_fiches(body)
        body = dedupe_ids(body)
        nx = next_expertise(slug)
        if nx and '<section class="cta">' in body:
            i = body.index('<section class="cta">')
            body = body[:i] + nx + body[i:]
        body = maps_everywhere(slug, body)

        # tableaux défilants : atteignables au clavier et nommés
        body = re.sub(r'<div class="table-wrap([^"]*)">', r'<div class="table-wrap\1" tabindex="0" role="region" aria-label="Tableau">', body)
        open(os.path.join(HERE, h(slug)), "w", encoding="utf-8").write(typo(render(p, body).replace('<main id="contenu"', f'<main id="contenu" data-fam="{family(slug)}"', 1), p.get("lang", "fr")))
        n += 1
    og = []
    for p in list(B.PAGES) + NEW_PAGES:
        if p["slug"] in BODIES or p.get("sections"):
            og.append(dict(slug=p["slug"], h1=re.sub("<[^>]+>", "", p.get("h1_plain", "")), nav=p.get("nav", ""), lang=p.get("lang", "fr"), ill=ILL.get(p["slug"], "")))
    json.dump(og, open(os.path.join(HERE, "og_pages.json"), "w"), ensure_ascii=False)
    for p in NEW_PAGES:
        print(p["slug"], len(p["title"]), len(p["desc"]))
    print(n, "pages écrites")


if __name__ == "__main__":
    main()
