// ================== BD PLANCHE · épisode 8 « Combien ça va me coûter ? » (serrurier) ==================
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
    tr5: L.l07.f + 1.35           // recul sur toute la planche
  };
  o.FIN = o.tr5 + 1.21 + 0.09;    // Gaspard saute hors de la planche
  o.END = o.FIN + 2.45;
  o.clac = 0.12;                  // la porte claque
  o.cles = w0('l00', 7);          // « Ses clés sont restées dedans »
  o.numero = w0('l01', 7);        // « un numéro… »
  o.aucun = w0('l01', 9);         // « aucun prix »
  o.arnaque = w0('l02', 4);
  o.euros = w0('l02', 6);
  o.ose = w0('l02', 10);          // « n'ose pas appeler »
  o.jump = L.l03.d - 0.3;         // Gaspard arrive dans l'atelier
  o.remplir = w0('l03', 4);       // les tarifs apparaissent sur « prix »
  o.pres = o.remplir - 0.3;
  o.tags = [w0('l04', 0), w0('l04', 2), w0('l04', 5)];
  o.ecrit = w0('l04', 8);         // « chaque tarif est écrit »
  o.thumb = w1('l04', 11) + 0.1;
  o.conf = [w0('l05', 2), w0('l05', 4), w0('l05', 7)];
  o.confiance = w0('l06', 9);
  o.tap = w0('l07', 1) - 0.25;    // Nadia appuie sur « Appeler Hugo »
  o.dring = o.tap + 0.3;
  o.vingt = w0('l07', 3);         // « Vingt minutes plus tard »
  o.chez = w0('l07', 9);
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
  flash: { bandeau: [0, 64, 540, 100], liste: [0, 561, 540, 216], appel: [22, 785, 496, 86], tarif: [22, 890, 496, 72] },
  tarifs: { t1: [24, 385, 493, 88], t2: [24, 473, 493, 117], t3: [24, 590, 493, 90], t4: [24, 679, 493, 90], garantie: [22, 787, 496, 112] },
  conf: { moi: [22, 325, 496, 202], adresse: [22, 541, 496, 117], avis: [22, 691, 496, 197] },
  appel: { bouton: [22, 629, 309, 69] }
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

// ---------- A1 · palier, 23 h : la porte claque ----------
function nadiaA1(t) {
  const s0 = TL.clac;                                                  // sursaut au claquement
  const ph0 = w1('l00', 11) - 0.25;                                    // elle sort son téléphone en fin de phrase
  const sur = prog(t, s0, s0 + 0.12) * (1 - prog(t, 1.4, 1.8));
  const worried = prog(t, 1.0, 1.5);
  const look = SM(t, [[0, 0.2], [0.35, 1], [TL.cles - 0.2, 1], [TL.cles + 0.3, 0.6], [ph0, 0.6], [ph0 + 0.4, 0]]);  // regarde la porte
  const cheek = SM(t, [[TL.cles - 0.1, 0], [TL.cles + 0.3, 1], [ph0 - 0.3, 1], [ph0 + 0.2, 0]]);
  const phn = SM(t, [[ph0, 0], [ph0 + 0.55, 1]]);
  const armL = cheek > 0.02 ? { sh: lerp(10, -8, cheek), el: lerp(-10, -148, E.smooth(t - 0.03, [[TL.cles - 0.1, 0], [TL.cles + 0.3, 1], [ph0 - 0.3, 1], [ph0 + 0.2, 0]])), hand: cheek > .5 ? 'fist' : 'relax', front: cheek > 0.25 }
    : { sh: 10 + Math.sin(t * 2.2) * 1.5, el: -10, hand: 'relax' };
  const armR = { sh: lerp(12, 30, phn) + Math.sin(t * 1.4) * 1.2, el: E.lag(t, [[ph0, -12], [ph0 + 0.55, 118]], 0.04), hand: 'hold', prop: 'phone', front: phn > 0.3, hrot: 25 * phn };
  let lid = 0.12 - 0.1 * sur; lid = Math.max(lid, blinkAt(t, 2.2), blinkAt(t, 3.6));
  return {
    x: 300, y: 1740, s: 1.36,
    lean: SM(t, [[0, 1], [s0, -4], [s0 + 0.4, -1], [ph0, 1], [ph0 + 0.5, 3]]), bob: Math.sin(t * 2 * Math.PI / 2.4) * 2 + keys(t, [[0, 0], [s0, 0], [s0 + 0.1, -10, 'out'], [s0 + 0.45, 0, 'io']]),
    head: { turn: lerp(0.2, -0.45, look) - 0.15 * phn, rot: lerp(0, 6, look) + lerp(0, 10, phn) + (t > s0 ? Math.sin((t - s0) * 15) * 3 * Math.exp(-(t - s0) * 5) : 0), dy: -8 * sur },
    face: { lidL: lid, lidR: lid, px: lerp(0.3, 0.9, look) - 0.5 * phn, py: lerp(0.1, 0.2, look) + 0.5 * phn,
      browL: { dy: -14 * sur - 5 * worried, rot: 14 * worried }, browR: { dy: -14 * sur - 5 * worried, rot: 14 * worried },
      mouth: sur > 0.3 ? 'o' : (phn > 0.5 ? 'flat' : 'worried'), mouthOpen: sur },
    armR, armL
  };
}
async function renderA1(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, s = W / vb[2];
  const tt = Math.min(t, P.live[1]);
  // la porte tremble au claquement
  const sh = tt > TL.clac ? Math.sin((tt - TL.clac) * 60) * 10 * Math.exp(-(tt - TL.clac) * 9) : 0;
  g.save(); g.translate(sh * s, 0); g.drawImage(A.bgA1, 0, 0); g.restore();
  // la minuterie s'éteint puis se rallume (petite respiration de lumière)
  const off = prog(tt, 2.6, 2.75) * (1 - prog(tt, 3.1, 3.2));
  if (off > 0) { g.save(); g.fillStyle = `rgba(8,10,24,${0.35 * off})`; g.fillRect(0, 0, W, H); g.restore(); }
  const spr = await BDK.sprite((x) => Human('nadia', nadiaA1(Math.min(x, P.live[1]))), tt, pspeed(nadiaA1, tt) > 6 ? 5 : pspeed(nadiaA1, tt) > 1.5 ? 3 : 1, 0.4 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
}
// trousseau de clés dessiné (pour l'encart « clés restées dedans »)
function drawKeys(c, s, sw = 0) {
  c.save(); c.scale(s, s); c.rotate(sw); c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = INKC; c.lineWidth = 5; c.beginPath(); c.arc(0, -40, 22, 0, 7); c.stroke();
  [[-0.35, '#D9B25A'], [0.25, '#C7CDD6']].forEach(([a, col]) => {
    c.save(); c.translate(0, -20); c.rotate(a);
    c.fillStyle = col; c.beginPath(); c.arc(0, 18, 20, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, 18, 7, 0, 7); c.fillStyle = '#F5F2EA'; c.fill(); c.stroke();
    c.fillStyle = col; c.beginPath(); c.rect(-7, 36, 14, 70); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(7, 70); c.lineTo(20, 70); c.lineTo(20, 82); c.lineTo(7, 82); c.moveTo(7, 92); c.lineTo(16, 92); c.lineTo(16, 102); c.lineTo(7, 102); c.fill(); c.stroke();
    c.restore();
  });
  c.restore();
}

// ---------- A2 · le site sans prix ----------
function phA2(t) {
  const enter = clamp((t - (TL.tr0 + 0.12)) / 0.55);
  let x = 420, y = 760 + Math.sin(t * 1.5) * 5 + (1 - ease.back(enter)) * 900, rot = Math.sin(t * 1.1) * 0.01 - 0.02 + (1 - ease.out(enter)) * 0.15;
  const ti = TL.aucun; if (t > ti && t < ti + 0.35) { const u = t - ti; x += Math.sin(u * 70) * 14 * Math.exp(-u * 12); }
  return { x, y, rot, sc: 0.98 };
}
async function renderA2(g, t, P) {
  const k = P.k;
  g.drawImage(A.bgA2, 0, 0);
  const ph = phA2(t);
  g.save(); g.globalCompositeOperation = 'screen'; [[440, .07], [360, .08], [290, .1]].forEach(([r, al]) => { g.fillStyle = `rgba(255,190,170,${al})`; g.beginPath(); g.ellipse(ph.x * k, ph.y * k, r * k, r * 1.55 * k, 0, 0, 7); g.fill(); }); g.restore();
  drawPhone(g, k, ph, (c) => {
    c.drawImage(A.g.flash, 0, 0);
    glowRect(c, GP.flash.bandeau, '#F4CF57', Math.sin(Math.PI * clamp((t - TL.numero + 0.05) / 0.9)) * 0.95);
    const r = GP.flash.tarif;
    glowRect(c, r, '#E0553D', prog(t, TL.aucun - 0.05, TL.aucun + 0.15) * (0.75 + 0.25 * Math.sin(t * 9)));
    crossMark(c, r[0] + r[2] - 40, r[1] + r[3] / 2, 26, ease.out(prog(t, TL.aucun + 0.05, TL.aucun + 0.35)));
  });
}

// ---------- B1 · « Et si c'était une arnaque ? » ----------
function nadiaB1(t) {
  const inq = prog(t, TL.arnaque - 0.2, TL.arnaque + 0.3);
  const recule = SM(t, [[TL.ose - 0.1, 0], [TL.ose + 0.45, 1]]);
  const lid = Math.max(0.1 + 0.1 * recule, blinkAt(t, TL.tr1 + 0.9), blinkAt(t, TL.ose + 0.9));
  return {
    x: 330, y: 2010, s: 1.9, lean: lerp(0, -4, recule) + Math.sin(t * 1.3) * 0.6, bob: Math.sin(t * 2 * Math.PI / 2.6) * 2,
    head: { turn: 0.35 - 0.1 * inq, rot: lerp(2, -6, inq) + lerp(0, 5, recule) },
    face: { lidL: lid, lidR: lid, px: lerp(0.6, 0.9, inq), py: lerp(0.6, -0.7, inq) + 0.8 * recule,
      browL: { dy: -4 - 6 * inq, rot: 16 * inq }, browR: { dy: -4 - 6 * inq, rot: 16 * inq },
      mouth: inq > 0.5 ? (recule > 0.5 ? 'frown' : 'worried') : 'flat' },
    armR: { sh: 30, el: 118, hand: 'hold', prop: 'phone', front: true, hrot: 25 + 10 * recule },
    armL: { sh: lerp(12, -4, inq), el: lerp(-12, -140, E.smooth(t, [[TL.arnaque - 0.2, 0], [TL.arnaque + 0.4, 1]])), hand: 'fist', front: inq > 0.3 }
  };
}
// facture imaginaire dans la bulle de pensée : le total grimpe jusqu'à 600 €
function drawFacture(c, t, w, h) {
  c.fillStyle = '#FFFDF6'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#141412'; c.font = `700 30px ${BDK.MONO}`; c.textAlign = 'left'; c.fillText('FACTURE', 26, 50);
  const lignes = [['Déplacement', 150], ['Ouverture', 240], ['Urgence nuit', 210]];
  c.font = `600 22px ${BDK.MONO}`;
  lignes.forEach(([l, v], i) => { const q = prog(t, TL.euros - 0.5 + i * 0.18, TL.euros - 0.3 + i * 0.18); if (q <= 0) return; c.globalAlpha = q; c.fillStyle = '#4B4B48'; c.fillText(l, 26, 100 + i * 40); c.textAlign = 'right'; c.fillText(v + ' €', w - 26, 100 + i * 40); c.textAlign = 'left'; c.globalAlpha = 1; });
  c.strokeStyle = '#141412'; c.lineWidth = 3; c.beginPath(); c.moveTo(26, 222); c.lineTo(w - 26, 222); c.stroke();
  const n = Math.round(600 * ease.out(prog(t, TL.euros, TL.euros + 0.7)) / 10) * 10;
  c.fillStyle = '#E0553D'; c.font = `800 54px ${BDK.TITLE}`; c.textAlign = 'right'; c.fillText(n + ' €', w - 26, 284); c.textAlign = 'left';
}
async function renderB1(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, k = P.k;
  g.drawImage(A.bgB1, 0, 0);
  // Nadia en gros plan (sans les jambes)
  const vb = [-60, 760, 840, 1400];
  const spr = await BDK.sprite((x) => Human('nadia', nadiaB1(x)), t, 1, 0, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  // bulle de pensée avec la facture
  const q = ease.back(prog(t, TL.arnaque - 0.1, TL.arnaque + 0.35));
  if (q > 0) {
    g.save(); g.translate(590 * k, 560 * k); g.scale(q * k, q * k); g.rotate(0.04 + Math.sin(t * 2) * 0.01);
    g.fillStyle = '#FFFFFF'; g.strokeStyle = INKC; g.lineWidth = 6;
    [[-230, 260, 16], [-190, 205, 26]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); });
    g.beginPath(); g.ellipse(0, 0, 230, 215, 0, 0, 7); g.fill(); g.stroke();
    g.save(); g.translate(-150, -150); g.rotate(-0.06); g.fillStyle = INKC; g.fillRect(8, 10, 300, 300); const cf = E.canvas(300, 300); drawFacture(cf.getContext('2d'), t, 300, 300); g.drawImage(cf, 0, 0); g.strokeStyle = INKC; g.lineWidth = 5; g.strokeRect(0, 0, 300, 300); g.restore();
    g.restore();
  }
  // le téléphone : la pastille s'approche de « Appelez », hésite, puis recule
  const ph = phB1(t);
  drawPhone(g, k, ph, (c) => {
    c.drawImage(A.g.flash, 0, 0);
    const a = TL.ose - 0.6, b = TL.ose + 0.6; if (t > a && t < b + 0.3) {
      const r = GP.flash.appel, tx = r[0] + r[2] / 2, ty = r[1] + r[3] / 2;
      const come = ease.io(prog(t, a, TL.ose)), back = ease.io(prog(t, TL.ose + 0.1, b));
      const x = lerp(tx + 60, tx, come) + 80 * back, y = lerp(ty + 260, ty + 8, come) + 200 * back + Math.sin(t * 22) * 3 * (come - back);
      touchDot(c, x, y, Math.min(prog(t, a, a + 0.15), 1 - prog(t, b, b + 0.3)), 0);
    }
  });
}
function phB1(t) {
  const enter = clamp((t - (TL.arnaque + 0.6)) / 0.5);
  return { x: 640, y: 960 + Math.sin(t * 1.4) * 4 + (1 - ease.back(enter)) * 700, rot: -0.12 + Math.sin(t * 1.0) * 0.008, sc: 0.46 };
}

// ---------- B2 · atelier : Gaspard et les tarifs qui s'affichent ----------
function gaspB2(t) {
  const t0 = TL.jump;
  const J = gaspardJump(t, t0, 270, 1600, 1);
  const pres = SM(t, [[TL.pres, 0], [TL.pres + 0.55, 1]]);
  const tags = TL.tags;
  let look = 0; tags.forEach((c) => { look += Math.sin(clamp((t - c) / 0.55) * Math.PI) * 0.8; });
  const thumb = SM(t, [[TL.thumb, 0], [TL.thumb + 0.35, 1]]);
  const hop = tags.reduce((a, c) => a + (t > c && t < c + 0.3 ? Math.sin((t - c) / 0.3 * Math.PI) : 0), 0);
  const lid = Math.max(J.landed ? 0.08 : 0, blinkAt(t, TL.pres + 0.9), blinkAt(t, TL.thumb + 0.8));
  const talk = t > w0('l03', 0) && t < w1('l03', 1) ? 0.35 + 0.4 * Math.abs(Math.sin(t * 13)) : 0;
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
  const u = clamp((t - (w0('l03', 2) - 0.25)) / 0.55);
  return { x: lerp(1580, 925, ease.back(u)), y: 680 + Math.sin(t * 1.6) * 4, rot: lerp(0.3, 0.03, ease.out(u)), sc: 0.8, u };
}
const B2ROWS = () => [GP.tarifs.t1, GP.tarifs.t3, GP.tarifs.t4];
async function renderB2(g, t, P, o2 = {}) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, s = W / vb[2];
  g.drawImage(A.bgB2, 0, 0);
  g.save(); g.globalCompositeOperation = 'screen';
  for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(255,240,190,${0.10 + 0.04 * noise(t * .8 + i, i)})`; g.beginPath(); g.moveTo((720 + i * 100 - vb[0]) * s, 0); g.lineTo((790 + i * 100 - vb[0]) * s, 0); g.lineTo((300 + i * 200 - vb[0]) * s, H); g.lineTo((160 + i * 200 - vb[0]) * s, H); g.closePath(); g.fill(); }
  g.restore();
  const ph = phB2(t);
  if (ph.u > 0) {
    drawPhone(g, P.k, ph, (c) => {
      // les lignes de tarifs apparaissent une à une
      c.drawImage(A.g.tvide, 0, 0);
      const rows = [GP.tarifs.t1, GP.tarifs.t2, GP.tarifs.t3, GP.tarifs.t4, GP.tarifs.garantie];
      rows.forEach((r, i) => { const q = ease.out(prog(t, TL.remplir + i * 0.13, TL.remplir + i * 0.13 + 0.3)); if (q <= 0) return;
        c.save(); c.globalAlpha = q; c.beginPath(); c.rect(r[0] - 2, r[1], r[2] + 4, r[3] + 1); c.clip(); c.translate((1 - q) * 60, 0); c.drawImage(A.g.tarifs, 0, 0); c.restore(); });
      TL.tags.forEach((t0, i) => glowRect(c, B2ROWS()[i], '#F4CF57', prog(t, t0 - 0.05, t0 + 0.15) * (0.8 + 0.2 * Math.sin(t * 8)) * (1 - prog(t, TL.ecrit, TL.ecrit + 0.3))));
      glowRect(c, GP.tarifs.garantie, '#3FA56B', prog(t, TL.ecrit - 0.05, TL.ecrit + 0.2) * (0.8 + 0.2 * Math.sin(t * 8)) * (1 - prog(t, TL.tr3, TL.tr3 + 0.3)));
    });
  }
  if (!o2.noGaspard) {
    const spr = await BDK.sprite((x) => Gaspard(gaspB2(x)), t, (() => { const v = pspeed(gaspB2, t); return v > 30 ? 6 : v > 10 ? 4 : v > 3 ? 3 : 1; })(), 0.3 / 30, vb, W, H, Gaspard.defs);
    g.drawImage(spr, 0, 0);
    const tl = TL.jump + 0.54, v = t - tl;
    if (v > 0 && v < 0.6) { g.save(); g.translate(-vb[0] * s, -vb[1] * s); g.scale(s, s); for (let i = 0; i < 8; i++) { const d = (i % 2 ? 1 : -1) * (50 + i * 15), q = ease.out(v / 0.6); g.globalAlpha = (1 - q) * 0.9; g.fillStyle = '#FFF3D6'; g.strokeStyle = INKC; g.lineWidth = 3; g.beginPath(); g.arc(300 + d * (0.6 + q), 1604 - q * 34 - (i % 3) * 8, (12 + i * 2) * (0.6 + q), 0, 7); g.fill(); g.stroke(); } g.restore(); }
  }
}

// ---------- C1 · photo, adresse, avis : la confiance ----------
function phC1(t) {
  const enter = clamp((t - (TL.tr3 + 0.3)) / 0.5);
  return { x: 420, y: 790 + Math.sin(t * 1.5) * 4 + (1 - ease.back(enter)) * 820, rot: -0.03 + Math.sin(t * 1.1) * 0.008 + (1 - ease.out(enter)) * 0.14, sc: 0.9 };
}
const C1ROWS = () => [GP.conf.moi, GP.conf.adresse, GP.conf.avis];
async function renderC1(g, t, P) {
  g.drawImage(A.bgC1, 0, 0);
  const ph = phC1(t);
  g.save(); g.globalCompositeOperation = 'screen'; [[430, .08], [340, .1]].forEach(([r, al]) => { g.fillStyle = `rgba(255,226,150,${al})`; g.beginPath(); g.ellipse(ph.x * P.k, ph.y * P.k, r * P.k, r * 1.5 * P.k, 0, 0, 7); g.fill(); }); g.restore();
  drawPhone(g, P.k, ph, (c) => {
    // l'écran défile des tarifs jusqu'à la photo, l'adresse et les avis
    const sc = ease.io(prog(t, TL.tr3 + 0.6, TL.conf[0] - 0.05));
    c.drawImage(A.g.tarifs, 0, -sc * 430);
    c.save(); c.globalAlpha = sc; c.drawImage(A.g.conf, 0, 0); c.restore();
    TL.conf.forEach((t0, i) => glowRect(c, C1ROWS()[i], '#F4CF57', prog(t, t0 - 0.05, t0 + 0.15) * (0.8 + 0.2 * Math.sin(t * 8)) * (1 - prog(t, TL.confiance - 0.3, TL.confiance))));
    // « confiance » : tout l'écran s'illumine doucement
    const cf = prog(t, TL.confiance - 0.05, TL.confiance + 0.3) * (1 - prog(t, TL.tr4, TL.tr4 + 0.3));
    if (cf > 0) glowRect(c, [0, 300, 540, 760], '#F4CF57', cf * (0.85 + 0.15 * Math.sin(t * 7)));
  });
}

// ---------- C2 · l'appel, puis la porte ouverte ----------
function hugoC2(t) { return marc7(t - TL.dring + 24.95); }
function phC2(t) { return { x: 975, y: 700 + Math.sin(t * 1.5) * 4, rot: 0.04 + Math.sin(t * 1.2) * 0.006, sc: 0.62 }; }
function tapC2(t) {   // pastille : arrive sur « Appeler Hugo », appuie, repart
  const a = TL.tap - 0.55; if (t < a || t > TL.tap + 0.7) return null;
  const vis = Math.min(clamp((t - a) / 0.15), clamp((TL.tap + 0.7 - t) / 0.2));
  const r = GP.appel.bouton, bx = r[0] + r[2] / 2, by = r[1] + r[3] / 2;
  const sx = SM(t, [[a, 300], [TL.tap - 0.05, bx]]), sy = SM(t, [[a, 1000], [TL.tap - 0.05, by]]);
  const press = t > TL.tap && t < TL.tap + 0.22 ? Math.sin((t - TL.tap) / 0.22 * Math.PI) : 0;
  return { sx, sy, vis, press };
}
async function renderC2(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, k = P.k;
  g.drawImage(A.bgC2, 0, 0);
  const spr = await BDK.sprite((x) => Human('hugo', hugoC2(x)), t, pspeed(hugoC2, t) > 6 ? 5 : pspeed(hugoC2, t) > 1.5 ? 3 : 1, 0.4 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  const sp = SM(t, [[TL.tr4 + 0.15, 0], [TL.tr4 + 0.48, 1]]);
  if (sp > 0) {
    const off = (1 - sp) * W * 0.7;
    const x0 = W * 0.56 + off, x1 = W * 0.47 + off;
    g.save(); g.beginPath(); g.moveTo(x0, 0); g.lineTo(W + 20, 0); g.lineTo(W + 20, H); g.lineTo(x1, H); g.closePath(); g.clip();
    g.translate(off * 0.5, 0); g.drawImage(A.bgC2b, 0, 0);
    const ph = phC2(t);
    drawPhone(g, k, ph, (c) => {
      c.drawImage(A.g.appel, 0, 0);
      const r = GP.appel.bouton;
      glowRect(c, [r[0] - 8, r[1] - 6, r[2] + 16, r[3] + 12], '#F4CF57', prog(t, TL.tap - 0.6, TL.tap - 0.3) * (1 - prog(t, TL.tap + 0.6, TL.tap + 0.9)) * (0.8 + 0.2 * Math.sin(t * 8)));
      const tp = tapC2(t);
      if (tp) touchDot(c, tp.sx, tp.sy, tp.vis, tp.press);
      const u = (t - TL.tap) / 0.45; if (u > 0 && u < 1) { c.save(); c.globalAlpha = (1 - u) * 0.9; c.strokeStyle = '#E0A526'; c.lineWidth = 6 * (1 - u) + 1; c.beginPath(); c.arc(r[0] + r[2] / 2, r[1] + r[3] / 2, 40 + u * 90, 0, 7); c.stroke(); c.restore(); }
    });
    g.restore();
    g.save(); g.lineWidth = 26; g.strokeStyle = '#F3EAD6'; g.beginPath(); g.moveTo(x0, -10); g.lineTo(x1, H + 10); g.stroke();
    g.lineWidth = 8; g.strokeStyle = INKC; [-15, 15].forEach((d) => { g.beginPath(); g.moveTo(x0 + d, -10); g.lineTo(x1 + d, H + 10); g.stroke(); }); g.restore();
  }
}
// encart final : Nadia chez elle, la porte ouverte
async function renderChezElle(g, t, w, h) {
  g.fillStyle = '#F3E3C2'; g.fillRect(0, 0, w, h);
  BDK.halftone(g, w, h, { color: '#C9A04A', step: 11, alpha: 0.35, fn: (x, y) => 0.15 + 0.6 * Math.hypot(x - 0.5, y - 0.4) });
  g.save(); g.fillStyle = '#6E3A28'; g.strokeStyle = INKC; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.62, h * 0.12); g.lineTo(w * 0.95, h * 0.04); g.lineTo(w * 0.95, h); g.lineTo(w * 0.62, h); g.closePath(); g.fill(); g.stroke(); g.restore();
  const p = { x: 230, y: 700, s: 0.6, head: { turn: 0.2, rot: -4 + Math.sin(t * 2) * 1.5 }, face: { mouth: 'smile', lidL: 0.1, lidR: 0.1, px: 0.3, browL: { dy: -4 }, browR: { dy: -4 } },
    armR: { sh: 140, el: -20, hand: 'open' }, armL: { sh: 10, el: -10, hand: 'relax' } };
  const spr = await BDK.sprite(() => Human('nadia', p), t, 1, 0, [0, 140, 420, 420], w, h, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  g.save(); g.translate(w * 0.8, h * 0.62); drawKeys(g, 0.9, Math.sin(t * 3) * 0.15); g.restore();
}
const RENDER = { A1: renderA1, A2: renderA2, B1: renderB1, B2: renderB2, C1: renderC1, C2: renderC2 };
