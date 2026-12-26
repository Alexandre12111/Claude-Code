#!/bin/sh
# Recopie la base commune (visuel et socle) dans les trois extensions. « copier.sh --verifier » contrôle seulement que les copies sont identiques.
cd "$(dirname "$0")" || exit 1
for e in compta:AC revenus:RV investissements:IV; do
  p="../aurea-${e%:*}"
  t=$(mktemp); sed "s/AX_/${e#*:}_/g" socle.php > "$t"
  if [ "$1" = "--verifier" ]; then
    cmp -s "$t" "$p/includes/class-socle.php" || { echo "Copie différente : $p/includes/class-socle.php"; rm -f "$t"; exit 1; }
    for f in app.css ui.js theme.js socle.js marques.js logos.js; do cmp -s "$f" "$p/assets/$f" || { echo "Copie différente : $p/assets/$f"; rm -f "$t"; exit 1; }; done
  else
    cat "$t" > "$p/includes/class-socle.php"; for f in app.css ui.js theme.js socle.js marques.js logos.js; do cp "$f" "$p/assets/$f"; done
  fi
  rm -f "$t"
done
echo "Base commune identique dans les trois extensions."
