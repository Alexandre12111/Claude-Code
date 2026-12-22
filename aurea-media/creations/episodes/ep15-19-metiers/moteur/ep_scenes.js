// ===================== SCENES =====================
const CUT = { s1: 0, s2: 3.45, s3: 9.8, s5: 13.4, s6: 19.77, s7: 24.45, s8: 27.17, end: 29.5 };
const LINE = '#2A1810';
const SKIN = '#F2C3A0', SKIN_SH = '#D99C78', ROSE = '#D98A7E', ROSE_SH = '#B86A60', ROSE_LT = '#EDA89C';

// ---------- S1 · kitchen night ----------
function sophie1(t) {
  const react = 2.16;
  const lean = SM(t, [[0, 2.5], [2.08, 3.4], [2.3, -5], [2.75, -1.2], [3.6, -0.5]]);
  const breathe = Math.sin(t * 2 * Math.PI / 2.8) * 2.2;
  const squat = keys(t, [[0, 0], [2.08, 0], [2.16, 7, 'out'], [2.34, -5, 'out'], [2.6, 0, 'io']]);
  let sh = SM(t, [[0, 30], [0.7, 35], [1.4, 41], [1.95, 47], [2.12, 46, 'h'], [2.3, 84], [2.5, 79], [3.6, 81]]);
  let el = E.lag(t, [[0, 14], [0.7, 16], [1.4, 19], [1.95, 22], [2.12, 22, 'h'], [2.3, 2], [2.5, 7], [3.6, 5]], 0.035);
  sh += (noise(t * 1.3, 3) - 0.5) * 4 * (t < 2.1 ? 1 : 0.35);
  el += (noise(t * 1.7, 4) - 0.5) * 4 * (t < 2.1 ? 1 : 0.35);
  const hm = SM(t, [[2.24, 0], [2.62, 1]]);
  const armL = hm > 0 ? { sh: lerp(10, -8, hm), el: lerp(-10, -148, E.smooth(t - 0.03, [[2.24, 0], [2.62, 1]])), hand: hm > .5 ? 'fist' : 'relax', front: hm > 0.25 } : { sh: 10 + Math.sin(t * 2.2) * 1.5, el: -10, hand: 'relax' };
  const turn = SM(t, [[0, 0.32], [2.12, 0.42], [2.3, 0.6], [3.6, 0.55]]);
  const rot = SM(t, [[0, 7], [1.9, 8], [2.14, 8, 'h'], [2.32, -6], [2.7, -2], [3.6, -3]]) + (t > react ? Math.sin((t - react) * 15) * 3 * Math.exp(-(t - react) * 5) : 0);
  const hdy = keys(t, [[0, 0], [2.14, 0], [2.24, -10, 'out'], [2.5, 0]]);
  const surprised = prog(t, 2.18, 2.26) * (1 - prog(t, 2.7, 2.95));
  const worried = prog(t, 2.6, 2.95);
  const blink = (tb) => { const u = (t - tb) / 0.13; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
  let lid = 0.1 + 0.15 * (1 - prog(t, 2.1, 2.2)) - 0.1 * surprised;
  lid = Math.max(lid, blink(0.72), blink(1.82), blink(3.18));
  return {
    x: 300, y: 1740, s: 1.36, lean, bob: breathe + squat, head: { turn, rot, dy: hdy },
    face: { lidL: lid, lidR: lid, px: SM(t, [[0, .5], [2.15, .6], [2.25, .9], [3.6, .8]]), py: SM(t, [[0, .6], [2.1, .6], [2.22, .1], [2.8, .25], [3.6, .2]]),
      browL: { dy: -14 * surprised - 5 * worried, rot: 14 * worried }, browR: { dy: -14 * surprised - 5 * worried, rot: 14 * worried },
      mouth: t < 2.18 ? 'flat' : (surprised > 0.3 ? 'o' : 'worried'), mouthOpen: surprised },
    armR: { sh, el, hand: 'hold', prop: 'flashlight' }, armL
  };
}
function lensOf(p) {
  Human('sophie', p);
  const m = Human.META[1];
  const a = (m.ang + 90) * Math.PI / 180;
  const loc = { x: m.x + Math.cos(a) * 84, y: m.y + Math.sin(a) * 84 };
  const w = Human.world('sophie', p, loc.x, loc.y);
  const la = a + (p.lean || 0) * Math.PI / 180;
  return { ...w, dir: { x: Math.cos(la), y: Math.sin(la) } };
}
function cam1(t) {
  return { z: SM(t, [[0, 1.0], [2.1, 1.035], [2.3, 1.06], [3.45, 1.085]]), fx: 560, fy: 1300,
    x: keys(t, [[0, 10], [3.6, -14]]) + (t > 2.16 ? Math.sin((t - 2.16) * 40) * 6 * Math.exp(-(t - 2.16) * 9) : 0), y: keys(t, [[0, 0], [3.6, -10]]) };
}
const DRIPS = [{ form: 1.75, fall: 2.3 }, { form: 2.7, fall: 3.12 }];
function drawDrips(ctx, t) {
  const sx = 740, sy = 1356, fy = 1552;
  DRIPS.forEach((d) => {
    let x = sx, y = sy, r = 0, sq = 1;
    if (t >= d.form && t < d.fall) { r = 11 * ease.out(prog(t, d.form, d.fall)); y = sy + r * 0.9; }
    else if (t >= d.fall) {
      const u = t - d.fall, g = 2600;
      y = sy + 10 + 0.5 * g * u * u; r = 11; sq = 1.25;
      if (y > fy) {
        const tl = d.fall + Math.sqrt(2 * (fy - sy - 10) / g), v = t - tl;
        if (v < 0.7) {
          for (let k = 0; k < 2; k++) { const q = clamp((v - k * 0.12) / 0.55); if (q <= 0) continue; ctx.save(); ctx.globalAlpha = (1 - q) * 0.85; ctx.strokeStyle = '#CFE6FF'; ctx.lineWidth = 4 * (1 - q) + 1; ctx.beginPath(); ctx.ellipse(x, fy + 4, 20 + q * 120, 4 + q * 16, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
          for (let k = 0; k < 6; k++) { const ang = -Math.PI / 2 + (k - 2.5) * 0.42, sp = 260 + k * 30; const px = x + Math.cos(ang) * sp * v, py = fy + Math.sin(ang) * sp * v + 0.5 * 2200 * v * v; if (v < 0.32 && py < fy + 10) { ctx.save(); ctx.globalAlpha = 1 - v / 0.32; ctx.fillStyle = '#D9ECFF'; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, 7); ctx.fill(); ctx.restore(); } }
        }
        return;
      }
    }
    if (r <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 / Math.sqrt(sq), sq);
    ctx.fillStyle = '#9CCBF5'; ctx.strokeStyle = LINE; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -r * 1.7); ctx.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.4, 0, r); ctx.bezierCurveTo(-r, r * 0.4, -r * 0.9, -r * 0.4, 0, -r * 1.7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.1, r * 0.22, r * 0.34, -0.4, 0, 7); ctx.fill(); ctx.restore();
  });
}
function drawBeam(ctx, lens, on = 1) {
  const len = 760, half = 0.24, a = Math.atan2(lens.dir.y, lens.dir.x);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(16px)';
  const g = ctx.createRadialGradient(lens.x, lens.y, 10, lens.x, lens.y, len);
  g.addColorStop(0, `rgba(255,236,190,${0.75 * on})`); g.addColorStop(0.45, `rgba(255,214,150,${0.32 * on})`); g.addColorStop(1, 'rgba(255,200,130,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(lens.x, lens.y); ctx.arc(lens.x, lens.y, len, a - half, a + half); ctx.closePath(); ctx.fill();
  const hx = lens.x + lens.dir.x * 330, hy = lens.y + lens.dir.y * 330;
  const h = ctx.createRadialGradient(hx, hy, 0, hx, hy, 170); h.addColorStop(0, `rgba(255,232,180,${0.55 * on})`); h.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.fillStyle = h; ctx.beginPath(); ctx.arc(hx, hy, 170, 0, 7); ctx.fill(); ctx.restore();
}
function drawFlare(ctx, lens) {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createRadialGradient(lens.x, lens.y, 0, lens.x, lens.y, 90); g.addColorStop(0, 'rgba(255,246,220,.95)'); g.addColorStop(.25, 'rgba(255,226,170,.45)'); g.addColorStop(1, 'rgba(255,210,140,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lens.x, lens.y, 90, 0, 7); ctx.fill(); ctx.restore();
}
const DUST = Array.from({ length: 70 }, (_, i) => ({ x: (i * 397) % 1080, y: 900 + (i * 613) % 900, r: 1.2 + (i % 5) * 0.6, s: i * 1.7 }));
function drawDust(ctx, lens, t) {
  const a = Math.atan2(lens.dir.y, lens.dir.x);
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  DUST.forEach((d) => {
    const x = d.x + Math.sin(t * 0.6 + d.s) * 30, y = d.y + Math.cos(t * 0.45 + d.s * 2) * 24 - t * 8;
    const dx = x - lens.x, dy = y - lens.y, dist = Math.hypot(dx, dy);
    let da = Math.abs(Math.atan2(dy, dx) - a); if (da > Math.PI) da = 2 * Math.PI - da;
    const vis = clamp(1 - da / 0.26) * clamp(1 - dist / 760) * clamp(dist / 60);
    if (vis <= 0.02) return;
    ctx.globalAlpha = vis * 0.85; ctx.fillStyle = '#FFF1D2'; ctx.beginPath(); ctx.arc(x, y, d.r, 0, 7); ctx.fill();
  });
  ctx.restore();
}
function drawSkyAnim(ctx, t, cam, night = 1) {
  ctx.save(); E.camApply(ctx, cam, 0.75);
  ctx.beginPath(); ctx.rect(96, 176, 420, 380); ctx.clip();
  ctx.filter = 'blur(14px)'; ctx.globalAlpha = night;
  ctx.fillStyle = 'rgba(70,86,130,.55)';
  const cx = 160 + t * 26;
  ctx.beginPath(); ctx.ellipse(cx, 300, 120, 26, 0, 0, 7); ctx.ellipse(cx + 70, 286, 80, 22, 0, 0, 7); ctx.fill();
  ctx.filter = 'blur(10px)'; ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = `rgba(247,199,106,${0.22 + 0.12 * noise(t * 3, 9)})`; ctx.beginPath(); ctx.arc(300, 520, 60, 0, 7); ctx.fill();
  ctx.restore();
}
// time tag in S1
function tagS1(ctx, t) {
  const P = ST.pop(t, 0.92, 3.28, { freq: 2.2, damp: 6.5, rot0: -0.5, tilt: -0.06, outDur: 0.18 });
  if (!P) return;
  const spin = ease.out(prog(t, 0.92, 1.7));
  const h = (-90 + 300 * spin) * Math.PI / 180, m = (-90 + 720 * spin) * Math.PI / 180;
  const fy = Math.sin((t - 0.92) * 2.4) * 5;
  ST.ring(ctx, t, 0.95, 760, 690, '#F5C451', 200);
  ctx.save(); ctx.globalAlpha = P.a; if (P.blur > 0.4) ctx.filter = `blur(${P.blur}px)`;
  drawTimeTag(ctx, 770, 690 + fy, 0.86 * P.s, { mode: 0, h, m, text: '22:00', rot: P.rot, badgeRot: Math.sin(t * 2) * 0.08 });
  ctx.restore();
}
function drawPlic(ctx, t) {
  const P = ST.pop(t, 2.56, 3.15, { freq: 2.8, damp: 7, rot0: -0.4, tilt: -0.12 });
  if (!P) return;
  ST.withPop(ctx, P, 905, 1300, (c) => {
    c.font = `italic 800 70px Fraunces`; c.textAlign = 'center';
    c.lineWidth = 9; c.strokeStyle = LINE; c.lineJoin = 'round'; c.strokeText('plic !', 0, 0);
    c.fillStyle = '#BFE1FF'; c.fillText('plic !', 0, 0);
    c.strokeStyle = '#BFE1FF'; c.lineWidth = 5; c.lineCap = 'round';
    [[-118, -40, -158, -60], [-112, -10, -158, -8], [-104, 20, -144, 40]].forEach(([a, b, cc, d]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(cc, d); c.stroke(); });
  });
}
async function scene1(ctx, t) {
  const cam = cam1(t);
  ctx.fillStyle = '#0B1020'; ctx.fillRect(0, 0, W, Hh);
  E.drawLayer(ctx, A.kNightFar, cam, 0.75);
  drawSkyAnim(ctx, t, cam);
  ctx.save(); E.camApply(ctx, cam, 0.85); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(30px)'; ctx.fillStyle = 'rgba(120,150,220,.10)';
  ctx.beginPath(); ctx.moveTo(100, 780); ctx.lineTo(520, 780); ctx.lineTo(820, 1900); ctx.lineTo(120, 1900); ctx.closePath(); ctx.fill(); ctx.restore();
  E.drawLayer(ctx, A.kNightMid, cam, 1);
  ctx.fillStyle = 'rgba(8,12,30,.30)'; ctx.fillRect(0, 0, W, Hh);
  const pc = sophie1(t), lw = lensOf(pc);
  const z = cam.z, proj = (x, y) => ({ x: cam.fx + cam.x + (x - cam.fx) * z, y: cam.fy + cam.y + (y - cam.fy) * z });
  const L = { ...proj(lw.x, lw.y), dir: lw.dir };
  drawBeam(ctx, L);
  ctx.save(); E.camApply(ctx, cam, 1); drawDrips(ctx, t); ctx.restore();
  drawDust(ctx, L, t);
  const spr = await charSprite((tt) => Human('sophie', sophie1(tt)), t, cam, { speed: pspeed(sophie1, t), tint: ['#1B2856', 0.26], warm: { x: L.x, y: L.y, r: 260, c: 'rgba(255,214,150,.35)' } });
  drawWithRim(ctx, spr, '#9DB8FF', 7, 5, 0.55);
  drawFlare(ctx, L);
  ctx.save(); E.camApply(ctx, cam, 1.35); ctx.drawImage(A.stool, 0, 0); ctx.restore();
  E.vignette(ctx, 0.55, '4,6,16');
  tagS1(ctx, t);
  drawPlic(ctx, t);
  capBand(ctx, 1300, 0.4 * clamp(prog(t, 0.9, 1.1)));
}

// ---------- S2 · phone ----------
const PH = { x: 540, y: 860, sc: 0.95 };
function holdHandSVG(sc, front) {
  // phone-local coords at scale 1; phone half extents: 292 x 607
  const s = `<g transform="scale(${sc})" stroke="${LINE}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">`;
  if (!front) {
    return s + `<path d="M -470 1000 L -330 640" stroke-width="${170 + 16}" fill="none"/><path d="M -470 1000 L -330 640" stroke="${ROSE}" stroke-width="170" fill="none"/>
      <path d="M -460 1000 L -350 700" stroke="${ROSE_SH}" stroke-width="40" fill="none" stroke-linecap="butt"/>
      <ellipse cx="-200" cy="560" rx="170" ry="140" fill="${SKIN}"/>
      <path d="M 120 460 L 330 430 M 120 540 L 340 520 M 120 615 L 330 610" stroke-width="${62 + 16}" fill="none"/>
      <path d="M 120 460 L 330 430 M 120 540 L 340 520 M 120 615 L 330 610" stroke="${SKIN}" stroke-width="62" fill="none"/>
      <rect x="-410" y="640" width="190" height="64" rx="28" fill="${ROSE_LT}" transform="rotate(-68 -315 672)"/></g>`;
  }
  return s + `<path d="M -318 600 Q -300 470 -240 400" stroke-width="${66 + 16}" fill="none"/><path d="M -318 600 Q -300 470 -240 400" stroke="${SKIN}" stroke-width="66" fill="none"/>
    <ellipse cx="-246" cy="410" rx="20" ry="16" fill="#F8DCC6" stroke-width="5" transform="rotate(-40 -246 410)"/>
    <path d="M -300 560 Q -296 520 -282 490" stroke="${SKIN_SH}" stroke-width="6" fill="none"/>
    ${[430, 522, 610].map((y) => `<ellipse cx="300" cy="${y}" rx="30" ry="26" fill="${SKIN}"/>`).join('')}</g>`;
}
function tapHandSVG(sc, press = 0) {
  // tip at 0,0 pointing up; rotated -26deg
  return `<g transform="scale(${sc * (1 - press * 0.04)}) rotate(-24)" stroke="${LINE}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">
    <path d="M 150 330 L 330 760" stroke-width="${190 + 16}" fill="none"/><path d="M 150 330 L 330 760" stroke="${ROSE}" stroke-width="190" fill="none"/>
    <path d="M 210 330 L 360 700" stroke="${ROSE_SH}" stroke-width="40" fill="none" stroke-linecap="butt"/>
    <rect x="40" y="250" width="220" height="80" rx="34" fill="${ROSE_LT}" transform="rotate(-22 150 290)"/>
    <path d="M 0 0 L 6 170" stroke-width="${60 + 16}" fill="none"/>
    <path d="M 70 210 C 40 150 150 120 180 170 C 220 230 200 300 140 310 C 80 320 30 290 40 240 Z" fill="${SKIN}"/>
    <path d="M 0 0 L 6 170" stroke="${SKIN}" stroke-width="60" fill="none"/>
    <path d="M 100 160 C 120 150 160 160 170 180 M 110 200 C 130 190 170 200 178 220 M 110 240 C 130 232 168 240 174 258" fill="none" stroke="${SKIN_SH}" stroke-width="6"/>
    <ellipse cx="0" cy="12" rx="17" ry="13" fill="#F8DCC6" stroke-width="5"/>
    <path d="M 40 240 C 20 220 30 190 60 196 C 80 200 90 222 84 240" fill="${SKIN}"/></g>`;
}
// tap hand trajectory (screen coords)
function tapState(t) {
  if (t < 5.9 || t > 9.48) return null;
  if (t > 7.42 && t < 8.82) return null;
  const kx = [[5.9, 820], [6.22, 612], [6.44, 612, 'h'], [6.7, 640], [6.92, 600, 'h'], [7.28, 600], [7.42, 610], [8.82, 540], [8.97, 540, 'h'], [9.3, 540], [9.48, 540]];
  const ky = [[5.9, 1520], [6.22, 1302], [6.44, 1302, 'h'], [6.7, 1210], [6.92, 1160, 'h'], [7.28, 640], [7.42, 600], [8.82, 1440], [8.97, 1396, 'h'], [9.3, 1080], [9.48, 1040]];
  const press = Math.max(t > 6.24 && t < 6.42 ? Math.sin((t - 6.24) / 0.18 * Math.PI) : 0, t > 6.9 && t < 7.3 ? 0.6 : 0, t > 8.95 && t < 9.3 ? 0.6 : 0);
  const vis = Math.min(clamp((t - 5.9) / 0.12), clamp((7.42 - t) / 0.12) + (t > 8.8 ? 1 : 0), clamp((9.48 - t) / 0.14), t > 8.8 ? clamp((t - 8.82) / 0.12) : 1);
  return { x: SM(t, kx), y: SM(t, ky), press, vis };
}
function drawTouch(ctx, t) {
  const p = tapState(t); if (!p || p.vis <= 0) return;
  // motion trail
  for (let i = 4; i >= 1; i--) {
    const q = tapState(t - i * 0.018); if (!q) continue;
    const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < 6) continue;
    ctx.save(); ctx.globalAlpha = p.vis * 0.12 * (5 - i); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(q.x, q.y, 34 - i * 3, 0, 7); ctx.fill(); ctx.restore();
  }
  const sc = (1 - 0.18 * p.press) * (0.6 + 0.4 * p.vis);
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(sc, sc); ctx.globalAlpha = p.vis;
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = 'rgba(28,32,48,.62)'; ST.rr(ctx, -48, -48, 96, 96, 30); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 32, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.fill();
  ctx.restore();
  // tap ripple
  [6.26, 8.97].forEach((tt) => { const u = (t - tt) / 0.45; if (u < 0 || u > 1) return; ctx.save(); ctx.globalAlpha = (1 - u) * 0.9; ctx.strokeStyle = '#FFF3D6'; ctx.lineWidth = 6 * (1 - u) + 1; ctx.beginPath(); ctx.arc(p.x, p.y, 40 + u * 90, 0, 7); ctx.stroke(); ctx.restore(); });
}
async function drawS2Screen(c, t) {
  if (t < 6.99) {
    const idx = Math.max(4, Math.min(76, Math.round((t - 3.45) * 30)));   // captures 0 à 3 : reste d'un « PLIC » incrusté
    c.drawImage(await seqFrame('s2', idx), 0, 0, 540, 1170);
    if (t > 6.26 && t < 6.5) { c.save(); c.globalAlpha = 0.25 * Math.sin((t - 6.26) / 0.24 * Math.PI); c.fillStyle = '#22304F'; ST.rr(c, 24, 1000, 492, 100, 50); c.fill(); c.restore(); }
  } else if (t < 7.34) {
    const B = await seqFrame('s2', 76);
    const p = ease.io(prog(t, 7.0, 7.32)), v = Math.sin(prog(t, 7.0, 7.32) * Math.PI);
    const n = v > 0.1 ? 11 : 1;
    for (let i = 0; i < n; i++) {
      const off = (i / Math.max(1, n - 1) - 0.5) * 70 * v;
      c.globalAlpha = 1 / (i + 1);
      c.drawImage(B, 0, -p * 1170 + off, 540, 1170); c.drawImage(A.hours, 0, 1170 - p * 1170 + off, 540, 1170);
    }
    c.globalAlpha = 1;
    c.drawImage(B, 0, 0, 540, 70, 0, 0, 540, 70); // status bar stays
  } else if (t < 8.98) {
    c.drawImage(A.hours, 0, 0, 540, 1170);
    const g = prog(t, 7.45, 7.7) * (1 - prog(t, 8.7, 8.9));
    if (g > 0) { c.save(); c.globalAlpha = g * (0.75 + 0.25 * Math.sin(t * 9)); c.strokeStyle = '#E35D4F'; c.lineWidth = 7; c.shadowColor = '#E35D4F'; c.shadowBlur = 24; ST.rr(c, 18, 540, 504, 408, 26); c.stroke(); c.restore(); }
  } else {
    const u = ease.io(prog(t, 8.98, 9.34));
    c.drawImage(A.lock, 0, 0, 540, 1170);
    if (u < 1) {
      const s = 1 - 0.55 * u, cy = lerp(585, 360, u);
      c.save(); c.globalAlpha = 1 - u * 0.9; c.translate(270, cy); c.scale(s, s);
      ST.rr(c, -270, -585, 540, 1170, 70); c.clip(); c.drawImage(A.hours, -270, -585, 540, 1170); c.restore();
    }
  }
}
function s2Phone(t) {
  const enter = t - CUT.s2;
  let y = PH.y + (1 - ease.back(clamp(enter / 0.42))) * 1100, rot = (1 - ease.out(clamp(enter / 0.5))) * 0.18;
  y += Math.sin(t * 1.6) * 5; rot += Math.sin(t * 1.1) * 0.006;
  let x = PH.x;
  if (t > 6.28 && t < 6.6) { const u = t - 6.28; x += Math.sin(u * 70) * 16 * Math.exp(-u * 12); rot += Math.sin(u * 60) * 0.02 * Math.exp(-u * 12); }
  const ex = ease.in(prog(t, 9.55, 9.86));
  y += ex * 1300; rot += ex * 0.12;
  return { x, y, rot, sc: PH.sc * (1 - ex * 0.1) };
}
async function scene2(ctx, t) {
  const cam = { z: 1.15 + (t - CUT.s2) * 0.01, fx: 540, fy: 900, x: 0, y: 0 };
  ctx.fillStyle = '#0B1020'; ctx.fillRect(0, 0, W, Hh);
  E.drawLayer(ctx, A.kNightBlur, cam, 1);
  ctx.fillStyle = 'rgba(8,10,26,.45)'; ctx.fillRect(0, 0, W, Hh);
  // bokeh
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 16; i++) { const x = (i * 271) % 1080 + Math.sin(t * .4 + i) * 30, y = (i * 433) % 1800 + 60 + Math.cos(t * .3 + i) * 20, r = 30 + (i % 5) * 22; ctx.globalAlpha = 0.08 + 0.06 * noise(t * .7 + i, i); ctx.fillStyle = i % 3 ? '#7E95D8' : '#F5C451'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.restore();
  const P = s2Phone(t);
  // screen glow
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(60px)'; ctx.fillStyle = 'rgba(190,205,255,.22)'; ST.rr(ctx, P.x - 300, P.y - 560, 600, 1120, 90); ctx.fill(); ctx.restore();
  // hold hand (behind), phone, hold hand (front)
  ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(P.rot);
  phoneBody(ctx, P.sc);
  const scr = A.scr || (A.scr = E.canvas(540, 1170)); const sg = scr.getContext('2d'); sg.clearRect(0, 0, 540, 1170);
  await drawS2Screen(sg, t);
  phoneScreen(ctx, P.sc, (c) => c.drawImage(scr, 0, 0));
  ctx.restore();
  // stickers
  const F = ST.pop(t, 6.3, 6.92, { freq: 2.4, damp: 6.5, rot0: -0.6, tilt: -0.07 });
  ST.ring(ctx, t, 6.3, 540, 1040, '#E35D4F', 220);
  ST.withPop(ctx, F, 540, 1040, (c) => ST.label(c, ST.T.coral, 'Fermé', (cc) => ST.icon.phoneSlash(cc, 1.3, ease.out(prog(t, 6.36, 6.6))), { fs: 72, h: 140, sub: 'rouvre à 8 h', subfs: 28 }));
  const F1 = ST.pop(t, 7.42, 8.74, { freq: 2.4, damp: 6.5, rot0: -0.5, tilt: -0.06 });
  ST.withPop(ctx, F1, 400, 700, (c) => ST.label(c, ST.T.coral, 'Pas de formulaire', (cc) => ST.icon.formX(cc, 1.25, ease.out(prog(t, 7.55, 7.9))), { fs: 50, h: 116 }));
  const F2 = ST.pop(t, 8.12, 8.74, { freq: 2.4, damp: 6.5, rot0: 0.5, tilt: 0.05 });
  ST.withPop(ctx, F2, 690, 1000, (c) => ST.label(c, ST.T.coral, 'Pas de devis', (cc) => ST.icon.devisX(cc, 1.25, ease.out(prog(t, 8.25, 8.6))), { fs: 50, h: 116 }));
  drawTouch(ctx, t);
  E.vignette(ctx, 0.5, '4,6,16');
  capBand(ctx, 1420, 0.35);
}

// ---------- S3 + S4 · kitchen night → morning ----------
function sophie34(t) {
  const blink = (tb) => { const u = (t - tb) / 0.13; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
  const sigh = Math.sin(clamp((t - 9.85) / 0.55) * Math.PI);
  const raise = SM(t, [[10.85, 0], [11.45, 1]]);
  const raiseEl = E.smooth(t - 0.05, [[10.85, 0], [11.45, 1]]);
  const armR = { sh: lerp(16, 50, raise) + Math.sin(t * 1.4) * 1.5, el: lerp(34, 138, raiseEl), hand: 'hold', prop: raise > 0.55 ? 'phoneEar' : 'phone', front: raise > 0.3, hrot: lerp(0, -10, raise) };
  const hip = SM(t, [[10.6, 0], [11.15, 1]]);
  const armL = { sh: lerp(10, 28, hip), el: E.lag(t, [[10.6, -8], [11.15, -108]], 0.05), hand: hip > 0.5 ? 'fist' : 'relax' };
  const talking = t > 11.55 && t < 12.8;
  const relief = prog(t, 12.35, 12.6);
  let lid = t < 10.35 ? 0.15 + 0.55 * sigh : 0.1;
  lid = Math.max(lid, blink(11.0), blink(12.2), blink(13.05));
  return {
    x: 300, y: 1740, s: 1.36,
    lean: SM(t, [[9.8, 1], [10.1, 3], [10.5, 0], [11.4, -1.5], [12.4, -2], [13.4, -1]]),
    bob: sigh * 9 + Math.sin(t * 2.2) * 2,
    head: { turn: SM(t, [[9.8, .25], [10.5, .2], [11.4, .35], [12.4, .3], [13.4, .3]]), rot: SM(t, [[9.8, 4], [10.1, 12], [10.5, 2], [11.4, -4], [12.4, -6], [13.4, -4]]) + (talking ? Math.sin(t * 7) * 2 : 0) },
    face: { lidL: lid, lidR: lid, px: .4, py: t < 10.4 ? .6 : 0,
      mouth: t > 9.95 && t < 10.3 ? 'o' : talking ? 'open' : relief > 0.5 ? 'smile' : t < 10.45 ? 'frown' : 'flat',
      mouthOpen: talking ? 0.25 + 0.45 * Math.abs(Math.sin(t * 11)) : 0.35,
      browL: { dy: t < 10.4 ? 4 : -4 * relief, rot: t < 10.4 ? 12 : 0 }, browR: { dy: t < 10.4 ? 4 : -4 * relief, rot: t < 10.4 ? 12 : 0 } },
    armR, armL
  };
}
async function scene34(ctx, t) {
  const m = ease.io(prog(t, 10.1, 10.62)); // night → morning
  const cam = { z: SM(t, [[9.8, 1.16], [10.5, 1.1], [11.5, 1.06], [13.4, 1.09]]), fx: 360, fy: 1180, x: 0, y: 0 };
  ctx.fillStyle = '#0B1020'; ctx.fillRect(0, 0, W, Hh);
  if (m < 1) { E.drawLayer(ctx, A.kNightFar, cam, 0.75); drawSkyAnim(ctx, t, cam, 1); E.drawLayer(ctx, A.kNightMid, cam, 1); ctx.fillStyle = 'rgba(8,12,30,.30)'; ctx.fillRect(0, 0, W, Hh); }
  if (m > 0) {
    ctx.save(); ctx.globalAlpha = m;
    E.drawLayer(ctx, A.kDayFar, cam, 0.75);
    // van passing in the window
    if (t > 11.9 && t < 13.2) {
      ctx.save(); E.camApply(ctx, cam, 0.75); ctx.beginPath(); ctx.rect(96, 176, 420, 380); ctx.clip();
      const vx = lerp(-80, 640, ease.io(prog(t, 11.95, 13.1)));
      ctx.filter = 'blur(3px)'; ctx.translate(vx, 520); ST.icon.van(ctx, 3.6);
      ctx.restore();
    }
    E.drawLayer(ctx, A.kDayMid, cam, 1);
    ctx.restore();
  }
  // sunrise sweep
  const sw = Math.sin(clamp((t - 10.15) / 0.7) * Math.PI);
  if (sw > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(40px)'; ctx.fillStyle = `rgba(255,214,140,${0.45 * sw})`; ctx.beginPath(); ctx.moveTo(100, 150); ctx.lineTo(560, 150); ctx.lineTo(900, 1920); ctx.lineTo(0, 1920); ctx.closePath(); ctx.fill(); ctx.restore(); }
  if (m > 0.3) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(30px)'; ctx.globalAlpha = 0.6 * m; ctx.fillStyle = 'rgba(255,236,190,.25)'; E.camApply(ctx, cam, .85); ctx.beginPath(); ctx.moveTo(100, 780); ctx.lineTo(520, 780); ctx.lineTo(760, 1900); ctx.lineTo(160, 1900); ctx.closePath(); ctx.fill(); ctx.restore(); }
  const spr = await charSprite((tt) => Human('sophie', sophie34(tt)), t, cam, { speed: pspeed(sophie34, t), tint: m < 1 ? ['#1B2856', 0.26 * (1 - m)] : null });
  drawWithRim(ctx, spr, m < 0.5 ? '#9DB8FF' : '#FFE7B0', 7, 5, 0.5);
  ctx.save(); E.camApply(ctx, cam, 1.35); ctx.globalAlpha = 1 - m * 0.4; ctx.drawImage(A.stool, 0, 0); ctx.restore();
  E.vignette(ctx, lerp(0.55, 0.3, m), m < 0.5 ? '4,6,16' : '60,30,10');
  // "soupir…"
  const So = ST.pop(t, 9.9, 10.32, { freq: 2.2, damp: 7, rot0: -0.2, tilt: -0.08 });
  ST.withPop(ctx, So, 640, 760, (c) => { c.font = `italic 700 58px Fraunces`; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = LINE; c.strokeText('soupir…', 0, 0); c.fillStyle = '#DCE6FF'; c.fillText('soupir…', 0, 0); });
  // time tag: 22:06 → 08:00
  const TP = ST.pop(t, 10.0, 11.62, { freq: 2.2, damp: 6.5, rot0: 0.4, tilt: -0.05 });
  if (TP) {
    const mv = SM(t, [[10.62, 0], [11.0, 1]]);
    const x = lerp(540, 790, mv), y = lerp(600, 420, mv), sc = lerp(1.0, 0.68, mv);
    const spin = ease.io(prog(t, 10.08, 10.62));
    const hA = (-90 + 63 + spin * (300 - 63 + 60 - 300 + 360) ) * Math.PI / 180; // 22:06 -> 08:00 (forward)
    const hh = (-90 + 303 + spin * 300) * Math.PI / 180, mm = (-90 + 36 + spin * (10 * 360 - 36)) * Math.PI / 180;
    ctx.save(); ctx.globalAlpha = TP.a; if (TP.blur > 0.4) ctx.filter = `blur(${TP.blur}px)`;
    drawTimeTag(ctx, x, y + Math.sin(t * 2.4) * 4, sc * TP.s, { mode: ease.io(prog(t, 10.3, 10.5)), h: hh, m: mm, roll: ease.io(prog(t, 10.22, 10.5)), from: '22:06', to: '08:00', rot: TP.rot, sunRot: t * 0.6 });
    ctx.restore();
  }
  // phone bubble
  const Bp = ST.pop(t, 12.02, 13.32, { freq: 2.4, damp: 7, rot0: 0.3, tilt: 0.03 });
  ST.withPop(ctx, Bp, 690, 880, (c) => ST.bubble(c, 'Plomberie Express, j\'arrive !', { fs: 34, tail: -260, tailDx: -40, icon: (cc) => { ST.disc(cc, 26, '#F5C451', { lw: 4 }); ST.icon.van(cc, 0.95); } }));
  // cliente perdue
  const CP = ST.pop(t, 12.86, 13.36, { freq: 2.4, damp: 6.5, rot0: -0.6, tilt: -0.07 });
  ST.ring(ctx, t, 12.88, 600, 560, '#E35D4F', 220);
  ST.withPop(ctx, CP, 600, 560, (c) => ST.label(c, ST.T.coral, 'Cliente perdue', (cc) => ST.icon.userMinus(cc, 1.35), { fs: 58, h: 128, sub: 'pour Marc', subfs: 26 }));
  capBand(ctx, 1300, lerp(0.42, 0.3, m));
}

// ---------- S5 · atelier ----------
function gaspardJump(t, t0, x, y, s) { // landing at t0 + 0.54
  const tl = t0 + 0.54, u = t - t0;
  let air = 0, sq = 1, xx = x;
  if (u < 0.34) { const v = u / 0.34; air = 1600 - lerp(2400, 1490, ease.out(v)); sq = 1.15 - 0.1 * v; xx = lerp(x - 50, x, ease.out(v)); }
  else if (t < tl) { const v = (u - 0.34) / 0.2; air = 1600 - lerp(1490, 1600, ease.in(v)); sq = 1.04 + 0.06 * v; }
  else { const v = t - tl; sq = 1 - 0.17 * Math.exp(-v * 9) * Math.cos(v * 26); }
  return { air: air * 1, sq, x: xx, landed: t >= tl, tl };
}
function gaspard5(t) {
  const J = gaspardJump(t, CUT.s5, 250, 1570, 0.92);
  const pres = SM(t, [[14.75, 0], [15.25, 1]]);
  const cards = [17.05, 17.85, 18.3, 19.05];
  let look = 0; cards.forEach((c) => { look += Math.sin(clamp((t - c) / 0.5) * Math.PI) * 0.8; });
  const thumb = SM(t, [[19.05, 0], [19.35, 1]]);
  const hop = cards.reduce((a, c) => a + (t > c && t < c + 0.3 ? Math.sin((t - c) / 0.3 * Math.PI) : 0), 0);
  const blink = (tb) => { const u = (t - tb) / 0.13; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
  const lid = Math.max(J.landed ? 0.08 : 0, blink(14.4), blink(16.2), blink(18.0));
  const armR = J.landed ? { sh: lerp(16, 78, pres) + Math.sin(t * 2) * 2, el: lerp(-6, -22, E.smooth(t - 0.04, [[14.75, 0], [15.25, 1]])), hand: pres > 0.4 ? 'open' : 'relax', hrot: 25 * pres, front: pres > 0.2 } : { sh: 150, el: 15, hand: 'open' };
  let armL = J.landed ? { sh: SM(t, [[CUT.s5 + 0.54, 60], [CUT.s5 + 0.9, 18], [14.2, 24]]), el: E.lag(t, [[CUT.s5 + 0.54, 10], [CUT.s5 + 0.9, -8], [14.2, -100]], 0.05), hand: t > 14.0 ? 'fist' : 'open' } : { sh: 70, el: 20, hand: 'open' };
  if (thumb > 0) armL = { sh: lerp(24, 120, thumb), el: lerp(-100, 30, E.smooth(t - 0.05, [[19.05, 0], [19.35, 1]])), hand: thumb > 0.4 ? 'thumb' : 'fist', front: true };
  return {
    x: J.x, y: 1570, s: 0.92, air: J.air, squash: J.sq * (1 - hop * 0.05), shadow: t > CUT.s5 + 0.2,
    lean: J.landed ? SM(t, [[J.tl, 4], [J.tl + 0.3, -2], [15.2, -3], [19.77, -2]]) : lerp(-8, 4, clamp((t - CUT.s5) / 0.54)),
    bob: J.landed ? Math.sin(t * 2 * Math.PI / 2.4) * 2 : 0,
    head: { turn: lerp(0.15, 0.5, pres) - look * 0.9, rot: (J.landed ? -4 : 6) + Math.sin(t * 1.3) * 1.5 + look * 6, dy: hop * -6 },
    face: J.landed ? { mouth: thumb > 0.5 ? 'smirk' : 'open', mouthOpen: 0.4 + 0.25 * Math.sin(t * 5), lidL: Math.max(lid, thumb > 0.5 ? 0.25 : 0), lidR: lid, px: 0.7 - look * 1.6, py: -0.25 - look * 0.4, browL: { dy: -6, rot: 4 }, browR: { dy: -8 - thumb * 6, rot: 6 + thumb * 6 } }
      : { mouth: 'open', lidL: 0, lidR: 0, browL: { dy: -12 }, browR: { dy: -12 }, py: -.4 },
    armR, armL, tail: 12 + Math.sin(t * 2 * Math.PI * 1.1) * 8, legs: J.landed ? {} : { l: 18, r: 10 }
  };
}
const S5PH = { x: 772, y: 880, sc: 0.84 };
const S5ROWS = [202, 425, 563, 699];
function s5Phone(t) {
  const u = clamp((t - 14.82) / 0.5);
  const x = lerp(1500, S5PH.x, ease.back(u)), rot = lerp(0.3, 0.035, ease.out(u));
  const z = ease.io(prog(t, 19.5, 19.77));
  return { x: x + Math.sin(t * 1.3) * 3, y: S5PH.y + Math.sin(t * 1.7) * 4, rot, sc: S5PH.sc, z };
}
async function scene5(ctx, t) {
  const P = s5Phone(t);
  const cam = { z: 1.02 + (t - CUT.s5) * 0.004 + P.z * 1.4, fx: P.x, fy: P.y + 420 * P.sc, x: 0, y: (t > CUT.s5 + 0.54 && t < CUT.s5 + 0.9) ? -Math.sin((t - CUT.s5 - 0.54) * 40) * 8 * Math.exp(-(t - CUT.s5 - 0.54) * 9) : 0 };
  ctx.fillStyle = '#E2A957'; ctx.fillRect(0, 0, W, Hh);
  E.drawLayer(ctx, A.atelier, cam, 0.7);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(24px)';
  for (let i = 0; i < 4; i++) { ctx.fillStyle = `rgba(255,236,180,${0.1 + 0.05 * noise(t * .8 + i, i)})`; ctx.beginPath(); ctx.moveTo(700 + i * 90, 200); ctx.lineTo(760 + i * 90, 200); ctx.lineTo(260 + i * 170, 1920); ctx.lineTo(120 + i * 170, 1920); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(3px)';
  for (let i = 0; i < 26; i++) { const x = (i * 211) % 1080 + Math.sin(t * .5 + i) * 20, y = (i * 389) % 1500 + 200 - (t - CUT.s5) * 10; ctx.globalAlpha = .25 + .25 * noise(t + i, i); ctx.fillStyle = '#FFF0C8'; ctx.beginPath(); ctx.arc(x, y, 3 + (i % 4) * 3, 0, 7); ctx.fill(); }
  ctx.restore();
  // ground plane
  ctx.save(); E.camApply(ctx, cam, 1); const fg = ctx.createLinearGradient(0, 1540, 0, 1920); fg.addColorStop(0, 'rgba(90,50,20,0)'); fg.addColorStop(1, 'rgba(60,30,8,.4)'); ctx.fillStyle = fg; ctx.fillRect(-200, 1540, 1500, 600); ctx.restore();
  // title "La solution ?"
  const TT = ST.pop(t, 13.5, 14.72, { freq: 2.0, damp: 6, rot0: -0.25, tilt: -0.03, outDur: 0.25 });
  ST.withPop(ctx, TT, 540, 330, (c) => {
    c.font = `italic 800 112px Fraunces`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 12; c.strokeStyle = LINE; c.lineJoin = 'round'; c.strokeText('La solution', -50, 0);
    c.fillStyle = '#FFF8EC'; c.fillText('La solution', -50, 0);
    c.save(); c.translate(300, -6); c.rotate(Math.sin(t * 5) * 0.12); ST.disc(c, 62, '#F5C451', { lw: 6, shadow: true }); c.font = `800 86px Fraunces`; c.fillStyle = '#22304F'; c.fillText('?', 0, 6); c.restore();
  });
  // "3 questions" header
  const Q = ST.pop(t, 15.62, 1e9, { freq: 2.2, damp: 6.5, rot0: -0.3, tilt: -0.02 });
  ST.ring(ctx, t, 15.64, 270, 300, '#FFF3D6', 160);
  ST.withPop(ctx, Q, 540, 300, (c) => {
    c.save(); c.translate(-215, 0); ST.disc(c, 74, '#F5C451', { lw: 6, shadow: true }); c.font = `800 96px "Plus Jakarta Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#22304F'; c.fillText('3', 0, 6); c.restore();
    c.font = `italic 800 100px Fraunces`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = LINE; c.lineJoin = 'round'; c.strokeText('questions', -120, 4); c.fillStyle = '#FFF8EC'; c.fillText('questions', -120, 4);
  });
  // phone with original form screen
  if (t > 14.82) {
    ctx.save(); E.camApply(ctx, cam, 1); ctx.translate(P.x, P.y); ctx.rotate(P.rot);
    phoneBody(ctx, P.sc);
    const idx = Math.max(0, Math.min(128, Math.round((t - 15.3) * 30)));
    const im = await seqFrame('s5', idx);
    phoneScreen(ctx, P.sc, (c) => { c.drawImage(im, 0, 0, 540, 1170); c.drawImage(A.strip, 0, 1075); });
    ctx.restore();
  }
  // cards + connectors
  const cards = [['Problème', 'drop', '1', 17.05, 500], ['Où', 'pin', '2', 17.85, 632], ['Quand', 'clock', '3', 18.3, 764], ['Photo', 'camera', '+', 19.05, 896]];
  cards.forEach(([lab, ic, num, t0, y], i) => {
    if (t < t0) return;
    const ry = P.y - 585 * P.sc + S5ROWS[i] * P.sc, rx = P.x - 270 * P.sc + 8;
    const dp = ease.out(prog(t, t0 + 0.08, t0 + 0.4));
    ctx.save(); E.camApply(ctx, cam, 1); ctx.strokeStyle = '#22304F'; ctx.lineWidth = 5; ctx.setLineDash([2, 13]); ctx.lineCap = 'round'; ctx.globalAlpha = 0.65;
    const x0 = 408, y0 = y;
    ctx.beginPath(); for (let k = 0; k <= 24 * dp; k++) { const u = k / 24; const bx = (1 - u) ** 3 * x0 + 3 * (1 - u) ** 2 * u * (x0 + 70) + 3 * (1 - u) * u * u * (rx - 70) + u ** 3 * rx; const by = (1 - u) ** 3 * y0 + 3 * (1 - u) ** 2 * u * y0 + 3 * (1 - u) * u * u * ry + u ** 3 * ry; k ? ctx.lineTo(bx, by) : ctx.moveTo(bx, by); } ctx.stroke();
    if (dp >= 1) { ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.fillStyle = '#F5C451'; ctx.strokeStyle = LINE; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(rx, ry, 9, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.restore();
    const CP = ST.pop(t, t0, 1e9, { freq: 2.4, damp: 6.5, rot0: -0.5, tilt: [-0.04, 0.03, -0.02, 0.035][i] });
    ctx.save(); E.camApply(ctx, cam, 1);
    ST.withPop(ctx, CP, 238, y, (c) => {
      ST.pill(c, 330, 104, ST.T.navy, { lw: 5.5 });
      c.save(); c.translate(-113, 0); ST.disc(c, 38, '#F5C451', { lw: 4.5 }); ST.icon[ic](c, ic === 'clock' ? 0.95 : 1.05, ic === 'clock' ? { h: -2.6 + (t - t0) * 2, m: -1.57 + (t - t0) * 8, face: '#FFF3D6' } : undefined); c.restore();
      c.font = `800 42px "Plus Jakarta Sans"`; c.fillStyle = '#FFF3D6'; c.textBaseline = 'middle'; c.fillText(lab, -62, 4);
      c.save(); c.translate(140, -44); ST.disc(c, 20, '#FFF3D6', { lw: 3.5 }); c.font = `800 22px "Plus Jakarta Sans"`; c.textAlign = 'center'; c.fillStyle = '#22304F'; c.fillText(num, 0, 2); c.restore();
    });
    ctx.restore();
  });
  // Gaspard
  const spr = await charSprite((tt) => Gaspard(gaspard5(tt)), t, cam, { speed: pspeed(gaspard5, t), warm: { x: 800, y: 300, r: 1500, c: 'rgba(255,214,140,.16)' }, shutter: 0.3 });
  drawWithRim(ctx, spr, '#FFE6A6', -7, 6, 0.6);
  [CUT.s5 + 0.54].forEach((tl) => { const v = t - tl; if (v < 0 || v > 0.6) return; ctx.save(); E.camApply(ctx, cam, 1); ctx.filter = 'blur(2px)'; for (let i = 0; i < 8; i++) { const d = (i % 2 ? 1 : -1) * (50 + i * 15); const q = ease.out(v / 0.6); ctx.globalAlpha = (1 - q) * 0.7; ctx.fillStyle = '#F6E2B8'; ctx.beginPath(); ctx.arc(250 + d * (0.6 + q), 1574 - q * 34 - (i % 3) * 8, (12 + i * 2) * (0.6 + q), 0, 7); ctx.fill(); } ctx.restore(); });
  E.vignette(ctx, 0.35, '60,30,6');
  capBand(ctx, 1480, 0.4, '30,16,6');
}

// ---------- S6 · living room night ----------
function sophie6(t) {
  const blink = (tb) => { const u = (t - tb) / 0.13; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
  const relax = SM(t, [[22.75, 0], [23.3, 1]]);
  const happy = prog(t, 20.18, 20.4);
  const nod = t > 20.1 && t < 20.5 ? Math.sin((t - 20.1) / 0.4 * Math.PI) : 0;
  let lid = relax > 0.5 ? 1 : 0.14; lid = Math.max(lid, blink(21.35), blink(22.3));
  return {
    x: 540, y: 1630, s: 1.3, sit: true,
    lean: lerp(1.5, -4, relax) + Math.sin(t * 1.2) * 0.4, bob: relax * 6 + Math.sin(t * 2 * Math.PI / 2.6) * 2.2,
    head: { turn: lerp(0.12, 0.04, relax) + Math.sin(t * 0.9) * 0.03, rot: lerp(9, -6, relax) - nod * 4 + happy * (1 - relax) * Math.sin(t * 3) * 1.2 },
    face: { lidL: lid, lidR: lid, lowL: relax * 0.6, lowR: relax * 0.6, px: lerp(0.15, 0, relax), py: lerp(0.75, 0, relax), mouth: happy > 0.5 ? 'smile' : 'flat', browL: { dy: -3 * happy }, browR: { dy: -3 * happy } },
    armR: { sh: 8, el: -30, hand: 'relax' }, armL: { sh: 8, el: -30, hand: 'relax' }
  };
}
function plane(t) {
  const u = clamp((t - 20.32) / 0.95); if (u <= 0 || u >= 1) return null;
  const p0 = [800, 1980], p1 = [1000, 1150], p2 = [1250, 220];
  const e = ease.io(u);
  const x = (1 - e) ** 2 * p0[0] + 2 * (1 - e) * e * p1[0] + e * e * p2[0], y = (1 - e) ** 2 * p0[1] + 2 * (1 - e) * e * p1[1] + e * e * p2[1];
  const dx = 2 * (1 - e) * (p1[0] - p0[0]) + 2 * e * (p2[0] - p1[0]), dy = 2 * (1 - e) * (p1[1] - p0[1]) + 2 * e * (p2[1] - p1[1]);
  return { x, y, a: Math.atan2(dy, dx) + 0.35, u };
}
async function scene6(ctx, t) {
  const z = SM(t, [[19.77, 2.75], [20.1, 2.62], [20.6, 2.16], [22.7, 2.12], [23.4, 2.06], [24.45, 2.05]]);
  const cam = { z, fx: 540, fy: 1100, x: 0, y: Math.sin(t * 0.8) * 4 };
  ctx.fillStyle = '#121A30'; ctx.fillRect(0, 0, W, Hh);
  E.drawLayer(ctx, A.living, cam, 0.55);
  ctx.save(); E.camApply(ctx, cam, 0.55); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(50px)';
  const lg = ctx.createRadialGradient(960, 680, 10, 960, 680, 420); lg.addColorStop(0, `rgba(255,210,130,${0.6 + 0.05 * noise(t * 4, 2)})`); lg.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = lg; ctx.fillRect(500, 200, 900, 1000); ctx.restore();
  E.drawLayer(ctx, A.sofa, cam, 0.85);
  ctx.fillStyle = 'rgba(8,12,30,.2)'; ctx.fillRect(0, 0, W, Hh);
  const spr = await charSprite((tt) => Human('sophie', sophie6(tt)), t, cam, { speed: pspeed(sophie6, t), tint: ['#1B2856', 0.16], warm: { x: 1080, y: 500, r: 1100, c: 'rgba(255,200,120,.22)' } });
  // phone-screen light from below on the face
  const sg = spr.getContext('2d'); sg.save(); sg.globalCompositeOperation = 'source-atop';
  const pg = sg.createRadialGradient(560, 1920, 50, 560, 1700, 900); pg.addColorStop(0, `rgba(200,220,255,${0.42 * (1 - SM(t, [[22.75, 0], [23.3, 0.7]]))})`); pg.addColorStop(1, 'rgba(200,220,255,0)');
  sg.fillStyle = pg; sg.fillRect(0, 0, W, Hh); sg.restore();
  drawWithRim(ctx, spr, '#FFD79A', -8, 5, 0.55);
  // soft screen glow rising from the bottom edge
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(60px)'; ctx.globalAlpha = 0.5 * (1 - SM(t, [[22.75, 0], [23.3, 0.7]])); ctx.fillStyle = '#AFC6FF'; ctx.beginPath(); ctx.ellipse(560, 1960, 260, 140, 0, 0, 7); ctx.fill(); ctx.restore();
  E.vignette(ctx, 0.5, '4,6,16');
  // toast
  const TS = ST.pop(t, 20.18, 21.72, { freq: 2.4, damp: 6.5, rot0: -0.4, tilt: -0.03 });
  ST.withPop(ctx, TS, 540, 420, (c) => ST.label(c, ST.T.green, 'Demande envoyée', (cc) => ST.icon.check(cc, 1.25, ease.out(prog(t, 20.26, 20.5))), { fs: 52, h: 118 }));
  // plane + trail (screen space, launched from below frame)
  const pl = plane(t);
  if (pl) {
    ctx.save(); ctx.strokeStyle = 'rgba(255,243,214,.85)'; ctx.lineWidth = 7; ctx.setLineDash([3, 18]); ctx.lineCap = 'round';
    ctx.beginPath(); for (let k = 0; k <= 30; k++) { const uu = Math.max(0, pl.u - 0.35) + (pl.u - Math.max(0, pl.u - 0.35)) * k / 30; const e = ease.io(uu); const x = (1 - e) ** 2 * 800 + 2 * (1 - e) * e * 1000 + e * e * 1250, y = (1 - e) ** 2 * 1980 + 2 * (1 - e) * e * 1150 + e * e * 220; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(pl.x, pl.y); ctx.rotate(pl.a); ctx.filter = 'blur(1.2px)'; ST.icon.plane(ctx, 3.2); ctx.restore();
  }
  const S30 = ST.pop(t, 21.78, 23.7, { freq: 2.4, damp: 6.5, rot0: 0.5, tilt: 0.04 });
  ST.ring(ctx, t, 21.8, 540, 420, '#F5C451', 200);
  ST.withPop(ctx, S30, 540, 420, (c) => ST.label(c, ST.T.gold, '30 secondes', (cc) => ST.icon.stopwatch(cc, 1.3, ease.io(prog(t, 21.85, 22.55))), { fs: 60, h: 128 }));
  capBand(ctx, 1420, 0.45);
}

// ---------- S7 · street + split ----------
function marc7(t) {
  const blink = (tb) => { const u = (t - tb) / 0.13; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
  const raise = SM(t, [[25.28, 0], [25.78, 1]]);
  const notice = prog(t, 24.95, 25.1);
  const talking = t > 25.85 && t < 27.1;
  const armR = { sh: lerp(15, 40, raise) + Math.sin(t * 1.6) * 1.2, el: lerp(-125, -210, E.smooth(t - 0.05, [[25.28, 0], [25.78, 1]])), hand: 'hold', prop: raise > 0.6 ? 'phoneEar' : 'phone', front: true, hrot: lerp(0, -8, raise) };
  const armL = { sh: SM(t, [[24.45, 14], [25.3, 18], [25.9, 26]]), el: E.lag(t, [[24.45, -8], [25.3, -20], [25.9, -105]], 0.05), hand: t > 25.6 ? 'fist' : 'relax' };
  return {
    x: 400, y: 1790, s: 1.18, lean: SM(t, [[24.45, 1], [25.0, -2], [25.6, 1], [27.1, 0]]), bob: Math.sin(t * 2.3) * 2,
    head: { turn: SM(t, [[24.45, 0.25], [25.1, 0.2], [25.7, 0.35], [27.1, 0.4]]), rot: SM(t, [[24.45, 9], [24.95, 9], [25.15, -3], [25.8, -5], [27.1, -4]]) + (talking ? Math.sin(t * 6) * 2 : 0) },
    face: { lidL: Math.max(0.08, blink(25.45), blink(26.6)), lidR: Math.max(0.08, blink(25.45), blink(26.6)), px: .3, py: lerp(0.7, 0, notice),
      mouth: talking ? 'open' : notice > 0.5 ? 'open' : 'flat', mouthOpen: talking ? 0.3 + 0.4 * Math.abs(Math.sin(t * 10)) : 0.55,
      browL: { dy: -10 * notice * (1 - prog(t, 25.6, 25.9)) }, browR: { dy: -10 * notice * (1 - prog(t, 25.6, 25.9)) } },
    armR, armL
  };
}
function sophie7(t) {
  const talking = t > 26.2 && t < 27.1;
  return { x: 790, y: 1760, s: 1.25, lean: -1, bob: Math.sin(t * 2.1) * 2,
    head: { turn: -0.35, rot: 3 + Math.sin(t * 2) * 1.5 }, face: { mouth: talking ? 'open' : 'smile', mouthOpen: talking ? 0.3 + 0.35 * Math.abs(Math.sin(t * 9)) : 0.4, lidL: 0.08, lidR: 0.08, px: -.4, browL: { dy: -4 }, browR: { dy: -4 } },
    flip: 1, armL: { sh: 50, el: 138, hand: 'hold', prop: 'phoneEar', front: true }, armR: { sh: 26, el: -108, hand: 'fist' } };
}
function drawNotif(ctx, t) {
  const u = t - 24.58; if (u < 0) return;
  const out = ease.in(prog(t, 25.72, 25.98));
  const y = lerp(-180, 330, 1 - Math.exp(-u * 9) * Math.cos(u * 14)) - out * 520;
  ctx.save(); ctx.translate(540, y); ctx.rotate(Math.sin(u * 14) * Math.exp(-u * 7) * 0.03);
  ctx.save(); ctx.shadowColor = 'rgba(20,14,8,.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = '#FFF8EC'; ST.rr(ctx, -450, -95, 900, 190, 40); ctx.fill(); ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = LINE; ST.rr(ctx, -450, -95, 900, 190, 40); ctx.stroke();
  ctx.save(); ctx.translate(-370, -28); ctx.fillStyle = '#E9B53E'; ST.rr(ctx, -34, -34, 68, 68, 18); ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#FFF8EC'; ctx.font = `800 40px "Plus Jakarta Sans"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('M', 0, 3); ctx.restore();
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  ctx.font = `700 22px "Plus Jakarta Sans"`; ctx.fillStyle = '#8E7D69'; ctx.letterSpacing = '2px'; ctx.fillText('MARC PLOMBERIE · SITE', -300, -40); ctx.letterSpacing = '0px';
  ctx.textAlign = 'right'; ctx.fillText('8:01', 410, -40); ctx.textAlign = 'left';
  ctx.font = `800 40px "Plus Jakarta Sans"`; ctx.fillStyle = '#22304F'; ctx.fillText('Nouvelle demande de devis', -300, 6);
  ctx.font = `600 27px "Plus Jakarta Sans"`; ctx.fillStyle = '#4F4234'; ctx.fillText('Sophie · Fuite d\'eau · Urgent · 1 photo', -300, 52);
  ctx.restore();
  // sparkles
  for (let i = 0; i < 6; i++) { const v = (t - 24.7 - i * 0.05); if (v < 0 || v > 0.6) continue; const a = i * 1.05; ctx.save(); ctx.globalAlpha = 1 - v / 0.6; ctx.translate(540 + Math.cos(a) * (420 + v * 120), 330 + Math.sin(a) * (110 + v * 60)); ctx.rotate(v * 3); ctx.fillStyle = '#F5C451'; ctx.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 5 : 16; ctx.lineTo(Math.cos(k * Math.PI / 4) * r, Math.sin(k * Math.PI / 4) * r); } ctx.fill(); ctx.restore(); }
}
async function scene7(ctx, t) {
  const camL = { z: 1.02 + (t - CUT.s7) * 0.01, fx: 400, fy: 1200, x: -SM(t, [[25.8, 0], [26.15, 130]]), y: 0 };
  ctx.fillStyle = '#F1DDBA'; ctx.fillRect(0, 0, W, Hh);
  E.drawLayer(ctx, A.street, camL, 0.8);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(30px)'; ctx.fillStyle = 'rgba(255,240,200,.25)'; ctx.beginPath(); ctx.arc(900, 120, 300, 0, 7); ctx.fill(); ctx.restore();
  const spr = await charSprite((tt) => Marc_(tt), t, camL, { speed: pspeed(marc7, t), warm: { x: 900, y: 100, r: 1400, c: 'rgba(255,226,160,.14)' } });
  drawWithRim(ctx, spr, '#FFF0C8', -7, 6, 0.5);
  // split panel
  const sp = SM(t, [[25.82, 0], [26.12, 1]]);
  if (sp > 0) {
    const pc = A.panel || (A.panel = E.canvas()); const pg = pc.getContext('2d');
    pg.setTransform(1, 0, 0, 1, 0, 0); pg.clearRect(0, 0, W, Hh);
    const camR = { z: 1.0, fx: 790, fy: 1200, x: 0, y: 0 };
    E.drawLayer(pg, A.kDayFar, { z: 1, fx: 540, fy: 1200, x: 180, y: 0 }, 1);
    E.drawLayer(pg, A.kDayMid, { z: 1, fx: 540, fy: 1200, x: 180, y: 0 }, 1);
    const s2 = await charSprite((tt) => Human('sophie', sophie7(tt)), t, camR, { speed: 0 });
    drawWithRim(pg, s2, '#FFE7B0', 7, 5, 0.45);
    const off = (1 - sp) * 700;
    ctx.save(); ctx.beginPath(); ctx.moveTo(660 + off, 0); ctx.lineTo(1080 + off + 200, 0); ctx.lineTo(1080 + off + 200, 1920); ctx.lineTo(540 + off, 1920); ctx.closePath(); ctx.clip();
    ctx.drawImage(pc, off * 0.4, 0); ctx.restore();
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = LINE; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(660 + off, -20); ctx.lineTo(540 + off, 1940); ctx.stroke();
    ctx.strokeStyle = '#FFF8EC'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(660 + off, -20); ctx.lineTo(540 + off, 1940); ctx.stroke(); ctx.restore();
  }
  E.vignette(ctx, 0.3, '60,30,10');
  drawNotif(ctx, t);
  const Bb = ST.pop(t, 26.0, 1e9, { freq: 2.4, damp: 7, rot0: -0.3, tilt: -0.03 });
  ST.withPop(ctx, Bb, 300, 820, (c) => ST.bubble(c, 'Bonjour Sophie !', { fs: 38, tail: 40, tailDx: 10 }));
  const EP = ST.pop(t, 26.22, 1e9, { freq: 2.4, damp: 6.5, rot0: -0.6, tilt: -0.06 });
  ST.ring(ctx, t, 26.24, 620, 560, '#F5C451', 220);
  ST.withPop(ctx, EP, 620, 560, (c) => ST.label(c, ST.T.gold, 'En premier', (cc) => ST.icon.medal(cc, 1.25, prog(t, 26.5, 26.9)), { fs: 60, h: 128 }));
  capBand(ctx, 1420, 0.38);
}
function Marc_(tt) { return Human('marc', marc7(tt)); }

// ---------- S8 · end card ----------
function gaspard8(t) {
  const J = gaspardJump(t, CUT.s8, 540, 1580, 1.15);
  const wv = SM(t, [[27.82, 0], [28.05, 1], [29.0, 1], [29.3, 0]]);
  const wave = t > 28.0 && t < 29.1 ? Math.sin((t - 28.0) * 2 * Math.PI * 2.4) : 0;
  const blink = (tb) => { const u = (t - tb) / 0.13; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
  const armR = J.landed ? { sh: lerp(20, 150, wv), el: lerp(-10, -18 + wave * 24, E.smooth(t - 0.04, [[27.82, 0], [28.05, 1], [29.0, 1], [29.3, 0]])), hand: wv > 0.3 ? 'open' : 'relax', hrot: wave * 10 } : { sh: 150, el: 15, hand: 'open' };
  const armL = J.landed ? { sh: SM(t, [[J.tl, 60], [J.tl + 0.35, 18], [28.0, 26]]), el: E.lag(t, [[J.tl, 10], [J.tl + 0.35, -8], [28.0, -108]], 0.05), hand: t > 27.95 ? 'fist' : 'open' } : { sh: 70, el: 20, hand: 'open' };
  return { x: J.x, y: 1580, s: 1.12, air: J.air, squash: J.sq, shadow: t > CUT.s8 + 0.2,
    lean: J.landed ? SM(t, [[J.tl, 4], [J.tl + 0.3, -1], [29.5, -2]]) : lerp(-8, 4, clamp((t - CUT.s8) / 0.54)),
    bob: J.landed ? Math.sin(t * 2 * Math.PI / 2.4) * 2 : 0,
    head: { turn: 0.15, rot: (J.landed ? -3 : 6) + wave * 3, dy: J.landed ? 0 : 6 },
    face: J.landed ? { mouth: 'open', mouthOpen: 0.6, lidL: Math.max(0.06, blink(28.6)), lidR: Math.max(0.06, blink(28.6)), px: .2, browL: { dy: -6, rot: 2 }, browR: { dy: -8, rot: 4 } } : { mouth: 'open', lidL: 0, lidR: 0, browL: { dy: -12 }, browR: { dy: -12 }, py: -.4 },
    armR, armL, tail: 14 + Math.sin(t * 2 * Math.PI * 1.1) * 9, legs: J.landed ? {} : { l: 18, r: 10 } };
}
async function scene8(ctx, t) {
  const cam = { z: 1.0 + (t - CUT.s8) * 0.012, fx: 540, fy: 1200, x: 0, y: 0 };
  const g = ctx.createRadialGradient(540, 1100, 50, 540, 1000, 1200); g.addColorStop(0, '#2C3B62'); g.addColorStop(0.55, '#1A2440'); g.addColorStop(1, '#0B1020');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 40; i++) { const x = (i * 263) % 1080 + Math.sin(t * .6 + i) * 20, y = (i * 571) % 1900 - (t - CUT.s8) * 30 * (1 + i % 3); ctx.globalAlpha = 0.25 + 0.35 * noise(t * 2 + i, i); ctx.fillStyle = '#F5C451'; ctx.beginPath(); ctx.arc(x, (y + 1920) % 1920, 1.5 + (i % 4), 0, 7); ctx.fill(); }
  ctx.filter = 'blur(40px)'; ctx.globalAlpha = 0.35; ctx.fillStyle = '#F5C451'; ctx.beginPath(); ctx.ellipse(540, 1560, 380, 60, 0, 0, 7); ctx.fill();
  ctx.restore();
  // burst at landing
  ST.ring(ctx, t, CUT.s8 + 0.54, 540, 1520, '#F5C451', 260);
  const spr = await charSprite((tt) => Gaspard(gaspard8(tt)), t, cam, { speed: pspeed(gaspard8, t), shutter: 0.3 });
  drawWithRim(ctx, spr, '#F5C451', -6, 6, 0.55);
  // text
  const T1 = ST.pop(t, 27.62, 1e9, { freq: 2.0, damp: 6, rot0: -0.25, tilt: -0.025 });
  ST.withPop(ctx, T1, 540, 420, (c) => { c.font = `italic 800 118px Fraunces`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = LINE; c.lineJoin = 'round'; c.strokeText('Toi aussi ?', 0, 0); const gr = c.createLinearGradient(0, -60, 0, 50); gr.addColorStop(0, '#FFF3D6'); gr.addColorStop(1, '#F5C451'); c.fillStyle = gr; c.fillText('Toi aussi ?', 0, 0); });
  const parts = [['Écris', 27.95], ['DEVIS', 28.08], ['en commentaire', 28.2]];
  ctx.save(); ctx.font = `800 54px "Plus Jakarta Sans"`; const w0 = ctx.measureText('Écris').width, w2 = ctx.measureText('en commentaire').width; ctx.restore();
  const pillW = 210, gap = 30, total = 70 + gap + w0 + gap + pillW + gap + w2;
  let x = 540 - total / 2;
  const C0 = ST.pop(t, 27.9, 1e9, { freq: 2.4, damp: 6.5, rot0: -0.5 });
  ST.withPop(ctx, C0, x + 35, 590, (c) => { ST.disc(c, 38, '#F5C451', { lw: 4.5 }); ST.icon.comment(c, 1.1); });
  x += 70 + gap;
  const Pw = ST.pop(t, parts[0][1], 1e9, { freq: 2.4, damp: 11, rot0: 0 });
  ST.withPop(ctx, Pw, x + w0 / 2, 594, (c) => { c.font = `800 54px "Plus Jakarta Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFF8EC'; c.fillText('Écris', 0, 0); });
  x += w0 + gap;
  const Pd = ST.pop(t, parts[1][1], 1e9, { freq: 2.2, damp: 8, rot0: -0.4, tilt: -0.04 });
  ST.withPop(ctx, Pd, x + pillW / 2, 592, (c) => { ST.pill(c, pillW, 92, ST.T.gold, { lw: 5.5 }); c.font = `800 54px "Plus Jakarta Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#22304F'; c.fillText('DEVIS', 0, 4); });
  x += pillW + gap;
  const Pc = ST.pop(t, parts[2][1], 1e9, { freq: 2.4, damp: 11, rot0: 0 });
  ST.withPop(ctx, Pc, x + w2 / 2, 594, (c) => { c.font = `800 54px "Plus Jakarta Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFF8EC'; c.fillText('en commentaire', 0, 0); });
  // logo
  const la = ease.out(prog(t, 28.25, 28.75));
  if (la > 0) { ctx.save(); ctx.globalAlpha = la; const lw = 430 * 0.9, lh = 142 * 0.9; ctx.drawImage(A.logo, 540 - lw / 2, 1720 - lh / 2 + (1 - la) * 20, lw, lh); ctx.restore(); }
  E.vignette(ctx, 0.45, '2,4,12');
}
