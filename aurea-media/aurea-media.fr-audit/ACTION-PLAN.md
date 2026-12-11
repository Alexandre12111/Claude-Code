# Plan d'action SEO : aurea-media.fr

Mis à jour le 1er décembre 2026, d'après l'audit du même jour (`FULL-AUDIT-REPORT.md`, détail par page dans `findings/pages.md`). Journal des modifications faites sur le site : `CORRECTIONS-2026-12-01.md`.

## Fait le 1er décembre (en ligne)

- Liens vers 22 études de cas depuis les 7 pages secteurs, avec des ancres descriptives (avant : 2 à 10 liens reçus par étude de cas).
- H1 de /agence/ (« Aurea Media, agence web indépendante à Paris ») et de /site-internet-architecte/ (« Un site internet d'architecte… »).
- Accueil : liens « agence web à Paris » et « agence web dans les Hauts de Seine » dans la présentation du fondateur.
- /logo-identite-visuelle/ enrichie de 916 à environ 1 400 mots : création ou refonte d'identité, ce qui fait varier le prix, liens vers les services, 3 questions fréquentes de plus.
- /site-internet-restaurant/ : questions sur les sites d'hôtel et la version anglaise.
- /en/web-design-agency-paris/ : 3 questions fréquentes (prix, délai, clients anglophones).
- Title de /referencement-local-google/ ramené à 56 caractères.
- Fichiers modèles du thème (`wordpress/aurea/contenu/`) mis à jour à l'identique, pour qu'une réinstallation des pages n'efface rien.

## À faire par Alexandre

| Priorité | Action | Où | Temps |
|---|---|---|---|
| Critique | Coller l'extrait `wordpress/extras/snippet-seo-2026-12.php` dans Code Snippets (le thème complet de 18 Mo est trop lourd à télécharger ; le thème 3.2.3 reste à installer plus tard, l'extrait se désactive alors tout seul) : sitemap à jour à chaque publication, sous titre descriptif dans le H1 des études de cas, H1 de /realisations/ avec « réalisations », champs Rank Math des études de cas ouverts à l'intégration Claude | Apparence → Thèmes → Ajouter → Téléverser, puis « Remplacer le thème actif » | 3 min |
| Critique | Après l'installation, vérifier que /site-internet-mairie-obligations/ apparaît dans https://aurea-media.fr/post-sitemap.xml, puis renvoyer sitemap_index.xml | Search Console → Sitemaps | 2 min |
| Haute | Demander l'indexation des pages listées ci dessous (environ 10 par jour) | Search Console → Inspection de l'URL → Demander une indexation | 15 min par jour, 3 jours |
| Haute | Remplacer le lien de réservation de la fiche Google par https://aurea-media.fr/contact/ | Google Business Profile | 2 min |
| Moyenne | Vérifier que le préchargement du cache de WP-Optimize est actif (temps de réponse serveur proche de 1 s) | WP-Optimize → Cache | 5 min |
| Contrôle | Le 8 décembre, ouvrir /refonte-identite-visuelle/ : l'article doit s'afficher (la redirection actuelle s'efface toute seule) | Navigateur | 1 min |

### Pages à faire indexer, dans l'ordre

Jour 1 : /refonte-site-internet/, /agence/, /site-internet-mairie-obligations/, /site-internet-architecte/, /motion-design/, /maquettes-presentation/, /en/website-design/, /realisations/changer-dair-a-massy/, /realisations/villa-moniris/, /realisations/tcm-grand-est/

Jour 2 : /realisations/centre-franco-iranien/, /realisations/enzym/, /realisations/sunrock/, /realisations/inas/, /realisations/eddy-bilou/, /realisations/groupe-verisol/, /realisations/maitre-laurence-paoli/, /realisations/normande-disolation/, /realisations/sultan-conseil-leviers/, /realisations/barber-korner/

Jour 3 : /realisations/affaire-tayeb-benabderrahmane/, /realisations/cercle-la-raison/, /realisations/portugal-expert-properties/, /realisations/domaine-duchentyls/, /logo-identite-visuelle/ (contenu enrichi)

/mentions-legales/ et /en/site-map/ n'ont pas besoin d'être indexées.

## Après l'installation du thème 3.2.3 (je m'en charge)

- Raccourcir sous 60 caractères les Title des études de cas Novexia, Normande d'Isolation et Sunrock.
- Contrôler le H1 des études de cas et le sitemap.

## Autorité et liens entrants (en continu, c'est le levier principal)

| Action | Objectif |
|---|---|
| Demander un lien « site réalisé par Aurea Media » en pied de page aux clients satisfaits (Dual Tech, Confiserie Schiesser, Havel Trading, INAS…) | 5 à 10 liens thématiques |
| Annuaires locaux de qualité : CCI Paris Île de France, annuaire des entreprises du 92, Pages Jaunes, Malt, Sortlist, Codeur | Cohérence NAP et premiers liens |
| Une étude de cas collectivités publiée chez le client (Massy) ou dans un média local | Lien d'autorité sur la thématique collectivités |
| Partager chaque article sur LinkedIn dès l'accès à la page Aurea Media | Signaux et premiers visiteurs |

## Suivi

- Plan détaillé du 11 décembre : `PLAN-SEO-2026-12-11.md` (analyse par expressions régulières, phases, indicateurs).
- Mi-décembre : relancer `python3 aurea-media/seo/gsc.py` (pages et inspection) pour contrôler l'indexation.
- Mi-janvier : refaire le point sur les impressions des articles et des pages qui reçoivent les redirections.
