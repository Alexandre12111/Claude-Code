"""Écrit timing.js (temps de chaque mot de la voix) à partir de ../calage.json.
Sans calage.json, produit une estimation provisoire (0,3 s par mot) pour travailler les images fixes."""
import json, re
from pathlib import Path
ICI = Path(__file__).resolve().parent
S = json.loads((ICI.parent / "script.json").read_text())
cal = ICI.parent / "calage.json"
def jetons(st):
    out = []
    for b in st.replace("*", "").split():
        if re.fullmatch(r"[?!:;.,…]+", b) and out: out[-1] += " " + b
        else: out.append(b)
    return out
VT = {}
if cal.exists():
    C = json.loads(cal.read_text())["phrases"]
    for ph in S["phrases"]:
        c = C[ph["id"]]; VT[ph["id"]] = {"d": c["debut"], "f": c["fin"], "w": jetons(ph["sous_titre"]), "m": [[m["debut"], m["fin"]] for m in c["mots"]]}
    src = "calage.json"
else:
    PAUSES = {"l00": .45, "l01": .5, "l02": .7, "l03": .4, "l04": .5, "l05": .6, "l06": .6, "l07": 2.6}
    t = 1.0
    for ph in S["phrases"]:
        w = jetons(ph["sous_titre"]); m = [[round(t + .3 * i, 3), round(t + .3 * i + .26, 3)] for i in range(len(w))]
        VT[ph["id"]] = {"d": t, "f": m[-1][1], "w": w, "m": m}; t = m[-1][1] + .1 + PAUSES.get(ph["id"], .35)
    src = "estimation"
(ICI / "timing.js").write_text(f"// Généré par faire_timing.py ({src}). Ne pas modifier à la main.\nconst VT = {json.dumps(VT, ensure_ascii=False)};\n")
print(src, {k: (v["d"], v["f"]) for k, v in VT.items()})
