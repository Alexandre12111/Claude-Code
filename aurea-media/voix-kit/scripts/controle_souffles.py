"""Contrôle automatique des souffles, respirations et bruits parasites dans la voix d'une vidéo.

À lancer après calage.py, sur la piste de voix calée (voix-mix.wav) et son calage.json, AVANT son.py et le rendu :
    venv-voix/bin/python scripts/controle_souffles.py <dossier_de_l_episode>            → liste des souffles
    venv-voix/bin/python scripts/controle_souffles.py <dossier_de_l_episode> --corriger → baisse chaque souffle de 20 dB
      (fondus de 25 ms, copie d'origine gardée dans voix-mix-avant-souffles.wav), puis relance le contrôle.

Méthode : la voix est découpée en tranches de 20 ms ; une tranche est « voisée » quand pyin y trouve une hauteur de voix.
Un passage non voisé, assez fort (moins de 28 dB sous le niveau de la voix), centré dans l'aigu (plus de 2,2 kHz : souffle, bruit) et
qui dure au moins 120 ms est suspect, s'il tombe hors des mots détectés par Whisper ou dans la traîne d'un dernier mot
(Whisper étire souvent le dernier mot sur le souffle qui suit). Les consonnes sifflantes (s, ch, f) sont courtes et
à l'intérieur des mots : elles ne sont pas signalées. Sortie : liste des passages à vérifier, avec la réplique concernée.
Code de sortie 1 s'il reste un passage suspect (à corriger avant le rendu).
"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf, librosa

EP = Path(sys.argv[1]); CORRIGER = '--corriger' in sys.argv; SEUIL_DUREE = .12
SR0 = None
orig, SR0 = sf.read(str(EP / 'voix-mix.wav'))
a, sr = (orig.mean(1) if orig.ndim > 1 else orig), SR0
a = librosa.resample(a, orig_sr=sr, target_sr=16000); sr = 16000
cal = json.loads((EP / 'calage.json').read_text())['phrases']
H = 320  # 20 ms
f0, voise, _ = librosa.pyin(a, fmin=70, fmax=400, sr=sr, frame_length=1024, hop_length=H)
rms = librosa.feature.rms(y=a, frame_length=1024, hop_length=H)[0]
cen = librosa.feature.spectral_centroid(y=a, sr=sr, n_fft=1024, hop_length=H)[0]   # souffle : énergie dans l'aigu, sans hauteur de voix
n = min(len(voise), len(rms), len(cen)); voise, rms, cen = voise[:n], rms[:n], cen[:n]
db = 20 * np.log10(rms + 1e-9); ref = np.percentile(db[voise], 90) if voise.any() else -20
t = np.arange(n) * H / sr
# spans des mots et fin réelle de la voix (dernière tranche voisée) pour chaque réplique
mots, dern = [], {}
for k, p in cal.items():
    for m in p['mots']: mots.append((m['debut'], m['fin'], k))
    i0, i1 = int(p['debut'] * sr / H), int((p['fin'] + .3) * sr / H)
    v = np.where(voise[i0:i1])[0]; dern[k] = t[i0 + v[-1]] + .06 if len(v) else p['fin']
def dans_mot(x):
    for d, f, k in mots:
        if d <= x <= f: return k
    return None
suspect = (~voise) & (db > ref - 28) & (cen > 2200)
alertes, i = [], 0
while i < n:
    if not suspect[i]: i += 1; continue
    j = i
    while j < n and suspect[j]: j += 1
    d0, d1 = t[i], t[min(j, n - 1)]
    # souffle : aigu modéré (2,2 à 4 kHz en médiane) et nettement sous la voix ; un « s » ou un « ch » est plus aigu ou plus fort
    if d1 - d0 >= SEUIL_DUREE and np.median(cen[i:j]) < 4000 and db[i:j].max() < ref - 7:
        milieu = (d0 + d1) / 2; k = dans_mot(milieu)
        proche = min(cal, key=lambda q: min(abs(cal[q]['debut'] - milieu), abs(cal[q]['fin'] - milieu)))
        traine = k is not None and milieu > dern.get(k, 1e9)
        if k is None or traine:
            alertes.append((round(d0, 2), round(d1, 2), k or proche, 'après la fin de la voix' if traine else 'hors des mots', round(float(db[i:j].max() - ref), 1)))
    i = j
for d0, d1, k, ou, niv in alertes:
    print(f'SOUFFLE ? {d0:6.2f} → {d1:6.2f} s  ({d1 - d0:.2f} s, {niv:+.1f} dB / voix)  réplique {k}, {ou}')
print(f'{len(alertes)} passage(s) suspect(s)' if alertes else 'Aucun souffle ni bruit parasite détecté.')
if CORRIGER and alertes:
    sauve = EP / 'voix-mix-avant-souffles.wav'
    if not sauve.exists(): sf.write(str(sauve), orig, SR0)
    g = np.ones(len(orig)); f = int(.025 * SR0)
    for d0, d1, *_ in alertes:
        i0, i1 = int((d0 - .03) * SR0), int((d1 + .03) * SR0)
        g[i0:i1] = np.minimum(g[i0:i1], .1)                                    # −20 dB
        g[max(0, i0 - f):i0] = np.minimum(g[max(0, i0 - f):i0], np.linspace(1, .1, i0 - max(0, i0 - f)))
        g[i1:i1 + f] = np.minimum(g[i1:i1 + f], np.linspace(.1, 1, len(g[i1:i1 + f])))
    sf.write(str(EP / 'voix-mix.wav'), orig * (g[:, None] if orig.ndim > 1 else g), SR0)
    print(f'{len(alertes)} souffle(s) baissé(s) de 20 dB dans voix-mix.wav')
    sys.exit(0)
sys.exit(1 if alertes else 0)
