# Maquette AFI · page d'accueil

Maquette de la page d'accueil du futur site d'AFI (Air Fluides Industrie), distributeur, installateur et mainteneur d'équipements d'air comprimé industriel.

## Fichiers

| Fichier | Rôle |
|---|---|
| `maquette-accueil-afi.html` | Maquette autonome (images intégrées) : s'ouvre d'un double clic, sans connexion sauf pour les polices |
| `src/template.html` | Source : structure, styles et scripts de la page |
| `src/assets/` | Images WebP (logo, produits détourés, visuels studio des gammes `studio-*`, photos, logos des marques ; les versions monochromes `*-nb` ne sont plus utilisées)  et carte SVG de la zone d'intervention |
| `build.py` | Génère la maquette autonome à partir de la source |

## Régénérer la maquette

```bash
python3 build.py
```

Le script ajoute les espaces insécables de la typographie française et intègre les images en base64. Il affiche ensuite un contrôle SEO rapide : longueur du title et de la meta description, nombre de H1 et de H2, images sans ALT, identifiants en double et ancres sans cible.

## Ordre des sections et fonds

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

## Parti pris

* Fond clair, bleus du logo. Typographies : Archivo en largeur 110 % pour les titres, IBM Plex Mono pour les surtitres, les chiffres techniques et les références de marques, Source Sans 3 pour le texte. Les titres gardent la taille de la révision 4, seuls l'approche et les retours à la ligne ont été resserrés.
* Hero plus calme : un titre, une phrase, deux boutons et trois faits (stock permanent, prémontage en atelier, maintenance toutes marques). Plus de pastille ni de carte flottante sur l’exclusivité, qui reste annoncée dans la barre du haut. Les compresseurs sont plus grands et débordent de leur socle.
* Titres propres à AFI plutôt que génériques : « Toute la chaîne de l’air comprimé, du compresseur au réseau », « Du premier relevé au dépannage, une seule équipe technique », « Votre centrale arrive montée, testée, prête à raccorder », « Le matériel est déjà au dépôt. Il arrive chez vous en moins de 24 h. », etc. Même taille de titres qu’avant.
* Accès immédiat aux deux besoins exprimés par le client. Le hero mène directement aux huit familles de produits. Les boutons « Demander un devis » et « Machine à l’arrêt ? » restent visibles dès l’arrivée, et les liens des menus cochent toujours le bon besoin dans le formulaire de devis.
* « Demander un devis » reste visible dans l'en-tête fixe. L'Espace client est retiré de l'en-tête, du menu mobile et du pied de page : il n'est pas prévu dans la première livraison et reviendra avec l'extranet.
* Dégradé du logo : les boutons principaux, les mots clés du titre principal, les titres survolés (services, méga-menus), la question ouverte de la FAQ et les choix cochés du formulaire reprennent le dégradé du logo, du bleu nuit au bleu vif. Le contraste du texte blanc reste au moins de 4,5:1 sur toute la largeur utile du bouton ; sur fond bleu nuit, le dégradé est légèrement plus lumineux pour rester détaché.
* Le numéro d'urgence apparaît dans le hero, dans le méga-menu Services et dans une barre fixe sur mobile.
* Une page d'accueil allégée : Location, Pièces détachées, Réalisations, Qui sommes-nous et Actualités ont leur page dédiée, accessible par le menu (en-tête, méga-menu Services, menu mobile et pied de page). Sur la maquette, ces liens affichent un message en attendant la création des pages.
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
* SEO : mot-clé principal « air comprimé industriel Île-de-France », un seul H1, FAQ et LocalBusiness en JSON-LD.
* La balise `noindex` est volontaire sur la maquette : elle sera retirée sur le site final.

## Points à confirmer avec le client

1. Liste définitive des départements (le cahier des charges cite aussi l'Oise, 60).
2. Logo en version vectorielle (SVG ou PDF). Photos de réservoirs Pauchard et de réseaux AIRpipe en haute définition : leurs sites n'étaient pas joignables, ces deux cartes gardent les visuels agrandis du catalogue.
3. Droit d'utiliser les logos et les visuels des marques (Gardner Denver, Kaishan, ABAC, ATS, Pauchard, AIRpipe). Les photos produits viennent des sites des fabricants : l'accord du fabricant (ou le kit média distributeur) est à obtenir avant la mise en ligne.
4. Marques par gamme : la carte « Compresseurs sans huile » montre un Kaishan KROF (le site de Gardner Denver bloque les accès automatiques et ses brochures n'ont que des visuels basse définition). Les marques affichées sur cette carte sont donc « Gardner Denver · Kaishan » : à valider avec AFI.
5. Adresse du dépôt (le point de la carte est placé à titre indicatif dans les Yvelines), horaires, nom de domaine et adresse e-mail de contact.
6. Coquilles de la présentation à ne pas reprendre : « ATI » au lieu de « AFI », et le nom de l'ERP (« 2M OS »).
7. Contenus qui rendraient la page plus crédible : photos réelles (atelier, centrale prémontée, dépôt, techniciens, camion), une réalisation chiffrée (avant/après, économies d’énergie), logos de quelques clients avec leur accord, et confirmation des chiffres des manomètres (85 % et 99 %).

## Crédits photo

Photos sous licence CC0 (domaine public), sans attribution obligatoire. Certaines laissent voir de petites marques de fabricants (filtre et compresseur mobile) : à remplacer par des photos AFI pour le site final.

| Service | Fichier | Source |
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
