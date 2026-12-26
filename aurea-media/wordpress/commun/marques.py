"""Fabrique marques.js : logos des marques courantes, tirés de Simple Icons (paquet npm « simple-icons », CC0).
Usage : npm pack simple-icons, décompresser, puis python3 marques.py <dossier package>"""
import json, os, re, sys

R = sys.argv[1].rstrip('/') + '/'
WANT = '''claude googlegemini perplexity mistralai cursor githubcopilot youtubemusic youtube spotify netflix notion figma ovh ionos google
googledrive googlecloud googleads gmail github vercel netlify cloudflare wordpress elementor stripe paypal revolut wise n26 apple applemusic icloud orange
airbus renault toyota bmw bitcoin ethereum solana ripple chainlink polkadot dogecoin litecoin binance coinbase nvidia amd intel tesla meta facebook instagram
tiktok whatsapp zoom dropbox trello buffer brevo hubspot zapier make n8n framer webflow shopify godaddy namecheap gandi hostinger uber airbnb
sncf airfrance ikea deezer envato freepik semrush miro linear 1password bitwarden nordvpn proton surfshark playstation sap siemens sony samsung visa mastercard
dhl sumup carrefour fnac mcdonalds elevenlabs suno deepl calendly lemonsqueezy fiverr malt'''.split()
data = json.load(open(R + 'data/simple-icons.json', encoding='utf-8'))
by = {x['slug']: x for x in (data if isinstance(data, list) else data['icons'])}
out = {}
for k in WANT:
    p = R + 'icons/' + k + '.svg'
    if k in by and os.path.exists(p):
        d = re.search(r' d="([^"]+)"', open(p, encoding='utf-8').read()).group(1)
        if len(d) < 3200:
            out[k] = [by[k]['hex'], d]
            continue
    print('absent ou trop lourd :', k)
s = '/* Logos des marques courantes : Simple Icons (simpleicons.org). Les marques appartiennent à leurs propriétaires. Fichier fabriqué par marques.py. */\nconst MARQUES = '
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'marques.js'), 'w', encoding='utf-8').write(s + json.dumps(out, separators=(',', ':')) + ';\n')
print(len(out), 'logos')
