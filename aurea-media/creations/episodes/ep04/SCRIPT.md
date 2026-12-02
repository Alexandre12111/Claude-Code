# Épisode 4 : « Zéro avis »

**Cible :** artisans qui font du bon travail mais ne demandent jamais d'avis Google.
**Idée :** un client ravi n'écrit pas d'avis tout seul. Il faut le demander à la fin du chantier, avec un lien direct vers la fiche.
**Durée :** environ 40 s. **Continuité :** Gaspard, Madame la cliente de l'ép. 2 (ici Madame Lefebvre), le rival Rénov Express et ses 48 avis, la voisine.
**Fin :** « Tu te reconnais ? Écris AVIS en commentaire. » (validé par Alexandre le 01/12 ; répondre en message privé avec le modèle de message).
**Version 2 (02/12) :** questions-réponses pour appuyer le propos (POURQUOI ?, QUAND ?, COMMENT ?…), affichées en grand à l'écran. **Accroche :** chiffre puis aveu, notée 84 avec `/ig-reel` (traduction anglaise, outil anglais). Boucle : la dernière réplique reprend la première.

## Script (texte dit et sous-titre)

| # | Texte dit | Image |
|---|---|---|
| l00 | Quatre-vingts chantiers. Zéro avis Gougueule. | Vraie fiche Google de GASPARD BTP sur iPhone : « Aucun avis ». Compteur 80 chantiers, puis 0 avis en rouge. |
| l01 | Pourquoi ? Parce que tu ne demandes jamais à tes clients. | Gaspard range ses outils en sifflotant. Tampon « JAMAIS DEMANDÉ ». |
| l02 | Pourtant, Madame Lefebvre adore sa nouvelle cuisine. | Cuisine neuve, la cliente ravie, cœurs. |
| l03 | Elle te serre la main… et elle oublie de te mettre un avis Gougueule. | Poignée de main, la porte se ferme, le téléphone reste dans la poche. |
| l04 | Tu crois qu'elle va écrire un avis toute seule ? Personne ne le fait. | La fiche « Donner un avis » vide, toile d'araignée. |
| l05 | Pendant ce temps, Rénov Express ? Quarante-huit avis. | Vraie fiche Google de Rénov Express : 4,8 ★, compteur jusqu'à 48. |
| l06 | Il travaille mieux que toi ? Non. Il demande, c'est tout. | Écran partagé : Gaspard bosse aussi bien / le rival envoie un SMS en partant. |
| l07 | Le bon moment ? La fin du chantier, quand le client est ravi. | Retour dans la cuisine : cette fois, Gaspard sort son téléphone. |
| l08 | Comment ? Un message, avec le lien de ta fiche Gougueule. | Vraie conversation iMessage : le message de Gaspard avec le lien. |
| l09 | Trente secondes pour lui. | Vraie page Google « Donner un avis » : 5 étoiles touchées, chrono 30 s. |
| l10 | Trois mois plus tard, tes étoiles rattrapent les siennes. | Calendrier qui défile, le compteur d'avis de Gaspard monte. |
| l11 | Et la prochaine voisine, elle appelle qui ? Toi. | Résultats Google : Gaspard en tête, la voisine touche « Appeler ». |
| l12 | Quatre-vingts chantiers. Quatre-vingts avis. Il suffit de demander. | Gaspard fier, fiche pleine. |

Carton final (sans voix) : « Tu te reconnais ? Écris AVIS en commentaire. »

## Fabrication
Comme l'ép. 3 (voir `../../../GUIDE-NOUVELLE-SESSION.md`, section 3) : `repliques/ep04.txt`, voix, restauration, `calage.py`, `son.py`, `exporter.js`.
Pages réelles dans `sites/` : `google.html?mode=fiche|avis|local`, `messages.html`, capturées par `node sites/capturer.js`.
