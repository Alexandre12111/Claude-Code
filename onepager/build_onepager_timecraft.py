"""One-pager client TimeCraft (FR, A4 portrait), sur la même trame que le one-pager client YouCraft.
Accroche sur le contrôle fiscal du CIR, tableau de bord TimeCraft en visuel, les quatre rôles,
les attentes de l'administration avec la réponse de TimeCraft, livraison avec YouCraft, sécurité, tarifs et rendez-vous.
Chiffres du tableau de bord : données fictives.
Usage : python3 build_onepager_timecraft.py  ->  TimeCraft_OnePager_Client.html, puis PDF via render_pdf.cjs"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
# on réutilise les briques du one-pager YouCraft (styles, tableau de bord, cartes, QR code)
_src = open(os.path.join(HERE, 'build_onepager_cir.py'), encoding='utf-8').read()
exec(compile(_src[:_src.index('from variants_onepager import')], 'build_onepager_cir.py', 'exec'))

NB = ' '

DASH = dict(
    url='timecraft.northwind.youcraft.tech', app='TimeCraft', icon='clock', user=(19, 'Claire D.', 'Manager R&amp;D'), badge_nav='Validation',
    nav=[('layout-dashboard', 'Synthèse'), ('calendar', 'Mon agenda'), ('list-checks', 'Validation'), ('hourglass', 'Absences'), ('chart-column', 'Rapports')],
    h='Temps de l’équipe R&amp;D', sub='Octobre 2026 · 24 collaborateurs · mis à jour il y a 2 min', btn='Feuille PDF',
    kpi=[('timer', 'Heures R&amp;D', '1 284', 'h', '+12 %', [40, 44, 43, 50, 54, 58, 63], 'u'),
         ('list-checks', 'Jours validés', '92', '%', '+6 pts', [70, 74, 79, 83, 86, 90, 92], 'g'),
         ('calendar', 'Saisie à jour', '96', '%', 'ce mois', [72, 80, 84, 88, 91, 94, 96], 'l')],
    chart=('Heures R&amp;D par mois', 'Saisi', 'Attendu', [96, 104, 118, 112, 131, 140, 152, 147, 163], [100, 106, 112, 118, 124, 130, 136, 142, 148], 180, ('Sept.', '163 h', '+10 %'), ''),
    donut=('Par projet', [('Atlas', 412), ('Nova', 326), ('Helios', 218), ('Hors R&amp;D', 328)], '1 284', 'heures'),
    cols=('Collaborateur', 'Heures', 'Part R&amp;D', 'Statut'),
    rows=[(0, 'Camille L.', 'Ingénieure · Atlas', '152 h', 0.86, ('Validé', 'ok')), (3, 'Hugo M.', 'Technicien · Nova', '138 h', 0.72, ('À valider', 'in')),
          (2, 'Léa P.', 'Docteure · Helios', '96 h', 0.48, ('Incomplet', 'wa'))],
    f1=('Octobre validé', 'Feuilles PDF prêtes · 24 collaborateurs'), f2=(9, 'Hugo M. · 7 h saisies', 'Projet Nova · à l’instant'))

ROLES = [
    ('calendar', 'Collaborateur', 'Il saisit dans un agenda, avec des raccourcis et ses absences à part.',
     [(0, 'Lun. 6 oct.', 'Atlas · 7 h', 'ok', 'Complet'), ('hourglass', 'Mer. 8 oct.', 'Congé', 'in', 'Absence')]),
    ('list-checks', 'Manager', 'Il voit son équipe, valide quand il se connecte et refuse avec un motif.',
     [(3, 'Hugo M.', 'Semaine 41', 'in', 'À valider'), (2, 'Léa P.', 'Mar. 7 oct.', 'ba', 'Refusé')]),
    ('settings', 'Admin', 'Projets éligibles, forfait journalier, types d’absence, validation.',
     [('folder', 'Helios', 'Projet R&amp;D', 'ok', 'Éligible'), ('history', 'Journal', '128 actions', 'in', 'Tracé')]),
    ('briefcase', 'Cabinet de conseil', 'Votre consultant suit le remplissage et remonte les red flags.',
     [('bell', 'Journées', '3 profils', 'wa', 'Red flag'), ('chart-column', 'CIR estimé', 'Octobre', 'ok', 'À jour')]),
]

PROOF = [('users', 'Temps par personne et projet', 'Chaque heure rattachée à un projet'),
         ('target', 'Ventilation des temps R&amp;D', 'Part R&amp;D calculée par tâche'),
         ('file-pen-line', 'Description des tâches', 'Une description pour chaque tâche'),
         ('activity', 'Lien avec les opérations', 'Temps reliés aux projets déclarés'),
         ('list-checks', 'Cohérence d’ensemble', 'Validation horodatée du manager'),
         ('history', 'Justificatifs conservés', 'Journal d’audit, feuille du mois PDF')]

DELIV = [('Une application prête', 'Vos équipes saisissent dès le premier jour.'),
         ('Modifiable par vous', 'Vous décrivez le besoin, YouCraft l’adapte.'),
         ('Un socle évolutif', 'RH, finance, ventes : d’autres outils métier.')]

SECU = [('shield-check', 'Cloud en Union européenne', 'Opéré par Leyton, données isolées par application.'),
        ('lock', 'Aucun entraînement sur vos données', 'Zéro rétention de données côté IA.'),
        ('history', 'Accès par rôles et journal d’audit', 'Chaque action sensible est tracée.')]

PRICE = [(f'50{NB}€ HT par mois', 'Licence Business, 300 crédits IA'),
         ('10 utilisateurs inclus', f'Puis 10{NB}€ HT par utilisateur et par mois'),
         ('Engagement de 3 mois', f'Plan entreprise dès 12{NB}000{NB}€ par an')]

TC_CSS = """
.tcw{display:flex;align-items:center;gap:2mm}
.tcw .tci{width:7mm;height:7mm;border-radius:2mm;background:var(--lime);display:flex;align-items:center;justify-content:center;box-shadow:0 0 18px rgba(215,255,63,.35)}
.tcw>b{font-size:13pt;letter-spacing:-.03em;color:var(--stone)}
.tcw small{display:flex;align-items:center;gap:1.2mm;margin-left:1.6mm;padding-left:2.4mm;border-left:1px solid rgba(245,242,234,.2);font-size:6.4pt;color:#A39F95}
.tcw small .logo{position:relative;top:-.2mm}
.roles{grid-template-columns:repeat(4,minmax(0,1fr));gap:2.2mm}
.roles .cc{padding:2.4mm 2.4mm}
.roles .cc h4{font-size:8.6pt}
.roles .cc p{font-size:6.7pt}
.roles .mr{padding:.9mm 1.2mm;gap:1.2mm}
.roles .mrt b{font-size:6.2pt}.roles .mrt span{font-size:5.6pt}
.roles .bd{font-size:5.2pt;padding:.4mm 1.2mm}
.beyond .intro{margin-left:8.4mm}
.jur{display:grid;grid-template-columns:1fr 1fr;gap:2mm;margin:0 0 2.2mm}
.ju{display:flex;gap:2mm;align-items:flex-start;background:#fff;border-radius:2.4mm;padding:1.8mm 2.4mm;border-left:.9mm solid var(--ink)}
.ju em{display:block;font:700 5.8pt 'DM Sans';font-style:normal;letter-spacing:.08em;text-transform:uppercase;color:var(--um)}
.ju b{display:block;font-size:7.8pt;margin-top:.5mm}
.ju span{display:block;font-size:6.6pt;line-height:1.35;color:var(--text2);margin-top:.4mm}
.mo .ok{margin-left:auto;flex:none;width:4.2mm;height:4.2mm;border-radius:50%;background:#E7F6EC;display:flex;align-items:center;justify-content:center}
.prc{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm;margin-top:2.4mm}
.prc .tr em{font-size:7.4pt}
.body{gap:2.3mm;padding-top:3.2mm}
.sh{margin-bottom:1.8mm}
.hero .lead{font-size:8pt}
.roles .mini{padding-top:1.6mm}
.beyond{padding:2.6mm 3.2mm}
.mo{padding:1.2mm 2mm}
.jur{margin-bottom:1.8mm}
.ju{padding:1.4mm 2.2mm}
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


def page():
    return f"""<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TimeCraft · Suivi des temps R&amp;D</title>
<style>{FONTS}{CSS}{TC_CSS}</style></head>
<body><main class="page">
<header class="hero">{mark(250)}<div class="glow"></div>
  <div class="top"><div class="tcw"><span class="tci">{ic("clock", 15, "#0B0B0F", 2.4)}</span><b>TimeCraft</b><small>par Leyton · construit avec {logo(11)}</small></div><span class="tag">Suivi des temps R&amp;D</span></div>
  <div class="hg"><div>
    <div class="k1">CIR et contrôle fiscal</div>
    <h1>Vos temps R&amp;D sont‑ils <span>prêts pour un contrôle</span>{NB}?</h1>
    <p class="lead">Les tribunaux administratifs l’ont rappelé en 2026{NB}: sans suivi des temps probant, vos dépenses de personnel CIR sont fragiles. Avec <b>TimeCraft</b>, vos équipes saisissent leurs temps <b>en quelques gestes</b> et vous disposez toute l’année d’un suivi détaillé, validé et tracé.</p>
    <div class="stats"><div class="stat"><strong>4</strong><span>rôles, de la saisie jusqu’au contrôle</span></div><div class="stat"><strong>PDF</strong><span>feuille du mois prête pour votre dossier</span></div>
      <div class="stat"><strong>0</strong><span>salaire stocké dans l’outil</span></div></div>
  </div>{dashboard(DASH)}</div>
</header>
<section class="body">
  <div><div class="sh"><span class="no">01</span><h2>Simple à remplir, <span>pour chaque rôle</span></h2><small>La façon la moins contraignante de suivre ses temps R&amp;D</small></div><div class="cir roles">{roles()}</div></div>
  <div class="beyond"><div class="sh"><span class="no">02</span><h2>Solide <span>face au contrôle</span></h2><small>Ce que l’administration attend, et la réponse de TimeCraft</small></div>
    <div class="jur">
      <div class="ju"><div><em>TA Strasbourg · 15 juin 2026 · n°{NB}2407029</em><b>Affaire ADELIOM</b><span>Aucun élément probant sur les tâches réellement réalisées.</span></div></div>
      <div class="ju"><div><em>TA Montpellier · 9 mars 2026 · n°{NB}2307347</em><b>Affaire SAS Quantum Surgical</b><span>Justificatifs insuffisants, sans détail des contributions.</span></div></div>
    </div>
    <div class="mos">{proof()}</div></div>
  <div class="hw"><div><div class="sh"><span class="no">03</span><h2>Livré <span>avec YouCraft</span></h2></div><div class="how">{deliv()}</div></div>
    <div class="why">{secu()}</div></div>
  <div class="cta"><div>
      <span class="of">{ic("sparkles", 10, "#0B0B0F", 2.4)}Pour les clients Leyton</span>
      <h3>Sécurisez votre suivi des temps, <span>avant le prochain contrôle</span></h3>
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


out = os.path.join(HERE, 'TimeCraft_OnePager_Client.html')
open(out, 'w', encoding='utf-8').write(page())
print(out)

out2 = os.path.join(HERE, 'TimeCraft_OnePager_Client_Paysage.html')
open(out2, 'w', encoding='utf-8').write(page_land())
print(out2)
