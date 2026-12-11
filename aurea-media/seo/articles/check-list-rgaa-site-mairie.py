"""Article « Check list RGAA pour le site d'une mairie » (brouillon, plan SEO du 11 décembre 2026, pilier collectivités)."""
from blocs import *

ARTICLE = {
    "slug": "check-list-rgaa-site-mairie",
    "title": "RGAA : la check list d’accessibilité du site d’une mairie",
    "rank_math_title": "RGAA site de mairie : la check list d’accessibilité",
    "rank_math_description": "RGAA et site de mairie : 25 points à contrôler, mention de conformité, déclaration d’accessibilité et schéma pluriannuel. Une check list prête à l’emploi.",
    "rank_math_focus_keyword": "RGAA site mairie,accessibilité site mairie,check list RGAA,déclaration d’accessibilité mairie",
    "excerpt": "Mention de conformité, déclaration, schéma pluriannuel et 25 points de contrôle concrets : la check list RGAA pour vérifier l’accessibilité du site de votre commune.",
    "categories": [25],
}

ARTICLE["content"] = assembler(
    intro("Le RGAA, référentiel général d’amélioration de l’accessibilité, fixe les règles qui rendent le site d’une mairie utilisable par tous les habitants, y compris les personnes aveugles, malvoyantes, sourdes ou qui naviguent au clavier. Toutes les collectivités y sont soumises, quelle que soit leur taille. Cette check list rassemble les obligations administratives et les points techniques à contrôler sur le site de votre commune, dans un langage accessible aux élus comme aux agents."),

    en_bref("En bref : que demande le RGAA au site d’une mairie ?",
            "La commune doit afficher sur la page d’accueil du site une mention indiquant s’il est totalement, partiellement ou non conforme, publier une déclaration d’accessibilité établie à partir d’un audit, et adopter un schéma pluriannuel de mise en accessibilité sur trois ans, décliné en plans d’action annuels.",
            "Sur le plan technique, le RGAA 4.1 compte 106 critères répartis en 13 thématiques : images, cadres, couleurs, multimédia, tableaux, liens, scripts, éléments obligatoires, structuration, présentation, formulaires, navigation et consultation. Un site est totalement conforme s’il respecte tous les critères applicables, partiellement conforme à partir de 50 %, et non conforme en dessous ou sans audit."),

    h2("Les obligations administratives"),
    p("Avant même la technique, cinq éléments doivent exister et être faciles à trouver. Ce sont aussi les premiers points vérifiés en cas de contrôle."),
    tableau(["Obligation", "Où et comment"], [
        ["Mention de conformité", "Sur la page d’accueil : « Accessibilité : totalement, partiellement ou non conforme »"],
        ["Déclaration d’accessibilité", "Une page dédiée, accessible depuis toutes les pages, en pratique dans le pied de page"],
        ["Contenus non accessibles", "Listés dans la déclaration, avec les dérogations justifiées"],
        ["Moyen de contact", "Un formulaire ou une adresse pour signaler un défaut d’accès, et le recours au Défenseur des droits"],
        ["Schéma pluriannuel", "Publié, sur trois ans, avec un plan d’action pour l’année en cours"],
    ], "Les cinq obligations visibles du site d’une collectivité"),
    p("Le non respect de ces obligations est sanctionnable. Depuis l’ordonnance du 6 septembre 2023, l’Arcom peut mettre en demeure la collectivité puis prononcer une sanction allant jusqu’à 50 000 €, et jusqu’à 25 000 € pour l’absence de déclaration ou de schéma."),

    h2("La check list technique en 25 points"),
    p("Ces points ne remplacent pas un audit complet des 106 critères, mais ils couvrent les défauts les plus fréquents sur les sites de communes. Vous pouvez en vérifier une bonne partie vous même, avec un navigateur et un clavier."),

    h3("Images et médias"),
    liste([
        "Chaque image porteuse d’information a une alternative textuelle qui dit ce qu’elle montre (« Plan d’accès à la médiathèque »), pas son nom de fichier.",
        "Les images décoratives ont une alternative vide, pour ne pas encombrer la lecture d’écran.",
        "Aucune information importante (horaires, numéro d’urgence, date d’une réunion) n’est donnée uniquement dans une image ou une affiche scannée.",
        "Les vidéos ont des sous titres, et une transcription quand elles contiennent des informations utiles.",
        "Aucun son ni aucune animation ne se déclenche seul plus de quelques secondes sans moyen de l’arrêter.",
    ], ordonnee=True),

    h3("Couleurs et lisibilité"),
    liste([
        "Le contraste entre le texte et le fond est suffisant (4,5 pour 1 pour le texte courant).",
        "L’information n’est jamais donnée par la couleur seule (un champ en erreur est aussi signalé par un texte).",
        "Le texte reste lisible quand on l’agrandit à 200 %, sans contenu coupé ni défilement horizontal.",
        "Le site s’affiche correctement sur mobile, en mode portrait comme en paysage.",
    ], ordonnee=True),

    h3("Structure et navigation"),
    liste([
        "Chaque page a un titre unique et explicite dans l’onglet du navigateur.",
        "La page a un seul titre principal (H1), suivi de sous titres hiérarchisés (H2, H3) sans saut de niveau.",
        "Un lien d’évitement permet d’aller directement au contenu sans parcourir tout le menu.",
        "Le site propose au moins deux moyens de navigation : menu, plan du site ou moteur de recherche.",
        "La langue de la page est déclarée, et les passages dans une autre langue sont signalés.",
        "Les liens sont explicites hors contexte : « Télécharger le compte rendu du conseil du 12 mars » plutôt que « cliquez ici ».",
    ], ordonnee=True),

    h3("Clavier et interactions"),
    liste([
        "Tout le site se parcourt avec la touche Tabulation, dans un ordre logique.",
        "L’élément qui a le focus est toujours visible (un contour net autour du lien ou du bouton).",
        "Les menus déroulants, carrousels et fenêtres modales s’utilisent au clavier et se ferment avec la touche Échap.",
        "Aucun contenu ne disparaît ou ne change de page sans action de l’utilisateur.",
    ], ordonnee=True),

    h3("Formulaires et démarches"),
    liste([
        "Chaque champ a une étiquette visible et reliée au champ (« Votre adresse e-mail »).",
        "Les champs obligatoires sont indiqués en texte, pas seulement par un astérisque coloré.",
        "Les erreurs sont expliquées clairement, avec une suggestion de correction.",
        "Les tableaux de données (tarifs de la cantine, horaires) utilisent de vrais tableaux avec des en-têtes, jamais des images.",
    ], ordonnee=True),

    h3("Documents téléchargeables"),
    liste([
        "Les documents PDF publiés (bulletin municipal, comptes rendus, arrêtés) sont accessibles, ou proposés dans une version accessible, par exemple une page web.",
        "Chaque lien de téléchargement indique le format et le poids du fichier (« PDF, 2 Mo »).",
    ], ordonnee=True),

    h2("Comment s’organiser dans la commune"),
    p("L’accessibilité ne se règle pas une fois pour toutes au lancement. Chaque actualité, chaque document publié peut la faire reculer. Trois rôles suffisent à la tenir dans la durée :"),
    liste([
        "<strong>Un référent accessibilité</strong>, souvent le chargé de communication, qui suit le schéma pluriannuel et met à jour la déclaration.",
        "<strong>Des agents formés</strong> à la saisie accessible : alternatives des images, titres, liens explicites, documents.",
        "<strong>Un prestataire</strong> qui livre des gabarits accessibles, réalise l’audit et corrige les défauts techniques.",
    ]),
    p("Si votre site actuel accumule les défauts, une refonte est souvent plus économique qu’une longue série de corrections. Les obligations générales et la méthode de refonte sont détaillées dans notre guide " + lien("/site-internet-mairie-obligations/", "sur les obligations du site internet de mairie") + ", et les postes de budget dans l’article " + lien("/prix-site-internet-mairie/", "sur le prix d’un site internet de mairie") + "."),

    h2("Questions fréquentes"),
    faq("Une petite commune doit elle respecter le RGAA ?", "Oui. L’obligation d’accessibilité s’applique à toutes les collectivités territoriales, quelle que soit leur taille. Seuls certains contenus, comme des archives anciennes ou des contenus de tiers, peuvent faire l’objet de dérogations, à justifier dans la déclaration."),
    faq("Peut on vérifier soi même l’accessibilité du site ?", "En partie. Les points de cette check list se contrôlent avec un navigateur et un clavier. La déclaration d’accessibilité doit en revanche s’appuyer sur un audit des critères du RGAA, réalisé sur un échantillon de pages représentatif."),
    faq("Que se passe t il si le site n’est pas conforme ?", "Le site doit au minimum afficher sa mention « non conforme » et publier sa déclaration et son schéma. Sans ces éléments, l’Arcom peut mettre la collectivité en demeure puis prononcer une sanction."),
    faq("Un site WordPress peut il être conforme au RGAA ?", "Oui. La conformité dépend du thème, des extensions et de la façon dont les contenus sont saisis, pas de l’outil. Un thème conçu pour l’accessibilité et des agents formés suffisent pour atteindre un bon niveau."),

    appel("Vous voulez savoir où en est le site de votre commune ?", "Rendez vous en mairie dans le 92 ou en visio, devis détaillé sous 24 h."),

    sources([
        ("Référentiel général d’amélioration de l’accessibilité, accessibilite.numerique.gouv.fr", "https://accessibilite.numerique.gouv.fr/"),
        ("Accessibilité des sites des collectivités, collectivites-locales.gouv.fr", "https://www.collectivites-locales.gouv.fr/accessibilite"),
        ("Ordonnance du 6 septembre 2023 sur l’accessibilité des sites publics, vie-publique.fr", "https://www.vie-publique.fr/loi/290899-ordonnance-6-septembre-2023-accessibilite-sites-web-publics-renforcee"),
        ("Saisir le Défenseur des droits, defenseurdesdroits.fr", "https://www.defenseurdesdroits.fr/"),
    ]),
)
