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
    lead="Trop gros, un compresseur gaspille de l’électricité. Trop juste, il freine la production. Pour un dimensionnement de compresseur, nous venons voir ce que votre site consomme avant de proposer une machine.",
    kpis=[("1", "interlocuteur", "de l’étude à la maintenance"), ("7", "marques", "pour choisir la bonne technologie"), ('<span class="lt">&lt;</span>24', "h", "livraison du matériel en stock")],
    intro_h2="Regarder d’abord comment vous consommez l’air",
    intro=["Une installation d’air comprimé est calculée un jour, puis elle grandit avec les machines que l’on ajoute. Quelques années plus tard, le compresseur tourne souvent à vide, ou bien la pression a été montée pour compenser un réseau devenu trop petit.",
           "Nous relevons donc les équipements raccordés, la pression dont ils ont besoin et les moments de la journée où ils tournent. S’il le faut, des enregistreurs restent en place une à deux semaines, et le chiffrage s’appuie sur des mesures."],
    benefits=[("Une machine à la bonne taille", "Avec un peu de marge, sans payer une puissance qui ne sert jamais."), ("Moins d’électricité gaspillée", "La régulation suit votre façon de consommer."),
              ("Un seul chiffrage", "Matériel, réseau, pose et financement dans la même proposition."), ("De la place pour la suite", "Vos projets d’extension sont pris en compte dès l’étude.")],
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
    faq=[("L’étude vous engage-t-elle à acheter&nbsp;?", "Non. La visite et la proposition sont sans engagement. Chaque poste est détaillé, vous pouvez donc comparer."),
         ("Que faut-il préparer avant la visite&nbsp;?", "Si vous les avez : la plaque signalétique de vos compresseurs, la liste de vos machines consommatrices d’air, un plan du local et vos factures d’électricité. Rien n’est obligatoire, nous complétons sur place."),
         ("Pouvez-vous garder une partie de l’installation existante&nbsp;?", "Oui. Un réservoir, un sécheur ou un réseau en bon état peuvent être conservés. Nous vous indiquons ce qui peut rester et ce qui mérite d’être remplacé.")],
    related=["audit-energetique", "installation-air-comprime", "modernisation-compresseur", "maintenance-compresseurs"],
    besoin="achat",
    cta=("Organiser une visite", "Décrivez votre activité en quelques lignes. Un technicien vous rappelle pour fixer une date."),
    faq_tete=("Avant de nous faire venir", "Ce que l’on nous demande avant une première visite."),
    rel=("Après l’étude", "Ce qui suit le plus souvent, selon ce que nous trouvons chez vous."),
  ),
  dict(
    slug="audit-energetique", label="Audit énergétique", sub="Fuites et consommation", icon="audit",
    photo=("photo-manometre", "Manomètre de pression monté sur une canalisation industrielle"),
    focus="audit air comprimé",
    title="Audit air comprimé | Fuites et consommation – AFI",
    desc="Audit air comprimé : détection des fuites par ultrasons, mesure de la consommation et rapport chiffré des économies possibles, primes CEE comprises. Par AFI.",
    h1='Audit air comprimé et <span class="grad">recherche de fuites</span>',
    lead="L’air comprimé pèse lourd dans la facture d’électricité d’un site industriel, et une partie de cet air s’échappe par des fuites. L’audit air comprimé d’AFI localise les fuites par ultrasons, relève la consommation de votre station et chiffre les économies possibles.",
    kpis=[("20 à 30", "%", "d’air souvent perdu en fuites"), ("7", "%", "d’énergie en plus par bar superflu"), ("3", "étapes", "détecter, mesurer, chiffrer")],
    intro_h2="Où part l’énergie de votre air comprimé&nbsp;?",
    intro=["Sur la durée de vie d’un compresseur, l’électricité représente de loin la plus grosse part de son coût, bien avant le prix d’achat et l’entretien. Chaque fuite, chaque bar de pression en trop et chaque heure de marche à vide se paie donc directement sur votre facture.",
           "Sur un réseau peu suivi, 20 à 30 % de l’air produit part couramment en fuites. Dans le bruit d’un atelier, on ne les entend pas, il faut un détecteur à ultrasons. Nous vous remettons la liste des fuites, ce qu’elles coûtent et les travaux à faire en premier."],
    benefits=[("Des économies chiffrées", "En kWh et en euros, action par action."), ("Un ordre à suivre", "Les travaux les plus vite remboursés passent en premier."),
              ("Des étiquettes sur place", "Chaque fuite est marquée sur le réseau et listée dans le rapport."), ("Les primes repérées", "Le rapport signale les actions qui ouvrent droit aux primes CEE.")],
    steps_h2="L’audit en trois étapes",
    steps=[("Détection par ultrasons", "Nous parcourons votre réseau avec un détecteur à ultrasons. Chaque fuite est repérée, étiquetée et classée par importance."),
           ("Mesure de la consommation", "Des enregistreurs mesurent débit, pression et énergie sur une période représentative de votre activité."),
           ("Rapport et retour sur investissement", "Le rapport indique les pertes constatées, les travaux conseillés, les économies attendues et le délai de retour.")],
    extra_h2="Ce que révèle souvent un audit",
    extra=lambda: constats([("Des fuites", "Raccords, flexibles, purges bloquées ouvertes : la première source de gaspillage.", "Réparation simple et rapide"),
                         ("Une pression trop élevée", "Montée pour compenser un réseau sous-dimensionné ou encrassé.", "Environ 7 % d’énergie par bar"),
                         ("De la marche à vide", "Un compresseur qui tourne sans produire, faute de régulation adaptée.", "Vitesse variable, pilotage"),
                         ("De la chaleur perdue", "L’essentiel de l’énergie du compresseur finit en chaleur, souvent rejetée dehors.", "Récupération de chaleur")]),
    noms=("Les trois étapes", "Ce que révèle l’audit"),
    faq=[("Faut-il arrêter la production pendant l’audit&nbsp;?", "Non, il vaut même mieux que tout tourne. Les mesures reflètent alors votre activité, et le réseau sous pression laisse entendre ses fuites."),
         ("Combien de temps dure un audit&nbsp;?", "La détection des fuites prend en général une journée selon la taille du site. La mesure de consommation dure une à deux semaines, pour couvrir un cycle d’activité représentatif."),
         ("Qu’est-ce que les primes CEE&nbsp;?", "Les certificats d’économies d’énergie financent une partie de certaines actions, comme l’installation d’un variateur ou la récupération de chaleur. Nous vous indiquons celles qui y ouvrent droit et nous vous aidons à monter le dossier.")],
    related=["conseil-dimensionnement", "modernisation-compresseur", "maintenance-compresseurs", "P:reseaux-air-comprime"],
    besoin="audit",
    cta=("Combien vous coûtent vos fuites&nbsp;?", "Un audit vous donne la réponse en euros, avec la liste des réparations à faire."),
    faq_tete=("L’audit en pratique", "Durée, arrêt de production, primes. L’essentiel avant de fixer une date."),
    rel=("Passer du rapport aux travaux", "Réparer les fuites, revoir la régulation, remplacer une machine ou refaire un tronçon de réseau."),
  ),
  dict(
    slug="installation-air-comprime", label="Installation", sub="Prémontage en atelier", icon="installation",
    photo=("photo-centrale", "Local technique avec tuyauteries inox, vannes et pompes raccordées sur châssis"),
    focus="installation d’air comprimé",
    title="Installation d’air comprimé | Prémontée en atelier – AFI",
    desc="Installation d’air comprimé clé en main : centrale prémontée et testée dans notre atelier des Yvelines, puis raccordée sur votre site en un temps réduit.",
    h1='Installation <span class="grad">d’air comprimé</span> clé en main',
    lead="Nous préparons votre installation d’air comprimé dans notre atelier, nous l’essayons au dépôt, puis nous venons la raccorder. Le chantier chez vous s’en trouve bien plus court. AFI prend en charge le projet du relevé à la mise en service.",
    kpis=[("85", "%", "de temps gagné sur le chantier"), ("1", "équipe", "de la pose à la maintenance"), ('<span class="lt">&lt;</span>24', "h", "livraison du matériel en stock")],
    intro_h2="Préparer en atelier pour intervenir moins longtemps chez vous",
    intro=["Sur un chantier classique, tout se monte sur place. Les tuyauteries sont coupées et ajustées dans votre local, et les réglages se font pendant que la production attend. Nous préférons assembler la centrale dans notre atelier, à partir des cotes relevées chez vous.",
           "Compresseur, sécheur, filtres, réservoir et tuyauteries sont montés, raccordés et essayés au dépôt. Sur votre site, il ne reste qu’à poser l’ensemble et à le raccorder à votre réseau. Le temps d’intervention diminue, et les mauvaises surprises aussi."],
    benefits=[("Production moins longtemps arrêtée", "L’essentiel du travail est fait avant d’arriver chez vous."), ("Une centrale testée", "Essais et réglages réalisés au dépôt, avant livraison."),
              ("Mise en service et prise en main", "Nous montrons à vos équipes les gestes utiles au quotidien."), ("Un seul responsable", "La même équipe pour la pose, l’entretien et le dépannage.")],
    steps_h2="Notre méthode en quatre étapes",
    steps=[("Relevé sur site", "Mesures, photos, implantation et accès au local."), ("Montage en atelier", "Compresseur, cuve et sécheur équipés, réseau en tubes prédécoupés."),
           ("Contrôle au dépôt", "Essais et contrôle d’étanchéité avant le départ."), ("Raccordement", "Le technicien raccorde au tableau électrique et visse le réseau d’air.")],
    extra_h2="Dans un local, sur skid ou en conteneur",
    extra=lambda: pcards_feat([("salle-machines", 1240, 551, "Salle des machines avec compresseur, filtres, sécheur et réservoir", "Local technique", "Salle des compresseurs", "Implantation complète dans votre local, avec réseau et évacuation de la chaleur."),
                          ("skid", 1100, 663, "Centrale d’air comprimé prémontée sur châssis", "Skid", "Centrale sur skid", "Tout l’ensemble monté sur un même châssis, déplaçable et prêt à raccorder."),
                          ("conteneur", 1000, 748, "Centrale d’air comprimé installée dans un conteneur", "Conteneur", "Centrale en conteneur", "Pas de local disponible&nbsp;? La production complète est livrée dans un conteneur.")]),
    noms=("Notre méthode", "Types de centrales"),
    faq=[("Quel délai pour une installation complète&nbsp;?", "Tout dépend du matériel choisi et de la centrale à monter. Les machines courantes sont en stock au dépôt. Le planning figure dans la proposition."),
         ("Faut-il arrêter la production pendant les travaux&nbsp;?", "Le moins longtemps possible. La centrale arrive prête, et nous la raccordons sur un créneau convenu avec vous, souvent en dehors des heures de production. Quand la place le permet, l’ancienne installation reste en service jusqu’au raccordement."),
         ("Reprenez-vous l’ancien matériel&nbsp;?", "Oui, nous pouvons reprendre votre ancien compresseur. Sa valeur de reprise vient en déduction de votre devis.")],
    related=["conseil-dimensionnement", "maintenance-compresseurs", "modernisation-compresseur", "P:reseaux-air-comprime"],
    besoin="achat",
    cta=("Préparer votre installation", "Nous venons prendre les cotes, puis vous recevez une proposition complète, raccordement compris."),
    faq_tete=("Délais, arrêts et reprise", "Les réponses que nous donnons avant chaque chantier."),
    rel=("Avant et après la pose", "L’étude en amont, puis l’entretien une fois la centrale en service."),
  ),
  dict(
    slug="maintenance-compresseurs", label="Maintenance", sub="Préventive, toutes marques", icon="maintenance",
    photo=("photo-mise-en-service", "Pupitre d’une installation industrielle avec ses boutons de mise en service et de mise hors service"),
    focus="maintenance de compresseur industriel",
    title="Maintenance de compresseur industriel | Toutes marques – AFI",
    desc="Maintenance de compresseur industriel toutes marques en Île-de-France : entretien préventif, contrats adaptés à vos heures de marche et pièces en stock.",
    h1='Maintenance de compresseurs industriels, <span class="grad">toutes marques</span>',
    lead="Avec un filtre colmaté ou une huile en fin de vie, un compresseur consomme davantage, puis il tombe en panne. AFI assure la maintenance de compresseurs industriels de toutes marques en Île-de-France, dans l’Eure, l’Eure-et-Loir et le Loiret, avec des pièces en stock au dépôt.",
    kpis=[("Toutes", "marques", "compresseurs, sécheurs et filtres"), ("3", "formules", "de contrat d’entretien"), ('<span class="lt">&lt;</span>24', "h", "livraison des pièces en stock")],
    intro_h2="Un suivi calé sur vos heures de marche",
    intro=["La maintenance préventive suit le compteur d’heures de chaque machine. Nous changeons l’huile, les filtres et le séparateur, puis nous contrôlons les sécurités, les purges et le sécheur. C’est ce qui évite la plupart des pannes.",
           "Nous nous occupons de toute l’installation, quelle que soit la marque, du compresseur jusqu’au réseau. Nous connaissons alors vos machines et leur historique, et un dépannage va plus vite."],
    benefits=[("Moins de pannes", "Les pièces d’usure sont changées avant de lâcher."), ("Une consommation stable", "Les filtres restent propres et les réglages sont vérifiés à chaque visite."),
              ("Des machines qui durent", "Un compresseur suivi reste plus longtemps en service."), ("Des cuves en règle", "Les contrôles des réservoirs sous pression sont organisés avec vous.")],
    steps_h2="Votre maintenance, étape par étape",
    steps=[("Inventaire du parc", "Marques, modèles, heures de marche et état de chaque équipement."), ("Plan d’entretien", "Un calendrier de visites établi selon vos heures de marche et vos horaires."),
           ("Visites programmées", "Nos techniciens interviennent avec les pièces nécessaires."), ("Compte rendu et suivi", "Un rapport après chaque visite et l’historique de vos machines.")],
    extra_h2="Trois formules de contrat",
    extra=lambda: formulas(),
    noms=("Étape par étape", "Formules de contrat"),
    faq=[("À quelle fréquence entretenir un compresseur&nbsp;?", "Le plus souvent toutes les 2 000 à 4 000 heures de marche selon la technologie et le constructeur, et au minimum une fois par an. Nous adaptons le calendrier à vos heures réelles."),
         ("Entretenez-vous les marques que vous ne distribuez pas&nbsp;?", "Oui. Nos techniciens interviennent sur les principales marques du marché, avec des pièces d’origine ou de qualité équivalente."),
         ("Que comprend une révision&nbsp;?", "Selon le nombre d’heures, nous faisons la vidange, nous remplaçons les filtres à air et à huile et le séparateur. Nous contrôlons ensuite les sécurités, les courroies, le sécheur et les purgeurs, et nous relevons les paramètres de marche.")],
    related=["depannage-compresseur", "pieces-detachees", "audit-energetique", "modernisation-compresseur"],
    besoin="maintenance",
    cta=("Faire suivre votre parc", "Nous commençons par l’inventaire de vos machines. Le contrat se construit ensuite, selon leurs heures de marche."),
    faq_tete=("Questions sur l’entretien", "Fréquence des visites, marques suivies et contenu d’une révision."),
    rel=("Autour de la maintenance", "Le dépannage, les pièces et l’audit sont assurés par la même équipe."),
  ),
  dict(
    slug="depannage-compresseur", label="Dépannage", sub="Machine à l’arrêt", icon="depannage", urgent=True,
    photo=("photo-depannage", "Technicien en casque qui contrôle un équipement avec ses flexibles de mesure"),
    focus="dépannage compresseur",
    title="Dépannage compresseur | Intervention rapide en IDF – AFI",
    desc="Dépannage compresseur toutes marques en Île-de-France : un technicien vous répond, pose le diagnostic et répare avec les pièces en stock au dépôt.",
    h1='Dépannage compresseur <span class="grad">et recherche de panne</span>',
    lead="Pour un dépannage compresseur, le plus rapide reste de téléphoner. Un technicien AFI cherche la panne avec vous, puis intervient avec les pièces en stock au dépôt des Yvelines.",
    kpis=[("1", "appel", "un technicien vous répond"), ("Toutes", "marques", "compresseurs, sécheurs et filtres"), ('<span class="lt">&lt;</span>24', "h", "livraison des pièces en stock")],
    intro_h2="Votre compresseur s’est arrêté&nbsp;?",
    intro=["Un technicien vous répond et pose les premières questions. Il arrive qu’un contrôle simple suffise, et il vous guide alors au téléphone. Sinon, nous venons avec les pièces probables, pour réparer dès le premier passage.",
           "S’il manque une pièce, nous la sortons de notre stock ou nous la commandons en urgence auprès du constructeur, et nous vous donnons un délai clair. Et si la réparation ne vaut pas la peine, nous vous le disons avant d’engager les frais."],
    benefits=[("Pas de standard", "Le numéro tombe directement sur un technicien."), ("Des pièces en stock", "Nous puisons dans notre stock des Yvelines pour vous dépanner au plus vite."),
              ("Réparer ou remplacer", "Nous vous disons ce qui coûte le moins cher sur la durée."), ("Toutes marques", "Nous intervenons aussi sur les machines que nous n’avons pas vendues.")],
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
    faq_tete=("Questions sur le dépannage", "Si votre machine est arrêtée en ce moment, ne lisez pas la suite et appelez."),
    rel=("Éviter la prochaine panne", "Un entretien suivi, quelques pièces d’avance ou une machine plus récente."),
  ),
  dict(
    slug="modernisation-compresseur", label="Modernisation", sub="Remplacement, reprise", icon="modernisation",
    photo=("photo-vannes", "Vannes et tuyauteries neuves sur une installation industrielle modernisée"),
    focus="remplacement de compresseur",
    title="Remplacement de compresseur | Modernisation, reprise – AFI",
    desc="Remplacement de compresseur et modernisation de votre installation d’air comprimé : machines récentes, reprise de l’ancien matériel et financement adapté.",
    h1='Remplacement de compresseur <span class="grad">et modernisation</span>',
    lead="Après quelques pannes rapprochées, la question du remplacement de compresseur finit par se poser. AFI compare le coût de l’ancienne machine à celui d’une neuve, la reprend si vous changez, et peut étaler le financement.",
    kpis=[('<span class="lt">&gt;</span>30', "%", "d’économie possible en vitesse variable"), ("4", "options", "de financement"), ('<span class="lt">&lt;</span>24', "h", "livraison du matériel en stock")],
    intro_h2="Quand faut-il remplacer son compresseur&nbsp;?",
    intro=["Un vieux compresseur peut tourner encore longtemps. Il consomme simplement plus qu’une machine récente, surtout si votre demande d’air varie et qu’il ne sait pas ralentir.",
           "Surveillez les pannes qui se répètent, les pièces difficiles à trouver et la facture d’électricité qui grimpe sans hausse d’activité. Un <a href=\"#/services/audit-energetique\">audit de votre installation</a> permet ensuite de trancher avec des chiffres."],
    benefits=[("Moins d’électricité", "Une machine récente, à la taille de vos besoins d’aujourd’hui."), ("Moins d’arrêts", "Du matériel neuf, couvert par la garantie constructeur."),
              ("Un budget étalé", "Achat, location longue durée ou crédit-bail, avec les primes CEE."), ("Un chantier court", "La nouvelle centrale arrive prête, il ne reste qu’à la raccorder.")],
    steps_h2="Comment se passe le remplacement",
    steps=[("Diagnostic de l’existant", "État de vos machines et mesure de votre consommation."), ("Proposition", "Machine, traitement d’air et réseau, chiffrés poste par poste."),
           ("Remplacement", "Centrale préparée en atelier, puis raccordée sur un créneau court."), ("Reprise de l’ancien", "Démontage, enlèvement et valeur de reprise déduite du devis.")],
    extra_h2="Financer votre nouvelle installation",
    extra=lambda: finance(),
    noms=("Déroulé du remplacement", "Financement"),
    faq=[("Combien de temps faut-il pour remplacer un compresseur&nbsp;?", "Cela dépend de la machine et de votre local. Le matériel en stock au dépôt est livré en moins de 24 h, la centrale est préparée dans notre atelier, puis le raccordement se fait sur un créneau convenu avec vous, souvent en dehors des heures de production."),
         ("La vitesse variable est-elle toujours rentable&nbsp;?", "Non. Elle l’est quand votre consommation varie au cours de la journée. Si votre compresseur tourne en permanence à pleine charge, une vitesse fixe suffit et coûte moins cher à l’achat."),
         ("Que devient mon ancien compresseur&nbsp;?", "Nous le démontons et l’enlevons. S’il a encore de la valeur, elle est déduite de votre devis ; sinon, il est orienté vers une filière de recyclage.")],
    related=["audit-energetique", "conseil-dimensionnement", "installation-air-comprime", "P:compresseurs-a-vis"],
    besoin="achat",
    cta=("Votre compresseur a fait son temps&nbsp;?", "Nous comparons le coût de votre machine actuelle avec un remplacement, financement et reprise compris."),
    faq_tete=("Avant de remplacer une machine", "Durée du chantier, vitesse variable, sort de l’ancien compresseur."),
    rel=("Préparer le remplacement", "Mesurer, dimensionner, installer. Les trois étapes se font avec la même équipe."),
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
    intro_h2="Retrouver la bonne pièce",
    intro=["Quand une révision attend une pièce, le compresseur tourne avec des filtres usés, ou ne tourne plus du tout. Nous gardons donc en stock les pièces d’usure des compresseurs, sécheurs et filtres que nous distribuons, et nous commandons les autres chez les constructeurs.",
           "Il nous faut la marque, le modèle et le numéro de série de votre machine. Avec cela, nous trouvons la référence, nous vérifions le stock et nous vous donnons un délai. La pose peut se faire lors d’une visite d’entretien."],
    benefits=[("D’origine ou équivalentes", "Vous choisissez entre la pièce du constructeur et une qualité équivalente."), ("Livrées ou à retirer", "Les pièces en stock partent sous 24 h ou vous attendent au dépôt."),
              ("Une référence vérifiée", "Un technicien contrôle la compatibilité avant la commande."), ("Pose possible", "Nos techniciens montent les pièces si vous le souhaitez.")],
    steps_h2="Commander en trois étapes",
    steps=[("Votre machine", "Marque, modèle et numéro de série, ou une photo de la plaque."), ("Devis et disponibilité", "Les références, le prix et le délai, confirmés rapidement."),
           ("Livraison ou retrait", "Livrées chez vous ou à retirer au dépôt des Yvelines.")],
    extra_h2="Les pièces que nous tenons en stock",
    extra=lambda: photo_lignes("serv-maintenance", "Ensemble filtre, régulateur et lubrificateur d’air comprimé", [("Kits d’entretien", "Les ensembles complets pour chaque révision, par modèle et par nombre d’heures."), ("Huiles compresseur", "Huiles minérales et synthétiques adaptées à chaque technologie."),
                         ("Filtres à air et à huile", "Pour compresseurs à vis et à piston des principales marques."), ("Séparateurs", "Cartouches de déshuilage pour compresseurs lubrifiés."),
                         ("Cartouches et dessiccant", "Pour vos filtres de ligne et vos sécheurs par adsorption."), ("Purgeurs, courroies, capteurs", "Les autres pièces d’usure courantes de l’installation.")]),
    noms=("Commander", "Pièces en stock"),
    faq=[("Comment trouver la bonne référence&nbsp;?", "Envoyez-nous une photo de la plaque signalétique de votre machine. La marque, le modèle et le numéro de série suffisent pour identifier les pièces."),
         ("Livrez-vous partout&nbsp;?", "Nous livrons en Île-de-France, dans l’Eure, l’Eure-et-Loir et le Loiret. Les pièces peuvent aussi être retirées au dépôt des Yvelines."),
         ("Pouvez-vous monter les pièces&nbsp;?", "Oui, nos techniciens peuvent réaliser la révision complète. C’est aussi l’occasion de contrôler l’ensemble de l’installation.")],
    related=["maintenance-compresseurs", "depannage-compresseur", "modernisation-compresseur", "P:filtration-air-comprime"],
    besoin="pieces",
    cta=("Commander une pièce", "Envoyez la photo de la plaque de votre machine. Nous vous répondons avec la référence, le prix et le délai."),
    faq_tete=("Questions sur les pièces", "Une référence introuvable&nbsp;? Appelez, nous cherchons avec vous."),
    rel=("Faire poser vos pièces", "Nos techniciens se chargent aussi de la révision et du dépannage."),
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
         ("Sérénité", "Visites et pièces d’usure comprises", "Pièces comprises", ["Tout le contenu Essentiel", "Kits d’entretien et huile inclus", "Priorité d’intervention en dépannage"]),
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
    out.append(faq(f"{k}-faq", s["faq"], *s["faq_tete"], soft=True))
    out.append(section(f"{k}-rel", sec_head(f"{k}-rel", *s["rel"], link=f'<br><a class="link" href="#/services">Tous les services{ARR}</a>') +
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
TXT = {"conseil-dimensionnement": "Votre consommation étudiée avant tout investissement.", "audit-energetique": "Fuites détectées par ultrasons, économies chiffrées.",
       "installation-air-comprime": "Centrales prémontées et testées en atelier.", "maintenance-compresseurs": "Entretien préventif de tout votre parc.",
       "depannage-compresseur": "Un technicien au téléphone, des pièces en stock.", "modernisation-compresseur": "Remplacement, reprise de l’ancien, financement.",
       "pieces-detachees": "Kits, huiles et filtres livrés en moins de 24 h."}


def overview():
    out = [phero("pservices", [("Services", None)], 'Services <span class="grad">air comprimé</span>, de l’étude au dépannage',
                 "Étudier, installer, entretenir, réparer. Les services air comprimé d’AFI sont assurés par une même équipe, basée dans les Yvelines, avec les pièces en stock au dépôt.",
                 btn_devis(besoin="maintenance") + btn_urgence("Urgence&nbsp;:", cls="btn btn-line-white btn-lg"),
                 photo=("photo-ligne-production", "Ligne de production industrielle avec un chariot élévateur", 1200, 750),
                 chiffres=[("7", "services", "sur tout le cycle de vie"), ('<span class="lt">&lt;</span>24', "h", "livraison des pièces en stock"), ("11", "", "départements couverts")])]
    tuiles = [tuile(sroute(s["slug"]), PHOTOS[s["slug"]], s["label"], texte=TXT[s["slug"]], urgent=s.get("urgent", False), cls="haute") for s in S]
    out.append(section("serv-liste", sec_head("serv-liste", "Sept services, à la carte ou sous contrat",
                                              "Vous pouvez nous confier une seule intervention, ou le suivi de toute votre installation.") +
                       f'<div class="rel sept rv">{"".join(tuiles)}</div>'))
    out.append(f'''<section class="sec methode on-dark" aria-labelledby="serv-cycle">
  <img class="meth-bg" src="{{{{img:fond-atelier}}}}" alt="" width="1920" height="1440" aria-hidden="true" loading="lazy">
  {flux("nuit", n=12, a=1.0, b=.7, e0=.5, e1=.1, force=.75)}
  <div class="wrap">
    {sec_head("serv-cycle", "La même équipe, du premier relevé au remplacement", "Quand un technicien revient chez vous, il retrouve une installation que nous avons étudiée et posée. Chaque visite va plus vite.", eyebrow="Un seul interlocuteur")}
    {steps([("Conseil", "Votre consommation étudiée, la machine choisie."), ("Installation", "Centrale prémontée en atelier, raccordée chez vous."), ("Maintenance", "Entretien préventif selon vos heures de marche."), ("Dépannage", "Diagnostic, pièces en stock, remise en route."), ("Modernisation", "Remplacement, reprise et financement.")])}
  </div>
</section>''')
    out.append(section("serv-fin", sec_head("serv-fin", "Quatre façons de financer votre projet", "Le montage se choisit selon votre trésorerie. La reprise de l’ancien compresseur vient en déduction.") + finance(), "sec sec-soft"))
    out.append(bande_zone("serv", "Nos techniciens partent du même dépôt que votre matériel"))
    out.append(faq("serv-faq", [("Intervenez-vous sur toutes les marques&nbsp;?", "Oui. Nous distribuons Gardner Denver, Kaishan, ABAC, AVM, ATS, Pauchard et AIRpipe, et nous entretenons et dépannons aussi les autres marques du marché."),
                                ("Peut-on souscrire un seul service&nbsp;?", "Oui, une étude, un audit, une révision ou une simple commande de pièces. Un contrat devient intéressant à partir de plusieurs machines."),
                                ("Comment vous joindre en cas d’urgence&nbsp;?", f"Appelez le {TEL_TXT}. Un technicien vous répond, cherche la panne avec vous et organise l’intervention.")],
                   "Questions fréquentes", "Pour un cas particulier, appelez. Un technicien vous dira tout de suite si nous pouvons nous en charger."))
    out.append(cta_band("serv-cta", "Parlons de votre installation", "Dites-nous ce qui ne va pas, ou ce que vous préparez. Un technicien vous rappelle.", "maintenance"))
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
