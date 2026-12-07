// Épisode 5 cartoon : le vieux site et le nouveau site de Marc (fictifs), dessinés en Canvas 2D.
// Code repris tel quel de film/src/film.js (V8) pour que les deux sites soient identiques d'une version à l'autre.
const COL = { ink: '#20252b', accent: '#c9962a', red: '#d23a3a', green: '#3c9c6e' };
const MONO = 'PM, IS, monospace', SANS = 'IS, sans-serif';
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
function txt(c, s, x, y, o = {}) {
  c.font = `${o.wt || 500} ${o.size || 20}px ${o.font || MONO}`; c.fillStyle = o.col || COL.ink;
  c.textAlign = o.align || 'left'; c.textBaseline = 'middle';
  c.letterSpacing = (o.ls || 0) + 'px'; c.fillText(s, x, y); c.letterSpacing = '0px';
  return c.measureText(s).width;
}
function tick(c, x, y, s, col, lw = 6) {
  c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - s * .45, y); c.lineTo(x - s * .12, y + s * .32); c.lineTo(x + s * .5, y - s * .38); c.stroke();
}
function cross(c, x, y, s, col, lw = 6) {
  c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - s / 2, y - s / 2); c.lineTo(x + s / 2, y + s / 2); c.moveTo(x + s / 2, y - s / 2); c.lineTo(x - s / 2, y + s / 2); c.stroke();
}
const K = { COL, MONO, SANS, rr, txt, cross, tick };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
// ── photos de chantiers (Unsplash, voir CREDITS) ──
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const IMG = await Promise.all(['../film/img/plomb-1.webp', '../film/img/plomb-2.webp', '../film/img/plomb-3.webp', '../film/img/plomb-hero.webp'].map(u => new URL(u, import.meta.url).href).map(loadImg));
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
  if (st.num) { c.save(); c.setLineDash([7, 5]); c.strokeStyle = COL.red; c.lineWidth = 4; K.rr(c, x0 + 60, y0 + 474, 170, 42, 8); c.stroke(); c.restore(); }
  if (st.numX) K.cross(c, x0 + 252, y0 + 495, 34, COL.red, 7);
  if (st.noImg) for (let i = 0; i < 3; i++) K.cross(c, x0 + 51 + i * 96, y0 + 359, 30, COL.red, 6);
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
const PC_PARTS = [[860, BAR + 128, 590, 430], [80, BAR + 128, 700, 450], [90, BAR + 642, 440, 262], [550, BAR + 642, 440, 262], [1010, BAR + 642, 440, 262]];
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
    c.restore(); if (yy > 0 && yy < PCH) { c.fillStyle = COL.accent; c.fillRect(0, yy - 4, PCW, 8); }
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
const ZT = { hero: [12, 94, 316, 232], photos: [[12, 396, 100, 118], [120, 396, 100, 118], [228, 396, 100, 118]], btn: [12, 646, 316, 64] };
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
  c.fillStyle = COL.accent; c.fillRect(0, yy - 3, TW, 6);
}


export { drawTel, drawPC, drawOldPage, ZT, PCW, PCH, TW, TH, K, IMG, cover, icone, pilule, logoM, googleG, photoArt, heroArt, btnArt, dash, ss, clamp };
