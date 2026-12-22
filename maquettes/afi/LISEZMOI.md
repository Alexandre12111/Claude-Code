# Maquette AFI · site complet (v13)

Maquette navigable du futur site d'AFI (Air Fluides Industrie), distributeur, installateur et mainteneur d'équipements d'air comprimé industriel : page d'accueil et 29 pages intérieures, dans un seul fichier HTML, avec écran d'ouverture animé et 18 simulateurs.

## Ce que change la version 13

* **Écran d'ouverture** construit sur le logo : l'air est aspiré dans la vague, la pression monte de 0 à 7 bar et remplit les lettres, puis le logo rejoint l'en-tête.
* **Passage d'une page à l'autre** par la vague du logo.
* **Une forme de marque unique**, tirée du logo : l'inclinaison des lettres (12,3°), la grande vague et le dégradé.
* **30 pages reprises une par une** : en-têtes, sommaires de page, cartes, fiches techniques, formulaires, pied de page.
* **18 simulateurs** : un par page produit et par page service, plus le catalogue, la location et l'article.
* **15 schémas animés** qui montrent le mécanisme de chaque technologie (vis, palettes, scroll, adsorption…).
* **Logo vectorisé**, photos détourées des machines, nouvelles photos d'en-tête et une photo par secteur d'activité.

Les demandes précédentes restent appliquées : même taille de titres, huit cartes produits égales, aucun quadrillage, aucun grain, aucune case qui apparaît une par une, pas de barre de recherche ni d'Espace client.

## Fichiers

| Fichier | Rôle |
|---|---|
| `maquette-site-afi.html` | Maquette autonome et navigable (30 pages, images intégrées) : s'ouvre d'un double clic, même sans connexion |
| `seo-pages.md` | Tableau généré des balises SEO de chaque page (title, meta, H1, mot-clé, Schema) à reprendre dans Rank Math |
| `src/template.html` | Enveloppe commune : écran d'ouverture, en-tête, méga-menus, pied de page |
| `src/css/01…08` | Styles : base et jetons, composants, en-tête et pied, accueil, pages, outils, ouverture et transitions, responsive |
| `src/js/01-ouverture.js` | Écran d'ouverture et passage d'une page à l'autre |
| `src/js/02-flux.js` | Filets d'air animés dans la courbe du logo ; ils s'effacent derrière les textes |
| `src/js/03-site.js` | Navigation, menus, formulaires, filtres, carte, repères, questions fréquentes |
| `src/js/04-outils.js` | Moteur et calculs des simulateurs |
| `src/js/05-principes.js` | Schémas animés des technologies |
| `src/pages/accueil.html` | Contenu de la page d'accueil |
| `src/composants.py` | Briques communes des pages intérieures |
| `src/outils.py` | Balisage des simulateurs (réglages, résultats, textes) |
| `src/pages_produits.py` | Catalogue et les huit pages gammes |
| `src/pages_services.py` | Vue d'ensemble des services, sept pages services et page Location |
| `src/pages_afi.py` | Qui sommes-nous, marques, réalisations, actualités et article, contact, pages légales, plan du site et 404 |
| `src/assets/` | Images WebP, logo vectoriel `logo-afi.svg` et carte SVG de la zone d'intervention |
| `src/polices/` | Saira, Barlow et JetBrains Mono (sous-ensemble latin), intégrées au fichier. Licence SIL Open Font 1.1, https://openfontlicense.org |
| `build.py` | Assemble la maquette autonome à partir des sources |

## Régénérer la maquette

```bash
python3 build.py
```

Le script assemble les pages, ajoute les espaces insécables de la typographie française et intègre chaque image une seule fois : les balises `<img>` reçoivent leur image quand leur page s'affiche, ce qui garde le fichier léger malgré les 30 pages. Il affiche ensuite un contrôle SEO page par page et vérifie les liens internes, les ancres, les images sans ALT et les identifiants en double. Il réécrit enfin `seo-pages.md`.

## Écran d'ouverture

* Durée : environ 3 secondes. Un clic, une touche ou un défilement l'accélère. Si la page tarde à charger, la pression attend avant de finir de monter.
* « Revoir l'ouverture », en bas de chaque page, la relance pendant la présentation.
* Ajouter `?intro=0` à l'adresse du fichier ouvre la maquette directement sur la page.
* Si le visiteur a demandé moins d'animations sur son appareil, le logo apparaît complet, puis s'efface en fondu.
* **Sur le site WordPress** : la jouer une seule fois par visite. Dans la maquette, elle se joue à chaque chargement pour pouvoir la montrer. Elle ne doit pas retarder l'affichage du contenu pour Google : le contenu est déjà dans la page, sous le voile.

## Navigation de la maquette

Chaque page a sa propre adresse (`#/produits/compresseurs-a-vis`, `#/contact`…) : les liens, le bouton Précédent du navigateur et les adresses copiées fonctionnent. À chaque changement de page, le titre de l'onglet et la meta description sont mis à jour, la rubrique active est soulignée dans le menu et le titre de la page reçoit le focus pour les lecteurs d'écran. Une adresse inconnue affiche la page 404. Sur le site WordPress, ces adresses deviendront de vraies URL : `/produits/compresseurs-a-vis/`, `/contact/`, etc.

## Plan du site

| Rubrique | Pages |
|---|---|
| Accueil | `/` |
| Produits | Catalogue `/produits`, puis une page par gamme : compresseurs à vis, sans huile, pistons et palettes, sécheurs, filtration, réservoirs, azote et oxygène, réseaux |
| Services | Vue d'ensemble `/services`, puis conseil et dimensionnement, audit énergétique, installation, maintenance, dépannage, modernisation, pièces détachées |
| Location | `/location-compresseur` : cas d'usage, simulateur, parc filtrable et formulaire de devis de location |
| AFI | Qui sommes-nous, marques, réalisations, actualités, article sur les fuites d'air comprimé, contact |
| Informations | Mentions légales, politique de confidentialité, gestion des cookies, plan du site, page 404 |

## Identité

* **Formes** : trois éléments du logo, et rien d'autre. L'inclinaison des lettres sert aux repères de titres, aux séparateurs, à la coupe des photos d'en-tête et au mur des marques. La grande vague sert à l'ouverture, au passage de page et aux filets d'air. Le dégradé bleu nuit vers bleu vif sert aux boutons, aux mots clés des titres et aux états actifs.
* **Panneaux** : les sections de couleur sont des plaques à grands arrondis posées sur le blanc. Deux sections à fond blanc ne se suivent jamais sur la page d'accueil.
* **Typographies** : Saira pour les titres (dessin carré inspiré du marquage industriel), Barlow pour le texte, JetBrains Mono pour les chiffres et les références. Mêmes tailles qu'avant. Les polices sont intégrées au fichier : l'écran d'ouverture s'affiche tout de suite dans la bonne typographie. Sur WordPress, les héberger sur le site (et non chez Google) est aussi plus simple pour le RGPD.
* **Mouvement** : chaque section apparaît d'un seul bloc. Les photos sont dévoilées par une coupe inclinée. Tout est coupé si le visiteur a désactivé les animations.
* **Pictogrammes** : dessinés pour AFI (grille de 24, trait de 1,6), blancs sur le dégradé du logo.

## Page d'accueil

| Section | Fond |
|---|---|
| Hero | Photo d'un site industriel en filigrane, plans inclinés aux couleurs du logo derrière les machines |
| Produits | Blanc, huit cartes égales |
| Notre point fort : prémontage et tests en atelier | Bleu nuit, tuyauteries en filigrane, centrale avec cinq repères cliquables |
| Services | Gris chaud, liste des sept services et grande photo du service survolé |
| Dépôt des Yvelines et zone d'intervention | Photo sous voile bleu nuit, départements cliquables et carte |
| Marques | Gris chaud, logos en couleur |
| Demande de devis | Bleu nuit |
| Questions fréquentes | Blanc |
| Pied de page | Bleu nuit |

* Accès immédiat aux deux besoins exprimés par le client : les produits juste sous le hero, et le devis ou l'urgence dès l'arrivée, dans l'en-tête fixe et dans la barre du bas sur téléphone.
* Repères de la centrale : un clic ouvre la case de l'élément, le bouton « 1/5 » passe au suivant. Échap, la croix ou un clic ailleurs la referment. Sur une photo étroite (téléphone, petit ordinateur), la case s'ouvre sous la photo.
* Carte de la zone au rendu de carte imprimée. Les départements de la liste et la carte sont liés : survol, focus clavier ou clic. Sources : contours des départements de france-geojson (IGN, Licence Ouverte) et cours d'eau de Natural Earth (domaine public).

## Pages intérieures

* **Gamme de produits** (cahier des charges : pages homogènes) : machine détourée et chiffres clés, sommaire de page fixe, présentation, technologies avec schéma animé, fiche technique en cases et documents PDF, simulateur, applications en photos, questions fréquentes, place de la gamme dans la chaîne de l'air et gammes liées.
* **Service** : en-tête à photo coupée selon l'inclinaison du logo, sommaire de page, présentation, étapes, simulateur, bloc propre au service (pannes, formules d'entretien, financement, pièces…), questions fréquentes et services liés. Le dépannage met le numéro d'urgence en premier.
* **Location** : simulateur qui choisit la plus petite machine du parc couvrant le débit demandé, parc filtrable par version (seul, skid, conteneur), et formulaire prérempli avec la machine choisie.
* **Réalisations** : filtres par type de projet ; contexte, besoin, solution et trois résultats chiffrés pour chaque cas.
* **Actualités** : article à la une, filtres et cartes. L'article sur les fuites est entièrement rédigé, avec sommaire fixe et simulateur.
* **Contact** : formulaire complet, carte de Prosper Ducloux, dépôt et horaires. Les boutons « Demander un devis » de tout le site mènent à cette page et cochent le bon besoin.

## Simulateurs

Chaque simulateur se règle à la souris, au doigt ou au clavier, et son bouton envoie le résultat dans le message de la page Contact : AFI reçoit une demande déjà qualifiée. Tous affichent la mention « Estimation indicative ». **Les hypothèses ci-dessous sont à valider par AFI avant la mise en ligne.**

| Page | Simulateur | Hypothèses de calcul |
|---|---|---|
| Catalogue | Quatre questions, une première configuration | Règles de choix : air au contact du produit, taille, durée de marche, variation de la consommation |
| Compresseurs à vis | Vitesse fixe ou variable | Puissance absorbée à la charge `l` : fixe `0,28 + 0,72 × l^0,72`, variable `0,05 + 0,98 × l` |
| Sans huile | Huile entraînée en un an | Teneurs de 3 mg/m³ (vis lubrifiée), 0,6 (filtre 1 µm), 0,01 (filtre 0,01 µm), 0,003 (charbon actif) |
| Pistons et palettes | Quelle famille pour votre besoin | Seuils de puissance (3, 7,5 et 11 kW), de durée (5 h par jour) et de pression (40 bar) |
| Sécheurs | Eau contenue dans l'air | Humidité de saturation (formule de Magnus), compression à 7 bar, points de rosée de +3, −20 et −40 °C |
| Filtration | Cascade de filtres | Mêmes teneurs en huile, pertes de charge de 0,05 à 0,1 bar par étage, classes ISO 8573-1 |
| Réservoirs | Volume de la cuve | `V = 0,25 × débit × 30 s ÷ écart de pression`, ou `pointe ÷ écart` si elle est plus exigeante |
| Azote | Bouteilles ou production sur site | 2 à 6,7 m³ d'air par m³ d'azote selon la pureté, 0,115 kWh par m³ d'air |
| Réseaux | Diamètre et perte de charge | `Δp = 450 × q^1,85 × L ÷ (d^5 × p)`, objectif de 0,1 bar |
| Conseil | Addition des équipements | Consommations moyennes, 10 % de fuites et 20 % de réserve |
| Audit et article | Coût des fuites | Énergie proportionnelle au débit perdu, trou équivalent `q = 1,17 × d²` à 7 bar |
| Installation | Chantier classique ou prémonté | 85 % de temps gagné (chiffre du dossier AFI) |
| Maintenance | Prochaine révision | Intervalle de 2 000 ou 4 000 h, une révision par an au minimum |
| Dépannage | Bons réflexes selon le symptôme | Textes, sans calcul |
| Modernisation | Autodiagnostic | Cinq signes pondérés |
| Pièces détachées | Lire la plaque signalétique | Textes, sans calcul |
| Location | Quel compresseur louer | Plus petite machine du parc qui couvre le débit |

Sources des formules : [perte de charge](https://www.firgelliauto.com/blogs/engineering-calculators/compressed-air-pipe-pressure-drop-calculator), [débit de fuite](https://ctenergysavings.atlascopco.com/en/eliminate-air-leaks), [classes ISO 8573-1](https://www.atlascopco.com/fr-fr/compressors/wiki/compressed-air-articles/compressed-air-quality), [équipements sous pression, arrêté du 20 novembre 2017](https://aida.ineris.fr/reglementation/arrete-201117-relatif-suivi-service-equipements-sous-pression-recipients-a-pression). Le simulateur Réservoirs cite deux seuils réglementaires, 200 et 10 000 bar·L. Le second n'est que partiellement confirmé par ces sources : à vérifier avec AFI.

## SEO (Rank Math)

Chaque page a un seul H1, un mot-clé principal présent dans le SEO Title, la meta description, le H1 et l'introduction, des SEO Titles de 49 à 61 caractères et des metas de 151 à 161 caractères. Le détail est dans `seo-pages.md`. Les slugs reprennent le mot-clé (`/location-compresseur`, `/services/depannage-compresseur`, `/produits/secheurs-air-comprime`…). Schema conseillé : Product sur les gammes, Service sur les services, FAQPage là où il y a des questions fréquentes, BreadcrumbList partout, BlogPosting pour l'article, LocalBusiness pour l'accueil et le contact. Les pages légales, le plan du site et la 404 n'ont pas de mot-clé : elles peuvent passer en noindex. La balise `noindex` de la maquette est volontaire : elle sera retirée sur le site final.

## Contrôles effectués

* Les 30 pages sur huit largeurs d'écran (360 à 1 920 px) : aucune erreur, aucun débordement, aucune image manquante, aucun texte coupé.
* Essais d'usage automatisés : ouverture, menus au clavier et au doigt, menu mobile, formulaires, filtres, carte, repères, questions fréquentes, bouton Précédent, 589 liens internes et les 18 simulateurs.
* Contraste : environ 10 000 textes mesurés sur ordinateur et sur téléphone. Quelques textes très courts restent entre 4 et 4,5 sur téléphone, et les étiquettes de la carte s'appuient sur leur contour.
* Contrôles faits avec Chromium. **À faire sur le site final** : Safari et Firefox sur de vrais appareils, puis Core Web Vitals. Le passage de page en vague est remplacé par un changement simple sur les navigateurs qui ne le prennent pas en charge.

## Points à confirmer avec le client

1. Liste définitive des départements : le cahier des charges cite l'Oise (60) et pas le Val-de-Marne (94) ; la maquette affiche le 94 et pas le 60.
2. Logo : la version vectorielle a été redessinée d'après l'image fournie. Si le fichier d'origine existe (SVG, AI ou PDF), il est préférable.
3. Droit d'utiliser les logos et les visuels des marques (Gardner Denver, Kaishan, ABAC, ATS, Pauchard, AIRpipe). Les photos produits viennent des sites des fabricants : l'accord du fabricant (ou le kit média distributeur) est à obtenir avant la mise en ligne.
4. Marques par gamme : la carte « Compresseurs sans huile » montre un Kaishan KROF, les marques affichées sont donc « Gardner Denver · Kaishan ». À valider avec AFI.
5. Adresse du dépôt (le point de la carte est placé à titre indicatif), horaires, nom de domaine et adresse e-mail de contact. Sur la page Contact et les pages légales, les informations manquantes sont surlignées en jaune.
6. Coquilles de la présentation à ne pas reprendre : « ATI » au lieu de « AFI », et le nom de l'ERP (« 2M OS »).
7. Contenus qui rendraient le site plus crédible : photos réelles (atelier, centrale prémontée, dépôt, techniciens, camion), une réalisation chiffrée, logos de quelques clients avec leur accord, et confirmation des chiffres (85 % et 99 %).
8. Contenus d'exemple rédigés pour la maquette, à valider ou remplacer : le parc de location (références LOC, modèles et caractéristiques), les cinq réalisations et leurs résultats, les articles d'actualité (seul celui sur les fuites est rédigé), les trois formules d'entretien, les horaires, et les caractéristiques indicatives des gammes.
9. Hypothèses des simulateurs (tableau plus haut) et conseils de la page Dépannage.
10. Engagements à confirmer avant mise en ligne : étude et proposition sans engagement, priorité d'intervention sous contrat, livraison sous 8 h hors Île-de-France, marques entretenues citées sur la page Marques.
11. Phase 2, non maquettée : boutique en ligne et espace client (extranet), prévus plus tard par le cahier des charges.

## Crédits photo

Photos sous licence CC0 (domaine public, pxhere), sans attribution obligatoire. Elles sont recadrées et étalonnées ensemble. Retouches : marques d'un loueur effacées sur le compresseur de chantier, marque d'un fabricant retirée des filtres de la page Maintenance, photo de garage passée en camaïeu bleu. À remplacer par des photos AFI pour le site final.

| Usage | Fichier | Source |
|---|---|---|
| Conseil et dimensionnement | `serv-conseil` | https://pxhere.com/en/photo/1575623 |
| Audit énergétique et fuites | `serv-audit` | https://pxhere.com/en/photo/1278507 |
| Installation, en-tête centrale, secteur salle des machines | `serv-installation`, `photo-centrale`, `sect-salle` | https://pxhere.com/en/photo/1089325 |
| Maintenance multimarque | `serv-maintenance` | https://pxhere.com/en/photo/713607 |
| Dépannage | `serv-depannage`, `photo-depannage` | https://pxhere.com/en/photo/1700564 |
| Remplacement et modernisation | `serv-modernisation`, `photo-vannes` | https://pxhere.com/en/photo/1089323 |
| Location | `serv-location`, `photo-location` | https://pxhere.com/en/photo/589627 |
| Mise en service | `photo-mise-en-service` | https://pxhere.com/en/photo/1089319 |
| Bandeau du dépôt | `bandeau-depot` | https://pxhere.com/en/photo/518921 |
| Fond du premier bloc | `fond-hero` | https://pxhere.com/en/photo/773286 |
| Fond de Notre point fort | `fond-atelier` | https://pxhere.com/en/photo/1292461 |
| Conseil (en-tête de page) | `photo-releve-site` | https://pxhere.com/en/photo/874653 |
| Audit énergétique, article sur les fuites | `photo-manometre` | https://pxhere.com/en/photo/745884 |
| Pièces détachées, secteur entrepôt | `photo-entrepot`, `sect-entrepot` | https://pxhere.com/en/photo/1072797 |
| Réalisation location | `photo-livraison` | https://pxhere.com/en/photo/1072796 |
| Réalisation air sans huile | `photo-laboratoire` | https://pxhere.com/en/photo/1005209 |
| Services, réalisation audit, secteur production | `photo-ligne-production`, `sect-production` | https://pxhere.com/en/photo/1013940 |
| Article sur la récupération de chaleur | `photo-gaines-alu` | https://pxhere.com/en/photo/1099465 |

Photos des secteurs d'activité (`sect-*`), identifiants pxhere (adresse : `https://pxhere.com/en/photo/` suivi du numéro) :

| Secteur | Numéro | Secteur | Numéro | Secteur | Numéro |
|---|---|---|---|---|---|
| Usinage | 937443 | Garage | 1101392 | Bois | 893399 |
| Agroalimentaire | 1216439 | Pharmacie | 1109773 | Laboratoire | 917215 |
| Chimie | 99074 | Vin | 497088 | Emballage PET | 1191485 |
| Eau | 768091 | BTP | 827376 | Imprimerie | 766632 |
| Textile | 1174820 | Peinture | 697881 | Électronique | 768264 |
| Laser | 888564 | Automatismes | 1056726 | Soudure | 897748 |

## Visuels fabricants

Machines détourées à partir des rendus officiels (fichiers `gamme-*`, `tech-*` et `hero-gamme`), avec une ombre de sol dessinée. Les rendus trop petits ont été agrandis par super-résolution ; la forme et les marquages des machines ne changent pas.

| Gamme | Produits et source |
|---|---|
| Compresseurs à vis | Kaishan KRSL 30, KRSD 125 et KRSP 350, https://kaishanusa.com/rotary-screw-air-compressors/ |
| Compresseurs sans huile | Kaishan KROF 200 (classe 0), même page Kaishan ; Gardner Denver PureAir, visuel du catalogue AFI |
| Compresseurs à pistons | Gamme ABAC, https://www.abacaircompressors.com/en-international/products/piston-compressors |
| Sécheurs d'air comprimé | ATS frigorifiques et par adsorption, https://europe.atsairsolutions.com/products/refrigerated-air-dryers-4 et /products/desiccant-dryers-1 |
| Filtration et traitement | Filtres ATS, https://europe.atsairsolutions.com/products/filters-and-cyclone-separators |
| Générateurs d'azote et d'oxygène | ATS NGO et OGO, https://europe.atsairsolutions.com/products/generators |
| Réservoirs, réseaux | Visuels du catalogue AFI (sites Pauchard et AIRpipe injoignables) |
