# Plan d'action SEO : aurea-media.fr

Mis à jour le 1er décembre 2026, d'après l'audit du même jour (`FULL-AUDIT-REPORT.md`, détail par page dans `findings/pages.md`).

## Critique (cette semaine)

| Action | Où | Temps |
|---|---|---|
| Supprimer la redirection /refonte-identite-visuelle/ vers /refonte-site-internet/ avant la publication programmée du 8 décembre | Rank Math → Redirections | 2 min |
| Vider le cache du sitemap (désactiver puis réactiver le sitemap, ou vider le cache WP-Optimize), vérifier que /site-internet-mairie-obligations/ apparaît dans post-sitemap.xml, puis renvoyer sitemap_index.xml | Rank Math → Plan du site ; Search Console → Sitemaps | 5 min |
| Corriger durablement : vider le cache du sitemap à chaque publication programmée (réglage Rank Math ou petit ajout dans le thème) | Thème Aurea | 30 min |

## Haute (dans les 7 jours)

| Action | Où | Temps |
|---|---|---|
| Demander l'indexation, environ 10 par jour, dans cet ordre : /refonte-site-internet/, /agence/, /site-internet-architecte/, /motion-design/, /maquettes-presentation/, /en/website-design/, /site-internet-mairie-obligations/, puis les 4 études de cas à l'ancien noindex (Massy, Villa Moniris, TCM Grand Est, Centre Franco Iranien) | Search Console → Inspection de l'URL | 15 min par jour pendant 3 jours |
| Relier chaque étude de cas depuis sa page secteur (avocat vers Me Paoli, artisan BTP vers Novexia et Normande d'Isolation, coach vers Enzym et Sultan Conseil, collectivités vers Massy et INAS, restaurant ou hôtellerie vers Villa Moniris et Duchentyls) | Pages secteurs | 1 h |
| Lien de l'accueil vers /agence-web-hauts-de-seine/ avec l'ancre « agence web Hauts de Seine » | Accueil | 5 min |
| Mettre à jour le lien de réservation de la fiche Google vers /contact/ | Google Business Profile | 2 min |
| Enrichir /logo-identite-visuelle/ jusqu'à environ 1 300 mots : processus, 2 études de cas d'identité, FAQ, prix indicatifs | Page | 2 h |

## Moyenne (dans le mois)

| Action | Où |
|---|---|
| H1 descriptifs pour les 22 études de cas, sur le modèle « Dual Tech : site internet de salon professionnel » | Rank Math ou modèle du thème |
| H1 avec mot clé : /agence/ « Aurea Media, agence web indépendante à Paris » ; /realisations/ « Nos réalisations : sites vitrines et e-commerce » ; /site-internet-architecte/ « Création de site internet pour architecte » | Pages |
| Raccourcir sous 60 caractères les Title de Novexia, Normande d'Isolation, Sunrock et /referencement-local-google/ | Rank Math |
| Enrichir /en/web-design-agency-paris/ (117 impressions en 28 jours en position 67) : références parisiennes, FAQ, environ 1 400 mots | Page |
| Ajouter une section hôtels à /site-internet-restaurant/ (requête « site internet hotel restaurant ») | Page |
| Vérifier que le cache de page WP-Optimize sert les visiteurs et activer le préchargement (temps de réponse serveur proche de 1 s) | WP-Optimize |
| Alléger l'accueil (856 Ko, 40 requêtes) : charger les captures de réalisations plus bas dans la page uniquement au défilement | Thème |

## Autorité et liens entrants (en continu, c'est le levier principal)

| Action | Objectif |
|---|---|
| Demander un lien « site réalisé par Aurea Media » en pied de page aux clients satisfaits (Dual Tech, Confiserie Schiesser, Havel Trading, INAS…) | 5 à 10 liens thématiques |
| Annuaires locaux de qualité : CCI Paris Île de France, annuaire des entreprises du 92, Pages Jaunes, Malt, Sortlist, Codeur | Cohérence NAP et premiers liens |
| Une étude de cas collectivités publiée chez le client (Massy) ou dans un média local | Lien d'autorité sur la thématique collectivités |
| Partager chaque article sur LinkedIn dès l'accès à la page Aurea Media | Signaux et premiers visiteurs |

## Suivi

- Mi-décembre : relancer `python3 aurea-media/seo/gsc.py` (pages et inspection) pour contrôler l'indexation.
- Mi-janvier : refaire le point sur les impressions des articles et des pages qui reçoivent les redirections.
