// Tiny 2D compositing engine for the Aurea episode (canvas, 1080x1920).
(function () {
  const W = 1080, H = 1920;
  const E = {};
  E.W = W; E.H = H;
  E.clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  E.lerp = (a, b, t) => a + (b - a) * t;
  E.ease = {
    lin: (t) => t,
    io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    outQuint: (t) => 1 - Math.pow(1 - t, 5),
    back: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    sine: (t) => -(Math.cos(Math.PI * t) - 1) / 2
  };
  // keyframes: [[t, value, easeName?], ...] easeName applies to the segment ending at that key
  E.keys = function (t, ks) {
    if (t <= ks[0][0]) return ks[0][1];
    for (let i = 1; i < ks.length; i++) {
      if (t <= ks[i][0]) {
        const [t0, v0] = ks[i - 1], [t1, v1, ez] = ks[i];
        const u = (t - t0) / (t1 - t0);
        const f = E.ease[ez || 'io'](u);
        return v0 + (v1 - v0) * f;
      }
    }
    return ks[ks.length - 1][1];
  };
  // Fluid keyframes: cubic Hermite through every key with Catmull-Rom tangents (no stop at each key).
  // keys: [[t, v], ...]; 'hold' flag on a key ([t, v, 'h']) gives it zero velocity (a deliberate pose hold).
  E.smooth = function (t, ks) {
    const n = ks.length;
    if (t <= ks[0][0]) return ks[0][1];
    if (t >= ks[n - 1][0]) return ks[n - 1][1];
    let i = 1; while (t > ks[i][0]) i++;
    const [t0, p0] = ks[i - 1], [t1, p1] = ks[i];
    const tan = (k) => {
      if (k <= 0 || k >= n - 1 || ks[k][2] === 'h') return 0;
      const m = (ks[k + 1][1] - ks[k - 1][1]) / (ks[k + 1][0] - ks[k - 1][0]);
      // limit overshoot (monotone-ish): clamp against neighbour slopes
      const d0 = (ks[k][1] - ks[k - 1][1]) / (ks[k][0] - ks[k - 1][0]), d1 = (ks[k + 1][1] - ks[k][1]) / (ks[k + 1][0] - ks[k][0]);
      if (d0 * d1 <= 0) return 0;
      const lim = 3 * Math.min(Math.abs(d0), Math.abs(d1));
      return Math.sign(m) * Math.min(Math.abs(m), lim);
    };
    const h = t1 - t0, u = (t - t0) / h;
    const m0 = tan(i - 1) * h, m1 = tan(i) * h;
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * m1;
  };
  // overlapping action: sample keys with a delay (follow-through for elbows / hands)
  E.lag = (t, ks, d) => E.smooth(t - d, ks);
  // damped spring response to a step at t0 (0 -> 1 with overshoot)
  E.spring = function (t, t0, freq = 3.2, damp = 6) {
    if (t < t0) return 0;
    const x = t - t0;
    return 1 - Math.exp(-damp * x) * Math.cos(2 * Math.PI * freq * x);
  };
  E.prog = (t, a, b) => E.clamp((t - a) / (b - a));
  E.noise = function (t, seed = 0) { // smooth 1D value noise
    const f = (n) => { const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
    const i = Math.floor(t), u = t - i, s = u * u * (3 - 2 * u);
    return f(i) * (1 - s) + f(i + 1) * s;
  };

  E.svgImage = function (inner, vb = `0 0 ${W} ${H}`, w = W, h = H, defs = '') {
    const fonts = (window.FONTCSS && /<text/.test(inner)) ? `<style>${window.FONTCSS}</style>` : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}"><defs>${fonts}${defs}</defs>${inner}</svg>`;
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = (e) => rej(new Error('svg load failed'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  };
  E.canvas = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // Pre-rendered layer: SVG content in world coords; region [x0,y0,w,h]; baked blur + optional tint
  E.layer = async function (inner, x0, y0, w, h, blur = 0, defs = '', post) {
    const img = await E.svgImage(inner, `${x0} ${y0} ${w} ${h}`, w, h, defs);
    const c = E.canvas(w, h), g = c.getContext('2d');
    g.filter = blur ? `blur(${blur}px)` : 'none';
    g.drawImage(img, 0, 0);
    g.filter = 'none';
    if (post) post(g, w, h);
    return { c, x0, y0, w, h };
  };
  // draw layer with camera (zoom about focus) and parallax factor
  E.drawLayer = function (ctx, L, cam, par = 1) {
    const z = 1 + (cam.z - 1) * par;
    const fx = cam.fx, fy = cam.fy;
    ctx.save();
    ctx.translate(fx + cam.x * par, fy + cam.y * par);
    ctx.scale(z, z);
    ctx.translate(-fx, -fy);
    ctx.drawImage(L.c, L.x0, L.y0);
    ctx.restore();
  };
  E.camApply = function (ctx, cam, par = 1) {
    const z = 1 + (cam.z - 1) * par;
    ctx.translate(cam.fx + cam.x * par, cam.fy + cam.y * par);
    ctx.scale(z, z);
    ctx.translate(-cam.fx, -cam.fy);
  };
  E.camSVG = function (cam, par = 1) {
    const z = 1 + (cam.z - 1) * par;
    return `translate(${cam.fx + cam.x * par} ${cam.fy + cam.y * par}) scale(${z}) translate(${-cam.fx} ${-cam.fy})`;
  };

  // Motion-blurred character layer: renderFn(t) -> svg inner string (world coords, camera applied)
  E.blurredSprite = async function (renderFn, t, samples = 4, shutter = 0.5 / 30, defs = '') {
    const acc = E._acc || (E._acc = E.canvas());
    const g = acc.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
    const n = Math.max(1, samples);
    const imgs = await Promise.all(Array.from({ length: n }, (_, i) => E.svgImage(renderFn(n === 1 ? t : t + (i / (n - 1) - 0.5) * shutter), undefined, W, H, defs)));
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 1 / n;
    imgs.forEach((im) => g.drawImage(im, 0, 0));
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    return acc;
  };

  // tint a sprite canvas in place (source-atop)
  E.tint = function (c, color, alpha) {
    const g = c.getContext('2d');
    g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = alpha; g.fillStyle = color; g.fillRect(0, 0, W, H); g.restore();
  };

  // film grain
  E.grain = function () {
    const c = E.canvas(540, 960), g = c.getContext('2d');
    const d = g.createImageData(540, 960);
    for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0);
    return c;
  };
  E.drawGrain = function (ctx, G, t, a = 0.06) {
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = a;
    const ox = Math.floor(E.noise(t * 30, 1) * 200), oy = Math.floor(E.noise(t * 30, 2) * 200);
    ctx.drawImage(G, -ox, -oy, 540 * 2.4, 960 * 2.4);
    ctx.restore();
  };
  E.vignette = function (ctx, a = 0.5, color = '0,0,0') {
    const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H * 0.5, H * 0.75);
    g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(1, `rgba(${color},${a})`);
    ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  };

  // ---------- text ----------
  E.FONT_SANS = '"Plus Jakarta Sans"';
  E.FONT_SERIF = 'Fraunces';
  // Caption: words [{w, hl, t0}] ; appears word by word, max width wraps
  E.caption = function (ctx, words, t, o = {}) {
    const size = o.size || 60, y0 = o.y || 1470, maxW = o.maxW || 880, lh = size * 1.18;
    ctx.save();
    ctx.font = `800 ${size}px ${E.FONT_SANS}`;
    ctx.textBaseline = 'alphabetic';
    // layout
    const space = ctx.measureText(' ').width;
    const lines = [[]]; let lw = 0;
    words.forEach((wd) => {
      const ww = ctx.measureText(wd.w).width;
      if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
      lines[lines.length - 1].push({ ...wd, ww }); lw += ww + space;
    });
    const out = o.out ?? 1e9; // exit time
    const exitP = E.ease.in(E.prog(t, out, out + 0.16));
    lines.forEach((ln, li) => {
      const tot = ln.reduce((a, w) => a + w.ww, 0) + space * (ln.length - 1);
      let x = (W - tot) / 2;
      const y = y0 + li * lh;
      ln.forEach((wd) => {
        const p = E.prog(t, wd.t0, wd.t0 + 0.26);
        if (p <= 0) { x += wd.ww + space; return; }
        const e = E.ease.back(p), a = E.ease.out(p) * (1 - exitP);
        const dy = (1 - e) * 26 - exitP * 20;
        const sc = 0.9 + 0.1 * e;
        ctx.save();
        ctx.translate(x + wd.ww / 2, y + dy);
        ctx.scale(sc, sc);
        ctx.globalAlpha = a;
        const blur = (1 - E.ease.out(p)) * 10 + exitP * 8;
        // shadow
        ctx.filter = `blur(${10 + blur}px)`;
        ctx.fillStyle = 'rgba(8,10,24,.55)';
        ctx.fillText(wd.w, -wd.ww / 2, 6);
        ctx.filter = blur > 0.3 ? `blur(${blur}px)` : 'none';
        ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(20,16,30,.55)';
        ctx.strokeText(wd.w, -wd.ww / 2, 0);
        ctx.fillStyle = wd.hl ? (o.hl || '#F5C451') : (o.color || '#FFF8EC');
        ctx.fillText(wd.w, -wd.ww / 2, 0);
        if (wd.u && p > 0.5) { // underline swipe
          const u = E.ease.out(E.prog(t, wd.t0 + 0.12, wd.t0 + 0.42));
          ctx.filter = 'none';
          ctx.fillStyle = o.hl || '#F5C451';
          ctx.globalAlpha = a * 0.9;
          roundRect(ctx, -wd.ww / 2, 14, wd.ww * u, 7, 3.5); ctx.fill();
        }
        ctx.restore();
        x += wd.ww + space;
      });
    });
    ctx.restore();
  };
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  E.roundRect = roundRect;

  window.E = E;
})();
