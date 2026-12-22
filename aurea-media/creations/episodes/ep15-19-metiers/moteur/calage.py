"""Calage de l'épisode 7 sur la voix d'Alexandre (kit Voix_Alexandre, sortie de scripts/voix_alexandre.py --mix).

Lit <sortie>/lNN.json et lNN.wav, reconstitue la ligne de temps exacte de voix_off.wav (pauses de 0,45 s, 1 s après
les lignes vides), écrit calage.json (début, fin et mots horodatés de chaque réplique), copie voix_off.wav en voix-mix.wav
et produit voix_off.srt calé sur les mots. Aucun time-stretch : le montage s'adapte à la voix.
Usage : python3 calage.py <dossier_du_kit> <dossier_voix_telephone>
"""
import json, os, re, shutil, subprocess, sys, wave
from pathlib import Path

ICI = Path(__file__).resolve().parent.parent / os.environ["EP"]
KIT = Path(sys.argv[1])          # dossier du kit Voix_Alexandre (contient sortie_ep01/, sortie_v4/) ; la voix téléphone est dans sys.argv[2]
TEL = Path(sys.argv[2]) if len(sys.argv) > 2 else ICI
script = json.loads((ICI / "script.json").read_text())
# respirations entre les répliques (le montage s'adapte à la voix ; aucune accélération de la voix)
PAUSE = .32
PAUSES = {"l00": .50, "l01": .55, "l02": .55, "l03": .55, "l04": .60, "l05": .65, "l06": .60}   # ép. 14 : débit normal, vraies respirations entre les idées
DEBUT = 0.15   # ép. 11 v2 : la voix démarre presque à la première image (accroche)
# V4 : chaîne douce anti grésillements (aucun rehaussement au-dessus de 8 kHz, zone où le vocodeur crépite)
CHAINE = ("adeclick=w=55:o=75:t=2,highpass=f=85:p=2,lowpass=f=" + ("16000" if os.environ.get("RESTAURE") == "1" else "10500") + ":p=2,afftdn=nr=6:nf=-52:tn=1,"
          "equalizer=f=150:t=q:w=0.9:g=2,equalizer=f=320:t=q:w=1.2:g=-2.5,equalizer=f=2800:t=q:w=1.0:g=1.5,"
          "equalizer=f=6500:t=q:w=1.6:g=" + ("-0.5" if os.environ.get("RESTAURE") == "1" else "-2.5") + ",deesser=i=0.35:m=0.5:f=0.5,"
          "acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:makeup=2,"
          "loudnorm=I=-16:TP=-2:LRA=9,alimiter=limit=0.89:attack=5:release=60,aresample=48000")
# voix au téléphone (la prospecte) : bande passante téléphonique, sans saturation
CHAINE_TEL = ("highpass=f=320:p=2,lowpass=f=3400:p=2,equalizer=f=1800:t=q:w=1.0:g=3,"
              "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,loudnorm=I=-19:TP=-3:LRA=7,aresample=48000")


def duree(f):
    with wave.open(str(f)) as w: return w.getnframes() / w.getframerate()


def jetons(st):
    out = []
    for b in st.replace("*", "").split():
        if re.fullmatch(r"[?!:;.,…]+", b) and out: out[-1] += " " + b
        else: out.append(b)
    return out


t, phrases, srt, morceaux, fins = DEBUT, {}, [], [], {}
for ph in script["phrases"]:
    dossier, n = ph["source"]; base = (TEL if dossier == "tel" else KIT / dossier)
    stem = f"q{n}" if dossier == "tel" else f"l{n:02d}"
    j = json.loads((base / f"{stem}.json").read_text())
    best = next(x for x in j["takes"] if x["file"].endswith(Path(j["best"]).name))
    wav = base / f"{stem}.wav"; d = duree(wav)
    mots_w = [w for w in best["words"] if w["w"].strip()]
    fus = []   # élisions coupées par Whisper (« d » + « 'enduit ») : un seul mot
    for w in mots_w:
        if fus and (w["w"].startswith(("'", "-")) or fus[-1]["w"].endswith("'")): fus[-1] = {"w": fus[-1]["w"] + w["w"], "a": fus[-1]["a"], "b": w["b"]}
        else: fus.append(dict(w))
    mots_w = fus
    # une ponctuation seule (« ? ») n'est pas un mot : Whisper l'étire parfois sur les bruits parasites qui suivent
    mots_w = [w for w in mots_w if not re.fullmatch(r"[?!:;.,…\s-]+", w["w"])]
    # « garder » : on ne conserve que les N premiers mots (coupe propre avant le mot suivant)
    limite = None
    if ph.get("garder"):
        if len(mots_w) > ph["garder"]: limite = mots_w[ph["garder"]]["a"] - .04
        mots_w = mots_w[:ph["garder"]]
    toks = jetons(ph["sous_titre"])
    if len(mots_w) == len(toks):
        mots = [{"debut": round(t + w["a"], 3), "fin": round(t + w["b"], 3)} for w in mots_w]
    elif mots_w:   # Whisper découpe autrement (« chat GPT ») : alignement lettre à lettre, chaque mot affiché garde son vrai temps
        import difflib, unicodedata
        nz = lambda x: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", x.lower()).encode("ascii", "ignore").decode())
        A, B = [], []
        for w in mots_w:
            q = nz(w["w"]); A += [(c, w["a"] + (w["b"] - w["a"]) * i / len(q), w["a"] + (w["b"] - w["a"]) * (i + 1) / len(q)) for i, c in enumerate(q)]
        for i, x in enumerate(toks): B += [(c, i) for c in nz(x)]
        T0, T1 = {}, {}
        for i, j2, n2 in difflib.SequenceMatcher(None, [x[0] for x in A], [x[0] for x in B], autojunk=False).get_matching_blocks():
            for q in range(n2): k = B[j2 + q][1]; T0.setdefault(k, A[i + q][1]); T1[k] = A[i + q][2]
        prec = mots_w[0]["a"]; mots = []
        for k in range(len(toks)):
            suiv = next((T0[q] for q in range(k + 1, len(toks)) if q in T0), mots_w[-1]["b"]); d0 = max(prec, T0.get(k, prec)); f0 = min(max(T1.get(k, suiv), d0 + .08), max(suiv, d0 + .08)); prec = f0
            mots.append({"debut": round(t + d0, 3), "fin": round(t + f0, 3)})
        print("   aligné :", " ".join(f"{x}@{m['debut'] - t:.2f}" for x, m in zip(toks, mots)))
    else:   # répartition proportionnelle entre le premier et le dernier mot entendu
        a0 = mots_w[0]["a"] if mots_w else 0; b1 = mots_w[-1]["b"] if mots_w else d
        poids = [len(x) + 2 for x in toks]; tot = sum(poids); c = t + a0; mots = []
        for p in poids:
            dd = (b1 - a0) * p / tot; mots.append({"debut": round(c, 3), "fin": round(c + dd, 3)}); c += dd
    phrases[ph["id"]] = {"debut": round(t + (mots_w[0]["a"] if mots_w else 0), 3), "fin": round(t + (mots_w[-1]["b"] if mots_w else d), 3), "mots": mots,
                         "entendu": best["heard"], "valide": best["ok"], "sim": round(best.get("sim", 0), 3), "voix": ph.get("voix", "alexandre")}
    if ph.get("st", True):   # sous-titres .srt : groupes de 3 à 5 mots (les questions du téléphone sont dans les bulles)
        groupe = []
        for k, (tok, m) in enumerate(zip(toks, mots)):
            groupe.append((tok, m))
            if len(groupe) >= 8 or sum(len(x) + 1 for x, _ in groupe) > 36 or k == len(toks) - 1 or re.search(r"[.?!:]$", tok):
                srt.append((groupe[0][1]["debut"], groupe[-1][1]["fin"] + .15, " ".join(x for x, _ in groupe))); groupe = []
    print(f"{ph['id']:5s} {t:6.2f}  {d:5.2f} s  {'OK ' if best['ok'] else 'À ÉCOUTER'} sim {best.get('sim', 0):.3f}  « {best['heard']} »")
    # coupe après le dernier mot prononcé : fin de la syllabe en cours (énergie), puis 80 ms ; supprime les bribes parasites
    import numpy as _np, soundfile as _sf
    _x, _sr = _sf.read(str(wav)); _x = _x.mean(1) if _x.ndim > 1 else _x
    _h = int(.02 * _sr); _e = _np.array([_np.sqrt(_np.mean(_x[i:i + _h] ** 2)) for i in range(0, len(_x) - _h, _h)]); _k = int((mots_w[-1]["b"] if mots_w else d) / .02)
    while _k < len(_e) and _e[_k] > _e.max() * .05: _k += 1
    fins[wav] = min(d, (_k + 4) * .02)
    if limite is not None:   # point le plus calme entre la fin du dernier mot gardé et le mot suivant
        a, b = int(mots_w[-1]["b"] / .02), max(int(mots_w[-1]["b"] / .02) + 1, int(limite / .02))
        fins[wav] = min(fins[wav], (a + int(_np.argmin(_e[a:b]))) * .02 + .02)
    d = fins[wav]
    pz = PAUSES.get(ph["id"], PAUSE) * float(os.environ.get("RYTHME", 1))   # RYTHME < 1 : enchaînement plus vif
    if os.environ.get("HUMAIN") == "1":   # pauses naturelles : ±15 % selon la réplique (déterministe)
        import hashlib; pz = round(pz * (1 + .3 * (int(hashlib.md5(ph["id"].encode()).hexdigest(), 16) % 100 / 100 - .5)), 3)
    morceaux.append((wav, pz, ph.get("voix", "alexandre")))
    t += d + pz

import numpy as np, soundfile as sf
import os
duree_voix = t   # durée de la piste (somme des prises coupées et des pauses)
total = round(max(t, duree_voix) + .1 + script["fin"]["duree"], 3)
(ICI / "calage.json").write_text(json.dumps({"source": "alexandre", "duree": total, "phrases": phrases}, ensure_ascii=False, indent=1))
def hms(x):
    h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
srt = [(a, min(b, srt[n + 1][0] - .02) if n + 1 < len(srt) else b, x) for n, (a, b, x) in enumerate(srt)]
(KIT / f"voix_off_{os.environ['EP'][:4]}.srt").write_text("\n".join(f"{n + 1}\n{hms(a)} --> {hms(b)}\n{txt}\n" for n, (a, b, txt) in enumerate(srt)), encoding="utf-8")
print("durée totale", total, "s ; voix", round(duree_voix, 2), "s ; srt :", len(srt), "sous-titres", flush=True)
if os.environ.get("SANS_MIX") != "1":
    import librosa
    SR = 48000 if os.environ.get("RESTAURE") == "1" else 24000   # voix restaurée : on garde les aigus jusqu'à 16 kHz
    pistes = {"alexandre": [], "tel": []}
    for k in pistes: pistes[k].append(np.zeros(int(DEBUT * SR)))   # silence d'ouverture
    for f, g, v in morceaux:
        x, sr = sf.read(str(f))
        if x.ndim > 1: x = x.mean(1)
        if f in fins:   # coupe déjà calculée lors du calage (fondu de 60 ms)
          x = x[:int(fins[f] * sr)].copy(); n = int(.06 * sr); x[-n:] *= np.linspace(1, 0, n)
        if sr != SR: x = librosa.resample(x, orig_sr=sr, target_sr=SR)
        n = int(len(x) + g * SR)   # longueur de la prise coupée + pause
        for k in pistes: pistes[k].append(np.pad(x, (0, n - len(x))) if k == v else np.zeros(n))
    brute = KIT / f"voix_off_{os.environ['EP'][:4]}_brute.wav"; sf.write(str(brute), np.concatenate(pistes["alexandre"]).astype(np.float32), SR)
    voix = KIT / f"voix_off_{os.environ['EP'][:4]}.wav"
    if os.environ.get("NEUTRE") == "1":
        # voix neutre (demande d'Alexandre du 12/12) : aucun filtre, débruiteur, égaliseur, compresseur, réverbération
        # ni ambiance. Seulement un gain fixe pour amener la voix à -16 LUFS, plafonné pour que la crête reste sous -1 dB.
        import pyloudnorm as pyln
        v = np.concatenate(pistes["alexandre"])
        if SR != 48000: v = librosa.resample(v, orig_sr=SR, target_sr=48000)
        gain = min(-16 - pyln.Meter(48000).integrated_loudness(v), -1 - 20 * np.log10(np.abs(v).max()))
        sf.write(str(voix), (v * 10 ** (gain / 20)).astype(np.float32), 48000, subtype="PCM_24")
        shutil.copy(voix, ICI / "voix-mix.wav")
        print(f"voix neutre : gain fixe {gain:+.1f} dB, aucun effet", flush=True)
        sys.exit(0)
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", str(brute), "-af", CHAINE, str(voix)], check=True)
    if os.environ.get("HUMAIN") == "1":
        amb = KIT / "references" / "ambiance.wav"
        if amb.exists():
            v, srv = sf.read(str(voix)); v = v if v.ndim == 1 else v.mean(1)
            a_, sra = sf.read(str(amb)); a_ = a_ if a_.ndim == 1 else a_.mean(1)
            if sra != srv: a_ = librosa.resample(a_, orig_sr=sra, target_sr=srv)
            a_ = np.tile(a_, int(np.ceil(len(v) / len(a_))) + 1)[:len(v)]
            a_ *= 10 ** (-60 / 20) / (np.sqrt(np.mean(a_ ** 2)) + 1e-12)      # −60 dBFS : à peine perceptible, mais plus de « vide »
            sf.write(str(voix), np.clip(v + a_, -1, 1).astype(np.float32), srv)
            print("ambiance de pièce ajoutée (−60 dBFS)", flush=True)
    shutil.copy(voix, ICI / "voix-mix.wav")
    print("mixage terminé : voix-mix.wav et voix-tel.wav", flush=True)
