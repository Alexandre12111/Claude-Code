#!/usr/bin/env python3
"""État des publications Buffer (TikTok, YouTube, fiche Google) d'un jour. Usage : controler_buffer.py 2026-12-25"""
import sys, json, subprocess
q = '''query{posts(input:{organizationId:"6b2e35d27343b90fe35dda88"},first:100){edges{node{channelService status dueAt sentAt externalLink schedulingType text error{message} assets{type}
 metadata{... on YoutubePostMetadata{title privacy madeForKids} ... on TiktokPostMetadata{isAiGenerated isBrandOrganic} ... on GoogleBusinessPostMetadata{gtype:type}}}}}}'''
r = subprocess.run(['curl', '-s', '-m', '60', 'https://api.buffer.com', '-H', 'Content-Type: application/json', '--data-binary', '@-'], input=json.dumps({'query': q}), capture_output=True, text=True).stdout
d = json.loads(r)
if d.get('errors'): sys.exit(json.dumps(d['errors'])[:900])
for e in d['data']['posts']['edges']:
    n = e['node']
    if n['dueAt'] and n['dueAt'].startswith(sys.argv[1]):
        n['text'] = n['text'][:60].replace('\n', ' '); print(json.dumps(n, ensure_ascii=False))
