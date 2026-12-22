# -*- coding: utf-8 -*-
"""Outils interactifs : un simulateur par page (balisage). Les calculs sont dans src/js/04-outils.js."""
from composants import *

INDIC = "Estimation indicative, à confirmer par une mesure sur votre site."


def graphe(nom, h=300, cls=""):
    """Zone dessinée par le script ; la description est mise à jour avec les valeurs lues."""
    return f'<svg class="ot-graphe {cls}" data-g="{nom}" data-h="{h}" role="img" aria-label=""></svg>'


def verdict():
    return '<p class="ot-verdict" data-verdict aria-live="polite"></p>'


# ---------- Produits ----------
def vis(uid):
    r = (curseur(uid, "kw", "Puissance du compresseur", 5, 250, 5, 30, "kW") + curseur(uid, "charge", "Taux de charge moyen", 20, 100, 5, 60, "%")
         + curseur(uid, "heures", "Heures de marche par an", 500, 8500, 250, 4000, "h") + curseur(uid, "prix", "Prix de l’électricité", "0.08", "0.30", "0.01", "0.15", "€/kWh"))
    l = ('<div class="ot-mesures">' + mesure("euros", "€/an", "d’écart entre les deux machines", "grand") + mesure("kwh", "kWh", "d’électricité par an") + mesure("pct", "%", "de la consommation") + "</div>"
         + graphe("courbe", 290) + verdict())
    return outil(uid, "vis", "Vitesse fixe ou variable&nbsp;: faites le calcul", "Réglez votre profil. La courbe compare la puissance absorbée par chaque machine pour la même quantité d’air produite.",
                 r, l, INDIC + " Lois de puissance usuelles pour un compresseur à vis lubrifié de 7 à 10 bar, avec réservoir.", bouton="Faire chiffrer cette économie")


def huile(uid):
    r = (choix(uid, "usage", "Votre air sert à", [("outil", "Outillage, machines"), ("peinture", "Peinture"), ("emballage", "Emballage"), ("contact", "Contact direct")], 1, "deux")
         + curseur(uid, "debit", "Débit d’air", 50, 2000, 50, 300, "m³/h") + curseur(uid, "heures", "Heures de marche par an", 500, 8500, 250, 4000, "h"))
    cols = [("0", "Sans filtre", "vis lubrifiée", "Classe 4"), ("1", "Filtre général", "1 µm", "Classe 3"), ("2", "Filtre fin", "0,01 µm", "Classe 1"), ("3", "Charbon actif", "après filtre fin", "Classe 1"), ("4", "Sans huile", "à la source", "Classe 0")]
    li = "".join(f'<li data-col="{i}"><svg viewBox="-60 -72 120 120" aria-hidden="true"><path class="goutte" d=""/></svg><b data-v="g{i}">0</b><strong>{t}</strong><span>{s}</span><small>{c}</small></li>' for i, t, s, c in cols)
    l = f'<ul class="gouttes">{li}</ul>' + verdict()
    return outil(uid, "huile", "Combien d’huile passe dans votre air&nbsp;?", "Un compresseur lubrifié laisse toujours un peu d’huile dans l’air. La surface de chaque goutte est proportionnelle à la quantité qui atteint votre réseau en un an.",
                 r, l, INDIC + " Teneurs usuelles d’un matériel bien entretenu : 3 mg/m³ en sortie de vis lubrifiée, 0,6 après un filtre général, 0,01 après un filtre fin, 0,003 après un charbon actif. Classes d’huile de la norme ISO 8573-1.",
                 bouton="Demander un avis sur ma classe d’air")


def zone(uid):
    r = (choix(uid, "bar", "Pression nécessaire", [("10", "Jusqu’à 10 bar"), ("40", "Jusqu’à 40 bar")], 0, "deux")
         + curseur(uid, "kw", "Puissance envisagée", "1.5", 22, "0.5", 4, "kW") + curseur(uid, "heures", "Heures de marche par jour", "0.5", 24, "0.5", 3, "h"))
    l = graphe("carte", 330) + verdict()
    return outil(uid, "zone", "Piston, palettes ou vis&nbsp;: placez votre besoin", "Deux réglages suffisent pour savoir quelle famille de compresseurs regarder en premier.",
                 r, l, "Repères indicatifs : un technicien confirme le choix d’après votre consommation réelle.", bouton="Valider ce choix avec un technicien")


def eau(uid):
    r = (choix(uid, "sec", "Traitement de l’air", [("aucun", "Sans sécheur"), ("frigo", "Frigorifique"), ("membrane", "Membrane"), ("ads", "Adsorption")], 0, "deux")
         + curseur(uid, "debit", "Débit d’air", 20, 2000, 10, 300, "m³/h") + curseur(uid, "temp", "Température de l’air aspiré", 0, 40, 1, 25, "°C")
         + curseur(uid, "hr", "Humidité de l’air", 30, 90, 5, 60, "%") + curseur(uid, "heures", "Heures de marche par jour", 1, 24, 1, 8, "h"))
    l = ('<div class="ot-duo">' + graphe("cuves", 300) + '<div class="ot-mesures col">' + mesure("reste", "L/jour", "d’eau dans votre réseau", "grand") + mesure("rosee", "°C", "point de rosée sous pression")
         + mesure("classe", "", "classe d’eau ISO 8573-1") + "</div></div>" + verdict())
    return outil(uid, "eau", "Combien d’eau entre dans votre réseau&nbsp;?", "L’air contient toujours de la vapeur d’eau. Comprimé puis refroidi, il en relâche une partie dans vos canalisations. Choisissez un sécheur et regardez le niveau baisser.",
                 r, l, INDIC + " Calcul à 7 bar, air refroidi à 10 °C au-dessus de l’ambiance en sortie de compresseur.", bouton="Choisir mon sécheur avec AFI")


def cascade(uid):
    etages = [("sep", "Séparateur d’eau", "Eau liquide", 1), ("gen", "Filtre général", "1 µm", 1), ("fin", "Filtre fin", "0,01 µm", 1), ("char", "Charbon actif", "Vapeurs d’huile", 0)]
    li = "".join(f'<label class="bascule"><input type="checkbox" name="{n}"{" checked" if on else ""}><span class="ba-t"><strong>{t}</strong><small>{d}</small></span><i aria-hidden="true"></i></label>' for n, t, d, on in etages)
    r = f'<fieldset class="choix"><legend>Étages de filtration</legend><div class="bascules">{li}</div></fieldset>'
    l = ('<canvas class="ot-flux" data-cascade role="img" aria-label="Schéma animé : les impuretés de l’air s’arrêtent sur les filtres choisis"></canvas>'
         '<ul class="ot-legende"><li><i class="lg-eau"></i>Eau</li><li><i class="lg-pou"></i>Poussières</li><li><i class="lg-hui"></i>Huile</li></ul>'
         '<div class="ot-mesures">' + mesure("huile", "mg/m³", "d’huile résiduelle", "grand") + mesure("part", "µm", "plus grosse particule") + mesure("dp", "bar", "de perte de charge") + "</div>" + verdict())
    return outil(uid, "cascade", "Composez votre cascade de filtres", "Activez les étages un par un : les impuretés s’arrêtent sur chaque filtre, et la qualité de votre air s’affiche.",
                 r, l, "Valeurs usuelles de filtres neufs, à débit nominal. Les cartouches se remplacent quand l’indicateur de colmatage passe au rouge.", bouton="Faire valider ma cascade")


def cuve(uid):
    r = (curseur(uid, "debit", "Débit du compresseur", 10, 2000, 10, 300, "m³/h") + curseur(uid, "ecart", "Écart de pression accepté", "0.3", 2, "0.1", 1, "bar")
         + curseur(uid, "pointe", "Pointe ponctuelle à absorber", 0, 5000, 100, 500, "L"))
    l = ('<div class="ot-duo">' + graphe("cuve", 330) + '<div class="ot-mesures col">' + mesure("vol", "L", "volume conseillé", "grand") + mesure("cycle", "s", "minimum entre deux démarrages")
         + mesure("psv", "bar·L", "pression × volume, à 11 bar") + "</div></div>" + verdict())
    return outil(uid, "cuve", "Quel volume pour votre réservoir&nbsp;?", "Le bon volume laisse respirer le compresseur et absorbe vos pointes. La cuve est dessinée à l’échelle, à côté d’une personne de 1,75 m.",
                 r, l, INDIC + " Règle usuelle : un démarrage toutes les 30 secondes au plus, à mi-charge. La pointe est exprimée en litres d’air détendu.", bouton="Recevoir une offre pour ce volume")


def azote(uid):
    r = (choix(uid, "purete", "Pureté nécessaire", [("95", "95&nbsp;%"), ("99", "99&nbsp;%"), ("99.9", "99,9&nbsp;%"), ("99.999", "99,999&nbsp;%")], 2, "quatre")
         + curseur(uid, "conso", "Consommation d’azote", 50, 5000, 50, 600, "m³/mois") + curseur(uid, "prix", "Prix actuel en bouteilles", 1, 10, "0.5", 4, "€/m³")
         + curseur(uid, "elec", "Prix de l’électricité", "0.08", "0.30", "0.01", "0.15", "€/kWh"))
    l = (graphe("bouteilles", 170) + '<div class="ot-mesures">' + mesure("bout", "par mois", "bouteilles à livrer et à manipuler", "grand") + mesure("achat", "€/an", "de gaz en bouteilles") + mesure("site", "€/an", "d’électricité sur site") + "</div>" + verdict())
    return outil(uid, "azote", "Bouteilles ou production sur site&nbsp;?", "Indiquez votre consommation et votre prix actuel. L’outil compare l’achat du gaz avec l’énergie nécessaire pour le produire chez vous.",
                 r, l, INDIC + " Bouteilles de 10 m³, énergie du compresseur seule : l’achat et l’entretien du générateur sont chiffrés dans notre étude.", bouton="Demander l’étude complète")


def tube(uid):
    r = (curseur(uid, "debit", "Débit d’air", 20, 3000, 20, 300, "m³/h") + curseur(uid, "long", "Longueur du réseau", 10, 500, 10, 100, "m") + curseur(uid, "bar", "Pression de service", 5, 13, "0.5", 7, "bar"))
    l = ('<div class="ot-mesures">' + mesure("diam", "mm", "diamètre conseillé", "grand") + mesure("dp", "bar", "de perte de charge") + mesure("vit", "m/s", "vitesse de l’air") + "</div>" + graphe("tubes", 250) + verdict())
    return outil(uid, "tube", "Quel diamètre pour votre réseau&nbsp;?", "Un tube trop petit freine l’air, et le compresseur compense en consommant plus. Voici la perte de charge de chaque diamètre, dessiné à l’échelle.",
                 r, l, INDIC + " Tube aluminium lisse, longueur droite équivalente. Objectif retenu : 0,1 bar au plus. Diamètres intérieurs approchés.", bouton="Faire tracer mon réseau")


PRODUITS = {
    "compresseurs-a-vis": vis, "compresseurs-sans-huile": huile, "compresseurs-pistons-palettes": zone, "secheurs-air-comprime": eau,
    "filtration-air-comprime": cascade, "reservoirs-air-comprime": cuve, "generateurs-azote-oxygene": azote, "reseaux-air-comprime": tube,
}
COURT = {
    "compresseurs-a-vis": "Simulateur", "compresseurs-sans-huile": "Huile dans l’air", "compresseurs-pistons-palettes": "Quelle famille&nbsp;?", "secheurs-air-comprime": "Eau dans l’air",
    "filtration-air-comprime": "Cascade", "reservoirs-air-comprime": "Quel volume&nbsp;?", "generateurs-azote-oxygene": "Comparateur", "reseaux-air-comprime": "Quel diamètre&nbsp;?",
}


def catalogue(uid):
    r = (choix(uid, "contact", "Votre air touche-t-il le produit&nbsp;?", [("non", "Non"), ("indirect", "Indirectement"), ("oui", "Oui")], 0, "trois")
         + choix(uid, "duree", "Combien d’heures par jour&nbsp;?", [("court", "Moins de 4&nbsp;h"), ("jour", "4 à 10&nbsp;h"), ("continu", "En continu")], 1, "trois")
         + choix(uid, "taille", "Quelle taille d’installation&nbsp;?", [("petit", "Petit atelier"), ("moyen", "Atelier"), ("grand", "Usine")], 1, "trois")
         + choix(uid, "varie", "Votre consommation varie-t-elle dans la journée&nbsp;?", [("non", "Peu"), ("oui", "Beaucoup")], 1, "trois"))
    noms = ["Compresseur", "Réservoir", "Sécheur", "Filtration"]
    l = '<ol class="config">' + "".join(f'<li><a href="#/produits" data-config="{i}"><span class="cf-img"><img alt="" width="1000" height="700"></span><span class="cf-t"><small>{n}</small><strong></strong><span></span></span>{ico("arrow", "i i-go")}</a></li>' for i, n in enumerate(noms)) + "</ol>"
    return outil(uid, "guide", "Quatre questions, une première configuration", "Répondez comme vous le feriez au téléphone : la chaîne complète se compose sous vos yeux, du compresseur aux filtres.",
                 r, l, "Première orientation : un technicien confirme chaque choix d’après votre consommation réelle.", bouton="Demander un devis pour cette configuration")


# ---------- Services ----------
def fuites(uid, titre="Combien vous coûtent vos fuites&nbsp;?", texte="Un réseau jamais contrôlé perd souvent 20 à 30&nbsp;% de l’air produit. Réglez votre installation&nbsp;: la part perdue se lit en euros."):
    r = (curseur(uid, "kw", "Puissance du compresseur", 5, 250, 5, 30, "kW") + curseur(uid, "heures", "Heures de marche par an", 500, 8500, 250, 4000, "h")
         + curseur(uid, "taux", "Taux de fuite estimé", 5, 50, 1, 25, "%") + curseur(uid, "prix", "Prix de l’électricité", "0.08", "0.30", "0.01", "0.15", "€/kWh"))
    l = ('<div class="ot-mesures">' + mesure("euros", "€/an", "partent dans les fuites", "grand") + mesure("kwh", "kWh", "d’électricité par an") + mesure("trou", "mm", "un seul trou de ce diamètre suffit") + "</div>" + graphe("part", 132) + verdict())
    return outil(uid, "fuites", titre, texte, r, l, INDIC + " Énergie proportionnelle au débit perdu, trou équivalent calculé à 7 bar.", besoin="audit", bouton="Demander un audit")


def besoin(uid):
    postes = [("Clé à chocs", 27, 2), ("Soufflette", 12, 3), ("Ponceuse", 24, 1), ("Pistolet à peinture", 21, 1), ("Centre d’usinage", 12, 2), ("Ligne d’emballage", 18, 0)]
    li = "".join(f'<div class="pas" data-q="{q}"><span class="pas-t"><strong>{t}</strong><small>{q} m³/h</small></span><span class="pas-n"><button type="button" data-pas="-1" aria-label="Retirer : {t}">{ico("minus")}</button>'
                 f'<output aria-live="polite">{n}</output><button type="button" data-pas="1" aria-label="Ajouter : {t}">{ico("plus")}</button></span></div>' for t, q, n in postes)
    r = f'<div class="pas-liste" role="group" aria-label="Vos équipements">{li}</div>' + curseur(uid, "simul", "Part qui fonctionne en même temps", 20, 100, 5, 50, "%")
    l = ('<div class="ot-mesures">' + mesure("kw", "kW", "puissance de compresseur", "grand") + mesure("debit", "m³/h", "débit à fournir") + mesure("res", "L", "réservoir associé") + "</div>" + graphe("somme", 190) + verdict())
    return outil(uid, "besoin", "Estimez votre besoin en air comprimé", "Ajoutez vos équipements&nbsp;: l’outil additionne leur consommation, tient compte de ce qui tourne vraiment en même temps et propose une puissance.",
                 r, l, INDIC + " Consommations moyennes par équipement, 10 % de fuites et 20 % de réserve inclus.", besoin="achat", bouton="Vérifier ce calcul avec AFI")


def revision(uid):
    r = (choix(uid, "pas", "Intervalle du constructeur", [("2000", "2&nbsp;000&nbsp;h"), ("4000", "4&nbsp;000&nbsp;h")], 0, "deux") + curseur(uid, "semaine", "Heures de marche par semaine", 5, 168, 1, 60, "h")
         + curseur(uid, "compteur", "Heures depuis la dernière révision", 0, 4000, 50, 900, "h"))
    l = ('<div class="ot-mesures">' + mesure("date", "", "prochaine révision", "grand texte") + mesure("reste", "h", "de marche restantes") + mesure("an", "par an", "révisions à prévoir") + "</div>" + graphe("frise", 170) + verdict())
    return outil(uid, "revision", "Quand tombe votre prochaine révision&nbsp;?", "Relevez le compteur horaire de votre machine&nbsp;: l’outil place vos révisions sur les douze prochains mois.",
                 r, l, "Calcul indicatif. Une révision par an au minimum, même pour une machine qui tourne peu. L’intervalle exact figure dans la notice du constructeur.", besoin="maintenance", bouton="Planifier cette révision")


PANNES = [
    ("Ne démarre plus", "Protection électrique, arrêt d’urgence ou pression déjà atteinte.", "Vérifiez l’arrêt d’urgence, le disjoncteur et le message affiché sur l’automate.", "Ne forcez pas plusieurs démarrages de suite."),
    ("Manque de pression", "Fuite importante, filtre colmaté ou débit devenu insuffisant.", "Écoutez le réseau machines arrêtées et regardez l’indicateur de vos filtres.", "N’augmentez pas la pression de consigne pour compenser."),
    ("Surchauffe", "Niveau d’huile bas, refroidisseur encrassé ou local mal ventilé.", "Contrôlez l’aération du local et la propreté des grilles, machine arrêtée.", "N’ouvrez jamais le circuit d’huile sous pression."),
    ("Eau dans le réseau", "Purge bloquée, sécheur en défaut ou saturé.", "Actionnez la purge manuelle du réservoir et lisez l’affichage du sécheur.", "Ne laissez pas l’eau atteindre vos machines : isolez la branche."),
    ("Bruit anormal", "Roulement, courroie ou fixation à contrôler.", "Arrêtez la machine et notez quand le bruit apparaît : démarrage, charge ou arrêt.", "Ne laissez pas tourner : une casse coûte bien plus qu’une réparation."),
    ("Fuite d’huile", "Raccord desserré, joint fatigué ou séparateur à remplacer.", "Repérez l’endroit de la fuite et relevez le niveau d’huile, machine froide.", "Ne complétez pas avec une autre huile que celle du constructeur."),
]


def panne(uid):
    r = choix(uid, "panne", "Que se passe-t-il&nbsp;?", [(str(i), p[0]) for i, p in enumerate(PANNES)], 0, "deux grands")
    pans = "".join(f'<div class="diag" data-diag="{i}"{"" if i == 0 else " hidden"}><h3>{t}</h3><dl><div><dt>Cause la plus fréquente</dt><dd>{c}</dd></div><div><dt>À vérifier sans risque</dt><dd>{v}</dd></div><div class="non"><dt>À éviter</dt><dd>{n}</dd></div></dl></div>'
                   for i, (t, c, v, n) in enumerate(PANNES))
    l = f'<div aria-live="polite">{pans}</div><div class="cta-btns">{btn_tel("btn btn-white btn-lg")}</div>'
    return outil(uid, "panne", "Les bons réflexes avant notre arrivée", "Choisissez le symptôme&nbsp;: vous saurez quoi vérifier, quoi éviter, et quoi nous dire au téléphone.",
                 r, l, "En cas de doute, arrêtez la machine, coupez son alimentation et appelez-nous.", besoin="depannage", bouton="Envoyer ce diagnostic à AFI")


def chantier(uid):
    r = (curseur(uid, "jours", "Durée d’un chantier classique", 2, 20, 1, 8, "jours") + curseur(uid, "arret", "Heures d’arrêt d’air par jour", 0, 10, "0.5", 3, "h") + curseur(uid, "cout", "Coût d’une heure d’arrêt", 100, 5000, 100, 600, "€"))
    l = ('<div class="ot-mesures">' + mesure("jours", "jours", "sur votre site avec AFI", "grand", accord="jourU") + mesure("heures", "h", "d’arrêt évitées") + mesure("euros", "€", "de production préservée") + "</div>" + graphe("barres", 170) + verdict())
    return outil(uid, "chantier", "Ce que le prémontage change sur votre planning", "Une centrale assemblée et testée dans notre atelier n’a plus qu’à être posée et raccordée. Mesurez l’écart avec un montage sur place.",
                 r, l, INDIC + " Base : 85 % de temps de chantier gagné grâce au prémontage en atelier.", besoin="achat", bouton="Parler de mon planning")


def etat(uid):
    signes = [("age", "Votre machine a plus de 10 ans", 25), ("fixe", "Elle tourne souvent à vide", 25), ("bar", "La pression baisse aux heures de pointe", 15), ("eau", "Vous trouvez de l’eau dans le réseau", 15), ("cher", "Les réparations se répètent", 20)]
    li = "".join(f'<label class="bascule"><input type="checkbox" name="{n}" data-poids="{p}"{" checked" if n in ("age", "fixe") else ""}><span class="ba-t"><strong>{t}</strong></span><i aria-hidden="true"></i></label>' for n, t, p in signes)
    r = f'<fieldset class="choix"><legend>Cochez ce que vous observez</legend><div class="bascules">{li}</div></fieldset>'
    l = '<div class="ot-duo jauge">' + graphe("jauge", 270) + '<div class="ot-avis"><h3 data-avis></h3><p data-avis-txt aria-live="polite"></p></div></div>'
    return outil(uid, "etat", "Faut-il moderniser votre installation&nbsp;?", "Cinq signes suffisent pour savoir si une remise à niveau mérite d’être étudiée.",
                 r, l, "Autodiagnostic indicatif. Nous confirmons par des mesures avant toute proposition.", besoin="maintenance", bouton="Demander un diagnostic sur site")


CHAMPS = [("Marque", "AFI AIR", "Elle nous dit quel catalogue ouvrir. Nous fournissons des pièces pour toutes les marques."), ("Modèle", "RS 30 V", "Le modèle donne la puissance, le type de régulation et la liste des pièces d’usure."),
          ("Numéro de série", "2016 04 1187", "C’est l’information la plus utile : elle identifie la version exacte de chaque pièce."), ("Année", "2016", "Certaines pièces ont changé en cours de fabrication, l’année lève le doute."),
          ("Pression maximale", "10 bar", "Elle détermine les joints, les soupapes et le séparateur à commander."), ("Heures de marche", "18 420 h", "Relevées sur l’automate, elles indiquent les pièces à remplacer en même temps.")]


def plaque(uid):
    bts = "".join(f'<button type="button" class="pl-ch{" on" if i == 2 else ""}" data-champ="{i}" aria-pressed="{"true" if i == 2 else "false"}"><small>{t}</small><span>{v}</span></button>' for i, (t, v, _) in enumerate(CHAMPS))
    txt = "".join(f'<div data-champ-txt="{i}"{"" if i == 2 else " hidden"}><h3>{t}</h3><p>{d}</p></div>' for i, (t, _, d) in enumerate(CHAMPS))
    r = f'<div class="pl-txt" aria-live="polite">{txt}</div><p class="pl-aide">La plaque se trouve en général sur le châssis, côté tableau électrique. Une photo nette prise au téléphone suffit.</p>'
    l = f'<div class="plaque" role="group" aria-label="Plaque signalétique d’exemple"><i class="vis1"></i><i class="vis2"></i><i class="vis3"></i><i class="vis4"></i>{bts}</div>'
    return outil(uid, "plaque", "Lire votre plaque signalétique", "Touchez une case de la plaque&nbsp;: vous saurez à quoi elle nous sert pour trouver la bonne pièce du premier coup.",
                 r, l, "Plaque d’exemple, sans lien avec une machine réelle.", besoin="pieces", bouton="Envoyer ma demande de pièce")


def dimension_location(uid, unites):
    """unites : [(référence, nom, kW, débit m³/h, version)] ; le script conseille la première qui couvre le besoin."""
    data = ";".join("|".join(str(x) for x in u) for u in unites)
    r = (choix(uid, "version", "Version", [("simple", "Seul"), ("skid", "Skid complet"), ("conteneur", "Conteneur")], 0, "trois") + curseur(uid, "debit", "Débit nécessaire", 10, 450, 10, 120, "m³/h")
         + curseur(uid, "jours", "Durée de location", 1, 60, 1, 7, "jours"))
    l = (f'<div data-unites="{data}">' + '<div class="ot-mesures">' + mesure("ref", "", "matériel conseillé", "grand texte") + mesure("kw", "kW", "puissance") + mesure("marge", "%", "de réserve de débit") + "</div>" + graphe("parc", 210) + verdict() + "</div>")
    return outil(uid, "parc", "Quel compresseur louer&nbsp;?", "Indiquez votre débit&nbsp;: l’outil choisit dans le parc la plus petite machine qui couvre votre besoin.",
                 r, l, "Disponibilité à confirmer au moment de la demande.", besoin="location", bouton="")
