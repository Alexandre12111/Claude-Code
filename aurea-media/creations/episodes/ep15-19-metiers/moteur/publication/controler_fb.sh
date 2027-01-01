#!/bin/bash
# usage : controler_fb.sh ep17-peintre  -> état du Reel Facebook programmé par Meta et visibilité sans connexion (lecture seule)
S=${AUREA_TRAVAIL:-$HOME/.aurea-publication}; mkdir -p -m 700 "$S" "$S/prive" "$S/pub15"; J=$S/prive/jeton.c; G=https://graph.facebook.com/v21.0; trap 'rm -f $J' EXIT
(umask 077; curl -s "$G/1363990990141611?fields=access_token" | python3 -c "import sys,json;sys.stdout.write(json.load(sys.stdin)['access_token'])" > $J)
I=$(python3 "$(dirname "$0")/recuperer.py" --fb $1); [ -n "$I" ] || { echo "FACEBOOK : aucun Reel trouvé chez Meta pour $1"; exit; }
for n in 1 2 3 4 5 6; do
X=$(curl -s -G $G/$I --data-urlencode "access_token@$J" -d "fields=published,scheduled_publish_time" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d.get('published'),d.get('scheduled_publish_time'),(d.get('error') or {}).get('message',''))")
H=$(curl -s -L -m 40 -A "Mozilla/5.0" "https://www.facebook.com/reel/$I/"); V=invisible; grep -q 'Aurea Media' <<<"$H" && ! grep -qi "isn.t available" <<<"$H" && V=VISIBLE
[ $V = VISIBLE ] && break; [ "$2" = attendre ] && sleep 20 || break; done
echo "FACEBOOK : https://www.facebook.com/reel/$I/ publié=$X public=$V"
echo "Facebook est programmé par Meta (Alexandre, le 24/12 : « Ajouter Facebook ») : NE PAS lui demander de poster à la main ; donner ce lien, ou signaler si public=invisible."
