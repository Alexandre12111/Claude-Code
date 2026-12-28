#!/bin/bash
# Refait tous les plans 3D de l'épisode 48 : bash rendre.sh <dossier de travail> <chemin de blender 4.2>
# puis : F2=<dossier de travail> python3 comp3d.py tous ../../plans3d ; node ../../../moteur/rendu.js film film3d.mp4 --page file://…/page3d.html
set -e; T=$(realpath "$1"); B=$2; I=$(cd "$(dirname "$0")" && pwd); export S=$(dirname "$I") PASSES=1; cd "$I"; mkdir -p "$T" castor; python3 -c "from PIL import Image,ImageOps; im=ImageOps.mirror(ImageOps.fit(Image.open('../../photos/deux.jpg'),(1290,870))); im.save('photo_h.png')"
node rep.js; node castor.js; node ecran_ines.js
q(){ "$B" -b --factory-startup --python "$1.py" -- "$2" "$T/$1" 8 80 4 | grep -E --line-buffered "IMG|Error"; }
q p2 f:120,164,179,215,230,244,259,306,725,729-752,760; ZONE=0,1,.50,1 q p2 f:165-178,216-229,245-258
q p3 f:294-317
q p5 f:654; ZONE=0,1,0,.60 q p5 f:671-720
q p4 f:474-549; SANSMAIN=1 ZONE=.14,.86,.28,.95 q p4 f:572-591
q p6 f:840; ZONE=0,1,0,.70 q p6 f:841-890,892-934-2,936-980-2
