// ================== épisode 48, version 2 : tout Blender ==================
// Chargé après film.js : mêmes titres, mêmes effets, mêmes passages en carreaux ; les six plans viennent des rendus Cycles (dossier plans3d, fabriqué par blender/tout/comp3d.py).
const lot = new Map();
function rendu3d(p, t, a, b) {   // image du plan p à l'instant t, bornée à [a, b]
  const n = Math.min(b, Math.max(a, Math.round(t * 30))), f = `plans3d/${p}_${String(n).padStart(4, '0')}.jpg`; if (lot.has(f)) return lot.get(f);
  const q = new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error(f)); i.src = f; }); lot.set(f, q); if (lot.size > 8) lot.delete(lot.keys().next().value); return q;
}
const autour = (g, z, x, y, dx = 0, dy = 0) => { g.translate(x + dx, y + dy); g.scale(z, z); g.translate(-x, -y); };   // zoom qui garde (x, y) immobile
const fond = (g, im) => g.drawImage(im, -14, -25, 1108, 1970);   // un peu plus grand que l'écran : les secousses ne découvrent jamais le bord

PLANS[1][1] = async (g, t) => {
  const v = t - T.s2, im = await rendu3d('p2', t, 113, 306), nb = [T.c1, T.c2, T.c3].filter((x) => t >= x + 0.05).length, tn = [0, T.c1, T.c2, T.c3][nb] + 0.05, [sx, sy] = nb ? secousse(t, tn, 14, 0.26) : [0, 0];
  g.save(); autour(g, lerp(1.0, 1.09, ease.sine(clamp(v / 6))), 540, 500, sx, sy); fond(g, im);
  for (let i = 0; i < 46; i++) { const vit = 40 + 70 * H(i + 3), y = 420 + ((H(i * 1.7) * 1500 + vit * v) % 1500), x = 160 + 820 * H(i * 4.3) - (y - 420) * 0.12 + 26 * Math.sin(v * 1.1 + i); g.globalAlpha = 0.18 + 0.42 * H(i + 8); g.fillStyle = '#FFE9BE'; g.beginPath(); g.arc(x, y, 1.4 + 2.8 * H(i * 6.1), 0, 7); g.fill(); } g.globalAlpha = 1;
  if (nb) impact(g, 540, 600, 230, 400, t, tn, 0.3, 14, GOLD); g.restore(); voile(g, 0.28);
  titre(g, [['CLIENTS PERDUS :']], t, T.s2 + 0.12, 1e9, { fs: 124, y: 286 });
};
PLANS[2][1] = async (g, t) => {
  const v = t - T.s3, im = await rendu3d('p3', t, 293, 486), g1 = T.ouv + 0.12, g2 = Math.max(g1 + 1.15, T.s4 - 1.35);
  g.save(); autour(g, 1 + 0.035 * clamp(v / 6), 540, 1000); fond(g, im); impact(g, 540, 1230, 470, 780, t, OUV + 0.3, 0.4, 20); eclat(g, 175, 720, 110, t, OUV + 0.7); eclat(g, 915, 1160, 130, t, g1 + 0.35); eclat(g, 190, 1330, 120, t, g2 + 0.35); g.restore();
  voile(g, 0.34); titre(g, [['1. TES CHANTIERS'], ['EN GRAND', 1]], t, T.s3 + 0.1, 1e9, { fs: 150, y: 368 });
};
PLANS[3][1] = async (g, t) => {
  const tp = T.s4 + 0.62, im = await rendu3d('p4', t, 473, 666), [ax, ay] = secousse(t, tp, 16), [bx, by] = secousse(t, T.pin + 0.04, 20);
  g.save(); autour(g, SM(t, [[T.ville + 0.45, 1], [T.s5, 1.05]]), 540, 1150, ax + bx, ay + by); fond(g, im); impact(g, 540, 1165, 330, 540, t, tp, 0.34, 16); impact(g, 540, 1175, 90, 260, t, T.pin + 0.04, 0.34, 14, GOLD); g.restore();
  voile(g, 0.5); titre(g, [['2. TON MÉTIER,'], ['TA VILLE', 1]], t, T.s4 + 0.1, 1e9, { fs: 156 });
};
PLANS[4][1] = async (g, t) => {
  if (t < T.coupe) {
    const ta = T.bouton + 0.10, im = await rendu3d('p5', t, 653, 724), [sx, sy] = secousse(t, ta, 20);
    g.save(); autour(g, SM(t, [[T.s5, 1.0], [ta, 1.05], [T.coupe, 1.12]]), 560, 1130, sx, sy); fond(g, im); impact(g, 760, 1310, 120, 420, t, ta, 0.36, 18, GOLD); g.restore();
  } else {
    const ts = T.coupe + 0.12, v = t - ts, on = v > 0, im = await rendu3d('p7', t, 724, 846), salve = on ? clamp(Math.sin(Math.min(v % 1.1, 0.78) / 0.78 * Math.PI) * 3) : 0, cx = 530, cy = 1272;
    g.save(); autour(g, SM(t, [[T.coupe, 1.10], [T.coupe + 0.5, 1.0], [T.s6, 1.07]]), 540, 1150, ...secousse(t, ts, 22, 0.4)); fond(g, im);
    if (on) { g.save(); g.globalCompositeOperation = 'screen'; const l = g.createRadialGradient(cx, cy, 260, cx, cy, 900); l.addColorStop(0, `rgba(110,255,180,${0.10 + 0.12 * salve})`); l.addColorStop(1, 'rgba(110,255,180,0)'); g.fillStyle = l; g.fillRect(-100, -100, 1300, 2200); g.restore();
      g.save(); g.translate(cx, cy); g.rotate(0.085); [-1, 1].forEach((c) => { for (let k = 0; k < 3; k++) { const a = clamp(salve * 1.4 - k * 0.25); if (a <= 0) continue; g.globalAlpha = a; [[28, INK], [14, GOLD]].forEach(([l, q]) => { g.lineWidth = l; g.lineCap = 'round'; g.strokeStyle = q; g.beginPath(); const R = 330 + 58 * k; g.arc(c * -30, 0, R, c > 0 ? -0.34 : Math.PI - 0.34, c > 0 ? 0.34 : Math.PI + 0.34); g.stroke(); }); } g.globalAlpha = 1; }); g.restore(); }
    if (on && v < 1.1) for (let i = 0; i < 150; i++) {   // la poussière saute de l'écran, monte vers nous et retombe
      const a = H(i * 3.1) * 6.283, d = 0.5 + 0.6 * H(i + 40), u = v / d; if (u <= 0 || u >= 1) continue; const px = 200 * (2 * H(i * 1.9) - 1), py = 400 * (2 * H(i * 2.7) - 1), q = (240 + 420 * H(i + 7)) * u, h = Math.sin(u * Math.PI);
      g.globalAlpha = 0.95 * (1 - u * u); g.fillStyle = i % 3 ? '#EADFC6' : '#C9BB9C'; g.strokeStyle = INK; g.lineWidth = 2; const r = (3 + 8 * H(i * 5.3) ** 2) * (1 + 0.9 * h); g.beginPath(); for (let k = 0; k < 6; k++) { const b = k * 1.047 + i + v * 4, m = r * (0.75 + 0.4 * H(i * 7 + k)); g.lineTo(cx + px + Math.cos(a) * q + Math.cos(b) * m, cy + py + Math.sin(a) * q - 90 * h + Math.sin(b) * m); } g.closePath(); g.fill(); if (r > 6) g.stroke();
    } g.globalAlpha = 1;
    impact(g, cx, cy, 420, 800, t, ts, 0.45, 22); g.restore();
    if (on) { BDK.sfx(g, 'BZZZ', 205, 860, t, ts + 0.15, { damp: 10, fs: 150, rot: -0.22 }); BDK.sfx(g, 'BZZZ', 880, 1655, t, ts + 0.42, { damp: 10, fs: 140, rot: 0.14 }); }
  }
  voile(g, 0.5); titre(g, [['3. UN BOUTON :'], ['APPELER', 2]], t, T.s5 + 0.1, 1e9, { fs: 160 });
};
const P6 = { x0: 150, x1: 936, y0: 700, y1: 956 };   // le carreau MAQUETTE dans l'image
PLANS[5][1] = async (g, t) => {
  const tp = T.maquette + 0.02, im = await rendu3d('p6', t, 833, 1019), [sx, sy] = secousse(t, tp, 20), w = P6.x1 - P6.x0, h = P6.y1 - P6.y0;
  g.save(); autour(g, SM(t, [[T.s6, 1.08], [tp, 1.02], [T.END, 1.0]]), 540, 1100, sx, sy); fond(g, im);
  [prog(t, tp + 0.5, tp + 1.1) || 0, prog(t, T.gratuit, T.gratuit + 0.6)].forEach((q) => { if (q <= 0 || q >= 1) return; g.save(); RR(g, P6.x0, P6.y0, w, h, 14); g.clip(); g.globalAlpha = 0.5; g.fillStyle = '#fff'; const a = 540 + lerp(-700, 700, q), y = (P6.y0 + P6.y1) / 2; g.beginPath(); g.moveTo(a, y - h); g.lineTo(a + 90, y - h); g.lineTo(a - 60, y + h); g.lineTo(a - 150, y + h); g.fill(); g.restore(); });
  impact(g, 540, (P6.y0 + P6.y1) / 2, 430, 740, t, tp, 0.42, 24, '#fff'); [[130, 740, 0.2], [950, 990, 0.35], [915, 705, 0.55], [160, 1010, 0.75]].forEach(([a, b, d], i) => eclat(g, a, b, 110, t, tp + d + (i > 1 ? 0.4 : 0)));
  g.restore(); voile(g, 0.5);
  titre(g, [['Commente'], ['MAQUETTE', 1]], t, T.commente - 0.1, T.dessine - 0.12, { fs: 172 });
  titre(g, [["Ta page d'accueil"], ['GRATUITE', 1]], t, T.dessine - 0.08, 1e9, { fs: 172 });
};

// ---------------- vignette 3D : castor dépité, téléphone sous la poussière ----------------
window.vignette = async function () {
  const g = X, im = (f) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error(f)); i.src = f; }), f = await im('plans3d/vf.jpg'), c = await im('plans3d/castor.png'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.save(); g.translate(540, 960); g.rotate(-0.05); g.scale(1.28, 1.28); g.translate(-618, -1010); g.drawImage(f, 0, 0); g.restore();
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 50; g.shadowOffsetX = -26; g.shadowOffsetY = 34; const k = 1.2; g.drawImage(c, 800 - 560 * k, 1810 - 1420 * k, 1080 * k, 1920 * k); g.restore(); voile(g, 0.5);
  titre(g, [['LE CARRELEUR'], ['QUE PERSONNE', 1], ['NE TROUVE']], 10, 0, 1e9, { fs: 150, y: 480 }); E.drawGrain(g, A.grain, 1, 0.05);
  return out.toDataURL('image/jpeg', 0.94);
};
