// ================== BD PLANCHE · épisode 10 « le test des 5 secondes » (peintre, analyse de site offerte) ==================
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
    tr0: L.l00.f + 0.05,          // A1 → A2 : coup de fouet (le site s'ouvre)
    tr1: L.l01.f + 0.30,          // A2 → B1 : volet de trame (gros plan sur le site)
    tr2: L.l02.f + 0.30,          // B1 → B2 : coup de fouet (le client repart)
    tr3: L.l03.f + 0.40,          // B2 → C1 : plongée (on corrige)
    tr4: L.l05.f + 0.10,          // C1 → C2 : coup de fouet (cette fois)
    tr5: L.l07.d - 1.98           // recul sur toute la planche, puis Gaspard sort et parle
  };
  o.FIN = o.tr5 + 1.30;
  o.D = (L.l07.f - L.l07.d) + 0.35;   // temps de parole de Gaspard : le final est allongé d'autant
  o.END = o.FIN + 2.45 + o.D;
  o.cherche = w0('l00', 2);
  o.peintre = w0('l00', 4);
  o.site = w0('l00', 9);           // « le site de Julien » : il tape le lien
  o.cinq = w0('l01', 3);           // le chrono apparaît
  o.plus = w0('l01', 8);
  o.floue = w0('l02', 1); o.ville = w0('l02', 4); o.numero = w0('l02', 7);
  o.trois = w0('l03', 1);          // le chrono s'arrête à 3
  o.repart = w0('l03', 4);
  o.appelle = w0('l03', 6);
  o.concurrent = w0('l03', 8);
  o.maint = w0('l04', 0);
  o.corrige = w0('l04', 2);
  o.qui = w0('l04', 6);            // 1 : qui tu es, où tu travailles
  o.ou = w0('l04', 10);
  o.photos = w0('l05', 1);         // 2 : les photos des chantiers
  o.bouton = w0('l05', 8);         // 3 : le bouton Appeler
  o.visible = w0('l05', 12);
  o.cinq2 = w0('l06', 3);
  o.client = w0('l06', 6);         // il touche « Appeler »
  o.appele = w0('l06', 8);         // le téléphone de Julien sonne
  o.c0 = o.tr1;                    // le chrono démarre quand le site s'affiche en grand
  return o;
})();
// chrono : 5 au départ, descend jusqu'à 3 (« en 3 secondes ») puis s'arrête
function chronoVal(t) { if (t < TL.c0) return 5; const u = clamp((t - TL.c0) / (TL.trois - TL.c0)); return 5 - 2 * u; }

const PANELS = {
  A1: { x: 60, y: 60, w: 1240, h: 1440, k: 1.25, vb: [70, 820, 1000, 1161], live: [0, TL.tr0 + 0.5] },
  A2: { x: 1340, y: 60, w: 840, h: 1440, k: 1.35, live: [TL.tr0, TL.tr1 + 0.3] },
  B1: { x: 60, y: 1540, w: 840, h: 1400, k: 1.35, live: [TL.tr1, TL.tr2 + 0.44] },
  B2: { x: 940, y: 1540, w: 1240, h: 1400, k: 1.25, vb: [70, 840, 1000, 1129], live: [TL.tr2, TL.tr3 + 0.67] },
  C1: { x: 60, y: 2980, w: 840, h: 1360, k: 1.35, live: [TL.tr3, TL.tr4 + 0.36] },
  C2: { x: 940, y: 2980, w: 1240, h: 1360, k: 1.25, vb: [-80, 300, 1240, 1360], live: [TL.tr4, TL.FIN] }
};
const PAGE = { w: 2240, h: 4400 };

// positions des éléments dans les captures (pixels de l'écran 540 × 1170), relevées par sites/capturer.js
const GP = {
  avant: { photo: [19, 199, 501, 346], titre: [19, 559, 501, 76], contact: [19, 870, 501, 40] },
  apres: { qui: [0, 152, 540, 415], photos: [12, 568, 516, 386], appeler: [19, 955, 501, 80] },
  appel: { accepter: [352, 872, 105, 144] }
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



// ---------- chrono des 5 secondes (dessiné sur la page) ----------
// etat : 'run' (or), 'perdu' (rouge, arrêté à 3), 'gagne' (vert, coche)
function drawChrono(g, x, y, r, val, etat, a = 1, s = 1) {
  if (a <= 0 || s <= 0) return;
  const col = etat === 'perdu' ? '#E0553D' : etat === 'gagne' ? '#2FB36F' : '#F4CF57';
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a;
  g.fillStyle = INKC; g.beginPath(); g.arc(8, 10, r, 0, 7); g.fill();
  g.fillStyle = '#16171C'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.lineWidth = 7; g.strokeStyle = INKC; g.stroke();
  g.lineWidth = r * 0.16; g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(0, 0, r * 0.78, 0, 7); g.stroke();
  g.strokeStyle = col; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r * 0.78, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * clamp(val / 5)); g.stroke();
  g.fillStyle = INKC; ST.rr(g, -r * 0.16, -r * 1.22, r * 0.32, r * 0.2, 4); g.fill();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (etat === 'gagne') {
    g.lineWidth = r * 0.14; g.strokeStyle = col; g.beginPath(); g.moveTo(-r * 0.32, r * 0.02); g.lineTo(-r * 0.08, r * 0.26); g.lineTo(r * 0.36, -r * 0.24); g.stroke();
  } else {
    g.font = `800 ${r * 0.95}px ${BDK.TITLE}`; g.fillText(String(Math.ceil(val - 1e-6)), 0, r * 0.04);
    g.font = `700 ${r * 0.22}px ${BDK.MONO}`; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText('SEC', 0, r * 0.5);
  }
  g.restore();
}

// ---------- A1 · salon, le soir : le client cherche un peintre ----------
function clientA1(t) {
  const look = SM(t, [[0, 1], [TL.peintre + 0.6, 1], [TL.site - 0.2, 1]]);
  const tap = TL.site > 0 && t > TL.site - 0.15 && t < TL.site + 0.25 ? Math.sin((t - TL.site + 0.15) / 0.4 * Math.PI) : 0;
  const lid = Math.max(0.12, blinkAt(t, 1.6), blinkAt(t, 3.2));
  return {
    x: 560, y: 1640, s: 1.3, sit: true, lean: 3 + Math.sin(t * 1.2) * 0.5, bob: Math.sin(t * 2 * Math.PI / 2.6) * 2,
    head: { turn: 0.15, rot: 9 + Math.sin(t * 0.9) * 1 },
    face: { lidL: lid, lidR: lid, px: 0.35, py: 0.75 * look, mouth: 'flat', browL: { dy: -2 }, browR: { dy: -2 } },
    armR: { sh: 28, el: -128 + tap * 6, hand: 'hold', prop: 'phoneScreen', front: true, hrot: -10 },
    armL: { sh: 22, el: -118 - tap * 14, hand: 'point', front: true, hrot: 8 }
  };
}
async function renderA1(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb;
  g.drawImage(A.bgA1, 0, 0);
  const tt = Math.min(t, P.live[1]);
  const spr = await BDK.sprite((x) => Human('client', clientA1(Math.min(x, P.live[1]))), tt, 1, 0, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  // lueur de l'écran sur le visage
  g.save(); g.globalCompositeOperation = 'screen'; const s = W / vb[2];
  const gl = g.createRadialGradient((610 - vb[0]) * s, (1290 - vb[1]) * s, 10, (610 - vb[0]) * s, (1290 - vb[1]) * s, 260 * s);
  gl.addColorStop(0, `rgba(170,200,255,${0.32 + 0.04 * Math.sin(t * 9)})`); gl.addColorStop(1, 'rgba(170,200,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); g.restore();
}

// ---------- A2 · le site de Julien s'ouvre ----------
function phA2(t) {
  const enter = clamp((t - (TL.tr0 + 0.12)) / 0.55);
  return { x: 420, y: 800 + Math.sin(t * 1.5) * 5 + (1 - ease.back(enter)) * 900, rot: -0.02 + Math.sin(t * 1.1) * 0.01 + (1 - ease.out(enter)) * 0.15, sc: 0.98 };
}
async function renderA2(g, t, P) {
  const k = P.k;
  g.drawImage(A.bgA2, 0, 0);
  const ph = phA2(t);
  g.save(); g.globalCompositeOperation = 'screen'; [[440, .07], [360, .08], [290, .1]].forEach(([r, al]) => { g.fillStyle = `rgba(190,210,255,${al})`; g.beginPath(); g.ellipse(ph.x * k, ph.y * k, r * k, r * 1.55 * k, 0, 0, 7); g.fill(); }); g.restore();
  drawPhone(g, k, ph, (c) => { c.drawImage(A.g.avant, 0, 0); });
}

// ---------- B1 · gros plan : photo floue, aucune ville, pas de numéro ----------
function phB1(t) { return { x: 420, y: 760 + Math.sin(t * 1.4) * 4, rot: 0.02 + Math.sin(t * 1.1) * 0.006, sc: 1.12 }; }
const B1BAD = () => [[GP.avant.photo, TL.floue], [GP.avant.titre, TL.ville], [GP.avant.contact, TL.numero]];
async function renderB1(g, t, P) {
  const k = P.k;
  g.drawImage(A.bgB1, 0, 0);
  const ph = phB1(t);
  drawPhone(g, k, ph, (c) => {
    c.drawImage(A.g.avant, 0, 0);
    B1BAD().forEach(([r, t0]) => {
      const q = prog(t, t0 - 0.05, t0 + 0.2); if (q <= 0) return;
      c.save(); c.globalAlpha = 0.85 * q; c.strokeStyle = '#E0553D'; c.lineWidth = 8; c.setLineDash([18, 10]); ST.rr(c, r[0] + 6, r[1] - 4, r[2] - 12, r[3] + 8, 14); c.stroke(); c.restore();
      c.save(); c.globalAlpha = 0.18 * q * (0.7 + 0.3 * Math.sin(t * 9)); c.fillStyle = '#E0553D'; ST.rr(c, r[0] + 6, r[1] - 4, r[2] - 12, r[3] + 8, 14); c.fill(); c.restore();
    });
  });
}

// ---------- B2 · salon : il repart et appelle le concurrent ----------
function clientB2(t) {
  const ear = SM(t, [[TL.appelle - 0.35, 0], [TL.appelle + 0.05, 1]]);
  const bof = SM(t, [[TL.tr2, 0], [TL.repart - 0.1, 0], [TL.repart + 0.25, 1]]);
  const lid = Math.max(0.2 + 0.15 * bof * (1 - ear), blinkAt(t, TL.tr2 + 0.8), blinkAt(t, TL.concurrent + 0.4));
  return {
    x: 560, y: 1640, s: 1.3, sit: true, lean: lerp(3, -3, bof) + Math.sin(t * 1.2) * 0.5, bob: Math.sin(t * 2 * Math.PI / 2.6) * 2,
    head: { turn: lerp(0.15, -0.2, ear), rot: lerp(9, -2, bof) + Math.sin(t * 0.9) },
    face: { lidL: lid, lidR: lid, px: lerp(0.35, -0.5, ear), py: lerp(0.75, 0, bof), mouth: ear > 0.5 ? 'open' : (bof > 0.5 ? 'frown' : 'flat'), mouthOpen: ear > 0.5 ? 0.25 + 0.3 * Math.abs(Math.sin(t * 11)) : 0,
      browL: { dy: -4 * bof, rot: -8 * bof * (1 - ear) }, browR: { dy: -4 * bof, rot: -8 * bof * (1 - ear) } },
    armR: ear > 0.5 ? { sh: 40, el: -210, hand: 'hold', prop: 'phoneEar', front: true, hrot: -8 } : { sh: lerp(28, 40, ear), el: lerp(-128, -200, ear), hand: 'hold', prop: 'phoneScreen', front: true, hrot: -10 },
    armL: { sh: lerp(22, 14, bof), el: lerp(-118, -24, bof), hand: 'relax' }
  };
}
async function renderB2(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb;
  g.drawImage(A.bgB2, 0, 0);
  const spr = await BDK.sprite((x) => Human('client', clientB2(x)), t, pspeed(clientB2, t) > 6 ? 4 : 1, 0.3 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
}

// ---------- C1 · on corrige trois choses ----------
function phC1(t) {
  const enter = clamp((t - (TL.tr3 + 0.3)) / 0.5);
  return { x: 420, y: 780 + Math.sin(t * 1.5) * 4 + (1 - ease.back(enter)) * 820, rot: -0.02 + Math.sin(t * 1.1) * 0.008 + (1 - ease.out(enter)) * 0.14, sc: 0.98 };
}
const C1FIX = () => [[GP.apres.qui, TL.qui, 'apres1'], [GP.apres.photos, TL.photos, 'apres2'], [GP.apres.appeler, TL.bouton, 'apres3']];
async function renderC1(g, t, P) {
  g.drawImage(A.bgC1, 0, 0);
  const ph = phC1(t);
  g.save(); g.globalCompositeOperation = 'screen'; [[430, .08], [340, .1]].forEach(([r, al]) => { g.fillStyle = `rgba(255,226,150,${al})`; g.beginPath(); g.ellipse(ph.x * P.k, ph.y * P.k, r * P.k, r * 1.5 * P.k, 0, 0, 7); g.fill(); }); g.restore();
  drawPhone(g, P.k, ph, (c) => {
    c.drawImage(A.g.avant, 0, 0);
    // 1 : le haut du site est refait (qui, où) ; 2 : photos ; 3 : bouton
    const q1 = ease.io(prog(t, TL.qui - 0.35, TL.qui + 0.1));
    if (q1 > 0) { c.save(); c.globalAlpha = q1; c.drawImage(A.g.apres1, 0, 0); c.restore(); }
    C1FIX().forEach(([r, t0, img], i) => {
      const q = ease.out(prog(t, t0 - 0.1, t0 + 0.25)); if (q <= 0) return;
      if (i > 0) { c.save(); c.globalAlpha = q; c.beginPath(); c.rect(r[0] - 6, r[1] - 6, r[2] + 12, r[3] + 12); c.clip(); c.translate(0, (1 - q) * 50); c.drawImage(A.g[img], 0, 0); c.restore(); }
      glowRect(c, r, '#F4CF57', prog(t, t0 - 0.05, t0 + 0.15) * (0.8 + 0.2 * Math.sin(t * 8)) * (1 - prog(t, TL.tr4 - 0.2, TL.tr4 + 0.1)));
    });
  });
}

// ---------- C2 · cette fois : en 5 secondes, le client a appelé ----------
function julienC2(t) {
  const ear = SM(t, [[TL.appele + 0.15, 0], [TL.appele + 0.45, 1]]);
  const joie = prog(t, TL.appele + 0.5, TL.appele + 0.9);
  const lid = Math.max(0.08, blinkAt(t, TL.tr4 + 0.9), blinkAt(t, TL.appele + 1.4));
  const jump = TL.appele > 0 && t > TL.appele && t < TL.appele + 0.4 ? Math.sin((t - TL.appele) / 0.4 * Math.PI) : 0;
  return {
    x: 330, y: 1680 - jump * 30, s: 1.22, lean: Math.sin(t * 1.2) * 0.6, bob: Math.sin(t * 2 * Math.PI / 2.4) * 2,
    head: { turn: lerp(0.3, 0.15, ear), rot: -2 + Math.sin(t * 1.3) * 1.5 + jump * 4 },
    face: { mouth: ear > 0.5 ? 'open' : 'smile', mouthOpen: ear > 0.5 ? 0.25 + 0.35 * Math.abs(Math.sin(t * 10)) : 0.25, lidL: lid, lidR: lid, px: lerp(0.6, 0.2, ear), py: lerp(0.5, -0.1, ear), browL: { dy: -6 - 4 * jump }, browR: { dy: -7 - 4 * jump } },
    armR: ear > 0.5 ? { sh: 40, el: -210, hand: 'hold', prop: 'phoneEar', front: true, hrot: -8 } : { sh: lerp(20, 40, ear), el: lerp(-60, -200, ear), hand: 'hold', prop: 'phoneScreen', front: true, hrot: -10 },
    armL: joie > 0 ? { sh: lerp(16, 150, joie), el: lerp(-12, -30, joie), hand: 'fist' } : { sh: 16, el: -12, hand: 'relax' }
  };
}
function phC2(t) { return { x: 975, y: 700 + Math.sin(t * 1.5) * 4, rot: 0.04 + Math.sin(t * 1.2) * 0.006, sc: 0.62 }; }
function tapC2(t) {   // le doigt du client arrive sur « Appeler » et appuie
  const tp = TL.client + 0.1, a = tp - 0.55; if (t < a || t > tp + 0.6) return null;
  const vis = Math.min(clamp((t - a) / 0.15), clamp((tp + 0.6 - t) / 0.2));
  const r = GP.apres.appeler, bx = r[0] + r[2] / 2, by = r[1] + r[3] / 2;
  return { sx: SM(t, [[a, 300], [tp - 0.05, bx]]), sy: SM(t, [[a, 700], [tp - 0.05, by]]), vis, press: t > tp && t < tp + 0.22 ? Math.sin((t - tp) / 0.22 * Math.PI) : 0 };
}
async function renderC2(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, k = P.k;
  g.drawImage(A.bgC2, 0, 0);
  const spr = await BDK.sprite((x) => Human('julien', julienC2(x)), t, pspeed(julienC2, t) > 6 ? 4 : 1, 0.3 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  const sp = SM(t, [[TL.tr4 + 0.15, 0], [TL.tr4 + 0.48, 1]]);
  if (sp > 0) {
    const off = (1 - sp) * W * 0.7;
    const x0 = W * 0.56 + off, x1 = W * 0.47 + off;
    g.save(); g.beginPath(); g.moveTo(x0, 0); g.lineTo(W + 20, 0); g.lineTo(W + 20, H); g.lineTo(x1, H); g.closePath(); g.clip();
    g.translate(off * 0.5, 0); g.drawImage(A.bgC2b, 0, 0);
    const ph = phC2(t);
    drawPhone(g, k, ph, (c) => {
      c.drawImage(A.g.apres3, 0, 0);
      glowRect(c, GP.apres.appeler, '#2FB36F', prog(t, TL.client - 0.2, TL.client + 0.1) * (1 - prog(t, TL.appele + 0.6, TL.appele + 1)) * (0.8 + 0.2 * Math.sin(t * 8)));
      const tp = tapC2(t); if (tp) touchDot(c, tp.sx, tp.sy, tp.vis, tp.press);
    });
    g.restore();
    g.save(); g.lineWidth = 26; g.strokeStyle = '#F3EAD6'; g.beginPath(); g.moveTo(x0, -10); g.lineTo(x1, H + 10); g.stroke();
    g.lineWidth = 8; g.strokeStyle = INKC; [-15, 15].forEach((d) => { g.beginPath(); g.moveTo(x0 + d, -10); g.lineTo(x1 + d, H + 10); g.stroke(); }); g.restore();
  }
}
const RENDER = { A1: renderA1, A2: renderA2, B1: renderB1, B2: renderB2, C1: renderC1, C2: renderC2 };
