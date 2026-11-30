# -*- coding: utf-8 -*-
"""Page Territoires commune aux deux maquettes : Paris et l'Essonne uniquement."""
from ccp_icons import geo_map

V = '<span class="todo">à vérifier</span>'

PARIS = [
    (2.3086, 48.8722, 1, True, "Le cabinet", "264 rue du Faubourg Saint-Honoré, Paris 8<sup>e</sup>" + '<span class="todo">à confirmer</span>'),
    (2.3150, 48.8960, 2, False, "Tribunal judiciaire de Paris", "Parvis du Tribunal de Paris, Batignolles, 17<sup>e</sup>"),
    (2.3450, 48.8556, 3, False, "Cour d'appel de Paris", "Palais de justice, île de la Cité, 1<sup>er</sup>"),
    (2.3407, 48.8343, 4, False, "Prison de Paris-La Santé", "14<sup>e</sup> arrondissement"),
]
ESSONNE = [
    (2.4290, 48.6290, 1, True, "Évry-Courcouronnes", "Tribunal judiciaire, juge de l'application des peines, préfecture"),
    (2.3625, 48.6406, 2, False, "Fleury-Mérogis", "Centre pénitentiaire"),
    (2.2710, 48.7309, 3, False, "Massy", "Commissariat · bureau du cabinet" + '<span class="todo">à confirmer</span>'),
    (2.2457, 48.7145, 4, False, "Palaiseau", "Commissariat"),
    (2.2985, 48.6942, 5, False, "Longjumeau", "Commissariat"),
    (2.3770, 48.6890, 6, False, "Juvisy-sur-Orge", "Commissariat"),
    (2.4826, 48.6139, 7, False, "Corbeil-Essonnes", "Commissariat"),
    (2.1615, 48.4343, 8, False, "Étampes", "Commissariat, brigades de gendarmerie du sud du département"),
]
FACTS = [
    ("Tribunal judiciaire", "Tribunal judiciaire de Paris", "Tribunal judiciaire d'Évry-Courcouronnes"),
    ("Cour d'appel", "Cour d'appel de Paris", "Cour d'appel de Paris"),
    ("Juge de l'application des peines", "Tribunal judiciaire de Paris", "Tribunal judiciaire d'Évry-Courcouronnes, compétent pour Fleury-Mérogis"),
    ("Établissement pénitentiaire", "Prison de Paris-La Santé", "Centre pénitentiaire de Fleury-Mérogis"),
    ("Services d'enquête", "Commissariats d'arrondissement, services de la préfecture de police", "Commissariats et brigades de gendarmerie du département"),
]


def legend(pins):
    return "".join(
        f'<li class="{"is-main" if main else ""}"><span class="mp-key">{n}</span><span><b>{name}</b><span>{info}</span></span></li>'
        for _, _, n, main, name, info in pins)


def interventions_body(p):
    pm = geo_map("paris", [(a, b, n, m) for a, b, n, m, *_ in PARIS], "Carte de Paris avec le cabinet et les juridictions")
    em = geo_map("essonne", [(a, b, n, m) for a, b, n, m, *_ in ESSONNE], "Carte de l'Essonne avec les villes où intervient le cabinet")
    facts = "".join(f"<tr><th scope=\"row\">{a}</th><td>{b}</td><td>{c}</td></tr>" for a, b, c in FACTS)
    return f"""<section class="page-head"><div class="wrap">{{{{CRUMBS}}}}
<p class="eyebrow">Territoires</p><h1>Paris et l'Essonne, <em>au plus près des juridictions</em></h1>
<p class="intro">Le cabinet de <strong>Me Charles Culioli-Paoli</strong> intervient à Paris et dans les villes de l'Essonne : commissariats, tribunaux, cour d'appel et établissements pénitentiaires. Cette proximité permet une présence rapide aux moments décisifs.</p></div></section>

<section class="section terr"><div class="wrap">
  <article class="terr-block">
    <figure class="terr-map">{pm}<figcaption>Paris · repères numérotés</figcaption></figure>
    <div class="terr-txt">
      <p class="eyebrow">75 · Paris</p>
      <h2>Paris, <em>le cœur de l'activité</em></h2>
      <p class="lead">Le cabinet est installé dans le 8<sup>e</sup> arrondissement, à proximité du tribunal judiciaire des Batignolles et du Palais de justice de l'île de la Cité.</p>
      <ol class="terr-legend">{legend(PARIS)}</ol>
      <p class="terr-links"><a class="link" href="/avocat-penaliste-paris/">Avocat pénaliste à Paris {{{{ARROW}}}}</a><a class="link" href="/avocat-garde-a-vue-paris/">Garde à vue à Paris {{{{ARROW}}}}</a></p>
    </div>
  </article>

  <article class="terr-block terr-block--rev">
    <figure class="terr-map">{em}<figcaption>Essonne · repères numérotés</figcaption></figure>
    <div class="terr-txt">
      <p class="eyebrow">91 · Essonne</p>
      <h2>Les villes de l'Essonne, <em>d'Évry à Étampes</em></h2>
      <p class="lead">Le tribunal judiciaire d'Évry-Courcouronnes juge les affaires pénales du département. Le cabinet intervient dans les commissariats et brigades de l'Essonne et au centre pénitentiaire de Fleury-Mérogis.</p>
      <ol class="terr-legend terr-legend--2">{legend(ESSONNE)}</ol>
      <p class="small muted">Liste des services d'enquête à vérifier avant publication.</p>
      <p class="terr-links"><a class="link" href="/avocat-penaliste-essonne/">Avocat pénaliste en Essonne {{{{ARROW}}}}</a><a class="link" href="/avocat-centre-penitentiaire-fleury-merogis/">Centre pénitentiaire de Fleury-Mérogis {{{{ARROW}}}}</a></p>
    </div>
  </article>

  <div class="terr-facts">
    <div class="terr-facts-head"><p class="eyebrow">Repères</p><h2>Les juridictions <em>compétentes</em></h2>
      <p class="muted">Paris et l'Essonne relèvent tous deux de la cour d'appel de Paris. Les autres juridictions dépendent du lieu des faits, du domicile ou du lieu de détention.</p></div>
    <div class="table-wrap"><table><thead><tr><th scope="col">Juridiction</th><th scope="col">Paris</th><th scope="col">Essonne</th></tr></thead><tbody>{facts}</tbody></table></div>
  </div>

  <div class="terr-cta">
    <div><p class="eyebrow">Détention</p><h3>Un proche est détenu à Paris ou en Essonne&nbsp;?</h3>
      <p class="muted">Demande de mise en liberté, commission de discipline, aménagement de peine : le cabinet se rend en détention.</p></div>
    <a class="btn" href="/etablissements-penitentiaires/">Les établissements pénitentiaires {{{{ARROW}}}}</a>
  </div>
</div></section>"""


ETAB = [
    ("pe", "Centre pénitentiaire de Fleury-Mérogis", "Fleury-Mérogis (91)", "Centre pénitentiaire", "/avocat-centre-penitentiaire-fleury-merogis/"),
    ("pe", "Prison de Paris-La Santé", "Paris 14<sup>e</sup> (75)", "Centre pénitentiaire", ""),
    ("idf", "Centre pénitentiaire de Fresnes", "Fresnes (94)", "Centre pénitentiaire", ""),
    ("idf", "Maison d'arrêt de Villepinte", "Villepinte (93)", "Maison d'arrêt", ""),
    ("idf", "Centre pénitentiaire Sud-Francilien", "Réau (77)", "Centre pénitentiaire", ""),
    ("idf", "Maison d'arrêt de Bois-d'Arcy", "Bois-d'Arcy (78)", "Maison d'arrêt", ""),
    ("idf", "Maison d'arrêt de Nanterre", "Nanterre (92)", "Maison d'arrêt", ""),
    ("idf", "Maison d'arrêt du Val-d'Oise", "Osny (95)", "Maison d'arrêt", ""),
]
