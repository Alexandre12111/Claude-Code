#!/usr/bin/env bash
# Fabrique aurea-videos.zip à installer dans WordPress (Extensions, Ajouter, Téléverser).
set -e; cd "$(dirname "$0")"; rm -f aurea-videos.zip; zip -qr -X aurea-videos.zip aurea-videos; ls -la aurea-videos.zip
