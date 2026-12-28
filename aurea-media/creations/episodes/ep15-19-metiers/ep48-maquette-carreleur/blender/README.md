# Plan 1 et mains de l'épisode 48 (Blender 4.2, Cycles)

* `main.blend` : avant bras et main extraits de « Human Base Meshes » (Blender Foundation, licence CC0), corps masculin réaliste.
* `rig.py` : squelette construit à partir des phalanges du modèle, poses par angles.
* `scene1.py` : carreaux émaillés, colle peignée, surplus de joint, truelle, deux mains, lumière. `QUOI=1` main gauche qui pose, `QUOI=2` main droite et truelle, `SPRITE=plat|pouce` main seule sur fond transparent.
* `encre.py`, `comp.py`, `sprite.py` : traits noirs tirés des passes objet et normales, étalonnage, assemblage.
* `rendre.sh` : tout refaire. Les images du plan (`plan1/`) ne sont pas versionnées.
