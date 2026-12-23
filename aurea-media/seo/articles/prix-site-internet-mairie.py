"""Article « Prix d'un site internet de mairie » (brouillon, plan SEO du 11 décembre 2026, pilier collectivités)."""
from blocs import *

BO = "https://www.boamp.fr/telechargements/FILES/PDF/"
ext = lambda u, t: f'<a href="{u}" target="_blank" rel="noopener">{t}</a>'

ARTICLE = {
    "slug": "prix-site-internet-mairie",
    "title": "Prix d’un site internet de mairie : combien prévoir en 2026 ?",
    "rank_math_title": "Prix d’un site internet de mairie : le budget en 2026",
    "rank_math_description": "Prix d’un site internet de mairie : ce qui fait varier le budget, coûts annuels, accessibilité RGAA et règles d’achat public en 2026. Devis détaillé sous 24h.",
    "rank_math_focus_keyword": "prix site internet mairie,coût site internet commune,budget site mairie,site internet collectivité prix",
    "excerpt": "Création, accessibilité RGAA, hébergement, maintenance, achat public : tout ce qui compose le prix du site internet d’une mairie, pour bâtir un budget juste.",
    "categories": [76],
}

ARTICLE["content"] = assembler(
    intro("Le prix d’un site internet de mairie dépend moins de la taille de la commune que de trois choses : le nombre de rubriques et de démarches à proposer, le niveau d’accessibilité à atteindre et la part du travail que les agents feront eux mêmes après la mise en ligne. Ce guide détaille chaque poste de dépense, les coûts annuels à prévoir et la façon de comparer les devis, pour que le budget voté corresponde vraiment au besoin."),

    en_bref("En bref : combien coûte le site internet d’une mairie ?",
            "Chez Aurea Media, un site sur mesure pour une collectivité démarre à 1 000 € HT pour un site simple, puis le devis évolue avec le nombre de pages types, les fonctionnalités (agenda, actualités, annuaire des associations, formulaires de démarches) et la reprise des contenus de l’ancien site. L’audit d’accessibilité RGAA et la déclaration d’accessibilité sont chiffrés à part, car leur volume dépend de l’échantillon de pages à contrôler.",
            "Aux coûts de création s’ajoutent chaque année le nom de domaine, l’hébergement et, si la commune le souhaite, un contrat de maintenance. La plupart des sites de communes restent sous le seuil de 60 000 € HT en dessous duquel un marché de services peut être passé sans publicité ni mise en concurrence préalables depuis le 1er avril 2026."),

    h2("Cinq marchés publics réels pour situer votre budget"),
    p("Les marchés publics sont consultables par tous. Voici cinq exemples relevés au Bulletin officiel des annonces des marchés publics (BOAMP) entre janvier 2025 et octobre 2026. Ils n’ont pas été réalisés par Aurea Media : ils servent à situer un budget."),
    tableau(["Ville", "Ce que couvre le marché", "Montant HT publié"], [
        ["Mantes la Ville (78)", "Refonte, hébergement et maintenance du site", ext(BO + "2025/01/25-6751.pdf", "22 815 €")],
        ["Pontoise (95)", "Refonte du site seule (lot 1)", ext(BO + "2026/06/26-54948.pdf", "33 096 €")],
        ["Poitiers (86)", "Refonte, hébergement et maintenance au forfait, évolutions à la commande, sur 6 ans", ext(BO + "2026/08/26-82331.pdf", "71 456 € au forfait, plus 70 000 € de commandes au maximum")],
        ["Asnières sur Seine (92)", "Maintenance et développement du site existant (lot 1)", ext(BO + "2026/10/26-95227.pdf", "69 725 € au maximum")],
        ["Neuilly sur Seine (92)", "Maintenance du site de la ville et de ses sites annexes", ext(BO + "2025/07/25-75660.pdf", "232 400 € au maximum")],
    ], "Montants issus des avis d’attribution publiés au BOAMP, arrondis à l’euro"),
    p("Deux précautions pour lire ces chiffres. Un « maximum » est un plafond de commandes, pas une dépense certaine. Et le BOAMP montre surtout les gros marchés : une petite commune qui achète son site sous le seuil de publicité n’y apparaît généralement pas, et son budget peut être bien plus bas."),
    p("Ces exemples montrent surtout une chose : la refonte n’est qu’une partie de la dépense. À Asnières et à Neuilly, le marché porte uniquement sur la vie du site après sa mise en ligne."),

    h2("Ce qui fait varier le prix d’un site de mairie"),
    p("Deux communes de même taille peuvent recevoir des devis très différents. L’écart vient presque toujours des cinq postes suivants, qu’il faut décrire précisément dans la demande de devis."),
    tableau(["Poste", "Ce qui le fait monter", "Comment le maîtriser"], [
        ["Architecture et pages types", "Beaucoup de gabarits différents (accueil, actualité, démarche, équipement, élu, conseil municipal)", "Limiter à 6 à 8 pages types réutilisables"],
        ["Fonctionnalités", "Agenda filtrable, carte interactive, annuaire, réservation de salles, formulaires", "Garder l’essentiel au lancement, ajouter le reste par étapes"],
        ["Reprise des contenus", "Des centaines de pages et de documents PDF à trier et à rendre accessibles", "Faire l’inventaire avant de consulter et supprimer ce qui n’est plus lu"],
        ["Accessibilité RGAA", "Un audit sur un large échantillon, beaucoup de documents à corriger", "Des gabarits accessibles dès la conception, et des agents formés"],
        ["Identité visuelle", "Création ou refonte du logo et de la charte", "Réutiliser la charte existante si elle est récente"],
    ], "Les postes qui expliquent l’essentiel des écarts de prix"),

    h3("Les pages types, le vrai moteur du budget"),
    p("Un site de commune contient souvent des centaines de pages, mais elles reposent sur un petit nombre de modèles : une actualité ressemble à une autre actualité, une fiche équipement à une autre fiche équipement. Le coût de création dépend surtout du nombre de modèles à concevoir, pas du nombre de pages publiées ensuite par les agents. C’est pour cette raison qu’il vaut mieux décrire les types de contenus que donner un nombre de pages."),

    h3("La reprise de l’existant, souvent sous estimée"),
    p("Reprendre l’ancien site prend du temps : trier ce qui est encore consulté, réécrire les pages obsolètes, rendre les PDF accessibles ou les transformer en pages, et rediriger les anciennes adresses pour ne pas perdre le référencement. Une commune qui fait ce tri en interne, avant la consultation, réduit nettement le devis. La méthode est détaillée dans notre guide " + lien("/site-internet-mairie-obligations/", "sur les obligations du site internet de mairie") + "."),

    h2("Les coûts annuels à inscrire au budget"),
    p("Le prix de création n’est qu’une partie du coût total. Pour comparer deux offres, il faut regarder le coût sur trois à cinq ans, c’est à dire la création plus les frais récurrents."),
    tableau(["Frais récurrent", "À quoi il sert", "Bon réflexe"], [
        ["Nom de domaine", "L’adresse du site (par exemple ma-commune.fr)", "Le déposer au nom de la commune, jamais du prestataire"],
        ["Hébergement", "Le serveur qui fait fonctionner le site, avec sauvegardes et certificat HTTPS", "Exiger un hébergement en France ou dans l’Union européenne"],
        ["Maintenance", "Mises à jour de sécurité, sauvegardes, petites évolutions", "Contrat optionnel, résiliable, avec un périmètre écrit"],
        ["Suivi de l’accessibilité", "Mise à jour de la déclaration et du plan d’action annuel", "Le prévoir dès le départ dans le planning"],
    ], "Les frais récurrents d’un site de commune"),
    p("Méfiez vous des offres très basses accompagnées d’un abonnement mensuel élevé et d’un engagement long : sur cinq ans, elles coûtent souvent plus cher qu’un site sur mesure dont la commune est propriétaire. Chez Aurea Media, il n’y a aucun abonnement imposé : le site, les contenus et les accès appartiennent à la collectivité."),

    h2("La maintenance d’un site internet de mairie : que prévoir ?"),
    p("Un site de commune évolue toute l’année : nouvelles démarches, élus, équipements, documents. La maintenance recouvre en réalité trois besoins différents, qu’il vaut mieux séparer dans le contrat."),
    tableau(["Besoin", "Ce qu’il comprend", "Fréquence conseillée"], [
        ["Sécurité", "Mises à jour du site et des extensions, sauvegardes, surveillance", "Chaque mois, sans attendre pour une faille critique"],
        ["Assistance", "Réponse aux agents, petites corrections, aide à la publication", "À la demande, avec un délai de réponse écrit"],
        ["Évolution", "Nouvelle rubrique, nouveau formulaire, amélioration de l’accessibilité", "Au devis ou avec un forfait d’heures"],
    ], "Les trois volets de la maintenance d’un site de mairie"),
    p("Avant de signer, vérifiez quatre points : le délai d’intervention en cas de panne, l’endroit où sont stockées les sauvegardes, le sort des heures non utilisées et les conditions de sortie du contrat. Ce dernier point n’a rien de théorique : à Asnières sur Seine, l’" + ext(BO + "2026/10/26-95227.pdf", "avis de marché") + " explique que le prestataire du site a été placé en liquidation judiciaire en 2025, et que la ville a dû lancer une consultation en urgence. Pour le détail des prestations, consultez notre guide sur le " + lien("/prix-maintenance-site-wordpress/", "prix de la maintenance d’un site WordPress") + "."),

    h2("Le coût de l’accessibilité RGAA"),
    p("Le site d’une collectivité doit respecter le référentiel général d’amélioration de l’accessibilité (RGAA), afficher son niveau de conformité et publier une déclaration d’accessibilité. Ce travail a un coût, mais il est bien plus faible quand l’accessibilité est prise en compte dès les maquettes que lorsqu’on corrige un site terminé."),
    liste([
        "<strong>Conception accessible</strong> : contrastes, navigation au clavier, titres hiérarchisés, formulaires étiquetés. Inclus dans un site bien conçu.",
        "<strong>Audit de conformité</strong> sur un échantillon de pages représentatif, qui sert à établir la déclaration. Chiffré selon le nombre de pages.",
        "<strong>Documents</strong> : chaque PDF publié doit lui aussi être accessible. C’est souvent le poste le plus lourd pour une mairie qui publie beaucoup.",
        "<strong>Formation des agents</strong> : un contenu mal saisi (image sans alternative, tableau en image) fait perdre la conformité gagnée au lancement.",
    ]),
    p("Le non respect de ces obligations peut coûter cher : depuis l’ordonnance du 6 septembre 2023, l’Arcom peut, après mise en demeure, prononcer une sanction allant jusqu’à 50 000 €. Notre " + lien("/check-list-rgaa-site-mairie/", "check list RGAA pour le site d’une mairie") + " reprend les points à contrôler."),

    h2("Acheter le site en respectant les règles de la commande publique"),
    p("Depuis le 1er avril 2026, un marché de fournitures ou de services d’un montant inférieur à 60 000 € HT peut être conclu sans publicité ni mise en concurrence préalables. L’acheteur doit toutefois choisir une offre pertinente, bien utiliser les deniers publics et ne pas contracter systématiquement avec le même prestataire lorsque plusieurs offres peuvent répondre au besoin. Votre service achats reste seul juge de la procédure adaptée."),
    p("En pratique, beaucoup de communes demandent deux ou trois devis pour comparer. Pour que la comparaison soit juste, envoyez à chaque prestataire le même cahier des charges simple :"),
    liste([
        "la liste des rubriques et des démarches à proposer aux habitants ;",
        "les types de contenus publiés et le nombre d’agents qui publieront ;",
        "le volume approximatif de pages et de documents à reprendre ;",
        "le niveau d’accessibilité attendu et qui réalise l’audit ;",
        "la date de mise en ligne souhaitée et les contraintes de calendrier (conseil municipal, période électorale) ;",
        "la propriété du site, du nom de domaine et des contenus.",
    ], ordonnee=True),

    h2("Comment lire et comparer les devis"),
    p("Un devis de site de mairie doit détailler chaque poste sur une ligne : conception, développement, reprise des contenus, accessibilité, formation, hébergement et maintenance. Un prix global sans détail rend la comparaison impossible et complique la justification du choix dans le dossier d’achat."),
    tableau(["Vérifier", "Pourquoi"], [
        ["Le nombre de pages types et de fonctionnalités", "C’est ce qui fixe le prix de création"],
        ["Qui réalise l’audit RGAA et la déclaration", "Un audit oublié devient une dépense imprévue"],
        ["La formation des agents et sa durée", "Sans formation, le site se dégrade en quelques mois"],
        ["Les redirections de l’ancien site", "Elles protègent le référencement et les liens partagés"],
        ["La propriété du site et du nom de domaine", "La commune doit pouvoir changer de prestataire librement"],
        ["Les coûts annuels sur trois à cinq ans", "Le vrai coût d’un site se mesure dans la durée"],
    ], "Les points à contrôler dans un devis de site de commune"),

    h2("Exemple de budget pour une petite commune"),
    p("Pour une commune qui veut un site clair avec actualités, agenda, démarches, présentation des élus et des services, sur une dizaine de pages types, le budget se construit ainsi : la création du site sur mesure, la reprise d’une sélection de contenus, l’audit d’accessibilité et la formation des agents, puis chaque année le nom de domaine, l’hébergement et la maintenance si elle est souscrite. Chaque ligne est chiffrée dans le devis, gratuit, envoyé sous 24 heures après un premier échange."),
    p("Pour voir comment nous travaillons avec les collectivités, consultez notre page " + lien("/site-internet-collectivites/", "agence web pour les collectivités et les mairies") + " et nos " + lien("/tarifs/", "tarifs") + ". Pour un exemple de site institutionnel riche en publications et en événements, lisez l’étude de cas de " + lien("/realisations/inas/", "l’INAS") + "."),

    h2("Questions fréquentes"),
    faq("Quel est le prix minimum d’un site de mairie ?", "Chez Aurea Media, un site sur mesure pour une collectivité démarre à 1 000 € HT pour un site simple. Le prix final dépend du nombre de pages types, des fonctionnalités, de la reprise des contenus et de l’audit d’accessibilité, chiffrés ligne par ligne dans le devis."),
    faq("Faut il passer un appel d’offres pour le site de la commune ?", "Pas forcément. Depuis le 1er avril 2026, un marché de services inférieur à 60 000 € HT peut être conclu sans publicité ni mise en concurrence préalables, sous réserve de choisir une offre pertinente et de bien utiliser les deniers publics. Votre service achats décide de la procédure."),
    faq("La maintenance est elle obligatoire ?", "Non. Elle est recommandée pour les mises à jour de sécurité et les sauvegardes, mais elle doit rester optionnelle, résiliable et décrite précisément. La commune reste propriétaire de son site dans tous les cas."),
    faq("L’audit d’accessibilité est il compris dans le prix ?", "La conception accessible est comprise. L’audit de conformité, qui sert à rédiger la déclaration d’accessibilité, est chiffré à part car son volume dépend de l’échantillon de pages à contrôler."),
    faq("Combien de temps faut il pour créer le site ?", "Pour une petite ou moyenne commune, comptez en général de quelques semaines à trois mois, selon le volume de contenus à reprendre et le calendrier de validation des élus."),

    appel("Vous préparez le budget du site de votre commune ?", "Rendez vous en mairie dans le 92 ou en visio, devis détaillé ligne par ligne sous 24 h."),

    sources([
        ("Décrets de simplification de la commande publique, Banque des Territoires", "https://www.banquedesterritoires.fr/commande-publique-les-decrets-de-simplification-sont-parus"),
        ("Accessibilité des sites des collectivités, collectivites-locales.gouv.fr", "https://www.collectivites-locales.gouv.fr/accessibilite"),
        ("Ordonnance du 6 septembre 2023 sur l’accessibilité des sites publics, vie-publique.fr", "https://www.vie-publique.fr/loi/290899-ordonnance-6-septembre-2023-accessibilite-sites-web-publics-renforcee"),
    ]),
)
