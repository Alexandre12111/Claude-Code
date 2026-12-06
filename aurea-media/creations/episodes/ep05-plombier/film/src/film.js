// Aurea Media, épisode 5 : « Je transforme le site d'un plombier en 30 secondes ». V5 : accroche en gros plan (le vieux site et la grimace de Gaspard),
// Gaspard vivant (respiration, regard caméra puis écran, gestes sur les mots clés, marche, synchro labiale sur l'amplitude de la voix),
// décor vivant (poussière dans le rayon, vapeur du café, horloge, plante, oiseaux), ombres de contact, Marc remodelé,
// le portable se reconstruit aussi en 3D, puis écran partagé avant / après.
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
import { creerSupportAlu, creerPlante, creerChevalet } from '../bibliotheque-3d/accessoires.js';
import { creerTasseSoucoupe, creerCarnetSpirale, creerBoitierEcouteurs, creerStylo } from '../bibliotheque-3d/bureau.js';
import { blocsEcran, creerBouton3D, creerBulle, creerIcone } from '../bibliotheque-3d/interface3d.js';
import { creerStudio } from '../bibliotheque-3d/studio.js';
import { creerPiece } from '../bibliotheque-3d/piece.js';
import { creerCleMolette, creerTuyauCuivre, creerRobinetDeco } from '../bibliotheque-3d/plomberie.js';
import { makeGaspard, makeMarc } from '../bibliotheque-3d/personnages.js';
import { creerPoussiere, creerVapeur, creerOiseau, ombreContact } from '../bibliotheque-3d/vivant.js';
import { LEVRES } from './levres.js';
import { chargerRessources, materiauPBR, instance, realiser, creerCielRue, environnement, creerVitrePluie } from '../bibliotheque-3d/realiste.js';
// V8 (rendu réaliste, piste A) : matières scannées Poly Haven (CC0), vraie rue en HDRI derrière la fenêtre, vitre mouillée, personnages en velours
const RES = await chargerRessources({ textures: ['oak_veneer_01', 'white_plaster_02', 'wood_floor'], modeles: ['adjustable_wrench', 'measuring_tape_01'], hdri: ['cobblestone_parish_road', 'palermo_sidewalk'] });
import { POSES } from '../mascotte-3d/gaspard3d.js';

export const DUR = VDUR;
export const END = { credit: VDUR + 10 };
export { VO };
export const MAT = null;
const C = K.COL, ECH = 4.75;   // 1 unité de scène = 21 cm : la bibliothèque est en mètres, mise à l'échelle par ECH
export const GLYPHS = "ÀÂÇÉÈÊËÎÏÔÙÛÜàâçéèêëîïôùûü?'…·★«»";

const v = i => VO[i].t0, e = i => VO[i].t1;
const w = (i, k) => (VO[i].w && VO[i].w[k] !== undefined) ? VO[i].w[k] : VO[i].t0 + k * .3;
// V6 : « Le téléphone de Marc ne sonne plus ». l00 Marc et son téléphone muet (pluie) · l01 le problème : son site · l02 le numéro caché
// l03 illisible, pas de photo · (silence, le soleil entre) l04 on recommence · l05 métier, chantiers · l06 le bouton · l07 son téléphone sonne
// · avant / après en musique seule · l08 l'appel à l'action, Gaspard présente la carte de fin
export const T = {
  gasPop: w(1, 0) - .15, num: w(2, 2) - .1, numX: w(2, 6), blur: w(3, 2) - .1, zoom: w(3, 2) + .35, noImg: w(3, 5),
  soleil: [e(3) + .15, v(4) + .9], declic: w(4, 2), hdr: w(5, 1) - .05, photos: [w(5, 6), w(5, 7) + .05, w(5, 8)], btn: w(6, 2) - .05, btnSlam: w(6, 5),
  send: w(7, 1), fly: [w(7, 1) + .1, w(7, 1) + .8], ring: w(7, 4) - .05, decroche: w(7, 4) + .55, split: [e(7) + .62, v(8) - .08],
};
T.marcJoy = T.split[0] - .05; T.finale = T.split[1]; T.endCard = v(8) - .45; T.allo = [T.decroche + .1, T.split[0]];
T.walk = [v(3) - 1.3, v(3) + .3];   // Gaspard marche de l'ordinateur au téléphone (pas toutes les 0,14 s)
T.pas = []; for (let k = 1; T.walk[0] + k * .14 < T.walk[1]; k++) T.pas.push(T.walk[0] + k * .14);
T.lap0 = T.split[0]; T.lapParts = [0, 1, 2, 3, 4].map(k => T.lap0 + .1 + k * .1);   // le portable passe au nouveau site derrière l'écran partagé
T.saut = [v(8) - .55, v(8) - .1];   // Gaspard saute jusqu'à la carte de fin
T.scroll = [w(2, 2) - .9, w(2, 2) - .05];   // « caché tout en bas » : la page défile jusqu'au pied de page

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



// ── pictogrammes dessinés (combiné : icône « call » de Material Design, licence Apache 2.0) ──
const COMBINE = new Path2D('M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z');
function icone(c, nom, x, y, s, col) {
  c.save(); c.translate(x, y); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  if (nom === 'tel') { c.scale(s / 24, s / 24); c.translate(-12, -12); c.fill(COMBINE); }
  else if (nom === 'goutte') { const k = s / 22; c.scale(k, k); c.beginPath(); c.moveTo(0, -10); c.bezierCurveTo(4, -4, 8, 0, 8, 4); c.arc(0, 4, 8, 0, Math.PI); c.bezierCurveTo(-8, 0, -4, -4, 0, -10); c.fill(); }
  else if (nom === 'flamme') { const k = s / 22; c.scale(k, k); c.beginPath(); c.moveTo(0, -11); c.bezierCurveTo(7, -4, 9, 2, 6, 7); c.bezierCurveTo(4, 10, -4, 10, -6, 7); c.bezierCurveTo(-9, 2, -6, -2, -3, -4); c.bezierCurveTo(-3, 0, -1, 1, 0, 1); c.bezierCurveTo(2, -3, 1, -7, 0, -11); c.fill(); }
  else if (nom === 'cle') { const k = s / 22; c.scale(k, k); c.rotate(-.78); c.lineWidth = 3.6; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, 11); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(0, -6, 5, Math.PI * .35, Math.PI * 2.65); c.stroke(); }
  else if (nom === 'bain') { const k = s / 22; c.scale(k, k); c.beginPath(); c.roundRect(-10, -1, 20, 8, 3); c.fill(); c.fillRect(-7, 6, 2.5, 4); c.fillRect(4.5, 6, 2.5, 4); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-7, -1); c.lineTo(-7, -8); c.quadraticCurveTo(-7, -11, -4, -10); c.stroke(); }
  c.restore();
}
const OR = c => { const g = c.createLinearGradient(0, 0, 0, 1); return g; };
function pilule(c, x, y, w2, h2, haut = '#f3b94e', bas = '#d68f1f') { const g = c.createLinearGradient(0, y, 0, y + h2); g.addColorStop(0, haut); g.addColorStop(1, bas); c.fillStyle = g; K.rr(c, x, y, w2, h2, h2 / 2); c.fill();
  const hl = c.createLinearGradient(0, y, 0, y + h2 * .5); hl.addColorStop(0, 'rgba(255,255,255,.35)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = hl; K.rr(c, x + 2, y + 2, w2 - 4, h2 * .5, h2 / 2 - 2); c.fill(); }
function logoM(c, x, y, t) { const g = c.createLinearGradient(x, y, x + t, y + t); g.addColorStop(0, '#f4c15c'); g.addColorStop(1, '#d08a1c'); c.fillStyle = g; K.rr(c, x, y, t, t, t * .28); c.fill(); K.txt(c, 'M', x + t / 2, y + t / 2 + 1, { size: t * .6, wt: 800, font: K.SANS, col: '#fff', align: 'center' }); }
function googleG(c, x, y, r) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#e3e5e8'; c.lineWidth = 1.2; c.stroke(); K.txt(c, 'G', x, y + 1, { size: r * 1.3, wt: 800, font: K.SANS, col: '#4285F4', align: 'center' }); }
const ETIQ = ['Salle de bain', 'Chaudière', "Fuite d'eau"];
function photoArt(c, i, x, y, w2, h2, r = 14, taille = 11) { cover(c, IMG[i], x, y, w2, h2, r); const g = c.createLinearGradient(0, y + h2 * .55, 0, y + h2); g.addColorStop(0, 'rgba(10,12,16,0)'); g.addColorStop(1, 'rgba(10,12,16,.7)');
  c.fillStyle = g; K.rr(c, x, y, w2, h2, r); c.fill(); K.txt(c, ETIQ[i], x + taille * .8, y + h2 - taille * 1.1, { size: taille, wt: 700, font: K.SANS, col: '#fff' }); }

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
export const PC_PARTS = [[860, BAR + 128, 590, 430], [80, BAR + 128, 700, 450], [90, BAR + 642, 440, 262], [550, BAR + 642, 440, 262], [1010, BAR + 642, 440, 262]];
let PC_FULL = null;
function drawPC(c, st) {
  c.clearRect(0, 0, PCW, PCH);
  if (st.lw !== undefined && PC_FULL) {
    // V5 : base du nouveau site qui balaie l'ancien, puis chaque bloc qui a atterri est recopié depuis le rendu complet
    const yy = PCH * ss(Math.min(1, st.lw));
    if (yy < PCH) drawPC(c, { ...st, lw: undefined, neu: 0 });
    c.save(); c.beginPath(); c.rect(0, 0, PCW, yy); c.clip();
    const [fc, k] = PC_FULL; c.drawImage(fc, 0, 0, fc.width, fc.height, 0, 0, PCW, PCH);
    PC_PARTS.forEach(([x, y, w2, h2], i) => { if (i < (st.lp || 0)) return; c.fillStyle = '#faf8f4'; c.fillRect(x - 4, y - 4, w2 + 8, h2 + 8); c.save(); c.setLineDash([16, 12]); c.strokeStyle = '#c3c9d1'; c.lineWidth = 4; K.rr(c, x, y, w2, h2, 24); c.stroke(); c.restore(); });
    c.restore(); if (yy > 0 && yy < PCH) { c.fillStyle = C.accent; c.fillRect(0, yy - 4, PCW, 8); }
    return;
  }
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
  c.fillStyle = '#faf8f4'; c.fillRect(0, BAR, PCW, PCH - BAR);
  // navigation
  logoM(c, 90, BAR + 26, 48);
  K.txt(c, 'Marc Plomberie', 152, BAR + 42, { size: 25, wt: 800, font: K.SANS, col: '#16181c' });
  K.txt(c, 'Plombier chauffagiste · Clamart', 152, BAR + 66, { size: 15, wt: 600, font: K.SANS, col: '#8a8f98' });
  ['Services', 'Chantiers', 'Avis', 'Contact'].forEach((m, i) => K.txt(c, m, 760 + i * 125, BAR + 52, { size: 18, wt: 600, font: K.SANS, col: '#3a3f47' }));
  c.fillStyle = '#16181c'; K.rr(c, 1282, BAR + 28, 178, 50, 25); c.fill(); icone(c, 'tel', 1314, BAR + 53, 20, '#fff'); K.txt(c, 'Appeler', 1338, BAR + 53, { size: 18, wt: 700, font: K.SANS, col: '#fff' });
  c.fillStyle = '#ece7dd'; c.fillRect(0, BAR + 100, PCW, 1.5);
  // héros : texte à gauche
  c.fillStyle = '#fff'; K.rr(c, 90, BAR + 140, 262, 40, 20); c.fill(); c.strokeStyle = '#e6e0d4'; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = '#22c55e'; c.beginPath(); c.arc(112, BAR + 160, 6, 0, 7); c.fill(); K.txt(c, 'Disponible 7j/7 à Clamart', 126, BAR + 161, { size: 16, wt: 700, font: K.SANS, col: '#1c1f24' });
  K.txt(c, 'Une fuite ?', 86, BAR + 240, { size: 66, wt: 800, font: K.SANS, col: '#16181c' });
  const w1 = K.txt(c, "J'arrive en ", 86, BAR + 314, { size: 66, wt: 800, font: K.SANS, col: '#16181c' }); K.txt(c, '30 min.', 86 + w1, BAR + 314, { size: 66, wt: 800, font: K.SANS, col: '#d6921f' });
  K.txt(c, "Dépannage 7j/7 · Devis gratuit · 25 ans d'expérience", 90, BAR + 380, { size: 21, wt: 500, font: K.SANS, col: '#5b616b' });
  pilule(c, 90, BAR + 418, 300, 70); c.fillStyle = '#fff'; c.beginPath(); c.arc(126, BAR + 453, 22, 0, 7); c.fill(); icone(c, 'tel', 126, BAR + 453, 24, '#d6921f');
  K.txt(c, 'Appeler Marc', 162, BAR + 454, { size: 25, wt: 800, font: K.SANS, col: '#fff' });
  c.strokeStyle = '#16181c'; c.lineWidth = 2.5; K.rr(c, 410, BAR + 419, 220, 68, 34); c.stroke(); K.txt(c, 'Devis gratuit', 520, BAR + 454, { size: 21, wt: 700, font: K.SANS, col: '#16181c', align: 'center' });
  googleG(c, 104, BAR + 540, 15); K.txt(c, '4,9', 128, BAR + 541, { size: 22, wt: 800, font: K.SANS, col: '#16181c' });
  K.txt(c, '★★★★★', 170, BAR + 540, { size: 20, wt: 700, font: K.SANS, col: '#f2b33d' }); K.txt(c, '48 avis Google', 290, BAR + 541, { size: 17, wt: 600, font: K.SANS, col: '#8a8f98' });
  // photo du héros et carte d'avis posée dessus
  cover(c, IMG[3], 860, BAR + 128, 590, 430, 28);
  c.fillStyle = 'rgba(0,0,0,.12)'; K.rr(c, 884, BAR + 478, 262, 64, 18); c.fill(); c.fillStyle = '#fff'; K.rr(c, 880, BAR + 472, 262, 64, 18); c.fill();
  K.txt(c, '★ 4,9', 900, BAR + 494, { size: 20, wt: 800, font: K.SANS, col: '#d6921f' }); K.txt(c, 'Clients ravis à Clamart', 900, BAR + 518, { size: 15, wt: 600, font: K.SANS, col: '#5b616b' });
  // chantiers
  K.txt(c, 'NOS DERNIERS CHANTIERS', 90, BAR + 616, { size: 15, wt: 700, font: K.MONO, col: '#8a8f98', ls: 3 }); K.txt(c, 'Voir tout →', 1450, BAR + 616, { size: 17, wt: 700, font: K.SANS, col: '#d6921f', align: 'right' });
  for (let i = 0; i < 3; i++) photoArt(c, i, 90 + i * 460, BAR + 642, 440, 262, 20, 19);
}

// ── écran du téléphone (340 × 735) : vieux site d'ordinateur réduit (illisible), puis le nouveau site mobile ──
const TW = 340, TH = 735;
export const ZT = { hero: [12, 94, 316, 232], photos: [[12, 396, 100, 118], [120, 396, 100, 118], [228, 396, 100, 118]], btn: [12, 646, 316, 64] };
function statut(c, sombre = false) {
  const k = sombre ? '#fff' : '#111';
  K.txt(c, '9:41', 40, 26, { size: 16, wt: 700, font: K.SANS, col: k });
  for (let i = 0; i < 4; i++) { c.fillStyle = k; c.fillRect(252 + i * 6, 31 - (i + 1) * 3.4, 4, (i + 1) * 3.4); }
  c.strokeStyle = k; c.lineWidth = 1.6; K.rr(c, 282, 20, 25, 12, 3.5); c.stroke(); c.fillStyle = k; K.rr(c, 284.5, 22.5, 17, 7, 1.5); c.fill();
}
const dash = (c, x, y, w2, h2, r = 14) => { c.save(); c.setLineDash([9, 7]); c.strokeStyle = '#c3c9d1'; c.lineWidth = 2.5; K.rr(c, x, y, w2, h2, r); c.stroke(); c.restore(); };
function heroArt(c, x, y, w2, h2) {
  cover(c, IMG[3], x, y, w2, h2, 22);
  const g = c.createLinearGradient(0, y + h2 * .3, 0, y + h2); g.addColorStop(0, 'rgba(14,18,24,0)'); g.addColorStop(1, 'rgba(14,18,24,.9)'); c.fillStyle = g; K.rr(c, x, y, w2, h2, 22); c.fill();
  c.fillStyle = 'rgba(255,255,255,.94)'; K.rr(c, x + 12, y + 12, 134, 26, 13); c.fill(); c.fillStyle = '#22c55e'; c.beginPath(); c.arc(x + 26, y + 25, 4.5, 0, 7); c.fill();
  K.txt(c, 'Disponible 7j/7', x + 36, y + 25.5, { size: 12, wt: 700, font: K.SANS, col: '#1c1f24' });
  K.txt(c, 'Plombier', x + 16, y + h2 - 86, { size: 34, wt: 800, font: K.SANS, col: '#fff' });
  K.txt(c, 'à Clamart', x + 16, y + h2 - 50, { size: 34, wt: 800, font: K.SANS, col: '#f5c46a' });
  K.txt(c, 'Intervention en 30 min · Devis gratuit', x + 16, y + h2 - 19, { size: 12.5, wt: 600, font: K.SANS, col: 'rgba(255,255,255,.86)' });
}
function btnArt(c, x, y, w2, h2) {
  pilule(c, x, y, w2, h2);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x + h2 / 2, y + h2 / 2, h2 / 2 - 8, 0, 7); c.fill(); icone(c, 'tel', x + h2 / 2, y + h2 / 2, 22, '#d6921f');
  K.txt(c, 'Appeler Marc', x + h2 + 6, y + h2 / 2 - 9, { size: 21, wt: 800, font: K.SANS, col: '#fff' });
  K.txt(c, 'Réponse en 2 minutes', x + h2 + 6, y + h2 / 2 + 13, { size: 11.5, wt: 600, font: K.SANS, col: 'rgba(255,255,255,.9)' });
  K.txt(c, '›', x + w2 - 24, y + h2 / 2 - 2, { size: 34, wt: 600, font: K.SANS, col: '#fff', align: 'center' });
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
    c.fillStyle = '#faf8f4'; c.fillRect(0, 0, TW, TH); statut(c);
    logoM(c, 14, 48, 36);
    K.txt(c, 'Marc Plomberie', 58, 59, { size: 17, wt: 800, font: K.SANS, col: '#16181c' }); K.txt(c, 'Plombier · Clamart', 58, 77, { size: 11.5, wt: 600, font: K.SANS, col: '#8a8f98' });
    c.fillStyle = '#16181c'; c.beginPath(); c.arc(306, 66, 17, 0, 7); c.fill(); icone(c, 'tel', 306, 66, 15, '#fff');
    const [hx, hy, hw, hh] = ZT.hero;
    if (st.hdr) { heroArt(c, hx, hy, hw, hh); googleG(c, 24, 348, 10); K.txt(c, '4,9', 40, 349, { size: 16, wt: 800, font: K.SANS, col: '#16181c' });
      K.txt(c, '★★★★★', 70, 348, { size: 14, wt: 700, font: K.SANS, col: '#f2b33d' }); K.txt(c, '48 avis Google', 150, 349, { size: 12, wt: 600, font: K.SANS, col: '#8a8f98' }); }
    else dash(c, hx, hy, hw, hh + 34, 22);
    if (st.ph) { K.txt(c, 'NOS CHANTIERS', 14, 380, { size: 11, wt: 700, font: K.MONO, col: '#8a8f98', ls: 2 }); K.txt(c, 'Voir tout →', 326, 380, { size: 12, wt: 700, font: K.SANS, col: '#d6921f', align: 'right' }); }
    ZT.photos.forEach(([x, y, w2, h2], i) => { if (st.ph > i) photoArt(c, i, x, y, w2, h2); else dash(c, x, y, w2, h2); });
    if (st.extra) { [['goutte', 'Fuite d\'eau'], ['flamme', 'Chaudière'], ['cle', 'Débouchage'], ['bain', 'Salle de bain']].forEach(([ic, m], i) => { const x = 12 + (i % 2) * 162, y = 528 + Math.floor(i / 2) * 52;
      c.fillStyle = '#fff'; K.rr(c, x, y, 154, 44, 14); c.fill(); c.strokeStyle = '#ebe5d9'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#fbf0d9'; c.beginPath(); c.arc(x + 22, y + 22, 14, 0, 7); c.fill(); icone(c, ic, x + 22, y + 22, 15, '#d6921f');
      K.txt(c, m, x + 42, y + 23, { size: 13, wt: 700, font: K.SANS, col: '#2a2e35' }); }); }
    else dash(c, 12, 528, 316, 96);
    if (st.btn) btnArt(c, ...ZT.btn); else dash(c, ...ZT.btn, 32);
    c.fillStyle = '#16181c'; K.rr(c, 120, 723, 100, 5, 2.5); c.fill();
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

  // décor : bureau en chêne dans une vraie pièce (fenêtre sur rue, étagères, horloge, lampe, plante, parquet)
  const st = creerStudio({ renderer: R, sousMainZ: .02, mur: false }); scaled(st.groupe, 0, 0);
  const piece = creerPiece({ renderer: R }); scaled(piece.groupe, 0, 0);
  { const r = creerRobinetDeco(); r.groupe.position.set(.44, .55, -.52); r.groupe.rotation.y = -.5; piece.groupe.add(r.groupe); }
  scene.fog = null;
  // V8 : matières scannées. Plateau en chêne, murs en plâtre, parquet ; la rue peinte laisse place à deux panoramas réels (gris puis soleil)
  st.plateau.material = materiauPBR(RES, 'oak_veneer_01', { rx: 2.6, ry: 1 });
  piece.groupe.traverse(o => { if (o.name === 'mur') { const [mw, mh] = o.userData.dims; o.material = materiauPBR(RES, 'white_plaster_02', { rx: Math.max(.3, mw / 1.4), ry: Math.max(.3, mh / 1.4) }); }
    if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 10) o.material = materiauPBR(RES, 'wood_floor', { repetition: 5 }); });
  piece.vue.visible = false;
  const ciel = creerCielRue(RES.hdri.cobblestone_parish_road, RES.hdri.palermo_sidewalk, { rayon: 40 }); scene.add(ciel.mesh);
  const ENV = [environnement(R, RES.hdri.cobblestone_parish_road), environnement(R, RES.hdri.palermo_sidewalk)]; scene.environment = ENV[0]; scene.environmentIntensity = .45;
  { const f = piece.fenetre; const vp = creerVitrePluie(f.l - .1, f.y1 - f.y0 - .1); vp.mesh.position.set(f.x, (f.y0 + f.y1) / 2, piece.murZ - .16 + .05 + .004); piece.groupe.add(vp.mesh); var vitrePluie = vp; }
  // lumière : soleil couchant par la fenêtre (les montants dessinent leurs ombres sur le bureau), ciel doux, lampe chaude
  const amb = new THREE.HemisphereLight('#fff1dc', '#5a4632', .55); scene.add(amb);
  const soleil = new THREE.SpotLight('#ffcf98', 7.5, 0, .34, .45, 0); soleil.position.set(-1.0 * ECH, 2.1 * ECH, -3.4 * ECH); soleil.target.position.set(.25 * ECH, 0, .05 * ECH);
  soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -.00005; soleil.shadow.normalBias = .01; soleil.shadow.camera.near = 1 * ECH; soleil.shadow.camera.far = 6 * ECH; scene.add(soleil, soleil.target);
  piece.groupe.updateMatrixWorld(); const lampeP = piece.lampe.ampoule.getWorldPosition(V());
  const lampe = new THREE.PointLight('#ffc27a', 2.4, 6, 2); lampe.position.copy(lampeP); scene.add(lampe);

  // ordinateur portable
  const [cvP, xP] = K.canvas(PCW, PCH, 1.4);
  const pc = creerPortable({ ecran: cvP, renderer: R, ouverture: 114 }); scaled(pc.groupe, -.05, -.66, .04);
  // téléphone sur son support en aluminium
  const [cvT, xT] = K.canvas(TW, TH, 3.2);
  const sup = creerSupportAlu({ inclinaison: 15 }); scaled(sup.groupe, 1.3, .42, -.32);
  const tel = creerTelephone({ ecran: cvT, renderer: R, couleur: 'titane-naturel' }); sup.groupe.add(tel.groupe); sup.pose(tel.groupe);
  // accessoires
  const tasse = scaled(creerTasseSoucoupe().groupe, -1.55, -.05, .6); scaled(creerPlante({ hauteur: .42 }).groupe, -2.25, -2.05); scaled(creerCarnetSpirale({ renderer: R }).groupe, 2.25, -1.05, -.35); scaled(creerStylo().groupe, 2.55, -.62, .5); scaled(creerBoitierEcouteurs({ ouverture: 100 }).groupe, .62, .62, .5);
  scaled(instance(RES, 'adjustable_wrench'), -1.7, .72, .3); scaled(instance(RES, 'measuring_tape_01'), 2.7, .25, .5); scaled(creerTuyauCuivre().groupe, 3.3, -1.7, .4);

  // V5 : décor vivant (en mètres, dans la pièce) : poussière dans le rayon de soleil, vapeur du café, oiseaux dans la rue
  const poussiere = creerPoussiere({ depart: [-.02, .5, -.6], arrivee: [.3, .02, .1], r: .32, nombre: 520, taille: .0028, opacite: .7 }); piece.groupe.add(poussiere.groupe);
  const vapeur = creerVapeur(); vapeur.groupe.position.y = .08; tasse.add(vapeur.groupe);
  const oiseaux = [creerOiseau(), creerOiseau({ envergure: .26 })]; oiseaux.forEach(o => piece.groupe.add(o.groupe));
  oiseaux[0].vol(T.soleil[1] - .2, T.soleil[1] + 2.8, [-1.7, .72, -2.5], [1.3, .98, -2.0], .12); oiseaux[1].vol(T.soleil[1], T.soleil[1] + 3.1, [-1.8, .62, -2.6], [1.2, .9, -2.1], .16);
  // V6 : pluie derrière la vitre et voile gris sur la rue, qui s'effacent quand le soleil entre
  const NP = 1100, pluieP = new Float32Array(NP * 6), pluieB = [];
  for (let i = 0; i < NP; i++) { const r1 = Math.sin(i * 12.9898) * 43758.5453, r2 = Math.sin(i * 78.233) * 43758.5453, r3 = Math.sin(i * 37.719) * 43758.5453;
    pluieB.push([-1.3 + 2.4 * (r1 - Math.floor(r1)), r2 - Math.floor(r2), -.95 - 1.5 * (r3 - Math.floor(r3))]); }
  const pluieG = new THREE.BufferGeometry(); pluieG.setAttribute('position', new THREE.BufferAttribute(pluieP, 3));
  const pluie = new THREE.LineSegments(pluieG, new THREE.LineBasicMaterial({ color: '#f2f6fa', transparent: true, opacity: .8, depthWrite: false })); pluie.frustumCulled = false; piece.groupe.add(pluie);
  const voileRue = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), new THREE.MeshBasicMaterial({ color: '#59626e', transparent: true, opacity: .75, depthWrite: false })); voileRue.position.set(0, .8, -2.9); piece.groupe.add(voileRue);
  const meteo = t => { const k = ss(seg(t, T.soleil[0], T.soleil[1]));
    soleil.intensity = .6 + 6.9 * k; amb.color.set('#c6cfda').lerp(new THREE.Color('#fff1dc'), k); amb.intensity = .42 + .13 * k;
    pluie.material.opacity = .6 * (1 - k); pluie.visible = k < .99; voileRue.material.opacity = .3 * (1 - k); ciel.regler(k); scene.environment = ENV[k < .5 ? 0 : 1]; scene.environmentIntensity = .45 + .15 * k; vitrePluie.anime(t, 1 - .9 * k); poussiere.groupe.material.opacity = .7 * k;
    if (pluie.visible) { for (let i = 0; i < NP; i++) { const [x, y0, z] = pluieB[i], y = 1.5 - ((y0 * 1.9 + t * 3.2) % 1.9); pluieP.set([x, y, z, x - .008, y - .13, z], i * 6); } pluieG.attributes.position.needsUpdate = true; }
    ctx.fx.sat = .72 + .38 * k; ctx.fx.warm = -.03 + .07 * k; return k; };
  // ombres de contact (unités de scène), posées sur le bureau
  const ombre = (l, p, o, x, z, ry = 0) => { const m = ombreContact(l, p, o); m.position.set(x, .004, z); m.rotation.z = ry; scene.add(m); return m; };
  ombre(1.75, 1.25, .5, -.05, -.62, -.04); ombre(.62, .7, .45, 1.3, .42, .32); ombre(.5, .5, .5, -1.55, -.05); ombre(.7, .32, .35, -1.7, .72, -.3); ombre(.9, 1.1, .2, 2.25, -1.05, .35);
  const ombreGas = ombre(.42, .34, .5, 0, 0), ombreMarc = ombre(.46, .4, .5, 0, 0);
  // écrans un peu plus lumineux : un léger halo (bloom) autour des blancs
  [pc, tel].forEach(o => o.affichage.material.color.setScalar(1.04));

  // V6 : le téléphone de Marc, posé à plat à côté de lui : écran verrouillé « Aucun appel », puis l'appel entrant
  const [cvM, xM] = K.canvas(TW, TH, 2.2);
  const drawMarcTel = appel => { const c = xM; const g = c.createLinearGradient(0, 0, 0, TH); g.addColorStop(0, appel ? '#1f3b2c' : '#2a3140'); g.addColorStop(1, appel ? '#0d1a13' : '#12151c'); c.fillStyle = g; c.fillRect(0, 0, TW, TH);
    statut(c, true); K.txt(c, '9:41', TW / 2, 150, { size: 84, wt: 700, font: K.SANS, col: '#fff', align: 'center' }); K.txt(c, 'mardi 8 décembre', TW / 2, 196, { size: 18, wt: 600, font: K.SANS, col: 'rgba(255,255,255,.8)', align: 'center' });
    if (!appel) { c.fillStyle = 'rgba(255,255,255,.16)'; K.rr(c, 18, 250, TW - 36, 70, 18); c.fill(); K.txt(c, 'Téléphone', 40, 276, { size: 14, wt: 700, font: K.SANS, col: 'rgba(255,255,255,.75)' }); K.txt(c, 'Aucun appel aujourd\'hui', 40, 302, { size: 17, wt: 700, font: K.SANS, col: '#fff' }); }
    else { K.txt(c, 'Appel entrant', TW / 2, 300, { size: 20, wt: 600, font: K.SANS, col: 'rgba(255,255,255,.8)', align: 'center' }); K.txt(c, 'Nouveau client', TW / 2, 345, { size: 34, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
      c.fillStyle = '#e5483f'; c.beginPath(); c.arc(90, 620, 34, 0, 7); c.fill(); c.fillStyle = '#34c759'; c.beginPath(); c.arc(250, 620, 34, 0, 7); c.fill(); icone(c, 'tel', 250, 620, 30, '#fff'); } };
  drawMarcTel(false); const telM = creerTelephone({ ecran: cvM, renderer: R, couleur: 'titane-noir' }); telM.majEcran(); scaled(telM.groupe, 0, 0); telM.groupe.rotation.set(-Math.PI / 2, 0, -.4); telM.groupe.position.set(-.56, .022, 1.12);
  const TELM0 = telM.groupe.position.clone(); let telMappel = false;
  const stP = {}, stT = {}; let kP = '', kT = '';
  const majP = s => { const k = JSON.stringify(s); if (k !== kP) { kP = k; drawPC(xP, s); pc.majEcran(); } };
  const majT = s => { const k = JSON.stringify(s); if (k !== kT) { kT = k; drawTel(xT, s); tel.majEcran(); } };

  // chevalet-titre devant l'ordinateur, carte de fin qui tombe devant le téléphone
  const face = (lignes, w2, h2) => { const [c, x] = K.canvas(w2, h2, 2); x.fillStyle = '#f7f4ee'; x.fillRect(0, 0, w2, h2); K.grain(x, w2, h2, 9, 3000); x.fillStyle = C.accent; x.fillRect(0, h2 - 10, w2, 10); lignes(x); return c; };
  const titre = creerChevalet({ renderer: R, largeur: .2, hauteur: .068, canevasFace: face(x => { K.txt(x, 'LE SITE DE MARC', 300, 92, { size: 74, wt: 800, font: K.SANS, align: 'center' }); K.txt(x, 'PLOMBIER · 30 SECONDES', 300, 172, { size: 32, wt: 600, col: C.accent, ls: 6, align: 'center' }); }, 600, 220) });
  scaled(titre.groupe, -.15, .55, .05); titre.groupe.visible = false;   // V4 : le titre passe par les questions à l'écran
  const fin = creerChevalet({ renderer: R, largeur: .2, hauteur: .1, inclinaison: .2, canevasFace: face(x => { K.txt(x, 'Toi aussi ?', 300, 92, { size: 58, wt: 800, font: K.SANS, align: 'center' });
    K.txt(x, 'Écris', 205, 190, { size: 46, wt: 700, font: K.SANS, col: '#6b717a', align: 'center' }); x.fillStyle = C.accent; K.rr(x, 278, 156, 170, 68, 16); x.fill(); K.txt(x, 'SITE', 363, 191, { size: 48, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
    K.txt(x, 'en commentaire', 300, 262, { size: 34, wt: 700, font: K.SANS, col: '#6b717a', align: 'center' }); }, 600, 300) });
  scaled(fin.groupe, .55, 1.12, -.12); const FIN0 = fin.groupe.position.clone();

  // éléments du nouveau site qui sortent de l'écran (enfants du téléphone : ils suivent son inclinaison)
  const { lE, hE } = tel.dims, zAv = DIM_E();
  function DIM_E() { return .00825 / 2 + .00005; }
  // V7 : blocs découpés dans le site final (bibliothèque interface3d) : ils tombent pile sur leur zone, sans jamais déborder
  const [cvF, xF] = K.canvas(TW, TH, 3.2); drawTel(xF, { wipe: 1, hdr: 1, ph: 3, extra: 1, btn: 1 });
  const BL = blocsEcran(tel, cvF, { hero: { rect: ZT.hero, ep: .004 }, p0: ZT.photos[0], p1: ZT.photos[1], p2: ZT.photos[2] }, { largeurCanevas: TW, hauteurCanevas: TH, hauteur: .03 });
  const hero = BL.hero, photos = [BL.p0, BL.p1, BL.p2];
  // le bouton d'appel : vrai bouton 3D laqué, posé sur sa zone, que Gaspard enfonce
  const [bx, by, bw, bh] = ZT.btn, bouton = creerBouton3D({ texte: 'Appeler Marc', icone: 'appel', largeur: bw / TW * lE * .97, hauteur: bh / TH * hE * .9, couleur: '#eaa63a', encre: '#ffffff', ep: .0034 });
  bouton.groupe.position.set(((bx + bw / 2) / TW - .5) * lE, (.5 - (by + bh / 2) / TH) * hE, .0002); bouton.groupe.visible = false; tel.affichage.add(bouton.groupe);

  // V5 : le nouveau site du portable, rendu une fois en entier ; ses blocs volent jusqu'à l'écran (repère de l'écran calculé une fois, charnière fixe)
  PC_FULL = K.canvas(PCW, PCH, 1.4); drawPC(PC_FULL[1], { neu: 1 });
  const PE = (u, v2) => pc.pointEcran(u, v2), ex = PE(1, .5).sub(PE(0, .5)), ey = PE(.5, 0).sub(PE(.5, 1)), LW = ex.length(), LH = ey.length();
  ex.normalize(); ey.normalize(); const ez = ex.clone().cross(ey).normalize(), qEcran = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(ex, ey, ez));
  const blocsPC = PC_PARTS.map(([x, y, w2, h2], i) => {
    const [c, cx] = K.canvas(w2, h2, 1.4); cx.drawImage(PC_FULL[0], x * 1.4, y * 1.4, w2 * 1.4, h2 * 1.4, 0, 0, w2, h2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const ep = .02, side = new THREE.MeshPhysicalMaterial({ color: '#f3efe6', roughness: .4, clearcoat: .4 });
    const m = new THREE.Mesh(new RoundedBoxGeometry(w2 / PCW * LW, h2 / PCH * LH, ep, 3, .008), [side, side, side, side, new THREE.MeshBasicMaterial({ map: t }), side]);
    m.castShadow = true; m.visible = false; scene.add(m);
    m.userData.base = pc.pointEcran((x + w2 / 2) / PCW, (y + h2 / 2) / PCH, .002).addScaledVector(ez, ep / 2); return m; });

  // V5 : écran partagé avant / après, dessiné sur un seul canevas posé au-dessus de l'image (comme les sous-titres)
  const [cvS, xS] = K.canvas(1080, 1920, 1); cvS.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;display:none;pointer-events:none';
  document.body.appendChild(cvS); const split = cvS;
  const [cA, xA] = K.canvas(TW, TH, 2.6), [cB, xB] = K.canvas(TW, TH, 2.6);
  drawTel(xA, { mq: 0, zoom: 1 }); drawTel(xB, { wipe: 1, hdr: 1, ph: 3, extra: 1, btn: 1 });
  const colonne = (c, img, lbl, coul, x, y) => {
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 60; c.shadowOffsetY = 26; c.fillStyle = '#1b1c1f'; K.rr(c, x - 14, y - 14, 468, 979, 64); c.fill(); c.restore();
    c.strokeStyle = '#8d8f94'; c.lineWidth = 3; K.rr(c, x - 12.5, y - 12.5, 465, 976, 63); c.stroke();
    c.save(); K.rr(c, x, y, 440, 951, 52); c.clip(); c.drawImage(img, x, y, 440, 951); c.restore();
    c.font = '800 54px IS'; const lw = c.measureText(lbl).width + 70; c.fillStyle = coul; K.rr(c, x + 220 - lw / 2, y - 120, lw, 80, 40); c.fill();
    K.txt(c, lbl, x + 220, y - 80, { size: 54, wt: 800, font: K.SANS, col: '#fff', align: 'center' }); };
  ctx.dom = t => { const [a, b] = T.split, on = t >= a && t < b; split.style.display = on ? 'block' : 'none'; if (!on) return;
    const pin = eo(seg(t, a, a + .4)), pout = ei(seg(t, b - .35, b)), qa = back(seg(t, a, a + .45), 1.6), qb = back(seg(t, a + .12, a + .57), 1.6);
    xS.clearRect(0, 0, 1080, 1920); xS.globalAlpha = Math.min(1, pin * 1.6) * (1 - pout); xS.fillStyle = 'rgba(18,20,24,.8)'; xS.fillRect(0, 0, 1080, 1920);
    colonne(xS, cA, 'AVANT', C.red, 64 + (1 - qa) * -620, 470 - pout * 260); colonne(xS, cB, 'APRÈS', C.green, 576 + (1 - qb) * 620, 470 - pout * 260); xS.globalAlpha = 1; };

  // personnages : Gaspard (11 cm), le présentateur, et Marc (9 cm)
  const SC = .09 / 5.9 * ECH, SCG = .10 / 5.9 * ECH;
  const gas = makeGaspard(SCG), marc = makeMarc(SC), bulle = creerIcone('appel', { pastille: true, taille: .1 });
  realiser(gas.root); realiser(marc.root); scene.add(gas.root, marc.root); bulle.groupe.scale.setScalar(ECH * .5); bulle.groupe.visible = false; scene.add(bulle.groupe);
  const GP = { content: POSES.content, declic: POSES.declic, joie: POSES.joie,
    saut: { visage: { bouche: 'rire', sourcils: .8 }, brasG: { main: [-2.0, 3.6, .5], coude: -1 }, brasD: { main: [2.0, 3.6, .5], coude: -1 }, mainG: { forme: 'ouverte' }, mainD: { forme: 'ouverte' }, queueLeve: .4 },
    frappe: { visage: { bouche: 'rire', sourcils: 1 }, brasG: { main: [-2.2, 4.6, .4], coude: -1 }, brasD: { main: [-.4, 3.2, 2.2] }, mainD: { forme: 'ouverte' }, mainG: { forme: 'poing' }, pencheAvant: .1 },
    presente: { visage: { bouche: 'sourire', regardX: -.6 }, brasG: { main: [-2.4, 3.4, .9] }, mainG: { forme: 'ouverte' } },
    pouce: { visage: { bouche: 'sourire' }, brasD: { main: [2.4, 3.2, .7] }, mainD: { forme: 'pouce' } },
    oups: { visage: { bouche: 'moue', sourcils: 1.1, froncer: .3 }, brasG: { main: [-2.5, 2.5, 1.2] }, brasD: { main: [2.5, 2.5, 1.2] }, mainG: { forme: 'ouverte' }, mainD: { forme: 'ouverte' } },
    epuise: POSES.epuise,
    beurk: { visage: { bouche: 'moue', sourcils: -.4, froncer: 1, regardX: -.7, regardY: -.1 }, brasG: { main: [-1.5, 3.3, 1.6] }, brasD: { main: [1.5, 3.3, 1.6] }, mainG: { forme: 'ouverte' }, mainD: { forme: 'ouverte' }, queueLeve: -.2 },
    non: { visage: { bouche: 'moue', sourcils: .9, froncer: .4 }, mainD: { forme: 'pointe' } },
    montre: { visage: { bouche: 'sourire', regardX: -.7 }, brasG: { main: [-2.7, 2.9, 1.1] }, mainG: { forme: 'pointe' }, brasD: { main: [2.0, 1.4, .4] } } };
  const salut = t => ({ visage: { bouche: 'sourire' }, brasD: { main: [2.0 + .4 * Math.sin(t * 11), 4.5, .6], coude: -1 }, mainD: { forme: 'salut' } });
  // synchro labiale V5 : l'ouverture de la bouche suit l'amplitude réelle de la voix (levres.js, 60 valeurs par seconde)
  const parole = t => { const i = t * 60, k = Math.floor(i); if (k < 0 || k + 1 >= LEVRES.length) return 0; return LEVRES[k] + (LEVRES[k + 1] - LEVRES[k]) * (i - k); };
  // regard : vers la caméra au début de chaque réplique, puis vers l'écran dont il parle
  const regardCam = t => { let r = 0; for (const L of VO) { const mi = L.t0 + .55 * (L.t1 - L.t0); r = Math.max(r, ss(seg(t, L.t0 - .2, L.t0 + .05)) * (1 - ss(seg(t, mi - .1, mi + .15)))); } return r; };
  // marche de l'ordinateur au téléphone, en passant devant le support
  const chemin = [V(1.0, 0, .08), V(1.38, 0, .8), V(1.88, 0, .34)], longs = [chemin[0].distanceTo(chemin[1]), chemin[1].distanceTo(chemin[2])];
  const marche = t => { const [a, b] = T.walk; if (t <= a || t >= b) return null; const u = seg(t, a, b), d = (u * .82 + ss(u) * .18) * (longs[0] + longs[1]);
    const seg0 = d < longs[0], p = seg0 ? chemin[0].clone().lerp(chemin[1], d / longs[0]) : chemin[1].clone().lerp(chemin[2], (d - longs[0]) / longs[1]);
    const dir = seg0 ? chemin[1].clone().sub(chemin[0]) : chemin[2].clone().sub(chemin[1]), phi = (t - a) / .28 * Math.PI * 2;
    return { pos: p.add(V(0, .012 * Math.abs(Math.sin(phi)), 0)), yaw: Math.atan2(dir.x, dir.z), phi }; };
  let gpk = '';
  const supW = (x, z) => { sup.groupe.updateMatrixWorld(); const p = V(x, 0, z).applyMatrix4(sup.groupe.matrixWorld); p.y = 0; return p; };
  const PL = { marc: V(-.95, 0, .92), pc: V(1.0, 0, .08), gas: V(1.88, 0, .34), gasBtn: V(1.74, 0, .5) };
  const gasHops = [
    { t0: T.btnSlam - .38, t1: T.btnSlam, from: PL.gas, to: PL.gasBtn, h: .22 },
    { t0: T.btnSlam + .55, t1: T.btnSlam + .85, from: PL.gasBtn, to: PL.gas, h: .08 },
    { t0: T.saut[0], t1: T.saut[1], from: PL.gas, to: V(1.28, 0, 1.18), h: .3 },
  ];

  // questions à l'écran (pastilles posées devant l'objectif)
  const Q = [
    ['0 APPEL CETTE SEMAINE', C.red, .35, v(1) - .15], ['LE PROBLÈME ?', C.ink, w(1, 0) - .1, v(2) - .1], ['SON NUMÉRO ?', C.ink, w(2, 0) - .1, v(3) - .15],
    ['ILLISIBLE', C.red, w(3, 2) - .05, w(3, 4) - .05], ['0 PHOTO', C.red, w(3, 5) - .05, e(3) + .1], ['ON RECOMMENCE', C.accent, w(4, 0) - .05, v(5) - .1],
    ['SON MÉTIER', C.accent, w(5, 0) - .1, w(5, 4) - .1], ['SES CHANTIERS', C.accent, w(5, 4) - .1, v(6) - .1],
    ['RÉSULTAT ?', C.green, w(7, 0) - .1, w(7, 2)],
  ].map(([s, bg, t0, t1]) => { const m = pill(world, s, { h: .05, size: 46, bg, font: K.SANS, wt: 800 }); m.castShadow = false; return { m, t0, t1 }; });
  // bulle de Marc quand il décroche (texte seul, pas de voix)
  // V7 : vraie bulle de dialogue 3D, accrochée au-dessus de la tête de Marc (ne couvre jamais son visage)
  const allo = creerBulle({ texte: '« Allô, Marc Plomberie ? »', taille: .022, largeurMax: .2, queue: 'droite' }); allo.groupe.visible = false; scene.add(allo.groupe);
  const ALLO = { haut: .04, cote: .06, ech: ECH * .36 };
  const HUD_D = .3, hudAt = (m, ny, frac, a) => { const cam = ctx.camera, hv = 2 * HUD_D * Math.tan(cam.fov * Math.PI / 360);
    const dir = V(0, ny, .5).unproject(cam).sub(cam.position).normalize(), k = HUD_D / dir.dot(V(0, 0, -1).applyQuaternion(cam.quaternion));
    m.position.copy(cam.position).addScaledVector(dir, k); m.face(cam); m.scale.setScalar(Math.max(.001, a * frac * hv / m.geometry.parameters.height)); };
  for (const m of Q.map(q => q.m)) { m.material.depthTest = false; m.material.fog = false; m.renderOrder = 10; }
  ctx.after = t => {
    for (const q of Q) { const on = t >= q.t0 && t < q.t1; q.m.visible = on; if (on) hudAt(q.m, .8, .07, back(seg(t, q.t0, q.t0 + .25), 2) * (1 - seg(t, q.t1 - .15, q.t1))); }
    { const [t0, t1] = T.allo, on = t >= t0 && t < t1; allo.groupe.visible = on;
      if (on) { allo.suivre(marc.root.position.clone().add(V(0, .46, 0)), ctx.camera, { haut: ALLO.haut, cote: ALLO.cote, echelle: ALLO.ech }); allo.pop(seg(t, t0, t0 + .35) * (1 - seg(t, t1 - .15, t1))); } }
  };
  const pillBox = m => () => { m.updateMatrixWorld(); const hw = m.w / 2, hh = m.geometry.parameters.height / 2; return [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].map(([x, y]) => V(x, y, 0).applyMatrix4(m.matrixWorld)); };
  ctx.read = Q.map((q, i) => ['q' + i, '', q.t0 + .2, q.t1, pillBox(q.m)]);

  // sons (mêmes repères que son.py)
  ev.push({ t: T.num, type: 'mark' }, { t: T.numX, type: 'nope' }, { t: T.zoom, type: 'zoom' }, { t: T.noImg, type: 'nope' }, { t: T.gasPop, type: 'pop', k: 2, big: 1 },
    { t: T.hdr, type: 'rise' }, ...T.photos.map((t, k) => ({ t, type: 'slam', k })), { t: T.btn, type: 'rise' }, { t: T.btnSlam, type: 'press' }, { t: T.fly[0], type: 'fly' },
    { t: T.ring, type: 'ring' }, { t: T.soleil[0], type: 'sun' }, { t: T.marcJoy, type: 'jump' }, { t: T.endCard + .25, type: 'titleLand' },
    ...T.pas.map(t => ({ t, type: 'step' })), ...T.lapParts.map(t => ({ t, type: 'slam' })));

  // sujets de caméra
  const prG = (p, k) => { const g = gas.root.position; p.x += (g.x - p.x) * k; p.z += (g.z - p.z) * k; return p; };
  Object.assign(ctx.subj, {
    hook: () => pc.pointEcran(.4, .35).lerp(gas.root.position.clone().add(V(0, .28, 0)), .48), pcNeuf: () => pc.pointEcran(.5, .5).lerp(marc.root.position.clone().add(V(0, .3, 0)), .15),
    gasMarche: () => gas.root.position.clone().add(V(0, .25, 0)).lerp(tel.pointEcran(.5, .5), .35),
    btnMacro: () => tel.pointEcran(.5, .9).lerp(gas.root.position.clone().add(V(0, .2, 0)), .35),
    ouverture: () => V(.2, 1.9, -1.6), pcGas: () => prG(pc.pointEcran(.5, .3), .34), pcBas: () => pc.pointEcran(.5, .62),
    tel: () => tel.pointEcran(.5, .3), telGas: () => prG(tel.pointEcran(.5, .32), .42), telImg: () => prG(tel.pointEcran(.5, .4), .3),
    telBtn: () => prG(tel.pointEcran(.55, .5), .3), marc: () => marc.root.position.clone().add(V(.25, .42, -.1)), large: () => V(.55, .95, -.9),
    marcTel: t => marc.root.position.clone().add(V(0, .38, 0)).lerp(telM.groupe.position, t > T.send ? .5 : .3),
    fin: () => fin.groupe.position.clone().setY(.5).lerp(gas.root.position.clone().add(V(0, .25, 0)), .4),
    meteo: () => gas.root.position.clone().add(V(-.12, .03, -.15)), bulle: () => bulle.groupe.position.clone(),
  });
  // mise au point : bascule de l'écran vers Gaspard pendant l'accroche, puis de Gaspard vers l'écran quand le nouveau site arrive
  const tete = () => gas.root.position.clone().add(V(0, .32, 0));
  ctx.focus = t => {
    if (t > T.gasPop - .2 && t < v(2) - .2) return pc.pointEcran(.36, .3).lerp(tete(), ss(seg(t, T.gasPop + .1, T.gasPop + .4)));
    if (t > v(5) - .3 && t < T.hdr + .4) return tete().lerp(tel.pointEcran(.5, .3), ss(seg(t, T.hdr - .15, T.hdr + .25)));
    return null; };

  // ── animation ──
  return t => {
    // écrans
    { const lw = seg(t, T.lap0, T.lap0 + .35), base = { scroll: ss(seg(t, ...T.scroll)), mq: Math.floor(t * 30) * 1.2, num: t >= T.num ? 1 : 0, numX: t >= T.numX ? 1 : 0 };
      majP(t >= T.lap0 ? { ...base, lw, lp: T.lapParts.filter(x => t >= x + .03).length } : base); }
    // blocs du portable : partent de devant l'écran (vers la caméra), tournoient et se plaquent
    blocsPC.forEach((m, i) => { const t1 = T.lapParts[i], p = seg(t, t1 - .32, t1), b = m.userData.base; m.visible = t >= t1 - .32 && t < t1 + .04;
      if (m.visible) { const q = ei(p); m.position.copy(b).addScaledVector(ez, (1 - q) * .9).addScaledVector(ey, (1 - q) * .35 * (i % 2 ? 1 : -.4)).addScaledVector(ex, (1 - q) * (i - 2) * .12);
        m.quaternion.copy(qEcran).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((1 - q) * .7, (1 - q) * .4 * (i - 2), (1 - q) * .3))); } });
    // décor vivant
    meteo(t); poussiere.anime(t); vapeur.anime(t, ctx.camera.position); oiseaux.forEach(o => o.anime(t)); piece.horloge.regler(10, 9, 38 + t); piece.plante.balance(t);
    const zin = eio(seg(t, T.zoom - .1, T.zoom + .6)), zout = eio(seg(t, v(3) - .45, v(3) + .05));
    majT({ mq: Math.floor(t * 30) * 1.2, zoom: 1 + 1.9 * zin * (1 - zout), blur: t >= T.blur && t < v(3) ? 1 : 0, noImg: t >= T.noImg ? 1 : 0,
      wipe: seg(t, v(4) + .05, v(4) + .65), hdr: t >= T.hdr + .5 ? 1 : 0, ph: T.photos.filter(x => t >= x + .05).length, extra: t >= T.photos[2] + .4 ? 1 : 0, btn: t >= T.btn + .45 ? 1 : 0 });

    // chevalet-titre : se couche vers l'arrière quand on recommence
    { titre.groupe.visible = false; }
    // carte de fin : tombe et rebondit
    { const td = T.endCard, land = td + .3, p = seg(t, td, land), d = t - land; fin.groupe.visible = t >= td;
      fin.groupe.position.copy(FIN0); fin.groupe.position.y = (1 - ei(p)) * .9 + (d > 0 && d < .35 ? .015 * Math.sin(Math.PI * d / .35) * (1 - d / .35) : 0); }

    // bloc métier : sort de l'écran vers la caméra puis se range (échelle plafonnée à 1 : aucun débordement)
    { const t0 = T.hdr, p = seg(t, t0, t0 + .5), on = t >= t0 && t < t0 + .5;
      hero.regler({ visible: on, sortie: Math.sin(Math.PI * p), echelle: .9 + .1 * eo(seg(t, t0, t0 + .22)), bascule: Math.sin(Math.PI * p) * .12 }); }
    // photos : tombent d'en haut en tournoyant et se plaquent sur l'écran
    photos.forEach((m, i) => { const t1 = T.photos[i], q = ei(seg(t, t1 - .35, t1)), on = t >= t1 - .35 && t < t1 + .05;
      m.regler({ visible: on, sortie: (1 - q) * 1.6, decalX: (1 - q) * .02 * (i - 1), decalY: (1 - q) * .09, bascule: (1 - q) * .6, roule: (1 - q) * (i - 1) * .5 }); });
    // bouton : monte de son logement, reste en relief, s'enfonce sous la main de Gaspard puis s'illumine
    { const t0 = T.btn, d = t - T.btnSlam, s0 = eo(seg(t, t0, t0 + .3)); bouton.groupe.visible = t >= t0;
      bouton.groupe.scale.set(1, 1, Math.max(.01, s0)); bouton.appuyer(d > 0 && d < .3 ? 1 - d / .3 : 0);
      bouton.lueur(d > 0 ? Math.min(1, d / .15) * (d < 1.2 ? 1 : .55 + .2 * Math.sin(t * 6)) : 0); }

    // Gaspard, présentateur V5 : grimace en gros plan, salue, montre l'ordinateur, marche jusqu'au téléphone, réagit sur les mots clés,
    // reconstruit le site, frappe le bouton puis le montre. Respiration, queue et regard vivants à chaque image.
    { const hp = hops(t, gasHops, PL.gas), mv = marche(t), avantMarche = t <= T.walk[0], fin2 = t >= T.saut[1], bb = beatBounce(t, T.saut[1] + .6, DUR, .015), pp = pop(t, T.gasPop, .45, .12);
      const air = gasHops.some(h => t > h.t0 && t < h.t1), sq = squash(t, hp.lands, hp.takeoffs, hp.air) * pp.sq;
      const k = mv ? 'marche' : air ? 'saut' : t < v(2) - .1 ? 'beurk' : t < v(3) - .1 ? 'presente' : t < w(3, 2) - .05 ? 'presente' : t < w(3, 4) - .1 ? 'oups'
        : (t > w(3, 5) - .05 && t < w(3, 5) + .75) ? 'non' : t < T.soleil[0] + .4 ? 'epuise' : t < T.declic - .15 ? 'presente'
        : t < T.hdr - .05 ? 'declic' : (t > T.btnSlam - .25 && t < T.btnSlam + .4) ? 'frappe' : (t >= T.btnSlam + .4 && t < T.btnSlam + .55) ? 'joie'
        : (t >= T.btnSlam + .55 && t < T.btnSlam + 1.4) ? 'montre' : t < T.ring ? 'presente' : t < T.saut[0] ? 'joie' : 'montre';
      let base = k === 'salut' ? salut(t) : k === 'marche' ? { visage: { bouche: 'sourire' }, pencheAvant: .1 } : GP[k];
      base = { ...base, visage: { ...(base.visage || {}) } };
      if (k === 'marche') { const c = Math.cos(mv.phi), sn = Math.sin(mv.phi);
        Object.assign(base, { piedG: [-.8, .35 * Math.max(0, sn), -.6 * c], piedD: [.8, .35 * Math.max(0, -sn), .6 * c], brasG: { main: [-2.05, 1.35, .25 + .6 * c] }, brasD: { main: [2.05, 1.35, .25 - .6 * c] } }); }
      if (k === 'non') base.brasD = { main: [1.75 + .4 * Math.sin(t * 19), 3.9, 1.2] };
      // vie : respiration, balancement, queue ; regard caméra / écran
      const rc = k === 'beurk' || k === 'marche' ? 0 : regardCam(t);
      base.etire = 1 + .02 * Math.sin(t * Math.PI * 2 / 2.4); base.penche = (base.penche || 0) + .025 * Math.sin(t * Math.PI * 2 / 3.3);
      base.queue = (base.queue || 0) + .25 * Math.sin(t * 2.4); base.queueLeve = (base.queueLeve || 0) + .08 * Math.sin(t * 1.7);
      if (!['beurk', 'oups', 'non', 'frappe'].includes(k)) { base.visage.regardX = (base.visage.regardX ?? -.55) * (1 - rc); base.visage.regardY = (base.visage.regardY ?? 0) * (1 - rc); }
      if (k === 'beurk') base.pencheAvant = -.06 - .08 * ss(seg(t, T.gasPop + .3, T.gasPop + .6));
      gas.pose(base); gas.parle(parole(t) * (air ? .4 : 1));
      const pos = mv ? mv.pos : avantMarche ? PL.pc.clone() : hp.pos.clone(), auTel = !avantMarche;
      let yaw = mv ? mv.yaw : auTel ? (fin2 ? -.25 : -.42) : -.22; if (!mv) yaw *= 1 - .45 * rc; if (k === 'non') yaw += .18 * Math.sin(t * 13);
      if (fin2) yaw = .35 * (1 - rc);
      gas.set({ pos: pos.add(V(0, pp.y + (fin2 ? bb.y : 0), 0)), e: pp.e, hinge: pp.hinge, sq: (air ? sq : pp.sq) * (fin2 ? bb.sq : 1), yaw, vis: t >= T.gasPop });
      gas.blink((t + 1.1) % 2.3 < .12 || (t > T.gasPop + 1 && t < T.gasPop + 1.1));
      ombreGas.position.set(gas.root.position.x, .004, gas.root.position.z); ombreGas.material.opacity = .5 / (1 + gas.root.position.y * 12); }

    // Marc : triste devant son vieux site, décroche quand le client appelle, saute de joie
    { const bb = beatBounce(t, T.marcJoy, DUR, .03), sad = t < T.ring, jump = t >= T.marcJoy && t < T.marcJoy + .5 ? .12 * arc(seg(t, T.marcJoy, T.marcJoy + .5)) : 0;
      marc.pose(t < T.ring ? { humeur: 'triste', bras: 'bas', tel: false } : t < T.decroche ? { humeur: 'content', bras: 'bas', tel: false, regardX: -.6 } : t < T.marcJoy ? { humeur: 'content', bras: 'tel', tel: true, regardX: 0 } : { humeur: 'joie', bras: 'haut', tel: false, regardX: 0 });
      // son téléphone sur le bureau : muet, puis il vibre et affiche l'appel ; Marc le prend
      { const ap = t >= T.ring; if (ap !== telMappel) { telMappel = ap; drawMarcTel(ap); telM.majEcran(); } telM.groupe.visible = t < T.decroche;
        telM.groupe.position.copy(TELM0); if (ap) { telM.groupe.position.x += .012 * Math.sin(t * 95); telM.groupe.rotation.z = -.4 + .03 * Math.sin(t * 80); } }
      marc.anime(t);
      marc.set({ pos: PL.marc.clone().add(V(0, (sad ? 0 : bb.y) + jump, 0)), e: 1, sq: sad ? 1 : bb.sq, yaw: sad ? .55 : t < T.decroche ? .4 : .2, vis: true });
      marc.blink((t + .4) % 2.1 < .12); ombreMarc.position.set(marc.root.position.x, .004, marc.root.position.z); ombreMarc.visible = marc.root.visible; }

    // bulle d'appel : part du bouton, vole en arc jusqu'à Marc
    { const [a, b] = T.fly, p = seg(t, a, b), from = tel.pointEcran(.5, .93, .01), to = telM.groupe.position.clone().add(V(0, .12, 0));
      const pos = from.clone().lerp(to, ss(p)); pos.y += .55 * arc(p); pos.z -= .45 * arc(p); /* arc vers le fond : la bulle ne frôle pas la caméra */ const s = back(seg(t, T.send, T.send + .3), 2.2) * (1 - seg(t, T.ring + .1, T.ring + .35));
      bulle.groupe.visible = t >= T.send && s > .01; bulle.groupe.position.copy(t < a ? from : pos); bulle.groupe.scale.setScalar(ECH * .42 * Math.max(.01, s));
      bulle.groupe.rotation.set(0, -.2 + Math.sin(t * 9) * .08 * (t > b ? 1 : 0), Math.sin(t * 22) * .12 * (t > b - .1 ? 1 : 0)); }
  };
}
