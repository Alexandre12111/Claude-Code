// Sticker icon system — same outline + colour language as the characters.
// Every sticker: outlined shape, flat fill, top highlight, soft drop shadow, spring pop, one micro-animation.
(function () {
  const L = '#2A1810';
  const T = {
    night: { bg: '#1F2B49', bg2: '#2C3B62', fg: '#FFF3D6', accent: '#F5C451' },
    gold: { bg: '#F5C451', bg2: '#FFE08A', fg: '#22304F', accent: '#22304F' },
    coral: { bg: '#E35D4F', bg2: '#F2806F', fg: '#FFF6EE', accent: '#FFF6EE' },
    green: { bg: '#FFF8EC', bg2: '#FFFFFF', fg: '#22304F', accent: '#3FA56B' },
    cream: { bg: '#FFF8EC', bg2: '#FFFFFF', fg: '#22304F', accent: '#F5C451' },
    navy: { bg: '#1F2B49', bg2: '#2C3B62', fg: '#FFF3D6', accent: '#F5C451' }
  };
  const S = {};
  S.T = T;
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  S.rr = rr;
  // base pill centred at 0,0
  S.pill = function (ctx, w, h, th, o = {}) {
    const r = o.r ?? h / 2, lw = o.lw ?? 5;
    ctx.save();
    ctx.shadowColor = 'rgba(10,8,20,.42)'; ctx.shadowBlur = o.sb ?? 26; ctx.shadowOffsetY = o.sy ?? 12;
    ctx.fillStyle = th.bg; rr(ctx, -w / 2, -h / 2, w, h, r); ctx.fill();
    ctx.restore();
    ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, r); ctx.clip();
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, th.bg2); g.addColorStop(0.55, th.bg); g.addColorStop(1, th.bg);
    ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.13)'; rr(ctx, -w / 2 + 8, -h / 2 + 6, w - 16, h * 0.38, (h * 0.38) / 2); ctx.fill();
    ctx.restore();
    ctx.lineWidth = lw; ctx.strokeStyle = L; rr(ctx, -w / 2, -h / 2, w, h, r); ctx.stroke();
  };
  S.disc = function (ctx, r, fill, o = {}) {
    ctx.save();
    if (o.shadow) { ctx.shadowColor = 'rgba(10,8,20,.4)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; }
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(-r * .15, -r * .45, r * .75, r * .4, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.lineWidth = o.lw ?? Math.max(3.5, r * 0.11); ctx.strokeStyle = L; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
  };
  const line = (ctx, w, c, pts, close) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); if (close) ctx.closePath(); ctx.stroke(); };

  // ---------- icons (drawn in a ~ -26..26 box, scaled by s) ----------
  S.icon = {
    clock(ctx, s, p = {}) { // p.h (hour angle rad), p.m (minute angle rad), p.face, p.hand
      ctx.save(); ctx.scale(s, s);
      S.disc(ctx, 26, p.face || '#FFF3D6', { lw: 4 });
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.fillStyle = L; ctx.beginPath(); ctx.arc(Math.cos(a) * 19, Math.sin(a) * 19, i % 3 ? 1.2 : 2, 0, 7); ctx.fill(); }
      line(ctx, 4.4, p.hand || L, [[0, 0], [Math.cos(p.h ?? -2.6) * 11, Math.sin(p.h ?? -2.6) * 11]]);
      line(ctx, 3.2, p.hand || L, [[0, 0], [Math.cos(p.m ?? -1.57) * 17, Math.sin(p.m ?? -1.57) * 17]]);
      ctx.fillStyle = '#E35D4F'; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, 7); ctx.fill();
      ctx.restore();
    },
    moon(ctx, s) {
      ctx.save(); ctx.scale(s, s);
      ctx.fillStyle = '#FFE7A0'; ctx.strokeStyle = L; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.arc(0, 0, 14, 0.9, 5.4); ctx.arc(6, -4, 11, 4.6, 1.35, true); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    },
    sun(ctx, s, rot = 0) {
      ctx.save(); ctx.scale(s, s); ctx.rotate(rot);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(ctx, 4, L, [[Math.cos(a) * 15, Math.sin(a) * 15], [Math.cos(a) * 21, Math.sin(a) * 21]]); }
      ctx.fillStyle = '#FFC94A'; ctx.strokeStyle = L; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.stroke();
      ctx.restore();
    },
    phoneSlash(ctx, s, p = 1) {
      ctx.save(); ctx.scale(s, s);
      ctx.fillStyle = '#FFF6EE'; ctx.strokeStyle = L; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(-12, -16); ctx.quadraticCurveTo(-17, -16, -17, -10); ctx.quadraticCurveTo(-14, 8, 8, 17); ctx.quadraticCurveTo(14, 18, 16, 12); ctx.lineTo(17, 6); ctx.lineTo(8, 0); ctx.lineTo(3, 5); ctx.quadraticCurveTo(-6, 0, -8, -8); ctx.lineTo(-3, -12); ctx.lineTo(-8, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (p > 0) line(ctx, 5.5, L, [[-20, -20], [-20 + 40 * p, -20 + 40 * p]]), line(ctx, 2.6, '#FFF6EE', [[-20, -20], [-20 + 40 * p, -20 + 40 * p]]);
      ctx.restore();
    },
    formX(ctx, s, p = 1) {
      ctx.save(); ctx.scale(s, s);
      ctx.fillStyle = '#FFF6EE'; ctx.strokeStyle = L; ctx.lineWidth = 3.4; rr(ctx, -15, -19, 30, 38, 5); ctx.fill(); ctx.stroke();
      line(ctx, 3, '#C9B9A2', [[-9, -10], [9, -10]]); line(ctx, 3, '#C9B9A2', [[-9, -2], [9, -2]]); line(ctx, 3, '#C9B9A2', [[-9, 6], [3, 6]]);
      if (p > 0) { const q = Math.min(1, p * 2), r2 = Math.max(0, p * 2 - 1); line(ctx, 5, '#E35D4F', [[-11, -13], [-11 + 22 * q, -13 + 26 * q]]); if (r2 > 0) line(ctx, 5, '#E35D4F', [[11, -13], [11 - 22 * r2, -13 + 26 * r2]]); }
      ctx.restore();
    },
    devisX(ctx, s, p = 1) {
      ctx.save(); ctx.scale(s, s);
      ctx.fillStyle = '#FFF6EE'; ctx.strokeStyle = L; ctx.lineWidth = 3.4; rr(ctx, -15, -19, 30, 38, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = L; ctx.font = `800 22px "Plus Jakarta Sans"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('€', 0, 1);
      if (p > 0) { const q = Math.min(1, p * 2), r2 = Math.max(0, p * 2 - 1); line(ctx, 5, '#E35D4F', [[-11, -13], [-11 + 22 * q, -13 + 26 * q]]); if (r2 > 0) line(ctx, 5, '#E35D4F', [[11, -13], [11 - 22 * r2, -13 + 26 * r2]]); }
      ctx.restore();
    },
    userMinus(ctx, s) {
      ctx.save(); ctx.scale(s, s);
      ctx.fillStyle = '#FFF6EE'; ctx.strokeStyle = L; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(-4, -7, 8, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-18, 16); ctx.quadraticCurveTo(-18, 2, -4, 2); ctx.quadraticCurveTo(10, 2, 10, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
      line(ctx, 5.5, L, [[9, -6], [21, -6]]); line(ctx, 2.6, '#FFF6EE', [[9, -6], [21, -6]]);
      ctx.restore();
    },
    check(ctx, s, p = 1, col = '#3FA56B') {
      ctx.save(); ctx.scale(s, s);
      S.disc(ctx, 24, col, { lw: 4 });
      const pts = [[-10, 1], [-3, 9], [11, -8]];
      const L1 = Math.hypot(7, 8), L2 = Math.hypot(14, 17), d = p * (L1 + L2);
      const path = [[-10, 1]];
      if (d <= L1) path.push([-10 + 7 * d / L1, 1 + 8 * d / L1]); else { path.push([-3, 9]); const u = (d - L1) / L2; path.push([-3 + 14 * u, 9 - 17 * u]); }
      if (p > 0) line(ctx, 6, '#fff', path);
      ctx.restore();
    },
    plane(ctx, s) {
      ctx.save(); ctx.scale(s, s);
      ctx.strokeStyle = L; ctx.lineWidth = 3.4; ctx.lineJoin = 'round';
      ctx.fillStyle = '#FFF8EC'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(22, -16); ctx.lineTo(10, 18); ctx.lineTo(2, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F5C451'; ctx.beginPath(); ctx.moveTo(2, 7); ctx.lineTo(22, -16); ctx.lineTo(-1, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    },
    stopwatch(ctx, s, p = 1) {
      ctx.save(); ctx.scale(s, s);
      ctx.fillStyle = '#FFF3D6'; ctx.strokeStyle = L; ctx.lineWidth = 3.6;
      rr(ctx, -5, -31, 10, 7, 2); ctx.fill(); ctx.stroke();
      S.disc(ctx, 23, '#FFF3D6', { lw: 3.8 });
      ctx.fillStyle = '#F5C451'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 17, -Math.PI / 2, -Math.PI / 2 + p * Math.PI); ctx.closePath(); ctx.fill();
      const a = -Math.PI / 2 + p * Math.PI;
      line(ctx, 3.6, L, [[0, 0], [Math.cos(a) * 17, Math.sin(a) * 17]]);
      ctx.fillStyle = L; ctx.beginPath(); ctx.arc(0, 0, 3, 0, 7); ctx.fill();
      ctx.restore();
    },
    medal(ctx, s, shine = 0) {
      ctx.save(); ctx.scale(s, s);
      ctx.fillStyle = '#E35D4F'; ctx.strokeStyle = L; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(-12, -28); ctx.lineTo(-2, -6); ctx.lineTo(-10, -4); ctx.lineTo(-20, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2F5FA8'; ctx.beginPath(); ctx.moveTo(12, -28); ctx.lineTo(2, -6); ctx.lineTo(10, -4); ctx.lineTo(20, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.translate(0, 8); S.disc(ctx, 17, '#F5C451', { lw: 3.6 });
      ctx.fillStyle = L; ctx.font = `800 19px "Plus Jakarta Sans"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1', 0, 1);
      if (shine > 0 && shine < 1) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.translate(-30 + 60 * shine, 0); ctx.rotate(0.5); ctx.fillRect(-4, -30, 8, 60); ctx.restore(); }
      ctx.restore();
    },
    comment(ctx, s) {
      ctx.save(); ctx.scale(s, s);
      ctx.fillStyle = '#FFF8EC'; ctx.strokeStyle = L; ctx.lineWidth = 3.4;
      rr(ctx, -20, -16, 40, 28, 9); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, 12); ctx.lineTo(-12, 22); ctx.lineTo(2, 12); ctx.fill(); ctx.stroke();
      [-9, 0, 9].forEach((x) => { ctx.fillStyle = L; ctx.beginPath(); ctx.arc(x, -2, 2.6, 0, 7); ctx.fill(); });
      ctx.restore();
    },
    drop(ctx, s) {
      ctx.save(); ctx.scale(s, s); ctx.fillStyle = '#6FB3F0'; ctx.strokeStyle = L; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.bezierCurveTo(9, -6, 14, 1, 14, 7); ctx.bezierCurveTo(14, 15, 7, 20, 0, 20); ctx.bezierCurveTo(-7, 20, -14, 15, -14, 7); ctx.bezierCurveTo(-14, 1, -9, -6, 0, -18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-5, 6, 3, 5, -0.3, 0, 7); ctx.fill(); ctx.restore();
    },
    pin(ctx, s) {
      ctx.save(); ctx.scale(s, s); ctx.fillStyle = '#E35D4F'; ctx.strokeStyle = L; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(0, 20); ctx.bezierCurveTo(-10, 8, -15, 1, -15, -5); ctx.bezierCurveTo(-15, -14, -8, -19, 0, -19); ctx.bezierCurveTo(8, -19, 15, -14, 15, -5); ctx.bezierCurveTo(15, 1, 10, 8, 0, 20); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFF6EE'; ctx.beginPath(); ctx.arc(0, -5, 5.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    },
    camera(ctx, s) {
      ctx.save(); ctx.scale(s, s); ctx.fillStyle = '#FFF6EE'; ctx.strokeStyle = L; ctx.lineWidth = 3.4;
      rr(ctx, -19, -11, 38, 27, 6); ctx.fill(); ctx.stroke(); rr(ctx, -8, -17, 16, 7, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#22304F'; ctx.beginPath(); ctx.arc(0, 2, 8, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-2.5, -0.5, 2.4, 0, 7); ctx.fill(); ctx.restore();
    },
    van(ctx, s) {
      ctx.save(); ctx.scale(s, s);
      ctx.fillStyle = '#FFF6EE'; ctx.strokeStyle = L; ctx.lineWidth = 3.2;
      rr(ctx, -22, -12, 30, 20, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(16, -6); ctx.lineTo(22, 2); ctx.lineTo(22, 8); ctx.lineTo(8, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      [-12, 14].forEach((x) => { ctx.fillStyle = L; ctx.beginPath(); ctx.arc(x, 10, 5, 0, 7); ctx.fill(); });
      ctx.restore();
    }
  };

  // spring pop helper: returns {s, rot, a, blur} for an element entering at t0 and leaving at t1
  S.pop = function (t, t0, t1 = 1e9, o = {}) {
    if (t < t0 || t > t1 + (o.outDur ?? 0.2)) return null;
    const x = t - t0;
    const f = o.freq ?? 2.6, d = o.damp ?? 7;
    let s = 1 - Math.exp(-d * x) * Math.cos(2 * Math.PI * f * x);
    s = Math.max(0, s);
    let rot = (o.rot0 ?? -0.35) * Math.exp(-d * x) * Math.cos(2 * Math.PI * f * x * 0.8) + (o.tilt ?? 0);
    let a = Math.min(1, x / 0.08);
    let blur = Math.max(0, (1 - Math.min(1, x / 0.12)) * 8);
    if (t > t1) { const u = Math.min(1, (t - t1) / (o.outDur ?? 0.2)); const e = u * u; s *= 1 - 0.25 * e; a *= 1 - e; blur = e * 10; rot += e * (o.outRot ?? 0.15); }
    return { s, rot, a, blur };
  };
  // label sticker: icon disc + text in a pill
  S.label = function (ctx, th, text, iconFn, o = {}) {
    const fs = o.fs ?? 46, h = o.h ?? 104;
    ctx.save();
    ctx.font = `800 ${fs}px "Plus Jakarta Sans"`;
    const tw = ctx.measureText(text).width;
    const sub = o.sub;
    let sw = 0; if (sub) { ctx.font = `700 ${o.subfs ?? 24}px "Plus Jakarta Sans"`; sw = ctx.measureText(sub).width; }
    const w = (iconFn ? h + 6 : 40) + Math.max(tw, sw) + 44;
    S.pill(ctx, w, h, th, { lw: o.lw ?? 5.5 });
    let x0 = -w / 2;
    if (iconFn) { ctx.save(); ctx.translate(x0 + h / 2 + 2, 0); S.disc(ctx, h / 2 - 12, th === T.coral ? '#B8392D' : th.accent === '#22304F' ? '#FFF3D6' : th.accent, { lw: 4 }); iconFn(ctx); ctx.restore(); x0 += h + 6; } else x0 += 40;
    ctx.fillStyle = th.fg; ctx.textBaseline = 'middle';
    ctx.font = `800 ${fs}px "Plus Jakarta Sans"`;
    if (sub) { ctx.fillText(text, x0, -h * 0.13); ctx.font = `700 ${o.subfs ?? 24}px "Plus Jakarta Sans"`; ctx.globalAlpha = 0.85; ctx.fillText(sub, x0, h * 0.24); }
    else ctx.fillText(text, x0, 3);
    ctx.restore();
    return w;
  };
  // draw something with a pop transform
  S.withPop = function (ctx, P, x, y, fn) {
    if (!P) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(P.rot); ctx.scale(P.s, P.s); ctx.globalAlpha *= P.a;
    if (P.blur > 0.4) ctx.filter = `blur(${P.blur}px)`;
    fn(ctx);
    ctx.restore();
  };
  // shockwave ring
  S.ring = function (ctx, t, t0, x, y, col = '#F5C451', R = 180) {
    const u = (t - t0) / 0.45; if (u < 0 || u > 1) return;
    ctx.save(); ctx.globalAlpha = (1 - u) * 0.9; ctx.strokeStyle = col; ctx.lineWidth = 10 * (1 - u) + 1;
    ctx.beginPath(); ctx.arc(x, y, 40 + R * (1 - Math.pow(1 - u, 3)), 0, 7); ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3, r1 = 60 + R * 0.9 * u, r2 = r1 + 26 * (1 - u); line(ctx, 6 * (1 - u) + 1, col, [[x + Math.cos(a) * r1, y + Math.sin(a) * r1], [x + Math.cos(a) * r2, y + Math.sin(a) * r2]]); }
    ctx.restore();
  };
  // speech bubble
  S.bubble = function (ctx, text, o = {}) {
    const fs = o.fs ?? 36;
    ctx.save(); ctx.font = `800 ${fs}px "Plus Jakarta Sans"`;
    const tw = ctx.measureText(text).width, w = tw + 64 + (o.icon ? 64 : 0), h = fs * 2.1;
    ctx.save(); ctx.shadowColor = 'rgba(10,8,20,.35)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#FFF8EC'; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.restore();
    const tx = o.tail ?? -w * 0.25;
    ctx.fillStyle = '#FFF8EC'; ctx.strokeStyle = L; ctx.lineWidth = 5;
    rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx - 18, h / 2 - 3); ctx.lineTo(tx + (o.tailDx ?? -22), h / 2 + 30); ctx.lineTo(tx + 14, h / 2 - 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFF8EC'; ctx.fillRect(tx - 15, h / 2 - 9, 28, 9);
    let x = -w / 2 + 32;
    if (o.icon) { ctx.save(); ctx.translate(x + 24, 0); o.icon(ctx); ctx.restore(); x += 64; }
    ctx.fillStyle = '#22304F'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, 2);
    ctx.restore();
  };
  window.ST = S;
})();
