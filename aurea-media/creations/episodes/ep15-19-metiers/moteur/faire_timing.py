"""Écrit timing.js (temps de chaque mot de la voix) à partir de ../calage.json.
Sans calage.json, produit une estimation provisoire (0,3 s par mot) pour travailler les images fixes."""
import json, os, re
from pathlib import Path
ICI = Path(__file__).resolve().parent.parent / os.environ["EP"]
S = json.loads((ICI / "script.json").read_text())
cal = ICI / "calage.json"
def jetons(st):
    out = []
    for b in st.replace("*", "").split():
        if re.fullmatch(r"[?!:;.,…]+", b) and out: out[-1] += " " + b
        else: out.append(b)
    return out
def surlignes(st):
    """indices des jetons écrits entre astérisques (mots clés surlignés dans les sous-titres)"""
    out, dedans, n = [], False, -1
    for b in st.split():
        nu = b.replace("*", "")
        if not (re.fullmatch(r"[?!:;.,…]+", nu) and n >= 0): n += 1
        debut = b.startswith("*")
        if debut: dedans = True
        if dedans and nu and not re.fullmatch(r"[?!:;.,…]+", nu): out.append(n)
        if b.count("*") == 2 or (b.endswith("*") or b.rstrip("?!:;.,…").endswith("*")) and not (debut and b.count("*") == 1): dedans = False
    return sorted(set(out))
VT = {}
if cal.exists():
    C = json.loads(cal.read_text())["phrases"]
    for ph in S["phrases"]:
        c = C[ph["id"]]; VT[ph["id"]] = {"d": c["debut"], "f": c["fin"], "w": jetons(ph["sous_titre"]), "h": surlignes(ph["sous_titre"]), "m": [[m["debut"], m["fin"]] for m in c["mots"]]}
    src = "calage.json"
else:
    PAUSES = {"l00": .35, "l01": .3, "l02": .26, "l03": .35, "l04": .3, "l05": .3, "l06": .26, "l07": .4}
    t = 0.15
    for ph in S["phrases"]:
        w = jetons(ph["sous_titre"]); m = [[round(t + .3 * i, 3), round(t + .3 * i + .26, 3)] for i in range(len(w))]
        VT[ph["id"]] = {"d": t, "f": m[-1][1], "w": w, "h": surlignes(ph["sous_titre"]), "m": m}; t = m[-1][1] + .1 + PAUSES.get(ph["id"], .35)
    src = "estimation"
(ICI / "timing.js").write_text(f"// Généré par faire_timing.py ({src}). Ne pas modifier à la main.\nconst VT = {json.dumps(VT, ensure_ascii=False)};\n")
print(src, {k: (v["d"], v["f"]) for k, v in VT.items()})
