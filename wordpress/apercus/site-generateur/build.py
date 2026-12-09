# Génère la maquette multipage de la Confiserie Schiesser (design 1).
# Usage : python3 -I build.py <dossier-scratch> <dossier-site>
import sys, os, re, json, html, shutil
V, OUT = sys.argv[1], sys.argv[2]
sys.path.insert(0, V); sys.path.insert(0, os.path.join(V, "gen"))
from parse import parse

MAIL, TEL, TELH = 'info@confiserie-schiesser.ch', '+41 61 261 60 77', 'tel:+41612616077'
ROUTE = 'https://www.google.com/maps/search/?api=1&amp;query=Confiserie+Schiesser+Marktplatz+19+Basel'
LOGO = open(os.path.join(OUT, 'assets/logo-schiesser.svg'), encoding='utf-8').read()
LOGO = LOGO.replace('<svg ', '<svg aria-hidden="true" focusable="false" ', 1)
MENU = json.load(open(os.path.join(V, 'menu.json'), encoding='utf-8'))
ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']
HORAIRES_PHRASE = 'Montag bis Samstag von 8 bis 18 Uhr und Sonntag von 11.30 bis 18 Uhr'

PAGES = {  # clé : (fichier, libellé du menu)
    'startseite': ('index.html', 'Startseite'), 'confiserie': ('confiserie.html', 'Confiserie'), 'tea-room': ('tea-room.html', 'Tea Room'),
    'geschichte': ('geschichte.html', 'Geschichte'), 'firmengeschenke': ('firmengeschenke.html', 'Firmengeschenke'),
    'besuch': ('besuch.html', 'Besuch'), 'kontakt': ('kontakt.html', 'Kontakt'), 'impressum': ('impressum.html', 'Impressum'),
    'datenschutz': ('datenschutz.html', 'Datenschutz'),
}

def lien_local(u):
    """Réécrit les liens du site en ligne vers les pages de la maquette."""
    if not u: return '#'
    m = re.match(r'https?://confiserie-schiesser\.ch/?([a-z-]*)/?(#.*)?$', u)
    if m:
        slug, ancre = m.group(1), m.group(2) or ''
        return (PAGES[slug][0] if slug in PAGES else 'index.html') + ancre
    return u.replace('&', '&amp;') if '&amp;' not in u else u

def riche(t):
    """Texte riche venant de l'export : liens réécrits, raccourci des horaires remplacé."""
    t = (t or '').replace('[schiesser_horaires_phrase]', HORAIRES_PHRASE)
    return re.sub(r'href="([^"]+)"', lambda m: 'href="%s"' % lien_local(html.unescape(m.group(1))), t)

def esc(t): return html.escape(t or '', quote=True)
def img(nom, alt, cls='', lazy=True, extra=''):
    return '<img src="assets/img/%s.jpg" alt="%s"%s%s%s>' % (nom, esc(alt), ' class="%s"' % cls if cls else '', ' loading="lazy"' if lazy else '', extra)
def lien(texte, url, cls='lien'):
    return '<a class="%s" href="%s">%s</a>' % (cls, lien_local(url), texte) if texte else ''
def paragraphes(n):
    return ''.join(riche(c['html']) for c in n['inner'] if c['name'] == 'core/paragraph')

def ligne_auto(a):
    lib = riche(a.get('libelle', '')).replace('-<br>', '').replace('<br>', '')
    auto, val, det = a.get('auto', ''), riche(a.get('valeur', '')), riche(a.get('detail', ''))
    if auto == 'adresse': val, det = 'Marktplatz 19', det or '4051 Basel, Schweiz'
    elif auto == 'adresse-ligne': val = val or 'Marktplatz 19, 4051 Basel'
    elif auto == 'horaires': val, det = '<span class="statut js-statut"><i></i>Heute geöffnet bis 18 Uhr</span>', det or 'Mo–Sa 8–18 · So 11.30–18'
    elif auto == 'contact': val, det = '<a href="%s">%s</a>' % (TELH, TEL), '<a href="mailto:%s">%s</a>' % (MAIL, MAIL)
    elif auto == 'email': val = val or '<a href="mailto:%s">%s</a>' % (MAIL, MAIL)
    elif auto == 'telephone': val = val or '<a href="%s">%s</a>' % (TELH, TEL)
    return '<div class="ligne"><dt>%s</dt><dd>%s%s</dd></div>' % (lib, val, '<small>%s</small>' % det if det else '')
def lignes(n):
    return '<dl class="lignes">%s</dl>' % ''.join(ligne_auto(c['attrs']) for c in n['inner'] if c['name'] == 'schiesser/ligne')

def entete(titre, lbl='', note='', cls='rv'):
    return '<div class="entete %s">%s<h2>%s</h2>%s</div>' % (cls, '<p class="lbl">%s</p>' % lbl if lbl else '', riche(titre), '<p>%s</p>' % riche(note) if note and note.strip() else '')

# ---------------------------------------------------------------- blocs
def b_hero(a, P):
    h = P['hero']
    cls = 'hero' + (' compacte' if a.get('hauteur') == 'compacte' else '') + (' sepia' if h.get('sepia') else '')
    liens = lien(a.get('bouton1Texte'), a.get('bouton1Lien')) + lien(a.get('bouton2Texte'), a.get('bouton2Lien'))
    return ('<section class="%s">%s<div class="contenu"><p class="lbl">%s</p><h1>%s</h1><p>%s</p>%s</div>%s</section>'
            % (cls, img(h['img'], h['alt'], lazy=False, extra=' fetchpriority="high"'), riche(a.get('surtitre')), riche(a.get('titre')),
               riche(a.get('texte')), '<div class="liens">%s</div>' % liens if liens else '', '<div class="progression"><i></i></div>' if a.get('progression') else '')), 'hero'

def b_live(a, P):
    def col(lib, val, det, auto):
        if auto == 'aujourdhui': val, det = '<span class="js-auj">8–18 Uhr</span>', '<span class="js-demain">Morgen · 8–18 Uhr</span>'
        elif auto == 'contact': val, det = '<a href="%s">%s</a>' % (TELH, TEL), '<a href="mailto:%s">%s</a>' % (MAIL, MAIL)
        elif auto == 'telephone': val = '<a href="%s">%s</a>' % (TELH, TEL)
        elif auto == 'email': val = '<a href="mailto:%s">%s</a>' % (MAIL, MAIL)
        return '<div><span class="lbl">%s</span><b>%s</b>%s</div>' % (lib, val, '<small>%s</small>' % det if det else '')
    c1 = col(a.get('c1Libelle', 'Einkauf'), a.get('c1Valeur', 'Vor Ort, an der Theke'), a.get('c1Detail', ''), a.get('c1Auto', ''))
    c2 = col(a.get('c2Libelle', 'Bestellen'), a.get('c2Valeur') or '<a href="%s">%s</a>' % (TELH, TEL), a.get('c2Detail', ''), a.get('c2Auto', ''))
    c0 = '<div><span class="lbl">Jetzt</span><b class="statut js-statut-live"><i></i><span class="js-etat">Geöffnet</span></b><small class="js-detail">Mo–Sa 8–18 · So 11.30–18</small></div>'
    return '<div class="live">%s%s%s</div>' % (c0, c1, c2), 'live'

def b_sep(a, P): return '<div class="{FOND}" style="padding:calc(var(--sec)*.3) 0"><span class="separateur rv" aria-hidden="true"></span></div>', 'sep'

def b_galerie(n, P):
    a = n['attrs']; cases = ''
    for i, v in enumerate(n['inner']):
        nom, alt = P['galerie'][i]
        cases += '<div class="case rv%s"><div class="im">%s</div><div class="leg"><h3>%s</h3><span>%s</span></div><p>%s</p></div>' % ([' ', ' d1', ' d2'][i % 3], img(nom, alt), riche(v['attrs'].get('titre')), ROM[i], riche(v['attrs'].get('texte')))
    return '<section class="section cases trois {FOND}" id="%s">%s<div class="boite"><div class="grille">%s</div></div></section>' % (a.get('ancre', 'bilder'), entete(a.get('titre'), 'Erdgeschoss', a.get('note', '')), cases), 'neutre'

def b_infos(n, P):
    a = n['attrs']; sombre = a.get('fond') == 'sombre'
    items = ''.join('<div class="rv%s"><span class="no">%s</span><h3>%s</h3><p>%s</p></div>' % ([' ', ' d1', ' d2'][i % 3], ROM[i], riche(c['attrs'].get('titre')), riche(c['attrs'].get('texte'))) for i, c in enumerate(n['inner']))
    k = len(n['inner'])
    titre = a.get('titre') or P.get('titre_infos', 'Gut zu wissen')
    return ('<section class="section %s"><div class="boite">%s<div class="notes%s">%s</div></div></section>'
            % ('sombre' if sombre else '{FOND}', entete(titre, a.get('surtitre', ''), a.get('note', '')), ' quatre' if k in (4, 8) else '', items)), ('sombre' if sombre else 'neutre')

def b_cartes(n, P):
    a = n['attrs']; imgs = P.get('cartes_img', {}).get(a.get('titre'))
    items = ''
    for i, c in enumerate(n['inner']):
        ca = c['attrs']
        if imgs:
            items += '<div class="case rv%s"><div class="im">%s</div><div class="leg"><h3>%s</h3><span>%s</span></div><p>%s</p>%s</div>' % ([' ', ' d1', ' d2'][i % 3], img(*imgs[i]), riche(ca.get('titre')), ROM[i], riche(ca.get('texte')), lien(ca.get('boutonTexte'), ca.get('boutonLien')))
        else:
            items += '<div class="rv%s"><span class="no">%s</span><h3>%s</h3><p>%s</p>%s</div>' % ([' ', ' d1', ' d2'][i % 3], ROM[i], riche(ca.get('titre')), riche(ca.get('texte')), lien(ca.get('boutonTexte'), ca.get('boutonLien')))
    corps = '<div class="grille">%s</div>' % items if imgs else '<div class="notes">%s</div>' % items
    return '<section class="section %s {FOND}"%s><div class="boite">%s%s</div></section>' % ('cases trois' if imgs else '', ' id="%s"' % a['ancre'] if a.get('ancre') else '', entete(a.get('titre'), a.get('surtitre', ''), a.get('note', '')), corps), 'neutre'

def b_intro(n, P):
    a = n['attrs']; im = P['intro'][a.get('titre')]
    return ('<section class="duo%s {FOND}">\n<figure class="ph">%s</figure><div class="tx rv"><p class="lbl">%s</p><h2>%s</h2><p class="sous">%s</p>%s</div></section>'
            % (' inverse' if im[2] else '', img(im[0], im[1]), im[3], riche(a.get('titre')), riche(a.get('lead')), paragraphes(n))), 'neutre'

def b_faq(n, P):
    a = n['attrs']
    qs = ''.join('<details><summary>%s</summary><div class="rep"><div class="rep-in">%s</div></div></details>' % (riche(q['attrs'].get('question')), riche(q['attrs'].get('reponse')).replace('<br><small>', '<small>')) for q in n['inner'])
    note = a.get('note', '')
    if note.strip() == 'ten, Transport.': note = 'Degustation, Fristen, Transport.'
    if note and len(note.strip()) < 12: note = ''
    return ('<section class="faq {FOND}" id="fragen"><div class="tete-faq rv"><p class="lbl">Gut zu wissen</p><h2>%s</h2>%s</div><div class="liste rv d1">%s</div></section>'
            % (riche(a.get('titre')), '<p>%s</p>' % riche(note) if note else '', qs)), 'neutre'

def b_appel(a, P):
    liens = lien(a.get('b1Texte'), a.get('b1Lien')) + lien(a.get('b2Texte'), a.get('b2Lien'))
    return '<section class="appel {FOND}"><div class="rv"><p class="lbl">%s</p><h2>%s</h2><p>%s</p><div class="liens">%s</div></div></section>' % (riche(a.get('surtitre')), riche(a.get('titre')), riche(a.get('texte')), liens), 'neutre'

def b_menu(a, P):
    onglets = ''; rubs = ''
    for i, r in enumerate(MENU):
        onglets += '<button type="button" role="tab" data-cible="rub-%d" aria-selected="%s">%s</button>' % (i, 'true' if i == 0 else 'false', esc(r['rubrique']))
        plats = ''.join('<div class="plat"><div class="haut"><span class="nom">%s</span><span class="pts"></span><span class="prix">%s</span></div>%s%s</div>'
                        % (esc(p['nom']), esc(p['prix']), '<p>%s</p>' % esc(p['desc']) if p['desc'] else '', '<span class="tag">%s</span>' % esc(p['tag']) if p['tag'] else '') for p in r['plats'])
        rubs += '<div class="rubrique%s" id="rub-%d" role="tabpanel"><h3>%s</h3>%s</div>' % (' actif' if i == 0 else '', i, esc(r['rubrique']), plats)
    aside = ('<aside class="rv"><p class="lbl">Empfehlung des Hauses</p><h3>Original Schiesser Läckerli-Brownie</h3><p>Hausgemachter Brownie mit Basler Läckerli: das traditionelle Schiesser-Läckerli und feinste Grand-Cru-Schokolade.</p>'
             '<span class="prix">CHF 12.80</span><small>%s · In unserer Backstube werden auch Gluten, Nüsse, Milch und Eier verarbeitet: Spuren sind möglich. Unser Team gibt Ihnen gerne Auskunft.</small></aside>' % esc(a.get('sPied', 'Den ganzen Tag')))
    return ('<section class="menu {FOND}" id="%s">%s<div class="onglets" role="tablist" data-onglets>%s</div><div class="corps"><div class="rubriques">%s</div>%s</div><p class="mention">%s</p></section>'
            % (a.get('ancre', 'karte'), entete(a.get('titre'), 'Erster Stock · den ganzen Tag', 'Kaffee, Tee, hausgemachte Schokolade, Frühstück, Hausgemachtes, Desserts und Drinks.'), onglets, rubs, aside, esc(a.get('mention')))), 'neutre'

def b_anlaesse(n, P):
    a = n['attrs']; cartes = ''; fenetres = ''
    for i, e in enumerate(n['inner']):
        ea = e['attrs']; im, fen = P['anlaesse'][i]
        corps = ''
        for c in e['inner']:
            if c['name'] == 'core/paragraph': corps += riche(c['html'])
            elif c['name'] == 'core/heading': corps += riche(c['html']).replace('class="wp-block-heading"', '')
            elif c['name'] == 'core/list': corps += '<ul class="liste-simple">%s</ul>' % ''.join(riche(li['html']) for li in c['inner'])
        corps += lignes(e)
        fid = 'fenetre-%d' % i
        cartes += ('<div class="anlass rv%s"><div class="im">%s</div><span class="lbl">%s</span><h3>%s</h3><p>%s</p><div class="liens"><button type="button" class="lien" data-fenetre="%s">Mehr erfahren</button>%s</div></div>'
                   % (' d1' if i else '', img(*im), riche(ea.get('surtitre')), riche(ea.get('titre')), riche(ea.get('texte')), fid, lien(ea.get('lienTexte'), ea.get('lienUrl'))))
        fenetres += ('<dialog class="fenetre" id="%s" aria-label="%s"><div class="im">%s</div><div class="corps"><span class="lbl">%s</span><h3>%s</h3>%s%s</div><button type="button" class="fermer" aria-label="Schliessen">×</button></dialog>'
                     % (fid, esc(re.sub('<[^>]+>', '', ea.get('titre', ''))), img(*fen), riche(ea.get('surtitre')), riche(ea.get('titre')), corps, lien(ea.get('lienTexte'), ea.get('lienUrl'))))
    return '<section class="section anlaesse sombre" id="%s">%s<div class="grille">%s</div>%s</section>' % (a.get('ancre', 'anlaesse'), entete(a.get('titre'), 'Tea Room · Rathstübli · Zweiter Stock', a.get('note', '')), cartes, fenetres), 'sombre'

def b_ascension(n, P):
    items = ''
    for i, p in enumerate(n['inner']):
        pa = p['attrs']
        items += '<div class="palier rv%s"><div class="im">%s</div><div class="niveau"><b>%s</b><span class="lbl">%s</span></div><h3>%s</h3><p>%s</p></div>' % ([' ', ' d1', ' d2'][i], img(*P['ascension'][i]), pa.get('niveau', '0'), riche(pa.get('surtitre')), riche(pa.get('titre')), riche(pa.get('texte')))
    return '<section class="section ascension {FOND}">%s<div class="grille">%s</div></section>' % (entete('Durch den Laden, die Treppe hinauf', 'Der Weg zum Tea Room'), items), 'neutre'

def b_encart(n, P):
    a = n['attrs']
    ch = ''.join('<div><b>%s</b><span>%s</span></div>' % (riche(c['attrs'].get('valeur')), riche(c['attrs'].get('libelle'))) for c in n['inner'])
    return ('<section class="duo paysage {FOND}"><figure class="ph">%s<figcaption>Das Schiesserhaus am Marktplatz, Archiv.</figcaption></figure><div class="tx rv"><p class="lbl">%s</p><h2>%s</h2><p class="sous">%s</p><p>%s</p><div class="chiffres">%s</div></div></section>'
            % (img(*P['encart']), riche(a.get('surtitre')), riche(a.get('encartTitre')), riche(a.get('sousTitre')), riche(a.get('texte')), ch)), 'neutre'

def b_panneaux(n, P):
    a = n['attrs']; items = ''
    for i, p in enumerate(n['inner']):
        pa = p['attrs']
        items += '<button type="button" class="panneau%s" aria-expanded="%s">%s<span class="tx"><h3>%s</h3><p>%s</p></span></button>' % (' actif' if i == 0 else '', 'true' if i == 0 else 'false', img(*P['panneaux'][i]), riche(pa.get('titre')), riche(pa.get('texte')))
    return '<section class="section panneaux {FOND}">%s<div class="rang rv">%s</div><p class="lbl indication">%s</p></section>' % (entete(a.get('titre'), 'Im Tea Room'), items, riche(a.get('indication'))), 'neutre'

def b_moments(n, P):
    a = n['attrs']; items = ''
    for i, m in enumerate(n['inner']):
        ma = m['attrs']
        items += ('<div class="moment rv%s"><div class="im">%s</div><span class="heure">%s</span><span class="lbl">%s</span><h3>%s</h3><span class="sous">%s</span><p>%s</p><p class="conseil"><b>%s</b>%s</p></div>'
                  % ([' ', ' d1', ' d2', ' d3'][i], img(*P['moments'][i]), ma.get('heure'), riche(ma.get('libelle')), riche(ma.get('titre')), riche(ma.get('sousTitre')), riche(ma.get('texte')), esc(a.get('conseilLibelle', 'Unsere Empfehlung')), riche(ma.get('conseil'))))
    return '<section class="section moments-photos {FOND}">%s<div class="grille">%s</div></section>' % (entete(a.get('titre'), 'Vom Morgen bis zum Abend'), items), 'neutre'

def b_bandeau(n, P, cle):
    a = n['attrs']; im = P[cle]
    liens = lien(a.get('b1Texte'), a.get('b1Lien')) + lien(a.get('b2Texte'), a.get('b2Lien'))
    return ('<section class="bandeau%s"%s>%s<div class="carte-posee rv"><p class="lbl">%s</p><h2>%s</h2><p>%s</p>%s%s</div></section>'
            % (' droite' if im[2] else '', ' id="%s"' % a['ancre'] if a.get('ancre') else '', img(im[0], im[1]), riche(a.get('surtitre') or a.get('titre')), riche(a.get('encartTitre')), riche(a.get('texte')),
               lignes(n) if n['inner'] else '', '<div class="liens">%s</div>' % liens if liens else '')), 'photo'

def b_chiffres(n, P):
    return '<div class="section {FOND}" style="padding-top:calc(var(--sec)*.5);padding-bottom:calc(var(--sec)*.2)"><div class="chiffres-rang rv">%s</div></div>' % ''.join('<div><b>%s</b><span>%s</span></div>' % (riche(c['attrs'].get('valeur')), riche(c['attrs'].get('libelle'))) for c in n['inner']), 'neutre'

def b_plaque(a, P):
    return '<section class="plaque {FOND}"><div class="rv"><span class="nombre">%s</span><span class="lbl">%s</span><span class="dates">%s</span><p>%s</p></div></section>' % (a.get('nombre'), riche(a.get('libelle')), riche(a.get('dates')), riche(a.get('texte'))), 'neutre'

def b_origine(n, P):
    a = n['attrs']; corps = ''
    for c in n['inner']:
        if c['name'] == 'core/paragraph': corps += riche(c['html'])
        elif c['name'] == 'schiesser/exergue': corps += '<blockquote class="exergue">%s<cite>%s</cite></blockquote>' % (riche(c['attrs'].get('texte')), riche(c['attrs'].get('auteur')))
    return ('<section class="duo large {FOND}"><figure class="ph">%s<figcaption>%s</figcaption></figure><div class="tx rv"><p class="lbl">Rudolf Schiesser, Konditor aus dem Glarnerland</p><h2>%s</h2>%s</div></section>'
            % (img(*P['origine']), riche(a.get('legende')), riche(a.get('titre')), corps)), 'neutre'

def b_zeitreise(n, P):
    a = n['attrs']; boutons = ''; panneaux = ''
    for i, d in enumerate(n['inner']):
        da = d['attrs']
        boutons += '<button type="button" role="tab" data-cible="date-%d" aria-selected="%s"><b>%s</b><span>%s</span></button>' % (i, 'true' if i == 0 else 'false', esc(da.get('annee')), riche(da.get('libelle')))
        panneaux += ('<div class="panneau-date%s" id="date-%d" role="tabpanel"><figure>%s</figure><div class="tx"><p class="lbl">%s · %s</p><h3>%s</h3><p>%s</p><p class="retenir"><b>Gut zu wissen</b>%s</p></div></div>'
                     % (' actif' if i == 0 else '', i, img(*P['zeitreise'][i]), esc(da.get('annee')), riche(da.get('libelle')), riche(da.get('titre')), riche(da.get('texte')), riche(da.get('retenir'))))
    return '<section class="section zeitreise sombre" id="%s">%s<div class="annees" role="tablist" data-onglets>%s</div>%s</section>' % (a.get('ancre', 'chronik'), entete(a.get('titre'), 'Seit 1870', riche(a.get('indication'))), boutons, panneaux), 'sombre'

def b_archives(n, P):
    a = n['attrs']
    items = ''.join('<div class="archive rv%s"><div class="im">%s</div><h3>%s</h3><span class="meta">%s</span><p>%s</p></div>' % ([' ', ' d1', ' d2', ' d3'][i % 4], img(*P['archives'][i]), riche(c['attrs'].get('titre')), riche(c['attrs'].get('meta')), riche(c['attrs'].get('description'))) for i, c in enumerate(n['inner']))
    return '<section class="section archives {FOND}" id="archiv">%s<div class="grille">%s</div><p class="credit">%s</p></section>' % (entete(a.get('titre'), 'Archivbilder'), items, riche(a.get('credit'))), 'neutre'

def b_vergleich(n, P):
    a = n['attrs']; boutons = ''; vues = ''
    for i, c in enumerate(n['inner']):
        ca = c['attrs']; av, ap = P['vergleich'][i]
        boutons += '<button type="button" role="tab" data-cible="vgl-%d" aria-selected="%s">%s</button>' % (i, 'true' if i == 0 else 'false', riche(ca.get('onglet')))
        vues += ('<div class="vgl%s" id="vgl-%d" role="tabpanel">%s%s<span class="poignee"></span><span class="tag g">%s</span><span class="tag d">%s</span><input type="range" min="0" max="100" value="50" aria-label="Vergleich %s"></div>'
                 % (' actif' if i == 0 else '', i, img(*ap), img(av[0], av[1], 'avant'), riche(ca.get('avantLibelle')), riche(ca.get('apresLibelle')), esc(ca.get('onglet'))))
    return '<section class="section vergleich {FOND}">%s<div class="onglets" role="tablist" data-onglets>%s</div><div class="rv">%s</div><p class="lbl indication">%s</p></section>' % (entete(a.get('titre'), 'Damals und heute'), boutons, vues, riche(a.get('indication'))), 'neutre'

def b_plan(a, P):
    return ('<section class="visite" id="%s"><div class="grille"><div class="col-a rv"><p class="lbl">Öffnungszeiten &amp; Adresse</p><h2>%s</h2><span class="statut js-statut"><i></i>Heute geöffnet bis 18 Uhr</span>'
            '<dl class="heures"><div><dt>Montag bis Samstag</dt><dd>8–18 Uhr</dd></div><div><dt>Sonntag</dt><dd>11.30–18 Uhr</dd></div></dl>'
            '<div class="speciaux"><span class="lbl">Besondere Öffnungszeiten</span><div><span>Donnerstag, 24. Dezember<small>Heiligabend</small></span><span>7.30–16 Uhr</span></div><div><span>Freitag, 25. Dezember<small>Weihnachten</small></span><span>Geschlossen</span></div><div><span>Samstag, 26. Dezember<small>Stephanstag</small></span><span>Geschlossen</span></div><div><span>Donnerstag, 31. Dezember<small>Silvester</small></span><span>7.30–16 Uhr</span></div><div><span>Freitag, 1. Januar<small>Neujahr</small></span><span>Geschlossen</span></div></div>'
            '<address>Marktplatz 19, 4051 Basel<br>Gegenüber dem Rathaus<br><a href="%s">%s</a><br><a href="mailto:%s">%s</a></address><a class="lien" href="%s">%s</a></div>'
            '<div class="col-b rv d1"><div class="carte" data-carte role="img" aria-label="Karte: Confiserie Schiesser am Marktplatz 19, Basel"></div><div class="carte-legende"><span>Tram 6, 8, 11, 14, 15, 16 · Haltestelle Marktplatz</span><span>An Feiertagen abweichend</span></div></div></div></section>'
            % (a.get('ancre', 'oeffnungszeiten'), riche(a.get('titre')), TELH, TEL, MAIL, MAIL, ROUTE, esc(a.get('b1Texte', 'Route')))), 'sombre'

def b_trajets(n, P):
    a = n['attrs']; boutons = ''; vues = ''
    for i, t in enumerate(n['inner']):
        ta = t['attrs']
        boutons += '<button type="button" role="tab" data-cible="weg-%d" aria-selected="%s">%s</button>' % (i, 'true' if i == 0 else 'false', esc(ta.get('depart')))
        etapes = ''.join('<li><h4>%s%s</h4><p>%s</p></li>' % (riche(e['attrs'].get('titre')), '<span class="duree">%s</span>' % esc(e['attrs']['duree']) if e['attrs'].get('duree') else '', riche(e['attrs'].get('texte'))) for e in t['inner'])
        vues += ('<div class="trajet%s" id="weg-%d" role="tabpanel"><div class="resume"><p class="lbl">%s</p><h3>%s</h3><p class="sous">%s</p><div class="stats"><div><b>%s</b><span>Minuten</span></div><div><b>%s</b><span>Umsteigen</span></div><div><b>%s</b><span>Min. zu Fuss</span></div></div><p class="astuce"><b>Unser Tipp</b>%s</p></div><ol>%s</ol></div>'
                 % (' actif' if i == 0 else '', i, riche(ta.get('detail')), riche(ta.get('titre')), riche(ta.get('sousTitre')), ta.get('duree'), ta.get('changements'), ta.get('marche'), riche(ta.get('astuce')), etapes))
    return '<section class="section trajets {FOND}" id="%s">%s<div class="choix" role="tablist" data-onglets><span class="lbl">%s</span>%s</div>%s</section>' % (a.get('ancre', 'anfahrt'), entete(a.get('titre'), 'Anfahrt'), esc(a.get('departLibelle')), boutons, vues), 'neutre'

def b_fiche(n, P):
    a = n['attrs']
    return ('<section class="section {FOND}"><div class="fiche"><div class="a rv"><p class="lbl">%s</p><h2>%s</h2><p>%s</p></div><div class="b rv d1">%s<div class="liens"><a class="lien" href="mailto:%s">Schreiben Sie uns</a><a class="lien" href="%s">Anrufen</a></div></div></div></section>'
            % (riche(a.get('surtitre')), riche(a.get('encartTitre')), riche(a.get('texte')), lignes(n), MAIL, TELH)), 'neutre'

def rendre(n, P):
    nom = n['name'].split('/')[-1]; a = n['attrs']
    if str(a.get('afficherDu', '')).startswith('2099'): return None
    tbl = {
        'hero': lambda: b_hero(a, P), 'bandeau-live': lambda: b_live(a, P), 'separateur': lambda: b_sep(a, P), 'galerie': lambda: b_galerie(n, P),
        'infos': lambda: b_infos(n, P), 'cartes': lambda: b_cartes(n, P), 'intro': lambda: b_intro(n, P), 'faq': lambda: b_faq(n, P), 'appel': lambda: b_appel(a, P),
        'carte-salon': lambda: b_menu(a, P), 'etages': lambda: b_anlaesse(n, P), 'ascension': lambda: b_ascension(n, P), 'encart': lambda: b_encart(n, P),
        'panneaux': lambda: b_panneaux(n, P), 'moments': lambda: b_moments(n, P), 'venir': lambda: b_bandeau(n, P, 'venir'), 'devanture': lambda: b_bandeau(n, P, 'devanture'),
        'chiffres': lambda: b_chiffres(n, P), 'plaque': lambda: b_plaque(a, P), 'origine': lambda: b_origine(n, P), 'frise': lambda: b_zeitreise(n, P),
        'archives': lambda: b_archives(n, P), 'avant-apres': lambda: b_vergleich(n, P), 'plan-horaires': lambda: b_plan(a, P), 'trajets': lambda: b_trajets(n, P),
        'fiche-contact': lambda: b_fiche(n, P),
    }
    if nom not in tbl: raise SystemExit('bloc non géré : ' + n['name'])
    return tbl[nom]()

def assembler(blocs):
    """Choisit les fonds pour ne jamais enchaîner deux sections de même couleur."""
    out = []; prec = 'sombre'
    for h, kind in blocs:
        if kind == 'sep':
            h = h.replace('{FOND}', 'creme' if prec == 'creme' else ''); prec = 'creme' if prec == 'creme' else 'ivoire'
        elif kind == 'neutre':
            fond = 'creme' if prec == 'ivoire' else ''
            h = h.replace('{FOND}', fond); prec = 'creme' if fond else 'ivoire'
        else:
            prec = {'live': 'creme', 'hero': 'sombre'}.get(kind, kind)
        out.append(h)
    return '\n'.join(out)

# ---------------------------------------------------------------- coque commune
def coque(cle, titre, desc, corps, carte=False):
    fichier = PAGES[cle][0]
    derniere = re.findall(r'<(?:section|div|figure) class="([^"]*)"', corps.split('</main>')[0])
    pied_ivoire = ' class="pied ivoire"' if re.search(r'<section class="[^"]*\bcreme\b[^"]*"[^>]*>(?:(?!<section).)*$', corps, re.S) else ' class="pied"'
    def nav_a(k, lib=None, ancre=''):
        f = PAGES[k][0]
        return '<li><a href="%s%s"%s>%s</a></li>' % (f, ancre, ' aria-current="page"' if k == cle and not ancre else '', lib or PAGES[k][1])
    nav = (nav_a('startseite') + nav_a('confiserie') + nav_a('tea-room') + nav_a('tea-room', 'Private Anlässe', '#anlaesse') + nav_a('geschichte') + nav_a('firmengeschenke') + nav_a('besuch') + nav_a('kontakt'))
    return ('<!doctype html>\n<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'
            '<title>%s</title>\n<meta name="description" content="%s">\n<meta name="robots" content="noindex,nofollow">\n%s<link rel="stylesheet" href="assets/site.css">\n</head><body%s>\n'
            '<header class="tete"><button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav"><i aria-hidden="true"></i><span>Menü</span></button>'
            '<a class="mini logo-svg" href="index.html" aria-label="Confiserie Schiesser, Startseite">%s</a>'
            '<nav class="langues" aria-label="Sprache"><a href="#" aria-current="true" lang="de">DE</a><a href="#" lang="en">EN</a><a href="#" lang="fr">FR</a></nav></header>\n'
            '<div class="nav" id="nav" role="dialog" aria-modal="true" aria-label="Menü"><button class="nav-fermer" type="button">Schliessen</button>'
            '<div class="nav-corps"><a class="nav-logo logo-svg" href="index.html" aria-label="Startseite">%s</a><ul class="nav-liste">%s</ul></div>'
            '<div class="nav-cote">%s<div class="nav-infos"><span class="lbl">Marktplatz 19 · Basel</span><br><span class="js-statut statut"><i></i>Heute geöffnet bis 18 Uhr</span><br><a href="%s">%s</a></div></div></div>\n'
            '<main>\n%s\n</main>\n'
            '<footer%s><a class="logo-pied logo-svg" href="index.html" aria-label="Confiserie Schiesser, Startseite">%s</a>'
            '<p class="presentation">Die Confiserie Schiesser geht auf das Jahr 1870 zurück. Am Basler Marktplatz entstehen Läckerli, Pralinés, Torten und Gebäck in der eigenen Backstube; im ersten Stock liegt der Tea Room, eines der ältesten Kaffeehäuser der Schweiz.</p>'
            '<div class="reseaux"><a href="https://www.instagram.com/confiserie_schiesser/">Instagram</a><a href="https://www.facebook.com/confiserie.schiesser/">Facebook</a></div>'
            '<div class="cols"><div><span class="lbl">Besuch</span>Marktplatz 19<br>4051 Basel<br>Mo–Sa 8–18 · So 11.30–18</div>'
            '<div><span class="lbl">Kontakt</span><a href="%s">%s</a><br><a href="mailto:%s">%s</a><br><a href="kontakt.html">Kontaktseite</a></div>'
            '<div><span class="lbl">Entdecken</span><a href="confiserie.html">Confiserie</a> · <a href="tea-room.html">Tea Room</a><br><a href="geschichte.html">Geschichte</a> · <a href="firmengeschenke.html">Firmengeschenke</a><br><a href="tea-room.html#anlaesse">Private Anlässe</a> · <a href="besuch.html">Besuch</a></div></div>'
            '<div class="bas"><span>© 2026 Confiserie Schiesser</span><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a><a href="#">Cookie-Einstellungen</a><span class="agence">Website erstellt von <a href="https://aurea-media.fr/realisations/confiserie-schiesser/">Aurea Media</a></span></div></footer>\n'
            '%s<script src="assets/site.js"></script>\n</body></html>\n'
            % (esc(titre), esc(desc), '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">\n' if carte else '',
               ' class="page-simple"' if cle in ('impressum', 'datenschutz') else '', LOGO, LOGO, nav, img('the', '', lazy=True), TELH, TEL, corps, pied_ivoire, LOGO, TELH, TEL, MAIL, MAIL,
               '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>\n' if carte else ''))

# ---------------------------------------------------------------- export
EXPORT = json.load(open(sys.argv[3], encoding='utf-8'))
CONT = {c['slug']: c for c in EXPORT['contenus'] if c['type'] == 'page' and c['statut'] == 'publish' and c.get('langue') == 'de'}
def seo(slug):
    m = CONT[slug].get('meta', {})
    return m.get('rank_math_title', CONT[slug]['titre']), m.get('rank_math_description', '')

from params_pages import PARAMS, accueil, legal  # images par page et accueil sur mesure
os.makedirs(OUT, exist_ok=True)
for slug in ['confiserie', 'tea-room', 'geschichte', 'besuch', 'kontakt', 'firmengeschenke']:
    P = PARAMS[slug]
    arbre = parse(CONT[slug]['contenu'])
    if arbre[0]['name'] == 'schiesser/bandeau-live' and arbre[1]['name'] == 'schiesser/hero': arbre[0], arbre[1] = arbre[1], arbre[0]
    blocs = [r for r in (rendre(n, P) for n in arbre) if r]
    t, d = seo(slug)
    corps = assembler(blocs)
    open(os.path.join(OUT, PAGES[slug][0]), 'w', encoding='utf-8').write(coque(slug, t, d, corps, carte='data-carte' in corps))
t, d = seo('startseite')
corps = accueil(sys.modules[__name__], parse(CONT['startseite']['contenu']))
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(coque('startseite', t, d, corps, carte=True))
for slug in ['impressum', 'datenschutz']:
    t, d = seo(slug)
    open(os.path.join(OUT, PAGES[slug][0]), 'w', encoding='utf-8').write(coque(slug, t, d, legal(sys.modules[__name__], CONT[slug])))
shutil.copy(os.path.join(V, 'gen/site.css'), os.path.join(OUT, 'assets/site.css'))
shutil.copy(os.path.join(V, 'gen/site.js'), os.path.join(OUT, 'assets/site.js'))
print('ok', sorted(os.listdir(OUT)))
