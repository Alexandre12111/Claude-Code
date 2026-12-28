# Aurea Vidéos

Extension WordPress privée : statistiques, commentaires et vidéos à venir sur Instagram, Facebook, TikTok, YouTube et la fiche Google.
Adresse : `https://aurea-media.fr/stats/` (« videos » est déjà redirigé vers Motion Design pour les visiteurs).

- Instagram et Facebook : API Graph de Meta. TikTok, YouTube et fiche Google : API de Buffer (seulement ce qui est publié par Buffer).
- Clés saisies dans les Réglages de l'application, chiffrées (AES 256 GCM) avec les clés secrètes de WordPress, jamais renvoyées.
- Session propre à l'application, Face ID par clé d'accès WebAuthn, notifications Web Push sans service tiers.
- Chaque action attend six secondes (« Annuler ») avant de partir.
- Lecture toutes les quinze minutes par WP Cron, ou par l'adresse privée affichée dans les Réglages.
- Toute réponse de données passe par `AV_App::raw()` : sans cela, une extension de cache (WP Optimize) ajoute une ligne après le JSON quand le visiteur n'est pas connecté à WordPress.
- « Inspiration » : lecture d'un autre compte Instagram par Business Discovery (API officielle de Meta, comptes publics et professionnels seulement), jamais de scraping. Les images clés sont extraites dans le navigateur (`assets/inspire.js`), Claude rédige une fiche par vidéo puis la comparaison (`includes/class-inspire.php`, `ia/client.php`). Une fiche déjà faite n'est jamais redemandée. Demande PHP 8.1 pour cette partie seulement.
- `ia/vendor` (SDK PHP officiel d'Anthropic, allégé) n'est pas dans Git : le fabriquer avec `sh aurea-videos/ia/construire.sh`.
- Fabriquer le zip, depuis le dossier parent : `rm -f aurea-videos.zip && zip -qr aurea-videos.zip aurea-videos` (vérifier que `aurea-videos/ia/vendor` y est). Essais sur réseaux fictifs : `../aurea-videos-essais/`.
