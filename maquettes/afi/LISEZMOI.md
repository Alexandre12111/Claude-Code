# Maquette AFI · site complet

Maquette navigable du futur site d'AFI (Air Fluides Industrie), distributeur, installateur et mainteneur d'équipements d'air comprimé industriel : page d'accueil et 29 pages intérieures, dans un seul fichier HTML.

## Fichiers

| Fichier | Rôle |
|---|---|
| `maquette-site-afi.html` | Maquette autonome et navigable (30 pages, images intégrées) : s'ouvre d'un double clic, sans connexion sauf pour les polices |
| `seo-pages.md` | Tableau généré des balises SEO de chaque page (title, meta, H1, mot-clé, Schema) à reprendre dans Rank Math |
| `src/template.html` | Enveloppe commune : en-tête, méga-menus, pied de page, styles et scripts (routeur, formulaires, filtres, animations) |
| `src/pages/accueil.html` | Contenu de la page d'accueil |
| `src/composants.py` | Briques communes des pages intérieures : en-tête de page, fil d'Ariane, chiffres clés, tableaux, étapes, FAQ, bandeau d'appel, champs de formulaire |
| `src/pages_produits.py` | Catalogue et les huit pages gammes, toutes construites sur le même gabarit |
| `src/pages_services.py` | Vue d'ensemble des services, sept pages services et page Location (parc et formulaire) |
| `src/pages_afi.py` | Qui sommes-nous, marques, réalisations, actualités et article, contact, pages légales, plan du site et 404 |
| `src/assets/` | Images WebP (logo, produits, visuels studio `studio-*`, photos, logos des marques ; les versions monochromes `*-nb` ne sont plus utilisées) et carte SVG de la zone d'intervention |
| `build.py` | Assemble la maquette autonome à partir des sources |

## Régénérer la maquette

```bash
python3 build.py
```

Le script assemble les pages, ajoute les espaces insécables de la typographie française et intègre chaque image une seule fois : les balises `<img>` reçoivent leur image quand leur page s'affiche, ce qui garde le fichier léger malgré les 30 pages. Il affiche ensuite un contrôle SEO page par page (longueur du title et de la meta, nombre de H1 et de H2, présence du mot-clé principal dans le title, la meta, le H1 et l'introduction) et vérifie les liens internes, les ancres, les images sans ALT et les identifiants en double. Il réécrit enfin `seo-pages.md`.

## Navigation de la maquette

Chaque page a sa propre adresse (`#/produits/compresseurs-a-vis`, `#/contact`…) : les liens, le bouton Précédent du navigateur et les adresses copiées fonctionnent. À chaque changement de page, le titre de l'onglet et la meta description sont mis à jour, la rubrique active est soulignée dans le menu et le titre de la page reçoit le focus pour les lecteurs d'écran. Une adresse inconnue affiche la page 404. Sur le site WordPress, ces adresses deviendront de vraies URL : `/produits/compresseurs-a-vis/`, `/contact/`, etc.

## Plan du site

| Rubrique | Pages |
|---|---|
| Accueil | `/` |
| Produits | Catalogue `/produits`, puis une page par gamme : compresseurs à vis, sans huile, pistons et palettes, sécheurs, filtration, réservoirs, azote et oxygène, réseaux |
| Services | Vue d'ensemble `/services`, puis conseil et dimensionnement, audit énergétique, installation, maintenance, dépannage, modernisation, pièces détachées |
| Location | `/location-compresseur` : cas d'usage, parc filtrable, étapes et formulaire de devis de location |
| AFI | Qui sommes-nous, marques, réalisations, actualités, article sur les fuites d'air comprimé, contact |
| Informations | Mentions légales, politique de confidentialité, gestion des cookies, plan du site, page 404 |

## Gabarits des pages intérieures

* **Gamme de produits** (cahier des charges : pages homogènes) : en-tête clair avec photo studio et trois chiffres clés, présentation de la technologie et tableau des caractéristiques, technologies en cartes numérotées, applications par secteur, avantages sur fond bleu nuit, marques et documentation PDF, trois questions fréquentes, gammes complémentaires et bandeau « Demander un devis ».
* **Service** : en-tête bleu nuit avec photo et pictogramme du méga-menu, présentation et bénéfices client, étapes numérotées, bloc propre au service (pannes fréquentes, formules de contrat, financement, pièces en stock…), questions fréquentes, autres services et bandeau d'appel. Le dépannage met le numéro d'urgence en premier.
* **Location** : quatre cas d'usage, parc filtrable par version (seul, skid, conteneur) avec pour chaque machine la référence, la marque, le modèle, la puissance, le débit, la pression, les dimensions et les usages. « Demander un devis de location » préremplit le formulaire (matériel, besoin, durée, date, code postal, transport et installation, coordonnées, message, pièce jointe).
* **Réalisations** : filtres par type de projet, chaque cas présente le contexte, le besoin, la solution et trois résultats chiffrés.
* **Actualités** : article à la une, filtres (conseils techniques, actualités, salons) et six cartes. L'article sur les fuites d'air comprimé est entièrement rédigé, avec sommaire fixe et liens vers l'audit, les réseaux et la maintenance.
* **Contact** : formulaire complet (besoins à cocher, coordonnées, message, pièce jointe), carte de Prosper Ducloux, dépôt et horaires. Les boutons « Demander un devis » de tout le site mènent à cette page et cochent le bon besoin.

## SEO (Rank Math)

Chaque page a un seul H1, un mot-clé principal présent dans le SEO Title, la meta description, le H1 et l'introduction, des SEO Titles de 49 à 61 caractères et des metas de 151 à 161 caractères. Le détail est dans `seo-pages.md`. Les slugs reprennent le mot-clé (`/location-compresseur`, `/services/depannage-compresseur`, `/produits/secheurs-air-comprime`…). Chaque page renvoie vers des pages proches (gammes complémentaires, autres services, article vers l'audit) et vers le contact. Schema conseillé : Product sur les gammes, Service sur les services, FAQPage là où il y a des questions fréquentes, BreadcrumbList partout, BlogPosting pour l'article, LocalBusiness pour l'accueil et le contact. Les pages légales, le plan du site et la 404 n'ont pas de mot-clé : elles peuvent passer en noindex.

## Page d'accueil

### Ordre des sections et fonds

| Section | Fond |
|---|---|
| Hero | Blanc cassé façon papier, avec la photo d'un site industriel en filigrane, suivi directement des produits sur fond blanc |
| Produits | Blanc |
| Notre point fort : prémontage et tests en atelier | Bleu nuit, avec une photo de tuyauteries industrielles en filigrane |
| Services | Gris chaud |
| Dépôt des Yvelines et zone d'intervention | Photo sous voile bleu nuit, puis bleu nuit avec la carte |
| Marques | Gris chaud |
| Demande de devis | Bleu nuit |
| Questions fréquentes | Blanc |
| Pied de page | Bleu nuit |

Deux sections à fond blanc ne se suivent jamais. Les en-têtes de section varient : titre et texte côte à côte (produits), titre dans une colonne fixe à gauche (services, marques), titre sur photo (dépôt), surtitre seulement là où il apporte une information (Notre point fort, Zone d’intervention, Demande de devis). Le bloc Qui sommes-nous a quitté l’accueil : il aura sa page dédiée, toujours accessible par le menu.

### Parti pris

* Fond clair, bleus du logo. Typographies plus techniques et industrielles depuis la révision 12, aux mêmes tailles qu'avant : Saira pour les titres (dessin carré inspiré du marquage industriel), Barlow pour le texte (née de la signalétique routière, très lisible) et JetBrains Mono pour les surtitres, les chiffres techniques et les références.
* Hero plus calme : un titre, une phrase, deux boutons et trois faits (stock permanent, prémontage en atelier, maintenance toutes marques). Plus de pastille ni de carte flottante sur l’exclusivité, qui reste annoncée dans la barre du haut. Les compresseurs sont plus grands et débordent de leur socle.
* Titres propres à AFI plutôt que génériques : « Toute la chaîne de l’air comprimé, du compresseur au réseau », « Du premier relevé au dépannage, une seule équipe technique », « Votre centrale arrive montée, testée, prête à raccorder », « Le matériel est déjà au dépôt. Il arrive chez vous en moins de 24 h. », etc. Même taille de titres qu’avant.
* Accès immédiat aux deux besoins exprimés par le client. Le hero mène directement aux huit familles de produits. Les boutons « Demander un devis » et « Machine à l’arrêt ? » restent visibles dès l’arrivée, et les liens des menus cochent toujours le bon besoin dans le formulaire de devis.
* « Demander un devis » reste visible dans l'en-tête fixe. L'Espace client est retiré de l'en-tête, du menu mobile et du pied de page : il n'est pas prévu dans la première livraison et reviendra avec l'extranet.
* Dégradé du logo : les boutons principaux, les mots clés du titre principal, les titres survolés (services, méga-menus), la question ouverte de la FAQ et les choix cochés du formulaire reprennent le dégradé du logo, du bleu nuit au bleu vif. Le contraste du texte blanc reste au moins de 4,5:1 sur toute la largeur utile du bouton ; sur fond bleu nuit, le dégradé est légèrement plus lumineux pour rester détaché.
* Le numéro d'urgence apparaît dans le hero, dans le méga-menu Services et dans une barre fixe sur mobile.
* Une page d'accueil allégée : Location, Pièces détachées, Réalisations, Qui sommes-nous et Actualités ont leur page dédiée, accessible par le menu (en-tête, méga-menu Services, menu mobile et pied de page).
* Les questions fréquentes arrivent après le formulaire de demande de devis.
* Photos produits : les huit cartes utilisent les rendus officiels des fabricants, récupérés en haute définition sur leurs sites (voir « Visuels fabricants » plus bas). Les rendus sur fond blanc sont gardés avec leur propre ombre de sol, posés sur une toile commune de 960 × 600 avec la même ligne de sol, puis affichés en mode produit (multiply) sur le fond studio : aucun détourage approximatif. Réservoirs et réseaux gardent leurs visuels du catalogue, faute de site fabricant joignable. Les vignettes du méga-menu Produits reprennent les mêmes photos. Dans le hero, une centrale complète composée des mêmes rendus officiels (compresseur Kaishan KROF 200, sécheur ATS DGK et filtres ATS FGC, fichier `hero-centrale.webp`) remplace l'ancienne gamme Gardner Denver agrandie depuis le catalogue ; elle est posée sur un socle et dépasse du cadre.
* Fonds photo en filigrane : le premier bloc et la section Notre point fort reçoivent chacun une photo libre de droits (CC0), agrandie deux fois par super-résolution puis passée en camaïeu des bleus du logo. Dans le premier bloc, le site industriel apparaît à 32 % d'opacité en mode multiply, estompé côté texte et vers le bas ; dans Notre point fort, les tuyauteries apparaissent à 32 % sur le bleu nuit, plus discrètes derrière le texte.
* Produits : retour aux huit cartes égales, sans gamme mise en avant. Chaque carte montre la photo, le nom de la gamme, une ligne de description, les marques et un lien « Voir la gamme » ; toute la carte est cliquable et se soulève légèrement au survol.
* Matières : plus aucun quadrillage décoratif (le motif de grille de la section Notre point fort et les tableaux à filets des produits et des marques sont retirés). Produits et marques sont des cartes séparées, à bord fin. Trois arrondis (10, 16 et 24 px, plus 3 px pour les petites pastilles) et deux ombres (cartes posées, éléments flottants).
* Couleur : un seul bleu nuit, un seul bleu d'action, des gris légèrement chauds. Les logos des marques sont affichés dans leurs couleurs d'origine, sur des cartes blanches, pour apporter de la couleur à la page. La vague du logo AFI est reprise dans le hero, la section Notre point fort, les pastilles du méga-menu Services, le formulaire de devis, les questions fréquentes et le pied de page.
* Méga-menu Services : plus de plaque quadrillée ni de case grise au survol. Chaque service a une pastille au dégradé du logo, avec un rappel discret de sa vague, et un pictogramme blanc dessiné pour AFI (grille de 24, trait de 1,6) : plan et loupe, manomètre, centrale sur châssis, engrenage validé, gyrophare (avec un point rouge pour le dépannage), machine et flèches de renouvellement, camion, cartouche filtrante et goutte d'huile. Au survol, la pastille se soulève et s'éclaircit, un reflet la traverse et le titre passe en dégradé. Les petites icônes d'interface (flèches, téléphone, menu) restent celles de Lucide.
* Notre point fort : photo d'une centrale prémontée sur châssis avec cinq repères cliquables. Un clic ouvre une case qui décrit l'élément (sous la photo sur mobile) ; la touche Échap, la croix ou un clic ailleurs la referment. Les chiffres sont présentés en manomètres animés.
* Services : liste éditoriale numérotée de 01 à 07. Sur ordinateur, le titre et les boutons restent fixes à gauche et la photo du service survolé (ou atteint au clavier) s’affiche en grand avec une étiquette qui résume son atout. Au survol, le texte glisse sans changer la hauteur de la ligne (plus de saut de mise en page, quelle que soit la largeur d'écran) ; le dépannage est signalé en rouge. Sur mobile, chaque ligne porte sa vignette et les boutons arrivent après la liste. Photos liées à l’air comprimé : étude sur plan, manomètre et pressostats sur tuyauterie, centrale de pompes et tuyauteries inox sur châssis, ensemble filtre régulateur lubrificateur, technicien en intervention, vannes et tuyauteries neuves, compresseur mobile de chantier.
* Dépôt et zone d'intervention réunis dans un bloc compact qui tient dans un écran (environ 750 px de haut en 1440 × 900, 660 px en 1366 × 768) : la photo du hall logistique occupe tout le fond sous un voile bleu nuit. À gauche, le titre, une phrase qui cite Paris, Orléans, Chartres et Évreux, les chiffres de livraison (moins de 24 h pour le stock, 8 h pour la location, 11 départements) et la liste cliquable des départements en quatre colonnes ; à droite, une carte plus petite. Sur mobile : photo en tête, texte, chiffres, départements sur deux colonnes, puis carte.
* Photos libres de droits (licence CC0, pxhere), recadrées et étalonnées ensemble avec une légère dominante froide. Elles ne dépassent pas 1 200 px de large à la source : le bandeau est agrandi et adouci par le voile. Pour le site final, des photos des équipes, de l’atelier et du dépôt AFI seront bien plus parlantes.
* Formulaire de devis allégé : besoin, société, nom, téléphone, e-mail, code postal et message.
* Mouvement : les sections apparaissent d'un seul bloc (sans effet de cases une à une), les chiffres clés se comptent au premier affichage (24 h, 85 %, 99 %, puis 24 h, 8 h et 11 départements dans le bandeau) et un halo lumineux suit le pointeur sur les cartes produits et les logos. La photo des services change en fondu. Tout est coupé si le visiteur a désactivé les animations, et les chiffres s'impriment à leur valeur finale.
* Questions fréquentes : ouverture et fermeture animées, avec un filet bleu sur la question ouverte. Les animations sont coupées si le visiteur les a désactivées sur son appareil.
* Carte de la zone, au rendu de carte imprimée : fond papier clair posé sur le bandeau bleu nuit, départements voisins en beige, Île-de-France en bleu du logo, Eure, Eure-et-Loir et Loiret en bleu clair, filets blancs entre départements, villes et rivières en bleu nuit et bleu clair, dépôt signalé par un point rouge et une étiquette bleu nuit. Plus de lueur, de pulsation ni de cercles de distance. Carte vectorielle à deux niveaux (Île-de-France, puis Eure, Eure-et-Loir et Loiret), préfectures, Seine, Marne, Eure et Loire, et loupe sur Paris et la petite couronne. Les départements de la liste et la carte sont liés : survol, focus clavier ou clic mettent le département en évidence avec une info-bulle. Sources : contours des départements de france-geojson (IGN, Licence Ouverte) et cours d'eau de Natural Earth (domaine public).
* SEO : mot-clé principal « air comprimé industriel », un seul H1, FAQ et LocalBusiness en JSON-LD.
* La balise `noindex` est volontaire sur la maquette : elle sera retirée sur le site final.
* Les pages intérieures reprennent la même identité : en-têtes à photo en filigrane (clair pour les produits et les pages AFI, bleu nuit pour les services), mêmes cartes, mêmes pictogrammes, même dégradé du logo, mêmes apparitions en cascade et même halo au survol.

## Points à confirmer avec le client

1. Liste définitive des départements (le cahier des charges cite aussi l'Oise, 60).
2. Logo en version vectorielle (SVG ou PDF). Photos de réservoirs Pauchard et de réseaux AIRpipe en haute définition : leurs sites n'étaient pas joignables, ces deux cartes gardent les visuels agrandis du catalogue.
3. Droit d'utiliser les logos et les visuels des marques (Gardner Denver, Kaishan, ABAC, ATS, Pauchard, AIRpipe). Les photos produits viennent des sites des fabricants : l'accord du fabricant (ou le kit média distributeur) est à obtenir avant la mise en ligne.
4. Marques par gamme : la carte « Compresseurs sans huile » montre un Kaishan KROF (le site de Gardner Denver bloque les accès automatiques et ses brochures n'ont que des visuels basse définition). Les marques affichées sur cette carte sont donc « Gardner Denver · Kaishan » : à valider avec AFI.
5. Adresse du dépôt (le point de la carte est placé à titre indicatif dans les Yvelines), horaires, nom de domaine et adresse e-mail de contact. Sur la page Contact et les pages légales, les informations manquantes sont surlignées en jaune.
6. Coquilles de la présentation à ne pas reprendre : « ATI » au lieu de « AFI », et le nom de l'ERP (« 2M OS »).
7. Contenus qui rendraient la page plus crédible : photos réelles (atelier, centrale prémontée, dépôt, techniciens, camion), une réalisation chiffrée (avant/après, économies d’énergie), logos de quelques clients avec leur accord, et confirmation des chiffres des manomètres (85 % et 99 %).
8. Contenus d'exemple rédigés pour la maquette, à valider ou remplacer : le parc de location (références LOC, modèles et caractéristiques), les cinq réalisations et leurs résultats chiffrés, les articles d'actualité (seul l'article sur les fuites est rédigé), les trois formules de contrat de maintenance, les horaires, et les caractéristiques indicatives des gammes (puissances, débits, pressions).
9. Engagements à confirmer avant mise en ligne : étude et proposition sans engagement, priorité d'intervention sous contrat, livraison sous 8 h hors Île-de-France, marques entretenues citées sur la page Marques.
10. Phase 2, non maquettée : boutique en ligne et espace client (extranet), prévus plus tard par le cahier des charges.

## Crédits photo

Photos sous licence CC0 (domaine public), sans attribution obligatoire. Certaines laissent voir de petites marques de fabricants (filtre et compresseur mobile) : à remplacer par des photos AFI pour le site final.

| Usage | Fichier | Source |
|---|---|---|
| Conseil et dimensionnement | `serv-conseil.webp` | https://pxhere.com/en/photo/1575623 |
| Audit énergétique et fuites | `serv-audit.webp` | https://pxhere.com/en/photo/1278507 |
| Installation et mise en service | `serv-installation.webp` | https://pxhere.com/en/photo/1089325 |
| Maintenance multimarque | `serv-maintenance.webp` | https://pxhere.com/en/photo/713607 |
| Dépannage et recherche de panne | `serv-depannage.webp` | https://pxhere.com/en/photo/1700564 |
| Remplacement et modernisation | `serv-modernisation.webp` | https://pxhere.com/en/photo/1089323 |
| Location d’équipements | `serv-location.webp` | https://pxhere.com/en/photo/589627 |
| Bandeau du dépôt | `bandeau-depot.webp` | https://pxhere.com/en/photo/518921 |
| Fond du premier bloc (site industriel) | `fond-hero.webp` | https://pxhere.com/en/photo/773286 |
| Fond de Notre point fort (tuyauteries) | `fond-atelier.webp` | https://pxhere.com/en/photo/1292461 |
| Conseil et dimensionnement (en-tête de page) | `photo-releve-site.webp` | https://pxhere.com/en/photo/874653 |
| Audit énergétique, article sur les fuites | `photo-manometre.webp` | https://pxhere.com/en/photo/745884 |
| Pièces détachées | `photo-entrepot.webp` | https://pxhere.com/en/photo/1072797 |
| Réalisation location | `photo-livraison.webp` | https://pxhere.com/en/photo/1072796 |
| Réalisation air sans huile | `photo-laboratoire.webp` | https://pxhere.com/en/photo/1005209 |
| Maintenance, article sur les fuites | `photo-technicien.webp` | https://pxhere.com/en/photo/1056735 |
| Vue d'ensemble des services, réalisation audit | `photo-ligne-production.webp` | https://pxhere.com/en/photo/1013940 |
| Article sur la récupération de chaleur | `photo-gaines-alu.webp` | https://pxhere.com/en/photo/1099465 |

## Visuels fabricants (révision 10)

| Carte | Fichier | Produit et source |
|---|---|---|
| Compresseurs à vis | `studio-vis.webp` | Kaishan KRSL 30, https://kaishanusa.com/rotary-screw-air-compressors/ |
| Compresseurs sans huile | `studio-sans-huile.webp` | Kaishan KROF 200 (classe 0), même page Kaishan |
| Compresseurs à pistons et palettes | `studio-pistons.webp` | ABAC Pro B6000 270 CT5.5, https://www.abacaircompressors.com/en-international/products/piston-compressors |
| Sécheurs d'air comprimé | `studio-secheurs.webp` | ATS DGK (frigorifique) et ATS HGK (adsorption), https://europe.atsairsolutions.com/products/refrigerated-air-dryers-4 et /products/desiccant-dryers-1 |
| Filtration et traitement | `studio-filtration.webp` | Filtres ATS FGC, https://europe.atsairsolutions.com/products/filters-and-cyclone-separators |
| Générateurs d'azote et d'oxygène | `studio-azote.webp` | Générateur d'azote ATS NGO, https://europe.atsairsolutions.com/products/generators |
| Réservoirs, réseaux | `studio-reservoirs.webp`, `studio-reseaux.webp` | Visuels du catalogue AFI (sites Pauchard et AIRpipe injoignables) |

Les vignettes `vignette-*.webp` du méga-menu sont tirées des mêmes photos. Images de 1 250 à 2 000 px à la source.
