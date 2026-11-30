#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Convertit les contours GeoJSON (france-geojson, Grégoire David, données IGN/Etalab)
en chemins SVG simplifiés pour les icônes de territoire.

    python3 make_geo.py <dossier_geojson> <sortie.py>
"""
import json
import math
import os
import sys

src, out = sys.argv[1], sys.argv[2]


def rings(geom):
    if geom["type"] == "Polygon":
        return [geom["coordinates"][0]]
    return [poly[0] for poly in geom["coordinates"]]


def load(name):
    d = json.load(open(os.path.join(src, name + ".geojson")))
    feats = d["features"] if d.get("type") == "FeatureCollection" else [d]
    rs = []
    for f in feats:
        rs += rings(f["geometry"])
    return rs


def dp(pts, eps):
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dmax, idx = 0, 0
    for i in range(1, len(pts) - 1):
        x0, y0 = pts[i]
        num = abs((y2 - y1) * x0 - (x2 - x1) * y0 + x2 * y1 - y2 * x1)
        den = math.hypot(y2 - y1, x2 - x1) or 1e-9
        d = num / den
        if d > dmax:
            dmax, idx = d, i
    if dmax > eps:
        return dp(pts[: idx + 1], eps)[:-1] + dp(pts[idx:], eps)
    return [pts[0], pts[-1]]


def shape(groups, size=100, eps=0.6, pad=4, min_area=3):
    """groups : liste de (nom, anneaux). Projection équirectangulaire corrigée."""
    allpts = [p for _, rs in groups for r in rs for p in r]
    lat0 = sum(p[1] for p in allpts) / len(allpts)
    k = math.cos(math.radians(lat0))
    proj = lambda p: (p[0] * k, -p[1])
    xs = [proj(p)[0] for p in allpts]
    ys = [proj(p)[1] for p in allpts]
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    s = (size - 2 * pad) / max(w, h)
    ox = pad + ((size - 2 * pad) - w * s) / 2 - min(xs) * s
    oy = pad + ((size - 2 * pad) - h * s) / 2 - min(ys) * s
    res = {}
    for name, rs in groups:
        d = []
        for r in rs:
            pts = [(proj(p)[0] * s + ox, proj(p)[1] * s + oy) for p in r]
            area = abs(sum(pts[i][0] * pts[i - 1][1] - pts[i - 1][0] * pts[i][1] for i in range(len(pts)))) / 2
            if area < min_area:
                continue
            far = max(range(len(pts)), key=lambda i: (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2)
            pts = dp(pts[: far + 1], eps)[:-1] + dp(pts[far:], eps)
            d.append("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + "Z")
        res[name] = "".join(d)
    res["_tf"] = (k, s, ox, oy)
    return res


def point(tf, lon, lat):
    k, s, ox, oy = tf
    return round(lon * k * s + ox, 1), round(-lat * s + oy, 1)


SHAPES = {}
# Départements seuls
for key, name, pin in [
    ("paris", "75-paris", (2.3086, 48.8722)),            # Paris 8e
    ("essonne", "91-essonne", (2.4290, 48.6290)),        # Évry-Courcouronnes
    ("bdr", "13-bouches-du-rhone", (5.3698, 43.2965)),   # Marseille
    ("rhone", "69-rhone", (4.8357, 45.7640)),            # Lyon
]:
    g = shape([(key, load(name))], eps=0.95)
    SHAPES[key] = {"d": g[key], "pin": point(g["_tf"], *pin), "tf": g["_tf"]}

# Corse : deux départements
g = shape([("2A", load("2A-corse-du-sud")), ("2B", load("2B-haute-corse"))], eps=0.9)
SHAPES["corse"] = {"d": g["2A"] + g["2B"], "d2": g["2B"], "pin": point(g["_tf"], 9.4497, 42.6046)}

# Île-de-France avec Paris et l'Essonne isolés
idf = ["75-paris", "92-hauts-de-seine", "93-seine-saint-denis", "94-val-de-marne", "77-seine-et-marne", "78-yvelines", "91-essonne", "95-val-d-oise"]
g = shape([(n, load(n)) for n in idf], eps=0.7, min_area=0.5)
SHAPES["idf"] = {"d": "".join(g[n] for n in idf if n not in ("75-paris", "91-essonne")), "paris": g["75-paris"], "essonne": g["91-essonne"],
                 "pin": point(g["_tf"], 2.3486, 48.8534), "fleury": point(g["_tf"], 2.3625, 48.6406)}

# France métropolitaine
g = shape([("fr", load("metropole"))], eps=0.7, min_area=4)
SHAPES["france"] = {"d": g["fr"], "pin": point(g["_tf"], 2.3486, 48.8534)}

with open(out, "w", encoding="utf-8") as fh:
    fh.write("# -*- coding: utf-8 -*-\n# Généré par tools/make_geo.py (contours france-geojson, données IGN/Etalab, licence ouverte).\n")
    fh.write("GEO = " + json.dumps(SHAPES, ensure_ascii=False, indent=1) + "\n")
print({k: len(v["d"]) for k, v in SHAPES.items()})
