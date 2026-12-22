# -*- coding: utf-8 -*-
"""Catalogue et pages des 8 gammes de produits (gabarit commun)."""
from composants import *

MARQUES = {
    "gardner-denver": ("Gardner Denver", "marque-gardner-denver", 655, 216, True),
    "kaishan": ("Kaishan", "marque-kaishan", 416, 276, True),
    "abac": ("ABAC", "marque-abac", 487, 156, False),
    "avm": ("AVM", None, 0, 0, False),
    "ats": ("ATS Air Treatment Solutions", "marque-ats", 615, 156, False),
    "pauchard": ("Réservoirs X. Pauchard", "marque-pauchard", 574, 112, False),
    "airpipe": ("AIRpipe", "marque-airpipe", 470, 104, False),
}


def brand_tile(key):
    name, img, w, h, excl = MARQUES[key]
    ex = '<span class="excl">Exclusivité IDF</span>' if excl else ""
    if img:
        inner = f'<img class="lg" src="{{{{img:{img}}}}}" alt="{name}" width="{w}" height="{h}" loading="lazy">'
    else:
        inner = f'<span class="txt-logo">{name}<small>Compresseurs à palettes</small></span>'
    return f'<li class="brand-tile">{ex}{inner}</li>'


P = [
  dict(
    slug="compresseurs-a-vis", label="Compresseurs à vis", sub="Lubrifiés, vitesse fixe ou variable",
    focus="compresseur à vis", schema="Product (ItemList des modèles)",
    title="Compresseur à vis industriel | Vente et installation – AFI",
    desc="Compresseurs à vis lubrifiés Gardner Denver et Kaishan, à vitesse fixe ou variable, de 4 à 250 kW. En stock dans les Yvelines, installés en Île-de-France.",
    h1='Compresseurs <span class="grad">à vis</span> lubrifiés pour l’industrie',
    lead="Le compresseur à vis lubrifié est la machine des ateliers qui consomment de l’air toute la journée. AFI distribue Gardner Denver et Kaishan en exclusivité en Île-de-France, et se charge aussi de la pose et de l’entretien.",
    card="Lubrifiés, à vitesse fixe ou variable",
    kpis=[("4 à 250", "kW", "puissance selon modèle"), ("5 à 13", "bar", "pression de service"), ('<span class="lt">&lt;</span>24', "h", "livraison du matériel en stock")],
    intro_h2="Comment fonctionne un compresseur à vis",
    intro=["Dans un compresseur à vis, deux rotors hélicoïdaux tournent l’un contre l’autre et compriment l’air en continu. L’huile injectée les refroidit, fait l’étanchéité entre eux et limite l’usure. Le débit est régulier, le bruit contenu, et la machine supporte plusieurs milliers d’heures de marche par an.",
           "On y passe en général quand les besoins dépassent quelques mètres cubes par minute, ou quand la production ne s’arrête plus. La puissance, la pression et la régulation se décident d’après votre consommation, que nous pouvons mesurer sur place avant de chiffrer."],
    specs=[("Puissance moteur", "4 à 250 kW"), ("Débit d’air", "0,4 à 45 m³/min"), ("Pression de service", "5 à 13 bar"), ("Régulation", "Vitesse fixe ou variable"), ("Refroidissement", "Par air ou par eau selon modèle"), ("Niveau sonore", "Capotage insonorisé, dès 62 dB(A)"), ("Options", "Sécheur intégré, réservoir, récupération de chaleur")],
    tech_h2="Quatre façons d’installer un compresseur à vis",
    techs=[("Vitesse fixe", "Le moteur tourne à régime constant. C’est la version la moins chère à l’achat et la plus simple à entretenir, à condition que votre consommation bouge peu dans la journée.", "Consommation stable"),
           ("Vitesse variable", "Un variateur règle la vitesse du moteur sur la demande d’air. Quand la consommation monte et descend, l’économie d’électricité peut dépasser 30 %, selon votre profil.", "Consommation variable"),
           ("Sur réservoir, avec sécheur", "Compresseur, sécheur frigorifique et cuve sur un même socle. Il n’y a qu’un seul ensemble à loger dans un petit local, et une version est prévue pour l’extérieur.", "4 à 22 kW"),
           ("En conteneur ou sur skid", "Une centrale complète, prête à poser dans une cour ou sur un chantier, quand vous n’avez pas de local technique.", "Sur mesure")],
    apps=[("Mécanique et usinage", "Machines-outils, outillage pneumatique, soufflage des pièces."), ("Plasturgie et emballage", "Presses, robots de manutention, filmeuses et ensacheuses."), ("Bois et ameublement", "Centres d’usinage, presses, cabines de vernissage."),
          ("Garages et carrosseries", "Outillage, pont élévateur, peinture avec traitement adapté."), ("Imprimerie", "Alimentation et séchage des presses offset et numériques."), ("Agroalimentaire", "Air de service, avec filtration adaptée lorsque l’air ne touche pas le produit.")],
    adv=[("Service continu", "Aucun temps de repos à prévoir, la machine peut tourner en trois équipes."), ("Consommation suivie", "En vitesse variable, elle produit l’air demandé et rien de plus."),
         ("Bruit contenu", "Le capotage insonorisé permet de la placer près des postes de travail."), ("Chaleur récupérable", "L’essentiel de l’électricité consommée ressort en chaleur, utilisable pour l’eau chaude ou le chauffage.")],
    brands=["gardner-denver", "kaishan"],
    docs=[("Gamme Gardner Denver à vis lubrifiées", "PDF · fiche gamme"), ("Kaishan KRSL vitesse fixe et variable", "PDF · fiche technique"), ("Bien dimensionner son compresseur", "PDF · guide AFI")],
    faq=[("Quelle puissance de compresseur à vis choisir&nbsp;?", "Tout part de votre consommation en m³/min, de la pression nécessaire et de vos pointes. Nous faisons le calcul avec la liste de vos équipements ou une mesure sur site. Une machine trop grosse coûte plus cher à l’achat, puis chaque mois en électricité."),
         ("Vitesse fixe ou vitesse variable&nbsp;?", "Si votre consommation varie au cours de la journée, la vitesse variable est presque toujours rentable. Si elle est stable et proche de la capacité de la machine, la vitesse fixe suffit. En cas de doute, nous enregistrons votre débit pendant une à deux semaines."),
         ("Quel entretien prévoir sur un compresseur à vis&nbsp;?", "Comptez une révision toutes les 2 000 à 4 000 heures selon le modèle, avec vidange, filtres à air et à huile, séparateur et contrôle général. Un contrat d’entretien cale les visites sur vos heures de marche.")],
    related=["compresseurs-sans-huile", "secheurs-air-comprime", "reservoirs-air-comprime", "reseaux-air-comprime"],
    cta=("Parlons de votre compresseur à vis", "Un technicien étudie votre consommation, chiffre la machine et reprend l’ancienne. Livraison et pose en Île-de-France, dans l’Eure, l’Eure-et-Loir et le Loiret."),
    sections=dict(
        tech="Le principe ne change pas. Ce qui change, c’est la régulation du moteur et la façon de loger la machine chez vous.",
        fiche=("Caractéristiques de nos compresseurs à vis", "Plages valables pour l’ensemble de la gamme. La fiche de la machine retenue est jointe au devis."),
        apps=("Qui utilise un compresseur à vis&nbsp;?", "Des ateliers de mécanique aux lignes d’emballage, partout où l’air tourne du matin au soir."),
        faq=("Vos questions sur les compresseurs à vis", "Les points qui reviennent avant un achat. Pour votre cas, appelez un technicien."),
        rel=("À prévoir avec le compresseur", "Un sécheur, une cuve et un réseau à la bonne taille. Et du sans huile si l’air touche vos produits.")),
  ),
  dict(
    slug="compresseurs-sans-huile", label="Compresseurs sans huile", sub="Air classe 0",
    focus="compresseur sans huile", schema="Product",
    title="Compresseur sans huile | Air classe 0 pour l’industrie – AFI",
    desc="Compresseurs sans huile Gardner Denver et Kaishan : air classe 0 selon ISO 8573-1 pour l’agroalimentaire, la pharmacie et l’électronique. Étude et pose par AFI.",
    h1='Compresseurs <span class="grad">sans huile</span>, un air classe 0',
    lead="Quand l’air touche le produit, un compresseur sans huile évite la contamination à la source. Il fournit un air classe 0 selon la norme ISO 8573-1, celui que demandent l’agroalimentaire, la pharmacie ou l’électronique.",
    card="Air 100 % pur, classe 0 (ISO&nbsp;8573-1)",
    kpis=[("Classe 0", "", "la plus exigeante de l’ISO 8573-1"), ("5", "technologies", "du laboratoire à l’usine"), ("0", "", "filtre déshuileur à remplacer")],
    intro_h2="Pourquoi passer à l’air sans huile&nbsp;?",
    intro=["Un compresseur lubrifié laisse passer un peu d’huile, et les filtres n’en retiennent jamais la totalité. Dans un compresseur sans huile, rien ne lubrifie l’étage de compression au contact de l’air. Il n’y a donc pas d’huile à arrêter en aval, ni de filtre saturé qui la laisse passer un jour.",
           "L’intérêt est aussi pratique. Sans filtre déshuileur, la machine force moins et l’entretien s’allège. L’eau de purge se traite plus facilement, puisqu’elle ne contient pas l’huile du compresseur. À l’achat, en revanche, il faut compter plus que pour une machine lubrifiée."],
    specs=[("Qualité d’air", "Classe 0 selon ISO 8573-1"), ("Technologies", "Piston sec, scroll, vis sèche, vis à injection d’eau, lobes"), ("Puissance", "1,5 à 250 kW"), ("Pression de service", "Jusqu’à 10 bar"), ("Régulation", "Vitesse fixe ou variable"), ("Condensats", "Sans huile, traitement simplifié")],
    tech_h2="Cinq technologies sans huile",
    techs=[("Piston sec", "Pour les petits débits d’un laboratoire, d’un cabinet dentaire ou d’une ligne d’instrumentation.", "Petits débits"),
           ("Scroll", "Deux spirales, l’une fixe et l’autre en orbite, compriment l’air sans se toucher. La machine est assez discrète pour rester dans la pièce où l’on travaille.", "Silence"),
           ("Vis sèche", "Deux étages de compression sans huile pour les gros débits industriels, en vitesse fixe ou variable.", "Gros débits"),
           ("Vis à injection d’eau", "L’eau remplace l’huile. Elle refroidit les rotors et fait l’étanchéité, si bien qu’un seul étage suffit, avec un bon rendement.", "Rendement"),
           ("Lobes", "Soufflantes basse pression pour le transport pneumatique et le traitement de l’eau.", "Basse pression")],
    apps=[("Agroalimentaire", "Emballage, remplissage, boissons."), ("Pharmacie", "Production de comprimés, conditionnement."), ("Électronique", "Semi-conducteurs, cartes électroniques."),
          ("Peinture", "Cabines de pulvérisation, carrosserie."), ("Chimie", "Procédés sensibles à la pollution."), ("Textile", "Métiers à tisser à jet d’air.")],
    adv=[("Aucun risque de contamination", "Pas d’huile dans l’air : pas de produit altéré ni de rappel de lot."), ("Qualité d’air certifiée", "Air classe 0 selon la norme ISO 8573-1, la plus exigeante."),
         ("Moins de filtration, moins d’entretien", "Pas de filtres déshuileurs à changer, et moins de pertes de charge associées."), ("Condensats plus simples à gérer", "Des eaux de purge sans huile, plus faciles à traiter, sans séparateur.")],
    brands=["gardner-denver", "kaishan"],
    docs=[("Compresseurs sans huile Gardner Denver", "PDF · fiche gamme"), ("Kaishan KROF, vis sèche", "PDF · fiche technique"), ("Classes de pureté ISO 8573-1", "PDF · guide AFI")],
    faq=[("Qu’est-ce que la classe 0&nbsp;?", "La classe la plus exigeante de la norme ISO 8573-1 pour la teneur en huile. Elle va plus loin que la classe 1, limitée à 0,01 mg/m³. En pratique, le compresseur n’ajoute pas d’huile à l’air qu’il aspire."),
         ("Un compresseur sans huile coûte-t-il plus cher&nbsp;?", "À l’achat, oui. Ensuite, il n’y a plus de filtres déshuileurs à remplacer ni de condensats huileux à traiter, et l’écart se resserre avec les années."),
         ("Peut-on obtenir un air sans huile avec un compresseur lubrifié&nbsp;?", "Une filtration poussée avec charbon actif réduit fortement les traces d’huile, mais elle dépend de l’entretien des filtres. Pour un air en contact avec le produit, nous recommandons un compresseur sans huile.")],
    related=["compresseurs-a-vis", "secheurs-air-comprime", "filtration-air-comprime", "generateurs-azote-oxygene"],
    cta=("Votre air <span class=\"nowrap\">touche-t-il</span> vos produits&nbsp;?", "Dites-nous ce que vous fabriquez et où passe l’air. Nous vous dirons si le sans huile est nécessaire, et lequel prendre."),
    sections=dict(
        tech="Toutes donnent un air sans huile. Le débit, le bruit et le budget les départagent.",
        fiche=("Caractéristiques des compresseurs sans huile", "Les valeurs changent selon la technologie. Nous joignons au devis la fiche du modèle proposé."),
        apps=("Les métiers qui demandent un air sans huile", "Dès que l’air touche un aliment, un comprimé, un circuit ou une pièce à peindre."),
        faq=("Questions sur l’air sans huile", "Trois sujets à éclaircir avant de choisir. Un technicien peut aussi regarder votre cas par téléphone."),
        rel=("Autour du compresseur sans huile", "Un air sans huile reste humide et chargé de poussières. Il se sèche et se filtre comme un autre.")),
  ),
  dict(
    slug="compresseurs-pistons-palettes", label="Pistons et palettes", sub="Basse et haute pression",
    focus="compresseur à piston", schema="Product",
    title="Compresseur à piston et à palettes | ABAC, AVM – AFI",
    desc="Compresseurs à piston ABAC et à palettes AVM pour ateliers, garages et usages haute pression. Modèles sur réservoir en stock dans les Yvelines, livrés sous 24 h.",
    h1='Compresseurs <span class="grad">à piston et à palettes</span>',
    lead="Pour un garage, un atelier ou un usage ponctuel, le compresseur à piston reste difficile à battre sur le prix. AFI distribue les pistons ABAC et les compresseurs à palettes AVM, en basse comme en haute pression.",
    card="Basse et haute pression",
    kpis=[("1,5 à 15", "kW", "puissance"), ("40", "bar", "en haute pression"), ("50 à 500", "L", "réservoirs associés")],
    intro_h2="Piston ou palettes, ce qui les distingue",
    intro=["Le compresseur à piston comprime l’air par le va-et-vient d’un ou plusieurs pistons, en un ou deux étages. Il se répare facilement et suffit au gonflage, à la soufflette, à l’outillage pneumatique et aux petites machines. Il lui faut en revanche des temps d’arrêt pour refroidir.",
           "Dans un compresseur à palettes, un rotor excentré entraîne des palettes qui coulissent le long d’un stator. Il fait moins de bruit, donne un débit plus régulier et accepte de tourner longtemps, sans prendre beaucoup de place."],
    specs=[("Technologies", "Piston lubrifié, piston sec, palettes"), ("Puissance", "1,5 à 15 kW"), ("Pression de service", "10 bar en standard, jusqu’à 40 bar en haute pression"), ("Réservoir", "50 à 500 litres"), ("Alimentation", "Monophasée ou triphasée"), ("Montage", "Sur réservoir, mobile ou fixe")],
    tech_h2="Quatre familles de machines",
    techs=[("Piston monoétagé", "Jusqu’à 10 bar, pour les ateliers, les garages et l’outillage à usage intermittent.", "Jusqu’à 10 bar"),
           ("Piston biétagé", "L’air est comprimé en deux fois. Il chauffe moins, le rendement est meilleur et la machine supporte un rythme plus soutenu.", "Usage intensif"),
           ("Haute pression", "Jusqu’à 40 bar pour le soufflage de bouteilles PET, les essais de pression ou le démarrage de moteurs.", "Jusqu’à 40 bar"),
           ("Palettes", "Les compresseurs AVM tournent longtemps sans pause, avec un débit régulier et peu de bruit.", "Service prolongé")],
    apps=[("Garages et ateliers mécaniques", "Outillage pneumatique, gonflage, soufflage."), ("Carrosserie", "Pistolets de peinture, avec traitement de l’air adapté."), ("Artisans et BTP", "Modèles mobiles pour les chantiers."),
          ("Laboratoires et dentaire", "Piston sec pour un air sans huile en petit débit."), ("Soufflage PET", "Haute pression pour la fabrication de bouteilles."), ("Maintenance industrielle", "Air d’appoint ou de secours pour un atelier.")],
    adv=[("Un prix d’achat bas", "Le moins cher quand la machine ne tourne pas toute la journée."), ("Un entretien simple", "La mécanique est connue et les pièces courantes sont en stock."),
         ("Jusqu’à 40 bar", "Des modèles spécifiques montent en haute pression."), ("Disponible au dépôt", "Les modèles courants sur réservoir sont livrés en moins de 24 h.")],
    brands=["abac", "avm"],
    docs=[("Gamme ABAC Pro et Industrial", "PDF · fiche gamme"), ("Compresseurs haute pression", "PDF · fiche technique"), ("Compresseurs à palettes AVM", "PDF · fiche gamme")],
    faq=[("Piston ou vis, lequel choisir&nbsp;?", "Au-delà d’environ 7,5 kW, ou si la machine tourne plus de la moitié du temps, mieux vaut passer à la vis. À ce rythme, elle consomme moins et dure plus longtemps. En dessous, le piston suffit."),
         ("Quel volume de réservoir prévoir&nbsp;?", "Cela dépend du débit du compresseur et de votre façon de consommer l’air. Un réservoir un peu large limite les démarrages et ménage le moteur. Nous le choisissons en même temps que la machine."),
         ("Proposez-vous des compresseurs haute pression&nbsp;?", "Oui, jusqu’à 40 bar, pour le soufflage PET, les essais de pression ou le démarrage de moteurs. Ces installations demandent un réseau et des réservoirs adaptés, que nous prévoyons avec vous.")],
    related=["compresseurs-a-vis", "reservoirs-air-comprime", "filtration-air-comprime", "reseaux-air-comprime"],
    cta=("Choisir votre compresseur à piston", "Les modèles courants sont au dépôt des Yvelines. Dites-nous ce que vous branchez dessus, nous vous dirons lequel prendre."),
    sections=dict(
        tech="Le choix dépend surtout du temps de marche et de la pression demandée.",
        fiche=("Caractéristiques des modèles à piston et à palettes", "Du petit modèle mobile au groupe haute pression. La fiche de chaque machine est fournie avec le devis."),
        apps=("Pour quels ateliers&nbsp;?", "Un besoin ponctuel, un chantier, une machine isolée ou une pression inhabituelle."),
        faq=("Piston, vis, réservoir : bien choisir", "Ce que nous demandent le plus souvent les garages et les ateliers."),
        rel=("Pour équiper un petit atelier", "Une cuve, un filtre et quelques mètres de réseau suffisent souvent. Au-delà, on regarde du côté de la vis.")),
  ),
  dict(
    slug="secheurs-air-comprime", label="Sécheurs d’air", sub="Frigorifiques, adsorption, membrane",
    focus="sécheur d’air comprimé", schema="Product",
    title="Sécheur d’air comprimé | Frigorifique, adsorption – AFI",
    desc="Sécheurs d’air comprimé ATS frigorifiques, par adsorption ou à membrane : protégez votre réseau, vos outils et votre production de l’humidité. Pose par AFI.",
    h1='Sécheurs <span class="grad">d’air comprimé</span>',
    lead="En sortie de compresseur, l’air comprimé est chargé d’eau. Le sécheur d’air comprimé la retire avant qu’elle ne corrode votre réseau, n’abîme vos outils ou ne dégrade vos produits. AFI installe les sécheurs ATS adaptés au point de rosée dont vous avez besoin.",
    card="Frigorifiques, par adsorption ou à membrane",
    kpis=[("+3", "°C", "point de rosée en frigorifique"), ("−70", "°C", "point de rosée possible en adsorption"), ("3", "technologies", "frigorifique, adsorption, membrane")],
    intro_h2="Pourquoi sécher l’air comprimé&nbsp;?",
    intro=["Un compresseur de 30 kW peut rejeter plusieurs dizaines de litres d’eau par jour, selon l’humidité ambiante. Sans traitement, elle se condense dans les canalisations. Les tubes rouillent, les purges gèlent l’hiver, les outils pneumatiques s’usent et la peinture se couvre de défauts.",
           "Le sécheur abaisse le point de rosée, c’est-à-dire la température à laquelle l’eau se condense. Un point de rosée de +3 °C suffit à la plupart des ateliers. Un réseau qui passe dehors ou un procédé sensible demande de descendre bien plus bas, jusqu’à −40 °C."],
    specs=[("Sécheur frigorifique", "Point de rosée +3 °C"), ("Sécheur par adsorption", "Point de rosée −40 °C à −70 °C"), ("Sécheur à membrane", "Au point d’utilisation, sans électricité"), ("Régénération (adsorption)", "Sans chaleur, avec chaleur ou par soufflante"), ("Débits", "Des petits ateliers aux grandes salles des machines"), ("Options", "Purgeur électronique, préfiltration intégrée, économie d’énergie")],
    tech_h2="Trois technologies de séchage",
    techs=[("Frigorifique", "L’air est refroidi pour que l’eau se condense, puis réchauffé avant de repartir dans le réseau. C’est le sécheur que l’on trouve dans la plupart des ateliers.", "Point de rosée +3 °C"),
           ("Par adsorption", "Deux colonnes de dessiccant se relaient, l’une sèche l’air pendant que l’autre se régénère. Pour l’agroalimentaire, la pharmacie et les réseaux exposés au gel.", "−40 °C à −70 °C"),
           ("À membrane", "Des fibres creuses laissent s’échapper la vapeur d’eau. Sans branchement électrique, ce petit sécheur se place juste avant la machine à protéger.", "Point d’utilisation")],
    apps=[("Peinture et carrosserie", "Un air sec évite cratères et défauts d’aspect."), ("Agroalimentaire", "Air sec et propre au contact des emballages."), ("Pharmacie et cosmétique", "Point de rosée négatif pour les procédés sensibles."),
          ("Automatismes", "Vérins et distributeurs protégés de la corrosion."), ("Réseaux extérieurs", "Pas de gel dans les canalisations en hiver."), ("Électronique", "Air très sec pour les procédés de fabrication.")],
    adv=[("Un réseau qui ne rouille pas", "Sans eau dans les tubes, ni corrosion ni bouchons."), ("Des outils qui durent", "L’eau chasse la graisse des vérins et des visseuses, le sécheur l’arrête avant."),
         ("Moins de rebuts", "L’humidité ne marque plus la peinture ni les emballages."), ("Une consommation ajustée", "Les modèles à économie d’énergie suivent la charge du réseau.")],
    brands=["ats"],
    docs=[("Sécheurs frigorifiques ATS", "PDF · fiche gamme"), ("Sécheurs par adsorption ATS", "PDF · fiche gamme"), ("Choisir son point de rosée", "PDF · guide AFI")],
    faq=[("Quel point de rosée choisir&nbsp;?", "+3 °C convient à la plupart des usages en intérieur. Si votre réseau passe à l’extérieur, si l’air touche des produits sensibles ou si votre procédé l’exige, un point de rosée de −40 °C, obtenu par adsorption, est recommandé."),
         ("Où installer le sécheur&nbsp;?", "En général après le réservoir, où l’air refroidit et perd déjà une partie de son eau, et avant les filtres de finition. L’ordre exact se décide en voyant votre installation."),
         ("Faut-il un filtre avant le sécheur&nbsp;?", "Oui pour un sécheur par adsorption, car l’huile abîme le dessiccant. Pour un sécheur frigorifique, un préfiltre reste conseillé, selon la qualité d’air visée.")],
    related=["filtration-air-comprime", "compresseurs-a-vis", "compresseurs-sans-huile", "reseaux-air-comprime"],
    cta=("De l’eau dans votre réseau&nbsp;?", "Nous relevons votre installation, puis nous posons le sécheur et les filtres qui vont avec, en Île-de-France comme dans le Loiret."),
    sections=dict(
        tech="Elles se distinguent par le point de rosée atteint et par l’énergie qu’elles demandent.",
        fiche=("Points de rosée et caractéristiques", "Valeurs indicatives. Le modèle se choisit d’après le débit, la pression et la température de l’air."),
        apps=("Là où l’humidité pose problème", "L’eau ne fait pas les mêmes dégâts partout. Six situations où l’on installe un sécheur."),
        faq=("Questions sur le séchage de l’air", "Un doute sur le point de rosée&nbsp;? Décrivez votre usage, nous vous dirons lequel viser."),
        rel=("Avant et après le sécheur", "Il travaille entre le compresseur et le réseau, avec un filtre de chaque côté.")),
  ),
  dict(
    slug="filtration-air-comprime", label="Filtration et traitement", sub="Filtres, séparateurs, purgeurs",
    focus="filtration de l’air comprimé", schema="Product",
    title="Filtration de l’air comprimé | Filtres et purgeurs – AFI",
    desc="Filtration de l’air comprimé : filtres ATS, séparateurs eau/huile et purgeurs de condensats pour atteindre la classe de pureté exigée par votre production.",
    h1='Filtration de l’air comprimé <span class="grad">et traitement des condensats</span>',
    lead="La filtration de l’air comprimé retient les poussières aspirées par le compresseur, l’eau et les traces d’huile. AFI choisit les filtres ATS, les purgeurs et le traitement des condensats d’après la qualité d’air que demande votre production.",
    card="Filtres, séparateurs, purgeurs de condensats",
    kpis=[("0,01", "µm", "filtration submicronique"), ("0,003", "mg/m³", "huile résiduelle avec charbon actif"), ("3", "étages", "de filtration en cascade")],
    intro_h2="À quoi sert chaque filtre",
    intro=["Le préfiltre arrête les particules et l’eau liquide. Le filtre coalescent retient les aérosols d’huile. Le charbon actif, en dernier, supprime les vapeurs et les odeurs. Montés à la suite, ils déterminent la classe de pureté de votre air selon la norme ISO 8573-1.",
           "L’eau récupérée par les purges est chargée d’huile et ne peut pas partir telle quelle à l’égout. Un séparateur eau/huile la traite sur place. Côté purgeurs, les modèles électroniques l’évacuent sans laisser fuir l’air comprimé."],
    specs=[("Filtration particulaire", "Jusqu’à 0,01 µm"), ("Filtration coalescente", "Huile résiduelle jusqu’à 0,01 mg/m³"), ("Charbon actif", "Vapeurs d’huile jusqu’à 0,003 mg/m³"), ("Purgeurs", "Électroniques à détection de niveau, temporisés, à flotteur"), ("Séparateurs eau/huile", "Pour les condensats de compresseurs lubrifiés"), ("Suivi", "Indicateur de colmatage sur chaque filtre")],
    tech_h2="Filtres, purgeurs et séparateurs",
    techs=[("Filtres particulaires et coalescents", "Ils retiennent poussières, eau liquide et aérosols d’huile, en plusieurs finesses selon la classe visée.", "1 µm à 0,01 µm"),
           ("Filtres à charbon actif", "Ils suppriment les vapeurs d’huile et les odeurs, pour les usages les plus sensibles.", "Jusqu’à 0,003 mg/m³"),
           ("Purgeurs et séparateurs", "Les purgeurs évacuent les condensats sans perte d’air, le séparateur traite l’eau huileuse sur place.", "Condensats")],
    apps=[("Peinture", "Ni huile ni poussière sous la laque."), ("Agroalimentaire", "Air propre au contact indirect des produits."), ("Pharmacie", "Filtration finale et stérile en point d’utilisation."),
          ("Air respirable", "Traitement spécifique pour les masques et cagoules."), ("Instrumentation", "Air de commande propre et sec."), ("Industrie générale", "Protection des machines et des outils.")],
    adv=[("Une classe de pureté tenue", "La qualité d’air ne varie pas d’une semaine à l’autre."), ("Un débit préservé", "Un filtre à la bonne taille freine peu l’air qui le traverse."),
         ("Des rejets conformes", "Les condensats sont traités avant de partir à l’égout."), ("Un entretien prévisible", "L’indicateur de colmatage montre quand changer la cartouche.")],
    brands=["ats"],
    docs=[("Filtres ATS", "PDF · fiche gamme"), ("Purgeurs électroniques", "PDF · fiche technique"), ("Séparateurs eau/huile", "PDF · fiche technique")],
    faq=[("Quand changer les cartouches de filtres&nbsp;?", "Au minimum une fois par an, ou plus tôt si l’indicateur de colmatage le signale. Une cartouche colmatée augmente la perte de charge et donc la consommation de votre compresseur."),
         ("Dans quel ordre placer les filtres&nbsp;?", "Du plus grossier au plus fin : préfiltre, filtre coalescent, puis charbon actif si besoin. Le sécheur se place généralement entre le préfiltre et les filtres de finition."),
         ("Les condensats peuvent-ils aller à l’égout&nbsp;?", "Pas ceux d’un compresseur lubrifié, car ils contiennent de l’huile. Un séparateur eau/huile les traite pour que l’eau rejetée respecte les seuils autorisés. L’huile est récupérée à part.")],
    related=["secheurs-air-comprime", "compresseurs-sans-huile", "compresseurs-a-vis", "reservoirs-air-comprime"],
    cta=("Faire vérifier votre filtration", "Nous partons de la classe d’air exigée par votre production et nous remontons jusqu’au compresseur, filtre par filtre."),
    sections=dict(
        tech="Trois familles d’équipements qui travaillent ensemble, dans le même local.",
        fiche=("Finesses de filtration et caractéristiques", "Valeurs indicatives, à rapprocher de la classe de pureté que vous visez."),
        apps=("À chaque métier sa qualité d’air", "Un atelier de mécanique et un laboratoire n’ont pas besoin des mêmes filtres."),
        faq=("Filtres et condensats en pratique", "L’ordre des filtres et leur remplacement posent souvent question."),
        rel=("Le reste de la chaîne", "La filtration dépend de ce qui la précède, du compresseur jusqu’au sécheur.")),
  ),
  dict(
    slug="reservoirs-air-comprime", label="Réservoirs", sub="Cuves d’air comprimé",
    focus="réservoir d’air comprimé", schema="Product",
    title="Réservoir d’air comprimé | Cuves Pauchard sur mesure – AFI",
    desc="Réservoirs d’air comprimé Pauchard verticaux ou horizontaux, de 50 à 10 000 litres, galvanisés ou peints. Dimensionnement, pose et suivi réglementaire par AFI.",
    h1='Réservoirs <span class="grad">d’air comprimé</span>',
    lead="Un réservoir d’air comprimé à la bonne taille évite au compresseur de démarrer sans arrêt et garde une pression stable dans le réseau. AFI dimensionne et pose les cuves Pauchard, puis suit leurs échéances de contrôle.",
    card="Cuves dimensionnées pour chaque installation",
    kpis=[("50 à 10 000", "L", "capacités courantes"), ("11", "bar", "pression de service standard"), ("2", "finitions", "galvanisée ou peinte")],
    intro_h2="Bien dimensionner son réservoir",
    intro=["Avec une cuve trop petite, le compresseur démarre et s’arrête sans cesse. Le moteur s’use et l’électricité part en marche à vide. À la bonne taille, la cuve encaisse les pointes de consommation et laisse l’eau se déposer avant le sécheur.",
           "Le volume se calcule à partir du débit du compresseur, de sa régulation et de vos pointes. Quand un poste consomme beaucoup d’un coup, nous ajoutons un réservoir tampon juste à côté."],
    specs=[("Capacités", "50 à 10 000 litres"), ("Pression de service", "11 bar en standard, autres pressions sur demande"), ("Montage", "Vertical ou horizontal"), ("Finition", "Galvanisée à chaud ou peinte"), ("Équipements", "Soupape, manomètre, purge automatique"), ("Conformité", "Directive équipements sous pression 2014/68/UE")],
    tech_h2="Un réservoir pour chaque emplacement",
    techs=[("Réservoir vertical", "Il prend peu de place au sol. C’est le plus courant en salle des machines.", "Gain de place"),
           ("Réservoir horizontal", "Sous un compresseur à piston, dans un local bas ou en extérieur.", "Faible hauteur"),
           ("Réservoir tampon", "Au plus près des postes à forte consommation, pour stabiliser la pression en bout de réseau.", "Pointes absorbées")],
    apps=[("Salles des compresseurs", "Stockage principal en sortie de production."), ("Ateliers à consommation variable", "Absorbe les pointes sans démarrer le compresseur."), ("Lignes de production", "Pression stable pour les machines sensibles."),
          ("Réseaux étendus", "Réservoir tampon en bout de ligne."), ("Air de secours", "Une réserve pour sécuriser un arrêt propre."), ("Haute pression", "Réservoirs spécifiques pour les installations à 40 bar.")],
    adv=[("Moins de démarrages", "Le compresseur s’use moins et consomme moins."), ("Pression stable", "Vos machines reçoivent une pression constante, même en pointe."),
         ("Condensats séparés", "L’air refroidit dans la cuve et l’eau se dépose avant le sécheur."), ("Suivi réglementaire", "Nous vous indiquons les contrôles à prévoir et les organisons.")],
    brands=["pauchard"],
    docs=[("Réservoirs Pauchard verticaux", "PDF · fiche gamme"), ("Réservoirs Pauchard horizontaux", "PDF · fiche gamme"), ("Équipements sous pression : vos obligations", "PDF · guide AFI")],
    faq=[("Quelles obligations pour un réservoir d’air comprimé&nbsp;?", "Au-delà de certains volumes et pressions, un réservoir est un équipement sous pression soumis à des inspections périodiques et à une requalification. Nous vous indiquons les échéances qui s’appliquent à votre parc et organisons les contrôles."),
         ("Galvanisé ou peint&nbsp;?", "La galvanisation à chaud protège l’intérieur comme l’extérieur de la corrosion. Prenez-la si l’air n’est pas séché avant la cuve, ou si la cuve est dehors."),
         ("Faut-il purger le réservoir&nbsp;?", "Oui, l’eau s’y accumule. Une purge automatique, électronique de préférence, évite les oublis et les pertes d’air.")],
    related=["compresseurs-a-vis", "compresseurs-pistons-palettes", "secheurs-air-comprime", "reseaux-air-comprime"],
    cta=("Faire dimensionner votre réservoir", "Nous calculons le volume à partir de votre compresseur et de vos pointes, puis nous suivons les échéances de contrôle de vos cuves."),
    sections=dict(
        tech="La forme se choisit d’après la place disponible, le volume d’après votre consommation.",
        fiche=("Capacités, pressions et finitions", "Valeurs indicatives. La fiche de la cuve retenue vous est remise avec le devis."),
        apps=("Où placer un réservoir&nbsp;?", "En sortie de compresseur, au milieu du réseau ou au pied d’une machine gourmande."),
        faq=("Contrôles, galvanisation et purge", "Pour une cuve déjà en service, envoyez-nous la photo de sa plaque."),
        rel=("Autour de la cuve", "Le compresseur qui la remplit, le sécheur qui la suit et le réseau qui distribue l’air.")),
  ),
  dict(
    slug="generateurs-azote-oxygene", label="Azote et oxygène", sub="Générateurs sur site",
    focus="générateur d’azote", schema="Product",
    title="Générateur d’azote et d’oxygène industriel | ATS – AFI",
    desc="Générateurs d’azote ATS jusqu’à 99,999 % et d’oxygène jusqu’à 99,5 % : produisez votre gaz sur site, sans bouteilles ni livraisons. Étude et installation AFI.",
    h1='Générateurs <span class="grad">d’azote et d’oxygène</span> sur site',
    lead="Un générateur d’azote produit votre gaz directement à partir de l’air comprimé, sans bouteilles ni livraisons. AFI installe les générateurs ATS par adsorption ou par membrane, en azote jusqu’à 99,999 % et en oxygène jusqu’à 99,5 %.",
    card="Azote jusqu’à 99,999 %, oxygène jusqu’à 99,5 %",
    kpis=[("99,999", "%", "pureté d’azote maximale"), ("99,5", "%", "pureté d’oxygène"), ("0", "", "bouteille à commander ni à manipuler")],
    intro_h2="Produire son gaz plutôt que l’acheter",
    intro=["L’air contient 78 % d’azote et 21 % d’oxygène. Le générateur les sépare, garde celui qui vous intéresse et rejette l’autre dans l’atmosphère. Le gaz est disponible dès que la machine tourne, à la pureté réglée.",
           "Il n’y a plus de bouteilles à commander ni à échanger. Restent l’électricité du compresseur et l’entretien. Selon votre consommation, l’investissement s’amortit en général en quelques années."],
    specs=[("Azote par adsorption (PSA)", "95 à 99,999 %"), ("Azote par membrane", "95 à 99,5 %"), ("Oxygène (PSA)", "Jusqu’à 99,5 % selon technologie"), ("Pression de sortie", "Jusqu’à 10 bar, surpression possible"), ("Installation", "Armoire, skid ou conteneur"), ("Supervision", "Écran tactile, analyseur de pureté intégré")],
    tech_h2="Trois procédés de production",
    techs=[("Azote par adsorption (PSA)", "Deux colonnes de tamis moléculaire retiennent l’oxygène en alternance. C’est le procédé des puretés les plus hautes, jusqu’à 99,999 %.", "Jusqu’à 99,999 %"),
           ("Azote par membrane", "L’air traverse des fibres creuses qui laissent passer l’oxygène plus vite que l’azote. L’appareil est compact et n’a aucune pièce en mouvement.", "95 à 99,5 %"),
           ("Oxygène (PSA)", "Un tamis zéolithe retient l’azote et laisse passer l’oxygène, pour la pisciculture, le traitement de l’eau ou l’oxycoupage.", "Jusqu’à 99,5 %")],
    apps=[("Découpe laser", "Azote haute pureté pour des coupes sans oxydation."), ("Emballage alimentaire", "Conditionnement sous atmosphère protectrice."), ("Vins et boissons", "Inertage des cuves et mise en bouteille."),
          ("Électronique", "Brasage et soudure sans oxydation."), ("Chimie", "Inertage des réservoirs et des procédés."), ("Eau et pisciculture", "Oxygène pour l’oxygénation et le traitement de l’eau.")],
    adv=[("Plus de rupture", "Le gaz ne dépend plus d’une tournée de livraison."), ("Un coût connu", "De l’électricité et un entretien, à la place d’un contrat de gaz."),
         ("Moins de manutention", "Aucune bouteille sous haute pression à déplacer ni à stocker."), ("La pureté qu’il faut", "Chaque décimale de trop consomme de l’air comprimé pour rien.")],
    brands=["ats"],
    docs=[("Générateurs d’azote ATS PSA", "PDF · fiche gamme"), ("Générateurs d’azote à membrane", "PDF · fiche technique"), ("Générateurs d’oxygène ATS", "PDF · fiche gamme")],
    faq=[("Quelle pureté d’azote pour la découpe laser&nbsp;?", "Cela dépend du matériau et de l’épaisseur. Pour l’inox et l’aluminium, on travaille couramment entre 99,95 % et 99,999 %, ce qui évite d’oxyder le bord de coupe."),
         ("Quel compresseur pour alimenter un générateur&nbsp;?", "Un compresseur à vis, suivi d’un sécheur et de filtres. La vitesse variable devient intéressante quand le besoin en gaz change dans la journée. Le calcul part de votre débit et de la pureté visée."),
         ("Peut-on installer un générateur en extérieur&nbsp;?", "Oui, en conteneur ou dans un abri adapté. Nous livrons des centrales complètes en conteneur, prêtes à raccorder.")],
    related=["compresseurs-a-vis", "compresseurs-sans-huile", "secheurs-air-comprime", "filtration-air-comprime"],
    cta=("Vous achetez de l’azote en bouteilles&nbsp;?", "Envoyez-nous une facture de gaz récente. Nous la comparons au coût d’une production sur site et nous calculons le retour sur investissement."),
    sections=dict(
        tech="La pureté et le débit visés décident presque toujours du procédé.",
        fiche=("Puretés, pressions et installation", "Valeurs indicatives. Sur un même générateur, plus la pureté monte, plus le débit baisse."),
        apps=("Qui produit son azote ou son oxygène&nbsp;?", "De la découpe laser à la pisciculture, six usages courants."),
        faq=("Avant d’installer un générateur", "Le reste dépend de votre consommation. Un appel suffit pour savoir si le projet tient la route."),
        rel=("L’air qui alimente le générateur", "Le compresseur, le sécheur et les filtres conditionnent la pureté du gaz et la durée de vie du tamis.")),
  ),
  dict(
    slug="reseaux-air-comprime", label="Réseaux et accessoires", sub="Tubes et raccords",
    focus="réseau d’air comprimé", schema="Product",
    title="Réseau d’air comprimé | Tubes aluminium AIRpipe – AFI",
    desc="Réseau d’air comprimé en tubes aluminium AIRpipe : tubes prédécoupés en atelier, raccords instantanés, pertes de charge réduites. Conception et pose par AFI.",
    h1='Réseaux <span class="grad">d’air comprimé</span> et accessoires',
    lead="Un réseau d’air comprimé bien calculé amène la bonne pression à chaque poste. AFI le dessine, coupe et repère les tubes aluminium AIRpipe dans son atelier, puis vient les poser chez vous.",
    card="Tubes prédécoupés et raccords, préparés en atelier",
    kpis=[("0", "", "soudure ni filetage"), ("7", "%", "d’énergie en plus par bar de pression perdu"), ('<span class="lt">&lt;</span>24', "h", "livraison des tubes en stock")],
    intro_h2="Ce que coûte un réseau mal calculé",
    intro=["Un réseau sous-dimensionné, des tubes en acier corrodés ou des raccords qui fuient font perdre plusieurs dixièmes de bar entre le compresseur et vos machines. Pour compenser, on augmente la pression du compresseur, et chaque bar supplémentaire coûte environ 7 % d’énergie en plus.",
           "Les tubes aluminium AIRpipe sont lisses à l’intérieur et ne rouillent pas. Les raccords instantanés se posent sans soudure et se démontent si l’atelier change. Nous relevons votre implantation et nous préparons les tubes au dépôt, pour arrêter vos machines le moins longtemps possible."],
    specs=[("Matériau", "Aluminium extrudé, intérieur lisse"), ("Raccordement", "Raccords instantanés, sans soudure ni filetage"), ("Fluides", "Air comprimé, vide, azote"), ("Couleurs", "Bleu, gris, vert selon le fluide"), ("Accessoires", "Descentes, enrouleurs, flexibles, raccords rapides, filtres régulateurs"), ("Préparation", "Tubes prédécoupés et repérés en atelier")],
    tech_h2="Du réseau principal au poste de travail",
    techs=[("Réseau principal", "Une boucle fermée autour de l’atelier équilibre la pression en tout point.", "Pression équilibrée"),
           ("Descentes et points d’utilisation", "Chaque poste reçoit sa vanne, son filtre régulateur et son raccord rapide.", "Au poste"),
           ("Accessoires", "Enrouleurs, flexibles, pistolets de soufflage et raccords de sécurité.", "Sur stock")],
    apps=[("Ateliers mécaniques", "Des descentes au plus près des postes."), ("Lignes de production", "Une pression stable pour chaque machine."), ("Garages", "Réseau apparent, modifiable selon l’aménagement."),
          ("Azote et vide", "Le même système pour vos autres fluides."), ("Extension de bâtiment", "Le réseau existant se prolonge sans soudure."), ("Remplacement de réseau acier", "Les vieux tubes rouillés et leurs raccords qui fuient sont déposés.")],
    adv=[("Moins de fuites", "Des raccords étanches et un réseau qui ne se corrode pas."), ("Pression préservée", "Un intérieur lisse et des diamètres bien calculés."),
         ("Installation rapide", "Tubes préparés en atelier, pose sans soudure ni permis de feu."), ("Réseau modifiable", "Les tubes se démontent et se réutilisent quand l’atelier change.")],
    brands=["airpipe"],
    docs=[("Catalogue AIRpipe", "PDF · catalogue"), ("Concevoir un réseau d’air comprimé", "PDF · guide AFI"), ("Raccords et accessoires", "PDF · fiche technique")],
    faq=[("Faut-il remplacer un ancien réseau en acier&nbsp;?", "S’il fuit, rouille ou fait chuter la pression en bout de ligne, oui. L’énergie perdue finit par coûter plus cher qu’un réseau neuf. Un audit permet de mesurer ces pertes avant de décider."),
         ("Quel diamètre de tube choisir&nbsp;?", "Tout dépend du débit à transporter et de la longueur du réseau. Nous le calculons pour limiter la perte de charge, avec une marge pour vos extensions."),
         ("Peut-on intervenir sans arrêter la production&nbsp;?", "En grande partie. Les tubes sont posés à côté de l’ancien réseau, qui reste en service. Seul le raccordement final demande un arrêt, sur un créneau court convenu avec vous.")],
    related=["compresseurs-a-vis", "filtration-air-comprime", "reservoirs-air-comprime", "secheurs-air-comprime"],
    cta=("Faire chiffrer votre réseau", "Nous venons relever l’implantation, puis vous recevez un plan et un devis. Les tubes arrivent coupés et repérés."),
    sections=dict(
        tech="La même gamme de tubes et de raccords, de la salle des compresseurs jusqu’à la soufflette.",
        fiche=("Matériaux, raccords et accessoires", "Les diamètres et les références figurent dans le catalogue AIRpipe."),
        apps=("Création, extension ou remplacement", "Six chantiers courants, de l’atelier neuf au vieux réseau en acier."),
        faq=("Avant de toucher à votre réseau", "Les questions que posent les responsables d’atelier."),
        rel=("Ce qui se passe avant le réseau", "Un réseau neuf ne rattrape pas un air humide ou mal filtré.")),
  ),
]

# Mise en scène de chaque gamme : visuel principal, image et schéma animé de chaque technologie,
# photo de chaque application (dans l’ordre de P[…]["techs"] et P[…]["apps"]).
VISUELS = {
    "compresseurs-a-vis": dict(
        scene=("gamme-vis", "Compresseur à vis lubrifié Kaishan KRSL 30"), nom="Compresseurs à vis",
        techs=[(("tech-vis-fixe", "Compresseur à vis Kaishan KRSD 125 à vitesse fixe", 0), "vis"), (("tech-vis-variable", "Compresseur à vis Kaishan KRSP 350 à deux étages", 0), "vis"),
               (("outdoor", "Compresseur Gardner Denver sur réservoir, en version extérieure", 1), None), (("conteneur", "Centrale d’air comprimé installée dans un conteneur", 1), None)],
        secteurs=["usinage", "pet", "bois", "garage", "imprimerie", "agro"]),
    "compresseurs-sans-huile": dict(
        scene=("gamme-sans-huile", "Compresseur à vis sans huile Kaishan KROF 200, air classe 0"), nom="Compresseurs sans huile",
        techs=[(("tech-piston-sec", "Compresseur à piston sec ABAC Oilfree sur réservoir", 0), "piston"), (None, "scroll"), (("gamme-sans-huile", "Compresseur à vis sèche Kaishan KROF 200", 0), "vis"),
               (("tech-vis-seche", "Compresseur sans huile Gardner Denver PureAir", 0), "vis-eau"), (None, "lobes")],
        secteurs=["agro", "pharma", "electronique", "peinture", "chimie", "textile"]),
    "compresseurs-pistons-palettes": dict(
        scene=("gamme-pistons", "Compresseurs à piston ABAC : modèle Pro sur réservoir de 270 litres et modèle compact"), nom="Compresseurs à pistons et palettes",
        techs=[(("tech-monoetage", "Compresseur à piston ABAC compact, mobile", 0), "piston"), (("tech-bietage", "Compresseur à piston biétagé ABAC sur réservoir de 500 litres", 0), "bietage"), (None, "piston"), (None, "palettes")],
        secteurs=["garage", "peinture", "btp", "labo", "pet", "salle"]),
    "secheurs-air-comprime": dict(
        scene=("gamme-secheurs", "Sécheur frigorifique ATS DGK et sécheur par adsorption ATS HGK"), nom="Sécheurs d’air comprimé",
        techs=[(("tech-frigo", "Gamme de sécheurs frigorifiques ATS", 0), "frigo"), (("tech-adsorption", "Gamme de sécheurs par adsorption ATS à colonnes", 0), "adsorption"), (None, "membrane")],
        secteurs=["peinture", "agro", "pharma", "automatismes", "chimie", "electronique"]),
    "filtration-air-comprime": dict(
        scene=("gamme-filtration", "Filtre à charbon actif, filtre avec indicateur de colmatage et séparateur ATS"), nom="Filtration et traitement",
        techs=[(("tech-filtres", "Filtres coalescents ATS avec indicateur de colmatage", 0), "filtre"), (("tech-charbon", "Filtre à charbon actif ATS", 0), "charbon"), (("purgeur", "Purgeur électronique de condensats", 0), None)],
        secteurs=["peinture", "agro", "pharma", "soudure", "labo", "production"]),
    "reservoirs-air-comprime": dict(
        scene=("gamme-reservoirs", "Réservoirs d’air comprimé Pauchard, horizontal et vertical"), nom="Réservoirs d’air comprimé",
        techs=[(("tech-cuve-v", "Réservoir d’air comprimé vertical", 0), None), (("tech-cuve-h", "Réservoir d’air comprimé horizontal", 0), None), (("salle-machines", "Salle des machines avec compresseur, traitement et réservoir", 1), None)],
        secteurs=["salle", "usinage", "production", "entrepot", "automatismes", "pet"]),
    "generateurs-azote-oxygene": dict(
        scene=("gamme-azote", "Générateurs d’azote et d’oxygène ATS par adsorption PSA"), nom="Générateurs d’azote et d’oxygène",
        techs=[(("tech-azote", "Générateur d’azote ATS par adsorption PSA", 0), "psa-n2"), (None, "membrane-n2"), (("tech-oxygene", "Générateur d’oxygène ATS par adsorption PSA", 0), "psa-o2")],
        secteurs=["laser", "agro", "vin", "electronique", "chimie", "eau"]),
    "reseaux-air-comprime": dict(
        scene=("gamme-reseaux", "Tubes de réseau d’air comprimé AIRpipe bleus, gris et verts"), nom="Réseaux et accessoires",
        techs=[(("tech-tubes", "Tubes AIRpipe en aluminium bleu, du plus petit au plus gros diamètre", 0), None), (("serv-maintenance", "Filtre régulateur et manomètre au point d’utilisation", 1), None), (("photo-gaines-alu", "Réseau aluminium posé en hauteur dans un atelier", 1), None)],
        secteurs=["usinage", "production", "garage", "labo", "entrepot", "salle"]),
}


BY = {p["slug"]: p for p in P}


def route(slug):
    return f"/produits/{slug}"


def prod_card(slug):
    """Carte d’une gamme : la même sur l’accueil, au catalogue et au bas de chaque gamme."""
    p, v = BY[slug], VISUELS[slug]
    marques = " · ".join(MARQUES[b][0].replace("ATS Air Treatment Solutions", "ATS").replace("Réservoirs X. Pauchard", "Pauchard") for b in p["brands"])
    return (f'<a class="prod" href="#{route(slug)}"><div class="prod-top">{marques}</div>'
            f'<div class="prod-img"><img src="{{{{img:{v["scene"][0]}}}}}" alt="{v["scene"][1]}" width="1400" height="900" loading="lazy"></div>'
            f'<div class="prod-body"><h3>{v["nom"]}</h3><p>{p["card"]}</p></div><span class="enc" aria-hidden="true"><span>{ico("arrow", "i i-go")}</span></span></a>')


def gammes():
    return "".join(prod_card(p["slug"]) for p in P)


def marques_bande(keys):
    """Case « marques » de la bande de chiffres clés."""
    logos = []
    for k in keys:
        name, img, w, h, _ = MARQUES[k]
        logos.append(f'<img src="{{{{img:{img}}}}}" alt="{name}" width="{w}" height="{h}">' if img else f'<span class="txt-logo">{name}</span>')
    return f'<div class="k-marques"><dt>{"Marques distribuées" if len(keys) > 1 else "Marque distribuée"}</dt><dd>{"".join(logos)}</dd></div>'


def product_page(p):
    s, v, x = p["slug"], VISUELS[p["slug"]], p["sections"]
    img, alt = v["scene"]
    out = [phero(s, [("Produits", "/produits"), (p["label"], None)], p["h1"], p["lead"], btn_devis(besoin="achat") + btn_urgence(),
                 scene=(img, alt, 1400, 900), chiffres=p["kpis"], extra=marques_bande(p["brands"])),
           subnav(p["label"], [(f"{s}-pres", "Présentation"), (f"{s}-tech", "Technologies"), (f"{s}-fiche", "Caractéristiques"), (f"{s}-apps", "Applications"), (f"{s}-faq", "Questions")])]

    out.append(presentation(f"{s}-pres-h", p["intro_h2"], p["intro"], p["adv"], ancre=f"{s}-pres"))

    techs = [(t, d, pied, im, pr) for (t, d, pied), (im, pr) in zip(p["techs"], v["techs"])]
    out.append(section(f"{s}-tech-h", sec_head(f"{s}-tech-h", p["tech_h2"], x["tech"]) +
                       vitrine(f"{s}-vt", techs), "sec sec-soft", f"{s}-tech"))

    n = len(p["specs"])
    plus = f'<a href="#" data-toast="Maquette&nbsp;: les fiches techniques seront fournies par AFI et ses constructeurs."><span>Fiche technique de la gamme</span><span class="f-pdf">{ico("download")}<span>Télécharger<span class="f-ext">, PDF</span></span></span></a>'
    out.append(section(f"{s}-fiche-h", sec_head(f"{s}-fiche-h", *x["fiche"]) +
                       fiche(p["specs"], plus, large=n % 4 == 2) + docs(p["docs"], "en-ligne rv"), "sec", f"{s}-fiche"))

    apps = [(f"sect-{i}", t, d) for i, (t, d) in zip(v["secteurs"], p["apps"])]
    out.append(section(f"{s}-apps-h", sec_head(f"{s}-apps-h", *x["apps"]) +
                       secteurs(apps), "sec methode on-dark", f"{s}-apps", flux("nuit", n=12, a=1.0, b=.2, e0=.5, e1=.07, force=.75)))

    out.append(faq(f"{s}-faq", p["faq"], *x["faq"], soft=True))
    out.append(section(f"{s}-rel", sec_head(f"{s}-rel", *x["rel"], link=f'<br><a class="link" href="#/produits">Tout le catalogue{ARR}</a>') +
                       f'<div class="prod-grid rv">{"".join(prod_card(r) for r in p["related"])}</div>'))
    out.append(cta_band(f"{s}-cta", p["cta"][0], p["cta"][1], "achat", second=f'<a class="btn btn-line-white" href="#/produits">Voir les autres gammes</a>'))
    return "\n".join(out)


# La chaîne de l’air comprimé, de la production au point d’utilisation
CHAINE = [("compresseurs-a-vis", "Produire", "Compresseur", "gamme-vis"), ("reservoirs-air-comprime", "Stocker", "Réservoir", "tech-cuve-v"), ("secheurs-air-comprime", "Sécher", "Sécheur", "tech-frigo"),
          ("filtration-air-comprime", "Filtrer", "Filtres", "tech-filtres"), ("generateurs-azote-oxygene", "Générer", "Azote, oxygène", "tech-azote"), ("reseaux-air-comprime", "Distribuer", "Réseau", "tech-tubes")]


def chaine():
    li = "".join(f'<li><a class="maillon" href="#{route(s)}"><span class="maillon-img"><img src="{{{{img:{i}}}}}" alt="" width="1000" height="700" loading="lazy"></span><i aria-hidden="true"></i><strong>{t}</strong><span class="m-r">{v}</span></a></li>'
                 for s, v, t, i in CHAINE)
    return f'<ol class="chaine rv" style="--n:{len(CHAINE)}">{li}</ol>'


def catalogue():
    out = [phero("catalogue", [("Produits", None)], 'Compresseurs industriels et <span class="grad">équipements d’air comprimé</span>',
                 "Du compresseur industriel au dernier raccord du réseau, AFI fournit tout ce qui compose une installation d’air comprimé. Huit gammes de grands constructeurs, avec du matériel en stock permanent dans les Yvelines.",
                 btn_devis("Être conseillé", "achat") + btn_urgence(), scene=("hero-gamme", "Centrale d’air comprimé : compresseur à vis Kaishan, sécheur et filtres ATS", 1700, 930),
                 chiffres=[("8", "gammes", "du compresseur au réseau"), ("7", "marques", "partenaires"), ('<span class="lt">&lt;</span>24', "h", "livraison du matériel en stock")])]
    out.append(section("cat-gammes", sec_head("cat-gammes", "Produire, traiter, stocker et distribuer votre air",
                                              "Sur chaque page, vous trouverez les technologies disponibles, les caractéristiques et les fiches techniques à télécharger.") +
                       f'<div class="prod-grid rv">{gammes()}</div>'))
    out.append(section("cat-chaine", sec_head("cat-chaine", "Suivez l’air, du compresseur au poste de travail", "Un sécheur oublié ou un tube trop petit, et c’est toute l’installation qui consomme davantage.") +
                       chaine(), "sec sec-soft"))
    out.append(cta_band("cat-cta", "Vous hésitez entre deux gammes&nbsp;?", "Décrivez ce que l’air alimente chez vous. Un technicien vous rappelle et chiffre le matériel, reprise de l’ancien comprise.", "achat"))
    return "\n".join(out)


def views():
    v = [dict(route="/produits", nav="produits", label="Catalogue des produits", parent=None,
              title="Compresseur industriel et équipements d’air comprimé | AFI",
              desc="Compresseurs industriels à vis, sans huile ou à piston, sécheurs, filtres, réservoirs, azote et réseaux : le catalogue AFI, en stock dans les Yvelines.",
              focus="compresseur industriel", schema="CollectionPage + ItemList", html=catalogue())]
    for p in P:
        v.append(dict(route=route(p["slug"]), nav="produits", label=p["label"], parent="/produits", title=p["title"], desc=p["desc"],
                      focus=p["focus"], schema=p["schema"] + " + FAQPage + BreadcrumbList", html=product_page(p)))
    return v
