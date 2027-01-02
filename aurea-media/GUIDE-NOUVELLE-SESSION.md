# Guide de reprise pour une nouvelle session Claude (Aurea Media)

Rédigé le 1er décembre 2026 par la session précédente, avant sa suppression. Tout le travail est sur la branche **`aurea-media`**
du dépôt `Alexandre12111/Claude-Code` (dépôt **public**). Travailler et pousser uniquement sur cette branche.

## 0. À lire en premier

1. `aurea-media/creations/CONSIGNES-VIDEOS.md` : règles permanentes des vidéos (vraies images, interfaces réalistes, voix).
2. `aurea-media/creations/PLANNING-VIDEOS.md` : publications, chiffres, épisodes à venir, décisions validées, prochaines étapes.
3. Ce guide.

Préférences d'Alexandre : pas de tirets au milieu des phrases ; réponses en français ; ton posé et chaleureux ;
rien n'est publié ni modifié sur le site sans sa validation ; son adresse e-mail est privée.

## 1. Ce qui existe déjà

| Sujet | Où |
|---|---|
| Épisodes de Gaspard (castor 3D) 1 à 3 | `aurea-media/creations/episodes/ep01-v3`, `ep02`, `ep03` |
| Audit express n°1 (prêt, non publié) | `aurea-media/creations/audits/audit-01` |
| Vidéo « Votre site pourrait ressembler à ça » | `aurea-media/creations/video-realisations` |
| Carrousel épinglé Instagram | `aurea-media/reseaux-sociaux/carrousel` |
| Mascotte 3D | `aurea-media/creations/mascotte-3d` |
| Thème WordPress Aurea et extensions | `aurea-media/wordpress` (`aurea.zip`, `aurea-studio.zip`, `integration-claude.zip`) |
| Audit et plan SEO | `aurea-media/aurea-media.fr-audit`, `aurea-media/seo` |
| Code du kit de voix (sans audio) | `aurea-media/voix-kit` |

Les vidéos finales (`.mp4`), les voix et les fichiers de calage ne sont **jamais** versionnés (dépôt public) ;
ils se régénèrent avec les scripts de chaque dossier.

## 2. Kit de voix (voix clonée d'Alexandre)

**Confidentiel.** Les enregistrements et l'audio généré ne vont jamais dans le dépôt. Alexandre garde le kit
(version du 1er décembre) en trois fichiers : `kit-voix-1-essentiel.zip` (scripts, répliques, références dont `ref-ancienne`,
indispensable), `kit-voix-2-memos.zip` (ses enregistrements d'origine, utiles pour mesurer la ressemblance) et
`kit-voix-3-episode3.zip` (prises retenues de l'épisode 3, facultatif). Demandez-les-lui au moment de faire une vidéo avec voix.

Remise en place (environ 30 minutes, dans le dossier scratchpad de la session, jamais dans le dépôt) :
1. Décompresser les trois fichiers au même endroit dans le scratchpad → dossier `Voix_Alexandre` (memos, references, scripts, repliques).
2. Créer les environnements décrits dans `aurea-media/voix-kit/LISEZMOI.md` (section « Installer les environnements ») :
   `venv-voix` (Chatterbox + Whisper), `venv-enhance` (Resemble Enhance), `venv-audio` (DeepFilterNet, Demucs), et appliquer
   les « corrections connues » listées dans ce même fichier (deepspeed factice, correctif numpy 2, etc.).
   `scripts/traitement.py` contient un chemin de modèle DeepFilterNet propre à l'ancienne session : l'adapter.
3. Réglages validés (ne pas les changer sans l'accord d'Alexandre) :
   - référence **`ancienne`** (`references/ref-ancienne.wav`), exagération 0,7, guidage 0,5 : lignes au format
     `ancienne@0.7/0.5|Texte validé.` ;
   - génération : `NGOOD=3 venv-voix/bin/python scripts/voix.py repliques/<fichier>.txt sortie_<nom>` ;
   - restauration douce « 3 bips » : `LAMBD=0.1 TAU=0.3 venv-enhance/bin/python scripts/restaurer.py sortie_<nom>`
     (si un mot s'abîme, refaire la réplique seule avec `TAU=0.2`) ;
   - relire **chaque** réplique restaurée avec Whisper, puis le mixage final.
4. Textes dits : nombres en toutes lettres ; « Google » s'écrit **« Gougueule »** (prononciation anglaise) ; phrases fluides,
   pas de mot lu comme une étiquette ; fin douce sans appel à prendre rendez-vous.
5. Moteurs écartés : OmniVoice (poids sous licence non commerciale), CosyVoice3 (désinstallé). On garde Chatterbox.

## 3. Fabriquer un épisode (modèle : `episodes/ep03`)

1. Copier le dossier `ep03` (sans `node_modules`), réécrire `script.json` (texte dit, sous-titre avec mots-clés entre `*`)
   et `SCRIPT.md`, puis `scenes.js`.
2. Vraies pages : coder les sites et la page Google dans `sites/` (vraies photos Unsplash, crédits dans `CREDITS.txt`),
   les capturer avec `node sites/capturer.js` (émulation iPhone 13, conversion WebP automatique). Le mauvais exemple est
   toujours un site **fictif**.
3. Three.js pour Gaspard : `npm i three@0.160.0` dans le dossier (ignoré par git).
4. Voix (section 2), puis dans le dossier de l'épisode :
   `RESTAURE=1 <venv-voix>/bin/python calage.py <chemin Voix_Alexandre> <dossier vide>` → `calage.json`, `voix-mix.wav`.
   Si une réplique est régénérée dans un autre dossier de sortie, mettre à jour son champ `source` dans `script.json`.
5. `python3 son.py` (musique et bruitages calés, musique baissée de 80 % sous la voix).
6. Aperçus : `node apercu.js <dossier> t1 t2 …` ; rendu complet par tranches parallèles :
   `node exporter.js <dossier_images> <début> <fin>` (4 tranches), puis encodage ffmpeg à −14,5 LUFS (voir `exporter.js`).
4 bis. **Souffles** : `<venv-voix>/bin/python <kit>/scripts/controle_souffles.py <dossier épisode> --corriger` (copie du script dans `voix-kit/scripts`), à zéro avant `son.py`.
7. Contrôle qualité de `creations/CONSIGNES-VIDEOS.md` (Whisper réplique par réplique dans la vidéo finale, souffles, niveau), puis livrer la vidéo et les légendes (`LEGENDES.md`).

**Ouvertures (Alexandre, le 27/12)** : l'accroche « TOI / MOI » à compteurs est abandonnée, elle faisait fuir (57 à 61 % des gens zappaient couvreur et paysagiste, contre 33 à 41 % pour les meilleures vidéos).
Chaque vidéo ouvre sur une petite scène propre au métier, jamais deux fois la même mise en scène : `episodes/ep15-19-metiers/moteur/ouvertures.js`, bruitages dans `son/mix.py` (`ouverture()`).

## 4. Réseaux sociaux

Les clés sont enregistrées dans l'environnement cloud (injectées par le proxy ; ne jamais les afficher ni les demander dans la conversation).

**Meta (Instagram et Facebook) : connecté**
- Utilisateur système « Claude », app « Aurea Media API ». Page Facebook Aurea Media `1363990990141611`,
  Instagram @aurea.media_paris `17841449676776996`. API `https://graph.facebook.com/v21.0`.
- Publier sur la page exige le **jeton de page** : `GET /1363990990141611?fields=access_token`, à écrire dans un fichier
  privé du scratchpad (umask 077), jamais affiché, supprimé après usage.
- **Facebook, problème résolu (24/12)** : l'app « Aurea Media API » était restée « Non publiée », donc ses Reels étaient invisibles pour le public. Alexandre l'a publiée le 24/12 au soir : les 13 Reels depuis le 01/12 sont devenus visibles. Continuer à contrôler la visibilité sans connexion après chaque publication.
- Facebook : `POST /{page}/videos` (fichier `source`, `published=false`, `scheduled_publish_time`) → programmé par Meta.
- Instagram : pas de programmation par l'API. Créer un conteneur Reels en envoi direct
  (`upload_type=resumable` avec le jeton de page, puis envoi du fichier à l'`uri` exacte renvoyée, en-tête
  `Authorization: OAuth <jeton de page>`), attendre `FINISHED`, puis `media_publish` à l'heure voulue (tâche planifiée).
  Le conteneur reste valable 24 h. Audio AAC 128 kb/s maximum.
  Envoi : ajouter l'en-tête `Content-Type: application/octet-stream`. Si la réponse n'est pas « Upload Successful »
  (« ProcessingFailedError »), renvoyer le fichier : le conteneur reste sinon bloqué en IN_PROGRESS (vu le 08/12).
- Statistiques : `/{ig-media-id}/insights?metric=views,reach,saved,shares,total_interactions,ig_reels_avg_watch_time`.

**Buffer (TikTok, YouTube, fiche Google), depuis le 25/12**
- Offre gratuite : 3 comptes, 10 publications programmées par compte, 1 vidéo YouTube par jour. Clé ajoutée par le proxy pour `api.buffer.com` et `uploads.buffer.com`.
- `programmer_buffer.py <ep> <date> <image Google>` puis `controler_buffer.py <date>` (dossier `moteur/publication`), image Google par `moteur/image_google.js`. Textes dans `LEGENDES.md`, validés par Alexandre avant toute programmation.
- YouTube : Buffer a suspendu la publication automatique gratuite le 29/12. Remplacé par l'API de Google au travers de l'extension Aurea Vidéos 1.5.0 (`programmer_youtube.py etat`, puis `<ep> <date>`), dès qu'Alexandre a installé l'extension et relié sa chaîne. Toute évolution de l'extension part de la 1.5.0 (branche `aurea-media`), pas de la 1.4.0.
- La fiche Google n'accepte pas la vidéo : image, texte et bouton.
- Alerte mail des commentaires (demande du 25/12) : tâche programmée « Alerte commentaires », 2 passages par jour au maximum, vers 10 h et 20 h (choix d'Alexandre), script `commentaires.py` (Instagram, Facebook, TikTok, YouTube, avis Google). Elle prévient seulement, elle ne répond jamais.

**LinkedIn**
- Profil personnel connecté (`api.linkedin.com`), mais **Alexandre ne veut pas publier sur son profil**.
- Page Aurea Media : demande « Community Management API » envoyée le 01/12 (application dédiée). Quand c'est accordé,
  générer une clé avec `w_organization_social`, `r_organization_social`, `rw_organization_admin`.
- La clé actuelle expire vers le **30/01/2027**.

## 5. Site WordPress aurea-media.fr

- Extension privée **Aurea Vidéos** (`aurea-media/wordpress/aurea-videos`, zip à côté, guide `GUIDE-AUREA-VIDEOS.md`) : statistiques,
  commentaires et vidéos à venir, adresse `/stats/`. Livrée à Alexandre le 25/12/2026, installation par ses soins.
- Extension **Intégration Claude** (`aurea-media/wordpress/integration-claude`) : utilisateur `claude-integration`
  (rôle Éditeur), mot de passe d'application dans l'environnement (authentification « basic », hôte `aurea-media.fr`).
  L'option 2 « autoriser les mots de passe d'application pour le seul compte Claude » est active (un filtre les désactivait).
- La version **1.1.1** (pays, appareils, navigateurs, formulaires envoyés) est dans le zip : vérifier qu'Alexandre l'a
  installée (`GET /wp-json/claude/v1/site` → champ `integration`). Mise à jour : téléverser et « remplacer », **sans supprimer**
  l'extension (la suppression efface l'utilisateur et sa clé).
- API : pages et articles en Gutenberg (`/wp-json/wp/v2/pages?context=edit`), champs Rank Math dans `meta`,
  statistiques Independent Analytics en lecture seule `/wp-json/claude/v1/statistiques?jours=30`, diagnostic `/claude/v1/site`.
- Règles : créer les nouvelles pages en **brouillon** ; proposer la liste des modifications avant de les appliquer ;
  répercuter dans le dépôt (`aurea-media/wordpress/aurea/contenu`) les modifications de contenu des pages du thème ;
  le thème et les extensions s'installent par Alexandre (zips), jamais par l'API.
- Le thème 3.2.3 (18 Mo) est trop lourd à télécharger pour Alexandre : ses correctifs SEO (sitemap vidé à chaque publication,
  sous titre dans le H1 des études de cas, champs Rank Math des études de cas en REST) tournent dans **Code Snippets**
  (`aurea-media/wordpress/extras/snippet-seo-2026-12.php`, actif depuis le 01/12). L'extrait se désactive tout seul si le thème 3.2.3 est installé.

## 6. Google Search Console

- Script : `python3 aurea-media/seo/gsc.py sites|requetes|pages|couples|sitemaps|inspecter <url>` (lecture seule).
- **Opérationnel depuis le 01/12** : compte de service `claude-search-console@aurea-media-claude.iam.gserviceaccount.com`,
  utilisateur « Restreint » de la propriété `https://aurea-media.fr/`. Lecture seule : il ne peut ni demander une indexation
  ni renvoyer un sitemap (Alexandre le fait dans la Search Console).
- Audit complet du 01/12 : `aurea-media/aurea-media.fr-audit` (`FULL-AUDIT-REPORT.md`, `ACTION-PLAN.md`, `findings/pages.md`,
  `CORRECTIONS-2026-12-01.md`).

## 7. Prochaines étapes

1. **03 ou 04/12** : relever les chiffres de l'épisode 3 (Instagram `18129352933930817`, Facebook vidéo `1189126623637548`)
   et les comparer aux épisodes 1 et 2 ; mettre à jour `PLANNING-VIDEOS.md`.
2. SEO : suivre `aurea-media/aurea-media.fr-audit/ACTION-PLAN.md` (demandes d'indexation par Alexandre, Title de 3 études de cas, contrôle mi décembre).
3. Page d'arrivée `/audit-site-artisan/` en brouillon (lien en bio Instagram et Facebook), à faire valider.
4. Un article de blog par épisode (vidéo intégrée, lien vers la page artisans), en brouillon.
5. Faire choisir le sujet de l'épisode 4 (propositions dans le planning) et la date de l'audit express n°1.

## 8. À ne jamais faire

- Versionner ou publier la voix d'Alexandre (dépôt public) ; lui faire dire un texte non validé.
- Publier sur les réseaux ou modifier le site sans validation.
- Présenter une création fictive comme un projet client ; utiliser le site d'une vraie entreprise comme mauvais exemple.
- Afficher, demander dans la conversation ou versionner une clé, un jeton ou un mot de passe.
- Pousser ailleurs que sur `aurea-media` ; réécrire l'historique de la branche.
