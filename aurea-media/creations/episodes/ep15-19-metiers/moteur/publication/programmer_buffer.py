#!/usr/bin/env python3
"""Programme un épisode par Buffer. Usage : programmer_buffer.py ep17-peintre 2026-12-25 image_google.jpg [--essai]
Les textes viennent de LEGENDES.md (TikTok, YouTube titre, YouTube description, Fiche Google, Fiche Google lien). 18 h 45, heure de Paris.
Refuse un doublon : un post de la même heure sur le même compte. La clé est ajoutée par le proxy, jamais ici."""
import sys, re, json, subprocess, base64, os
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
ORG = '6b2e35d27343b90fe35dda88'
COMPTES = {'tiktok': '6b2e363501be4a856cf065a3', 'youtube': '6b2e361401be4a856cf0644e', 'google': '6b2e369301be4a856cf069b4'}
ep, jour, image = sys.argv[1:4]; essai = '--essai' in sys.argv
rac = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); film = f'{rac}/{ep}/{ep}.mp4'
due = datetime.fromisoformat(jour + 'T18:45:00').replace(tzinfo=ZoneInfo('Europe/Paris')).astimezone(timezone.utc)
assert due > datetime.now(timezone.utc), 'heure déjà passée'
iso = due.strftime('%Y-%m-%dT%H:%M:%S.000Z')
md = open(f'{rac}/{ep}/LEGENDES.md').read()
def texte(titre):
    m = re.search(r'^## ' + re.escape(titre) + r'\n+```\n(.*?)\n```', md, re.S | re.M); assert m, 'texte absent : ' + titre; return m[1]
def gql(q, v):
    r = subprocess.run(['curl', '-s', '-m', '60', 'https://api.buffer.com', '-H', 'Content-Type: application/json', '--data-binary', '@-'], input=json.dumps({'query': q, 'variables': v}), capture_output=True, text=True).stdout
    d = json.loads(r); assert not d.get('errors'), json.dumps(d['errors'])[:900]; return d['data']
def envoyer(f):
    b = lambda s: base64.b64encode(s.encode()).decode()
    r = subprocess.run(['curl', '-s', '-m', '110', '-X', 'POST', 'https://uploads.buffer.com/uploads', '-H', 'Tus-Resumable: 1.0.0', '-H', 'Content-Type: application/offset+octet-stream', '-H', f'Upload-Length: {os.path.getsize(f)}', '-H', f'Upload-Metadata: filename {b(os.path.basename(f))},organizationId {b(ORG)}', '--data-binary', '@' + f], capture_output=True, text=True).stdout
    d = json.loads(r); assert d.get('status') == 'ready', r[:300]; return d['id']
titre = texte('YouTube titre'); assert len(titre) <= 100
T = {'tiktok': texte('TikTok'), 'youtube': texte('YouTube description'), 'google': texte('Fiche Google')}
assert len(T['tiktok']) <= 2200 and len(T['google']) <= 1500
deja = gql('query($o:OrganizationId!,$c:[ChannelId!]){posts(input:{organizationId:$o,filter:{channelIds:$c}},first:100){edges{node{id channelId status dueAt}}}}', {'o': ORG, 'c': list(COMPTES.values())})['posts']['edges']
pris = {n['node']['channelId'] for n in deja if n['node']['dueAt'] and n['node']['dueAt'][:16] == iso[:16]}
print(ep, iso, 'déjà programmés à cette heure :', [k for k, v in COMPTES.items() if v in pris])
lim = gql('query($i:DailyPostingLimitsInput!){dailyPostingLimits(input:$i){limit}}', {'i': {'channelIds': [COMPTES['youtube']], 'date': iso}})['dailyPostingLimits']
if lim and lim[0]['limit'] == 0: pris.add(COMPTES['youtube']); print('youtube : publication automatique suspendue par Buffer (formule gratuite), réseau laissé de côté')
if essai: sys.exit()
if not os.path.exists(film): subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'recuperer.py'), ep, film], check=True)
vid = envoyer(film) if {COMPTES['tiktok'], COMPTES['youtube']} - pris else None
META = {'tiktok': {'tiktok': {'isAiGenerated': True, 'isBrandOrganic': True}},
        'youtube': {'youtube': {'title': titre, 'categoryId': '27', 'privacy': 'public', 'madeForKids': False, 'type': 'short'}},
        'google': {'google': {'type': 'whats_new', 'detailsWhatsNew': {'button': 'learn_more', 'link': texte('Fiche Google lien')}}}}
for k, c in COMPTES.items():
    if c in pris: print(k, 'déjà programmé, ignoré'); continue
    if k == 'google': a = [{'image': {'id': envoyer(image)}}]
    else: a = [{'video': dict({'id': vid}, **({'metadata': {'thumbnailOffset': 500}} if k == 'tiktok' else {}))}]
    try:
        r = gql('mutation($i:CreatePostInput!){createPost(input:$i){__typename ... on PostActionSuccess{post{id status dueAt}} ... on MutationError{message}}}', {'i': {'channelId': c, 'text': T[k], 'schedulingType': 'automatic', 'mode': 'customScheduled', 'dueAt': iso, 'assets': a, 'metadata': META[k]}})['createPost']
        print(k, r.get('post') or r)
    except AssertionError as e: print(k, 'ERREUR', e)
