// ================== BD PLANCHE · épisode 7 « Introuvable sur Google » ==================
// Pas de recalage audio : la planche suit directement la voix calée (timing.js, généré depuis ../calage.json).
const RT = { cuts: [], N: [], P: 0.5 };
function nt(o) { return o; }
function ot(n) { return n; }
const INKC = '#0E0D0B';
const blinkAt = (t, tb) => { const u = (t - tb) / 0.13; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };

// temps des mots : w0 (début), w1 (fin), WR (mots d'un récitatif)
const w0 = (id, k) => VT[id].m[k][0], w1 = (id, k) => VT[id].m[k][1];
const WR = (id, a, b, hl = []) => VT[id].w.slice(a, b).map((w, i) => ({ w, t0: VT[id].m[a + i][0], hl: hl.includes(a + i) }));

// ---------- ligne de temps de la planche ----------
const TL = (() => {
  const L = VT;
  const o = {
    tr0: L.l00.f + 0.05,          // A1 → A2 : coup de fouet
    tr1: L.l01.f + 0.32,          // A2 → B1 : volet de trame
    tr2: L.l03.f + 0.22,          // B1 → B2 : coup de fouet
    tr3: L.l05.f + 0.02,          // B2 → C1 : plongée
    tr4: L.l06.f + 0.08,          // C1 → C2 : coup de fouet
    tr5: L.l07.f + 1.35           // recul sur toute la planche
  };
  o.FIN = o.tr5 + 1.21 + 0.09;    // Gaspard saute hors de la planche
  o.END = o.FIN + 2.45;
  o.jump = L.l04.d - 0.3;         // Gaspard arrive dans l'atelier
  o.remplir = w0('l04', 5);       // la fiche se remplit
  o.pres = o.remplir - 0.3;       // Gaspard présente le téléphone
  o.tags = [w0('l05', 1), w0('l05', 6), w0('l05', 11)];
  o.thumb = w1('l05', 11) + 0.1;
  o.split = w0('l07', 4) - 0.1;   // écran partagé : le téléphone de Léa
  o.trouve = w0('l07', 6);
  o.tap = w0('l07', 12) - 0.2;    // Léa appuie sur « Appeler »
  o.dring = o.tap + 0.28;
  return o;
})();

const PANELS = {
  A1: { x: 60, y: 60, w: 1240, h: 1440, k: 1.25, vb: [-100, 330, 1280, 1486], live: [0, TL.tr0 + 0.5] },
  A2: { x: 1340, y: 60, w: 840, h: 1440, k: 1.35, live: [TL.tr0, TL.tr1 + 0.3] },
  B1: { x: 60, y: 1540, w: 840, h: 1400, k: 1.35, live: [TL.tr1, TL.tr2 + 0.44] },
  B2: { x: 940, y: 1540, w: 1240, h: 1400, k: 1.25, vb: [-80, 300, 1240, 1400], live: [TL.tr2, TL.tr3 + 0.67] },
  C1: { x: 60, y: 2980, w: 840, h: 1360, k: 1.35, live: [TL.tr3, TL.tr4 + 0.36] },
  C2: { x: 940, y: 2980, w: 1240, h: 1360, k: 1.25, vb: [-60, 470, 1240, 1360], live: [TL.tr4, TL.FIN] }
};
const PAGE = { w: 2240, h: 4400 };

// positions des éléments dans les captures (pixels de l'écran 540 × 1170), relevées par sites/capturer.js
const GP = {
  sans: { pins: [[230, 472], [379, 522], [150, 552]], rows: [613, 828, 1043] },
  marc: { pin: [306, 433], row: [613, 828], appel: [92, 785] },
  vide: { photos: [22, 604, 496, 259], horaires: [0, 940, 540, 61], site: [0, 1001, 540, 61] },
  plein: { photos: [22, 604, 496, 259], horaires: [0, 940, 540, 88], site: [0, 1028, 540, 61] },
  maj: { post: [0, 681, 540, 489] }
};

function bdDay(c, w, h, col = '#B0703A') {
  c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,240,215,.12)'; c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
  BDK.halftone(c, w, h, { color: col, step: 13, alpha: 0.32, fn: (x, y) => 0.05 + 0.55 * y * y * y + 0.45 * Math.max(0, Math.hypot(x - 0.5, y - 0.4) - 0.4) });
}
// fond uni dégradé + trame (cases téléphone)
function flatBG(w, h, c0, c1, dot, blobs) {
  const c = E.canvas(w, h), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.globalAlpha = 0.45; g.fillStyle = blobs; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc((i * 337) % w, (i * 611) % h, 60 + (i % 4) * 40, 0, 7); g.fill(); } g.globalAlpha = 1;
  BDK.halftone(g, w, h, { color: dot, step: 14, alpha: 0.55, fn: (x, y) => 0.1 + 0.9 * Math.max(0, Math.hypot(x - 0.5, y - 0.52) - 0.18) * 1.6 });
  return c;
}

// ---------- téléphone générique (coordonnées en unités de case) ----------
function drawPhone(g, k, ph, drawScr) {
  g.save(); g.translate(ph.x * k, ph.y * k); g.rotate(ph.rot || 0);
  phoneBody(g, ph.sc * k);
  phoneScreen(g, ph.sc * k, drawScr);
  g.restore();
}
function scrToPage(id, ph, sx, sy) {
  const P = PANELS[id], dx = (sx - 270) * ph.sc, dy = (sy - 585) * ph.sc, c = Math.cos(ph.rot || 0), s = Math.sin(ph.rot || 0);
  return { x: P.x + ph.x + dx * c - dy * s, y: P.y + ph.y + dx * s + dy * c };
}
function glowRect(c, r, col, a) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 7; c.shadowColor = col; c.shadowBlur = 22; ST.rr(c, r[0] + 10, r[1] + 4, r[2] - 20, r[3] - 8, 20); c.stroke(); c.restore(); }
function crossMark(c, x, y, r, p) { if (p <= 0) return; c.save(); c.translate(x, y); c.lineCap = 'round'; const q = Math.min(1, p * 2), q2 = Math.max(0, p * 2 - 1);
  [[10, '#0E0D0B'], [6, '#E0553D']].forEach(([lw, col]) => { c.lineWidth = lw * 1.4; c.strokeStyle = col; c.beginPath(); c.moveTo(-r, -r); c.lineTo(-r + 2 * r * q, -r + 2 * r * q); if (q2 > 0) { c.moveTo(r, -r); c.lineTo(r - 2 * r * q2, -r + 2 * r * q2); } c.stroke(); }); c.restore(); }
// indicateur rond « assistive touch »
function touchDot(g, x, y, vis, press) {
  if (vis <= 0) return;
  g.save(); g.globalAlpha = vis; g.translate(x, y); const sc = 1 - 0.18 * press; g.scale(sc, sc);
  g.fillStyle = 'rgba(28,32,48,.66)'; ST.rr(g, -46, -46, 92, 92, 28); g.fill(); g.lineWidth = 4; g.strokeStyle = INKC; ST.rr(g, -46, -46, 92, 92, 28); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill();
  g.restore();
}

// ---------- A1 · cuisine inondée, 8 h ----------
function leaA1(t) {
  const s0 = 0.18, ph0 = w0('l00', 7) - 0.35;                       // surprise, puis elle sort son téléphone
  const sur = prog(t, s0, s0 + 0.12) * (1 - prog(t, 1.9, 2.3));
  const worried = prog(t, 1.2, 1.7);
  const cheek = SM(t, [[0.2, 0], [0.55, 1], [ph0 - 0.3, 1], [ph0 + 0.2, 0]]);
  const phn = SM(t, [[ph0, 0], [ph0 + 0.55, 1]]);
  const look = SM(t, [[0, 0], [0.4, 1], [ph0, 1], [ph0 + 0.4, 0]]);   // regarde l'eau, puis l'écran
  const armL = cheek > 0.02 ? { sh: lerp(10, -8, cheek), el: lerp(-10, -148, E.smooth(t - 0.03, [[0.2, 0], [0.55, 1], [ph0 - 0.3, 1], [ph0 + 0.2, 0]])), hand: cheek > .5 ? 'fist' : 'relax', front: cheek > 0.25 }
    : { sh: 10 + Math.sin(t * 2.2) * 1.5, el: -10, hand: 'relax' };
  const armR = { sh: lerp(12, 30, phn) + Math.sin(t * 1.4) * 1.2, el: E.lag(t, [[ph0, -12], [ph0 + 0.55, 118]], 0.04), hand: 'hold', prop: 'phone', front: phn > 0.3, hrot: 25 * phn };
  const tap = t > ph0 + 0.8 ? Math.max(0, Math.sin((t - ph0) * 9)) * 0.5 : 0;
  let lid = 0.12 - 0.1 * sur; lid = Math.max(lid, blinkAt(t, 2.6), blinkAt(t, 3.9), blinkAt(t, 5.0));
  return {
    x: 300, y: 1740, s: 1.36,
    lean: SM(t, [[0, 1], [0.2, -4], [0.6, -1], [ph0, 1], [ph0 + 0.5, 3]]), bob: Math.sin(t * 2 * Math.PI / 2.4) * 2 + keys(t, [[0, 0], [0.18, 0], [0.28, -8, 'out'], [0.6, 0, 'io']]),
    head: { turn: lerp(0.3, 0.55, look) - 0.15 * phn, rot: lerp(-2, 9, look) + lerp(0, 10, phn) + (t > s0 ? Math.sin((t - s0) * 15) * 3 * Math.exp(-(t - s0) * 5) : 0), dy: -8 * sur },
    face: { lidL: lid, lidR: lid, px: lerp(0.4, 0.8, look) - 0.5 * phn, py: lerp(0.1, 0.7, look) + 0.2 * phn,
      browL: { dy: -14 * sur - 5 * worried, rot: 14 * worried }, browR: { dy: -14 * sur - 5 * worried, rot: 14 * worried },
      mouth: sur > 0.3 ? 'o' : (phn > 0.5 ? 'flat' : 'worried'), mouthOpen: sur + tap * 0 },
    armR, armL
  };
}
// eau au sol + jet sous l'évier (coordonnées de la cuisine)
function drawFlood(g, t) {
  const lvl = 0.55 + 0.45 * E.ease.out(clamp((t - 0.1) / 2.2));
  const y0 = 1690 - 26 * lvl;
  g.save();
  g.beginPath(); g.moveTo(-120, 1900);
  for (let x = -120; x <= 1200; x += 30) g.lineTo(x, y0 + Math.sin(x * 0.012 + t * 3) * 6 + Math.sin(x * 0.031 - t * 2.2) * 3);
  g.lineTo(1200, 1900); g.closePath();
  g.fillStyle = 'rgba(110,170,230,.55)'; g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(30,60,110,.9)'; g.stroke();
  // reflets
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const x = (i * 157 + t * 40) % 1300 - 100, y = y0 + 40 + (i % 3) * 38; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60 + (i % 2) * 40, y); g.stroke(); }
  // ronds dans l'eau
  for (let k = 0; k < 4; k++) { const ph = ((t * 0.9 + k * 0.27) % 1), cx = 520 + k * 170 - (k % 2) * 260, cy = y0 + 70 + (k % 2) * 40; g.globalAlpha = (1 - ph) * 0.8; g.strokeStyle = '#E6F3FF'; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, cy, 30 + ph * 110, 7 + ph * 22, 0, 0, 7); g.stroke(); }
  g.restore();
  // jet sous l'évier
  if (t > 0.1) {
    g.save(); g.strokeStyle = '#CFE6FF'; g.lineWidth = 9; g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const u = ((t * 2.1 + i / 7) % 1), a = -1.1 - i * 0.12, sp = 300 + i * 25, x = 760 + Math.cos(a) * sp * u * -0.6, y = 1470 + Math.sin(a) * sp * u * 0.5 + 520 * u * u; g.globalAlpha = 1 - u; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 18); g.stroke(); }
    g.restore();
  }
}
async function renderA1(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, s = W / vb[2];
  g.drawImage(A.bgA1, 0, 0);
  const tt = Math.min(t, P.live[1]);
  g.save(); g.translate(-vb[0] * s, -vb[1] * s); g.scale(s, s); drawDrips(g, 2.55 + (tt % 1.1)); drawFlood(g, tt); g.restore();
  const spr = await BDK.sprite((x) => Human('lea', leaA1(Math.min(x, P.live[1]))), tt, pspeed(leaA1, tt) > 6 ? 5 : pspeed(leaA1, tt) > 1.5 ? 3 : 1, 0.4 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  // l'eau recouvre les pieds
  g.save(); g.translate(-vb[0] * s, -vb[1] * s); g.scale(s, s); g.beginPath(); g.rect(-120, 1700, 1400, 300); g.clip(); g.globalAlpha = 0.5; drawFlood(g, tt); g.restore();
}

// ---------- A2 · la recherche : trois plombiers, pas de Marc ----------
function phA2(t) {
  const enter = clamp((t - (TL.tr0 + 0.12)) / 0.55);
  let x = 420, y = 760 + Math.sin(t * 1.5) * 5 + (1 - ease.back(enter)) * 900, rot = Math.sin(t * 1.1) * 0.01 - 0.02 + (1 - ease.out(enter)) * 0.15;
  const ti = w0('l01', 7); if (t > ti && t < ti + 0.35) { const u = t - ti; x += Math.sin(u * 70) * 14 * Math.exp(-u * 12); }
  return { x, y, rot, sc: 0.98 };
}
async function renderA2(g, t, P) {
  const k = P.k;
  g.drawImage(A.bgA2, 0, 0);
  const ph = phA2(t);
  g.save(); g.globalCompositeOperation = 'screen'; [[440, .07], [360, .08], [290, .1]].forEach(([r, al]) => { g.fillStyle = `rgba(190,230,255,${al})`; g.beginPath(); g.ellipse(ph.x * k, ph.y * k, r * k, r * 1.55 * k, 0, 0, 7); g.fill(); }); g.restore();
  drawPhone(g, k, ph, (c) => {
    c.drawImage(A.g.sans, 0, 0);
    // les trois fiches s'allument une à une sur « Trois plombiers »
    [0, 1, 2].forEach((i) => glowRect(c, [0, GP.sans.rows[i], 540, 215], '#4C8DF6', Math.sin(Math.PI * clamp((t - w0('l01', 0) - i * 0.22) / 0.7)) * 0.9));
    // « Introuvable » : l'écran se voile de rouge
    const ti = w0('l01', 7), r = prog(t, ti, ti + 0.25) * (1 - prog(t, TL.tr1 + 0.2, TL.tr1 + 0.5));
    if (r > 0) { c.save(); c.globalAlpha = 0.18 * r; c.fillStyle = '#E0553D'; c.fillRect(0, 0, 540, 1170); c.restore(); }
  });
}

// ---------- B1 · la fiche de Marc est vide ----------
function phB1(t) {
  const enter = clamp((t - (TL.tr1 + 0.05)) / 0.5);
  return { x: 420, y: 800 + Math.sin(t * 1.4) * 4 + (1 - ease.back(enter)) * 850, rot: 0.025 + Math.sin(t * 1.0) * 0.008 - (1 - ease.out(enter)) * 0.12, sc: 0.9 };
}
const B1X = () => [[w0('l02', 8), GP.vide.photos], [w0('l02', 10), GP.vide.horaires], [w0('l02', 13), GP.vide.site]];
async function renderB1(g, t, P) {
  const k = P.k;
  g.drawImage(A.bgB1, 0, 0);
  const ph = phB1(t);
  drawPhone(g, k, ph, (c) => {
    c.drawImage(A.g.vide, 0, 0);
    B1X().forEach(([t0, r]) => { glowRect(c, r, '#E0553D', prog(t, t0 - 0.05, t0 + 0.15) * (0.75 + 0.25 * Math.sin(t * 9)) * (1 - prog(t, w0('l03', 0), w0('l03', 0) + 0.3) * 0.6));
      crossMark(c, r[0] + r[2] - 60, r[1] + r[3] / 2, r[3] > 100 ? 40 : 22, ease.out(prog(t, t0, t0 + 0.3))); });
    // « Google ne la montre presque jamais » : la fiche s'efface
    const d = prog(t, w0('l03', 6), w0('l03', 8) + 0.2);
    if (d > 0) { c.save(); c.globalAlpha = 0.62 * d; c.fillStyle = '#E9ECF1'; c.fillRect(0, 150, 540, 1020); c.restore(); }
  });
}
// encart : Marc dépité sous son petit nuage
async function renderMarcInset(g, t, w, h) {
  g.fillStyle = '#DDE6EE'; g.fillRect(0, 0, w, h);
  BDK.halftone(g, w, h, { color: '#7A8CA8', step: 11, alpha: 0.4, fn: (x, y) => 0.2 + 0.6 * y });
  const p = { x: 200, y: 640, s: 0.62, head: { turn: 0.25, rot: 8 + Math.sin(t * 2) * 1.5 }, face: { mouth: 'frown', lidL: 0.35, lidR: 0.35, py: 0.6, px: 0.3, browL: { dy: 2, rot: 14 }, browR: { dy: 2, rot: 14 } },
    armR: { sh: 15, el: -125, hand: 'hold', prop: 'phone', front: true }, armL: { sh: 8, el: -6, hand: 'relax' } };
  const spr = await BDK.sprite(() => Human('marc', p), t, 1, 0, [40, 180, 320, 320], w, h, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  g.save(); g.translate(w * 0.74, h * 0.2 + Math.sin(t * 2.5) * 4); g.fillStyle = '#8E9AAE'; g.strokeStyle = INKC; g.lineWidth = 4;
  g.beginPath(); g.arc(-22, 6, 20, 0, 7); g.arc(4, -6, 26, 0, 7); g.arc(30, 6, 20, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#8E9AAE'; g.fillRect(-36, 4, 70, 20);
  g.strokeStyle = '#5B8FD6'; g.lineWidth = 3.5; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const yy = 34 + ((t * 120 + i * 17) % 40); g.beginPath(); g.moveTo(-24 + i * 16, yy); g.lineTo(-28 + i * 16, yy + 10); g.stroke(); }
  g.restore();
}

// ---------- B2 · atelier : Gaspard et la fiche qui se remplit ----------
function gaspB2(t) {
  const t0 = TL.jump;
  const J = gaspardJump(t, t0, 270, 1600, 1);
  const pres = SM(t, [[TL.pres, 0], [TL.pres + 0.55, 1]]);
  const tags = TL.tags;
  let look = 0; tags.forEach((c) => { look += Math.sin(clamp((t - c) / 0.55) * Math.PI) * 0.8; });
  const thumb = SM(t, [[TL.thumb, 0], [TL.thumb + 0.35, 1]]);
  const hop = tags.reduce((a, c) => a + (t > c && t < c + 0.3 ? Math.sin((t - c) / 0.3 * Math.PI) : 0), 0);
  const lid = Math.max(J.landed ? 0.08 : 0, blinkAt(t, TL.pres + 0.9), blinkAt(t, TL.thumb + 0.8));
  const talk = t > w0('l04', 0) && t < w1('l04', 1) ? 0.35 + 0.4 * Math.abs(Math.sin(t * 13)) : 0;
  const armR = J.landed ? { sh: lerp(16, 80, pres) + Math.sin(t * 2) * 2, el: lerp(-6, -24, E.smooth(t - 0.05, [[TL.pres, 0], [TL.pres + 0.55, 1]])), hand: pres > 0.4 ? 'open' : 'relax', hrot: 25 * pres, front: pres > 0.2 } : { sh: 150, el: 15, hand: 'open' };
  let armL = J.landed ? { sh: SM(t, [[J.tl, 60], [J.tl + 0.35, 18], [J.tl + 0.9, 26]]), el: E.lag(t, [[J.tl, 10], [J.tl + 0.35, -8], [J.tl + 0.9, -104]], 0.05), hand: t > J.tl + 0.6 ? 'fist' : 'open' } : { sh: 70, el: 20, hand: 'open' };
  if (thumb > 0) armL = { sh: lerp(26, 120, thumb), el: lerp(-104, 30, E.smooth(t - 0.05, [[TL.thumb, 0], [TL.thumb + 0.35, 1]])), hand: thumb > 0.4 ? 'thumb' : 'fist', front: true };
  return {
    x: J.x, y: 1600, s: 1.0, air: J.air, squash: J.sq * (1 - hop * 0.05), shadow: t > t0 + 0.2,
    lean: J.landed ? SM(t, [[J.tl, 4], [J.tl + 0.3, -2], [TL.pres + 0.5, -3], [TL.tr3 + 0.7, -2]]) : lerp(-8, 4, clamp((t - t0) / 0.54)),
    bob: J.landed ? Math.sin(t * 2 * Math.PI / 2.4) * 2 : 0,
    head: { turn: lerp(0.2, 0.5, pres) - look * 0.9, rot: (J.landed ? -4 : 6) + Math.sin(t * 1.3) * 1.5 + look * 6, dy: hop * -6 },
    face: J.landed ? { mouth: thumb > 0.5 ? 'smirk' : 'open', mouthOpen: talk || (0.35 + 0.2 * Math.sin(t * 5)), lidL: Math.max(lid, thumb > 0.5 ? 0.25 : 0), lidR: lid, px: 0.7 - look * 1.6, py: -0.25 - look * 0.4, browL: { dy: -6, rot: 4 }, browR: { dy: -8 - thumb * 6, rot: 6 + thumb * 6 } }
      : { mouth: 'open', lidL: 0, lidR: 0, browL: { dy: -12 }, browR: { dy: -12 }, py: -.4 },
    armR, armL, tail: 12 + Math.sin(t * 2 * Math.PI * 1.1) * 8, legs: J.landed ? {} : { l: 18, r: 10 }
  };
}
function phB2(t) {   // en unités de case (atelier : x + 80, y − 300)
  const u = clamp((t - (w0('l04', 2) - 0.2)) / 0.55);
  return { x: lerp(1580, 925, ease.back(u)), y: 680 + Math.sin(t * 1.6) * 4, rot: lerp(0.3, 0.03, ease.out(u)), sc: 0.8, u };
}
const B2ROWS = () => [GP.plein.photos, GP.plein.horaires, GP.plein.site];
async function renderB2(g, t, P, o2 = {}) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, s = W / vb[2];
  g.drawImage(A.bgB2, 0, 0);
  g.save(); g.globalCompositeOperation = 'screen';
  for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(255,240,190,${0.10 + 0.04 * noise(t * .8 + i, i)})`; g.beginPath(); g.moveTo((720 + i * 100 - vb[0]) * s, 0); g.lineTo((790 + i * 100 - vb[0]) * s, 0); g.lineTo((300 + i * 200 - vb[0]) * s, H); g.lineTo((160 + i * 200 - vb[0]) * s, H); g.closePath(); g.fill(); }
  g.restore();
  const ph = phB2(t);
  if (ph.u > 0) {
    drawPhone(g, P.k, ph, (c) => {
      const wp = ease.io(prog(t, TL.remplir, TL.remplir + 0.7)), yW = 150 + wp * 1020;      // la fiche se remplit de haut en bas
      c.drawImage(A.g.vide, 0, 0);
      if (wp > 0) { c.save(); c.beginPath(); c.rect(0, 0, 540, yW); c.clip(); c.drawImage(A.g.plein, 0, 0); c.restore();
        if (wp < 1) { c.save(); c.fillStyle = BDK.OR; c.shadowColor = '#F4CF57'; c.shadowBlur = 30; c.fillRect(0, yW - 4, 540, 8); c.restore(); } }
      TL.tags.forEach((t0, i) => glowRect(c, B2ROWS()[i], '#F4CF57', prog(t, t0 - 0.05, t0 + 0.15) * (0.8 + 0.2 * Math.sin(t * 8)) * (1 - prog(t, TL.tr3, TL.tr3 + 0.3))));
    });
  }
  if (!o2.noGaspard) {
    const spr = await BDK.sprite((x) => Gaspard(gaspB2(x)), t, (() => { const v = pspeed(gaspB2, t); return v > 30 ? 6 : v > 10 ? 4 : v > 3 ? 3 : 1; })(), 0.3 / 30, vb, W, H, Gaspard.defs);
    g.drawImage(spr, 0, 0);
    const tl = TL.jump + 0.54, v = t - tl;
    if (v > 0 && v < 0.6) { g.save(); g.translate(-vb[0] * s, -vb[1] * s); g.scale(s, s); for (let i = 0; i < 8; i++) { const d = (i % 2 ? 1 : -1) * (50 + i * 15), q = ease.out(v / 0.6); g.globalAlpha = (1 - q) * 0.9; g.fillStyle = '#FFF3D6'; g.strokeStyle = INKC; g.lineWidth = 3; g.beginPath(); g.arc(300 + d * (0.6 + q), 1604 - q * 34 - (i % 3) * 8, (12 + i * 2) * (0.6 + q), 0, 7); g.fill(); g.stroke(); } g.restore(); }
  }
}

// ---------- C1 · une publication chaque semaine ----------
function phC1(t) {
  const enter = clamp((t - (TL.tr3 + 0.3)) / 0.5);
  return { x: 420, y: 790 + Math.sin(t * 1.5) * 4 + (1 - ease.back(enter)) * 820, rot: -0.03 + Math.sin(t * 1.1) * 0.008 + (1 - ease.out(enter)) * 0.14, sc: 0.9 };
}
async function renderC1(g, t, P) {
  g.drawImage(A.bgC1, 0, 0);
  const ph = phC1(t);
  g.save(); g.globalCompositeOperation = 'screen'; [[430, .08], [340, .1]].forEach(([r, al]) => { g.fillStyle = `rgba(255,226,150,${al})`; g.beginPath(); g.ellipse(ph.x * P.k, ph.y * P.k, r * P.k, r * 1.5 * P.k, 0, 0, 7); g.fill(); }); g.restore();
  drawPhone(g, P.k, ph, (c) => {
    // l'écran défile jusqu'aux « Mises à jour »
    const sc = ease.io(prog(t, TL.tr3 + 0.7, w0('l06', 3)));
    c.drawImage(A.g.plein, 0, -sc * 408);
    c.save(); c.globalAlpha = sc; c.drawImage(A.g.maj, 0, 0); c.restore();
    glowRect(c, GP.maj.post, '#F4CF57', prog(t, w0('l06', 3) - 0.05, w0('l06', 3) + 0.2) * (0.8 + 0.2 * Math.sin(t * 8)));
  });
}

// ---------- C2 · Marc, premier sur la carte, et l'appel ----------
function marcC2(t) { return marc7(t - TL.dring + 24.95); }
function phC2(t) { return { x: 975, y: 700 + Math.sin(t * 1.5) * 4, rot: 0.04 + Math.sin(t * 1.2) * 0.006, sc: 0.62 }; }
function tapC2(t) {   // pastille : arrive sur « Appeler », appuie, repart
  const a = TL.tap - 0.55; if (t < a || t > TL.tap + 0.7) return null;
  const vis = Math.min(clamp((t - a) / 0.15), clamp((TL.tap + 0.7 - t) / 0.2));
  const sx = SM(t, [[a, 300], [TL.tap - 0.05, GP.marc.appel[0]]]), sy = SM(t, [[a, 1080], [TL.tap - 0.05, GP.marc.appel[1]]]);
  const press = t > TL.tap && t < TL.tap + 0.22 ? Math.sin((t - TL.tap) / 0.22 * Math.PI) : 0;
  return { sx, sy, vis, press };
}
async function renderC2(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, k = P.k;
  g.drawImage(A.bgC2, 0, 0);
  const spr = await BDK.sprite((x) => Human('marc', marcC2(x)), t, pspeed(marcC2, t) > 6 ? 5 : pspeed(marcC2, t) > 1.5 ? 3 : 1, 0.4 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  const sp = SM(t, [[TL.split, 0], [TL.split + 0.33, 1]]);
  if (sp > 0) {
    const off = (1 - sp) * W * 0.7;
    const x0 = W * 0.56 + off, x1 = W * 0.47 + off;
    g.save(); g.beginPath(); g.moveTo(x0, 0); g.lineTo(W + 20, 0); g.lineTo(W + 20, H); g.lineTo(x1, H); g.closePath(); g.clip();
    g.translate(off * 0.5, 0); g.drawImage(A.bgC2b, 0, 0);
    const ph = phC2(t);
    drawPhone(g, k, ph, (c) => {
      c.drawImage(A.g.marc, 0, 0);
      glowRect(c, [0, GP.marc.row[0], 540, GP.marc.row[1] - GP.marc.row[0]], '#F4CF57', prog(t, TL.trouve - 0.05, TL.trouve + 0.2) * (0.8 + 0.2 * Math.sin(t * 8)));
      // épingle de Marc qui rebondit
      const b = t > TL.trouve ? Math.abs(Math.sin((t - TL.trouve) * 9)) * 26 * Math.exp(-(t - TL.trouve) * 3) : 0;
      if (b > 0.5) { c.save(); c.translate(GP.marc.pin[0], GP.marc.pin[1] - b); c.fillStyle = '#1a73e8'; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-26, -30, -24, -62, 0, -62); c.bezierCurveTo(24, -62, 26, -30, 0, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -40, 9, 0, 7); c.fill(); c.restore(); }
      const tp = tapC2(t);
      if (tp) touchDot(c, tp.sx, tp.sy, tp.vis, tp.press);
      [TL.tap].forEach((tt) => { const u = (t - tt) / 0.45; if (u < 0 || u > 1) return; c.save(); c.globalAlpha = (1 - u) * 0.9; c.strokeStyle = '#1a73e8'; c.lineWidth = 6 * (1 - u) + 1; c.beginPath(); c.arc(GP.marc.appel[0], GP.marc.appel[1], 40 + u * 90, 0, 7); c.stroke(); c.restore(); });
    });
    g.restore();
    g.save(); g.lineWidth = 26; g.strokeStyle = '#F3EAD6'; g.beginPath(); g.moveTo(x0, -10); g.lineTo(x1, H + 10); g.stroke();
    g.lineWidth = 8; g.strokeStyle = INKC; [-15, 15].forEach((d) => { g.beginPath(); g.moveTo(x0 + d, -10); g.lineTo(x1 + d, H + 10); g.stroke(); }); g.restore();
  }
}
const RENDER = { A1: renderA1, A2: renderA2, B1: renderB1, B2: renderB2, C1: renderC1, C2: renderC2 };
