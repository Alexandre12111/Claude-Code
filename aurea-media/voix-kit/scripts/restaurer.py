"""Restauration des répliques générées (Resemble Enhance, réglage « moyen » validé par Alexandre le 24/11/2026).

Le vocodeur de Chatterbox (24 kHz) laisse un léger grésillement et des aigus ternes. Resemble Enhance régénère le son
à 44,1 kHz avec un meilleur vocodeur : aigus et air retrouvés, grésillement atténué. Réglage : lambd 0,4, tau 0,5, nfe 32.
Pour chaque <sortie>/lNN.wav : l'original est gardé en lNN_brut.wav, la version restaurée (48 kHz) remplace lNN.wav.
La durée est identique : les horodatages des mots (lNN.json) restent valables.
À lancer avec l'environnement venv-enhance :  venv-enhance/bin/python scripts/restaurer.py sortie_xxx
"""
import sys, os, re, shutil
from pathlib import Path
import numpy as np, soundfile as sf, torch
from scipy.signal import resample_poly

LAMBD, TAU, NFE = float(os.environ.get('LAMBD', .4)), float(os.environ.get('TAU', .5)), 32   # ancienne voix : LAMBD=0.1 TAU=0.3 (« 3 bips »)   # tau 0,3 si une consonne finale s'adoucit trop (ex. « audit »)

def main():
    from resemble_enhance.enhancer.inference import enhance
    torch.set_num_threads(max(1, os.cpu_count() - 1))
    d = Path(__file__).resolve().parent.parent / sys.argv[1]
    for f in sorted(p for p in d.glob('l*.wav') if re.fullmatch(r'l\d\d\.wav', p.name)):
        brut = f.with_name(f.stem + '_brut.wav')
        if not brut.exists(): shutil.copy(f, brut)
        x, sr = sf.read(str(brut)); x = x if x.ndim == 1 else x.mean(1)
        y, nsr = enhance(torch.from_numpy(x.astype(np.float32)), sr, 'cpu', nfe=NFE, solver='midpoint', lambd=LAMBD, tau=TAU)
        y = resample_poly(y.numpy().astype(np.float64), 160, 147) if nsr == 44100 else y.numpy()   # 44,1 → 48 kHz
        n = int(round(len(x) / sr * 48000)); y = np.pad(y, (0, max(0, n - len(y))))[:n]           # durée strictement identique
        sf.write(str(f), y, 48000, subtype='PCM_24'); print(f'{f.name} restauré ({len(x) / sr:.2f} s)', flush=True)

if __name__ == '__main__':
    main()
