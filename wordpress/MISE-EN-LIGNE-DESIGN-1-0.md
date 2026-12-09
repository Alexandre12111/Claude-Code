# Mise en ligne du design 1.0 : Confiserie Schiesser

Le nouveau design validé (maquette « design 1 ») est prêt pour le site actuel, en allemand, français et anglais. Les adresses des pages ne changent pas ; seuls le design, les photos et la mise en page des contenus évoluent. Tous les textes actuels sont conservés.

## Fichiers livrés (dossier `wordpress/`)

| Fichier | Contenu |
|---|---|
| `schiesser.zip` | Thème Schiesser 1.0.0 (nouveau design, nouveau logo doré, nouveaux blocs) |
| `schiesser-export.zip` | Extension « Export et import » 1.3.0 (sait placer les nouvelles photos à l'import) |
| `schiesser-popup.zip` | Extension « Fenêtre des horaires » 1.3.0 (nouveau design) |
| `schiesser-cookies.zip` | Extension « Cookies et Google Tag Manager » 1.2.0 (nouveau design) |
| `schiesser-photos-design-1-0.zip` | Les 28 nouvelles photos de la banque d'images, prêtes pour le web (1600 px) |
| `schiesser-import-2026-12-09-design-1-0.json` | Le contenu des 21 pages (DE, FR, EN), la nouvelle charte et les textes alternatifs des photos |

## Étapes (environ 20 minutes)

1. **Sauvegarde complète** du site (fichiers et base de données) avec l'outil de l'hébergeur ou votre extension de sauvegarde.
2. **Mode maintenance** (facultatif mais conseillé) : extension « CMP Coming Soon & Maintenance », déjà installée.
3. **Photos** : décompresser `schiesser-photos-design-1-0.zip`, puis Médias → Ajouter et téléverser les 28 fichiers **sans les renommer** (l'import les retrouve par leur nom).
4. **Extensions** : Extensions → Ajouter → Téléverser une extension, pour `schiesser-export.zip`, `schiesser-popup.zip` et `schiesser-cookies.zip`. Choisir « Remplacer la version actuelle par la version téléversée ». Les réglages existants sont conservés.
5. **Thème** : Apparence → Thèmes → Ajouter → Téléverser un thème → `schiesser.zip` → « Remplacer la version actuelle ».
6. **Import du contenu** : Outils → Export Schiesser → « Importer un fichier modifié » → `schiesser-import-2026-12-09-design-1-0.json`. L'aperçu doit lister les pages et la charte graphique, sans la mention « Photos à téléverser d'abord ». Puis « Appliquer ».
7. **Cache** : Réglages → WP Super Cache → Supprimer le cache. Désactiver le mode maintenance.
8. **Vérifier** l'accueil et deux ou trois pages dans les trois langues, le menu sur téléphone, la fenêtre des horaires et le bandeau cookies (fenêtre de navigation privée).

Une page modifiée sur le site après l'export du 9 décembre (13 h 03) est signalée « Laissé tel quel » et n'est pas remplacée, pour ne rien perdre. Dans ce cas, refaire un export et me l'envoyer : je mets le fichier à jour.

## Retour en arrière

* Contenu : Outils → Export Schiesser → « Annuler le dernier import » remet les pages et la charte d'avant.
* Thème et extensions : restaurer la sauvegarde de l'étape 1 (ou me demander les archives de la version 0.26.3).

## Modifier les pages comme avant

* Rien ne change pour l'édition : connecté, le bouton « Modifier cette section » apparaît au survol de chaque section du site et ouvre l'éditeur au bon endroit. L'éditeur montre les sections avec le nouveau design.
* Nouveaux blocs disponibles dans l'éditeur (catégorie Schiesser) : Accroche centrée, Photo et texte, Grille de photos, Grande photo pleine largeur, Notre histoire (aperçu), Instagram.
* Nouveau réglage sur chaque section : « Petit titre de la section » (petites capitales dorées au-dessus du titre).
* Sur l'accueil, la grande photo montre le logo : le titre du bloc reste modifiable dans l'éditeur, il sert de titre principal (H1) pour Google et les lecteurs d'écran.
* Les anciennes sections « Vitrine du jour » et « Catalogue » de l'accueil sont gardées mais masquées (elles l'étaient déjà) : il suffit de retirer la date « Afficher du » pour les remettre.

## Référencement (Rank Math)

Rien à refaire dans Rank Math : les adresses, titres SEO, méta descriptions et mots clés restent les mêmes, donc aucune redirection n'est nécessaire. Le nouveau design a été contrôlé sur les 23 pages publiques des trois langues :

* un seul H1 par page, avec le mot clé principal (sur l'accueil : « Confiserie und Tea Room seit 1870 am Basler Marktplatz ») ;
* titres H2 et H3 dans l'ordre, sans saut de niveau ;
* toutes les photos ont un texte alternatif descriptif dans la langue de la page (les 28 nouvelles photos reçoivent aussi le leur dans la Médiathèque) ;
* la grande photo de chaque page est chargée en priorité, les autres au défilement ;
* polices hébergées sur le site (aucun appel à Google Fonts), logo carré des données structurées remplacé par le nouveau logo ;
* image de partage de l'accueil (Facebook, WhatsApp) : la nouvelle grande photo du Tea Room.

Conseillé après la mise en ligne : Google Search Console → Inspection de l'URL → « Demander une indexation » pour l'accueil et les pages principales, puis surveiller les Signaux Web essentiels pendant quatre semaines.
