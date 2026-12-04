// Aurea Media, épisode 5 : « Je transforme le site d'un plombier en 30 secondes ». Un seul plan-séquence sur le bureau.
// Au fond : le vieux site de Marc, imprimé sur une carte-téléphone (numéro dans une image, illisible, aucune photo).
// Devant : une carte-téléphone vierge que Gaspard (castor d'Aurea Media, en voxels) remplit bloc par bloc : métier, photos, bouton.
// À la fin, le bouton envoie un appel à Marc, qui saute de joie, et une carte « Écris SITE en commentaire » tombe sur le bureau.
import * as THREE from 'three';
import { card, pill, rbox } from './world.js';
import { makePhone } from './phone.js';
import { makeGaspard, makeMarc, makeBell } from './persos.js';
import { POSES } from './gaspard3d.js';
import * as K from './cards.js';
import { clamp, lerp, seg, ss, eo, ei, eio, back, hash, V, arc, pop, beatBounce, squash, hops } from './anim.js';
import { VO, DUR as VDUR } from './vo.js';

export const DUR = VDUR;
export const END = { credit: VDUR + 10 };   // pas de signature : la carte de fin est un objet du bureau
export { VO };
const C = K.COL, TOP = .021, PH = .0195, YAX = V(0, 1, 0);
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

// ── fond d'écran commun (340 × 620 px, le haut de l'écran vers le fond) : la bordure noire et l'île sont en 3D ──
function frame(c, light = true, bar = '#111') {
  const W2 = 340, H2 = 620; c.clearRect(0, 0, W2, H2);
  c.fillStyle = light ? '#fbfbf9' : '#ffffff'; c.fillRect(0, 0, W2, H2);
  K.txt(c, '9:41', 36, 30, { size: 15, wt: 700, font: K.SANS, col: bar });
  for (let i = 0; i < 4; i++) { c.fillStyle = bar; c.fillRect(250 + i * 6, 35 - (i + 1) * 3.5, 4, (i + 1) * 3.5); }
  c.strokeStyle = bar; c.lineWidth = 1.6; K.rr(c, 280, 24, 24, 12, 3.5); c.stroke(); c.fillStyle = bar; K.rr(c, 282.5, 26.5, 16, 7, 1.5); c.fill();
}

// le vieux site : un vrai site de 2005 réduit dans le téléphone. Fond carrelé, titre WordArt arc-en-ciel, bandeau défilant,
// boutons gris en relief, compteur de visites, « site en construction », images cassées, texte Times minuscule, numéro dans une image floue.
const TMS = 'TMS, serif', CN = 'CN, IS, sans-serif';
function drawOld(c, st) {
  frame(c, false);
  const x0 = 24, y0 = 56;
  // fond carrelé façon « gouttes d'eau »
  c.save(); c.beginPath(); c.rect(11, 42, 318, 568); c.clip();
  c.fillStyle = '#5fb7d9'; c.fillRect(11, 42, 318, 568);
  for (let j = 0; j < 30; j++) for (let i = 0; i < 18; i++) { const x = 11 + i * 19 + (j % 2) * 9, y = 44 + j * 20;
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 5, y + 8, x, y + 10); c.quadraticCurveTo(x - 5, y + 8, x, y); c.fill(); }
  // page centrale : tableau beige à bordure en relief
  c.fillStyle = '#fff8dc'; c.fillRect(18, 46, 304, 560); c.strokeStyle = '#808080'; c.lineWidth = 3; c.strokeRect(18, 46, 304, 560);
  c.strokeStyle = '#ffffff'; c.lineWidth = 1; c.strokeRect(20.5, 48.5, 299, 555);
  // bandeau d'en-tête : dégradé bleu criard, robinet en clip-art, titre WordArt arc-en-ciel incliné
  const hg = c.createLinearGradient(0, 50, 0, 112); hg.addColorStop(0, '#000080'); hg.addColorStop(1, '#1e90ff'); c.fillStyle = hg; c.fillRect(22, 50, 296, 62);
  c.fillStyle = '#b8b8b8'; c.fillRect(32, 62, 22, 8); c.fillRect(48, 62, 7, 20); c.fillStyle = '#e0e0e0'; c.fillRect(36, 57, 8, 6);
  c.fillStyle = '#7fd3ff'; c.beginPath(); c.arc(51.5, 92, 3.5, 0, 7); c.fill(); c.beginPath(); c.moveTo(48, 91); c.lineTo(51.5, 84); c.lineTo(55, 91); c.fill();
  c.save(); c.translate(185, 78); c.rotate(-.05); c.font = '700 27px ' + CN; c.textAlign = 'center'; c.textBaseline = 'middle';
  const rb = c.createLinearGradient(-110, 0, 110, 0); ['#ff0000', '#ff8c00', '#ffff00', '#00ff00', '#00bfff', '#ff00ff'].forEach((k, i) => rb.addColorStop(i / 5, k));
  c.fillStyle = '#000'; c.fillText('Plomberie Marc', 2.5, 2.5); c.lineWidth = 3; c.strokeStyle = '#000'; c.strokeText('Plomberie Marc', 0, 0); c.fillStyle = rb; c.fillText('Plomberie Marc', 0, 0); c.restore();
  K.txt(c, 'Artisan plombier chauffagiste depuis 1987 !!!', 185, 102, { size: 8.5, wt: 'italic 400', font: TMS, col: '#ffff00', align: 'center' });
  // bandeau défilant (marquee)
  c.fillStyle = '#ff0000'; c.fillRect(22, 113, 296, 15);
  c.save(); c.beginPath(); c.rect(22, 113, 296, 15); c.clip();
  const msg = '*** BIENVENUE SUR NOTRE SITE !!! *** PROMO CHAUDIERE -10% *** DEVIS GRATUIT *** ';
  c.font = '700 10px ' + CN; const mw = c.measureText(msg).width, off = (st.mq || 0) % mw;
  for (let k = -1; k < 3; k++) K.txt(c, msg, 22 - off + k * mw, 121, { size: 10, wt: 700, font: CN, col: '#ffff00' });
  c.restore();
  // menu : boutons gris en relief, liens bleus soulignés
  ['Accueil', 'Société', 'Services', 'Tarifs', 'Liens', 'Livre d\'or'].forEach((m, i) => { const x = 22 + i * 49.3;
    c.fillStyle = '#c0c0c0'; c.fillRect(x, 130, 48, 16); c.fillStyle = '#fff'; c.fillRect(x, 130, 48, 1.5); c.fillRect(x, 130, 1.5, 16);
    c.fillStyle = '#404040'; c.fillRect(x, 144.5, 48, 1.5); c.fillRect(x + 46.5, 130, 1.5, 16);
    const w3 = K.txt(c, m, x + 24, 138.5, { size: 7.5, wt: 400, font: TMS, col: '#0000ee', align: 'center' }); c.fillStyle = '#0000ee'; c.fillRect(x + 24 - w3 / 2, 142, w3, .7); });
  // colonne de gauche : menu violet, compteur, « en construction »
  c.fillStyle = '#800080'; c.fillRect(24, 152, 86, 112);
  K.txt(c, 'MENU', 67, 160, { size: 9, wt: 700, font: CN, col: '#ffff00', align: 'center' });
  ['Qui sommes-nous', 'Nos prestations', 'Débouchage', 'Chaudières', 'Salle de bain', 'Plan d\'accès', 'Contact'].forEach((m, i) => {
    c.fillStyle = '#00ff00'; c.fillRect(29, 171 + i * 12.5, 3, 3); K.txt(c, m, 36, 173 + i * 12.5, { size: 7, wt: 400, font: TMS, col: '#ffffff' }); });
  c.fillStyle = '#000'; c.fillRect(24, 268, 86, 30); K.txt(c, 'Visiteurs :', 28, 275, { size: 6.5, wt: 400, font: TMS, col: '#fff' });
  K.txt(c, '004127', 67, 288, { size: 13, wt: 600, font: K.MONO, col: '#33ff33', align: 'center', ls: 1.5 });
  // « site en construction » : rayures jaunes et noires, plot de chantier
  c.save(); c.beginPath(); c.rect(24, 302, 86, 34); c.clip(); c.fillStyle = '#ffd700'; c.fillRect(24, 302, 86, 34);
  c.fillStyle = '#111'; for (let k = -4; k < 12; k++) { c.beginPath(); c.moveTo(24 + k * 12, 302); c.lineTo(30 + k * 12, 302); c.lineTo(18 + k * 12, 336); c.lineTo(12 + k * 12, 336); c.fill(); }
  c.fillStyle = '#ffd700'; c.fillRect(30, 309, 74, 20); c.restore();
  c.fillStyle = '#ff6600'; c.beginPath(); c.moveTo(38, 327); c.lineTo(42, 311); c.lineTo(46, 327); c.fill(); c.fillStyle = '#fff'; c.fillRect(39.5, 318, 5, 2.5);
  K.txt(c, 'SITE EN', 76, 315, { size: 7.5, wt: 700, font: CN, col: '#000', align: 'center' }); K.txt(c, 'CONSTRUCTION', 76, 324, { size: 7.5, wt: 700, font: CN, col: '#000', align: 'center' });
  K.txt(c, 'Ajoutez-nous à vos favoris !', 67, 346, { size: 6.5, wt: 'italic 400', font: TMS, col: '#ff00ff', align: 'center' });
  // colonne de droite : titre souligné, pavés de texte Times minuscules (illisibles sur téléphone)
  K.txt(c, 'Bienvenue sur notre site internet !!', 116, 160, { size: 10.5, wt: 700, font: CN, col: '#ff0000' }); c.fillStyle = '#ff0000'; c.fillRect(116, 167, 196, .8);
  const para = ['Marc Plomberie SARL vous accueille sur son site internet. Notre entreprise', 'familiale intervient pour tous vos travaux de plomberie, chauffage,', 'sanitaire, dépannage et entretien de chaudière sur Clamart et ses', 'environs. Nous sommes à votre disposition pour tout renseignement.', 'N\'hésitez pas à nous contacter par téléphone ou par fax. Nous vous', 'remercions de votre visite et à très bientôt sur notre site !!!'];
  const bloc = (y, n) => { for (let i = 0; i < n; i++) K.txt(c, para[i % para.length], 116, y + i * 8, { size: 5.6, wt: 400, font: TMS, col: '#000000' }); };
  bloc(178, 6); c.fillStyle = 'rgba(0,255,0,.55)'; c.fillRect(150, 214, 64, 6);
  K.txt(c, 'NOS SERVICES :', 116, 236, { size: 8, wt: 700, font: TMS, col: '#000080' }); bloc(246, 5);
  // l'étoile « NOUVEAU ! » qui clignote
  if (Math.floor((st.mq || 0) / 30) % 2 === 0) { c.save(); c.translate(282, 300); c.fillStyle = '#ffff00'; c.strokeStyle = '#ff0000'; c.lineWidth = 1.5; c.beginPath();
    for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, r = k % 2 ? 13 : 22; c.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * .8); } c.closePath(); c.fill(); c.stroke();
    c.rotate(-.2); K.txt(c, 'NOUVEAU !', 0, 0, { size: 7.5, wt: 700, font: CN, col: '#ff0000', align: 'center' }); c.restore(); }
  bloc(300, 3);
  // nos réalisations : trois images cassées (icône déchirée + nom de fichier)
  K.txt(c, 'Nos réalisations :', x0 + 8, 376, { size: 9, wt: 700, font: CN, col: '#008000' });
  for (let i = 0; i < 3; i++) { const x = x0 + 8 + i * 96, y = y0 + 330; c.fillStyle = '#f0f0f0'; c.fillRect(x, y, 86, 58); c.strokeStyle = '#a0a0a0'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, 85, 57);
    c.fillStyle = '#fff'; c.fillRect(x + 4, y + 4, 12, 14); c.strokeStyle = '#999'; c.strokeRect(x + 4.5, y + 4.5, 11, 13); c.fillStyle = '#d33'; c.fillRect(x + 6, y + 12, 4, 4); c.fillStyle = '#3a3'; c.fillRect(x + 10, y + 7, 4, 4);
    K.txt(c, 'chantier' + (i + 1) + '.JPG', x + 20, y + 11, { size: 6, wt: 400, font: TMS, col: '#555' }); }
  bloc(450, 4);
  // pied de page violet : le numéro dans une image floue
  c.fillStyle = '#330066'; c.fillRect(x0, y0 + 470, 292, 52);
  c.save(); c.filter = st.blur ? 'blur(1.6px)' : 'blur(.8px)'; c.fillStyle = '#d8d8d8'; c.fillRect(x0 + 70, y0 + 482, 150, 26);
  K.txt(c, 'Tél : 01 46 XX XX XX', x0 + 78, y0 + 495, { size: 11, wt: 'italic 400', font: TMS, col: '#606060' }); c.restore();
  K.txt(c, 'Dernière mise à jour : 12/03/2009 · Meilleur affichage en 800x600', 170, y0 + 532, { size: 5.5, wt: 400, font: TMS, col: '#000', align: 'center' });
  K.txt(c, '© Marc Plomberie SARL · Webmaster', 170, y0 + 541, { size: 5.5, wt: 400, font: TMS, col: '#0000ee', align: 'center' });
  c.restore();
  if (st.num) { c.save(); c.setLineDash([7, 5]); c.strokeStyle = C.red; c.lineWidth = 4; K.rr(c, x0 + 60, y0 + 474, 170, 42, 8); c.stroke(); c.restore(); }
  if (st.numX) K.cross(c, x0 + 252, y0 + 495, 34, C.red, 7);
  if (st.noImg) for (let i = 0; i < 3; i++) K.cross(c, x0 + 51 + i * 96, y0 + 359, 30, C.red, 6);
  if (st.blur) { c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(11, 42, 318, 568); }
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
  const mk = (n, draw, init) => { const d = CARDS[n], [cnv, x] = K.canvas(d.w * 1000, d.h * 1000, 3.4); cv[n] = x; draw(x, init); state[n] = JSON.stringify(init); const g = makePhone(world, cnv, d.w, d.h, { frame: n === 'old' ? '#3b3d42' : '#c9b48a' }); g.position.copy(d.c); g.rotation.y = d.yaw; scene.add(g); cd[n] = g; };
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
  const gas = makeGaspard(.021), marc = makeMarc(.021), bell = makeBell(.03);
  for (const m of [gas, marc, bell]) scene.add(m.root);
  const GP = { content: POSES.content, declic: POSES.declic, joie: POSES.joie, saut: { visage: { bouche: 'rire', sourcils: .8 }, brasG: { main: [-2.0, 3.6, .5], coude: -1 }, brasD: { main: [2.0, 3.6, .5], coude: -1 }, mainG: { forme: 'ouverte' }, mainD: { forme: 'ouverte' }, queueLeve: .4 },
    pouce: { visage: { bouche: 'sourire' }, brasD: { main: [2.4, 3.2, .7] }, mainD: { forme: 'pouce' } } };
  let gpk = '';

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
    neu: () => at('neu', 170, 300, .02), neuLow: () => at('neu', 170, 470, .02), neuHdr: () => at('neu', 205, 190, .02), neuPh: () => at('neu', 205, 395, .02), neuBtn: () => at('neu', 130, 530, .02),
    marc: () => marc.root.position.clone().add(V(0, .05, 0)), gas: () => gas.root.position.clone().setY(.02).add(V(0, .055, 0)), endC: () => endCard.position.clone().setY(0).add(V(.015, .01, .06)), mid: () => V(0, 0, -.04), wide: () => V(-.02, 0, -.06),
  });

  // ── animation, image par image ──
  return t => {
    // le vieux site : défauts marqués dans l'ordre des questions
    re('old', drawOld, { mq: Math.floor(t * 30) * 1.2, num: t >= T.num ? 1 : 0, blur: t >= T.blur && t < v(4) ? 1 : 0, noImg: t >= T.noImg ? 1 : 0, numX: t >= T.numX && t < v(4) ? 1 : 0 });
    re('neu', drawNew, { hdr: t >= T.hdr + .45 ? 1 : 0, ph: t >= T.photos[2] + .2 ? 3 : 0, btn: t >= T.btnSlam + .3 ? 1 : 0, lines: t >= T.photos[2] + .2 ? 1 : 0 });

    // chevalet-titre : visible au début, se replie à l'arrivée sur le nouveau site
    tent.scale.setScalar(Math.max(.001, 1 - ss(seg(t, v(4) + .2, v(4) + .5))));

    // la croix sur le numéro

    // Marc : triste près du vieux site, puis heureux quand son téléphone sonne
    { const p = pop(t, T.marcPop, .45, .05), bb = beatBounce(t, T.marcJoy, DUR, .03), sad = t < T.ring;
      const jump = t >= T.marcJoy && t < T.marcJoy + .5 ? .09 * arc(seg(t, T.marcJoy, T.marcJoy + .5)) : 0;
      marc.set({ pos: PL.marc0.clone().add(V(0, p.y + (sad ? 0 : bb.y) + jump, 0)), e: p.hinge, hinge: 1, sq: p.sq * (sad ? 1 : bb.sq), yaw: -.55 + (sad ? 0 : .3), vis: true });
      marc.pose(t < T.ring ? { humeur: 'triste', bras: 'bas', tel: false } : t < T.marcJoy ? { humeur: 'content', bras: 'tel', tel: true } : { humeur: 'content', bras: 'haut', tel: false });
      marc.blink((t + .4) % 2.1 < .12); }

    // Gaspard : pop sur la carte vierge, sauts de bloc en bloc, tamponne le bouton
    { const hp = hops(t, gasHops, PL.gas0), p = pop(t, T.gasPop, .45, .06);
      const sq = squash(t, hp.lands, hp.takeoffs, hp.air) * p.sq, fin = t >= T.finale, bb = beatBounce(t, T.finale + .3, DUR, .02);
      gas.set({ pos: hp.pos.clone().add(V(0, p.y + (fin ? bb.y : 0), 0)), e: p.hinge, hinge: 1, sq: sq * (fin ? bb.sq : 1), yaw: t < T.btn ? .25 : -.35, vis: t >= T.gasPop - .3 });
      const air = gasHops.some(h => t > h.t0 && t < h.t1), k = t >= T.finale ? 'pouce' : (t >= T.btnSlam - .05 && t < T.btnSlam + .9) ? 'joie' : air ? 'saut' : t < T.hdr ? 'declic' : 'content';
      if (k !== gpk) { gpk = k; gas.pose(GP[k]); }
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
      bell.set({ pos: t < a ? from.clone().add(V(0, pp.y, 0)) : pos.add(V(0, -tap, 0)), e: pp.hinge, hinge: 1, sq: pp.sq, vis: t >= T.send && t < T.marcJoy + .2, yaw: .4 }); }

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
