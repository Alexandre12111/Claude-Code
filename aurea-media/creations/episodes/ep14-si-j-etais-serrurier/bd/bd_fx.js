// ================== BD : dynamisme (v2) ==================
// Caméra avec transitions de BD, impacts (zoom, secousse, flash), flou de mouvement, lignes de vitesse,
// volet en trame Ben-Day, et effets dessinés sur la planche (lignes de focus, éclats, émanations, étincelles).
// Tous les temps « nt(x) » sont des temps du dessin animé d'origine convertis sur la timeline de la planche.
(function () {
  const FX = {};
  const OR = '#C9A961', OR_HI = '#F4CF57', INK = '#0E0D0B';
  const sm = (u) => u * u * (3 - 2 * u);
  const quint = (u) => (u < 0.5 ? 16 * u ** 5 : 1 - Math.pow(-2 * u + 2, 5) / 2);
  const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- accroche : très léger recul dès la première image (le texte, lui, est déjà en place) ----------
  const ACC = { c: [GUT + 540, GUT + 960], z0: 1.09, z1: 1.085, m0: 0.12, m1: 0.6 };
  FX.ACC = ACC;
  const TR = [
    { i: 0, m0: TL.tr0, m1: TL.tr0 + 0.42, type: 'fouet', dip: 0.06 },
    { i: 1, m0: TL.tr1, m1: TL.tr1 + 0.46, type: 'fouet', dip: 0.06 },
    { i: 2, m0: TL.tr2, m1: TL.tr2 + 0.38, type: 'fouet', dip: 0.05 },
    { i: 3, m0: TL.tr3, m1: TL.tr3 + 0.30, r1: TL.tr3 + 0.68, type: 'trame' },
    { i: 4, m0: TL.tr4, m1: TL.tr4 + 0.42, type: 'fouet', dip: 0.06 },
    { i: 5, m0: TL.tr5, m1: TL.tr5 + 0.38, type: 'fouet', dip: 0.05 },
    { i: 6, m0: TL.tr6, m1: TL.tr6 + 0.30, r1: TL.tr6 + 0.68, type: 'trame' },
    { i: 7, m0: TL.tr7, m1: TL.FIN, type: 'recul' }];
  FX.TR = TR;
  // impacts : moins de secousses qu'aux épisodes précédents, pour que le texte reste lisible
  const EV = () => [
    { t: TL.serrurier, zoom: 0.03, shake: 5, flash: [OR_HI, 0.16] }, { t: TL.clients, zoom: 0.04, shake: 6 },
    { t: TL.bloquee, zoom: 0.035, shake: 8, flash: ['#DDF0FF', 0.14] }, { t: TL.h23, zoom: 0.03, shake: 4 },
    { t: TL.un, zoom: 0.04, shake: 7, flash: [OR_HI, 0.18] }, { t: TL.premier, zoom: 0.035, shake: 6, flash: [OR_HI, 0.14] },
    { t: TL.chat, zoom: 0.03, shake: 5 }, { t: TL.deux, zoom: 0.04, shake: 7, flash: [OR_HI, 0.18] }, { t: TL.demi, zoom: 0.035, shake: 5, flash: [OR_HI, 0.12] },
    { t: TL.trois, zoom: 0.04, shake: 7, flash: [OR_HI, 0.18] }, { t: TL.prix, zoom: 0.025, shake: 4 }, { t: TL.pas, zoom: 0.03, shake: 6 },
    { t: TL.appelle, zoom: 0.03, shake: 5 }, { t: TL.jamais, zoom: 0.03, shake: 4 }, { t: TL.cherchait, zoom: 0.04, shake: 9, flash: ['#E0553D', 0.16] },
    { t: TL.solution, zoom: 0.04, shake: 6, flash: [OR_HI, 0.2] }, { t: TL.perf - 0.15, zoom: 0.03, shake: 6 },
    { t: TL.google3, zoom: 0.02, shake: 4 }, { t: TL.chat2, zoom: 0.02, shake: 4 }, { t: TL.claude, zoom: 0.02, shake: 4 }, { t: TL.envie, zoom: 0.03, shake: 4 },
    { t: TL.FIN + 0.02, zoom: 0, shake: 12, flash: ['#F6E3B0', 0.4] }, { t: TL.motcle, zoom: 0, shake: 7, flash: [OR_HI, 0.2] }];
  let _ev = null; const evs = () => _ev || (_ev = EV());

  function punch(p, rise = 0.05, decay = 6) { return p < 0 ? 0 : p < rise ? Math.sin(p / rise * Math.PI / 2) : Math.exp(-(p - rise) * decay); }

  // pose d'un plan (avec sa lente poussée de zoom), figée avant/après sa fenêtre
  function shotPose(i, t) {
    const S = SHOTS[i], u = clamp((t - S.t0) / Math.max(1e-6, S.t1 - S.t0));
    return { x: S.c[0], y: S.c[1], z: Math.exp(lerp(Math.log(S.z0), Math.log(S.z1), i === SHOTS.length - 1 ? 0 : u)) };
  }
  // caméra de base, sans impacts
  function camBase(t) {
    if (t < ACC.m1) {
      if (t < ACC.m0) { const u = t / ACC.m0; return { x: ACC.c[0], y: ACC.c[1], z: lerp(ACC.z0, ACC.z1, u) }; }
      const a = { x: ACC.c[0], y: ACC.c[1], z: ACC.z1 }, b = shotPose(0, ACC.m1), e = quint((t - ACC.m0) / (ACC.m1 - ACC.m0));
      return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), e)) };
    }
    for (const T of TR) {
      if (t < T.m0) return shotPose(T.i, t);
      if (t < T.m1 || (T.type === 'trame' && t < T.m1)) {
        const a = shotPose(T.i, T.m0), b = shotPose(T.i + 1, T.m1), u = (t - T.m0) / (T.m1 - T.m0);
        if (T.type === 'trame') return a;                      // coupe franche cachée par le volet
        let e = T.type === 'recul' ? E.ease.io(u) : quint(u);
        let z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), e));
        if (T.type === 'plonge') { const ez = u < 0.35 ? 0 : quint((u - 0.35) / 0.65); e = quint(u); z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), ez)) * (1 - T.dip * Math.sin(Math.PI * Math.min(1, u / 0.8)) ** 1.5); }
        else if (T.dip) z *= 1 - T.dip * Math.sin(Math.PI * u);
        return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z };
      }
      if (T.type === 'trame' && t < T.r1 + 0.4) {           // petit dézoom qui se pose après le volet
        const p = shotPose(T.i + 1, t), k = 1 - E.ease.out(clamp((t - T.m1) / (T.r1 - T.m1 + 0.4)));
        return { x: p.x, y: p.y, z: p.z * (1 + 0.07 * k) };
      }
    }
    return shotPose(SHOTS.length - 1, t);
  }
  FX.camBase = camBase;

  // caméra complète : base + rebond d'arrivée + impacts + secousse
  FX.cam = function (t) {
    const c = camBase(t);
    let z = c.z, amp = 0, x = c.x, y = c.y;
    for (const T of TR) {
      if (T.type === 'fouet' || T.type === 'plonge') {
        const p = t - T.m1; if (p < 0 || p > 1) continue;
        z *= 1 + 0.045 * Math.exp(-p * 7) * Math.sin(p * 20 + 0.6) / Math.sin(0.6) * (p < 0.04 ? p / 0.04 : 1);
        const a = shotPose(T.i, T.m0), b = shotPose(T.i + 1, T.m1), d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const ov = 26 / c.z * Math.exp(-p * 8) * Math.sin(p * 18);
        x += (b.x - a.x) / d * ov; y += (b.y - a.y) / d * ov;
      }
    }
    if (t >= ACC.m1 && t < ACC.m1 + 1) { const p = t - ACC.m1; z *= 1 + 0.03 * Math.exp(-p * 7) * Math.sin(p * 20 + 0.6) / Math.sin(0.6) * Math.min(1, p / 0.04); }
    for (const e of evs()) {
      const p = t - e.t; if (p < 0 || p > 1.2) continue;
      if (e.zoom) z *= 1 + e.zoom * punch(p);
      if (e.shake) amp += e.shake * Math.exp(-p * 9) * (p < 0.02 ? p / 0.02 : 1);
    }
    const sx = amp * (Math.sin(t * 91) * 0.6 + Math.sin(t * 57 + 1.3) * 0.4);
    const sy = amp * (Math.sin(t * 77 + 2.1) * 0.6 + Math.sin(t * 43 + 0.4) * 0.4);
    return { x, y, z, sx, sy, rot: amp * 0.0011 * Math.sin(t * 63 + 0.7) };
  };

  // ---------- rendu : composition avec flou de mouvement ----------
  let F = null;
  FX.scene = function () { if (!F) F = E.canvas(1080, 1920); const g = F.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; return g; };
  FX.vitesse = function (t) {
    // coupe franche du volet : pas de flou (la caméra saute, le volet couvre l'écran)
    for (const T of TR) if (T.type === 'trame' && Math.abs(t - T.m1) <= 1 / 60 + 1e-6) return { dx: 0, dy: 0, dz: 0 };
    const a = camBase(t - 1 / 60), b = camBase(t + 1 / 60);
    const P = { x: b.x, y: b.y };                               // point de la planche au centre de l'écran
    const sa = { x: 540 + (P.x - a.x) * a.z, y: 960 + (P.y - a.y) * a.z };
    return { dx: 540 - sa.x, dy: 960 - sa.y, dz: Math.log(b.z / a.z) };
  };
  FX.composer = function (X, t) {
    const v = FX.vitesse(t), rec = TR[TR.length - 1], shutter = t > rec.m0 && t < rec.m1 ? 0.35 : 0.75;   // recul lent : flou léger
    const len = Math.hypot(v.dx, v.dy), rad = Math.abs(v.dz) * 900;
    const n = Math.min(14, Math.ceil(Math.max(len, rad) * shutter / 5));
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'source-over'; X.filter = 'none';
    if (n <= 1 || t >= TL.FIN - 0.04) { X.globalAlpha = 1; X.drawImage(F, 0, 0); return v; }
    for (let i = 0; i < n; i++) {
      const s = (i / (n - 1) - 0.5) * shutter, k = Math.exp(v.dz * s);
      X.globalAlpha = 1 / (i + 1);
      X.setTransform(k, 0, 0, k, 540 * (1 - k) + v.dx * s, 960 * (1 - k) + v.dy * s);
      X.drawImage(F, 0, 0);
    }
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1;
    return v;
  };

  // ---------- effets d'écran ----------
  function lignesVitesse(X, t, v) {
    const len = Math.hypot(v.dx, v.dy), rad = Math.abs(v.dz) * 900;
    const k = clamp((Math.max(len, rad) - 10) / 50);
    if (k <= 0 || t >= TL.FIN - 0.04) return;
    const seed = Math.floor(t * 30);
    X.save(); X.lineCap = 'round';
    if (len >= rad) {
      const a = Math.atan2(v.dy, v.dx), ca = Math.cos(a), sa = Math.sin(a);
      for (let i = 0; i < 46; i++) {
        const h1 = hash(seed * 97 + i), h2 = hash(seed * 31 + i * 7), h3 = hash(i * 13 + seed);
        const off = (h1 - 0.5) * 2400, along = (h2 - 0.5) * 2200, L = 160 + h3 * 700;
        const cx = 540 - sa * off + ca * along, cy = 960 + ca * off + sa * along;
        X.globalAlpha = k * (0.25 + 0.5 * h3); X.strokeStyle = i % 3 ? 'rgba(255,255,255,.9)' : INK; X.lineWidth = 2 + 6 * h2;
        X.beginPath(); X.moveTo(cx - ca * L / 2, cy - sa * L / 2); X.lineTo(cx + ca * L / 2, cy + sa * L / 2); X.stroke();
      }
    } else {
      for (let i = 0; i < 60; i++) {
        const h1 = hash(seed * 97 + i), h2 = hash(seed * 31 + i * 7), a = h1 * Math.PI * 2, r0 = 520 + h2 * 420, L = 200 + 500 * hash(i * 5 + seed);
        X.globalAlpha = k * (0.3 + 0.4 * h2); X.strokeStyle = i % 3 ? 'rgba(255,255,255,.9)' : INK; X.lineWidth = 2 + 5 * h2;
        X.beginPath(); X.moveTo(540 + Math.cos(a) * r0, 960 + Math.sin(a) * r0 * 1.5); X.lineTo(540 + Math.cos(a) * (r0 + L), 960 + Math.sin(a) * (r0 + L) * 1.5); X.stroke();
      }
    }
    X.restore();
  }
  function voletTrame(X, t) {
    const T = TR.find((r) => r.type === 'trame' && t >= r.m0 && t <= r.r1);
    if (!T) return;
    const cover = t < T.m1, u = cover ? (t - T.m0) / (T.m1 - T.m0) : (t - T.m1) / (T.r1 - T.m1);
    const step = 64, ang = 22 * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang), R = 1300;
    X.save(); X.beginPath();
    for (let vv = -R; vv < R; vv += step) for (let uu = -R; uu < R; uu += step) {
      const x = 540 + uu * ca - vv * sa, y = 960 + uu * sa + vv * ca;
      if (x < -step || y < -step || x > 1080 + step || y > 1920 + step) continue;
      const d = clamp((x / 1080 * 0.45 + (1920 - y) / 1920 * 0.55));       // part d'en bas à gauche vers le haut à droite
      const f = cover ? clamp(u * 1.9 - d * 0.9) : 1 - clamp(u * 1.9 - d * 0.9);
      const r = step * 0.78 * sm(f);
      if (r > 0.5) { X.moveTo(x + r, y); X.arc(x, y, r, 0, 6.2832); }
    }
    X.fillStyle = '#F7EBC8'; X.fill();
    X.globalCompositeOperation = 'source-atop'; const gr = X.createLinearGradient(0, 1920, 1080, 0); gr.addColorStop(0, 'rgba(244,207,87,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = gr; X.fillRect(0, 0, 1080, 1920);
    X.restore();
  }
  function flashs(X, t) {
    for (const e of evs()) {
      if (!e.flash) continue;
      const p = t - e.t; if (p < 0 || p > 0.5) continue;
      const a = e.flash[1] * (p < 1 / 30 ? 1 : Math.exp(-(p - 1 / 30) * 12));
      X.save(); X.globalAlpha = a; X.globalCompositeOperation = 'screen'; X.fillStyle = e.flash[0]; X.fillRect(0, 0, 1080, 1920); X.restore();
    }
  }
  FX.ecran = function (X, t, v) { lignesVitesse(X, t, v); voletTrame(X, t); flashs(X, t); };

  // ---------- éléments dessinés sur la planche ----------
  function clipCase(g, id) { const P = PANELS[id]; g.beginPath(); g.rect(P.x, P.y, P.w, P.h); g.clip(); }
  // lignes de focus (« shuchusen ») : rayons noirs ou dorés vers un point, centre dégagé
  function focus(g, id, cx, cy, r0, t, t0, t1, o = {}) {
    if (t < t0 || t > t1) return;
    const a = Math.min(1, (t - t0) / 0.06) * (1 - clamp((t - (t1 - 0.25)) / 0.25));
    const seed = Math.floor(t * 15), n = o.n || 70, R = o.R || 1500;
    g.save(); clipCase(g, id); g.globalAlpha = a * (o.alpha ?? 0.55); g.fillStyle = o.color || INK;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const h = hash(i * 7.3 + seed * 0.37), ang = (i + 0.5 * hash(i + seed)) / n * Math.PI * 2;
      const w = (0.004 + 0.012 * h), rr = r0 * (1 + 0.35 * hash(i * 3 + seed));
      g.moveTo(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr);
      g.lineTo(cx + Math.cos(ang - w) * R, cy + Math.sin(ang - w) * R);
      g.lineTo(cx + Math.cos(ang + w) * R, cy + Math.sin(ang + w) * R);
      g.closePath();
    }
    g.fill(); g.restore();
  }
  // éclat d'impact (bulle explosion) derrière une onomatopée
  function eclat(g, x, y, r, t, t0, t1, o = {}) {
    const P = ST.pop(t, t0, t1, { freq: 2.8, damp: 7, rot0: o.rot0 ?? 0.3, tilt: o.tilt ?? 0, outDur: 0.18 });
    if (!P) return;
    const n = o.n || 14, wob = Math.floor(t * 12);
    g.save(); g.translate(x, y); g.rotate(P.rot); g.scale(P.s * (o.sx || 1), P.s); g.globalAlpha = P.a;
    const path = () => { g.beginPath(); for (let i = 0; i <= 2 * n; i++) { const ang = i / (2 * n) * Math.PI * 2, rr = i % 2 === 0 ? r * (0.86 + 0.22 * hash(i + wob * 0.0 + (o.seed || 0))) : r * 0.6; g[i ? 'lineTo' : 'moveTo'](Math.cos(ang) * rr, Math.sin(ang) * rr); } g.closePath(); };
    g.save(); g.translate(10, 12); path(); g.fillStyle = INK; g.fill(); g.restore();
    path(); g.fillStyle = o.c1 || '#FFFFFF'; g.fill();
    if (o.c2) { g.save(); path(); g.clip(); g.fillStyle = o.c2; g.beginPath(); g.arc(0, 0, r * 0.55, 0, 7); g.fill(); g.restore(); }
    g.lineWidth = 7; g.strokeStyle = INK; g.lineJoin = 'miter'; path(); g.stroke();
    g.restore();
  }
  // émanation de surprise : traits qui jaillissent au dessus d'une tête
  function surprise(g, x, y, t, t0, t1, o = {}) {
    const P = ST.pop(t, t0, t1, { freq: 3, damp: 8, rot0: 0.2, tilt: 0, outDur: 0.15 }); if (!P) return;
    g.save(); g.translate(x, y); g.scale(P.s * (o.s || 1), P.s * (o.s || 1)); g.globalAlpha = P.a; g.lineCap = 'round';
    [[-0.95, 70], [-1.57, 86], [-2.2, 70]].forEach(([a, L], i) => {
      const j = 1 + 0.08 * Math.sin(t * 30 + i * 2);
      g.lineWidth = 12; g.strokeStyle = INK; g.beginPath(); g.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); g.lineTo(Math.cos(a) * L * j, Math.sin(a) * L * j); g.stroke();
      g.lineWidth = 5; g.strokeStyle = o.color || '#FFFFFF'; g.beginPath(); g.moveTo(Math.cos(a) * 33, Math.sin(a) * 33); g.lineTo(Math.cos(a) * (L * j - 3), Math.sin(a) * (L * j - 3)); g.stroke();
    });
    if (o.mark) { g.font = '92px Bangers'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineWidth = 10; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(o.mark, 0, -96); g.fillStyle = o.markColor || '#FFFFFF'; g.fillText(o.mark, 0, -96); }
    g.restore();
  }
  // étincelle (étoile à 4 branches)
  function etoile(g, x, y, r, t, t0, t1, col = OR_HI) {
    if (t < t0 || t > t1) return;
    const u = (t - t0) / (t1 - t0), s = Math.sin(Math.PI * u) * (1 + 0.15 * Math.sin(t * 25));
    g.save(); g.translate(x, y); g.rotate(u * 0.8); g.scale(s, s);
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, rr = i % 2 ? r * 0.28 : r; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath();
    g.fillStyle = col; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore();
  }
  function pluieEtoiles(g, x, y, R, t, t0, n = 7, col = OR_HI, seed = 1) {
    for (let i = 0; i < n; i++) { const a = hash(i + seed) * 6.283, rr = R * (0.55 + 0.45 * hash(i * 3 + seed)), d = 0.08 * i; etoile(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8, 16 + 16 * hash(i * 5 + seed), t, t0 + d, t0 + d + 0.55, col); }
  }
  // vibration : arcs de part et d'autre d'un objet
  function vibre(g, x, y, r, t, t0, t1) {
    if (t < t0 || t > t1) return;
    const a = Math.min(1, (t - t0) / 0.08) * (1 - clamp((t - t1 + 0.12) / 0.12)), j = Math.sin(t * 60) * 4;
    g.save(); g.globalAlpha = a; g.lineCap = 'round';
    [-1, 1].forEach((sgn) => [0, 1].forEach((k) => {
      const rr = r + k * 26 + j;
      g.lineWidth = 9; g.strokeStyle = INK; g.beginPath(); g.arc(x, y, rr, sgn > 0 ? -0.5 : Math.PI - 0.5, sgn > 0 ? 0.5 : Math.PI + 0.5); g.stroke();
      g.lineWidth = 4; g.strokeStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y, rr, sgn > 0 ? -0.45 : Math.PI - 0.45, sgn > 0 ? 0.45 : Math.PI + 0.45); g.stroke();
    }));
    g.restore();
  }
  // traînée de mouvement : traits parallèles derrière un objet
  function trainee(g, x, y, ang, L, larg, t, a) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.lineCap = 'round'; const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i < 5; i++) { const o = (i - 2) / 2 * larg, l = L * (0.6 + 0.4 * hash(i + Math.floor(t * 20))); g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.moveTo(x - sa * o - ca * 20, y + ca * o - sa * 20); g.lineTo(x - sa * o - ca * l, y + ca * o - sa * l); g.stroke(); }
    g.restore();
  }
  FX.eclat = eclat; FX.vibre = vibre; FX.pluie = pluieEtoiles;

  // ---------- final (espace écran, temps de la planche) ----------
  FX.finalSous = function () {};
  FX.final = function (g, t) {
    if (t < TL.FIN) return;
    pluieEtoiles(g, 540, 1500, 420, t, TL.FIN + 0.7, 10, OR_HI, 21);
    pluieEtoiles(g, 540, 760, 480, t, TL.motcle + 0.05, 9, '#FFF3C4', 31);
    // reflet qui balaie le mot clé
    const u = clamp((t - TL.motcle - 0.45) / 0.55);
    if (u > 0 && u < 1) {
      g.save(); g.font = '200px Bangers'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(540, 760); g.rotate(-0.0);
      const x = lerp(-560, 560, E.ease.io(u)), gr = g.createLinearGradient(x - 110, 0, x + 110, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = gr; g.fillText('SERRURIER', 0, 0); g.restore();
    }
  };
  window.FX = FX;
})();
