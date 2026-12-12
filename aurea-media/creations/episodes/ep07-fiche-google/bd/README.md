# Format « BD animée » : modèle des prochains épisodes

Décision d'Alexandre (7 décembre 2026) : **toutes les prochaines vidéos de la série Gaspard reprennent ce format**.
Ce dossier contient l'épisode 6 refait dans ce format. Il sert de modèle de départ pour chaque nouvel épisode.

Le concept et le code viennent du pack de reprise du designer (voir `HANDOFF.md`, à lire en entier avant de modifier quoi que ce soit).

## Le principe

* Une **planche de BD** (2240×4400, papier crème, encrage noir, trame Ben-Day) contient **6 cases** sur 3 rangées.
* Une **caméra** passe de case en case avec des **transitions de BD** (coup de fouet, volet de trame, plongée, recul), puis montre toute la planche à la fin.
* Des **effets de BD** (`bd_fx.js`) donnent le rythme : lignes de vitesse, lignes de focus, éclats, émanations de surprise, paillettes, secousses et flashs sur les impacts.
* Chaque case est **vivante** pendant sa fenêtre de temps et figée en dehors.
* La narration apparaît **mot à mot**, calée sur la voix, dans des encadrés sombres aux couleurs d'Aurea (mots clés en or).
* Final : Gaspard **saute hors de la planche**, bulle « Toi aussi ? », bouton doré d'appel à l'action, logo.

## Rendre la vidéo

Prérequis : Node avec Playwright (Chromium déjà installé dans l'environnement cloud), ffmpeg, fluidsynth avec la banque
`MuseScore_General_Full.sf3`, et un Python avec numpy, scipy, soundfile, pyloudnorm, pedalboard et mido.
Les fichiers audio (`.wav`, `.mid`) ne sont pas versionnés : ils se régénèrent avec les scripts de `son/`.

```bash
# 1. son (dans l'ordre) : voix, musique, mixage avec les bruitages
python son/voix.py      # ../voix-mix.wav -> audio/voix_bd.wav (phrases entières, fins adoucies, pièce légère)
python son/musique.py   # -> audio/musique_bd.mid et audio/musique_bd.wav (musique originale, 120 BPM)
python son/mix.py       # -> audio/son_bd.wav (-14,5 LUFS, crête vraie < -1 dBTP)

# 2. images de contrôle (toujours avant un rendu complet)
node rendu.js stills 2.6,7.0,14.9,22.6,26.0,32.5,35.9 /tmp/bd/st

# 3. film complet : 4 onglets en parallèle (environ 2 minutes), mixé avec audio/son_bd.wav
node rendu.js film /tmp/bd/ep06-bd.mp4 --workers 4
```

Sortie : 1080×1920, 30 i/s, H.264 (crf 19), audio AAC 128 kb/s.

## Le son (refait le 8 décembre, demande d'Alexandre)

* **Voix** (`son/voix.py`) : la voix isolée est replacée par blocs de phrases entières sur la grille du tempo (plus aucune
  coupure au milieu d'un mot). Les fins de phrases sont adoucies (aigus atténués progressivement sur les 160 dernières ms,
  fondu de 70 ms) et une petite réverbération de pièce les prolonge naturellement. Les mots et l'intonation ne changent pas.
* **Musique** (`son/musique.py`) : composition originale en MIDI rendue avec de vrais instruments échantillonnés
  (pizzicati, basse, balais, cuivres, harpe, glockenspiel, cordes), qui suit l'histoire case par case.
* **Bruitages** (`son/mix.py`) : tous synthétisés (souffles des transitions, impacts, goutte, tampon, camionnette, boing,
  pops des questions, sifflet de l'avion, chrono, notification, paillettes), calés sur les temps du film.
* **Mixage** : la musique baisse de 8 dB sous la voix (ducking), légère colle, limiteur sur la crête vraie, -14,5 LUFS.

## Règles du format (validées par le designer, à respecter toujours)

1. **Bras toujours fluides** : clés lissées (`E.smooth`, `SM`), suivi (`E.lag`) et flou de mouvement. Jamais de bras qui claque.
2. **Respirations** dans les transitions pour laisser le temps de lire. Rythme dynamique mais naturel.
   Pendant un coup de fouet, le flou de mouvement est voulu ; à l'arrivée, l'image doit être nette et lisible.
3. **Pas de titre d'épisode** à l'écran.
4. **Écrans de téléphone repris tels quels** depuis les vraies captures (`assets/s2`, `assets/s5`), jamais redessinés.
5. **Pas de main ni de doigt sur le téléphone** : indicateur rond façon « assistive touch ».
6. **Pas de personnage assis en pied** : plan serré sans les jambes.
7. **Voix : mots et intonation intouchables.** Le traitement du son (fins de phrases, pièce, mixage) est autorisé
   depuis le 8 décembre, à la demande d'Alexandre. Toujours relire le film final avec Whisper.
8. **Montrer des images fixes avant de produire tout le film** quand on change de direction.

## Zones de sécurité Instagram (ajoutées le 7 décembre)

L'interface des Reels masque le haut (environ 220 px), le bas (environ 380 px : nom du compte, légende, musique)
et la colonne d'icônes à droite (x > 950 entre y 1000 et 1540). Corrections faites sur l'épisode 6 :

* caméra des cases étroites A2, B1 et C1 remontée de 60 px sur la planche, pour que les récitatifs sortent de la bande du haut ;
* encart « Marc dépité » et pastille « Cliente perdue » déplacés au dessus de la colonne d'icônes ;
* pastille « Demande envoyée », chrono « 30 s » et « PFFF… » remontés hors de la légende ;
* logo final placé sous le bouton « Écris DEVIS en commentaire » (il était à y 1810, caché par la légende) ;
* v2 : onomatopées « PLIC ! » (accroche), « TAP », « FIOUUU ! » et « POP ! » décalées vers la gauche, car les zooms
  d'impact les poussaient vers la colonne d'icônes ou la légende.

Contrôle : extraire une image toutes les 1,5 s et superposer les trois zones avant chaque livraison.

## Fichiers

| Fichier | Rôle |
|---|---|
| `bd.html` | Orchestrateur : caméra (`SHOTS`), textes (`R`), surimpressions (`overlays`), final (`drawFinal`), `renderFrame(t)` |
| `bd_panels.js` | Recalage audio (`RT`, `nt`, `ot`), cases (`PANELS`), rendu de chaque case (`RENDER`) |
| `bd_fx.js` | Dynamique de BD `FX` : caméra (accroche, transitions, impacts), flou de mouvement, effets d'écran et de planche |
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
| `son/voix.py`, `son/musique.py`, `son/mix.py` | Fabrication du son : voix, musique originale, bruitages et mixage |
| `reference/` | Fiche de Gaspard, casting de Sophie et Marc, planche contact de la v3 |
| `rendu.js` | Rendu images fixes et film (remplace `rv.py` du pack) |

## Créer un nouvel épisode dans ce format

1. Copier ce dossier `bd/` dans le dossier du nouvel épisode.
2. Écrire le script et la voix comme d'habitude (`voix-kit`), puis découper l'histoire en **6 cases** (une idée par case).
3. Adapter `PANELS` (fenêtres vivantes), `SHOTS` (caméra), `R` (textes mot à mot calés sur la voix) et les fonctions `renderXX`.
   Dans `bd_fx.js`, adapter l'accroche (`ACC`), les transitions (`TR`), les impacts (`EV`) et les effets de `FX.sous` et `FX.sur`.
   Dans `son/`, adapter les blocs de voix (`BLOCS`, `FINS`), les sections de la musique et la liste des bruitages.
4. Si l'on veut des respirations, recaler l'audio sur la grille du tempo (`RT` dans `bd_panels.js`) en insérant des mesures
   de musique sans voix, jamais une piste instrumentale séparée par IA.
5. Images fixes, puis contrôle des zones de sécurité, puis film complet, puis relecture Whisper de chaque réplique.
