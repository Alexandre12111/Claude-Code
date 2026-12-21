# Maquette AFI · page d'accueil

Maquette de la page d'accueil du futur site d'AFI (Air Fluides Industrie), distributeur, installateur et mainteneur d'équipements d'air comprimé industriel.

## Fichiers

| Fichier | Rôle |
|---|---|
| `maquette-accueil-afi.html` | Maquette autonome (images intégrées) : s'ouvre d'un double clic, sans connexion sauf pour les polices |
| `src/template.html` | Source : structure, styles et scripts de la page |
| `src/assets/` | Images WebP (logo, produits détourés, visuels studio des gammes `studio-*`, photos, logos des marques en couleur et en monochrome `*-nb`) et carte SVG de la zone d'intervention |
| `build.py` | Génère la maquette autonome à partir de la source |

## Régénérer la maquette

```bash
python3 build.py
```

Le script ajoute les espaces insécables de la typographie française et intègre les images en base64. Il affiche ensuite un contrôle SEO rapide : longueur du title et de la meta description, nombre de H1 et de H2, images sans ALT, identifiants en double et ancres sans cible.

## Ordre des sections et fonds

| Section | Fond |
|---|---|
| Hero | Blanc cassé façon papier, suivi directement des produits sur fond blanc |
| Produits | Blanc |
| Notre point fort : prémontage et tests en atelier | Bleu nuit |
| Services | Gris chaud |
| Qui sommes-nous | Blanc |
| Marques | Gris chaud |
| Zone d'intervention | Blanc |
| Demande de devis | Bleu nuit |
| Questions fréquentes | Blanc |
| Pied de page | Bleu nuit |

Deux sections à fond blanc ne se suivent jamais.

## Parti pris

* Fond clair, bleus du logo. Typographies : Archivo en largeur 110 % pour les titres, IBM Plex Mono pour les surtitres, les chiffres techniques et les références de marques, Source Sans 3 pour le texte. Les titres gardent la taille de la révision 4, seuls l'approche et les retours à la ligne ont été resserrés.
* Accès immédiat aux deux besoins exprimés par le client. Le hero mène directement aux huit familles de produits. Les boutons « Demander un devis » et « Machine à l’arrêt ? » restent visibles dès l’arrivée, et les liens des menus cochent toujours le bon besoin dans le formulaire de devis.
* « Espace client » et « Demander un devis » restent visibles dans l'en-tête fixe, comme le demande le cahier des charges.
* Le numéro d'urgence apparaît dans le hero, dans le méga-menu Services et dans une barre fixe sur mobile.
* Une page d'accueil allégée : Location, Pièces détachées, Réalisations et Actualités ont leur page dédiée, accessible par le menu (en-tête, méga-menu Services, menu mobile et pied de page). Sur la maquette, ces liens affichent un message en attendant la création des pages.
* Les questions fréquentes arrivent après le formulaire de demande de devis.
* Photos : les visuels produits du catalogue ont été agrandis quatre fois (Real-ESRGAN) et détourés. Les huit gammes reçoivent ensuite le même traitement studio : même étalonnage, même cadre de 800 × 500, même ligne de sol, même ombre de groupe, sur un fond de studio commun. Les tubes AIRpipe sont recomposés en cascade (bleu, gris, vert) pour donner de la profondeur. Dans le hero, la gamme Gardner Denver est posée sur un socle et dépasse par le haut.
* Matières : les produits, les besoins et les marques sont présentés en tableaux à filets fins plutôt qu'en cartes séparées. Trois arrondis (10, 16 et 24 px, plus 3 px pour les petites pastilles) et deux ombres (cartes posées, éléments flottants).
* Couleur : un seul bleu nuit, un seul bleu d'action, des gris légèrement chauds. Les logos des marques sont en bleu nuit monochrome et reprennent leurs couleurs au survol. La vague du logo AFI est reprise dans le hero, la section Notre point fort, la carte « Un projet ou une urgence ? », Qui sommes-nous, la zone d'intervention, le formulaire de devis, les questions fréquentes et le pied de page.
* Pictogrammes : une seule famille dessinée pour AFI, de la même main que les illustrations des services (grille de 64, trait arrondi, deux tons, accent rouge pour le dépannage), posée sur une plaque quadrillée façon plan technique : compresseur sur cuve, manomètre et clé, machine en défaut, camion de location, cartouche filtrante, fuite sur raccord, plan coté, centrale sur châssis, remplacement de machine. Les petites icônes d'interface (flèches, téléphone, menu) restent celles de Lucide.
* Notre point fort : photo d'une centrale prémontée sur châssis avec cinq repères cliquables. Un clic ouvre une case qui décrit l'élément (sous la photo sur mobile) ; la touche Échap, la croix ou un clic ailleurs la referment. Les chiffres sont présentés en manomètres animés.
* Services : chaque carte porte une vraie photo liée à l’air comprimé (étude sur plan, manomètre et pressostats sur tuyauterie, local technique, ensemble filtre régulateur lubrificateur, technicien en intervention, ancien compresseur à pistons, compresseur mobile de chantier) avec une étiquette qui résume l’atout du service. Les photos sont libres de droits (licence CC0, pxhere), recadrées et étalonnées ensemble avec une légère dominante froide. Pour le site final, des photos des équipes et du dépôt AFI seront encore plus parlantes.
* Formulaire de devis allégé : besoin, société, nom, téléphone, e-mail, code postal et message.
* Mouvement : les sections apparaissent d'un seul bloc (sans effet de cases une à une), les chiffres clés se comptent au premier affichage (24 h, 85 %, 99 %, 11 départements, 24 h, 8 h) et un halo lumineux suit le pointeur sur les cartes. Tout est coupé si le visiteur a désactivé les animations, et les chiffres s'impriment à leur valeur finale.
* Questions fréquentes : ouverture et fermeture animées, avec un filet bleu sur la question ouverte. Les animations sont coupées si le visiteur les a désactivées sur son appareil.
* Zone d'intervention : carte vectorielle à deux niveaux (Île-de-France, puis Eure, Eure-et-Loir et Loiret), préfectures, Seine, Marne, Eure et Loire, rayons de 50 et 100 km autour du dépôt et loupe sur Paris et la petite couronne. Les puces des départements et la carte sont liées : survol, focus clavier ou clic mettent le département en évidence avec une info-bulle. Sources : contours des départements de france-geojson (IGN, Licence Ouverte) et cours d'eau de Natural Earth (domaine public).
* SEO : mot-clé principal « air comprimé industriel Île-de-France », un seul H1, FAQ et LocalBusiness en JSON-LD.
* La balise `noindex` est volontaire sur la maquette : elle sera retirée sur le site final.

## Points à confirmer avec le client

1. Liste définitive des départements (le cahier des charges cite aussi l'Oise, 60).
2. Logo en version vectorielle (SVG ou PDF) et photos d'origine en haute définition : les visuels actuels sont agrandis à partir du catalogue PDF, des fichiers fabricants restent préférables pour le site final.
3. Droit d'utiliser les logos et visuels des marques (Gardner Denver, Kaishan, ABAC, ATS, Pauchard, AIRpipe).
4. Adresse du dépôt (le point de la carte et les rayons de 50 et 100 km sont placés à titre indicatif dans les Yvelines), horaires, nom de domaine et adresse e-mail de contact.
5. Coquilles de la présentation à ne pas reprendre : « ATI » au lieu de « AFI », et le nom de l'ERP (« 2M OS »).

## Crédits photo des services

Photos sous licence CC0 (domaine public), sans attribution obligatoire. Certaines laissent voir de petites marques de fabricants (filtre et compresseur mobile) : à remplacer par des photos AFI pour le site final.

| Service | Fichier | Source |
|---|---|---|
| Conseil et dimensionnement | `serv-conseil.webp` | https://pxhere.com/en/photo/1575623 |
| Audit énergétique et fuites | `serv-audit.webp` | https://pxhere.com/en/photo/1278507 |
| Installation et mise en service | `serv-installation.webp` | https://pxhere.com/en/photo/705160 |
| Maintenance multimarque | `serv-maintenance.webp` | https://pxhere.com/en/photo/713607 |
| Dépannage et recherche de panne | `serv-depannage.webp` | https://pxhere.com/en/photo/1700564 |
| Remplacement et modernisation | `serv-modernisation.webp` | https://pxhere.com/en/photo/614858 |
| Location d’équipements | `serv-location.webp` | https://pxhere.com/en/photo/589627 |
