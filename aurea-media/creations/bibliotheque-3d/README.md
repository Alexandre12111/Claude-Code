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
| `accessoires.js` | `creerSupport` (support en noyer, `pose(tel)`), `creerTasse`, `creerPlante`, `creerCarnet`, `creerEcouteurs`, `creerBulleAppel`, `creerChevalet({ canevasFace })` |
| `studio.js` | `creerStudio({ renderer })` : bureau en chêne, sous-main en cuir, mur en enduit, motif de fenêtre (gobo). `eclairageStudio(scene, { gobo, echelle, cible })` : lumière de fenêtre projetée, remplissage, contre-jour |
| `personnages.js` | `makeGaspard(scale)`, `makeMarc(scale)` (API `pose`, `blink`, `set`), `makeBell` |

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
