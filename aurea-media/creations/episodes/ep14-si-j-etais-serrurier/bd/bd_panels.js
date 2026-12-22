// ================== BD PLEIN ÉCRAN · épisode 14 « si j'étais serrurier » ==================
// Nouveau principe (rétention) : chaque case fait exactement un écran (1080 × 1920). On ne voit plus de morceaux des cases
// voisines, une seule idée par plan, téléphones en gros plan. Le haut (y 280 à 560) est réservé aux grands sous-titres,
// le bas (y > 1540) et la colonne droite (x > 950 entre 1000 et 1540) ne portent aucun texte important.
const INKC = '#0E0D0B';
const blinkAt = (t, tb) => { const u = (t - tb) / 0.13; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
const hsh = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const GUT = 44, PW = 1080, PH_ = 1920;
const LIVE = { A: [0, TL.tr0 + 0.55], B: [TL.tr0, TL.tr1 + 0.6], C: [TL.tr1, TL.tr2 + 0.5], D: [TL.tr2, TL.tr3 + 0.5], E: [TL.tr3, TL.tr4 + 0.5], F: [TL.tr4, TL.tr5 + 0.5], G: [TL.tr5, TL.tr6 + 0.5], H: [TL.tr6, TL.FIN] };
const ORDRE = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 2], [1, 2], [1, 3], [0, 3]];   // parcours en serpentin : trajets courts, toujours francs
const PANELS = {};
Object.keys(LIVE).forEach((id, i) => { const [c, r] = ORDRE[i]; PANELS[id] = { x: GUT + c * (PW + GUT), y: GUT + r * (PH_ + GUT), w: PW, h: PH_, k: 1, live: LIVE[id] }; });
const PAGE = { w: 2 * PW + 3 * GUT, h: 4 * PH_ + 5 * GUT };

function bdDay(c, w, h, col = '#B0703A') {
  c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,240,215,.12)'; c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
  BDK.halftone(c, w, h, { color: col, step: 13, alpha: 0.32, fn: (x, y) => 0.05 + 0.55 * y * y * y + 0.45 * Math.max(0, Math.hypot(x - 0.5, y - 0.4) - 0.4) });
}
function bdNight(c, w, h) {
  c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(60,80,140,.12)'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
  BDK.halftone(c, w, h, { color: '#141C40', step: 16, alpha: 0.5, fn: (x, y) => 0.2 + 0.5 * y + 0.4 * Math.max(0, Math.hypot(x - 0.5, y - 0.4) - 0.3) });
}
// fond uni dégradé + trame (cases téléphone)
function flatBG(w, h, c0, c1, dot, blobs) {
  const c = E.canvas(w, h), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.globalAlpha = 0.45; g.fillStyle = blobs; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc((i * 337) % w, (i * 611) % h, 60 + (i % 4) * 40, 0, 7); g.fill(); } g.globalAlpha = 1;
  BDK.halftone(g, w, h, { color: dot, step: 14, alpha: 0.55, fn: (x, y) => 0.1 + 0.9 * Math.max(0, Math.hypot(x - 0.5, y - 0.52) - 0.18) * 1.6 });
  return c;
}

function glowRect(c, r, col, a) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 7; c.shadowColor = col; c.shadowBlur = 22; ST.rr(c, r[0] + 4, r[1] + 2, r[2] - 8, r[3] - 4, 18); c.stroke(); c.restore(); }
const pulse = (t) => 0.8 + 0.2 * Math.sin(t * 8);
const fen = (t, a, b, fin = 0.25) => prog(t, a - 0.1, a + 0.15) * (1 - prog(t, b - fin, b));
// indicateur rond « assistive touch »
function touchDot(g, x, y, vis, press) {
  if (vis <= 0) return;
  g.save(); g.globalAlpha = vis; g.translate(x, y); const sc = 1 - 0.18 * press; g.scale(sc, sc);
  g.fillStyle = 'rgba(28,32,48,.66)'; ST.rr(g, -46, -46, 92, 92, 28); g.fill(); g.lineWidth = 4; g.strokeStyle = INKC; ST.rr(g, -46, -46, 92, 92, 28); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill();
  g.restore();
}


// ---------- téléphone en gros plan : top = haut de l'écran du téléphone, sc = échelle ; im(c) dessine en unités 540 × 1170 ----------
function gros(g, t, { x = 540, top = 640, sc = 1.55, enter = 1, rot = 0 }, dessin) {
  const e = ease.back(clamp(enter)), y = top + 585 * sc + Math.sin(t * 1.5) * 4 + (1 - e) * 1500, r = rot + Math.sin(t * 1.1) * 0.006 + (1 - ease.out(clamp(enter))) * 0.12;
  g.save(); g.translate(x, y); g.rotate(r); phoneBody(g, sc); phoneScreen(g, sc, dessin); g.restore();
  return (sx, sy) => { const dx = (sx - 270) * sc, dy = (sy - 585) * sc; return { x: x + dx * Math.cos(r) - dy * Math.sin(r), y: y + dx * Math.sin(r) + dy * Math.cos(r) }; };
}
const img = (c, im, dy = 0, a = 1) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.drawImage(im, 0, -dy, 540, 1170); c.restore(); };
const fondEcran = (c, col) => { c.fillStyle = col; c.fillRect(0, 0, 540, 1170); };
const halo = (g, x, y, r, rgb, a) => { const gr = g.createRadialGradient(x, y, 20, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, PW, PH_); };
const human = async (g, kind, fn, t) => { const s = await BDK.sprite((x) => Human(kind, fn(x)), t, pspeed(fn, t) > 6 ? 4 : 1, 0.3 / 30, [0, 0, PW, PH_], PW, PH_, Gaspard.defs); g.drawImage(s, 0, 0); };
const GOLDS = { c1: '#FFF3C4', c2: '#E2B53C' }, BLEU = { c1: '#FFFFFF', c2: '#BFD6F2' }, ROUGE = { c1: '#FFB199', c2: '#D9482B' };

function moiBase(t, o = {}) {
  const lid = Math.max(0.08, blinkAt(t, (o.b1 ?? 1.7)), blinkAt(t, (o.b2 ?? 4.1)));
  return { x: o.x ?? 420, y: o.y ?? 1700, s: o.s ?? 1.3, lean: Math.sin(t * 1.2) * 0.6, bob: Math.sin(t * 2 * Math.PI / 2.4) * 2,
    head: { turn: 0.2, rot: -2 + Math.sin(t * 1.3) * 1.5 },
    face: { mouth: 'smile', mouthOpen: 0.2, lidL: lid, lidR: lid, px: 0.5, py: 0.1, browL: { dy: -4 }, browR: { dy: -5 } },
    armR: { sh: 16, el: -12, hand: 'relax' }, armL: { sh: 16, el: -12, hand: 'relax' } };
}

// ---------- A · l'accroche : les clients passent de TOI à MOI ----------
const COUL = ['#D98A7E', '#5B8FD6', '#E9B53E', '#7FB08A', '#B07AB8', '#E27B4A', '#5FAE9A', '#D9A0B0', '#8896B8', '#C9A961'];
const PEAUX = ['#F2C3A0', '#D9A07A', '#8A5A3C', '#EDB892', '#C98E66'];
const SAUTS = Array.from({ length: 9 }, (_, i) => 0.10 + i * (TL.clients + 0.25 - 0.10) / 8.6);   // départ de chaque client
function client(g, x, y, i, s, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineWidth = 7; g.strokeStyle = INKC; g.lineJoin = 'round';
  g.fillStyle = COUL[i % 10]; g.beginPath(); g.moveTo(-54, 84); g.quadraticCurveTo(-56, 22, 0, 22); g.quadraticCurveTo(56, 22, 54, 84); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = PEAUX[i % 5]; g.beginPath(); g.arc(0, -12, 41, 0, 7); g.fill(); g.stroke();
  g.fillStyle = ['#3A2A22', '#B87B3E', '#1E1614', '#7A4A26'][i % 4]; g.beginPath(); g.arc(0, -17, 41, Math.PI * 1.03, Math.PI * 1.97); g.quadraticCurveTo(0, -40, -40, -20); g.fill(); g.stroke();
  g.fillStyle = INKC; [-14, 14].forEach((d) => { g.beginPath(); g.arc(d, -8, 5, 0, 7); g.fill(); }); g.lineWidth = 5; g.beginPath(); g.arc(0, 4, 12, 0.2, Math.PI - 0.2); g.stroke();
  g.restore();
}
function toiA(t) {
  const n = SAUTS.filter((s) => t > s).length, choc = SM(t, [[0.2, 0], [0.7, 1]]);
  const p = moiBase(t, { x: 262, y: 1900, s: 1.3, b1: 1.2, b2: 2.9 });
  p.head.turn = lerp(0.15, 0.5, choc); p.head.rot = -4 - 3 * choc; p.face.mouth = n > 4 ? 'o' : 'worried'; p.face.mouthOpen = 0.55; p.face.px = 0.7; p.face.py = -0.6;
  p.face.browL = { dy: -8, rot: 14 }; p.face.browR = { dy: -8, rot: 14 };
  p.armL = { sh: 24, el: -14, hand: 'open' }; p.armR = { sh: lerp(16, 96, choc), el: -20 + Math.sin(t * 7) * 8, hand: 'open', front: true };
  return p;
}
function moiA(t) {
  const p = moiBase(t, { x: 806, y: 1900, s: 1.3, b1: 1.7, b2: 3.4 });
  const cl = SM(t, [[0.05, 0], [0.4, 1]]), saut = SAUTS.reduce((a, s) => { const u = (t - s - 0.62) / 0.25; return u > 0 && u < 1 ? Math.max(a, Math.sin(u * Math.PI)) : a; }, 0);
  p.y -= saut * 12; p.head.turn = -0.25; p.head.rot = 3; p.face.px = -0.5; p.face.py = -0.35;
  const talk = t > 0.1 && t < VT.l00.f; p.face.mouth = talk ? 'open' : 'smile'; p.face.mouthOpen = talk ? 0.25 + 0.35 * Math.abs(Math.sin(t * 9)) : 0.3;
  p.armL = { sh: lerp(16, 128, cl), el: -22 + Math.sin(t * 5) * 6, hand: 'open' }; p.armR = { sh: 34, el: -96, hand: 'fist', front: true };
  return p;
}
function compteur(g, x, y, lab, n, col, t, tl) {
  const b = Math.exp(-Math.max(0, t - tl) * 9) * (t >= tl ? 1 : 0);
  g.save(); g.translate(x, y); g.scale(1 + 0.12 * b, 1 + 0.12 * b); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 20; g.shadowOffsetY = 8; g.fillStyle = col; ST.rr(g, -190, -62, 380, 124, 34); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 7; g.strokeStyle = INKC; ST.rr(g, -190, -62, 380, 124, 34); g.stroke();
  g.fillStyle = '#fff'; g.font = `800 46px ${BDK.TITLE}`; g.textAlign = 'left'; g.fillText(lab, -160, 3); g.font = '104px Bangers'; g.textAlign = 'right'; g.fillText(String(n), 160, 5); g.restore();
}
async function renderA(g, t) {
  // fond coupé en deux : bleu froid chez toi, or chez moi
  g.drawImage(A.fA1, 0, 0); g.save(); g.beginPath(); g.moveTo(600, 0); g.lineTo(1080, 0); g.lineTo(1080, 1920); g.lineTo(480, 1920); g.closePath(); g.clip(); g.drawImage(A.fA2, 0, 0); g.restore();
  g.save(); g.lineWidth = 16; g.strokeStyle = INKC; g.beginPath(); g.moveTo(600, -10); g.lineTo(480, 1930); g.stroke(); g.restore();
  g.save(); g.globalAlpha = 0.5; g.beginPath(); g.moveTo(600, 0); g.lineTo(1080, 0); g.lineTo(1080, 1920); g.lineTo(480, 1920); g.clip(); BDK.burstLines(g, 806, 1250, 330, 900, 34, t, { color: '#FFF3C4', alpha: 0.5 }); g.restore();
  await human(g, 'toi', toiA, t); await human(g, 'moi', moiA, t);
  let parti = 0, arr = 0, tp = -9, ta = -9;
  SAUTS.forEach((s0, i) => {
    const u = (t - s0) / 0.62; if (u > 0) { parti++; tp = s0; } if (u >= 1) { arr++; ta = s0 + 0.62; }
    if (u <= 0 || u >= 1.12) return;
    const x = lerp(250, 830, ease.io(clamp(u))), y = lerp(1000, 980, clamp(u)) - Math.sin(clamp(u) * Math.PI) * 235, s = 1.25 * (u > 1 ? 1 - (u - 1) / 0.12 : Math.min(1, 0.6 + u * 3));
    client(g, x, y, i, Math.max(0.01, s), (u - 0.5) * 0.7);
  });
  compteur(g, 236, 1480, 'TOI', 12 - parti, '#C23F27', t, tp); compteur(g, 760, 1480, 'MOI', 3 + arr, '#1F7A4D', t, ta);
}

// ---------- B · Julie bloquée dehors, 23 h ----------
function julieB(t) {
  const lid = Math.max(0.06, blinkAt(t, TL.julie + 0.9), blinkAt(t, TL.h23 + 0.7)), sec = Math.sin(t * 34) * (t < TL.h23 ? 1 : 0);
  const tel = SM(t, [[TL.h23 + 0.2, 0], [TL.h23 + 0.6, 1]]);
  return { x: 330, y: 1700, s: 1.55, lean: 3 + sec * 0.8, bob: Math.sin(t * 2.4) * 2,
    head: { turn: lerp(0.45, 0.12, tel), rot: lerp(-3, 6, tel) + sec },
    face: { mouth: t < TL.h23 ? 'o' : 'worried', mouthOpen: 0.5, lidL: lid, lidR: lid, px: lerp(0.8, 0.2, tel), py: lerp(0.2, 0.7, tel), browL: { dy: -9, rot: 14 }, browR: { dy: -9, rot: 14 } },
    armL: { sh: lerp(20, 34, tel), el: lerp(-20, -130, tel), hand: tel > 0.4 ? 'hold' : 'open', prop: tel > 0.4 ? 'phoneScreen' : undefined, front: true, hrot: -12 * tel },
    armR: { sh: lerp(82, 40, tel) + sec * 1.5, el: lerp(-6, -60, tel), hand: 'fist', front: true } };
}
async function renderB(g, t) {
  g.drawImage(A.bgB, 0, 0);
  halo(g, 700, 1060, 420, '255,220,140', 0.22);
  await human(g, 'julie', julieB, t);
  FX.vibre(g, 700, 1050, 74, t, TL.bloquee - 0.1, TL.h23 - 0.1);
  FX.eclat(g, 820, 800, 175, t, TL.bloquee - 0.02, TL.h23 - 0.05, { c1: '#FFFFFF', c2: '#D6E6FA', n: 14, sx: 1.25, seed: 4 });
  BDK.sfx(g, 'BLOQUÉE !', 820, 800, t, TL.bloquee, Object.assign({ fs: 84, rot: -0.08, tOut: TL.h23 - 0.05 }, BLEU));
  BDK.pill(g, 805, 760, '23:00', t, TL.h23, { fs: 74, gold: true, rot0: 0.4, tilt: 0.04, icon: (c, fs) => { c.strokeStyle = '#141412'; c.lineWidth = fs * 0.1; c.beginPath(); c.arc(0, 0, fs * 0.36, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -fs * 0.22); c.moveTo(0, 0); c.lineTo(fs * 0.16, fs * 0.06); c.stroke(); } });
}

// ---------- C · Google : la saisie, puis 1 · trouvé en premier ----------
async function renderC(g, t) {
  g.drawImage(A.fC, 0, 0);
  const res = TL.trouve - 0.3, foc = ease.io(prog(t, TL.premier - 0.25, TL.premier + 0.25)), hs = 1080;
  const sc = t < res ? 1.72 : lerp(1.6, 1.86, foc), mot = 'serrurier';
  const pt = gros(g, t, { top: 640, sc, enter: (t - TL.tr1 - 0.12) / 0.5 }, (c) => {
    const n = Math.round(clamp((t - TL.mot + 0.15) / Math.max(0.3, TL.motF - TL.mot + 0.05)) * mot.length), fini = n >= mot.length && t > TL.motF + 0.1;
    if (t < res + 0.3) {
      img(c, fini ? A.g['saisie-sugg'] : A.g.saisie);
      if (!fini) { c.fillStyle = '#fff'; c.fillRect(76, 156, 335, 40); c.font = '400 24px Roboto, Arial, sans-serif'; c.fillStyle = '#202124'; c.textBaseline = 'middle'; c.fillText(mot.slice(0, n), 78, 176); const cw = c.measureText(mot.slice(0, n)).width; if (n || Math.floor(t * 3) % 2 === 0) { c.fillStyle = '#1a73e8'; c.fillRect(81 + cw, 163, 3, 26); } }
      glowRect(c, [14, 134, 512, 84], '#F4CF57', fen(t, TL.mot - 0.1, res) * pulse(t));
    }
    if (t >= res) {
      const q = ease.out(prog(t, res, res + 0.32)), sy = lerp(0, 345, foc);
      c.save(); c.translate(0, (1 - q) * hs); fondEcran(c, '#fff'); img(c, A.g['google-moi'], sy); glowRect(c, [2, 613 - sy, 536, 215], '#F4CF57', prog(t, TL.premier - 0.1, TL.premier + 0.1) * pulse(t)); c.restore();
    }
  });
  badge(g, t, 1, TL.un + 0.6, TL.tr2 + 0.5);
  FX.eclat(g, 800, 1480, 165, t, TL.premier + 0.05, 99, { c1: '#FFF3D0', c2: '#F6E3B0', n: 14, sx: 1.25, seed: 9, tilt: 0.05 });
  BDK.sfx(g, 'N°1 !', 800, 1480, t, TL.premier + 0.05, Object.assign({ fs: 150, rot: 0.08 }, GOLDS));
  FX.pluie(g, 760, 1420, 300, t, TL.premier + 0.12, 8);
}
// numéro du point, toujours visible dans le coin du téléphone
function badge(g, t, n, t0, t1) {
  const P = ST.pop(t, t0, t1, { freq: 2.6, damp: 8, rot0: -0.4, tilt: -0.06 }); if (!P) return;
  g.save(); g.translate(122, 672); g.rotate(P.rot); g.scale(P.s, P.s); g.globalAlpha = P.a; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 8;
  g.fillStyle = BDK.OR; g.beginPath(); g.arc(0, 0, 76, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 8; g.strokeStyle = INKC; g.stroke();
  g.fillStyle = '#141412'; g.font = '112px Bangers'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), -2, 6); g.restore();
}

// ---------- D · ChatGPT : la même réponse ----------
async function renderD(g, t) {
  g.drawImage(A.fD, 0, 0);
  const t2 = TL.chat - 0.12, foc = ease.io(prog(t, t2 + 0.1, t2 + 0.5));
  gros(g, t, { top: 640, sc: 1.56, enter: (t - TL.tr2 - 0.05) / 0.42 }, (c) => {
    fondEcran(c, '#fff'); const sy = 215 * foc; img(c, t < t2 ? A.g.chat1 : A.g.chat2, sy);
    if (t < t2) { c.fillStyle = '#0d0d0d'; const r = 11 + 3 * Math.sin(t * 12); c.beginPath(); c.arc(44, 385, r, 0, 7); c.fill(); }
    glowRect(c, [16, 418 - sy, 508, 306], '#F4CF57', prog(t, t2 + 0.3, t2 + 0.5) * pulse(t));
  });
  badge(g, t, 1, -9, TL.tr3 + 0.5);
  FX.pluie(g, 540, 1180, 430, t, t2 + 0.35, 9);
}

// ---------- E · 2 : j'arrive en moins de 30 minutes ----------
const ROUTE = [[40, 525], [118, 474], [214, 430], [286, 392], [372, 372], [432, 352]];
function surRoute(u) { let L = [], tot = 0; for (let i = 1; i < ROUTE.length; i++) { const d = Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]); L.push(d); tot += d; } let r = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (r <= L[i] || i === L.length - 1) { const q = r / L[i]; return [lerp(ROUTE[i][0], ROUTE[i + 1][0], q), lerp(ROUTE[i][1], ROUTE[i + 1][1], q)]; } r -= L[i]; } }
function camionnette(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 5; c.strokeStyle = INKC; c.lineJoin = 'round'; c.fillStyle = '#0f6b5c';
  c.beginPath(); c.moveTo(-46, 18); c.lineTo(-46, -26); c.lineTo(14, -26); c.lineTo(34, -6); c.lineTo(46, 0); c.lineTo(46, 18); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#CFE6F5'; c.beginPath(); c.moveTo(12, -19); c.lineTo(28, -4); c.lineTo(12, -4); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(-26, -8, 6, 0, 7); c.moveTo(-20, -4); c.lineTo(-6, 7); c.stroke();
  [-26, 26].forEach((d) => { c.fillStyle = '#22252F'; c.strokeStyle = INKC; c.lineWidth = 4; c.beginPath(); c.arc(d, 18, 11, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#C9CFDA'; c.beginPath(); c.arc(d, 18, 4, 0, 7); c.fill(); }); c.restore();
}
async function renderE(g, t) {
  g.drawImage(A.fE, 0, 0);
  const u = ease.io(prog(t, TL.arrive - 0.35, TL.demi + 0.55)), foc = ease.io(prog(t, TL.arrive + 0.35, TL.demi)), sy = lerp(130, 285, foc);
  gros(g, t, { top: 640, sc: lerp(1.5, 1.54, foc), enter: (t - TL.tr3 - 0.05) / 0.42 }, (c) => {
    fondEcran(c, '#f5f6f8'); img(c, A.g.arrivee, sy);
    c.save(); c.beginPath(); c.rect(0, 158 - sy, 540, 392); c.clip(); c.translate(0, -sy); c.lineCap = 'round'; c.lineJoin = 'round';
    const tr = (col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); ROUTE.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); }; tr('#fff', 18); tr('#1a73e8', 10);
    const [ax, ay] = ROUTE[ROUTE.length - 1]; c.fillStyle = '#ea4335'; c.strokeStyle = INKC; c.lineWidth = 4; const pb = Math.abs(Math.sin(t * 4)) * 8; c.beginPath(); c.arc(ax, ay - 40 - pb, 21, Math.PI * 0.85, Math.PI * 0.15); c.lineTo(ax, ay - pb); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ax, ay - 41 - pb, 8, 0, 7); c.fill();
    const [vx, vy] = surRoute(u * 0.93); camionnette(c, vx, vy - 14 + Math.sin(t * 30) * 1.2, 1.05); c.restore();
    glowRect(c, [18, 548 - sy, 504, 238], '#F4CF57', prog(t, TL.demi - 0.15, TL.demi + 0.1) * pulse(t));
  });
  badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5);
  FX.pluie(g, 540, 1330, 400, t, TL.demi + 0.1, 8);
}

// ---------- F · 3 : les prix, puis elle appelle ----------
async function renderF(g, t) {
  g.drawImage(A.fF, 0, 0);
  const vers = ease.io(prog(t, TL.surprise + 0.25, TL.donc + 0.15)), ap = TL.appelle + 0.12, sy = lerp(180, 385, vers);
  const pt = gros(g, t, { top: 640, sc: 1.44, enter: (t - TL.tr4 - 0.05) / 0.42 }, (c) => {
    fondEcran(c, '#f5f6f8'); img(c, A.g.prix, sy);
    glowRect(c, [16, 260 - sy, 508, 442], '#F4CF57', fen(t, TL.prix, TL.pas) * pulse(t));
    glowRect(c, [16, 262 - sy, 508, 108], '#F4CF57', fen(t, TL.pas, TL.donc) * pulse(t));
    glowRect(c, [16, 795 - sy, 508, 108], '#F4CF57', fen(t, TL.donc - 0.1, ap) * pulse(t));
    if (t > ap) { const q = ease.out(prog(t, ap, ap + 0.22)); c.save(); c.globalAlpha = q; img(c, A.g.appel, 100); c.restore(); }
  });
  badge(g, t, 3, TL.trois + 0.6, TL.donc);
  FX.eclat(g, 600, 1330, 205, t, TL.pas + 0.06, TL.donc - 0.2, { c1: '#FFF3D0', c2: '#F6E3B0', n: 16, sx: 1.7, seed: 6, tilt: -0.05 });
  BDK.sfx(g, 'ZÉRO SURPRISE', 600, 1330, t, TL.pas + 0.06, Object.assign({ fs: 96, rot: -0.05, tOut: TL.donc - 0.2 }, GOLDS));
  if (t > TL.donc - 0.1 && t < ap + 0.12) { const p = pt(400, 860 - sy), pr = prog(t, TL.appelle - 0.02, TL.appelle + 0.06); g.save(); g.translate(p.x, p.y); g.scale(1.5, 1.5); touchDot(g, 0, 0, fen(t, TL.donc, ap + 0.12, 0.1), pr); g.restore(); }
  FX.vibre(g, 540, 1300, 190, t, ap + 0.1, TL.tr5 + 0.5);
}

// ---------- G · toi, tu n'as rien vu ----------
function toiG(t) {
  const lid = Math.max(0.2, blinkAt(t, TL.toi + 0.8), blinkAt(t, TL.jamais + 0.9)), h = SM(t, [[TL.jamais - 0.1, 0], [TL.jamais + 0.3, 1]]);
  return { x: 250, y: 2010, s: 1.62, lean: 2, bob: Math.sin(t * 1.8) * 3, head: { turn: 0.35, rot: 5 + 5 * h }, face: { mouth: 'worried', mouthOpen: 0.3, lidL: lid, lidR: lid, px: 0.8, py: 0.35, browL: { dy: -5, rot: 14 }, browR: { dy: -5, rot: 14 } },
    armL: { sh: 18, el: -14, hand: 'relax' }, armR: { sh: lerp(18, 44, h), el: lerp(-14, -96, h), hand: 'open', front: true } };
}
async function renderG(g, t) {
  g.drawImage(A.fG, 0, 0); halo(g, 735, 1150, 640, '120,150,230', 0.30);
  await human(g, 'toi', toiG, t);
  gros(g, t, { x: 752, top: 660, sc: 1.0, rot: 0.03, enter: (t - TL.tr5 - 0.05) / 0.42 }, (c) => { fondEcran(c, '#080a14'); img(c, A.g.vide, 40); glowRect(c, [26, 399, 487, 178], '#E0553D', prog(t, TL.jamais - 0.1, TL.jamais + 0.1) * pulse(t)); });
  FX.eclat(g, 560, 1310, 185, t, TL.cherchait - 0.05, 99, { c1: '#FFD9CE', c2: '#FFB9A6', n: 15, sx: 1.6, seed: 2, tilt: -0.05 });
  BDK.sfx(g, '1 CLIENT PERDU', 560, 1310, t, TL.cherchait - 0.05, Object.assign({ fs: 92, rot: -0.05 }, ROUGE));
}

// ---------- H · la solution ----------
function gaspH(t) {
  const t0 = TL.solution - 0.25, tl = t0 + 0.42, u = clamp((t - t0) / 0.42), lid = Math.max(0.06, blinkAt(t, tl + 1.3), blinkAt(t, tl + 3.9), blinkAt(t, tl + 6));
  const sq = t < tl ? 1.1 : 1 - 0.14 * Math.exp(-(t - tl) * 9) * Math.cos((t - tl) * 26), mon = SM(t, [[tl, 0], [tl + 0.3, 1]]);
  return { x: lerp(-260, 215, ease.out(u)), y: 1880 - Math.sin(u * Math.PI) * 190, s: 1.12, squash: sq, lean: t < tl ? 8 : 1, bob: Math.sin(t * 2.6) * 3, head: { turn: 0.3, rot: 2 + Math.sin(t * 2.1) * 2 },
    face: { mouth: Math.sin(t * 9) > 0 && t < VT.l06.f ? 'open' : 'smile', mouthOpen: 0.45, lidL: lid, lidR: lid, px: 0.6, browL: { dy: -8 }, browR: { dy: -9 } },
    armR: { sh: lerp(20, 112, mon) + Math.sin(t * 3) * 5, el: -14, hand: 'open', front: true }, armL: { sh: 26, el: -100, hand: 'fist' }, tail: 14 + Math.sin(t * 7) * 9, legs: {}, shadow: false };
}
function carteIA(g, y, nom, coul, t, t0, t1) {
  const q = ease.back(prog(t, t0 - 0.12, t0 + 0.24)), s = prog(t, t1, t1 + 0.22); if (q <= 0 || s >= 1) return;
  g.save(); g.translate(500 + (1 - q) * 1100 - ease.in(s) * 1200, y); g.rotate((1 - q) * 0.08); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 30; g.shadowOffsetY = 12; g.fillStyle = '#fff'; ST.rr(g, -430, -98, 860, 196, 44); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 8; g.strokeStyle = INKC; ST.rr(g, -430, -98, 860, 196, 44); g.stroke();
  g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `800 86px ${BDK.TITLE}`; let x = -385; [...nom].forEach((l, i) => { g.fillStyle = Array.isArray(coul) ? coul[i % coul.length] : coul; g.fillText(l, x, 4); x += g.measureText(l).width - 1; });
  const k = ST.pop(t, t0 + 0.2, 1e9, { freq: 3, damp: 8 }); if (k) { g.save(); g.translate(330, 0); g.scale(k.s, k.s); g.fillStyle = '#1F9D62'; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = INKC; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 15; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-26, 2); g.lineTo(-7, 22); g.lineTo(28, -20); g.stroke(); g.restore(); }
  g.restore();
}
function notifH(g, y, txt, ic, t, t0) {
  const q = ease.back(prog(t, t0, t0 + 0.32)); if (q <= 0) return;
  g.save(); g.globalAlpha = Math.min(1, q); g.translate(330 - (1 - q) * 500, y); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 24; g.shadowOffsetY = 9; g.fillStyle = '#fff'; ST.rr(g, -270, -62, 540, 124, 36); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 6; g.strokeStyle = INKC; ST.rr(g, -270, -62, 540, 124, 36); g.stroke();
  g.fillStyle = '#1F9D62'; ST.rr(g, -248, -40, 80, 80, 22); g.fill(); g.font = '46px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ic, -208, 4); g.textAlign = 'left'; g.fillStyle = '#141412'; g.font = `800 50px ${BDK.TITLE}`; g.fillText(txt, -146, 4); g.restore();
}
async function renderH(g, t) {
  g.drawImage(A.fH, 0, 0); g.save(); BDK.burstLines(g, 700, 1150, 420, 1000, 40, t, { color: '#FFF3C4', alpha: 0.45 }); g.restore();
  const tc = TL.donne - 0.15;   // fin des trois cartes
  const pt = gros(g, t, { x: 712, top: 640, sc: 1.1, rot: 0.02, enter: (t - TL.site2 + 0.35) / 0.42 }, (c) => { const sy = lerp(0, 300, ease.io(prog(t, TL.donne, TL.envie + 0.1))); fondEcran(c, '#f5f6f8'); img(c, A.g.accueil, sy); glowRect(c, [16, 874 - sy, 508, 108], '#F4CF57', prog(t, TL.envie - 0.2, TL.envie) * pulse(t)); });
  const spr = await E.blurredSprite((x) => Gaspard(gaspH(x)), t, t < TL.solution + 0.3 ? 5 : 1, 0.3 / 30, Gaspard.defs); g.drawImage(spr, 0, 0);
  FX.eclat(g, 300, 900, 180, t, TL.perf - 0.15, TL.pense - 0.05, { c1: '#FFF3D0', c2: '#F6E3B0', n: 15, sx: 1.4, seed: 7, tilt: -0.08 });
  BDK.sfx(g, 'RAPIDE !', 300, 900, t, TL.perf - 0.15, Object.assign({ fs: 116, rot: -0.09, tOut: TL.pense - 0.05 }, GOLDS));
  carteIA(g, 760, 'Google', ['#4285F4', '#EA4335', '#FBBC05', '#4285F4', '#34A853', '#EA4335'], t, TL.google3, tc);
  carteIA(g, 985, 'ChatGPT', '#0D0D0D', t, TL.chat2, tc + 0.05); carteIA(g, 1210, 'Claude', '#C15F3C', t, TL.claude, tc + 0.1);
  notifH(g, 760, 'Nouvel appel', '📞', t, TL.envie - 0.05); notifH(g, 910, 'Nouveau devis', '📝', t, TL.envie + 0.3); notifH(g, 1060, 'Nouvel appel', '📞', t, TL.contacter - 0.05);
}
const RENDER = { A: renderA, B: renderB, C: renderC, D: renderD, E: renderE, F: renderF, G: renderG, H: renderH };
