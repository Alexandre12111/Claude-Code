// ================== BD PLANCHE · épisode 11 « si j'ouvrais une entreprise de plomberie » ==================
// Pas de recalage audio : la planche suit directement la voix calée (timing.js, généré depuis ../calage.json).
const RT = { cuts: [], N: [], P: 0.5 };
function nt(o) { return o; }
function ot(n) { return n; }
const INKC = '#0E0D0B';
const blinkAt = (t, tb) => { const u = (t - tb) / 0.13; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };

// temps des mots : w0 (début), w1 (fin), WR (mots d'un récitatif)
const w0 = (id, k) => VT[id].m[Math.min(k, VT[id].m.length - 1)][0], w1 = (id, k) => VT[id].m[Math.min(k, VT[id].m.length - 1)][1];
const WR = (id, a, b, hl = []) => VT[id].w.slice(a, b).map((w, i) => ({ w, t0: VT[id].m[Math.min(a + i, VT[id].m.length - 1)][0], hl: hl.includes(a + i) }));

// ---------- ligne de temps de la planche ----------
const TL = (() => {
  const L = VT;
  const o = {
    tr0: L.l00.f + 0.10,          // A1 → A2 : coup de fouet (le client cherche)
    tr1: L.l01.f + 0.25,          // A2 → B1 : volet de trame (le site du concurrent)
    tr2: L.l02.f + 0.30,          // B1 → B2 : coup de fouet (voilà ce que je ferais)
    tr3: L.l03.f + 0.35,          // B2 → C1 : plongée (le plan en 3 points)
    tr4: L.l06.f + 0.15,          // C1 → C2 : coup de fouet (car…)
    tr5: L.l08.d - 1.98           // recul sur toute la planche, puis Gaspard sort et parle
  };
  o.FIN = o.tr5 + 1.30;
  o.D = (L.l08.f - L.l08.d) + 0.35;   // temps de parole de Gaspard : le final est allongé d'autant
  o.END = o.FIN + 2.45 + o.D;
  o.ouvrais = w0('l00', 1); o.plomberie = w0('l00', 3); o.personne = w0('l00', 7); o.cote = w0('l00', 11);
  o.probleme = w0('l01', 1); o.souci = w0('l01', 6); o.qui = w0('l01', 14);
  o.temps = w0('l02', 1); o.couter = w0('l02', 8);
  o.voila = w0('l03', 0); o.ferais = w0('l03', 4);
  o.un = w0('l04', 0); o.site = w0('l04', 2); o.premiers = w0('l04', 8); o.google = w0('l04', 11); o.maps = w0('l04', 14);
  o.deux = w0('l05', 0); o.zones = w0('l05', 2); o.delais = w0('l05', 5); o.noir = w0('l05', 8);
  o.trois = w0('l06', 0); o.prix = w0('l06', 2); o.surprise = w0('l06', 9);
  o.car = w0('l07', 0); o.tel = w0('l07', 8); o.bouche = w0('l07', 13); o.mais = w0('l07', 16); o.num1 = w0('l07', 20); o.confiance = w0('l07', 27);
  return o;
})();

const PANELS = {
  A1: { x: 60, y: 60, w: 1240, h: 1440, k: 1.25, vb: [-80, 300, 1240, 1440], live: [0, TL.tr0 + 0.5] },
  A2: { x: 1340, y: 60, w: 840, h: 1440, k: 1.35, live: [TL.tr0, TL.tr1 + 0.3] },
  B1: { x: 60, y: 1540, w: 840, h: 1400, k: 1.35, live: [TL.tr1, TL.tr2 + 0.44] },
  B2: { x: 940, y: 1540, w: 1240, h: 1400, k: 1.25, vb: [-80, 300, 1240, 1400], live: [TL.tr2, TL.tr3 + 0.67] },
  C1: { x: 60, y: 2980, w: 840, h: 1360, k: 1.35, live: [TL.tr3, TL.tr4 + 0.36] },
  C2: { x: 940, y: 2980, w: 1240, h: 1360, k: 1.25, vb: [-80, 300, 1240, 1360], live: [TL.tr4, TL.FIN] }
};
const PAGE = { w: 2240, h: 4400 };

// positions des éléments dans les captures (pixels de l'écran 540 × 1170), relevées par sites/capturer.js
const GP = {
  google: { renov: [0, 613, 540, 215], parc: [0, 828, 540, 215], allo: [0, 1043, 540, 215] },
  moi: { carte: [22, 336, 496, 277], pin: [288, 386, 36, 47], fiche: [0, 613, 540, 215] },
  avant: { zone: [19, 629, 501, 90], delais: [19, 735, 501, 90], tarifs: [19, 842, 501, 90] },
  zones: { hero: [0, 152, 540, 222], zones: [0, 374, 540, 328], delais: [0, 702, 540, 335] },
  prix: { prix: [0, 152, 540, 681], garanties: [22, 738, 496, 90] }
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



// ---------- le plombier (« moi ») ----------
function moiBase(t, o = {}) {
  const lid = Math.max(0.08, blinkAt(t, (o.b1 ?? 1.7)), blinkAt(t, (o.b2 ?? 4.1)));
  return { x: o.x ?? 420, y: o.y ?? 1700, s: o.s ?? 1.3, lean: Math.sin(t * 1.2) * 0.6, bob: Math.sin(t * 2 * Math.PI / 2.4) * 2,
    head: { turn: 0.2, rot: -2 + Math.sin(t * 1.3) * 1.5 },
    face: { mouth: 'smile', mouthOpen: 0.2, lidL: lid, lidR: lid, px: 0.5, py: 0.1, browL: { dy: -4 }, browR: { dy: -5 } },
    armR: { sh: 16, el: -12, hand: 'relax' }, armL: { sh: 16, el: -12, hand: 'relax' } };
}
// A1 : il ouvre sa plomberie, fier ; à « personne », il montre le voisin du pouce
function moiA1(t) {
  const p = moiBase(t, { b1: 1.4, b2: 3.6 });
  const show = SM(t, [[TL.ouvrais - 0.1, 0], [TL.ouvrais + 0.25, 1], [TL.personne - 0.2, 1], [TL.personne + 0.15, 0]]);
  const pouce = SM(t, [[TL.personne - 0.1, 0], [TL.personne + 0.25, 1]]);
  p.armR = { sh: lerp(16, 118, show), el: lerp(-12, -18, show), hand: show > 0.4 ? 'open' : 'relax', hrot: 0 };
  p.armL = pouce > 0 ? { sh: lerp(16, 70, pouce), el: lerp(-12, -100, pouce), hand: 'point', front: true, hrot: 180 * pouce } : { sh: 16, el: -12, hand: 'relax' };
  p.head.turn = lerp(0.2, -0.25, pouce); p.face.px = lerp(0.5, -0.6, pouce);
  p.face.mouth = t > TL.ouvrais - 0.1 && t < VT.l00.f ? 'open' : 'smile'; p.face.mouthOpen = p.face.mouth === 'open' ? 0.25 + 0.35 * Math.abs(Math.sin(t * 11)) : 0.25;
  return p;
}
async function renderA1(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb;
  g.drawImage(A.bgA1, 0, 0);
  const tt = Math.min(t, P.live[1]);
  const spr = await BDK.sprite((x) => Human('moi', moiA1(Math.min(x, P.live[1]))), tt, pspeed(moiA1, tt) > 6 ? 4 : 1, 0.3 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
}

// ---------- A2 · Google : qui appeler ? ----------
function phA2(t) {
  const enter = clamp((t - (TL.tr0 + 0.12)) / 0.55);
  return { x: 420, y: 800 + Math.sin(t * 1.5) * 5 + (1 - ease.back(enter)) * 900, rot: -0.02 + Math.sin(t * 1.1) * 0.01 + (1 - ease.out(enter)) * 0.15, sc: 0.98 };
}
const A2Q = () => [[GP.google.renov, TL.qui - 0.45], [GP.google.parc, TL.qui - 0.2], [GP.google.allo, TL.qui + 0.05]];
async function renderA2(g, t, P) {
  const k = P.k;
  g.drawImage(A.bgA2, 0, 0);
  const ph = phA2(t);
  g.save(); g.globalCompositeOperation = 'screen'; [[440, .07], [360, .08], [290, .1]].forEach(([r, al]) => { g.fillStyle = `rgba(190,210,255,${al})`; g.beginPath(); g.ellipse(ph.x * k, ph.y * k, r * k, r * 1.55 * k, 0, 0, 7); g.fill(); }); g.restore();
  drawPhone(g, k, ph, (c) => {
    // la liste défile doucement (on hésite)
    const sc = SM(t, [[TL.tr0 + 0.6, 0], [TL.qui - 0.6, 0], [TL.qui, 0]]);
    c.drawImage(A.g.google, 0, -sc);
    A2Q().forEach(([r, t0]) => { const q = prog(t, t0 - 0.05, t0 + 0.2); if (q <= 0) return;
      c.save(); c.globalAlpha = 0.12 * q; c.fillStyle = '#F4CF57'; c.fillRect(r[0], r[1], r[2], r[3]); c.restore(); });
  });
}

// ---------- B1 · le site du concurrent : ni délais, ni prix ----------
function phB1(t) { return { x: 420, y: 760 + Math.sin(t * 1.4) * 4, rot: 0.02 + Math.sin(t * 1.1) * 0.006, sc: 1.12 }; }
const B1BAD = () => [[GP.avant.delais, TL.temps], [GP.avant.tarifs, TL.couter]];
async function renderB1(g, t, P) {
  const k = P.k;
  g.drawImage(A.bgB1, 0, 0);
  const ph = phB1(t);
  drawPhone(g, k, ph, (c) => {
    c.drawImage(A.g.avant, 0, 0);
    B1BAD().forEach(([r, t0]) => {
      const q = prog(t, t0 - 0.05, t0 + 0.2); if (q <= 0) return;
      c.save(); c.globalAlpha = 0.85 * q; c.strokeStyle = '#E0553D'; c.lineWidth = 8; c.setLineDash([18, 10]); ST.rr(c, r[0] + 2, r[1] - 4, r[2] - 4, r[3] + 8, 14); c.stroke(); c.restore();
      c.save(); c.globalAlpha = 0.16 * q * (0.7 + 0.3 * Math.sin(t * 9)); c.fillStyle = '#E0553D'; ST.rr(c, r[0] + 2, r[1] - 4, r[2] - 4, r[3] + 8, 14); c.fill(); c.restore();
    });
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
  const talk = t > TL.voila - 0.05 && t < VT.l03.f;
  p.face.mouth = talk ? 'open' : 'smile'; p.face.mouthOpen = talk ? 0.3 + 0.35 * Math.abs(Math.sin(t * 11)) : 0.3;
  p.face.browL = { dy: -8 }; p.face.browR = { dy: -10 }; p.face.px = 0.3; p.face.py = -0.3;
  return p;
}
async function renderB2(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb;
  g.drawImage(A.bgB2, 0, 0);
  const spr = await BDK.sprite((x) => Human('moi', moiB2(x)), t, pspeed(moiB2, t) > 6 ? 4 : 1, 0.3 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
}

// ---------- C1 · le plan : 1 Google, 2 zones et délais, 3 prix ----------
function phC1(t) {
  const enter = clamp((t - (TL.tr3 + 0.3)) / 0.5);
  return { x: 315, y: 770 + Math.sin(t * 1.5) * 4 + (1 - ease.back(enter)) * 820, rot: -0.02 + Math.sin(t * 1.1) * 0.008 + (1 - ease.out(enter)) * 0.14, sc: 0.85 };
}
const C1STEPS = () => [[TL.un, 'google-moi'], [TL.deux, 'zones'], [TL.trois, 'prix']];
async function renderC1(g, t, P) {
  g.drawImage(A.bgC1, 0, 0);
  const ph = phC1(t);
  g.save(); g.globalCompositeOperation = 'screen'; [[430, .08], [340, .1]].forEach(([r, al]) => { g.fillStyle = `rgba(255,226,150,${al})`; g.beginPath(); g.ellipse(ph.x * P.k, ph.y * P.k, r * P.k, r * 1.5 * P.k, 0, 0, 7); g.fill(); }); g.restore();
  drawPhone(g, P.k, ph, (c) => {
    c.drawImage(A.g.google, 0, 0);
    // 1 : « Ma Plomberie » monte en tête (la fiche glisse depuis le bas, l'épingle bleue tombe)
    const q1 = ease.out(prog(t, TL.site - 0.1, TL.site + 0.45));
    if (q1 > 0) {
      c.save(); c.beginPath(); c.rect(0, 0, 540, 1170); c.clip();
      c.globalAlpha = Math.min(1, q1 * 1.5); c.drawImage(A.g.googlemoi, 0, 0, 540, 613, 0, 0, 540, 613);
      c.globalAlpha = 1; c.drawImage(A.g.googlemoi, 0, 613, 540, 557, 0, 613 + (1 - q1) * 520, 540, 557); c.restore();
    }
    glowRect(c, GP.moi.fiche, '#F4CF57', prog(t, TL.premiers - 0.1, TL.premiers + 0.15) * (1 - prog(t, TL.deux - 0.3, TL.deux)) * (0.8 + 0.2 * Math.sin(t * 8)));
    glowRect(c, GP.moi.carte, '#4285F4', prog(t, TL.maps - 0.1, TL.maps + 0.15) * (1 - prog(t, TL.deux - 0.3, TL.deux)) * (0.8 + 0.2 * Math.sin(t * 8)));
    // 2 et 3 : les pages du site arrivent par le bas
    [[TL.deux, 'zones'], [TL.trois, 'prix']].forEach(([t0, im]) => {
      const q = ease.out(prog(t, t0 - 0.15, t0 + 0.35)); if (q <= 0) return;
      c.save(); c.translate(0, (1 - q) * 1170); c.drawImage(A.g[im], 0, 0); c.restore();
    });
    glowRect(c, GP.zones.zones, '#F4CF57', prog(t, TL.zones - 0.1, TL.zones + 0.15) * (1 - prog(t, TL.delais - 0.2, TL.delais)) * (0.8 + 0.2 * Math.sin(t * 8)));
    glowRect(c, GP.zones.delais, '#F4CF57', prog(t, TL.delais - 0.1, TL.delais + 0.15) * (1 - prog(t, TL.trois - 0.3, TL.trois)) * (0.8 + 0.2 * Math.sin(t * 8)));
    glowRect(c, [0, 200, 540, 560], '#F4CF57', prog(t, TL.prix - 0.1, TL.prix + 0.15) * (1 - prog(t, TL.tr4 - 0.2, TL.tr4 + 0.1)) * (0.8 + 0.2 * Math.sin(t * 8)));
  });
}

// ---------- C2 · numéro 1 sur Google, et le téléphone sonne ----------
function moiC2(t) {
  const p = moiBase(t, { x: 330, y: 1680, s: 1.22, b1: TL.tr4 + 0.9, b2: TL.confiance + 1.4 });
  const ear = SM(t, [[TL.confiance + 0.35, 0], [TL.confiance + 0.65, 1]]);
  const joie = prog(t, TL.num1 - 0.1, TL.num1 + 0.3) * (1 - ear);
  const jump = t > TL.num1 && t < TL.num1 + 0.4 ? Math.sin((t - TL.num1) / 0.4 * Math.PI) : 0;
  p.y -= jump * 30;
  p.head = { turn: lerp(0.3, 0.15, ear), rot: -2 + Math.sin(t * 1.3) * 1.5 + jump * 4 };
  p.face = { mouth: ear > 0.5 ? 'open' : 'smile', mouthOpen: ear > 0.5 ? 0.25 + 0.35 * Math.abs(Math.sin(t * 10)) : 0.25, lidL: p.face.lidL, lidR: p.face.lidR, px: lerp(0.6, 0.2, ear), py: lerp(0.5, -0.1, ear), browL: { dy: -6 - 4 * jump }, browR: { dy: -7 - 4 * jump } };
  p.armR = ear > 0.5 ? { sh: 40, el: -210, hand: 'hold', prop: 'phoneEar', front: true, hrot: -8 } : { sh: lerp(20, 40, ear), el: lerp(-60, -200, ear), hand: 'hold', prop: 'phoneScreen', front: true, hrot: -10 };
  p.armL = joie > 0 ? { sh: lerp(16, 150, joie), el: lerp(-12, -30, joie), hand: 'fist' } : { sh: 16, el: -12, hand: 'relax' };
  return p;
}
function phC2(t) { return { x: 975, y: 700 + Math.sin(t * 1.5) * 4, rot: 0.04 + Math.sin(t * 1.2) * 0.006, sc: 0.62 }; }
async function renderC2(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, k = P.k;
  g.drawImage(A.bgC2, 0, 0);
  const spr = await BDK.sprite((x) => Human('moi', moiC2(x)), t, pspeed(moiC2, t) > 6 ? 4 : 1, 0.3 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  const sp = SM(t, [[TL.mais - 0.1, 0], [TL.mais + 0.23, 1]]);
  if (sp > 0) {
    const off = (1 - sp) * W * 0.7;
    const x0 = W * 0.56 + off, x1 = W * 0.47 + off;
    g.save(); g.beginPath(); g.moveTo(x0, 0); g.lineTo(W + 20, 0); g.lineTo(W + 20, H); g.lineTo(x1, H); g.closePath(); g.clip();
    g.translate(off * 0.5, 0); g.drawImage(A.bgC2b, 0, 0);
    const ph = phC2(t);
    drawPhone(g, k, ph, (c) => {
      c.drawImage(A.g.googlemoi, 0, 0);
      glowRect(c, GP.moi.fiche, '#F4CF57', prog(t, TL.num1 - 0.2, TL.num1 + 0.1) * (0.8 + 0.2 * Math.sin(t * 8)));
    });
    g.restore();
    g.save(); g.lineWidth = 26; g.strokeStyle = '#F3EAD6'; g.beginPath(); g.moveTo(x0, -10); g.lineTo(x1, H + 10); g.stroke();
    g.lineWidth = 8; g.strokeStyle = INKC; [-15, 15].forEach((d) => { g.beginPath(); g.moveTo(x0 + d, -10); g.lineTo(x1 + d, H + 10); g.stroke(); }); g.restore();
  }
}
const RENDER = { A1: renderA1, A2: renderA2, B1: renderB1, B2: renderB2, C1: renderC1, C2: renderC2 };
