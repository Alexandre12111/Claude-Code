// ================== BD PLANCHE · épisode 13 « si j'ouvrais une entreprise de chauffage » ==================
// La ligne de temps (TL) est dans tl.js. 8 cases sur 4 rangées : une idée par case, téléphones en grand.
const RT = { cuts: [], N: [], P: 0.5 };
function nt(o) { return o; }
function ot(n) { return n; }
const INKC = '#0E0D0B';
const blinkAt = (t, tb) => { const u = (t - tb) / 0.13; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
const WR = (id, a, b, hl = []) => VT[id].w.slice(a, b).map((w, i) => ({ w, t0: VT[id].m[Math.min(a + i, VT[id].m.length - 1)][0], hl: hl.includes(a + i) }));

const PANELS = {
  A1: { x: 60, y: 60, w: 840, h: 1440, k: 1.35, vb: [360, 470, 620, 1063], live: [0, TL.tr0 + 0.55] },
  A2: { x: 940, y: 60, w: 1240, h: 1440, k: 1.25, vb: [-80, 300, 1240, 1440], live: [TL.tr0, TL.tr1 + 0.55] },
  B1: { x: 60, y: 1540, w: 840, h: 1400, k: 1.35, live: [TL.tr1, TL.tr2 + 0.3] },
  B2: { x: 940, y: 1540, w: 1240, h: 1400, k: 1.25, vb: [-80, 300, 1240, 1400], live: [TL.tr2, TL.tr3 + 0.85] },
  C1: { x: 60, y: 2980, w: 1240, h: 1360, k: 1.25, vb: [-40, 560, 1180, 1294], live: [TL.tr3, TL.tr4 + 0.55] },
  C2: { x: 1340, y: 2980, w: 840, h: 1360, k: 1.35, live: [TL.tr4, TL.tr5 + 0.55] },
  D1: { x: 60, y: 4380, w: 1240, h: 1360, k: 1.25, vb: [-80, 420, 1240, 1360], live: [TL.tr5, TL.tr6 + 0.5] },
  D2: { x: 1340, y: 4380, w: 840, h: 1360, k: 1.35, live: [TL.tr6, TL.FIN] }
};
const PAGE = { w: 2240, h: 5800 };

// positions des éléments dans les captures (pixels de l'écran 540 × 1170), relevées par sites/capturer.js
const GP = {
  google: { renov: [0, 613, 540, 215], parc: [0, 828, 540, 215], allo: [0, 1043, 540, 215] },
  moi: { carte: [22, 336, 496, 277], pin: [288, 386, 36, 47], fiche: [0, 613, 540, 215] },
  saisie: { q: [78, 162, 335, 28] },
  zones: { zones: [0, 374, 540, 328], delai: [12, 764, 516, 88] },
  prix: { liste: [0, 200, 540, 560], ligne: [12, 222, 516, 90], appel: [14, 958, 512, 78] },
  notif: [17, 375, 507, 119]
};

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
function phoneGlow(g, ph, k, rgb, al = [0.07, 0.08, 0.1]) {
  g.save(); g.globalCompositeOperation = 'screen'; [[440, al[0]], [360, al[1]], [290, al[2]]].forEach(([r, a]) => { g.fillStyle = `rgba(${rgb},${a})`; g.beginPath(); g.ellipse(ph.x * k, ph.y * k, r * k, r * 1.55 * k, 0, 0, 7); g.fill(); }); g.restore();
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

// ---------- la panne de chaudière : écran qui passe en erreur, voyant rouge, froid qui gagne la pièce (coordonnées du décor de cuisine 1080 × 1920) ----------
const PRISE = { x: 670, y: 700 };   // l'écran de la chaudière
const hsh = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const toP = (P, x, y) => { const f = P.w * P.k / P.vb[2]; return [(x - P.vb[0]) * f, (y - P.vb[1]) * f, f]; };
// force : 0 = chaudière en marche (flamme bleue, 58°), 1 = en panne (E01 rouge qui clignote)
function drawSparks(g, t, P, panne = 1) {
  const [X, Y, f] = toP(P, PRISE.x, PRISE.y);
  const on = panne > 0.5 ? (Math.floor(t * 2.6) % 2 === 0 ? 1 : 0.35) : 1;
  g.save();
  if (panne > 0.5) {   // halo rouge du voyant
    g.globalCompositeOperation = 'screen';
    const R = 230 * f, gr = g.createRadialGradient(X, Y, 4, X, Y, R);
    gr.addColorStop(0, `rgba(255,70,50,${0.5 * on})`); gr.addColorStop(1, 'rgba(255,40,30,0)'); g.fillStyle = gr; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill();
    g.globalCompositeOperation = 'source-over';
  } else {
    g.globalCompositeOperation = 'screen';
    const gr = g.createRadialGradient(X, Y, 4, X, Y, 150 * f); gr.addColorStop(0, 'rgba(120,200,255,.35)'); gr.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(X, Y, 150 * f, 0, 7); g.fill();
    g.globalCompositeOperation = 'source-over';
  }
  // l'écran
  g.fillStyle = '#10161C'; ST.rr(g, X - 40 * f, Y - 24 * f, 80 * f, 48 * f, 6 * f); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (panne > 0.5) {
    g.globalAlpha = on; g.fillStyle = '#FF4A3A'; g.shadowColor = '#FF4A3A'; g.shadowBlur = 14 * f;
    g.font = `800 ${30 * f}px "Plus Jakarta Sans"`; g.fillText('E01', X + 6 * f, Y + 1 * f);
    g.beginPath(); g.moveTo(X - 33 * f, Y + 10 * f); g.lineTo(X - 25 * f, Y - 6 * f); g.lineTo(X - 17 * f, Y + 10 * f); g.closePath(); g.fill();
  } else {
    g.fillStyle = '#7FD4FF'; g.shadowColor = '#7FD4FF'; g.shadowBlur = 10 * f;
    g.font = `800 ${28 * f}px "Plus Jakarta Sans"`; g.fillText('58°', X + 10 * f, Y + 1 * f);
    const fl = 1 + 0.12 * Math.sin(t * 23);   // petite flamme bleue
    g.beginPath(); g.moveTo(X - 26 * f, Y - 14 * f * fl); g.quadraticCurveTo(X - 16 * f, Y + 2 * f, X - 26 * f, Y + 12 * f); g.quadraticCurveTo(X - 36 * f, Y + 2 * f, X - 26 * f, Y - 14 * f * fl); g.fill();
  }
  g.restore();
}
// la pièce dans le noir, plus froide : voile bleu nuit, un peu plus clair près de l'écran
function drawDark(g, t, P, k = 1) {
  const W = P.w * P.k, H = P.h * P.k, [X, Y, f] = toP(P, PRISE.x, PRISE.y);
  g.save(); g.globalCompositeOperation = 'multiply';
  const gr = g.createRadialGradient(X, Y, 40 * f, X, Y, Math.max(W, H) * 0.9);
  gr.addColorStop(0, `rgba(170,190,225,${1 - 0.25 * k})`); gr.addColorStop(1, `rgba(55,75,125,${1 - 0.55 * k})`);
  g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
}
// le givre qui gagne les bords de la case (k de 0 à 1)
function drawFrost(g, t, P, k = 1) {
  if (k <= 0) return;
  const W = P.w * P.k, H = P.h * P.k, m = Math.min(W, H);
  g.save();
  const gr = g.createRadialGradient(W / 2, H / 2, m * 0.25, W / 2, H / 2, Math.hypot(W, H) * 0.55);
  gr.addColorStop(0, 'rgba(200,230,255,0)'); gr.addColorStop(1, `rgba(215,238,255,${0.55 * k})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // cristaux : branches qui poussent depuis les bords
  g.strokeStyle = `rgba(240,250,255,${0.75 * k})`; g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const side = i % 4, u = hsh(i * 3.1);
    let x = side === 0 ? u * W : side === 1 ? W : side === 2 ? u * W : 0, y = side === 0 ? 0 : side === 1 ? u * H : side === 2 ? H : u * H;
    const ang = [Math.PI / 2, Math.PI, -Math.PI / 2, 0][side] + (hsh(i * 7.3) - 0.5) * 0.9, L = m * (0.07 + 0.11 * hsh(i * 5.7)) * k;
    g.lineWidth = m * 0.006;
    const ex = x + Math.cos(ang) * L, ey = y + Math.sin(ang) * L;
    g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
    for (let j = 1; j <= 3; j++) { const q = j / 4, bx = x + Math.cos(ang) * L * q, by = y + Math.sin(ang) * L * q, bl = L * 0.32 * (1 - q * 0.5);
      g.lineWidth = m * 0.0035;
      [-0.9, 0.9].forEach((d) => { g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(ang + d) * bl, by + Math.sin(ang + d) * bl); g.stroke(); }); }
  }
  // petits flocons qui flottent
  g.fillStyle = `rgba(235,248,255,${0.8 * k})`;
  for (let i = 0; i < 22; i++) { const per = 4 + 3 * hsh(i * 2.2), u = ((t / per + hsh(i)) % 1);
    const x = (hsh(i * 9.1) * W + Math.sin(t * 0.8 + i) * 18 * P.k), y = u * H; g.beginPath(); g.arc(x, y, (2.5 + 3 * hsh(i * 4.4)) * P.k, 0, 7); g.fill(); }
  g.restore();
}
// buée qui sort de la bouche (x, y en coordonnées du décor)
function drawBreath(g, t, P, x, y, t0 = 0) {
  const [X, Y, f] = toP(P, x, y);
  g.save();
  for (let k = 0; k < 2; k++) {
    const per = 2.2, u = ((t - t0 + k * per / 2) % per) / per; if (u < 0 || u > 0.75) continue; const v = u / 0.75;
    for (let j = 0; j < 4; j++) {
      const px = X + (18 + 70 * v + j * 12 * v) * f, py = Y + (-10 * v - j * 7 * v + Math.sin(v * 6 + j) * 4) * f, r = (10 + 26 * v + j * 4) * f;
      g.globalAlpha = 0.5 * (1 - v) * (1 - j * 0.15); g.fillStyle = '#EAF4FF'; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill();
    }
  }
  g.restore();
}
// l'accroche : la chaudière s'éteint d'un coup (« CLAC ! »)
const CLAC = 0.04;
function lightA1(t) { if (t >= CLAC) return 1; return 0; }

// ---------- A1 · l'accroche : la panne ----------
async function renderA1(g, t, P) {
  g.drawImage(A.bgA1, 0, 0);
  drawDark(g, t, P, 1);
  drawSparks(g, t, P, lightA1(t));
  drawFrost(g, t, P, 0.25 + 0.75 * ease.out(prog(t, CLAC, CLAC + 2.2)));
}

// ---------- le plombier (« moi ») ----------
function moiBase(t, o = {}) {
  const lid = Math.max(0.08, blinkAt(t, (o.b1 ?? 1.7)), blinkAt(t, (o.b2 ?? 4.1)));
  return { x: o.x ?? 420, y: o.y ?? 1700, s: o.s ?? 1.3, lean: Math.sin(t * 1.2) * 0.6, bob: Math.sin(t * 2 * Math.PI / 2.4) * 2,
    head: { turn: 0.2, rot: -2 + Math.sin(t * 1.3) * 1.5 },
    face: { mouth: 'smile', mouthOpen: 0.2, lidL: lid, lidR: lid, px: 0.5, py: 0.1, browL: { dy: -4 }, browR: { dy: -5 } },
    armR: { sh: 16, el: -12, hand: 'relax' }, armL: { sh: 16, el: -12, hand: 'relax' } };
}
// A2 : il ouvre sa plomberie, fier ; à « personne », il montre le voisin du pouce
function moiA2(t) {
  const p = moiBase(t, { b1: TL.tr0 + 0.9, b2: TL.cote + 0.5 });
  const show = SM(t, [[TL.entreprise - 0.1, 0], [TL.entreprise + 0.25, 1], [TL.personne - 0.2, 1], [TL.personne + 0.15, 0]]);
  const pouce = SM(t, [[TL.personne - 0.1, 0], [TL.personne + 0.25, 1]]);
  p.armR = { sh: lerp(16, 118, show), el: lerp(-12, -18, show), hand: show > 0.4 ? 'open' : 'relax', hrot: 0 };
  p.armL = pouce > 0 ? { sh: lerp(16, 70, pouce), el: lerp(-12, -100, pouce), hand: 'point', front: true, hrot: 180 * pouce } : { sh: 16, el: -12, hand: 'relax' };
  p.head.turn = lerp(0.2, -0.25, pouce); p.face.px = lerp(0.5, -0.6, pouce);
  const talk = t > TL.entreprise - 0.1 && t < VT.l00.f;
  p.face.mouth = talk ? 'open' : 'smile'; p.face.mouthOpen = talk ? 0.25 + 0.35 * Math.abs(Math.sin(t * 11)) : 0.25;
  return p;
}
async function renderA2(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k;
  g.drawImage(A.bgA2, 0, 0);
  const tt = Math.min(t, P.live[1]);
  const spr = await BDK.sprite((x) => Human('moi', moiA2(Math.min(x, P.live[1]))), tt, pspeed(moiA2, tt) > 6 ? 4 : 1, 0.3 / 30, P.vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
}

// ---------- B1 · le problème : qui appeler ? quand ? combien ? ----------
function phB1(t) {
  const enter = clamp((t - (TL.tr1 + 0.1)) / 0.55);
  return { x: 420, y: 700 + Math.sin(t * 1.5) * 5 + (1 - ease.back(enter)) * 900, rot: -0.02 + Math.sin(t * 1.1) * 0.01 + (1 - ease.out(enter)) * 0.15, sc: 1.0 };
}
const B1Q = () => [[GP.google.renov, TL.qui - 0.3], [GP.google.parc, TL.qui - 0.05], [GP.google.allo, TL.qui + 0.2]];
async function renderB1(g, t, P) {
  g.drawImage(A.bgB1, 0, 0);
  const ph = phB1(t);
  phoneGlow(g, ph, P.k, '190,210,255');
  drawPhone(g, P.k, ph, (c) => {
    const sc = SM(t, [[TL.tr1 + 0.6, 0], [TL.qui - 0.3, 60], [TL.couter, 90]]);
    c.drawImage(A.g.google, 0, -sc);
    B1Q().forEach(([r, t0]) => { const q = prog(t, t0 - 0.05, t0 + 0.2); if (q <= 0) return;
      c.save(); c.globalAlpha = 0.14 * q; c.fillStyle = '#F4CF57'; c.fillRect(r[0], r[1] - sc, r[2], r[3]); c.restore(); });
  });
}

// ---------- B2 · « Voilà ce que je ferais ! » ----------
function moiB2(t) {
  const p = moiBase(t, { b1: TL.tr2 + 0.7, b2: TL.ferais + 0.8 });
  const up = SM(t, [[TL.voila - 0.15, 0], [TL.voila + 0.2, 1]]);
  const jump = t > TL.ferais && t < TL.ferais + 0.4 ? Math.sin((t - TL.ferais) / 0.4 * Math.PI) : 0;
  p.y -= jump * 30;
  p.armR = { sh: lerp(16, 160, up), el: lerp(-12, -8, up), hand: up > 0.4 ? 'point' : 'relax', hrot: 0 };
  p.armL = { sh: lerp(16, 30, up), el: lerp(-12, -70, up), hand: 'fist', front: true };
  p.head.rot = -4 + jump * 5; p.head.turn = 0.12;
  const talk = t > TL.voila - 0.05 && t < VT.l02.f;
  p.face.mouth = talk ? 'open' : 'smile'; p.face.mouthOpen = talk ? 0.3 + 0.35 * Math.abs(Math.sin(t * 11)) : 0.3;
  p.face.browL = { dy: -8 }; p.face.browR = { dy: -10 }; p.face.px = 0.3; p.face.py = -0.3;
  return p;
}
async function renderB2(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k;
  g.drawImage(A.bgB2, 0, 0);
  const spr = await BDK.sprite((x) => Human('moi', moiB2(x)), t, pspeed(moiB2, t) > 6 ? 4 : 1, 0.3 / 30, P.vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
}

// ---------- C1 · Julie, 23 h, une panne ----------
function julieC1(t) {
  const lid = Math.max(0.1, blinkAt(t, TL.tr3 + 0.9), blinkAt(t, TL.h23 + 0.4));
  const look = SM(t, [[TL.fuite2 - 0.2, 0], [TL.fuite2 + 0.15, 1], [TL.h23 + 0.3, 1], [TL.tape - 0.3, 0]]);   // elle regarde la prise qui crépite
  const sursaut = t > TL.fuite2 && t < TL.fuite2 + 0.35 ? Math.sin((t - TL.fuite2) / 0.35 * Math.PI) : 0;
  const frisson = Math.sin(t * 47) * 2.2 + Math.sin(t * 31) * 1.4;   // elle grelotte
  return { x: 330 + frisson, y: 1760, s: 1.3, lean: 2 + Math.sin(t * 1.1) * 0.6 + Math.sin(t * 39) * 0.5, bob: Math.sin(t * 2 * Math.PI / 2.6) * 2 - sursaut * 10,
    head: { turn: lerp(0.15, 0.55, look), rot: lerp(6, -4, look) + Math.sin(t * 1.4) * 1.2 },
    face: { mouth: look > 0.5 ? 'o' : 'worried', mouthOpen: 0.3 + 0.3 * sursaut, lidL: lid, lidR: lid, px: lerp(0.3, 0.9, look), py: lerp(0.7, -0.4, look),
      browL: { dy: -6 - 6 * sursaut, rot: 12 }, browR: { dy: -6 - 6 * sursaut, rot: 12 } },
    armR: { sh: 34, el: -132 + Math.sin(t * 1.7) * 2, hand: 'hold', prop: 'phoneScreen', front: true, hrot: -12 },
    armL: { sh: 52 + Math.sin(t * 43) * 2, el: -128, hand: 'fist', front: true } };   // bras serré contre elle, elle a froid
}
async function renderC1(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k;
  g.drawImage(A.bgC1, 0, 0);
  drawDark(g, t, P, 1);
  drawSparks(g, t, P, 1);
  const spr = await BDK.sprite((x) => Human('julie', julieC1(x)), t, pspeed(julieC1, t) > 6 ? 4 : 1, 0.3 / 30, P.vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  // lueur bleue de l'écran sur le visage
  g.save(); g.globalCompositeOperation = 'screen'; const f = W / P.vb[2], gx = (395 - P.vb[0]) * f, gy = (1080 - P.vb[1]) * f;
  const gr = g.createRadialGradient(gx, gy, 10, gx, gy, 300); gr.addColorStop(0, 'rgba(150,190,255,.28)'); gr.addColorStop(1, 'rgba(150,190,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
  drawBreath(g, t, P, BREATH.x, BREATH.y, TL.tr3);
  drawFrost(g, t, P, 0.6);
}
const BREATH = { x: 380, y: 1280 };

// ---------- C2 · le téléphone de Julie : recherche, fiche, zone et délai, prix, appel, notification ----------
function phC2(t) {
  const enter = clamp((t - (TL.tr4 + 0.1)) / 0.5);
  return { x: 420, y: 700 + Math.sin(t * 1.5) * 4 + (1 - ease.back(enter)) * 820, rot: -0.015 + Math.sin(t * 1.1) * 0.007 + (1 - ease.out(enter)) * 0.14, sc: 1.0 };
}
function slideUp(c, im, t, t0) { const q = ease.out(prog(t, t0 - 0.15, t0 + 0.3)); if (q <= 0) return false; c.save(); c.translate(0, (1 - q) * 1170); c.drawImage(im, 0, 0); c.restore(); return q >= 1; }
async function renderC2(g, t, P) {
  g.drawImage(A.bgC2, 0, 0);
  const ph = phC2(t);
  phoneGlow(g, ph, P.k, '255,226,150', [0.08, 0.1, 0.12]);
  drawPhone(g, P.k, ph, (c) => {
    // 1 : écran verrouillé, puis la saisie « plombier », les suggestions, et Ma Plomberie en tête
    c.drawImage(A.g.verrou, 0, 0);
    if (t > TL.tape - 0.2) {
      const mot = 'chauffagiste', n = Math.round(clamp((t - TL.tape) / Math.max(0.3, TL.plombierF - TL.tape)) * mot.length);
      c.drawImage(n >= mot.length && t > TL.plombierF + 0.05 ? A.g.saisiesugg : A.g.saisie, 0, 0);
      if (!(n >= mot.length && t > TL.plombierF + 0.05)) {
        const [qx, qy, qw, qh] = GP.saisie.q; c.fillStyle = '#fff'; c.fillRect(qx - 2, qy - 6, qw, qh + 12);
        c.font = '400 22px Roboto'; c.fillStyle = '#202124'; c.textBaseline = 'middle'; c.fillText(mot.slice(0, n), qx, qy + qh / 2);
        const cw = c.measureText(mot.slice(0, n)).width; if (Math.floor(t * 3) % 2 === 0 || n < mot.length) { c.fillStyle = '#1a73e8'; c.fillRect(qx + cw + 2, qy + 2, 2.5, qh - 4); }
      }
    }
    if (t > TL.google1 - 0.25) slideUp(c, A.g.googlemoi, t, TL.google1 - 0.05);
    glowRect(c, GP.moi.fiche, '#F4CF57', fen(t, TL.moi, TL.deux - 0.1) * pulse(t));
    // 2 : zone et délai
    if (t > TL.deux - 0.3) slideUp(c, A.g.zones, t, TL.deux);
    glowRect(c, GP.zones.zones, '#F4CF57', fen(t, TL.zone, TL.delai) * pulse(t));
    glowRect(c, GP.zones.delai, '#F4CF57', fen(t, TL.delai, TL.trois - 0.1) * pulse(t));
    // 3 : les prix
    if (t > TL.trois - 0.3) slideUp(c, A.g.prix, t, TL.trois);
    glowRect(c, GP.prix.liste, '#F4CF57', fen(t, TL.prix, TL.recherche) * pulse(t));
    glowRect(c, GP.prix.ligne, '#F4CF57', fen(t, TL.recherche, TL.appelle) * pulse(t));
    // l'appel : on touche « Appeler »
    glowRect(c, GP.prix.appel, '#FFFFFF', fen(t, TL.appelle - 0.15, TL.recoit - 0.25, 0.1) * pulse(t));
    // la notification sur l'écran verrouillé
    if (t > TL.recoit - 0.3) {
      const q = ease.out(prog(t, TL.recoit - 0.3, TL.recoit - 0.1));
      c.save(); c.globalAlpha = q; c.drawImage(A.g.verrou2, 0, 0); c.restore();
      const qn = ease.back(prog(t, TL.recoit - 0.08, TL.recoit + 0.3)); const [nx, ny, nw, nh] = GP.notif;
      if (qn > 0) { c.save(); c.globalAlpha = Math.min(1, qn * 1.4); c.translate(0, (1 - qn) * -260); c.drawImage(A.g.verrounotif, nx - 4, ny - 4, nw + 8, nh + 8, nx - 4, ny - 4, nw + 8, nh + 8); c.restore(); }
      glowRect(c, [nx - 8, ny - 6, nw + 16, nh + 12], '#F4CF57', fen(t, TL.min45, TL.tr5 + 0.5) * pulse(t));
    }
  });
  // le doigt (assistive touch) : saisie, puis « Appeler »
  const tap = (sx, sy) => scrToPage('C2', ph, sx, sy);
  const v1 = fen(t, TL.tape - 0.2, TL.tape + 0.3, 0.12), v2 = fen(t, TL.appelle - 0.25, TL.recoit - 0.3, 0.15);
  if (v1 > 0) { const p = tap(400, 176); touchDot(g, (p.x - P.x) * P.k, (p.y - P.y) * P.k, v1, prog(t, TL.tape - 0.1, TL.tape - 0.02) * (1 - prog(t, TL.tape + 0.08, TL.tape + 0.16))); }
  if (v2 > 0) { const p = tap(270, 997); touchDot(g, (p.x - P.x) * P.k, (p.y - P.y) * P.k, v2, prog(t, TL.appelle, TL.appelle + 0.08) * (1 - prog(t, TL.appelle + 0.2, TL.appelle + 0.3))); }
}

// ---------- D1 · « Car un plombier ne grandit pas qu'avec le bouche à oreille » ----------
function moiD1(t) {
  const p = moiBase(t, { x: 360, y: 1700, s: 1.25, b1: TL.tr5 + 0.8, b2: TL.bouche + 0.9 });
  const non = SM(t, [[TL.grandit - 0.1, 0], [TL.grandit + 0.25, 1], [TL.il - 0.3, 1], [TL.il, 0]]);
  const wag = Math.sin((t - TL.grandit) * 14) * 16 * non;
  p.armR = { sh: lerp(16, 64, non), el: lerp(-12, -118, non), hand: non > 0.4 ? 'point' : 'relax', front: true, hrot: wag };
  p.armL = { sh: 22, el: -60, hand: 'fist', front: false };
  p.head.turn = 0.15; p.head.rot = -2 + Math.sin(t * 6) * 2 * non;
  const talk = t > TL.car && t < TL.il; p.face.mouth = talk ? 'open' : 'smile'; p.face.mouthOpen = talk ? 0.25 + 0.3 * Math.abs(Math.sin(t * 11)) : 0.25;
  p.face.browL = { dy: -2, rot: -8 }; p.face.browR = { dy: -2, rot: -8 }; p.face.px = 0.6; p.face.py = 0.2;
  return p;
}
async function renderD1(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k;
  g.drawImage(A.bgD1, 0, 0);
  const spr = await BDK.sprite((x) => Human('moi', moiD1(x)), t, pspeed(moiD1, t) > 6 ? 4 : 1, 0.3 / 30, P.vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
}

// ---------- D2 · numéro 1 sur Google, et la confiance ----------
function phD2(t) {
  const enter = clamp((t - (TL.tr6 + 0.08)) / 0.45);
  return { x: 420, y: 700 + Math.sin(t * 1.5) * 4 + (1 - ease.back(enter)) * 820, rot: 0.02 + Math.sin(t * 1.2) * 0.006 + (1 - ease.out(enter)) * -0.14, sc: 1.0 };
}
async function renderD2(g, t, P) {
  g.drawImage(A.bgD2, 0, 0);
  const ph = phD2(t);
  phoneGlow(g, ph, P.k, '255,236,180', [0.1, 0.12, 0.14]);
  drawPhone(g, P.k, ph, (c) => {
    c.drawImage(A.g.googlemoi, 0, 0);
    glowRect(c, GP.moi.fiche, '#F4CF57', prog(t, TL.numero - 0.2, TL.numero + 0.1) * pulse(t));
    glowRect(c, GP.moi.pin, '#4285F4', prog(t, TL.google2 - 0.1, TL.google2 + 0.15) * pulse(t));
  });
}
const RENDER = { A1: renderA1, A2: renderA2, B1: renderB1, B2: renderB2, C1: renderC1, C2: renderC2, D1: renderD1, D2: renderD2 };
