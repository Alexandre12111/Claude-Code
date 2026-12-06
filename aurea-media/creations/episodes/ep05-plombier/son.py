"""Bande son de l'épisode 5 « Le site du plombier en 30 secondes » (48 kHz stéréo) : musique originale + bruitages + voix.

Musique à 120 BPM, calée sur la grille du film : le vieux site en la mineur, feutré (marimba grave, pad, tic-tac),
puis « Alors on recommence » : groove en do majeur (grosse caisse douce, charley, marimba, basse ronde) qui se construit
bloc après bloc, montée sur le bouton, et résolution lumineuse quand Marc reçoit l'appel.
Les bruitages reprennent les repères de film.js (mêmes formules, mêmes mots).
Usage : python3 son.py  (lit calage.json et voix-mix.wav)  →  son.wav
"""
import json, wave
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent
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



# repères identiques à film.js
def w(i, k): return Mo(f"l{i:02d}", k)
v = lambda i: P(f"l{i:02d}"); e = lambda i: F(f"l{i:02d}")
# V6 : mêmes repères que film.js
T = dict(gasPop=w(1, 0) - .15, num=w(2, 2) - .1, numX=w(2, 6), blur=w(3, 2) - .1, zoom=w(3, 2) + .35, noImg=w(3, 5), soleil=[e(3) + .15, v(4) + .9],
         declic=w(4, 2), hdr=w(5, 1) - .05, photos=[w(5, 6), w(5, 7) + .05, w(5, 8)], btn=w(6, 2) - .05, btnSlam=w(6, 5),
         send=w(7, 1), fly0=w(7, 1) + .1, ring=w(7, 4) - .05, decroche=w(7, 4) + .55, split=[e(7) + .62, v(8) - .08])
T["marcJoy"] = T["split"][0] - .05; T["finale"] = T["split"][1]; T["endCard"] = v(8) - .45; T["saut"] = [v(8) - .55, v(8) - .1]
T["walk"] = [v(3) - 1.3, v(3) + .3]; T["pas"] = [T["walk"][0] + k * .14 for k in range(1, 40) if T["walk"][0] + k * .14 < T["walk"][1]]
T["lap0"] = T["split"][0]; T["lapParts"] = []
QT = [.35, w(1, 0) - .1, w(2, 0) - .1, w(3, 2) - .05, w(3, 5) - .05, w(4, 0) - .05, w(5, 0) - .1, w(5, 4) - .1, w(6, 5) - .05, w(7, 0) - .1]

# ================= MUSIQUE =================
B = .5   # 120 BPM
def pad(notes, d, g=1.):
    x = X(d); s = sum(np.sin(2 * np.pi * NOTE(n) * x * (1 + dt)) for n in notes for dt in (-.003, .003))
    return pb(s, 2200) * np.minimum(1, x / .35) * np.minimum(1, (d - x) / .5) * .06 * g
def kick(g=1.):
    x = X(.3); f = 50 + 70 * np.exp(-x * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 9) * .9 * g
def basse(n, d, g=1.):
    x = X(d); f = NOTE(n); return (np.sin(2 * np.pi * f * x) + .25 * np.sin(4 * np.pi * f * x)) * env(len(x), .005, d * .8, 2) * .5 * g
# A. vieux site (la mineur), feutré : marimba grave en croches espacées, pad, tic-tac
nouveau = v(4) - .05
finA = e(3) + .08   # V6 : la musique se tait sur « pas une seule photo »… silence, puis elle repart sur « Alors on recommence »
accA = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]]
x0, m = .0, 0
while x0 < finA:
    a = accA[m % 4]; ajoute(pad(a, min(4 * B, finA - x0) + .2, .8), x0, mus=True); ajoute(basse(a[0] - 12, min(1.6, finA - x0 + .1), .55), x0, mus=True)
    for k, n in enumerate([a[0], a[2], a[1] + 12, a[2]]):
        if x0 + k * B < finA: ajoute(marimba(n, .28), x0 + k * B, pan=-.25 + .17 * k, mus=True)
    for k in range(8):
        if x0 + k * B / 2 < finA: ajoute(tic(.25 if k % 2 else .35), x0 + k * B / 2, pan=.3, mus=True)
    x0 += 4 * B; m += 1
ajoute(whoosh(.5, 300, 4000, .5), nouveau - .35)                       # « Alors on recommence » : le fouet de caméra
# V5 : la musique monte : roulement de caisse qui accélère et souffle ascendant sur la seconde qui précède, puis impact et crash
for k in range(6):
    tk = nouveau - .42 + .42 * (1 - (1 - k / 6) ** 1.6); ajoute(caisse(.15 + .3 * k / 6), tk, pan=-.1, mus=True)
ajoute(whoosh(.45, 300, 6000, .35), nouveau - .45, mus=True)
ajoute(impact(.7), nouveau, mus=True); ajoute(bp(bruit(1.2), 6000, .6) * np.exp(-X(1.2) * 3) * .35, nouveau, mus=True)
# B. nouveau site (do majeur) : le groove se construit, une couche par bloc
fin_mus = T["endCard"] + 4.5
accB = [[60, 64, 67], [57, 60, 64], [53, 57, 60, 65], [55, 59, 62, 67]]
mel = [76, 79, 81, 79, 76, 74, 72, 74]
x0, m = nouveau, 0
while x0 < fin_mus:
    a = accB[m % 4]; couches = 1 + (x0 >= T["hdr"]) + (x0 >= T["photos"][0]) + (x0 >= T["btn"])
    ajoute(pad(a, 4 * B + .4, 1.), x0, mus=True)
    for k in range(4):
        t = x0 + k * B
        ajoute(kick(.75), t, mus=True); ajoute(basse(a[0] - 12 if k % 2 == 0 else a[0] - 5, .45, .7), t, mus=True)
        if couches >= 2: ajoute(charley(.45), t + B / 2, pan=.35, mus=True)
        if couches >= 3: ajoute(claque(.35), t, pan=-.1, mus=True) if k % 2 else None
        if couches >= 4: ajoute(charley(.3), t + B / 4, pan=.4, mus=True); ajoute(charley(.3), t + 3 * B / 4, pan=.4, mus=True)
    for k in range(8): ajoute(marimba(a[k % len(a)] + 12 if k % 2 else mel[(m * 2 + k) % 8], .3), x0 + k * B / 2, pan=-.3 + .08 * k, mus=True)
    x0 += 4 * B; m += 1
# C. résolution quand Marc décroche : carillon montant et accord tenu
ajoute(carillon([84, 88, 91, 96], .45), T["marcJoy"], mus=True)
ajoute(pad([60, 64, 67, 72], 3.2, 1.3), T["endCard"], mus=True)
for k, n in enumerate([72, 76, 79, 84]): ajoute(marimba(n, .45), T["endCard"] + .25 + k * .09, mus=True)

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

# ================= BRUITAGES (repères de film.js) =================
# V6 : la pluie sur la vitre tant que la pièce est grise, puis le soleil (glissando de glockenspiel)
d_pl = T["soleil"][1] + .3; xx = X(d_pl); pl = (bp(bruit(d_pl), 3000, .5) * .5 + bp(bruit(d_pl), 900, .6) * .25) * np.minimum(1, xx / .3)
pl *= np.clip(1 - (xx - T["soleil"][0]) / (T["soleil"][1] - T["soleil"][0]), 0, 1)
for i in range(int(d_pl * 14)): pl[int(rng.random() * (len(pl) - 2000)):][:len(tic(.4))] += tic(.25 + .2 * rng.random())[:len(pl)]
ajoute(pl * .5, 0., pan=-.3)
ajoute(glissando(.9, .4), T["soleil"][0] + .45, mus=True)
# le problème ? son site : Gaspard surgit et grimace devant le vieux site (buzz d'erreur et trombone)
ajoute(whoosh(.35, 600, 3500, .45), w(1, 0) - .45); ajoute(erreur(.6), T["gasPop"] + .3); ajoute(trombone_triste(.25)[:int(.9 * SR)], T["gasPop"] + .45)
# pas de Gaspard (petits pas feutrés, alternés gauche / droite)
def pas_son(g=1.):
    x = X(.07); return (bp(bruit(.07), 1800, 1.4) * env(len(x), .002, .03) * 1.4 + np.sin(2 * np.pi * 260 * x) * np.exp(-x * 70) * .5) * g
for k, t in enumerate(T["pas"]): ajoute(pas_son(.35 + .05 * (k % 2)), t, pan=.2 if k % 2 else .3)
# le portable se reconstruit : un souffle par bloc puis un clic net à l'atterrissage
for k, t in enumerate(T["lapParts"]): ajoute(whoosh(.25, 2600, 700, .22), t - .25); ajoute(clic(.6), t, pan=-.25 + .12 * k); ajoute(bloc(.35, 900 + 120 * k), t)
# écran partagé avant / après
ajoute(whoosh(.45, 500, 3000, .4), T["split"][0]); ajoute(impact(.3), T["split"][0] + .4); ajoute(whoosh(.4, 3000, 500, .35), T["split"][1] - .35)
ajoute(tampon_son(.6), T["num"]); ajoute(erreur(.55), T["numX"])                # le numéro entouré, puis barré
ajoute(whoosh(.35, 600, 2400, .35), T["zoom"]); ajoute(erreur(.45), T["noImg"])
ajoute(pop(950, .5), T["gasPop"]); ajoute(boing(220, .35, .4), T["gasPop"] + .05)
ajoute(whoosh(.35, 300, 1800, .4), T["hdr"]); ajoute(impact(.5), T["hdr"] + .35)
for k, t in enumerate(T["photos"]): ajoute(whoosh(.25, 2500, 600, .3), t - .25); ajoute(splat(.45), t, pan=-.2 + .2 * k)
ajoute(whoosh(.35, 300, 1800, .4), T["btn"]); ajoute(tampon_son(1.), T["btnSlam"])
ajoute(pop(1200, .45), T["send"]); ajoute(whoosh(.7, 500, 3500, .5), T["fly0"])
def sonnerie_tel(g=1.):
    s = np.zeros(int(1.5 * SR)); seq = [(76, 0), (81, .12), (83, .24), (88, .36), (83, .6), (81, .72), (83, .84), (88, .96)]
    for n, d in seq:
        p = marimba(n, .5); i = int(d * SR); s[i:i + len(p)] += p[:len(s) - i]
    vb = vibreur(1.2, .25); s[:len(vb)] += vb; return s * g
ajoute(sonnerie_tel(.9)[:int((T["decroche"] - T["ring"] + .1) * SR)], T["ring"], pan=-.15); ajoute(clic(.5), T["decroche"]); ajoute(boing(300, .45, .45), T["marcJoy"])
ajoute(whoosh(.4, 400, 2400, .35), T["saut"][0]); ajoute(boing(260, .35, .4), T["saut"][1])
ajoute(whoosh(.5, 3500, 500, .4), T["endCard"] - .1); ajoute(impact(.6), T["endCard"] + .25)
for i, t in enumerate(QT): ajoute(pop(1050 + 40 * i, .3), t, pan=.15)       # chaque question qui apparaît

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
with wave.open(str(ICI / "son.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes())
print("son.wav", round(DUREE, 2), "s")
