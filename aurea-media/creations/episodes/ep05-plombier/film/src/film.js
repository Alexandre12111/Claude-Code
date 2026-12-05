// Aurea Media, épisode 5 : « Je transforme le site d'un plombier en 30 secondes ». V3 : décor de studio, objets de la bibliothèque 3D.
// Un bureau en chêne devant un mur baigné de lumière de fenêtre. Sur le sous-main : l'ordinateur portable qui affiche le vieux site
// de Marc (on fait défiler jusqu'au numéro caché tout en bas), puis le téléphone debout sur son support en noyer, qui montre le
// même site, illisible ; Gaspard reconstruit le site sur le téléphone (bloc métier, photos, bouton), le client appelle Marc.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pill } from './world.js';
import * as K from './cards.js';
import { clamp, lerp, seg, ss, eo, ei, eio, back, hash, V, arc, pop, beatBounce, squash, hops } from './anim.js';
import { VO, DUR as VDUR } from './vo.js';
import { creerTelephone } from '../bibliotheque-3d/telephone.js';
import { creerPortable } from '../bibliotheque-3d/portable.js';
import { creerSupport, creerTasse, creerPlante, creerCarnet, creerEcouteurs, creerBulleAppel, creerChevalet } from '../bibliotheque-3d/accessoires.js';
import { creerStudio, eclairageStudio } from '../bibliotheque-3d/studio.js';
import { makeGaspard, makeMarc } from '../bibliotheque-3d/personnages.js';
import { POSES } from '../mascotte-3d/gaspard3d.js';

export const DUR = VDUR;
export const END = { credit: VDUR + 10 };
export { VO };
export const MAT = null;
const C = K.COL, ECH = 4.75;   // 1 unité de scène = 21 cm : la bibliothèque est en mètres, mise à l'échelle par ECH
export const GLYPHS = "ÀÂÇÉÈÊËÎÏÔÙÛÜàâçéèêëîïôùûü?'…·★";

const v = i => VO[i].t0, e = i => VO[i].t1;
const w = (i, k) => (VO[i].w && VO[i].w[k] !== undefined) ? VO[i].w[k] : VO[i].t0 + k * .3;
export const T = {
  marcPop: .35, tent: .2, num: w(1, 2) - .1, numX: w(1, 6), blur: w(2, 2) - .1, zoom: w(2, 4), noImg: w(3, 3),
  gasPop: w(4, 1), hdr: w(4, 5) - .05, photos: [w(5, 2), w(5, 3) + .1, w(5, 5)], btn: w(6, 4) - .05, btnSlam: w(6, 6),
  send: w(7, 1), fly: [w(7, 2), w(7, 2) + .7], ring: w(7, 2) + .75, marcJoy: w(7, 8), finale: e(7) + .35,
};
T.endCard = T.finale + .55;
T.scroll = [w(1, 2) - .9, w(1, 2) - .05];   // « caché tout en bas » : la page défile jusqu'au pied de page

// ── photos de chantiers (Unsplash, voir CREDITS) ──
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const IMG = await Promise.all(['img/plomb-1.webp', 'img/plomb-2.webp', 'img/plomb-3.webp', 'img/plomb-hero.webp'].map(loadImg));
const cover = (c, im, x, y, w2, h2, r = 10) => { if (!im) { c.fillStyle = '#cfd6de'; K.rr(c, x, y, w2, h2, r); c.fill(); return; }
  const s = Math.max(w2 / im.width, h2 / im.height), sw = w2 / s, sh = h2 / s; c.save(); K.rr(c, x, y, w2, h2, r); c.clip();
  c.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w2, h2); c.restore(); };
const tiles = (c, x, y, w2, h2, k = 1) => { c.save(); c.beginPath(); c.rect(x, y, w2, h2); c.clip(); c.fillStyle = '#5fb7d9'; c.fillRect(x, y, w2, h2);
  for (let j = 0; j < h2 / (20 * k) + 1; j++) for (let i = 0; i < w2 / (19 * k) + 1; i++) { const xx = x + (i * 19 + (j % 2) * 9) * k, yy = y + j * 20 * k;
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 5 * k, yy + 8 * k, xx, yy + 10 * k); c.quadraticCurveTo(xx - 5 * k, yy + 8 * k, xx, yy); c.fill(); }
  c.restore(); };
const TMS = 'TMS, serif', CN = 'CN, IS, sans-serif';
function drawOldPage(c, st) {
  c.save(); c.translate(-18, -46);
  const x0 = 24, y0 = 56;
  // fond carrelé façon « gouttes d'eau »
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
  if (st.num) { c.save(); c.setLineDash([7, 5]); c.strokeStyle = C.red; c.lineWidth = 4; K.rr(c, x0 + 60, y0 + 474, 170, 42, 8); c.stroke(); c.restore(); }
  if (st.numX) K.cross(c, x0 + 252, y0 + 495, 34, C.red, 7);
  if (st.noImg) for (let i = 0; i < 3; i++) K.cross(c, x0 + 51 + i * 96, y0 + 359, 30, C.red, 6);
  c.restore();
}


// ── écran de l'ordinateur (1540 × 1000) : navigateur, vieux site centré à 912 px avec défilement, puis nouveau site ──
const PCW = 1540, PCH = 1000, BAR = 64;
function chrome(c, url, titre) {
  c.fillStyle = '#e8e8eb'; c.fillRect(0, 0, PCW, BAR); c.fillStyle = '#d3d3d8'; c.fillRect(0, BAR - 1, PCW, 1);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(26 + i * 22, 32, 7, 0, 7); c.fill(); });
  c.fillStyle = '#fff'; K.rr(c, 100, 10, 270, 44, 10); c.fill(); K.txt(c, titre, 120, 32, { size: 17, wt: 600, font: K.SANS, col: '#333' });
  c.fillStyle = '#fff'; K.rr(c, 470, 14, 720, 36, 18); c.fill();
  c.strokeStyle = '#888'; c.lineWidth = 2; K.rr(c, 492, 26, 10, 9, 2); c.stroke(); c.beginPath(); c.arc(497, 26, 4, Math.PI, 0); c.stroke();
  K.txt(c, url, 830, 32, { size: 17, wt: 500, font: K.SANS, col: '#444', align: 'center' });
}
function drawPC(c, st) {
  c.clearRect(0, 0, PCW, PCH);
  if (!st.neu) {
    chrome(c, 'marc-plomberie.fr', 'Plomberie Marc :: Accueil');
    const k = 3, pw = 304 * k, x = (PCW - pw) / 2, maxS = 560 * k + 30 - (PCH - BAR), y = BAR + 15 - maxS * (st.scroll || 0);
    c.save(); c.beginPath(); c.rect(0, BAR, PCW, PCH - BAR); c.clip();
    tiles(c, 0, BAR, PCW, PCH - BAR, 2.2);
    c.translate(x, y); c.scale(k, k); drawOldPage(c, st); c.restore();
    // barre de défilement grise façon 2005
    const sh = (PCH - BAR) * (PCH - BAR) / (560 * k + 30), sy = BAR + ((PCH - BAR) - sh) * (st.scroll || 0);
    c.fillStyle = '#e4e4e4'; c.fillRect(PCW - 22, BAR, 22, PCH - BAR); c.fillStyle = '#b5b5b5'; K.rr(c, PCW - 18, sy + 4, 14, sh - 8, 7); c.fill();
    return;
  }
  chrome(c, 'marc-plomberie.fr', 'Marc Plomberie · Plombier à Clamart');
  c.fillStyle = '#fbfaf7'; c.fillRect(0, BAR, PCW, PCH - BAR);
  // navigation
  c.fillStyle = C.accent; K.rr(c, 90, BAR + 30, 44, 44, 12); c.fill(); K.txt(c, 'M', 112, BAR + 53, { size: 28, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
  K.txt(c, 'Marc Plomberie', 150, BAR + 52, { size: 26, wt: 800, font: K.SANS });
  ['Services', 'Chantiers', 'Avis', 'Contact'].forEach((m, i) => K.txt(c, m, 820 + i * 130, BAR + 52, { size: 19, wt: 600, font: K.SANS, col: '#3a3f47' }));
  c.fillStyle = C.ink; K.rr(c, 1340, BAR + 28, 120, 48, 24); c.fill(); K.txt(c, 'Appeler', 1400, BAR + 52, { size: 18, wt: 700, font: K.SANS, col: '#fff', align: 'center' });
  // héros : texte à gauche, photo à droite
  K.txt(c, 'PLOMBIER À CLAMART', 90, BAR + 170, { size: 18, wt: 700, font: K.MONO, col: C.accent, ls: 3 });
  K.txt(c, 'Une fuite ? J\'arrive', 88, BAR + 240, { size: 64, wt: 800, font: K.SANS });
  K.txt(c, 'en 30 minutes.', 88, BAR + 314, { size: 64, wt: 800, font: K.SANS });
  K.txt(c, 'Dépannage 7j/7 · Devis gratuit · 25 ans d\'expérience', 90, BAR + 380, { size: 22, wt: 500, font: K.SANS, col: '#5b616b' });
  c.fillStyle = C.accent; K.rr(c, 90, BAR + 420, 330, 72, 36); c.fill(); K.txt(c, 'Appeler Marc', 255, BAR + 457, { size: 26, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
  K.txt(c, '★★★★★  4,9 · 48 avis Google', 450, BAR + 457, { size: 21, wt: 700, font: K.SANS, col: C.accent });
  cover(c, IMG[3], 860, BAR + 120, 590, 400, 26);
  // chantiers
  K.txt(c, 'NOS DERNIERS CHANTIERS', 90, BAR + 590, { size: 16, wt: 700, font: K.MONO, col: '#8a8f98', ls: 3 });
  for (let i = 0; i < 3; i++) cover(c, IMG[i], 90 + i * 460, BAR + 620, 440, 290, 20);
}

// ── écran du téléphone (340 × 735) : vieux site d'ordinateur réduit (illisible), puis le nouveau site mobile ──
const TW = 340, TH = 735;
export const ZT = { hero: [12, 96, 316, 210], photos: [[12, 386, 100, 140], [120, 386, 100, 140], [228, 386, 100, 140]], btn: [12, 652, 316, 62] };
function statut(c, sombre = false) {
  const k = sombre ? '#fff' : '#111';
  K.txt(c, '9:41', 40, 26, { size: 16, wt: 700, font: K.SANS, col: k });
  for (let i = 0; i < 4; i++) { c.fillStyle = k; c.fillRect(252 + i * 6, 31 - (i + 1) * 3.4, 4, (i + 1) * 3.4); }
  c.strokeStyle = k; c.lineWidth = 1.6; K.rr(c, 282, 20, 25, 12, 3.5); c.stroke(); c.fillStyle = k; K.rr(c, 284.5, 22.5, 17, 7, 1.5); c.fill();
}
const dash = (c, x, y, w2, h2, r = 14) => { c.save(); c.setLineDash([9, 7]); c.strokeStyle = '#c3c9d1'; c.lineWidth = 2.5; K.rr(c, x, y, w2, h2, r); c.stroke(); c.restore(); };
function heroArt(c, x, y, w2, h2) {
  cover(c, IMG[3], x, y, w2, h2, 18);
  const g = c.createLinearGradient(0, y + h2 * .35, 0, y + h2); g.addColorStop(0, 'rgba(20,24,30,0)'); g.addColorStop(1, 'rgba(20,24,30,.82)'); c.fillStyle = g; K.rr(c, x, y, w2, h2, 18); c.fill();
  K.txt(c, 'PLOMBIER', x + 18, y + h2 - 62, { size: 38, wt: 800, font: K.SANS, col: '#fff' });
  K.txt(c, 'Dépannage 7j/7 · Clamart', x + 18, y + h2 - 26, { size: 18, wt: 700, font: K.SANS, col: '#f4e3b5' });
}
function btnArt(c, x, y, w2, h2) {
  c.fillStyle = C.accent; K.rr(c, x, y, w2, h2, h2 / 2); c.fill();
  c.save(); c.translate(x + 66, y + h2 / 2); c.fillStyle = '#fff'; c.rotate(-.6); K.rr(c, -5, -12, 10, 24, 5); c.fill(); c.restore();
  K.txt(c, 'Appeler Marc', x + w2 / 2 + 22, y + h2 / 2 + 1, { size: 25, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
}
function drawTel(c, st) {
  c.clearRect(0, 0, TW, TH);
  const vieux = () => {
    c.fillStyle = '#f2f2f4'; c.fillRect(0, 0, TW, TH); tiles(c, 0, 72, TW, TH - 72, .9);
    c.fillStyle = '#e3e3e8'; K.rr(c, 14, 40, 312, 26, 13); c.fill(); K.txt(c, 'marc-plomberie.fr', 170, 53, { size: 12, wt: 600, font: K.SANS, col: '#333', align: 'center' });
    const z = st.zoom || 1, fx = 110, fy = 260;
    c.save(); c.beginPath(); c.rect(0, 72, TW, TH - 72); c.clip();
    c.translate(fx, fy); c.scale(z, z); c.translate(-fx, -fy);
    c.translate(2, 76); c.scale(336 / 304, 336 / 304); drawOldPage(c, st); c.restore();
    if (st.blur) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, 72, TW, TH - 72); }
    statut(c);
  };
  const neuf = () => {
    c.fillStyle = '#fbfaf7'; c.fillRect(0, 0, TW, TH); statut(c);
    c.fillStyle = C.accent; K.rr(c, 12, 50, 32, 32, 9); c.fill(); K.txt(c, 'M', 28, 67, { size: 20, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
    K.txt(c, 'Marc Plomberie', 54, 66, { size: 19, wt: 800, font: K.SANS });
    for (let i = 0; i < 3; i++) { c.fillStyle = C.ink; K.rr(c, 300, 58 + i * 7, 26, 3, 1.5); c.fill(); }
    const [hx, hy, hw, hh] = ZT.hero;
    if (st.hdr) { heroArt(c, hx, hy, hw, hh); K.txt(c, '★★★★★  4,9 · 48 avis Google', 14, 330, { size: 16, wt: 700, font: K.SANS, col: C.accent }); }
    else dash(c, hx, hy, hw, hh + 40, 18);
    if (st.ph) { K.txt(c, 'NOS CHANTIERS', 14, 368, { size: 13, wt: 700, font: K.MONO, col: '#8a8f98', ls: 2 }); }
    ZT.photos.forEach(([x, y, w2, h2], i) => { if (st.ph > i) cover(c, IMG[i], x, y, w2, h2, 14); else dash(c, x, y, w2, h2); });
    if (st.extra) { ['Fuite d\'eau', 'Chaudière', 'Débouchage', 'Salle de bain'].forEach((m, i) => { const x = 12 + (i % 2) * 162, y = 544 + Math.floor(i / 2) * 42;
      c.fillStyle = '#efe9dc'; K.rr(c, x, y, 154, 34, 17); c.fill(); K.txt(c, m, x + 77, y + 18, { size: 15, wt: 700, font: K.SANS, col: '#3a3f47', align: 'center' }); }); }
    else dash(c, 12, 544, 316, 76);
    if (st.btn) btnArt(c, ...ZT.btn); else dash(c, ...ZT.btn, 31);
    c.fillStyle = C.ink; K.rr(c, 120, 724, 100, 5, 2.5); c.fill();
  };
  if (st.wipe == null || st.wipe <= 0) return vieux();
  if (st.wipe >= 1) return neuf();
  // transition : le nouveau site monte depuis le bas, ligne de balayage dorée
  vieux(); const yy = TH * (1 - ss(st.wipe));
  c.save(); c.beginPath(); c.rect(0, yy, TW, TH); c.clip(); neuf(); c.restore();
  c.fillStyle = C.accent; c.fillRect(0, yy - 3, TW, 6);
}

// ── la scène ──
export function build(ctx) {
  const { world, ev } = ctx, scene = world.scene, R = world.renderer;
  ctx.fx = { flash: 0 };
  const scaled = (g, x, z, ry = 0) => { g.scale.setScalar(ECH); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; };

  // décor de studio et lumière de fenêtre
  const st = creerStudio({ renderer: R, sousMainZ: .02 }); scaled(st.groupe, 0, 0);
  const L = eclairageStudio(scene, { gobo: st.gobo, echelle: ECH, cible: V(-.3, .9, -2.2) }); L.fenetre.intensity = 9; L.contre.intensity = .7; L.amb.intensity = .5;

  // ordinateur portable
  const [cvP, xP] = K.canvas(PCW, PCH, 1.4);
  const pc = creerPortable({ ecran: cvP, renderer: R, ouverture: 114 }); scaled(pc.groupe, -.05, -.66, .04);
  // téléphone debout sur son support en noyer
  const [cvT, xT] = K.canvas(TW, TH, 3.2);
  const sup = creerSupport({ renderer: R, inclinaison: 13 }); scaled(sup.groupe, 1.3, .42, -.32);
  const tel = creerTelephone({ ecran: cvT, renderer: R, couleur: 'titane-naturel' }); sup.groupe.add(tel.groupe); sup.pose(tel.groupe);
  // accessoires
  scaled(creerTasse().groupe, -1.55, -.05, .6); scaled(creerPlante({ hauteur: .42 }).groupe, -2.25, -2.05); scaled(creerCarnet().groupe, 2.25, -1.05, -.35); scaled(creerEcouteurs().groupe, .62, .62, .5);

  const stP = {}, stT = {}; let kP = '', kT = '';
  const majP = s => { const k = JSON.stringify(s); if (k !== kP) { kP = k; drawPC(xP, s); pc.majEcran(); } };
  const majT = s => { const k = JSON.stringify(s); if (k !== kT) { kT = k; drawTel(xT, s); tel.majEcran(); } };

  // chevalet-titre devant l'ordinateur, carte de fin qui tombe devant le téléphone
  const face = (lignes, w2, h2) => { const [c, x] = K.canvas(w2, h2, 2); x.fillStyle = '#f7f4ee'; x.fillRect(0, 0, w2, h2); K.grain(x, w2, h2, 9, 3000); x.fillStyle = C.accent; x.fillRect(0, h2 - 10, w2, 10); lignes(x); return c; };
  const titre = creerChevalet({ renderer: R, largeur: .2, hauteur: .068, canevasFace: face(x => { K.txt(x, 'LE SITE DE MARC', 300, 92, { size: 74, wt: 800, font: K.SANS, align: 'center' }); K.txt(x, 'PLOMBIER · 30 SECONDES', 300, 172, { size: 32, wt: 600, col: C.accent, ls: 6, align: 'center' }); }, 600, 220) });
  scaled(titre.groupe, -.15, .55, .05);
  const fin = creerChevalet({ renderer: R, largeur: .2, hauteur: .1, inclinaison: .2, canevasFace: face(x => { K.txt(x, 'Tu veux le même ?', 300, 92, { size: 58, wt: 800, font: K.SANS, align: 'center' });
    K.txt(x, 'Écris', 196, 190, { size: 46, wt: 700, font: K.SANS, col: '#6b717a', align: 'center' }); x.fillStyle = C.accent; K.rr(x, 250, 156, 170, 68, 16); x.fill(); K.txt(x, 'SITE', 335, 191, { size: 48, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
    K.txt(x, 'en commentaire', 300, 262, { size: 34, wt: 700, font: K.SANS, col: '#6b717a', align: 'center' }); }, 600, 300) });
  scaled(fin.groupe, .55, 1.12, -.12); const FIN0 = fin.groupe.position.clone();

  // éléments du nouveau site qui sortent de l'écran (enfants du téléphone : ils suivent son inclinaison)
  const { lE, hE } = tel.dims, zAv = DIM_E();
  function DIM_E() { return .00825 / 2 + .00005; }
  const loc = (x, y, w2, h2) => [((x + w2 / 2) / TW - .5) * lE, (.5 - (y + h2 / 2) / TH) * hE, w2 / TW * lE, h2 / TH * hE];
  const dalle = (draw, [x, y, w2, h2], ep = .0035, r = .003) => { const [c, cx] = K.canvas(w2, h2, 4); draw(cx, 0, 0, w2, h2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const [lx, ly, lw, lh] = loc(x, y, w2, h2), side = new THREE.MeshPhysicalMaterial({ color: '#f3efe6', roughness: .4, clearcoat: .4 });
    const m = new THREE.Mesh(new RoundedBoxGeometry(lw, lh, ep, 3, Math.min(r, ep * .45)), [side, side, side, side, new THREE.MeshBasicMaterial({ map: t }), side]);
    m.castShadow = true; m.userData.base = V(lx, ly, zAv + ep / 2); m.visible = false; tel.groupe.add(m); return m; };
  const hero = dalle(heroArt, ZT.hero, .004);
  const photos = ZT.photos.map((z, i) => dalle((c, a, b, w2, h2) => cover(c, IMG[i], 0, 0, w2, h2, 14), z, .003));
  const bouton = dalle(btnArt, ZT.btn, .005, .0028);

  // personnages : figurines de 9 cm
  const SC = .09 / 5.9 * ECH;
  const gas = makeGaspard(SC), marc = makeMarc(SC), bulle = creerBulleAppel();
  scene.add(gas.root, marc.root); bulle.groupe.scale.setScalar(ECH * .5); bulle.groupe.visible = false; scene.add(bulle.groupe);
  const GP = { content: POSES.content, declic: POSES.declic, joie: POSES.joie,
    saut: { visage: { bouche: 'rire', sourcils: .8 }, brasG: { main: [-2.0, 3.6, .5], coude: -1 }, brasD: { main: [2.0, 3.6, .5], coude: -1 }, mainG: { forme: 'ouverte' }, mainD: { forme: 'ouverte' }, queueLeve: .4 },
    frappe: { visage: { bouche: 'rire', sourcils: 1 }, brasG: { main: [-2.2, 4.6, .4], coude: -1 }, brasD: { main: [-.4, 3.2, 2.2] }, mainD: { forme: 'ouverte' }, mainG: { forme: 'poing' }, pencheAvant: .1 },
    presente: { visage: { bouche: 'sourire', regardX: -.6 }, brasG: { main: [-2.4, 3.4, .9] }, mainG: { forme: 'ouverte' } },
    pouce: { visage: { bouche: 'sourire' }, brasD: { main: [2.4, 3.2, .7] }, mainD: { forme: 'pouce' } } };
  let gpk = '';
  const supW = (x, z) => { sup.groupe.updateMatrixWorld(); const p = V(x, 0, z).applyMatrix4(sup.groupe.matrixWorld); p.y = 0; return p; };
  const PL = { marc: V(.36, 0, .86), gasIn: supW(.12, .05), gas: supW(.118, .02), gasBtn: supW(.088, .03) };
  const gasHops = [
    { t0: T.hdr + .55, t1: T.hdr + .85, from: PL.gas, to: supW(.125, -.01), h: .1 },
    { t0: T.photos[2] + .3, t1: T.photos[2] + .6, from: supW(.125, -.01), to: PL.gas, h: .1 },
    { t0: T.btnSlam - .38, t1: T.btnSlam, from: PL.gas, to: PL.gasBtn, h: .2 },
    { t0: T.btnSlam + .5, t1: T.btnSlam + .8, from: PL.gasBtn, to: PL.gas, h: .08 },
  ];

  // questions à l'écran (pastilles posées devant l'objectif)
  const Q = [
    ['SON NUMÉRO ?', C.ink, w(1, 0) - .1, v(2) - .15], ['SUR TÉLÉPHONE ?', C.ink, w(2, 0) - .1, w(2, 2) - .1], ['ILLISIBLE', C.red, w(2, 2) - .05, v(3) - .15],
    ['SES CHANTIERS ?', C.ink, w(3, 0) - .1, w(3, 3) - .05], ['0 PHOTO', C.red, w(3, 3), v(4) - .1], ["D'ABORD ?", C.accent, w(4, 3) - .1, w(4, 5)],
    ['ENSUITE ?', C.accent, w(5, 0) - .1, w(5, 2)], ['ET SURTOUT ?', C.accent, w(6, 0) - .1, w(6, 4)], ['RÉSULTAT ?', C.green, w(7, 0) - .1, w(7, 2)],
  ].map(([s, bg, t0, t1]) => { const m = pill(world, s, { h: .05, size: 46, bg, font: K.SANS, wt: 800 }); m.castShadow = false; return { m, t0, t1 }; });
  const sec3 = pill(world, '3 SECONDES', { h: .05, size: 46, bg: C.green, font: K.SANS, wt: 800 }); sec3.castShadow = false;
  const HUD_D = .3, hudAt = (m, ny, frac, a) => { const cam = ctx.camera, hv = 2 * HUD_D * Math.tan(cam.fov * Math.PI / 360);
    const dir = V(0, ny, .5).unproject(cam).sub(cam.position).normalize(), k = HUD_D / dir.dot(V(0, 0, -1).applyQuaternion(cam.quaternion));
    m.position.copy(cam.position).addScaledVector(dir, k); m.face(cam); m.scale.setScalar(Math.max(.001, a * frac * hv / m.geometry.parameters.height)); };
  for (const m of [...Q.map(q => q.m), sec3]) { m.material.depthTest = false; m.material.fog = false; m.renderOrder = 10; }
  ctx.after = t => {
    for (const q of Q) { const on = t >= q.t0 && t < q.t1; q.m.visible = on; if (on) hudAt(q.m, .6, .082, back(seg(t, q.t0, q.t0 + .25), 2) * (1 - seg(t, q.t1 - .15, q.t1))); }
    { const t0 = w(7, 3), t1 = w(7, 6), on = t >= t0 && t < t1; sec3.visible = on; if (on) hudAt(sec3, .6, .082, back(seg(t, t0, t0 + .25), 2) * (1 - seg(t, t1 - .15, t1))); }
  };
  const pillBox = m => () => { m.updateMatrixWorld(); const hw = m.w / 2, hh = m.geometry.parameters.height / 2; return [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].map(([x, y]) => V(x, y, 0).applyMatrix4(m.matrixWorld)); };
  ctx.read = Q.map((q, i) => ['q' + i, '', q.t0 + .2, q.t1, pillBox(q.m)]);

  // sons (mêmes repères que son.py)
  ev.push({ t: T.num, type: 'mark' }, { t: T.numX, type: 'nope' }, { t: T.zoom, type: 'zoom' }, { t: T.noImg, type: 'nope' }, { t: T.gasPop, type: 'pop', k: 2, big: 1 },
    { t: T.hdr, type: 'rise' }, ...T.photos.map((t, k) => ({ t, type: 'slam', k })), { t: T.btn, type: 'rise' }, { t: T.btnSlam, type: 'press' }, { t: T.fly[0], type: 'fly' },
    { t: T.ring, type: 'ring' }, { t: T.marcJoy, type: 'jump' }, { t: T.endCard + .25, type: 'titleLand' });

  // sujets de caméra
  Object.assign(ctx.subj, {
    large0: () => V(.15, .38, -.35), pc: () => pc.pointEcran(.5, .25), pcBas: () => pc.pointEcran(.5, .62), tel: () => tel.pointEcran(.5, .28),
    telImg: () => tel.pointEcran(.5, .42), telGas: () => tel.pointEcran(.5, .5).lerp(gas.root.position.clone().setY(.2), .55),
    telBtn: () => tel.pointEcran(.62, .5), marc: () => marc.root.position.clone().add(V(.25, .42, -.1)), large: () => V(.4, .42, -.25),
    fin: () => fin.groupe.position.clone().setY(.22), bulle: () => bulle.groupe.position.clone(),
  });

  // ── animation ──
  return t => {
    // écrans
    majP({ neu: t >= T.ring ? 1 : 0, scroll: ss(seg(t, ...T.scroll)), mq: Math.floor(t * 30) * 1.2, num: t >= T.num ? 1 : 0, numX: t >= T.numX ? 1 : 0 });
    const zin = eio(seg(t, T.zoom - .1, T.zoom + .6)), zout = eio(seg(t, v(3) - .45, v(3) + .05));
    majT({ mq: Math.floor(t * 30) * 1.2, zoom: 1 + 1.9 * zin * (1 - zout), blur: t >= T.blur && t < v(3) ? 1 : 0, noImg: t >= T.noImg ? 1 : 0,
      wipe: seg(t, v(4) + .05, v(4) + .65), hdr: t >= T.hdr + .5 ? 1 : 0, ph: T.photos.filter(x => t >= x + .05).length, extra: t >= T.photos[2] + .4 ? 1 : 0, btn: t >= T.btn + .45 ? 1 : 0 });

    // chevalet-titre : se couche vers l'arrière quand on recommence
    { const p = ss(seg(t, v(4) - .1, v(4) + .4)); titre.groupe.rotation.x = -p * 1.45; titre.groupe.visible = p < .999; }
    // carte de fin : tombe et rebondit
    { const td = T.endCard, land = td + .3, p = seg(t, td, land), d = t - land; fin.groupe.visible = t >= td;
      fin.groupe.position.copy(FIN0); fin.groupe.position.y = (1 - ei(p)) * .9 + (d > 0 && d < .35 ? .015 * Math.sin(Math.PI * d / .35) * (1 - d / .35) : 0); }

    // bloc métier : surgit de l'écran vers la caméra puis se range
    { const t0 = T.hdr, p = seg(t, t0, t0 + .5), b = hero.userData.base; hero.visible = t >= t0 && t < t0 + .5;
      if (hero.visible) { const out = Math.sin(Math.PI * p) * .03; hero.position.set(b.x, b.y, b.z + out); const s = back(seg(t, t0, t0 + .22), 2.4); hero.scale.set(s, s, 1); hero.rotation.x = Math.sin(Math.PI * p) * .15; } }
    // photos : tombent d'en haut en tournoyant et se plaquent sur l'écran
    photos.forEach((m, i) => { const t1 = T.photos[i], p = seg(t, t1 - .35, t1), b = m.userData.base; m.visible = t >= t1 - .35 && t < t1 + .05;
      if (m.visible) { const q = ei(p); m.position.set(b.x + (1 - q) * .02 * (i - 1), b.y + (1 - q) * .09, b.z + (1 - q) * .05); m.rotation.set((1 - q) * .6, 0, (1 - q) * (i - 1) * .5); } });
    // bouton : sort de l'écran et reste en relief ; Gaspard l'enfonce
    { const t0 = T.btn, p = seg(t, t0, t0 + .45), b = bouton.userData.base, d = t - T.btnSlam; bouton.visible = t >= t0;
      const press = d > 0 && d < .3 ? .35 + .65 * (d / .3) : 1; const z = (.0025 + Math.sin(Math.PI * Math.min(1, p * 1.3)) * .012 * (p < 1 ? 1 : 0)) * press;
      bouton.position.set(b.x, b.y, b.z - .0025 + z); bouton.scale.set(back(seg(t, t0, t0 + .25), 2), back(seg(t, t0, t0 + .25), 2), 1); }

    // Gaspard : surgit derrière le support, saute, présente, frappe le bouton
    { const p = pop(t, T.gasPop, .5, .12), hp = hops(t, gasHops, PL.gas), sq = squash(t, hp.lands, hp.takeoffs, hp.air) * p.sq, fin2 = t >= T.finale, bb = beatBounce(t, T.finale + .3, DUR, .02);
      const air = gasHops.some(h => t > h.t0 && t < h.t1);
      const k = fin2 ? 'pouce' : (t > T.btnSlam - .25 && t < T.btnSlam + .4) ? 'frappe' : (t >= T.btnSlam + .4 && t < T.btnSlam + .5) ? 'joie' : air ? 'saut' : t < T.hdr + .3 ? 'declic' : 'presente';
      if (k !== gpk) { gpk = k; gas.pose(GP[k]); }
      const pos = t < T.gasPop + .5 ? PL.gasIn.clone().lerp(PL.gas, ss(seg(t, T.gasPop, T.gasPop + .5))) : hp.pos;
      gas.set({ pos: pos.clone().add(V(0, p.y + (fin2 ? bb.y : 0), 0)), e: p.hinge, sq: sq * (fin2 ? bb.sq : 1), yaw: -.55, vis: t >= T.gasPop });
      gas.blink((t + 1.1) % 1.9 < .12); }

    // Marc : triste devant son vieux site, décroche quand le client appelle, saute de joie
    { const bb = beatBounce(t, T.marcJoy, DUR, .03), sad = t < T.ring, jump = t >= T.marcJoy && t < T.marcJoy + .5 ? .12 * arc(seg(t, T.marcJoy, T.marcJoy + .5)) : 0;
      marc.pose(t < T.ring ? { humeur: 'triste', bras: 'bas', tel: false } : t < T.marcJoy ? { humeur: 'content', bras: 'tel', tel: true } : { humeur: 'content', bras: 'haut', tel: false });
      marc.set({ pos: PL.marc.clone().add(V(0, (sad ? 0 : bb.y) + jump, 0)), e: 1, sq: sad ? 1 : bb.sq, yaw: sad ? -.5 : .35, vis: t > w(7, 0) - .5 });
      marc.blink((t + .4) % 2.1 < .12); }

    // bulle d'appel : part du bouton, vole en arc jusqu'à Marc
    { const [a, b] = T.fly, p = seg(t, a, b), from = tel.pointEcran(.5, .93, .01), to = marc.root.position.clone().add(V(.08, .42, .05));
      const pos = from.clone().lerp(to, ss(p)); pos.y += .5 * arc(p); const s = back(seg(t, T.send, T.send + .3), 2.2) * (1 - seg(t, T.ring + .1, T.ring + .35));
      bulle.groupe.visible = t >= T.send && s > .01; bulle.groupe.position.copy(t < a ? from : pos); bulle.groupe.scale.setScalar(ECH * .5 * Math.max(.01, s));
      bulle.groupe.rotation.set(0, -.2 + Math.sin(t * 9) * .08 * (t > b ? 1 : 0), Math.sin(t * 22) * .12 * (t > b - .1 ? 1 : 0)); }
  };
}
