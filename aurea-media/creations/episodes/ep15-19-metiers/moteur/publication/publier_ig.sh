#!/bin/bash
# usage : publier_ig.sh ep15-couvreur [--essai]
# Publie le conteneur préparé par preparer_ig.sh. Refuse si la légende est déjà en ligne. Un seul envoi.
S=${AUREA_TRAVAIL:-$HOME/.aurea-publication}; mkdir -p -m 700 "$S" "$S/prive" "$S/pub15"; ep=$1; D=$(cd "$(dirname "$0")" && pwd)
IG=17841449676776996; G=https://graph.facebook.com/v21.0; J=$S/prive/jeton-pub; mkdir -p $S/prive
trap 'rm -f $J' EXIT
(umask 077; curl -s "$G/1363990990141611?fields=access_token" | python3 -c "import sys,json;sys.stdout.write(json.load(sys.stdin)['access_token'])" > $J)
derniers(){ curl -s -G $G/$IG/media --data-urlencode "access_token@$J" -d "fields=id,permalink,timestamp,caption" -d limit=10 | python3 -c "
import sys,json
d=json.load(sys.stdin)
if 'data' not in d: print('LECTURE KO',d.get('error',{}).get('message')); sys.exit()
import re; l=re.search(r'\`\`\`\w*\n(.*?)\n\`\`\`',open('$D/../../$ep/LEGENDES.md').read(),re.S).group(1).split('\n')[0].strip()
r=[m for m in d['data'] if (m.get('caption') or '').strip().startswith(l)]
print('DEJA',r[0]['permalink'],r[0]['timestamp']) if r else print('ABSENT')"; }
A=$(derniers); echo "avant : $A"; [ "$A" = ABSENT ] || exit 1
ID=$(cat $S/pub15/$ep.id) || { echo "pas de conteneur : lancer preparer_ig.sh"; exit 1; }
T=$(curl -s -G $G/$ID --data-urlencode "access_token@$J" -d fields=status_code | python3 -c "import sys,json;print(json.load(sys.stdin).get('status_code'))"); echo "conteneur $ID $T"
[ "$T" = FINISHED ] || { echo "conteneur non valable : relancer preparer_ig.sh"; exit 1; }
[ "$2" = --essai ] && { echo "essai : rien n'est publié"; exit 0; }
curl -s -X POST $G/$IG/media_publish -F "access_token=<$J" -F creation_id=$ID | python3 -c "import sys,json;d=json.load(sys.stdin);print('réponse',d.get('id') or d.get('error',{}).get('message'))"
sleep 6; echo "après : $(derniers)"
bash "$(dirname "$0")/controler_fb.sh" $ep attendre
