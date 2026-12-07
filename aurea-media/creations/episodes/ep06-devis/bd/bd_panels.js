// ================== BD PLANCHE — panels ==================
const RT = { cuts: [3.40, 8.76, 10.36, 13.15, 16.85, 19.88, 23.70, 26.75], N: [2, 1, 2, 2, 1, 2, 2, 2], P: 0.49923 };
function nt(o) { let s = o; RT.cuts.forEach((c, i) => { if (o >= c) s += RT.N[i] * RT.P; }); return s; }
function ot(n) { let acc = 0; for (let i = 0; i < RT.cuts.length; i++) { const c = RT.cuts[i], ins = RT.N[i] * RT.P, cn = c + acc; if (n < cn) return n - acc; if (n < cn + ins) return c; acc += ins; } return n - acc; }
const INKC = '#0E0D0B';
const blinkAt = (t, tb) => { const u = (t - tb) / 0.13; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };

const PANELS = {
  A1: { x: 60, y: 60, w: 1240, h: 1440, k: 1.25, vb: [-100, 330, 1280, 1486], live: [0, 4.4] },
  A2: { x: 1340, y: 60, w: 840, h: 1440, k: 1.35, live: [3.4, 12.86] },
  B1: { x: 60, y: 1540, w: 840, h: 1400, k: 1.35, vb: [-20, 420, 840, 1400], live: [11.86, 16.65] },
  B2: { x: 940, y: 1540, w: 1240, h: 1400, k: 1.25, vb: [-80, 300, 1240, 1400], live: [15.65, 24.9] },
  C1: { x: 60, y: 2980, w: 840, h: 1360, k: 1.35, vb: [310, 720, 460, 745], live: [23.87, 29.7] },
  C2: { x: 940, y: 2980, w: 1240, h: 1360, k: 1.25, vb: [-60, 470, 1240, 1360], live: [28.69, 33.9] }
};
const PAGE = { w: 2240, h: 4400 };

// BD post-processing for backgrounds
function bdNight(c, w, h) {
  c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(60,80,140,.16)'; c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
  BDK.halftone(c, w, h, { color: '#1B2550', step: 13, alpha: 0.55, fn: (x, y) => 0.15 + 0.75 * y * y + 0.4 * Math.max(0, Math.hypot(x - 0.5, y - 0.45) - 0.35) });
}
function bdDay(c, w, h, col = '#B0703A') {
  c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,240,215,.12)'; c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
  BDK.halftone(c, w, h, { color: col, step: 13, alpha: 0.32, fn: (x, y) => 0.05 + 0.55 * y * y * y + 0.45 * Math.max(0, Math.hypot(x - 0.5, y - 0.4) - 0.4) });
}

// ---------- A1 · kitchen night ----------
function sophA1(t) {
  const o = Math.min(t, 3.4);
  const p = sophie1(o);
  if (t > 3.4) { p.bob += Math.sin(t * 2.2) * 2; p.head.rot += Math.sin(t * 1.3) * 1.5; }
  return p;
}
async function renderA1(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, s = W / vb[2];
  g.drawImage(A.bgA1, 0, 0);
  const tt = Math.min(t, 4.4);
  const pc = sophA1(tt), lw = lensOf(pc);
  const L = { x: (lw.x - vb[0]) * s, y: (lw.y - vb[1]) * s, dir: lw.dir };
  // flat BD flashlight cone
  const a = Math.atan2(L.dir.y, L.dir.x), len = 560 * s;
  g.save(); g.globalCompositeOperation = 'screen';
  [[0.27, 0.30], [0.15, 0.22]].forEach(([half, al]) => { g.fillStyle = `rgba(255,236,170,${al})`; g.beginPath(); g.moveTo(L.x, L.y); g.lineTo(L.x + Math.cos(a - half) * len, L.y + Math.sin(a - half) * len); g.lineTo(L.x + Math.cos(a + half) * len, L.y + Math.sin(a + half) * len); g.closePath(); g.fill(); });
  g.restore();
  g.save(); g.translate(-vb[0] * s, -vb[1] * s); g.scale(s, s); drawDrips(g, Math.min(tt, 3.38)); if (t > 3.4) drawDrips(g, 2.55 + ((t - 3.4) % 1.1)); g.restore();
  const spr = await BDK.sprite((x) => Human('sophie', sophA1(Math.min(x, 4.4))), tt, pspeed(sophA1, tt) > 6 ? 5 : pspeed(sophA1, tt) > 1.5 ? 3 : 1, 0.4 / 30, vb, W, H, Gaspard.defs);
  E.tint(spr, '#1B2856', 0.16);
  g.drawImage(spr, 0, 0);
}

// ---------- A2 · phone night ----------
const A2PH = { x: 420, y: 790, sc: 0.98 };
function toA2(x, y) { return { x: (x - 540) / 0.95 * A2PH.sc + A2PH.x, y: (y - 860) / 0.95 * A2PH.sc + A2PH.y }; }
async function renderA2(g, t, P) {
  const k = P.k, W = P.w * k, H = P.h * k;
  g.drawImage(A.bgA2, 0, 0);
  const o = ot(t);
  // phone bob + shake on "fermé"
  let x = A2PH.x, y = A2PH.y + Math.sin(t * 1.5) * 5, rot = Math.sin(t * 1.1) * 0.01 - 0.02;
  if (o > 6.28 && o < 6.6) { const u = o - 6.28; x += Math.sin(u * 70) * 14 * Math.exp(-u * 12); }
  const enter = clamp((t - 3.55) / 0.55); y += (1 - ease.back(enter)) * 900; rot += (1 - ease.out(enter)) * 0.15;
  // glow behind phone (flat, layered)
  g.save(); g.globalCompositeOperation = 'screen'; [[440, .07], [360, .08], [290, .1]].forEach(([r, al]) => { g.fillStyle = `rgba(170,190,255,${al})`; g.beginPath(); g.ellipse(x * k, y * k, r * k, r * 1.55 * k, 0, 0, 7); g.fill(); }); g.restore();
  g.save(); g.translate(x * k, y * k); g.rotate(rot);
  phoneBody(g, A2PH.sc * k);
  const scr = A.scr || (A.scr = E.canvas(540, 1170)); const sg = scr.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalAlpha = 1; sg.clearRect(0, 0, 540, 1170);
  await drawS2Screen(sg, o);
  phoneScreen(g, A2PH.sc * k, (c) => c.drawImage(scr, 0, 0));
  g.restore();
  // assistive touch (remapped from v1 coordinates)
  const tp = tapState(o);
  if (tp && tp.vis > 0) {
    g.save(); g.scale(k, k);
    const q = toA2(tp.x, tp.y);
    for (let i = 4; i >= 1; i--) { const pr = tapState(o - i * 0.018); if (!pr) continue; const qq = toA2(pr.x, pr.y); if (Math.hypot(qq.x - q.x, qq.y - q.y) < 6) continue; g.globalAlpha = tp.vis * 0.12 * (5 - i); g.fillStyle = '#fff'; g.beginPath(); g.arc(qq.x, qq.y, 34 - i * 3, 0, 7); g.fill(); }
    g.globalAlpha = tp.vis; g.translate(q.x, q.y); const sc = (1 - 0.18 * tp.press); g.scale(sc, sc);
    g.fillStyle = 'rgba(28,32,48,.66)'; ST.rr(g, -46, -46, 92, 92, 28); g.fill(); g.lineWidth = 4; g.strokeStyle = INKC; ST.rr(g, -46, -46, 92, 92, 28); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill();
    g.restore();
  }
}

// ---------- B1 · morning call ----------
async function renderB1(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, s = W / vb[2];
  g.drawImage(A.bgB1, 0, 0);
  const o = ot(t);
  if (o > 11.9 && o < 13.3) { // van in the window
    g.save(); g.translate(-vb[0] * s, -vb[1] * s); g.scale(s, s); g.beginPath(); g.rect(96, 176, 420, 590); g.clip();
    const vx = lerp(-90, 640, ease.io(prog(o, 11.95, 13.2))); g.translate(vx, 640 + Math.sin(o * 30) * 1.5); ST.icon.van(g, 4.2); g.restore();
  }
  const spr = await BDK.sprite((x) => Human('sophie', sophie34(Math.max(10.36, ot(x)))), t, pspeed((x) => sophie34(Math.max(10.36, ot(x))), t) > 6 ? 5 : pspeed((x) => sophie34(Math.max(10.36, ot(x))), t) > 1.5 ? 3 : 1, 0.4 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
}
// Marc inset (sad, cloud) — rendered as its own little panel
async function renderMarcInset(g, t, w, h) {
  g.fillStyle = '#DDE6EE'; g.fillRect(0, 0, w, h);
  BDK.halftone(g, w, h, { color: '#7A8CA8', step: 11, alpha: 0.4, fn: (x, y) => 0.2 + 0.6 * y });
  const p = { x: 200, y: 640, s: 0.62, head: { turn: 0.25, rot: 8 + Math.sin(t * 2) * 1.5 }, face: { mouth: 'frown', lidL: 0.35, lidR: 0.35, py: 0.6, px: 0.3, browL: { dy: 2, rot: 14 }, browR: { dy: 2, rot: 14 } },
    armR: { sh: 15, el: -125, hand: 'hold', prop: 'phone', front: true }, armL: { sh: 8, el: -6, hand: 'relax' } };
  const spr = await BDK.sprite(() => Human('marc', p), t, 1, 0, [40, 180, 320, 320], w, h, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  // little rain cloud
  g.save(); g.translate(w * 0.74, h * 0.2 + Math.sin(t * 2.5) * 4); g.fillStyle = '#8E9AAE'; g.strokeStyle = INKC; g.lineWidth = 4;
  g.beginPath(); g.arc(-22, 6, 20, 0, 7); g.arc(4, -6, 26, 0, 7); g.arc(30, 6, 20, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#8E9AAE'; g.fillRect(-36, 4, 70, 20);
  g.strokeStyle = '#5B8FD6'; g.lineWidth = 3.5; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const yy = 34 + ((t * 120 + i * 17) % 40); g.beginPath(); g.moveTo(-24 + i * 16, yy); g.lineTo(-28 + i * 16, yy + 10); g.stroke(); }
  g.restore();
}

// ---------- B2 · atelier — Gaspard + form ----------
function gaspB2(t) {
  const t0 = nt(13.3) - 0.02; // crack sfx
  const J = gaspardJump(t, t0, 270, 1600, 1);
  const pres = SM(t, [[18.2, 0], [18.75, 1]]);
  const tags = [nt(17.05), nt(17.85), nt(18.30), nt(19.05)];
  let look = 0; tags.forEach((c) => { look += Math.sin(clamp((t - c) / 0.55) * Math.PI) * 0.8; });
  const thumb = SM(t, [[nt(19.05) + 0.05, 0], [nt(19.05) + 0.4, 1]]);
  const hop = tags.reduce((a, c) => a + (t > c && t < c + 0.3 ? Math.sin((t - c) / 0.3 * Math.PI) : 0), 0);
  const lid = Math.max(J.landed ? 0.08 : 0, blinkAt(t, 17.9), blinkAt(t, 19.6), blinkAt(t, 22.0));
  const talk = t > nt(13.45) && t < nt(14.0) ? 0.35 + 0.4 * Math.abs(Math.sin(t * 13)) : 0;
  const armR = J.landed ? { sh: lerp(16, 80, pres) + Math.sin(t * 2) * 2, el: lerp(-6, -24, E.smooth(t - 0.05, [[18.2, 0], [18.75, 1]])), hand: pres > 0.4 ? 'open' : 'relax', hrot: 25 * pres, front: pres > 0.2 } : { sh: 150, el: 15, hand: 'open' };
  let armL = J.landed ? { sh: SM(t, [[J.tl, 60], [J.tl + 0.35, 18], [J.tl + 0.9, 26]]), el: E.lag(t, [[J.tl, 10], [J.tl + 0.35, -8], [J.tl + 0.9, -104]], 0.05), hand: t > J.tl + 0.6 ? 'fist' : 'open' } : { sh: 70, el: 20, hand: 'open' };
  if (thumb > 0) armL = { sh: lerp(26, 120, thumb), el: lerp(-104, 30, E.smooth(t - 0.05, [[nt(19.05) + 0.05, 0], [nt(19.05) + 0.4, 1]])), hand: thumb > 0.4 ? 'thumb' : 'fist', front: true };
  return {
    x: J.x, y: 1600, s: 1.0, air: J.air, squash: J.sq * (1 - hop * 0.05), shadow: t > t0 + 0.2,
    lean: J.landed ? SM(t, [[J.tl, 4], [J.tl + 0.3, -2], [18.7, -3], [24.9, -2]]) : lerp(-8, 4, clamp((t - t0) / 0.54)),
    bob: J.landed ? Math.sin(t * 2 * Math.PI / 2.4) * 2 : 0,
    head: { turn: lerp(0.2, 0.5, pres) - look * 0.9, rot: (J.landed ? -4 : 6) + Math.sin(t * 1.3) * 1.5 + look * 6, dy: hop * -6 },
    face: J.landed ? { mouth: thumb > 0.5 ? 'smirk' : 'open', mouthOpen: talk || (0.35 + 0.2 * Math.sin(t * 5)), lidL: Math.max(lid, thumb > 0.5 ? 0.25 : 0), lidR: lid, px: 0.7 - look * 1.6, py: -0.25 - look * 0.4, browL: { dy: -6, rot: 4 }, browR: { dy: -8 - thumb * 6, rot: 6 + thumb * 6 } }
      : { mouth: 'open', lidL: 0, lidR: 0, browL: { dy: -12 }, browR: { dy: -12 }, py: -.4 },
    armR, armL, tail: 12 + Math.sin(t * 2 * Math.PI * 1.1) * 8, legs: J.landed ? {} : { l: 18, r: 10 }
  };
}
const B2PH = { x: 845, y: 980, sc: 0.8 }; // in atelier coords
const B2ROWS = [202, 425, 563, 699];
async function renderB2(g, t, P, o2 = {}) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, s = W / vb[2];
  g.drawImage(A.bgB2, 0, 0);
  // light rays
  g.save(); g.globalCompositeOperation = 'screen';
  for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(255,240,190,${0.10 + 0.04 * noise(t * .8 + i, i)})`; g.beginPath(); g.moveTo((720 + i * 100 - vb[0]) * s, 0); g.lineTo((790 + i * 100 - vb[0]) * s, 0); g.lineTo((300 + i * 200 - vb[0]) * s, H); g.lineTo((160 + i * 200 - vb[0]) * s, H); g.closePath(); g.fill(); }
  g.restore();
  // phone with original form screen
  const u = clamp((t - nt(14.82)) / 0.55);
  if (u > 0) {
    const px = lerp(1500, B2PH.x, ease.back(u)), rot = lerp(0.3, 0.03, ease.out(u)), py = B2PH.y + Math.sin(t * 1.6) * 4;
    g.save(); g.translate((px - vb[0]) * s, (py - vb[1]) * s); g.rotate(rot);
    phoneBody(g, B2PH.sc * s);
    const o = ot(t);
    const idx = Math.max(0, Math.min(128, Math.round((o - 15.3) * 30)));
    const im = await seqFrame('s5', idx);
    phoneScreen(g, B2PH.sc * s, (c) => { c.drawImage(im, 0, 0, 540, 1170); c.drawImage(A.strip, 0, 1075); });
    g.restore();
  }
  if (!o2.noGaspard) {
    const spr = await BDK.sprite((x) => Gaspard(gaspB2(x)), t, (() => { const v = pspeed(gaspB2, t); return v > 30 ? 6 : v > 10 ? 4 : v > 3 ? 3 : 1; })(), 0.3 / 30, vb, W, H, Gaspard.defs);
    g.drawImage(spr, 0, 0);
    // landing dust
    const tl = nt(13.3) - 0.02 + 0.54, v = t - tl;
    if (v > 0 && v < 0.6) { g.save(); g.translate(-vb[0] * s, -vb[1] * s); g.scale(s, s); for (let i = 0; i < 8; i++) { const d = (i % 2 ? 1 : -1) * (50 + i * 15), q = ease.out(v / 0.6); g.globalAlpha = (1 - q) * 0.9; g.fillStyle = '#FFF3D6'; g.strokeStyle = INKC; g.lineWidth = 3; g.beginPath(); g.arc(300 + d * (0.6 + q), 1604 - q * 34 - (i % 3) * 8, (12 + i * 2) * (0.6 + q), 0, 7); g.fill(); g.stroke(); } g.restore(); }
  }
}

// ---------- C1 · sofa, tight ----------
function sophC1(t) {
  const o = Math.max(19.9, ot(t));
  const p = sophie6(o);
  p.lw = 0.72;
  p.armR = { sh: 6, el: -12, hand: 'relax' }; p.armL = { sh: 6, el: -12, hand: 'relax' };
  return p;
}
async function renderC1(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb;
  g.drawImage(A.bgC1, 0, 0);
  const o = ot(t);
  const spr = await BDK.sprite((x) => Human('sophie', sophC1(x)), t, pspeed(sophC1, t) > 1.5 ? 3 : 1, 0.4 / 30, vb, W, H, Gaspard.defs);
  // phone light from below (fades when she relaxes)
  const sg = spr.getContext('2d'); sg.save(); sg.globalCompositeOperation = 'source-atop';
  const rl = SM(o, [[22.75, 0], [23.3, 0.75]]);
  const pg = sg.createLinearGradient(0, H, 0, H * 0.35); pg.addColorStop(0, `rgba(205,222,255,${0.5 * (1 - rl)})`); pg.addColorStop(1, 'rgba(205,222,255,0)'); sg.fillStyle = pg; sg.fillRect(0, 0, W, H);
  sg.globalCompositeOperation = 'source-atop'; sg.fillStyle = 'rgba(27,40,86,.12)'; sg.fillRect(0, 0, W, H); sg.restore();
  g.drawImage(spr, 0, 0);
  // flat BD glow rising from the bottom edge
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 1 - rl; [[0.5, .10], [0.36, .12]].forEach(([r, al]) => { g.fillStyle = `rgba(175,198,255,${al})`; g.beginPath(); g.ellipse(W * 0.5, H * 1.02, W * r, H * r * 0.45, 0, 0, 7); g.fill(); }); g.restore();
}

// ---------- C2 · Marc street + split ----------
async function renderC2(g, t, P) {
  const W = P.w * P.k, H = P.h * P.k, vb = P.vb, s = W / vb[2];
  g.drawImage(A.bgC2, 0, 0);
  const o = ot(t);
  const fn = (x) => marc7(Math.max(24.0, ot(x)));
  const spr = await BDK.sprite((x) => Human('marc', fn(x)), t, pspeed(fn, t) > 6 ? 5 : pspeed(fn, t) > 1.5 ? 3 : 1, 0.4 / 30, vb, W, H, Gaspard.defs);
  g.drawImage(spr, 0, 0);
  // split inset: Sophie answers (diagonal panel sliding in)
  const sp = SM(o, [[25.82, 0], [26.15, 1]]);
  if (sp > 0) {
    const off = (1 - sp) * W * 0.7;
    const x0 = W * 0.56 + off, x1 = W * 0.47 + off;
    g.save(); g.beginPath(); g.moveTo(x0, 0); g.lineTo(W + 20, 0); g.lineTo(W + 20, H); g.lineTo(x1, H); g.closePath(); g.clip();
    g.drawImage(A.bgC2b, off * 0.5, 0);
    const sp2 = await BDK.sprite(() => Human('sophie', sophie7(o)), t, 1, 0, [-60, 470, 1240, 1360], W, H, Gaspard.defs);
    g.drawImage(sp2, off * 0.5, 0);
    g.restore();
    g.save(); g.lineWidth = 26; g.strokeStyle = '#F3EAD6'; g.beginPath(); g.moveTo(x0, -10); g.lineTo(x1, H + 10); g.stroke();
    g.lineWidth = 8; g.strokeStyle = INKC; [-15, 15].forEach((d) => { g.beginPath(); g.moveTo(x0 + d, -10); g.lineTo(x1 + d, H + 10); g.stroke(); }); g.restore();
  }
}
const RENDER = { A1: renderA1, A2: renderA2, B1: renderB1, B2: renderB2, C1: renderC1, C2: renderC2 };
