"""Musique originale de l'épisode 6 BD, écrite note par note en MIDI puis jouée par une banque de vrais instruments
(MuseScore General, via fluidsynth). Calée sur la grille de la planche : un temps = 0,49923 s (120 BPM), temps 0 à 0,085 s.

Plan (temps de la vidéo) :
  A  0,1 à 12,1 s   Nuit, le problème. Ré mineur, pizzicati qui avancent, basse, balais, tic-tac d'horloge.
                    Coup de cuivres sur « FERMÉ ! » (7,32 s), deux accents sur « formulaire » et « devis », puis la musique
                    s'éteint quand Sophie ferme la page (ligne chromatique descendante de clarinette).
  B  12,1 à 16,1    Le lendemain matin. Fa majeur lumineux (glockenspiel, marimba) qui s'assombrit sur « Cliente perdue ».
  B' 16,1 à 17,1    Coupure : roulement de caisse claire, silence, puis « La solution ? ».
  C  17,1 à 25,1    La solution. Ré majeur, groove complet (batterie, basse, marimba, cordes, cuivres) ; un tintement de
                    glockenspiel qui monte à chaque question.
  D  25,1 à 29,0    Le soulagement. Cordes douces, harpe, célesta ; glissando de harpe pour l'avion en papier.
  E  29,0 à 33,0    Marc rappelle en premier. Ré majeur, groove léger et clair, accent de cuivres sur « en premier ».
     33,0 à 34,0    Montée (roulements de caisse claire et de timbales, cordes en trémolo).
  F  34,0 à 36,5    « POP ! » : tutti sur le temps fort, petite fanfare, accord final sur le bouton « Écris DEVIS ».

Usage : python musique.py  →  ../audio/musique_bd.mid et ../audio/musique_bd.wav (non versionnés)
Dépendances : mido, fluidsynth, banque /usr/share/sounds/sf3/MuseScore_General_Full.sf3
"""
import random, subprocess
from pathlib import Path
import mido

ICI = Path(__file__).resolve().parent
AUDIO = ICI.parent / 'audio'
TPB = 480
TEMPO = 499230                      # microsecondes par temps (0,49923 s)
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


def section_A():
    # tic-tac de l'horloge (case cuisine, 0 à 4 s)
    for k in range(8): batt(k, BOIS_H if k % 2 == 0 else BOIS_B, 58 if k % 2 == 0 else 46)
    grille = ['Dm', 'Dm', 'Bb', 'A7', 'Dm', None]
    for m, c in enumerate(grille):
        t0 = 4 * m
        if c is None: continue
        r, q, h = [n(x) for x in ACC[c]]
        motif = [r, h, r + 12, h, q, h, r + 12, h]                        # ostinato de pizzicati en croches
        for i, p in enumerate(motif):
            vel = (72 if i % 2 == 0 else 62) + (6 if m >= 2 else 0)
            note(PIZZ, t0 + i * 0.5, p, 0.3, vel)
        f = FOND[c]
        note(BASSE, t0, f, 0.9, 84); note(BASSE, t0 + 2, f, 0.9, 76)
        note(BASSE, t0 + 3.5, n(f) + (1 if m % 2 else -1), 0.45, 64)       # approche chromatique
        if m >= 2:                                                          # balais à partir du téléphone
            batt(t0 + 1, CC_, 34); batt(t0 + 3, CC_, 38)
            for i in range(4): batt(t0 + i + 0.5, HHP, 30)
            batt(t0, GC, 44)
    # nappe grave de cordes en trémolo qui monte vers « impossible d'appeler »
    accord(TREMOLO, 12, ['D3', 'A3'], 2.5, 60); rampe(TREMOLO, 12, 14.4, 40, 110)
    # « FERMÉ ! » (temps 14,5) : coup de cuivres + timbale + cymbale
    accord(CUIVRES, 14.5, ['D3', 'F3', 'A3', 'D4'], 0.35, 112, False); note(TIMB, 14.5, 'D2', 0.8, 110, False)
    batt(14.5, CRASH, 82, False); batt(14.5, GC, 96, False); cc(TREMOLO, 14.6, 11, 30)
    # « pas de formulaire » (17) et « pas de devis » (18,5) : deux accents secs
    accord(CUIVRES, 17, ['D3', 'F3', 'A3'], 0.22, 78, False); batt(17, CLAQ, 60)
    accord(CUIVRES, 18.5, ['Db3', 'F3', 'Ab3'], 0.22, 80, False); batt(18.5, CLAQ, 66)
    # « Elle ferme la page » : tout s'éteint, basse tenue et clarinette chromatique descendante
    note(BASSE, 20, 'G1', 1.9, 70); note(BASSE, 22, 'C2', 1.9, 66)
    accord(CORDES, 20, ['Bb2', 'D3', 'G3'], 2, 46); accord(CORDES, 22, ['Bb2', 'E3', 'G3'], 2, 42)
    for i, h in enumerate(['Bb3', 'A3', 'Ab3', 'G3']): note(CLAR, 20.5 + i, h, 0.95 if i < 3 else 1.4, 70 - 4 * i)


def section_B():
    # lever du jour : arpège de glockenspiel, puis marimba et pizzicati en contretemps
    for i, h in enumerate(['F5', 'A5', 'C6', 'F6']): note(GLOCK, 24 + i * 0.25, h, 0.6, 72 - 4 * i)
    grille = [('F', 24), ('C/E', 26), ('Dm', 28), ('Bbm6', 30)]
    for c, t0 in grille:
        notes = [up(x, 1) for x in ACC[c]]
        sombre = c == 'Bbm6'
        if not sombre:
            for off in (0.5, 1.5): accord(MARIMBA, t0 + off, notes, 0.25, 62)
        note(BASSE, t0, FOND[c], 1.8, 80)
        for i in range(4): batt(t0 + i * 0.5, MARACAS, 34 + (8 if i % 2 else 0))
        batt(t0 + 1, RIM, 44)
        if not sombre: note(PIZZ, t0, ACC[c][0], 0.3, 58); note(PIZZ, t0 + 1, ACC[c][2], 0.3, 52)
    # « Cliente perdue » (temps 30) : accord mineur feutré et petite plainte de basson
    accord(CORDES, 30, ACC['Bbm6'], 2, 58)
    for i, (h, d) in enumerate([('F3', 0.5), ('Eb3', 0.5), ('Db3', 0.9)]): note(BASSON, 30 + i * 0.5, h, d, 74)
    # coupure : roulement de caisse claire en crescendo, puis silence juste avant « La solution ? »
    k = 0
    while 32 + k * 0.125 < 33.5:
        batt(32 + k * 0.125, CC_, int(26 + 40 * k / 12), False); k += 1
    roulement_timbale(32, 33.5, 'A1', 34, 84)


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
    batt(34, CRASH, 80, False); batt(34, GC, 100, False)
    accord(CUIVRES, 34, ['D3', 'F#3', 'A3', 'D4'], 0.4, 108, False); note(TIMB, 34, 'D2', 0.9, 104, False)
    grille = [('D', 34, 4), ('G', 38, 2), ('A', 40, 2), ('Bm', 42, 2), ('G', 44, 2), ('Em7', 46, 2), ('A7', 48, 2)]
    groove(34, 3, grille[:-1])
    # dernière mesure (temps 46 à 50) : groove puis arrêt pendant le passage vers la nuit
    for i in range(4): batt(46 + i * 0.5, HH, 56 if i % 2 == 0 else 40)
    batt(46, GC, 86); batt(47, CC_, 80); batt(47.5, GC, 66)
    # cuivres : petites ponctuations de fin de mesure
    for t, c in [(37.5, ['F#3', 'A3', 'D4']), (41.5, ['E3', 'A3', 'C#4']), (45.5, ['D3', 'G3', 'B3'])]:
        accord(CUIVRES, t, c, 0.22, 64, False)
    # une note de glockenspiel qui monte à chaque question
    for t, h in [(41.97, 'F#5'), (43.58, 'A5'), (44.48, 'B5'), (45.98, 'D6')]:
        note(GLOCK, t, h, 0.8, 70, False); note(GLOCK, t, up(h[:-1] + str(int(h[-1]) - 1), 0), 0.8, 50, False)
    # passage vers le salon de nuit : glissando de harpe descendant sur A7, nappe tenue
    accord(CORDES, 48, ['A2', 'C#3', 'G3', 'E4'], 2, 52); note(BASSE, 48, 'A1', 1.9, 74)
    gl = [n(x) for x in ['A5', 'G5', 'E5', 'C#5', 'A4', 'G4', 'E4', 'C#4', 'A3', 'G3', 'E3', 'C#3']]
    for i, h in enumerate(gl): note(HARPE, 48 + i * 0.085, h, 0.6, 76 - 2 * i, False)


def section_D():
    grille = [('D', 50), ('Bm', 52), ('Em', 54), ('G', 56)]
    for c, t0 in grille:
        notes = [n(x) for x in ACC[c]]
        accord(CORDES, t0, notes + [notes[0] + 12], 2, 56)
        note(BASSE, t0, FOND[c], 1.9, 66)
        arp = [notes[0], notes[1], notes[2], notes[0] + 12, notes[2], notes[1], notes[0] + 12, notes[2] + 12]
        for i, h in enumerate(arp): note(HARPE, t0 + i * 0.25, h + 12, 0.5, 52)
        for i in range(4): batt(t0 + i * 0.5, MARACAS, 26 + (6 if i % 2 else 0))
    # avion en papier (25,39 s, temps 50,6) : glissando de harpe montant
    gl = [n(x) for x in ['D4', 'F#4', 'A4', 'B4', 'D5', 'F#5', 'A5', 'B5', 'D6']]
    for i, h in enumerate(gl): note(HARPE, 50.55 + i * 0.07, h, 0.5, 64 + 2 * i, False)
    # célesta : petite mélodie de berceuse, discrète sous la voix
    for t, h, d in [(50, 'A5', 1), (51.5, 'F#5', 0.5), (52, 'D5', 1.5), (54, 'G5', 1), (55.5, 'E5', 0.5)]:
        note(CELESTA, t, h, d, 58)
    # « AAAH… » (temps 56) : accord chaud de cors
    accord(CORS, 56, ['G2', 'D3', 'B3'], 2, 62)


def section_E():
    batt(58, CRASH, 74, False)
    grille = [('D', 58, 2), ('A/C#', 60, 2), ('Bm', 62, 2), ('G', 64, 1), ('A', 65, 1)]
    groove(58, 2, grille, leger=True)
    # « en premier » (32,21 s, temps 64,35) : cuivres et pluie de glockenspiel
    accord(CUIVRES, 64.5, ['G3', 'B3', 'D4'], 0.3, 100, False)
    for i, h in enumerate(['D6', 'A5', 'F#5', 'D5', 'A5', 'D6']): note(GLOCK, 64.5 + i * 0.09, h, 0.5, 70, False)
    # montée vers « POP ! » : roulements, timbales, cordes en trémolo sur A7
    k = 0
    while 66 + k * 0.125 < 67.9:
        batt(66 + k * 0.125, CC_, int(36 + 70 * k / 15), False); k += 1
    roulement_timbale(66, 67.9, 'A1', 40, 118)
    accord(TREMOLO, 66, ['A2', 'E3', 'G3', 'C#4'], 2, 64); rampe(TREMOLO, 66, 67.9, 50, 120)
    note(BASSE, 66, 'A1', 1.9, 80)


def section_F():
    # « POP ! » sur le temps fort 68 : tutti
    batt(68, CRASH, 112, False); batt(68, GC, 116, False); batt(68, SPLASH, 80, False)
    note(TIMB, 68, 'D2', 1.5, 120, False); note(BASSE, 68, 'D1', 1.4, 110, False)
    accord(CUIVRES, 68, ['D3', 'F#3', 'A3', 'D4', 'F#4'], 0.45, 118, False)
    accord(CORDES, 68, ['D3', 'A3', 'D4', 'F#4'], 1.5, 90, False)
    # petite fanfare (temps 69 à 69,75) puis accord final sur le bouton (temps 70)
    for t, h in [(69, 'A3'), (69.5, 'D4'), (69.75, 'F#4')]: accord(CUIVRES, t, [h, n(h) - 5], 0.2, 100, False)
    batt(69, CC_, 90, False); batt(69.5, CC_, 96, False); batt(69.75, CC_, 100, False)
    batt(70, CRASH, 100, False); batt(70, GC, 104, False)
    accord(CUIVRES, 70, ['D3', 'A3', 'D4', 'F#4', 'A4'], 2.6, 104, False)
    accord(CORS, 70, ['D3', 'A3', 'F#4'], 2.6, 90, False)
    accord(CORDES, 70, ['D2', 'A2', 'D3', 'F#3', 'A3', 'E4'], 2.8, 92, False)
    note(TIMB, 70, 'D2', 1.0, 112, False); note(BASSE, 70, 'D1', 2.6, 104, False)
    for i, h in enumerate(['D6', 'F#6', 'A6', 'D7']): note(GLOCK, 70 + i * 0.06, h, 1.5, 80, False)
    for i, h in enumerate(['D5', 'F#5', 'A5', 'D6', 'F#6']): note(HARPE, 70 + i * 0.05, h, 1.5, 76, False)
    rampe(CORDES, 70.5, 72.8, 110, 40); rampe(CUIVRES, 70.5, 72.8, 110, 30); rampe(CORS, 70.5, 72.8, 100, 30)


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
