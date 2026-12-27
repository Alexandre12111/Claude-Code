#!/bin/sh
# Recopie la base commune (visuel et socle) dans les quatre extensions. « copier.sh --verifier » contrôle seulement que les copies sont identiques.
# Prospection garde des initiales : ses fiches sont des entreprises démarchées, pas des marques. Elle ne reçoit donc pas les logos.
cd "$(dirname "$0")" || exit 1
for e in compta:AC revenus:RV investissements:IV prospection:PX; do
  p="../aurea-${e%:*}"; l="app.css ui.js theme.js socle.js marques.js logos.js"; [ "${e%:*}" = prospection ] && l="app.css ui.js theme.js socle.js"
  t=$(mktemp); sed "s/AX_/${e#*:}_/g" socle.php > "$t"
  if [ "$1" = "--verifier" ]; then
    cmp -s "$t" "$p/includes/class-socle.php" || { echo "Copie différente : $p/includes/class-socle.php"; rm -f "$t"; exit 1; }
    for f in $l; do cmp -s "$f" "$p/assets/$f" || { echo "Copie différente : $p/assets/$f"; rm -f "$t"; exit 1; }; done
  else
    cat "$t" > "$p/includes/class-socle.php"; for f in $l; do cp "$f" "$p/assets/$f"; done
  fi
  rm -f "$t"
done
echo "Base commune identique dans les quatre extensions."
