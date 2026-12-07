"""V4 (style de la référence, gros plans du téléphone et écran partagé) · Bande son de l'épisode 6 « Sophie ne peut pas appeler à 22 h » (48 kHz stéréo) : musique originale + bruitages + voix.

Musique à 120 BPM : la nuit en la mineur, feutrée (marimba grave, pad, tic-tac de l'horloge), qui se tait quand la page se ferme ;
« La solution ? » relance le groove en do majeur, une couche par question ; résolution lumineuse quand Marc rappelle Sophie.
Bruitages calés sur les mêmes repères que cartoon/scenes.js (gouttes, clics, tampons, avion en papier, notification, sonnerie).
V4.3 : accroche choc (le siphon cède, 22:00 claque), fouettés entre les plans et mots qui claquent sur la voix.
Usage : python3 v3/son4.py  (lit calage.json et voix-mix.wav)  →  son-v4.wav
Même musique que la V2 ; bruitages refaits pour les autocollants qui surgissent et les coupes franches (plus de générique ni de déchirures).
"""
import json, wave
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent.parent   # lit calage.json et voix-mix.wav dans ep06-devis/
SR = 48000
CAL = json.loads((ICI / "calage.json").read_text())
PH = CAL["phrases"]; DUREE = CAL["duree"]; N = int(DUREE * SR)
rng = np.random.default_rng(2026)
P = lambda i: PH[i]["debut"]; F = lambda i: PH[i]["fin"]
def Mo(i, k): m = PH[i]["mots"]; return m[min(k, len(m) - 1)]["debut"]
ML, MR, SL, SR_ = (np.zeros(N) for _ in range(4))
def ajoute(sig, debut, g=1., pan=0., mus=False):
    L, R = (ML, MR) if mus else (SL, SR_)
    i = int(debut * SR)
    if i >= N or i + len(sig) <= 0: return
    if i < 0: sig = sig[-i:]; i = 0
    sig = sig[:N - i] * g
    L[i:i + len(sig)] += sig * np.sqrt(.5 * (1 - pan)); R[i:i + len(sig)] += sig * np.sqrt(.5 * (1 + pan))

def X(d): return np.arange(int(d * SR)) / SR
def env(n, a=.004, r=.15, c=4.):
    x = np.arange(n) / SR; a = max(a, .002)
    return np.minimum(1, x / a) * np.exp(-c * np.maximum(0, x - a) / max(r, 1e-4))
def bruit(d): return rng.standard_normal(int(d * SR))
def pb(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
def bp(x, fc, q=2.):
    w0 = 2 * np.pi * fc / SR; al = np.sin(w0) / (2 * q); b0, b2, a0, a1, a2 = al, -al, 1 + al, -2 * np.cos(w0), 1 - al
    y = np.zeros_like(x); x1 = x2 = y1 = y2 = 0.
    for i in range(len(x)):
        y0 = (b0 * x[i] + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2, x1, y2, y1 = x1, x[i], y1, y0; y[i] = y0
    return y
NOTE = lambda n: 440 * 2 ** ((n - 69) / 12)
def osc(f, d, forme='sin'):
    x = X(d); ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, x.shape)) / SR if np.ndim(f) else 2 * np.pi * f * x
    if forme == 'sin': return np.sin(ph)
    if forme == 'tri': return 2 / np.pi * np.arcsin(np.sin(ph))
    if forme == 'car': return np.tanh(3 * np.sin(ph))
    return np.sin(ph)

# ---------------- Instruments ----------------
def pizz(n, g=1.):
    d = .32; x = X(d); f = NOTE(n)
    s = sum(np.sin(2 * np.pi * f * k * x) * np.exp(-x * (14 + 6 * k)) / k for k in range(1, 6))
    return s * env(len(x), .002, .2, 3) * g
def marimba(n, g=1.):
    d = .5; x = X(d); f = NOTE(n)
    return (np.sin(2 * np.pi * f * x) * np.exp(-x * 9) + .35 * np.sin(2 * np.pi * f * 4 * x) * np.exp(-x * 30)) * env(len(x), .001, .4, 2) * g
def tuba(n, d, g=1.):
    x = X(d); f = NOTE(n)
    s = osc(f, d, 'car') + .4 * np.sin(4 * np.pi * f * x)
    return pb(s, 700) * np.minimum(1, x / .015) * np.exp(-x * 3.5) * np.minimum(1, (d - x) / .03) * g
def bloc(g=1., f=1200):
    x = X(.08); return np.sin(2 * np.pi * f * x) * np.exp(-x * 60) * g
def caisse(g=1.):
    b = bp(bruit(.18), 2200, .7); x = X(.18)
    return (b * np.exp(-x * 25) + .5 * np.sin(2 * np.pi * 190 * x) * np.exp(-x * 30)) * g
def claque(g=1.):
    b = bp(bruit(.2), 1600, 1.1); e = np.zeros(len(b))
    for o in (0, .01, .02): e[int(o * SR):] += env(len(b) - int(o * SR), .001, .03 if o < .02 else .12)
    return b * e * g
def grosse(g=1.):
    x = X(.3); f = 55 + 80 * np.exp(-x * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 10) * g
def charley(g=1.):
    b = np.diff(bruit(.05), prepend=0); return b * env(len(b), .001, .02) * .3 * g
def siffle(n, d, g=1.):
    x = X(d); f = NOTE(n) * (1 + .012 * np.sin(2 * np.pi * 6 * x) * np.minimum(1, x / .15))
    return (osc(f, d) + .05 * bp(bruit(d), NOTE(n) * 2, 4)) * np.minimum(1, x / .03) * np.minimum(1, (d - x) / .06) * g
def glock(n, g=1.):
    x = X(1.); f = NOTE(n)
    return (np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x * 6)) * np.exp(-x * 3.5) * env(len(x), .001, 1, 1) * g

# ---------------- Bruitages ----------------
def somme(*sigs):
    n = max(len(x) for x in sigs); out = np.zeros(n)
    for x in sigs: out[:len(x)] += x
    return out
def pop(f=900, g=1.):
    x = X(.1); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.8 * np.exp(-x * 60))) / SR) * env(len(x), .001, .05) * g
def boing(f0=180, g=1., d=.45):
    x = X(d); f = f0 * (1 + .9 * np.exp(-x * 7)) * (1 + .12 * np.sin(2 * np.pi * 18 * x) * np.exp(-x * 4))
    return osc(f, d, 'tri') * np.exp(-x * 5) * g
def whoosh(d=.4, f0=300, f1=3000, g=1.):
    b = bruit(d); n = len(b); y = np.zeros(n); blocs = 14
    for i in range(blocs):
        s, e = i * n // blocs, (i + 1) * n // blocs
        y[s:e] = bp(b[max(0, s - 300):e], f0 * (f1 / f0) ** (i / blocs), .9)[-(e - s):]
    return y * np.sin(np.pi * X(d)[:n] / d) ** 2 * g
def impact(g=1.):
    return somme(grosse(1.2) * g, bp(bruit(.25), 900, .8) * env(int(.25 * SR), .001, .08) * .8 * g)
def splat(g=1.):
    b = pb(bruit(.35), 1500); x = X(.35)
    return b * np.exp(-x * 9) * (1 + np.sin(2 * np.pi * 30 * x)) * g * 2.5
def vibreur(d, g=1.):
    x = X(d); s = np.sign(np.sin(2 * np.pi * 160 * x)) * .5 + np.sin(2 * np.pi * 320 * x) * .3
    return pb(s, 1300) * (.6 + .4 * np.sin(2 * np.pi * 26 * x)) * np.minimum(1, x / .01) * np.minimum(1, (d - x) / .02) * g
def sonnette(d=.5, g=1.):
    x = X(d); s = (np.sin(2 * np.pi * 2350 * x) + .6 * np.sin(2 * np.pi * 3100 * x)) * (np.sin(2 * np.pi * 22 * x) > 0)
    return s * np.minimum(1, (d - x) / .05) * g
def toc(g=1.):
    b = bloc(.3 * g, 400); b[:int(.06 * SR)] += bp(bruit(.06), 600, 3) * env(int(.06 * SR), .001, .02) * 3 * g; return b
def trombone_triste(g=1.):
    s = np.zeros(0)
    for n, d in [(63, .32), (62, .32), (61, .32), (60, .9)]:
        x = X(d); f = NOTE(n - 12) * (1 + (.04 * np.sin(2 * np.pi * 6 * x) if d > .5 else 0))
        s = np.concatenate([s, pb(osc(f, d, 'car') + .5 * osc(f * 2, d, 'car'), 1200) * np.minimum(1, x / .03) * np.minimum(1, (d - x) / .08)])
    return s * g
def glissando(d=.8, g=1.):
    s = np.zeros(int(d * SR)); notes_ = [60, 64, 67, 72, 76, 79, 84, 88]
    for k, n in enumerate(notes_):
        p = glock(n, .5); i = int(k * d / len(notes_) * SR); s[i:i + len(p)] += p[:len(s) - i]
    return s * g
def carillon(notes_, g=1.):
    s = np.zeros(int(1.4 * SR))
    for k, n in enumerate(notes_):
        p = glock(n); i = int(k * .08 * SR); s[i:i + len(p)] += p[:len(s) - i]
    return s * g
def scratch(g=1.):
    x = X(.35); f = 700 * (1 + .9 * np.sin(2 * np.pi * 7 * x))
    return (osc(f, .35) * .4 + bp(bruit(.35), 1600, 1.5)) * env(len(x), .003, .25, 3) * g
def battement_ailes(d=.8, g=1.):
    x = X(d); return bp(bruit(d), 700, 1.2) * (np.sin(2 * np.pi * 14 * x) > .3) * np.exp(-x * 2) * g * 1.5
def tic(g=1.): return bp(bruit(.04), 2600, 3) * env(int(.04 * SR), .002, .012) * 2 * g
def page(g=1.): return whoosh(.18, 2000, 5000, .5) * g
def clic(g=1.): return bp(bruit(.04), 2200, 3) * env(int(.04 * SR), .002, .01) * 3 * g
def tinte(g=1.):
    x = X(.6); return (np.sin(2 * np.pi * 2900 * x) + .5 * np.sin(2 * np.pi * 4200 * x)) * np.exp(-x * 9) * g




def w(i, k): return Mo(f"l{i:02d}", k)
v = lambda i: P(f"l{i:02d}"); e = lambda i: F(f"l{i:02d}")
# repères identiques à cartoon/scenes.js
T = dict(h22=w(0, 0) - .1, fuite=w(0, 6) - .1, cTel=w(1, 0) - .15, grise=w(1, 6) - .05, tap=w(1, 10) - .12,
         scroll=[w(2, 0) - .4, w(2, 0) + .1], pasForm=w(2, 1), pasDevis=w(2, 4), ferme=[w(2, 7), w(2, 7) + .55],
         cRetour=w(2, 9) + .3, cMatin=v(3) - .3, appel=v(3) + .05, express=w(3, 5) - .1, perdue=e(3) + .15,
         cGa=v(4) - .2, gaPop=v(4) - .1, telIn=w(4, 3) - .25, blocs=[w(4, 7) - .05, w(4, 7) + .2, w(4, 8) + .1],
         sel1=w(5, 1) + .05, cp=[w(5, 2) - .05, w(5, 3) - .1], sel3=w(5, 4) + .05, bloc4=w(5, 5) - .1, photo=w(5, 7) - .05,
         cSalon=v(6) - .25, envoi=w(6, 1) + .05, chrono=w(6, 5) - .05, canape=w(6, 7) - .1,
         cRue=v(7) - .3, notif=v(7) - .1, oreille=w(7, 4) - .3, split=w(7, 4) - .05, premier=w(7, 5) - .05)
T["cFin"] = e(7) + .5
T["plics"] = [x for x in np.arange(.35, T["cMatin"] + 6, .82)]
T["QT"] = [T["h22"], T["grise"], T["pasForm"], T["pasDevis"], T["express"], w(4, 0) - .1, w(5, 0) - .1, w(5, 2) - .1, w(5, 3) - .1, T["bloc4"], T["premier"]]

# ================= MUSIQUE =================
B = .5   # 120 BPM
def pad(notes, d, g=1.):
    x = X(d); s = sum(np.sin(2 * np.pi * NOTE(n) * x * (1 + dt)) for n in notes for dt in (-.003, .003))
    return pb(s, 2200) * np.minimum(1, x / .35) * np.minimum(1, (d - x) / .5) * .06 * g
def kick(g=1.):
    x = X(.3); f = 50 + 70 * np.exp(-x * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 9) * .9 * g
def basse(n, d, g=1.):
    x = X(d); f = NOTE(n); return (np.sin(2 * np.pi * f * x) + .25 * np.sin(4 * np.pi * f * x)) * env(len(x), .005, d * .8, 2) * .5 * g
# A. la nuit (la mineur), feutrée ; se tait quand la page se ferme, reprend doucement le matin
def nuit(debut, fin, gain=1.):
    accA = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]]; x0, m = debut, 0
    while x0 < fin:
        a = accA[m % 4]; ajoute(pad(a, min(4 * B, fin - x0) + .2, .8 * gain), x0, mus=True); ajoute(basse(a[0] - 12, min(1.6, fin - x0 + .1), .5 * gain), x0, mus=True)
        for k, n in enumerate([a[0], a[2], a[1] + 12, a[2]]):
            if x0 + k * B < fin: ajoute(marimba(n, .26 * gain), x0 + k * B, pan=-.25 + .17 * k, mus=True)
        for k in range(8):
            if x0 + k * B / 2 < fin: ajoute(tic(.22 if k % 2 else .32), x0 + k * B / 2, pan=.3, mus=True)
        x0 += 4 * B; m += 1
nuit(.9, T["ferme"][1])   # V4.3 : la musique démarre avec le fouetté qui sort de l'accroche
nuit(T["cMatin"] + .1, T["cGa"] - .3, .7)
nouveau = T["gaPop"]
for k in range(6):
    tk = nouveau - .42 + .42 * (1 - (1 - k / 6) ** 1.6); ajoute(caisse(.15 + .3 * k / 6), tk, pan=-.1, mus=True)
ajoute(whoosh(.45, 300, 6000, .35), nouveau - .45, mus=True)
ajoute(impact(.7), nouveau, mus=True); ajoute(bp(bruit(1.2), 6000, .6) * np.exp(-X(1.2) * 3) * .35, nouveau, mus=True)
# B. la solution (do majeur) : le groove se construit, une couche par question
fin_mus = T["cFin"] + 4.5
accB = [[60, 64, 67], [57, 60, 64], [53, 57, 60, 65], [55, 59, 62, 67]]
mel = [76, 79, 81, 79, 76, 74, 72, 74]
x0, m = nouveau, 0
while x0 < fin_mus:
    a = accB[m % 4]; couches = 1 + (x0 >= T["sel1"] - .5) + (x0 >= T["sel3"] - .5) + (x0 >= T["cSalon"] - .5)
    ajoute(pad(a, 4 * B + .4, 1.), x0, mus=True)
    for k in range(4):
        t = x0 + k * B
        ajoute(kick(.75), t, mus=True); ajoute(basse(a[0] - 12 if k % 2 == 0 else a[0] - 5, .45, .7), t, mus=True)
        if couches >= 2: ajoute(charley(.45), t + B / 2, pan=.35, mus=True)
        if couches >= 3 and k % 2: ajoute(claque(.35), t, pan=-.1, mus=True)
        if couches >= 4: ajoute(charley(.3), t + B / 4, pan=.4, mus=True); ajoute(charley(.3), t + 3 * B / 4, pan=.4, mus=True)
    for k in range(8): ajoute(marimba(a[k % len(a)] + 12 if k % 2 else mel[(m * 2 + k) % 8], .3), x0 + k * B / 2, pan=-.3 + .08 * k, mus=True)
    x0 += 4 * B; m += 1
# C. résolution quand Marc rappelle
ajoute(carillon([84, 88, 91, 96], .45), T["premier"], mus=True)
ajoute(pad([60, 64, 67, 72], 3.2, 1.3), T["cFin"], mus=True)
for k, n in enumerate([72, 76, 79, 84]): ajoute(marimba(n, .45), T["cFin"] + .25 + k * .09, mus=True)
def criquet(d=1.2, g=1.):
    x = X(d); s = np.sin(2 * np.pi * 4300 * x) * (np.sin(2 * np.pi * 38 * x) > .2) * (np.sin(2 * np.pi * 2.2 * x) > -.2)
    return s * np.minimum(1, x / .05) * np.minimum(1, (d - x) / .1) * .25 * g
def mouche_son(d=2., g=1.):
    x = X(d); f = 220 + 25 * np.sin(2 * np.pi * 1.3 * x); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .3
    return pb(s, 900) * (.6 + .4 * np.sin(2 * np.pi * .9 * x)) * np.minimum(1, x / .1) * np.minimum(1, (d - x) / .2) * g
def tampon_son(g=1.): return somme(grosse(1.1 * g), bp(bruit(.12), 500, .8) * env(int(.12 * SR), .002, .05) * 1.2 * g)
def sonnerie(d=1.6, g=1.):
    x = X(d); s = (np.sin(2 * np.pi * 1320 * x) + .6 * np.sin(2 * np.pi * 1760 * x)) * (np.sin(2 * np.pi * 16 * x) > 0) * ((x % .8) < .5)
    return s * np.minimum(1, x / .02) * np.minimum(1, (d - x) / .05) * .25 * g
def bip_four(g=1.):
    x = X(.12); return np.sin(2 * np.pi * 2200 * x) * np.minimum(1, (0.12 - x) / .01) * .5 * g
def jet_eau(d, g=1.):
    b = bp(bruit(d), 2600, .5) + .5 * bp(bruit(d), 900, .7); x = X(d)
    return b * (.8 + .2 * np.sin(2 * np.pi * 7 * x)) * np.minimum(1, x / .05) * np.minimum(1, (d - x) / .2) * g
def bulles(d, g=1.):
    s = np.zeros(int(d * SR))
    for i in range(int(d * 9)):
        p = pop(300 + rng.random() * 500, .25); a = int(rng.random() * (len(s) - len(p))); s[a:a + len(p)] += p
    return s * g
def erreur(g=1.):
    x = X(.22); return pb(np.sign(np.sin(2 * np.pi * 140 * x)), 1500) * env(len(x), .003, .2, 2) * .5 * g
def notif(g=1.): return carillon([88, 93], .35 * g)


def plic(g=1.):
    x = X(.18); f = 1400 * (1 + 1.2 * np.exp(-x * 40))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 28) + .3 * bp(bruit(.18), 2500, 2) * np.exp(-x * 40)) * g
def frigo(d, g=1.):
    x = X(d); return pb(np.sin(2 * np.pi * 50 * x) + .5 * np.sin(2 * np.pi * 100 * x) + .2 * bruit(d), 400) * np.minimum(1, x / .3) * np.minimum(1, (d - x) / .3) * g
def oiseau(g=1.):
    x = X(.22); f = 3200 + 1400 * np.sin(2 * np.pi * 9 * x); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / .22) ** 2 * g
def obturateur(g=1.): return somme(clic(.8 * g), np.pad(clic(.6 * g), (int(.07 * SR), 0)), bp(bruit(.12), 3000, 1) * env(int(.12 * SR), .002, .04) * .6 * g)
def frappe(g=1.): return bp(bruit(.03), 3500, 2) * env(int(.03 * SR), .001, .008) * 2 * g

# ================= BRUITAGES V4 : autocollants, gros plans du téléphone, écran partagé =================
T["solution"] = w(4, 0) - .1
def bloop(f=700, g=1.):
    # un autocollant surgit : petite bulle qui monte, plus un tic de carton
    x = X(.16); s_ = np.sin(2 * np.pi * np.cumsum(f * (.65 + .9 * (1 - np.exp(-x * 40)))) / SR) * env(len(x), .002, .07)
    return somme(s_ * .8 * g, clic(.22 * g))
def st(t, x=540, f=700, g=1.): ajoute(bloop(f, g), t, pan=(x - 540) / 1080)
def scintille(t, g=1.): ajoute(carillon([96, 100, 103], .22 * g), t, pan=.1)
def tictac_rapide(d, g=1.):
    s_ = np.zeros(int(d * SR)); t_ = 0.
    while t_ < d - .05:
        p = tic(.55 * g); i = int(t_ * SR); s_[i:i + len(p)] += p[:len(s_) - i]; t_ += .13 - .09 * (t_ / d)
    return s_
# la nuit : frigo, criquets, et les gouttes (on ne les entend fort que dans la cuisine, à peine depuis le salon)
ajoute(frigo(T["cMatin"], .12), 0., pan=.4)
for k in range(int(T["cMatin"] / 1.5)): ajoute(criquet(1.2, .5), .2 + k * 1.5, pan=-.5)
for p in T["plics"]:
    if p + .32 < T["cTel"]: ajoute(plic(.55), p + .32, pan=.1)
    elif p + .32 < T["cRetour"]: ajoute(plic(.16), p + .32, pan=-.3)
st(1.14, 640, 820); ajoute(tic(.6), 1.19, pan=.4)   # l'horloge de l'accroche se pose dans la cuisine
ajoute(whoosh(.4, 400, 2500, .35), T["fuite"]); ajoute(splat(.3), T["fuite"] + .3)
st(T["fuite"] + .05, 470, 620); st(T["fuite"] + .1, 360, 760); st(T["fuite"] + .15, 690, 680); st(T["fuite"] + .25, 90, 880, .8)
# le salon : la page, l'appel impossible, le formulaire et le devis absents
ajoute(whoosh(.32, 250, 1400, .3), T["cTel"] - .08)   # coupe sur le gros plan : le téléphone monte vers nous
ajoute(erreur(.45), T["grise"] + .05); st(T["grise"], 860, 600)
ajoute(clic(.7), T["tap"]); ajoute(vibreur(.8, .22), T["tap"]); ajoute(erreur(.6), T["tap"] + .08); st(T["tap"] + .05, 190, 560)
ajoute(whoosh(T["scroll"][1] - T["scroll"][0] + .1, 1600, 500, .22), T["scroll"][0] - .05, pan=.15)   # le pouce fait défiler la page
st(T["pasForm"], 520, 640); ajoute(erreur(.35), T["pasForm"] + .05)
st(T["pasDevis"], 720, 600); ajoute(erreur(.35), T["pasDevis"] + .05)
fe = T["ferme"][0]
ajoute(whoosh(.3, 1800, 500, .4), fe); ajoute(toc(.5), fe + .26)
for i in range(5): ajoute(whoosh(.16, 2800, 900, .18), fe + .1 + i * .03, pan=-.4 + .2 * i)
scintille(fe + .05, .8); ajoute(trombone_triste(.22), T["ferme"][1] + .05)
# l'horloge file jusqu'au matin
d_h = T["cMatin"] - T["cRetour"]
ajoute(whoosh(d_h + .1, 300, 2600, .45), T["cRetour"] - .05); ajoute(tictac_rapide(d_h, .9), T["cRetour"], pan=.2)
ajoute(glock(91, .35), T["cMatin"] - .05)
# le matin : oiseaux, l'appel, la camionnette, la cliente perdue
for k in range(8): ajoute(oiseau(.12 + .06 * (k % 3)), T["cMatin"] + .15 + k * .37 + .1 * (k % 2), pan=-.4 + .1 * k)
ajoute(clic(.5), T["appel"] - .2); ajoute(sonnerie(1.1, .6), T["appel"] - .1, pan=.2); st(T["appel"] + .1, 400, 760)
ajoute(whoosh(.9, 300, 1200, .35), T["express"] - .2); st(T["express"], 720, 680); ajoute(bloc(.25, 700), T["express"] + .8)
st(T["perdue"], 760, 520); ajoute(erreur(.4), T["perdue"] + .05); st(T["perdue"] + .12, 600, 380); ajoute(boing(120, .25, .5), T["perdue"] + .15)
# Gaspard et la demande de devis
ajoute(pop(950, .5), T["gaPop"]); ajoute(boing(220, .35, .4), T["gaPop"] + .05); scintille(T["gaPop"] + .05)
st(T["gaPop"] + .1, 230, 900, .6); st(T["gaPop"] + .2, 860, 1000, .6)
st(T["solution"], 760, 700); ajoute(carillon([84, 91], .3), T["solution"] + .05)
ajoute(whoosh(.35, 400, 3000, .3), T["telIn"] - .05, pan=.25); st(T["telIn"], 760, 560, .9)   # le téléphone du formulaire surgit
for k, t in enumerate(T["blocs"]): st(t, 760, 640 + 80 * k); ajoute(clic(.35), t, pan=.2)
ajoute(clic(.8), T["sel1"]); ajoute(tinte(.25), T["sel1"] + .05); scintille(T["sel1"] + .1, .6)
n_fr = 13; [ajoute(frappe(.5), T["cp"][0] + (T["cp"][1] - T["cp"][0]) * k / n_fr, pan=.25) for k in range(n_fr)]
ajoute(tinte(.25), T["cp"][1]); scintille(T["cp"][1] + .05, .6)
ajoute(clic(.8), T["sel3"]); ajoute(tinte(.25), T["sel3"] + .05); scintille(T["sel3"] + .1, .6)
st(T["bloc4"], 250, 720); ajoute(obturateur(.9), T["photo"] - .02)
# le salon : envoi, confirmation, le thé
ajoute(clic(.7), T["envoi"] - .05); ajoute(whoosh(.9, 800, 5000, .45), T["envoi"]); scintille(T["envoi"], .7)
ajoute(notif(1.), T["envoi"] + .25); st(T["envoi"] + .25, 560, 660)
st(T["chrono"], 860, 900); ajoute(tictac_rapide(.6, .6), T["chrono"] + .05, pan=.4)
st(T["canape"] + .4, 820, 840, .7); st(T["canape"] + .55, 300, 980, .6)
# l'atelier : notification, vibreur, Marc rappelle
for k in range(5): ajoute(oiseau(.1), T["cRue"] + .2 + k * .45, pan=.4 - .15 * k)
ajoute(notif(1.1), T["notif"] + .05); ajoute(vibreur(.8, .2), T["notif"]); st(T["notif"] + .05, 600, 640)
ajoute(sonnerie(.9, .5), T["oreille"] + .05, pan=.3); st(T["oreille"] + .1, 760, 760)
# écran partagé : Marc à gauche, Sophie à droite, les deux bulles, le premier qui répond
ajoute(whoosh(.3, 2500, 600, .35), T["split"] - .1); ajoute(toc(.35), T["split"] + .05)
st(T["split"] + .2, 270, 760); st(T["split"] + .65, 810, 900)
st(T["premier"], 548, 800); scintille(T["premier"] + .05)
# fin : Gaspard, pluie d'autocollants, appel à commenter
ajoute(impact(.35), T["cFin"]); scintille(T["cFin"] + .1)
for dt, x, f in [(.1, 210, 760), (.2, 170, 980), (.25, 880, 820), (.35, 900, 700), (.4, 200, 900), (.45, 820, 1040)]: st(T["cFin"] + dt, x, f, .8)
st(T["cFin"] + .55, 540, 560, 1.2); ajoute(carillon([84, 88], .25), T["cFin"] + .6)


# ================= V4.3 : ACCROCHE CHOC ET EFFETS (repères identiques à effets.js) =================
ACC = dict(fin=.93, eclate=.27, slam22=.45, atterrit=1.14)
def montee(d, f0=300, f1=6000, g=1.):
    # montée de tension : souffle filtré qui grimpe et enfle jusqu'à la coupure
    b = bruit(d); n = len(b); y = np.zeros(n); blocs = 16
    for i in range(blocs):
        s_, e_ = i * n // blocs, (i + 1) * n // blocs
        y[s_:e_] = bp(b[max(0, s_ - 300):e_], f0 * (f1 / f0) ** (i / blocs), 1.2)[-(e_ - s_):]
    x = X(d)[:n]; return y * (x / d) ** 2.2 * np.minimum(1, (d - x) / .01) * g
def grince(d, g=1.):
    # le joint qui force : grincement de plastique sous pression
    x = X(d); f = 170 + 60 * np.sin(2 * np.pi * 3.1 * x) + 40 * np.sin(2 * np.pi * 7.3 * x)
    s_ = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 * (np.sin(2 * np.pi * 23 * x) > -.3)
    return bp(s_ + .3 * bruit(d), 900, 1.5) * np.minimum(1, x / .03) * np.minimum(1, (d - x) / .04) * g
def craque(g=1.):
    b = bruit(.14); x = X(.14)
    return (bp(b, 3200, .7) * np.exp(-x * 60) * 1.6 + bp(b, 700, 1.) * np.exp(-x * 35)) * g
def grondement(d, g=1.):
    x = X(d); return (pb(bruit(d), 110) * 3 + .5 * np.sin(2 * np.pi * 41 * x)) * np.minimum(1, x / .1) * np.minimum(1, (d - x) / .08) * g
def braam(d=1.6, g=1.):
    # gros cuivre grave de bande annonce, brillant à l'attaque puis qui s'assombrit
    x = X(d); s_ = np.zeros(len(x))
    for n, a in [(33, 1.), (45, .8), (52, .5), (57, .35)]:
        f = NOTE(n) * (1 + .004 * np.sin(2 * np.pi * 5 * x)); s_ += a * (2 * ((np.cumsum(f) / SR) % 1) - 1)
    s_ = np.tanh(s_ * 1.4); w_ = np.exp(-x * 3)
    s_ = pb(s_, 650) * (1 - w_) + pb(s_, 2600) * w_
    return s_ * np.minimum(1, x / .015) * np.exp(-x * 1.5) * np.minimum(1, (d - x) / .1) * g
def frappe_mot(g=1.): return somme(kick(.9 * g), claque(.3 * g), grosse(.45 * g))
tB = ACC["eclate"]
# avant que ça cède : grondement, le joint qui grince, sifflement de pression, la tension qui monte
ajoute(grondement(ACC["fin"] + .05, .5), 0.)
ajoute(grince(tB + .02, .5), 0., pan=-.15)
ajoute(bp(bruit(tB), 5200, 3) * np.linspace(.4, 1.2, int(tB * SR)) * .6, 0., pan=-.1)
ajoute(montee(tB, 250, 7000, .8), 0.)
for dt in (.04, .15): ajoute(plic(.5), dt, pan=-.1)
# ça cède : craquement, gros impact, l'eau jaillit et arrose l'objectif
ajoute(craque(1.), tB - .005); ajoute(impact(1.1), tB); ajoute(grosse(1.), tB)
ajoute(jet_eau(ACC["fin"] - tB + .08, 1.) * np.exp(-X(ACC["fin"] - tB + .08) * 1.2), tB, pan=-.05)
ajoute(splat(.5), tB + .02, pan=-.2)
for dt, x in [(.06, 250), (.1, 820), (.13, 690), (.17, 160), (.2, 930), (.24, 420), (.3, 590)]:
    ajoute(splat(.09), tB + dt, pan=(x - 540) / 700); ajoute(plic(.18), tB + dt, pan=(x - 540) / 700)
# 22:00 claque en grand
ajoute(braam(1.5, .55), ACC["slam22"] - .01); ajoute(frappe_mot(.9), ACC["slam22"])
# fouetté vers la cuisine
ajoute(whoosh(.24, 500, 6000, .55), ACC["fin"] - .13)
# transitions : fouettés et traversées de l'image
for c in (T["cRetour"], T["cGa"], T["cSalon"], T["cRue"]): ajoute(whoosh(.22, 400, 5500, .42), c - .11)
for c in (T["cTel"], T["canape"] + .1, T["cFin"]): ajoute(whoosh(.26, 200, 7000, .36), c - .13); ajoute(grosse(.35), c)
# chocs : un coup sourd sous la fuite et sous la notification
ajoute(grosse(.7), T["fuite"]); ajoute(grosse(.5), T["notif"]); ajoute(grosse(.4), T["perdue"])
# mots qui claquent, synchronisés sur la voix
for t0, x in [(T["fuite"] + .02, 760), (T["tap"] + .02, 540), (T["pasForm"], 540), (T["pasDevis"], 540), (T["ferme"][0] + .12, 540), (T["perdue"], 540),
              (T["solution"], 430), (T["blocs"][0] - .05, 270), (T["chrono"], 540), (T["premier"] + .05, 540)]:
    ajoute(frappe_mot(.55), t0, pan=(x - 540) / 1200)

# ================= VOIX ET MIXAGE =================
with wave.open(str(ICI / "voix-mix.wav")) as w:
    sr0 = w.getframerate(); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if w.getnchannels() == 2: v = v.reshape(-1, 2).mean(1)
v = np.pad(v, (0, max(0, N - len(v))))[:N]
vt = np.zeros(N)
if (ICI / "voix-tel.wav").exists():
    with wave.open(str(ICI / "voix-tel.wav")) as w:
        t2 = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2: t2 = t2.reshape(-1, 2).mean(1)
    vt = np.pad(t2, (0, max(0, N - len(t2))))[:N] * .95
# voix déjà traitée par calage.py (chaîne douce anti grésillements, -16 LUFS) : pas de retraitement
blk = SR // 100
e = np.array([np.abs(v[i:i + blk] + vt[i:i + blk]).mean() for i in range(0, N, blk)])
parle = (e > .015).astype(float); lis = np.zeros_like(parle); s = 0.
for i, p in enumerate(parle):   # attaque 60 ms, relâche 350 ms
    s = min(1., s + p / 6) if p else s * np.exp(-1 / 35); lis[i] = s
duck = np.repeat(1 - .8 * lis, blk)[:N]   # musique baissée de 80 % sous la voix
duckS = np.repeat(1 - .45 * lis, blk)[:N]  # bruitages un peu atténués sous la voix
L = ML * .55 * duck + SL * .5 * duckS + v + vt * .92
R = MR * .55 * duck + SR_ * .5 * duckS + v + vt * 1.0
fade = np.minimum(1, (DUREE - np.arange(N) / SR) / .3); L *= fade; R *= fade
c = max(np.abs(L).max(), np.abs(R).max()); L, R = L / c * .89, R / c * .89
with wave.open(str(ICI / "son-v4.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes())
print("son-v4.wav", round(DUREE, 2), "s")
