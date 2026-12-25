#!/bin/sh
# Recopie la base visuelle commune dans les trois extensions. « copier.sh --verifier » contrôle seulement que les copies sont identiques.
cd "$(dirname "$0")" || exit 1
for p in compta revenus investissements; do
  for f in app.css ui.js theme.js; do
    if [ "$1" = "--verifier" ]; then cmp -s "$f" "../aurea-$p/assets/$f" || { echo "Copie différente : aurea-$p/assets/$f"; exit 1; }
    else cp "$f" "../aurea-$p/assets/$f"; fi
  done
done
echo "Base visuelle identique dans les trois extensions."
