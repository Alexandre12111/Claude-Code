"""Mixage final des épisodes 15 à 19 (EP=ep15-couvreur …) : voix + musique + bruitages BD.

Entrées (dans bd/audio/, non versionnées) :
  voix_bd.wav     voix d'Alexandre replacée et adoucie (son/voix.py)
  musique_bd.wav  musique originale (son/musique.py)
Sortie :
  son_bd.wav      master stéréo 48 kHz, ~ -14,5 LUFS, crête vraie < -1 dBTP

Les bruitages sont tous synthétisés ici (aucun échantillon externe) et calés sur les
temps du film (timing.js : mêmes formules TL que bd_panels.js).

Lancer avec un Python qui a numpy, scipy, soundfile, pyloudnorm et pedalboard :
  python son/mix.py
"""
from pathlib import Path
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal
from pedalboard import Pedalboard, Compressor, PeakFilter, HighShelfFilter, LowShelfFilter, HighpassFilter, Reverb

import os
EP = os.environ['EP']
ICI = Path(__file__).resolve().parent.parent.parent / EP
AUDIO = ICI / 'audio'
SR = 48000
import json, re
VT = json.loads(re.sub(r'^[\s\S]*?const VT = ', '', (ICI / 'timing.js').read_text()).rstrip().rstrip(';'))
w0 = lambda i, k: VT[i]['m'][k][0]
w1 = lambda i, k: VT[i]['m'][k][1]
TL = json.loads((ICI / 'tl.json').read_text())   # ligne de temps de la planche (node dump_tl.js, même calcul que tl.js)
DUREE = round(TL['END'], 3)
N = int(round(DUREE * SR))
rng = np.random.default_rng(int(EP[2:4]))
def nt(o): return o


# ---------------------------------------------------------------- outils de synthèse
def T(d): return np.arange(int(d * SR)) / SR
def bruit(d): return rng.standard_normal(int(d * SR))
def env(d, a=0.003, r=0.2, courbe=4.0):
    n = int(d * SR); t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) * courbe / max(r, 1e-4))
    return e
def fondu(x, fin=0.01):
    k = min(len(x), int(fin * SR))
    if k > 1: x[-k:] *= np.linspace(1, 0, k)
    return x
def pb(x, fc, o=2): return signal.sosfilt(signal.butter(o, min(fc, SR / 2.2), 'low', fs=SR, output='sos'), x)
def ph(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, 'high', fs=SR, output='sos'), x)
def bp(x, f1, f2, o=2): return signal.sosfilt(signal.butter(o, [f1, min(f2, SR / 2.2)], 'band', fs=SR, output='sos'), x)
def norm(x, crete_db):
    m = np.abs(x).max()
    return x * (10 ** (crete_db / 20) / m) if m > 0 else x
def sin_glisse(f, phase0=0.0):
    """oscillateur sinus à fréquence variable (tableau de fréquences)"""
    return np.sin(2 * np.pi * np.cumsum(f) / SR + phase0)
def balayage(x, f_debut, f_fin, largeur=1.2, bloc=256, courbe=None):
    """passe-bande dont la fréquence centrale glisse (filtrage par blocs, état conservé)"""
    y = np.zeros_like(x); n = len(x); zi = None
    for i in range(0, n, bloc):
        u = i / max(1, n - 1)
        if courbe is not None: u = courbe(u)
        fc = f_debut * (f_fin / f_debut) ** u
        lo, hi = fc / (1 + largeur), min(fc * (1 + largeur), SR / 2.3)
        sos = signal.butter(2, [lo, hi], 'band', fs=SR, output='sos')
        if zi is None: zi = signal.sosfilt_zi(sos) * 0
        y[i:i + bloc], zi = signal.sosfilt(sos, x[i:i + bloc], zi=zi)
    return y


# ---------------------------------------------------------------- bruitages
def whoosh(d=0.5, f0=250, f1=3200, pic=0.55, larg=1.0):
    """souffle d'air : bruit filtré qui monte puis redescend, enveloppe en cloche"""
    x = bruit(d); u = np.linspace(0, 1, len(x))
    courbe = lambda v: np.sin(np.pi * min(1, v / (2 * pic))) if v < pic else 1 - (v - pic) / (1 - pic) * 0.6
    y = balayage(x, f0, f1, larg, courbe=lambda v: courbe(v))
    e = np.where(u < pic, (u / pic) ** 2.2, np.exp(-(u - pic) / (1 - pic) * 3.2))
    return fondu(y * e)

def bruit_rose(d):
    x = bruit(d); X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); f[0] = 1
    return np.fft.irfft(X / np.sqrt(f), len(x))

def coup_sourd(f0=95, f1=42, d=0.45, clic=0.35):
    """impact grave : sinus qui chute + petit clic"""
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t * 18)
    s = sin_glisse(f) * env(d, 0.002, d * 0.45)
    c = bp(bruit(0.03), 800, 5000) * env(0.03, 0.0005, 0.008)
    s[:len(c)] += c * clic
    return fondu(s)

def goutte(f0=700, f1=2100, d=0.14):
    """plic : goutte d'eau (sinus qui monte très vite, résonance courte)"""
    t = T(d); f = f0 + (f1 - f0) * (1 - np.exp(-t * 60))
    s = sin_glisse(f) * env(d, 0.001, 0.04, 3)
    return fondu(s)

def eclaboussure(d=0.35):
    x = bp(bruit(d), 1500, 9000) * env(d, 0.002, 0.09, 3)
    return fondu(x + 0.4 * pb(bruit(d), 600) * env(d, 0.002, 0.05))

def tap():
    """toucher d'écran : clic doux et sec"""
    c = bp(bruit(0.025), 1800, 6000) * env(0.025, 0.0003, 0.006)
    s = np.sin(2 * np.pi * 1100 * T(0.04)) * env(0.04, 0.0005, 0.01) * 0.5
    s[:len(c)] += c
    return s

def tampon():
    """coup de tampon : choc grave + claquement de papier"""
    a = coup_sourd(130, 55, 0.4, 0.9)
    b = bp(bruit(0.16), 400, 2600) * env(0.16, 0.001, 0.035) * 0.9
    a[:len(b)] += b
    return a

def bwomp():
    """refus de BD : deux notes qui s'affaissent (wah-wah) sur une anche douce"""
    out = []
    for f_a, f_b, d in [(330, 300, 0.16), (262, 205, 0.34)]:
        t = T(d); f = f_a + (f_b - f_a) * (t / d) ** 1.4
        ph_ = 2 * np.pi * np.cumsum(f) / SR
        s = np.sin(ph_) + 0.45 * np.sin(2 * ph_) + 0.25 * np.sin(3 * ph_) + 0.12 * np.sin(4 * ph_)
        wah = 0.55 + 0.45 * np.sin(np.pi * np.minimum(1, t / d))
        out.append(fondu(pb(s * wah, 1800) * env(d, 0.012, d * 0.9, 1.5), 0.02))
    return np.concatenate([out[0], np.zeros(int(0.03 * SR)), out[1]])

def pfff(d=0.9):
    """dégonflement : souffle qui baisse et s'éteint"""
    x = bruit(d); u = np.linspace(0, 1, len(x))
    y = balayage(x, 4200, 700, 0.8)
    return fondu(y * np.minimum(1, u / 0.06) * (1 - u) ** 1.6)

def camion(d=1.6):
    """camionnette qui passe : moteur (dents de scie grave), effet Doppler"""
    t = T(d); u = t / d
    f = 62 * (1.06 - 0.12 / (1 + np.exp(-(u - 0.5) * 12)))
    ph_ = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(k * ph_) / k for k in range(1, 9)) * (1 + 0.25 * np.sin(2 * np.pi * 9 * t))
    s = pb(s, 900) + 0.35 * bp(bruit(d), 300, 1500)
    e = np.exp(-((u - 0.5) / 0.26) ** 2)
    return fondu(s * e)

def boing(f0=170, f1=420, d=0.5):
    t = T(d); f = f0 + (f1 - f0) * (1 - np.exp(-t * 9)) + 26 * np.sin(2 * np.pi * 15 * t) * np.exp(-t * 4)
    ph_ = 2 * np.pi * np.cumsum(f) / SR
    return fondu((np.sin(ph_) + 0.3 * np.sin(2 * ph_)) * env(d, 0.004, 0.22, 3))

def pop(f=900, d=0.09, g=1.0):
    t = T(d); fr = f * (0.55 + 0.45 * np.exp(-t * 70)) + f * 0.6 * (1 - np.exp(-t * 300))
    return fondu(sin_glisse(fr) * env(d, 0.0008, 0.03, 3) * g)

def gros_pop():
    a = pop(420, 0.22)
    b = coup_sourd(160, 60, 0.4, 0.6); b[:len(a)] += a
    c = bp(bruit(0.06), 1200, 7000) * env(0.06, 0.0005, 0.015); b[:len(c)] += c * 0.7
    return b

def sifflet(d=1.0, f0=700, f1=2300):
    """avion de papier : sifflet qui monte, léger vibrato, souffle"""
    t = T(d); u = t / d
    f = f0 * (f1 / f0) ** (u ** 0.8) * (1 + 0.012 * np.sin(2 * np.pi * 7 * t))
    s = sin_glisse(f) * np.sin(np.pi * np.minimum(1, u * 1.1)) ** 0.7
    return fondu(0.6 * s + 0.6 * norm(whoosh(d, 400, 5000, 0.6), 0))

def tic(f=3200, g=1.0):
    return bp(bruit(0.03), f * 0.7, f * 1.4) * env(0.03, 0.0005, 0.007) * g

def cloche(fs=(1318.5, 1975.5), d=1.2, ecart=0.13):
    """notification : deux tintements (cloche synthétique à partiels inharmoniques)"""
    out = np.zeros(int((d + ecart * len(fs)) * SR))
    for i, f in enumerate(fs):
        t = T(d); s = np.zeros_like(t)
        for k, (m, a, r) in enumerate([(1, 1, 0.5), (2.76, 0.35, 0.2), (5.4, 0.15, 0.08), (0.5, 0.18, 0.7)]):
            s += a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / r)
        s *= np.minimum(1, t / 0.002)
        o = int(i * ecart * SR); out[o:o + len(s)] += s
    return fondu(out)

def scintille(n=7, d=0.9, f_bas=2400, f_haut=5200, seed=0):
    """paillettes : petits tintements aigus aléatoires"""
    r = np.random.default_rng(seed); out = np.zeros(int((d + 0.4) * SR))
    for i in range(n):
        o = int(r.uniform(0, d) * SR); f = r.uniform(f_bas, f_haut); t = T(0.35)
        s = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t / 0.07) * np.minimum(1, t / 0.001)
        out[o:o + len(s)] += s * r.uniform(0.5, 1)
    return fondu(out)

def chapelet(d=0.3, n=11, f0=900, f1=2600):
    """volet de trame : chapelet de petits pops (les points qui envahissent l'écran)"""
    out = np.zeros(int((d + 0.12) * SR))
    for i in range(n):
        u = i / (n - 1); o = int(u * d * SR); f = f0 * (f1 / f0) ** u * rng.uniform(0.95, 1.05)
        s = pop(f, 0.06, 0.5 + 0.5 * rng.uniform()); out[o:o + len(s)] += s
    return out

def montee(d=1.2, f0=200, f1=2400):
    """tirage arrière : souffle long qui s'ouvre, avec une nappe d'air"""
    x = bruit_rose(d); y = balayage(x, f0, f1, 1.4, courbe=lambda v: v ** 1.5)
    u = np.linspace(0, 1, len(y)); e = np.sin(np.pi * np.minimum(1, u * 1.05)) ** 1.2
    return fondu(y * e)


# ---------------------------------------------------------------- placement
L = np.zeros(N); R = np.zeros(N)
def place(x, t, db, pan=0.0):
    """pose un son mono à t (s), crête à db dBFS, pan -1 (gauche) .. 1 (droite)"""
    x = norm(np.asarray(x, float), db)
    i = int(round(t * SR))
    if i >= N: return
    if i < 0: x = x[-i:]; i = 0
    x = x[:N - i]
    gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(x)] += x * gl * 1.414; R[i:i + len(x)] += x * gr * 1.414
def place_balade(x, t, db, p0, p1):
    """pose un son dont le panoramique glisse de p0 à p1"""
    x = norm(np.asarray(x, float), db); i = int(round(t * SR)); x = x[:N - i]
    p = np.linspace(p0, p1, len(x)); gl, gr = np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)
    L[i:i + len(x)] += x * gl * 1.414; R[i:i + len(x)] += x * gr * 1.414


def sonnerie(d=1.0):
    """Sonnerie de téléphone fixe : deux notes métalliques modulées à 22 Hz, deux salves."""
    t = T(d); m = 0.5 * (1 + np.sign(np.sin(2 * np.pi * 22 * t)))
    x = (np.sin(2 * np.pi * 1320 * t) + 0.7 * np.sin(2 * np.pi * 1660 * t) + 0.3 * np.sin(2 * np.pi * 2640 * t)) * (0.35 + 0.65 * m)
    g = ((t % 0.5) < 0.38).astype(float); g = pb(g, 60)
    return fondu(x * g * env(d, 0.005, 0.15, 1.0))


def vibreur(d=0.9):
    """Téléphone qui vibre sur le carrelage : bourdonnement grave haché, petits chocs."""
    t = T(d); g = ((t % 0.45) < 0.32).astype(float); g = pb(g, 80)
    x = np.sign(np.sin(2 * np.pi * 155 * t)) * 0.5 + 0.5 * np.sin(2 * np.pi * 310 * t)
    x = pb(x, 1800) * g + 0.25 * bp(bruit(d), 900, 3000) * g * (np.sin(2 * np.pi * 31 * t) > 0.6)
    return fondu(x * env(d, 0.005, 0.1, 1.0))

def notif(f=1568):
    """Notification de téléphone : deux notes claires."""
    x = np.zeros(int(0.5 * SR))
    for k, ff in enumerate((f, f * 1.5)):
        y = cloche((ff, ff * 2), 0.35, 0.0); i = int(k * 0.09 * SR); x[i:i + len(y)] += 0.7 * y[:len(x) - i]
    return fondu(x)


def jet(d=1.2):
    """Fuite : jet d'eau sous pression (souffle filtré qui pulse)."""
    t = T(d); x = bp(bruit(d), 1200, 7500) * (0.75 + 0.25 * np.sin(2 * np.pi * 9 * t + np.sin(2 * np.pi * 3.1 * t)))
    x += 0.35 * bp(bruit(d), 300, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 5 * t))
    return fondu(x * env(d, 0.02, 0.25, 1.5))

def frappe(n=8, d=0.6, seed=0):
    """Saisie au clavier du téléphone : petits clics."""
    x = np.zeros(int(d * SR)); r = np.random.default_rng(seed)
    for k in range(n):
        y = tic(2600 + 600 * r.random(), 0.6); i = int(k / n * d * SR); x[i:i + len(y)] += y[:len(x) - i]
    return x

def gresille(d=1.0, seed=0):
    """Panne : prise qui crépite (salves irrégulières de bruit filtré, petits claquements)."""
    r = np.random.default_rng(seed); n = int(d * SR); x = np.zeros(n)
    t0 = 0.0
    while t0 < d:
        L = 0.03 + 0.09 * r.random(); y = bp(bruit(L), 1800 + 2500 * r.random(), 9000) * env(L, 0.002, L * 0.7)
        k = tic(3200 + 2000 * r.random(), 0.5)[:len(y)]; y[:len(k)] += 0.5 * k
        i = int(t0 * SR); x[i:i + len(y)] += y[:max(0, n - i)]
        t0 += L + 0.02 + 0.12 * r.random()
    t = T(d); x += 0.18 * bp(bruit(d), 90, 160) * (0.6 + 0.4 * np.sin(2 * np.pi * 50 * t))   # ronflement 50 Hz
    return fondu(x)

def arret_chaudiere(d=1.3):
    """Panne de chaudière : le brûleur et le ventilateur ralentissent puis se taisent."""
    t = T(d); f = 70 * np.exp(-t * 1.6) + 18
    x = 0.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.35 * pb(bp(bruit(d), 120, 900), 900) * np.exp(-t * 2.2)
    return fondu(x * np.exp(-t * 1.9) * env(d, 0.004, d * 0.9, 1.5))

def bip_erreur(n=3, f=2350, d=0.09, ecart=0.17):
    """Les bips d'erreur de la chaudière."""
    x = np.zeros(int((n * ecart + d) * SR)); b = np.sin(2 * np.pi * f * T(d)) * env(d, 0.003, d * 0.8, 2.0)
    for k in range(n): i = int(k * ecart * SR); x[i:i + len(b)] += b
    return fondu(x)

def vent_froid(d=1.6, seed=0):
    """Souffle d'air froid (bruit filtré qui ondule)."""
    t = T(d); r = np.random.default_rng(seed)
    x = bp(r.standard_normal(len(t)), 300, 1600) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.9 * t + 1.3))
    return fondu(x * env(d, d * 0.35, d * 0.6, 1.5))

def pluie(d=3.0, seed=0):
    """Pluie : souffle doux et gouttes éparses."""
    x = 0.35 * bp(np.random.default_rng(seed).standard_normal(int(d * SR)), 900, 6000); r = np.random.default_rng(seed + 1)
    for k in range(int(d * 26)):
        y = goutte(900 + 900 * r.random(), 2200 + 1500 * r.random(), 0.05) * r.random(); i = int(r.random() * (d - 0.1) * SR); x[i:i + len(y)] += y
    return fondu(x * np.minimum(1, np.minimum(np.arange(len(x)), len(x) - np.arange(len(x))) / (0.3 * SR)), 0.05)

def scotch(d=0.45):
    """Carton que l'on ferme : ruban adhésif."""
    t = T(d); return fondu(bp(bruit(d), 1500, 7000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 47 * t))) * env(d, 0.02, d, 1.2))

def oiseaux(d=2.0, seed=0):
    """Jardin : quelques pépiements."""
    r = np.random.default_rng(seed); x = np.zeros(int(d * SR))
    for k in range(int(d * 4)):
        t = T(0.09); f = 2600 + 1500 * r.random(); y = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.25 * np.sin(np.pi * t / 0.09))) / SR) * np.sin(np.pi * t / 0.09) * (0.4 + 0.6 * r.random())
        i = int(r.random() * (d - 0.1) * SR); x[i:i + len(y)] += y
    return x

def crayon(d=0.8, seed=0):
    """Signature au stylo."""
    t = T(d); return fondu(bp(bruit(d), 2200, 7500) * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 4.3 * t))) * env(d, 0.02, d, 1.2))

def carillon(p, t, db=-22, pan=0.2): place(cloche((1318.5 * p, 1760 * p), 0.8, 0.06), t, db, pan)

def W(l, m):   # début du mot m dans la réplique l
    v = VT[l]; k = next(i for i, x in enumerate(v['w']) if x.lower().startswith(m)); return v['m'][min(k, len(v['m']) - 1)][0]

def situation():
    a, b, d = TL['c1'], TL['c2'], TL['tr1'] - TL['tr0']
    if 'couvreur' in EP:
        place(pluie(d + 0.4, 3), TL['tr0'], -30)
        for k in range(int(d / 0.42)): place(goutte(500, 1500, 0.16), TL['tr0'] + 0.35 + 0.42 * k, -24, 0.35)
        place(tampon(), a - 0.02, -23, 0.3)
    elif 'garagiste' in EP:
        place(arret_chaudiere(1.4), TL['tr0'] + 0.1, -24, 0.3); place(bip_erreur(3, 1450, 0.12, 0.26), b - 0.15, -23, 0.3)
    elif 'peintre' in EP:
        place(scotch(), a, -27, 0.3); place(coup_sourd(120, 60, 0.3, 0.6), a + 0.5, -23, 0.3); place(tampon(), b - 0.03, -22, 0.3)
    elif 'paysagiste' in EP:
        place(oiseaux(d + 0.3, 5), TL['tr0'], -29, -0.2); place(balayage(bruit(0.9), 2500, 900) * env(0.9, 0.2, 0.7, 1.5), a, -30, 0.3); place(tampon(), b - 0.03, -21, 0.3)
    # --- épisodes 20 à 26
    elif 'macon' in EP:
        place(oiseaux(d, 11), TL['tr0'], -31, -0.2); place(tampon(), a + 0.08, -21, 0.3); place(coup_sourd(110, 60, 0.3, 0.5), a + 0.2, -25, 0.3)
    elif 'coiffeur' in EP:
        for k, o in enumerate([TL['tr0'] + 0.35, b - 0.1, b + 0.28]): place(balayage(bruit(0.22), 1800, 5200) * env(0.22, 0.02, 0.2, 1.4), o, -25, 0.35); place(tic(1500 + 200 * k, 1.0), o + 0.05, -24, 0.35)
        place(tampon(), b + 0.32, -23, 0.3)
    elif 'restaurateur' in EP:
        for k in range(7): place(pop(420 + 55 * k, 0.11), TL['tr0'] + 0.35 + (b - 0.4 - TL['tr0']) * k / 6, -24, -0.1 + 0.1 * k)
        place(tampon(), b, -22, 0.3)
    elif 'carreleur' in EP:
        for k in range(int(d / 0.5)): place(goutte(600, 1700, 0.14), TL['tr0'] + 0.25 + 0.5 * k, -26, 0.35)
        x = max(0.8, TL['tr1'] - b + 0.2); place(fondu(bp(bruit(x), 1200, 6500) * env(x, 0.05, x, 0.8), 0.05), b - 0.12, -28, 0.35); place(tampon(), b - 0.02, -24, 0.3)
    elif 'coach' in EP:
        place(scintille(10, 0.9, 2600, 5600, 5), a, -26, 0.3); place(tampon(), a - 0.3, -24, 0.3); place(coup_sourd(80, 40, 0.35, 0.5), b + 0.1, -21, 0.3)
    elif 'demenageur' in EP:
        for k in range(6): place(coup_sourd(150 - 12 * k, 70, 0.2, 0.35), TL['tr0'] + 0.36 + 0.2 * k, -25, 0.35)
        place(tampon(), a, -24, -0.2); place(bip_erreur(2, 420, 0.12, 0.22), b + 0.1, -25, 0.3)
    elif 'photographe' in EP:
        place(scintille(10, 1.0, 2400, 5200, 6), a - 0.05, -25, 0.3); carillon(0.9, a + 0.05, -23); place(tampon(), b - 0.28, -25, 0.3)
    # --- épisodes 27 à 33
    elif 'vitrier' in EP:
        place(whoosh(0.4, 400, 2600, 0.7), a - 0.38, -25, 0.35); x = 0.7; place(fondu(bp(bruit(x), 3000, 11000) * env(x, 0.002, x, 3.2), 0.05), a + 0.02, -20, 0.3); place(scintille(16, 1.0, 3200, 7600, 8), a + 0.05, -20, 0.35)
        for k, o in enumerate([0.44, 0.96, 1.48]): place(coup_sourd(130, 62, 0.22, 0.3), a + o, -22 - 3 * k, 0.2)
    elif 'estheticienne' in EP:
        place(tampon(), a, -23, 0.3); place(balayage(bruit(0.22), 1800, 5200) * env(0.22, 0.02, 0.2, 1.4), b - 0.3, -25, 0.35); place(tampon(), b + 0.12, -22, 0.3)
    elif 'boulanger' in EP:
        place(scintille(12, 1.0, 2400, 5600, 9), a - 0.1, -25, 0.3); place(coup_sourd(120, 60, 0.3, 0.5), b + 0.28, -21, 0.35); place(tampon(), W('l01', 'soir') - 0.03, -22, 0.3)
    elif 'immobilier' in EP:
        place(whoosh(0.25, 500, 2600, 0.7), a - 0.2, -26, 0.3); place(coup_sourd(110, 50, 0.35, 0.7), a + 0.02, -18, 0.3); place(oiseaux(d, 21), TL['tr0'], -32, -0.2); place(tampon(), b + 0.14, -23, 0.3)
    elif 'traiteur' in EP:
        for k in range(9): place(pop(420 + 45 * k, 0.11), TL['tr0'] + 0.25 + 0.12 * k, -25, -0.1 + 0.08 * k)
        place(gros_pop(), b - 0.1, -22, 0.1); place(gros_pop(), b + 0.04, -22, 0.4); place(scintille(12, 1.0, 2400, 5600, 12), b + 0.1, -26, 0.3); place(tampon(), b + 0.48, -23, 0.3)
    elif 'toiletteur' in EP:
        for k in range(4): place(coup_sourd(150 - 12 * k, 70, 0.18, 0.3), TL['tr0'] + 0.2 + 0.2 * k, -26, 0.4)
        place(eclaboussure(0.4), b, -18, 0.3); place(eclaboussure(0.3), b + 0.16, -22, 0.4); x = 0.6; place(fondu(bp(bruit(x), 500, 2600) * (0.5 + 0.5 * np.sin(2 * np.pi * 15 * T(x))) * env(x, 0.02, x, 1.2), 0.04), b, -25, 0.3)
    elif 'cuisiniste' in EP:
        place(coup_sourd(130, 48, 0.4, 0.9), TL['tr0'] + 1.05, -18, 0.3); place(coup_sourd(180, 80, 0.2, 0.7), TL['tr0'] + 1.18, -24, 0.35); place(scintille(10, 0.9, 2600, 5600, 14), a, -25, 0.3)
        for k in range(int(d / 0.77)): place(goutte(700, 1700, 0.12), TL['tr0'] + 0.3 + 0.77 * k, -29, 0.4)
    else:
        for k in range(3): place(coup_sourd(150 - 15 * k, 70, 0.2, 0.3), a + 0.1 + 0.16 * k, -25, 0.35)
        place(scintille(8, 0.8, 2600, 5600, 3), b, -25, 0.3)

def points():
    a2, b2, a3, b3, ac = (TL[k] for k in ('p2a', 'p2b', 'p3a', 'p3b', 'act'))
    if 'couvreur' in EP:
        place_balade(whoosh(0.7, 500, 3600, 0.5), b2, -21, 0.5, -0.5); carillon(1, b2 + 0.6); place(tampon(), a3 + 0.05, -18, 0.2)
    elif 'garagiste' in EP:
        for k in range(4): place(pop(620 + 90 * k, 0.1), a2 + 0.16 * k, -22, -0.3 + 0.2 * k)
        place(tap(), b3 + 0.1, -17, 0.1); carillon(1, b3 + 0.35, -20)
    elif 'peintre' in EP:
        for k in range(4): place(tap(), b2 + 0.2 * k, -21, -0.3 + 0.2 * k)
        for k in range(3): place(tic(1800, 1.0), a3 + 0.2 * k, -18, -0.3 + 0.3 * k); place(pop(700 + 120 * k, 0.1), a3 + 0.03 + 0.2 * k, -23)
        place(tap(), b3 + 0.35, -18)
    elif 'paysagiste' in EP:
        place(balayage(bruit(0.6), 300, 2400) * env(0.6, 0.1, 0.5, 1.5), a2, -24); carillon(1, b2 + 0.02)
        for k in range(5): carillon(0.8 + 0.09 * k, a3 + 0.1 * k, -26, -0.2 + 0.1 * k)
    # --- épisodes 20 à 26
    elif 'macon' in EP:
        place(coup_sourd(120, 55, 0.25, 0.5), a2 + 0.1, -24); place(whoosh(0.3, 700, 5000, 0.4), b2 + 0.3, -24); carillon(1, TL['tr4'] - 0.55)
        for k in range(3): place(tap(), a3 - 0.35 + 0.22 * k, -23)
        place(sonnerie(0.7), b3, -25, 0.2)
    elif 'coiffeur' in EP:
        for k in range(4): place(tap(), a2 + 0.13 * k, -22, -0.3 + 0.2 * k)
        carillon(1, b2 + 0.05, -23); place(tap(), a3 + 0.75, -17, 0.1); carillon(1.1, a3 + 1.0, -21)
    elif 'restaurateur' in EP:
        for k in range(3): place(tap(), a2 - 0.1 + 0.22 * k, -22); place(pop(520 + 60 * k, 0.1), a3 - 0.1 + 0.2 * k, -24)
        place(tampon(), b2, -21, 0.2); place(tap(), b3 + 0.12, -17, 0.1); carillon(1, b3 + 0.35, -20)
    elif 'carreleur' in EP:
        place_balade(whoosh(0.7, 500, 3600, 0.5), b2, -21, 0.5, -0.5); carillon(1, b2 + 0.6)
        for k in range(4): place(tic(1100 + 160 * k, 1.0), a3 + (b3 - a3) * k / 3.4, -20, -0.2 + 0.15 * k)
        carillon(0.9, b3 + 0.1, -23)
    elif 'coach' in EP:
        for k, o in enumerate([a2, a2 + 0.55 * (b2 - a2) + 0.1, b2 + 0.1]): place(pop(560 + 110 * k, 0.12), o, -20, -0.2 + 0.2 * k)
        carillon(1, b2 + 0.5, -23); place(tap(), b3 + 0.35, -17, 0.1); carillon(1.1, b3 + 0.6, -20)
    elif 'demenageur' in EP:
        for k in range(5): carillon(0.8 + 0.09 * k, a2 + 0.1 * k, -26, -0.2 + 0.1 * k)
        for o in (a3, a3 + 0.4): place(tap(), o, -21, -0.1)
        place(tap(), b3 + 0.35, -17, 0.1); carillon(1.1, b3 + 0.6, -21)
    elif 'photographe' in EP:
        for o in (b2, b2 + 0.75, TL['tr4'] - 0.9): place(tic(2400, 1.0), o, -19, 0.1); place(balayage(bruit(0.1), 5200, 1500) * env(0.1, 0.005, 0.09, 1.3), o + 0.03, -22, 0.1)   # déclencheur
        place(crayon(0.3), a3 - 0.1, -26, 0.1); place(tap(), b3 - 0.2, -17, 0.1); carillon(1.1, b3 + 0.05, -20)
    # --- épisodes 27 à 33
    elif 'vitrier' in EP:
        carillon(0.9, a2, -23); place(tampon(), b2 + 0.02, -21, 0.2); place(tic(2400, 1.0), a3 + 0.05, -18, 0.1); place(balayage(bruit(0.1), 5200, 1500) * env(0.1, 0.005, 0.09, 1.3), a3 + 0.08, -21, 0.1); r = W('l04', 'reçoit'); place(tap(), r - 0.25, -17, 0.1); carillon(1.1, r, -21)
    elif 'estheticienne' in EP or 'boulanger' in EP:
        for k in range(3): place(tap(), a2 + 0.14 * k, -22, -0.2 + 0.2 * k); place(pop(560 + 70 * k, 0.1), b2 + 0.08 * k, -24); place(tap(), a3 - 0.1 + 0.18 * k, -24)
        carillon(1, W('l03', 'prix') + 0.1, -23); place(tap(), a3 + 0.77, -17, 0.1); carillon(1.1, a3 + 1.0, -21)
    elif 'immobilier' in EP:
        for k in range(4): place(tampon(), b2 + 0.05 + 0.17 * k, -21, -0.3 + 0.2 * k)
        for k in range(3): place(tap(), a3 - 0.1 + 0.18 * k, -24)
        place(tap(), a3 + 0.75, -17, 0.1); carillon(1.1, a3 + 1.0, -21)
    elif 'traiteur' in EP:
        for k in range(3): place(tap(), a2 + 0.16 * k, -22, -0.2 + 0.2 * k); place(pop(560 + 70 * k, 0.1), b2 + 0.1 * k, -24)
        place(tap(), a3, -21); place(tap(), W('l04', 'nombre'), -21); r = W('l04', 'reçoit'); place(tap(), r - 0.25, -17, 0.1); carillon(1.1, r, -21)
    elif 'toiletteur' in EP:
        place_balade(whoosh(0.7, 500, 3600, 0.5), b2, -21, 0.5, -0.5); carillon(1, b2 + 0.6)
        for k in range(3): place(tic(1300 + 160 * k, 1.0), a3 - 0.45 + 0.12 * k, -23)
        place(pop(760, 0.12), a3 + 0.14, -19); place(tap(), b3 + 0.3, -17, 0.1); carillon(1.1, b3 + 0.55, -21)
    elif 'cuisiniste' in EP:
        for o in (b2 - 0.05, b2 + 0.6): place(whoosh(0.3, 700, 5000, 0.4), o, -23, 0.2)
        place(crayon(0.5), a3 - 0.1, -26, 0.1); r = W('l04', 'je'); place(tap(), r - 0.12, -17, 0.1); carillon(1.1, b3 + 0.05, -21)
    else:
        place(whoosh(0.35, 700, 6000, 0.4), a2 - 0.05, -20); carillon(1, a2 + 0.3); place(tampon(), a3 + 0.03, -18, 0.2)
    if 'garagiste' in EP: carillon(1.12, ac, -20)
    elif 'peintre' in EP or 'macon' in EP or 'cuisiniste' in EP: place(crayon(0.8), ac - 0.05, -22, 0.2); place(tampon(), ac + 0.8, -19, 0.2)
    elif any(m in EP for m in ('coiffeur', 'restaurateur', 'coach', 'demenageur', 'photographe', 'vitrier', 'estheticienne', 'boulanger', 'immobilier', 'traiteur', 'toiletteur')): place(tampon(), ac + 0.05, -20, 0.2); carillon(1.12, ac + 0.1, -21)
    else:
        q = b3 if 'menuisier' in EP else ac
        place(tap(), q, -18, 0.2); place(sonnerie(0.8), q + 0.25, -24, -0.2)

def ouverture():
    """bruitages de la scène d'ouverture propre au métier (moteur/ouvertures.js) ; False : ancienne accroche à compteurs"""
    m, v, p, c = EP.split('-', 1)[1], TL['voici'], TL['prendrais'], TL['clients']
    pas = lambda t0, t1, dt, db, x0, x1: [place(pb(tap(), 2600), t, db, x0 + (x1 - x0) * (t - t0) / (t1 - t0)) for t in np.arange(t0, t1, dt)]
    if m == 'menuisier':
        for t, g in [(0.10, -21), (0.95, -23), (v + 0.25, -24), (p + 0.45, -22)]: place(cloche((1975.5, 2637), 0.7, 0.07), t, g, 0.4)   # la clochette de ma porte
        pas(0.05, p, 0.13, -31, -0.5, 0.3); pas(p, c + 0.2, 0.06, -27, -0.6, 0.3); place_balade(whoosh(0.55, 300, 3000, 0.6), p - 0.1, -20, -0.5, 0.4)
        place(tampon(), p + 0.58, -17, -0.5); return True   # ton enseigne tombe
    if m == 'macon':
        for t in (0.24, 1.14, v + 0.12): place(coup_sourd(120, 55, 0.35, 0.6), t, -17, 0.4); place(pop(520, 0.1), t + 0.05, -22, 0.4)
        place(bp(bruit_rose(1.0), 180, 900) * env(1.0, 0.1, 0.9, 1.0), 0.62, -29, -0.1); place(tic(1500, 1.0), 1.42, -17, -0.4)   # le treuil, puis le crochet
        place_balade(montee(0.75, 220, 1500), p - 0.12, -23, -0.5, 0.4); place(scintille(6, 0.5, 2400, 5000, 8), p + 0.1, -26, -0.3); place(tampon(), TL['clientsF'] + 0.05, -15, 0.4); return True
    if m == 'coiffeur':
        for t0, n in [(0.05, 4), (0.78, 4), (v + 0.15, 4)]:
            for k in range(n): place(ph(tic(4200 + 500 * (k % 2), 1.0), 2500), t0 + 0.1 * k, -21, 0.1)
        for t in (0.55, 1.2, p + 0.02): place(gros_pop(), t, -18, 0.0); place(scintille(7, 0.5, 2800, 6000, int(t * 10)), t + 0.05, -25, 0.2)
        place(boing(260, 620, 0.35), v, -22, 0.2); place_balade(whoosh(0.5, 300, 3400, 0.6), p + 0.05, -20, -0.7, 0.1)
        for k in range(4): place(pop(520 + 70 * k, 0.1), p + 0.34 + 0.17 * k, -23, -0.3)
        return True
    # ép. 22 à 47 : (son, instant, niveau, panoramique) ; rien de fort sur le mot « clients »
    W = lambda f0=300, f1=3200, d=0.5: whoosh(d, f0, f1, 0.6)
    J = {
        'restaurateur': [(cloche((1975.5, 2637), .6, .05), .15, -24, .4), (tic(3600), .6, -23, .3), (tic(3900), .72, -24, .3), (tic(3600), v + .2, -23, .3), (gros_pop(), p - .1, -18, -.4), (W(), p + .02, -21, -.3), (tic(3300), p + .3, -23, -.1), (tic(3700), p + .45, -23, 0)],
        'carreleur': [(tic(1900), .08 + .16 * k, -21, .5 - .09 * k) for k in range(int((p + .3) / .16))] + [(W(500, 3600, .6), v + .05, -23, 0), (W(500, 3600, .7), p, -20, 0)],
        'coach': [(sifflet(.35, 1500, 2300), .06, -25, .5), (montee(max(.5, p - v), 160, 1300), v, -24, -.4), (boing(200, 620, .45), p, -17, -.3), (W(), p + .04, -20, 0), (coup_sourd(110, 50, .3, .6), p + .6, -18, 0)] + [(coup_sourd(130, 80, .14, .3), t, -26, .4) for t in np.arange(.24, p, .476)],
        'demenageur': [(coup_sourd(120, 70, .16, .5), t, -23, 0) for t in np.arange(.17, c + .2, .349)] + [(boing(260, 560, .35), p - .12, -20, -.3), (boing(300, 640, .35), p + .04, -21, -.2), (tampon(), p + .3, -21, -.6)],
        'photographe': [(ph(tic(2600), 1200), t, -15, 0) for t in (.42, 1.12, v + .12, p + .02, p + .32)] + [(scintille(5, .4, 2800, 6000, int(t * 9)), t + .03, -26, .3) for t in (.42, 1.12, v + .12, p + .02)] + [(pop(620, .09), t + .06, -23, .4) for t in (.42, 1.12, v + .12, p + .02, p + .32)],
        'vitrier': [(ph(pb(sifflet(.32, 900 + 120 * k, 1500 + 120 * k), 4000), 700), .1 + .55 * k, -29, .3) for k in range(int(p / .55))] + [(tic(4600), t, -20, -.5) for t in (.5, v, p)] + [(ph(scintille(16, .6, 3000, 8000, 5), 2000), p + .3, -20, -.5), (ph(bruit(.25) * env(.25, .002, .24, 5), 3000), p + .3, -24, -.5)],
        'estheticienne': [(W(), t, -24, -.3) for t in (.05, .75, v, p + .05)] + [(pb(pfff(.5), 2600), t + .58, -21, .3) for t in (.05, .75, v)] + [(coup_sourd(140, 50, .35, .3), p + .55, -20, .1)],
        'boulanger': [(cloche((1975.5, 2637), .7, .07), .12, -23, .4), (cloche((1975.5, 2637), .7, .07), v + .1, -25, .4), (montee(.8, 260, 1200), p - .05, -24, -.2), (scintille(8, .7, 2400, 5200, 9), p, -26, 0)],
        'immobilier': [(tampon(), t, -18, .3) for t in (.1, .7, 1.25)] + [(tampon(), v + .3, -19, .3), (boing(150, 420, .4), p - .05, -19, -.4)] + [(coup_sourd(150, 80, .1, .5), p + .12 + .13 * k, -22, -.3 + .1 * k) for k in range(5)],
        'traiteur': [(tic(2300), t, -23, .2) for t in np.arange(.1, p - .1, .224)] + [(cloche((880, 1318.5), .7, .02), v, -23, -.4), (cloche((659, 988), 1.2, .02), p - .02, -18, .2), (scintille(10, .7, 2600, 6000, 3), p, -23, .2), (W(200, 2600, .4), p - .1, -20, .2)],
        'toiletteur': [(W(400, 2600, .4), t, -24, 0) for t in (.1, .75, 1.4)] + [(boing(420, 760, .16), t, -22, .1) for t in (.3, .5, 1.05, v + .15)] + [(pb(pfff(.5), 3000), p, -20, -.4), (boing(440, 800, .16), p + .15, -21, -.2), (boing(380, 700, .16), p + .4, -21, 0)],
        'cuisiniste': [(x, t + dt, db, q) for t, q in ((.3, .4), (.95, .1), (v, .4), (p, .1), (p + .22, .4)) for x, dt, db in ((coup_sourd(180, 90, .16, .8), 0, -19), (pop(560, .1), .06, -21))] + [(tampon(), p + .55, -20, -.6)],
        'ramoneur': [(gros_pop(), t, -18, .2) for t in (.15, .65, 1.15, v + .15, p, p + .22, p + .42)] + [(W(300, 2400, .45), t, -26, .2) for t in (.15, 1.15, p)],
        'elagueur': [(pb(ph(bruit(.16) * env(.16, .02, .13, 2), 900), 3600), t, -29, -.5) for t in np.arange(.05, p, .224)] + [(boing(280, 600, .3), t, -23, 0) for t in (.1, .85, v + .1, p - .3)] + [(tic(1200), p + .2, -14, -.4), (tic(900), p + .24, -16, -.4), (tampon(), p + .64, -18, -.5)],
        'deratiseur': [(pb(sifflet(.2, f, f), 5200), .05 + .23 * k, -24, .3) for k, f in enumerate([784, 988, 1175, 988, 1319, 1175, 988, 784, 988, 1175, 1319, 1568, 1319, 1175]) if .05 + .23 * k < c],
        'storiste': [(pb(ph(bruit_rose(c + .4), 900), 7000), 0, -33, 0), (W(200, 1400, .6), .1, -26, .3), (pb(pfff(.7), 2400), p + .12, -17, -.5), (coup_sourd(140, 60, .3, .3), p + .2, -20, -.5)],
        'informaticien': [(tic(3400), t, -19, -.3) for t in (.12, .95, p - .22)] + [(pop(760, .09), t, -21, .3) for t in (.62, 1.45, p + .32)] + [(W(500, 2800, .35), t, -25, 0) for t in (.2, 1.0, p - .15)] + [(bwomp(), p + .36, -23, -.5)],
        'taxi': [(coup_sourd(170, 90, .16, .8), t, -20, .2) for t in (.5, 1.1, 1.7, p + .1, p + .3)] + [(boing(200, 380, .25), t + .05, -23, .2) for t in (.5, 1.1, p + .1)] + [(cloche((466, 587), .22, 0), .06, -22, .4), (cloche((466, 587), .3, 0), p + .4, -21, .4)],
        'depanneur': [(pb(bruit_rose(c + .4), 1300), 0, -30, 0)] + [(pb(pfff(.6), 2200), t, -23, .1) for t in (.1, .9, v + .1, p + .1)] + [(boing(240, 460, .3), t, -23, .3) for t in (.85, 1.55, p + .5)],
        'facadier': [(pb(ph(bruit_rose(.42) * env(.42, .06, .3, 1.5), 500), 3400), t, -25, .2) for t in np.arange(.02, c, .48)] + [(pop(620, .09), t, -22, .3) for t in (.5, v + .5)] + [(boing(150, 90, .4), p - .05, -21, -.5), (tampon(), p + .42, -16, -.5)],
        'fleuriste': [(pb(ph(bruit_rose(c + .4), 1400), 6500), 0, -31, .2)] + [(boing(220, 640, .32), t, -21, .3) for t in (.15, v, p)] + [(W(400, 2600, .5), p, -22, 0), (scintille(6, .5, 2400, 5000, 4), p + .5, -27, .3)],
        'plaquiste': [(x, t + dt, db, q) for t, q in ((.25, -.2), (.85, 0), (v + .05, -.3), (p, 0)) for x, dt, db in ((coup_sourd(120, 55, .3, .7), 0, -16), (pb(ph(bruit(.2) * env(.2, .002, .18, 4), 900), 5000), .01, -24))] + [(W(), p + .05, -23, .2), (pop(520, .1), p + .45, -23, -.4)],
        'tatoueur': [(pb(ph(bruit_rose(.16), 1500), 5200), t, -24, .3) for t in np.arange(.04, v - .1, .2)] + [(scintille(9, .6, 2400, 5600, 11), v, -23, .4), (W(200, 1600, .4), v, -22, .4)] + [(pop(560 + 50 * i, .1), t, -23, .2) for i, t in enumerate((.3, v + .2, p, p + .15, p + .3))],
        'autoecole': [(coup_sourd(105, 70, .12, .5), t, -23, -.4) for t in np.arange(.06, p, .242)] + [(bwomp(), p, -22, -.5), (boing(260, 620, .4), p + .05, -21, 0)] + [(cloche((466, 587), .2, 0), t, -23, .3) for t in (.1, .28, v + .1, p + .5)],
        'pisciniste': [(W(260, 2600, .6), t, -23, .2) for t in (.02, .5, v + .1, p)] + [(pb(pfff(.5), 2600), t, -22, .2) for t in (.62, 1.12, v + .5, p + .55)] + [(boing(420, 120, .5), p - .1, -22, -.5)],
        'couturier': [(boing(300 + 40 * i, 560 + 60 * i, .28), t, -22, .3) for i, t in enumerate((.3, .9, v, p - .05, p + .22))] + [(W(500, 2600, .35), t, -26, .1) for t in (.3, .9, v, p, p + .24)] + [(pop(700, .09), t, -23, .2) for t in (.5, 1.1, v + .25, p + .5)],
    }
    if m not in J: return False
    for x, t, db, q in J[m]: place(x, float(t), db, q)
    return True

def bruitages():
    # bruitages rares et doux ; ils soulignent les idées sans presser le débit
    place(coup_sourd(90, 40, 0.4, 0.3), 0.03, -18)
    if not ouverture():
        for k in range(9):
            s = 0.10 + k * (TL['clients'] + 0.15) / 8.6
            place(pop(480 + 45 * k, 0.1), s, -25, -0.4); place(pop(760 + 60 * k, 0.09), s + 0.62, -23, 0.4)
        place(tampon(), TL['tr0'] - 0.12, -21, 0.2)   # après le mot « clients », jamais dessus
    place_balade(whoosh(0.6, 240, 3200, 0.55), TL['tr0'] - 0.10, -20, -0.5, 0.5)
    situation()
    # --- Google
    place_balade(whoosh(0.6, 240, 3200, 0.55), TL['tr1'] - 0.10, -22, 0.5, -0.5)
    place(frappe(9, max(0.35, TL['motF'] - TL['mot'])), TL['mot'], -33, 0.2)
    for k, o in enumerate([TL['un'], TL['deux'], TL['trois']]):
        place(gros_pop(), o - 0.02, -18, 0.0); place(cloche((1046.5 * 2 ** (k / 6), 1568 * 2 ** (k / 6)), 0.6, 0.05), o + 0.05, -25, 0.2)
    place(whoosh(0.4, 400, 3800, 0.5), TL['trouve'] - 0.3, -25, 0.2)
    place(tampon(), TL['premier'] + 0.05, -16, 0.35); place(scintille(7, 0.6, 2600, 5600, 12), TL['premier'] + 0.2, -27, 0.3)
    # --- ChatGPT, points 2 et 3
    place_balade(whoosh(0.5, 280, 3600, 0.55), TL['tr2'] - 0.06, -18, -0.5, 0.5)
    place(cloche((1568, 2093), 0.8, 0.06), TL['chat'] + 0.1, -22, 0.2)
    place(whoosh(0.4, 600, 5200, 0.8), TL['tr3'] - 0.02, -23); place_balade(whoosh(0.5, 280, 3600, 0.55), TL['tr4'] - 0.06, -18, 0.5, -0.5)
    points()
    # --- chez toi, plus rien
    place(whoosh(0.7, 2600, 180, 0.4), TL['tr5'] - 0.04, -18)
    place(bwomp(), TL['cherchait'] + 0.02, -21, 0.1)
    # --- la solution
    place(whoosh(0.4, 600, 5200, 0.8), TL['tr6'] - 0.02, -22); place(gros_pop(), TL['tr6'] + 0.46, -20, -0.3)
    place(tampon(), TL['perf'] - 0.15, -18, -0.3)
    for k, o in enumerate([TL['google3'], TL['chat2'], TL['claude']]): place(cloche((1174.7 * 2 ** (k / 6), 1760 * 2 ** (k / 6)), 0.6, 0.05), o + 0.18, -23, -0.2 + 0.2 * k)
    for o in [TL['envie'], TL['contacter']]: place(notif(), o, -22, -0.3)
    # --- recul, POP ! Gaspard, puis l'appel final
    place(montee(max(0.5, TL['FIN'] - TL['tr7']), 180, 2600), TL['tr7'] - 0.02, -20)
    place(gros_pop(), min(TL['FIN'] + 0.02, TL['tas'] - 0.16), -18)
    place(tampon(), TL['motcle'] - 0.10, -23, 0.0)   # discret : le mot clé doit rester net
    place(scintille(8, 0.7, 3200, 6400, 31), TL['motcle'] + 0.45, -25, 0.1)


# ---------------------------------------------------------------- mixage
def lit(nom):
    x, sr = sf.read(AUDIO / nom, always_2d=True)
    assert sr == SR, (nom, sr)
    if x.shape[1] == 1: x = np.repeat(x, 2, axis=1)
    return x

def enveloppe_voix(v, att=0.03, rel=0.30):
    m = np.abs(v).mean(axis=1)
    m = signal.sosfilt(signal.butter(2, 30, 'low', fs=SR, output='sos'), m)
    e = np.zeros_like(m); a, r = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); y = 0.0
    # suiveur d'enveloppe par blocs de 64 échantillons (assez fin pour un ducking)
    B = 64; mb = m[:len(m) // B * B].reshape(-1, B).max(axis=1); eb = np.zeros_like(mb)
    a, r = np.exp(-B / (att * SR)), np.exp(-B / (rel * SR))
    for i, s in enumerate(mb):
        y = a * y + (1 - a) * s if s > y else r * y + (1 - r) * s
        eb[i] = y
    e[:len(eb) * B] = np.repeat(eb, B); e[len(eb) * B:] = eb[-1]
    return e

def limiteur(x, plafond_db=-1.4, rel=0.09, B=32):
    """limiteur à anticipation sur la crête vraie (suréchantillonnage x4), sans gain de compensation"""
    c = 10 ** (plafond_db / 20); n = len(x)
    pk = np.abs(signal.resample_poly(x, 4, 1, axis=0)).max(axis=1)[:n * 4].reshape(n, 4).max(axis=1)
    g = np.minimum(1, c / np.maximum(pk, 1e-9))
    nb = (n + B - 1) // B; gp = np.pad(g, (0, nb * B - n), constant_values=1).reshape(nb, B).min(axis=1)
    gp = np.minimum(gp, np.minimum(np.r_[gp[1:], 1], np.r_[gp[2:], 1, 1]))       # anticipation de 2 blocs
    r = np.exp(-B / (rel * SR)); y = 1.0; out = np.empty(nb)
    for i, v in enumerate(gp):
        y = min(v, 1 - (1 - y) * r); out[i] = y
    gs = np.repeat(out, B)[:n]
    k = np.ones(B) / B; gs = np.minimum(gs, np.convolve(gs, k, mode='same'))
    return x * gs[:, None]

def main():
    voix = lit('voix_bd.wav')[:N]
    voix = np.pad(voix, ((0, N - len(voix)), (0, 0)))
    mus = lit('musique_bd.wav')
    dec = int(round(0.085 * SR))
    m = np.zeros((N, 2)); seg = mus[:N - dec]; m[dec:dec + len(seg)] = seg
    # musique : on lui creuse une place pour la voix (médium), un peu d'air, de la colle
    m = Pedalboard([HighpassFilter(40), PeakFilter(2500, -2.5, 0.8), PeakFilter(450, -1.0, 0.9),
                    HighShelfFilter(10000, 1.5, 0.7), Compressor(-22, 1.8, 15, 180)])(m.T.astype(np.float32), SR).T.astype(float)
    # niveau de base de la musique (avant ducking)
    meter = pyln.Meter(SR)
    m *= 10 ** ((-22.5 - meter.integrated_loudness(m)) / 20)   # ép. 12 : musique 2 dB plus bas
    # ducking sous la voix : jusqu'à -11 dB quand la voix parle
    e = enveloppe_voix(voix)
    seuil = 10 ** (-40 / 20)
    k = np.clip(np.log10(np.maximum(e, 1e-6) / seuil) / 0.9, 0, 1)
    g = 10 ** (-11.0 * k / 20)   # ép. 15 à 19 : la voix passe nettement devant
    g = signal.sosfiltfilt(signal.butter(1, 6, 'low', fs=SR, output='sos'), g)
    m *= g[:, None]
    tt = np.arange(N) / SR; creux = np.clip((tt - TL['tr5']) / 0.25, 0, 1) * np.clip((TL['tr6'] + 0.1 - tt) / 0.2, 0, 1)
    m *= (1 - 0.72 * creux)[:, None]   # chez « toi » : la musique s'éteint presque
    # fin : fondu très court, l'image ne passe pas au noir (la vidéo reboucle)
    t = np.arange(N) / SR
    m *= np.clip(1 - (t - (TL['END'] - 0.25)) / 0.24, 0, 1)[:, None]
    # bruitages : un peu de pièce pour les asseoir, sans noyer
    bruitages()
    fx = np.stack([L, R], axis=1)
    fx = Pedalboard([HighpassFilter(35), Reverb(room_size=0.22, damping=0.6, wet_level=0.12, dry_level=0.9, width=0.9)])(fx.T.astype(np.float32), SR).T.astype(float)
    fx *= np.clip(1 - (t - (TL['END'] - 0.25)) / 0.24, 0, 1)[:, None]
    # les deux mots qui comptent (« clients » et le mot clé à commenter) : musique et bruitages s'effacent dessous
    cle = np.zeros(N)
    for a, b in [(TL['clients'] - 0.30, TL['clientsF']), (TL['commente'] - 0.05, TL['motcleF'])]:
        cle = np.maximum(cle, np.clip((t - a + 0.12) / 0.12, 0, 1) * np.clip((b + 0.10 - t) / 0.10, 0, 1))
    kf = signal.sosfiltfilt(signal.butter(1, 6, 'low', fs=SR, output='sos'), k); fx *= 10 ** (-5.0 * kf / 20)[:, None]   # bruitages : 5 dB de moins quand la voix parle
    m *= 10 ** (-7 * cle / 20)[:, None]; fx *= 10 ** (-7 * cle / 20)[:, None]
    mix = voix + m + fx
    # master : légère colle, limiteur, normalisation, contrôle de la crête vraie
    # master sans égaliseur ni compresseur (voix neutre, 12/12) : seulement le limiteur de crête ci dessous
    brut = mix.copy(); gain = -14.5 - meter.integrated_loudness(mix)
    for _ in range(6):
        mix = limiteur(brut * 10 ** (gain / 20))
        tp = 20 * np.log10(np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max())
        lu = meter.integrated_loudness(mix)
        if abs(lu + 14.5) < 0.1: break
        gain += -14.5 - lu
    sf.write(AUDIO / 'son_bd.wav', mix.astype(np.float32), SR, subtype='PCM_24')
    print(f'son_bd.wav : {lu:.1f} LUFS, crête vraie {tp:.1f} dBTP, {N / SR:.2f} s')
    # tiges pour contrôle
    sf.write(AUDIO / 'stem_musique.wav', m.astype(np.float32), SR, subtype='PCM_16')
    sf.write(AUDIO / 'stem_bruitages.wav', fx.astype(np.float32), SR, subtype='PCM_16')


if __name__ == '__main__':
    main()
