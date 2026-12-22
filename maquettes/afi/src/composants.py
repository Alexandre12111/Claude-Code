# -*- coding: utf-8 -*-
"""Composants partagés des pages de la maquette AFI (HTML généré en Python).

Chaque fonction renvoie un fragment HTML. Les images sont notées {{img:nom}} :
build.py les intègre une seule fois dans le fichier final.
"""

TEL = "+33782374830"
TEL_TXT = "07 82 37 48 30"


def ico(name, cls="i"):
    return f'<svg class="{cls}" aria-hidden="true"><use href="#i-{name}"/></svg>'


GO = '<svg class="i i-go" aria-hidden="true"><use href="#i-arrow"/></svg>'
ARR = '<svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg>'


def mico(name, urgent=False):
    """Pictogramme métier sur le dégradé du logo (mêmes symboles que le méga-menu)."""
    dot = '<i class="mega-dot"></i>' if urgent else ""
    return f'<span class="mega-ico">{dot}<svg class="mi" aria-hidden="true"><use href="#m-{name}"/></svg></span>'


def cnt(n):
    return f'<span class="cnt" data-count="{n}">{n}</span>'


def btn_devis(label="Demander un devis", besoin=None, cls="btn btn-primary btn-lg"):
    b = f' data-besoin="{besoin}"' if besoin else ""
    return f'<a class="{cls}" href="#/contact"{b}>{label}{GO}</a>'


def btn_urgence(label="Machine à l’arrêt&nbsp;?", cls="btn btn-urgent btn-lg"):
    return f'<a class="{cls}" href="tel:{TEL}"><span class="pulse-dot"></span>{label} <strong class="nowrap">{TEL_TXT}</strong></a>'


def btn_tel(cls="btn btn-ghost"):
    return f'<a class="{cls}" href="tel:{TEL}">{ico("phone")}<span class="nowrap">{TEL_TXT}</span></a>'


def crumbs(items):
    """items : [(libellé, route)] ; la dernière entrée (route None) est la page courante."""
    lis = ['<li><a href="#/">Accueil</a></li>']
    for label, route in items:
        if route:
            lis.append(f'<li><a href="#{route}">{label}</a></li>')
        else:
            lis.append(f'<li><span aria-current="page">{label}</span></li>')
    return f'<nav class="crumbs" aria-label="Fil d’Ariane"><ol>{"".join(lis)}</ol></nav>'


def flux(ton="clair", **d):
    """Filets d’air animés (02-flux.js) ; les attributs règlent la courbe du faisceau."""
    return f'<canvas class="flux" data-flux="{ton}"{"".join(f" data-{k}={chr(34)}{v}{chr(34)}" for k, v in d.items())} aria-hidden="true"></canvas>'


def kpis(items, cls="bande", extra=""):
    """items : [(valeur HTML, unité, légende)] ; extra : case supplémentaire déjà rédigée."""
    out = []
    for val, unit, label in items:
        u = f"<small>{unit}</small>" if unit else ""
        out.append(f"<div><dt>{label}</dt><dd>{val}{u}</dd></div>")
    return f'<dl class="kpis {cls}" style="--k:{len(items) + bool(extra)}">{"".join(out)}{extra}</dl>'


# cadrage des photos d’en-tête dont le sujet n’est pas au centre
CADRAGE = {"photo-mise-en-service": ' style="object-position:74% 50%"'}


def phero(uid, crumb, h1, lead, ctas="", scene=None, photo=None, chiffres=None, extra="", apres="", eyebrow="", cls="", sombre=False, pied=""):
    """En-tête de page.
    scene : (image détourée, alt, largeur, hauteur) posée devant les barres inclinées, fond clair ;
    photo : (image, alt, largeur, hauteur) pleine hauteur à droite, coupe inclinée, fond bleu nuit ;
    ni l’une ni l’autre : texte seul, ou bloc libre (apres) à droite ; sombre force le fond bleu nuit ; pied : contenu libre sous le texte."""
    classes = "phero " + ("dark on-dark" if photo or sombre else "" if scene or cls else "solo") + (" " + cls if cls else "")
    eb = f'<p class="eyebrow">{eyebrow}</p>' if eyebrow else ""
    cta = f'<div class="hero-cta">{ctas}</div>' if ctas else ""
    fond = droite = bande = ""
    if photo:
        img, alt, w, h = photo
        fond = (f'<div class="ph-photo"><div class="ph-coupe"><img src="{{{{img:{img}}}}}" alt="{alt}" width="{w}" height="{h}"{CADRAGE.get(img, "")}></div><i class="ph-trait"></i></div>'
                + flux("nuit", n=11, a=1.02, b=.5, e0=.5, e1=.05, c0=.1, c1=.62, force=.8))
        pied = kpis(chiffres, "pied") if chiffres else pied
    elif sombre:
        fond = '<img class="meth-bg" src="{{img:fond-atelier}}" alt="" width="1920" height="1440" aria-hidden="true">' + flux("nuit", n=13, a=1.02, b=.4, e0=.55, e1=.08, force=.85)
    else:
        fond = '<img class="hero-bg" src="{{img:fond-hero}}" alt="" width="1920" height="1152" aria-hidden="true">' + flux("clair", n=13, a=.9, b=.36, e0=.55, e1=.08)
        bande = kpis(chiffres, "bande", extra) if chiffres else ""
        if scene:
            img, alt, w, h = scene
            droite = f'<div class="ph-scene"><img src="{{{{img:{img}}}}}" alt="{alt}" width="{w}" height="{h}"></div>'
    return f'''<section class="{classes.strip()}" aria-labelledby="{uid}-titre">
  {fond}
  <div class="wrap">
    {crumbs(crumb)}
    <div class="phero-in">
      <div class="phero-txt">
        {eb}<h1 id="{uid}-titre">{h1}</h1>
        <p class="lead">{lead}</p>
        {cta}{pied}
      </div>
      {droite}{apres}
    </div>
    {bande}
  </div>
</section>'''


def subnav(nom, liens, cta=None):
    """Sommaire collant : liens [(ancre, libellé)]."""
    li = "".join(f'<a href="#{i}">{t}</a>' for i, t in liens)
    cta = cta if cta is not None else btn_devis("Demander un devis", cls="btn btn-primary btn-sm")
    return f'<nav class="subnav" aria-label="Sommaire de la page"><div class="sub-in" data-suivi><span class="sub-nom">{nom}</span><div class="sub-piste">{li}</div>{cta}</div></nav>'


def sec_head(uid, h2, intro="", eyebrow="", center=False, link=""):
    eb = f'<p class="eyebrow">{eyebrow}</p>' if eyebrow else ""
    it = f'<p class="sec-intro">{intro}{link}</p>' if intro else ""
    c = " center" if center else ""
    return f'<div class="sec-head{c} rv"><div>{eb}<h2 id="{uid}">{h2}</h2></div>{it}</div>'


def section(uid, inner, cls="sec", ancre=None):
    i = f' id="{ancre}"' if ancre else ""
    return f'<section class="{cls}"{i} aria-labelledby="{uid}"><div class="wrap">{inner}</div></section>'


def presentation(uid, h2, paras, atouts=None, ancre=None, cls="sec"):
    """Titre à gauche, texte à droite, atouts en ligne dessous."""
    at = ""
    if atouts:
        at = f'<ul class="atouts rv" style="--n:{len(atouts)}">' + "".join(f"<li><strong>{t}</strong><span>{d}</span></li>" for t, d in atouts) + "</ul>"
    txt = "".join(p if p.startswith("<") else f"<p>{p}</p>" for p in paras)
    return section(uid, f'<div class="pres rv"><h2 class="h2" id="{uid}">{h2}</h2><div class="prose">{txt}</div></div>{at}', cls, ancre)


PRINCIPES = {
    "vis": "deux rotors hélicoïdaux qui engrènent", "vis-eau": "deux rotors refroidis par injection d’eau", "piston": "un piston dans son cylindre", "bietage": "deux cylindres en série",
    "palettes": "un rotor excentré et ses palettes", "scroll": "deux spirales, l’une fixe, l’autre en orbite", "lobes": "deux rotors à lobes", "frigo": "l’eau condensée par le froid tombe",
    "adsorption": "le dessiccant retient la vapeur d’eau", "membrane": "la vapeur d’eau traverse la fibre", "filtre": "le média filtrant arrête les particules", "charbon": "le charbon actif retient les vapeurs d’huile",
    "psa-n2": "le tamis moléculaire retient l’oxygène", "membrane-n2": "l’oxygène traverse la fibre, l’azote continue", "psa-o2": "le tamis zéolithe retient l’azote",
}


def loupe(nom, seule=False):
    return f'<span class="loupe{" seule" if seule else ""}"><canvas data-principe="{nom}" role="img" aria-label="Schéma animé : {PRINCIPES[nom]}"></canvas><span aria-hidden="true">Principe</span></span>'


def vitrine(uid, items):
    """Technologies : items [(titre, texte, pied, (image, alt, photo ?) ou None, principe ou None)]."""
    pans, lis = [], []
    for i, (t, d, pied, img, pr) in enumerate(items):
        im = f'<img class="vt-img{" photo" if img[2] else ""}" src="{{{{img:{img[0]}}}}}" alt="{img[1]}" loading="lazy">' if img else ""
        pans.append(f'<div class="vt-pan" id="{uid}-p{i}"{"" if i == 0 else " hidden"}>{im}{loupe(pr, not img) if pr else ""}</div>')
        lis.append(f'<div class="vt-item{" on" if i == 0 else ""}"><h3><button class="vt-tab" type="button" aria-expanded="{"true" if i == 0 else "false"}" aria-controls="{uid}-d{i}"><span>{t}</span><small>{pied}</small></button></h3>'
                   f'<div class="vt-tab-d" id="{uid}-d{i}"><p>{d}</p></div></div>')
    return f'<div class="vitrine rv"><div class="vt-scene">{"".join(pans)}</div><div class="vt-liste">{"".join(lis)}</div></div>'


def fiche(rows, plus="", large=False):
    """Caractéristiques en cases ; plus : dernière case (lien vers la documentation)."""
    cells = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in rows)
    pl = f'<div class="f-plus{" f-large" if large else ""}">{plus}</div>' if plus else ""
    return f'<div class="fiche rv"><dl>{cells}</dl>{pl}</div>'


def secteurs(items):
    """Applications en photos : items [(image, titre, texte)]."""
    lis = "".join(f'<li class="secteur"><img src="{{{{img:{i}}}}}" alt="" width="560" height="374" loading="lazy"><h3>{t}</h3><p>{d}</p></li>' for i, t, d in items)
    return f'<ul class="secteurs rv">{lis}</ul>'


# ---------- Outils interactifs (04-outils.js) ----------
def curseur(uid, nom, label, mini, maxi, pas, val, unite=""):
    """Réglette ; les bornes et le pas s’écrivent avec un point ("0.05"), l’affichage est en français."""
    vu = str(val).replace(".", ",")
    return (f'<div class="cur"><div class="cur-t"><label for="{uid}-{nom}">{label}</label><output for="{uid}-{nom}"><b>{vu}</b> {unite}</output></div>'
            f'<input type="range" id="{uid}-{nom}" name="{nom}" min="{mini}" max="{maxi}" step="{pas}" value="{val}" data-u="{unite}"></div>')


def choix(uid, nom, label, options, val=0, cls=""):
    """options : [(valeur, libellé)]"""
    if len(options) == 2:
        cls = cls.replace("trois", "deux")          # deux réponses se partagent toute la largeur
    li = "".join(f'<label class="opt-b"><input type="radio" name="{uid}-{nom}" data-nom="{nom}" value="{v}"{" checked" if i == val else ""}><span>{t}</span></label>' for i, (v, t) in enumerate(options))
    return f'<fieldset class="choix {cls}"><legend>{label}</legend><div class="opts">{li}</div></fieldset>'


def mesure(nom, unite, legende, cls="", accord=""):
    """accord : nom de la valeur qui donne l’unité au singulier ou au pluriel."""
    u = f'<small data-v="{accord}">{unite}</small>' if accord else f"<small>{unite}</small>"
    return f'<div class="mes {cls}"><b><span data-v="{nom}">0</span>{u}</b><span>{legende}</span></div>'


def outil(uid, nom, titre, texte, reglages, lecture, note, besoin="achat", bouton="Parler de ce résultat à un technicien"):
    """Section sombre avec un simulateur : réglages à gauche, lecture à droite."""
    act = f'<button class="btn btn-white ot-envoi" type="button" data-envoi="{besoin}">{bouton}{GO}</button>' if bouton else ""
    return f'''<section class="sec outil-sec on-dark" id="{uid}-outil" aria-labelledby="{uid}-outil-h">
  {flux("nuit", n=12, a=1.0, b=.16, e0=.5, e1=.06, force=.75)}
  <div class="wrap">
    <div class="ot-tete rv"><h2 class="h2" id="{uid}-outil-h">{titre}</h2><p>{texte}</p></div>
    <div class="outil rv" data-outil="{nom}">
      <div class="ot-reglages">{reglages}{act}</div>
      <div class="ot-lecture">{lecture}</div>
    </div>
    <p class="ot-note">{note}</p>
  </div>
</section>'''


def checks(items, two=False):
    lis = "".join(f'<li><span class="ck-b">{ico("check")}</span><strong>{t}</strong><span>{d}</span></li>' for t, d in items)
    return f'<ul class="checks{" two" if two else ""}">{lis}</ul>'


def steps(items, n=None):
    n = n or len(items)
    lis = "".join(f"<li class=\"step\"><h3>{t}</h3><p>{d}</p></li>" for t, d in items)
    return f'<ol class="steps rv" style="--n:{n}">{lis}</ol>'


def docs(items, cls=""):
    out = []
    for name, meta in items:
        out.append(f'<li><a class="doc" href="#" data-toast="Maquette&nbsp;: les fiches techniques seront fournies par AFI et ses constructeurs.">'
                   f'<span class="doc-ico" aria-hidden="true">PDF</span><span><strong>{name}</strong><small>{(m := meta.replace("PDF · ", ""))[:1].upper() + m[1:]}</small></span>{ico("download", "i dl")}</a></li>')
    return f'<ul class="docs {cls}">{"".join(out)}</ul>'


def faq(uid, items, title, intro="Vous ne trouvez pas votre réponse&nbsp;? Notre équipe technique vous répond directement.", soft=False):
    det = []
    for i, (q, a) in enumerate(items):
        op = " open" if i == 0 else ""
        det.append(f'<details{op}><summary><span class="q">{q}</span><span class="plus"><svg class="i i-sm"><use href="#i-plus"/></svg></span></summary><div class="ans"><p>{a}</p></div></details>')
    cls = "sec sec-soft" if soft else "sec"
    return f'''<section class="{cls} faq-sec" aria-labelledby="{uid}">
  <div class="wrap faq-grid">
    <div class="faq-aside rv">
      <h2 id="{uid}">{title}</h2>
      <p>{intro}</p>
      <div class="btns">{btn_devis("Poser une question", cls="btn btn-primary")}{btn_tel()}</div>
    </div>
    <div class="faq-list rv">{"".join(det)}</div>
  </div>
</section>'''


def interlocuteur(cls=""):
    return (f'<div class="contact-pro {cls}"><span class="person-av" aria-hidden="true">PD</span><div class="cp-txt"><strong>Prosper Ducloux</strong><span>Technico-commercial AFI</span></div>'
            f'<a href="tel:{TEL}"><span class="nowrap">{TEL_TXT}</span>{ico("phone")}</a></div>')


def cta_band(uid, title, text, besoin=None, label="Demander un devis", second=""):
    return f'''<section class="cta-band on-dark" aria-labelledby="{uid}">
  {flux("nuit", n=14, a=1.05, b=.2, e0=.6, e1=.07)}
  <div class="wrap cta-in rv">
    <div><h2 id="{uid}">{title}</h2><p>{text}</p><div class="cta-btns">{btn_devis(label, besoin)}{second}</div></div>
    {interlocuteur()}
  </div>
</section>'''


def pill(label, route=None, muted=False):
    cls = "pill muted" if muted else "pill"
    return f'<a class="{cls}" href="#{route}">{label}</a>' if route else f'<span class="{cls}">{label}</span>'


def consent(prefix):
    return f'''<div class="consent">
          <input id="{prefix}-rgpd" name="rgpd" type="checkbox" required aria-describedby="{prefix}-e-rgpd">
          <label for="{prefix}-rgpd">J’accepte qu’AFI utilise mes coordonnées pour traiter ma demande. <a href="#/politique-de-confidentialite">Politique de confidentialité</a></label>
          <span class="err" id="{prefix}-e-rgpd">{ico("alert")}Merci de cocher cette case.</span>
        </div>'''


def field(prefix, name, label, typ="text", required=True, full=False, err="", extra=""):
    req = '<span class="req">*</span>' if required else '<span class="opt">(facultatif)</span>'
    r = " required" if required else ""
    ac = {"societe": "organization", "nom": "name", "tel": "tel", "email": "email", "cp": "postal-code"}.get(name, "off")
    desc = f' aria-describedby="{prefix}-e-{name}"' if required else ""
    e = f'<span class="err" id="{prefix}-e-{name}">{ico("alert")}{err}</span>' if required else ""
    im = ' inputmode="tel"' if typ == "tel" else (' inputmode="numeric" maxlength="5" data-check="cp"' if name == "cp" else "")
    f = " full" if full else ""
    return (f'<div class="field{f}"><label for="{prefix}-{name}">{label} {req}</label>'
            f'<input id="{prefix}-{name}" name="{name}" type="{typ}" autocomplete="{ac}"{im}{r}{desc}{extra}>{e}</div>')


def form_success():
    return f'''<div class="success" tabindex="-1" role="status">
        <div class="s-ico">{ico("check")}</div>
        <h3>Merci, votre demande est bien envoyée</h3>
        <p>Un technicien AFI vous recontacte rapidement pour préciser votre besoin.</p>
        <small>Maquette : aucun message n’est réellement envoyé.</small>
      </div>'''


def form_note():
    return f'<p class="form-note"><span>{ico("lock")}Données sécurisées</span><span>{ico("check")}Sans engagement</span></p>'


def file_field(prefix, hint):
    return f'''<div class="field full"><span class="lbl" id="{prefix}-pj-l">Pièce jointe <span class="opt">(facultatif)</span></span>
            <label class="file">{ico("upload")}<span><b>Joindre un fichier</b><small>{hint}</small></span><input type="file" name="pj" aria-labelledby="{prefix}-pj-l" multiple></label></div>'''
