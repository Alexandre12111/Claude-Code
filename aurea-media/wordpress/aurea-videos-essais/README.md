Essais de l'extension Aurea Vidéos sur un WordPress local : `faux.php` (mu-plugin) simule Meta et Buffer, les scripts parcourent l'application (Playwright). Aucune donnée réelle.

`lecture.php` : lecture des réseaux, gains de chaque jour, pannes, verrou, notifications. `telephone.js` : parcours sur iPhone simulé, menu des quatre applications, réponses propres même avec une extension de cache (à lancer avec WP Optimize actif). Lancer les parcours l'un après l'autre : ils partagent la même base.

« Ce qui marche » : `node --test marche.test.js` pour les calculs, `php marche.php <dossier WordPress> <hôte>` pour remplir le site d'essai de vidéos inventées, puis `node marche.js <adresse>` pour les gestes.

« Analyse » : `node --test analyse.test.js` pour les calculs (vidéos qui percent, points communs, diagnostic, prudence sur le hasard), `php decolle.php <dossier WordPress> <hôte>` pour l'alerte « ça décolle ». Relancer `marche.php` avant `marche.js` : ce parcours modifie les idées gardées.

« Une vidéo, plusieurs réseaux » : `php groupe.php <dossier WordPress>` rejoue les cas de regroupement et le flux public YouTube dans des tables à part, supprimées à la fin.

« Inspiration » : `claude.php` simule l'API de Claude (`FAUX_DIR=<dossier> php -S 127.0.0.1:8097 claude.php`), `faux.php` simule un autre compte Instagram et pointe l'application vers ce faux serveur. `node --test inspire.test.js` pour les calculs, `FAUX_DIR=<dossier> php inspire.php <dossier WordPress> <hôte>` pour la lecture, les fiches, les coûts et les pannes, `FAUX_DIR=<dossier> node inspire.e2e.js <adresse> <dossier WordPress>` pour le parcours complet sur iPhone simulé (arrêt, reprise, coupure, crédit épuisé, textes piégés). Il faut une courte vidéo VP8 dans `wp-content/video.webm` : le navigateur d'essai ne lit pas le H.264.

« Relier votre Claude » : `php lien.php <dossier WordPress> <hôte>` pour les droits, le protocole, les tailles et la vérification des réponses, puis `node lien.e2e.js <adresse> <dossier WordPress> <dossier captures>` pour le parcours sur iPhone simulé (`MCP_SDK=<dossier>` : même parcours avec le client officiel `@modelcontextprotocol/sdk`). Le site d'essai doit accepter les mots de passe d'application en http : `add_filter( 'wp_is_application_passwords_available', '__return_true' )`.

« YouTube » : `faux-youtube.php` (mu-plugin, avec `faux.php`) simule Google. `php youtube.php <dossier WordPress> <adresse>` : connexion, droits, envoi, double envoi, lecture à côté de Buffer, commentaires, pannes (il vide les tables d'essai : relancer `marche.php` ou `lecture.php` ensuite). Puis `node youtube.e2e.js <adresse> <dossier WordPress> <dossier captures>` pour les réglages sur iPhone simulé et ordinateur. Avec `php -S`, passer un fichier d'aiguillage qui envoie vers `index.php` toute adresse sans fichier, sinon `sw.js` répond 404.
