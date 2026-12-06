# Marc V3, sculpté dans Blender

Personnage fictif de la série (plombier). Refait de zéro en décembre 2026, façon film d'animation.

* `sculpter.py` : le sculpt. Tronc et tête en métaballes (les volumes se fondent comme de la pâte), bras et jambes en tubes organiques, barbe, bonnet de docker, chaussure de chantier. Lancer `blender -b -P sculpter.py` pour regénérer `marc-v3.glb`.
* `marc-v3.glb` : les volumes bruts (corps, brasG, brasD, jambeG, jambeD, barbe, bonnet, botte, semelle), en pose de liaison (bras et jambes droits).
* `vue.html` : aperçu du sculpt brut en trois vues.

Le squelette, les vêtements (peints par zones dans le shader), les yeux, la bouche et les mains sont ajoutés dans `../marc3d-corps.js`, assemblé en `../marc3d.js` par `../construire-marc.py`.
