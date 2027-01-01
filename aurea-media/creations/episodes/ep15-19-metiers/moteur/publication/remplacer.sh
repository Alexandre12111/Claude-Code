#!/bin/bash
# usage : remplacer.sh ep19-menuisier 2026-12-27 -> met en place $S/nouvelles/<ep>.mp4 et remplace la vidéo déjà programmée (Facebook chez Meta, TikTok et YouTube chez Buffer).
# Instagram prend le fichier en place à 15 h 10 le jour même ; la fiche Google n'a qu'une image, elle ne bouge pas. Seulement après validation d'Alexandre.
S=${AUREA_TRAVAIL:-$HOME/.aurea-publication}; mkdir -p -m 700 "$S" "$S/prive" "$S/pub15"; ep=$1; jour=$2; D=$(cd "$(dirname "$0")" && pwd); E=$D/../../$ep; G=https://graph.facebook.com/v21.0; J=$S/prive/jeton.r.$ep; trap 'rm -f $J' EXIT
N=$S/nouvelles/$ep.mp4; [ -s "$N" ] || { echo "$ep : pas de nouvelle vidéo"; exit 1; }
[ $(TZ=Europe/Paris date -d "$jour 18:40" +%s) -gt $(date +%s) ] || { echo "$ep : trop tard"; exit 1; }
mkdir -p $S/anciennes $S/prive; [ -e $S/anciennes/$ep.mp4 ] || cp $E/$ep.mp4 $S/anciennes/; cp $N $E/$ep.mp4
# Facebook : l'ancienne n'est supprimée que si elle est bien programmée et pas encore publiée
I=$(awk -F'\t' -v e=$ep '$1==e{print $2}' $S/pub15/fb.tsv | tail -1)
if [ -n "$I" ]; then
  (umask 077; curl -s "$G/1363990990141611?fields=access_token" | python3 -c "import sys,json;sys.stdout.write(json.load(sys.stdin)['access_token'])" > $J)
  P=$(curl -s -G $G/$I --data-urlencode "access_token@$J" -d fields=published | python3 -c "import sys,json;print(json.load(sys.stdin).get('published'))")
  [ "$P" = False ] || { echo "$ep FACEBOOK : état $P, rien supprimé"; exit 1; }
  R=$(curl -s -X DELETE $G/$I -F "access_token=<$J" | cut -c1-200); echo "$ep Facebook ancienne supprimée : $R"; case "$R" in *true*) ;; *) exit 1;; esac
  sed -i "/^$ep\t/d" $S/pub15/fb.tsv
fi
for k in 1 2 3; do bash $D/programmer_fb.sh $ep $jour; grep -q "^$ep	" $S/pub15/fb.tsv && break; sleep 10; done
# Buffer : TikTok et YouTube, seulement si l'épisode y était déjà (les lots suivants prendront le nouveau fichier)
B=$(python3 - $jour <<'PY'
import json,subprocess,sys
from datetime import datetime,timezone
from zoneinfo import ZoneInfo
iso=datetime.fromisoformat(sys.argv[1]+'T18:45').replace(tzinfo=ZoneInfo('Europe/Paris')).astimezone(timezone.utc).strftime('%Y-%m-%dT%H:%M')
def q(s,v):
    d=json.loads(subprocess.run(['curl','-s','-m','60','https://api.buffer.com','-H','Content-Type: application/json','--data-binary','@-'],input=json.dumps({'query':s,'variables':v}),capture_output=True,text=True).stdout); assert not d.get('errors'),d; return d['data']
for e in q('query($o:OrganizationId!,$c:[ChannelId!]){posts(input:{organizationId:$o,filter:{channelIds:$c,status:[scheduled]}},first:100){edges{node{id channelService dueAt}}}}',{'o':'6b2e35d27343b90fe35dda88','c':['6b2e363501be4a856cf065a3','6b2e361401be4a856cf0644e']})['posts']['edges']:
    n=e['node']
    if n['dueAt'][:16]==iso: print(n['channelService'],'ancien supprimé',q('mutation($i:DeletePostInput!){deletePost(input:$i){__typename ... on VoidMutationError{message}}}',{'i':{'id':n['id']}})['deletePost'])
PY
); echo "$B"
if [ -n "$B" ]; then python3 $D/programmer_buffer.py $ep $jour /inutile.jpg; else echo "$ep pas encore chez Buffer"; fi
