"""Voix de l'épisode 6 BD : la voix isolée d'origine, replacée sur la timeline BD et adoucie en fin de phrase.

Pourquoi : dans le master du pack, la musique avait été rallongée en coupant le mixage voix + musique ; deux coupes
tombaient au milieu des derniers mots (« canapé », « premier ») et la fin de « devis » était collée à la coupe.
Ici on repart de la voix seule (`voix-mix.wav`, timeline du dessin animé de 29,5 s) :
  1. chaque bloc entre deux respirations est décalé du nombre de temps insérés (même grille que `RT` dans bd_panels.js),
     mais les phrases ne sont plus jamais coupées : « depuis son canapé » et « Marc la rappelle en premier » restent entières ;
  2. fins de phrases : la décroissance de chaque dernier mot est adoucie (aigus un peu atténués sur la queue, fondu en
     douceur au lieu d'une coupure nette dans le silence numérique) ;
  3. une petite acoustique de pièce (réverbération courte, filtrée) prolonge naturellement chaque fin de phrase ;
  4. compression souple pour que la voix reste devant la musique.
Les mots et l'intonation ne changent pas.

Usage : python voix.py [chemin/voix-mix.wav]  →  ../audio/voix_bd.wav (48 kHz stéréo, non versionné)
Dépendances : numpy scipy soundfile pyloudnorm pedalboard
"""
import sys
from pathlib import Path
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt
from pedalboard import Pedalboard, Reverb, Compressor, HighpassFilter, LowpassFilter, PeakFilter, HighShelfFilter

ICI = Path(__file__).resolve().parent
SR = 48000
P = 0.49923                     # un temps à 120 BPM (même grille que bd_panels.js)
DUREE = 36.493

# blocs (début dans la voix d'origine, temps insérés avant ce bloc) ; les coupes tombent dans des silences
BLOCS = [(0.0, 0), (3.40, 2), (8.76, 3), (10.36, 5), (13.15, 7), (16.85, 8), (19.88, 10), (24.05, 12)]
# fins de phrase et de proposition dans la voix d'origine (approximatives, affinées sur l'énergie)
FINS = [1.60, 3.15, 4.85, 5.88, 6.87, 8.70, 9.73, 11.62, 12.83, 14.30, 16.64, 17.70, 18.22, 18.85, 19.60, 22.62, 23.77, 26.60]


def nouveau_temps(o):
    dec = 0
    for debut, n in BLOCS:
        if o >= debut: dec = n
    return o + dec * P


def rms_db(x, a, b):
    s = x[max(0, int(a * SR)):int(b * SR)]
    return 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-9) if len(s) else -200


def fin_reelle(x, e):
    """Fin du dernier mot : dernier instant au dessus de -42 dB avant au moins 40 ms de silence (pas de 5 ms).
    Renvoie aussi le temps de silence qui suit (pour ne pas toucher aux virgules enchaînées)."""
    t, fin, calme = e - 0.25, None, 0.0
    while t < e + 0.3:
        if rms_db(x, t, t + 0.01) > -42: fin, calme = t + 0.01, 0.0
        else: calme += 0.005
        if fin is not None and calme >= 0.04 and t > e - 0.08: break
        t += 0.005
    fin = fin or e
    u = fin + 0.02
    while u < fin + 0.4 and rms_db(x, u, u + 0.01) <= -42: u += 0.005
    return fin, u - fin


def adoucir_fins(x):
    """Sur les 160 ms qui précèdent la fin du mot : aigus progressivement adoucis, puis fondu en cosinus sur 70 ms
    (au lieu de la coupure franche dans le silence numérique). Ignoré si le mot suivant arrive moins de 150 ms après."""
    y = x.copy()
    doux = sosfilt(butter(2, 3800, 'low', fs=SR, output='sos'), x)
    for e in FINS:
        f, silence = fin_reelle(x, e)
        if silence < 0.15: continue
        a, b = int((f - 0.16) * SR), int((f + 0.07) * SR)
        k = np.linspace(0, 1, b - a) ** 1.5 * 0.55             # part de version adoucie, croissante vers la fin
        y[a:b] = (1 - k) * x[a:b] + k * doux[a:b]
        m = int(0.07 * SR)
        y[b - m:b] *= 0.5 * (1 + np.cos(np.linspace(0, np.pi, m)))
        y[b:b + int((silence - 0.09) * SR)] = 0.0              # reste de la queue jusqu'au mot suivant : silence propre
    return y


def main():
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else ICI.parent.parent / 'voix-mix.wav'
    x, sr = sf.read(src, dtype='float64')
    assert sr == SR and x.ndim == 1
    x = adoucir_fins(x)
    # replacement des blocs sur la timeline BD (fondus de 10 ms aux bords, dans les silences)
    out = np.zeros(int(DUREE * SR))
    bornes = [b[0] for b in BLOCS] + [len(x) / SR]
    for i, (debut, n) in enumerate(BLOCS):
        a, b = int(debut * SR), int(bornes[i + 1] * SR)
        seg = x[a:b].copy()
        f = int(0.01 * SR)
        seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
        d = int(round((debut + n * P) * SR))
        seg = seg[:len(out) - d]
        out[d:d + len(seg)] += seg
    # chaîne douce : coupe-bas, léger creux à 320 Hz, compression souple
    chaine = Pedalboard([HighpassFilter(75), PeakFilter(320, -1.5, 1.0), HighShelfFilter(9000, -1.0, 0.7),
                         Compressor(threshold_db=-24, ratio=2.2, attack_ms=10, release_ms=140)])
    sec = chaine(out[None, :].astype(np.float32), SR)[0].astype(np.float64)
    # acoustique de pièce : envoi filtré (300 Hz à 6 kHz) vers une réverbération courte, en stéréo
    envoi = Pedalboard([HighpassFilter(300), LowpassFilter(6000)])(sec[None, :].astype(np.float32), SR)[0]
    rev = Pedalboard([Reverb(room_size=0.28, damping=0.65, wet_level=1.0, dry_level=0.0, width=0.7)])(np.stack([envoi, envoi]), SR)
    g = 10 ** (-17 / 20)
    st = np.stack([sec, sec]) + g * rev.astype(np.float64)
    # niveau de la piste voix : -17 LUFS (le mixage final remonte l'ensemble)
    m = pyln.Meter(SR)
    st *= 10 ** ((-17 - m.integrated_loudness(st.T)) / 20)
    dst = ICI.parent / 'audio' / 'voix_bd.wav'
    sf.write(dst, st.T, SR, subtype='PCM_24')
    print('voix ->', dst, 'pic', round(20 * np.log10(np.abs(st).max()), 1), 'dB')
    for o in (1.0, 4.58 - 2 * P, 25.09 - 10 * P, 24.40):
        print(f'  phrase d\'origine {o:5.2f} s -> {nouveau_temps(o):5.2f} s')


if __name__ == '__main__':
    main()
