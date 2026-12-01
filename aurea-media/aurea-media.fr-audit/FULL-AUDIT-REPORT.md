# Audit SEO complet : aurea-media.fr

Date : 1er décembre 2026 (cinquième passage) · 79 pages du sitemap explorées · première analyse avec accès direct à la Search Console (performances sur 90 jours et inspection d'URL page par page).

Détail page par page : `findings/pages.md`. Plan d'action : `ACTION-PLAN.md`.

## Score de santé SEO : 85/100

| Catégorie | Poids | 17 nov. | 1er déc. | Commentaire |
|---|---|---|---|---|
| SEO technique | 22 % | 93 | 78 | 25 pages sur 79 non indexées, sitemap des articles figé |
| Contenu et E-E-A-T | 23 % | 85 | 85 | Contenus solides, articles encore sans visibilité |
| SEO on-page | 20 % | 94 | 90 | H1 sans mot clé sur les études de cas et quelques pages clés |
| Données structurées | 10 % | 88 | 88 | Complètes et cohérentes |
| Performance | 10 % | 94 | 86 | Mesure locale (quota PageSpeed épuisé), temps de réponse serveur élevé |
| Moteurs de réponse IA | 10 % | 88 | 88 | robots.txt et llms.txt en place |
| Images | 5 % | 94 | 92 | Dimensions et formats WebP partout |

La baisse ne vient pas d'une dégradation du site : la Search Console montre pour la première fois ce que l'exploration seule ne voyait pas, c'est à dire l'état réel d'indexation chez Google.

## Synthèse

**Type d'activité détecté** : agence web locale (Paris, Hauts de Seine) avec service à distance, offre B2B, version anglaise.

**Ce qui va bien.** Le socle on-page est très propre sur les 79 pages : Title et meta uniques et aux bonnes longueurs, un seul H1, canonical autoréférentes, données structurées complètes, aucune page orpheline, aucune erreur 404 dans le sitemap, 32 anciennes adresses toutes redirigées en 301 vers la bonne page, CLS à 0, pas de débordement sur mobile.

**Le vrai problème : Google n'indexe qu'une partie du site et ne lui fait pas encore confiance.** Sur 79 pages, 54 sont indexées. Les 10 articles du blog, pourtant indexés et longs de 1 700 à 1 950 mots, n'ont reçu presque aucune impression en 90 jours. Ce n'est pas un défaut d'optimisation : c'est le signe d'un domaine jeune avec peu d'autorité (peu de liens entrants), que Google explore avec parcimonie.

### Les 5 problèmes principaux

1. **25 pages non indexées** (haute) : 15 « découvertes, non indexées », 5 « inconnues de Google » (dont /site-internet-architecte/, /motion-design/, /maquettes-presentation/), 4 études de cas encore vues avec l'ancien noindex du 25 octobre, et /refonte-site-internet/ « explorée, non indexée » depuis le 26 août.
2. **Sitemap des articles figé au 25 novembre** (haute) : l'article publié ce matin (/site-internet-mairie-obligations/) est en ligne mais absent de post-sitemap.xml. Le cache du sitemap Rank Math n'est pas vidé quand un article programmé se publie.
3. **Redirection de /refonte-identite-visuelle/** (vérifiée, sans conséquence) : c'est la redirection automatique de WordPress vers une ancienne adresse de page (« X-Redirect-By: WordPress »). Elle ne joue que tant que l'adresse est vide et s'efface d'elle-même quand l'article programmé le 8 décembre sera publié.
4. **Études de cas peu reliées** (moyenne) : 18 des 22 études de cas reçoivent entre 2 et 10 liens internes, contre 57 pour les pages services. Ce sont elles qui ne sont pas indexées.
5. **Pas de liens entrants** (moyenne à haute) : la plupart des pages se classent entre la position 40 et 90. Le contenu est là, il manque l'autorité.

### Les 5 actions rapides

1. Vider le cache du sitemap et le renvoyer dans la Search Console (5 minutes).
2. Vérifier le 8 décembre que /refonte-identite-visuelle/ affiche bien le nouvel article (1 minute).
3. Demander l'indexation des 10 pages prioritaires dans la Search Console (10 minutes, quota d'environ 10 par jour).
4. Mettre à jour le lien de réservation de la fiche Google vers /contact/ au lieu de /contact-agence/ (2 minutes).
5. Ajouter « agence web Hauts de Seine » comme ancre d'un lien de l'accueil vers la page dédiée (5 minutes).

## SEO technique (78/100)

**Explorabilité.** robots.txt correct (wp-admin bloqué, sitemap déclaré, robots IA autorisés). Deux blocs « User-agent: * » séparés : Google les fusionne, sans conséquence, mais un seul bloc serait plus propre.

**Indexation (Search Console, inspection des 79 URL).**

| État | Pages | Lesquelles |
|---|---|---|
| Indexée | 54 | Accueil, services, secteurs, articles, 4 études de cas, presque toute la version anglaise |
| Découverte, non indexée | 15 | /agence/, /mentions-legales/, /en/website-design/, /en/site-map/, 11 études de cas |
| Inconnue de Google | 5 | /site-internet-architecte/, /motion-design/, /maquettes-presentation/, /realisations/enzym/, /realisations/sunrock/ |
| Ancien noindex en mémoire | 4 | Études de cas Massy, Villa Moniris, TCM Grand Est, Centre Franco Iranien (dernière visite le 25 octobre) |
| Explorée, non indexée | 1 | /refonte-site-internet/ (dernière visite le 26 août) |

« Découverte, non indexée » signifie que Google connaît l'adresse mais n'a pas jugé utile de l'explorer : c'est un signal de budget d'exploration limité, typique d'un site récent avec peu d'autorité.

**Redirections.** Les 32 anciennes adresses qui reçoivent encore des impressions redirigent toutes en 301 vers une page cohérente. Google affiche encore les anciennes adresses pour une partie des requêtes (par exemple 198 impressions en 28 jours sur l'ancienne page collectivités Boulogne) : le transfert est en cours et prend en général 4 à 8 semaines.

**Sécurité.** HTTPS, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy et Permissions-Policy présents.

**Hreflang.** Paires FR/EN correctes avec x-default sur 44 pages ; les 35 autres n'ont pas d'équivalent anglais (articles, études de cas, collectivités), ce qui est normal.

## Contenu et E-E-A-T (85/100)

- Pages services et secteurs de 1 000 à 2 100 mots, articles de 1 700 à 1 950 mots avec sources, études de cas de 1 100 à 1 600 mots : aucune page mince hors pages légales.
- Signaux de confiance visibles dès l'accueil (4,9/5 sur 42 avis Google, 45 sites livrés, fondateur nommé).
- Les articles sont indexés mais quasi invisibles (0 à 35 impressions en 90 jours) : ils ont besoin de temps et de liens entrants, pas de réécriture.
- /logo-identite-visuelle/ (916 mots) reçoit la demande la plus forte du site (environ 640 impressions en 90 jours via les anciennes adresses identité visuelle) : c'est la page à enrichir en priorité.

## SEO on-page (90/100)

- Title : 75 pages entre 42 et 60 caractères ; 4 dépassent légèrement (61 ou 62 : Novexia, Normande d'Isolation, Sunrock, référencement local).
- Meta descriptions : toutes entre 135 et 161 caractères, uniques.
- H1 : un seul par page partout. Les H1 des 22 études de cas se limitent au nom du client, et ceux de /agence/, /realisations/ et /site-internet-architecte/ ne contiennent pas le mot clé. Le Title compense en partie, mais le H1 reste un signal fort.
- Maillage : services et secteurs reçoivent 57 liens internes (menu et pied de page), études de cas et articles seulement 2 à 12.

## Données structurées (88/100)

ProfessionalService, Person, PostalAddress, BreadcrumbList sur tout le site ; BlogPosting sur les articles ; CreativeWork sur les études de cas ; AboutPage, ContactPage, CollectionPage là où il faut. Opportunité : ajouter VideoObject quand les vidéos des épisodes seront intégrées aux pages.

## Performance (86/100)

Mesure locale avec émulation iPhone 13, CPU ralenti 4 fois et réseau 4G lente (le quota PageSpeed de Google était épuisé) :

| Page | LCP | CLS | Temps de réponse serveur | Poids |
|---|---|---|---|---|
| Accueil | 2,9 s | 0 | 1,19 s | 856 Ko, 40 requêtes |
| /site-internet-collectivites/ | 2,2 s | 0 | 1,10 s | 221 Ko |
| /prix-site-vitrine/ | 1,9 s | 0 | 0,88 s | 278 Ko |
| /creation-site-vitrine/ | 1,9 s | 0 | 0,90 s | 631 Ko |
| /realisations/dual-tech/ | 3,1 s | 0 | 0,91 s | 224 Ko |

Le temps de réponse serveur pèse sur toutes les pages : vérifier que le cache de page WP-Optimize sert bien les visiteurs (préchargement du cache activé). Pas de données terrain CrUX : le site n'a pas encore assez de trafic Chrome.

## Images (92/100)

WebP, dimensions et lazy loading partout. Une capture (novexia.webp) est répétée sur toutes les pages avec un texte alternatif vide : acceptable si elle est décorative, sinon lui donner un ALT descriptif. Attribut loading en double sur certaines balises img (sans effet, à nettoyer dans le thème).

## Moteurs de réponse IA (88/100)

OAI-SearchBot, Claude-SearchBot et PerplexityBot autorisés, llms.txt en ligne, blocs « En bref » citables sur les pages clés. Voir `GEO-ANALYSIS.md` pour le détail.

## Limites

- Performance mesurée en laboratoire local, pas de PageSpeed ni de CrUX ce jour.
- Pas de profil de liens entrants (aucune API Moz ou Bing configurée).
- Les impressions des articles et des nouvelles pages sont encore trop faibles pour juger leur potentiel : refaire le point mi-janvier.
