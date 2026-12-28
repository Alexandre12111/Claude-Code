"""Voix de l'épisode 48 : place chaque réplique au début de son plan (minutage d'Alexandre), sans étirer ni filtrer la voix.
Usage : EP=ep48-maquette-carreleur python voix.py <kit>/sortie_ep48f  →  voix-mix.wav, timing.js, tl.json"""
import json, re, sys, subprocess, difflib, unicodedata, numpy as np, soundfile as sf
from pathlib import Path
ICI = Path(__file__).resolve().parent; SRC = Path(sys.argv[1]); SR = 48000
DEBUTS = [0.12, 4.30, 10.30, 16.30, 22.30, 28.30]; FINS = [4.0, 10.0, 16.0, 22.0, 28.0, 34.0]
# respirations : la suite de la phrase repart à cet instant (s) ou après ce silence ajouté ; on coupe au point le plus calme, sans toucher au son
PAUSES = {'l00': [('google', '=', 2.36)], 'l02': [('des', '+', 0.30)], 'l04': [('et', '+', 0.40)], 'l05': [('je', '+', 0.30)]}
nz = lambda x: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', x.lower()).encode('ascii', 'ignore').decode())
S = json.loads((ICI / 'script.json').read_text()); out = np.zeros(34 * SR); VT = {}
for i, (ph, t0) in enumerate(zip(S['phrases'], DEBUTS)):
    x, sr = sf.read(SRC / f'l{i:02d}.wav'); assert sr == SR, (i, sr); j = json.loads((SRC / f'l{i:02d}.json').read_text())
    toks = []
    for b in ph['sous_titre'].split():
        if re.fullmatch(r'[?!:;.,…]+', b) and toks: toks[-1] += ' ' + b
        else: toks.append(b)
    A, B = [], []
    for w, a, b in j['mots']:
        q = nz(w); q = {'1': 'un', '2': 'deux', '3': 'trois'}.get(q, q); A += [(c, a + (b - a) * k / len(q), a + (b - a) * (k + 1) / len(q)) for k, c in enumerate(q)]
    for k, y in enumerate(toks): B += [(c, k) for c in nz(y)]
    T0, T1 = {}, {}
    for a, b, n in difflib.SequenceMatcher(None, [c[0] for c in A], [c[0] for c in B], autojunk=False).get_matching_blocks():
        for q in range(n): k = B[b + q][1]; T0.setdefault(k, A[a + q][1]); T1[k] = A[a + q][2]
    # début et fin réels de la parole (énergie), on enlève le silence de tête
    h = int(.01 * SR); e = np.array([np.sqrt(np.mean(x[k:k + h] ** 2)) for k in range(0, len(x) - h, h)]); act = np.where(e > e.max() * .04)[0]
    d0 = max(0, act[0] * .01 - .04); fin = min(len(x) / SR, act[-1] * .01 + .12); y = x[int(d0 * SR):int(fin * SR)].copy(); n = int(.05 * SR); y[-n:] *= np.linspace(1, 0, n); y[:240] *= np.linspace(0, 1, 240)
    m, prec = [], 0
    for k in range(len(toks)): a = max(prec, T0.get(k, prec)); b = max(a + .06, T1.get(k, a + .06)); m.append([max(0, a - d0), b - d0]); prec = b
    bornes = [(0, 0.0, 0)]   # (échantillon, décalage, premier mot)
    for mt, op, val in PAUSES.get(ph['id'], []):
        k = next(k for k, w in enumerate(toks) if nz(w) == mt); lo, hi = int((m[k - 1][1] - .12) * SR), int((m[k][0] + .10) * SR); w = int(.02 * SR); c = min(range(lo, hi, w // 2), key=lambda q: float(np.mean(y[q:q + w] ** 2))) + w // 2
        bornes.append((c, (val - t0 - m[k][0]) if op == '=' else bornes[-1][1] + val, k))
    for q, (c, d, k) in enumerate(bornes):
        f_ = bornes[q + 1][0] if q + 1 < len(bornes) else len(y); z = y[c:f_].copy(); n = int(.012 * SR)
        if q: z[:n] *= np.linspace(0, 1, n)
        if q + 1 < len(bornes): z[-n:] *= np.linspace(1, 0, n)
        p = int((t0 + d) * SR) + c; out[p:p + len(z)] += z[:len(out) - p]
        for i_ in range(k, bornes[q + 1][2] if q + 1 < len(bornes) else len(toks)): m[i_] = [round(t0 + d + m[i_][0], 3), round(t0 + d + m[i_][1], 3)]
    fin_ = t0 + bornes[-1][1] + len(y) / SR; m[-1][1] = min(m[-1][1], round(fin_, 3)); VT[ph['id']] = {'d': t0, 'f': round(fin_ - .08, 3), 'w': toks, 'h': [], 'm': m}
    print(ph['id'], f'{t0:.2f} → {VT[ph["id"]]["f"]:.2f} (plan jusqu\'à {FINS[i]:.0f})', 'DÉBORDE' if VT[ph['id']]['f'] > FINS[i] else '', '|', ' '.join(f'{w}@{q[0]:.2f}' for w, q in zip(toks, m)))
sf.write(ICI / 'voix-mix.wav', out, SR, subtype='PCM_24')
(ICI / 'timing.js').write_text('// Généré par voix.py : temps de chaque mot de la voix.\nconst VT = ' + json.dumps(VT, ensure_ascii=False) + ';\n')
subprocess.run(['node', '-e', "const fs=require('fs');new Function('module','fs',fs.readFileSync('timing.js','utf8')+fs.readFileSync('temps.js','utf8')+';fs.writeFileSync(\"tl.json\",JSON.stringify(TL))')({},fs)"], cwd=ICI, check=True)
