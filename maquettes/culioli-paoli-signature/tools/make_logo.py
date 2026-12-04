"""Logo Culioli-Paoli : monogramme CCP évidé d'un bandeau portant le nom. Texte vectorisé (aucune police requise)."""
import io, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.varLib.instancer import instantiateVariableFont

import os as _os
FD = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "fonts") + "/"

def load(name, wght=None):
    f = TTFont(FD + name)
    if wght and "fvar" in f:
        f = instantiateVariableFont(f, {"wght": wght})
    return f

SERIF = load("EBGaramond-Regular.ttf")
SANS = load("HankenGrotesk-Medium.ttf")

def glyphs(font, txt):
    cmap = font.getBestCmap(); gs = font.getGlyphSet(); hm = font["hmtx"]
    return [(cmap[ord(ch)], hm[cmap[ord(ch)]][0]) for ch in txt], gs

def ink_bounds(font, gname):
    gs = font.getGlyphSet(); bp = BoundsPen(gs); gs[gname].draw(bp); return bp.bounds

def run(font, txt, size, x, y, track=0.0, width=None):
    """Chemin SVG d'un texte. track en em. width : justifie le texte sur cette largeur d'encre."""
    upm = font["head"].unitsPerEm; sc = size / upm
    gl, gs = glyphs(font, txt)
    adv = [a for _, a in gl]
    first = ink_bounds(font, gl[0][0]); last = ink_bounds(font, gl[-1][0])
    lsb = first[0] if first else 0
    def ink_w(tr):
        return (sum(adv[:-1]) + tr * upm * (len(gl) - 1) + (last[2] if last else adv[-1]) - lsb) * sc
    if width is not None:
        base = ink_w(0); track = (width - base) / (sc * upm * (len(gl) - 1))
    d = []; cx = -lsb
    for (g, a) in gl:
        pen = SVGPathPen(gs)
        gs[g].draw(TransformPen(pen, (sc, 0, 0, -sc, x + cx * sc, y)))
        d.append(pen.getCommands()); cx += a + track * upm
    return " ".join(p for p in d if p), ink_w(track)

def cap_h(font):
    b = ink_bounds(font, font.getBestCmap()[ord("H")]); return b[3] / font["head"].unitsPerEm

PAL = {"noir": "#0B0B0B", "papier": "#F1EDE4", "encre": "#121212", "mineral": "#8D8A83", "cinabre": "#C2412B"}

def logo(bg, mono, name, sub, tag=True, pad=70, uid="a"):
    S = 520                                  # corps du monogramme
    chS = cap_h(SERIF)
    # Monogramme : C C P resserrés optiquement
    mono_d, mono_w = run(SERIF, "CCP", S, 0, 0, track=-0.015)
    capT = -chS * S                          # haut des capitales (y négatif)
    mid = capT / 2
    nS = 34; nCH = cap_h(SERIF) * nS
    bandH = nCH * 3.1
    bY0 = mid - bandH / 2 + 6
    name_d, _ = run(SERIF, "CHARLES CULIOLI-PAOLI", nS, 0, bY0 + bandH / 2 + nCH / 2, width=mono_w)
    sS = 21; sCH = cap_h(SANS) * sS
    gap = 64
    sub_d, sub_w = run(SANS, "AVOCAT PÉNALISTE", sS, 0, sCH + gap, track=0.42)
    W = mono_w + pad * 2
    top = capT - pad; H = (sCH + gap if tag else 0) - capT + pad * 2
    sub_x = (mono_w - sub_w) / 2
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad:.1f} {top:.1f} {W:.1f} {H:.1f}" width="{W:.0f}" height="{H:.0f}" role="img" aria-labelledby="t{uid}">',
           f'<title id="t{uid}">Charles Culioli-Paoli, avocat pénaliste</title>']
    if bg: out.append(f'<rect x="{-pad:.1f}" y="{top:.1f}" width="{W:.1f}" height="{H:.1f}" fill="{bg}"/>')
    out.append(f'<defs><mask id="m{uid}" maskUnits="userSpaceOnUse" x="{-pad:.1f}" y="{top:.1f}" width="{W:.1f}" height="{H:.1f}">'
               f'<rect x="{-pad:.1f}" y="{top:.1f}" width="{W:.1f}" height="{H:.1f}" fill="#fff"/>'
               f'<rect x="{-pad:.1f}" y="{bY0:.1f}" width="{W:.1f}" height="{bandH:.1f}" fill="#000"/></mask></defs>')
    out.append(f'<path fill="{mono}" mask="url(#m{uid})" d="{mono_d}"/>')
    out.append(f'<path fill="{name}" d="{name_d}"/>')
    if tag:
        out.append(f'<g transform="translate({sub_x:.1f} 0)"><path fill="{sub}" d="{sub_d}"/></g>')
    out.append("</svg>")
    return "\n".join(out)

P = PAL
V = {
    "logo-papier": dict(bg=P["papier"], mono=P["encre"], name=P["cinabre"], sub=P["encre"]),
    "logo-noir": dict(bg=P["noir"], mono=P["papier"], name=P["cinabre"], sub=P["papier"]),
    "logo-cinabre": dict(bg=P["cinabre"], mono=P["papier"], name=P["noir"], sub=P["papier"]),
    "logo-encre-mono": dict(bg=None, mono=P["encre"], name=P["encre"], sub=P["encre"]),
    "logo-papier-mono": dict(bg=None, mono=P["papier"], name=P["papier"], sub=P["papier"]),
    "monogramme-papier": dict(bg=P["papier"], mono=P["encre"], name=P["cinabre"], sub=None, tag=False),
}
def parts():
    """Géométrie du logo pour l'intégrer en SVG en ligne dans le site."""
    S = 520; chS = cap_h(SERIF)
    mono_d, mono_w = run(SERIF, "CCP", S, 0, 0, track=-0.015)
    capT = -chS * S; mid = capT / 2
    nS = 34; nCH = cap_h(SERIF) * nS; bandH = nCH * 3.1; bY0 = mid - bandH / 2 + 6
    name_d, _ = run(SERIF, "CHARLES CULIOLI-PAOLI", nS, 0, bY0 + bandH / 2 + nCH / 2, width=mono_w)
    sS = 21; sCH = cap_h(SANS) * sS; gap = 64
    sub_d, sub_w = run(SANS, "AVOCAT PÉNALISTE", sS, 0, sCH + gap, track=0.42)
    r = lambda v: round(v, 1)
    import re
    sh = lambda d: re.sub(r"-?\d+\.\d+", lambda m: ("%.1f" % float(m.group())).rstrip("0").rstrip("."), d)
    mono_d, name_d, sub_d = sh(mono_d), sh(name_d), sh(sub_d)
    return dict(w=r(mono_w), top=r(capT), bottom=r(sCH + gap), band_y=r(bY0), band_h=r(bandH),
                sub_x=r((mono_w - sub_w) / 2), mono=mono_d, name=name_d, sub=sub_d)

if __name__ == "__main__":
  import os, json
  OUT = sys.argv[1]
  if OUT.endswith(".py"):
    open(OUT, "w").write("# Généré par tools/make_logo.py\nLOGO = " + json.dumps(parts(), ensure_ascii=False) + "\n")
    print("ok data"); sys.exit()
  os.makedirs(OUT, exist_ok=True)
  for k, o in V.items():
      open(os.path.join(OUT, k + ".svg"), "w").write(logo(uid=k.replace("-", ""), **o))
  print("ok", list(V))
