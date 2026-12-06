"""Ressources réalistes partagées (Poly Haven, CC0) : textures, modèles, HDRI. Seul ce script est versionné.
Usage : python3 telecharger.py"""
import json, pathlib, urllib.request
ICI = pathlib.Path(__file__).parent
MODELES = ["adjustable_wrench", "measuring_tape_01", "potted_plant_01", "binder_notebook", "pliers", "flathead_screwdriver"]
TEXTURES = ["wood_table_001", "white_plaster_02", "oak_veneer_01", "wood_floor", "brown_leather"]
HDRIS = ["cobblestone_parish_road", "palermo_sidewalk"]
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "aurea-test"})) as r: return r.read()
def save(u, p):
    p.parent.mkdir(parents=True, exist_ok=True)
    if not p.exists(): p.write_bytes(get(u))
for m in MODELES:
    f = json.loads(get(f"https://api.polyhaven.com/files/{m}"))["gltf"]["1k"]["gltf"]
    save(f["url"], ICI / "modeles" / m / f"{m}.gltf")
    for chemin, inc in f.get("include", {}).items(): save(inc["url"], ICI / "modeles" / m / chemin)
    print("modèle", m)
for t in TEXTURES:
    f = json.loads(get(f"https://api.polyhaven.com/files/{t}"))
    for cle, nom in [("Diffuse", "diff"), ("nor_gl", "nor"), ("Rough", "rough"), ("AO", "ao")]:
        if cle in f and "2k" in f[cle]: save(f[cle]["2k"]["jpg"]["url"], ICI / "textures" / t / f"{nom}.jpg")
    print("texture", t, [k for k in f])
for h in HDRIS:
    f = json.loads(get(f"https://api.polyhaven.com/files/{h}"))["hdri"]
    save(f["2k"]["hdr"]["url"], ICI / "hdri" / f"{h}_2k.hdr"); print("hdri", h)
