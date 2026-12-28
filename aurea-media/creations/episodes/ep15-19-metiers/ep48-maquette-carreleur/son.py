"""Son de l'épisode 48 : mixage de la série (moteur/son/mix.py), bruitages propres à ces six plans. Usage : EP=ep48-maquette-carreleur python son.py"""
import sys; from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'moteur' / 'son'))
import numpy as np, mix as M
from mix import *
T_ = M.TL['T']; TL = M.TL; TL['tr5'], TL['tr6'] = TL['silence0'], TL['silence1']
ph = lambda x, fc: signal.sosfilt(signal.butter(2, fc, 'high', fs=SR, output='sos'), x)
def pose(t, db=-15, pan=0.1):   # carreau posé : choc mat, claquement de céramique, colle qui s'écrase
    place(coup_sourd(150, 62, .3, .5), t, db, pan); place(cloche((1870, 2790), .16, .0), t + .004, db - 9, pan); place(bp(bruit(.22), 300, 1500) * env(.22, .01, .16, 2), t + .03, db - 9, pan)
def racle(t0, t1, db):   # truelle : acier qui glisse sur la céramique
    d = t1 - t0; tt = np.arange(int(d * SR)) / SR; x = bp(bruit(d)[:len(tt)], 1700, 6200) * (.6 + .4 * np.sin(2 * np.pi * 3.1 * tt) ** 2) + .5 * bp(bruit(d)[:len(tt)], 500, 1300)
    x *= np.minimum(1, tt / .12) * np.minimum(1, (d - tt) / .10); place_balade(x, t0, db, -.6, .7); place(ph(cloche((3130, 4420), .7, .02), 2500), t1 - .05, db - 1, .5)
def bruitages():
    t = T_; W = lambda f0=300, f1=3200, d=.5: whoosh(d, f0, f1, .6)
    # 1 : la pose, la truelle, la ligne parfaite
    place(W(260, 1500, .42), 0, -26, .2); pose(t['pose'], -12); racle(t['racle0'], t['racle1'], -23); place(scintille(7, .5, 3000, 6000, 4), t['racle1'], -25, .3)
    # passages en carreaux
    for k, s in enumerate((t['s2'], t['s3'], t['s4'], t['s5'], t['s6'])):
        for i in range(7): place(cloche((900 + 90 * i, 1500 + 120 * i), .07, 0), s - .20 + .045 * i, -29, -.5 + i / 6 if k % 2 else .5 - i / 6)
        place(W(400, 3000, .4), s - .2, -27, 0)
    # 2 : silence, un client perdu à chaque coup
    place(pb(bruit_rose(5.4), 700) * np.minimum(1, np.arange(int(5.4 * SR)) / SR), t['s2'] + .2, -36, 0)
    for k, c in enumerate((t['c1'], t['c2'], t['c3'])): place(coup_sourd(110 - 14 * k, 44, .5, .4), c, -17 + k, 0); place(bwomp()[:int(.16 * SR)] if k < 2 else bwomp(), c + .05, -25, .2)
    # 3 : la photo se pose carreau par carreau, puis deux autres chantiers
    o = t['s3'] + .42
    for i in range(10): place(pop(520 + 55 * i, .08), o + .05 * i, -25, -.4 + .08 * i)
    place(cloche((1318.5, 1975.5), .9, .07), o + .6, -23, .2)
    g1 = t['ouv'] + .12; g2 = max(g1 + 1.15, t['s4'] - 1.35)
    for g in (g1, g2): place_balade(W(500, 3600, .45), g - .04, -23, .5, -.5); place(tap(), g + .3, -24, 0)
    # 4 : le carreau suivant, la carte qui s'étend, le repère
    tp = t['s4'] + .62; pose(tp, -14); place(montee(1.3, 240, 2200), tp + .15, -25, 0)
    for i in range(8): place(pop(460 + 60 * i, .08), tp + .45 + .13 * i, -26, .6 * np.sin(i * 2.1))
    place(sifflet(.24, 1900, 900), t['pin'] - .24, -28, 0); place(tampon(), t['pin'] + .03, -14, 0); place(cloche((1174.7, 1760), .9, .06), t['pin'] + .1, -22, .2)
    # 5 : le bouton, puis la vibration sur le carrelage
    b = t['bouton'] + .10; place(tap(), b - .02, -13, .1); place(gros_pop(), b, -17, .1); place(coup_sourd(140, 70, .2, .4), b, -19, 0)
    v = t['coupe'] + .12; place(coup_sourd(90, 40, .5, .5), v, -15, 0)
    k = 0
    while v + 1.1 * k + .8 < t['s6'] - .15: place(vibreur(.78), v + 1.1 * k, -15, .05); place(cloche((1568, 2093, 2637), .5, .11), v + 1.1 * k, -21, .2); k += 1
    place(ph(bruit(.5) * env(.5, .004, .3, 3), 3500), v, -26, 0)
    # 6 : le castor saute et cale le dernier carreau
    q = t['maquette'] + .02; place(boing(200, 520, .3), q - .28, -23, 0); pose(q, -17, 0)
    for i in range(3): place(scintille(6, .5, 3000, 6400, 40 + i), t['maquetteF'] + .1 + .3 * i, -25, -.3 + .3 * i)
    place(gros_pop(), t['dessine'] - .02, -22, -.4); place(cloche((1046.5, 1318.5, 1568, 2093), 1.0, .08), t['gratuit'] + .1, -21, .1)
M.bruitages = bruitages; M.main()
