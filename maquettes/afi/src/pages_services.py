# -*- coding: utf-8 -*-
"""Vue d’ensemble des services et 7 pages services."""
import os
import re

from composants import *
from pages_produits import BY as PROD, VISUELS, prod_card


# ---------- Blocs propres aux services ----------
def lignes(items):
    """Liste éditoriale : (titre, texte)."""
    return '<ul class="lignes">' + "".join(f"<li><strong>{t}</strong><span>{d}</span></li>" for t, d in items) + "</ul>"


def photo_lignes(img, alt, items, w=880, h=528):
    """Grande photo à gauche, points étudiés à droite."""
    return (f'<div class="ph-lignes rv"><div class="pl-photo"><img src="{{{{img:{img}}}}}" alt="{alt}" width="{w}" height="{h}" loading="lazy"></div>{lignes(items)}</div>')


def constats(items):
    """Constats d’audit : (titre, texte, ordre de grandeur ou solution)."""
    return '<ul class="constats rv">' + "".join(f"<li><h3>{t}</h3><p>{d}</p><b>{r}</b></li>" for t, d, r in items) + "</ul>"


def pcard(img, w, h, alt, tag, t, d, cls=""):
    return (f'<article class="pcard {cls}"><div class="pcard-img"><img src="{{{{img:{img}}}}}" alt="{alt}" width="{w}" height="{h}" loading="lazy"></div>'
            f'<div class="pcard-body"><span class="tag">{tag}</span><h3>{t}</h3><p>{d}</p></div></article>')


def pcards_feat(items):
    """Une grande carte photo, puis les autres dessous."""
    return f'<div class="pcards rv" style="--c:{len(items) - 1}">' + "".join(pcard(*it, cls="feat" if i == 0 else "") for i, it in enumerate(items)) + "</div>"


S = [
  dict(
    slug="conseil-dimensionnement", label="Conseil et dimensionnement", sub="Étude de vos besoins", icon="conseil",
    photo=("photo-releve-site", "Deux techniciens en casque relèvent une implantation au sol dans un bâtiment industriel"),
    focus="dimensionnement de compresseur",
    title="Dimensionnement de compresseur | Étude sur site – AFI",
    desc="Dimensionnement de compresseur et conseil en air comprimé : AFI étudie vos besoins réels sur site pour proposer l’installation juste, sans surcoût d’énergie.",
    h1='Conseil et <span class="grad">dimensionnement de compresseur</span>',
    lead="Un compresseur trop puissant gaspille de l’énergie, un compresseur trop juste freine votre production. Le dimensionnement de compresseur réalisé par AFI part de vos besoins réels, observés sur votre site, pour vous proposer l’installation juste.",
    kpis=[("1", "interlocuteur", "de l’étude à la maintenance"), ("7", "marques", "pour choisir la bonne technologie"), ('<span class="lt">&lt;</span>24', "h", "livraison du matériel en stock")],
    intro_h2="Partir de vos besoins réels, pas d’un catalogue",
    intro=["La plupart des installations d’air comprimé ont été dimensionnées un jour, puis ont grandi au fil des machines ajoutées. Résultat : des compresseurs qui tournent à vide, une pression montée pour compenser un réseau trop petit, une qualité d’air inadaptée à certains postes.",
           "Avant de vous proposer une machine, nous regardons comment votre site consomme l’air : quels équipements, à quelle pression, à quels moments de la journée. Si besoin, nous posons des enregistreurs pour mesurer votre consommation réelle avant de chiffrer."],
    benefits=[("Une machine à la bonne taille", "Ni surdimensionnée, ni à la limite de sa capacité."), ("Une facture d’énergie maîtrisée", "La régulation adaptée à votre profil de consommation."),
              ("Un projet chiffré complet", "Matériel, réseau, installation et financement dans une seule proposition."), ("Une installation qui peut évoluer", "Vos projets d’extension pris en compte dès l’étude.")],
    steps_h2="Comment se déroule l’étude",
    steps=[("Échange sur votre activité", "Vos équipements, vos horaires, vos projets et vos difficultés actuelles."), ("Visite et relevé sur site", "Le local, la ventilation, le réseau et les points d’utilisation."),
           ("Mesure si nécessaire", "Des enregistreurs de débit et de pression posés sur une à deux semaines."), ("Proposition chiffrée", "Implantation, matériel, délais et solutions de financement.")],
    extra_h2="Ce que nous étudions avec vous",
    extra=lambda: photo_lignes("serv-conseil", "Ingénieure qui étudie un plan d’implantation avant un projet d’air comprimé", [("Consommation et pointes", "Le débit moyen, les pointes et leur durée, pour choisir la puissance et la régulation."),
                         ("Pression nécessaire", "La pression réellement utile à vos machines, sans marge inutile qui coûte de l’énergie."),
                         ("Qualité d’air", "La classe de pureté exigée par vos usages, selon la norme ISO 8573-1."),
                         ("Local et ventilation", "L’emplacement, l’évacuation de la chaleur et l’accès pour la maintenance."),
                         ("Réseau de distribution", "Les diamètres, les fuites et les pertes de charge jusqu’aux postes."),
                         ("Évolutions prévues", "Nouvelles machines, nouvelle équipe, extension de bâtiment.")]),
    noms=("Déroulé de l’étude", "Ce que nous étudions"),
    faq=[("L’étude vous engage-t-elle à acheter&nbsp;?", "Non. La visite et la proposition sont sans engagement : vous restez libre de votre choix, et la proposition détaille chaque poste pour que vous puissiez comparer."),
         ("Que faut-il préparer avant la visite&nbsp;?", "Si vous les avez : la plaque signalétique de vos compresseurs, la liste de vos machines consommatrices d’air, un plan du local et vos factures d’électricité. Rien n’est obligatoire, nous complétons sur place."),
         ("Pouvez-vous garder une partie de l’installation existante&nbsp;?", "Oui. Un réservoir, un sécheur ou un réseau en bon état peuvent être conservés. Nous vous indiquons ce qui peut rester et ce qui mérite d’être remplacé.")],
    related=["audit-energetique", "installation-air-comprime", "modernisation-compresseur", "maintenance-compresseurs"],
    besoin="achat",
    cta=("Un projet d’air comprimé à étudier&nbsp;?", "Décrivez-nous votre activité : un technicien vous rappelle pour organiser la visite."),
  ),
  dict(
    slug="audit-energetique", label="Audit énergétique", sub="Fuites et consommation", icon="audit",
    photo=("photo-manometre", "Manomètre de pression monté sur une canalisation industrielle"),
    focus="audit air comprimé",
    title="Audit air comprimé | Fuites et consommation – AFI",
    desc="Audit air comprimé : détection des fuites par ultrasons, mesure de la consommation et rapport chiffré des économies possibles, primes CEE comprises. Par AFI.",
    h1='Audit air comprimé et <span class="grad">recherche de fuites</span>',
    lead="L’air comprimé pèse lourd dans la facture d’électricité d’un site industriel, et une partie de cet air s’échappe par des fuites. L’audit air comprimé d’AFI localise les fuites par ultrasons, mesure votre consommation réelle et chiffre les économies possibles.",
    kpis=[("20 à 30", "%", "d’air souvent perdu en fuites"), ("7", "%", "d’énergie en plus par bar superflu"), ("3", "étapes", "détecter, mesurer, chiffrer")],
    intro_h2="Où part l’énergie de votre air comprimé&nbsp;?",
    intro=["Sur la durée de vie d’un compresseur, l’électricité représente de loin la plus grosse part de son coût, bien avant le prix d’achat et l’entretien. Chaque fuite, chaque bar de pression en trop et chaque heure de marche à vide se paie donc directement sur votre facture.",
           "Sur un réseau peu suivi, les fuites représentent couramment 20 à 30 % de l’air produit. Elles ne s’entendent pas dans le bruit d’un atelier : il faut un détecteur à ultrasons pour les trouver. L’audit vous donne une vision chiffrée de ces pertes et un plan d’action classé par rentabilité."],
    benefits=[("Des économies chiffrées", "En kWh et en euros, action par action."), ("Des priorités claires", "Les actions classées par retour sur investissement."),
              ("Des fuites repérées", "Chaque fuite étiquetée sur site et listée dans le rapport."), ("Les aides identifiées", "Les actions éligibles aux primes CEE signalées.")],
    steps_h2="L’audit en trois étapes",
    steps=[("Détection par ultrasons", "Nous parcourons votre réseau avec un détecteur à ultrasons. Chaque fuite est repérée, étiquetée et classée par importance."),
           ("Mesure de la consommation", "Des enregistreurs mesurent débit, pression et énergie sur une période représentative de votre activité."),
           ("Rapport et retour sur investissement", "Vous recevez un rapport chiffré : pertes constatées, actions recommandées, économies attendues et délai de retour.")],
    extra_h2="Ce que révèle souvent un audit",
    extra=lambda: constats([("Des fuites", "Raccords, flexibles, purges bloquées ouvertes : la première source de gaspillage.", "Réparation simple et rapide"),
                         ("Une pression trop élevée", "Montée pour compenser un réseau sous-dimensionné ou encrassé.", "Environ 7 % d’énergie par bar"),
                         ("De la marche à vide", "Un compresseur qui tourne sans produire, faute de régulation adaptée.", "Vitesse variable, pilotage"),
                         ("De la chaleur perdue", "L’essentiel de l’énergie du compresseur finit en chaleur, souvent rejetée dehors.", "Récupération de chaleur")]),
    noms=("Les trois étapes", "Ce que révèle l’audit"),
    faq=[("Faut-il arrêter la production pendant l’audit&nbsp;?", "Non, au contraire : l’audit se fait pendant que vos installations fonctionnent normalement, pour mesurer votre consommation réelle et entendre les fuites sous pression."),
         ("Combien de temps dure un audit&nbsp;?", "La détection des fuites prend en général une journée selon la taille du site. La mesure de consommation dure une à deux semaines, pour couvrir un cycle d’activité représentatif."),
         ("Qu’est-ce que les primes CEE&nbsp;?", "Les certificats d’économies d’énergie financent une partie de certaines actions, comme l’installation d’un variateur ou la récupération de chaleur. Nous vous indiquons les actions éligibles et vous accompagnons dans la démarche.")],
    related=["conseil-dimensionnement", "modernisation-compresseur", "maintenance-compresseurs", "P:reseaux-air-comprime"],
    besoin="audit",
    cta=("Combien vous coûtent vos fuites&nbsp;?", "Un audit vous donne la réponse en euros, et le plan d’action pour les réduire."),
  ),
  dict(
    slug="installation-air-comprime", label="Installation", sub="Prémontage en atelier", icon="installation",
    photo=("photo-centrale", "Local technique avec tuyauteries inox, vannes et pompes raccordées sur châssis"),
    focus="installation d’air comprimé",
    title="Installation d’air comprimé | Prémontée en atelier – AFI",
    desc="Installation d’air comprimé clé en main : centrale prémontée et testée dans notre atelier des Yvelines, puis raccordée sur votre site en un temps réduit.",
    h1='Installation <span class="grad">d’air comprimé</span> clé en main',
    lead="Une installation d’air comprimé préparée dans notre atelier, contrôlée au dépôt, puis simplement raccordée chez vous : votre production est moins longtemps perturbée. AFI prend en charge le projet du relevé à la mise en service.",
    kpis=[("85", "%", "de temps gagné sur le chantier"), ("1", "équipe", "de la pose à la maintenance"), ('<span class="lt">&lt;</span>24', "h", "livraison du matériel en stock")],
    intro_h2="Préparer en atelier pour intervenir moins longtemps chez vous",
    intro=["Sur un chantier classique, tout se monte sur place : tuyauteries coupées et ajustées dans votre local, réglages faits pendant que la production attend. Nous faisons l’inverse : la centrale est assemblée dans notre atelier, à partir des cotes relevées chez vous.",
           "Compresseur, sécheur, filtres, réservoir et tuyauteries sont montés, raccordés et essayés au dépôt. Sur votre site, il ne reste qu’à poser l’ensemble et à le raccorder à votre réseau. Le temps d’intervention diminue, et les mauvaises surprises aussi."],
    benefits=[("Production moins longtemps arrêtée", "L’essentiel du travail est fait avant d’arriver chez vous."), ("Une centrale testée", "Essais et réglages réalisés au dépôt, avant livraison."),
              ("Mise en service et prise en main", "Nous montrons à vos équipes les gestes utiles au quotidien."), ("Un seul responsable", "La même équipe pour la pose, l’entretien et le dépannage.")],
    steps_h2="Notre méthode en quatre étapes",
    steps=[("Relevé sur site", "Nous mesurons votre local, vos accès et vos points de raccordement."), ("Montage en atelier", "La centrale est assemblée au dépôt, à partir de vos cotes."),
           ("Contrôle au dépôt", "Essais de fonctionnement, étanchéité et réglages avant livraison."), ("Raccordement", "Pose, raccordement et mise en service sur un créneau court.")],
    extra_h2="Des centrales sous toutes les formes",
    extra=lambda: pcards_feat([("salle-machines", 1240, 551, "Salle des machines avec compresseur, filtres, sécheur et réservoir", "Local technique", "Salle des compresseurs", "Implantation complète dans votre local, avec réseau et évacuation de la chaleur."),
                          ("skid", 1100, 663, "Centrale d’air comprimé prémontée sur châssis", "Skid", "Centrale sur skid", "Tout l’ensemble monté sur un même châssis, déplaçable et prêt à raccorder."),
                          ("conteneur", 1000, 748, "Centrale d’air comprimé installée dans un conteneur", "Conteneur", "Centrale en conteneur", "Quand vous n’avez pas de local : une production complète, livrée dans un conteneur.")]),
    noms=("Notre méthode", "Types de centrales"),
    faq=[("Quel délai pour une installation complète&nbsp;?", "Il dépend de la disponibilité du matériel et de la complexité de la centrale. Les machines courantes sont en stock au dépôt ; nous vous donnons un planning précis dans la proposition."),
         ("Faut-il arrêter la production pendant les travaux&nbsp;?", "Le moins longtemps possible : la centrale arrive prête, et le raccordement se fait sur un créneau convenu avec vous, souvent en dehors des heures de production. Quand la place le permet, l’ancienne installation reste en service jusqu’au raccordement."),
         ("Reprenez-vous l’ancien matériel&nbsp;?", "Oui, nous pouvons reprendre votre ancien compresseur. Sa valeur de reprise vient en déduction de votre devis.")],
    related=["conseil-dimensionnement", "maintenance-compresseurs", "modernisation-compresseur", "P:reseaux-air-comprime"],
    besoin="achat",
    cta=("Un projet d’installation&nbsp;?", "Nous relevons votre site et vous remettons une proposition complète, du matériel au raccordement."),
  ),
  dict(
    slug="maintenance-compresseurs", label="Maintenance", sub="Préventive, toutes marques", icon="maintenance",
    photo=("photo-mise-en-service", "Pupitre d’une installation industrielle avec ses boutons de mise en service et de mise hors service"),
    focus="maintenance de compresseur industriel",
    title="Maintenance de compresseur industriel | Toutes marques – AFI",
    desc="Maintenance de compresseur industriel toutes marques en Île-de-France : entretien préventif, contrats adaptés à vos heures de marche et pièces en stock.",
    h1='Maintenance de compresseurs industriels, <span class="grad">toutes marques</span>',
    lead="Un compresseur bien entretenu consomme moins, tombe moins en panne et dure plus longtemps. AFI assure la maintenance de compresseurs industriels de toutes marques en Île-de-France, dans l’Eure, l’Eure-et-Loir et le Loiret, avec des pièces en stock au dépôt.",
    kpis=[("Toutes", "marques", "compresseurs, sécheurs et filtres"), ("3", "formules", "de contrat d’entretien"), ('<span class="lt">&lt;</span>24', "h", "livraison des pièces en stock")],
    intro_h2="Préventive et curative, sur tout votre parc",
    intro=["La maintenance préventive suit le nombre d’heures de chaque machine : vidange, filtres à air et à huile, séparateur, contrôle des sécurités, des purges et du sécheur. Elle évite la majorité des pannes et garde votre compresseur à son meilleur rendement.",
           "Nous entretenons l’ensemble de votre installation, quelle que soit la marque : compresseurs, sécheurs, filtres, purgeurs, réservoirs et réseau. Un seul prestataire suit votre parc et connaît son historique, ce qui accélère aussi les dépannages."],
    benefits=[("Moins de pannes", "Les pièces d’usure sont changées avant de lâcher."), ("Une consommation maîtrisée", "Des filtres propres et des réglages justes."),
              ("Une durée de vie prolongée", "Un compresseur suivi dure nettement plus longtemps."), ("Des obligations respectées", "Le suivi des réservoirs sous pression organisé avec vous.")],
    steps_h2="Votre maintenance, étape par étape",
    steps=[("Inventaire du parc", "Marques, modèles, heures de marche et état de chaque équipement."), ("Plan d’entretien", "Un calendrier de visites adapté à vos heures et à vos contraintes."),
           ("Visites programmées", "Nos techniciens interviennent avec les pièces nécessaires."), ("Compte rendu et suivi", "Un rapport après chaque visite et l’historique de vos machines.")],
    extra_h2="Trois formules de contrat",
    extra=lambda: formulas(),
    noms=("Étape par étape", "Formules de contrat"),
    faq=[("À quelle fréquence entretenir un compresseur&nbsp;?", "Le plus souvent toutes les 2 000 à 4 000 heures de marche selon la technologie et le constructeur, et au minimum une fois par an. Nous adaptons le calendrier à vos heures réelles."),
         ("Entretenez-vous les marques que vous ne distribuez pas&nbsp;?", "Oui. Nos techniciens interviennent sur les principales marques du marché, avec des pièces d’origine ou de qualité équivalente."),
         ("Que comprend une révision&nbsp;?", "Selon le nombre d’heures : vidange, remplacement des filtres à air et à huile, du séparateur, contrôle des sécurités, des courroies, du sécheur et des purgeurs, relevé des paramètres de fonctionnement.")],
    related=["depannage-compresseur", "pieces-detachees", "audit-energetique", "modernisation-compresseur"],
    besoin="maintenance",
    cta=("Votre parc est-il bien suivi&nbsp;?", "Nous établissons l’inventaire de vos machines et vous proposons le contrat adapté."),
  ),
  dict(
    slug="depannage-compresseur", label="Dépannage", sub="Machine à l’arrêt", icon="depannage", urgent=True,
    photo=("photo-depannage", "Technicien en casque qui contrôle un équipement avec ses flexibles de mesure"),
    focus="dépannage compresseur",
    title="Dépannage compresseur | Intervention rapide en IDF – AFI",
    desc="Dépannage compresseur toutes marques en Île-de-France : un technicien vous répond, pose le diagnostic et répare avec les pièces en stock au dépôt.",
    h1='Dépannage compresseur <span class="grad">et recherche de panne</span>',
    lead="Une machine à l’arrêt, c’est une production qui attend. Pour un dépannage compresseur, appelez directement un technicien AFI : il pose le diagnostic avec vous, puis intervient avec les pièces en stock au dépôt des Yvelines.",
    kpis=[("1", "appel", "un technicien vous répond"), ("Toutes", "marques", "compresseurs, sécheurs et filtres"), ('<span class="lt">&lt;</span>24', "h", "livraison des pièces en stock")],
    intro_h2="Votre compresseur s’est arrêté&nbsp;?",
    intro=["Appelez-nous directement : un technicien vous répond, pose les premières questions et vous guide si un contrôle simple peut suffire. Sinon, nous organisons l’intervention avec les pièces probables, pour réparer dès le premier passage.",
           "S’il manque une pièce, nous la sortons de notre stock ou nous la commandons en urgence auprès du constructeur, et nous vous donnons un délai clair. Et si la réparation ne vaut pas la peine, nous vous le disons avant d’engager les frais."],
    benefits=[("Un interlocuteur direct", "Vous parlez à un technicien, pas à une plateforme."), ("Des pièces en stock", "Au dépôt des Yvelines, pour réparer dès le premier passage."),
              ("Un avis honnête", "Réparer ou remplacer : nous vous disons ce qui est le plus rentable."), ("Toutes marques", "Nous intervenons aussi sur les machines que nous n’avons pas vendues.")],
    steps_h2="De votre appel à la remise en route",
    steps=[("Appel et prédiagnostic", "Un technicien qualifie la panne avec vous, par téléphone."), ("Intervention sur site", "Diagnostic complet et réparation avec les pièces probables."),
           ("Réparation ou pièce", "Pièce en stock ou commandée en urgence auprès du constructeur."), ("Essais et remise en route", "La machine est contrôlée en charge avant notre départ.")],
    extra_h2="Avant d’appeler, si vous le pouvez",
    extra_intro="Quatre points qui aident le technicien à venir avec les bonnes pièces. Si le temps presse, appelez tout de suite.",
    extra=lambda: photo_lignes("photo-mise-en-service", "Pupitre d’une installation industrielle avec ses boutons de mise en service et de mise hors service",
                               [("Noter le code défaut", "Le message ou le voyant affiché sur le pupitre, et les heures de marche."), ("Relever la plaque signalétique", "Marque, modèle et numéro de série. Une photo suffit."),
                                ("Vérifier l’alimentation", "Disjoncteur, sectionneur et arrêt d’urgence."), ("Ne pas réarmer en boucle", "Un défaut qui revient peut aggraver la panne.")], 1000, 800),
    noms=("De l’appel à la remise en route", "Avant d’appeler"),
    faq=[("Intervenez-vous sur toutes les marques&nbsp;?", "Oui, nous dépannons les principales marques de compresseurs, sécheurs et équipements de traitement d’air, y compris celles que nous ne distribuons pas."),
         ("Proposez-vous une intervention prioritaire&nbsp;?", "Les clients sous contrat de maintenance bénéficient d’une priorité d’intervention. Dans tous les cas, appelez-nous : nous cherchons avec vous la solution la plus rapide."),
         ("Et si la réparation n’est pas rentable&nbsp;?", "Nous vous le disons. Nous chiffrons alors un remplacement, avec reprise de l’ancienne machine. Le matériel en stock au dépôt est livré en moins de 24 h.")],
    related=["maintenance-compresseurs", "pieces-detachees", "modernisation-compresseur", "audit-energetique"],
    besoin="depannage",
    cta=("Machine à l’arrêt&nbsp;?", "Appelez directement un technicien AFI. Pour une demande moins urgente, écrivez-nous."),
  ),
  dict(
    slug="modernisation-compresseur", label="Modernisation", sub="Remplacement, reprise", icon="modernisation",
    photo=("photo-vannes", "Vannes et tuyauteries neuves sur une installation industrielle modernisée"),
    focus="remplacement de compresseur",
    title="Remplacement de compresseur | Modernisation, reprise – AFI",
    desc="Remplacement de compresseur et modernisation de votre installation d’air comprimé : machines récentes, reprise de l’ancien matériel et financement adapté.",
    h1='Remplacement de compresseur <span class="grad">et modernisation</span>',
    lead="Votre compresseur vieillit, consomme trop ou tombe souvent en panne&nbsp;? Le remplacement de compresseur par une machine récente, bien dimensionnée, réduit votre facture d’énergie et sécurise votre production. AFI reprend l’ancien matériel et vous propose le financement adapté.",
    kpis=[('<span class="lt">&gt;</span>30', "%", "d’économie possible en vitesse variable"), ("4", "options", "de financement"), ('<span class="lt">&lt;</span>24', "h", "livraison du matériel en stock")],
    intro_h2="Quand faut-il remplacer son compresseur&nbsp;?",
    intro=["Un compresseur ancien peut encore tourner, mais à quel prix&nbsp;? Les technologies récentes consomment nettement moins, en particulier en vitesse variable lorsque la demande d’air fluctue.",
           "Des pannes qui se répètent, des pièces difficiles à trouver, une machine qui tourne à vide ou une facture d’électricité qui grimpe sans hausse d’activité sont autant de signes. Un <a href=\"#/services/audit-energetique\">audit de votre installation</a> permet de trancher, chiffres à l’appui."],
    benefits=[("Des économies d’énergie", "Une machine récente, dimensionnée sur vos besoins actuels."), ("Une fiabilité retrouvée", "Fini les arrêts imprévus d’une machine en fin de vie."),
              ("Un financement adapté", "Achat, location longue durée, crédit-bail ou primes CEE."), ("Une production préservée", "Une centrale prémontée en atelier, raccordée sur un créneau court.")],
    steps_h2="Un remplacement sans rupture",
    steps=[("Diagnostic de l’existant", "État de vos machines et mesure de votre consommation réelle."), ("Proposition", "Machine, traitement d’air et réseau, chiffrés poste par poste."),
           ("Remplacement", "Centrale préparée en atelier, puis raccordée sur un créneau court."), ("Reprise de l’ancien", "Démontage, enlèvement et valeur de reprise déduite du devis.")],
    extra_h2="Financer votre nouvelle installation",
    extra=lambda: finance(),
    noms=("Déroulé du remplacement", "Financement"),
    faq=[("Combien de temps faut-il pour remplacer un compresseur&nbsp;?", "Cela dépend de la machine et de votre local. Le matériel en stock au dépôt est livré en moins de 24 h, la centrale est préparée dans notre atelier, puis le raccordement se fait sur un créneau convenu avec vous, souvent en dehors des heures de production."),
         ("La vitesse variable est-elle toujours rentable&nbsp;?", "Non : elle l’est quand votre consommation varie au cours de la journée. Si votre compresseur tourne en permanence à pleine charge, une vitesse fixe bien dimensionnée suffit. Une mesure de consommation permet de trancher."),
         ("Que devient mon ancien compresseur&nbsp;?", "Nous le démontons et l’enlevons. S’il a encore de la valeur, elle est déduite de votre devis ; sinon, il est orienté vers une filière de recyclage.")],
    related=["audit-energetique", "conseil-dimensionnement", "installation-air-comprime", "P:compresseurs-a-vis"],
    besoin="achat",
    cta=("Votre compresseur a fait son temps&nbsp;?", "Nous comparons le coût de votre machine actuelle avec un remplacement, financement et reprise compris."),
  ),
  dict(
    slug="pieces-detachees", label="Pièces détachées", sub="Kits, huiles, filtres", icon="pieces",
    photo=("photo-entrepot", "Allées de stockage d’un entrepôt avec un chariot élévateur"),
    focus="pièces détachées compresseur",
    title="Pièces détachées compresseur | Kits, huiles, filtres – AFI",
    desc="Pièces détachées compresseur en stock dans les Yvelines : kits d’entretien, huiles, filtres et séparateurs, livrés en moins de 24 h ou à retirer au dépôt.",
    h1='Pièces détachées compresseur, <span class="grad">en stock dans les Yvelines</span>',
    lead="Kits d’entretien, huiles, filtres, séparateurs : AFI tient en stock les pièces détachées compresseur des marques qu’elle distribue et sait trouver celles des autres. Livraison en moins de 24 h ou retrait au dépôt.",
    kpis=[('<span class="lt">&lt;</span>24', "h", "livraison des pièces en stock"), ("6", "familles", "de pièces courantes"), ("1", "référence", "suffit pour commander")],
    intro_h2="Les bonnes pièces, au bon moment",
    intro=["Une révision qui attend une pièce, c’est un compresseur qui tourne trop longtemps avec des filtres usés, ou une machine arrêtée. Nous gardons en stock les pièces d’usure des compresseurs, sécheurs et filtres que nous distribuons, et nous commandons les autres auprès des constructeurs.",
           "Donnez-nous la marque, le modèle et le numéro de série de votre machine : nous identifions les bonnes références, vérifions la disponibilité et vous indiquons le délai. Nos techniciens peuvent aussi poser les pièces lors d’une visite."],
    benefits=[("Des pièces fiables", "Pièces d’origine ou de qualité équivalente, selon votre choix."), ("Disponibles rapidement", "Stock au dépôt, livraison ou retrait sous 24 h."),
              ("Un conseil technique", "La bonne référence, vérifiée par un technicien."), ("Pose possible", "Nos techniciens montent les pièces si vous le souhaitez.")],
    steps_h2="Commander en trois étapes",
    steps=[("Votre machine", "Marque, modèle et numéro de série, ou une photo de la plaque."), ("Devis et disponibilité", "Les références, le prix et le délai, confirmés rapidement."),
           ("Livraison ou retrait", "Livrées chez vous ou à retirer au dépôt des Yvelines.")],
    extra_h2="Les pièces que nous tenons en stock",
    extra=lambda: photo_lignes("serv-maintenance", "Ensemble filtre, régulateur et lubrificateur d’air comprimé", [("Kits d’entretien", "Les ensembles complets pour chaque révision, par modèle et par nombre d’heures."), ("Huiles compresseur", "Huiles minérales et synthétiques adaptées à chaque technologie."),
                         ("Filtres à air et à huile", "Pour compresseurs à vis et à piston des principales marques."), ("Séparateurs", "Cartouches de déshuilage pour compresseurs lubrifiés."),
                         ("Cartouches et dessiccant", "Pour vos filtres de ligne et vos sécheurs par adsorption."), ("Purgeurs, courroies, capteurs", "Les autres pièces d’usure courantes de l’installation.")]),
    noms=("Commander", "Pièces en stock"),
    faq=[("Comment trouver la bonne référence&nbsp;?", "Envoyez-nous une photo de la plaque signalétique de votre machine : marque, modèle et numéro de série suffisent pour identifier les pièces. Un technicien vérifie la compatibilité avant la commande."),
         ("Livrez-vous partout&nbsp;?", "Nous livrons en Île-de-France, dans l’Eure, l’Eure-et-Loir et le Loiret. Les pièces peuvent aussi être retirées au dépôt des Yvelines."),
         ("Pouvez-vous monter les pièces&nbsp;?", "Oui, nos techniciens peuvent réaliser la révision complète. C’est aussi l’occasion de contrôler l’ensemble de l’installation.")],
    related=["maintenance-compresseurs", "depannage-compresseur", "modernisation-compresseur", "P:filtration-air-comprime"],
    besoin="pieces",
    cta=("Une pièce à commander&nbsp;?", "Envoyez-nous la référence de votre machine : nous vous confirmons la disponibilité et le délai."),
  ),
]
SBY = {s["slug"]: s for s in S}

# Photo de chaque service : (image, alt, largeur, hauteur)
PHOTOS = {
    "conseil-dimensionnement": ("serv-conseil", "Ingénieure qui étudie un plan d’implantation avant un projet d’air comprimé", 880, 528),
    "audit-energetique": ("serv-audit", "Manomètre et pressostats montés sur une tuyauterie industrielle", 880, 528),
    "installation-air-comprime": ("serv-installation", "Centrale de pompes et tuyauteries inox prémontée sur châssis", 880, 528),
    "maintenance-compresseurs": ("serv-maintenance", "Ensemble filtre, régulateur et lubrificateur d’air comprimé", 880, 528),
    "depannage-compresseur": ("serv-depannage", "Technicien en casque qui contrôle un équipement avec ses flexibles de mesure", 880, 528),
    "modernisation-compresseur": ("serv-modernisation", "Vannes et tuyauteries neuves sur une installation industrielle modernisée", 880, 528),
    "pieces-detachees": ("photo-entrepot", "Allées de stockage d’un entrepôt avec un chariot élévateur", 1200, 750),
}


def sroute(slug):
    return f"/services/{slug}"


def tuile(route, img, titre, sous="", texte="", urgent=False, cls=""):
    """Service en photo : l’image occupe toute la carte, le titre se lit dessus."""
    im, alt, w, h = img
    dot = '<i class="t-dot" aria-hidden="true"></i>' if urgent else ""
    corps = f'<span class="r-s">{texte or sous}</span>'
    return (f'<a class="rel-serv {cls}" href="#{route}"><img src="{{{{img:{im}}}}}" alt="{alt}" width="{w}" height="{h}" loading="lazy">'
            f'<span class="r-t"><strong>{dot}{titre}</strong>{corps}</span><span class="enc" aria-hidden="true"><span>{ico("arrow", "i i-go")}</span></span></a>')


def lie(key):
    """Page liée : service en photo ou gamme de produits."""
    if key.startswith("P:"):
        s = key[2:]
        img, alt = VISUELS[s]["scene"]
        return tuile(f"/produits/{s}", (img, alt, 1400, 900), VISUELS[s]["nom"], PROD[s]["sub"], cls="clair")
    s = SBY[key]
    return tuile(sroute(key), PHOTOS[key], s["label"], s["sub"], urgent=s.get("urgent", False))


def formulas():
    F = [("Essentiel", "Les visites préventives planifiées", "", ["Visites selon vos heures de marche", "Compte rendu après chaque visite", "Pièces facturées à l’intervention"]),
         ("Sérénité", "Visites et pièces d’usure comprises", "Le bon équilibre", ["Tout le contenu Essentiel", "Kits d’entretien et huile inclus", "Priorité d’intervention en dépannage"]),
         ("Intégral", "Un budget annuel fixe", "", ["Tout le contenu Sérénité", "Pièces et main-d’œuvre de dépannage incluses", "Suivi des réservoirs sous pression"])]
    out = []
    for t, sub, tag, li in F:
        on = bool(tag)
        lis = "".join(f"<li>{ico('check')}<span>{x}</span></li>" for x in li)
        tg = f'<span class="f-tag">{tag}</span>' if on else ""
        out.append(f'<article class="formule{" plus-choisie on-dark" if on else ""}">{tg}<h3>{t}</h3><p>{sub}</p><ul>{lis}</ul>'
                   f'{btn_devis("Demander ce contrat", "maintenance", "btn btn-white" if on else "btn btn-ghost")}</article>')
    return (f'<div class="formules rv">{"".join(out)}</div>'
            f'<p class="spec-note-out">Formules données à titre d’exemple : leur contenu exact est défini avec vous, selon votre parc.</p>')


def finance():
    items = [("Achat", "L’achat classique, avec la garantie constructeur et la reprise éventuelle de votre ancienne machine.", "Propriétaire tout de suite"),
             ("Location longue durée", "Un loyer mensuel fixe, entretien compris selon la formule, sans immobiliser votre trésorerie.", "Un budget lissé"),
             ("Crédit-bail", "Vous utilisez le matériel et pouvez en devenir propriétaire en fin de contrat.", "Option d’achat au terme"),
             ("Primes CEE", "Certaines actions d’économie d’énergie sont en partie financées par les certificats d’économies d’énergie.", "Dossier monté avec vous")]
    return constats(items)


RECENTES = {"photo-centrale", "photo-mise-en-service", "photo-depannage", "photo-vannes"}  # 1000 × 800


def service_page(s):
    k, urgent = s["slug"], s.get("urgent", False)
    img, alt = s["photo"]
    w, h = (1000, 800) if img in RECENTES else (1200, 750) if img.startswith("photo") else (880, 528)
    if urgent:
        ctas = btn_urgence("Appel direct&nbsp;:") + btn_devis("Demande écrite", s["besoin"], "btn btn-line-white btn-lg")
    else:
        ctas = btn_devis(besoin=s["besoin"]) + btn_tel("btn btn-line-white btn-lg")
    e, x = s["noms"]
    blocs = [(f"{k}-etapes", e, s["steps_h2"], "", steps(s["steps"])), (f"{k}-plus", x, s["extra_h2"], s.get("extra_intro", ""), s["extra"]())]
    if urgent:  # machine à l’arrêt : ce qu’il faut relever avant d’appeler passe devant les étapes
        blocs.reverse()
    out = [phero(k, [("Services", "/services"), (s["label"], None)], s["h1"], s["lead"], ctas, photo=(img, alt, w, h), chiffres=s["kpis"]),
           subnav(s["label"], [(f"{k}-pres", "Présentation")] + [(i, nom) for i, nom, *_ in blocs] + [(f"{k}-faq", "Questions")],
                  cta=btn_urgence("Appeler&nbsp;:", "btn btn-urgent btn-sm") if urgent else None),
           presentation(f"{k}-pres-h", s["intro_h2"], s["intro"], s["benefits"], ancre=f"{k}-pres")]
    for i, _, titre, texte, corps in blocs:
        out.append(section(f"{i}-h", sec_head(f"{i}-h", titre, texte) + corps, "sec sec-soft" if len(out) == 3 else "sec", i))
    out.append(faq(f"{k}-faq", s["faq"], "Questions fréquentes", soft=True))
    out.append(section(f"{k}-rel", sec_head(f"{k}-rel", "Pour aller plus loin", "La même équipe suit votre installation du premier relevé au remplacement de la machine.", link=f'<br><a class="link" href="#/services">Tous les services{ARR}</a>') +
                       f'<div class="rel rv" style="--c:{len(s["related"])}">{"".join(lie(r) for r in s["related"])}</div>'))
    if urgent:
        out.append(cta_band(f"{k}-cta", s["cta"][0], s["cta"][1], s["besoin"], second=btn_devis("Demande écrite", s["besoin"], "btn btn-line-white btn-lg")).replace(
            btn_devis("Demander un devis", s["besoin"]), btn_urgence("Appeler", cls="btn btn-urgent btn-lg"), 1))
    else:
        out.append(cta_band(f"{k}-cta", s["cta"][0], s["cta"][1], s["besoin"]))
    return "\n".join(out)


def bande_zone(uid, titre=None):
    """La carte interactive de l’accueil, reprise telle quelle avec ses propres identifiants."""
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "pages", "accueil.html"), encoding="utf-8").read()
    b = re.search(r'<section class="band.*?</section>', src, re.S).group(0)
    for i in ("zone", "band-titre", "deps-idf", "deps-ext"):
        b = b.replace(f'id="{i}"', f'id="{uid}-{i}"').replace(f'labelledby="{i}"', f'labelledby="{uid}-{i}"')
    if titre:
        b = re.sub(r"(<h2[^>]*>).*?(</h2>)", lambda m: m.group(1) + titre + m.group(2), b, count=1, flags=re.S)
    return b


# ---------- Vue d’ensemble ----------
TXT = {"conseil-dimensionnement": "Vos besoins réels mesurés avant tout investissement.", "audit-energetique": "Fuites détectées par ultrasons, économies chiffrées.",
       "installation-air-comprime": "Centrales prémontées et testées en atelier.", "maintenance-compresseurs": "Entretien préventif de tout votre parc.",
       "depannage-compresseur": "Un technicien au téléphone, des pièces en stock.", "modernisation-compresseur": "Remplacement, reprise de l’ancien, financement.",
       "pieces-detachees": "Kits, huiles et filtres livrés en moins de 24 h."}


def overview():
    out = [phero("pservices", [("Services", None)], 'Services <span class="grad">air comprimé</span>, de l’étude au dépannage',
                 "Conseil, audit, installation, maintenance, dépannage : les services air comprimé d’AFI couvrent toute la vie de vos équipements, avec une seule équipe basée dans les Yvelines et des pièces en stock au dépôt.",
                 btn_devis(besoin="maintenance") + btn_urgence("Urgence&nbsp;:", cls="btn btn-line-white btn-lg"),
                 photo=("photo-ligne-production", "Ligne de production industrielle avec un chariot élévateur", 1200, 750),
                 chiffres=[("7", "services", "sur tout le cycle de vie"), ('<span class="lt">&lt;</span>24', "h", "livraison des pièces en stock"), ("11", "", "départements couverts")])]
    tuiles = [tuile(sroute(s["slug"]), PHOTOS[s["slug"]], s["label"], texte=TXT[s["slug"]], urgent=s.get("urgent", False), cls="haute") for s in S]
    out.append(section("serv-liste", sec_head("serv-liste", "Sept services pour un air comprimé sans interruption",
                                              "Chaque service peut être souscrit seul, ou combiné dans un contrat qui couvre toute votre installation.") +
                       f'<div class="rel sept rv">{"".join(tuiles)}</div>'))
    out.append(f'''<section class="sec methode on-dark" aria-labelledby="serv-cycle">
  <img class="meth-bg" src="{{{{img:fond-atelier}}}}" alt="" width="1920" height="1440" aria-hidden="true" loading="lazy">
  {flux("nuit", n=12, a=1.0, b=.7, e0=.5, e1=.1, force=.75)}
  <div class="wrap">
    {sec_head("serv-cycle", "Toute la vie de votre installation, suivie par la même équipe", "Vos techniciens connaissent votre site du premier relevé au remplacement de la machine&nbsp;: moins de temps perdu à chaque intervention.", eyebrow="Un seul interlocuteur")}
    {steps([("Conseil", "Vos besoins mesurés, la bonne machine choisie."), ("Installation", "Centrale prémontée en atelier, raccordée chez vous."), ("Maintenance", "Entretien préventif selon vos heures de marche."), ("Dépannage", "Diagnostic, pièces en stock, remise en route."), ("Modernisation", "Remplacement, reprise et financement.")])}
  </div>
</section>''')
    out.append(section("serv-fin", sec_head("serv-fin", "Quatre façons de financer votre projet", "Nous construisons avec vous le montage adapté à votre trésorerie, reprise de l’ancien matériel comprise.") + finance(), "sec sec-soft"))
    out.append(bande_zone("serv", "Nos techniciens partent du même dépôt que votre matériel"))
    out.append(faq("serv-faq", [("Intervenez-vous sur toutes les marques&nbsp;?", "Oui. Nous distribuons Gardner Denver, Kaishan, ABAC, AVM, ATS, Pauchard et AIRpipe, et nous entretenons et dépannons aussi les autres marques du marché."),
                                ("Peut-on souscrire un seul service&nbsp;?", "Bien sûr : une étude, un audit, une révision ou une simple commande de pièces. Un contrat global reste le plus simple pour un parc de plusieurs machines."),
                                ("Comment vous joindre en cas d’urgence&nbsp;?", f"Appelez le {TEL_TXT} : un technicien vous répond directement, pose un premier diagnostic et organise l’intervention.")],
                   "Questions fréquentes"))
    out.append(cta_band("serv-cta", "Parlons de votre installation", "Un technicien vous rappelle pour comprendre votre besoin et vous proposer le bon service.", "maintenance"))
    return "\n".join(out)


def views():
    v = [dict(route="/services", nav="services", label="Nos services", parent=None,
              title="Services air comprimé | Installation et maintenance – AFI",
              desc="Services air comprimé en Île-de-France : conseil, audit, installation, maintenance toutes marques, dépannage et pièces détachées, par une seule équipe.",
              focus="services air comprimé", schema="CollectionPage + ItemList", html=overview())]
    for s in S:
        v.append(dict(route=sroute(s["slug"]), nav="services", label=s["label"], parent="/services", title=s["title"], desc=s["desc"],
                      focus=s["focus"], schema="Service + FAQPage + BreadcrumbList", html=service_page(s)))
    return v
