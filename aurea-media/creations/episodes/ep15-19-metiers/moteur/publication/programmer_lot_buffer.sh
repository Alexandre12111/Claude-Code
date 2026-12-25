#!/bin/bash
# usage : programmer_lot_buffer.sh 1 | 2 [--essai]  -> programme par Buffer les épisodes 18 à 27 (lot 1) ou 28 à 33 (lot 2). Textes validés par Alexandre le 25/12. Doublons ignorés.
cd "$(dirname "$0")/../.."; I=$(mktemp -d); export NODE_PATH=$(npm root -g); d=2026-12-26; n=0
for e in ep18-paysagiste ep19-menuisier ep20-macon ep21-coiffeur ep22-restaurateur ep23-carreleur ep24-coach ep25-demenageur ep26-photographe ep27-vitrier ep28-estheticienne ep29-boulanger ep30-immobilier ep31-traiteur ep32-toiletteur ep33-cuisiniste; do
  j=$(date -d "$d +$n day" +%F); n=$((n+1)); [ $n -le 10 ] && l=1 || l=2; [ $l = "$1" ] || continue
  M=$(grep -oP "Commente \K.*(?= et je te fais)" $e/LEGENDES.md | head -1); case $M in [AE]*) A="Un site pour";; *) A="Un site de";; esac
  [ "$2" = --essai ] || AVANT="$A" node moteur/image_google.js $e "$M" $I/$e.jpg
  echo "$e $j $M"; python3 moteur/publication/programmer_buffer.py $e $j $I/$e.jpg $2 || echo "ÉCHEC $e"
done; rm -r "$I"
