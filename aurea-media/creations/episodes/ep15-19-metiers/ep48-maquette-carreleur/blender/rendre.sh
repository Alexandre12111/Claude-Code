#!/bin/bash
# Rend le plan 1 et les deux mains détourées de l'épisode 48. Usage : bash rendre.sh <dossier de travail> <blender>
# Environ 40 s par image pour la main, moins pour la truelle, sur 4 cœurs. Les images déjà faites sont gardées.
set -e; T=$(realpath "$1"); B=$2; I=$(cd "$(dirname "$0")" && pwd); mkdir -p "$T/f1" "$T/sp"; export PASSES=1
b() { "$B" -b --factory-startup --python "$I/scene1.py" -- "$@" | grep -E "IMG|Error" || true; }
QUOI=2 b 2.6 "$T/f1/fond" 24 80; QUOI=2 ZONE=0,1,.2,.52 b 1.0 "$T/f1/plein" 24 80
QUOI=1 ZONE=0,1,0,.72 b 0-31 "$T/f1/a" 18 80; QUOI=2 DYN=1 ZONE=0,1,0,.52 b 31-76 "$T/f1/a" 18 80
QUOI=1 SPRITE=pouce LARG=.094 CY=0 DX=.019 DY=.047 b 0.5 "$T/sp/pouce" 20 100; QUOI=1 SPRITE=plat LARG=.5 SX=.25 SY=-.39 b 0.5 "$T/sp/plat" 20 150
cd "$T"; mkdir -p "$I/../mains"; python3 "$I/comp.py" "$I/../plan1"; python3 "$I/sprite.py" pouce "$I/../mains/pouce.png" 2.6; python3 "$I/sprite.py" plat "$I/../mains/plat.png" 2.0
