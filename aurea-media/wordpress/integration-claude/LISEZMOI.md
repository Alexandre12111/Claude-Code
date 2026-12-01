# Intégration Claude (extension WordPress)

Donne à Claude un accès **limité, révocable et journalisé** au site aurea-media.fr, par l'API REST de WordPress.

## Ce que Claude peut faire
- Lire et modifier les **pages, articles, réalisations et médias** (rôle Éditeur).
- Lire et modifier les **réglages SEO Rank Math** de chaque contenu : titre SEO, méta description, mot-clé principal, URL canonique, robots, titre et description Facebook.
- Lire les **statistiques Independent Analytics** (lecture seule, chiffres agrégés : vues, visites, pages, sources, pays, appareils) : `GET /wp-json/claude/v1/statistiques?jours=30`.
- Lire un **diagnostic** du site (versions, thème, extensions actives) : `GET /wp-json/claude/v1/site`.

## Ce que Claude ne peut pas faire
Installer ou supprimer une extension, modifier le thème ou ses fichiers, gérer les utilisateurs, changer les réglages du site,
se connecter à l'administration. Les modifications du thème Aurea passent toujours par le dépôt (fichier `aurea.zip`).

## Installation
1. Extensions → Ajouter → Téléverser `integration-claude.zip`, puis activer.
2. Réglages → **Intégration Claude** → **Générer la clé**. L'extension crée l'utilisateur `claude-integration` (Éditeur)
   et un mot de passe d'application, affiché une seule fois.
3. Ne pas coller la clé dans la conversation : Claude ouvre un formulaire sécurisé (type « nom d'utilisateur et mot de passe »).

## Garde-fous
- **Couper l'accès** : un bouton coupe l'accès instantanément ; **Révoquer la clé** la supprime définitivement.
- **Journal** : chaque écriture faite par Claude (date, action, élément, résultat) est listée sur la page de l'extension.
- **Désinstallation** : supprimer l'extension supprime aussi l'utilisateur `claude-integration` et ses clés.
- Si les mots de passe d’application sont indisponibles (extension de sécurité comme Wordfence, ou HTTPS non détecté derrière un proxy), la page affiche un diagnostic et deux options de déblocage explicites, réversibles.
