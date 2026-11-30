# -*- coding: utf-8 -*-
"""Page d'accueil · v5 « Moderne parisien »."""
from icons import icon
from ccp_icons import ci, geo
from pages_expertises import EXPERTISES

T = '<span class="todo">à confirmer</span>'
A = icon("arrow")

XICON = {"avocat-penaliste-paris": "penal-general", "avocat-droit-penal-des-affaires": "affaires", "avocat-extradition": "extradition", "avocat-droit-penal-international": "international", "avocat-amenagement-de-peine": "amenagement", "avocat-cybercriminalite": "cyber", "avocat-plaidoirie-penale": "plaidoirie"}

XIMG = {
    "avocat-penaliste-paris": ("stock-paris-rue-haussmannienne.webp", "Rue haussmannienne à Paris"),
    "avocat-droit-penal-des-affaires": ("stock-affaires-tours.webp", "Tours de bureaux vues en contre-plongée"),
    "avocat-extradition": ("stock-extradition-avion.webp", "Avion de ligne sur le tarmac d'un aéroport"),
    "avocat-droit-penal-international": ("stock-international-aile-avion.webp", "Aile d'avion au-dessus des nuages"),
    "avocat-amenagement-de-peine": ("stock-paris-rue-tour-eiffel.webp", "Rue parisienne avec la tour Eiffel au loin"),
    "avocat-cybercriminalite": ("stock-cyber-circuit.webp", "Circuit imprimé éclairé"),
    "avocat-plaidoirie-penale": ("stock-plaidoirie-bibliotheque.webp", "Bibliothèque ancienne ornée de bustes"),
}
TAGS = {
    "avocat-penaliste-paris": ["Garde à vue", "Instruction", "Victimes"],
    "avocat-droit-penal-des-affaires": ["Abus de biens sociaux", "Blanchiment"],
    "avocat-extradition": ["Mandat d'arrêt européen"],
    "avocat-droit-penal-international": ["Interpol", "Entraide pénale"],
    "avocat-amenagement-de-peine": ["Bracelet", "Semi-liberté", "JAP"],
    "avocat-cybercriminalite": ["Cyberattaque", "Fraude"],
    "avocat-plaidoirie-penale": ["Cour d'assises", "Correctionnel"],
}
ETABS = [
    ("Centre pénitentiaire de Fleury-Mérogis", "Essonne", "/avocat-centre-penitentiaire-fleury-merogis/"),
    ("Centre pénitentiaire de Fresnes", "Val-de-Marne", ""),
    ("Prison de Paris-La Santé", "Paris", ""),
    ("Maison d'arrêt de Villepinte", "Seine-Saint-Denis", ""),
    ("Centre pénitentiaire Sud-Francilien, Réau", "Seine-et-Marne", ""),
    ("Maison d'arrêt de Bois-d'Arcy", "Yvelines", ""),
    ("Maison d'arrêt de Nanterre", "Hauts-de-Seine", ""),
    ("Maison d'arrêt de Lyon-Corbas", "Rhône", ""),
    ("Centre pénitentiaire de Marseille", "Bouches-du-Rhône", ""),
    ("Centre pénitentiaire de Borgo", "Haute-Corse", ""),
]
HOME_FAQ = [
    ("Quand faut-il contacter un avocat pénaliste&nbsp;?", "Le plus tôt possible : dès la réception d'une convocation, avant une audition libre, ou dès le placement en garde à vue d'un proche. Les premiers actes de la procédure influencent souvent toute la suite."),
    ("Un proche peut-il choisir l'avocat d'une personne en garde à vue&nbsp;?", "Oui. Un proche peut désigner un avocat. La personne gardée à vue confirme ensuite ce choix auprès des enquêteurs."),
    ("Le cabinet intervient-il en dehors de Paris&nbsp;?", "Oui. Un avocat inscrit au Barreau de Paris peut plaider devant toutes les juridictions pénales françaises. Le cabinet intervient notamment en Essonne et dans toute l'Île-de-France."),
    ("Comment sont fixés les honoraires&nbsp;?", "Ils font l'objet d'une convention écrite, présentée avant toute intervention : forfait ou temps passé selon le dossier. Le détail figure sur la page Honoraires."),
    ("Les échanges sont-ils confidentiels&nbsp;?", "Oui. Tout ce qui est confié à l'avocat est couvert par le secret professionnel. Le formulaire du site ne sert qu'à une première prise de contact."),
]


def home_body(p):
    cards = "".join(
        f'''<a class="xcard" href="/{x["slug"]}/"><img src="assets/img/{XIMG[x["slug"]][0]}" alt="{XIMG[x["slug"]][1]}" width="1200" height="800" loading="lazy">
<span class="top"><span class="xbadge">{ci(XICON[x["slug"]])}<span>{i+1:02d}</span></span><span class="arrow-btn">{A}</span></span>
<span class="body"><h3>{x["nav"]}</h3><p>{x["somm"]}</p><span class="tags">{"".join(f"<span>{t}</span>" for t in TAGS[x["slug"]])}</span></span></a>'''
        for i, x in enumerate(EXPERTISES))
    etabs = "".join(
        (f'<li data-k="{n} {l}"><a href="{u}"><span>{n}</span><small>Lire la page</small></a></li>' if u else
         f'<li data-k="{n} {l}"><div><span>{n}</span><small>{l}</small></div></li>')
        for n, l, u in ETABS)
    return f"""
<section class="hero"><div class="wrap">
  <div class="hero-panel">
    <div class="hero-copy">
      <span class="badge"><span class="dot" aria-hidden="true"></span>Joignable en urgence 24h/24{T}</span>
      <h1>Avocat pénaliste à Paris, <em>à vos côtés</em> dès la première heure</h1>
      <p class="lead">Me Charles Culioli-Paoli défend les personnes mises en cause et les victimes, de la garde à vue à l'exécution de la peine, avec rigueur, disponibilité et discrétion.</p>
      <div class="hero-actions">
        <a class="btn btn--gold" href="/contact/">Prendre rendez-vous {A}</a>
        <button class="btn btn--ghost-light" type="button" data-urgence>{icon("phone")} Urgence pénale</button>
      </div>
      <div class="hero-meta">
        <div><span class="ic">{ci("formation")}</span><span><b>Harvard Law School</b>LL.M.</span></div>
        <div><span class="ic">{ci("dossier")}</span><span><b>Sciences Po</b>Master en droit</span></div>
        <div><span class="ic">{ci("langues")}</span><span><b>5 langues</b>de travail{T}</span></div>
      </div>
    </div>
    <figure class="hero-photo">
      <img src="assets/img/charles-culioli-paoli-avocat-robe.webp" width="900" height="1317" alt="Me Charles Culioli-Paoli en robe d'avocat au tribunal judiciaire de Paris" fetchpriority="high">
      <figcaption><span class="glass"><img src="assets/img/charles-culioli-paoli-portrait.webp" alt="" width="400" height="400"><span><b>Me Charles Culioli-Paoli</b>Avocat au Barreau de Paris</span></span></figcaption>
    </figure>
  </div>
  <div class="situations stagger">
    <button class="sit sit--urg" type="button" data-urgence><span class="ic">{ci("garde-a-vue")}</span><span><b>Un proche en garde à vue&nbsp;?</b><span>Intervention en urgence, jour et nuit</span></span><span class="arrow-btn">{A}</span></button>
    <a class="sit" href="/avocat-penaliste-paris/"><span class="ic">{ci("convocation")}</span><span><b>Une convocation, une enquête&nbsp;?</b><span>Préparer l'audition et la défense</span></span><span class="arrow-btn">{A}</span></a>
    <a class="sit" href="/avocat-amenagement-de-peine/"><span class="ic">{ci("porte")}</span><span><b>Une peine à aménager&nbsp;?</b><span>Bracelet, semi-liberté, libération</span></span><span class="arrow-btn">{A}</span></a>
  </div>
  <div class="creds">
    <span class="creds-lead"><span class="ic">{ci("rabat")}</span>Un parcours entre Paris et l'international</span>
    <ul>
      <li>Harvard Law School<small>LL.M.</small></li>
      <li>Sciences Po<small>École de droit</small></li>
      <li>Barreau de Paris<small>Avocat{T}</small></li>
      <li>Parquet de Paris<small>Expérience{T}</small></li>
      <li>Ministère de l'Économie<small>Expérience{T}</small></li>
    </ul>
  </div>
</div></section>

<section class="section" style="padding-top:clamp(3rem,6vw,5rem)"><div class="wrap">
  <div class="sec-head">
    <div><p class="eyebrow">Domaines d'intervention</p><h2>Le droit pénal <em>dans toutes ses dimensions</em></h2></div>
    <div class="ctrls"><button class="arrow-btn" type="button" data-rail="-1" aria-label="Expertises précédentes">{icon("arrow-left")}</button><button class="arrow-btn" type="button" data-rail="1" aria-label="Expertises suivantes">{A}</button></div>
  </div>
  <div class="rail" id="rail">{cards}</div>
  <p style="margin-top:1.4rem"><a class="link" href="/expertises/">Voir toutes les expertises {A}</a></p>
</div></section>

<section class="section" style="padding-top:0"><div class="wrap split">
  <div class="photo-stack reveal">
    <div class="main"><img src="assets/img/charles-culioli-paoli-portrait.webp" width="400" height="400" alt="Portrait de Me Charles Culioli-Paoli, avocat pénaliste à Paris" loading="lazy"></div>
    <div class="float"><img src="assets/img/stock-signature-document.webp" width="1200" height="801" alt="" loading="lazy"></div>
    <span class="tag chip" style="background:#fff;color:var(--navy)">Cabinet à Paris 8<sup>e</sup></span>
  </div>
  <div class="reveal">
    <p class="eyebrow">L'approche du cabinet</p>
    <h2>Un avocat indépendant, <em>un interlocuteur unique</em></h2>
    <p class="lead">Chaque dossier est suivi personnellement par Charles Culioli-Paoli, du premier échange jusqu'à la décision. Vous savez toujours où en est la procédure, quels sont les risques et quelles options s'offrent à vous.</p>
    <div class="values stagger">
      <div class="value"><span class="ic">{ci("rigueur")}</span><h3>Rigueur</h3><p>Lecture complète de la procédure et contrôle de chaque acte.</p></div>
      <div class="value"><span class="ic">{ci("disponibilite")}</span><h3>Disponibilité</h3><p>Intervention rapide en garde à vue, joignable quand tout se décide.</p></div>
      <div class="value"><span class="ic">{ci("discretion")}</span><h3>Discrétion</h3><p>Le secret professionnel comme règle de travail.</p></div>
      <div class="value"><span class="ic">{ci("international")}</span><h3>International</h3><p>Dossiers transfrontières, échanges en anglais et en espagnol.</p></div>
    </div>
    <p style="margin-top:1.6rem"><a class="link" href="/charles-culioli-paoli-avocat/">Découvrir le cabinet {A}</a></p>
  </div>
</div></section>

<section class="wrap" aria-label="Philosophie de la défense">
  <div class="band reveal">
    <img src="assets/img/stock-paris-gargouille-notre-dame.webp" width="1800" height="1200" alt="Gargouille de Notre-Dame dominant les toits de Paris" loading="lazy" data-parallax>
    <div class="in">
      <p class="eyebrow">Notre conviction</p>
      <blockquote>« Chaque dossier pénal raconte une histoire incomplète. Le travail de l'avocat est de la lire entièrement, puis de la rendre audible devant le juge. »</blockquote>
      <p>Charles Culioli-Paoli · formulation à valider</p>
    </div>
  </div>
</section>

<section class="section"><div class="wrap">
  <div class="sec-head"><div><p class="eyebrow">Parcours</p><h2>Une formation <em>d'excellence</em>, une pratique de terrain</h2></div>
    <p class="lead">Formé à Paris puis à Cambridge, il a exercé auprès de cabinets pénalistes reconnus et du ministère public.</p></div>
  <div class="career stagger">
    <div class="ccard ccard--img"><img src="assets/img/stock-plaidoirie-bibliotheque.webp" alt="" width="1200" height="800" loading="lazy"><span class="deg">LL.M.</span><h3 style="margin-top:.6rem">Harvard Law School</h3><p>Common law et procédure pénale américaine, au service des dossiers internationaux.{T}</p></div>
    <div class="ccard ccard--img"><img src="assets/img/stock-bibliotheque-lampes.webp" alt="" width="1200" height="1109" loading="lazy"><span class="deg">Master</span><h3 style="margin-top:.6rem">École de droit de Sciences Po</h3><p>Une formation exigeante, ouverte sur le contentieux et l'international.{T}</p></div>
    <div class="ccard"><p class="eyebrow">Expérience</p>
      <ul class="tl">
        <li><b>Fedida &amp; Associés</b><span>Défense pénale{T}</span></li>
        <li><b>Schapira Associés</b><span>Défense pénale{T}</span></li>
        <li><b>Parquet de Paris</b><span>Ministère public{T}</span></li>
        <li><b>Ministère de l'Économie</b><span>Administration centrale{T}</span></li>
        <li><b>Barreau de Paris</b><span>Prestation de serment en 2025{T}</span></li>
      </ul>
      <div class="langs"><span class="chip">Français</span><span class="chip">English</span><span class="chip">Español</span><span class="chip" lang="ar">العربية</span><span class="chip">Corsu</span></div>
    </div>
  </div>
</div></section>

<section class="section" style="padding-top:0"><div class="wrap">
  <div class="sec-head"><div><p class="eyebrow">Territoires</p><h2>Paris, l'Essonne <em>et au-delà</em></h2></div>
    <p class="lead">Le cabinet intervient devant toutes les juridictions pénales françaises et se rend en détention.</p></div>
  <div class="places">
    <a class="pcard" href="/avocat-penaliste-paris/" style="min-height:480px"><img src="assets/img/stock-paris-arc-de-triomphe.webp" alt="Vue aérienne de l'Arc de Triomphe et des avenues parisiennes" width="1400" height="794" loading="lazy">
      <span class="geo-tile">{geo("paris", "Carte de Paris, repère sur le 8e arrondissement")}<b>75</b></span><h3>Avocat pénaliste à Paris</h3><p>Tribunal judiciaire et cour d'appel de Paris, commissariats parisiens, pôle économique et financier.</p><span class="link">Découvrir {A}</span></a>
    <div class="col">
      <a class="pcard" href="/avocat-penaliste-essonne/"><img src="assets/img/stock-signature-document.webp" alt="Signature d'un document" width="1200" height="801" loading="lazy">
        <span class="geo-tile">{geo("essonne", "Carte de l'Essonne, repère sur Évry-Courcouronnes")}<b>91</b></span><h3>Avocat pénaliste en Essonne</h3><p>Évry-Courcouronnes, Massy, Corbeil-Essonnes, Palaiseau.</p></a>
      <div class="finder">
        <div class="finder-head"><span class="ic">{ci("detention")}</span><div><p class="eyebrow">Établissements pénitentiaires</p>
        <h3>Un proche est détenu&nbsp;?</h3></div></div>
        <div class="search"><label for="etab-q">Rechercher un établissement</label>{icon("search")}<input id="etab-q" type="search" placeholder="Fleury-Mérogis, Fresnes, Lyon…" autocomplete="off"></div>
        <ul class="results" aria-live="polite">{etabs}<li class="empty" hidden>Aucun établissement trouvé : le cabinet intervient dans toute la France.</li></ul>
      </div>
    </div>
  </div>
</div></section>

<section class="section tone"><div class="wrap">
  <div class="sec-head"><div><p class="eyebrow">Ressources</p><h2>Comprendre <em>avant d'agir</em></h2></div><a class="btn btn--line" href="/ressources/">Toutes les ressources {A}</a></div>
  <div class="posts stagger">
    <a class="post" href="/guide-amenagement-de-peine/"><span class="thumb"><img src="assets/img/stock-notes-carnet.webp" alt="" width="1200" height="800" loading="lazy"></span><span class="body"><span class="meta"><span class="chip">Guide</span>6 min de lecture</span><h3>Aménagement de peine : conditions, procédure et délais</h3><p>Bracelet électronique, semi-liberté, libération conditionnelle : ce que prévoit la loi.</p><span class="link">Lire le guide {A}</span></span></a>
    <a class="post" href="/avocat-garde-a-vue-paris/"><span class="thumb"><img src="assets/img/stock-paris-pont-alexandre-iii.webp" alt="" width="1600" height="1132" loading="lazy"></span><span class="body"><span class="meta"><span class="chip">Procédure</span>4 min de lecture</span><h3>Garde à vue : vos droits et le rôle de l'avocat</h3><p>Durée, entretien confidentiel, droit au silence : l'essentiel à savoir.</p><span class="link">Lire l'article {A}</span></span></a>
    <a class="post" href="/avocat-extradition/"><span class="thumb"><img src="assets/img/stock-international-aile-avion.webp" alt="" width="1200" height="797" loading="lazy"></span><span class="body"><span class="meta"><span class="chip">International</span>5 min de lecture</span><h3>Mandat d'arrêt européen : les premières heures</h3><p>Arrestation, comparution, consentement à la remise : comment se défendre.</p><span class="link">Lire l'article {A}</span></span></a>
  </div>
</div></section>

<section class="section"><div class="wrap faq-wrap">
  <div><p class="eyebrow">Questions fréquentes</p><h2 style="margin-top:.9rem">Vos questions, <em>nos réponses</em></h2><p class="lead" style="margin-top:1rem">Les réponses aux questions les plus fréquentes avant un premier rendez-vous.</p>
    <p style="margin-top:1.6rem"><a class="btn" href="/contact/">Poser votre question {A}</a></p></div>
  <div class="faq">{"".join(f"<details><summary>{q}</summary><div><p>{a}</p></div></details>" for q, a in HOME_FAQ)}</div>
</div></section>

<section class="section" style="padding-top:0"><div class="wrap">
  <div class="cta-panel reveal">
    <div class="txt">
      <p class="eyebrow">Contact</p>
      <h2>Parlons de <em>votre situation</em></h2>
      <p class="lead">Un premier échange permet d'analyser la situation et de définir la suite. Pour une garde à vue en cours, le cabinet peut être joint à tout moment.</p>
      <div class="hero-actions"><a class="btn btn--gold" href="/contact/">Prendre rendez-vous {A}</a><button class="btn btn--urg" type="button" data-urgence><span class="dot" aria-hidden="true"></span>Urgence pénale</button></div>
      <dl><div><span class="ic">{ci("adresse")}</span><div><dt>Cabinet</dt><dd>264 rue du Faubourg Saint-Honoré, 75008 Paris{T}</dd></div></div><div><span class="ic">{ci("visio")}</span><div><dt>Rendez-vous</dt><dd>Au cabinet ou en visioconférence</dd></div></div></dl>
    </div>
    <div class="img"><img src="assets/img/charles-culioli-paoli-tribunal-paris.webp" width="1600" height="1200" alt="Charles Culioli-Paoli dans la salle des pas perdus du tribunal judiciaire de Paris" loading="lazy"></div>
  </div>
</div></section>"""
