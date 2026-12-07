// Épisode 6 V4.3 : l'accroche (gros plan du siphon qui cède sous l'évier) et la couche d'effets qui dynamise tout le film :
// secousses de caméra, coups de zoom, transitions fouettées, flashs, lignes de vitesse, mots qui claquent, fuites de lumière.
// Tout se calcule à partir du temps t, sans mémoire d'une image à l'autre (le film se rend en morceaux parallèles).

var ACC = { fin: .93, eclate: .27, slam22: .45, atterrit: 1.14 };   // la première réplique commence à 1,0 s
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const OLx = '#1e0f0d', EAU = '#8cd0f2', EAU_T = '#2f6f96';

// ---------- construction ----------
async function construireEffets() {
  $('defs').insertAdjacentHTML('beforeend', `
    <filter id="fouet" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur id="fouetB" stdDeviation="0 0"/></filter>
    <radialGradient id="fxRouge" cx=".5" cy=".5" r=".72"><stop offset=".35" stop-color="#ff2a3a" stop-opacity="0"/><stop offset="1" stop-color="#ff2a3a" stop-opacity=".85"/></radialGradient>
    <radialGradient id="fxLeakA" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb35c" stop-opacity=".95"/><stop offset=".55" stop-color="#ff7a3d" stop-opacity=".45"/><stop offset="1" stop-color="#ff5d3d" stop-opacity="0"/></radialGradient>
    <radialGradient id="fxLeakB" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff8fb8" stop-opacity=".8"/><stop offset="1" stop-color="#ff5d8f" stop-opacity="0"/></radialGradient>
    <radialGradient id="fxGoutte" cx=".42" cy=".38" r=".62"><stop offset="0" stop-color="#e9f6ff" stop-opacity=".18"/><stop offset=".7" stop-color="#bfe2ff" stop-opacity=".22"/><stop offset=".92" stop-color="#0d1a26" stop-opacity=".38"/><stop offset="1" stop-color="#0d1a26" stop-opacity="0"/></radialGradient>
    <radialGradient id="fxFaisceau" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#bcd4ff" stop-opacity=".55"/><stop offset="1" stop-color="#bcd4ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="fxFond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140c0b"/><stop offset=".45" stop-color="#2a1d1a"/><stop offset="1" stop-color="#1b1210"/></linearGradient>`);
  // tout le décor passe dans un groupe « monde » que l'on secoue, zoome et fouette
  const svg = $('svg'), monde = document.createElementNS(SVGNS, 'g'); monde.id = 'monde';
  svg.insertBefore(monde, PIECES.cuisineN.g);
  const acc = el(monde, accrocheFond()); acc.id = 'accroche'; PIECES.accroche = { g: acc };
  for (const k in PIECES) monde.appendChild(PIECES[k].g);
  monde.appendChild($('haut')); monde.appendChild($('separation'));
  // calques au dessus de tout : effets (lignes, lumière), mots qui claquent, gouttes sur l'objectif, flash coloré
  $('flash').insertAdjacentHTML('beforebegin', `<g id="fxGlobal"></g><g id="fxSlam"></g><g id="objectif"></g><rect id="flashFx" width="1080" height="1920" fill="#fff" opacity="0"/>`);
  const c = document.createElement('canvas').getContext('2d');
  window.mesure = (txt, taille) => { c.font = `800 ${taille}px IS`; return c.measureText(txt).width; };
}
function effetsRaz() {
  for (const id of ['fxGlobal', 'fxSlam', 'objectif']) if ($(id)) $(id).innerHTML = '';
  if ($('monde')) { $('monde').removeAttribute('transform'); $('monde').removeAttribute('filter'); }
  op('flashFx', 0);
}

// ---------- L'ACCROCHE : sous l'évier, le siphon tremble, puis cède et arrose l'objectif ----------
const TUYAU = { x: 430, ecrou: 745, cu: { x: 600, y: 1090 }, r: 170 };
function tube(d, larg = 156) {
  // tuyau en PVC à la manière du décor : contour sombre puis bandes de plus en plus claires vers l'axe (cylindre en aplats)
  return `<path d="${d}" stroke="${OLx}" stroke-width="${larg + 20}" fill="none" stroke-linejoin="round"/>`
    + [['#b9b1a2', 1], ['#cdc6b8', .8], ['#ddd7cc', .58], ['#ebe7df', .34], ['#f8f6f2', .12]].map(([c, k]) => `<path d="${d}" stroke="${c}" stroke-width="${(larg * k).toFixed(1)}" fill="none" stroke-linejoin="round"/>`).join('');
}
function accrocheFond() {
  // intérieur du caisson sous l'évier, la nuit : planches, produits ménagers flous, faisceau froid venu de la cuisine
  let o = `<rect x="-200" y="-200" width="1480" height="2320" fill="url(#fxFond)"/>`;
  for (let i = 0; i < 8; i++) o += `<rect x="${-200 + i * 190}" y="-200" width="186" height="2320" fill="${i % 2 ? '#2c1f1b' : '#271b18'}"/><path d="M${-14 + i * 190},-200 L${-14 + i * 190},2120" stroke="#1a110f" stroke-width="6"/>`;
  o += `<rect x="-200" y="-200" width="1480" height="300" fill="#120a09"/><path d="M-200,100 L1280,100" stroke="${OLx}" stroke-width="10"/>`;
  o += `<g filter="url(#flou8)"><rect x="40" y="1380" width="250" height="520" rx="40" fill="#d85b4a"/><rect x="110" y="1300" width="110" height="110" fill="#f2efe8"/>
    <rect x="800" y="1500" width="340" height="300" fill="#e6c86a"/><rect x="620" y="1720" width="200" height="120" rx="20" fill="#7fb06a"/>
    <ellipse cx="200" cy="1640" rx="40" ry="140" fill="#fff" opacity=".25"/></g>`;
  o += `<ellipse cx="760" cy="420" rx="620" ry="760" fill="url(#fxFaisceau)" style="mix-blend-mode:screen"/>`;
  // tuyau d'évacuation qui descend de la bonde, siphon en U, remontée et départ vers le mur
  const { x, cu, r } = TUYAU;
  o += `<g id="acc-haut">${tube(`M${x},-60 L${x},${TUYAU.ecrou}`)}</g>`;
  o += `<g id="acc-bas">${tube(`M${x},${TUYAU.ecrou + 40} L${x},${cu.y} A${r},${r} 0 0 0 ${cu.x + r},${cu.y} L${cu.x + r},860 A140,140 0 0 1 ${cu.x + r + 140},720 L1200,720`)}
    <rect x="${x - 112}" y="${TUYAU.ecrou - 20}" width="224" height="104" rx="18" fill="#cfc7b8" stroke="${OLx}" stroke-width="10"/>
    ${[-74, -37, 0, 37, 74].map(dx => `<path d="M${x + dx},${TUYAU.ecrou - 10} L${x + dx},${TUYAU.ecrou + 74}" stroke="#a99f8e" stroke-width="9" stroke-linecap="round"/>`).join('')}
    <path d="M${x - 96},${TUYAU.ecrou - 6} L${x + 96},${TUYAU.ecrou - 6}" stroke="#fff" stroke-width="6" opacity=".6" stroke-linecap="round"/></g>`;
  o += `<g id="acc-eau"></g>`;
  return o;
}
function goutteForme(x, y, s, ang = 0, op = 1) {
  return `<path transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${s.toFixed(3)})" d="M0,-30 c8,13 13,22 13,29 c0,9 -6,14 -13,14 c-7,0 -13,-5 -13,-14 c0,-7 5,-16 13,-29 z" fill="${EAU}" stroke="${EAU_T}" stroke-width="${(4 / Math.max(.4, s)).toFixed(2)}" opacity="${op.toFixed(3)}"/>`;
}
function jetEffile(x0, y0, cx, cy, x1, y1, w0, w1, u, graine) {
  const P = k => ({ x: (1 - k) * (1 - k) * x0 + 2 * k * (1 - k) * cx + k * k * x1, y: (1 - k) * (1 - k) * y0 + 2 * k * (1 - k) * cy + k * k * y1 });
  const G = [], D = [];
  for (let i = 0; i <= 12; i++) {
    const k = i / 12, p = P(k), q = P(Math.min(1, k + .01)), r = P(Math.max(0, k - .01)), l = Math.hypot(q.x - r.x, q.y - r.y) || 1;
    const nx = -(q.y - r.y) / l, ny = (q.x - r.x) / l, w = (w0 + (w1 - w0) * k) * (1 + .12 * Math.sin(u * 40 + i * 1.3 + graine)) / 2;
    G.push(`${(p.x + nx * w).toFixed(1)},${(p.y + ny * w).toFixed(1)}`); D.unshift(`${(p.x - nx * w).toFixed(1)},${(p.y - ny * w).toFixed(1)}`);
  }
  const fin = P(1), d = `M${x0},${y0} Q${cx.toFixed(0)},${cy.toFixed(0)} ${x1.toFixed(0)},${y1.toFixed(0)}`;
  let o = `<path d="M${G.join(' L')} L${D.join(' L')} Z" fill="${EAU}" stroke="${EAU_T}" stroke-width="6" stroke-linejoin="round"/>
    <path d="${d}" stroke="#fff" stroke-width="${(w0 * .22).toFixed(1)}" fill="none" stroke-linecap="round" stroke-dasharray="46 80" stroke-dashoffset="${(-u * 1800 - graine * 37).toFixed(0)}" opacity=".85"/>`;
  for (let j = 0; j < 3; j++) { const v = (u * 3.2 + j / 3 + graine * .17) % 1; o += goutteForme(fin.x + (x1 - cx) * .25 * v + (j - 1) * 14, fin.y + (y1 - cy) * .25 * v + 260 * v * v, .9 - v * .4, 0, 1 - v); }
  return o;
}
function pAccroche(t) {
  const { x, ecrou } = TUYAU, tB = ACC.eclate, apres = t >= tB, u = t - tB;
  // le joint tremble sous la pression, puis le bas du siphon décroche d'un coup
  const tremble = apres ? 0 : 1.6 * Math.sin(t * 190) * (.4 + t / tB);
  const chute = apres ? E.back(clamp(u / .16)) : 0;
  tr('acc-bas', `translate(${(chute * 16).toFixed(1)},${(chute * 46 + (apres ? 0 : Math.sin(t * 160) * 1.5)).toFixed(1)}) rotate(${(tremble + chute * 3).toFixed(2)} ${TUYAU.cu.x} ${TUYAU.cu.y})`);
  const s = { x, y: ecrou + 74 + chute * 30 };   // la brèche, sous l'écrou
  const pousse = apres ? 1.12 - .12 * E.out(clamp(u / .25)) : 1.02 + .1 * E.in(clamp(t / tB));
  tr('accroche', `translate(${x},${ecrou + 60}) scale(${pousse.toFixed(4)}) translate(${-x},${-(ecrou + 60)})`);
  let o = '';
  if (!apres) {
    // fuite sous pression : jets qui sifflent de plus en plus fort, gouttes projetées
    const mont = .55 + .45 * t / tB;
    for (let i = 0; i < 5; i++) { const sg = i < 2 ? -1 : i > 2 ? 1 : 0, L = (230 + 120 * Math.sin(t * 37 + i * 2.1) ** 2) * mont, ex = s.x + sg * L * (.6 + .2 * (i % 2)) + (sg === 0 ? 30 : 0);
      o += jetEffile(s.x + (i - 2) * 30, s.y - 8, s.x + (i - 2) * 30 + sg * L * .4, s.y - 70, ex, s.y + L * .55, 22 * mont, 7, t, i); }
    for (let i = 0; i < 16; i++) { const v = ((t * 2.6 + hash(i)) % 1), a = -2.8 + hash(i + 5) * 2.6, vit = 520 + 420 * hash(i + 8);
      o += goutteForme(s.x + Math.cos(a) * vit * v, s.y + Math.sin(a) * vit * v * .6 + 900 * v * v, .7 + .5 * hash(i + 2), 0, 1 - v * .5); }
  } else {
    // ÇA CÈDE : gerbes épaisses vers la gauche, la droite et vers nous, avec un débit qui « coule » le long du jet
    const k = E.out(clamp(u / .08));
    for (let i = 0; i < 7; i++) {
      const a = -2.6 + i * .52 + Math.sin(t * 9 + i) * .05, L = (560 + 280 * hash(i)) * k, w = 70 - Math.abs(i - 3) * 7;
      const ex = s.x + Math.cos(a) * L, ey = s.y + 30 - Math.sin(a) * L * .55 + L * L / 2600, cx = s.x + Math.cos(a) * L * .45, cy = s.y - Math.sin(a) * L * .45;
      o += jetEffile(s.x, s.y, cx, cy, ex, ey, w, w * .3, u, i);
    }
    // gouttelettes projetées : balistique simple, certaines filent vers l'objectif et grossissent
    for (let i = 0; i < 60; i++) {
      const t0 = (i % 12) * .035, v = u - t0; if (v < 0 || v > .7) continue;
      const a = hash(i) * 6.283, vit = 900 + 1500 * hash(i + 9), z = hash(i + 21) > .7 ? 2.6 : 0;
      const gx = s.x + Math.cos(a) * vit * v * (1 + z * v), gy = s.y + Math.sin(a) * vit * v * .7 * (1 + z * v) + 1800 * v * v;
      const sc = (.5 + hash(i + 3) * .8) * (1 + z * v * 3);
      o += goutteForme(gx, gy, sc, Math.atan2(Math.sin(a) * .7 + 3.6 * v, Math.cos(a)) * 57.3 + 90, 1 - v / .7);
    }
    // nuage de bruine autour de la brèche
    o += `<ellipse cx="${s.x}" cy="${s.y + 20}" rx="${260 * k}" ry="${150 * k}" fill="#d9efff" opacity="${(.35 * (1 - clamp(u / 1.2))).toFixed(3)}" filter="url(#flou8)"/>`;
  }
  // flaque en bas qui monte
  const fl = apres ? E.out(clamp(u / .6)) : .15;
  o += `<ellipse cx="520" cy="1880" rx="${300 + 420 * fl}" ry="${40 + 50 * fl}" fill="${EAU}" stroke="${EAU_T}" stroke-width="6" opacity=".9"/>`;
  $('acc-eau').innerHTML = o;
}
// gouttes sur l'objectif : elles s'écrasent juste après l'éclatement, restent puis glissent jusqu'au fouetté
const IMPACTS = [[.06, 250, 520, 92], [.1, 820, 330, 120], [.13, 690, 1180, 70], [.17, 160, 1320, 104], [.2, 930, 1530, 64], [.24, 420, 860, 56], [.3, 590, 1620, 84]];
function objectifAccroche(t) {
  let o = '';
  const u = t - ACC.eclate;
  if (u < 0 || t > ACC.fin + .1) return '';
  for (const [dt, x, y, r] of IMPACTS) {
    const v = u - dt; if (v < -.08) continue;
    if (v < 0) { const k = 1 + v / .08; o += `<circle cx="${x}" cy="${y}" r="${(r * .5 * k).toFixed(1)}" fill="${EAU}" opacity="${(.5 * k).toFixed(2)}" filter="url(#flou8)"/>`; continue; }
    const gl = 70 * Math.pow(v, 1.6), yy = y + gl, sp = E.out(clamp(v / .05));
    const fond = 1 - clamp((t - ACC.fin + .04) / .1);
    o += `<g transform="translate(${x},${yy.toFixed(1)}) scale(${(.6 + .4 * sp).toFixed(3)},${(.66 + .44 * sp + .1 * clamp(v)).toFixed(3)})" opacity="${fond.toFixed(3)}">
      <path d="M0,${(-r - gl).toFixed(0)} L0,0" stroke="#dff1ff" stroke-width="${(r * .3).toFixed(1)}" opacity=".16" stroke-linecap="round" filter="url(#flou4)"/>
      <ellipse rx="${r}" ry="${r * 1.08}" fill="#9fd0f5" opacity=".22" filter="url(#flou4)"/>
      <ellipse rx="${r * .92}" ry="${r}" fill="none" stroke="#0d1a26" stroke-width="${(r * .14).toFixed(1)}" opacity=".22" filter="url(#flou4)"/>
      <ellipse cx="${r * .18}" cy="${r * .38}" rx="${r * .5}" ry="${r * .34}" fill="#eaf7ff" opacity=".2" filter="url(#flou4)"/>
      <ellipse cx="${-r * .3}" cy="${-r * .45}" rx="${r * .16}" ry="${r * .09}" fill="#fff" opacity=".9" transform="rotate(-30 ${-r * .3} ${-r * .45})"/></g>`;
    if (v < .18) o += `<circle cx="${x}" cy="${y}" r="${(r * (1 + v * 9)).toFixed(1)}" fill="none" stroke="#e9f6ff" stroke-width="${(8 * (1 - v / .18)).toFixed(1)}" opacity="${(.7 * (1 - v / .18)).toFixed(2)}"/>`;
  }
  return o;
}
// 22:00 : l'horloge claque en grand au centre, puis rejoint sa place dans la cuisine pendant le fouetté
function horlogeAccroche(t) {
  if (t < ACC.slam22 || t >= ACC.atterrit) return '';
  const u = clamp((t - ACC.slam22) / .14), vol = E.io(clamp((t - (ACC.fin - .07)) / (ACC.atterrit - ACC.fin + .07)));
  let k = u < 1 ? 3.2 - 1.2 * E.out(u) : 2 - .08 * Math.sin(clamp((t - ACC.slam22 - .14) / .22) * Math.PI);
  let x = 540, y = 600, r = -4 + (1 - E.out(u)) * 10;
  x = mix(x, 640, vol); y = mix(y, 170, vol); k = mix(k, .9, vol); r = mix(r, -6, vol);
  let o = '';
  if (u < 1) for (const g of [1.35, 1.7]) o += `<g transform="translate(${x},${y}) rotate(${r}) scale(${(k * g).toFixed(3)})" opacity="${(.22 / g).toFixed(2)}">${iconeSticker('horloge22')}</g>`;
  return o + `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${k.toFixed(3)})" filter="url(#ombreSt)">${iconeSticker('horloge22')}</g>`;
}

// ---------- les temps forts du montage ----------
let _fx;
function evenements() {
  if (_fx) return _fx;
  const tB = ACC.eclate;
  // secousses [début, force en px, durée]
  const sec = [[0, 5, tB], [tB, 46, .7], [ACC.slam22, 22, .35], [Q.fuite, 22, .5], [Q.tap, 10, .35], [Q.ferme[0], 12, .35], [Q.perdue, 16, .4],
    [Q.gaPop, 14, .4], [Q.envoi, 9, .3], [Q.notif, 18, .45], [Q.premier, 14, .4], [Q.cFin, 10, .35]];
  // coups de zoom [début, ampleur]
  const zoom = [[tB, .1], [ACC.slam22, .05], [Q.fuite, .09], [Q.tap, .05], [Q.pasForm, .03], [Q.pasDevis, .03], [Q.perdue, .07], [Q.solution, .05],
    [Q.blocs[0], .03], [Q.envoi, .05], [Q.chrono, .04], [Q.notif, .08], [Q.premier, .06], [Q.cFin, .05]];
  // flashs [début, intensité, durée, couleur]
  const flash = [[tB, .95, .12, '#fff'], [tB + .1, .45, .25, '#ff2a3a'], [Q.fuite, .4, .14, '#fff'], [Q.tap, .3, .16, '#ff2a3a'], [Q.cMatin, .75, .22, '#fff'],
    [Q.gaPop, .5, .16, '#fff'], [Q.envoi, .35, .14, '#fff'], [Q.premier, .45, .16, '#fff'], [Q.cFin, .55, .2, '#fff']];
  // transitions entre plans
  const coupes = [[ACC.fin, 'fouet', -1], [Q.cTel, 'zoom'], [Q.cRetour, 'fouet', 1], [Q.cGa, 'fouet', -1], [Q.cSalon, 'fouet', 1], [Q.canape + .1, 'zoom'], [Q.cRue, 'fouet', -1], [Q.cFin, 'zoom']];
  // lignes de vitesse [début, durée, centre x, centre y]
  const lignes = [[tB, .45, 430, 800], [Q.fuite, .55, 296, 1028], [Q.perdue - .05, .5, 224, 1122], [Q.gaPop, .45, 540, 1100], [Q.notif + .15, .5, 487, 1042], [Q.premier, .5, 540, 760]];
  // fuites de lumière chaude (passages entre ambiances)
  const lueurs = [Q.cMatin - .05, Q.gaPop, Q.cSalon - .05, Q.cRue - .05, Q.cFin];
  // mots qui claquent, synchronisés sur la voix [début, fin, texte, x, y, rotation, fond, encre]
  const R = SK.rouge, V = SK.vert, J = '#ffc93c';
  const mots = [
    [Q.fuite + .02, Q.cTel - .02, 'FUITE !', 760, 520, -7, R, '#fff'],
    [Q.tap + .02, Q.pasForm - .04, 'Impossible d’appeler', 540, 1690, -3, R, '#fff'],
    [Q.pasForm, Q.pasDevis - .04, 'Pas de formulaire', 540, 1690, 2.5, '#fff', OLx],
    [Q.pasDevis, Q.ferme[0] - .02, 'Pas de devis', 540, 1690, -2.5, '#fff', OLx],
    [Q.ferme[0] + .12, Q.cRetour - .02, 'Page fermée…', 540, 1690, 2, '#2b2f38', '#fff'],
    [Q.perdue, Q.cGa - .02, 'Cliente perdue', 540, 1660, -4, R, '#fff'],
    [Q.solution, Q.telIn - .1, 'La solution ?', 430, 330, -4, V, '#fff'],
    [Q.blocs[0] - .05, Q.sel1 - .1, '3 questions', 270, 330, -5, J, OLx],
    [Q.chrono, Q.canape + .05, '30 secondes', 540, 1640, -3, V, '#fff'],
    [Q.premier + .05, Q.cFin - .02, 'En premier !', 540, 1650, -3, J, OLx],
  ];
  for (const m of mots) { sec.push([m[0], 9, .22]); zoom.push([m[0], .025]); }
  return (_fx = { sec, zoom, flash, coupes, lignes, lueurs, mots });
}
function secousse(t) {
  let dx = 0, dy = 0, rot = 0, amp = 0;
  for (const [t0, f, d] of evenements().sec) {
    const u = (t - t0) / d; if (u < 0 || u > 1) continue;
    const a = f * (t0 === 0 ? 1 : (1 - u) * (1 - u)), g = t0 * 13.7;
    dx += a * (Math.sin(t * 83.1 + g) * .6 + Math.sin(t * 127.3 + g * 2) * .4); dy += a * (Math.sin(t * 91.7 + g * 3) * .6 + Math.sin(t * 143.9 + g) * .4);
    rot += a * .035 * Math.sin(t * 71.3 + g); amp += a;
  }
  return { dx, dy, rot, amp };
}
function coupZoom(t) {
  let z = 0;
  for (const [t0, a] of evenements().zoom) { const v = t - t0; if (v < 0 || v > .9) continue; z += a * E.out(clamp(v / .06)) * Math.exp(-Math.max(0, v - .06) * 6); }
  return z;
}
function transition(t) {
  // fouetté : l'image file sur le côté en se brouillant, la suivante arrive de l'autre côté ; zoom : on traverse l'image
  for (const [c, type, dir] of evenements().coupes) {
    const d = type === 'fouet' ? .1 : .12;
    if (t < c - d || t >= c + d) continue;
    const avant = t < c, k = avant ? E.in(clamp((t - (c - d)) / d)) : E.in(1 - clamp((t - c) / d));
    if (type === 'fouet') return { tx: (avant ? -dir : dir) * 160 * k, z: .16 * k, flouX: 90 * k, flouY: 4 * k };
    return { tx: 0, z: avant ? .55 * k : .3 * k, flouX: 26 * k, flouY: 26 * k };
  }
  return { tx: 0, z: 0, flouX: 0, flouY: 0 };
}
function lignesVitesse(t) {
  let o = '';
  for (const [t0, d, cx, cy] of evenements().lignes) {
    const u = (t - t0) / d; if (u < 0 || u > 1) continue;
    const pas = Math.floor(t * 15), a = u < .2 ? u / .2 : 1 - (u - .2) / .8;
    o += `<g opacity="${(.85 * a).toFixed(3)}">`;
    for (let i = 0; i < 44; i++) {
      const h = hash(i + pas * 57), ang = (i + h * .8) / 44 * 6.283, r0 = 430 + 320 * hash(i * 3 + pas), r1 = 1500, w = 6 + 16 * hash(i * 7 + pas);
      const p = (r, s) => `${(cx + Math.cos(ang + s) * r).toFixed(0)},${(cy + Math.sin(ang + s) * r).toFixed(0)}`;
      o += `<path d="M${p(r0, 0)} L${p(r1, w / r1 * 3)} L${p(r1, -w / r1 * 3)} Z" fill="${i % 3 ? '#fff' : OLx}" opacity="${i % 3 ? .75 : .45}"/>`;
    }
    o += '</g>';
  }
  return o;
}
function lueurChaude(t) {
  let o = '';
  for (const t0 of evenements().lueurs) {
    const u = (t - t0) / .75; if (u < 0 || u > 1) continue;
    const a = Math.sin(u * Math.PI), x = mix(-300, 1400, E.io(u));
    o += `<g style="mix-blend-mode:screen" opacity="${(.7 * a).toFixed(3)}"><ellipse cx="${x.toFixed(0)}" cy="380" rx="760" ry="520" fill="url(#fxLeakA)"/><ellipse cx="${(1080 - x * .6).toFixed(0)}" cy="1500" rx="600" ry="420" fill="url(#fxLeakB)"/></g>`;
  }
  return o;
}
function motQuiClaque(t, [t0, t1, txt, x, y, rot, fond, encre]) {
  if (t < t0 || t > t1) return '';
  const u = clamp((t - t0) / .13), sortie = clamp((t - (t1 - .1)) / .1), taille = Math.min(92, 92 * 860 / (mesure(txt, 92) + 96));
  const w = mesure(txt, taille) + 96, h = 150;
  let k = u < 1 ? 2.5 - 1.5 * E.out(u) : 1 - .07 * Math.sin(clamp((t - t0 - .13) / .2) * Math.PI);
  k *= 1 + .12 * sortie;
  const r = rot + (1 - E.out(u)) * 9, a = Math.min(1, u * 4) * (1 - sortie);
  const carte = `<rect x="${(-w / 2 - 12).toFixed(1)}" y="${-h / 2 - 12}" width="${(w + 24).toFixed(1)}" height="${h + 24}" rx="${h / 2 + 12}" fill="#fff"/>
    <rect x="${(-w / 2).toFixed(1)}" y="${-h / 2}" width="${w.toFixed(1)}" height="${h}" rx="${h / 2}" fill="${fond}" ${fond === '#fff' ? 'stroke="#e7ded3" stroke-width="4"' : ''}/>
    <text y="${taille * .35}" text-anchor="middle" font-family="IS" font-weight="800" font-size="${taille}" fill="${encre}">${txt}</text>`;
  let o = '';
  if (u < 1) for (const g of [1.3, 1.6]) o += `<g transform="translate(${x},${y}) rotate(${r.toFixed(2)}) scale(${(k * g).toFixed(3)})" opacity="${(.2 * a / g).toFixed(3)}">${carte}</g>`;
  return o + `<g transform="translate(${x},${y}) rotate(${r.toFixed(2)}) scale(${k.toFixed(3)})" opacity="${a.toFixed(3)}" filter="url(#ombreSt)">${carte}</g>` + (u < 1 ? '' : etincelles(x, y, t, t0 + .1, 7, w * .62, .45));
}

// ---------- appliqué à chaque image, après le plan ----------
function effets(t) {
  const F = evenements(), s = secousse(t), tz = transition(t), z = 1 + coupZoom(t) + tz.z + Math.min(.06, s.amp * .0012);
  attr('monde', 'transform', `translate(${(540 + s.dx + tz.tx).toFixed(1)},${(960 + s.dy).toFixed(1)}) rotate(${s.rot.toFixed(3)}) scale(${z.toFixed(4)}) translate(-540,-960)`);
  if (tz.flouX > .5) { attr('fouetB', 'stdDeviation', `${tz.flouX.toFixed(1)} ${tz.flouY.toFixed(1)}`); attr('monde', 'filter', 'url(#fouet)'); } else $('monde').removeAttribute('filter');
  // flash coloré
  let fa = 0, fc = '#fff';
  for (const [t0, a, d, c] of F.flash) { const u = (t - t0) / d; if (u >= 0 && u < 1 && a * (1 - u) > fa) { fa = a * (1 - u) * (1 - u); fc = c; } }
  attr('flashFx', 'fill', fc); op('flashFx', fa.toFixed(3));
  // alerte rouge qui pulse pendant l'accroche
  let g = '';
  if (t < ACC.fin + .05) { const fort = t >= ACC.eclate ? 1 : .55; g += `<rect width="1080" height="1920" fill="url(#fxRouge)" opacity="${(fort * (.3 + .3 * Math.max(0, Math.sin((t + .04) * 6.283 * 3)))).toFixed(3)}"/>`; }
  g += lignesVitesse(t) + lueurChaude(t);
  $('fxGlobal').innerHTML = g;
  $('fxSlam').innerHTML = horlogeAccroche(t) + F.mots.map(m => motQuiClaque(t, m)).join('');
  $('objectif').innerHTML = objectifAccroche(t);
}
