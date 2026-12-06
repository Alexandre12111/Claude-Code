# Bibliothèque 3D Aurea Media

Modèles 3D réutilisables pour les vidéos (three.js 0.170, moteur Lemo-Opuscar). Tout est procédural : aucune texture ni aucun modèle externe, donc aucun souci de droits.

## Unités

Les modèles sont construits en **mètres réels** (un téléphone mesure 0,1496 m de haut).
Dans un film, on met le groupe à l'échelle de la scène : `objet.groupe.scale.setScalar(ECH)`.
L'épisode 5 utilise `ECH = 4.75` (1 unité de scène = 21 cm).

Pour importer la bibliothèque depuis un film, crée un lien symbolique dans le dossier `film/` (le serveur n'accepte que les fichiers du film, mais suit les liens) :

```bash
ln -s ../../../bibliotheque-3d film/bibliotheque-3d
ln -s ../../../mascotte-3d film/mascotte-3d
```

## Modules

| Fichier | Contenu |
|---|---|
| `commun.js` | Formes (`rrShape`, `plaque`, `bloc`), matériaux `MAT` (alu, titane, verre noir, verre dépoli, plastique, céramique, écran, reflet), textures procédurales (`bois`, `cuir`, `enduit`), `canevas`, `texture`, `hasard`, `contourCartoon` |
| `telephone.js` | `creerTelephone({ ecran, couleur, renderer })` : smartphone 6,3 pouces, cadre titane, Dynamic Island, bloc photo, boutons. Couleurs : `titane-naturel`, `titane-noir`, `titane-blanc`, `titane-desert` |
| `portable.js` | `creerPortable({ ecran, couleur, ouverture, renderer })` : portable 14 pouces, clavier complet, pavé tactile, charnière, encoche, logo Aurea au dos. `ouvrir(deg)` de 0 à 135 |
| `accessoires.js` | `creerSupport` (support en noyer, `pose(tel)`), `creerSupportAlu` (support en aluminium, même API), `creerTasse`, `creerPlante`, `creerCarnet`, `creerEcouteurs`, `creerBulleAppel`, `creerChevalet({ canevasFace })` |
| `studio.js` | `creerStudio({ renderer, mur })` (`mur: false` quand `piece.js` fournit le mur) : bureau en chêne, sous-main en cuir, mur en enduit, motif de fenêtre (gobo). `eclairageStudio(scene, { gobo, echelle, cible })` : lumière de fenêtre projetée, remplissage, contre-jour |
| `piece.js` | `creerPiece({ renderer })` : la pièce entière autour du bureau (mur percé d'une fenêtre à petits bois, vue sur une rue d'immeubles en pierre, appui en chêne, étagères garnies, horloge, affiche encadrée, lampe articulée, pieds du bureau, parquet en chevrons, grande plante). Elle renvoie aussi `horloge.regler(h, m, s)` (trotteuse qui saute) et `plante.balance(t)`. Chaque élément est aussi exporté seul : `creerFenetre`, `creerVueRue`, `creerEtagere`, `creerLivres`, `creerPileLivres`, `creerLampeBureau`, `creerHorloge`, `creerCadre`, `creerPlanteSol`, `creerParquet`, `affichePlomberie` |
| `vivant.js` | Décor vivant, chaque élément a `anime(t)` : `creerPoussiere` (grains dans un rayon de soleil), `creerVapeur` (vapeur au-dessus d'une tasse), `creerOiseau` (silhouette qui bat des ailes, trajets avec `vol(t0, t1, de, à)`), `ombreContact` (tache d'ombre douce sous un objet) |
| `plomberie.js` | Objets du métier : `creerTuyauCuivre`, `creerRobinetDeco` (et `creerCleMolette`, réexportée depuis `outils.js`) |
| `personnages.js` | `makeGaspard(scale)`, `makeMarc(scale)` (API `pose`, `blink`, `set`, `parle(ouverture)` pour la synchro labiale ; Marc a aussi `anime(t)` pour la respiration et l'humeur `joie` bouche ouverte), `makeBell` |

## Nouveaux modules (V7)

| Fichier | Contenu |
|---|---|
| `interface3d.js` | `blocsEcran`, `creuserZone`, `creerBouton3D`, `creerBulle`, `creerIcone`, `picto`, `POLICE` |
| `outils.js` | `creerCleMolette`, `creerTournevis`, `creerMetreRuban`, `creerBoiteOutils`, matériaux `CHROME` et `SATINE` |
| `bureau.js` | `creerBoitierEcouteurs`, `creerEcouteur`, `creerTasseSoucoupe`, `creerCarnetSpirale`, `creerStylo`, `creerSouris`, `creerClavier`, `creerTablette` |
| `decors.js` | `creerVitrine`, `creerCamionnette`, `creerComptoir` |
| `cartoon.js` | Kit des personnages : `kit`, `creerVisage` (8 humeurs), `creerMain` (6 formes), `creerBras`, `poserBras` (9 poses), `creerJambes`, `profilTorse` |
| `personnages.js` | `makeMarc` reconstruit avec le kit, `makeClient('claire' \| 'paul' \| 'lea')` |

Le **catalogue** (`../catalogue-3d/`) montre chaque modèle sous quatre angles. Les planches sont dans `../catalogue-3d/planches/` (lot1 à lot4).
Pour revoir un modèle : `./rendre.sh nom` ou `./perso.sh "marc surpris tel 1"` (voir `registre.js` pour les noms).

## Fiches

### Lot 1 · éléments récurrents (`interface3d.js`, `accessoires.js`)

**Support de téléphone en aluminium plié** · `creerSupportAlu({ inclinaison = 16, couleur, largeur = .072, ep = .003 })`
Une seule tôle pliée en A (lèvre avant, assise, dossier, pied arrière), plis arrondis, bandes et patins en caoutchouc.
`pose(tel)` pose le téléphone exactement sur l'assise, dos contre le dossier. Remplace l'ancien support en plaques flottantes.

**Blocs d'écran en relief** · `blocsEcran(appareil, canevas, zones, { largeurCanevas, hauteurCanevas, ep, rayon, hauteur })`
`zones` : `{ nom: [x, y, w, h] }` en pixels du canevas affiché. Chaque bloc est un enfant de la dalle d'affichage : il tombe pile sur sa zone et suit l'appareil (inclinaison, ouverture du capot).
`bloc.regler({ sortie, echelle, bascule, tourne, roule, decalX, decalY, enfonce })` ; l'échelle est plafonnée à 1 pour ne jamais déborder du bord de l'écran. La tranche prend la couleur moyenne de la zone.
`creuserZone(ctx, rect)` dessine le creux laissé par un bloc envolé. Marche avec `creerTelephone`, `creerPortable` et `creerTablette`.

**Bouton premium** · `creerBouton3D({ texte = 'Appeler', icone = 'appel', largeur, hauteur, couleur = '#f2c14e' })`
Pilule laquée dans un logement sombre, texte et pictogramme imprimés, reflet de studio. Face vers +z, dos à z = 0.
`appuyer(k)` enfonce le capot (0 à 1), `lueur(k)` allume le halo.

**Bulles** · `creerBulle({ texte, style: 'dialogue' | 'notification', titre, app, queue: 'gauche' | 'droite' })`
Bulle de dialogue blanche (l'origine est la pointe de la queue) ou notification façon téléphone (pastille d'appli, titre, texte, « maintenant »).
`suivre(teteMonde, camera, { haut, cote })` la place au-dessus et à côté de la tête, face caméra, sans couvrir le visage. `pop(k)` : apparition élastique.

**Icônes 3D** · `creerIcone(nom, { taille = .05, pastille = false, couleur })`
`appel`, `message`, `etoile`, `epingle`, `coeur`, `euro`, `coche`, `croix`. Volumes gonflés et laqués ; `pastille: true` pose le symbole blanc sur un badge coloré. `anime(t)` : léger flottement.

**Téléphone en main** : intégré aux personnages (`marc.telephone`, `client.telephone`), vrai modèle de la bibliothèque à l'échelle des mains cartoon. `telephone.majEcran()` après avoir redessiné son canevas (`makeMarc(.021, { ecranTel })`).

### Lot 2 · bureau type (`outils.js`, `bureau.js`)

| Modèle | Appel | Réglages |
|---|---|---|
| Clé à molette 250 mm | `creerCleMolette({ ouverture })` | `ouvrir(m)` de 0 à 0,028 |
| Tournevis bi-matière | `creerTournevis({ couleur, pointe: 'plate' \| 'cruciforme', longueurTige })` | couché, pointe vers +x |
| Mètre ruban 5 m | `creerMetreRuban({ sortie })` | `derouler(m)`, ruban gradué |
| Boîte à outils | `creerBoiteOutils({ couleur })` | `ouvrir(deg)`, plateau garni |
| Boîtier d'écouteurs | `creerBoitierEcouteurs({ ouverture })` | `ouvrir(deg)` de 0 à 105 |
| Tasse et soucoupe | `creerTasseSoucoupe({ couleur, filet })` | cuillère, liseré doré |
| Carnet à spirale | `creerCarnetSpirale({ couleur })` | stylo posé dessus |
| Stylo | `creerStylo({ couleur, metal })` | |
| Souris | `creerSouris({ couleur })` | |
| Clavier sans fil | `creerClavier({ couleur, touches })` | légendes AZERTY |
| Tablette 11 pouces | `creerTablette({ ecran, support })` | même API d'écran que le téléphone ; `support: true` = paysage sur étui |
| Lampe, plantes | `creerLampeBureau`, `creerPlante`, `creerPlanteSol` | (existants) |

### Lot 3 · décors (`piece.js`, `decors.js`)

**La pièce en trois ambiances** · `creerPiece({ ambiance: 'jour' | 'nuit' | 'pluie' })` puis `eclairerPiece(scene, piece)`.
Jour : couchant doré. Nuit : ciel bleu nuit, lune, fenêtres d'en face allumées, lampe de bureau allumée. Pluie : ciel gris, averse, gouttes sur les vitres.
`eclairerPiece` renvoie `{ ciel, soleil, lampe, fond }` pour animer (par exemple le soleil qui perce) et règle l'intensité de l'environnement.
`creerVueRue({ ambiance })` existe aussi seule.

**Vitrine de commerce** · `creerVitrine({ nom, sous, tel, couleur, store })` : façade en pierre, devanture peinte, enseigne dorée, store banne festonné, vitrine avec intérieur chaleureux, adhésifs « DEVIS GRATUIT », porte « OUVERT », trottoir. `allumer(k)` règle l'éclairage intérieur.

**Camionnette d'artisan** · `creerCamionnette({ nom, metier, tel, couleur, accent })` : fourgon arrondi, flocage sur les deux flancs, galerie et échelle, plaque fictive. Avant vers +x. `rouler(t)` fait tourner les roues.

**Comptoir de boutique** · `creerComptoir({ longueur, couleur, nom })` : plateau en chêne, façade à lames, repose-pied en laiton, terminal de paiement, sonnette, cartes de visite.

### Lot 4 · personnages (`cartoon.js`, `personnages.js`)

**Marc** (plombier fictif) · `makeMarc(scale, { ecranTel })`
`pose({ humeur, bras, tel, regardX, regardY })`, `parle(o)`, `blink(bool)`, `anime(t)`.
Humeurs : `neutre`, `content`, `joie`, `triste`, `surpris`, `inquiet`, `fier`, `colere`.
Bras : `bas`, `haut`, `tel` (combiné à l'oreille), `telVoir` (regarde l'écran), `pointe`, `pouce`, `hanches`, `salut` (animé), `montre`.

**Clients génériques** (fictifs) · `makeClient('claire' | 'paul' | 'lea', scale)` : même API que Marc.
Claire : trentenaire, carré auburn, manteau vert. Paul : retraité, lunettes rondes, barbe blanche, gilet. Léa : étudiante, chignon, sweat rose.

## Écrans

Le téléphone et le portable affichent un canevas 2D. Après l'avoir redessiné, appelle `majEcran()`.
`pointEcran(u, v, decal)` donne le point du monde sur l'écran (u et v de 0 à 1 depuis le coin haut gauche), utile pour viser la caméra ou poser des objets 3D qui sortent de l'écran.
`normaleEcran()` donne la direction qui sort de l'écran.

## Exemple

```js
import { creerTelephone } from '../bibliotheque-3d/telephone.js';
const [c] = canevas(1020, 2205);           // dessine le site dans c
const tel = creerTelephone({ ecran: c, renderer });
tel.groupe.scale.setScalar(ECH); scene.add(tel.groupe);
```

## Bonnes pratiques

* Garde la caméra avec un plan proche (`near`) d'au moins 0,04 : les couches de l'écran sont séparées de quelques dixièmes de millimètre et scintillent sinon.
* En format vertical, un portable entier tient à environ 4 unités de distance (fov 38).
* Avec `creerPiece`, coupe le brouillard de la scène (`scene.fog = null`) et éclaire avec une SpotLight placée dehors, derrière la fenêtre : les montants dessinent leurs ombres sur le bureau.
* `voileBrillant` (commun.js) pose un reflet de verre diagonal sur un écran ; le téléphone et le portable l'utilisent déjà.
