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


def kpis(items, cls=""):
    """items : [(valeur HTML, unité, légende)]."""
    out = []
    for val, unit, label in items:
        u = f"<small>{unit}</small>" if unit else ""
        out.append(f"<div><dt>{label}</dt><dd>{val}{u}</dd></div>")
    return f'<dl class="kpis {cls}">{"".join(out)}</dl>'


def phero(uid, crumb, h1, lead, ctas="", visual="", after="", dark=False, eyebrow=""):
    """En-tête de page : fil d’Ariane, H1, introduction, boutons, visuel à droite."""
    cls = "phero dark on-dark" if dark else "phero"
    if not visual:
        cls += " solo"
    bg = ('<img class="meth-bg" src="{{img:fond-atelier}}" alt="" width="1920" height="1440" aria-hidden="true">' if dark
          else '<img class="hero-bg" src="{{img:fond-hero}}" alt="" width="1920" height="1152" aria-hidden="true">')
    eb = f'<p class="eyebrow">{eyebrow}</p>' if eyebrow else ""
    cta = f'<div class="hero-cta">{ctas}</div>' if ctas else ""
    vis = f'<div class="ph-visual rv">{visual}</div>' if visual else ""
    return f'''<section class="{cls}" aria-labelledby="{uid}-titre">
  {bg}
  <div class="wrap">
    {crumbs(crumb)}
    <div class="phero-in">
      <div class="phero-txt">
        {eb}<h1 id="{uid}-titre">{h1}</h1>
        <p class="lead">{lead}</p>
        {cta}{after}
      </div>
      {vis}
    </div>
  </div>
</section>'''


def studio(img, alt, w=960, h=600, badge=""):
    return f'<div class="ph-studio"><img src="{{{{img:{img}}}}}" alt="{alt}" width="{w}" height="{h}"></div>{badge}'


def photo(img, alt, w=880, h=528, icon=None, urgent=False, badge=""):
    ic = mico(icon, urgent) if icon else ""
    return f'<div class="ph-photo"><img src="{{{{img:{img}}}}}" alt="{alt}" width="{w}" height="{h}">{ic}</div>{badge}'


def badge(top, num, unit, title, sub):
    return f'''<div class="float-card ph-badge"><span class="fc-num" aria-hidden="true"><i>{top}</i><span>{num}<small>{unit}</small></span></span><div><strong>{title}</strong><span>{sub}</span></div></div>'''


def sec_head(uid, h2, intro="", eyebrow="", center=False, link=""):
    eb = f'<p class="eyebrow">{eyebrow}</p>' if eyebrow else ""
    it = f'<p class="sec-intro">{intro}{link}</p>' if intro else ""
    c = " center" if center else ""
    return f'<div class="sec-head{c} rv"><div>{eb}<h2 id="{uid}">{h2}</h2></div>{it}</div>'


def section(uid, inner, cls="sec"):
    return f'<section class="{cls}" aria-labelledby="{uid}"><div class="wrap">{inner}</div></section>'


def checks(items, two=False):
    lis = "".join(f'<li><span class="ck-b">{ico("check")}</span><strong>{t}</strong><span>{d}</span></li>' for t, d in items)
    return f'<ul class="checks{" two" if two else ""}">{lis}</ul>'


def steps(items, n=None):
    n = n or len(items)
    lis = "".join(f"<li class=\"step\"><h3>{t}</h3><p>{d}</p></li>" for t, d in items)
    return f'<ol class="steps rv stg" style="--n:{n}">{lis}</ol>'


def spec_table(rows, note="", caption=""):
    trs = "".join(f"<tr><th scope=\"row\">{k}</th><td>{v}</td></tr>" for k, v in rows)
    cap = f'<caption class="sr-only">{caption}</caption>' if caption else ""
    nt = f'<p class="spec-note">{note}</p>' if note else ""
    return f'<div class="spec-box"><table class="spec">{cap}<tbody>{trs}</tbody></table>{nt}</div>'


def sectors(items):
    lis = "".join(f'<li class="sector"><b>{i:02d}</b><h3>{t}</h3><p>{d}</p></li>' for i, (t, d) in enumerate(items, 1))
    return f'<ul class="sectors rv stg">{lis}</ul>'


def docs(items):
    out = []
    for name, meta in items:
        out.append(f'<li><a class="doc" href="#" data-toast="Maquette&nbsp;: les fiches techniques seront fournies par AFI et ses constructeurs.">'
                   f'<span class="doc-ico">{ico("file")}</span><span><strong>{name}</strong><small>{meta}</small></span>{ico("download", "i dl")}</a></li>')
    return f'<ul class="docs">{"".join(out)}</ul>'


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


def cta_band(uid, title, text, besoin=None, label="Demander un devis", second=None):
    sec = second if second is not None else btn_urgence("Urgence&nbsp;:", cls="btn btn-line-white btn-lg")
    return f'''<section class="cta-band on-dark" aria-labelledby="{uid}">
  <div class="wrap cta-in rv">
    <div><h2 id="{uid}">{title}</h2><p>{text}</p></div>
    <div class="cta-btns">{btn_devis(label, besoin)}{sec}</div>
  </div>
</section>'''


def rel_links(items, c=4):
    """items : [(route, vignette HTML, titre, sous-titre)]."""
    lis = "".join(f'<li><a class="mega-link" href="#{r}">{v}<span><strong>{t}</strong><span>{s}</span></span></a></li>' for r, v, t, s in items)
    return f'<ul class="rel rv stg" style="--c:{c}">{lis}</ul>'


def thumb(img):
    return f'<span class="mega-thumb"><img src="{{{{img:{img}}}}}" alt="" loading="lazy"></span>'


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
