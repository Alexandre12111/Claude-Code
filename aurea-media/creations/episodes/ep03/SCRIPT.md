# Épisode 3 : « Le client de 22 h »

**Cible :** artisans qui ont déjà un site, mais ancien et pensé pour l'ordinateur.
**Idée :** avoir un site ne suffit pas. Le client cherche dans l'urgence, sur son téléphone, avec le pouce. Si le site est illisible et le numéro impossible à toucher, il appelle le concurrent.
**Durée :** environ 45 s. **Continuité :** Gaspard, le rival Rénov Express, la fin « Écris SITE en commentaire ».

## L'accroche (0 à 3 s)

> « Vingt-deux heures. Une fuite d'eau. Ce client cherche un artisan… et ce ne sera pas toi. »

- **À l'image avant les mots :** gros plan sur l'horloge du four qui passe de 21:59 à 22:00, puis recul brutal sur une cuisine inondée (jet d'eau, « PSCHHH ! »).
- **Urgence et curiosité :** tout le monde a vécu une fuite le soir. Le spectateur se demande pourquoi ce ne sera « pas toi ».
- **Coup de théâtre :** sur « pas toi », on bascule chez Gaspard, tisane à la main, téléphone muet. Tampon rouge « PAS TOI. »

## Script (texte dit et sous-titre)

| # | Texte dit | Sous-titre | Image |
|---|---|---|---|
| l00 | Vingt-deux heures. Une fuite d'eau. Ce client cherche un artisan… et ce ne sera pas toi. | 22 h. Une fuite d'eau. Ce client cherche un artisan… et ce ne sera *pas toi.* | Horloge 21:59 → 22:00, cuisine inondée, client paniqué. Salon de Gaspard, tampon « PAS TOI. » |
| l01 | Pourtant, il a trouvé ton site. | Pourtant, il a *trouvé ton site.* | Gros plan sur le téléphone mouillé : il touche « Gaspard BTP ». |
| l02 | Mais sur son téléphone, tout est minuscule. | Mais sur son téléphone, tout est *minuscule.* | Le vieux site de 2012, réduit : texte microscopique. Le mot « minuscule » s'affiche en tout petit, puis en géant. |
| l03 | Il zoome. Il fait défiler. Il cherche ton numéro. | Il zoome. Il fait défiler. Il cherche *ton numéro.* | Deux doigts qui écartent, défilement, points d'interrogation. |
| l04 | Ton numéro ? Tout en bas, dans une image. Impossible de cliquer dessus. | … *Impossible de cliquer* dessus. | Le numéro est une image pixelisée. Tap tap : croix rouge. |
| l05 | Et chaque page met dix secondes à s'afficher. | Et chaque page met *10 secondes* à s'afficher. | Roue de chargement, chrono géant 1 s… 10 s. |
| l06 | Alors il retourne sur Gougueule… et tombe sur ton concurrent. Lui, on l'appelle en un clic. | Alors il retourne sur Google… et tombe sur ton concurrent. Lui, on l'appelle *en un clic.* | Vraie page Google (pack local avec carte) : Rénov Express en tête, cadre doré, « DING ! », il touche « Appeler ». |
| l07 | Trente secondes plus tard, c'est lui qui décroche. | 30 secondes plus tard, c'est *lui qui décroche.* | Écran partagé : le client soulagé (« Demain 8 h ? Parfait ! ») / Gaspard, téléphone muet, une mouche. |
| l08 | Aujourd'hui, tes clients te cherchent sur leur téléphone. Souvent dans l'urgence. | … *sur leur téléphone.* Souvent dans *l'urgence.* | Six téléphones : « fuite d'eau urgent », « serrurier maintenant »… Pulsation rouge. |
| l09 | Ton site doit se lire d'une seule main, avec le pouce. | Ton site doit se lire *d'une seule main,* avec le pouce. | Une main tient le téléphone, la zone du pouce s'allume en vert. Gaspard montre. |
| l10 | Ton métier en gros, tes photos, ta zone… et un bouton pour t'appeler. | Ton *métier* en gros, tes *photos,* ta *zone…* et un *bouton pour t'appeler.* | Le nouveau site se construit bloc par bloc. |
| l11 | Vingt-deux heures deux. Il appuie. Et cette fois, c'est ton téléphone qui sonne. | 22 h 02. Il appuie. Et cette fois, c'est *ton téléphone qui sonne.* | Horloge 22:02, il appuie sur « Appeler Gaspard ». Chez Gaspard : DRIIING, il bondit, la tisane gicle, « Gaspard, j'écoute ! » |
| l12 | Ton savoir-faire mérite un site qui tient dans la poche de tes clients. | … qui tient *dans la poche* de tes clients. | Fin douce : Gaspard fier, téléphone en main. |

Carton final (sans voix) : « Tu te reconnais ? Écris SITE en commentaire. »

## Images réalistes (V2)

Les écrans sont de vraies pages web (`sites/vieux-site.html`, `sites/nouveau-site.html`, `sites/google.html`) capturées par `node sites/capturer.js` en émulation iPhone 13, avec de vraies photos Unsplash. Voir aussi `../../CONSIGNES-VIDEOS.md`.

## Fabrication

1. Voix : `scripts/voix.py repliques/ep03.txt sortie_ep03` (ancienne voix, 0,7 / 0,5), puis `LAMBD=0.1 TAU=0.3 scripts/restaurer.py sortie_ep03`.
2. `RESTAURE=1 python3 calage.py <kit> <dossier_vide>` → calage.json, voix-mix.wav, sous-titres .srt dans le kit.
3. `python3 son.py` → son.wav ; `node exporter.js <images>` → ep03-1080x1920.mp4.
