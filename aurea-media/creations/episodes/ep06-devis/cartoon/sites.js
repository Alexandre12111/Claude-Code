// Épisode 6 cartoon : écrans du téléphone (340 × 735), dessinés en Canvas 2D.
// Le site de Marc est celui de l'épisode 5 (même code, ../../ep05-plombier/cartoon/sites.js) ; ici on ajoute
// la version « 22 h » (bouton Appeler grisé), le bas de page sans formulaire, la page qui se ferme,
// la demande de devis en trois questions avec photo, et l'écran « Demande envoyée ».
import * as S from '../../ep05-plombier/cartoon/sites.js';
const { K, IMG, cover, icone, pilule, logoM, dash, ss, clamp, TW, TH } = S;
const SANS = K.SANS;

function statut(c, heure, sombre = false) {
  const k = sombre ? '#fff' : '#111';
  K.txt(c, heure, 40, 26, { size: 16, wt: 700, font: SANS, col: k });
  for (let i = 0; i < 4; i++) { c.fillStyle = k; c.fillRect(252 + i * 6, 31 - (i + 1) * 3.4, 4, (i + 1) * 3.4); }
  c.strokeStyle = k; c.lineWidth = 1.6; K.rr(c, 282, 20, 25, 12, 3.5); c.stroke(); c.fillStyle = k; K.rr(c, 284.5, 22.5, sombre ? 9 : 17, 7, 1.5); c.fill();
}
const barreBas = (c, col = '#16181c') => { c.fillStyle = col; K.rr(c, 120, 723, 100, 5, 2.5); c.fill(); };

// ── le site de Marc à 22 h : badge « Fermé », bouton Appeler grisé, puis le bas de page (aucun formulaire) ──
function pageNuit(c, st) {
  S.drawTel(c, { wipe: 1, hdr: true, ph: 3, extra: true, btn: true });
  c.fillStyle = '#faf8f4'; c.fillRect(0, 0, TW, 40); statut(c, '22:04');
  // le badge « Disponible 7j/7 » devient « Fermé »
  const g = st.grise || 0;
  if (g > 0) {
    c.fillStyle = '#fff'; K.rr(c, 24, 106, 150, 26, 13); c.fill(); c.fillStyle = '#e5484d'; c.beginPath(); c.arc(38, 119, 4.5, 0, 7); c.fill();
    K.txt(c, 'Fermé · rouvre à 8 h', 48, 119.5, { size: 12, wt: 700, font: SANS, col: '#1c1f24' });
    // bouton grisé
    const [x, y, w, h] = S.ZT.btn;
    c.save(); c.globalAlpha = ss(g);
    c.fillStyle = '#c9ccd2'; K.rr(c, x, y, w, h, h / 2); c.fill();
    c.fillStyle = '#eef0f3'; c.beginPath(); c.arc(x + h / 2, y + h / 2, h / 2 - 8, 0, 7); c.fill(); icone(c, 'tel', x + h / 2, y + h / 2, 22, '#9aa0a8');
    K.txt(c, 'Appeler Marc', x + h + 6, y + h / 2 - 9, { size: 21, wt: 800, font: SANS, col: '#f4f5f7' });
    K.txt(c, 'Fermé · rouvre à 8 h', x + h + 6, y + h / 2 + 13, { size: 11.5, wt: 700, font: SANS, col: '#f4f5f7' });
    c.restore();
  }
}
function pageBas(c) {
  c.fillStyle = '#faf8f4'; c.fillRect(0, 0, TW, TH);
  K.txt(c, 'HORAIRES', 20, 70, { size: 11, wt: 700, font: K.MONO, col: '#8a8f98', ls: 2 });
  [['Lundi au vendredi', '8 h · 18 h'], ['Samedi', '9 h · 12 h'], ['Dimanche', 'Fermé']].forEach(([j, h], i) => {
    K.txt(c, j, 20, 102 + i * 32, { size: 15, wt: 600, font: SANS, col: '#2a2e35' }); K.txt(c, h, 320, 102 + i * 32, { size: 15, wt: 700, font: SANS, col: i === 2 ? '#e5484d' : '#2a2e35', align: 'right' });
    c.fillStyle = '#ebe5d9'; c.fillRect(20, 118 + i * 32, 300, 1.5); });
  K.txt(c, 'NOUS CONTACTER', 20, 238, { size: 11, wt: 700, font: K.MONO, col: '#8a8f98', ls: 2 });
  c.fillStyle = '#fff'; K.rr(c, 14, 256, 312, 64, 16); c.fill(); c.strokeStyle = '#ebe5d9'; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = '#fbf0d9'; c.beginPath(); c.arc(46, 288, 18, 0, 7); c.fill(); icone(c, 'tel', 46, 288, 18, '#d6921f');
  K.txt(c, 'Par téléphone', 74, 280, { size: 15, wt: 800, font: SANS, col: '#16181c' }); K.txt(c, 'aux heures d\'ouverture', 74, 299, { size: 12, wt: 600, font: SANS, col: '#8a8f98' });
  // la place vide du formulaire
  dash(c, 14, 340, 312, 250, 18);
  K.txt(c, '?', 170, 465, { size: 90, wt: 800, font: SANS, col: '#dfe2e7', align: 'center' });
  // pied de page
  c.fillStyle = '#16181c'; c.fillRect(0, 620, TW, TH - 620); logoM(c, 20, 644, 30);
  K.txt(c, 'Marc Plomberie', 60, 652, { size: 14, wt: 800, font: SANS, col: '#fff' }); K.txt(c, 'Clamart · depuis 1999', 60, 670, { size: 11, wt: 600, font: SANS, col: '#9aa0a8' });
  K.txt(c, '© 2026 · Mentions légales', 170, 700, { size: 10, wt: 600, font: SANS, col: '#6b7079', align: 'center' });
  c.fillStyle = 'rgba(250,248,244,.96)'; c.fillRect(0, 0, TW, 40); statut(c, '22:05'); barreBas(c, '#fff');
}
function accueil(c, heure) {   // écran d'accueil sombre, après la fermeture de la page
  const g = c.createLinearGradient(0, 0, TW, TH); g.addColorStop(0, '#1d2340'); g.addColorStop(1, '#3a2a55'); c.fillStyle = g; c.fillRect(0, 0, TW, TH);
  K.txt(c, heure, 170, 150, { size: 64, wt: 800, font: SANS, col: 'rgba(255,255,255,.92)', align: 'center' });
  K.txt(c, 'mardi 8 décembre', 170, 196, { size: 16, wt: 600, font: SANS, col: 'rgba(255,255,255,.7)', align: 'center' });
  statut(c, '', true); barreBas(c, '#fff');
}

// ── la demande de devis : trois questions et une photo ──
const PB = [['goutte', 'Fuite d\'eau'], ['cle', 'WC bouché'], ['flamme', 'Chauffe-eau'], ['bain', 'Autre']];
const QD = ['Urgent', 'Cette semaine', 'Plus tard'];
function chip(c, x, y, w, h, txt, sel, ic) {
  c.fillStyle = sel ? '#fff4dc' : '#fff'; K.rr(c, x, y, w, h, 14); c.fill(); c.strokeStyle = sel ? '#d6921f' : '#e6e1d6'; c.lineWidth = sel ? 3 : 1.5; c.stroke();
  let tx = x + 14;
  if (ic) { c.fillStyle = sel ? '#f3b94e' : '#fbf0d9'; c.beginPath(); c.arc(x + 22, y + h / 2, 13, 0, 7); c.fill(); icone(c, ic, x + 22, y + h / 2, 14, sel ? '#fff' : '#d6921f'); tx = x + 42; }
  K.txt(c, txt, tx, y + h / 2 + 1, { size: 13.5, wt: 700, font: SANS, col: '#2a2e35' });
  if (sel) { c.fillStyle = '#d6921f'; c.beginPath(); c.arc(x + w - 14, y + h / 2, 8, 0, 7); c.fill(); K.tick(c, x + w - 14, y + h / 2, 9, '#fff', 2.6); }
}
function titreBloc(c, n, txt, y, actif, fait) {
  c.fillStyle = fait ? '#22a05a' : actif ? '#f3b94e' : '#dfe2e7'; c.beginPath(); c.arc(26, y, 12, 0, 7); c.fill();
  if (fait) K.tick(c, 26, y, 12, '#fff', 3); else K.txt(c, String(n), 26, y + 1, { size: 13, wt: 800, font: SANS, col: actif ? '#16181c' : '#8a8f98', align: 'center' });
  K.txt(c, txt, 46, y + 1, { size: 17, wt: 800, font: SANS, col: actif || fait ? '#16181c' : '#a3a8b0' });
}
// st : { n (blocs visibles 0..4), sel1, cp (0..1 frappe du code postal), sel3, photo (0..1), envoi (0..1 bouton pressé) }
function formulaire(c, st) {
  c.fillStyle = '#faf8f4'; c.fillRect(0, 0, TW, TH); statut(c, st.heure || '22:41');
  logoM(c, 14, 46, 34); K.txt(c, 'Demande de devis', 58, 56, { size: 17, wt: 800, font: SANS, col: '#16181c' });
  K.txt(c, 'Marc vous rappelle en premier', 58, 74, { size: 11.5, wt: 600, font: SANS, col: '#8a8f98' });
  // barre de progression
  const fait = (st.sel1 ? 1 : 0) + (st.cp >= 1 ? 1 : 0) + (st.sel3 ? 1 : 0) + (st.photo >= 1 ? 1 : 0);
  c.fillStyle = '#ebe5d9'; K.rr(c, 14, 94, 312, 8, 4); c.fill(); c.fillStyle = '#f3b94e'; K.rr(c, 14, 94, 312 * fait / 4, 8, 4); c.fill();
  const n = st.n ?? 4;
  // 1. Quel problème ?
  if (n >= 1) { titreBloc(c, 1, 'Quel problème ?', 128, !st.sel1, !!st.sel1);
    PB.forEach(([ic, m], i) => chip(c, 14 + (i % 2) * 159, 146 + Math.floor(i / 2) * 50, 153, 42, m, st.sel1 && i === 0, ic)); }
  else dash(c, 14, 116, 312, 128, 16);
  // 2. Où ?
  if (n >= 2) { titreBloc(c, 2, 'Où ?', 268, st.sel1 && st.cp < 1, st.cp >= 1);
    c.fillStyle = '#fff'; K.rr(c, 14, 284, 312, 44, 14); c.fill(); c.strokeStyle = st.cp > 0 && st.cp < 1 ? '#d6921f' : '#e6e1d6'; c.lineWidth = st.cp > 0 && st.cp < 1 ? 2.5 : 1.5; c.stroke();
    const cible = '92140 Clamart', k = Math.round(cible.length * clamp(st.cp || 0)), v = cible.slice(0, k);
    if (k === 0) K.txt(c, 'Code postal', 28, 307, { size: 14, wt: 600, font: SANS, col: '#a3a8b0' });
    else { const w = K.txt(c, v, 28, 307, { size: 15, wt: 700, font: SANS, col: '#16181c' }); if (st.cp < 1) { c.fillStyle = '#d6921f'; c.fillRect(30 + w, 296, 2, 22); } }
    if (st.cp >= 1) { c.fillStyle = '#22a05a'; c.beginPath(); c.arc(306, 306, 9, 0, 7); c.fill(); K.tick(c, 306, 306, 10, '#fff', 2.6); } }
  else dash(c, 14, 256, 312, 74, 16);
  // 3. Pour quand ?
  if (n >= 3) { titreBloc(c, 3, 'Pour quand ?', 356, st.cp >= 1 && !st.sel3, !!st.sel3);
    QD.forEach((m, i) => { const w = [86, 118, 96][i], x = 14 + [0, 92, 216][i]; chip(c, x, 372, w, 40, m, st.sel3 && i === 0); }); }
  else dash(c, 14, 344, 312, 70, 16);
  // + une photo
  if (n >= 4) { titreBloc(c, '+', 'Et une photo', 440, st.sel3 && !(st.photo >= 1), st.photo >= 1);
    const p = clamp(st.photo || 0);
    if (p <= 0) { dash(c, 14, 456, 312, 120, 16); c.fillStyle = '#fbf0d9'; c.beginPath(); c.arc(170, 504, 20, 0, 7); c.fill();
      c.strokeStyle = '#d6921f'; c.lineWidth = 2.6; K.rr(c, 158, 496, 24, 17, 4); c.stroke(); c.beginPath(); c.arc(170, 504.5, 5, 0, 7); c.stroke();
      K.txt(c, 'Ajouter une photo', 170, 546, { size: 13, wt: 700, font: SANS, col: '#8a8f98', align: 'center' }); }
    else { c.save(); c.globalAlpha = ss(p); const s = .8 + .2 * ss(p); c.translate(170, 516); c.scale(s, s); c.translate(-170, -516);
      cover(c, IMG[2], 14, 456, 312, 120, 16); c.fillStyle = 'rgba(10,12,16,.5)'; K.rr(c, 24, 546, 132, 22, 11); c.fill();
      K.txt(c, 'fuite-evier.jpg', 34, 557.5, { size: 11, wt: 700, font: SANS, col: '#fff' }); c.restore(); } }
  else dash(c, 14, 428, 312, 150, 16);
  // bouton Envoyer
  const pret = fait >= 4, e = clamp(st.envoi || 0);
  if (pret) { c.save(); const s = 1 - .05 * Math.sin(Math.PI * e); c.translate(170, 636); c.scale(s, s); c.translate(-170, -636);
    pilule(c, 14, 604, 312, 64, '#3fc47a', '#1f9d55'); K.txt(c, 'Envoyer ma demande', 170, 636, { size: 19, wt: 800, font: SANS, col: '#fff', align: 'center' }); c.restore(); }
  else { c.fillStyle = '#e6e8ec'; K.rr(c, 14, 604, 312, 64, 32); c.fill(); K.txt(c, 'Envoyer ma demande', 170, 636, { size: 19, wt: 800, font: SANS, col: '#a3a8b0', align: 'center' }); }
  K.txt(c, 'Gratuit · sans engagement · 30 secondes', 170, 690, { size: 11, wt: 600, font: SANS, col: '#8a8f98', align: 'center' });
  barreBas(c);
}
function envoyee(c, st) {
  c.fillStyle = '#faf8f4'; c.fillRect(0, 0, TW, TH); statut(c, st.heure || '22:41');
  const a = clamp(st.ok || 0), s = .4 + .6 * (1 - Math.pow(1 - a, 3)) + .08 * Math.sin(a * Math.PI);
  c.save(); c.translate(170, 230); c.scale(s, s); c.fillStyle = '#e3f6ea'; c.beginPath(); c.arc(0, 0, 78, 0, 7); c.fill(); c.fillStyle = '#22a05a'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); K.tick(c, 0, 0, 60, '#fff', 10); c.restore();
  K.txt(c, 'Demande envoyée !', 170, 352, { size: 25, wt: 800, font: SANS, col: '#16181c', align: 'center' });
  K.txt(c, 'Marc vous rappelle dès 8 h.', 170, 384, { size: 15, wt: 600, font: SANS, col: '#5b616b', align: 'center' });
  c.fillStyle = '#fff'; K.rr(c, 24, 420, 292, 150, 18); c.fill(); c.strokeStyle = '#ebe5d9'; c.lineWidth = 1.5; c.stroke();
  [['goutte', 'Fuite d\'eau'], ['tel', '92140 Clamart'], ['flamme', 'Urgent']].forEach(([ic, m], i) => {
    c.fillStyle = '#fbf0d9'; c.beginPath(); c.arc(50, 450 + i * 36, 13, 0, 7); c.fill(); icone(c, ic, 50, 450 + i * 36, 14, '#d6921f');
    K.txt(c, m, 72, 451 + i * 36, { size: 14, wt: 700, font: SANS, col: '#2a2e35' }); });
  cover(c, IMG[2], 236, 434, 66, 92, 10);
  barreBas(c);
}

// ── point d'entrée unique : st.ecran choisit l'écran ; st.ferme (0..1) fait monter la page et la réduire ──
function drawEcran(c, st) {
  c.clearRect(0, 0, TW, TH);
  const dessine = () => {
    if (st.ecran === 'nuit') pageNuit(c, st);
    else if (st.ecran === 'bas') pageBas(c);
    else if (st.ecran === 'form') formulaire(c, st);
    else if (st.ecran === 'envoyee') envoyee(c, st);
    else accueil(c, st.heure || '22:06');
  };
  // défilement du haut de la page vers le bas : les deux écrans glissent
  if (st.ecran === 'nuit' && st.scroll > 0) {
    const u = ss(st.scroll);
    c.save(); c.translate(0, -u * TH); pageNuit(c, st); c.translate(0, TH); pageBas(c); c.restore(); return;
  }
  if (st.ferme > 0) {
    const u = ss(st.ferme);
    accueil(c, '22:06');
    c.save(); c.globalAlpha = 1 - u; c.translate(170, 367 - u * 520); c.scale(1 - .45 * u, 1 - .45 * u); c.translate(-170, -367);
    c.beginPath(); c.roundRect(0, 0, TW, TH, 40 * u); c.clip(); dessine(); c.restore(); return;
  }
  dessine();
}

export { drawEcran, TW, TH };
