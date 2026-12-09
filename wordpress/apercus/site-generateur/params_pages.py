# Images par page et accueil sur mesure (design 1 avec les changements demandés)
import re

PARAMS = {
 'confiserie': {
   'hero': {'img': 'theke-vitrine', 'alt': 'Die Theke der Confiserie Schiesser mit Pralinés, Truffes und Gebäck'},
   'galerie': [('schaufenster', 'Das weihnachtliche Schaufenster der Confiserie Schiesser'), ('theke', 'Die Theke im Laden, mit Beratung'),
               ('backstube', 'Die Backstube gleich hinter dem Laden'), ('kuchen', 'Kakao wird von Hand über eine Torte gestäubt'),
               ('verpackung', 'Geschenkboxen werden im Laden von Hand eingeräumt'), ('fassade', 'Die Fassade der Confiserie Schiesser am Marktplatz, gegenüber dem Rathaus')],
   'intro': {'Frisch aus unserer Backstube': ('vitrine-band', 'Pralinés und Truffes in der Vitrine', False, 'Täglich in der Theke')},
   'titre_infos': 'Gut zu wissen',
 },
 'tea-room': {
   'hero': {'img': 'tea-room-tisch', 'alt': 'Ein gedeckter Tisch am Fenster im Tea Room der Confiserie Schiesser, im ersten Stock'},
   'anlaesse': [(('tea-room-salle', 'Der Tea Room mit gedeckten Tischen'), ('rathstuebli', 'Das holzgetäfelte Rathstübli mit Kronleuchtern')),
                (('offsite', 'Der ruhige Raum im zweiten Stock'), ('offsite-tuer', 'Blick durch die Tür in den Raum im zweiten Stock'))],
   'ascension': [('laden', 'Der Laden im Erdgeschoss'), ('escalier-boutique', 'Die alte Holztreppe zum Tea Room'), ('tea-room-fenster', 'Ein Tisch am Fenster im Tea Room')],
   'encart': ('archiv-schiesserhaus', 'Das Schiesserhaus am Marktplatz mit Café, Tea Room und Confiserie, Archivbild'),
   'panneaux': [('aussicht', 'Tische am Fenster mit Blick auf den Marktplatz'), ('rathstuebli', 'Das holzgetäfelte Rathstübli mit Kronleuchtern'),
                ('gastfreundschaft', 'Tee wird am Tisch eingeschenkt'), ('theke-handschuhe', 'Gebäck wird mit weissen Handschuhen aus der Theke genommen')],
   'moments': [('fruehstueck', 'Belegte Brote zum Frühstück'), ('zeitung', 'Ein Gast liest am Fenster die Zeitung'),
               ('kuchen-tisch', 'Eine Torte wird mit Kakao bestäubt'), ('tee', 'Tee wird im Tea Room eingeschenkt')],
   'venir': ('tee-tisch', 'Ein gedeckter Tisch im Tea Room', True),
 },
 'geschichte': {
   'hero': {'img': 'archiv-schiesserhaus', 'alt': 'Das Schiesserhaus am Marktplatz um 1900, davor der Markt', 'sepia': True},
   'origine': ('archiv-fassade', 'Fassade der Confiserie Schiesser um 1889 mit den Schriftzügen Patisserie, Leckerly und Schiesser Confiseur'),
   'zeitreise': [('archiv-konditoren', 'Drei Konditoren der Confiserie Schiesser dekorieren Torten in der Backstube'), ('archiv-fassade', 'Die Fassade um 1889'),
                 ('archiv-schiesserhaus', 'Das Schiesserhaus am Marktplatz, davor der Markt'), ('archiv-verkaufstheke', 'Historische Verkaufstheke mit Pralinés in der Vitrine'),
                 ('escalier-boutique', 'Der Laden heute, mit der Holztreppe zum Tea Room')],
   'archives': [('archiv-fassade', 'Die Fassade um 1889'), ('archiv-markt-1900', 'Markttag vor der Confiserie um 1900'), ('archiv-schiesserhaus', 'Das Schiesserhaus am Marktplatz'),
                ('archiv-schaufenster', 'Historisches Schaufenster mit dem Schriftzug Seit 1870 Schiesser'), ('archiv-verkaufstheke', 'Die historische Verkaufstheke'),
                ('archiv-konditoren', 'Drei Konditoren dekorieren Torten'), ('archiv-backstube', 'Ein junger Konditor am Rührwerk'), ('archiv-kasse', 'Am Buffet des Tea Room')],
   'vergleich': [(('archiv-schaufenster', 'Das Schaufenster damals'), ('schaufenster', 'Das Schaufenster heute')),
                 (('archiv-schiesserhaus', 'Der Marktplatz damals'), ('fassade', 'Der Marktplatz heute')),
                 (('archiv-konditoren', 'Die Backstube damals'), ('backstube-heute', 'Die Backstube heute'))],
 },
 'besuch': {
   'hero': {'img': 'fenetre-rathaus', 'alt': 'Blick aus dem Tea Room auf das Basler Rathaus'},
   'devanture': ('fassade', 'Die Fassade der Confiserie Schiesser am Marktplatz Basel', False),
 },
 'kontakt': {
   'hero': {'img': 'verkauf-boxen', 'alt': 'Im Laden werden Geschenkboxen eingeräumt'},
   'devanture': ('aussicht', 'Gedeckte Tische am Fenster im Tea Room', True),
 },
 'firmengeschenke': {
   'hero': {'img': 'boxen-getragen', 'alt': 'Orange Bonbonnièren der Confiserie Schiesser, mit weissen Handschuhen getragen'},
   'cartes_img': {'Unsere Geschenke für Firmen': [('boite-chocolats', 'Eine geöffnete Pralinés-Box'), ('box-hand', 'Eine Läckerli-Box wird im Laden zusammengestellt'), ('boites-orange', 'Die orangen Bonbonnièren')]},
   'intro': {'Ihre Auswahl, unsere Verpackung': ('verpackung', 'Geschenkboxen werden im Laden von Hand zusammengestellt', True, 'Von Hand zusammengestellt')},
 },
}

def accueil(B, blocs):
    """Accueil : design 1, Tea Room après la Confiserie, Handwerk de la page actuelle (photo fixe et 4 étapes)."""
    img, riche, esc = B.img, B.riche, B.esc
    gestes = [n for n in blocs if n['name'] == 'schiesser/savoir-faire'][0]['inner']
    faq = [n for n in blocs if n['name'] == 'schiesser/faq'][0]
    photos = [('zutaten', 'Mehl wird in der Backstube abgewogen'), ('spritzbeutel', 'Gebäck wird von Hand mit dem Spritzbeutel dressiert'),
              ('glacage', 'Eine Torte wird in der Backstube glasiert'), ('vitrine-hand', 'Gebäck wird mit weissen Handschuhen in die Vitrine gelegt')]
    pile = ''.join(img(f, a, 'actif' if i == 0 else '') for i, (f, a) in enumerate(photos))
    etapes = ''.join('<li class="etape%s"><span class="n">%s</span><h3>%s</h3><p>%s</p><figure>%s</figure></li>' % (' actif' if i == 0 else '', B.ROM[i], riche(g['attrs']['titre']), riche(g['attrs']['texte']), img(*photos[i])) for i, g in enumerate(gestes))
    insta = [('laden-advent', 'Der Laden in der Adventszeit'), ('tee-tisch', 'Tee am Tisch im Tea Room'), ('vitrine-detail', 'Gebäck wird aus der Vitrine genommen'),
             ('kuchen', 'Kakao wird über einen Kuchen gestäubt'), ('table-cafe', 'Ein Tisch am Fenster im Tea Room'), ('vitrine-band', 'Pralinés in der Vitrine')]
    IG = 'https://www.instagram.com/confiserie_schiesser/'
    return ''.join([
'<section class="ouverture" aria-label="Confiserie Schiesser">', img('tea-room-salle', 'Der Tea Room der Confiserie Schiesser im ersten Stock, am Marktplatz Basel', lazy=False, extra=' fetchpriority="high"'),
'<h1 class="logo logo-svg"><span class="sr">Confiserie und Tea Room seit 1870 am Basler Marktplatz</span>', B.LOGO, '</h1>',
'<a class="fleche" href="#willkommen" aria-label="Nach unten"><svg width="22" height="40" viewBox="0 0 22 40" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M11 0v38M1 28l10 10 10-10"/></svg></a></section>\n',
'<section class="intro" id="willkommen"><p class="lbl rv">Seit 1870 am Basler Marktplatz</p><p class="grand rv d1">Eine Confiserie mit eigener Backstube, ein Tea Room im ersten Stock, <em>gegenüber dem Rathaus.</em></p><span class="ornement rv d2" aria-hidden="true"></span></section>\n',
'<section class="duo" id="confiserie"><figure class="ph">', img('boites-orange', 'Die orangen Bonbonnièren der Confiserie Schiesser in weissen Handschuhen'), '</figure><div class="tx rv"><p class="lbl">Erdgeschoss</p><h2>Die Confiserie</h2>',
'<p>Pralinés, Basler Läckerli, Torten und feines Gebäck, jeden Tag von Hand gemacht, wie seit Generationen.</p><a class="lien" href="confiserie.html">Zur Confiserie</a></div></section>\n',
'<section class="duo inverse" id="tea-room"><figure class="ph">', img('the', 'Tee wird im Tea Room eingeschenkt'), '</figure><div class="tx rv"><p class="lbl">Erster Stock</p><h2>Der Tea Room</h2>',
'<p>Vom Frühstück bis zum Zvieri, süss wie salzig. Ein Stockwerk über dem Alltag, mit Blick auf Marktplatz und Rathaus.</p><a class="lien" href="tea-room.html">Zum Tea Room</a></div></section>\n',
'<section class="section cases" id="spezialitaeten"><div class="entete rv"><p class="lbl">Aus unserer Backstube</p><h2>Unsere Spezialitäten</h2></div><div class="boite"><div class="grille">',
'<a class="case rv" href="confiserie.html"><div class="im">', img('pralines', 'Pralinés werden von Hand vollendet'), '</div><div class="leg"><h3>Pralinés</h3><span>I</span></div><p>In der 9er- und 16er-Box oder einzeln aus der Vitrine.</p></a>',
'<a class="case rv d1" href="confiserie.html"><div class="im">', img('torte', 'Eine Kirschtorte wird glasiert'), '</div><div class="leg"><h3>Torten</h3><span>II</span></div><p>Für jeden Anlass, auf Bestellung in wenigen Tagen.</p></a>',
'<a class="case rv d2" href="confiserie.html"><div class="im">', img('gebaeck', 'Gebäck in der Vitrine, mit weissen Handschuhen serviert'), '</div><div class="leg"><h3>Gebäck</h3><span>III</span></div><p>Gipfeli, Wähen und Feingebäck, jeden Morgen frisch.</p></a>',
'<a class="case rv" href="firmengeschenke.html"><div class="im">', img('boite-chocolats', 'Eine geöffnete Schachtel mit Pralinés'), '</div><div class="leg"><h3>Geschenkboxen</h3><span>IV</span></div><p>Pralinés und Basler Läckerli, bis zur Bonbonnière von 850 g.</p></a>',
'</div></div></section>\n',
'<figure class="pause">', img('vitrine-pralines', 'Die Pralinés-Vitrine der Confiserie Schiesser'), '<figcaption>Jeden Morgen frisch in der Vitrine.</figcaption></figure>\n',
'<section class="handwerk" id="handwerk"><div class="grille"><div class="colle-photo"><div class="pile">', pile, '</div><p class="legende"><span>Die Backstube</span><span><b>I</b> / IV</span></p></div>',
'<div class="texte"><p class="lbl rv">Die Backstube</p><h2 class="rv">Handwerk, <em>das man sieht</em></h2><ol class="etapes">', etapes, '</ol></div></div></section>\n',
'<div class="creme"><section class="duo inverse" id="anlaesse"><figure class="ph">', img('rathstuebli', 'Das holzgetäfelte Rathstübli mit Kronleuchtern'), '</figure><div class="tx rv"><p class="lbl">Tea Room · Rathstübli · Zweiter Stock</p><h2>Private Anlässe</h2>',
'<p>Geburtstag, Familienfest, Apéro oder Geschäftsessen: der Tea Room und das Rathstübli gehören Ihnen. Für Workshops wartet ein ruhiger Raum im zweiten Stock.</p><a class="lien" href="tea-room.html#anlaesse">Anlass anfragen</a></div></section></div>\n',
'<section class="histoire" id="geschichte"><span class="fond-annee" aria-hidden="true">1870</span><div class="entete rv"><p class="lbl">Unsere Geschichte</p><h2>Seit 1870 am Marktplatz</h2><p>Ein Haus, eine Familie, ein Handwerk: Kaffeehaus, Tea Room und Confiserie unter einem Dach, bis heute im Original erhalten.</p></div>',
'<figure class="large rv">', img('escalier-boutique', 'Der Laden mit der alten Holztreppe zum Tea Room'), '</figure><div class="frise rv d1">',
'<div><b>1870</b><span>Rudolf Schiesser wird Konditor und eröffnet bald seine Confiserie am Marktplatz.</span></div><div><b>1889</b><span>«Patisserie, Leckerly» steht schon auf der Fassade.</span></div>',
'<div><b>1900</b><span>Vor dem Haus der Markt, im Haus die Confiserie.</span></div><div><b>Nach 1900</b><span>Neubau nach dem Vorbild des Rathauses, mit Tea Room und Rathstübli.</span></div><div><b>Heute</b><span>Confiserie und Tea Room mit eigener Backstube, wie damals.</span></div>',
'</div><a class="lien" href="geschichte.html">Unsere Geschichte lesen</a></section>\n',
'<section class="bandeau" id="geschenke">', img('geschenke-bande', 'Orange Bonbonnièren der Confiserie Schiesser, mit weissen Handschuhen getragen'), '<div class="carte-posee rv"><p class="lbl">Für Ihre Kundschaft und Ihr Team</p><h2>Firmengeschenke</h2>',
'<p>Pralinés und Läckerli in der klassischen Schiesser-Verpackung, auf Wunsch mit Ihrer Karte.</p><a class="lien" href="firmengeschenke.html">Geschenke ansehen</a></div></section>\n',
'<section class="visite" id="besuch"><div class="grille"><div class="col-a rv"><p class="lbl">Besuch</p><h2>Am Marktplatz, gegenüber dem Rathaus</h2><span class="js-statut statut"><i></i>Heute geöffnet bis 18 Uhr</span>',
'<dl class="heures"><div><dt>Montag bis Samstag</dt><dd>8–18 Uhr</dd></div><div><dt>Sonntag</dt><dd>11.30–18 Uhr</dd></div></dl>',
'<address>Marktplatz 19, 4051 Basel<br><a href="', B.TELH, '">', B.TEL, '</a><br><a href="mailto:', B.MAIL, '">', B.MAIL, '</a></address><div class="liens"><a class="lien" href="', B.ROUTE, '">Route planen</a><a class="lien" href="besuch.html">Anfahrt &amp; Öffnungszeiten</a></div></div>',
'<div class="col-b rv d1"><div class="carte" data-carte role="img" aria-label="Karte: Confiserie Schiesser am Marktplatz 19, Basel"></div><div class="carte-legende"><span>Tram 6, 8, 11, 14, 15, 16 · Haltestelle Marktplatz</span><span>An Feiertagen abweichend</span></div></div>',
'<figure class="photo-fenetre rv">', img('fenetre-rathaus', 'Blick aus dem Tea Room auf das Basler Rathaus'), '<figcaption>Der Blick aus dem Tea Room auf das Rathaus.</figcaption></figure></div></section>\n',
B.b_faq(faq, {})[0].replace('{FOND}', '').replace('Häufige Fragen zur Confiserie', 'Häufige Fragen'), '\n',
'<section class="insta"><p class="lbl"><a href="', IG, '">@confiserie_schiesser</a></p><h2>Ein Blick in unser Haus</h2><div class="rang">',
''.join('<a href="%s">%s</a>' % (IG, img(f, a)) for f, a in insta), '</div></section>\n'])

def legal(B, c):
    src = re.sub(r'<!--.*?-->', '', c['contenu'], flags=re.S)
    src = src.replace(' class="wp-block-heading"', '').replace(' class="is-style-chapeau"', ' class="chapeau"').replace(' class="wp-block-list"', '')
    return '<article class="lecture"><p class="lbl">Rechtliches</p><h1>%s</h1>%s</article>' % (B.esc(c['titre']), B.riche(src))
