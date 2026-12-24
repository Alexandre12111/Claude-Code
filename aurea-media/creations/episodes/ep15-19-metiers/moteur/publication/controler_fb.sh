#!/bin/bash
# usage : controler_fb.sh ep17-peintre  -> état du Reel Facebook programmé par Meta et visibilité sans connexion (lecture seule)
S=/tmp/claude-0/-home-user-Claude-Code/22fac0c4-1325-5482-af8b-3f13612737df/scratchpad; J=$S/prive/jeton.c; G=https://graph.facebook.com/v21.0; trap 'rm -f $J' EXIT
I=$(awk -F'\t' -v e="$1" '$1==e{print $2}' $S/pub15/fb.tsv | tail -1); [ -n "$I" ] || { echo "FACEBOOK : aucun Reel programmé pour $1"; exit; }
(umask 077; curl -s "$G/1363990990141611?fields=access_token" | python3 -c "import sys,json;sys.stdout.write(json.load(sys.stdin)['access_token'])" > $J)
for n in 1 2 3 4 5 6; do
X=$(curl -s -G $G/$I --data-urlencode "access_token@$J" -d "fields=published,scheduled_publish_time" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d.get('published'),d.get('scheduled_publish_time'),(d.get('error') or {}).get('message',''))")
H=$(curl -s -L -m 40 -A "Mozilla/5.0" "https://www.facebook.com/reel/$I/"); V=invisible; grep -q 'Aurea Media' <<<"$H" && ! grep -qi "isn.t available" <<<"$H" && V=VISIBLE
[ $V = VISIBLE ] && break; [ "$2" = attendre ] && sleep 20 || break; done
echo "FACEBOOK : https://www.facebook.com/reel/$I/ publié=$X public=$V"
echo "Facebook est programmé par Meta (Alexandre, le 24/12 : « Ajouter Facebook ») : NE PAS lui demander de poster à la main ; donner ce lien, ou signaler si public=invisible."
