# Assemble marc3d.js : corps de Marc (marc3d-corps.js) + mécanique partagée de Gaspard (mains, prises, cinématique inverse).
# À relancer après toute modification de l'un des deux fichiers : python3 construire-marc.py [marc|sophie]
import re, pathlib
ici = pathlib.Path(__file__).parent
g = (ici / 'gaspard3d.js').read_text(); import sys
nom = sys.argv[1] if len(sys.argv) > 1 else 'marc'
c = (ici / f'{nom}3d-corps.js').read_text()
a = g.index('  // ---------------- mains : paume'); b = g.index('  function poserVisage')
meca = g[a:b]
meca = meca.replace('P.y + 1.6', 'P.y + YT').replace('Tt.y + 1.6', 'Tt.y + YT')
assert '1.6' not in re.sub(r'[\d.]1\.6|1\.6\d', '', meca.split('function ik2')[1].split('function poserMain')[0]), 'constante 1.6 restante dans la cinématique'
pa = g.index("    for (const cote of ['G', 'D']) {\n      const M = mains[cote];\n      const versMonde"); pb = g.index("    racine.updateMatrixWorld(true);\n  }\n  // ---------------- finition V2")
pouce = g[pa:pb]
out = c.replace('//@@ENTETE\n', '// FICHIER GÉNÉRÉ par construire-marc.py : modifier le fichier -corps.js (corps) ou gaspard3d.js (mécanique), puis relancer le script.\n')
out = out.replace('//@@MECANIQUE\n', '  // ===== mécanique reprise de gaspard3d.js =====\n' + meca + '  // ===== fin de la mécanique reprise =====\n').replace('//@@POUCE\n', pouce)
(ici / f'{nom}3d.js').write_text(out); print(f'{nom}3d.js :', len(out.splitlines()), 'lignes')
