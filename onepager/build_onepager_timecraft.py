"""One-pager client TimeCraft (FR, A4 portrait), sur la même trame que le one-pager client YouCraft.
Accroche sur le contrôle fiscal du CIR, agenda TimeCraft en visuel, les quatre rôles,
les attentes de l'administration avec la réponse de TimeCraft, livraison avec YouCraft, sécurité, tarifs et rendez-vous.
Chiffres et noms du tableau de bord : données fictives. Icônes : Lucide (licence ISC), voir tc_icons.json.
Usage : python3 build_onepager_timecraft.py  ->  TimeCraft_OnePager_Client.html (+ _Paysage), puis PDF via render_pdf.cjs"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
# on réutilise les briques du one-pager YouCraft (styles, cartes, QR code, logo, icônes)
_src = open(os.path.join(HERE, 'build_onepager_cir.py'), encoding='utf-8').read()
exec(compile(_src[:_src.index('from variants_onepager import')], 'build_onepager_cir.py', 'exec'))
import build_onepager_consultants as _bc  # noqa: E402
_bc.ICONS.update(json.load(open(os.path.join(HERE, 'tc_icons.json'), encoding='utf-8')))

NB = ' '

# ---------------------------------------------------------------- agenda TimeCraft (visuel du bandeau)
PRJ = {'A': ('Atlas', '#1E3BFF', '#E9EDFF'), 'N': ('Nova', '#7A4DFF', '#F1ECFF'), 'H': ('Helios', '#5E7A00', '#F0F8D0'),
       'X': ('Autres', '#8A8780', '#F1EFEA')}
WEEK = [('Lun', 6, 'ok', [('A', 9, 12.5, 'Capteur'), ('X', 13.5, 14.5, 'Point équipe'), ('A', 14.5, 17, 'Essais banc')]),
        ('Mar', 7, 'ok', [('N', 9, 12, 'Protocole'), ('N', 13, 16, 'Analyse'), ('H', 16, 17, 'Revue')]),
        ('Mer', 8, 'ok', [('A', 9, 12.5, 'Prototype'), ('ABS', 13.5, 17, 'Congé')]),
        ('Jeu', 9, 'in', [('H', 9, 11, 'Modèle'), ('A', 11, 12.5, 'Tests'), ('N', 13.5, 17, 'Essai n° 15')]),
        ('Ven', 10, 'now', [('A', 9, 12, 'Rapport'), ('X', 13, 14, 'Formation'), ('H', 14, 17, 'Données')])]
H0, H1 = 9, 17.5


def dur(h):
    m = round(h * 60)
    return f'{m // 60} h' + (f' {m % 60:02d}' if m % 60 else '')


def tc_dash():
    tot = {}
    for _, _, _, bl in WEEK:
        for p, s, e, _ in bl:
            if p != 'ABS':
                tot[p] = tot.get(p, 0) + e - s
    all_h = sum(tot.values()); rd = all_h - tot.get('X', 0)
    nav = [('calendar-days', 'Mon agenda', 1), ('user-round-check', 'Validation', 0), ('blocks', 'Projets', 0), ('calendar-x-2', 'Absences', 0), ('chart-spline', 'Rapports', 0)]
    navh = ''.join(f'<div class="dn{" on" if on else ""}">{ic(i, 7, "#0B0B0F" if on else "#A9A6A0")}<span>{t}</span>' + ('<em>3</em>' if t == 'Validation' else '') + '</div>' for i, t, on in nav)
    # ruban de complétion du mois (jours ouvrés d'octobre 2026)
    days = [1, 2] + [d for w in (5, 12, 19, 26) for d in range(w, w + 5)]
    rib = ''.join(f'<i class="{"ok" if d < 10 else "now" if d == 10 else ""}"></i>' for d in days)
    # grille de la semaine
    gut = ''.join(f'<span style="top:{(h - H0) / (H1 - H0) * 100:.2f}%">{h} h</span>' for h in (9, 11, 13, 15, 17))
    lines = ''.join(f'<i style="top:{(h - H0) / (H1 - H0) * 100:.2f}%"></i>' for h in (9, 11, 13, 15, 17))
    STA = {'ok': f'<u class="s ok">{ic("check", 4.5, "#fff", 4)}</u>', 'in': '<u class="s in"></u>', 'now': '<u class="s now"></u>'}
    cols = ''
    for dn, dd, st, bl in WEEK:
        bh = ''
        for p, s, e, lab in bl:
            pos = f'top:{(s - H0) / (H1 - H0) * 100:.2f}%;height:calc({(e - s) / (H1 - H0) * 100:.2f}% - .5mm)'
            if p == 'ABS':
                bh += f'<div class="ev abs" style="{pos}">{ic("sun", 6, "#8A8780", 2.2)}<b>{lab}</b><span>Demi‑journée</span></div>'
            else:
                n, c, bg = PRJ[p]
                bh += f'<div class="ev{" one" if e - s <= 1 else ""}" style="{pos};--c:{c};background:{bg}"><b>{lab}</b><span>{n} · {dur(e - s)}</span></div>'
        cols += f'<div class="day{" today" if st == "now" else ""}"><div class="dh"><span>{dn}.</span><b>{dd}</b>{STA[st]}</div><div class="col">{lines}{bh}</div></div>'
    seg = ''.join(f'<i style="width:{tot[p] / all_h * 100:.1f}%;background:{PRJ[p][1]}"></i>' for p in 'ANHX')
    leg = ''.join(f'<span><i style="background:{PRJ[p][1]}"></i>{PRJ[p][0]}<b>{round(tot[p] / all_h * 100)}{NB}%</b></span>' for p in 'ANHX')
    return f'''<div class="dwrap">
<div class="dash tcd">
  <div class="db"><span class="dots"><b></b><b></b><b></b></span><span class="url">{ic("lock", 6, "#9A9790")}timecraft.northwind.youcraft.tech</span><em><i></i>En ligne</em></div>
  <div class="dbody">
    <aside class="dside"><div class="dl"><span>{ic("clock-3", 7, "#0B0B0F", 2.4)}</span><b>TimeCraft<small>Northwind</small></b></div>{navh}
      <div class="dme">{av(0)}<span>Camille L.<small>Ingénieure R&amp;D</small></span></div></aside>
    <div class="dmain">
      <div class="thd"><div><b>Semaine 41</b><small>6 au 10 oct. · {dur(all_h)} saisies</small></div>
        <span class="seg"><i>Jour</i><i class="on">Semaine</i><i>Mois</i></span><span class="chip lm">{ic("wand-sparkles", 6, "#0B0B0F", 2.4)}Gagner du temps</span></div>
      <div class="rib"><span>Octobre</span><div>{rib}</div><b>{ic("circle-check-big", 6, "#1C8C4E", 2.6)}Saisie à jour</b></div>
      <div class="wk"><div class="gut">{gut}</div>{cols}</div>
      <div class="sum"><div class="sbar"><div class="sbt"><b>Répartition de la semaine</b></div><span class="bar">{seg}</span><div class="slg">{leg}</div></div>
        <div class="kv"><small>Part R&amp;D</small><b>{round(rd / all_h * 100)}<u>%</u></b></div></div>
    </div>
  </div>
</div>
<div class="fl f1"><span>{ic("check", 7, "#0B0B0F", 3)}</span><div><b>Semaine 40 validée</b><small>par Claire D. · il y a 2 min</small></div></div>
<div class="fl f2"><span class="nb">{ic("bell-ring", 7, "#fff", 2.4)}</span><div><b>Estimation CIR mise à jour</b><small>Projet Nova · profil éligible</small></div></div>
</div>'''


# ---------------------------------------------------------------- contenus
ROLES = [
    ('calendar-clock', 'Collaborateur', f'Saisit sa semaine en quelques gestes{NB}: agenda, duplication, période, absences à part.',
     [(0, 'Lun. 6 oct.', 'Atlas · 7 h', 'ok', 'Complet'), ('calendar-x-2', 'Mer. 8 oct.', 'Demi‑journée', 'in', 'Absence')]),
    ('user-round-check', 'Manager', 'Voit son équipe d’un coup d’œil, valide en un clic et refuse avec un motif.',
     [(3, 'Hugo M.', 'Semaine 41', 'in', 'À valider'), (2, 'Léa P.', 'Mar. 7 oct.', 'ba', 'Refusé')]),
    ('user-cog', 'Admin', 'Paramètre projets éligibles, forfait journalier, absences et niveaux de validation.',
     [('blocks', 'Helios', 'Projet R&amp;D', 'ok', 'Éligible'), ('history', 'Journal', '128 actions', 'in', 'Tracé')]),
    ('briefcase-business', 'Cabinet de conseil', 'Votre consultant Leyton suit le remplissage, signale les red flags et estime le CIR.',
     [('flag', '3 profils', 'Jours manquants', 'wa', 'Red flag'), ('chart-spline', 'CIR estimé', 'Octobre', 'ok', 'À jour')]),
]

PROOF = [('users', 'Par collaborateur et projet', 'Un auteur et un projet par heure'),
         ('split', 'Ventilation des temps R&amp;D', 'Catégorie et part R&amp;D par tâche'),
         ('scroll-text', 'Description des travaux', 'Une description précise par tâche'),
         ('link-2', 'Lien avec les opérations', 'Temps reliés aux projets déclarés'),
         ('stamp', 'Validation horodatée', 'Validée par le manager'),
         ('file-check', 'Justificatifs conservés', 'Journal d’audit, PDF mensuel')]

DELIV = [('Prêt dès le premier jour', 'Installé chez vous, paramétré pour vos projets.'),
         ('Modifiable par vous', 'Décrivez un besoin, YouCraft adapte l’outil.'),
         ('Un socle pour la suite', f'RH, finance, ventes{NB}: d’autres outils métier.')]

SECU = [('shield-check', 'Cloud en Union européenne', 'Opéré par Leyton, données isolées par application.'),
        ('fingerprint', 'Aucun entraînement sur vos données', 'Zéro rétention de données côté IA.'),
        ('lock-keyhole', 'Accès par rôles, actions tracées', 'Chacun voit ce qui le concerne.')]

PRICE = [(f'50{NB}€ HT par mois', 'Licence Business, 300 crédits IA'),
         ('10 utilisateurs inclus', f'Puis 10{NB}€ HT par utilisateur et par mois'),
         ('Engagement de 3 mois', f'Plan entreprise dès 12{NB}000{NB}€ par an')]

TC_CSS = """
.tcw{display:flex;align-items:center;gap:2mm}
.tcw .tci{width:7mm;height:7mm;border-radius:2mm;background:linear-gradient(150deg,#F1FF9E,#D7FF3F 55%,#BEEA00);display:flex;align-items:center;justify-content:center;box-shadow:inset 0 .3mm 0 rgba(255,255,255,.7),0 0 18px rgba(215,255,63,.35)}
.tcw>b{font-size:13pt;letter-spacing:-.03em;color:var(--stone)}
.tcw small{display:flex;align-items:center;gap:1.2mm;margin-left:1.6mm;padding-left:2.4mm;border-left:1px solid rgba(245,242,234,.2);font-size:6.4pt;color:#A39F95}
.tcw small .logo{position:relative;top:-.2mm}
.hero .lead{font-size:8pt}
/* tuiles d'icônes */
.tl{background:linear-gradient(150deg,#7D92FF 0%,#2E4BFF 48%,#1A2FD6 100%);box-shadow:inset 0 .3mm 0 rgba(255,255,255,.35),0 1.2mm 2.6mm -0.6mm rgba(30,59,255,.45)}
.tl.s{background:linear-gradient(160deg,#fff,#EDF0FF);box-shadow:inset 0 0 0 .25mm #D6DCFF,0 .8mm 1.8mm rgba(30,59,255,.10)}
.wi{background:linear-gradient(150deg,rgba(215,255,63,.22),rgba(215,255,63,.06));box-shadow:inset 0 0 0 .25mm rgba(215,255,63,.25)}
/* agenda */
.tcd .dmain{gap:1.3mm}
.thd{display:flex;align-items:center;gap:1.6mm}
.thd>div{margin-right:auto}
.thd b{display:block;font-size:7.8pt;letter-spacing:-.02em}
.thd small{display:block;color:#8A8780;font-size:4.5pt;margin-top:.3mm}
.seg{display:flex;padding:.4mm;border-radius:1.4mm;background:#ECEAE4}
.seg i{font:600 4.5pt 'DM Sans';font-style:normal;padding:.6mm 1.4mm;border-radius:1mm;color:#77746E}
.seg i.on{background:#fff;color:#0B0B0F;box-shadow:0 .2mm .6mm rgba(11,11,15,.12)}
.chip.lm{background:linear-gradient(150deg,#F1FF9E,#D7FF3F 60%,#C6F000);color:#0B0B0F;box-shadow:0 1px 4px rgba(150,180,0,.35)}
.rib{display:flex;align-items:center;gap:1.4mm;background:#fff;border-radius:1.4mm;padding:1mm 1.6mm;box-shadow:0 0 0 .2mm #ECEAE4}
.rib>span{font:700 4.6pt 'DM Sans';color:#55534E}
.rib>div{flex:1;display:grid;grid-template-columns:repeat(22,1fr);gap:.45mm}
.rib>div i{height:1.7mm;border-radius:.4mm;background:#ECEAE4}
.rib>div i.ok{background:#3BB273}
.rib>div i.now{background:#fff;box-shadow:inset 0 0 0 .3mm #1E3BFF}
.rib>b{display:flex;align-items:center;gap:.6mm;font:700 4.5pt 'DM Sans';color:#1C8C4E;white-space:nowrap}
.wk{display:grid;grid-template-columns:4.6mm repeat(5,minmax(0,1fr));gap:.8mm;background:#fff;border-radius:1.6mm;padding:1.2mm 1.2mm 1.4mm .6mm;box-shadow:0 1px 2px rgba(11,11,15,.05),0 0 0 .2mm #ECEAE4}
.gut{position:relative;margin-top:5.2mm;height:36mm}
.gut span{position:absolute;right:.4mm;transform:translateY(-50%);font-size:3.8pt;color:#A9A6A0;white-space:nowrap}
.day{min-width:0}
.dh{height:4.4mm;display:flex;align-items:center;gap:.6mm;padding:0 .6mm;margin-bottom:.8mm;border-radius:1mm}
.dh span{font-size:4.4pt;color:#8A8780}
.dh b{font-size:6.4pt;letter-spacing:-.02em}
.dh .s{margin-left:auto;display:flex;align-items:center;justify-content:center;text-decoration:none}
.dh .s.ok{width:2.6mm;height:2.6mm;border-radius:50%;background:#3BB273}
.dh .s.in{width:1.6mm;height:1.6mm;border-radius:50%;background:#1E3BFF;box-shadow:0 0 0 .5mm rgba(30,59,255,.18);margin-right:.5mm}
.dh .s.now{width:1.6mm;height:1.6mm;border-radius:50%;background:#fff;box-shadow:0 0 0 .4mm #1E3BFF;margin-right:.5mm}
.day.today .dh b{color:#1E3BFF}
.ev.one{display:flex;align-items:center;gap:.8mm;padding-top:0;padding-bottom:0}
.ev.one span{display:none}
.day.today .dh{background:#EEF0FF}
.col{position:relative;height:36mm}
.col>i{position:absolute;left:0;right:0;border-top:.2mm dashed #EFEDE7}
.ev{position:absolute;left:0;right:0;border-radius:1mm;padding:.6mm .9mm .6mm 1.3mm;overflow:hidden;box-shadow:inset .5mm 0 0 var(--c)}
.ev b{display:block;font-size:4.5pt;line-height:1.15;color:#1B1B22;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ev span{display:block;font:600 3.8pt 'DM Sans';color:var(--c);margin-top:.2mm;white-space:nowrap}
.ev.abs{background:repeating-linear-gradient(135deg,#F4F2EC 0 .9mm,#ECE9E1 .9mm 1.8mm);box-shadow:inset 0 0 0 .2mm #E2DED4;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:.4mm}
.ev.abs span{color:#8A8780}
.sum{display:grid;grid-template-columns:minmax(0,1fr) 15mm;gap:1.3mm;margin-right:9mm}
.sbar,.kv{background:#fff;border-radius:1.6mm;padding:1.3mm 1.7mm;box-shadow:0 1px 2px rgba(11,11,15,.05),0 0 0 .2mm #ECEAE4}
.sbt b{font-size:5pt}
.bar{display:flex;height:1.8mm;border-radius:.9mm;overflow:hidden;gap:.3mm;margin-top:.9mm}
.bar i{display:block;height:100%}
.slg{display:flex;gap:1.5mm;margin-top:.9mm}
.slg span{display:flex;align-items:center;gap:.6mm;font-size:4.2pt;color:#55534E;white-space:nowrap}
.slg i{width:1.3mm;height:1.3mm;border-radius:.4mm}
.slg b{font-size:4.2pt}
.kv small{display:block;font-size:4.4pt;color:#77746E}
.kv b{display:block;font-size:9.4pt;letter-spacing:-.03em;margin-top:.6mm;line-height:1}
.kv b u{text-decoration:none;font-size:5pt;color:#8A8780;margin-left:.4mm;letter-spacing:0}
.f1{left:-6mm;top:46mm}
.f2>.nb{width:4.6mm;height:4.6mm;border-radius:1.4mm;background:linear-gradient(150deg,#7D92FF,#2E4BFF 50%,#1A2FD6);display:flex;align-items:center;justify-content:center}
/* corps */
.body{gap:2.1mm;padding-top:3mm}
.sh{margin-bottom:1.8mm}
.roles{grid-template-columns:repeat(4,minmax(0,1fr));gap:2.2mm}
.roles .cc{padding:2.4mm 2.4mm}
.roles .cc h4{font-size:8.6pt}
.roles .cc p{font-size:6.6pt}
.roles .mini{padding-top:1.6mm}
.roles .mr{padding:.9mm 1.2mm;gap:1.2mm}
.roles .mrt b{font-size:6.2pt}.roles .mrt span{font-size:5.6pt}
.roles .bd{font-size:5.2pt;padding:.4mm 1.2mm}
.beyond{padding:2.6mm 3.2mm}
.jur{display:grid;grid-template-columns:1fr 1fr;gap:2mm;margin:0 0 1.8mm}
.ju{display:flex;gap:2.2mm;align-items:center;background:#fff;border-radius:2.4mm;padding:1.6mm 2.4mm 1.6mm 1.8mm;box-shadow:0 3px 10px rgba(30,59,255,.06)}
.ju .jt{flex:none;width:6.6mm;height:6.6mm;border-radius:1.8mm;background:linear-gradient(150deg,#3A3A44,#0B0B0F);display:flex;align-items:center;justify-content:center;box-shadow:inset 0 .3mm 0 rgba(255,255,255,.2)}
.ju em{display:block;font:700 5.6pt 'DM Sans';font-style:normal;letter-spacing:.08em;text-transform:uppercase;color:var(--um)}
.ju b{display:block;font-size:7.8pt;margin-top:.4mm}
.ju span{display:block;font-size:6.6pt;line-height:1.35;color:var(--text2);margin-top:.3mm}
.mo{padding:1.2mm 2mm}
.mo .ok{margin-left:auto;flex:none;width:4.2mm;height:4.2mm;border-radius:50%;background:#E7F6EC;display:flex;align-items:center;justify-content:center}
.prc{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm;margin-top:2.4mm}
.prc .tr em{font-size:7.4pt}
"""


def roles():
    return cir_cards(ROLES)


def proof():
    return ''.join(f'<div class="mo"><span class="tl s">{ic(i, 12, "#1E3BFF")}</span><div><b>{t}</b><span>{d}</span></div><span class="ok">{ic("check", 8, "#1C8C4E", 3)}</span></div>' for i, t, d in PROOF)


def deliv():
    return ''.join(f'<div class="st"><span class="n">{k + 1}</span><b>{t}</b><span>{d}</span></div>' for k, (t, d) in enumerate(DELIV))


def secu():
    return ''.join(f'<div class="wy"><span class="wi">{ic(i, 13, "#D7FF3F")}</span><div><b>{t}</b><span>{d}</span></div></div>' for i, t, d in SECU)


def price():
    return ''.join(f'<div class="tr"><em>{a}</em><span>{b}</span></div>' for a, b in PRICE)


def jur(t, c, d):
    return f'<div class="ju"><span class="jt">{ic("gavel", 12, "#D7FF3F", 2.2)}</span><div><em>{t}</em><b>{c}</b><span>{d}</span></div></div>'


def page():
    return f"""<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TimeCraft · Suivi des temps R&amp;D</title>
<style>{FONTS}{CSS}{TC_CSS}</style></head>
<body><main class="page">
<header class="hero">{mark(250)}<div class="glow"></div>
  <div class="top"><div class="tcw"><span class="tci">{ic("clock-3", 15, "#0B0B0F", 2.4)}</span><b>TimeCraft</b><small>par Leyton · construit avec {logo(11)}</small></div><span class="tag">Suivi des temps R&amp;D</span></div>
  <div class="hg"><div>
    <div class="k1">CIR et contrôle fiscal</div>
    <h1>Vos temps R&amp;D, <span>prêts pour un contrôle</span>{NB}?</h1>
    <p class="lead">En 2026, deux tribunaux administratifs l’ont rappelé{NB}: sans suivi des temps probant, les dépenses de personnel déclarées au CIR sont fragiles. <b>TimeCraft</b> rend la saisie rapide pour vos équipes et vous donne, toute l’année, un suivi <b>détaillé, validé et tracé</b>.</p>
    <div class="stats"><div class="stat"><strong>4</strong><span>rôles, du collaborateur au cabinet</span></div><div class="stat"><strong>1 PDF</strong><span>par collaborateur et par mois</span></div>
      <div class="stat"><strong>0</strong><span>salaire stocké dans l’outil</span></div></div>
  </div>{tc_dash()}</div>
</header>
<section class="body">
  <div><div class="sh"><span class="no">01</span><h2>Rapide à remplir, <span>simple à piloter</span></h2><small>Un espace pensé pour chaque rôle</small></div><div class="cir roles">{roles()}</div></div>
  <div class="beyond"><div class="sh"><span class="no">02</span><h2>Solide <span>face au contrôle</span></h2><small>Ce que l’administration attend, ce que TimeCraft apporte</small></div>
    <div class="jur">{jur(f"TA Strasbourg · 15 juin 2026 · n°{NB}2407029", "Affaire ADELIOM", "Aucun élément probant sur les tâches réellement réalisées.")}
      {jur(f"TA Montpellier · 9 mars 2026 · n°{NB}2307347", "Affaire SAS Quantum Surgical", "Justificatifs insuffisants, sans détail des contributions.")}</div>
    <div class="mos">{proof()}</div></div>
  <div class="hw"><div><div class="sh"><span class="no">03</span><h2>Livré <span>avec YouCraft</span></h2></div><div class="how">{deliv()}</div></div>
    <div class="why">{secu()}</div></div>
  <div class="cta"><div>
      <span class="of">{ic("sparkles", 10, "#0B0B0F", 2.4)}Pour les clients Leyton</span>
      <h3>Des temps R&amp;D justifiés, <span>avant le prochain contrôle</span></h3>
      <div class="prc">{price()}</div>
      <div class="ct"><span>Votre consultant Leyton :</span><span>Contact :</span></div>
    </div>
    <div class="qr">{qr(RDV, 100)}<span>Scannez pour prendre rendez‑vous</span></div></div>
</section>
<footer class="foot"><b>TimeCraft · Leyton CognitX</b><span>Données du tableau de bord fictives · montants HT</span></footer>
</main></body></html>"""


LAND_CSS = """
@page{size:297mm 210mm;margin:0}
.page.land{width:297mm;height:210mm;flex-direction:row}
@media print{.page.land{height:209.6mm}}
.land .hero{width:108mm;flex:none;display:flex;flex-direction:column;padding:7mm 8mm 7mm}
.land .hero .mark{left:10mm;top:-40mm}
.land .hero .glow{right:-50mm;top:auto;bottom:-20mm}
.land .tag{display:none}
.land .tcw small{font-size:6pt}
.land .hg{display:flex;flex-direction:column;gap:7mm;margin-top:7mm;flex:1;align-items:stretch}
.land .hero h1{font-size:21.5pt}
.land .hero .lead{font-size:8.4pt}
.land .dwrap{margin:auto 2mm auto 0}
.land .f1{left:-4mm;top:34mm}
.land .f2{right:-3mm;bottom:-5mm}
.land .rcol{flex:1;min-width:0;display:flex;flex-direction:column}
.land .body{padding:5.4mm 8mm 0;gap:2.6mm}
.land .foot{padding:2mm 8mm 3mm}
.land .hw{grid-template-columns:1fr 62mm}
.land .cta{grid-template-columns:1fr 27mm;padding:3.2mm 4mm}
.land .qr svg{width:19mm;height:19mm}
.land .sh small{font-size:6.6pt}
"""


def page_land():
    h = page()
    for a, b in [('<main class="page">', '<main class="page land">'), ('</header>\n<section class="body">', '</header>\n<div class="rcol"><section class="body">'),
                 ('</main>', '</div></main>'), ('</style>', LAND_CSS + '</style>'), ('<title>TimeCraft · Suivi des temps R&amp;D</title>', '<title>TimeCraft · Suivi des temps R&amp;D (paysage)</title>')]:
        assert h.count(a) == 1, a
        h = h.replace(a, b)
    return h


# ---------------------------------------------------------------- version « essentiel » (moins dense)
PILLARS = [('calendar-clock', 'Simple', f'Une saisie en quelques gestes{NB}: agenda, duplication, période, absences à part.'),
           ('stamp', 'Probant', 'Projet, catégorie R&amp;D et description par tâche, validation horodatée, journal d’audit.'),
           ('chart-spline', 'Piloté', 'Le manager valide son équipe, votre consultant Leyton suit le remplissage et estime le CIR.')]
CHECKS = ['Temps par personne et projet', 'Ventilation des temps R&amp;D', 'Description des tâches',
          'Lien avec les opérations', 'Validation horodatée', 'Justificatifs conservés']
INFOS = [('shield-check', 'Données protégées', 'Cloud européen opéré par Leyton, aucun entraînement de l’IA'),
         ('lock-keyhole', 'Accès par rôles', 'Collaborateur, manager, admin et cabinet'),
         ('blocks', 'Livré avec YouCraft', 'Vous l’adaptez à vos besoins, sans développeur')]

ESS_CSS = """
.ess .body{padding:7mm 12mm 0;gap:6.4mm}
.ess .sh{margin-bottom:3.2mm}
.ess .sh h2{font-size:13pt}
.pil{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}
.pl{background:#fff;border:1px solid var(--line);border-radius:4mm;padding:4.4mm 4.6mm;box-shadow:0 8px 22px rgba(11,11,15,.05);position:relative;overflow:hidden}
.pl::before{content:"";position:absolute;left:0;right:0;top:0;height:.9mm;background:linear-gradient(90deg,var(--um),#6F86FF)}
.pl .tl{width:9.6mm;height:9.6mm;border-radius:2.6mm}
.pl h4{margin-top:3mm;font-size:13pt;letter-spacing:-.025em}
.pl p{margin-top:1.4mm;font-size:8.2pt;line-height:1.45;color:var(--text2)}
.chk{background:linear-gradient(135deg,#EDF0FF,#F4F6FF);border:1px solid #DCE2FF;border-radius:4mm;padding:4.4mm 4.6mm}
.chg{display:grid;grid-template-columns:repeat(3,1fr);gap:2.4mm}
.chg div{display:flex;align-items:center;gap:2mm;background:#fff;border-radius:2.6mm;padding:2.4mm 2.6mm;font:700 8pt/1.25 'Plus Jakarta Sans';box-shadow:0 3px 10px rgba(30,59,255,.06)}
.chg span{flex:none;width:5mm;height:5mm;border-radius:50%;background:#E7F6EC;display:flex;align-items:center;justify-content:center}
.chk .note{display:flex;align-items:center;gap:1.6mm;margin-top:3mm;font-size:7.4pt;color:var(--text2)}
.chk .note b{color:var(--ink)}
.inf{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}
.in1{display:flex;gap:2.6mm;align-items:center}
.in1 .tl{width:8.4mm;height:8.4mm;border-radius:2.4mm}
.in1 b{display:block;font-size:9pt;letter-spacing:-.01em}
.in1 div>span{display:block;font-size:7.3pt;line-height:1.35;color:var(--text2);margin-top:.5mm}
.ess .cta{margin-top:auto;margin-bottom:1mm;padding:5mm 5.4mm}
.ess .cta h3{font-size:14.5pt}
.ess .prc{margin-top:3.2mm}
"""


def page_essentiel():
    pil = ''.join(f'<div class="pl"><span class="tl">{ic(i, 19, "#fff", 2)}</span><h4>{t}</h4><p>{d}</p></div>' for i, t, d in PILLARS)
    chg = ''.join(f'<div><span>{ic("check", 10, "#1C8C4E", 3)}</span>{t}</div>' for t in CHECKS)
    inf = ''.join(f'<div class="in1"><span class="tl s">{ic(i, 16, "#1E3BFF")}</span><div><b>{t}</b><span>{d}</span></div></div>' for i, t, d in INFOS)
    h = page()
    a, b = h.index('<section class="body">'), h.index('</section>') + len('</section>')
    body = f"""<section class="body">
  <div><div class="sh"><span class="no">01</span><h2>Simple à remplir, <span>solide face au contrôle</span></h2></div><div class="pil">{pil}</div></div>
  <div class="chk"><div class="sh"><span class="no">02</span><h2>Ce que l’administration attend, <span>TimeCraft le couvre</span></h2></div><div class="chg">{chg}</div>
    <div class="note">{ic("gavel", 11, "#1E3BFF", 2.2)}<span>Un niveau d’exigence rappelé en 2026 par le <b>TA de Strasbourg</b> (ADELIOM) et le <b>TA de Montpellier</b> (SAS Quantum Surgical).</span></div></div>
  <div class="inf">{inf}</div>
  <div class="cta"><div>
      <span class="of">{ic("sparkles", 10, "#0B0B0F", 2.4)}Pour les clients Leyton</span>
      <h3>Des temps R&amp;D justifiés, <span>avant le prochain contrôle</span></h3>
      <div class="prc">{price()}</div>
      <div class="ct"><span>Votre consultant Leyton :</span><span>Contact :</span></div>
    </div>
    <div class="qr">{qr(RDV, 100)}<span>Scannez pour prendre rendez‑vous</span></div></div>
</section>"""
    h = h[:a] + body + h[b:]
    for x, y in [('<main class="page">', '<main class="page ess">'), ('</style>', ESS_CSS + '</style>')]:
        assert h.count(x) == 1, x
        h = h.replace(x, y)
    return h


out = os.path.join(HERE, 'TimeCraft_OnePager_Client.html')
open(out, 'w', encoding='utf-8').write(page())
print(out)

out2 = os.path.join(HERE, 'TimeCraft_OnePager_Client_Paysage.html')
open(out2, 'w', encoding='utf-8').write(page_land())
print(out2)

out3 = os.path.join(HERE, 'TimeCraft_OnePager_Client_Essentiel.html')
open(out3, 'w', encoding='utf-8').write(page_essentiel())
print(out3)
