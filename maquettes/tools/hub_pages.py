# -*- coding: utf-8 -*-
"""Pages Expertises et Ressources, communes aux deux maquettes (le style diffère par maquette)."""
from expertise_details import DETAILS
from ressources_data import THEMES, FEATURED, ARTICLES

TH = dict(THEMES)


def expertises_hub(p, EXPERTISES):
    nav = "".join(f'<a href="#{x["slug"]}">{x["nav"]}</a>' for x in EXPERTISES)
    blocks = ""
    for i, x in enumerate(EXPERTISES, 1):
        d = DETAILS[x["slug"]]
        pts = "".join(f"<li>{t}</li>" for t in d["points"])
        blocks += f'''<article class="xp" id="{x["slug"]}">
  <figure class="xp-media"><img src="assets/img/{d["img"]}" alt="" width="1200" height="800" loading="lazy"><figcaption>{i:02d} · {x["nav"]}</figcaption></figure>
  <div class="xp-body">
    <p class="eyebrow">Expertise {i:02d}</p>
    <h2>{x["nav"]}</h2>
    <p class="lead">{d["intro"]}</p>
    <ul class="xp-points">{pts}</ul>
    <dl class="xp-meta"><div><dt>Juridictions</dt><dd>{d["juri"]}</dd></div><div><dt>À savoir</dt><dd>{d["note"]}</dd></div></dl>
    <a class="link" href="/{x["slug"]}/">Découvrir l'expertise {{{{ARROW}}}}</a>
  </div>
</article>'''
    return f"""<section class="page-head"><div class="wrap">{{{{CRUMBS}}}}
<p class="eyebrow">Expertises</p><h1>Sept domaines d'intervention <em>en droit pénal</em></h1>
<p class="intro">Le cabinet de <strong>Me Charles Culioli-Paoli</strong> intervient du premier acte d'enquête à l'exécution de la peine, pour les personnes mises en cause comme pour les victimes, à Paris et en Essonne.</p></div></section>
<section class="section"><div class="wrap">
<nav class="xp-nav" aria-label="Accès direct aux expertises">{nav}</nav>
{blocks}
<div class="xp-legal">Les domaines présentés sont des domaines d'activité dominante. Ils ne constituent pas des mentions de spécialisation délivrées par le Conseil national des barreaux. Pour une situation précise, consultez aussi la page <a href="/avocat-garde-a-vue-paris/">garde à vue</a> ou le <a href="/guide-amenagement-de-peine/">guide de l'aménagement de peine</a>.</div>
</div></section>"""


def ressources_body(p):
    t, u, th, mn, img, ex = FEATURED
    filters = '<button type="button" data-rs="all" aria-pressed="true">Tous</button>' + "".join(
        f'<button type="button" data-rs="{k}" aria-pressed="false">{v}</button>' for k, v in THEMES)
    cards = ""
    for title, url, theme, mins, im, exc in ARTICLES:
        tag = "a" if url else "div"
        href = f' href="{url}"' if url else ""
        soon = "" if url else '<span class="soon-tag">À paraître</span>'
        cards += (f'<{tag} class="rs-card{"" if url else " is-soon"}"{href} data-theme="{theme}">'
                  f'<span class="thumb"><img src="assets/img/{im}" alt="" width="1200" height="800" loading="lazy">{soon}</span>'
                  f'<span class="meta"><b>{TH[theme]}</b><span>{mins} min de lecture</span></span>'
                  f'<h3>{title}</h3><p>{exc}</p></{tag}>')
    return f"""<section class="page-head"><div class="wrap">{{{{CRUMBS}}}}
<p class="eyebrow">Ressources</p><h1>Comprendre le droit pénal <em>avant d'agir</em></h1>
<p class="intro">Des guides rédigés par <strong>Me Charles Culioli-Paoli</strong> pour comprendre une procédure, connaître ses droits et préparer sa défense.</p></div></section>
<section class="section"><div class="wrap">
  <a class="rs-feature" href="{u}">
    <span class="media"><img src="assets/img/{img}" alt="" width="1200" height="800" loading="lazy"></span>
    <span class="body"><span class="eyebrow">À la une · {TH[th]}</span><h2>{t}</h2><p>{ex}</p><span class="meta">Par Me Charles Culioli-Paoli · {mn} min de lecture</span><span class="btn">Lire le guide {{{{ARROW}}}}</span></span>
  </a>
  <div class="rs-bar"><h2>Tous les articles</h2><div class="filters" role="group" aria-label="Filtrer par thème">{filters}</div></div>
  <div class="rs-grid">{cards}</div>
</div></section>"""
