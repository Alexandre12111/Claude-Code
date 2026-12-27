# Épisodes 15 à 47 « Si j'étais … »

Même trame que l'épisode 14 (accroche, une situation, trois points, la solution, « Commente MÉTIER »), un univers par métier : couvreur, garagiste, peintre, paysagiste, menuisier (ép. 15 à 19), puis maçon, coiffeur, restaurateur, carreleur, coach sportif, déménageur et photographe (ép. 20 à 26), puis vitrier, esthéticienne, boulanger, agent immobilier, traiteur, toiletteur et cuisiniste (ép. 27 à 33), puis ramoneur, élagueur, dératiseur, storiste, informaticien, chauffeur de taxi et dépanneur électroménager (ép. 34 à 40), puis façadier, fleuriste, plaquiste, tatoueur, moniteur d’auto-école, pisciniste et couturier (ép. 41 à 47). Le dossier garde son premier nom, `ep15-19-metiers`, car les scripts de publication s'en servent.

| Dossier | Contenu |
|---|---|
| `moteur/` | code commun : `fiches.js` (mots repères et découpage par épisode), `tl.js` (temps), `scenes.js` (scènes par métier), `ouvertures.js` et `ouvertures2.js` (première scène propre au métier), `bg_metiers.js` (décors), `couverture.js` (miniatures), `son/` |
| `sites/` | pages Google, ChatGPT, téléphone et sites des douze entreprises fictives ; `node capturer.js [métier,métier]` |
| `epXX-métier/` | `script.json` (texte validé), `timing.js`, `LEGENDES.md`, miniature |

Fabrication d'un épisode, depuis `moteur/`, avec `export EP=ep15-couvreur` :

1. voix : `../../../../voix-kit` (voix de l'ép. 14 : référence `ancienne`, sans `TIMBRE`), puis `NEUTRE=1 RESTAURE=1 python3 calage.py <kit> <dossier>`
2. `python3 faire_timing.py && node dump_tl.js`
3. `python3 son/voix.py && python3 son/musique.py && python3 son/mix.py`
4. `node rendu.js film ../$EP/film.mp4 --workers 4`, puis ajout du son avec ffmpeg
5. `node couverture.js`

Les voix, les vidéos et les fichiers de calage ne sont pas versionnés.
