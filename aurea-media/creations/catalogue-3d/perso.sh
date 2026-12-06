#!/bin/bash
# perso.sh "qui humeur bras tel" ... : une vue de face (et une de trois quarts) par réglage, puis une planche
OUT=${OUT:-/tmp/claude-0/-home-user-Claude-Code/22fac0c4-1325-5482-af8b-3f13612737df/scratchpad/cat}; D=$(cd "$(dirname "$0")" && pwd); cd /root/lemo-opuscar; L=()
for r in "$@"; do set -- $r; n="p_$1_$2_$3_$4"; timeout 300 node core/render/still.mjs "$D" 0 ${VUES:-} --q "m=perso&qui=$1&humeur=$2&bras=$3&tel=$4" --size 600x600 --prefix "${n}_" --out "$OUT" 2>&1 | grep -i "error" | head -3; L+=("$OUT/${n}_0.jpg"); done
montage "${L[@]}" -tile 4x -geometry 400x400+2+2 -background '#cfcac2' "$OUT/planche.jpg"
