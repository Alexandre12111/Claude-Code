# Installer Aurea Vidéos

## 1. Sur ton site
1. WordPress, Extensions, Ajouter, Téléverser une extension.
2. Choisis `aurea-videos.zip`, installe puis active.
3. Ouvre `https://aurea-media.fr/stats/` et connecte toi avec WordPress.

## 2. Connecter tes réseaux (Réglages, Mes réseaux)
- **Meta** (Instagram et Facebook) : le jeton de ton utilisateur système. Les étapes et les cases à cocher sont écrites dans la fenêtre. Ne révoque pas l'ancien jeton : il sert à publier tes vidéos.
- **Buffer** (TikTok, YouTube, fiche Google) : une clé API créée dans Buffer.

- **YouTube** : ton propre accès chez Google, voir juste en dessous.

Colle ces clés uniquement dans l'application, jamais dans une conversation. La première lecture prend une minute environ.

## Relier YouTube (version 1.5.0)
À faire une fois, sur ordinateur, avec le compte Google propriétaire de ta chaîne. Gratuit, sans carte bancaire. Les noms des boutons de Google peuvent varier un peu.

1. Dans Aurea Vidéos : Réglages, YouTube, **Relier**. Laisse cette fenêtre ouverte et touche « Copier » sous l'adresse de retour : `https://aurea-media.fr/stats/youtube/retour`.
2. Ouvre https://console.cloud.google.com/auth/overview/personal (le « mode personnel » de Google). Crée un **nouveau projet** nommé « Aurea Videos » : le choix du mode personnel est définitif pour ce projet.
3. Type d'application : **Application Web**. Dans « URI de redirection autorisés », colle l'adresse copiée. Valide.
4. Google affiche un **ID client** et un **code secret**. Colle les dans la fenêtre d'Aurea Vidéos, jamais dans une conversation.
5. Dans le même projet, ouvre https://console.cloud.google.com/apis/library/youtube.googleapis.com et touche **Activer**.
6. Reviens dans Aurea Vidéos : **Continuer avec Google**, choisis ton compte et ta chaîne, accepte. Google annonce un accès large (voir, modifier, supprimer) : c'est le seul qui permet à la fois d'envoyer et de lire les commentaires. L'extension n'a aucune fonction pour supprimer une vidéo.
7. Les Réglages affichent « Relié » et le nom de ta chaîne.

Si ça bloque :
- « redirect_uri_mismatch » : l'adresse de retour n'est pas exactement la même chez Google.
- « Activez YouTube Data API v3 » : fais l'étape 5, attends une minute, recommence.
- Google refuse ton compte ou ne propose pas ta chaîne : elle est sans doute rattachée à un compte de marque. Ne force pas, demande à Claude l'autre réglage (projet « Externe » publié « En production »).

Pour couper l'accès : Réglages, YouTube, Gérer, Déconnecter. Ou chez Google : https://myaccount.google.com/connections

## 3. Sur ton iPhone (iOS 16.4 au minimum)
1. Dans Safari, ouvre `aurea-media.fr/stats`.
2. Touche Partager, puis « Sur l'écran d'accueil ».
3. Ouvre l'application depuis sa nouvelle icône et connecte toi une fois avec WordPress.
4. Réglages, Connexion : active **Face ID**.
5. Réglages, Notifications : touche **Activer**, accepte, puis « Essayer ».

## 4. Conseillé : une lecture régulière
WordPress relit les réseaux quand ton site reçoit des visites. Pour que ce soit régulier, crée chez ton hébergeur une tâche cron toutes les 10 minutes vers l'adresse privée affichée en bas des Réglages.
