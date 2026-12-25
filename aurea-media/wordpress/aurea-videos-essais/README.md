Essais de l'extension Aurea Vidéos sur un WordPress local : `faux.php` (mu-plugin) simule Meta et Buffer, les scripts parcourent l'application (Playwright). Aucune donnée réelle.

`lecture.php` : lecture des réseaux, gains de chaque jour, pannes, verrou, notifications. `telephone.js` : parcours sur iPhone simulé, menu des quatre applications, réponses propres même avec une extension de cache (à lancer avec WP Optimize actif). Lancer les parcours l'un après l'autre : ils partagent la même base.

« Ce qui marche » : `node --test marche.test.js` pour les calculs, `php marche.php <dossier WordPress> <hôte>` pour remplir le site d'essai de vidéos inventées, puis `node marche.js <adresse>` pour les gestes.
