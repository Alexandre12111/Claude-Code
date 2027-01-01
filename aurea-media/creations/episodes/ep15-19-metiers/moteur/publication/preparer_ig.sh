#!/bin/bash
# usage : preparer_ig.sh ep15-couvreur  -> crée le conteneur Instagram (ne publie rien), écrit pub15/<ep>.id
S=${AUREA_TRAVAIL:-$HOME/.aurea-publication}; mkdir -p -m 700 "$S" "$S/prive" "$S/pub15"; R=/home/user/Claude-Code; ep=$1
E=$R/aurea-media/creations/episodes/ep15-19-metiers/$ep; J=$S/prive/jeton; mkdir -p $S/prive $S/pub15
trap 'rm -f $J' EXIT
(umask 077; curl -s "https://graph.facebook.com/v21.0/1363990990141611?fields=access_token" | python3 -c "import sys,json;sys.stdout.write(json.load(sys.stdin)['access_token'])" > $J)
python3 - "$E/LEGENDES.md" > $S/pub15/$ep.txt <<'PY'
import re,sys
sys.stdout.write(re.search(r'```\w*\n(.*?)\n```',open(sys.argv[1]).read(),re.S).group(1))
PY
C=$(git -C $R log -1 --format=%H -- $E/$ep-vignette.jpg)
COVER="https://raw.githubusercontent.com/Alexandre12111/Claude-Code/$C/aurea-media/creations/episodes/ep15-19-metiers/$ep/$ep-vignette.jpg"
curl -s "$COVER" | cmp - $E/$ep-vignette.jpg && echo "vignette en ligne identique" || { echo "VIGNETTE KO"; exit 1; }
V=$E/$ep.mp4; [ -s "$V" ] || python3 "$(dirname "$0")/recuperer.py" $ep "$V" || { echo "VIDEO INTROUVABLE"; exit 1; }
N=$(stat -c %s $V); G=https://graph.facebook.com/v21.0
# Meta refuse parfois l'envoi (ProcessingFailedError) et le conteneur reste bloqué : on repart d'un conteneur neuf, 5 essais au plus
OK=; for essai in 1 2 3 4 5; do
ID=$(curl -s -X POST $G/17841449676776996/media -F "access_token=<$J" -F media_type=REELS -F upload_type=resumable --form-string "caption=$(cat $S/pub15/$ep.txt)" --form-string "cover_url=$COVER" -F share_to_feed=true | python3 -c "import sys,json;d=json.load(sys.stdin);print(d.get('id') or d.get('error',{}).get('message'))")
echo "conteneur $ID"
(umask 077; { printf 'Authorization: OAuth '; cat $J; echo; } > $J.h)
REP=$(curl -s -X POST "https://rupload.facebook.com/ig-api-upload/v21.0/$ID" -H @$J.h -H "Content-Type: application/octet-stream" -H "offset: 0" -H "file_size: $N" --data-binary @$V | cut -c1-300); rm -f $J.h; echo "$REP"
case "$REP" in *'"success":true'*|*[Ss]uccessful*) OK=1; break;; esac; echo "essai $essai refusé"; sleep 5; done
[ -n "$OK" ] || { echo "ENVOI REFUSE 5 FOIS"; exit 1; }
for i in $(seq 25); do T=$(curl -s -G $G/$ID --data-urlencode "access_token@$J" -d fields=status_code,status | python3 -c "import sys,json;d=json.load(sys.stdin);print(d.get('status_code'),d.get('status'))"); case "$T" in FINISHED*|ERROR*|EXPIRED*) break;; esac; sleep 8; done
echo "$T"; case "$T" in FINISHED*) echo $ID > $S/pub15/$ep.id;; esac
