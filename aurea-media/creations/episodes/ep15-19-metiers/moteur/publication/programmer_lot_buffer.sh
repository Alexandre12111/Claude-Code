#!/bin/bash
# usage : programmer_lot_buffer.sh 1 | 2 | 3 | 4 [--essai]  -> programme par Buffer les épisodes 18 à 27 (lot 1), 28 à 33 (lot 2), 34 à 40 (lot 3) ou 41 à 47 (lot 4). Textes validés par Alexandre les 25 et 27/12. Doublons ignorés.
cd "$(dirname "$0")/../.."; I=$(mktemp -d); export NODE_PATH=$(npm root -g); d=2026-12-26; n=0
for e in ep18-paysagiste ep19-menuisier ep20-macon ep21-coiffeur ep22-restaurateur ep23-carreleur ep24-coach ep25-demenageur ep26-photographe ep27-vitrier ep28-estheticienne ep29-boulanger ep30-immobilier ep31-traiteur ep32-toiletteur ep33-cuisiniste ep34-ramoneur ep35-elagueur ep36-deratiseur ep37-storiste ep38-informaticien ep39-taxi ep40-depanneur ep41-facadier ep42-fleuriste ep43-plaquiste ep44-tatoueur ep45-autoecole ep46-pisciniste ep47-couturier; do
  j=$(date -d "$d +$n day" +%F); n=$((n+1)); if [ $n -le 10 ]; then l=1; elif [ $n -le 16 ]; then l=2; elif [ $n -le 23 ]; then l=3; else l=4; fi; [ $l = "$1" ] || continue
  M=$(grep -oP "Commente \K.*(?= et je te fais)" $e/LEGENDES.md | head -1); case $M in [AE]*) A="Un site pour";; *) A="Un site de";; esac
  [ "$2" = --essai ] || AVANT="$A" node moteur/image_google.js $e "$M" $I/$e.jpg
  echo "$e $j $M"; python3 moteur/publication/programmer_buffer.py $e $j $I/$e.jpg $2 || echo "ÉCHEC $e"
done; rm -r "$I"
