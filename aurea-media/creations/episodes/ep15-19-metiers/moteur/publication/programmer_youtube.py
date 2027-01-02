#!/usr/bin/env python3
"""YouTube par l'API de Google, au travers de l'extension Aurea Vidéos du site (1.5.0 ou plus, chaîne reliée dans ses Réglages).
  programmer_youtube.py etat                          chaîne reliée et derniers envois
  programmer_youtube.py videos                        ce qu'il y a sur la chaîne, vidéos programmées comprises
  programmer_youtube.py ep28-estheticienne 2027-01-05 [--heure 18:45] [--essai]     YouTube publie lui même à l'heure dite (Paris)
  programmer_youtube.py ep23-carreleur maintenant [--prive] [--essai]               en ligne tout de suite (ou privée, pour un test)
  programmer_youtube.py ep23-carreleur miniature image.jpg                          une fois le traitement fini
Titre et description : LEGENDES.md (YouTube titre, YouTube description). Un double envoi est refusé (même épisode ou même titre).
Le fichier part directement chez YouTube ; si cet envoi est refusé, il passe par le site en morceaux. Aucune clé ici : le site garde celles de Google, le proxy ajoute celle du site."""
import sys, re, json, subprocess, os, tempfile
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
SITE = os.environ.get('AUREA_SITE', 'https://aurea-media.fr') + '/index.php?rest_route=/aurea-videos/v1/youtube'
PLUS = ['-K', os.environ['AUREA_ESSAI']] if 'AUREA_ESSAI' in os.environ else []   # site d'essai seulement
ici = os.path.dirname(os.path.abspath(__file__)); rac = os.path.join(ici, '..', '..'); BLOC = 262144 * 8
def appel(methode, route='', corps=None, fichier=None, sorte='application/json', delai=90):
    a = ['curl', '-sS', '-m', str(delai), '-X', methode, SITE + route, '-H', 'Content-Type: ' + sorte, '-w', '\n%{http_code}', *PLUS]
    if corps is not None: a += ['--data-binary', '@-']
    if fichier: a += ['--data-binary', '@' + fichier]
    r = subprocess.run(a, input=json.dumps(corps) if corps is not None else None, capture_output=True, text=True)
    t, _, code = r.stdout.rpartition('\n')
    try: d = json.loads(t[t.index('{'):t.rindex('}') + 1])
    except ValueError: sys.exit(f'réponse illisible du site ({code}) {r.stderr[:200]}')
    if code != '200': sys.exit(f"REFUS {code} : {d.get('message')}" + (' (extension 1.5.0 pas encore installée ?)' if code == '404' and not route else ''))
    return d
def montrer(x): print(json.dumps(x, ensure_ascii=False))
args = [x for x in sys.argv[1:] if not x.startswith('--')]; essai = '--essai' in sys.argv
if not args: sys.exit(__doc__)
if args[0] == 'etat': montrer(appel('GET')); sys.exit()
if args[0] == 'videos':
    for v in appel('GET', '/videos')['videos']: print(v['at'][:16], f"{v['etat'] or v['visible']:<10}", v['vid'], v['titre'], '|', v['views'], 'vues')
    sys.exit()
ep, jour = args[:2]; e = appel('GET')
if not e['relie']: sys.exit('YouTube n\'est pas relié dans Aurea Vidéos.')
if jour == 'miniature':
    i = (e['envois'].get(ep) or {}).get('id') if e['envois'] else None; assert i, 'épisode pas encore envoyé par ici'
    montrer(appel('POST', f'/miniature&id={i}', fichier=args[2], sorte='image/png' if args[2].endswith('.png') else 'image/jpeg')); sys.exit()
md = open(f'{rac}/{ep}/LEGENDES.md').read()
def texte(titre):
    m = re.search(r'^## ' + re.escape(titre) + r'\n+```\n(.*?)\n```', md, re.S | re.M); assert m, 'texte absent : ' + titre; return m[1]
film = f'{rac}/{ep}/{ep}.mp4'; titre, desc = texte('YouTube titre'), texte('YouTube description')
d = {'cle': ep, 'titre': titre, 'description': desc, 'tags': re.findall(r'#(\w+)', desc), 'ia': True}
if jour != 'maintenant':
    h = sys.argv[sys.argv.index('--heure') + 1] if '--heure' in sys.argv else '18:45'
    due = datetime.fromisoformat(f'{jour}T{h}:00').replace(tzinfo=ZoneInfo('Europe/Paris')).astimezone(timezone.utc)
    assert due > datetime.now(timezone.utc) + timedelta(minutes=10), 'heure déjà passée ou trop proche'
    d['publier_le'] = due.strftime('%Y-%m-%dT%H:%M:%SZ')
elif '--prive' in sys.argv: d['visibilite'] = 'private'
print(f"{ep} | chaîne {e['chaine']} | {d.get('publier_le') or ('privée' if 'visibilite' in d else 'maintenant')} | {titre}")
if (e['envois'] or {}).get(ep, {}).get('id'): sys.exit(f"déjà envoyé : {e['envois'][ep]['id']}")
if essai: print(desc); sys.exit()
if not os.path.exists(film): subprocess.run([sys.executable, f'{ici}/recuperer.py', ep, film], check=True)
n = d['taille'] = os.path.getsize(film); u = appel('POST', '/envoi', d)['adresse']
r = subprocess.run(['curl', '-sS', '-m', '600', '-X', 'PUT', '-H', 'Content-Type: video/mp4', '-T', film, '-K', '-', '-w', '\n%{http_code}'], input=f'url = "{u}"\n', capture_output=True, text=True)
t, _, code = r.stdout.rpartition('\n'); i = ''
if code in ('200', '201'): i = json.loads(t)['id']
else:   # envoi direct refusé : par le site, en morceaux
    print('envoi direct refusé', code, '; envoi par le site'); de = 0
    with open(film, 'rb') as f, tempfile.NamedTemporaryFile() as m:
        while not i:
            f.seek(de); m.seek(0); m.truncate(); m.write(f.read(BLOC)); m.flush()
            x = appel('POST', f'/morceau&cle={ep}&de={de}', fichier=m.name, sorte='application/octet-stream'); i = x.get('id', '')
            if not i: assert x['suite'] > de, 'envoi bloqué'; de = x['suite']
v = appel('POST', '/suite', {'cle': ep, 'id': i}); montrer(v)
voulu = 'private' if 'publier_le' in d or 'visibilite' in d else 'public'
if v['visible'] != voulu or ('publier_le' in d and (v['publier_le'] or '')[:16] != d['publier_le'][:16]): sys.exit('ATTENTION : la visibilité ou l\'heure lue chez YouTube n\'est pas celle demandée')
print('OK', v['adresse'])
