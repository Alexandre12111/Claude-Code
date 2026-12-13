// ================== BD PLANCHE · épisode 9 « 11 appels, 0 chantier » (plombier, pourquoi un site) ==================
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
    tr1: L.l01.f + 0.30,          // A2 → B1 : volet de trame
    tr2: L.l02.f + 0.30,          // B1 → B2 : coup de fouet
    tr3: L.l04.f + 0.10,          // B2 → C1 : plongée
    tr4: L.l06.f + 0.08,          // C1 → C2 : coup de fouet
    tr5: L.l08.d - 1.98           // recul sur toute la planche, puis Gaspard sort et parle
  };
  o.FIN = o.tr5 + 1.30;           // Gaspard saute hors de la planche (FT(l08.d) = 34,72)
  o.D = (L.l08.f - L.l08.d) + 0.35;   // temps de parole de Gaspard : le final est allongé d'autant
  o.END = o.FIN + 2.45 + o.D;
  o.bzz0 = 0.12;                  // accroche : le téléphone vibre par terre
  o.evier = w0('l00', 5);         // « sous un évier »
  o.sonne = w0('l00', 9) - 0.05;  // « Son téléphone sonne »
  o.q = [w0('l01', 4), w0('l01', 6), w0('l01', 8)];   // la zone, le prix, les horaires
  o.onze = w0('l02', 0);
  o.zero = w0('l02', 5);
  o.signe = w0('l02', 7);
  o.theo = w0('l03', 0);
  o.site = w0('l03', 9);          // « il a un site » : le téléphone arrive
  o.tout = w0('l04', 3);
  o.blocs = [w0('l04', 6), w0('l04', 8), w0('l04', 10)];
  o.ring = w0('l05', 2) - 0.1;    // le téléphone de Théo sonne
  o.vrai = w0('l05', 7);          // « un vrai chantier » : il décroche
  o.assist = w0('l06', 4);
  o.jour = w0('l06', 10);
  o.trois = w0('l07', 4);
  o.marc = w0('l07', 8);          // « Marc, il rappelle encore »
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
  infos: { zones: [22, 227, 496, 173], tarifs: [22, 478, 496, 233], horaires: [22, 788, 496, 169], sz: [0, 155, 540, 251], st: [0, 406, 540, 310], sh: [0, 716, 540, 246] },
  appel: { accepter: [352, 872, 105, 144] },
  devis: [[17, 535, 507, 87], [17, 435, 507, 87], [17, 309, 507, 114]],   // du plus ancien au plus récent
  haut: { devis: [22, 498, 282, 69] }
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


// petit téléphone posé par terre qui vibre (A1), dessiné en unités de case
function floorPhone(g, x, y, s, t) {
  const v = Math.max(...[TL.bzz0, TL.sonne].map((t0) => (t > t0 && t < t0 + 1.2 ? Math.abs(Math.sin((t - t0) * 70)) * (1 - (t - t0) / 1.2) : 0)));
  g.save(); g.translate(x + Math.sin(t * 90) * 6 * v, y); g.rotate(-0.35 + Math.sin(t * 80) * 0.05 * v); g.scale(s, s);
  g.fillStyle = INKC; ST.rr(g, -58, -100, 116, 200, 22); g.fill();
  g.fillStyle = v > 0.02 || (t > TL.sonne && t < TL.tr0 + 0.5) ? '#BFF0CF' : '#2A3A4A'; ST.rr(g, -48, -88, 96, 176, 14); g.fill();
  if (v > 0.02 || t > TL.sonne) { g.fillStyle = '#1F8A4C'; g.beginPath(); g.arc(0, 40, 18, 0, 7); g.fill(); g.fillStyle = '#142'; g.font = `700 22px ${BDK.MONO}`; g.textAlign = 'center'; g.fillText('☎', 0, -20); }
  g.restore();
  if (v > 0.05) { g.save(); g.strokeStyle = INKC; g.lineWidth = 6 * s; g.lineCap = 'round'; g.globalAlpha = Math.min(1, v * 2);
    [-1, 1].forEach((d) => [0, 1].forEach((i) => { g.beginPath(); g.arc(x, y, (130 + i * 40) * s, d > 0 ? -0.5 : Math.PI - 0.5, d > 0 ? 0.5 : Math.PI + 0.5); g.stroke(); })); g.restore(); }
}

// ---------- A1 · cuisine, 10 h : Marc sous l'évier, le téléphone sonne ----------
function marcA1(t) {
  const look = SM(t, [[0, 0], [TL.bzz0 + 0.1, 0.8], [0.9, 0.8], [1.3, 0], [TL.sonne - 0.1, 0], [TL.sonne + 0.3, 1]]);
  const work = Math.sin(t * 7) * (1 - look);
  const agace = prog(t, TL.sonne + 0.2, TL.sonne + 0.7);
  const lid = Math.max(0.12 + 0.12 * agace, blinkAt(t, 2.1), blinkAt(t, 3.4));
  return {
    x: 330, y: 1760, s: 1.3, lean: lerp(9, 2, look) + work * 0.8, bob: Math.sin(t * 2 * Math.PI / 2.4) * 2,
    head: { turn: lerp(-0.25, -0.5, look), rot: lerp(10, 4, look) + Math.sin(t * 1.3) * 1.2 },
    face: { lidL: lid, lidR: lid, px: lerp(0.6, 0.9, look), py: lerp(0.7, 0.8, look),
      browL: { dy: -6 * look, rot: 14 * agace }, browR: { dy: -8 * look, rot: 16 * agace },
      mouth: agace > 0.5 ? 'frown' : (look > 0.5 ? 'o' : 'flat'), mouthOpen: 0.3 * look * (1 - agace) },
    armR: { sh: 62 + work * 4, el: -18 + work * 10, hand: 'fist', front: true },
    armL: { sh: lerp(20, 34, look), el: lerp(-20, -70, look), hand: 'open' }
  };
}
async function renderA1(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, s = W / vb[2];
  const tt = Math.min(t, P.live[1]);
  g.drawImage(A.bgA1, 0, 0);
  // fuite : gouttes qui jaillissent du siphon
  g.save(); g.translate(-vb[0] * s, -vb[1] * s); g.scale(s, s);
  for (let i = 0; i < 14; i++) { const u = ((tt * 1.7 + i / 14) % 1), x = 795 + (i % 3 - 1) * 14 + u * (40 + (i % 4) * 25), y = 1255 + u * u * 300 - u * 60;
    g.globalAlpha = 1 - u * 0.6; g.fillStyle = '#8FC6EE'; g.strokeStyle = INKC; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 9, 13, 0, 0, 7); g.fill(); g.stroke(); }
  g.globalAlpha = 1;
  floorPhone(g, 1000, 1610, 0.9, tt);
  g.restore();
  const spr = await BDK.sprite((x) => Human('marc', marcA1(Math.min(x, P.live[1]))), tt, pspeed(marcA1, tt) > 6 ? 5 : pspeed(marcA1, tt) > 1.5 ? 3 : 1, 0.4 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
}

// ---------- A2 · toujours les mêmes questions ----------
function phA2(t) {
  const enter = clamp((t - (TL.tr0 + 0.12)) / 0.55);
  let x = 420, y = 760 + Math.sin(t * 1.5) * 5 + (1 - ease.back(enter)) * 900, rot = Math.sin(t * 1.1) * 0.01 - 0.02 + (1 - ease.out(enter)) * 0.15;
  TL.q.forEach((ti) => { if (t > ti - 0.1 && t < ti + 0.35) { const u = t - ti + 0.1; x += Math.sin(u * 70) * 12 * Math.exp(-u * 10); } });
  return { x, y, rot, sc: 0.98 };
}
const NUMS = ['01 99 00 48 15', '01 99 00 63 02', '01 99 00 27 81'];
function callBanner(c, t, t0, num) {   // bandeau « appel entrant » en haut de l'écran
  const q = ease.back(prog(t, t0 - 0.12, t0 + 0.2)), o = 1 - prog(t, t0 + 0.9, t0 + 1.1);
  if (q <= 0 || o <= 0) return;
  c.save(); c.globalAlpha = o; c.translate(0, (1 - q) * -160);
  c.fillStyle = 'rgba(30,30,32,.94)'; ST.rr(c, 14, 54, 512, 128, 30); c.fill();
  c.fillStyle = '#8E8E93'; c.font = '500 22px Roboto, sans-serif'; c.textAlign = 'left'; c.fillText('Appel entrant · mobile', 40, 98);
  c.fillStyle = '#FFFFFF'; c.font = '600 32px Roboto, sans-serif'; c.fillText(num, 40, 142);
  [[392, '#FF3B30'], [462, '#34C759']].forEach(([x, col]) => { c.fillStyle = col; c.beginPath(); c.arc(x, 118, 30, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 26px sans-serif'; c.textAlign = 'center'; c.fillText('☎', x, 128); c.textAlign = 'left'; });
  c.restore();
}
async function renderA2(g, t, P) {
  const k = P.k;
  g.drawImage(A.bgA2, 0, 0);
  const ph = phA2(t);
  g.save(); g.globalCompositeOperation = 'screen'; [[440, .07], [360, .08], [290, .1]].forEach(([r, al]) => { g.fillStyle = `rgba(190,210,255,${al})`; g.beginPath(); g.ellipse(ph.x * k, ph.y * k, r * k, r * 1.55 * k, 0, 0, 7); g.fill(); }); g.restore();
  drawPhone(g, k, ph, (c) => {
    c.drawImage(A.g.appels, 0, 0);
    TL.q.forEach((t0, i) => callBanner(c, t, t0 - 0.15, NUMS[i]));
  });
}

// ---------- B1 · 11 appels, 0 chantier ----------
function marcB1(t) {
  const las = prog(t, TL.zero - 0.2, TL.zero + 0.4);
  const lid = Math.max(0.2 + 0.25 * las, blinkAt(t, TL.tr1 + 0.9), blinkAt(t, TL.signe + 0.5));
  return {
    x: 330, y: 2010, s: 1.85, lean: lerp(0, 5, las) + Math.sin(t * 1.3) * 0.6, bob: Math.sin(t * 2 * Math.PI / 2.6) * 2,
    head: { turn: 0.3, rot: lerp(2, 10, las) },
    face: { lidL: lid, lidR: lid, px: 0.5, py: lerp(0.2, 0.7, las),
      browL: { dy: -2, rot: -10 * las }, browR: { dy: -2, rot: -10 * las }, mouth: las > 0.5 ? 'frown' : 'worried' },
    armR: { sh: 40, el: -210, hand: 'hold', prop: 'phoneEar', front: true, hrot: -8 },
    armL: { sh: lerp(14, 20, las), el: lerp(-14, -40, las), hand: 'relax' }
  };
}
// tableau d'affichage : APPELS qui grimpe à 11, CHANTIERS qui reste à 0
function drawScore(c, t, w, h) {
  c.fillStyle = '#1B1D24'; ST.rr(c, 0, 0, w, h, 26); c.fill(); c.lineWidth = 7; c.strokeStyle = INKC; ST.rr(c, 0, 0, w, h, 26); c.stroke();
  const n = Math.round(11 * ease.out(prog(t, TL.onze - 0.7, TL.onze + 0.25)));
  const col = (x, lab, val, colr, q) => {
    c.fillStyle = '#9AA3B5'; c.font = `700 26px ${BDK.MONO}`; c.textAlign = 'center'; c.fillText(lab, x, 62);
    c.fillStyle = '#0C0D11'; ST.rr(c, x - 110, 84, 220, 170, 16); c.fill();
    c.save(); c.globalAlpha = q; c.fillStyle = colr; c.font = `800 130px ${BDK.TITLE}`; c.fillText(val, x, 222); c.restore();
  };
  col(w * 0.27, 'APPELS', String(n), '#F4CF57', prog(t, TL.onze - 0.8, TL.onze - 0.6));
  col(w * 0.73, 'CHANTIERS', '0', '#FF5A45', prog(t, TL.zero - 0.1, TL.zero + 0.15) * (0.75 + 0.25 * Math.sin(t * 12)));
  c.textAlign = 'left';
}
async function renderB1(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, k = P.k;
  g.drawImage(A.bgB1, 0, 0);
  const vb = [-60, 760, 840, 1400];
  const spr = await BDK.sprite((x) => Human('marc', marcB1(x)), t, 1, 0, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  const q = ease.back(prog(t, TL.onze - 0.9, TL.onze - 0.5));
  if (q > 0) {
    g.save(); g.translate(560 * k, 940 * k); g.scale(q * k, q * k); g.rotate(0.035 + Math.sin(t * 2) * 0.008);
    g.fillStyle = INKC; ST.rr(g, -250 + 10, -150 + 12, 500, 290, 26); g.fill();
    g.translate(-250, -150); drawScore(g, t, 500, 290); g.restore();
  }
}

// ---------- B2 · atelier : Théo et son site ----------
function theoB2(t) {
  const pres = SM(t, [[TL.site - 0.2, 0], [TL.site + 0.35, 1]]);
  let look = 0; TL.blocs.forEach((c) => { look += Math.sin(clamp((t - c) / 0.55) * Math.PI) * 0.6; });
  const lid = Math.max(0.08, blinkAt(t, TL.theo + 0.9), blinkAt(t, TL.blocs[2] + 0.8));
  const coucou = SM(t, [[TL.theo - 0.1, 0], [TL.theo + 0.25, 1], [TL.theo + 1.3, 1], [TL.theo + 1.7, 0]]);
  const wave = Math.sin(t * 2 * Math.PI * 2.2) * coucou;
  return {
    x: 330, y: 1680, s: 1.22, lean: lerp(0, -2, pres) + Math.sin(t * 1.2) * 0.6, bob: Math.sin(t * 2 * Math.PI / 2.4) * 2,
    head: { turn: lerp(0.25, -0.35, pres) - look * 0.2, rot: -3 + Math.sin(t * 1.3) * 1.5 + look * 3 },
    face: { mouth: 'smile', mouthOpen: 0.3, lidL: lid, lidR: lid, px: lerp(0.1, 0.8, pres), py: -0.1, browL: { dy: -5 }, browR: { dy: -6 } },
    armR: { sh: lerp(16, 78, pres) + Math.sin(t * 2) * 2, el: lerp(-8, -22, pres), hand: pres > 0.4 ? 'open' : 'relax', hrot: 25 * pres, front: pres > 0.2 },
    armL: coucou > 0.05 ? { sh: lerp(14, 150, coucou), el: lerp(-10, -18 + wave * 24, coucou), hand: 'open', hrot: wave * 10 } : { sh: 14, el: -12, hand: 'relax' }
  };
}
function phB2(t) {   // en unités de case
  const u = clamp((t - (TL.site - 0.25)) / 0.55);
  return { x: lerp(1580, 925, ease.back(u)), y: 680 + Math.sin(t * 1.6) * 4, rot: lerp(0.3, 0.03, ease.out(u)), sc: 0.8, u };
}
const B2ROWS = () => [GP.infos.zones, GP.infos.tarifs, GP.infos.horaires];
async function renderB2(g, t, P, o2 = {}) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, s = W / vb[2];
  g.drawImage(A.bgB2, 0, 0);
  g.save(); g.globalCompositeOperation = 'screen';
  for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(255,240,190,${0.10 + 0.04 * noise(t * .8 + i, i)})`; g.beginPath(); g.moveTo((720 + i * 100 - vb[0]) * s, 0); g.lineTo((790 + i * 100 - vb[0]) * s, 0); g.lineTo((300 + i * 200 - vb[0]) * s, H); g.lineTo((160 + i * 200 - vb[0]) * s, H); g.closePath(); g.fill(); }
  g.restore();
  const spr = await BDK.sprite((x) => Human('theo', theoB2(x)), t, pspeed(theoB2, t) > 6 ? 4 : 1, 0.3 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  const ph = phB2(t);
  if (ph.u > 0) {
    drawPhone(g, P.k, ph, (c) => {
      c.drawImage(A.g.ivide, 0, 0);
      B2ROWS().forEach((r, i) => { const q = ease.out(prog(t, TL.blocs[i] - 0.08, TL.blocs[i] + 0.25)); if (q <= 0) return;
        c.save(); c.globalAlpha = q; c.beginPath(); c.rect(r[0] - 2, r[1], r[2] + 4, r[3] + 1); c.clip(); c.translate((1 - q) * 60, 0); c.drawImage(A.g.infos, 0, 0); c.restore();
        glowRect(c, r, '#F4CF57', prog(t, TL.blocs[i] - 0.05, TL.blocs[i] + 0.15) * (0.8 + 0.2 * Math.sin(t * 8)) * (1 - prog(t, TL.tr3 - 0.2, TL.tr3 + 0.1))); });
    });
  }
}

// ---------- C1 · le téléphone de Théo sonne : un vrai chantier ----------
function phC1(t) {
  const enter = clamp((t - (TL.tr3 + 0.3)) / 0.5);
  let x = 420; const y = 790 + Math.sin(t * 1.5) * 4 + (1 - ease.back(enter)) * 820;
  if (t > TL.ring && t < TL.vrai) x += Math.sin(t * 60) * 7;
  return { x, y, rot: -0.03 + Math.sin(t * 1.1) * 0.008 + (1 - ease.out(enter)) * 0.14, sc: 0.9 };
}
function tapC1(t) {   // pastille : arrive sur « Accepter » et appuie
  const tp = TL.vrai - 0.15, a = tp - 0.55; if (t < a || t > tp + 0.6) return null;
  const vis = Math.min(clamp((t - a) / 0.15), clamp((tp + 0.6 - t) / 0.2));
  const r = GP.appel.accepter, bx = r[0] + r[2] / 2, by = r[1] + 38;
  return { sx: SM(t, [[a, 300], [tp - 0.05, bx]]), sy: SM(t, [[a, 1100], [tp - 0.05, by]]), vis, press: t > tp && t < tp + 0.22 ? Math.sin((t - tp) / 0.22 * Math.PI) : 0 };
}
async function renderC1(g, t, P) {
  g.drawImage(A.bgC1, 0, 0);
  const ph = phC1(t);
  g.save(); g.globalCompositeOperation = 'screen'; [[430, .08], [340, .1]].forEach(([r, al]) => { g.fillStyle = `rgba(255,226,150,${al})`; g.beginPath(); g.ellipse(ph.x * P.k, ph.y * P.k, r * P.k, r * 1.5 * P.k, 0, 0, 7); g.fill(); }); g.restore();
  drawPhone(g, P.k, ph, (c) => {
    // appel entrant, puis (« assistant ») le site qui répond à sa place
    const sw = ease.io(prog(t, TL.assist - 0.6, TL.assist - 0.2));
    c.drawImage(A.g.appel, 0, 0);
    const r = GP.appel.accepter;
    const u = ((t - TL.ring) % 0.9) / 0.9; if (t > TL.ring && t < TL.vrai) { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = '#34C759'; c.lineWidth = 6; c.beginPath(); c.arc(r[0] + r[2] / 2, r[1] + 38, 40 + u * 70, 0, 7); c.stroke(); c.restore(); }
    const tp = tapC1(t); if (tp) touchDot(c, tp.sx, tp.sy, tp.vis, tp.press);
    if (sw > 0) { c.save(); c.globalAlpha = sw; c.drawImage(A.g.haut, 0, 0); c.restore();
      glowRect(c, [0, 150, 540, 1000], '#F4CF57', prog(t, TL.jour - 0.1, TL.jour + 0.25) * (1 - prog(t, TL.tr4, TL.tr4 + 0.3)) * (0.85 + 0.15 * Math.sin(t * 7))); }
  });
}

// ---------- C2 · le soir : Marc rappelle encore, Théo a 3 demandes de devis ----------
function marcC2(t) { return marc7(t - (TL.marc - 0.5) + 25.28); }
function phC2(t) { return { x: 975, y: 700 + Math.sin(t * 1.5) * 4, rot: 0.04 + Math.sin(t * 1.2) * 0.006, sc: 0.62 }; }
async function renderC2(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, k = P.k;
  g.drawImage(A.bgC2, 0, 0);
  const spr = await BDK.sprite((x) => Human('marc', marcC2(x)), t, pspeed(marcC2, t) > 6 ? 5 : pspeed(marcC2, t) > 1.5 ? 3 : 1, 0.4 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  const sp = SM(t, [[TL.tr4 + 0.15, 0], [TL.tr4 + 0.48, 1]]);
  if (sp > 0) {
    const off = (1 - sp) * W * 0.7;
    const x0 = W * 0.56 + off, x1 = W * 0.47 + off;
    g.save(); g.beginPath(); g.moveTo(x0, 0); g.lineTo(W + 20, 0); g.lineTo(W + 20, H); g.lineTo(x1, H); g.closePath(); g.clip();
    g.translate(off * 0.5, 0); g.drawImage(A.bgC2b, 0, 0);
    const ph = phC2(t);
    drawPhone(g, k, ph, (c) => {
      c.drawImage(A.g.verrou, 0, 0);
      GP.devis.forEach((r, i) => { const t0 = TL.trois - 0.35 + i * 0.28, q = ease.back(prog(t, t0, t0 + 0.3)); if (q <= 0) return;
        c.save(); c.beginPath(); c.rect(r[0] - 4, r[1] - 4, r[2] + 8, r[3] + 8); c.clip(); c.globalAlpha = Math.min(1, q); c.translate(0, (1 - q) * -40); c.drawImage(A.g.devis, 0, 0); c.restore();
        glowRect(c, r, '#F4CF57', prog(t, t0, t0 + 0.2) * (1 - prog(t, TL.marc - 0.3, TL.marc)) * (0.8 + 0.2 * Math.sin(t * 8))); });
    });
    g.restore();
    g.save(); g.lineWidth = 26; g.strokeStyle = '#F3EAD6'; g.beginPath(); g.moveTo(x0, -10); g.lineTo(x1, H + 10); g.stroke();
    g.lineWidth = 8; g.strokeStyle = INKC; [-15, 15].forEach((d) => { g.beginPath(); g.moveTo(x0 + d, -10); g.lineTo(x1 + d, H + 10); g.stroke(); }); g.restore();
  }
}
const RENDER = { A1: renderA1, A2: renderA2, B1: renderB1, B2: renderB2, C1: renderC1, C2: renderC2 };
