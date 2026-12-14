"""Musique originale de l'épisode 7 BD (reprise de l'orchestre de l'épisode 6), écrite note par note en MIDI puis jouée
par une banque de vrais instruments (MuseScore General, via fluidsynth). 120 BPM ; les sections et les accents sont
placés sur les temps de la voix calée (timing.js), donc la musique suit l'histoire case par case :
  A  début → volet de trame   8 h, l'eau partout, la recherche. Ré mineur, pizzicati, basse, balais ; tintements sur
                              les trois plombiers, coup de cuivres sur « INTROUVABLE ! ».
  B  fiche vide               Nappe sombre, trois accents secs (photo, horaires, site), plainte de basson sur Marc
                              dépité, roulement qui monte puis silence avant « La solution ? ».
  C  la solution              Ré majeur, groove complet ; glissando de harpe quand la fiche se remplit, une note de
                              glockenspiel qui monte à chaque élément (photos, horaires, site).
  D  la publication           Harpe et célesta, plus léger ; tintement sur « publication ».
  E  quelques semaines après  Groove léger ; cuivres et glockenspiel sur « trouve », montée vers le final.
  F  « POP ! »                Tutti, petite fanfare, accord final sur le bouton « Écris FICHE ».

Usage : python musique.py  →  ../audio/musique_bd.mid et ../audio/musique_bd.wav (non versionnés)
Dépendances : mido, fluidsynth, banque /usr/share/sounds/sf3/MuseScore_General_Full.sf3
"""
import random, subprocess
from pathlib import Path
import mido

ICI = Path(__file__).resolve().parent
AUDIO = ICI.parent / 'audio'
TPB = 480
TEMPO = 500000                      # microsecondes par temps (0,5 s)
BANQUE = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
rnd = random.Random(2026)

NOMS = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def n(s):
    """'D3', 'F#4', 'Bb2' -> numéro MIDI (do4 = 60)."""
    k = NOMS[s[0]]; i = 1
    while s[i] in '#b': k += 1 if s[i] == '#' else -1; i += 1
    return 12 * (int(s[i:]) + 1) + k

# canaux et instruments (General MIDI)
PIZZ, BASSE, MARIMBA, GLOCK, BASSON, CLAR, CORDES, CUIVRES, HARPE, BATT, TIMB, CELESTA, TREMOLO, CORS = range(14)
PROGRAMMES = {PIZZ: 45, BASSE: 32, MARIMBA: 12, GLOCK: 9, BASSON: 70, CLAR: 71, CORDES: 48, CUIVRES: 61,
              HARPE: 46, TIMB: 47, CELESTA: 8, TREMOLO: 44, CORS: 60}
PAN = {PIZZ: 40, BASSE: 64, MARIMBA: 84, GLOCK: 78, BASSON: 52, CLAR: 72, CORDES: 58, CUIVRES: 70, HARPE: 46,
       TIMB: 64, CELESTA: 88, TREMOLO: 60, CORS: 56, BATT: 64}
VOLUME = {PIZZ: 112, BASSE: 108, MARIMBA: 86, GLOCK: 76, BASSON: 84, CLAR: 82, CORDES: 78, CUIVRES: 92, HARPE: 84,
          TIMB: 96, CELESTA: 80, TREMOLO: 80, CORS: 84, BATT: 100}

ev = []                              # (tick, ordre, message)
def note(ch, temps, hauteur, duree, vel, humain=True):
    if isinstance(hauteur, str): hauteur = n(hauteur)
    dt = rnd.randint(-7, 7) if humain else 0
    v = max(1, min(127, vel + (rnd.randint(-5, 5) if humain else 0)))
    a = max(0, int(round(temps * TPB)) + dt); b = max(a + 10, int(round((temps + duree) * TPB)) + dt)
    ev.append((a, 1, mido.Message('note_on', channel=ch, note=hauteur, velocity=v)))
    ev.append((b, 0, mido.Message('note_off', channel=ch, note=hauteur, velocity=0)))
def accord(ch, temps, notes, duree, vel, humain=True):
    for i, h in enumerate(notes): note(ch, temps + (0.012 * i if humain else 0), h, duree, vel, humain)
def roulement_timbale(t0, t1, h, v0, v1):
    k, nb = 0, int((t1 - t0) / 0.125)
    while t0 + k * 0.125 < t1:
        note(TIMB, t0 + k * 0.125, h, 0.2, int(v0 + (v1 - v0) * k / max(nb, 1)), False); k += 1
def batt(temps, son, vel, humain=True): note(BATT, temps, son, 0.2, vel, humain)
def cc(ch, temps, num, val): ev.append((int(round(temps * TPB)), 0, mido.Message('control_change', channel=ch, control=num, value=val)))
def rampe(ch, t0, t1, v0, v1, num=11, pas=0.125):
    k = 0
    while t0 + k * pas <= t1:
        cc(ch, t0 + k * pas, num, int(v0 + (v1 - v0) * (k * pas) / max(t1 - t0, 1e-6))); k += 1

# batterie (GM)
GC, CC_, CLAQ, RIM, HH, HHP, HHO, CRASH, RIDE, SPLASH, TAMB, MARACAS, BOIS_H, BOIS_B, TRIANGLE = 36, 38, 39, 37, 42, 44, 46, 49, 51, 55, 54, 70, 76, 77, 81
TOMS = [50, 48, 47, 45, 43, 41]

ACC = {  # accords (graves -> aigus), octave 3 à 4
    'Dm': ['D3', 'F3', 'A3'], 'Bb': ['Bb2', 'D3', 'F3'], 'A': ['A2', 'C#3', 'E3'], 'A7': ['A2', 'C#3', 'G3'],
    'Gm': ['G2', 'Bb2', 'D3'], 'C7': ['C3', 'E3', 'Bb3'], 'F': ['F3', 'A3', 'C4'], 'C/E': ['E3', 'G3', 'C4'],
    'Bbm6': ['Bb2', 'Db3', 'G3'], 'D': ['D3', 'F#3', 'A3'], 'G': ['G2', 'B2', 'D3'], 'Bm': ['B2', 'D3', 'F#3'],
    'Em7': ['E3', 'G3', 'D4'], 'A/C#': ['C#3', 'E3', 'A3'], 'A7sus': ['A2', 'D3', 'G3'], 'Em': ['E3', 'G3', 'B3'],
}
FOND = {'Dm': 'D2', 'Bb': 'Bb1', 'A': 'A1', 'A7': 'A1', 'Gm': 'G1', 'C7': 'C2', 'F': 'F2', 'C/E': 'E2', 'Bbm6': 'Bb1',
        'D': 'D2', 'G': 'G1', 'Bm': 'B1', 'Em7': 'E2', 'A/C#': 'C#2', 'A7sus': 'A1', 'Em': 'E2'}
up = lambda s, k: n(s) + 12 * k


# ---------- temps de la voix (mêmes formules que TL dans bd_panels.js) ----------
import json, re
_VT = json.loads(re.sub(r'^[\s\S]*?const VT = ', '', (ICI.parent / 'timing.js').read_text()).rstrip().rstrip(';'))
w1 = lambda i, k: _VT[i]['m'][k][1]
w0 = lambda i, k: _VT[i]['m'][min(k, len(_VT[i]['m']) - 1)][0]
TL = dict(tr0=_VT['l00']['f'] + 0.10, tr1=_VT['l01']['f'] + 0.25, tr2=_VT['l02']['f'] + 0.30,
          tr4=_VT['l06']['f'] + 0.15, tr5=_VT['l08']['d'] - 1.98)
TL['FIN'] = TL['tr5'] + 1.30
TL['D'] = (_VT['l08']['f'] - _VT['l08']['d']) + 0.35      # Gaspard parle : fanfare repoussée d'autant
# ép. 11 : A ouverture et Google, B le problème (ni délais ni prix), C le plan (1, 2), D les prix, E numéro 1 sur Google
TL['jump'] = TL['tr2'] - 0.13         # « Voilà ce que je ferais » : tutti à l'arrivée sur la case
TL['tr3'] = w0('l06', 0)              # « Trois » : passage en section D
TL['remplir'] = w0('l04', 2)          # « un site » : la fiche monte en tête
TL['tags'] = [w0('l04', 0), w0('l04', 14), w0('l05', 0)]   # un, Maps, deux
TL['evier'] = w0('l00', 3); TL['sonne'] = w0('l00', 11) - 0.05   # entreprise de plomberie, d'à côté
TL['q'] = [w0('l01', 1), w0('l01', 6), w0('l01', 14)]            # le problème, souci, qui appeler
TL['onze'] = w0('l02', 1); TL['zero'] = w0('l02', 8); TL['signe'] = w0('l02', 8) + 0.5   # temps, coûter
TL['concurrent'] = _VT['l02']['f'] - 0.25
TL['jour'] = w0('l06', 2)             # les prix
TL['trouve'] = w0('l07', 20)          # « numéro 1 sur Google »
DEB = 0.085                          # le temps 0 de la grille tombe à 0,085 s
def B(t): return (t - DEB) / 0.5     # secondes de la vidéo -> temps musicaux
def Bq(t, q=1.0): return round(B(t) / q) * q   # arrondi à la grille


def section_A():
    fin = B(TL['tr1']) + 0.5
    for k in range(4): batt(k, BOIS_H if k % 2 == 0 else BOIS_B, 58 if k % 2 == 0 else 46)    # tic-tac de 8 h
    grille = ['Dm', 'Dm', 'Bb', 'A7', 'Dm', 'Gm', 'A7', 'Dm']
    m = 0
    while 4 * m < fin - 0.5 and m < len(grille):
        t0, c = 4 * m, grille[m]
        r, q, h = [n(x) for x in ACC[c]]
        motif = [r, h, r + 12, h, q, h, r + 12, h]
        for i, p in enumerate(motif):
            if t0 + i * 0.5 < fin - 0.5: note(PIZZ, t0 + i * 0.5, p, 0.3, (72 if i % 2 == 0 else 62) + (6 if m >= 2 else 0))
        f = FOND[c]
        note(BASSE, t0, f, 0.9, 84)
        if t0 + 2 < fin - 0.5: note(BASSE, t0 + 2, f, 0.9, 76)
        if m >= 1:
            for i in range(4):
                if t0 + i + 0.5 < fin - 0.5: batt(t0 + i + 0.5, HHP, 30)
            batt(t0 + 1, CC_, 34); batt(t0, GC, 44)
        m += 1
    # « BZZZ » (0,12 s) : grosse caisse et timbale
    batt(0.05, GC, 92, False); note(TIMB, 0.05, 'D2', 0.6, 90, False)
    # « sous un évier » : petite descente de clarinette
    tc = B(TL['evier']); note(CLAR, tc, 'A4', 0.3, 66); note(CLAR, tc + 0.33, 'F4', 0.3, 64); note(CLAR, tc + 0.66, 'D4', 0.5, 66)
    # « son téléphone sonne » : accent de cuivres
    accord(CUIVRES, B(TL['sonne']), ['D3', 'F3', 'A3'], 0.25, 84, False)
    # la zone, le prix : tintements qui montent ; les horaires : coup de cuivres, timbale, cymbale
    note(GLOCK, B(TL['q'][0]), 'A5', 0.6, 70, False); note(GLOCK, B(TL['q'][1]), 'C6', 0.6, 72, False)
    ti = B(TL['q'][2])
    accord(CUIVRES, ti, ['D3', 'F3', 'Ab3', 'D4'], 0.4, 112, False); note(TIMB, ti, 'D2', 0.8, 110, False)
    batt(ti, CRASH, 82, False); batt(ti, GC, 96, False)
    accord(TREMOLO, ti, ['D3', 'Ab3'], fin - ti, 52); rampe(TREMOLO, ti, fin, 90, 30)


def section_B():
    t0, t1 = B(TL['tr1']), B(TL['jump'])
    # nappe sombre, basse tenue
    accord(CORDES, t0, ['D3', 'F3', 'A3'], (t1 - t0) / 2, 48); accord(CORDES, t0 + (t1 - t0) / 2, ACC['Bbm6'], (t1 - t0) / 2 - 1.2, 50)
    note(BASSE, t0, 'D2', (t1 - t0) / 2, 70); note(BASSE, t0 + (t1 - t0) / 2, 'Bb1', (t1 - t0) / 2 - 1.2, 66)
    k = 0
    while t0 + k < t1 - 1.5: batt(t0 + k + 0.5, MARACAS, 24); k += 1
    # « onze appels » : trois accents qui montent ; « zéro chantier » : accent sec
    for i in range(3):
        tt = B(TL['onze']) - 0.9 + i * 0.33; accord(CUIVRES, tt, ['D3', 'F3', 'Ab3'] if i < 2 else ['Db3', 'F3', 'Ab3'], 0.2, 74 + 4 * i, False); batt(tt, CLAQ, 56 + 4 * i)
    ta = B(TL['zero']); accord(CUIVRES, ta, ['D3', 'F3', 'Ab3'], 0.25, 92, False); batt(ta, CLAQ, 74); note(TIMB, ta, 'D2', 0.6, 96, False)
    # « signé » : plainte de basson
    tb = B(TL['signe'])
    for i, (h, d) in enumerate([('F3', 0.5), ('Eb3', 0.5), ('Db3', 0.9)]): note(BASSON, tb + i * 0.5, h, d, 74)
    # roulement qui monte, puis silence juste avant « La solution ? »
    r0, r1 = B(TL['concurrent']), B(TL['jump']) - 0.1
    k = 0
    while r0 + k * 0.125 < r1: batt(r0 + k * 0.125, CC_, int(26 + 50 * k / max(1, (r1 - r0) / 0.125)), False); k += 1
    roulement_timbale(r0, r1, 'A1', 34, 84)


def groove(t0, nb, grille, leger=False, fill_fin=True):
    """Groove en ré majeur : batterie, basse, marimba en contretemps, pizzicati, nappe de cordes."""
    for m in range(nb):
        b = t0 + 4 * m
        for i in range(8):                                                   # charleston en croches
            batt(b + i * 0.5, HH, (62 if i % 2 == 0 else 44) - (10 if leger else 0))
        if not leger or m % 2: batt(b + 3.5, HHO, 46)
        batt(b, GC, 92 - (14 if leger else 0)); batt(b + 1.5, GC, 70 - (14 if leger else 0)); batt(b + 2, GC, 84 - (14 if leger else 0))
        batt(b + 1, RIM if leger else CC_, 80 if not leger else 62); batt(b + 3, RIM if leger else CC_, 86 if not leger else 66)
        if not leger: batt(b + 2.75, CC_, 34)                                 # note fantôme
    for c, tc, d in grille:
        r = FOND[c]; acc = [up(x, 1) for x in ACC[c]]
        # basse : fondamentale, octave, quinte en croches pointées
        motif = [(0, r, .45, 92), (0.75, up(r, 1), .2, 70), (1, r, .45, 84), (1.5, n(r) + 7, .4, 76)]
        for k in range(max(1, int(d // 2))):
            for o, h, du, v in motif:
                if 2 * k + o < d: note(BASSE, tc + 2 * k + o, h, du, v - (8 if leger else 0))
        for k in range(int(d * 2)):                                          # marimba en contretemps
            if k % 2 == 1: accord(MARIMBA, tc + k * 0.5, acc, 0.22, 66 - (6 if leger else 0))
        for k in range(int(d)): note(PIZZ, tc + k, acc[k % 3] + 12, 0.25, 52)
        accord(CORDES, tc, [n(x) for x in ACC[c]] + [up(ACC[c][0], 1)], d, 40 if leger else 48)


def section_C():
    ta = Bq(TL['jump'] + 0.54, 0.5)                     # Gaspard atterrit : tutti puis groove
    tb = B(TL['tr3'])
    batt(ta, CRASH, 80, False); batt(ta, GC, 100, False)
    accord(CUIVRES, ta, ['D3', 'F#3', 'A3', 'D4'], 0.4, 108, False); note(TIMB, ta, 'D2', 0.9, 104, False)
    nb = max(1, int((tb - ta) // 4))
    seq = ['D', 'G', 'A', 'Bm', 'G', 'Em7', 'A7', 'D']
    grille = [(seq[i % len(seq)], ta + 2 * i, 2) for i in range(int((tb - ta) // 2))]
    groove(ta, nb, grille)
    # la fiche se remplit : glissando de harpe montant
    tr = B(TL['remplir'])
    gl = [n(x) for x in ['D4', 'F#4', 'A4', 'B4', 'D5', 'F#5', 'A5', 'B5', 'D6']]
    for i, h in enumerate(gl): note(HARPE, tr + i * 0.08, h, 0.5, 64 + 2 * i, False)
    # une note de glockenspiel qui monte à chaque élément
    for t, h in zip(TL['tags'], ['F#5', 'A5', 'D6']):
        note(GLOCK, B(t), h, 0.8, 72, False); note(GLOCK, B(t), up(h[:-1] + str(int(h[-1]) - 1), 0), 0.8, 50, False)
    accord(CUIVRES, B(TL['tags'][2]) + 1, ['F#3', 'A3', 'D4'], 0.3, 80, False)


def section_D():
    t0, t1 = B(TL['tr3']), B(TL['tr4'])
    grille = ['D', 'Bm', 'G', 'A']
    k = 0
    while t0 + 2 * k < t1 - 0.5:
        c = grille[k % 4]; tc = t0 + 2 * k; notes = [n(x) for x in ACC[c]]; d = min(2, t1 - tc)
        accord(CORDES, tc, notes + [notes[0] + 12], d, 56); note(BASSE, tc, FOND[c], d - 0.1, 66)
        arp = [notes[0], notes[1], notes[2], notes[0] + 12, notes[2], notes[1], notes[0] + 12, notes[2] + 12]
        for i, h in enumerate(arp):
            if tc + i * 0.25 < t1: note(HARPE, tc + i * 0.25, h + 12, 0.5, 52)
        for i in range(4): batt(tc + i * 0.5, MARACAS, 26 + (6 if i % 2 else 0))
        k += 1
    tp = B(TL['jour'])
    for i, h in enumerate(['A5', 'D6', 'F#6']): note(CELESTA, tp + i * 0.12, h, 0.8, 66, False)
    note(GLOCK, tp, 'D6', 0.8, 70, False)


def section_E():
    t0, tf = Bq(TL['tr4'] + 0.36, 0.5), B(TL['FIN'])
    batt(t0, CRASH, 74, False)
    nb = max(1, int((tf - 2 - t0) // 4))
    seq = [('D', 2), ('A/C#', 2), ('Bm', 2), ('G', 1), ('A', 1)]
    grille, tc, i = [], t0, 0
    while tc < tf - 2:
        c, d = seq[i % len(seq)]; grille.append((c, tc, min(d, tf - 2 - tc))); tc += d; i += 1
    groove(t0, nb, grille, leger=True)
    # « trouve » : cuivres et pluie de glockenspiel
    tt = B(TL['trouve'])
    accord(CUIVRES, tt, ['G3', 'B3', 'D4'], 0.3, 100, False)
    for i, h in enumerate(['D6', 'A5', 'F#5', 'D5', 'A5', 'D6']): note(GLOCK, tt + i * 0.09, h, 0.5, 70, False)
    # montée vers « POP ! » : roulements, timbales, cordes en trémolo
    r0 = tf - 2
    k = 0
    while r0 + k * 0.125 < tf - 0.1: batt(r0 + k * 0.125, CC_, int(36 + 70 * k / 15), False); k += 1
    roulement_timbale(r0, tf - 0.1, 'A1', 40, 118)
    accord(TREMOLO, r0, ['A2', 'E3', 'G3', 'C#4'], 2, 64); rampe(TREMOLO, r0, tf - 0.1, 50, 120)
    note(BASSE, r0, 'A1', 1.9, 80)


def section_F():
    f = B(TL['FIN'])
    batt(f, CRASH, 112, False); batt(f, GC, 116, False); batt(f, SPLASH, 80, False)
    note(TIMB, f, 'D2', 1.5, 120, False); note(BASSE, f, 'D1', 1.4, 110, False)
    accord(CUIVRES, f, ['D3', 'F#3', 'A3', 'D4'], 0.45, 110, False)
    # Gaspard parle : nappe douce et harpe légère, sans rythme
    p0, e = f + 1.2, f + 2 + TL['D'] / 0.5
    k = 0
    for c in ['D', 'G', 'Bm', 'A']:
        tc = p0 + k * (e - p0) / 4; d = (e - p0) / 4; notes = [n(x) for x in ACC[c]]
        accord(CORDES, tc, notes, d, 44); note(BASSE, tc, FOND[c], d - 0.1, 52)
        for i, h in enumerate([notes[0], notes[1], notes[2], notes[0] + 12]):
            if tc + i * 0.5 < e: note(HARPE, tc + i * 0.5, h + 12, 0.6, 44)
        k += 1
    for t, h in [(-1, 'A3'), (-0.5, 'D4'), (-0.25, 'F#4')]: accord(CUIVRES, e + t, [h, n(h) - 5], 0.2, 96, False)
    batt(e - 1, CC_, 86, False); batt(e - 0.5, CC_, 92, False); batt(e - 0.25, CC_, 96, False)
    # le bouton apparaît : fanfare
    batt(e, CRASH, 100, False); batt(e, GC, 104, False)
    accord(CUIVRES, e, ['D3', 'A3', 'D4', 'F#4', 'A4'], 2.6, 104, False)
    accord(CORS, e, ['D3', 'A3', 'F#4'], 2.6, 90, False)
    accord(CORDES, e, ['D2', 'A2', 'D3', 'F#3', 'A3', 'E4'], 2.8, 92, False)
    note(TIMB, e, 'D2', 1.0, 112, False); note(BASSE, e, 'D1', 2.6, 104, False)
    for i, h in enumerate(['D6', 'F#6', 'A6', 'D7']): note(GLOCK, e + i * 0.06, h, 1.5, 80, False)
    for i, h in enumerate(['D5', 'F#5', 'A5', 'D6', 'F#6']): note(HARPE, e + i * 0.05, h, 1.5, 76, False)
    rampe(CORDES, e + 0.5, e + 2.8, 110, 40); rampe(CUIVRES, e + 0.5, e + 2.8, 110, 30); rampe(CORS, e + 0.5, e + 2.8, 100, 30)


def main():
    AUDIO.mkdir(exist_ok=True)
    section_A(); section_B(); section_C(); section_D(); section_E(); section_F()
    mid = mido.MidiFile(ticks_per_beat=TPB)
    tr = mido.MidiTrack(); mid.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=TEMPO, time=0))
    init = [mido.Message('control_change', channel=BATT, control=0, value=0, time=0),
            mido.Message('program_change', channel=BATT, program=0, time=0)]
    for ch, prog in PROGRAMMES.items():
        init.append(mido.Message('program_change', channel=ch, program=prog, time=0))
    for ch, p in PAN.items():
        init += [mido.Message('control_change', channel=ch, control=10, value=p, time=0),
                 mido.Message('control_change', channel=ch, control=7, value=VOLUME[ch], time=0),
                 mido.Message('control_change', channel=ch, control=11, value=110, time=0),
                 mido.Message('control_change', channel=ch, control=91, value=40, time=0)]
    tr.extend(init)
    t = 0
    for tick, _, msg in sorted(ev, key=lambda e: (e[0], e[1])):
        tr.append(msg.copy(time=tick - t)); t = tick
    tr.append(mido.MetaMessage('end_of_track', time=TPB * 2))
    fmid = AUDIO / 'musique_bd.mid'; fwav = AUDIO / 'musique_bd.wav'
    mid.save(fmid)
    subprocess.run(['fluidsynth', '-ni', '-q', '-r', '48000', '-g', '0.5', '-o', 'synth.reverb.room-size=0.45',
                    '-o', 'synth.reverb.level=0.5', '-F', str(fwav), BANQUE, str(fmid)], check=True)
    print('musique ->', fwav, f'({len([e for e in ev if e[1] == 1])} notes)')


if __name__ == '__main__':
    main()
