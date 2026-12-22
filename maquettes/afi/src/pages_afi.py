# -*- coding: utf-8 -*-
"""Pages AFI : qui sommes-nous, marques, réalisations, actualités, article, contact, légales, 404."""
import re
import unicodedata

import outils
from composants import *
from pages_produits import CHAINE, MARQUES, brand_tile, route
from pages_services import PHOTOS, bande_zone, lie, tuile


def todo(t):
    return f'<span class="todo">{t}</span>'


# ---------- Qui sommes-nous ----------
def qui():
    out = [phero("qui", [("Qui sommes-nous", None)], 'AFI, fournisseur de compresseurs industriels <span class="grad">en Île-de-France</span>',
                 "Air Fluides Industrie vend, installe, entretient et loue des équipements d’air comprimé pour les entreprises. Fournisseur de compresseurs industriels depuis son dépôt des Yvelines, AFI intervient dans toute l’Île-de-France, l’Eure, l’Eure-et-Loir et le Loiret.",
                 btn_devis("Nous contacter", "achat") + btn_tel("btn btn-line-white btn-lg"),
                 photo=("bandeau-depot", "Quais de chargement et allée d’un dépôt logistique", 1680, 784),
                 chiffres=[("2", "exclusivités", "Gardner Denver et Kaishan en IDF"), ('<span class="lt">&lt;</span>24', "h", "livraison du matériel en stock"), ("8", "h", "pour une location de secours")])]
    metiers = [tuile("/produits", ("photo-livraison", "Chariot élévateur qui charge du matériel dans un camion", 1200, 750), "Vente et conseil", texte="Huit gammes de grands constructeurs, choisies après l’étude de vos besoins.", cls="haute"),
               tuile("/services/installation-air-comprime", PHOTOS["installation-air-comprime"], "Installation", texte="Des centrales prémontées en atelier, raccordées sur un créneau court.", cls="haute"),
               tuile("/services/maintenance-compresseurs", PHOTOS["maintenance-compresseurs"], "Maintenance et dépannage", texte="Toutes marques, avec les pièces en stock au dépôt.", cls="haute"),
               tuile("/location-compresseur", PHOTOS["location"], "Location", texte="Des compresseurs de 2 à 45 kW livrés sous 8 h.", cls="haute")]
    out.append(section("qui-metier", f'''<div class="pres rv"><h2 class="h2" id="qui-metier">Un seul interlocuteur pour tout votre air comprimé</h2><div class="prose">
      <p>AFI est née d’un constat simple : les entreprises industrielles perdent du temps et de l’argent à multiplier les prestataires pour leur air comprimé. Un fournisseur pour la machine, un autre pour l’installation, un troisième pour l’entretien, et personne qui connaît vraiment l’ensemble.</p>
      <p>Nous réunissons ces métiers dans une même équipe. Nos techniciens étudient votre besoin, préparent votre centrale dans notre atelier, l’installent, puis l’entretiennent. Ils connaissent votre site et votre historique, ce qui rend chaque intervention plus rapide.</p>
      <p>Distributeur exclusif <a href="#/marques">Gardner Denver et Kaishan</a> en Île-de-France, nous travaillons aussi avec ABAC, AVM, ATS, Pauchard et AIRpipe pour couvrir toute la chaîne de l’air comprimé, du <a href="#/produits/compresseurs-a-vis">compresseur à vis</a> au <a href="#/produits/reseaux-air-comprime">réseau de distribution</a>.</p></div></div>
      <div class="rel rv" style="--c:4;margin-top:clamp(34px,4vw,56px)">{"".join(metiers)}</div>'''))
    out.append(f'''<section class="sec methode on-dark" aria-labelledby="qui-methode">
  <img class="meth-bg" src="{{{{img:fond-atelier}}}}" alt="" width="1920" height="1440" aria-hidden="true" loading="lazy">
  {flux("nuit", n=12, a=1.0, b=.7, e0=.5, e1=.1, force=.75)}
  <div class="wrap">
    {sec_head("qui-methode", "Prémonté en atelier, raccordé chez vous", "Votre centrale est assemblée et essayée dans notre atelier avant d’arriver chez vous. Sur site, il ne reste qu’à la raccorder.", eyebrow="Notre méthode")}
    {steps([("Relevé sur site", "Nous mesurons votre local, vos accès et vos points de raccordement."), ("Montage en atelier", "La centrale est assemblée au dépôt, à partir de vos cotes."), ("Contrôle au dépôt", "Essais, étanchéité et réglages avant la livraison."), ("Raccordement", "Pose et mise en service sur un créneau court.")])}
    <div class="btns rv" style="margin-top:36px"><a class="btn btn-line-white" href="#/services/installation-air-comprime">Découvrir notre méthode d’installation{GO}</a></div>
  </div>
</section>''')
    out.append(f'''<section class="sec sec-soft" aria-labelledby="qui-oilfree">
  <div class="wrap split milieu">
    <div class="vt-scene rv"><img class="vt-img" src="{{{{img:gamme-sans-huile}}}}" alt="Compresseur à vis sans huile Kaishan KROF 200, air classe 0" width="1400" height="900" loading="lazy">{loupe("vis")}</div>
    <div class="prose rv"><p class="eyebrow">Notre expertise</p><h2 class="h2" id="qui-oilfree">L’air sans huile, une spécialité</h2>
      <p>Agroalimentaire, pharmacie, électronique, peinture : dans ces secteurs, la moindre trace d’huile dans l’air peut altérer un produit. Nous maîtrisons les cinq technologies de compression sans huile, du piston sec à la vis à injection d’eau, pour fournir un air classe 0 selon la norme ISO 8573-1.</p>
      <p>Nous dimensionnons l’ensemble de la chaîne de traitement, compresseur, sécheur et filtration, pour garantir la qualité d’air exigée par votre production, et nous la suivons dans le temps.</p>
      <div class="btns" style="margin-top:24px"><a class="btn btn-primary" href="#/produits/compresseurs-sans-huile">Les compresseurs sans huile{GO}</a></div></div>
  </div>
</section>''')
    out.append(f'''<section class="sec" aria-labelledby="qui-engagements">
  <div class="wrap split">
    <div class="split-aside rv"><h2 class="h2" id="qui-engagements">Ce que vous pouvez attendre de nous</h2><p class="sec-intro">Six engagements, à chaque projet et à chaque intervention.</p>{interlocuteur("clair")}</div>
    <div class="rv">{checks([("Réactivité", "Un technicien joignable directement, une location de secours sous 8 h."), ("Stock local", "Matériel et pièces au dépôt des Yvelines, livrés en moins de 24 h."),
                               ("Conseil honnête", "La machine dimensionnée sur vos besoins réels, pas sur notre catalogue."), ("Devis détaillés", "Chaque poste chiffré, reprise de l’ancien matériel comprise."),
                               ("Sécurité", "Des interventions préparées et réalisées dans le respect des règles de votre site."), ("Efficacité énergétique", "Vitesse variable, récupération de chaleur, chasse aux fuites.")], two=True)}</div>
  </div>
</section>''')
    out.append(bande_zone("qui", "Un dépôt dans les Yvelines, onze départements couverts"))
    out.append(section("qui-marques", sec_head("qui-marques", "Les constructeurs avec lesquels nous travaillons", "Deux exclusivités en Île-de-France et cinq spécialistes, pour chaque maillon de votre installation.", link=f'<br><a class="link" href="#/marques">Découvrir nos marques{ARR}</a>') +
                       f'<ul class="brands sept rv">{"".join(brand_tile(k) for k in MARQUES)}</ul>', "sec sec-soft"))
    out.append(cta_band("qui-cta", "Travaillons ensemble", "Parlez-nous de votre installation : un technicien vous rappelle pour en discuter.", "achat"))
    return "\n".join(out)


# ---------- Marques ----------
BRAND_TXT = {
    "gardner-denver": ("Constructeur historique de compresseurs industriels, Gardner Denver propose des compresseurs à vis lubrifiés et sans huile, à vitesse fixe ou variable. AFI en est le distributeur exclusif en Île-de-France : conseil, vente, installation et maintenance agréée.",
                       [("Compresseurs à vis", "/produits/compresseurs-a-vis"), ("Sans huile", "/produits/compresseurs-sans-huile")]),
    "kaishan": ("Parmi les grands fabricants mondiaux de compresseurs, Kaishan conçoit des compresseurs à vis lubrifiés et sans huile reconnus pour leur rendement. AFI distribue la marque en exclusivité en Île-de-France.",
                [("Compresseurs à vis", "/produits/compresseurs-a-vis"), ("Sans huile", "/produits/compresseurs-sans-huile")]),
    "abac": ("Spécialiste du compresseur à piston, ABAC répond aux besoins des ateliers, garages et artisans, du modèle mobile au compresseur sur réservoir, en basse comme en haute pression.",
             [("Pistons et palettes", "/produits/compresseurs-pistons-palettes")]),
    "avm": ("Compresseurs à palettes compacts et silencieux, adaptés au fonctionnement prolongé dans les ateliers et les petites industries.",
            [("Pistons et palettes", "/produits/compresseurs-pistons-palettes")]),
    "ats": ("Spécialiste du traitement de l’air comprimé : sécheurs frigorifiques et par adsorption, filtres, purgeurs, séparateurs, et générateurs d’azote et d’oxygène.",
            [("Sécheurs", "/produits/secheurs-air-comprime"), ("Filtration", "/produits/filtration-air-comprime"), ("Azote et oxygène", "/produits/generateurs-azote-oxygene")]),
    "pauchard": ("Fabricant français de réservoirs d’air comprimé, verticaux ou horizontaux, galvanisés ou peints, pour toutes les capacités.",
                 [("Réservoirs", "/produits/reservoirs-air-comprime")]),
    "airpipe": ("Réseaux en tubes aluminium à raccords instantanés pour l’air comprimé, le vide et l’azote : une installation rapide, sans soudure, et un réseau évolutif.",
                [("Réseaux et accessoires", "/produits/reseaux-air-comprime")]),
}
ORDRE = ["gardner-denver", "kaishan", "abac", "avm", "ats", "pauchard", "airpipe"]
# Quelle marque pour quel maillon de l’installation
MAILLONS = {"compresseurs-a-vis": "Gardner Denver, Kaishan, ABAC, AVM", "reservoirs-air-comprime": "Pauchard", "secheurs-air-comprime": "ATS", "filtration-air-comprime": "ATS",
            "generateurs-azote-oxygene": "ATS", "reseaux-air-comprime": "AIRpipe"}


def logo_marque(k):
    name, img, w, h, _ = MARQUES[k]
    return f'<img src="{{{{img:{img}}}}}" alt="{name}" width="{w}" height="{h}">' if img else f'<span class="txt-logo">{name}</span>'


def marques():
    mur = "".join(f'<li><a href="#marque-{k}" aria-label="{MARQUES[k][0]}">{logo_marque(k)}</a></li>' for k in ORDRE)
    out = [phero("pmarques", [("Marques", None)], 'Distributeur <span class="grad">Gardner Denver et Kaishan</span> en Île-de-France',
                 "Distributeur Gardner Denver et Kaishan en exclusivité en Île-de-France, AFI s’appuie sur des constructeurs reconnus pour chaque maillon de votre installation : pistons ABAC, palettes AVM, traitement de l’air ATS, réservoirs Pauchard et réseaux AIRpipe.",
                 btn_devis("Demander un devis", "achat") + btn_urgence(), cls="avec-mur", apres=f'<ul class="mur" aria-label="Nos marques">{mur}</ul>',
                 chiffres=[("7", "marques", "partenaires"), ("2", "exclusivités", "en Île-de-France"), ("8", "gammes", "du compresseur au réseau")])]
    vis = {"gardner-denver": ("tech-vis-seche", "Compresseur sans huile Gardner Denver PureAir", 1000, 700), "kaishan": ("gamme-vis", "Compresseur à vis Kaishan KRSL 30", 1400, 900)}
    duo = []
    for k in ("gardner-denver", "kaishan"):
        txt, liens = BRAND_TXT[k]
        im, alt, w, h = vis[k]
        duo.append(f'<article class="exclu" id="marque-{k}"><div class="ex-logo">{logo_marque(k)}</div><h3>{MARQUES[k][0]}, en exclusivité avec AFI</h3><p>{txt}</p>'
                   f'<div class="pills">{"".join(pill(l, r) for l, r in liens)}</div><img class="ex-img" src="{{{{img:{im}}}}}" alt="{alt}" width="{w}" height="{h}" loading="lazy"></article>')
    out.append(section("marques-duo", sec_head("marques-duo", "Deux constructeurs que vous ne trouverez que chez nous en Île-de-France", "Conseil, vente, installation et maintenance&nbsp;: AFI est l’interlocuteur unique de ces deux marques pour la région.") + f'<div class="duo rv">{"".join(duo)}</div>'))
    rangs = "".join(f'<li class="rang" id="marque-{k}"><div class="rg-logo">{logo_marque(k)}</div><div><h3>{MARQUES[k][0]}</h3><p>{BRAND_TXT[k][0]}</p></div><div class="pills">{"".join(pill(l, r) for l, r in BRAND_TXT[k][1])}</div></li>' for k in ORDRE[2:])
    out.append(section("marques-liste", sec_head("marques-liste", "Cinq spécialistes pour compléter votre installation", "Des constructeurs sélectionnés pour leur fiabilité, la disponibilité de leurs pièces et la qualité de leur support technique.") + f'<ul class="rangs rv">{rangs}</ul>', "sec sec-soft"))
    li = "".join(f'<li><a class="maillon" href="#{route(s)}"><span class="maillon-img"><img src="{{{{img:{i}}}}}" alt="" width="1000" height="700" loading="lazy"></span><i aria-hidden="true"></i><strong>{t}</strong><span class="m-r">{MAILLONS[s]}</span></a></li>' for s, v, t, i in CHAINE)
    out.append(section("marques-chaine", sec_head("marques-chaine", "Quelle marque pour quel équipement&nbsp;?", "Suivez l’air dans votre installation : chaque maillon a son spécialiste.") + f'<ol class="chaine rv" style="--n:{len(CHAINE)}">{li}</ol>'))
    others = ["Atlas Copco", "Kaeser", "Ingersoll Rand", "CompAir", "Boge", "Mattei", "Ceccato", "Mauguière"]
    out.append(f'''<section class="sec sec-soft" aria-labelledby="marques-autres">
  <div class="wrap split milieu">
    <div class="rv"><h2 class="h2" id="marques-autres">Votre parc compte d’autres marques&nbsp;?</h2>
      <p class="sec-intro">Nos techniciens les entretiennent et les dépannent aussi, avec des pièces d’origine ou de qualité équivalente.</p>
      <div class="btns" style="margin-top:24px"><a class="btn btn-primary" href="#/services/maintenance-compresseurs">La maintenance{GO}</a><a class="btn btn-ghost" href="#/services/depannage-compresseur">Le dépannage</a></div></div>
    <div class="rv"><ul class="autres">{"".join(f"<li>{o}</li>" for o in others)}</ul>
      <p class="spec-note-out">Exemples de marques entretenues. Elles appartiennent à leurs propriétaires respectifs, AFI n’en est pas distributeur.</p></div>
  </div>
</section>''')
    out.append(cta_band("marques-cta", "Un projet avec l’une de nos marques&nbsp;?", "Nous vous conseillons la technologie adaptée et vous remettons un devis détaillé.", "achat"))
    return "\n".join(out)


# ---------- Réalisations ----------
CASES = [
    ("installation", "skid", 1100, 663, "Centrale d’air comprimé prémontée sur skid", "Installation · Yvelines (78)", "Une centrale prémontée pour un sous-traitant automobile",
     "Atelier d’usinage en deux équipes, équipé d’un compresseur de 37 kW vieillissant et souvent en panne.",
     "Fiabiliser la production d’air, réduire la consommation et limiter l’arrêt à un week-end.",
     "Centrale sur skid avec compresseur à vis Gardner Denver de 30 kW à vitesse variable, sécheur et réservoir de 1 000 litres, montée et testée au dépôt.",
     [("1", "jour", "d’arrêt pour le raccordement"), ("−28", "%", "de consommation estimée"), ("30", "kW", "en vitesse variable")]),
    ("traitement maintenance", "photo-laboratoire", 1200, 750, "Verrerie de laboratoire sur une paillasse", "Air sans huile · Essonne (91)", "Un air classe 0 pour un laboratoire pharmaceutique",
     "Laboratoire de production de comprimés alimenté par un compresseur lubrifié et une filtration poussée.",
     "Supprimer tout risque de contamination de l’air au contact du produit, et sécuriser les audits qualité.",
     "Compresseur à vis sans huile Kaishan, sécheur par adsorption et filtration stérile au point d’utilisation, avec contrat de maintenance.",
     [("Classe 0", "", "selon ISO 8573-1"), ("−40", "°C", "point de rosée"), ("0", "", "filtre déshuileur à changer")]),
    ("installation traitement", "conteneur", 1000, 748, "Centrale de production installée dans un conteneur", "Azote · Eure-et-Loir (28)", "De l’azote produit sur site pour une découpe laser",
     "Entreprise de tôlerie qui achetait son azote en cadres de bouteilles, avec des ruptures en période de forte activité.",
     "Produire l’azote sur place, sans local disponible dans l’atelier.",
     "Centrale en conteneur : compresseur, sécheur, filtration et générateur d’azote ATS par adsorption, livrée prête à raccorder.",
     [("99,99", "%", "de pureté d’azote"), ("0", "", "bouteille à commander"), ("≈&nbsp;3", "ans", "de retour sur investissement")]),
    ("location", "photo-livraison", 1200, 750, "Chariot élévateur qui charge du matériel dans un camion", "Location · Val-d’Oise (95)", "Une location de secours pendant des travaux",
     "Rénovation complète de la salle des compresseurs d’une imprimerie, sans possibilité d’arrêter les presses.",
     "Assurer la production d’air pendant trois semaines de travaux.",
     "Compresseur de location de 45 kW en conteneur, livré et raccordé au réseau existant, puis repris à la fin du chantier.",
     [("8", "h", "pour la livraison"), ("3", "semaines", "de location"), ("0", "h", "d’arrêt des presses")]),
    ("audit", "photo-ligne-production", 1200, 750, "Ligne de production industrielle", "Audit · Hauts-de-Seine (92)", "Un audit qui fait baisser la facture d’une usine",
     "Site agroalimentaire dont la consommation d’électricité liée à l’air comprimé augmentait sans hausse d’activité.",
     "Comprendre l’origine de la dérive et chiffrer les actions prioritaires.",
     "Détection des fuites par ultrasons, mesure de la consommation sur deux semaines, réparation des fuites et baisse de la pression du réseau.",
     [("42", "", "fuites repérées"), ("−1", "bar", "de pression réseau"), ("−22", "%", "de consommation")]),
]


def realisations():
    out = [phero("realisations", [("Réalisations", None)], 'Réalisations air comprimé <span class="grad">chez nos clients</span>',
                 "Installations clés en main, air sans huile, azote produit sur site, location de secours, audits : quelques réalisations air comprimé menées par AFI en Île-de-France, dans l’Eure, l’Eure-et-Loir et le Loiret.",
                 btn_devis("Parler de votre projet", "achat") + btn_urgence("Urgence&nbsp;:", cls="btn btn-line-white btn-lg"),
                 photo=("outdoor", "Compresseur Gardner Denver en version extérieure, monté sur son réservoir", 900, 822),
                 chiffres=[("−28", "%", "de consommation avec une vitesse variable"), ("1", "jour", "d’arrêt pour raccorder une centrale"), ("8", "h", "pour livrer une location")])]
    items = []
    for i, (cat, img, w, h, alt, tag, t, ctx, bes, sol, res) in enumerate(CASES):
        rs = "".join(f"<div><b>{v}<small>{u}</small></b><span>{l}</span></div>" for v, u, l in res)
        metier, lieu = tag.split(" · ")
        items.append(f'''<li class="case" data-cat="{cat}">
  <div class="cas-ph"><img src="{{{{img:{img}}}}}" alt="{alt}" width="{w}" height="{h}" loading="lazy"></div>
  <div><p class="cas-tag">{metier}<b>{lieu}</b></p><h3>{t}</h3>
    <dl class="case-dl"><div><dt>Contexte</dt><dd>{ctx}</dd></div><div><dt>Besoin</dt><dd>{bes}</dd></div><div><dt>Solution</dt><dd>{sol}</dd></div></dl>
    <div class="case-res">{rs}</div></div>
</li>''')
    out.append(f'''<section class="sec" aria-labelledby="real-liste">
  <div class="wrap">
    {sec_head("real-liste", "Cinq projets, du besoin au résultat", "Pour chaque réalisation&nbsp;: le contexte, le besoin du client, la solution installée et ce qu’elle a changé.")}
    <div class="filters rv" data-for="real-cas" role="group" aria-label="Filtrer les réalisations">
      <button class="fbtn" type="button" data-cat="tout" aria-pressed="true">Tout <em>5</em></button>
      <button class="fbtn" type="button" data-cat="installation" aria-pressed="false">Installation <em>2</em></button>
      <button class="fbtn" type="button" data-cat="traitement" aria-pressed="false">Traitement et gaz <em>2</em></button>
      <button class="fbtn" type="button" data-cat="audit" aria-pressed="false">Audit <em>1</em></button>
      <button class="fbtn" type="button" data-cat="location" aria-pressed="false">Location <em>1</em></button>
      <span class="sr-only" aria-live="polite"></span>
    </div>
    <ul class="cases rv" id="real-cas">{"".join(items)}</ul>
    <p class="spec-note-out">Maquette&nbsp;: projets présentés à titre d’exemple, à remplacer par les réalisations d’AFI et leurs photos.</p>
  </div>
</section>''')
    out.append(cta_band("real-cta", "Votre projet sera notre prochaine réalisation", "Décrivez-nous votre installation : nous vous proposons la solution adaptée et un planning clair.", "achat"))
    return "\n".join(out)


# ---------- Actualités ----------
ART = "/actualites/detecter-fuites-air-comprime"
NEWS = [
    ("conseils", "gamme-vis", "studio", "Compresseur à vis Kaishan", "Conseil technique", "Vitesse variable : dans quels cas est-elle rentable&nbsp;?", "Profil de consommation, heures de marche, prix de l’énergie : les critères pour décider.", "2026-11-24", "24 novembre 2026"),
    ("conseils", "gamme-secheurs", "studio", "Sécheurs d’air comprimé ATS", "Conseil technique", "Quel point de rosée choisir pour votre réseau&nbsp;?", "Frigorifique ou adsorption : le bon niveau de séchage selon vos usages et votre réseau.", "2026-11-03", "3 novembre 2026"),
    ("actualites", "gamme-sans-huile", "studio", "Compresseur sans huile Kaishan", "Actualité", "Kaishan : la gamme sans huile disponible au dépôt", "Les compresseurs à vis sèche Kaishan rejoignent le stock du dépôt des Yvelines.", "2026-10-14", "14 octobre 2026"),
    ("conseils", "photo-gaines-alu", "", "Gaines métalliques d’un réseau de ventilation", "Conseil technique", "Récupérer la chaleur de son compresseur", "L’essentiel de l’énergie d’un compresseur finit en chaleur : comment la réutiliser.", "2026-09-22", "22 septembre 2026"),
    ("salons", "photo-ligne-production", "", "Ligne de production industrielle", "Salon", "Salons professionnels : où rencontrer AFI en 2027", "Les rendez-vous de l’industrie où notre équipe vous accueille.", "2026-09-01", "1er septembre 2026"),
    ("conseils", "gamme-reservoirs", "studio", "Réservoirs d’air comprimé Pauchard", "Conseil technique", "Réservoirs d’air comprimé : vos obligations de contrôle", "Inspections périodiques et requalification : ce que dit la réglementation.", "2026-08-25", "25 août 2026"),
]


def actualites():
    une = (f'<a class="une" href="#{ART}"><img src="{{{{img:photo-manometre}}}}" alt="Manomètre de pression sur une canalisation" width="1200" height="750">'
           f'<span class="une-t"><small>Conseil technique, à la une</small><strong>Fuites d’air comprimé : comment les détecter et les réduire</strong>'
           f'<span class="byline"><span>{ico("calendar")}<time datetime="2026-12-15">15 décembre 2026</time></span><span>{ico("clock")}7 min de lecture</span></span></span>'
           f'<span class="enc" aria-hidden="true"><span>{ico("arrow", "i i-go")}</span></span></a>')
    out = [phero("actualites", [("Actualités", None)], 'Actualités <span class="grad">air comprimé</span> et conseils techniques',
                 "Conseils de nos techniciens, nouveautés des constructeurs et rendez-vous des salons : les actualités air comprimé d’AFI pour mieux choisir, entretenir et optimiser vos installations.",
                 f'<a class="btn btn-primary btn-lg" href="#{ART}">Lire l’article à la une{GO}</a>', cls="avec-une", apres=une)]
    toast = "Maquette&nbsp;: article d’exemple. Seul l’article sur les fuites d’air comprimé est rédigé."
    cards_ = []
    for cat, img, kind, alt, tag, t, d, iso, date in NEWS:
        st = " studio" if kind else ""
        w, h = (1400, 900) if kind else (1200, 750)
        cards_.append(f'''<li class="pcard" data-cat="{cat}"><a class="pcard-link" href="#" data-toast="{toast}"><div class="pcard-img{st}"><img src="{{{{img:{img}}}}}" alt="{alt}" width="{w}" height="{h}" loading="lazy"></div>
  <div class="pcard-body"><span class="tag">{tag}</span><h3>{t}</h3><p>{d}</p><time datetime="{iso}">{date}</time></div></a></li>''')
    out.append(f'''<section class="sec" aria-labelledby="actu-liste">
  <div class="wrap">
    {sec_head("actu-liste", "Tous les articles", "Des réponses concrètes, écrites par ceux qui installent et entretiennent les machines.")}
    <div class="filters rv" data-for="actu-cartes" role="group" aria-label="Filtrer les articles">
      <button class="fbtn" type="button" data-cat="tout" aria-pressed="true">Tout <em>6</em></button>
      <button class="fbtn" type="button" data-cat="conseils" aria-pressed="false">Conseils techniques <em>4</em></button>
      <button class="fbtn" type="button" data-cat="actualites" aria-pressed="false">Actualités <em>1</em></button>
      <button class="fbtn" type="button" data-cat="salons" aria-pressed="false">Salons <em>1</em></button>
      <span class="sr-only" aria-live="polite"></span>
    </div>
    <ul class="pcards rv" id="actu-cartes" style="--c:3">{"".join(cards_)}</ul>
  </div>
</section>''')
    out.append(cta_band("actu-cta", "Une question technique&nbsp;?", "Nos techniciens vous répondent directement, que vous soyez client ou non.", "autre", "Poser une question"))
    return "\n".join(out)


def article():
    toc = [("art-cout", "Pourquoi les fuites coûtent cher"), ("art-ou", "Où se cachent les fuites"), ("art-detecter", "Comment les détecter"),
           ("art-chiffrer", "Estimer le coût de vos fuites"), ("art-reduire", "Réparer et prévenir"), ("art-audit", "Faire appel à un audit")]
    toc_html = "".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in toc)
    head = phero("article", [("Actualités", "/actualites"), ("Détecter les fuites", None)], 'Fuites d’air comprimé : <span class="grad">comment les détecter et les réduire</span>',
                 "Les fuites d’air comprimé sont la première source de gaspillage d’une installation, et la plus facile à corriger. Voici comment les repérer, estimer ce qu’elles vous coûtent et les réduire durablement.",
                 photo=("photo-manometre", "Manomètre de pression sur une canalisation", 1200, 750), eyebrow="Conseil technique", cls="art-hero",
                 pied=f'<p class="byline"><span>Par l’équipe technique AFI</span><span>{ico("calendar")}<time datetime="2026-12-15">15 décembre 2026</time></span><span>{ico("clock")}7 min de lecture</span></p>')
    body = f'''<section class="sec" aria-label="Article">
  <div class="wrap art-layout">
    <article class="article rv" data-lecture>
      <h2 id="art-cout">Pourquoi les fuites coûtent si cher</h2>
      <p>L’air comprimé est l’une des énergies les plus chères d’une usine : pour produire un kilowatt d’air utile, un compresseur consomme plusieurs kilowatts d’électricité. Chaque litre qui s’échappe a donc été payé, puis perdu.</p>
      <p>Or une fuite ne s’arrête jamais. Elle débite jour et nuit, week-ends compris, tant que le réseau reste sous pression. Sur un réseau peu suivi, les fuites représentent couramment <strong>20 à 30 % de l’air produit</strong>. Autrement dit, une partie de votre compresseur ne travaille que pour les alimenter.</p>
      <div class="callout"><strong>Un ordre de grandeur&nbsp;:</strong> un trou de 3 mm de diamètre sur un réseau à 7 bar laisse échapper de l’ordre de 10 litres d’air par seconde. Il mobilise en permanence plusieurs kilowatts de compresseur.</div>
      <h2 id="art-ou">Où se cachent les fuites</h2>
      <p>Les fuites se concentrent presque toujours aux mêmes endroits, là où le réseau est démonté, déplacé ou sollicité&nbsp;:</p>
      <ul class="dots">
        <li>les raccords rapides et les coupleurs des postes de travail&nbsp;;</li>
        <li>les flexibles usés, écrasés ou mal sertis&nbsp;;</li>
        <li>les filtres régulateurs et les lubrificateurs en bout de ligne&nbsp;;</li>
        <li>les purges manuelles restées entrouvertes et les purgeurs défaillants&nbsp;;</li>
        <li>les vérins, les distributeurs et les joints des machines&nbsp;;</li>
        <li>les anciens réseaux en acier, aux filetages corrodés.</li>
      </ul>
      <figure class="art-fig"><img src="{{{{img:photo-vannes}}}}" alt="Vannes et brides boulonnées d’un réseau industriel" width="1000" height="800" loading="lazy"><figcaption>Les raccords et les organes démontables concentrent la majorité des fuites.</figcaption></figure>
      <h2 id="art-detecter">Comment les détecter</h2>
      <p>Les grosses fuites s’entendent, mais seulement quand l’atelier est à l’arrêt. Pendant la production, le bruit ambiant les masque. Trois méthodes se complètent&nbsp;:</p>
      <ul class="dots">
        <li><strong>L’écoute à l’arrêt</strong>, le soir ou le week-end, réseau sous pression : simple, mais elle ne trouve que les fuites importantes.</li>
        <li><strong>L’eau savonneuse</strong> sur un raccord suspect : efficace pour confirmer une fuite, trop lente pour un réseau entier.</li>
        <li><strong>Le détecteur à ultrasons</strong> : il capte le sifflement inaudible de l’air qui s’échappe, même en pleine production. C’est la méthode utilisée lors d’un audit professionnel.</li>
      </ul>
      <h2 id="art-chiffrer">Estimer le coût de vos fuites</h2>
      <p>Une méthode simple consiste à observer le compresseur quand plus aucune machine ne consomme d’air, par exemple en fin de journée. S’il continue à démarrer pour maintenir la pression, c’est qu’il alimente des fuites. La part de temps pendant laquelle il tourne en charge donne une estimation de la part de sa capacité perdue.</p>
      <div class="callout"><strong>Exemple&nbsp;:</strong> un compresseur de 30 kW qui fonctionne 4 000 heures par an avec 25 % de fuites gaspille environ 30 000 kWh par an (30 × 4 000 × 0,25). Avec un kilowattheure à 0,15 €, cela représente environ 4 500 € par an, pour un seul compresseur. <a href="#article-outil">Faites le calcul avec vos chiffres</a>.</div>
      <h2 id="art-reduire">Réparer et prévenir</h2>
      <p>Une campagne de réparation est souvent rentable en quelques mois : la plupart des fuites se corrigent en changeant un raccord, un flexible ou un joint. Pour que le gain dure, quelques habitudes suffisent&nbsp;:</p>
      <ul class="dots">
        <li>étiqueter chaque fuite repérée et suivre sa réparation&nbsp;;</li>
        <li>programmer une campagne de détection une à deux fois par an&nbsp;;</li>
        <li>isoler par une vanne les zones inutilisées la nuit et le week-end&nbsp;;</li>
        <li>baisser la pression du réseau au strict nécessaire&nbsp;: chaque bar en moins réduit à la fois la consommation et le débit des fuites&nbsp;;</li>
        <li>remplacer les anciens réseaux corrodés par des <a href="#/produits/reseaux-air-comprime">tubes aluminium à raccords étanches</a>.</li>
      </ul>
      <h2 id="art-audit">Faire appel à un audit</h2>
      <p>Un <a href="#/services/audit-energetique">audit air comprimé</a> combine la détection par ultrasons, la mesure de votre consommation réelle et un rapport chiffré qui classe les actions par retour sur investissement. Certaines actions d’économie d’énergie peuvent être financées en partie par les certificats d’économies d’énergie&nbsp;: l’<a href="https://www.ademe.fr" target="_blank" rel="noopener">ADEME</a> publie des guides utiles sur le sujet.</p>
      <p>Nos techniciens interviennent pendant que vos installations fonctionnent, sans arrêter la production. Pour aller plus loin, découvrez aussi notre service de <a href="#/services/maintenance-compresseurs">maintenance de compresseurs</a>.</p>
    </article>
    <aside class="toc rv" aria-label="Sommaire de l’article" data-suivi>
      <p>Sommaire</p>
      <ol>{toc_html}</ol>
      <a class="btn btn-primary" href="#/contact" data-besoin="audit">Faire auditer mon réseau{GO}</a>
    </aside>
  </div>
</section>'''
    outil_ = outils.fuites("article", "Et chez vous, combien&nbsp;?", "Reprenez le calcul de l’article avec vos propres chiffres&nbsp;: la part perdue se lit en euros et en mois de fonctionnement.")
    rel = section("article-rel", sec_head("article-rel", "Pour aller plus loin", "Les services et les produits qui répondent à cet article.") +
                  f'<div class="rel rv" style="--c:3">{lie("audit-energetique")}{lie("P:reseaux-air-comprime")}{lie("maintenance-compresseurs")}</div>', "sec sec-soft")
    return head + "\n" + body + "\n" + outil_ + "\n" + rel + "\n" + cta_band("article-cta", "Combien vous coûtent vos fuites&nbsp;?", "Un audit vous donne la réponse en euros, et le plan d’action pour les réduire.", "audit")


# ---------- Contact ----------
def contact():
    chips = "".join(f'<label class="chip"><input type="checkbox" name="besoin" value="{v}"><span>{ico("check", "i ck")}{t}</span></label>'
                    for v, t in [("achat", "Achat de matériel"), ("maintenance", "Maintenance"), ("depannage", "Dépannage"), ("location", "Location"), ("pieces", "Pièces détachées"), ("audit", "Audit énergétique"), ("autre", "Autre")])
    form = f'''<div class="form-card" id="contact-form">
      <form class="js-form" id="form-contact" novalidate>
        <h2 class="fc-h">Votre demande</h2>
        <p class="hint">Les champs marqués <span class="req">*</span> sont obligatoires.</p>
        <fieldset>
          <legend>Votre besoin <small>(plusieurs choix possibles)</small></legend>
          <div class="chips">{chips}</div>
        </fieldset>
        <div class="fields">
          {field("c", "societe", "Société", full=True, err="Indiquez le nom de votre société.")}
          {field("c", "nom", "Nom et prénom", err="Indiquez votre nom.")}
          {field("c", "tel", "Téléphone", "tel", err="Numéro à 10 chiffres attendu.")}
          {field("c", "email", "E-mail", "email", err="Adresse e-mail invalide.")}
          {field("c", "cp", "Code postal du site", err="Code postal à 5 chiffres.")}
          <div class="field full"><label for="c-message">Votre message <span class="opt">(facultatif)</span></label><textarea id="c-message" name="message" placeholder="Décrivez votre besoin : puissance, pression, délai, référence de pièce…"></textarea></div>
          {file_field("c", "Photo de la plaque signalétique, plan, cahier des charges")}
        </div>
        {consent("c")}
        <div class="form-foot">
          <button class="btn btn-primary btn-lg" type="submit">{ico("send")}Envoyer ma demande</button>
          {form_note()}
        </div>
      </form>
      {form_success()}
    </div>'''
    gauche = f'''<div class="contact-list">
        <a class="contact-item" href="tel:{TEL}"><span class="ci-ico urgent">{ico("phone")}</span><span><strong class="nowrap">{TEL_TXT}</strong><span>Machine à l’arrêt&nbsp;? Appelez directement.</span></span></a>
        <div class="contact-item"><span class="ci-ico">{ico("pin")}</span><span><strong>Dépôt dans les Yvelines (78)</strong><span>Île-de-France, Eure, Eure-et-Loir et Loiret</span></span></div>
      </div>
      <p class="next-title">Comment ça se passe&nbsp;?</p>
      <ol class="next-steps">
        <li><b>1</b><span><strong>Vous décrivez votre besoin</strong>Quelques champs, et une photo de la plaque signalétique si vous l’avez.</span></li>
        <li><b>2</b><span><strong>Un technicien vous rappelle</strong>Pour préciser l’usage, la puissance et les contraintes de votre site.</span></li>
        <li><b>3</b><span><strong>Vous recevez votre devis</strong>Détaillé et sans engagement.</span></li>
      </ol>'''
    head = phero("contact", [("Contact", None)], 'Contact et <span class="grad">devis air comprimé</span>',
                 "Un projet, une panne, une question&nbsp;? Pour un devis air comprimé ou un conseil technique, écrivez-nous ou appelez directement un technicien AFI : nous vous répondons rapidement.",
                 cls="contact-hero", sombre=True, apres=form, pied=gauche)
    info = section("contact-infos", sec_head("contact-infos", "Au téléphone, au dépôt ou par écrit", "Le plus simple reste d’appeler : vous parlez directement à un technicien.") + f'''<div class="info-grid rv">
      <article class="info"><h3>Votre interlocuteur</h3>{interlocuteur("clair")}<p>Pour les projets, les devis et le suivi de votre installation.</p></article>
      <article class="info"><h3>Dépôt et atelier</h3>
        <p>{todo("Adresse du dépôt à confirmer")}<br>Yvelines (78)</p>
        <p>Retrait de pièces et de matériel sur rendez-vous.</p>
        <a class="link" href="#contact-zone">Voir la zone d’intervention{ARR}</a></article>
      <article class="info"><h3>Horaires</h3>
        <dl class="hours"><div><dt>Lundi au jeudi</dt><dd>8 h à 17 h 30</dd></div><div><dt>Vendredi</dt><dd>8 h à 16 h 30</dd></div><div><dt>Samedi, dimanche</dt><dd>Fermé</dd></div></dl>
        <p style="margin-top:14px">{todo("Horaires et adresse e-mail à confirmer")}</p></article>
    </div>''')
    q = faq("contact-faq", [("Que faut-il indiquer dans ma demande&nbsp;?", "Votre activité, ce que l’air comprimé alimente et votre code postal suffisent pour commencer. Si vous avez déjà une machine, une photo de sa plaque signalétique nous fait gagner du temps."),
                            ("Ma machine est à l’arrêt, que faire&nbsp;?", f"N’attendez pas une réponse écrite : appelez le {TEL_TXT}. Un technicien vous guide par téléphone et organise, si besoin, l’intervention ou la livraison d’un compresseur de location."),
                            ("Le devis est-il payant&nbsp;?", "Non. L’étude de votre demande et le devis sont sans engagement, et chaque poste est détaillé pour que vous puissiez comparer.")],
            "Avant de nous écrire", "Trois réponses aux questions que l’on nous pose le plus souvent.", soft=True)
    return "\n".join([head, info, bande_zone("contact", "Nous venons jusqu’à vous"), q])


# ---------- Pages légales ----------
def legal_page(uid, label, h1, lead, body):
    """Texte à gauche, sommaire collant à droite construit d’après les titres."""
    toc = []

    def ancre(m):
        t = re.sub(r"<[^>]+>|&nbsp;", " ", m.group(1)).strip()
        i = uid + "-" + re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKD", t.lower()).encode("ascii", "ignore").decode()).strip("-")
        toc.append(f'<li><a href="#{i}">{m.group(1)}</a></li>')
        return f'<h2 id="{i}">{m.group(1)}</h2>'
    body = re.sub(r"<h2>(.*?)</h2>", ancre, body)
    return phero(uid, [(label, None)], h1, lead) + f'''
<section class="sec" aria-label="{label}"><div class="wrap art-layout"><div class="legal rv">{body}</div>
  <aside class="toc rv" aria-label="Sommaire" data-suivi><p>Sommaire</p><ol>{"".join(toc)}</ol></aside></div></section>'''


def mentions():
    b = f'''<h2>Éditeur du site</h2>
<p>Le site est édité par AFI Air Fluides Industrie, {todo("forme juridique")} au capital de {todo("montant")} euros, immatriculée au RCS de {todo("ville")} sous le numéro {todo("SIREN")}.</p>
<p>Siège social&nbsp;: {todo("adresse complète")}, Yvelines (78). Téléphone&nbsp;: {TEL_TXT}. E-mail&nbsp;: {todo("adresse e-mail")}.</p>
<p>Numéro de TVA intracommunautaire&nbsp;: {todo("numéro")}. Directeur de la publication&nbsp;: {todo("nom du représentant légal")}.</p>
<h2>Hébergement</h2>
<p>Le site est hébergé par {todo("nom de l’hébergeur")}, {todo("adresse et téléphone de l’hébergeur")}.</p>
<h2>Conception et réalisation</h2>
<p>Site conçu et réalisé par Aurea Media, agence web.</p>
<h2>Propriété intellectuelle</h2>
<p>L’ensemble des contenus de ce site (textes, images, logos, pictogrammes) est protégé par le droit d’auteur. Toute reproduction sans autorisation écrite préalable d’AFI est interdite. Les marques et logos des constructeurs cités appartiennent à leurs propriétaires respectifs.</p>
<h2>Crédits photographiques</h2>
<p>Photos de produits&nbsp;: Gardner Denver, Kaishan, ABAC, ATS, Pauchard et AIRpipe, {todo("autorisations à confirmer")}. Photos d’illustration&nbsp;: pxhere.com, licence CC0.</p>
<h2>Responsabilité</h2>
<p>Les informations techniques présentées sur ce site sont données à titre indicatif et peuvent évoluer. Elles ne remplacent pas l’étude de votre installation par un technicien.</p>
<p>Pour toute question sur vos données personnelles, consultez notre <a href="#/politique-de-confidentialite">politique de confidentialité</a>.</p>'''
    return legal_page("mentions", "Mentions légales", "Mentions légales", "Informations sur l’éditeur et l’hébergeur du site d’AFI Air Fluides Industrie.", b)


def confidentialite():
    b = f'''<h2>Responsable du traitement</h2>
<p>AFI Air Fluides Industrie, {todo("adresse du siège")}, est responsable des traitements de données personnelles réalisés sur ce site.</p>
<h2>Données collectées</h2>
<p>Nous collectons uniquement les données que vous nous transmettez via nos formulaires de devis, de contact et de location&nbsp;:</p>
<ul class="dots"><li>société, nom et prénom&nbsp;;</li><li>téléphone et adresse e-mail&nbsp;;</li><li>code postal du site et description de votre besoin&nbsp;;</li><li>pièces jointes éventuelles.</li></ul>
<h2>Finalités et base légale</h2>
<p>Ces données servent à répondre à votre demande, à établir un devis et à assurer le suivi de la relation commerciale. Le traitement repose sur votre consentement et sur les mesures précontractuelles prises à votre demande.</p>
<h2>Durée de conservation</h2>
<p>Les données des prospects sont conservées trois ans à compter du dernier contact, puis supprimées. Les données des clients sont conservées pendant la durée de la relation commerciale, puis archivées selon les obligations légales.</p>
<h2>Destinataires</h2>
<p>Vos données sont destinées aux seules équipes d’AFI. Elles ne sont ni vendues ni cédées à des tiers. {todo("Préciser les sous-traitants : hébergeur, outil d’e-mailing, ERP")}.</p>
<h2>Vos droits</h2>
<p>Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité de vos données. Pour les exercer, écrivez à {todo("adresse e-mail dédiée")}. Vous pouvez également introduire une réclamation auprès de la <a href="https://www.cnil.fr" target="_blank" rel="noopener">CNIL</a>.</p>
<h2>Cookies</h2>
<p>Pour en savoir plus sur les cookies utilisés et la manière de les gérer, consultez notre page <a href="#/cookies">gestion des cookies</a>.</p>'''
    return legal_page("confidentialite", "Politique de confidentialité", "Politique de confidentialité",
                      "Comment AFI collecte, utilise et protège les données personnelles transmises par ses formulaires.", b)


def cookies():
    b = f'''<h2>Qu’est-ce qu’un cookie&nbsp;?</h2>
<p>Un cookie est un petit fichier déposé sur votre appareil lorsque vous consultez un site. Il permet par exemple de mesurer l’audience ou de mémoriser vos préférences.</p>
<h2>Les cookies utilisés sur ce site</h2>
<ul class="dots"><li><strong>Cookies nécessaires</strong>&nbsp;: indispensables au fonctionnement du site, ils ne demandent pas votre consentement.</li><li><strong>Mesure d’audience</strong>&nbsp;: {todo("outil à confirmer")}, déposés uniquement avec votre accord.</li></ul>
<h2>Votre consentement</h2>
<p>Lors de votre première visite, un bandeau vous permet d’accepter ou de refuser les cookies non nécessaires. Votre choix est conservé treize mois au maximum. Vous pouvez le modifier à tout moment.</p>
<div class="btns" style="margin:18px 0 8px"><a class="btn btn-ghost" href="#" data-toast="Maquette&nbsp;: le gestionnaire de consentement sera intégré au site WordPress.">Gérer mes préférences</a></div>
<h2>Paramétrer votre navigateur</h2>
<p>Vous pouvez aussi bloquer ou supprimer les cookies depuis les réglages de votre navigateur. Certaines fonctions du site pourraient alors être limitées.</p>
<p>Pour en savoir plus sur vos données, consultez notre <a href="#/politique-de-confidentialite">politique de confidentialité</a>.</p>'''
    return legal_page("cookies", "Gestion des cookies", "Gestion des cookies", "Les cookies déposés sur le site d’AFI et la manière de gérer vos préférences.", b)


def not_found():
    """La jauge retombe à zéro : plus de pression sur cette page."""
    from math import cos, pi, sin
    pt = lambda a, r: f"{100 - cos(a) * r:.1f} {100 - sin(a) * r:.1f}"
    ticks = "".join(f'<path d="M{pt(pi * i / 20, 82)}L{pt(pi * i / 20, 72 if i % 4 == 0 else 77)}"/>' for i in range(21))
    nombres = "".join(f'<text x="{100 - cos(pi * i / 5) * 60:.1f}" y="{103 - sin(pi * i / 5) * 60:.1f}">{i * 2}</text>' for i in range(6))
    return f'''<section class="phero solo nf" aria-labelledby="nf-titre">
  <img class="hero-bg" src="{{{{img:fond-hero}}}}" alt="" width="1920" height="1152" aria-hidden="true">
  {flux("clair", n=13, a=.9, b=.36, e0=.55, e1=.08)}
  <div class="wrap">
    <div class="nf-jauge"><svg viewBox="0 0 200 122" role="img" aria-label="Manomètre à zéro bar">
      <path class="nf-arc" d="M8 100A92 92 0 0 1 192 100"/><g class="nf-ticks">{ticks}</g><g class="nf-num">{nombres}</g>
      <g class="nf-aig"><path d="M97 100 100 49l3 51z"/></g><circle cx="100" cy="100" r="7"/><text class="nf-bar" x="100" y="119">bar</text></svg></div>
    <p class="eyebrow">Erreur 404</p>
    <h1 id="nf-titre">Plus de pression par ici&nbsp;: cette page n’existe pas ou a été déplacée</h1>
    <p>L’adresse est peut-être incorrecte. Retrouvez nos produits et services à partir de l’accueil, ou contactez directement un technicien.</p>
    <div class="btns"><a class="btn btn-primary" href="#/">Retour à l’accueil{GO}</a><a class="btn btn-ghost" href="#/produits">Le catalogue</a><a class="btn btn-ghost" href="#/contact">Nous contacter</a></div>
  </div>
</section>'''


def sitemap(groups):
    """groups : [(titre, [(route, libellé)])]."""
    cols = "".join(f'<div><h2>{t}</h2><ul>{"".join(f"<li><a href=\"#{r}\">{l}</a></li>" for r, l in items)}</ul></div>' for t, items in groups)
    return phero("plan", [("Plan du site", None)], "Plan du site", "Toutes les pages du site d’AFI Air Fluides Industrie.") + \
        f'\n<section class="sec" aria-label="Pages du site"><div class="wrap"><div class="sitemap rv">{cols}</div></div></section>'


def views():
    return [
        dict(route="/qui-sommes-nous", nav="qui", label="Qui sommes-nous", parent=None,
             title="Fournisseur de compresseur industriel en Île-de-France | AFI",
             desc="AFI, fournisseur de compresseur industriel en Île-de-France : vente, installation prémontée en atelier, maintenance et location depuis son dépôt des Yvelines.",
             focus="fournisseur de compresseur industriel", schema="AboutPage + Organization", html=qui()),
        dict(route="/marques", nav="marques", label="Nos marques", parent=None,
             title="Distributeur Gardner Denver et Kaishan en IDF | AFI",
             desc="Distributeur Gardner Denver et Kaishan en exclusivité en Île-de-France, AFI propose aussi ABAC, AVM, ATS, Pauchard et AIRpipe, et entretient toutes les marques.",
             focus="distributeur Gardner Denver", schema="CollectionPage + Brand", html=marques()),
        dict(route="/realisations", nav="realisations", label="Réalisations", parent=None,
             title="Réalisations air comprimé | Projets en Île-de-France – AFI",
             desc="Réalisations air comprimé d’AFI : centrales prémontées, air sans huile, azote sur site, location de secours et audits, avec contexte, solution et résultats.",
             focus="réalisations air comprimé", schema="CollectionPage", html=realisations()),
        dict(route="/actualites", nav="", label="Actualités", parent=None,
             title="Actualités air comprimé | Conseils techniques et salons – AFI",
             desc="Actualités air comprimé et conseils techniques des experts AFI : fuites, sécheurs, vitesse variable, réglementation, nouveautés des constructeurs et salons.",
             focus="actualités air comprimé", schema="Blog + ItemList", html=actualites()),
        dict(route=ART, nav="", label="Détecter les fuites d’air comprimé", parent="/actualites",
             title="Fuites d’air comprimé : les détecter et les réduire | AFI",
             desc="Fuites d’air comprimé : où elles se cachent, comment les détecter par ultrasons, estimer leur coût et les réduire durablement. Le guide des techniciens AFI.",
             focus="fuites d’air comprimé", schema="BlogPosting + BreadcrumbList", html=article()),
        dict(route="/contact", nav="", label="Contact et devis", parent=None,
             title="Contact et devis air comprimé | Technicien AFI (78)",
             desc="Contact et devis air comprimé : écrivez au service technique d’AFI ou appelez un technicien au 07 82 37 48 30. Dépôt dans les Yvelines, réponse rapide.",
             focus="devis air comprimé", schema="ContactPage + LocalBusiness", html=contact()),
        dict(route="/mentions-legales", nav="", label="Mentions légales", parent=None, title="Mentions légales | AFI Air Fluides Industrie",
             desc="Mentions légales du site d’AFI Air Fluides Industrie : éditeur, hébergeur, propriété intellectuelle, crédits photographiques et responsabilité.",
             focus="", schema="WebPage (noindex conseillé)", html=mentions()),
        dict(route="/politique-de-confidentialite", nav="", label="Politique de confidentialité", parent=None, title="Politique de confidentialité | AFI Air Fluides Industrie",
             desc="Politique de confidentialité d’AFI : données collectées par les formulaires, finalités, durée de conservation, destinataires et exercice de vos droits.",
             focus="", schema="WebPage (noindex conseillé)", html=confidentialite()),
        dict(route="/cookies", nav="", label="Gestion des cookies", parent=None, title="Gestion des cookies | AFI Air Fluides Industrie",
             desc="Gestion des cookies sur le site d’AFI : cookies nécessaires, mesure d’audience, recueil du consentement et paramétrage de votre navigateur.",
             focus="", schema="WebPage (noindex conseillé)", html=cookies()),
        dict(route="/404", nav="", label="Page introuvable", parent=None, title="Page introuvable | AFI Air Fluides Industrie",
             desc="Cette page n’existe pas ou a été déplacée. Retrouvez les produits et services d’AFI depuis l’accueil, ou contactez directement un technicien.",
             focus="", schema="", html=not_found()),
    ]

