// Shared helpers for the episode render.
const { keys, prog, ease, spring, noise, clamp, lerp, smooth } = E;
const SM = (t, ks) => E.smooth(t, ks);
const A = {}; // assets
const W = 1080, Hh = 1920;

async function loadImg(src) { const im = new Image(); im.src = src; await im.decode(); return im; }
const SEQ = {};
async function seqFrame(name, i) {
  const key = name + i;
  if (SEQ[key]) return SEQ[key];
  const im = await loadImg(`assets/${name}/${String(i).padStart(3, '0')}.jpg`);
  SEQ[key] = im;
  // keep the cache small
  const ks = Object.keys(SEQ); if (ks.length > 12) delete SEQ[ks[0]];
  return im;
}

// motion-blurred character sprite with camera, tint, rim light
async function charSprite(renderFn, t, cam, o = {}) {
  const spd = o.speed ?? 0;
  const samples = spd > 30 ? 7 : spd > 12 ? 5 : spd > 3 ? 3 : 1;
  const spr = await E.blurredSprite((tt) => `<g transform="${E.camSVG(cam, o.par ?? 1)}">${renderFn(tt)}</g>`, t, samples, (o.shutter ?? 0.45) / 30, Gaspard.defs);
  if (o.tint) E.tint(spr, o.tint[0], o.tint[1]);
  if (o.warm) {
    const g = spr.getContext('2d'); g.save(); g.globalCompositeOperation = 'source-atop';
    const wg = g.createRadialGradient(o.warm.x, o.warm.y, 0, o.warm.x, o.warm.y, o.warm.r); wg.addColorStop(0, o.warm.c); wg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = wg; g.fillRect(0, 0, W, Hh); g.restore();
  }
  return spr;
}
function drawWithRim(ctx, spr, color, dx, dy, a) {
  const rim = A.rim || (A.rim = E.canvas()); const rg = rim.getContext('2d');
  rg.globalCompositeOperation = 'source-over'; rg.clearRect(0, 0, W, Hh); rg.drawImage(spr, 0, 0);
  rg.globalCompositeOperation = 'destination-out'; rg.drawImage(spr, dx, dy);
  rg.globalCompositeOperation = 'source-atop'; rg.fillStyle = color; rg.fillRect(0, 0, W, Hh);
  ctx.drawImage(spr, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a; ctx.drawImage(rim, 0, 0); ctx.restore();
}
// numeric speed of a param set between two times
function pspeed(fn, t) {
  const a = fn(t - 1 / 60), b = fn(t + 1 / 60);
  let s = 0;
  const walk = (x, y) => { for (const k in x) { if (typeof x[k] === 'number' && typeof y[k] === 'number') s += Math.abs(x[k] - y[k]) * (k === 'x' || k === 'y' || k === 'air' ? 0.12 : 1); else if (x[k] && typeof x[k] === 'object') walk(x[k], y[k] || {}); } };
  walk(a, b);
  return s;
}

// ---------------- subtitles ----------------
// phrases: [t0, t1, text, {hl:[...], u:[...], y}]
const PHRASES = [
  [1.00, 1.60, '22 heures.', { y: 1470 }],
  [1.95, 3.15, "Sophie a une fuite sous l'évier.", { hl: ['fuite'], u: ['fuite'], y: 1470 }],
  [3.58, 4.85, 'Elle trouve le site de Marc.', { hl: ['Marc.'], y: 1610 }],
  [5.05, 5.88, 'Mais à cette heure-ci,', { y: 1610 }],
  [5.95, 6.88, "impossible d'appeler.", { hl: ['impossible'], u: ['impossible'], y: 1610 }],
  [7.40, 8.70, 'Pas de formulaire, pas de devis.', { hl: ['formulaire,', 'devis.'], y: 1610 }],
  [8.95, 9.75, 'Elle ferme la page.', { y: 1610 }],
  [10.45, 11.62, 'Le lendemain matin,', { y: 1470 }],
  [11.85, 12.95, 'elle appelle un autre plombier.', { hl: ['autre'], u: ['autre'], y: 1470 }],
  [14.85, 16.62, 'Une demande de devis en 3 questions.', { hl: ['3', 'questions.'], u: ['3', 'questions.'], y: 1650 }],
  [17.05, 17.70, 'Quel problème ?', { y: 1650 }],
  [17.85, 18.22, 'Où ?', { y: 1650 }],
  [18.30, 18.85, 'Pour quand ?', { y: 1650 }],
  [19.05, 19.72, 'Et une photo.', { hl: ['photo.'], y: 1650 }],
  [20.10, 22.60, 'Sophie envoie sa demande en 30 secondes,', { hl: ['30', 'secondes,'], u: ['30', 'secondes,'], y: 1640 }],
  [22.80, 23.75, 'depuis son canapé.', { hl: ['canapé.'], y: 1640 }],
  [24.40, 26.80, 'Le matin, Marc la rappelle en premier.', { hl: ['en', 'premier.'], u: ['premier.'], y: 1640 }]
];
// visual timing: no two phrases on screen at once
const SUBT = (() => {
  const out = []; let prevOut = -1;
  PHRASES.forEach(([t0, t1], i) => {
    const next = PHRASES[i + 1];
    const vin = Math.max(t0 - 0.04, prevOut + 0.16);
    const vout = Math.max(Math.min(t1 + 0.12, next ? next[0] - 0.1 : 1e9), vin + 0.32);
    out.push([vin, vout]); prevOut = vout;
  });
  return out;
})();
function drawSubs(ctx, t) {
  PHRASES.forEach(([t0, t1, text, o], i) => {
    const [vin, out] = SUBT[i];
    if (t < vin - 0.02 || t > out + 0.3) return;
    const words = text.split(' ');
    const total = words.reduce((a, w) => a + w.length + 1, 0);
    let acc = 0;
    const span = Math.max(0.1, Math.min(t1 - vin, out - vin - 0.15) * 0.85);
    const ws = words.map((w) => { const w0 = vin + span * (acc / total); acc += w.length + 1; return { w, t0: w0, hl: (o.hl || []).includes(w), u: (o.u || []).includes(w) }; });
    E.caption(ctx, ws, t, { y: o.y || 1470, out, size: 60 });
  });
}
// legibility band behind captions
function capBand(ctx, y0 = 1330, a = 0.42, rgb = '6,8,20') {
  const g = ctx.createLinearGradient(0, y0, 0, y0 + 460); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.5, `rgba(${rgb},${a * 0.8})`); g.addColorStop(1, `rgba(${rgb},${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, y0, W, 600);
}

// ---------------- time tag (clock sticker) ----------------
// mode: 0 = night (22:xx, moon), 1 = morning (08:00, sun); m mixes palettes
function drawTimeTag(ctx, x, y, sc, st) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(st.rot || 0); ctx.scale(sc, sc);
  const m = st.mode || 0;
  const th = m < 0.5 ? ST.T.cream : ST.T.gold;
  // glow
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(30px)'; ctx.fillStyle = m < 0.5 ? 'rgba(255,226,150,.55)' : 'rgba(255,220,140,.45)'; ST.rr(ctx, -260, -100, 520, 200, 100); ctx.fill(); ctx.restore();
  ST.pill(ctx, 430, 148, th, { lw: 6 });
  // gold inner ring
  ctx.save(); ctx.strokeStyle = m < 0.5 ? '#F5C451' : '#FFF3D6'; ctx.lineWidth = 3.5; ctx.globalAlpha = 0.9; ST.rr(ctx, -205, -64, 410, 128, 64); ctx.stroke(); ctx.restore();
  // clock disc protruding left
  ctx.save(); ctx.translate(-196, 0); ctx.rotate(-0.08);
  ST.icon.clock(ctx, 2.45, { h: st.h, m: st.m, face: m < 0.5 ? '#F5C451' : '#FFF3D6' });
  ctx.restore();
  // digits
  ctx.fillStyle = '#22304F';
  ctx.font = `800 94px "Plus Jakarta Sans"`; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  if (st.roll != null) { // rolling digits between two strings
    ctx.save(); ctx.beginPath(); ctx.rect(-120, -60, 330, 120); ctx.clip();
    const u = st.roll, dy = u * 120;
    ctx.globalAlpha = 1 - u; ctx.fillText(st.from, 48, 6 - dy); ctx.globalAlpha = u; ctx.fillText(st.to, 48, 6 + 120 - dy);
    ctx.restore();
  } else ctx.fillText(st.text, 48, 6);
  // moon / sun badge
  ctx.save(); ctx.translate(196, -66); ctx.rotate(0.2 + (st.badgeRot || 0));
  ST.disc(ctx, 34, m < 0.5 ? '#22304F' : '#FFF3D6', { lw: 4.5 });
  if (m < 0.5) ST.icon.moon(ctx, 1.35); else ST.icon.sun(ctx, 1.2, st.sunRot || 0);
  ctx.restore();
  ctx.restore();
}

// ---------------- phone ----------------
const SCR = { w: 540, h: 1170, r: 66 };
function phoneBody(ctx, sc) {
  const w = SCR.w * sc, h = SCR.h * sc, b = 22 * sc, r = SCR.r * sc;
  ctx.save();
  ctx.shadowColor = 'rgba(4,6,16,.55)'; ctx.shadowBlur = 60 * sc; ctx.shadowOffsetY = 34 * sc;
  ctx.fillStyle = '#171B28'; ST.rr(ctx, -w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b, r + b); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#3A4256'; ctx.lineWidth = 4 * sc; ST.rr(ctx, -w / 2 - b + 7 * sc, -h / 2 - b + 7 * sc, w + 2 * b - 14 * sc, h + 2 * b - 14 * sc, r + b - 7 * sc); ctx.stroke();
  ctx.strokeStyle = '#2A1810'; ctx.lineWidth = 7 * sc; ST.rr(ctx, -w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b, r + b); ctx.stroke();
  // side button
  ctx.fillStyle = '#171B28'; ctx.strokeStyle = '#2A1810'; ctx.lineWidth = 5 * sc; ST.rr(ctx, w / 2 + b - 2 * sc, -h * 0.22, 10 * sc, 120 * sc, 4 * sc); ctx.fill(); ctx.stroke();
}
function phoneScreen(ctx, sc, drawFn) {
  const w = SCR.w * sc, h = SCR.h * sc, r = SCR.r * sc;
  ctx.save(); ST.rr(ctx, -w / 2, -h / 2, w, h, r); ctx.clip();
  ctx.fillStyle = '#F7F1E6'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.translate(-w / 2, -h / 2); ctx.scale(sc, sc);
  drawFn(ctx);
  ctx.restore();
  // glass sheen
  ctx.save(); ST.rr(ctx, -w / 2, -h / 2, w, h, r); ctx.clip();
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore();
}
