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
    slug="compresseurs-a-vis", label="Compresseurs à vis", sub="Lubrifiés, vitesse fixe ou variable", vignette="vignette-vis",
    focus="compresseur à vis", schema="Product (ItemList des modèles)",
    title="Compresseur à vis industriel | Vente et installation – AFI",
    desc="Compresseurs à vis lubrifiés Gardner Denver et Kaishan, à vitesse fixe ou variable, de 4 à 250 kW. En stock dans les Yvelines, installés en Île-de-France.",
    h1='Compresseurs <span class="grad">à vis</span> lubrifiés pour l’industrie',
    lead="Le compresseur à vis lubrifié produit un air continu, stable et économique pour vos ateliers et vos lignes de production. AFI, distributeur exclusif Gardner Denver et Kaishan en Île-de-France, le dimensionne, l’installe et l’entretient.",
    img="studio-vis", alt="Compresseur à vis lubrifié Kaishan KRSL 30", card="Lubrifiés, à vitesse fixe ou variable",
    kpis=[("4 à 250", "kW", "puissance selon modèle"), ("5 à 13", "bar", "pression de service"), ("&lt;&nbsp;24", "h", "livraison du matériel en stock")],
    intro_h2="Le compresseur à vis, pilier de l’air comprimé industriel",
    intro=["Dans un compresseur à vis, deux rotors hélicoïdaux tournent l’un contre l’autre et compriment l’air en continu. L’huile injectée refroidit l’étage de compression, assure l’étanchéité entre les rotors et limite l’usure. Résultat : un débit régulier, un fonctionnement silencieux et une machine conçue pour tourner plusieurs milliers d’heures par an.",
           "C’est la technologie de référence dès que vos besoins dépassent quelques mètres cubes par minute ou que votre production tourne en continu. Nous choisissons la puissance, la pression et le type de régulation d’après votre consommation réelle, mesurée si besoin sur votre site."],
    fig=("photo", [("vis-airend", "Bloc vis d’un compresseur en coupe : deux rotors hélicoïdaux", 1000, 802)], "Le bloc vis, cœur du compresseur : deux rotors hélicoïdaux compriment l’air en continu."),
    specs=[("Puissance moteur", "4 à 250 kW"), ("Débit d’air", "0,4 à 45 m³/min"), ("Pression de service", "5 à 13 bar"), ("Régulation", "Vitesse fixe ou variable"), ("Refroidissement", "Par air ou par eau selon modèle"), ("Niveau sonore", "Capotage insonorisé, dès 62 dB(A)"), ("Options", "Sécheur intégré, réservoir, récupération de chaleur")],
    tech_h2="Quatre façons d’installer un compresseur à vis",
    techs=[("Vitesse fixe", "Le moteur tourne à régime constant. Simple et robuste, c’est la solution la plus économique quand votre consommation d’air est stable sur la journée.", "Consommation stable", "hero-gamme"),
           ("Vitesse variable", "Le variateur adapte la vitesse du moteur à la demande d’air. Sur une consommation qui fluctue, l’économie d’énergie peut dépasser 30 % selon votre profil.", "Consommation variable", "vis-lubrifies"),
           ("Sur réservoir, avec sécheur", "Compresseur, sécheur frigorifique et réservoir réunis sur un même socle. Idéal pour les ateliers qui manquent de place, y compris en version extérieure.", "4 à 22 kW", "outdoor"),
           ("En conteneur ou sur skid", "Une centrale complète, prête à poser dans une cour ou sur un chantier, quand vous n’avez pas de local technique.", "Sur mesure", "conteneur")],
    apps=[("Mécanique et usinage", "Machines-outils, outillage pneumatique, soufflage des pièces."), ("Plasturgie et emballage", "Presses, robots de manutention, filmeuses et ensacheuses."), ("Bois et ameublement", "Centres d’usinage, presses, cabines de vernissage."),
          ("Garages et carrosseries", "Outillage, pont élévateur, peinture avec traitement adapté."), ("Imprimerie", "Alimentation et séchage des presses offset et numériques."), ("Agroalimentaire", "Air de service, avec filtration adaptée lorsque l’air ne touche pas le produit.")],
    adv_h2="Les avantages du compresseur à vis",
    adv=[("Production d’air continue", "Conçu pour tourner en service continu, plusieurs milliers d’heures par an."), ("Rendement énergétique", "En vitesse variable, la machine ne produit que l’air dont vous avez besoin."),
         ("Faible niveau sonore", "Capotage insonorisé : le compresseur peut s’installer près des postes de travail."), ("Chaleur récupérable", "La majeure partie de l’énergie consommée se retrouve en chaleur, réutilisable pour l’eau chaude ou le chauffage.")],
    brands=["gardner-denver", "kaishan"],
    docs=[("Gamme Gardner Denver à vis lubrifiées", "PDF · fiche gamme"), ("Kaishan KRSL vitesse fixe et variable", "PDF · fiche technique"), ("Bien dimensionner son compresseur", "PDF · guide AFI")],
    faq=[("Quelle puissance de compresseur à vis choisir&nbsp;?", "Elle dépend de votre consommation d’air en m³/min, de la pression nécessaire et de vos pointes. Nous la calculons à partir de vos équipements ou d’une mesure sur site, pour éviter une machine surdimensionnée qui coûte plus cher en énergie."),
         ("Vitesse fixe ou variable : comment décider&nbsp;?", "Si votre consommation varie au cours de la journée, la vitesse variable est presque toujours rentable. Si elle est stable et proche de la capacité de la machine, la vitesse fixe suffit. Notre audit vous donne la réponse chiffrée."),
         ("Quel entretien prévoir sur un compresseur à vis&nbsp;?", "Une révision toutes les 2 000 à 4 000 heures selon le modèle : vidange, filtres à air et à huile, séparateur et contrôle général. Nous proposons des contrats de maintenance adaptés à votre nombre d’heures.")],
    related=["compresseurs-sans-huile", "secheurs-air-comprime", "reservoirs-air-comprime", "reseaux-air-comprime"],
    cta=("Un projet de compresseur à vis&nbsp;?", "Un technicien étudie votre consommation et vous propose la machine adaptée, avec reprise de votre ancien compresseur."),
  ),
  dict(
    slug="compresseurs-sans-huile", label="Compresseurs sans huile", sub="Air classe 0", vignette="vignette-sans-huile",
    focus="compresseur sans huile", schema="Product",
    title="Compresseur sans huile | Air classe 0 pour l’industrie – AFI",
    desc="Compresseurs sans huile Gardner Denver et Kaishan : air classe 0 selon ISO 8573-1 pour l’agroalimentaire, la pharmacie et l’électronique. Étude et pose par AFI.",
    h1='Compresseurs <span class="grad">sans huile</span>, un air classe 0',
    lead="Le compresseur sans huile produit un air totalement exempt d’huile, certifié classe 0 selon la norme ISO 8573-1. Il supprime tout risque de contamination de vos produits et s’impose dans l’agroalimentaire, la pharmacie ou l’électronique.",
    img="studio-sans-huile", alt="Compresseur à vis sans huile Kaishan KROF 200, air classe 0", card="Air 100 % pur, classe 0 (ISO&nbsp;8573-1)",
    kpis=[("Classe 0", "", "la plus exigeante de l’ISO 8573-1"), ("5", "technologies", "pour chaque débit et chaque usage"), ("0", "", "filtre déshuileur à remplacer")],
    intro_h2="Pourquoi passer à l’air sans huile&nbsp;?",
    intro=["Dans un compresseur lubrifié, même après filtration, des traces d’huile peuvent subsister dans l’air. Dans un compresseur sans huile, l’étage de compression fonctionne sans aucune lubrification au contact de l’air : il n’y a rien à retenir et aucun risque de pollution accidentelle.",
           "Pour les industries où l’air touche le produit, c’est une garantie de qualité et de conformité : pas de produit altéré, pas de rappel de lot. Moins de filtres signifie aussi moins de pertes de charge, moins d’entretien et des condensats plus simples à traiter."],
    fig=("studio", [("sans-huile-ouvert", "Compresseur sans huile Gardner Denver, capot ouvert sur l’étage de compression", 603, 408)], "Compresseur sans huile capot ouvert : aucune lubrification au contact de l’air."),
    specs=[("Qualité d’air", "Classe 0 selon ISO 8573-1"), ("Technologies", "Piston sec, scroll, vis sèche, vis à injection d’eau, lobes"), ("Puissance", "1,5 à 250 kW"), ("Pression de service", "Jusqu’à 10 bar"), ("Régulation", "Vitesse fixe ou variable"), ("Condensats", "Sans huile, traitement simplifié")],
    tech_h2="Cinq technologies sans huile",
    techs=[("Piston sec", "Pour les petits débits : laboratoires, cabinets dentaires, instrumentation.", "Petits débits", None),
           ("Scroll", "Deux spirales compriment l’air sans contact. Très silencieux, idéal près des postes de travail.", "Silence", None),
           ("Vis sèche", "Deux étages de compression sans huile pour les gros débits industriels, en vitesse fixe ou variable.", "Gros débits", None),
           ("Vis à injection d’eau", "L’eau refroidit et assure l’étanchéité des rotors : rendement élevé en un seul étage.", "Rendement", None),
           ("Lobes", "Soufflantes basse pression pour le transport pneumatique et le traitement de l’eau.", "Basse pression", None)],
    apps=[("Agroalimentaire", "Emballage, remplissage, boissons."), ("Pharmacie", "Production de comprimés, conditionnement."), ("Électronique", "Semi-conducteurs, cartes électroniques."),
          ("Peinture", "Cabines de pulvérisation, carrosserie."), ("Chimie", "Procédés sensibles à la pollution."), ("Textile", "Métiers à tisser à jet d’air.")],
    adv_h2="Les avantages de l’air sans huile",
    adv=[("Aucun risque de contamination", "Pas d’huile dans l’air : pas de produit altéré ni de rappel de lot."), ("Qualité d’air certifiée", "Air classe 0 selon la norme ISO 8573-1, la plus exigeante."),
         ("Moins de filtration, moins d’entretien", "Pas de filtres déshuileurs à changer, et moins de pertes de charge associées."), ("Condensats plus simples à gérer", "Des eaux de purge sans huile, plus faciles à traiter, sans séparateur.")],
    brands=["gardner-denver", "kaishan"],
    docs=[("Compresseurs sans huile Gardner Denver", "PDF · fiche gamme"), ("Kaishan KROF, vis sèche", "PDF · fiche technique"), ("Classes de pureté ISO 8573-1", "PDF · guide AFI")],
    faq=[("Qu’est-ce que la classe 0&nbsp;?", "C’est la classe la plus exigeante de la norme ISO 8573-1 pour la teneur en huile : elle est plus stricte que la classe 1 et correspond à un air sans huile ajoutée par le compresseur, mesuré dans les conditions de la norme."),
         ("Un compresseur sans huile coûte-t-il plus cher&nbsp;?", "À l’achat, oui. Mais il évite les filtres déshuileurs, leurs pertes de charge et leur remplacement, ainsi que le traitement des condensats huileux. Sur la durée de vie, l’écart se réduit fortement, et le risque de contamination disparaît."),
         ("Peut-on obtenir un air sans huile avec un compresseur lubrifié&nbsp;?", "Une filtration poussée avec charbon actif réduit fortement les traces d’huile, mais elle dépend de l’entretien des filtres. Pour un air en contact avec le produit, nous recommandons un compresseur sans huile.")],
    related=["compresseurs-a-vis", "secheurs-air-comprime", "filtration-air-comprime", "generateurs-azote-oxygene"],
    cta=("Votre air touche-t-il vos produits&nbsp;?", "Nous évaluons la qualité d’air dont vous avez besoin et vous proposons la technologie sans huile la plus adaptée."),
  ),
  dict(
    slug="compresseurs-pistons-palettes", label="Pistons et palettes", sub="Basse et haute pression", vignette="vignette-pistons",
    focus="compresseur à piston", schema="Product",
    title="Compresseur à piston et à palettes | ABAC, AVM – AFI",
    desc="Compresseurs à piston ABAC et à palettes AVM pour ateliers, garages et usages haute pression. Modèles sur réservoir en stock dans les Yvelines, livrés sous 24 h.",
    h1='Compresseurs <span class="grad">à piston et à palettes</span>',
    lead="Le compresseur à piston reste la solution simple et économique pour les ateliers, les garages et les besoins intermittents. AFI distribue les pistons ABAC et les compresseurs à palettes AVM, en basse comme en haute pression.",
    img="studio-pistons", alt="Compresseur à piston ABAC Pro sur réservoir de 270 litres", card="Basse et haute pression",
    kpis=[("1,5 à 15", "kW", "puissance"), ("40", "bar", "en haute pression"), ("50 à 500", "L", "réservoirs associés")],
    intro_h2="Piston ou palettes : deux technologies éprouvées",
    intro=["Le compresseur à piston comprime l’air par le mouvement alternatif d’un ou plusieurs pistons, en un ou deux étages. Robuste et facile à entretenir, il convient aux usages intermittents : gonflage, outillage pneumatique, soufflette, petites machines.",
           "Le compresseur à palettes utilise un rotor muni de palettes qui glissent dans un stator. Plus silencieux et plus régulier qu’un piston, il supporte un fonctionnement prolongé tout en restant compact."],
    fig=("studio", [("pistons", "Compresseur à piston ABAC sur réservoir mobile", 424, 382), ("palettes", "Compresseur à palettes sur châssis", 555, 382)], "À gauche, un compresseur à piston sur réservoir ; à droite, un compresseur à palettes, plus silencieux."),
    specs=[("Technologies", "Piston lubrifié, piston sec, palettes"), ("Puissance", "1,5 à 15 kW"), ("Pression de service", "10 bar en standard, jusqu’à 40 bar en haute pression"), ("Réservoir", "50 à 500 litres"), ("Alimentation", "Monophasée ou triphasée"), ("Montage", "Sur réservoir, mobile ou fixe")],
    tech_h2="Une gamme pour chaque usage",
    techs=[("Piston monoétagé", "Jusqu’à 10 bar, pour les ateliers, les garages et l’outillage à usage intermittent.", "Jusqu’à 10 bar", None),
           ("Piston biétagé", "Deux étages de compression : meilleur rendement, température plus basse, usage plus intensif.", "Usage intensif", None),
           ("Haute pression", "Jusqu’à 40 bar pour le soufflage de bouteilles PET, les essais de pression ou le démarrage de moteurs.", "Jusqu’à 40 bar", None),
           ("Palettes", "Silencieux et réguliers, les compresseurs à palettes AVM acceptent un service prolongé.", "Service prolongé", None)],
    apps=[("Garages et ateliers mécaniques", "Outillage pneumatique, gonflage, soufflage."), ("Carrosserie", "Pistolets de peinture, avec traitement de l’air adapté."), ("Artisans et BTP", "Modèles mobiles pour les chantiers."),
          ("Laboratoires et dentaire", "Piston sec pour un air sans huile en petit débit."), ("Soufflage PET", "Haute pression pour la fabrication de bouteilles."), ("Maintenance industrielle", "Air d’appoint ou de secours pour un atelier.")],
    adv_h2="Les avantages du piston et des palettes",
    adv=[("Investissement maîtrisé", "La solution la plus abordable pour les besoins intermittents."), ("Entretien simple", "Une mécanique connue, des pièces disponibles en stock."),
         ("Haute pression disponible", "Jusqu’à 40 bar avec les modèles spécifiques."), ("Large choix en stock", "Modèles courants sur réservoir livrés en moins de 24 h.")],
    brands=["abac", "avm"],
    docs=[("Gamme ABAC Pro et Industrial", "PDF · fiche gamme"), ("Compresseurs haute pression", "PDF · fiche technique"), ("Compresseurs à palettes AVM", "PDF · fiche gamme")],
    faq=[("Piston ou vis : lequel choisir&nbsp;?", "Au-delà d’environ 7,5 kW, ou si le compresseur tourne plus de la moitié du temps, un compresseur à vis devient plus économique et plus durable. Pour un usage intermittent, le piston reste imbattable sur le prix."),
         ("Quel volume de réservoir prévoir&nbsp;?", "Il dépend du débit du compresseur et de la régularité de votre consommation. Un réservoir généreux limite les démarrages et allonge la vie du moteur : nous le dimensionnons avec la machine."),
         ("Proposez-vous des compresseurs haute pression&nbsp;?", "Oui, jusqu’à 40 bar, pour le soufflage PET, les essais de pression ou le démarrage de moteurs. Ces installations demandent un réseau et des réservoirs adaptés, que nous prévoyons avec vous.")],
    related=["compresseurs-a-vis", "reservoirs-air-comprime", "filtration-air-comprime", "reseaux-air-comprime"],
    cta=("Besoin d’un compresseur à piston&nbsp;?", "Les modèles courants sont en stock au dépôt des Yvelines. Dites-nous votre usage, nous vous conseillons le bon modèle."),
  ),
  dict(
    slug="secheurs-air-comprime", label="Sécheurs d’air", sub="Frigorifiques, adsorption, membrane", vignette="vignette-secheurs",
    focus="sécheur d’air comprimé", schema="Product",
    title="Sécheur d’air comprimé | Frigorifique, adsorption – AFI",
    desc="Sécheurs d’air comprimé ATS frigorifiques, par adsorption ou à membrane : protégez votre réseau, vos outils et votre production de l’humidité. Pose par AFI.",
    h1='Sécheurs <span class="grad">d’air comprimé</span>',
    lead="En sortie de compresseur, l’air comprimé est chargé d’eau. Le sécheur d’air comprimé la retire avant qu’elle ne corrode votre réseau, n’abîme vos outils ou ne dégrade vos produits. AFI installe les sécheurs ATS adaptés au point de rosée dont vous avez besoin.",
    img="studio-secheurs", alt="Sécheur frigorifique ATS DGK et sécheur par adsorption ATS HGK", card="Frigorifiques, par adsorption ou à membrane",
    kpis=[("+3", "°C", "point de rosée en frigorifique"), ("−70", "°C", "point de rosée possible en adsorption"), ("3", "technologies", "frigorifique, adsorption, membrane")],
    intro_h2="Pourquoi sécher l’air comprimé&nbsp;?",
    intro=["Un compresseur de 30 kW peut rejeter plusieurs dizaines de litres d’eau par jour, selon l’humidité ambiante. Sans traitement, cette eau se condense dans les canalisations : corrosion, gel, usure prématurée des outils pneumatiques, défauts de peinture, produits altérés.",
           "Le sécheur abaisse le point de rosée de l’air, autrement dit la température à laquelle l’eau se condense. Le bon choix dépend de votre usage : +3 °C suffit pour la plupart des ateliers, mais un réseau extérieur exposé au gel ou un procédé sensible demande un point de rosée négatif."],
    fig=("studio", [("secheur-frigo", "Sécheur frigorifique ATS", 316, 382), ("secheur-adsorption", "Sécheurs par adsorption ATS à colonnes", 363, 382)], "Sécheur frigorifique (à gauche) et sécheurs par adsorption (à droite)."),
    specs=[("Sécheur frigorifique", "Point de rosée +3 °C"), ("Sécheur par adsorption", "Point de rosée −40 °C à −70 °C"), ("Sécheur à membrane", "Au point d’utilisation, sans électricité"), ("Régénération (adsorption)", "Sans chaleur, avec chaleur ou par soufflante"), ("Débits", "Des petits ateliers aux grandes salles des machines"), ("Options", "Purgeur électronique, préfiltration intégrée, économie d’énergie")],
    tech_h2="Trois technologies de séchage",
    techs=[("Frigorifique", "Refroidit l’air pour condenser l’eau, puis le réchauffe. La solution standard pour les ateliers et l’industrie.", "Point de rosée +3 °C", None),
           ("Par adsorption", "Un dessiccant retient la vapeur d’eau. Pour l’agroalimentaire, la pharmacie et les réseaux extérieurs exposés au gel.", "−40 °C à −70 °C", None),
           ("À membrane", "Des fibres creuses laissent s’échapper la vapeur d’eau. Sans électricité, idéal au point d’utilisation ou pour un équipement isolé.", "Point d’utilisation", None)],
    apps=[("Peinture et carrosserie", "Un air sec évite cratères et défauts d’aspect."), ("Agroalimentaire", "Air sec et propre au contact des emballages."), ("Pharmacie et cosmétique", "Point de rosée négatif pour les procédés sensibles."),
          ("Automatismes", "Vérins et distributeurs protégés de la corrosion."), ("Réseaux extérieurs", "Pas de gel dans les canalisations en hiver."), ("Électronique", "Air très sec pour les procédés de fabrication.")],
    adv_h2="Les avantages d’un air sec",
    adv=[("Réseau protégé de la corrosion", "Plus d’eau dans les canalisations, plus de rouille ni de bouchons."), ("Outils pneumatiques préservés", "Moins d’usure et moins de pannes sur vos machines."),
         ("Qualité de production", "Pas de défauts liés à l’humidité sur vos produits."), ("Consommation maîtrisée", "Des sécheurs qui adaptent leur fonctionnement à la charge réelle.")],
    brands=["ats"],
    docs=[("Sécheurs frigorifiques ATS", "PDF · fiche gamme"), ("Sécheurs par adsorption ATS", "PDF · fiche gamme"), ("Choisir son point de rosée", "PDF · guide AFI")],
    faq=[("Quel point de rosée choisir&nbsp;?", "+3 °C convient à la plupart des usages en intérieur. Si votre réseau passe à l’extérieur, si l’air touche des produits sensibles ou si votre procédé l’exige, un point de rosée de −40 °C, obtenu par adsorption, est recommandé."),
         ("Où installer le sécheur&nbsp;?", "En général après le réservoir, qui refroidit l’air et sépare déjà une partie de l’eau, et avant les filtres de finition. Nous définissons l’ordre exact selon votre installation."),
         ("Faut-il un filtre avant le sécheur&nbsp;?", "Oui pour un sécheur par adsorption : un préfiltre protège le dessiccant des aérosols d’huile. Pour un sécheur frigorifique, il est conseillé selon la qualité d’air visée.")],
    related=["filtration-air-comprime", "compresseurs-a-vis", "compresseurs-sans-huile", "reseaux-air-comprime"],
    cta=("De l’eau dans votre réseau&nbsp;?", "Nous mesurons votre besoin et installons le sécheur adapté, avec la filtration qui l’accompagne."),
  ),
  dict(
    slug="filtration-air-comprime", label="Filtration et traitement", sub="Filtres, séparateurs, purgeurs", vignette="vignette-filtration",
    focus="filtration de l’air comprimé", schema="Product",
    title="Filtration de l’air comprimé | Filtres et purgeurs – AFI",
    desc="Filtration de l’air comprimé : filtres ATS, séparateurs eau/huile et purgeurs de condensats pour atteindre la classe de pureté exigée par votre production.",
    h1='Filtration de l’air comprimé <span class="grad">et traitement des condensats</span>',
    lead="Poussières, eau, traces d’huile : la filtration de l’air comprimé retient ce que le compresseur aspire et produit. AFI dimensionne la cascade de filtres ATS, les purgeurs et le traitement des condensats selon la qualité d’air exigée par votre production.",
    img="studio-filtration", alt="Filtres d’air comprimé ATS avec indicateur de colmatage", card="Filtres, séparateurs, purgeurs de condensats",
    kpis=[("0,01", "µm", "filtration submicronique"), ("0,003", "mg/m³", "huile résiduelle avec charbon actif"), ("3", "étages", "de filtration en cascade")],
    intro_h2="Une cascade de filtres adaptée à chaque usage",
    intro=["Chaque filtre a un rôle précis. Le préfiltre arrête les particules et l’eau liquide, le filtre coalescent retient les aérosols d’huile, le filtre à charbon actif supprime les vapeurs d’huile et les odeurs. Leur combinaison détermine la classe de pureté de votre air selon la norme ISO 8573-1.",
           "Les condensats récupérés contiennent de l’eau chargée d’huile : ils ne doivent pas partir à l’égout sans traitement. Un séparateur eau/huile les traite sur place, et des purgeurs électroniques les évacuent sans gaspiller d’air comprimé."],
    fig=None,
    specs=[("Filtration particulaire", "Jusqu’à 0,01 µm"), ("Filtration coalescente", "Huile résiduelle jusqu’à 0,01 mg/m³"), ("Charbon actif", "Vapeurs d’huile jusqu’à 0,003 mg/m³"), ("Purgeurs", "Électroniques à détection de niveau, temporisés, à flotteur"), ("Séparateurs eau/huile", "Pour les condensats de compresseurs lubrifiés"), ("Suivi", "Indicateur de colmatage sur chaque filtre")],
    tech_h2="Filtrer, purger, traiter",
    techs=[("Filtres particulaires et coalescents", "Ils retiennent poussières, eau liquide et aérosols d’huile, en plusieurs finesses selon la classe visée.", "1 µm à 0,01 µm", "filtre-a"),
           ("Filtres à charbon actif", "Ils suppriment les vapeurs d’huile et les odeurs, pour les usages les plus sensibles.", "Jusqu’à 0,003 mg/m³", "filtre-b"),
           ("Purgeurs et séparateurs", "Les purgeurs évacuent les condensats sans perte d’air, le séparateur traite l’eau huileuse sur place.", "Condensats maîtrisés", "purgeur")],
    apps=[("Peinture", "Un air sans huile ni particules pour un aspect parfait."), ("Agroalimentaire", "Air propre au contact indirect des produits."), ("Pharmacie", "Filtration finale et stérile en point d’utilisation."),
          ("Air respirable", "Traitement spécifique pour les masques et cagoules."), ("Instrumentation", "Air de commande propre et sec."), ("Industrie générale", "Protection des machines et des outils.")],
    adv_h2="Les avantages d’une filtration bien dimensionnée",
    adv=[("Classe de pureté garantie", "La qualité d’air exigée par votre production, de façon constante."), ("Pertes de charge réduites", "Des filtres bien dimensionnés ne freinent pas votre débit."),
         ("Conformité environnementale", "Des condensats traités avant rejet, selon la réglementation."), ("Entretien planifié", "Les indicateurs de colmatage signalent le bon moment pour changer les cartouches.")],
    brands=["ats"],
    docs=[("Filtres ATS", "PDF · fiche gamme"), ("Purgeurs électroniques", "PDF · fiche technique"), ("Séparateurs eau/huile", "PDF · fiche technique")],
    faq=[("Quand changer les cartouches de filtres&nbsp;?", "Au minimum une fois par an, ou plus tôt si l’indicateur de colmatage le signale. Une cartouche colmatée augmente la perte de charge et donc la consommation de votre compresseur."),
         ("Dans quel ordre placer les filtres&nbsp;?", "Du plus grossier au plus fin : préfiltre, filtre coalescent, puis charbon actif si besoin. Le sécheur se place généralement entre le préfiltre et les filtres de finition."),
         ("Les condensats peuvent-ils aller à l’égout&nbsp;?", "Pas ceux d’un compresseur lubrifié : ils contiennent de l’huile. Un séparateur eau/huile les traite pour que l’eau rejetée respecte les seuils autorisés, l’huile étant récupérée à part.")],
    related=["secheurs-air-comprime", "compresseurs-sans-huile", "compresseurs-a-vis", "reservoirs-air-comprime"],
    cta=("Quelle qualité d’air pour votre production&nbsp;?", "Nous définissons la classe de pureté nécessaire et la cascade de filtres qui l’atteint, sans perte de charge inutile."),
  ),
  dict(
    slug="reservoirs-air-comprime", label="Réservoirs", sub="Cuves d’air comprimé", vignette="reservoirs",
    focus="réservoir d’air comprimé", schema="Product",
    title="Réservoir d’air comprimé | Cuves Pauchard sur mesure – AFI",
    desc="Réservoirs d’air comprimé Pauchard verticaux ou horizontaux, de 50 à 10 000 litres, galvanisés ou peints. Dimensionnement, pose et suivi réglementaire par AFI.",
    h1='Réservoirs <span class="grad">d’air comprimé</span>',
    lead="Le réservoir d’air comprimé stocke l’air produit, stabilise la pression du réseau et espace les démarrages du compresseur. AFI dimensionne et installe les cuves Pauchard, puis assure leur suivi réglementaire.",
    img="studio-reservoirs", alt="Réservoirs d’air comprimé Pauchard horizontal et vertical", card="Cuves dimensionnées pour chaque installation",
    kpis=[("50 à 10 000", "L", "capacités courantes"), ("11", "bar", "pression de service standard"), ("2", "finitions", "galvanisée ou peinte")],
    intro_h2="Bien dimensionner son réservoir",
    intro=["Un réservoir trop petit fait démarrer et s’arrêter le compresseur trop souvent, ce qui use le moteur et gaspille de l’énergie. Un réservoir bien dimensionné absorbe les pointes de consommation, stabilise la pression et laisse l’eau se condenser avant le sécheur.",
           "Son volume dépend du débit du compresseur, de sa régulation et de vos pointes de consommation : nous le calculons pour chaque installation, et ajoutons si besoin un réservoir tampon près des postes les plus gourmands."],
    fig=None,
    specs=[("Capacités", "50 à 10 000 litres"), ("Pression de service", "11 bar en standard, autres pressions sur demande"), ("Montage", "Vertical ou horizontal"), ("Finition", "Galvanisée à chaud ou peinte"), ("Équipements", "Soupape, manomètre, purge automatique"), ("Conformité", "Directive équipements sous pression 2014/68/UE")],
    tech_h2="Un réservoir pour chaque emplacement",
    techs=[("Réservoir vertical", "Encombrement au sol réduit : le choix courant en salle des machines.", "Gain de place", None),
           ("Réservoir horizontal", "Sous un compresseur à piston, dans un local bas ou en extérieur.", "Faible hauteur", None),
           ("Réservoir tampon", "Au plus près des postes à forte consommation, pour stabiliser la pression en bout de réseau.", "Pointes absorbées", None)],
    apps=[("Salles des compresseurs", "Stockage principal en sortie de production."), ("Ateliers à consommation variable", "Absorbe les pointes sans démarrer le compresseur."), ("Lignes de production", "Pression stable pour les machines sensibles."),
          ("Réseaux étendus", "Réservoir tampon en bout de ligne."), ("Air de secours", "Une réserve pour sécuriser un arrêt propre."), ("Haute pression", "Réservoirs spécifiques pour les installations à 40 bar.")],
    adv_h2="Les avantages d’un réservoir bien dimensionné",
    adv=[("Moins de démarrages", "Le compresseur s’use moins et consomme moins."), ("Pression stable", "Vos machines reçoivent une pression constante, même en pointe."),
         ("Condensats séparés", "L’air refroidit dans la cuve et l’eau se dépose avant le sécheur."), ("Suivi réglementaire", "Nous vous indiquons les contrôles à prévoir et les organisons.")],
    brands=["pauchard"],
    docs=[("Réservoirs Pauchard verticaux", "PDF · fiche gamme"), ("Réservoirs Pauchard horizontaux", "PDF · fiche gamme"), ("Équipements sous pression : vos obligations", "PDF · guide AFI")],
    faq=[("Quelles obligations pour un réservoir d’air comprimé&nbsp;?", "Au-delà de certains volumes et pressions, un réservoir est un équipement sous pression soumis à des inspections périodiques et à une requalification. Nous vous indiquons les échéances qui s’appliquent à votre parc et organisons les contrôles."),
         ("Galvanisé ou peint&nbsp;?", "La galvanisation à chaud protège l’intérieur comme l’extérieur de la corrosion : elle est recommandée dès que l’air n’est pas séché en amont ou que la cuve est installée dehors."),
         ("Faut-il purger le réservoir&nbsp;?", "Oui, l’eau s’y accumule. Une purge automatique, électronique de préférence, évite les oublis et les pertes d’air.")],
    related=["compresseurs-a-vis", "compresseurs-pistons-palettes", "secheurs-air-comprime", "reseaux-air-comprime"],
    cta=("Quel volume de réservoir pour votre installation&nbsp;?", "Nous calculons la capacité adaptée à votre compresseur et à vos pointes, et assurons le suivi de vos cuves."),
  ),
  dict(
    slug="generateurs-azote-oxygene", label="Azote et oxygène", sub="Générateurs sur site", vignette="vignette-azote",
    focus="générateur d’azote", schema="Product",
    title="Générateur d’azote et d’oxygène industriel | ATS – AFI",
    desc="Générateurs d’azote ATS jusqu’à 99,999 % et d’oxygène jusqu’à 99,5 % : produisez votre gaz sur site, sans bouteilles ni livraisons. Étude et installation AFI.",
    h1='Générateurs <span class="grad">d’azote et d’oxygène</span> sur site',
    lead="Un générateur d’azote produit votre gaz directement à partir de l’air comprimé, sans bouteilles ni livraisons. AFI installe les générateurs ATS par adsorption ou par membrane, en azote jusqu’à 99,999 % et en oxygène jusqu’à 99,5 %.",
    img="studio-azote", alt="Générateur d’azote ATS par adsorption PSA", card="Azote jusqu’à 99,999 %, oxygène jusqu’à 99,5 %",
    kpis=[("99,999", "%", "pureté d’azote maximale"), ("99,5", "%", "pureté d’oxygène"), ("0", "", "bouteille à commander ni à manipuler")],
    intro_h2="Produire son gaz plutôt que l’acheter",
    intro=["Le générateur sépare les molécules de l’air comprimé : l’azote ou l’oxygène est conservé, le reste retourne dans l’atmosphère. Vous disposez d’un gaz à la pureté exacte dont vous avez besoin, disponible en permanence.",
           "Fini les commandes, la location des bouteilles ou de la cuve, les ruptures et les manipulations. Le coût du gaz se résume à l’électricité du compresseur et à l’entretien : l’investissement est généralement amorti en quelques années, selon votre consommation."],
    fig=("photo", [("conteneur", "Centrale de production d’air comprimé installée dans un conteneur", 1000, 748)], "Production en conteneur : compresseur, réservoir, sécheur et traitement prêts à raccorder."),
    specs=[("Azote par adsorption (PSA)", "95 à 99,999 %"), ("Azote par membrane", "95 à 99,5 %"), ("Oxygène (PSA)", "Jusqu’à 99,5 % selon technologie"), ("Pression de sortie", "Jusqu’à 10 bar, surpression possible"), ("Installation", "Armoire, skid ou conteneur"), ("Supervision", "Écran tactile, analyseur de pureté intégré")],
    tech_h2="Trois procédés de production",
    techs=[("Azote par adsorption (PSA)", "Deux colonnes de tamis moléculaire retiennent l’oxygène en alternance. Pureté jusqu’à 99,999 % pour les usages exigeants.", "Jusqu’à 99,999 %", None),
           ("Azote par membrane", "L’air traverse des fibres creuses qui laissent passer l’oxygène plus vite que l’azote. Simple et compact, sans pièce en mouvement.", "95 à 99,5 %", None),
           ("Oxygène (PSA)", "Un tamis zéolithe retient l’azote pour concentrer l’oxygène : pisciculture, traitement de l’eau, oxycoupage.", "Jusqu’à 99,5 %", None)],
    apps=[("Découpe laser", "Azote haute pureté pour des coupes sans oxydation."), ("Emballage alimentaire", "Conditionnement sous atmosphère protectrice."), ("Vins et boissons", "Inertage des cuves et mise en bouteille."),
          ("Électronique", "Brasage et soudure sans oxydation."), ("Chimie", "Inertage des réservoirs et des procédés."), ("Eau et pisciculture", "Oxygène pour l’oxygénation et le traitement de l’eau.")],
    adv_h2="Les avantages de la production sur site",
    adv=[("Autonomie totale", "Plus de rupture de gaz ni de dépendance aux livraisons."), ("Coût du gaz maîtrisé", "Le prix du mètre cube ne dépend plus d’un contrat de fourniture."),
         ("Sécurité", "Plus de bouteilles haute pression à manipuler ni à stocker."), ("Pureté sur mesure", "Le juste niveau de pureté pour votre usage, ni plus ni moins.")],
    brands=["ats"],
    docs=[("Générateurs d’azote ATS PSA", "PDF · fiche gamme"), ("Générateurs d’azote à membrane", "PDF · fiche technique"), ("Générateurs d’oxygène ATS", "PDF · fiche gamme")],
    faq=[("Quelle pureté d’azote pour la découpe laser&nbsp;?", "Elle dépend du matériau et de l’épaisseur : une pureté de 99,95 % à 99,999 % est courante pour l’inox et l’aluminium, afin d’obtenir des coupes nettes et sans oxydation."),
         ("Quel compresseur pour alimenter un générateur&nbsp;?", "Un compresseur à vis, idéalement à vitesse variable, suivi d’un sécheur et d’une filtration adaptés. Nous dimensionnons l’ensemble à partir de votre débit et de la pureté recherchée."),
         ("Peut-on installer un générateur en extérieur&nbsp;?", "Oui, en conteneur ou dans un abri adapté. Nous livrons des centrales complètes en conteneur, prêtes à raccorder.")],
    related=["compresseurs-a-vis", "compresseurs-sans-huile", "secheurs-air-comprime", "filtration-air-comprime"],
    cta=("Vous achetez de l’azote en bouteilles&nbsp;?", "Nous comparons votre coût actuel avec une production sur site et vous présentons le retour sur investissement."),
  ),
  dict(
    slug="reseaux-air-comprime", label="Réseaux et accessoires", sub="Tubes et raccords", vignette="reseaux-tubes",
    focus="réseau d’air comprimé", schema="Product",
    title="Réseau d’air comprimé | Tubes aluminium AIRpipe – AFI",
    desc="Réseau d’air comprimé en tubes aluminium AIRpipe : tubes prédécoupés en atelier, raccords instantanés, pertes de charge réduites. Conception et pose par AFI.",
    h1='Réseaux <span class="grad">d’air comprimé</span> et accessoires',
    lead="Un réseau d’air comprimé bien conçu amène la bonne pression à chaque poste, sans fuite ni perte de charge. AFI conçoit vos réseaux en tubes aluminium AIRpipe, prédécoupés et préparés en atelier, puis les installe rapidement sur votre site.",
    img="studio-reseaux", alt="Tubes de réseau d’air comprimé AIRpipe bleus, gris et verts", card="Tubes prédécoupés et raccords, préparés en atelier",
    kpis=[("0", "", "soudure ni filetage"), ("7", "%", "d’énergie en plus par bar de pression perdu"), ("&lt;&nbsp;24", "h", "livraison des tubes en stock")],
    intro_h2="Le réseau, maillon souvent oublié de l’air comprimé",
    intro=["Un réseau sous-dimensionné, des tubes en acier corrodés ou des raccords qui fuient font perdre plusieurs dixièmes de bar entre le compresseur et vos machines. Pour compenser, on augmente la pression du compresseur, et chaque bar supplémentaire coûte environ 7 % d’énergie en plus.",
           "Les tubes aluminium AIRpipe offrent une surface intérieure lisse qui ne rouille pas, des raccords instantanés étanches et un réseau modifiable à tout moment. Nous relevons votre implantation, préparons les tubes en atelier et les posons en limitant l’arrêt de vos ateliers."],
    fig=None,
    specs=[("Matériau", "Aluminium extrudé, intérieur lisse"), ("Raccordement", "Raccords instantanés, sans soudure ni filetage"), ("Fluides", "Air comprimé, vide, azote"), ("Couleurs", "Bleu, gris, vert selon le fluide"), ("Accessoires", "Descentes, enrouleurs, flexibles, raccords rapides, filtres régulateurs"), ("Préparation", "Tubes prédécoupés et repérés en atelier")],
    tech_h2="Du réseau principal au poste de travail",
    techs=[("Réseau principal", "Une boucle fermée autour de l’atelier équilibre la pression en tout point.", "Pression équilibrée", None),
           ("Descentes et points d’utilisation", "Chaque poste reçoit sa vanne, son filtre régulateur et son raccord rapide.", "Au poste", None),
           ("Accessoires", "Enrouleurs, flexibles, pistolets de soufflage et raccords de sécurité.", "Sur stock", None)],
    apps=[("Ateliers mécaniques", "Des descentes au plus près des postes."), ("Lignes de production", "Une pression stable pour chaque machine."), ("Garages", "Réseau apparent, modifiable selon l’aménagement."),
          ("Azote et vide", "Le même système pour vos autres fluides."), ("Extension de bâtiment", "Le réseau existant se prolonge sans soudure."), ("Remplacement de réseau acier", "Fini la rouille et les fuites des vieux tubes.")],
    adv_h2="Les avantages d’un réseau en aluminium",
    adv=[("Moins de fuites", "Des raccords étanches et un réseau qui ne se corrode pas."), ("Pression préservée", "Un intérieur lisse et des diamètres bien calculés."),
         ("Installation rapide", "Tubes préparés en atelier, pose sans soudure ni permis de feu."), ("Réseau évolutif", "Les tubes se démontent et se réutilisent au fil de vos besoins.")],
    brands=["airpipe"],
    docs=[("Catalogue AIRpipe", "PDF · catalogue"), ("Concevoir un réseau d’air comprimé", "PDF · guide AFI"), ("Raccords et accessoires", "PDF · fiche technique")],
    faq=[("Faut-il remplacer un ancien réseau en acier&nbsp;?", "S’il fuit, rouille ou fait chuter la pression en bout de ligne, oui : la perte d’énergie dépasse vite le coût d’un réseau neuf. Notre audit mesure ces pertes avant toute décision."),
         ("Quel diamètre de tube choisir&nbsp;?", "Il dépend du débit à transporter et de la longueur du réseau. Nous le calculons pour limiter la perte de charge, en prévoyant vos extensions futures."),
         ("Peut-on intervenir sans arrêter la production&nbsp;?", "En grande partie : les tubes sont préparés en atelier et posés en parallèle de l’existant. Le raccordement final se fait sur un créneau court, convenu avec vous.")],
    related=["compresseurs-a-vis", "filtration-air-comprime", "reservoirs-air-comprime", "secheurs-air-comprime"],
    cta=("Un réseau à créer ou à remplacer&nbsp;?", "Nous relevons votre implantation et vous remettons un plan et un devis, réseau préparé en atelier."),
  ),
]

BY = {p["slug"]: p for p in P}
PHOTOS = {"outdoor", "conteneur", "skid", "salle-machines"}


def route(slug):
    return f"/produits/{slug}"


def rel_products(slugs, c=4):
    return rel_links([(route(s), thumb(BY[s]["vignette"]), BY[s]["label"], BY[s]["sub"]) for s in slugs], c)


def prod_card(p):
    brands = " · ".join(MARQUES[b][0].replace("ATS Air Treatment Solutions", "ATS").replace("Réservoirs X. Pauchard", "Pauchard") for b in p["brands"])
    name = p["h1"].replace('<span class="grad">', "").replace("</span>", "")
    title = {"compresseurs-pistons-palettes": "Compresseurs à pistons et palettes", "generateurs-azote-oxygene": "Générateurs d’azote et d’oxygène",
             "filtration-air-comprime": "Filtration et traitement", "reseaux-air-comprime": "Réseaux et accessoires",
             "compresseurs-a-vis": "Compresseurs à vis", "compresseurs-sans-huile": "Compresseurs sans huile"}.get(p["slug"], name)
    return (f'<a class="prod" href="#{route(p["slug"])}"><div class="prod-img"><img src="{{{{img:{p["img"]}}}}}" alt="{p["alt"]}" width="960" height="600" loading="lazy"></div>'
            f'<div class="prod-body"><h3>{title}</h3><p>{p["card"]}</p><span class="prod-brands">{brands}</span><span class="prod-more">Voir la gamme{ARR}</span></div></a>')


def product_page(p):
    s = p["slug"]
    crumb = [("Produits", "/produits"), (p["label"], None)]
    vis = studio(p["img"], p["alt"])
    ctas = btn_devis(besoin="achat") + btn_urgence()
    out = [phero(s, crumb, p["h1"], p["lead"], ctas, vis, kpis(p["kpis"]))]

    # Présentation + caractéristiques
    fig = ""
    if p.get("fig"):
        kind, imgs, cap = p["fig"]
        tags = "".join(f'<img src="{{{{img:{i}}}}}" alt="{a}" width="{w}" height="{h}" loading="lazy">' for i, a, w, h in imgs)
        box = f'<div class="fig-studio">{tags}</div>' if kind == "studio" else tags
        fig = f'<figure class="art-fig">{box}<figcaption>{cap}</figcaption></figure>'
    intro = "".join(f"<p>{t}</p>" for t in p["intro"])
    out.append(f'''<section class="sec" aria-labelledby="{s}-pres">
  <div class="wrap split">
    <div class="prose rv"><h2 class="h2" id="{s}-pres">{p["intro_h2"]}</h2>{intro}{fig}</div>
    <div class="rv"><h3 class="tagline" style="margin-bottom:14px">Caractéristiques de la gamme</h3>{spec_table(p["specs"], "Valeurs indicatives selon les modèles. Fiche détaillée sur demande.", "Caractéristiques de la gamme " + p["label"])}
      <div class="btns" style="margin-top:20px">{btn_devis("Recevoir une offre", "achat", "btn btn-primary")}<a class="btn btn-ghost" href="#{s}-docs">{ico("file")}Documentation</a></div></div>
  </div>
</section>''')

    # Technologies
    cards = []
    for i, (t, d, foot, img) in enumerate(p["techs"], 1):
        cover = " cover" if img in PHOTOS else ""
        im = f'<div class="card-img{cover}"><img src="{{{{img:{img}}}}}" alt="" loading="lazy"></div>' if img and all(x[3] for x in p["techs"]) else ""
        cards.append(f'<article class="card">{im}<span class="card-n">{i:02d}</span><h3>{t}</h3><p>{d}</p><span class="card-foot">{foot}</span></article>')
    c = 4 if len(p["techs"]) == 4 else 3
    out.append(section(f"{s}-tech", sec_head(f"{s}-tech", p["tech_h2"], "Chaque installation est différente : nous choisissons la technologie d’après votre usage réel.") +
                       f'<div class="cards rv stg" style="--c:{c}">{"".join(cards)}</div>', "sec sec-soft"))

    # Applications
    out.append(section(f"{s}-apps", sec_head(f"{s}-apps", f"Pour quelles applications&nbsp;?", "Quelques exemples d’usages que nous équipons en Île-de-France, dans l’Eure, l’Eure-et-Loir et le Loiret.") + sectors(p["apps"])))

    # Avantages (fond bleu nuit)
    out.append(f'''<section class="sec methode on-dark" aria-labelledby="{s}-adv">
  <img class="meth-bg" src="{{{{img:fond-atelier}}}}" alt="" width="1920" height="1440" aria-hidden="true" loading="lazy">
  <div class="wrap split">
    <div class="rv"><p class="eyebrow">Avantages</p><h2 class="h2" id="{s}-adv" style="color:#fff">{p["adv_h2"]}</h2>
      <p class="meth-intro">Et avec AFI : un stock permanent au dépôt des Yvelines, des centrales prémontées et testées en atelier, et la même équipe pour l’entretien.</p></div>
    <div class="rv">{checks(p["adv"], two=True)}</div>
  </div>
</section>''')

    # Marques + documentation
    n = len(p["brands"])
    tiles = "".join(brand_tile(b) for b in p["brands"])
    out.append(f'''<section class="sec" aria-labelledby="{s}-marques">
  <div class="wrap split">
    <div class="rv"><h2 class="h2" id="{s}-marques">{"Les marques de la gamme" if n > 1 else "La marque de la gamme"}</h2>
      <ul class="brands" style="grid-template-columns:repeat({n},minmax(0,1fr));max-width:{300 * n}px">{tiles}</ul>
      <a class="link" href="#/marques" style="margin-top:20px">Toutes nos marques{ARR}</a></div>
    <div class="rv" id="{s}-docs"><h2 class="h2">Documentation technique</h2>{docs(p["docs"])}</div>
  </div>
</section>''')

    out.append(faq(f"{s}-faq", p["faq"], "Questions fréquentes", soft=True))
    out.append(section(f"{s}-rel", sec_head(f"{s}-rel", "Compléter votre installation", "Toute la chaîne de l’air comprimé, chez un seul fournisseur.", link=f'<br><a class="link" href="#/produits">Tout le catalogue{ARR}</a>') + rel_products(p["related"])))
    out.append(cta_band(f"{s}-cta", p["cta"][0], p["cta"][1], "achat"))
    return "\n".join(out)


def catalogue():
    crumb = [("Produits", None)]
    vis = studio("hero-centrale", "Centrale d’air comprimé : compresseur à vis Kaishan, sécheur et filtres ATS", 1600, 900,
                 badge("sous", "24", "h", "Livraison rapide", "Matériel en stock au dépôt"))
    out = [phero("catalogue", crumb, 'Compresseurs industriels et <span class="grad">équipements d’air comprimé</span>',
                 "Du compresseur industriel au réseau de distribution, AFI fournit chaque maillon de votre installation d’air comprimé : huit gammes de grands constructeurs, sélectionnées pour leur fiabilité et disponibles en stock dans les Yvelines.",
                 btn_devis("Être conseillé", "achat") + btn_urgence(), vis,
                 kpis([("8", "gammes", "du compresseur au réseau"), ("7", "marques", "partenaires"), ("&lt;&nbsp;24", "h", "livraison du matériel en stock")]))]
    cards = "".join(prod_card(p) for p in P)
    out.append(section("cat-gammes", sec_head("cat-gammes", "Produire, traiter, stocker et distribuer votre air",
                                              "Chaque gamme présente ses technologies, ses caractéristiques, ses applications et sa documentation technique.") +
                       f'<div class="prod-grid rv stg">{cards}</div>'))
    sur = [("outdoor", 900, 822, "Compresseur Gardner Denver installé en extérieur sur son réservoir", "Extérieur", "Compresseurs extérieurs", "Une machine capotée pour l’extérieur quand le local manque de place ou de ventilation."),
           ("conteneur", 1000, 748, "Centrale d’air comprimé complète installée dans un conteneur", "Conteneur", "Air ou azote en conteneur", "Production complète livrée dans un conteneur, prête à raccorder sur votre site."),
           ("skid", 1100, 663, "Centrale d’air comprimé prémontée sur châssis", "Skid", "Production sur skid", "Compresseur, réservoir, sécheur et filtres montés et testés sur un même châssis."),
           ("salle-machines", 1240, 551, "Salle des machines avec compresseur, filtres, sécheur et réservoir", "Sur mesure", "Sur mesure ou embarqué", "Centrales spécifiques et compresseurs embarqués, étudiés selon vos contraintes.")]
    pc = "".join(f'<article class="pcard"><div class="pcard-img"><img src="{{{{img:{i}}}}}" alt="{a}" width="{w}" height="{h}" loading="lazy"></div>'
                 f'<div class="pcard-body"><span class="tag">{t}</span><h3>{h3}</h3><p>{d}</p></div></article>' for i, w, h, a, t, h3, d in sur)
    out.append(f'''<section class="sec methode on-dark" aria-labelledby="cat-mesure">
  <img class="meth-bg" src="{{{{img:fond-atelier}}}}" alt="" width="1920" height="1440" aria-hidden="true" loading="lazy">
  <div class="wrap">
    <div class="sec-head rv"><div><p class="eyebrow">Solutions sur mesure</p><h2 id="cat-mesure" style="color:#fff">Quand l’installation standard ne suffit pas</h2></div>
      <p class="sec-intro" style="color:rgba(255,255,255,.75)">Pas de local technique, un site isolé, un besoin mobile : nous concevons et préparons en atelier des centrales adaptées à votre site.</p></div>
    <div class="pcards rv stg" style="--c:4">{pc}</div>
  </div>
</section>''')
    guide = [("Lubrifié ou sans huile&nbsp;?", "Si l’air touche vos produits, le sans huile supprime tout risque de contamination. Sinon, le compresseur à vis lubrifié reste le plus économique.", "/produits/compresseurs-sans-huile", "Compresseurs sans huile"),
             ("Vitesse fixe ou variable&nbsp;?", "Une consommation qui varie dans la journée rend la vitesse variable rentable. Notre audit vous donne la réponse chiffrée.", "/services/audit-energetique", "Audit énergétique"),
             ("Quel traitement d’air&nbsp;?", "La qualité d’air exigée par votre production détermine le sécheur et la cascade de filtres à installer.", "/produits/secheurs-air-comprime", "Sécheurs d’air")]
    gc = "".join(f'<article class="card"><span class="card-n">{i:02d}</span><h3>{t}</h3><p>{d}</p><a class="link" href="#{r}" style="margin-top:auto;padding-top:8px">{l}{ARR}</a></article>' for i, (t, d, r, l) in enumerate(guide, 1))
    out.append(section("cat-guide", sec_head("cat-guide", "Comment choisir votre équipement", "Trois questions à vous poser avant d’investir. Nos techniciens y répondent avec vous, sur site.") + f'<div class="cards rv stg">{gc}</div>', "sec sec-soft"))
    out.append(cta_band("cat-cta", "Un projet d’air comprimé&nbsp;?", "Un technicien étudie vos besoins réels avant tout investissement et vous propose l’installation adaptée, reprise de l’ancien matériel comprise.", "achat"))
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
