// ================== épisode 48 : « Le carreleur que personne ne trouve » ==================
// Bande dessinée en gros plans, tout est dessiné au canvas (carreaux, mains, truelle, téléphones), Gaspard vient de moteur/gaspard.js.
const out = document.getElementById('c'), X = out.getContext('2d');
const { clamp, lerp, prog, ease, smooth: SM, noise } = E;
const INK = '#0E0D0B', GOLD = '#F4CF57', RR = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const H = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const PLAT = { ax: 1215, ay: 802, carreau: 486 };   // centre et côté du carreau dans mains/plat.png
const A = {}, V = { clair: '#4CC48A', base: '#23935F', ombre: '#125A3A', nuit: '#0B3423' };

// ---------------- encre et trames ----------------
function trame(col, pas = 13, r = 3.4) { const k = col + pas + r; if (A[k]) return A[k]; const c = E.canvas(pas * 2, pas * 2), g = c.getContext('2d'); g.fillStyle = col; [[0, 0], [2, 0], [0, 2], [2, 2], [1, 1]].forEach(([x, y]) => { g.beginPath(); g.arc(x * pas, y * pas, r, 0, 7); g.fill(); }); return (A[k] = X.createPattern(c, 'repeat')); }
const plein = (g, p, f, lw = 9, s = INK) => { g.lineJoin = g.lineCap = 'round'; if (f) { g.fillStyle = f; g.fill(p); } if (lw) { g.lineWidth = lw; g.strokeStyle = s; g.stroke(p); } };
const dans = (g, p, fn) => { g.save(); g.clip(p); fn(); g.restore(); };
const P2 = (d) => new Path2D(d);
// ---------------- carreaux ----------------
function carreau(g, x, y, w, h, i, o = {}) {
  const c = o.c || V, r = o.r ?? 16, p = new Path2D(); p.roundRect(x, y, w, h, r);
  plein(g, p, c.base, 0);
  dans(g, p, () => {
    g.fillStyle = c.ombre; g.globalAlpha = 0.10 + 0.22 * H(i * 3 + 1); g.fillRect(x, y, w, h); g.globalAlpha = 1;
    const gr = trame(c.ombre, 14, 4.4); g.fillStyle = gr; g.beginPath(); g.moveTo(x + w, y + h * 0.28); g.quadraticCurveTo(x + w * 0.72, y + h * 0.74, x + w * 0.22, y + h); g.lineTo(x + w, y + h); g.fill();
    g.fillStyle = c.clair; const d = w * (0.12 + 0.12 * H(i)); g.globalAlpha = 0.85; g.beginPath(); g.moveTo(x + d, y); g.lineTo(x + d + w * 0.2, y); g.lineTo(x, y + d + w * 0.2); g.lineTo(x, y + d); g.fill(); g.globalAlpha = 0.5; g.beginPath(); g.moveTo(x + d + w * 0.26, y); g.lineTo(x + d + w * 0.31, y); g.lineTo(x, y + d + w * 0.31); g.lineTo(x, y + d + w * 0.26); g.fill(); g.globalAlpha = 1;
    g.lineWidth = 9; g.strokeStyle = c.clair; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(x + r, y + 13); g.lineTo(x + w - r, y + 13); g.moveTo(x + 13, y + r); g.lineTo(x + 13, y + h - r); g.stroke();
  });
  plein(g, p, null, o.lw ?? 9);
}
const JOINT = '#EFE5D0', COLLE = '#A79B8B';
function mur(id, W, HH, s, j, ox, oy, sauf, o = {}) {   // mur de carreaux en cache
  if (A[id]) return A[id]; const c = E.canvas(W, HH), g = c.getContext('2d'); g.fillStyle = o.joint || JOINT; g.fillRect(0, 0, W, HH); let n = 1;
  for (let y = oy; y < HH; y += s + j) for (let x = ox; x < W; x += s + j) { n++; if (sauf && sauf(x, y)) continue; carreau(g, x, y, s, s, n, o); }
  return (A[id] = c);
}
function lit(g, x, y, w, h) {   // colle peignée dans l'emplacement vide
  g.save(); RR(g, x, y, w, h, 12); g.fillStyle = COLLE; g.fill(); g.clip(); g.lineWidth = 9; for (let k = -h; k < w + h; k += 34) { g.strokeStyle = '#6F6558'; g.beginPath(); g.moveTo(x + k, y - 10); g.bezierCurveTo(x + k + 40, y + h * 0.3, x + k - 30, y + h * 0.7, x + k + 14, y + h + 10); g.stroke(); g.strokeStyle = '#CFC4B2'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + k + 11, y - 10); g.bezierCurveTo(x + k + 51, y + h * 0.3, x + k - 19, y + h * 0.7, x + k + 25, y + h + 10); g.stroke(); g.lineWidth = 9; }
  g.fillStyle = 'rgba(14,13,11,.28)'; g.fillRect(x, y, w, 26); g.fillRect(x, y, 22, h); g.restore(); RR(g, x, y, w, h, 12); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
}
function impact(g, x, y, r0, r1, t, t0, d = 0.34, n = 16, col = '#fff') {
  const u = prog(t, t0, t0 + d); if (u <= 0 || u >= 1) return; g.save(); g.translate(x, y); const e = ease.out(u);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + 0.13 * H(i), L = 0.7 + 0.5 * H(i + 9), a0 = lerp(r0, r1, e) * L, a1 = lerp(r0, r1, Math.min(1, e + 0.35 * (1 - u))) * L + 6; g.lineCap = 'round'; [[24, INK], [12, col]].forEach(([w, c]) => { g.lineWidth = w * (1 - u * 0.7); g.strokeStyle = c; g.beginPath(); g.moveTo(Math.cos(a) * a0, Math.sin(a) * a0); g.lineTo(Math.cos(a) * a1, Math.sin(a) * a1); g.stroke(); }); }
  g.restore();
}
function eclat(g, x, y, r, t, t0, d = 0.6) { const u = prog(t, t0, t0 + d); if (u <= 0 || u >= 1) return; const s = Math.sin(u * Math.PI) * r; g.save(); g.translate(x, y); g.rotate(u * 0.8); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? s * 0.24 : s; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#FFFDF2'; g.fill(); g.restore(); }

// ---------------- grands textes : ceux du storyboard, rien d'autre ----------------
// lignes : [[texte, doré ?], …] ; tout le bloc arrive d'un coup, deux lignes au plus par idée
function titre(g, lignes, t, t0, t1 = 1e9, o = {}) {
  const P = ST.pop(t, t0, t1, { freq: 2.8, damp: 11, rot0: 0, tilt: 0, outDur: 0.12 }); if (!P) return;
  let fs = o.fs || 150; const larg = (f) => { g.font = `800 ${f}px ${BDK.TITLE}`; return Math.max(...lignes.map(([s, d]) => g.measureText(s).width + (d ? f * 0.4 : 0))); }; while (larg(fs) > 940) fs -= 2;
  const lh = fs * 1.24, y0 = (o.y || 400) - (lignes.length - 1) * lh / 2, k = 0.8 + 0.2 * P.s;
  g.save(); g.translate(540, o.y || 400); g.scale(k, k); g.translate(-540, -(o.y || 400)); g.globalAlpha = Math.min(1, P.a + 0.3) * (t > t1 ? P.a : 1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `800 ${fs}px ${BDK.TITLE}`;
  lignes.forEach(([s, d], i) => { const y = y0 + i * lh; if (d) { const w = g.measureText(s).width + fs * 0.4; g.save(); g.translate(540, y); g.rotate(-0.012); g.fillStyle = INK; RR(g, -w / 2 + 9, -fs * 0.57 + 11, w, fs * 1.12, 20); g.fill(); g.fillStyle = d === 2 ? '#2FB56F' : GOLD; RR(g, -w / 2, -fs * 0.57, w, fs * 1.12, 20); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.fillStyle = d === 2 ? '#fff' : '#141412'; if (d === 2) { g.lineWidth = fs * 0.12; g.strokeText(s, 0, 5); } g.fillText(s, 0, 5); g.restore(); } else { g.lineWidth = fs * 0.21; g.strokeStyle = INK; g.strokeText(s, 540, y + 5); g.fillStyle = '#fff'; g.fillText(s, 540, y + 5); } });
  g.restore();
}
const voile = (g, a = 0.55) => { const v = g.createLinearGradient(0, 100, 0, 720); v.addColorStop(0, `rgba(8,12,10,${a})`); v.addColorStop(0.65, `rgba(8,12,10,${a * 0.7})`); v.addColorStop(1, 'rgba(8,12,10,0)'); g.fillStyle = v; g.fillRect(0, 0, 1080, 730); };
const secousse = (t, t0, a = 16, d = 0.3) => { const u = t - t0; if (u < 0 || u > d) return [0, 0]; const k = a * Math.pow(1 - u / d, 2); return [Math.sin(u * 95) * k, Math.cos(u * 113) * k]; };
const cam = (g, z, x, y, dx = 0, dy = 0, r = 0) => { g.translate(540 + dx, 960 + dy); g.rotate(r); g.scale(z, z); g.translate(-x, -y); };

// ================== plan 1 : la pose au millimètre ==================
// Rendu dans Blender (blender/scene1.py) : 76 images, vraie main, vrai carreau, traits noirs ajoutés ; ici on ne fait que la caméra, les effets et les titres.
const C1 = { yj: 1239, x: 540, y: 962 };   // le joint raclé, le centre du carreau posé
function plan1(g, t) {
  const { yj } = C1, [sx, sy] = secousse(t, T.pose, 16);
  const z = SM(t, [[0, 1.17], [T.pose, 1.065], [T.racle0, 1.08], [T.racle1, 1.17], [4, 1.27]]), cy = SM(t, [[0, 985], [T.pose, 970], [T.racle0, 985], [T.racle1, 1070], [4, 1120]]);
  g.save(); cam(g, z, 540, cy, sx, sy, SM(t, [[0, -0.012], [T.pose, 0], [4, 0.006]]));
  g.drawImage(A.p1[Math.min(75, Math.max(0, Math.round(t * 30)))], 0, 0, 1080, 1920);
  impact(g, C1.x, C1.y, 330, 560, t, T.pose, 0.36, 18);
  // le reflet qui court sur la ligne parfaite
  const li = prog(t, T.racle1 - 0.05, T.racle1 + 0.85); if (li > 0 && li < 1) { const q = lerp(-200, 1300, li), gr = g.createLinearGradient(q - 200, 0, q + 200, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.shadowColor = '#fff'; g.shadowBlur = 40; g.fillStyle = gr; g.fillRect(q - 200, yj - 11, 400, 22); g.restore(); }
  eclat(g, 300, yj, 120, t, T.racle1 + 0.02); eclat(g, 760, yj, 150, t, T.racle1 + 0.36, 0.75);
  g.restore(); voile(g);
  titre(g, [['TU POSES'], ['AU MILLIMÈTRE.', 1]], t, -1, T.google - 0.12, { fs: 152 });
  titre(g, [['GOOGLE'], ["N'EN SAIT RIEN.", 1]], t, T.google - 0.08, 1e9, { fs: 152 });
}
// main ou pouce rendus dans Blender (fond transparent) : (ax, ay) = point d'ancrage dans l'image, posé à l'origine ; ombre portée douce
function sprite(g, im, ax, ay, k, ox, oy, o = 0.34) {
  const id = 'omb' + im.src; if (!A[id]) { const c = E.canvas(im.width / 4, im.height / 4), q = c.getContext('2d'); q.filter = 'blur(7px)'; q.drawImage(im, 0, 0, c.width, c.height); q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.fillStyle = INK; q.fillRect(0, 0, c.width, c.height); A[id] = c; }
  g.save(); g.scale(k, k); g.save(); g.globalAlpha *= o; g.drawImage(A[id], -ax + ox, -ay + oy, im.width, im.height); g.restore(); g.drawImage(im, -ax, -ay); g.restore();
}

// ================== plans 2 et 5b : le téléphone posé sur le carrelage neuf ==================
const TEL = { w: 470, h: 960, x: 540, y: 1235, r: 0.13 };
const GRAINS = Array.from({ length: 1500 }, (_, i) => ({ x: H(i * 3.1), y: H(i * 5.7 + 2), r: 1.6 + 4.2 * Math.pow(H(i * 9.3), 3), n: H(i * 2.3 + 5), c: H(i + 77) }));
function sol(g) { g.drawImage(mur('m2', 2000, 2700, 420, 24, 60, 40, null), -460, -400); }
function outils(g) {   // repères du chantier : croisillons et crayon
  [[150, 830, 0.4], [945, 1690, 1.0], [900, 760, 0.1]].forEach(([x, y, r]) => { g.save(); g.translate(x, y); g.rotate(r); const p = P2('M -13 -46 H 13 V -13 H 46 V 13 H 13 V 46 H -13 V 13 H -46 V -13 H -13 Z'); g.save(); g.translate(9, 12); g.globalAlpha = 0.4; g.fillStyle = INK; g.fill(p); g.restore(); plein(g, p, '#F6F1E4', 8); g.restore(); });
  g.save(); g.translate(120, 1500); g.rotate(-1.25); g.save(); g.translate(10, 16); g.globalAlpha = 0.4; g.fillStyle = INK; g.fillRect(-190, -20, 390, 40); g.restore(); plein(g, P2('M -190 -20 H 150 L 208 0 L 150 20 H -190 Z'), '#F2C08A', 8); plein(g, P2('M -190 -20 H 146 V 20 H -190 Z'), '#D9482B', 8); g.fillStyle = '#F0826A'; g.fillRect(-180, -12, 320, 8); plein(g, P2('M 190 -6 L 208 0 L 190 6 Z'), INK, 4); g.restore();
}
function telephone(g, t, ecran) {
  const { w, h } = TEL; g.save(); g.globalAlpha = 0.45; g.fillStyle = INK; RR(g, -w / 2 + 26, -h / 2 + 34, w, h, 78); g.fill(); g.restore();
  RR(g, -w / 2, -h / 2, w, h, 78); g.fillStyle = '#2B3242'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); RR(g, -w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 70); g.lineWidth = 5; g.strokeStyle = '#7C879C'; g.stroke();
  g.save(); RR(g, -w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 58); g.fillStyle = '#07090D'; g.fill(); g.clip(); ecran(); g.restore(); RR(g, -w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 58); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  RR(g, -62, -h / 2 + 42, 124, 34, 17); g.fillStyle = '#000'; g.fill();
}
function poussiere(g, q, t, saut) {   // q : quantité 0..1 ; saut : secondes depuis la sonnerie (les grains sont éjectés)
  const { w, h } = TEL;
  if (saut == null) { g.save(); RR(g, -w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 74); g.clip(); g.fillStyle = `rgba(214,203,180,${0.42 * q})`; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = trame('rgba(232,223,203,.55)', 12, 2.6); g.globalAlpha = q; g.fillRect(-w / 2, -h / 2, w, h); g.restore(); }
  GRAINS.forEach((d) => { if (d.n > q) return; let x = (d.x - 0.5) * (w - 14), y = (d.y - 0.5) * (h - 14), a = 1, r = d.r; if (saut != null) { const v = 300 + 1100 * d.c, k = Math.max(0, saut - 0.18 * d.n); const an = Math.atan2(y, x) + (d.c - 0.5) * 0.9; x += Math.cos(an) * v * k; y += Math.sin(an) * v * k - 260 * k + 900 * k * k; a = 1 - k / 0.75; r *= 1.5; if (a <= 0) return; } g.globalAlpha = a; g.fillStyle = d.c > 0.5 ? '#EFE6D2' : '#C3B696'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.globalAlpha = 1;
}
function plan2(g, t) {
  const v = t - T.s2, q = SM(t, [[T.s2, 0.06], [T.c1, 0.22], [T.c2, 0.5], [T.c3, 0.82], [T.s3, 1]]), z = lerp(1.0, 1.13, ease.sine(clamp(v / 6)));
  const nb = t >= T.c3 ? 3 : t >= T.c2 ? 2 : t >= T.c1 ? 1 : 0, tn = [0, T.c1, T.c2, T.c3][nb], [sx, sy] = nb ? secousse(t, tn, 12, 0.25) : [0, 0];
  g.save(); cam(g, z, 540, 1040, sx, sy, -0.045 + 0.006 * v); sol(g); outils(g);
  g.save(); g.translate(TEL.x, TEL.y); g.rotate(TEL.r);
  telephone(g, t, () => { g.fillStyle = 'rgba(150,175,205,.13)'; const d = 40 * v; g.beginPath(); g.moveTo(-260 + d, -500); g.lineTo(-60 + d, -500); g.lineTo(-330 + d, 520); g.lineTo(-530 + d, 520); g.fill(); g.beginPath(); g.moveTo(-20 + d, -500); g.lineTo(30 + d, -500); g.lineTo(-240 + d, 520); g.lineTo(-290 + d, 520); g.fill(); });
  poussiere(g, q, t); g.restore();
  // la lumière baisse, un rayon garde la poussière visible
  g.fillStyle = `rgba(9,18,30,${0.16 + 0.34 * clamp(v / 5.4)})`; g.fillRect(-600, -600, 2400, 3200);
  g.save(); g.globalCompositeOperation = 'screen'; const ra = g.createLinearGradient(900, 500, 300, 1500); ra.addColorStop(0, 'rgba(255,226,150,.34)'); ra.addColorStop(1, 'rgba(255,226,150,.04)'); g.fillStyle = ra; g.beginPath(); g.moveTo(760, 300); g.lineTo(1300, 300); g.lineTo(760, 1900); g.lineTo(60, 1900); g.fill(); g.restore();
  for (let i = 0; i < 90; i++) { const vit = 60 + 90 * H(i + 3), y = 420 + ((H(i * 1.7) * 1500 + vit * v) % 1500), x = 200 + 800 * H(i * 4.3) - (y - 420) * 0.12 + 26 * Math.sin(v * 1.1 + i); g.globalAlpha = 0.35 + 0.6 * H(i + 8); g.fillStyle = '#F6ECD2'; g.beginPath(); g.arc(x, y, 2 + 4 * H(i * 6.1), 0, 7); g.fill(); } g.globalAlpha = 1;
  g.restore(); voile(g, 0.7);
  titre(g, [['CLIENTS PERDUS :']], t, T.s2 + 0.12, 1e9, { fs: 124, y: 292 });
  const P = ST.pop(t, tn || T.s2 + 0.2, 1e9, { freq: 2.6, damp: 9, rot0: -0.25, tilt: -0.03 });
  if (P) { g.save(); g.translate(540, 520); g.rotate(P.rot); g.scale(P.s, P.s); g.font = '330px Bangers'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.fillStyle = INK; g.fillText(nb, 16, 18); g.lineWidth = 34; g.strokeStyle = INK; g.strokeText(nb, 0, 0); g.fillStyle = nb ? '#FF5A3C' : '#fff'; g.fillText(nb, 0, 0); g.restore(); }
  if (nb) impact(g, 540, 520, 170, 330, t, tn, 0.3, 14, GOLD);
}

// ================== fond rayonnant, plan 3 : les chantiers en grand ==================
function rayons(g, t, a, b, cx, cy) { g.fillStyle = a; g.fillRect(0, 0, 1080, 1920); g.fillStyle = b; for (let i = 0; i < 18; i++) { const q = i / 18 * 6.283 + t * 0.10; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 2400 * Math.cos(q), cy + 2400 * Math.sin(q)); g.lineTo(cx + 2400 * Math.cos(q + 0.175), cy + 2400 * Math.sin(q + 0.175)); g.fill(); } g.fillStyle = trame('rgba(8,40,26,.42)', 15, 4); g.beginPath(); g.moveTo(1080, 700); g.quadraticCurveTo(700, 1500, 0, 1920); g.lineTo(1080, 1920); g.fill(); }
function photo(g, im, x, y, w, h, z = 1, fx = 0.5) { const k = Math.max(w / im.width, h / im.height) * z, iw = im.width * k, ih = im.height * k; g.drawImage(im, x + (w - iw) * fx, y + (h - ih) / 2, iw, ih); }
const PF = [0.12, 0.08, 0.84], OUV = T.s3 + 0.42;
function plan3(g, t) {
  const v = t - T.s3; rayons(g, t, '#1E8A5A', '#2BA36D', 540, 1200);
  const e = E.spring(t, T.s3 + 0.08, 1.5, 6.5), w = 800, h = 1500, x = 140, y = lerp(2000, 650, e), z = 1 + 0.035 * clamp(v / 6);
  g.save(); g.translate(540, 1300); g.rotate(lerp(0.12, -0.018, clamp(e)) + 0.004 * v); g.scale(z, z); g.translate(-540, -1300);
  g.save(); g.globalAlpha = 0.45; g.fillStyle = INK; RR(g, x + 26, y + 34, w, h, 104); g.fill(); g.restore();
  RR(g, x, y, w, h, 104); g.fillStyle = '#232A38'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); RR(g, x + 11, y + 11, w - 22, h - 22, 94); g.lineWidth = 6; g.strokeStyle = '#7C879C'; g.stroke();
  const ex = x + 28, ey = y + 28, ew = w - 56, eh = h - 56; g.save(); RR(g, ex, ey, ew, eh, 80); g.clip(); g.fillStyle = '#fff'; g.fillRect(ex, ey, ew, eh);
  // la photo s'ouvre en carreaux, dès l'ouverture du site ; puis deux autres chantiers glissent
  const g1 = T.ouv + 0.12, g2 = Math.max(g1 + 1.15, T.s4 - 1.35), n = 4, m = 7, cw = ew / n, ch = eh / m;
  const gl = ease.io(prog(t, g1, g1 + 0.42)) + ease.io(prog(t, g2, g2 + 0.42));
  g.save(); g.beginPath(); for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const u = ease.out(prog(t, OUV + 0.05 * (i + k), OUV + 0.26 + 0.05 * (i + k))); if (u > 0) g.rect(ex + i * cw + cw / 2 * (1 - u) - 0.5, ey + k * ch + ch / 2 * (1 - u) - 0.5, cw * u + 1, ch * u + 1); } g.clip();
  A.photos.forEach((im, i) => { const dx = (i - gl) * ew; if (Math.abs(dx) < ew) { g.save(); g.beginPath(); g.rect(ex + dx, ey, ew, eh); g.clip(); photo(g, im, ex + dx, ey, ew, eh, 1.02 + 0.03 * v / 6, PF[i]); g.restore(); } });
  g.restore();
  RR(g, 540 - 90, ey + 22, 180, 50, 25); g.fillStyle = '#000'; g.fill();
  g.restore(); RR(g, ex, ey, ew, eh, 80); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.restore();
  impact(g, 540, 1200, 460, 760, t, OUV + 0.3, 0.4, 20); eclat(g, 190, 760, 110, t, OUV + 0.7); eclat(g, 900, 1180, 130, t, g1 + 0.35); eclat(g, 210, 1330, 120, t, g2 + 0.35);
  voile(g, 0.34); titre(g, [['1. TES CHANTIERS'], ['EN GRAND', 1]], t, T.s3 + 0.1, 1e9, { fs: 150 });
}

// ================== plan 4 : la ville dessinée par le carrelage ==================
const C4 = { s: 330, j: 18, x: 375, y: 1010 };
function carte(g, d) {   // d : dessin 0..1, part du nouveau carreau et gagne tout le mur
  const cx = 540, cy = 1175, R = d * 1500; if (d <= 0) return;
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
  const r = (p, l, c) => { g.lineCap = g.lineJoin = 'round'; g.lineWidth = l + 18; g.strokeStyle = INK; g.stroke(p); g.lineWidth = l; g.strokeStyle = c; g.stroke(p); };
  const riv = P2('M -80 1560 C 180 1430 260 1640 520 1560 S 860 1330 1180 1470'); r(riv, 74, '#57B7E8'); g.lineWidth = 8; g.strokeStyle = '#C8ECFB'; g.setLineDash([60, 90]); g.stroke(riv); g.setLineDash([]);
  const rues = ['M -60 900 C 260 880 380 1060 540 1175 S 900 1330 1160 1290', 'M 300 560 C 330 860 460 1040 540 1175 S 600 1560 560 2000', 'M 1160 760 C 900 800 700 980 540 1175 S 200 1380 -60 1330'].map(P2), pet = ['M 90 560 L 170 890 L 120 1330', 'M 860 600 L 800 880 L 930 1300 L 880 1900', 'M 170 1080 L 420 1040', 'M 640 1060 L 1160 1040', 'M 300 1310 L 360 1900'].map(P2);
  pet.forEach((p) => { g.lineCap = 'round'; g.lineWidth = 34; g.strokeStyle = INK; g.stroke(p); }); rues.forEach((p) => { g.lineWidth = 62; g.strokeStyle = INK; g.stroke(p); }); pet.forEach((p) => { g.lineWidth = 19; g.strokeStyle = '#FFF8E6'; g.stroke(p); }); rues.forEach((p) => { g.lineWidth = 44; g.strokeStyle = '#FFF8E6'; g.stroke(p); g.lineWidth = 5; g.strokeStyle = '#E2B63A'; g.setLineDash([26, 22]); g.stroke(p); g.setLineDash([]); });
  [[210, 960, 1], [980, 930, 0], [250, 1190, 0], [700, 890, 1], [960, 1180, 1], [440, 1420, 0], [760, 1420, 1], [90, 1440, 0]].forEach(([x, y, m], i) => { const e = E.ease.back(clamp((R - Math.hypot(x - cx, y - cy)) / 260)); if (e <= 0) return; g.save(); g.translate(x, y + 34); g.scale(e, e); if (m) { plein(g, P2('M -38 0 V -52 H 38 V 0 Z'), ['#F7E3B4', '#F2B8A0', '#DDE8F4'][i % 3], 8); plein(g, P2('M -52 -48 L 0 -98 L 52 -48 Z'), '#D9482B', 8); g.fillStyle = INK; g.fillRect(-10, -30, 20, 30); } else { plein(g, P2('M -7 0 V -30 H 7 V 0 Z'), '#8A5A2C', 7); g.beginPath(); g.arc(0, -56, 36, 0, 7); g.fillStyle = '#9FE07A'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); } g.restore(); });
  g.restore();
  if (d < 1) { g.beginPath(); g.arc(cx, cy, R, 0, 7); g.lineWidth = 26 * (1 - d); g.strokeStyle = 'rgba(255,253,242,.9)'; g.stroke(); }
}
function repere(g, t) {
  const t0 = T.pin, u = prog(t, t0 - 0.24, t0 + 0.04); if (u <= 0) return; const y = lerp(300, 1175, ease.in(u)), sq = t > t0 + 0.04 ? 1 - 0.28 * Math.exp(-(t - t0) * 9) * Math.cos((t - t0) * 24) : 1.12;
  for (let k = 0; k < 3; k++) { const q = ((t - t0 - 0.1 - k * 0.45) % 1.35) / 1.35; if (t > t0 + 0.1 + k * 0.45 && q > 0) { g.save(); g.translate(540, 1175); g.scale(1, 0.5); g.beginPath(); g.arc(0, 0, 60 + 330 * q, 0, 7); g.lineWidth = 20 * (1 - q); g.strokeStyle = `rgba(255,90,60,${1 - q})`; g.stroke(); g.restore(); } }
  g.save(); g.globalAlpha = 0.45 * u; g.fillStyle = INK; g.beginPath(); g.ellipse(556, 1186, 74 * u, 26 * u, 0, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(540, y); g.scale(1 / Math.sqrt(sq), sq); const p = P2('M 0 0 C -36 -74 -118 -128 -118 -222 A 118 118 0 0 1 118 -222 C 118 -128 36 -74 0 0 Z'); plein(g, p, '#FF5A3C', 0); dans(g, p, () => { g.fillStyle = trame('#A82A14', 12, 4); g.beginPath(); g.moveTo(130, -330); g.quadraticCurveTo(60, -90, -20, 10); g.lineTo(140, 10); g.fill(); }); plein(g, p, null, 13);
  g.beginPath(); g.arc(0, -222, 66, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); [[-34, -256], [3, -256], [-34, -219], [3, -219]].forEach(([a, b], i) => { RR(g, a, b, 31, 31, 5); g.fillStyle = i === 3 ? V.clair : V.base; g.fill(); g.lineWidth = 5; g.stroke(); }); g.restore();
  impact(g, 540, 1175, 130, 380, t, t0 + 0.04, 0.38, 18, GOLD);
}
function plan4(g, t) {
  const { s, j, x, y } = C4, tp = T.s4 + 0.62, [ax, ay] = secousse(t, tp, 16), [bx, by] = secousse(t, T.pin + 0.04, 18);
  g.save(); cam(g, SM(t, [[T.s4, 1.32], [tp, 1.24], [T.ville + 0.6, 1.0], [T.s5, 1.05]]), 540, SM(t, [[T.s4, 1150], [tp, 1130], [T.ville + 0.6, 960], [T.s5, 975]]), ax + bx, ay + by, SM(t, [[T.s4, 0.03], [T.ville + 0.6, 0], [T.s5, -0.008]]));
  g.drawImage(mur('m4', 1700, 2600, s, j, x + 300 - 3 * (s + j), y + 300 - 4 * (s + j), (a, b) => Math.abs(a - x - 300) < 9 && Math.abs(b - y - 300) < 9), -300, -300); lit(g, x, y, s, s);
  const u = ease.in(prog(t, T.s4 + 0.12, tp)), ha = 1 - u; g.save(); g.globalAlpha = 0.45; g.fillStyle = INK; RR(g, x + 10 - 30 * ha, y + 12 + 80 * ha, s, s, 14); g.fill(); g.restore();
  g.save(); g.translate(x + s / 2 - 90 * ha, y + s / 2 - 20 * ha); g.scale(1 + 0.2 * ha, 1 + 0.2 * ha); g.rotate(-0.08 * ha); carreau(g, -s / 2, -s / 2, s, s, 5); g.restore();
  g.save(); g.globalAlpha = 1; carte(g, ease.sine(prog(t, tp + 0.18, tp + 1.7))); g.restore();
  const r1 = ease.in(prog(t, tp + 0.14, tp + 0.52)); if (r1 < 1) { g.save(); g.translate(x + s / 2 - 90 * ha - 620 * r1, y + s / 2 - 20 * ha + 700 * r1); g.rotate(-0.08 * ha - 0.15 * r1); const k = (s / A.plat.carreau) * (1 + 0.2 * ha + 0.1 * r1); sprite(g, A.plat, A.plat.ax, A.plat.ay, k, 40 + 70 * ha, 50 + 90 * ha, 0.4); g.restore(); }
  impact(g, x + s / 2, y + s / 2, 210, 380, t, tp, 0.34, 16);
  // les joints restent visibles sous la carte : c'est bien du carrelage
  if (t > tp + 0.2) { g.save(); g.globalAlpha = 0.22; g.strokeStyle = INK; g.lineWidth = 9; for (let k = -2; k < 5; k++) { g.beginPath(); g.moveTo(x - j / 2 + k * (s + j), -100); g.lineTo(x - j / 2 + k * (s + j), 2200); g.stroke(); g.beginPath(); g.moveTo(-200, y - j / 2 + (k - 1) * (s + j)); g.lineTo(1300, y - j / 2 + (k - 1) * (s + j)); g.stroke(); } g.restore(); }
  repere(g, t); g.restore();
  voile(g, 0.5); titre(g, [['2. TON MÉTIER,'], ['TA VILLE', 1]], t, T.s4 + 0.1, 1e9, { fs: 156 });
}

// ================== plan 5 : un seul bouton, puis ton téléphone sonne ==================
function combine(g, s, c = '#fff') { g.save(); g.scale(s, s); g.fillStyle = c; g.fill(P2('M -30 -38 C -36 -40 -46 -30 -46 -20 C -44 18 -14 46 22 47 C 32 46 41 37 39 30 L 20 17 C 15 15 11 20 7 24 C -8 18 -18 7 -24 -7 C -20 -11 -14 -15 -16 -20 Z')); g.restore(); }
function plan5(g, t) {
  if (t < T.coupe) {
    const v = t - T.s5, ta = T.bouton + 0.10, ap = prog(t, ta - 0.09, ta) * (1 - prog(t, ta + 0.14, ta + 0.32)), [sx, sy] = secousse(t, ta, 20);
    g.save(); cam(g, SM(t, [[T.s5, 1.0], [ta, 1.07], [T.coupe, 1.14]]), 540, 1080, sx, sy, -0.02); photo(g, A.photos[0], -100, -260, 1280, 1080, 1, 0.5); g.fillStyle = '#F6F7F9'; g.fillRect(-200, 780, 1500, 1700); g.fillStyle = INK; g.fillRect(-200, 774, 1500, 12);
    g.fillStyle = trame('#D5DBE3', 16, 3.6); g.fillRect(-200, 786, 1500, 1700);
    const bx = 90, by = 960, bw = 900, bh = 470, f = 26 * ap; g.fillStyle = INK; RR(g, bx + 6, by + 34, bw, bh, 120); g.fill(); g.fillStyle = '#0C6B3D'; RR(g, bx, by + 30, bw, bh, 120); g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke();
    const p = new Path2D(); p.roundRect(bx, by + f, bw, bh, 120); plein(g, p, ap > 0.5 ? '#1FA864' : '#26C274', 0); dans(g, p, () => { g.fillStyle = trame('#0F7F49', 15, 4.6); g.beginPath(); g.moveTo(bx + bw, by + 60); g.quadraticCurveTo(bx + bw * 0.6, by + bh, bx + bw * 0.1, by + bh + 30); g.lineTo(bx + bw, by + bh + 30); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; RR(g, bx + 70, by + f + 26, bw - 140, 30, 15); g.fill(); const u = prog(t, ta, ta + 0.5); if (u > 0 && u < 1) { g.fillStyle = `rgba(255,255,255,${0.5 * (1 - u)})`; g.beginPath(); g.arc(700, 1190, 800 * u, 0, 7); g.fill(); } }); plein(g, p, null, 13);
    g.save(); g.translate(270, by + bh / 2 + f); combine(g, 2.0); g.restore(); g.font = `800 150px ${BDK.TITLE}`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText('Appeler', 380, by + bh / 2 + f + 6);
    impact(g, 600, 1200, 480, 700, t, ta, 0.36, 20, GOLD);
    const en = ease.out(prog(t, T.s5 + 0.35, ta - 0.12)), re = ease.in(prog(t, ta + 0.3, ta + 0.75)); g.save(); g.translate(lerp(1250, 745, en) + 30 * re, lerp(1800, 1300, en) + f + 60 * re); g.rotate(0.02); sprite(g, A.pouce, 345, 300, 1.02 - 0.05 * ap, 44 - 28 * ap, 74 - 46 * ap, 0.36); g.restore();
    g.restore();
  } else {
    const ts = T.coupe + 0.12, v = t - ts, on = v > 0, salve = on ? clamp(Math.sin(Math.min(v % 1.1, 0.78) / 0.78 * Math.PI) * 3) : 0, dx = 9 * salve * Math.sin(t * 178), dr = 0.012 * salve * Math.sin(t * 151);
    g.save(); cam(g, SM(t, [[T.coupe, 1.13], [T.coupe + 0.5, 1.02], [T.s6, 1.10]]), 540, 1040, ...secousse(t, ts, 22, 0.4), -0.02); sol(g); outils(g);
    const no = on ? 0.5 * Math.exp(-v * 5) : 0.5; g.fillStyle = `rgba(9,18,30,${no})`; g.fillRect(-600, -600, 2400, 3200);
    if (on) { g.save(); g.globalCompositeOperation = 'screen'; const l = g.createRadialGradient(TEL.x, TEL.y, 200, TEL.x, TEL.y, 1050); l.addColorStop(0, `rgba(130,255,190,${0.6 + 0.2 * salve})`); l.addColorStop(1, 'rgba(130,255,190,0)'); g.fillStyle = l; g.fillRect(-600, -600, 2400, 3200); g.restore(); }
    g.save(); g.translate(TEL.x + dx, TEL.y); g.rotate(TEL.r + dr);
    if (on) [-1, 1].forEach((c) => { for (let k = 0; k < 3; k++) { const a = clamp(salve * 1.4 - k * 0.25); if (a <= 0) continue; g.globalAlpha = a; [[30, INK], [15, GOLD]].forEach(([l, q]) => { g.lineWidth = l; g.lineCap = 'round'; g.strokeStyle = q; g.beginPath(); const R = 330 + 62 * k; g.arc(c * -30, 0, R, c > 0 ? -0.36 : Math.PI - 0.36, c > 0 ? 0.36 : Math.PI + 0.36); g.stroke(); }); } g.globalAlpha = 1; });
    telephone(g, t, () => {
      if (!on) return; const b = clamp(v / 0.08), gr = g.createLinearGradient(0, -480, 0, 480); gr.addColorStop(0, '#1F9A64'); gr.addColorStop(1, '#0B3B29'); g.globalAlpha = b; g.fillStyle = gr; g.fillRect(-240, -490, 480, 980); g.fillStyle = trame('rgba(6,40,26,.5)', 14, 3.6); g.fillRect(-240, 60, 480, 440);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#D6F7E5'; g.font = `700 42px ${BDK.TITLE}`; g.fillText('Appel entrant', 0, -345); g.fillStyle = '#fff'; g.font = `800 124px ${BDK.TITLE}`; g.fillText('Inès', 0, -240);
      const q = 1 + 0.05 * salve; g.save(); g.translate(0, -10); g.scale(q, q); g.beginPath(); g.arc(0, 0, 122, 0, 7); g.fillStyle = '#F7B24A'; g.fill(); g.save(); g.clip(); visage(g); g.restore(); g.lineWidth = 10; g.strokeStyle = INK; g.beginPath(); g.arc(0, 0, 122, 0, 7); g.stroke(); g.restore();
      [[-108, '#E5402F', 2.36], [108, '#2FD07E', 0]].forEach(([x, c, r]) => { g.save(); g.translate(x, 330 - (r ? 0 : 16 * salve)); g.beginPath(); g.arc(0, 0, 74, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.rotate(r); combine(g, 0.78); g.restore(); }); g.globalAlpha = 1;
    });
    if (on) poussiere(g, 1, t, v); else poussiere(g, 1, t); g.restore();
    impact(g, TEL.x, TEL.y, 430, 820, t, ts, 0.45, 22); g.restore();
    if (on) { BDK.sfx(g, 'BZZZ', 200, 850, t, ts + 0.15, { damp: 10, fs: 150, rot: -0.22 }); BDK.sfx(g, 'BZZZ', 890, 1610, t, ts + 0.42, { damp: 10, fs: 140, rot: 0.14 }); }
  }
  voile(g, 0.5); titre(g, [['3. UN BOUTON :'], ['APPELER', 2]], t, T.s5 + 0.1, 1e9, { fs: 160 });
}
function visage(g) {   // Inès, en pastille
  const L = 8; plein(g, P2('M -96 130 C -104 -30 -84 -104 0 -106 C 84 -104 104 -30 96 130 Z'), '#241A16', L); plein(g, P2('M -90 150 C -84 84 -30 74 0 74 C 30 74 84 84 90 150 Z'), '#E27B4A', L); plein(g, P2('M -20 40 H 20 V 84 Q 0 98 -20 84 Z'), '#C98A62', L);
  plein(g, P2('M -60 -30 C -60 -78 60 -78 60 -30 C 62 24 34 62 0 62 C -34 62 -62 24 -60 -30 Z'), '#E0A67E', L); plein(g, P2('M -64 -14 C -58 -60 -20 -52 14 -74 C 30 -50 58 -48 64 -14 C 74 -84 40 -98 0 -98 C -44 -98 -74 -84 -64 -14 Z'), '#241A16', 5);
  g.fillStyle = INK; [-24, 24].forEach((x) => { g.beginPath(); g.ellipse(x, -4, 7, 10, 0, 0, 7); g.fill(); }); g.fillStyle = '#fff'; [-22, 26].forEach((x) => { g.beginPath(); g.arc(x, -8, 2.6, 0, 7); g.fill(); }); g.fillStyle = 'rgba(219,110,90,.5)'; [-38, 38].forEach((x) => { g.beginPath(); g.arc(x, 16, 10, 0, 7); g.fill(); }); const b = P2('M -20 24 Q 0 32 20 24 Q 14 46 0 46 Q -14 46 -20 24 Z'); plein(g, b, '#fff', 5);
}

// ================== plan 6 : le castor pose le dernier carreau ==================
const C6 = { s: 262, j: 18, x: 119, y: 790, w: 842, h: 262 };   // le dernier carreau occupe trois cases
async function plan6(g, t) {
  const { s, j, x, y, w, h } = C6, tp = T.maquette + 0.02, u = ease.in(prog(t, tp - 0.3, tp)), ha = 1 - u, v = t - T.s6, [sx, sy] = secousse(t, tp, 20);
  g.save(); cam(g, SM(t, [[T.s6, 1.10], [tp, 1.03], [T.END, 1.0]]), 540, 980, sx, sy);
  g.drawImage(mur('m6', 1500, 2400, s, j, x + 200 - (s + j), y + 200 - 4 * (s + j) + 0, (a, b) => Math.abs(b - y - 200) < 9 && a > x + 190 && a < x + 200 + w - 9), -200, -200); lit(g, x, y, w, h);
  const acc = (tt) => 1 - ease.in(prog(tt, tp - 0.26, tp)), por = (tt) => lerp(520, 150, ease.out(prog(tt, T.s6 - 0.2, tp - 0.42))) + 26 * Math.sin(prog(tt, tp - 0.42, tp - 0.26) * Math.PI), dy = t < tp ? por(t) * acc(t) : 0;
  const gas = (tt) => { const q = tt - tp, ap = q > 0, r = ap ? E.ease.io(prog(tt, tp + 0.5, tp + 0.85)) : 0, bat = Math.sin((tt - tp) * 9) * 10 * (r > 0.9 ? 1 : 0); const lid = [T.s6 + 0.9, tp + 1.3, tp + 3.1].some((b) => Math.abs(tt - b) < 0.07) ? 0.08 : 1;
    return Gaspard({ x: 540, y: 1838 + (ap ? 34 * ease.io(prog(tt, tp + 0.05, tp + 0.3)) : por(tt) * acc(tt)), s: 1.18, squash: ap ? 1 + 0.10 * Math.exp(-q * 7) * Math.cos(q * 22) : 1.0, bob: Math.sin(tt * 2.6) * 2, tail: 14 + Math.sin(tt * 7) * 9, head: { turn: 0.1, rot: (ap ? -2 : 4) + r * 3 },
      face: { mouth: ap ? 'smile' : 'open', mouthOpen: 0.4, lidL: lid, lidR: lid, px: 0, py: ap ? 0 : -0.3, browL: { dy: -8, rot: 2 }, browR: { dy: -9, rot: 3 } },
      armL: { sh: lerp(158, 112, r) + bat * 0.2, el: lerp(10, 34, r), hand: 'open', front: true }, armR: { sh: lerp(158, 152, r), el: lerp(10, -4 + bat * 0.6, r), hand: r > 0.5 ? 'point' : 'open', front: true } }); };
  const spr = await E.blurredSprite(gas, t, 1, 0, Gaspard.defs);
  g.save(); g.globalAlpha = 0.45; g.fillStyle = INK; RR(g, x + 10 + 40 * ha, y + 12 + dy + 50 * ha, w, h, 16); g.fill(); g.restore();
  g.save(); g.translate(x + w / 2, y + h / 2 + dy); g.scale(1 + 0.03 * ha, 1 + 0.03 * ha); g.rotate(0.03 * ha); carreau(g, -w / 2, -h / 2, w, h, 5, { c: { clair: '#FFF3C4', base: '#F4CF57', ombre: '#C1902B' }, lw: 13, r: 18 }); g.font = '232px Bangers'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 30; g.strokeStyle = INK; g.fillStyle = INK; g.fillText('MAQUETTE', 8, 20); g.strokeText('MAQUETTE', 0, 10); g.fillStyle = '#fff'; g.fillText('MAQUETTE', 0, 10);
  const li = prog(t, tp + 0.5, tp + 1.1) || 0, l2 = prog(t, T.gratuit, T.gratuit + 0.6); [li, l2].forEach((q) => { if (q <= 0 || q >= 1) return; g.save(); RR(g, -w / 2, -h / 2, w, h, 18); g.clip(); g.globalAlpha = 0.55; g.fillStyle = '#fff'; const a = lerp(-700, 700, q); g.beginPath(); g.moveTo(a, -h); g.lineTo(a + 90, -h); g.lineTo(a - 60, h); g.lineTo(a - 150, h); g.fill(); g.restore(); }); g.restore();
  g.drawImage(spr, 0, 0); { const Q = ST.pop(t, T.dessine - 0.02, 1e9, { freq: 2.6, damp: 9, rot0: -0.2, tilt: -0.05 }); if (Q) { g.save(); g.translate(262, y - 12); g.rotate(Q.rot); g.scale(Q.s, Q.s); g.font = `800 66px ${BDK.TITLE}`; const lw = g.measureText('Commente').width + 60; g.fillStyle = INK; RR(g, -lw / 2 + 7, -50 + 9, lw, 100, 24); g.fill(); g.fillStyle = '#fff'; RR(g, -lw / 2, -50, lw, 100, 24); g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Commente', 0, 4); g.restore(); } }
  impact(g, 540, y + h / 2, 440, 760, t, tp, 0.42, 24, '#fff'); [[120, 800, 0.2], [960, 1090, 0.35], [900, 790, 0.55], [150, 1110, 0.75]].forEach(([a, b, d], i) => eclat(g, a, b, 120, t, tp + d + (i > 1 ? 0.4 : 0)));
  g.restore(); voile(g, 0.5);
  titre(g, [['Commente'], ['MAQUETTE', 1]], t, T.commente - 0.1, T.dessine - 0.12, { fs: 172 });
  titre(g, [["Ta page d'accueil"], ['GRATUITE', 1]], t, T.dessine - 0.08, 1e9, { fs: 172 });
}

// ---------------- montage : passages en carreaux qui se retournent ----------------
const PLANS = [[T.s1, plan1], [T.s2, plan2], [T.s3, plan3], [T.s4, plan4], [T.s5, plan5], [T.s6, plan6]], DT = 0.42;
const tampons = [E.canvas(), E.canvas()];
async function dessine(k, i, t) { const g = tampons[k].getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, 1080, 1920); g.save(); await PLANS[i][1](g, t); g.restore(); return tampons[k]; }
window.renderFrame = async function (t) {
  let i = 0; while (i + 1 < PLANS.length && t >= PLANS[i + 1][0] - DT / 2) i++;
  const t0 = PLANS[i][0]; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1;
  if (i && t < t0 + DT / 2) {
    const a = await dessine(0, i - 1, Math.min(t, t0 + 0.2)), b = await dessine(1, i, Math.max(t, t0 - 0.2)), u = (t - t0 + DT / 2) / DT, n = 4, m = 7, w = 270, h = 1920 / 7; X.fillStyle = JOINT; X.fillRect(0, 0, 1080, 1920);
    for (let c = 0; c < n; c++) for (let r = 0; r < m; r++) { const o = (i % 2 ? c + r : n - 1 - c + r) / (n + m - 2), q = clamp((u - o * 0.55) / 0.45), k = Math.abs(Math.cos(q * Math.PI)), src = q < 0.5 ? a : b; if (k < 0.02) continue; X.drawImage(src, c * w, r * h, w, h, c * w + w * (1 - k) / 2, r * h, w * k, h); if (k < 0.995) { X.lineWidth = 9; X.strokeStyle = INK; X.strokeRect(c * w + w * (1 - k) / 2, r * h, w * k, h); X.fillStyle = `rgba(14,13,11,${0.35 * (1 - k)})`; X.fillRect(c * w + w * (1 - k) / 2, r * h, w * k, h); } }
  } else X.drawImage(await dessine(0, i, t), 0, 0);
  E.drawGrain(X, A.grain, t, 0.05);
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = (async () => {
  for (const f of ['800 40px "Bricolage"', '700 40px "Bricolage"', '100px Bangers']) await document.fonts.load(f);
  const im = (f) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error(f)); i.src = f; });
  A.p1 = await Promise.all(Array.from({ length: 76 }, (_, i) => im(`plan1/${String(i).padStart(3, '0')}.jpg`))); A.pouce = await im('mains/pouce.png'); A.plat = Object.assign(await im('mains/plat.png'), PLAT);
  A.grain = E.grain(); A.photos = await Promise.all(['deux', 'hero', 'trois'].map((n) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = `photos/${n}.jpg`; })));
  return true;
})();

// ---------------- vignette : même univers, titre de la vidéo ----------------
window.vignette = async function () {
  const g = X, t = T.s3 - 0.3; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.save(); cam(g, 1.12, 540, 960, 0, 0, -0.05); sol(g); outils(g);
  g.save(); g.translate(400, 1330); g.rotate(-0.16); telephone(g, t, () => { g.fillStyle = 'rgba(150,175,205,.13)'; g.beginPath(); g.moveTo(40, -500); g.lineTo(200, -500); g.lineTo(-90, 520); g.lineTo(-250, 520); g.fill(); }); poussiere(g, 1, t); g.restore();
  g.fillStyle = 'rgba(9,18,30,.34)'; g.fillRect(-600, -600, 2400, 3200); g.save(); g.globalCompositeOperation = 'screen'; const ra = g.createLinearGradient(900, 500, 300, 1500); ra.addColorStop(0, 'rgba(255,226,150,.42)'); ra.addColorStop(1, 'rgba(255,226,150,.05)'); g.fillStyle = ra; g.beginPath(); g.moveTo(760, 300); g.lineTo(1300, 300); g.lineTo(760, 1900); g.lineTo(60, 1900); g.fill(); g.restore(); g.restore();
  const gas = Gaspard({ x: 752, y: 1800, s: 1.06, lean: -3, tail: 18, head: { turn: -0.25, rot: -8 }, face: { mouth: 'frown', px: -0.6, py: 0.3, browL: { dy: -6, rot: -14 }, browR: { dy: -6, rot: 14 } }, armL: { sh: 62, el: 30, hand: 'open', front: true }, armR: { sh: 60, el: 34, hand: 'open', front: true } });
  g.drawImage(await E.svgImage(gas, undefined, 1080, 1920, Gaspard.defs), 0, 0); voile(g, 0.6);
  titre(g, [['LE CARRELEUR'], ['QUE PERSONNE', 1], ['NE TROUVE']], 10, 0, 1e9, { fs: 150, y: 500 }); E.drawGrain(g, A.grain, 1, 0.05);
  return out.toDataURL('image/jpeg', 0.94);
};
