# Format « BD animée » : modèle des prochains épisodes

Décision d'Alexandre (7 décembre 2026) : **toutes les prochaines vidéos de la série Gaspard reprennent ce format**.
Ce dossier contient l'épisode 6 refait dans ce format. Il sert de modèle de départ pour chaque nouvel épisode.

Le concept et le code viennent du pack de reprise du designer (voir `HANDOFF.md`, à lire en entier avant de modifier quoi que ce soit).

## Le principe

* Une **planche de BD** (2240×4400, papier crème, encrage noir, trame Ben-Day) contient **6 cases** sur 3 rangées.
* Une **caméra** passe de case en case avec un léger dézoom pendant chaque trajet, puis montre toute la planche à la fin.
* Chaque case est **vivante** pendant sa fenêtre de temps et figée en dehors.
* La narration apparaît **mot à mot**, calée sur la voix, dans des encadrés sombres aux couleurs d'Aurea (mots clés en or).
* Final : Gaspard **saute hors de la planche**, bulle « Toi aussi ? », bouton doré d'appel à l'action, logo.

## Rendre la vidéo

Prérequis : Node avec Playwright (Chromium déjà installé dans l'environnement cloud) et ffmpeg.
Le master audio `audio/audio_v3.wav` n'est pas versionné (fichiers `.wav` ignorés) : le récupérer dans le pack de reprise.

```bash
# images de contrôle (toujours avant un rendu complet)
node rendu.js stills 2.6,7.0,14.9,22.6,26.0,32.5,35.9 /tmp/bd/st

# film complet : 4 onglets en parallèle (environ 2 minutes), mixé avec le master audio
node rendu.js film /tmp/bd/ep06-bd.mp4 --workers 4
```

Sortie : 1080×1920, 30 i/s, H.264 (crf 19), audio AAC 128 kb/s copié du master **sans aucun traitement**.

## Règles du format (validées par le designer, à respecter toujours)

1. **Bras toujours fluides** : clés lissées (`E.smooth`, `SM`), suivi (`E.lag`) et flou de mouvement. Jamais de bras qui claque.
2. **Respirations** dans les transitions pour laisser le temps de lire. Rythme dynamique mais naturel.
3. **Pas de titre d'épisode** à l'écran.
4. **Écrans de téléphone repris tels quels** depuis les vraies captures (`assets/s2`, `assets/s5`), jamais redessinés.
5. **Pas de main ni de doigt sur le téléphone** : indicateur rond façon « assistive touch ».
6. **Pas de personnage assis en pied** : plan serré sans les jambes.
7. **Audio d'origine sans mastering** : ni EQ ni compression, seulement du recalage temporel sur la grille du tempo.
8. **Montrer des images fixes avant de produire tout le film** quand on change de direction.

## Zones de sécurité Instagram (ajoutées le 7 décembre)

L'interface des Reels masque le haut (environ 220 px), le bas (environ 380 px : nom du compte, légende, musique)
et la colonne d'icônes à droite (x > 950 entre y 1000 et 1540). Corrections faites sur l'épisode 6 :

* caméra des cases étroites A2, B1 et C1 remontée de 60 px sur la planche, pour que les récitatifs sortent de la bande du haut ;
* encart « Marc dépité » et pastille « Cliente perdue » déplacés au dessus de la colonne d'icônes ;
* pastille « Demande envoyée », chrono « 30 s » et « PFFF… » remontés hors de la légende ;
* logo final placé sous le bouton « Écris DEVIS en commentaire » (il était à y 1810, caché par la légende).

Contrôle : extraire une image toutes les 1,5 s et superposer les trois zones avant chaque livraison.

## Fichiers

| Fichier | Rôle |
|---|---|
| `bd.html` | Orchestrateur : caméra (`SHOTS`), textes (`R`), surimpressions (`overlays`), final (`drawFinal`), `renderFrame(t)` |
| `bd_panels.js` | Recalage audio (`RT`, `nt`, `ot`), cases (`PANELS`), rendu de chaque case (`RENDER`) |
| `bd.js` | Composants de marque `BDK` : récitatif, bulle, pastille, onomatopée, cadre, trame, papier |
| `engine.js` | Moteur `E` : courbes, lissage, flou de mouvement, SVG vers image avec polices |
| `gaspard.js`, `human.js` | Personnages vectoriels : Gaspard, Sophie, Marc |
| `stickers.js`, `ui.js` | Icônes et téléphone |
| `bg_*.js` | Décors (cuisine, salon, rue, atelier doré) |
| `ep_common.js`, `ep_scenes.js` | Poses, écrans de téléphone, notification (code de la v1 réutilisé) |
| `episode.html` | Version v1 « dessin animé » verrouillée, gardée pour référence |
| `assets/` | Captures d'écran d'origine (`s2` site de Marc, `s5` formulaire), correctifs, logo |
| `fonts/`, `fontdata.js` | Polices (Bricolage Grotesque, Geist, Geist Mono, Bangers…) |
| `audio/retime.json` | Paramètres du recalage audio |
| `reference/` | Fiche de Gaspard, casting de Sophie et Marc, planche contact de la v3 |
| `rendu.js` | Rendu images fixes et film (remplace `rv.py` du pack) |

## Créer un nouvel épisode dans ce format

1. Copier ce dossier `bd/` dans le dossier du nouvel épisode.
2. Écrire le script et la voix comme d'habitude (`voix-kit`), puis découper l'histoire en **6 cases** (une idée par case).
3. Adapter `PANELS` (fenêtres vivantes), `SHOTS` (caméra), `R` (textes mot à mot calés sur la voix) et les fonctions `renderXX`.
4. Si l'on veut des respirations, recaler l'audio sur la grille du tempo (`RT` dans `bd_panels.js`) en insérant des mesures
   de musique sans voix, jamais une piste instrumentale séparée par IA.
5. Images fixes, puis contrôle des zones de sécurité, puis film complet, puis relecture Whisper de chaque réplique.
