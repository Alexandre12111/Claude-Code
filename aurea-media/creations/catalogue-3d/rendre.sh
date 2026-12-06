#!/bin/bash
# rendre.sh nom... : 4 vues 700×700 de chaque modèle dans $OUT (par défaut le dossier cat du scratchpad), puis la planche
OUT=${OUT:-/tmp/claude-0/-home-user-Claude-Code/22fac0c4-1325-5482-af8b-3f13612737df/scratchpad/cat}; D=$(cd "$(dirname "$0")" && pwd)
cd /root/lemo-opuscar
for m in "$@"; do timeout 300 node core/render/still.mjs "$D" 0 1 2 3 --q "m=$m" --size 700x700 --prefix "${m}_" --out "$OUT" 2>&1 | grep -v "jpg\|GL Driver\|\[note\]" | tail -4; done
cd "$OUT"; for m in "$@"; do montage ${m}_0.jpg ${m}_1.jpg ${m}_2.jpg ${m}_3.jpg -tile 4x1 -geometry 400x400+2+2 -background '#cfcac2' row_${m}.jpg; done
montage $(for m in "$@"; do echo row_$m.jpg; done) -tile 1x -geometry +0+2 -background '#cfcac2' planche.jpg
