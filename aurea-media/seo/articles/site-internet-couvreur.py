"""Article « Site internet de couvreur » (publié le 23 décembre 2026, analyse SEO du 23 décembre 2026, premier article par métier)."""
from blocs import *

ARTICLE = {
    "slug": "site-internet-couvreur",
    "title": "Site internet de couvreur : ce qu’un client vérifie avant de vous appeler",
    "rank_math_title": "Site internet couvreur : gagner des chantiers | Aurea Media",
    "rank_math_description": "Site internet de couvreur : photos de toitures, assurance décennale, zone d’intervention et urgence fuite. Ce qui décide un client à vous appeler, et le prix.",
    "rank_math_focus_keyword": "site internet couvreur,création site internet couvreur,site couvreur,site web couvreur zingueur",
    "excerpt": "Une fuite, une recherche sur le téléphone, trois couvreurs comparés en deux minutes : voici ce que votre site doit montrer pour que ce soit vous que l’on appelle.",
    "categories": [25],
}

ARTICLE["content"] = assembler(
    intro("Un bon site internet de couvreur répond à une question simple : peut on vous laisser monter sur le toit ? Le client ne voit pas votre travail depuis le sol, il se méfie des démarcheurs et il a souvent une fuite à régler vite. Ce guide détaille ce qu’il vérifie, les pages à prévoir, les photos à prendre et le budget, pour que votre site vous apporte des appels et pas seulement une adresse sur votre carte de visite."),

    en_bref("En bref : que doit contenir le site internet d’un couvreur ?",
            "Un site de couvreur doit montrer dès le premier écran le métier, la zone d’intervention et un bouton d’appel. Il présente ensuite des photos de toitures avant et après, l’assurance décennale avec le nom de l’assureur, les qualifications obtenues, les avis des clients et une page par type de travaux : réparation de fuite, réfection de toiture, zinguerie, démoussage, isolation.",
            "Chez Aurea Media, un site de couvreur sur mesure démarre à 1 000 € HT et il est en ligne en quatre semaines environ. Le référencement technique est inclus, et vous restez propriétaire du site, du nom de domaine et des contenus."),

    h2("Pourquoi un client hésite avant d’appeler un couvreur"),
    p("La toiture est un métier à part : le client paie pour un travail qu’il ne peut presque jamais contrôler lui même. Il connaît aussi quelqu’un à qui l’on a proposé un nettoyage de toit au porte à porte. Avant de vous appeler, il cherche donc des preuves, et il les cherche sur son téléphone."),
    p("Imaginez la scène. Il pleut dans le salon de Karim. Il tape « couvreur » suivi du nom de sa ville, ouvre deux ou trois résultats et compare. Le premier site n’a aucune photo. Le deuxième ne dit pas où l’entreprise intervient. Le troisième montre une toiture refaite à quinze kilomètres, une attestation d’assurance et un numéro à toucher du doigt. C’est lui qui reçoit l’appel, et les deux autres ne sauront jamais que Karim les cherchait."),

    h2("Les 6 éléments qui décident un client à vous appeler"),
    tableau(["Ce que le client cherche", "Où le montrer sur le site", "L’erreur fréquente"], [
        ["Un numéro à appeler tout de suite", "Bouton fixe en bas de l’écran sur mobile", "Le numéro écrit dans une image, impossible à toucher"],
        ["Des toitures que vous avez refaites", "Galerie avant et après, avec la commune et les matériaux", "Des photos achetées que l’on retrouve sur dix autres sites"],
        ["Votre assurance décennale", "Page dédiée et rappel en bas de chaque page", "Une simple mention « entreprise assurée », sans nom d’assureur"],
        ["Votre zone d’intervention", "Liste des communes et carte", "« Partout en France » pour une entreprise de trois personnes"],
        ["Des avis de vrais clients", "Avis Google affichés sur l’accueil", "Des témoignages sans nom ni date"],
        ["Un ordre de prix ou une méthode de devis", "Page « Devis » avec les étapes et les délais", "« Contactez nous » sans autre explication"],
    ], "Ce qu’un client vérifie avant d’appeler un couvreur"),

    h2("Montrer son assurance décennale, un vrai argument"),
    p("La garantie décennale couvre pendant dix ans les dommages qui compromettent la solidité de l’ouvrage ou le rendent impropre à son usage. Avant l’ouverture du chantier, vous devez remettre au client une attestation d’assurance, et cette attestation doit être jointe à vos devis et à vos factures, comme le rappelle le site officiel de l’administration."),
    p("Autant en faire un argument, car c’est l’un des moyens les plus simples de vous distinguer d’un démarcheur. Sur votre site, indiquez :"),
    liste([
        "le nom de votre assureur et la zone géographique couverte ;",
        "les activités garanties, par exemple couverture, zinguerie ou charpente ;",
        "la période de validité, à mettre à jour chaque année ;",
        "la possibilité de recevoir l’attestation sur simple demande, plutôt que de la publier avec toutes vos références.",
    ]),
    p("Même logique pour vos qualifications : si vous êtes Qualibat ou RGE, affichez le logo avec le numéro et le lien vers l’annuaire officiel. Si vous ne l’êtes pas, n’en parlez pas : un label invérifiable fait plus de mal que son absence."),

    h2("Des photos de toitures qui prouvent votre savoir-faire"),
    p("Vos photos sont votre meilleur commercial, à condition d’être les vôtres. Pas besoin de photographe : un téléphone récent suffit si vous prenez l’habitude à chaque chantier."),
    liste([
        "<strong>Avant</strong> : la vue d’ensemble depuis le sol, puis le défaut de près (tuile cassée, solin décollé, noue percée).",
        "<strong>Pendant</strong> : l’écran sous toiture, la pose des liteaux, l’échafaudage. Ce sont les étapes que le client ne verra jamais, et celles qui prouvent votre sérieux.",
        "<strong>Après</strong> : exactement le même angle que la photo « avant », avec une belle lumière.",
        "<strong>La légende</strong> : la commune, les travaux, le matériau et la durée. « Réfection de 90 m² en tuile mécanique à Clamart, six jours » vaut mieux que « Chantier 12 ».",
    ], ordonnee=True),
    p("Demandez l’accord du client et évitez de montrer le numéro de la maison ou une plaque de voiture. Trois chantiers bien racontés convainquent davantage que trente photos sans explication."),

    h2("Les pages à prévoir sur un site de couvreur"),
    p("Google affiche une page précise quand la recherche est précise. Une page unique « Nos services » a peu de chances de ressortir sur « réparation fuite toiture » suivi du nom d’une ville. Prévoyez une page par type de travaux que vous voulez vraiment vendre."),
    tableau(["Page", "À quelle recherche elle répond", "Ce qu’elle doit contenir"], [
        ["Fuite et urgence", "Réparation fuite toiture, bâchage", "Délai d’intervention honnête, premiers gestes, bouton d’appel"],
        ["Réfection de toiture", "Refaire sa toiture, prix au m²", "Étapes, matériaux, photos, ce qui fait varier le devis"],
        ["Zinguerie", "Gouttière, chéneau, solin", "Matériaux, exemples, entretien"],
        ["Entretien et démoussage", "Nettoyage de toiture", "Méthode employée, fréquence, ce que vous refusez de faire"],
        ["Zone d’intervention", "Couvreur suivi d’un nom de ville", "Communes desservies et chantiers réalisés sur place"],
    ], "Une structure de site adaptée à une entreprise de couverture"),
    p("Pour l’idée générale, nos " + lien("/pages-indispensables-site-vitrine/", "dix pages indispensables d’un site vitrine") + " restent valables. Pour voir cette logique appliquée au bâtiment, l’étude de cas de " + lien("/realisations/novexia-construction/", "Novexia Construction") + " montre un site avec une page par métier, dont la charpente, et des pages par ville. Dans l’industrie, celui de " + lien("/realisations/normande-disolation/", "Normande d’Isolation") + " garde un bouton de devis visible en permanence."),

    h3("Faut il créer une page par ville ?"),
    p("Seulement si vous avez quelque chose de vrai à y dire : des chantiers réalisés sur place, un type de toiture local, un délai d’intervention. Vingt pages identiques où seul le nom de la ville change n’aident ni le client ni votre référencement."),

    h2("Être trouvé sur Google et recommandé par ChatGPT"),
    p("Pour les recherches locales, Google s’appuie surtout sur trois critères : la pertinence, la distance et la popularité. Votre site travaille avec votre fiche d’établissement : mêmes coordonnées partout, bonne catégorie, photos récentes et avis réguliers. Notre guide sur la " + lien("/fiche-google-business-profile/", "fiche Google Business Profile") + " détaille chaque réglage, et celui sur le " + lien("/referencement-local-google/", "référencement local") + " donne un plan d’action."),
    p("Les clients interrogent aussi les assistants comme ChatGPT. Une étude publiée par le Journal du Net en décembre 2026 a posé à quatre assistants les questions d’un particulier cherchant un couvreur, un plombier ou un garagiste. Parmi les entreprises étudiées, 27 % de celles qui ont un site étaient recommandées, contre 10 % de celles qui n’en ont pas. L’auteur précise qu’il s’agit d’une corrélation et non d’une preuve, mais le message est clair : un assistant recommande plus facilement une entreprise qu’il peut décrire sans se tromper."),

    h2("Combien coûte un site internet de couvreur ?"),
    p("Chez Aurea Media, un site vitrine sur mesure pour un couvreur démarre à 1 000 € HT. Le prix évolue avec le nombre de pages de travaux et de zones, la rédaction des textes et la reprise d’un ancien site. S’ajoutent chaque année le nom de domaine et l’hébergement. Le détail se trouve sur notre page " + lien("/tarifs/", "tarifs") + " et dans notre guide sur le " + lien("/prix-site-vitrine/", "prix d’un site vitrine") + "."),
    p("Pour savoir si l’investissement a du sens, faites le calcul avec vos propres chiffres : combien vous rapporte une réfection de toiture, une fois les matériaux et la main d’œuvre payés ? Selon vos marges, un seul chantier gagné grâce au site peut suffire à le rembourser."),

    h2("Les erreurs qui font fuir vos clients"),
    liste([
        "Un site lent sur mobile, alors que le client a de l’eau dans son salon.",
        "Une promesse « intervention en 30 minutes » que vous ne pouvez pas tenir.",
        "Un formulaire de douze champs : le nom, le téléphone, la commune et une photo suffisent.",
        "Un abonnement qui vous prive de votre site le jour où vous arrêtez de payer.",
        "Aucune mention légale ni numéro SIRET, ce qui éveille aussitôt la méfiance.",
    ]),
    p("Retrouvez notre approche complète sur la page " + lien("/site-internet-artisan-btp/", "site internet pour artisan et entreprise du BTP") + "."),

    h2("Questions fréquentes"),
    faq("Un couvreur a t il vraiment besoin d’un site s’il a déjà une page Facebook ?", "Les deux se complètent. Facebook montre votre actualité à ceux qui vous connaissent déjà. Un site permet d’apparaître sur Google quand quelqu’un cherche un couvreur dans votre ville sans connaître votre nom, et il vous appartient."),
    faq("Combien de temps faut il pour créer le site d’un couvreur ?", "Quatre semaines environ : la structure et la maquette, le développement et l’intégration des contenus, puis les tests et la mise en ligne. Le délai dépend surtout de vos photos et des informations sur vos travaux."),
    faq("Je n’ai pas de photos de mes chantiers, est ce bloquant ?", "Non. Le site peut démarrer avec deux ou trois chantiers photographiés au téléphone. Vous ajoutez ensuite les suivants vous même, en quelques minutes, depuis votre mobile."),
    faq("Mon site sera t il premier sur Google ?", "Personne ne peut le garantir, et il faut se méfier de ceux qui le promettent. Un site rapide, des pages précises, une fiche Google complète et des avis réguliers vous donnent les meilleures chances de progresser dans votre zone."),

    appel("Vous êtes couvreur et vous voulez voir ce que donnerait votre site ?", "Échange sans engagement et devis détaillé sous 24 h.", "Demander ma maquette"),

    sources([
        ("Garantie décennale des constructeurs, entreprendre.service-public.gouv.fr", "https://entreprendre.service-public.gouv.fr/vosdroits/F32258"),
        ("Améliorer son classement local, aide Google", "https://support.google.com/business/answer/7091?hl=fr"),
        ("ChatGPT recommande 40 artisans par ville, Journal du Net, 7 décembre 2026", "https://www.journaldunet.com/seo/1559877-chatgpt-recommande-40-artisans-par-ville-et-presque-jamais-le-meme/"),
    ]),
)
