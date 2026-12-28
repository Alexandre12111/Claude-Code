Essais de l'extension Aurea Vidéos sur un WordPress local : `faux.php` (mu-plugin) simule Meta et Buffer, les scripts parcourent l'application (Playwright). Aucune donnée réelle.

`lecture.php` : lecture des réseaux, gains de chaque jour, pannes, verrou, notifications. `telephone.js` : parcours sur iPhone simulé, menu des quatre applications, réponses propres même avec une extension de cache (à lancer avec WP Optimize actif). Lancer les parcours l'un après l'autre : ils partagent la même base.

« Ce qui marche » : `node --test marche.test.js` pour les calculs, `php marche.php <dossier WordPress> <hôte>` pour remplir le site d'essai de vidéos inventées, puis `node marche.js <adresse>` pour les gestes.

« Analyse » : `node --test analyse.test.js` pour les calculs (vidéos qui percent, points communs, diagnostic, prudence sur le hasard), `php decolle.php <dossier WordPress> <hôte>` pour l'alerte « ça décolle ». Relancer `marche.php` avant `marche.js` : ce parcours modifie les idées gardées.

« Une vidéo, plusieurs réseaux » : `php groupe.php <dossier WordPress>` rejoue les cas de regroupement et le flux public YouTube dans des tables à part, supprimées à la fin.
