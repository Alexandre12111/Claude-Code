# Consignes permanentes pour les vidéos Aurea Media

Règles données par Alexandre, à appliquer à chaque nouvelle vidéo sans qu'il ait à le redemander.

## Format de la série (décision d'Alexandre, 07/12)
- **Toutes les prochaines vidéos se font au format « BD animée »** : planche de BD de 6 cases parcourue par la caméra,
  narration mot à mot dans des encadrés aux couleurs d'Aurea, Gaspard qui sort de la planche à la fin.
  Modèle, règles et commandes : `episodes/ep06-devis/bd/README.md` (copier le dossier `bd/` pour chaque nouvel épisode).
- **Zones de sécurité Instagram** : aucun texte dans les 220 px du haut, les 380 px du bas, ni sous la colonne d'icônes
  à droite (x > 950 entre y 1000 et 1540). Vérifier avec une planche d'images superposées avant chaque livraison.
- **Dynamisme de BD (demande d'Alexandre, 08/12)** : transitions de BD entre les cases (coup de fouet, volet de trame,
  plongée, recul) et effets de BD sur les moments forts (lignes de vitesse et de focus, éclats, secousses, flashs, paillettes).
- **Son (demande d'Alexandre, 08/12)** : voix replacée par phrases entières, jamais coupée au milieu d'un mot, sans aucun effet (voir « Voix neutre ») ; musique originale composée pour l'épisode (pas de musique toute faite) ; bruitages BD synthétisés ; musique
  baissée sous la voix. Scripts dans `bd/son/`.

## Images et interfaces
- **Toujours de vraies images.** Les sites montrés à l'écran sont de vraies pages web, codées puis capturées dans un vrai navigateur
  (émulation iPhone pour le mobile), avec de vraies photos (Unsplash, crédits notés dans un CREDITS.txt). Jamais de site dessiné en vectoriel.
- **Un mauvais site et un bon site.** Quand on compare, montrer un vrai site pas du tout optimisé (ancien, non responsive, numéro
  dans une image…) et un vrai site beau, rapide, avec un bouton d'appel visible.
  Le mauvais exemple est un site fictif (jamais le site d'une vraie entreprise, pour ne nuire à personne).
- **Interfaces ultra réalistes.** Google, Safari, la barre d'état iOS, les fiches d'entreprises, les cartes : reproductions fidèles,
  capturées comme de vraies pages. L'heure de la barre d'état suit l'histoire (22:00, 22:02…).
- Les personnages (Gaspard, les clients) restent en dessin animé : seules les interfaces et les sites doivent être réalistes.

## Voix
- « Google » se prononce à l'anglaise : écrire **Gougueule** dans le texte dit (le sous-titre garde « Google »).
- Les enchaînements doivent rester fluides et naturels : pas de mot isolé lu comme une étiquette (ex. « un gros bouton vert : Appeler »).
  Préférer une phrase parlée (« Lui, on l'appelle en un clic. »).
- Ancienne voix (référence ref-ancienne), exagération 0,7, guidage 0,5, restauration douce (LAMBD 0,1, TAU 0,3), relecture Whisper
  de chaque réplique après restauration, et du mixage final.
- **Voix neutre (demande d'Alexandre, 12/12)** : aucun effet sur la voix. Pas de réverbération, d'ambiance de pièce, de débruiteur,
  d'égaliseur, de compresseur ni d'adoucissement des fins de phrases (ils donnaient un effet « tunnel » avec une voix en arrière plan).
  Seulement un gain fixe pour le niveau, et le limiteur de crête du master. Lancer `calage.py` avec `NEUTRE=1`.

## Style
- Pas de tirets au milieu des phrases. Fin douce, sans appel à prendre rendez-vous.

## Rythme du texte (demande d'Alexandre, 02/12)
- **Appuyer le propos par des questions-réponses** : poser la question que se pose le spectateur, puis y répondre aussitôt.
  Exemple : « Quatre-vingts chantiers. Zéro avis Gougueule. Pourquoi ? Parce que tu ne demandes jamais à tes clients. »
- À mettre dès l'accroche et plusieurs fois pendant la vidéo (« Quand ? », « Comment ? », « Et lui ? », « Il appelle qui ? »),
  sans en faire à chaque phrase. Chaque question apparaît aussi en grand à l'écran.

## Contrôle qualité automatique avant livraison (02/12)
Alexandre veut pouvoir confier les vidéos sans les relire : chaque défaut doit être détecté par Claude, pas par lui.
1. Relecture Whisper (`medium`) de **chaque réplique isolée dans la vidéo finale** (musique comprise), pas seulement du fichier entier.
2. **Souffles et respirations** : `voix-kit/scripts/controle_souffles.py <épisode>` après `calage.py` ; `--corriger` baisse chaque
   souffle de 20 dB (fondus de 25 ms). Le contrôle doit finir à zéro avant `son.py`.
3. Niveau : environ −14,5 LUFS intégrés, crête vraie sous −1 dBTP ; audio AAC 128 kb/s au plus (Instagram).
4. Aperçus image par image aux moments clés : aucun texte ne chevauche les sous-titres, aucune page vide.

## Rétention : texte gros, débit normal (demande d'Alexandre, 22/12, modèle : ép. 14)
- **Première image complète et nette** : le métier en très grand dès la première image, sans zoom flou.
- **Sous titres** : 2 lignes au plus, 4 à 5 mots, 100 px environ, tous les mots pleinement visibles (jamais grisés), mots clés sur fond doré.
- **Une idée par plan, en plein écran** : aucun morceau de case voisine, téléphones en gros plan, un changement visuel toutes les 2 à 4 s.
- **Voix au débit normal** : réglage `ancienne@0.6/0.3`, environ 3,5 mots par seconde, 0,5 à 0,65 s de pause entre les idées.
- « Commente MOT » en bas (y 1500), jamais sous l'interface d'Instagram ; fin sans fondu au noir.
