# -*- coding: utf-8 -*-
"""Pictogrammes propres au cabinet Culioli-Paoli.

Langage graphique commun : grille 48 × 48, trait de 1,6 aux extrémités arrondies,
un seul accent plein (classe « ac ») par pictogramme, qui reprend la couleur d'accent
de la maquette. Le rabat d'avocat sert de signature graphique.
Les territoires utilisent les vrais contours des départements (geo_shapes.py).
"""
from geo_shapes import GEO

_S = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"'

P = {
    # --- Signature : le rabat d'avocat
    "rabat": '<path d="M8 42 13 10l11 8 11-8 5 32"/><path d="M13 10c3-2 7-3 11-3s8 1 11 3"/><path class="ac" d="M19.6 18.5h4v17l-2-1.5-2 1.5zM24.4 18.5h4v17l-2-1.5-2 1.5z"/>',
    # --- Expertises
    "penal-general": '<path d="M10 9h18l8 8v22a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2z"/><path d="M28 9v8h8"/><g class="acs"><path d="M27.3 21.9c0-1.4-1.4-2.4-3.3-2.4s-3.5 1-3.5 2.9c0 3.8 6.8 2.6 6.8 6.4 0 1.5-1 2.5-2.4 2.9"/><path d="M20.7 34.1c0 1.4 1.4 2.4 3.3 2.4s3.5-1 3.5-2.9c0-3.8-6.8-2.6-6.8-6.4 0-1.5 1-2.5 2.4-2.9"/></g>',
    "affaires": '<path d="M8 40h32"/><path d="M12 40V14l8-4v30M20 40V18h10v22"/><path d="M15 18h2M15 23h2M15 28h2M24 23h2M24 28h2M24 33h2"/><circle class="ac" cx="35" cy="17" r="6"/><path d="M37 14.6a3 3 0 1 0 0 4.8M32.4 16h4M32.4 18h4" class="ko" stroke-width="1.2"/>',
    "extradition": '<path d="M6 34c6-2 10-2 14 0" stroke-dasharray="2 3"/><path d="M24 6v36" stroke-dasharray="2 3"/><path d="M14 22l20-8 4 2-12 9 6 9-3 1-9-7-5 1 1-4z"/><circle class="ac" cx="40" cy="36" r="4"/>',
    "international": '<circle cx="22" cy="24" r="14"/><path d="M8 24h28M22 10c4 4 5.5 9 5.5 14S26 34 22 38M22 10c-4 4-5.5 9-5.5 14S18 34 22 38"/><path class="ac" d="M36 6c-3.3 0-6 2.6-6 5.8C30 16 36 22 36 22s6-6 6-10.2C42 8.6 39.3 6 36 6z"/><circle class="kof" cx="36" cy="11.8" r="2"/>',
    "amenagement": '<path d="M10 41h28"/><path d="M14 41V9h16v32"/><path class="ac" d="M30 9l8 4v26l-8 2z"/><path d="M25 25v.01"/><path d="M38 20h4M38 26h5M38 32h4" opacity=".55"/>',
    "cyber": '<rect x="9" y="11" width="26" height="22" rx="2"/><path d="M15 33v4M22 33v4M29 33v4M15 7v4M22 7v4M29 7v4M5 17h4M5 25h4M35 17h4"/><path d="M15 17h6v6h-6z"/><rect class="ac" x="30" y="27" width="12" height="10" rx="2"/><path d="M32.5 27v-2.5a3.5 3.5 0 0 1 7 0V27"/>',
    "plaidoirie": '<path d="M10 40c0-8 6-13 14-13s14 5 14 13"/><circle cx="24" cy="15" r="7"/><path class="ac" d="M21 27h6l-1 4-2 1-2-1z"/><path d="M22 31v8l2-1.5 2 1.5v-8"/><path d="M36 8c2 2 2 6 0 8M40 5c3.5 3.5 3.5 10.5 0 14" opacity=".55"/>',
    "garde-a-vue": '<circle cx="24" cy="25" r="15"/><path d="M24 15v10l6 4"/><path class="ac" d="M24 10a15 15 0 0 1 15 15h-3a12 12 0 0 0-12-12z"/><path d="M18 5h12M24 5v5"/>',
    # --- Méthode et valeurs
    "echange": '<path d="M8 12h20a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H16l-6 5v-5H8a2 2 0 0 1-2-2V14a2 2 0 0 1 2-2z"/><path class="ac" d="M34 18h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-2v5l-6-5h-8a2 2 0 0 1-2-2v-2h6a6 6 0 0 0 6-6z"/><path d="M12 19h12M12 23h8"/>',
    "analyse": '<path d="M10 8h18l6 6v14"/><path d="M10 8v32h14"/><path d="M15 16h10M15 21h12M15 26h7"/><circle class="ac" cx="32" cy="34" r="7"/><circle class="ko" cx="32" cy="34" r="3.5"/><path d="M37 39l5 5"/>',
    "strategie": '<circle cx="10" cy="38" r="3"/><circle cx="24" cy="22" r="3"/><circle class="ac" cx="38" cy="10" r="4"/><path d="M12.5 36 21.8 24.2M26.2 19.8 35 12.8"/><path d="M8 18h8M12 14v8M30 34h8" opacity=".55"/>',
    "defense": '<path d="M24 6 9 11v11c0 10 6.5 16.5 15 20 8.5-3.5 15-10 15-20V11z"/><path class="ac" d="M21 17h6l-1 3-2 1-2-1z"/><path d="M22 21v9l2-1.5 2 1.5v-9"/>',
    "rigueur": '<path d="M8 40 40 8"/><path d="M14 34l3 3M19 29l2 2M24 24l3 3M29 19l2 2M34 14l3 3"/><path d="M8 40l-1 1M40 8l1-1"/><path class="ac" d="M8 40V28l12 12z"/>',
    "disponibilite": '<circle cx="24" cy="24" r="16"/><path class="ac" d="M24 8a16 16 0 0 1 16 16H24z"/><path d="M24 15v9h7"/><path d="M24 4v2M44 24h-2M24 44v-2M4 24h2"/>',
    "discretion": '<rect x="10" y="21" width="28" height="20" rx="3"/><path d="M16 21v-5a8 8 0 0 1 16 0v5"/><path class="ac" d="M24 27a3 3 0 0 0-1.5 5.6V36h3v-3.4A3 3 0 0 0 24 27z"/>',
    "formation": '<path d="M4 18 24 9l20 9-20 9z"/><path d="M12 22v9c3.5 3 8 4 12 4s8.5-1 12-4v-9"/><path d="M44 18v10"/><circle class="ac" cx="44" cy="31" r="2.6"/>',
    "langues": '<path d="M6 10h20a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H14l-6 5v-5H6a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2z"/><path d="M10 15h8M14 13v2M11.5 15c1 3.5 3 6 6 7M16.5 15c-.5 3-2.5 6-5.5 7.5"/><path class="ac" d="M32 18h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-2v5l-6-5h-6a2 2 0 0 1-2-2V20a2 2 0 0 1 2-2z"/><path d="M33 31l4-9 4 9M34.4 28h5.2" class="ko" stroke-width="1.4"/>',
    "dossier": '<path d="M6 14a2 2 0 0 1 2-2h10l4 4h18a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path class="ac" d="M6 22h36v4H6z"/><path d="M14 31h12M14 35h8"/>',
    "convocation": '<path d="M6 13h36v24H6z"/><path d="M6 13l18 14 18-14"/><circle class="ac" cx="38" cy="13" r="6"/><path d="M38 10v3.5M38 16v.01" class="ko"/>',
    "alerte": '<path d="M24 6 4 40h40z"/><path class="ac" d="M24 17c1.1 0 2 .9 2 2l-.8 10h-2.4L22 19c0-1.1.9-2 2-2z"/><circle class="ac" cx="24" cy="34" r="1.8"/>',
    "porte": '<path d="M10 41h28"/><path d="M14 41V9h16v32"/><path class="ac" d="M30 9l8 4v26l-8 2z"/><path d="M25 25v.01"/>',
    "detention": '<rect x="8" y="8" width="32" height="32" rx="2"/><path d="M16 8v32M24 8v32M32 8v32"/><path class="ac" d="M8 22h32v4H8z"/>',
    "honoraires": '<path d="M8 10h22l10 10v18H8z"/><path d="M30 10v10h10"/><circle class="ac" cx="19" cy="28" r="7"/><path d="M21.5 25.4a3 3 0 1 0 0 5.2M15.5 27h4.6M15.5 29h4.6" class="ko" stroke-width="1.2"/>',
    "visio": '<rect x="5" y="12" width="26" height="22" rx="3"/><path class="ac" d="M31 20l12-6v20l-12-6z"/><circle cx="18" cy="21" r="4"/><path d="M11 30c1.5-3 4-4 7-4s5.5 1 7 4"/>',
    "adresse": '<path d="M24 42s-13-11-13-21a13 13 0 0 1 26 0c0 10-13 21-13 21z"/><path class="ac" d="M19 16h10v10H19z"/><path d="M22 26v-4h4v4"/>',
}


def ci(name, label=None):
    a = f' role="img" aria-label="{label}"' if label else ' aria-hidden="true"'
    return f'<svg class="ci" viewBox="0 0 48 48" {_S}{a}>{P[name]}</svg>'


def geo(key, label=None, pin=True, focus=None):
    """Silhouette d'un territoire (vrais contours) avec repère facultatif."""
    g = GEO[key]
    a = f' role="img" aria-label="{label}"' if label else ' aria-hidden="true"'
    body = f'<path class="geo-shape" d="{g["d"]}"/>'
    if key == "idf":
        body += f'<path class="geo-focus{"" if focus == "paris" else " geo-dim"}" d="{g["paris"]}"/>'
        body += f'<path class="geo-focus{"" if focus == "essonne" else " geo-dim"}" d="{g["essonne"]}"/>'
    if pin:
        x, y = g["pin"]
        body += f'<circle class="geo-halo" cx="{x}" cy="{y}" r="6"/><circle class="geo-pin" cx="{x}" cy="{y}" r="2.6"/>'
    return f'<svg class="geo" viewBox="0 0 100 100"{a}>{body}</svg>'


def geo_map(key, pins, label, pid=None):
    """Carte d'un territoire avec repères numérotés : pins = [(lon, lat, numéro, principal)]."""
    g = GEO[key]
    k, s, ox, oy = g["tf"]
    body = f'<path class="geo-shape" d="{g["d"]}"/>'
    for lon, lat, n, main in pins:
        x, y = round(lon * k * s + ox, 1), round(-lat * s + oy, 1)
        cls = "mp mp--main" if main else "mp"
        dp = f' data-pin="{pid}{n}"' if pid else ""
        body += (f'<g class="{cls}"{dp} transform="translate({x} {y})"><circle class="mp-halo" r="4.2"/>'
                 f'<circle class="mp-dot" r="2.9"/><text class="mp-n" y="1.1" text-anchor="middle">{n}</text></g>')
    return f'<svg class="geo geo-map" viewBox="0 0 100 100" role="img" aria-label="{label}">{body}</svg>'
