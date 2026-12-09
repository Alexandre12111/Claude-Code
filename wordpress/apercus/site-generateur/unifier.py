# Réunit les 9 pages de la maquette dans un seul fichier HTML autonome.
# Usage : python3 -I unifier.py <dossier-site> <spa.js> <fichier-sortie>
import sys, os, re, base64, json
SITE, SPA, OUT = sys.argv[1:4]
PAGES = ['index', 'confiserie', 'tea-room', 'geschichte', 'besuch', 'kontakt', 'firmengeschenke', 'impressum', 'datenschutz']
lire = lambda p: open(os.path.join(SITE, p), encoding='utf-8').read()

def liens(h, page):
    def r(m):
        u = m.group(1)
        mm = re.match(r'([a-z-]+)\.html(?:#(.*))?$', u)
        if mm: return 'href="#/%s%s"' % (mm.group(1), '/' + mm.group(2) if mm.group(2) else '')
        if u.startswith('#') and len(u) > 1 and page: return 'href="#/%s/%s"' % (page, u[1:])
        return m.group(0)
    return re.sub(r'href="([^"]*)"', r, h)

def images(h):
    return re.sub(r'src="assets/img/([a-z0-9-]+)\.jpg"', r'data-img="\1"', h)

def prefixer(h, page):
    h = re.sub(r'\bid="([^"]+)"', lambda m: 'id="%s--%s"' % (page, m.group(1)), h)
    h = re.sub(r'\bdata-(cible|fenetre)="([^"]+)"', lambda m: 'data-%s="%s--%s"' % (m.group(1), page, m.group(2)), h)
    return h

vues = []; meta = {}
for p in PAGES:
    src = lire(p + '.html')
    titre = re.search(r'<title>(.*?)</title>', src, re.S).group(1)
    corps = re.search(r'<main>\n?(.*?)\n?</main>', src, re.S).group(1)
    meta[p] = {'titre': titre, 'simple': 'class="page-simple"' in src, 'pied': 'class="pied ivoire"' in src}
    vues.append('<div class="vue" id="vue-%s" hidden>%s</div>' % (p, images(prefixer(liens(corps, p), p))))

idx = lire('index.html')
tete = re.search(r'(<header class="tete">.*?</div></div></div>)\n<main>', idx, re.S).group(1)
pied = re.search(r'(<footer class="pied">.*?</footer>)', idx, re.S).group(1)
tete, pied = images(liens(tete, None)), images(liens(pied, None))

css = lire('assets/site.css')
css = re.sub(r'url\((fonts/[^)]+\.woff2)\)', lambda m: 'url(data:font/woff2;base64,%s)' % base64.b64encode(open(os.path.join(SITE, 'assets', m.group(1)), 'rb').read()).decode(), css)
css += '\n.vue[hidden]{display:none}\n'

utilisees = sorted(set(re.findall(r'data-img="([a-z0-9-]+)"', ''.join(vues) + tete + pied)))
imgs = {n: 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(SITE, 'assets/img', n + '.jpg'), 'rb').read()).decode() for n in utilisees}

html = ('<!doctype html>\n<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'
        '<title>%s</title>\n<meta name="robots" content="noindex,nofollow">\n<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">\n<style>%s</style>\n</head><body>\n'
        '%s\n<main>\n%s\n</main>\n%s\n'
        '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>\n<script>var PAGES=%s;var IMGS=%s;</script>\n<script>%s</script>\n</body></html>\n'
        % (meta['index']['titre'], css, tete, '\n'.join(vues), pied, json.dumps(meta, ensure_ascii=False), json.dumps(imgs), open(SPA, encoding='utf-8').read()))
open(OUT, 'w', encoding='utf-8').write(html)
print('ok', len(html) // 1024, 'Ko', len(utilisees), 'images')
