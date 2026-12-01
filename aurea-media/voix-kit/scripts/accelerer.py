"""Accélération légère des répliques, sans changer la hauteur ni le timbre (Rubber Band, formants préservés).

Utilisée pour la version « dynamique » (24/11/2026, à la demande d'Alexandre) : l'énergie de la référence allonge les voyelles,
on retrouve un débit vif en accélérant chaque réplique de 0 à 12 % au plus.
Usage : python scripts/accelerer.py <sortie> l00=1.05 l01=1.12 ...
L'original est gardé en lNN_lent.wav ; les horodatages des mots de la prise retenue (lNN.json) sont recalés.
"""
import sys, json, shutil, subprocess
from pathlib import Path

d = Path(__file__).resolve().parent.parent / sys.argv[1]
for arg in sys.argv[2:]:
    n, f = arg.split('='); f = float(f)
    wav, js = d / f'{n}.wav', d / f'{n}.json'
    lent = d / f'{n}_lent.wav'
    if not lent.exists(): shutil.copy(wav, lent)
    if f != 1:
        subprocess.run(['ffmpeg', '-nostdin', '-y', '-loglevel', 'error', '-i', str(lent), '-af',
                        f'rubberband=tempo={f}:pitch=1:formant=preserved:pitchq=quality:transients=mixed:window=standard',
                        '-c:a', 'pcm_s24le', str(wav)], check=True)
    else:
        shutil.copy(lent, wav)
    j = json.loads(js.read_text())
    if 'tempo' not in j:   # recalage des mots (une seule fois)
        for t in j['takes']:
            if t['file'] == j['best']:
                for w in t['words']: w['a'] = round(w['a'] / f, 3); w['b'] = round(w['b'] / f, 3)
                t['dur'] = t['dur'] / f
        j['tempo'] = f; js.write_text(json.dumps(j, ensure_ascii=False, indent=1))
    print(f'{n} × {f}', flush=True)
