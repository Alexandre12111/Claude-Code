// Aurea Media, épisode 5 : « Je transforme le site d'un plombier en 30 secondes ». Un seul plan-séquence sur le bureau.
// Au fond : le vieux site de Marc, imprimé sur une carte-téléphone (numéro dans une image, illisible, aucune photo).
// Devant : une carte-téléphone vierge que Gaspard (castor d'Aurea Media, en voxels) remplit bloc par bloc : métier, photos, bouton.
// À la fin, le bouton envoie un appel à Marc, qui saute de joie, et une carte « Écris SITE en commentaire » tombe sur le bureau.
import * as THREE from 'three';
import { card, pill, rbox } from './world.js';
import { makeMonster } from './voxel.js';
import * as K from './cards.js';
import { clamp, lerp, seg, ss, eo, ei, eio, back, hash, V, arc, pop, beatBounce, squash, hops } from './anim.js';
import { VO, DUR as VDUR } from './vo.js';

export const DUR = VDUR;
export const END = { credit: VDUR + 10 };   // pas de signature : la carte de fin est un objet du bureau
export { VO };
const C = K.COL, TOP = .005, PH = .009, YAX = V(0, 1, 0);
export const GLYPHS = "ÀÂÇÉÈÊËÎÏÔÙÛÜàâçéèêëîïôùûü?'…·";

// ── horloge : début de réplique, et début du mot k (mots calés par Whisper quand ils existent) ──
const v = i => VO[i].t0, e = i => VO[i].t1;
const w = (i, k) => (VO[i].w && VO[i].w[k] !== undefined) ? VO[i].w[k] : VO[i].t0 + k * .3;
export const T = {
  marcPop: .35, tent: .2, num: w(1, 2) - .1, numX: w(1, 6), blur: w(2, 2) - .1, zoom: w(2, 4), noImg: w(3, 3),
  gasPop: w(4, 1), hdr: w(4, 5) - .05, photos: [w(5, 2), w(5, 3) + .1, w(5, 5)], btn: w(6, 4) - .05, btnSlam: w(6, 6),
  send: w(7, 1), fly: [w(7, 2), w(7, 2) + .7], ring: w(7, 2) + .75, marcJoy: w(7, 8), finale: e(7) + .35,
};
T.endCard = T.finale + .55;

// ── le bureau ──
export const MAT = [1.8, 2.4];
export const CARDS = {
  old: { c: V(-.22, 0, -.5), w: .34, h: .62, yaw: .07 },
  neu: { c: V(.22, 0, .42), w: .34, h: .62, yaw: -.07 },
};
export const at = (n, u, vv, y = TOP) => { const d = CARDS[n]; return V(u / 1000 - d.w / 2, y, vv / 1000 - d.h / 2).applyAxisAngle(YAX, d.yaw).add(d.c); };

// ── pixel art : Gaspard (castor, casque jaune), Marc (plombier, casquette bleue), la cloche d'appel ──
const GASPARD = [
  '....YYYYYYYY....', '...YYYYYYYYYY...', '..YYYYYAAYYYYY..', '..YYYYYYYYYYYY..', '.HHHHHHHHHHHHHH.', '..BBBBBBBBBBBB..',
  '..BBKKBBBBKKBB..', '..BBKKBBBBKKBB..', '..BBBBBNNBBBBB..', '..BTTTTTTTTTTB..', '..BTTTWWWWTTTB..', '...BTTWWWWTTB...',
  '....BBBBBBBB....', '...BBBBBBBBBB...', '..BBBBTTTTBBBB..', '..BBBBTTTTBBBB..', '...BB......BB...'];
const GPAL = { Y: '#f2c14e', A: '#20252b', H: '#d9a62e', B: '#8a5a36', K: '#0d0d0d', N: '#3a2416', T: '#d8b48a', W: '#fbfbf6' };
const MARC = [
  '...CCCCCCCC.....', '..CCCCCCCCCC....', '..CCCCCCCCCCCC..', '..SSSSSSSSSS....', '..SSKKSSSKKS....', '..SSKKSSSKKS....',
  '..SSSSSSSSSS....', '..SMMMMMMMMS....', '...SSSSSSSS.....', '..OOOOOOOOOO....', '.SOOOJJJJOOOS...', '.SOOOJJJJOOOS...',
  '..JJJJJJJJJJ....', '..JJJJJJJJJJ....', '..JJJ....JJJ....', '..DDD....DDD....'];
const MPAL = { C: '#2f6fb0', S: '#f0c49c', K: '#0d0d0d', M: '#6b4226', O: '#e0a63a', J: '#2f5f99', D: '#3a3f47' };
const BELL = ['....y....', '...YYY...', '..YYYYY..', '..YYYYY..', '.YYYYYYY.', '.YYYYYYY.', 'YYYYYYYYY', '....D....'];
const CROSS = ['R...R', '.R.R.', '..R..', '.R.R.', 'R...R'];
const toArt = (rows, pal) => { const cells = []; rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') cells.push([i, j, pal[ch]]); })); return { w: rows[0].length, h: rows.length, cells }; };

// ── photos de chantiers (Unsplash, voir CREDITS), chargées avant la construction ──
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const IMG = await Promise.all(['img/plomb-1.webp', 'img/plomb-2.webp', 'img/plomb-3.webp', 'img/plomb-hero.webp'].map(loadImg));
const cover = (c, im, x, y, w2, h2, r = 10) => { if (!im) { c.fillStyle = '#cfd6de'; K.rr(c, x, y, w2, h2, r); c.fill(); return; }
  const s = Math.max(w2 / im.width, h2 / im.height), sw = w2 / s, sh = h2 / s; c.save(); K.rr(c, x, y, w2, h2, r); c.clip();
  c.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w2, h2); c.restore(); };

// ── cadre de téléphone commun (340 × 620 px, le haut de l'écran vers le fond) ──
function frame(c, light = true) {
  const W2 = 340, H2 = 620; c.clearRect(0, 0, W2, H2);
  c.fillStyle = C.ink; K.rr(c, 0, 0, W2, H2, 40); c.fill();
  c.fillStyle = light ? '#fbfbf9' : '#f3f1ea'; K.rr(c, 12, 12, W2 - 24, H2 - 24, 30); c.fill();
  c.fillStyle = C.ink; K.rr(c, W2 / 2 - 40, 22, 80, 16, 8); c.fill();
  K.txt(c, '9:41', 34, 32, { size: 17, wt: 600 });
  for (let i = 0; i < 4; i++) { c.fillStyle = C.ink; c.fillRect(244 + i * 7, 38 - (i + 1) * 4, 5, (i + 1) * 4); }
  c.strokeStyle = C.ink; c.lineWidth = 2; K.rr(c, 278, 26, 26, 13, 3); c.stroke(); c.fillStyle = C.ink; c.fillRect(281, 29, 18, 7);
}

// le vieux site : une page d'ordinateur réduite dans le téléphone, texte minuscule, numéro dans une image, aucune photo
function drawOld(c, st) {
  frame(c, false);
  const x0 = 24, y0 = 56, w2 = 292;
  c.fillStyle = C.old; c.fillRect(x0, y0, w2, 26);
  K.txt(c, 'MARC PLOMBERIE SARL', x0 + 6, y0 + 13, { size: 8, wt: 600, col: '#fff' });
  for (let i = 0; i < 6; i++) K.txt(c, ['ACCUEIL', 'SOCIETE', 'SERVICES', 'TARIFS', 'LIENS', 'CONTACT'][i], x0 + 120 + i * 29, y0 + 13, { size: 5, wt: 500, col: '#e6ecf5' });
  K.txt(c, 'Bienvenue sur notre site internet !!', x0 + 8, y0 + 48, { size: 9, wt: 700, col: '#3b4a66' });
  const lines = (y, n, wmax = 270) => { for (let i = 0; i < n; i++) { c.fillStyle = '#b9c0cb'; c.fillRect(x0 + 8, y + i * 9, wmax - (i % 3) * 30, 3); } };
  lines(y0 + 62, 9); lines(y0 + 160, 7, 160); lines(y0 + 240, 8);
  // cadres d'images vides (« image introuvable »)
  for (let i = 0; i < 2; i++) { const x = x0 + 190 + i * 0, y = y0 + 158 + i * 0; if (i) break; c.fillStyle = '#dfe3e8'; c.fillRect(x, y, 92, 64); c.strokeStyle = '#a9b1bd'; c.lineWidth = 1.5; c.strokeRect(x, y, 92, 64);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 92, y + 64); c.moveTo(x + 92, y); c.lineTo(x, y + 64); c.stroke(); }
  for (let i = 0; i < 3; i++) { const x = x0 + 8 + i * 96, y = y0 + 330; c.fillStyle = '#e4e7ec'; c.fillRect(x, y, 86, 58); c.strokeStyle = '#b3bac5'; c.lineWidth = 1.5; c.strokeRect(x, y, 86, 58); }
  lines(y0 + 400, 6);
  // pied de page : le numéro, une image floue et pixellisée
  c.fillStyle = '#5b6b86'; c.fillRect(x0, y0 + 470, w2, 52);
  c.save(); c.filter = st.blur ? 'blur(1.6px)' : 'blur(.7px)'; c.fillStyle = '#e9edf3'; c.fillRect(x0 + 70, y0 + 482, 150, 26);
  K.txt(c, 'Tél : 01 46 XX XX XX', x0 + 78, y0 + 495, { size: 11, wt: 600, col: '#4a5568' }); c.restore();
  if (st.num) { c.save(); c.setLineDash([7, 5]); c.strokeStyle = C.red; c.lineWidth = 4; K.rr(c, x0 + 60, y0 + 474, 170, 42, 8); c.stroke(); c.restore(); }
  if (st.noImg) for (let i = 0; i < 3; i++) K.cross(c, x0 + 51 + i * 96, y0 + 359, 30, C.red, 6);
  if (st.blur) { c.fillStyle = 'rgba(251,251,249,.35)'; c.fillRect(12, 12, 316, 596); }
}

// le nouveau site : vierge (pointillés), puis métier, photos et bouton apparaissent dans l'ordre
function drawNew(c, st) {
  frame(c, true);
  const dash = (x, y, w2, h2) => { c.save(); c.setLineDash([9, 7]); c.strokeStyle = '#c3c9d1'; c.lineWidth = 2.5; K.rr(c, x, y, w2, h2, 14); c.stroke(); c.restore(); };
  if (st.hdr) {
    cover(c, IMG[3], 24, 56, 292, 150, 16);
    const g = c.createLinearGradient(0, 120, 0, 206); g.addColorStop(0, 'rgba(20,24,30,0)'); g.addColorStop(1, 'rgba(20,24,30,.78)'); c.fillStyle = g; K.rr(c, 24, 56, 292, 150, 16); c.fill();
    K.txt(c, 'PLOMBIER', 40, 156, { size: 30, wt: 800, font: K.SANS, col: '#fff' });
    K.txt(c, 'Dépannage 7j/7 · Clamart', 40, 186, { size: 16, wt: 700, font: K.SANS, col: '#f4e3b5' });
    K.txt(c, 'Marc Plomberie', 24, 230, { size: 22, wt: 800, font: K.SANS });
    K.txt(c, '★★★★★  4,9 · 48 avis', 24, 258, { size: 15, wt: 700, font: K.SANS, col: C.accent });
  } else dash(24, 56, 292, 210);
  if (st.ph) { K.txt(c, 'NOS CHANTIERS', 24, 296, { size: 13, wt: 600, col: C.mute, ls: 2 });
    for (let i = 0; i < 3; i++) if (st.ph > i) cover(c, IMG[i], 24 + i * 100, 312, 92, 120, 12); else dash(24 + i * 100, 312, 92, 120); }
  else dash(24, 286, 292, 146);
  if (st.btn) { c.fillStyle = C.accent; K.rr(c, 24, 520, 292, 64, 32); c.fill(); K.txt(c, 'Appeler Marc', 170, 553, { size: 24, wt: 800, font: K.SANS, col: '#fff', align: 'center' }); }
  else dash(24, 520, 292, 64);
  if (st.lines) { for (let i = 0; i < 4; i++) { c.fillStyle = '#d5dae1'; c.fillRect(24, 452 + i * 14, 270 - (i % 2) * 70, 5); } }
}

export function build(ctx) {
  const { world, ev } = ctx, scene = world.scene;
  ctx.fx = { flash: 0 };
  const mat = (col, r = .5, extra = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: r, ...extra });

  // cartes (canevas à 3,4× : le texte reste net en gros plan)
  const cv = {}, cd = {}, state = {};
  const mk = (n, draw, init) => { const d = CARDS[n], [cnv, x] = K.canvas(d.w * 1000, d.h * 1000, 3.4); cv[n] = x; draw(x, init); state[n] = JSON.stringify(init); const g = card(world, cnv, d.w, d.h, PH); g.position.copy(d.c); g.rotation.y = d.yaw; scene.add(g); cd[n] = g; };
  const re = (n, draw, st) => { const k = JSON.stringify(st); if (k === state[n]) return; state[n] = k; draw(cv[n], st); cd[n].userData.redraw(); };
  mk('old', drawOld, {}); mk('neu', drawNew, {});

  // carte-titre (chevalet) près du vieux site
  const tent = new THREE.Group(); scene.add(tent);
  const TENT = { w: .2, h: .07, lean: .2 };
  { const [c2, x] = K.canvas(640, 224, 1); x.fillStyle = C.card; x.fillRect(0, 0, 640, 224); K.grain(x, 640, 224, 9, 3000); x.fillStyle = C.accent; x.fillRect(0, 0, 16, 224);
    K.txt(x, 'LE SITE DE MARC', 52, 82, { size: 64, wt: 800, font: K.SANS }); K.txt(x, 'PLOMBIER · 30 SECONDES', 56, 166, { size: 34, wt: 600, col: C.accent, ls: 6 });
    const face = new THREE.MeshStandardMaterial({ map: world.tex(c2), roughness: .8 }), plain = mat(C.card, .85);
    const f = new THREE.Mesh(new THREE.BoxGeometry(TENT.w, TENT.h, .0012), [plain, plain, plain, plain, face, plain]), b = new THREE.Mesh(new THREE.BoxGeometry(TENT.w, TENT.h, .0012), plain);
    const dz = Math.sin(TENT.lean) * TENT.h / 2, hy = Math.cos(TENT.lean) * TENT.h / 2;
    f.position.set(0, hy, dz); f.rotation.x = -TENT.lean; b.position.set(0, hy, -dz); b.rotation.x = TENT.lean; f.castShadow = b.castShadow = f.receiveShadow = true; tent.add(f, b);
    tent.position.set(-.2, 0, -.1); tent.rotation.y = .05; }

  // carte de fin, posée sur le bureau en avant à gauche
  const endCard = new THREE.Group(); scene.add(endCard);
  { const [c2, x] = K.canvas(800, 440, 1); x.fillStyle = C.card; K.rr(x, 0, 0, 800, 440, 26); x.fill(); K.grain(x, 800, 440, 4, 6000); x.fillStyle = C.accent; x.fillRect(0, 0, 800, 18);
    K.txt(x, 'Tu veux le même ?', 400, 150, { size: 72, wt: 800, font: K.SANS, align: 'center' });
    K.txt(x, 'Écris', 214, 290, { size: 56, wt: 700, font: K.SANS, col: C.mute, align: 'center' });
    x.fillStyle = C.accent; K.rr(x, 290, 246, 210, 92, 24); x.fill(); K.txt(x, 'SITE', 395, 293, { size: 60, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
    K.txt(x, 'en commentaire', 400, 386, { size: 44, wt: 700, font: K.SANS, col: C.mute, align: 'center' });
    const g = card(world, c2, .44, .242, .007); endCard.add(g); endCard.position.set(-.27, 0, .36); endCard.rotation.y = .06; endCard.visible = false; }

  // objets du bureau (avant-plans et arrière-plans) : stylo, bloc-notes, tasse, clé à molette
  {
    const pen = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(.0065, .0065, .15, 20), mat('#2a3042', .35)); body.rotation.z = Math.PI / 2; pen.add(body);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.0065, .02, 20), mat('#c9ccd4', .3, { metalness: .6 })); tip.rotation.z = -Math.PI / 2; tip.position.x = .085; pen.add(tip);
    pen.position.set(.52, .0065, -.2); pen.rotation.y = .9; pen.traverse(o => o.castShadow = true); scene.add(pen);
    for (let i = 0; i < 4; i++) { const n = new THREE.Mesh(rbox(.11, .0016, .11, .002), mat(i === 3 ? '#f4d27a' : '#f2c14e', .85)); n.position.set(-.58, .0008 + i * .0016, -.05); n.rotation.y = .25 + i * .03; n.castShadow = n.receiveShadow = true; scene.add(n); }
    const mug = new THREE.Group(); const cup = new THREE.Mesh(new THREE.CylinderGeometry(.052, .048, .1, 40, 1, true), mat('#f3efe7', .45, { side: THREE.DoubleSide })); cup.position.y = .05; mug.add(cup);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(.048, 40), mat('#f3efe7', .45)); bottom.rotation.x = -Math.PI / 2; bottom.position.y = .002; mug.add(bottom);
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(.049, 40), mat('#6b4a32', .25)); coffee.rotation.x = -Math.PI / 2; coffee.position.y = .085; mug.add(coffee);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(.026, .007, 12, 24, Math.PI), mat('#f3efe7', .45)); handle.rotation.z = -Math.PI / 2; handle.position.set(.052, .05, 0); mug.add(handle);
    mug.position.set(.55, 0, .02); mug.rotation.y = 2.4; mug.traverse(o => o.castShadow = o.receiveShadow = true); scene.add(mug);
    // clé à molette (le clin d'œil plomberie)
    const wr = new THREE.Group(); const sh = new THREE.Mesh(rbox(.16, .008, .022, .004), mat('#9aa3ae', .35, { metalness: .7 })); wr.add(sh);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(.022, .009, 10, 24, Math.PI * 1.4), mat('#9aa3ae', .35, { metalness: .7 })); hd.rotation.x = Math.PI / 2; hd.position.set(.09, 0, 0); wr.add(hd);
    wr.position.set(-.55, .006, -.72); wr.rotation.y = -.5; wr.traverse(o => o.castShadow = true); scene.add(wr);
  }
  // lumière de fenêtre douce sur le bureau
  { const [c2, x] = K.canvas(512, 512, 1); x.filter = 'blur(26px)'; x.fillStyle = 'rgba(255,236,205,1)';
    for (const [a, b] of [[60, 60], [270, 60], [60, 270], [270, 270]]) x.fillRect(a, b, 180, 180); x.filter = 'none';
    const lm = new THREE.MeshBasicMaterial({ map: world.tex(c2), transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    for (const [px, pz, s, r] of [[.1, .3, 1.0, .5], [-.3, -.45, .8, .5]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * .8), lm); m.rotation.set(-Math.PI / 2, 0, r); m.position.set(px, .0003, pz); m.renderOrder = 1; scene.add(m); } }

  // ── éléments 3D qui sortent du nouveau site ──
  const blocks = [];
  // bloc métier
  const hdr = new THREE.Mesh(rbox(.292, .012, .21, .004), [mat(C.card, .7), mat(C.card, .7), mat(C.card, .7), mat(C.card, .7), mat(C.card, .7), mat(C.card, .7)]);
  { const [c2, x] = K.canvas(292, 210, 3); cover(x, IMG[3], 0, 0, 292, 150, 16); const g = x.createLinearGradient(0, 64, 0, 150); g.addColorStop(0, 'rgba(20,24,30,0)'); g.addColorStop(1, 'rgba(20,24,30,.78)'); x.fillStyle = g; K.rr(x, 0, 0, 292, 150, 16); x.fill();
    K.txt(x, 'PLOMBIER', 16, 100, { size: 30, wt: 800, font: K.SANS, col: '#fff' }); K.txt(x, 'Dépannage 7j/7 · Clamart', 16, 130, { size: 16, wt: 700, font: K.SANS, col: '#f4e3b5' });
    K.txt(x, 'Marc Plomberie', 0, 174, { size: 22, wt: 800, font: K.SANS }); K.txt(x, '★★★★★  4,9 · 48 avis', 0, 200, { size: 15, wt: 700, font: K.SANS, col: C.accent });
    const top = new THREE.Mesh(new THREE.PlaneGeometry(.292, .21), new THREE.MeshStandardMaterial({ map: world.tex(c2), transparent: true, roughness: .7 })); top.rotation.x = -Math.PI / 2; top.position.y = .0062; hdr.add(top); }
  hdr.castShadow = hdr.receiveShadow = true; scene.add(hdr); hdr.rotation.y = CARDS.neu.yaw;
  // trois photos qui tombent
  const photos = [0, 1, 2].map(i => { const [c2, x] = K.canvas(92, 120, 3); cover(x, IMG[i], 0, 0, 92, 120, 12);
    const m = new THREE.Mesh(rbox(.092, .004, .12, .003), mat('#ffffff', .6)); const top = new THREE.Mesh(new THREE.PlaneGeometry(.092, .12), new THREE.MeshStandardMaterial({ map: world.tex(c2), roughness: .6 })); top.rotation.x = -Math.PI / 2; top.position.y = .0021; m.add(top);
    m.castShadow = m.receiveShadow = true; m.rotation.y = CARDS.neu.yaw; scene.add(m); return m; });
  // le bouton d'appel, en relief
  const btn = new THREE.Group(); scene.add(btn); btn.rotation.y = CARDS.neu.yaw;
  { const base = new THREE.Mesh(rbox(.292, .016, .064, .03), mat(C.accent, .4)); base.castShadow = base.receiveShadow = true; btn.add(base);
    const [c2, x] = K.canvas(292, 64, 3); x.clearRect(0, 0, 292, 64); K.txt(x, 'Appeler Marc', 146, 33, { size: 24, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
    const top = new THREE.Mesh(new THREE.PlaneGeometry(.292, .064), new THREE.MeshStandardMaterial({ map: world.tex(c2), transparent: true, roughness: .5 })); top.rotation.x = -Math.PI / 2; top.position.y = .0081; btn.add(top); }

  // anneaux d'impact (bague accent qui s'étend sur le papier)
  const RINGS = [{ t: T.numX, p: at('old', 170, 545, 0), col: C.red }, { t: T.hdr + .3, p: at('neu', 170, 160, 0), col: C.accent }, { t: T.btnSlam, p: at('neu', 170, 552, 0), col: C.accent }, { t: T.ring, p: null, col: C.green }, { t: T.ring + .45, p: null, col: C.green }];
  const rings = RINGS.map(r => { const m = new THREE.Mesh(new THREE.RingGeometry(.97, 1, 96), new THREE.MeshBasicMaterial({ color: r.col, transparent: true, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; scene.add(m); return { m, r }; });

  // questions posées au spectateur (pastilles face caméra) et mots-réponses
  const Q = [
    ['SON NUMÉRO ?', C.ink, at('old', 170, 470, .1), w(1, 0) - .1, v(2) - .15],
    ['SUR TÉLÉPHONE ?', C.ink, at('old', 170, 260, .12), w(2, 0) - .1, w(2, 2) - .1],
    ['ILLISIBLE', C.red, at('old', 170, 260, .12), w(2, 2) - .05, v(3) - .15],
    ['SES CHANTIERS ?', C.ink, at('old', 170, 330, .1), w(3, 0) - .1, w(3, 3) - .05],
    ['0 PHOTO', C.red, at('old', 170, 330, .1), w(3, 3), v(4) - .1],
    ["D'ABORD ?", C.accent, at('neu', 170, 60, .13), w(4, 3) - .1, w(4, 5)],
    ['ENSUITE ?', C.accent, at('neu', 170, 250, .12), w(5, 0) - .1, w(5, 2)],
    ['ET SURTOUT ?', C.accent, at('neu', 170, 470, .1), w(6, 0) - .1, w(6, 4)],
    ['RÉSULTAT ?', C.green, at('neu', 170, 420, .12), w(7, 0) - .1, w(7, 2)],
  ].map(([s, bg, p, t0, t1]) => { const m = pill(world, s, { h: .05, size: 46, bg, font: K.SANS, wt: 800 }); m.castShadow = false; m.renderOrder = 3; return { m, p, t0, t1 }; });
  const sec3 = pill(world, '3 SECONDES', { h: .045, size: 44, bg: C.green, font: K.SANS, wt: 800 }); sec3.castShadow = false;

  // questions à l'écran : posées juste devant l'objectif, en haut et centrées, toujours entières dans le cadre vertical
  const HUD_D = .3, hudAt = (m, ny, frac, a) => { const cam = ctx.camera, hv = 2 * HUD_D * Math.tan(cam.fov * Math.PI / 360);
    const dir = V(0, ny, .5).unproject(cam).sub(cam.position).normalize(), k = HUD_D / dir.dot(V(0, 0, -1).applyQuaternion(cam.quaternion));
    m.position.copy(cam.position).addScaledVector(dir, k); m.face(cam); m.scale.setScalar(Math.max(.001, a * frac * hv / m.geometry.parameters.height)); };
  for (const m of [...Q.map(q => q.m), sec3]) { m.material.depthTest = false; m.material.fog = false; m.renderOrder = 10; }
  ctx.after = t => {
    for (const q of Q) { const on = t >= q.t0 && t < q.t1; q.m.visible = on; if (on) hudAt(q.m, .6, .082, back(seg(t, q.t0, q.t0 + .25), 2) * (1 - seg(t, q.t1 - .15, q.t1))); }
    { const t0 = w(7, 3), t1 = w(7, 6), on = t >= t0 && t < t1; sec3.visible = on; if (on) hudAt(sec3, .6, .082, back(seg(t, t0, t0 + .25), 2) * (1 - seg(t, t1 - .15, t1))); }
  };

  // distribution
  const gas = makeMonster(toArt(GASPARD, GPAL), .0068, 'gaspard', .9), marc = makeMonster(toArt(MARC, MPAL), .0068, 'marc', .9), bell = makeMonster(toArt(BELL, { Y: C.accent, y: '#a87a1f', D: '#6b4a32' }), .0068, 'bell');
  const xNum = makeMonster(toArt(CROSS, { R: C.red }), .009, 'x', .6);
  for (const m of [gas, marc, bell, xNum]) scene.add(m.root);

  // lieux
  const PL = {
    marc0: V(-.05, 0, -.04), marcEnd: V(-.05, 0, -.04),
    gas0: at('neu', 170, 450, PH), gasHdr: at('neu', 250, 250, PH + .012), gasPh: at('neu', 290, 445, PH), gasBtn: at('neu', 60, 540, PH + .016), gasEnd: at('neu', 250, 250, PH + .012),
  };
  const gasHops = [
    { t0: T.hdr - .35, t1: T.hdr - .05, from: PL.gas0, to: at('neu', 250, 290, PH), h: .06 },
    { t0: T.hdr + .32, t1: T.hdr + .62, from: at('neu', 250, 290, PH), to: PL.gasHdr, h: .07 },
    { t0: T.photos[0] - .5, t1: T.photos[0] - .15, from: PL.gasHdr, to: PL.gasPh, h: .08 },
    { t0: T.btn - .45, t1: T.btn - .1, from: PL.gasPh, to: at('neu', 60, 480, PH), h: .07 },
    { t0: T.btnSlam - .35, t1: T.btnSlam, from: at('neu', 60, 480, PH), to: PL.gasBtn, h: .12 },
  ];

  // texte du monde à lire (vérification du temps de lecture)
  const pillBox = m => () => { m.updateMatrixWorld(); const hw = m.w / 2, hh = m.geometry.parameters.height / 2; return [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].map(([x, y]) => V(x, y, 0).applyMatrix4(m.matrixWorld)); };
  ctx.read = Q.map((q, i) => ['q' + i, '', q.t0 + .2, q.t1, pillBox(q.m)]);

  // ── événements sonores ──
  ev.push({ t: T.marcPop, type: 'pop', k: 0 }, { t: T.num, type: 'mark' }, { t: T.numX, type: 'nope' }, { t: T.blur, type: 'blur' }, { t: T.zoom, type: 'zoom' }, { t: T.noImg, type: 'nope' },
    { t: T.gasPop, type: 'pop', k: 2, big: 1 }, { t: T.hdr, type: 'rise' }, ...T.photos.map((t, k) => ({ t, type: 'slam', k })), { t: T.btn, type: 'rise' }, { t: T.btnSlam, type: 'press' },
    { t: T.send, type: 'pop', k: 4 }, { t: T.fly[0], type: 'fly' }, { t: T.ring, type: 'ring' }, { t: T.marcJoy, type: 'jump' }, { t: T.endCard + .25, type: 'titleLand' },
    ...gasHops.flatMap(h => [{ t: h.t0, type: 'hop' }, { t: h.t1, type: 'land', v: .45 }]), ...Q.map((q, k) => ({ t: q.t0, type: 'badge', k })));

  // sujets pour la caméra
  Object.assign(ctx.subj, {
    old: () => at('old', 170, 310, .02), oldTent: () => at('old', 170, 300, .03).lerp(tent.position.clone().setY(.03), .45), oldNum: () => at('old', 170, 520, .02), oldMid: () => at('old', 170, 240, .02), oldImg: () => at('old', 170, 380, .02),
    neu: () => at('neu', 170, 300, .02), neuLow: () => at('neu', 170, 470, .02), neuHdr: () => at('neu', 170, 170, .02), neuPh: () => at('neu', 170, 380, .02), neuBtn: () => at('neu', 170, 540, .02),
    marc: () => marc.root.position.clone().add(V(0, .05, 0)), endC: () => endCard.position.clone().setY(0).add(V(.015, .01, .06)), mid: () => V(0, 0, -.04), wide: () => V(-.02, 0, -.06),
  });

  // ── animation, image par image ──
  return t => {
    // le vieux site : défauts marqués dans l'ordre des questions
    re('old', drawOld, { num: t >= T.num ? 1 : 0, blur: t >= T.blur && t < v(4) ? 1 : 0, noImg: t >= T.noImg ? 1 : 0 });
    re('neu', drawNew, { hdr: t >= T.hdr + .45 ? 1 : 0, ph: t >= T.photos[2] + .2 ? 3 : 0, btn: t >= T.btnSlam + .3 ? 1 : 0, lines: t >= T.photos[2] + .2 ? 1 : 0 });

    // chevalet-titre : visible au début, se replie à l'arrivée sur le nouveau site
    tent.scale.setScalar(Math.max(.001, 1 - ss(seg(t, v(4) + .2, v(4) + .5))));

    // la croix sur le numéro
    { const p = pop(t, T.numX, .35, .04); xNum.set({ pos: at('old', 285, 495, PH + .002).add(V(0, p.y, 0)), vis: t >= T.numX && t < v(4), e: p.e, hinge: p.hinge, sq: p.sq, yaw: -.2 }); }

    // Marc : triste près du vieux site, puis heureux quand son téléphone sonne
    { const p = pop(t, T.marcPop, .45, .05), bb = beatBounce(t, T.marcJoy, DUR, .03), sad = t < T.ring;
      const jump = t >= T.marcJoy && t < T.marcJoy + .5 ? .09 * arc(seg(t, T.marcJoy, T.marcJoy + .5)) : 0;
      marc.set({ pos: PL.marc0.clone().add(V(0, p.y + (sad ? 0 : bb.y) + jump, 0)), e: p.e, hinge: p.hinge, sq: p.sq * (sad ? 1 : bb.sq), yaw: -.55 + (sad ? 0 : .3), vis: true });
      marc.blink((t + .4) % 2.1 < .12); }

    // Gaspard : pop sur la carte vierge, sauts de bloc en bloc, tamponne le bouton
    { const hp = hops(t, gasHops, PL.gas0), p = pop(t, T.gasPop, .45, .06);
      const sq = squash(t, hp.lands, hp.takeoffs, hp.air) * p.sq, fin = t >= T.finale, bb = beatBounce(t, T.finale + .3, DUR, .02);
      gas.set({ pos: hp.pos.clone().add(V(0, p.y + (fin ? bb.y : 0), 0)), e: p.e, hinge: p.hinge, sq: sq * (fin ? bb.sq : 1), yaw: t < T.btn ? .25 : -.35, vis: t >= T.gasPop - .3 });
      gas.blink((t + 1.1) % 1.9 < .12); }

    // bloc métier : sort du papier et monte (UI rises)
    { const p = seg(t, T.hdr, T.hdr + .35), d = t - T.hdr - .35; hdr.visible = t >= T.hdr && t < T.hdr + .5;
      const pos = at('neu', 170, 161, PH + .006); hdr.position.copy(pos); hdr.position.y = PH + .006 * back(p, 2) - .006 * (1 - p); hdr.scale.set(1, Math.max(.01, back(p, 2)), 1);
      if (d > 0) hdr.visible = false; }
    // photos : tombent sur le temps et s'impriment
    photos.forEach((m, i) => { const t0 = T.photos[i], p = seg(t, t0 - .25, t0); m.visible = t >= t0 - .25 && t < T.photos[2] + .2;
      m.position.copy(at('neu', 70 + i * 100, 372, PH + .002)); m.position.y += (1 - ei(p)) * .25; const d = t - t0; const s = d > 0 && d < .2 ? 1 - .25 * Math.sin(Math.PI * d / .2) : 1; m.scale.set(1, s, 1); });
    // bouton : sort du papier, Gaspard l'écrase, il reste en relief
    { const p = seg(t, T.btn, T.btn + .4), d = t - T.btnSlam; btn.visible = t >= T.btn;
      btn.position.copy(at('neu', 170, 552, PH + .008)); const press = d > 0 && d < .25 ? .6 + .4 * (d / .25) : 1;
      btn.scale.set(1, Math.max(.01, back(p, 2.2)) * press, 1); }

    // la cloche d'appel : part du bouton, vole en arc jusqu'à Marc, toque deux fois
    { const [a, b] = T.fly, p = seg(t, a, b), from = at('neu', 170, 552, .05), to = PL.marc0.clone().add(V(0, .16, 0));
      const pos = from.clone().lerp(to, ss(p)); pos.y += .25 * arc(p); const tap = t > b && t < b + .5 ? .01 * Math.abs(Math.sin((t - b) * 12)) : 0;
      const pp = pop(t, T.send, .35, .04);
      bell.set({ pos: t < a ? from.clone().add(V(0, pp.y, 0)) : pos.add(V(0, -tap, 0)), e: pp.e, hinge: pp.hinge, sq: pp.sq, vis: t >= T.send && t < T.marcJoy + .2, yaw: .4 }); }

    // pastilles de questions et de réponses

    // anneaux
    rings.forEach(({ m, r }) => { const d = t - r.t, on = d > 0 && d < 1.1; m.visible = on; if (on) { const p = r.p || PL.marc0; m.position.set(p.x, .0006, p.z); const s = .02 + d * .2; m.scale.setScalar(s); m.material.opacity = .6 * (1 - d / 1.1); } });

    // carte de fin : tombe du ciel, s'écrase et se pose
    { const td = T.endCard, land = td + .25, p = seg(t, td, land), d = t - land; endCard.visible = t >= td;
      endCard.position.y = (1 - ei(p)) * .6 + (d > 0 && d < .35 ? .012 * Math.sin(Math.PI * d / .35) * (1 - d / .35) : 0);
      const sq = d > 0 && d < .2 ? 1 - .25 * Math.sin(Math.PI * d / .2) : 1; endCard.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); }
    ctx.fx.flash = 0;
  };
}
