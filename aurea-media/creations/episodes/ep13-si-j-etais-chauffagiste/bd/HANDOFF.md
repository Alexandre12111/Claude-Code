# Aurea Media · Reel ep06 « BD animée » — pack de reprise

> Ce document passe le relais à une nouvelle session Claude. Lis-le en entier avant de toucher au code.
> Interlocuteur : **Roman** (designer, très exigeant sur l'harmonie optique, la discipline de marque et la qualité premium). On échange **en français**.

---

## 0. En une minute

- **Projet :** refonte complète de l'animation « ep06-cartoon-1080x1920.mp4 » d'**Aurea Media** (agence qui crée des sites pour artisans). C'est un **reel Instagram vertical** de 1080×1920 à 30 i/s. On garde la voix-off et l'histoire.
- **Statut :**
  - **v1** (dessin animé classique) : **verrouillée**.
  - **v2** : nouveau concept « bande dessinée animée », **validé** par Roman : « L'esprit bande dessinée est bien plus chouette et le storyboard est cohérent. On focus sur une version comme ça. »
  - **v3** : la v2 avec ses retours appliqués. **Livrée le 7 déc. 2026 : `ep06 reel v3 BD.mp4`, en attente de son retour.**
- **Retours appliqués en v3 :**
  1. Bulles de dialogue modernisées.
  2. Encadrés de narration (anciens « post-it » jaunes) redessinés.
  3. DA rapprochée de la charte https://aurea-media.fr.
  4. Correction d'un **écho de mots en fin de phrase** dans l'audio.
- **Pour rendre la vidéo :** `code/bd.html` (canvas piloté par Playwright) → `rv.py` → ffmpeg, puis mixage avec `audio/audio_v3.wav`. Commandes au §8.

---

## 1. Histoire (voix-off, inchangée)

Sophie a une fuite d'eau à 22 h.
- Elle trouve le site de Marc, le plombier. Le site n'a ni formulaire ni devis et il est trop tard pour appeler : elle ferme la page.
- Le lendemain matin, elle appelle un autre plombier (« Plomberie Express ») : Marc perd une cliente.
- Gaspard, le castor mascotte d'Aurea, présente la solution : une demande de devis en 3 questions (quel problème, où, pour quand, plus une photo).
- Avec ce formulaire, Sophie envoie sa demande en 30 secondes depuis son canapé. Le matin, Marc la rappelle en premier.
- Appel à l'action final : écrire « DEVIS » en commentaire.

Personnages :
- **Gaspard** : castor, casque de chantier jaune, tablier bleu marqué du logo Aurea. Son design est **validé**.
- **Sophie** : la cliente (lunettes rondes, chignon roux, gilet rose).
- **Marc** : le plombier (barbe rousse, bleu de travail).

---

## 2. Règles validées par Roman (à respecter toujours)

1. **Les mouvements de bras doivent toujours être fluides. C'est sa priorité n°1.** Utiliser des clés lissées (`E.smooth`, tangentes bornées), du suivi (`E.lag`) et du flou de mouvement. Jamais de bras qui « claque ».
2. **Le tempo et le rythme comptent énormément.** Il veut des **temps de respiration** dans les transitions, pour que le spectateur ait le temps d'assimiler l'information. Le film doit rester dynamique, un peu décalé mais sérieux dans l'ensemble, avec un rythme naturel.
3. **Aucun titre d'épisode** à l'écran (pas de « Gaspard – Épisode 6 ») : ce sont des reels.
4. **Les écrans de téléphone sont une copie fidèle de l'app du client.** On les reprend **tels quels**, à partir des images extraites de la source (`code/assets/s2`, `s5`). On ne les redessine pas.
5. **Pas de main ni de doigt qui navigue sur le téléphone.** On les remplace par un **indicateur type « assistive touch »** (pastille ronde qui se déplace et pulse au tap).
6. **Pas de posture assise en pied** (canapé) : le rendu était jugé peu qualitatif. On fait un **plan serré**, sans les jambes.
7. **L'audio d'origine fait foi.** Roman a trouvé que mon « master » (EQ et compression) dégradait le son : **plus aucun traitement de mastering**. On fait seulement du recalage temporel, sans altérer la voix.
8. Il veut **voir avant de produire tout le film** (planches, images fixes, tests) quand on change de direction.

---

## 3. Historique des versions (dossier du Mac de Roman)


| Fichier | Contenu | Statut |
|---|---|---|
| 01 Gaspard character sheet v1.png | Relift de Gaspard | Validé |
| 02 Casting Sophie Marc v1.png | Personnages humains | OK |
| 03 Plan pilote cuisine nuit.mp4, 04 Test animation Gaspard.mp4, 05 Styleframe La solution.jpg | Tests v1 | Historique |
| ep06 reel v1.mp4 | Dessin animé classique (décors animés légèrement flous, personnage net au premier plan) | **Verrouillé** |
| ep06 reel v2 BD.mp4 | Concept BD animée | Validé comme direction |
| **ep06 reel v3 BD.mp4** | v2 + bulles et récitatifs modernisés, DA Aurea, audio corrigé | **Dernière livraison, en attente de retour** |

---

## 4. Direction artistique v3

### 4.1 Le concept « BD animée »

- Une **planche de BD** de 2240×4400 contient **6 cases** sur 3 rangées (A1/A2, B1/B2, C1/C2), sur papier crème avec encrage noir et grain.
- Une **caméra** passe de case en case, avec un léger dézoom pendant les transitions. À la fin, elle dézoome pour montrer **toute la planche**.
- Chaque case est **vivante** (animée) pendant sa fenêtre et figée en dehors.
- Le rendu est celui de l'impression : **trame Ben-Day** (points demi-teinte) dans les décors et les ombres des personnages (`window.BD = {dot: 2.4}` active une ombre en trame dans les rigs), et des onomatopées extrudées en police Bangers.
- **Final :** Gaspard « saute hors de la planche » (« POP ! »), avec une bulle « Toi aussi ? », le bouton doré d'appel à l'action et le logo.

### 4.2 Charte Aurea (relevée sur aurea-media.fr)

| Jeton | Valeur |
|---|---|
| Noir | `#0A0A0A` |
| Carte | `#151513` / `#1B1B19` |
| Crème | `#F5F5F0` |
| **Or** | `#C9A961` (foncé `#B8934E`, surlignage `#DCC07E`) |
| Gris discret | `#AEAEA8` |
| Titres | **Bricolage Grotesque** |
| Texte | **Geist** |
| Étiquettes | **Geist Mono** en majuscules, précédées d'un point doré (ex. « ● EN BREF ») |
| Formes | rayons de 12 à 22 px, boutons en pilule, cartes sombres façon verre avec filet or, halo doré radial sur fond noir |

Dans la vidéo :
- Encre BD `#0E0D0B`, papier `#F5F2EA`.
- Fond derrière la planche : noir avec un halo doré.
- L'insert horloge et l'insert chrono passent à l'or.
- Les onomatopées liées à Gaspard sont dorées (HOP, DING, AAAH, POP).

### 4.3 Composants graphiques (`code/bd.js`, objet `BDK`)

- **`BDK.recitatif(g,x,y,words,t,o)`** : encadré de narration.
  - Carte sombre `#151513`, filet or, contour encre de 3 px, ombre douce.
  - Étiquette Geist Mono optionnelle (`o.label`, ex. « 22:00 ») précédée d'un point doré.
  - Texte en Bricolage 700 crème ; les mots-clés (`w.hl`) passent en or `#DCC07E`.
  - Le texte apparaît **mot à mot, calé sur la voix**, et la carte grandit ligne par ligne.
  - Options : `fs`, `maxW`, `tIn`, `tOut`, `rot`, `label`.
- **`BDK.balloon(g,x,y,text,tail,t,t0,o)`** : bulle de dialogue moderne.
  - Corps arrondi `#FDFBF6`, contour de 3,5 px, ombre douce, queue courbe vers `tail{x,y}`, texte Bricolage.
  - `o.phone` ajoute un badge téléphone doré.
- **`BDK.pill(g,x,y,text,t,t0,o)`** : pastille de statut.
  - Carte sombre avec un point de couleur (`o.dot`), ou or plein (`o.gold`), ou une icône (`o.icon(g,fs)`).
  - Exemples : « Cliente perdue » (point rouge), « Demande envoyée » (coche verte), « En premier » (or plein avec médaille), et les 4 questions du formulaire (numéro doré).
- **`BDK.sfx`** : onomatopée en Bangers, extrudée, en couleurs c1/c2, avec un rebond en ressort.
- **`BDK.frame`**, **`BDK.halftone`**, **`BDK.paper`**, **`BDK.burstLines`** : cadre de case, trame, papier, traits de vitesse.
- **`ST.*`** (`stickers.js`) : icônes (horloge, chrono, avion, coche, médaille…), `ST.pop` (ressort d'apparition) et `ST.ring` (onde).

---

## 5. Storyboard et timing (timeline v3, durée 36,49 s)

### 5.1 Cases

Coordonnées sur la planche. La fenêtre « vivante » est en temps v3.

| Case | Position (x, y, l, h) | Vivante | Contenu |
|---|---|---|---|
| A1 | 60, 60, 1240×1440 | 0–4,4 s | Cuisine de nuit : Sophie et sa lampe torche, la fuite (« PLIC ! »), insert horloge 22:00 |
| A2 | 1340, 60, 840×1440 | 3,4–12,86 | Le téléphone avec le **site de Marc** (écrans d'origine) et l'assistive touch. « FERMÉ ! », inserts formulaire et devis barrés, « PFFF… » |
| B1 | 60, 1540, 840×1400 | 11,86–16,65 | Le matin, Sophie appelle « Plomberie Express », une camionnette passe (« VROUM »). Insert : Marc dépité, pastille « Cliente perdue » |
| B2 | 940, 1540, 1240×1400 | 15,65–24,9 | Atelier doré : Gaspard (« HOP ! »), bulle « La solution ? », **formulaire en 3 questions** (écrans d'origine) avec les pastilles numérotées reliées aux champs |
| C1 | 60, 2980, 840×1360 | 23,87–29,7 | Plan serré sur Sophie, de nuit : l'avion de la demande part (« FIOUUU ! »), « Demande envoyée », chrono 30 s, « AAAH… » |
| C2 | 940, 2980, 1240×1360 | 28,69–33,9 | Rue le matin : notification, « DING ! », Marc appelle, bulle « Bonjour Sophie ! », pastille dorée « En premier » |
| Final | Écran entier | 34,0–36,49 | Planche assombrie, Gaspard sort de la page (« POP ! »), « Toi aussi ? », bouton « Écris « DEVIS » en commentaire → », logo, fondu au noir à 36,15 s |

### 5.2 Caméra (`SHOTS` dans `bd.html`)

Les cadrages s'enchaînent en ease-in-out, avec une baisse de zoom de 0,2 pendant chaque trajet.

| Temps | Centre | Zoom | Case |
|---|---|---|---|
| 0–3,40 | (650, 800) | 0,86 → 0,98 | A1 |
| 4,40–11,86 | (1760, 780) | 1,19 → 1,25 | A2 |
| 12,86–15,65 | (480, 2240) | 1,19 → 1,24 | B1 |
| 16,65–23,87 | (1560, 2240) | 0,83 → 0,87 | B2 |
| 24,87–28,69 | (480, 3660) | 1,19 → 1,24 | C1 |
| 29,69–32,74 | (1560, 3660) | 0,83 → 0,87 | C2 |
| 33,95 → fin | (1120, 2200) | 0,405 | Planche entière |

### 5.3 Voix-off : temps d'origine et temps v3

| Original | v3 | Texte |
|---|---|---|
| 1,00–1,60 | 1,00–1,60 | 22 heures. |
| 1,95–3,15 | 1,95–3,15 | Sophie a une fuite sous l'évier. |
| 3,58–4,85 | 4,58–5,85 | Elle trouve le site de Marc. |
| 5,05–5,88 | 6,05–6,88 | Mais à cette heure-ci, |
| 5,95–6,88 | 6,95–7,88 | impossible d'appeler. |
| 7,40–8,70 | 8,40–9,70 | Pas de formulaire, pas de devis. |
| 8,95–9,75 | 10,45–11,25 | Elle ferme la page. |
| 10,45–11,62 | 12,95–14,12 | Le lendemain matin, |
| 11,85–12,95 | 14,35–15,45 | elle appelle un autre plombier. |
| 13,42 | 16,91 | (apparition de la bulle « La solution ? ») |
| 14,85–16,62 | 18,34–20,11 | Une demande de devis en 3 questions. |
| 17,05–17,70 | 21,04–21,69 | Quel problème ? |
| 17,85–18,22 | 21,84–22,21 | Où ? |
| 18,30–18,85 | 22,29–22,84 | Pour quand ? |
| 19,05–19,72 | 23,04–23,71 | Et une photo. |
| 20,10–22,60 | 25,09–27,59 | Sophie envoie sa demande en 30 secondes, |
| 22,80–23,75 | 27,79–29,74 | depuis son canapé. |
| 24,40–26,80 | 30,39–33,79 | Le matin, Marc la rappelle en premier. |

---

## 6. Audio

### Source et recalage

- La source est `audio/audio_orig.wav`, extraite de la vidéo d'origine (29,50 s, 48 kHz, stéréo) : voix et musique sont mélangées.
- Pour créer les respirations, on a **inséré des mesures de musique** à 8 points de coupe, sur la grille de tempo :
  - 120 BPM, période `P = 0,49923 s`, phase 0,085 ;
  - coupes (temps d'origine) `[3.40, 8.76, 10.36, 13.15, 16.85, 19.88, 23.70, 26.75]` ;
  - temps insérés `N = [2,1,2,2,1,2,2,2]`.
  - Durée totale : 36,493 s (voir `audio/retime.json`).
- Deux fonctions convertissent les temps (dans `bd_panels.js`) :
  - `nt(o)` : temps d'origine → temps v3 ;
  - `ot(n)` : temps v3 → temps d'origine. Elle sert à rejouer les animations d'écran d'origine.

### La correction de l'écho (v3)

- **Le problème :** en v2, les morceaux insérés venaient de la piste instrumentale séparée par IA (audio-separator, modèle UVR-MDX-NET-Voc_FT). Il y restait des **résidus de voix**, qui faisaient entendre la fin des mots en écho.
- **La correction :** les morceaux insérés proviennent maintenant de l'**outro d'origine, qui ne contient pas de voix** :
  - calés sur la grille (modulo 2 temps) ;
  - volume aligné sur la musique locale ;
  - fondus enchaînés de 30 ms ;
  - prélevés avant le fondu final de la source (fenêtre qui s'arrête à 29,18 s, le fondu commençant vers 29,25 s).
- **`audio/audio_v3.wav` est le master à utiliser.** Le recalage est exact à l'échantillon près (vérifié par corrélation croisée, décalage 0).
- La musique est harmoniquement statique, donc des insertions alignées sur la grille passent sans couture.

### Si une nouvelle durée est demandée

- Modifier `RT` dans `bd_panels.js` et **régénérer l'audio** avec la même méthode (morceaux tirés de l'outro sans voix).
- **Ne jamais** reprendre la piste instrumentale séparée.
- **Ne jamais** appliquer d'EQ ou de compression.
- La voix isolée n'a jamais été fournie par le client.

---

## 7. Architecture technique (`code/`)

### Moteur et personnages

- **`engine.js` (objet `E`)** :
  - easings, `E.smooth(t, keys)` (Hermite / Catmull-Rom à tangentes bornées ; la clé `[t, v, 'h']` crée un maintien) ;
  - `E.lag` (suivi), `E.spring`, `E.prog`, `E.noise` ;
  - `E.svgImage` (SVG vers image, avec les polices injectées depuis `fontdata.js`, indispensable pour le texte dans les SVG) ;
  - `E.blurredSprite` (flou de mouvement par accumulation de sous-images), grain, vignette.
- **`gaspard.js`** : rig vectoriel en SVG, appelé par `Gaspard(pose)` (avec `Gaspard.defs`). Une pose contient :
  - `x, y, s, squash, lean, bob, tail` ;
  - `head{turn, rot}` ;
  - `face{mouth, mouthOpen, lidL, lidR, px, browL{dy,rot}, browR}` ;
  - `armL` / `armR{sh, el, hand: 'open'|'relax'|'fist', hrot}` ;
  - `legs{l, r}`, `shadow`.
- **`human.js`** : Sophie et Marc, appelés par `Human('sophie'|'marc', pose)`.
  - Accessoires : `phone`, `phoneEar`, `flashlight`, `hold`.
  - Mode assis disponible, mais à éviter : voir la règle 6.
  - `p.lw` règle l'épaisseur de trait.

### Éléments graphiques et décors

- **`stickers.js` (`ST`)** : icônes, pops, anneaux, pilules (ancien système, encore utilisé pour les icônes).
- **`ui.js`** : mockups de téléphone.
- **`bg_kitchen.js`, `bg_sets.js`, `bg_atelier.js`** : décors SVG (cuisine nuit/jour, salon, rue de Paris, atelier doré).
- **`ep_common.js`, `ep_scenes.js`** : code de la v1, **réutilisé** par la v3 :
  - `phoneBody` et `phoneScreen` ;
  - `seqFrame` (lit `assets/s2|s5/NNN.jpg`) ;
  - `drawS2Screen`, `tapState` (assistive touch) ;
  - les poses de Sophie et de Marc, `drawNotif`, `plane`.
  - `episode.html` est l'orchestrateur de la v1 verrouillée, gardé pour référence.

### La planche BD

- **`bd.js` (`BDK`)** : outils BD et composants de marque (voir §4.3).
- **`bd_panels.js`** :
  - `RT`, `nt`, `ot` ;
  - `PANELS` et `PAGE` ;
  - les post-traitements de trame `bdNight` et `bdDay` ;
  - une fonction de rendu par case (`renderA1` … `renderC2`, via l'objet `RENDER`).
- **`bd.html`** : orchestrateur de la v3.
  - `init()` : précalcule les décors, le papier, le grain et charge les polices.
  - `panelImage()` : en dehors de sa fenêtre, une case est servie par un **instantané avant/après**, ce qui rend le rendu déterministe même découpé en morceaux.
  - `SHOTS`, `camAt()` : caméra.
  - `R` : textes de narration, découpés mot à mot avec leurs temps.
  - `overlays()` : récitatifs, bulles, onomatopées, inserts, pastilles, placés en coordonnées planche.
  - `drawFinal()`.
  - `window.renderFrame(t)` renvoie une image JPEG en dataURL.
- **`rv.py`** : lance Chrome via Playwright, appelle `renderFrame` image par image et envoie le flux à ffmpeg (libx264, crf 17).
- **`assets/`** :
  - `s2/` : écrans du site de Marc, issus de la source (indices propres 2–76) ;
  - `s5/` : écrans du formulaire (à partir de 15,3 s, temps d'origine) ;
  - `s2_hours.png`, `s2_lock.png`, `s5_strip.png` : correctifs d'écran ;
  - `aurea_logo_hd.png` : logo fourni par Roman (430×142, fond transparent).
- **`fonts/` + `fonts.css`** : Bricolage, Geist, Geist Mono, Bangers, Shantell, Plus Jakarta Sans, Fraunces (woff2).

---

## 8. Rendre la vidéo

**Prérequis :**
- Google Chrome (`rv.py` pointe vers `/usr/bin/google-chrome` ; à adapter sinon) ;
- Python 3 avec `playwright` ;
- ffmpeg.

```bash
cd code
# images fixes de contrôle (vérifier avant tout rendu complet)
python3 rv.py "$PWD/bd.html" --stills 2.6,7.0,14.9,22.6,26.0,32.5,35.9 /tmp/bd

# rendu en 2 morceaux parallèles (~2,5 min au total, ~0,25 s par image et par processus)
python3 rv.py "$PWD/bd.html" "$PWD/bdA.mp4" 0 18.3 30 &
python3 rv.py "$PWD/bd.html" "$PWD/bdB.mp4" 18.3 36.5 30 &
wait

printf "file '%s'\nfile '%s'\n" "$PWD/bdA.mp4" "$PWD/bdB.mp4" > /tmp/cc.txt
ffmpeg -y -f concat -safe 0 -i /tmp/cc.txt -c copy /tmp/bdv.mp4
ffmpeg -y -i /tmp/bdv.mp4 -i ../audio/audio_v3.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest "ep06 reel vX BD.mp4"
```

- La jonction entre les morceaux est invisible (vérifiée à 18,2 et 18,4 s).
- Les images ne sont pas identiques au bit près, car le grain est aléatoire ; c'est normal.

---

## 9. Pièges connus

- **Polices dans les SVG :** un SVG rendu comme image ne voit pas les polices de la page. Il faut injecter `FONTCSS` (base64) dans le SVG. Côté canvas, il faut précharger les polices avec `document.fonts.load` dans `init()` avant le premier rendu.
- **Bras :** toujours passer par `SM`/`E.smooth` avec des clés espacées, ajouter `E.lag` sur l'avant-bras et du flou de mouvement sur les gestes rapides. Contrôler sur des images fixes rapprochées.
- **Écrans de téléphone :** ne rien redessiner. Utiliser `seqFrame` + `ot()` pour rejouer le défilement d'origine. Les correctifs (`s2_hours`, `s5_strip` à y 1075) masquent des artefacts de la source.
- **Textes :** casse normale, pas de majuscules partout. Les mots-clés en or sont passés dans `W_(texte, t0, t1, [mots_hl])`.
- **Remise des fichiers sur le Mac de Roman :** au-delà d'environ 25 Mo, un commit direct échoue (HTTP 400). Il faut d'abord envoyer le fichier avec SendUserFile, puis le committer avec son `fileUuid`.

---

## 10. Suite possible et points d'attention

- **Recueillir le retour de Roman sur la v3**, puis ajuster par petites touches : rendre seulement les morceaux concernés et garder `audio_v3.wav`.
- À vérifier si besoin : les **zones de sécurité Instagram**. La légende et les boutons du reel recouvrent le bas et la droite de l'écran. Le logo final est à y≈1810 ; le bouton d'appel à l'action est en haut, à y≈330.
- Ce même pipeline peut servir aux autres épisodes : planche, cases vivantes, composants de marque et recalage audio sur la grille.

---

## 11. Contenu du pack

```
00 LISEZ-MOI HANDOFF.md      ← ce document
code/                        ← tout le nécessaire pour rendre la v3 (et la v1 : episode.html)
audio/audio_v3.wav           ← master v3 (36,493 s, à utiliser)
audio/audio_orig.wav         ← audio de la source (29,50 s)
audio/retime.json            ← paramètres de recalage
source/ep06-cartoon-1080x1920.mp4   ← vidéo d'origine du client
reference/ep06 reel v3 BD proxy 540p.mp4   ← aperçu basse définition de la v3 livrée
reference/v3 planche contact.jpg           ← 12 images clés de la v3
reference/Gaspard character sheet v1.jpg, Casting Sophie Marc v1.jpg
```
