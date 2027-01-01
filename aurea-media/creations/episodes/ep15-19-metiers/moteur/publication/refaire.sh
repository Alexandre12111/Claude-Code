#!/bin/bash
# usage : refaire.sh ep28-estheticienne sortie.mp4 [image déjà rendue.mp4]
# Refabrique une vidéo validée quand son mp4 a disparu : image rendue depuis le dépôt (1080 x 1920) + son de la copie programmée chez Meta.
# Meta remonte un peu le volume (pointes au dessus de 0 dB) : ramené à -14,5 LUFS, pointes sous -1 dB.
# Refuse si l'image refaite ne ressemble pas à la copie de Meta (SSIM < 0,97) ou si les durées diffèrent.
ep=$1; O=$2; D=$(cd "$(dirname "$0")" && pwd); T=$(mktemp -d); trap 'rm -r "$T"' EXIT; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
python3 "$D/recuperer.py" --meta $ep "$T/meta.mp4" || exit 1
if [ -s "$3" ]; then cp "$3" "$T/i.mp4"; else (cd "$D/.." && EP=$ep node rendu.js film "$T/i.mp4" --workers 4 > "$T/log" 2>&1) || { tail -3 "$T/log"; exit 1; }; fi
SS=$(ffmpeg -hide_banner -nostats -i "$T/i.mp4" -i "$T/meta.mp4" -filter_complex "[0:v]scale=360:640,fps=3[a];[1:v]scale=360:640,fps=3[b];[a][b]ssim" -f null - 2>&1 | grep -oP 'All:\K[0-9.]+' | tail -1)
d(){ ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
python3 -c "import sys; s,a,b=map(float,sys.argv[1:]); print('ressemblance',s,'durées',a,b); sys.exit(not(s>=.97 and abs(a-b)<.3))" "$SS" $(d "$T/i.mp4") $(d "$T/meta.mp4") || { echo "$ep : REFUSÉ, image différente de la vidéo validée"; exit 1; }
ffmpeg -v error -y -i "$T/i.mp4" -i "$T/meta.mp4" -map 0:v -map 1:a -c:v copy -af "volume=-0.4dB,aresample=192000,alimiter=limit=0.82:attack=3:release=60:level=false,aresample=48000" -c:a aac -b:a 256k -movflags +faststart -shortest "$T/f.mp4" && mv "$T/f.mp4" "$O" && echo "$ep refaite : $(ffprobe -v error -show_entries stream=codec_name,width,height:format=duration,size -of csv=p=0 "$O" | tr '\n' ' ')"
