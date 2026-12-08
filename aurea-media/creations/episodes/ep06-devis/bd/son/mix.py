"""Mixage final de l'épisode BD : voix + musique + bruitages BD.

Entrées (dans bd/audio/, non versionnées) :
  voix_bd.wav     voix d'Alexandre replacée et adoucie (son/voix.py)
  musique_bd.wav  musique originale (son/musique.py)
Sortie :
  son_bd.wav      master stéréo 48 kHz, ~ -14,5 LUFS, crête vraie < -1 dBTP

Les bruitages sont tous synthétisés ici (aucun échantillon externe) et calés sur les
temps du film (bd.html, bd_fx.js). nt() convertit un temps du dessin animé d'origine
en temps du film BD, comme dans bd_panels.js.

Lancer avec un Python qui a numpy, scipy, soundfile, pyloudnorm et pedalboard :
  python son/mix.py
"""
from pathlib import Path
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal
from pedalboard import Pedalboard, Compressor, PeakFilter, HighShelfFilter, LowShelfFilter, HighpassFilter, Reverb

ICI = Path(__file__).resolve().parent.parent
AUDIO = ICI / 'audio'
SR = 48000
DUREE = 36.493
N = int(round(DUREE * SR))
rng = np.random.default_rng(6)

CUTS = [3.40, 8.76, 10.36, 13.15, 16.85, 19.88, 23.70, 26.75]
NB = [2, 1, 2, 2, 1, 2, 2, 2]
P = 0.49923
def nt(o): return o + sum(n * P for c, n in zip(CUTS, NB) if o >= c)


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


def bruitages():
    # --- accroche : la goutte tombe, éclabousse, coup de fouet vers la cuisine
    place(goutte(650, 1900, 0.16), 0.06, -9, 0.15)
    place(eclaboussure(0.4), 0.10, -14, 0.15)
    place(coup_sourd(110, 45, 0.5, 0.2), 0.10, -12)
    place(whoosh(0.55, 220, 3400, 0.6), 0.38, -13, -0.2)
    place(coup_sourd(90, 40, 0.4, 0.15), 0.92, -16)
    # gouttes de la fuite (PLIC !)
    place(goutte(600, 1750, 0.15), 2.54, -12, 0.35)
    place(eclaboussure(0.25), 2.56, -22, 0.35)
    place(goutte(720, 2000, 0.13), 3.30, -14, 0.45)
    # --- coup de fouet vers le téléphone
    place_balade(whoosh(0.55, 260, 3600, 0.55), 3.52, -12, -0.5, 0.5)
    place(coup_sourd(100, 45, 0.35, 0.3), 4.07, -17)
    # TAP, FERMÉ !
    place(tap(), nt(6.25), -15, 0.4)
    place(tampon(), nt(6.32), -13, 0.1)
    # Formulaire / Devis barrés
    place(bwomp(), nt(7.68), -22, -0.2)
    place(pop(700, 0.08), nt(7.62), -23, -0.2)
    place(pop(820, 0.08), nt(8.30), -23, 0.3)
    place(tic(2400, 1), nt(8.40), -20, 0.3)
    # PFFF…
    place(pfff(0.9), nt(9.82), -16, 0.2)
    # --- volet de trame vers le matin
    place(chapelet(0.29, 11, 800, 2600), 11.78, -19, -0.3)
    place(whoosh(0.32, 600, 5200, 0.8), 11.76, -20)
    place(chapelet(0.4, 9, 2600, 1000), 12.08, -22, 0.3)
    # VROUM, bulle au téléphone, Marc dépité, Cliente perdue
    place_balade(camion(1.7), nt(12.15) - 0.75, -19, -0.8, 0.8)
    place(pop(950, 0.09), nt(12.02), -22, 0.1)
    place(pop(620, 0.1), nt(12.55), -22, -0.1)
    place(bwomp(), nt(12.86) - 0.02, -22, 0.2)
    # --- coup de fouet vers Gaspard
    place_balade(whoosh(0.5, 240, 3400, 0.55), 15.56, -12, -0.5, 0.5)
    place(coup_sourd(100, 45, 0.35, 0.3), 16.05, -17)
    place(pop(780, 0.1), nt(13.42), -21)                       # La solution ?
    place(boing(160, 430, 0.5), nt(13.3) + 0.47, -17, 0.25)     # HOP !
    place(coup_sourd(120, 50, 0.4, 0.4), nt(13.3) + 0.52, -18, 0.25)
    place(scintille(6, 0.5, 2600, 5200, 3), nt(13.3) + 0.56, -24, 0.3)
    place(whoosh(0.35, 500, 4200, 0.5), nt(14.82) - 0.12, -22, 0.4)   # la carte « LA SOLUTION » arrive
    # les trois questions + la photo
    for k, o in enumerate([17.05, 17.85, 18.30, 19.05]):
        place(pop(760 * 2 ** (k * 3 / 12), 0.09), nt(o), -18, -0.3 + 0.15 * k)
        place(tic(3600, 1), nt(o) + 0.33, -27, 0.4)
    place(scintille(5, 0.4, 3000, 6000, 4), nt(19.05) + 0.1, -26, 0.4)
    # --- plongée vers le canapé
    place(whoosh(0.75, 180, 2800, 0.45, 1.3), 24.16, -12)
    place(coup_sourd(95, 42, 0.45, 0.25), 24.86, -16)
    # FIOUUU ! (avion de papier), Demande envoyée
    place(pop(1100, 0.08), nt(20.18), -22, -0.2)
    place_balade(sifflet(1.05, 650, 2300), nt(20.32) - 0.02, -21, -0.4, 0.6)
    # chronomètre : 30 s
    for k in range(6): place(tic(3000 if k % 2 == 0 else 2500, 1), nt(21.78) + 0.18 + k * 0.17, -24, 0.2)
    place(cloche((2637,), 0.5, 0.1), nt(21.78) + 1.25, -27, 0.2)
    # AAAH… soulagement
    place(scintille(8, 0.8, 2200, 5000, 7), nt(22.95), -24, 0)
    # --- coup de fouet vers Marc le matin
    place_balade(whoosh(0.45, 260, 3600, 0.55), 28.62, -12, -0.5, 0.5)
    place(coup_sourd(100, 45, 0.35, 0.3), 29.03, -17)
    # DING ! notification, Bonjour Sophie, En premier
    place(cloche((1318.5, 1975.5), 1.1, 0.12), nt(24.62), -18, 0.5)
    place(tap() * 0.6, nt(24.55), -26, 0.35)
    place(pop(900, 0.09), nt(26.0), -22, -0.1)
    place(scintille(9, 0.8, 2600, 5600, 9), nt(26.22) + 0.02, -21, 0.3)
    place(cloche((1760, 2217.5, 2637), 0.9, 0.07), nt(26.24), -22, 0.3)
    # --- tirage arrière vers la planche entière
    place(montee(1.25, 180, 2600), 32.72, -15)
    place(scintille(10, 0.9, 2400, 5600, 12), 33.45, -25)
    # --- générique : POP ! Gaspard, Toi aussi ?, bouton
    place(gros_pop(), 34.04, -9)
    place(scintille(10, 0.9, 2400, 5800, 21), 34.7, -24)
    place(pop(820, 0.1), 34.72, -20, -0.2)
    place(whoosh(0.3, 600, 5000, 0.5), 34.86, -21)
    place(pop(1050, 0.09), 35.0, -19)
    place(scintille(7, 0.55, 3200, 6400, 31), 35.45, -23, 0.1)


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
    m *= 10 ** ((-20.5 - meter.integrated_loudness(m)) / 20)
    # ducking sous la voix : jusqu'à -8 dB quand la voix parle
    e = enveloppe_voix(voix)
    seuil = 10 ** (-40 / 20)
    k = np.clip(np.log10(np.maximum(e, 1e-6) / seuil) / 0.9, 0, 1)
    g = 10 ** (-8.0 * k / 20)
    g = signal.sosfiltfilt(signal.butter(1, 6, 'low', fs=SR, output='sos'), g)
    m *= g[:, None]
    # fin : fondu de la musique avec le fondu au noir de l'image
    t = np.arange(N) / SR
    m *= np.clip(1 - (t - 36.05) / 0.44, 0, 1)[:, None]
    # bruitages : un peu de pièce pour les asseoir, sans noyer
    bruitages()
    fx = np.stack([L, R], axis=1)
    fx = Pedalboard([HighpassFilter(35), Reverb(room_size=0.22, damping=0.6, wet_level=0.12, dry_level=0.9, width=0.9)])(fx.T.astype(np.float32), SR).T.astype(float)
    fx *= np.clip(1 - (t - 36.15) / 0.34, 0, 1)[:, None]
    mix = voix + m + fx
    # master : légère colle, limiteur, normalisation, contrôle de la crête vraie
    mix = Pedalboard([LowShelfFilter(90, 0.5, 0.7), Compressor(-18, 1.6, 20, 200)])(mix.T.astype(np.float32), SR).T.astype(float)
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
