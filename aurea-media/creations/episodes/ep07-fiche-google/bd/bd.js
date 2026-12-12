// BD (bande dessinée) toolkit: page/panels, halftone print, lettering.
(function () {
  const INK = '#0E0D0B', PAPER = '#F5F2EA';
  const B = { INK, PAPER, GOLD: '#F4CF57', RED: '#D9482B', NAVY: '#22304F', BLUE: '#5B8FD6' };

  // render an SVG scene (viewBox vb=[x,y,w,h]) into a canvas of outW x outH
  B.layer = async function (svg, vb, outW, outH, post) {
    const img = await E.svgImage(svg, vb.join(' '), outW, outH);
    const c = E.canvas(outW, outH), g = c.getContext('2d');
    g.drawImage(img, 0, 0, outW, outH);
    if (post) post(g, outW, outH);
    return c;
  };
  // motion-blurred SVG sprite at arbitrary size
  B.sprite = async function (renderFn, t, samples, shutter, vb, outW, outH, defs = '') {
    const key = outW + 'x' + outH;
    B._acc = B._acc || {};
    const acc = B._acc[key] || (B._acc[key] = E.canvas(outW, outH));
    const g = acc.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, outW, outH);
    const n = Math.max(1, samples);
    const imgs = await Promise.all(Array.from({ length: n }, (_, i) => E.svgImage(renderFn(n === 1 ? t : t + (i / (n - 1) - 0.5) * shutter), vb.join(' '), outW, outH, defs)));
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 / n;
    imgs.forEach((im) => g.drawImage(im, 0, 0, outW, outH));
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    return acc;
  };

  // Ben-Day halftone: dots on a rotated grid, radius = rmax * fn(x,y) (0..1)
  B.halftone = function (g, w, h, o) {
    const step = o.step || 14, ang = (o.angle ?? 22) * Math.PI / 180, rmax = o.rmax || step * 0.48;
    g.save();
    if (o.clip) o.clip(g);
    g.globalCompositeOperation = o.mode || 'multiply'; g.globalAlpha = o.alpha ?? 1; g.fillStyle = o.color || '#3A4A78';
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.hypot(w, h);
    g.beginPath();
    for (let v = -R; v < R; v += step) for (let u = -R; u < R; u += step) {
      const x = w / 2 + u * ca - v * sa, y = h / 2 + u * sa + v * ca;
      if (x < -step || y < -step || x > w + step || y > h + step) continue;
      const f = o.fn(x / w, y / h); if (f <= 0.02) continue;
      const r = rmax * Math.min(1, f);
      g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832);
    }
    g.fill(); g.restore();
  };

  // paper texture (generated once)
  B.paper = function (w, h) {
    const c = E.canvas(w, h), g = c.getContext('2d');
    g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
    const d = g.getImageData(0, 0, w, h);
    for (let i = 0; i < d.data.length; i += 4) { const n = (Math.random() - 0.5) * 16; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n * 0.8; }
    g.putImageData(d, 0, 0);
    g.globalAlpha = 0.05; g.strokeStyle = '#8A7350';
    for (let i = 0; i < w * h / 9000; i++) { const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6.28, l = 6 + Math.random() * 18; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    return c;
  };

  // ---------- lettering ----------
  const FONT = '"Shantell"';
  B.FONT = FONT;
  function wrap(g, words, maxW) {
    const lines = [[]]; let lw = 0; const sp = g.measureText(' ').width;
    words.forEach((w) => { const ww = g.measureText(w.w).width; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...w, ww }); lw += ww + sp; });
    return { lines, sp };
  }
  // ---- Aurea brand palette ----
  B.NOIR = '#0A0A0A'; B.CARD = '#151513'; B.CREME = '#F5F5F0'; B.OR = '#C9A961'; B.OR_HI = '#DCC07E'; B.OR_D = '#B8934E'; B.MUTE = '#AEAEA8';
  B.TITLE = '"Bricolage"'; B.TEXT = 'Geist'; B.MONO = '"Geist Mono"';
  // narration card (récitatif) — dark brand card, gold keywords, optional mono label
  B.recitatif = function (g, x, y, words, t, o = {}) {
    const tIn = o.tIn ?? words[0].t0 - 0.05;
    if (t < tIn) return null;
    const fs = o.fs || 40, padX = fs * 0.62, padY = fs * 0.5, lh = fs * 1.2;
    g.save();
    g.font = `700 ${fs}px ${B.TITLE}`;
    const { lines, sp } = wrap(g, words, o.maxW || 560);
    const labH = o.label ? fs * 0.85 : 0;
    const tw = Math.max(...lines.map((l) => l.reduce((a, w) => a + w.ww, 0) + sp * (l.length - 1)));
    let lw0 = 0; if (o.label) { g.font = `600 ${fs * 0.48}px ${B.MONO}`; g.letterSpacing = `${fs * 0.08}px`; lw0 = g.measureText(o.label).width + fs * 0.6; g.letterSpacing = '0px'; }
    const bw = Math.max(tw, lw0) + padX * 2;
    let vis = 0; lines.forEach((l, i) => { const p = E.clamp((t - l[0].t0 + 0.06) / 0.18); vis += i === 0 ? 1 : E.ease.out(p); });
    const bh = labH + vis * lh + padY * 1.45;
    const u = Math.min(1, (t - tIn) / 0.28), e = E.ease.back(u), ea = E.ease.out(u);
    const out = o.tOut != null ? E.clamp((t - o.tOut) / 0.25) : 0;
    const ax = o.anchor === 'right' ? x - bw : o.anchor === 'center' ? x - bw / 2 : x;
    g.translate(ax + bw / 2, y + bh / 2); g.rotate((o.rot || 0) + (1 - ea) * -0.04); g.scale(0.94 + 0.06 * e, 0.94 + 0.06 * e);
    g.globalAlpha = ea * (1 - out);
    g.translate(-bw / 2, -bh / 2 + (1 - ea) * 14);
    const r = Math.min(18, bh / 2);
    g.save(); g.shadowColor = 'rgba(0,0,0,.38)'; g.shadowBlur = 26; g.shadowOffsetY = 10;
    g.fillStyle = o.bg || B.CARD; ST.rr(g, 0, 0, bw, bh, r); g.fill(); g.restore();
    // subtle top sheen + gold hairline
    g.save(); ST.rr(g, 0, 0, bw, bh, r); g.clip(); const sh = g.createLinearGradient(0, 0, 0, bh); sh.addColorStop(0, 'rgba(255,255,255,.06)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, bw, bh); g.restore();
    g.lineWidth = 2.5; g.strokeStyle = 'rgba(201,169,97,.75)'; ST.rr(g, 1.5, 1.5, bw - 3, bh - 3, r - 1); g.stroke();
    g.lineWidth = 3; g.strokeStyle = INK; ST.rr(g, -1.5, -1.5, bw + 3, bh + 3, r + 1); g.stroke();
    if (o.label) {
      g.fillStyle = B.OR; g.beginPath(); g.arc(padX + fs * 0.14, padY * 0.62 + fs * 0.28, fs * 0.12, 0, 7); g.fill();
      g.font = `600 ${fs * 0.48}px ${B.MONO}`; g.letterSpacing = `${fs * 0.08}px`; g.fillStyle = B.OR; g.textBaseline = 'middle';
      g.fillText(o.label, padX + fs * 0.42, padY * 0.62 + fs * 0.3); g.letterSpacing = '0px';
    }
    g.font = `700 ${fs}px ${B.TITLE}`; g.textBaseline = 'alphabetic';
    g.save(); g.beginPath(); g.rect(0, 0, bw, bh); g.clip();
    lines.forEach((l, li) => {
      let xx = padX; const yy = labH + padY * 0.55 + lh * (li + 0.8);
      l.forEach((w) => {
        const p = E.clamp((t - w.t0) / 0.18);
        if (p > 0) { g.save(); g.globalAlpha *= E.ease.out(p); g.fillStyle = w.hl ? (o.hl || B.OR_HI) : (o.color || B.CREME); g.fillText(w.w, xx, yy + (1 - E.ease.out(p)) * 8); g.restore(); }
        xx += w.ww + sp;
      });
    });
    g.restore();
    g.restore();
    return { w: bw, h: bh };
  };
  // modern speech bubble: rounded body, soft shadow, curved tail. o.phone → gold phone badge
  B.balloon = function (g, x, y, text, tail, t, t0, o = {}) {
    if (t < t0) return;
    const fs = o.fs || 40;
    g.save(); g.font = `${o.weight || 700} ${fs}px ${B.TITLE}`;
    const words = text.split(' ').map((w) => ({ w }));
    const { lines, sp } = wrap(g, words, o.maxW || 460);
    const tw = Math.max(...lines.map((l) => l.reduce((a, w) => a + w.ww, 0) + sp * (l.length - 1)));
    const badge = o.phone ? fs * 1.35 : 0;
    const bw = tw + fs * 1.3 + badge, bh = lines.length * fs * 1.18 + fs * 0.95;
    const r = lines.length === 1 ? bh / 2 : Math.min(34, bh / 2);
    const P = ST.pop(t, t0, o.tOut ?? 1e9, { freq: 2.4, damp: 7.5, rot0: o.rot0 ?? 0.15, tilt: 0 });
    if (!P) { g.restore(); return; }
    g.translate(x, y); g.scale(P.s, P.s); g.globalAlpha = P.a;
    const tx = (tail.x - x) / P.s, ty = (tail.y - y) / P.s;
    // tail base on the body edge (nearest side)
    const ang = Math.atan2(ty, tx);
    const bx = E.clamp(Math.cos(ang) * bw, -bw / 2 + r, bw / 2 - r) * 0.7, by = Math.sign(ty || 1) * (bh / 2 - 2);
    const nx = fs * 0.42;
    const path = () => { g.beginPath(); ST.rr(g, -bw / 2, -bh / 2, bw, bh, r); };
    const tailP = () => { g.beginPath(); g.moveTo(bx - nx, by); g.quadraticCurveTo(bx - nx * 0.2, (by + ty) * 0.5 + (ty - by) * 0.1, tx, ty); g.quadraticCurveTo(bx + nx * 0.6, (by + ty) * 0.45, bx + nx, by); g.closePath(); };
    g.save(); g.shadowColor = 'rgba(0,0,0,.30)'; g.shadowBlur = 22; g.shadowOffsetY = 9; g.fillStyle = '#FDFBF6'; path(); g.fill(); tailP(); g.fill(); g.restore();
    g.lineWidth = 3.5; g.strokeStyle = INK; g.lineJoin = 'round';
    tailP(); g.stroke(); path(); g.fillStyle = '#FDFBF6'; g.fill(); g.stroke();
    g.fillStyle = '#FDFBF6'; g.beginPath(); g.moveTo(bx - nx + 3, by - Math.sign(ty || 1) * 2); g.lineTo(bx + nx - 3, by - Math.sign(ty || 1) * 2); g.lineTo(bx + nx - 3, by - Math.sign(ty || 1) * 9); g.lineTo(bx - nx + 3, by - Math.sign(ty || 1) * 9); g.fill();
    if (o.phone) { g.save(); g.translate(-bw / 2 + fs * 0.55 + badge * 0.35, 0); g.fillStyle = B.OR; g.beginPath(); g.arc(0, 0, fs * 0.55, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.scale(fs / 46, fs / 46); g.fillStyle = INK; g.beginPath(); g.moveTo(-10, -14); g.quadraticCurveTo(-14, -14, -14, -9); g.quadraticCurveTo(-12, 6, 6, 14); g.quadraticCurveTo(11, 15, 13, 10); g.lineTo(14, 6); g.lineTo(6, 1); g.lineTo(2, 5); g.quadraticCurveTo(-6, 1, -8, -7); g.lineTo(-4, -10); g.lineTo(-8, -17); g.closePath(); g.fill(); g.restore(); }
    g.fillStyle = '#141412'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => { const s = l.map((w) => w.w).join(' '); g.fillText(s, badge / 2, (i - (lines.length - 1) / 2) * fs * 1.18 + 2); });
    g.restore();
  };
  // status pill (brand): dark card + coloured dot or gold solid
  B.pill = function (g, x, y, text, t, t0, o = {}) {
    const P = ST.pop(t, t0, o.tOut ?? 1e9, { freq: 2.4, damp: 7, rot0: o.rot0 ?? -0.35, tilt: o.tilt ?? 0, outDur: 0.2 });
    if (!P) return;
    const fs = o.fs || 38, gold = o.gold;
    g.save(); g.translate(x, y); g.rotate(P.rot); g.scale(P.s, P.s); g.globalAlpha = P.a;
    g.font = `700 ${fs}px ${B.TITLE}`;
    const tw = g.measureText(text).width, ic = o.icon ? fs * 1.5 : fs * 0.9, w = tw + ic + fs * 1.4, h = fs * 2;
    g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 22; g.shadowOffsetY = 9; g.fillStyle = gold ? B.OR : B.CARD; ST.rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill(); g.restore();
    if (!gold) { g.lineWidth = 2.5; g.strokeStyle = 'rgba(201,169,97,.7)'; ST.rr(g, -w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3, h / 2 - 1); g.stroke(); }
    g.lineWidth = 3; g.strokeStyle = INK; ST.rr(g, -w / 2 - 1.5, -h / 2 - 1.5, w + 3, h + 3, h / 2 + 1); g.stroke();
    const ix = -w / 2 + fs * 0.75 + (o.icon ? fs * 0.35 : 0);
    if (o.icon) { g.save(); g.translate(ix, 0); o.icon(g, fs); g.restore(); }
    else { g.fillStyle = o.dot || B.OR; g.beginPath(); g.arc(ix, 0, fs * 0.2, 0, 7); g.fill(); g.globalAlpha *= 0.35; g.beginPath(); g.arc(ix, 0, fs * 0.36, 0, 7); g.fill(); g.globalAlpha /= 0.35; }
    g.fillStyle = gold ? '#141412' : B.CREME; g.textBaseline = 'middle';
    g.fillText(text, -w / 2 + ic + fs * 0.75, 2);
    g.restore();
  };
  // onomatopoeia: Bangers, thick ink outline, extruded shadow, pop
  B.sfx = function (g, text, x, y, t, t0, o = {}) {
    const P = ST.pop(t, t0, o.tOut ?? 1e9, { freq: o.freq ?? 2.6, damp: o.damp ?? 6, rot0: o.rot0 ?? -0.5, tilt: o.rot ?? -0.12, outDur: 0.18 });
    if (!P) return;
    const fs = o.fs || 110;
    g.save(); g.translate(x, y); g.rotate(P.rot); g.scale(P.s * (o.sx || 1), P.s); g.globalAlpha = P.a;
    g.font = `${fs}px Bangers`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (o.letterSpacing) g.letterSpacing = o.letterSpacing;
    for (let i = 7; i >= 1; i--) { g.fillStyle = INK; g.fillText(text, i * 1.3, i * 1.5); }
    g.lineWidth = fs * 0.12; g.strokeStyle = INK; g.strokeText(text, 0, 0);
    const gr = g.createLinearGradient(0, -fs * 0.45, 0, fs * 0.45); gr.addColorStop(0, o.c1 || '#FFE27A'); gr.addColorStop(1, o.c2 || '#F2A93B');
    g.fillStyle = gr; g.fillText(text, 0, 0);
    g.restore();
  };
  // panel frame
  B.frame = function (g, x, y, w, h, lw = 7) { g.save(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'miter'; g.strokeRect(x, y, w, h); g.restore(); };
  // speed / emphasis lines radiating from a point, clipped to a rect
  B.burstLines = function (g, cx, cy, r0, r1, n, t, o = {}) {
    g.save(); g.strokeStyle = o.color || INK; g.globalAlpha = o.alpha ?? 0.5;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + E.noise(i * 3.1, 7) * 0.2, l = r0 + (r1 - r0) * (0.6 + 0.4 * E.noise(i + t * 6, 3)); g.lineWidth = 2 + 4 * E.noise(i, 9); g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * l * 1.6, cy + Math.sin(a) * l * 1.6); g.stroke(); }
    g.restore();
  };
  window.BDK = B;
})();
