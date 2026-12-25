#!/usr/bin/env python3
"""Commentaires reçus sur Instagram, Facebook, TikTok, YouTube et avis Google (lecture seule).
Usage : commentaires.py [heures=26]. Une ligne JSON par commentaire reçu (jamais les nôtres), puis une ligne par réseau : ok ou ERREUR.
« ref » est unique : elle figure dans chaque mail envoyé et sert à ne jamais prévenir deux fois.
Instagram et Facebook par Meta, le reste par Buffer (TikTok et YouTube : seulement les vidéos publiées par Buffer). Clés ajoutées par le proxy."""
import sys, json, subprocess, os, tempfile, hashlib
from datetime import datetime, timezone, timedelta
H = float(sys.argv[1]) if len(sys.argv) > 1 else 26
DEP = datetime.now(timezone.utc) - timedelta(hours=H); G = 'https://graph.facebook.com/v21.0'; PAGE = '1363990990141611'; IG = '17841449676776996'
def curl(*a, entree=None):
    return json.loads(subprocess.run(['curl', '-s', '-m', '45', *a], input=entree, capture_output=True, text=True).stdout)
def dt(s): return datetime.fromisoformat(s.replace('Z', '+00:00').replace('+0000', '+00:00'))
def sortir(reseau, ident, quand, auteur, texte, lien, sur=''):
    if dt(quand) < DEP: return
    print(json.dumps({'ref': 'AM' + hashlib.sha256((reseau + ident).encode()).hexdigest()[:12], 'reseau': reseau, 'quand': dt(quand).isoformat()[:16] + ' UTC', 'auteur': auteur, 'texte': texte, 'sur': sur[:70], 'lien': lien}, ensure_ascii=False))
def instagram():
    d = curl('-G', f'{G}/{IG}/media', '-d', 'limit=50', '-d', 'fields=permalink,caption,comments.limit(50){id,username,text,timestamp,replies.limit(50){id,username,text,timestamp}}')
    if 'error' in d: raise RuntimeError(d['error'].get('message'))
    for m in d['data']:
        for c in m.get('comments', {}).get('data', []):
            for x in [c] + c.get('replies', {}).get('data', []):
                if x.get('username') != 'aurea.media_paris': sortir('Instagram', x['id'], x['timestamp'], '@' + x.get('username', '?'), x.get('text', ''), m['permalink'], (m.get('caption') or '').split('\n')[0])
def facebook():
    fd, j = tempfile.mkstemp()   # droits 600
    try:
        t = curl(f'{G}/{PAGE}?fields=access_token').get('access_token')
        if not t: raise RuntimeError('jeton de page absent')
        os.write(fd, t.encode()); os.close(fd); vus = set()
        for sorte in ('feed', 'video_reels'):
            lib = 'message' if sorte == 'feed' else 'description'
            d = curl('-G', f'{G}/{PAGE}/{sorte}', '--data-urlencode', f'access_token@{j}', '-d', 'limit=25', '-d', f'fields=id,{lib},comments.filter(stream).limit(50){{id,message,created_time,from,permalink_url}}')
            if 'error' in d: raise RuntimeError(f"{sorte} : {d['error'].get('message')}")
            for p in d['data']:
                for c in p.get('comments', {}).get('data', []):
                    k = c['id'].split('_')[-1]
                    if k in vus or (c.get('from') or {}).get('id') == PAGE: continue
                    vus.add(k); sortir('Facebook', k, c['created_time'], (c.get('from') or {}).get('name', 'nom masqué par Facebook'), c.get('message', ''), c.get('permalink_url', ''), (p.get(lib) or '').split('\n')[0])
    finally: os.remove(j)
def buffer():
    q = 'query($i:EngagementInboxByChannelIdsInput!){engagementInboxByChannelIds(first:100,input:$i){edges{node{id serviceType publishedAt isOwnEngagement publicUrl author{username name} ... on Comment{text}}}}}'
    v = {'i': {'organizationId': '6b2e35d27343b90fe35dda88', 'engagementType': 'comment', 'channelIds': ['6b2e363501be4a856cf065a3', '6b2e361401be4a856cf0644e', '6b2e369301be4a856cf069b4']}}
    d = curl('https://api.buffer.com', '-H', 'Content-Type: application/json', '--data-binary', '@-', entree=json.dumps({'query': q, 'variables': v}))
    if d.get('errors'): raise RuntimeError(d['errors'][0]['message'])
    noms = {'tiktok': 'TikTok', 'youtube': 'YouTube', 'googlebusiness': 'Avis Google'}
    for e in d['data']['engagementInboxByChannelIds']['edges']:
        n = e['node']
        if not n['isOwnEngagement'] and n['publishedAt']: sortir(noms.get(n['serviceType'], n['serviceType']), n['id'], n['publishedAt'], n['author']['name'] or n['author']['username'], (n.get('text') or '').split('\n\n(Translated by Google)')[0], n['publicUrl'])
for nom, f in (('Instagram', instagram), ('Facebook', facebook), ('Buffer (TikTok, YouTube, avis Google)', buffer)):
    try: f(); print('ÉTAT', nom, ': ok')
    except Exception as e: print('ÉTAT', nom, ': ERREUR', type(e).__name__, str(e)[:200])
