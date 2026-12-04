#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Prépare les contours détaillés pour les cartes 3D (WebGL).

Sources :
  * Paris, 20 arrondissements : Ville de Paris, open data « arrondissements » (licence ODbL).
  * Essonne, communes : gregoiredavid/france-geojson (données IGN / Etalab, Licence Ouverte).

Usage : python3 tools/make_geo3d.py <paris-arr.geojson> <essonne-communes.geojson>
Écrit geo3d_data.py (importé par build.py).
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def dp(pts, tol):
    """Douglas-Peucker sur une polyligne ouverte."""
    if len(pts) < 3:
        return pts
    a, b = pts[0], pts[-1]
    dmax, idx = 0, 0
    ax, ay = a
    bx, by = b
    L = math.hypot(bx - ax, by - ay) or 1e-12
    for i in range(1, len(pts) - 1):
        px, py = pts[i]
        d = abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / L
        if d > dmax:
            dmax, idx = d, i
    if dmax > tol:
        return dp(pts[: idx + 1], tol)[:-1] + dp(pts[idx:], tol)
    return [a, b]


def simplify_ring(ring, tol):
    ring = ring[:-1] if ring[0] == ring[-1] else ring
    # découpe au point le plus éloigné du premier pour éviter les anneaux vides
    far = max(range(len(ring)), key=lambda i: (ring[i][0] - ring[0][0]) ** 2 + (ring[i][1] - ring[0][1]) ** 2)
    a = dp(ring[: far + 1], tol)
    b = dp(ring[far:] + [ring[0]], tol)
    out = a[:-1] + b[:-1]
    return out if len(out) >= 3 else ring


def project(features, name_of, tol_deg, size=100.0):
    lons = [c[0] for f in features for c in f["geometry"]["coordinates"][0]]
    lats = [c[1] for f in features for c in f["geometry"]["coordinates"][0]]
    lon0, lat0 = (min(lons) + max(lons)) / 2, (min(lats) + max(lats)) / 2
    kx = math.cos(math.radians(lat0))
    w = (max(lons) - min(lons)) * kx
    hgt = max(lats) - min(lats)
    k = size / max(w, hgt)
    tf = {"lon0": lon0, "lat0": lat0, "kx": kx, "k": k}
    shapes = []
    for f in features:
        ring = simplify_ring(f["geometry"]["coordinates"][0], tol_deg)
        pts = [[round((lo - lon0) * kx * k, 2), round((la - lat0) * k, 2)] for lo, la in ring]
        shapes.append({"n": name_of(f["properties"]), "p": pts})
    return tf, shapes


def main():
    paris = json.load(open(sys.argv[1]))["features"]
    ess = json.load(open(sys.argv[2]))["features"]
    ess = [f for f in ess if f["geometry"]["type"] == "Polygon"]

    def arr_name(p):
        n = int(p["c_ar"])
        return ("1er" if n == 1 else f"{n}e") + " arrondissement"
    ptf, pshapes = project(paris, arr_name, 0.00025)
    etf, eshapes = project(ess, lambda p: p["nom"], 0.0009)
    data = {"paris": {"tf": ptf, "shapes": pshapes}, "essonne": {"tf": etf, "shapes": eshapes}}
    out = os.path.join(HERE, "geo3d_data.py")
    with open(out, "w", encoding="utf-8") as fh:
        fh.write("# Données générées par tools/make_geo3d.py : ne pas modifier à la main.\n")
        fh.write("# Paris : Ville de Paris, open data (ODbL). Essonne : IGN / Etalab via france-geojson.\n")
        fh.write("GEO3D = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(out, os.path.getsize(out), "octets ;", len(pshapes), "arrondissements,", len(eshapes), "communes,",
          sum(len(s["p"]) for s in pshapes), "+", sum(len(s["p"]) for s in eshapes), "points")


if __name__ == "__main__":
    main()
