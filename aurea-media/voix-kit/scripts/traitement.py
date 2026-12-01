"""Traitement vocal « studio » des enregistrements d'Alexandre : propre et naturel, sans transformer la voix.

Chaîne (dans l'ordre), chaque étape volontairement douce :
  1. Filtre coupe-bas 75 Hz (24 dB/oct) : retire le ronronnement grave (VMC, ventilation) sous la voix.
  2. Filtres coupe-bande très étroits sur les sifflements tonals détectés dans le silence (ex. 835 Hz), Q 35, −12 dB.
  3. DeepFilterNet 3 (débruitage neuronal), atténuation plafonnée à 18 dB pour garder le naturel (pas d'effet « sous l'eau »).
  4. Égalisation légère : grave −2,5 dB (effet de proximité), bas-médium −2 dB à 300 Hz, présence +2 dB à 3,2 kHz, air +1,5 dB.
  5. Compression très souple 1,6:1 (attaque 20 ms, relâchement 200 ms) : régularise sans écraser.
  6. Expandeur très doux sur les silences, puis volume final −16 LUFS (norme podcast) avec crêtes sous −1,5 dB.
Usage : python scripts/traitement.py memos/*.wav  →  traite/<nom>.wav (48 kHz, 24 bits) et un bilan avant / après.
CONFIDENTIEL : enregistrements de la voix d'Alexandre, à ne pas publier ni versionner dans un dépôt partagé.
"""
import sys, json
from pathlib import Path
import numpy as np, soundfile as sf, pyloudnorm as pyln, torch
from scipy.signal import butter, sosfiltfilt, iirnotch, filtfilt, welch, find_peaks
from pedalboard import Pedalboard, LowShelfFilter, PeakFilter, HighShelfFilter, Compressor, Limiter, Gain, NoiseGate

SR = 48000
ICI = Path(__file__).resolve().parent.parent

def niveaux(x):
    h = 960; db = 20 * np.log10(np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, len(x) - h, h)]) + 1e-9)
    return db, np.percentile(db, 8), np.percentile(db, 90)

def tons_parasites(x):
    db, b, _ = niveaux(x); h = 960
    sil = np.concatenate([x[i * h:(i + 1) * h] for i in range(len(db)) if db[i] < b + 3])
    f, p = welch(sil, SR, nperseg=16384); m = (f > 300) & (f < 1200)            # sifflements électriques seulement, hors zone vocale utile
    l = 10 * np.log10(p[m] + 1e-20); pk, pr = find_peaks(l, prominence=10)
    return [float(f[m][k]) for k in pk]

def bilan(x):
    db, b, v = niveaux(x)
    return {'lufs': round(pyln.Meter(SR).integrated_loudness(x), 1), 'bruit_db': round(float(b), 1), 'voix_db': round(float(v), 1),
            'rapport_db': round(float(v - b), 1), 'crete_db': round(float(20 * np.log10(np.abs(x).max() + 1e-9)), 1),
            'dynamique_lu': round(float(np.percentile(db[db > v - 25], 95) - np.percentile(db[db > v - 25], 10)), 1)}

def traiter(x, modele, etat):
    from df.enhance import enhance
    x = sosfiltfilt(butter(4, 75, 'highpass', fs=SR, output='sos'), x)                       # 1. coupe-bas
    for f0 in tons_parasites(x):                                                                # 2. sifflements tonals
        b, a = iirnotch(f0, 35, SR); y = filtfilt(b, a, x); x = x + (y - x) * .75               #    environ −12 dB, très étroit
    t = torch.from_numpy(x.astype(np.float32))[None]                                            # 3. débruitage neuronal dosé
    x = enhance(modele, etat, t, atten_lim_db=18).squeeze(0).numpy().astype(np.float64)
    m = pyln.Meter(SR); x = pyln.normalize.loudness(x, m.integrated_loudness(x), -20.0)
    pb = Pedalboard([LowShelfFilter(cutoff_frequency_hz=150, gain_db=-2.5, q=.7),              # 4. égalisation légère
                     PeakFilter(cutoff_frequency_hz=300, gain_db=-2.0, q=1.0),
                     PeakFilter(cutoff_frequency_hz=3200, gain_db=2.0, q=.9),
                     HighShelfFilter(cutoff_frequency_hz=10000, gain_db=1.5, q=.7),
                     Compressor(threshold_db=-22, ratio=1.6, attack_ms=20, release_ms=200),    # 5. compression très souple
                     NoiseGate(threshold_db=-52, ratio=1.8, attack_ms=3, release_ms=200)])     #    expandeur doux : les vrais silences baissent un peu
    x = pb(x.astype(np.float32)[None], SR)[0].astype(np.float64)
    # 6. volume final −16 LUFS, crêtes sous −1,5 dB (le limiteur JUCE ajoute un gain : on recale ensuite)
    for _ in range(3):
        x = pyln.normalize.loudness(x, m.integrated_loudness(x), -16.0)
        if 20 * np.log10(np.abs(x).max()) <= -1.5: break
        x = Pedalboard([Limiter(threshold_db=-3, release_ms=80)])(x.astype(np.float32)[None], SR)[0].astype(np.float64)
    pic = np.abs(x).max()
    if pic > 10 ** (-1.5 / 20): x *= 10 ** (-1.5 / 20) / pic
    return x.astype(np.float64)

def main():
    from df.enhance import init_df
    import warnings; warnings.filterwarnings('ignore')
    modele, etat, _ = init_df(model_base_dir=str(Path('/tmp/claude-0/-home-user-Claude-Code/d1516bda-ea4c-5a6c-8c35-caf032f10373/scratchpad/dfn/DeepFilterNet3')))
    sortie = ICI / 'traite'; sortie.mkdir(exist_ok=True); rapport = {}
    for f in sys.argv[1:]:
        x, sr = sf.read(f); x = x if x.ndim == 1 else x.mean(1)
        assert sr == SR, f'{f} : {sr} Hz'
        y = traiter(x, modele, etat)
        nom = Path(f).stem; sf.write(str(sortie / f'{nom}.wav'), y, SR, subtype='PCM_24')
        rapport[nom] = {'avant': bilan(x), 'apres': bilan(y), 'tons_retires_hz': [round(t) for t in tons_parasites(sosfiltfilt(butter(4, 75, 'highpass', fs=SR, output='sos'), x))]}
        print(nom, json.dumps(rapport[nom], ensure_ascii=False), flush=True)
    json.dump(rapport, open(sortie / 'bilan.json', 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
