#!/usr/bin/env python3
"""recuperer.py <ep> <sortie.mp4> : retrouve la vidéo d'un épisode chez Buffer (original 1080 x 1920) ou, à défaut, la refait (refaire.sh), ou prend la copie de Meta (720 x 1280, signalée).
recuperer.py --meta <ep> <sortie.mp4> : copie de Meta seulement. recuperer.py --fb <ep> : identifiant du Reel Facebook (publié ou programmé) de l'épisode. Lecture seule, aucun jeton affiché."""
import json, os, re, subprocess, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); P = '1363990990141611'
def graph(chemin, jeton=None):
    c = 'url = "https://graph.facebook.com/v21.0/%s%s"\n' % (chemin, '&access_token=' + jeton if jeton else '')
    return json.loads(subprocess.run(['curl', '-s', '-m', '60', '-K', '-'], input=c, capture_output=True, text=True).stdout)
def bloc(ep, titre=None):
    s = open(os.path.join(R, ep, 'LEGENDES.md')).read(); return re.search(r'```\w*\n(.*?)\n```', s, re.S).group(1).split('\n')[0].strip()
def facebook(ep):
    l = bloc(ep); T = graph(P + '?fields=access_token')['access_token']
    for v in graph(P + '/scheduled_posts?fields=message,attachments%7Btarget%7Bid%7D%7D&limit=100', T).get('data', []):
        if (v.get('message') or '').strip().startswith(l): return v['attachments']['data'][0]['target']['id'], T
    for v in graph(P + '/video_reels?fields=id,description&limit=100', T).get('data', []):
        if (v.get('description') or '').strip().startswith(l): return v['id'], T
    return None, T
def buffer(ep):
    q = 'query{posts(input:{organizationId:"6b2e35d27343b90fe35dda88"},first:100){edges{node{channelService text metadata{... on YoutubePostMetadata{title}} assets{type source}}}}}'
    d = json.loads(subprocess.run(['curl', '-s', '-m', '60', 'https://api.buffer.com', '-H', 'Content-Type: application/json', '--data-binary', '@-'], input=json.dumps({'query': q}), capture_output=True, text=True).stdout)
    l = bloc(ep).split(',')[0].lower()   # « Si j'étais coach sportif »
    for e in (d.get('data') or {}).get('posts', {}).get('edges', []):
        n = e['node']
        if ((n.get('metadata') or {}).get('title') or n['text']).lower().startswith(l + ','):
            for a in n['assets']:
                if a['type'] == 'video' and a.get('source'): return a['source']
def charge(url, f):
    subprocess.run(['curl', '-s', '-m', '300', '-o', f, url])
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height:format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.split()
    return r if len(r) == 2 and float(r[1]) > 20 else None
if __name__ == '__main__':
    if sys.argv[1] == '--fb': print(facebook(sys.argv[2])[0] or ''); sys.exit()
    meta = sys.argv[1] == '--meta'; ep, f = sys.argv[-2:]
    if not meta:
        u = buffer(ep); r = charge(u, f) if u else None
        if r and r[0].startswith('1080,1920'): print('vidéo retrouvée chez Buffer', *r); sys.exit()
        if subprocess.run(['bash', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'refaire.sh'), ep, f]).returncode == 0: sys.exit()
    i, T = facebook(ep); u = graph(i + '?fields=source', T).get('source') if i else None; r = charge(u, f) if u else None
    if r: print('vidéo retrouvée chez Meta (qualité réduite)', *r); sys.exit()
    if os.path.exists(f): os.remove(f)
    sys.exit(1)
