#!/bin/bash
# usage : programmer_fb.sh ep17-peintre 2026-12-25  -> Reel Facebook programmé par Meta à 18 h 45 (Paris). Refuse les doublons (journal pub15/fb.tsv + liste chez Meta).
S=${AUREA_TRAVAIL:-$HOME/.aurea-publication}; mkdir -p -m 700 "$S" "$S/prive" "$S/pub15"; R=/home/user/Claude-Code; ep=$1; jour=$2; P=1363990990141611; G=https://graph.facebook.com/v21.0
E=$R/aurea-media/creations/episodes/ep15-19-metiers/$ep; J=$S/prive/jeton.fb.$ep; mkdir -p $S/prive $S/pub15; touch $S/pub15/fb.tsv
trap 'rm -f $J' EXIT
grep -q "^$ep	" $S/pub15/fb.tsv && { echo "$ep DEJA (journal)"; exit; }
T=$(TZ=Europe/Paris date -d "$jour 18:45" +%s)
(umask 077; curl -s "$G/$P?fields=access_token" | python3 -c "import sys,json;sys.stdout.write(json.load(sys.stdin)['access_token'])" > $J)
D=$S/pub15/$ep.fb.txt; python3 -c "
import re,sys
sys.stdout.write(re.search(r'\`\`\`\w*\n(.*?)\n\`\`\`',open(sys.argv[1]).read(),re.S).group(1))" $E/LEGENDES.md > $D
L=$(head -1 $D)
for l in videos scheduled_posts; do curl -s -G $G/$P/$l --data-urlencode "access_token@$J" -d "limit=50&fields=$([ $l = videos ] && echo description || echo message)" | python3 -c "
import sys,json
sys.exit(3 if any((v.get('description') or v.get('message') or '').startswith(sys.argv[1]) for v in json.load(sys.stdin)['data']) else 0)" "$L" || { echo "$ep DEJA ou liste illisible ($l)"; exit 1; }; done
curl -s -X POST "https://graph-video.facebook.com/v21.0/$P/videos" -F "access_token=<$J" -F "source=@$E/$ep.mp4;type=video/mp4" -F "thumb=@$E/$ep-vignette.jpg;type=image/jpeg" --form-string "description=$(cat $D)" -F published=false -F scheduled_publish_time=$T --max-time 300 | python3 -c "
import sys,json
d=json.load(sys.stdin);i=d.get('id');print(sys.argv[1],i or d.get('error',{}).get('message'))
if i: open(sys.argv[3],'a').write(f'{sys.argv[1]}\t{i}\t{sys.argv[2]}\n')" $ep $jour $S/pub15/fb.tsv
