// Épisode 6 V4, au style de la vidéo de référence : intérieurs peints chaleureux avec profondeur de champ, icônes autocollants.
// Sophie et Marc reprennent exactement la construction du personnage de la référence (persos-ref.js), Gaspard est conservé.
// Retour des gros plans du téléphone (site de Marc, formulaire de devis) et de l'écran partagé avant / après. Voix et repères identiques à ../son.py. Marc et Sophie sont fictifs.

// ---------- calage sur la voix ----------
function jetons(st) { const out = []; for (const b of st.replace(/\*/g, '').split(/\s+/)) { if (/^[?!:;.,…]+$/.test(b) && out.length) out[out.length - 1] += ' ' + b; else if (b) out.push(b); } return out; }
function construireCalage(script, cal) { const ph = {}; script.phrases.forEach(p => { const c = cal.phrases[p.id]; ph[p.id] = { debut: c.debut, fin: c.fin, mots: c.mots }; }); return { phrases: ph, duree: cal.duree }; }
const P = id => CAL.phrases[id].debut, F = id => CAL.phrases[id].fin;
const W = (i, k) => { const m = CAL.phrases['l0' + i].mots; return m[Math.min(k, m.length - 1)].debut; };
const Q = {};
function reperes() {
  const v = i => P('l0' + i), e = i => F('l0' + i);
  Object.assign(Q, {
    h22: W(0, 0) - .1, fuite: W(0, 6) - .1,
    cTel: W(1, 0) - .15, grise: W(1, 6) - .05, tap: W(1, 10) - .12,
    scroll: [W(2, 0) - .4, W(2, 0) + .1], pasForm: W(2, 1), pasDevis: W(2, 4), ferme: [W(2, 7), W(2, 7) + .55],
    cRetour: W(2, 9) + .3, cMatin: v(3) - .3, appel: v(3) + .05, express: W(3, 5) - .1, perdue: e(3) + .15,
    cGa: v(4) - .2, gaPop: v(4) - .1, telIn: W(4, 3) - .25, blocs: [W(4, 7) - .05, W(4, 7) + .2, W(4, 8) + .1],
    sel1: W(5, 1) + .05, cp: [W(5, 2) - .05, W(5, 3) - .1], sel3: W(5, 4) + .05, bloc4: W(5, 5) - .1, photo: W(5, 7) - .05,
    cSalon: v(6) - .25, envoi: W(6, 1) + .05, chrono: W(6, 5) - .05, canape: W(6, 7) - .1,
    cRue: v(7) - .3, notif: v(7) - .1, oreille: W(7, 4) - .3, split: W(7, 4) - .05, premier: W(7, 5) - .05,
  });
  Q.cFin = F('l07') + .5;
  Q.plics = []; for (let x = .35; x < Q.cMatin + 6; x += .82) Q.plics.push(+x.toFixed(3));
  Q.solution = W(4, 0) - .1;
}

// ---------- construction ----------
const PIECES = {}, PERS = {};
const MODES = { cuisineN: 'nuit', salonN: 'nuit', cuisineJ: 'matin', bureau: 'jour', atelier: 'matin' };
async function figer(contenu, k = 1.5) {
  // rastérise une fois un plan de décor (flou compris) pour que chaque image se rende vite
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${1080 * k}" height="${1920 * k}" viewBox="0 0 1080 1920"><defs>${defsDecor3()}</defs>${contenu}</svg>`;
  const img = new Image(); img.src = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })); await img.decode();
  const c = document.createElement('canvas'); c.width = 1080 * k; c.height = 1920 * k; c.getContext('2d').drawImage(img, 0, 0);
  const b = await new Promise(r => c.toBlob(r, 'image/png')); return URL.createObjectURL(b);
}
// téléphone des gros plans : écran = vrai site de Marc (../cartoon/sites.js, 340 × 735)
const TEL = { x: 300, y: 240, w: 480, h: 1038 }, TG = { x: 500, y: 250, w: 500, h: 1081 };
const ecranVersMonde = (R, sx, sy) => ({ x: R.x + sx * R.w / 340, y: R.y + sy * R.h / 735 });
function telephoneGros(id, R, bord = false) {
  const { x, y, w, h } = R;
  return `<g>${bord ? `<rect x="${x - 34}" y="${y - 36}" width="${w + 68}" height="${h + 72}" rx="${w * .2}" fill="#fff"/>` : ''}
    <rect x="${x - 16}" y="${y - 18}" width="${w + 32}" height="${h + 36}" rx="${w * .17}" fill="#2b2f38" stroke="${REF.trait}" stroke-width="8"/>
    <rect x="${x - 6}" y="${y - 8}" width="${w + 12}" height="${h + 16}" rx="${w * .14}" fill="#0b0c0f"/>
    <clipPath id="${id}-clip"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * .12}"/></clipPath>
    <image id="${id}" x="${x}" y="${y}" width="${w}" height="${h}" clip-path="url(#${id}-clip)" preserveAspectRatio="none"/>
    <rect x="${x + w * .36}" y="${y + h * .015}" width="${w * .28}" height="${h * .035}" rx="${h * .017}" fill="#000"/>
    <path d="M${x + w * .08},${y + h * .05} L${x + w * .5},${y + h * .05} L${x + w * .08},${y + h * .5} Z" fill="#fff" opacity=".07"/></g>`;
}
const CV = {}, CACHE = {};
function majEcran(id, st) {
  const cle = JSON.stringify(st); if (CACHE[id] === cle) return; CACHE[id] = cle;
  if (!CV[id]) { CV[id] = document.createElement('canvas'); CV[id].width = SITES.TW * 3; CV[id].height = SITES.TH * 3; }
  const x = CV[id].getContext('2d'); x.setTransform(3, 0, 0, 3, 0, 0); SITES.drawEcran(x, st);
  attr(id, 'href', CV[id].toDataURL('image/jpeg', .93));
}
// mains des gros plans : même peau et même contour que les personnages, mais dessinées comme de vraies mains.
// Gélule cernée (doigt, pouce) ; la paume est posée en deux temps (contour puis aplat) pour fondre les racines des doigts.
function gel(x1, y1, x2, y2, w, cx, cy, lw = 8) {
  const d = cx === undefined ? `M${x1},${y1} L${x2},${y2}` : `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`;
  return `<path d="${d}" stroke="${REF.trait}" stroke-width="${w + 2 * lw}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${REF.peau[1]}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
}
const aplat = (d, lw = 8) => [`<path d="${d}" fill="${REF.trait}" stroke="${REF.trait}" stroke-width="${2 * lw}" stroke-linejoin="round"/>`, `<path d="${d}" fill="${REF.peau[1]}"/>`];
// main gauche qui tient le téléphone : paume et talon de la main sous l'appareil, pouce le long du bord gauche,
// quatre doigts qui passent derrière et reviennent sur le bord droit (on voit le bout des doigts)
function mainTient(R) {
  const P = REF.peau, xr = R.x + R.w + 16, xl = R.x - 16, yb = R.y + R.h + 18;
  const bras = aplat(`M-80,1990 C0,1760 90,1560 140,${yb + 90} L330,${yb + 150} C300,1600 250,1800 190,1990 Z`);
  const paume = aplat(`M140,${yb + 90} C120,${yb - 60} 150,${yb - 220} 222,${yb - 300} C290,${yb - 370} 430,${yb - 360} 560,${yb - 300} L660,${yb - 10} C620,${yb + 130} 460,${yb + 190} 330,${yb + 150} Z`);
  let dos = bras[0] + bras[1] + paume[0];
  dos += gel(470, yb + 70, 700, yb - 6, 66, 610, yb + 70);   // auriculaire replié sous l'appareil
  dos += paume[1] + `<path d="M170,${yb + 70} Q240,${yb + 110} 320,${yb + 132}" stroke="${P[2]}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M200,${yb - 180} C230,${yb - 60} 300,${yb + 10} 420,${yb + 40}" stroke="${P[2]}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>
    <ellipse cx="250" cy="${yb + 40}" rx="60" ry="34" fill="${P[0]}" opacity=".5" transform="rotate(-30 250 ${yb + 40})"/>`;
  // bouts des doigts sur le bord droit, du plus haut (index) au plus bas (annulaire)
  let doigts = '';
  [[R.y + R.h * .46, 70], [R.y + R.h * .58, 74], [R.y + R.h * .7, 70]].forEach(([y, w], i) => {
    doigts += gel(xr + 52, y + 6, xr - 26, y, w) + `<path d="M${xr + 14},${y - w * .32} q10,${w * .32} 0,${w * .64}" stroke="${P[2]}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <ellipse cx="${xr - 20}" cy="${y - 12}" rx="14" ry="9" fill="${P[0]}" opacity=".7"/>`;
  });
  // pouce posé le long du bord gauche, ongle visible
  const xt = xl + 34, yt = R.y + R.h * .64;
  doigts += gel(xl - 46, yb - 190, xt, yt, 76, xl - 30, yt + 150) + `<path d="M${xt - 20},${yt + 6} C${xt - 26},${yt - 30} ${xt + 14},${yt - 40} ${xt + 22},${yt - 8} C${xt + 26},${yt + 14} ${xt + 4},${yt + 28} ${xt - 20},${yt + 6} Z" fill="${P[0]}" stroke="${P[2]}" stroke-width="5"/>
    <path d="M${xl - 40},${yt + 120} q26,-6 46,-30" stroke="${P[2]}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  return { dos, doigts };
}
// main droite qui tape : dos de la main vers nous, index tendu, majeur, annulaire et auriculaire repliés, pouce sur le côté.
// (x, y) est le bout de l'index ; appui de 0 à 1 enfonce légèrement le doigt.
function indexDroit(x, y, appui = 0, rot = -30) {
  const P = REF.peau, k = .95;
  const dosM = aplat('M-88,300 C-104,200 -104,96 -84,42 L98,42 C114,104 114,220 88,300 Z');
  const bras = aplat('M-88,290 L88,290 C100,520 110,760 120,1000 L-130,1000 C-120,760 -100,520 -88,290 Z');
  let o = gel(-70, 230, -136, 92, 62, -128, 180);   // pouce, sur le côté de la main
  o += `<ellipse cx="-134" cy="104" rx="17" ry="22" transform="rotate(-24 -134 104)" fill="${P[0]}" stroke="${P[2]}" stroke-width="5"/>`;
  o += bras[0] + bras[1] + dosM[0];
  // doigts repliés : on ne voit que la première phalange, arrondie là où le doigt plonge vers la paume
  for (const [fx, fy, w] of [[96, 22, 50], [52, 6, 58], [2, -4, 62]]) o += gel(fx, 78, fx + 2, fy, w)
    + `<path d="M${fx - w / 2 + 2},${fy + 8} Q${fx + 2},${fy - w / 2 - 2} ${fx + w / 2 + 2},${fy + 8} Q${fx + 2},${fy + 18} ${fx - w / 2 + 2},${fy + 8} Z" fill="${P[2]}" opacity=".75"/>`;
  const L = -262 + appui * 14;
  o += gel(-50, 60, -56, L, 62);   // index tendu
  o += dosM[1];
  o += `<path d="M-30,60 Q0,74 32,62 M74,60 Q90,70 104,62" stroke="${P[2]}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M-60,250 C-20,262 40,262 70,248" stroke="${P[2]}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>
    <ellipse cx="0" cy="150" rx="56" ry="36" fill="${P[0]}" opacity=".45"/>
    <path d="M-72,${L * .32} q18,8 34,0 M-74,${L * .66} q18,8 34,0" stroke="${P[2]}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M-74,${L + 4} C-74,${L - 22} -38,${L - 22} -38,${L + 4} L-40,${L + 30} C-48,${L + 38} -66,${L + 38} -72,${L + 30} Z" fill="${P[0]}" stroke="${P[2]}" stroke-width="5"/>
    <path d="M-12,-6 q10,-12 22,-6 M40,-22 q10,-8 20,-2 M88,6 q8,-6 16,0" stroke="${P[2]}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot}) scale(${k}) translate(56,${(-L + 30).toFixed(1)})">${o}</g>`;
}
function ondeTap(x, y, t, t0, coul = '#fff') {
  if (t < t0 || t > t0 + .5) return '';
  const u = (t - t0) / .5; return `<circle cx="${x}" cy="${y}" r="${20 + u * 90}" fill="none" stroke="${coul}" stroke-width="${10 * (1 - u)}" opacity="${1 - u}"/>`;
}

async function construire() {
  reperes();
  $('defs').innerHTML = defsDecor3() + `<filter id="ombreSt" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="9" stdDeviation="8" flood-color="#3a2018" flood-opacity=".32"/></filter>
    <filter id="ombreTel" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="26" stdDeviation="22" flood-color="#2a160e" flood-opacity=".45"/></filter>
    <filter id="tonGaspard"><feColorMatrix type="matrix" values=".93 .05 .02 0 .01  .03 .9 .02 0 .005  .02 .04 .84 0 0  0 0 0 1 0"/></filter>
    <clipPath id="clipG"><rect x="0" y="0" width="536" height="1920"/></clipPath><clipPath id="clipD"><rect x="544" y="0" width="536" height="1920"/></clipPath>`;
  // le canapé du salon est modélisé en 3D avec le bas du corps de Sophie assise dedans (canape3d.js), rendu une fois
  const C3D = window.C3D = window.Canape3D ? await Canape3D.rendre() : null;
  const def = { cuisineN: () => cuisineSophie('nuit'), salonN: () => Object.assign(salonSophie(!!C3D), { img3d: C3D }), cuisineJ: () => cuisineSophie('jour'), bureau: bureauGaspard, atelier: atelierMarc };
  for (const [nom, f] of Object.entries(def)) {
    const pc = f(); PIECES[nom] = pc;
    const [fond, milieu, avant] = await Promise.all([figer(`<g filter="url(#flou2)">${pc.fond}</g>`), pc.milieu ? figer(`<g filter="url(#flou1)">${pc.milieu}</g>`) : null, figer(`<g filter="url(#flou8)">${pc.avant}</g>`, 1)]);
    const h = pc.horloge;
    const g = el($('svg'), `<g id="${nom}-cam">
        <image href="${fond}" width="1080" height="1920"/>
        <g filter="url(#flou2)">${horloge(h.id + nom, h.x, h.y, h.r)}</g>
        <g id="${nom}-bokeh" filter="url(#flou4)"></g><g id="${nom}-decorFx"></g>
        ${milieu ? `<image href="${milieu}" width="1080" height="1920"/>` : ''}${pc.img3d ? `<image href="${pc.img3d.url}" x="${pc.img3d.x}" y="${pc.img3d.y}" width="${pc.img3d.w}" height="${pc.img3d.h}"/>` : ''}
        <g id="${nom}-ombres"></g><g id="${nom}-persos"></g><g id="${nom}-fxM"></g>
        <image href="${avant}" width="1080" height="1920"/>
        <g id="${nom}-lum"></g><g id="${nom}-insert"></g><g id="${nom}-st" filter="url(#ombreSt)"></g></g>`);
    g.id = nom; PIECES[nom].g = g;
  }
  // GROS PLAN DU TÉLÉPHONE : la cuisine de nuit très floue derrière, le téléphone tenu à deux mains
  const pc = PIECES.cuisineN;
  const fondTel = await figer(`<g transform="translate(540,960) scale(1.5) translate(-470,-900)"><g filter="url(#flou14)">${pc.fond}${pc.avant}</g>${lumiere(pc, 'nuit', 0)}</g>`, 1);
  // mains modélisées en 3D (mains3d.js) : la gauche enveloppe l'appareil, la droite tape de l'index ; à défaut, mains 2D
  const M3 = window.M3 = window.Mains3D ? { tient: Mains3D.mainTenant(TEL), index: Mains3D.mainIndex() } : null, M = mainTient(TEL);
  const img = z => `<image href="${z.url}" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}"/>`;
  const gt = el($('svg'), `<g id="tel-cam"><image href="${fondTel}" x="-60" y="-60" width="1200" height="2040" preserveAspectRatio="none"/><g id="tel-bokeh" filter="url(#flou4)"></g>
      <ellipse cx="540" cy="760" rx="560" ry="760" fill="url(#dPoolFroid)" opacity=".35" style="mix-blend-mode:screen"/>
      <g id="tel-tel" filter="url(#ombreTel)">${M3 ? '' : M.dos}${telephoneGros('tel-ecran', TEL)}${M3 ? img(M3.tient) : M.doigts}<g id="tel-fxE"></g></g>
      <g id="tel-pouce" filter="url(#ombreTel)">${M3 ? `<g id="tel-index">${img(M3.index)}</g>` : ''}</g><g id="tel-fx"></g><g id="tel-st" filter="url(#ombreSt)"></g></g>`);
  gt.id = 'tel'; PIECES.tel = { g: gt };
  // personnages : Sophie et Marc construits comme le personnage de la référence ; Gaspard inchangé
  for (const nom of ['cuisineN', 'salonN', 'cuisineJ']) { const s = new PersoRef('so-' + nom, 'sophie'); $(nom + '-persos').innerHTML = s.svg(); PERS[nom] = s; }
  PERS.marc = new PersoRef('marc', 'marc'); $('atelier-persos').innerHTML = PERS.marc.svg();
  PERS.ga = new Gaspard3D('ga'); $('bureau-persos').innerHTML = `<g filter="url(#tonGaspard)">${PERS.ga.svg()}</g>`;
  // le téléphone du formulaire, dans le bureau de Gaspard (bord blanc d'autocollant, comme les icônes)
  const tg = document.createElementNS(SVGNS, 'g'); tg.id = 'bureau-telG'; tg.setAttribute('filter', 'url(#ombreTel)');
  tg.innerHTML = `${telephoneGros('ga-ecran', TG, true)}<g id="bureau-telFx"></g>`; $('bureau-insert').after(tg);
  el($('svg'), `<g id="haut" filter="url(#ombreSt)"></g><rect id="separation" x="532" y="0" width="16" height="1920" fill="${REF.trait}" style="display:none"/>
    <rect width="1080" height="1920" fill="url(#dVignette)"/><rect id="flash" width="1080" height="1920" fill="#fff" opacity="0"/>`);
}

// ---------- outils ----------
// caméra d'une pièce ; sx = centre horizontal à l'écran (540 plein cadre, 268 ou 812 pour l'écran partagé)
function cam(nom, c, sx = 540) {
  const z = c.z, demi = (sx === 540 ? 540 : 268) / z, cx = clamp(c.cx, demi, 1080 - demi), cy = clamp(c.cy, 960 / z, 1920 - 960 / z);
  tr(nom + '-cam', `translate(${sx},960) scale(${z}) translate(${-cx},${-cy})`);
}
const ombre = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * .16}" fill="url(#dOmbreSol)"/>`;
const lueurEcran = (x, y, a = 1) => `<ellipse cx="${x}" cy="${y - 140}" rx="170" ry="210" fill="url(#dPoolFroid)" opacity="${.55 * a}" style="mix-blend-mode:screen"/>`;
function horlogeVivante(nom, h, m, s) { const id = PIECES[nom].horloge.id + nom; reglerHorloge(id, h, m, s); }
function lumPiece(nom, t, mode = MODES[nom]) { $(nom + '-lum').innerHTML = lumiere(PIECES[nom], mode, t); $(nom + '-bokeh').innerHTML = mode === 'nuit' ? bokehFenetre(PIECES[nom], t) : ''; }
function clignement(t, graine = 0) { const periode = 2.6 + (graine % 3) * .7, u = ((t + graine * 1.37) % periode) / periode, d = .055; return u < d ? Math.sin((u / d) * Math.PI) : 0; }
const parle = (t, f = 11) => Math.sin(t * f) > .3 ? 'a' : Math.sin(t * f * .7) > 0 ? 'e' : 'sourire';
// ---------- gestes enchaînés : les poses se fondent les unes dans les autres au lieu de sauter ----------
const NEUTRE = { oeil: 1, sourcils: 0, sourcilsH: 0, joues: 0, paup: 0, sueur: 0, inclin: 0, pench: 0, teteY: 0, teteX: 0, tourne: 0, regardX: 0, regardY: 0, telRot: 0, tasseRot: 0, leve: 0, ecartCoude: 62 };
function melange(a, b, k) {
  const o = {};
  for (const c of new Set([...Object.keys(a), ...Object.keys(b)])) {
    let va = a[c], vb = b[c];
    if (va === undefined) va = typeof vb === 'number' ? NEUTRE[c] ?? vb : vb;
    if (vb === undefined) vb = typeof va === 'number' ? NEUTRE[c] ?? va : va;
    if (typeof va === 'number' && typeof vb === 'number') o[c] = va + (vb - va) * k;
    else if (va && vb && typeof va === 'object' && typeof vb === 'object') o[c] = melange(va, vb, k);
    else o[c] = k < .5 ? va : vb;
  }
  return o;
}
// cles : [[temps, changements, courbe pour y arriver]] ; chaque clé complète la précédente, une clé vide tient la pose
function gestes(t, cles) {
  const pl = []; let acc = {};
  for (const [tc, p, e] of cles) { acc = Object.assign({}, acc, p); pl.push([tc, acc, e]); }
  if (t <= pl[0][0]) return Object.assign({}, pl[0][1]);
  for (let i = 1; i < pl.length; i++) if (t <= pl[i][0]) { const [t0, p0] = pl[i - 1], [t1, p1, e] = pl[i]; return melange(p0, p1, (e || E.io)(clamp((t - t0) / (t1 - t0)))); }
  return Object.assign({}, pl[pl.length - 1][1]);
}
// petite vie permanente : les mains ne restent jamais figées
function vie(p, t, g = 0) {
  for (const [c, k] of [['mainD', 1], ['mainG', -1]]) if (p[c]) p[c] = { x: p[c].x + Math.sin(t * 1.3 + g + k) * 3, y: p[c].y + Math.sin(t * 1.7 + g * 2 + k) * 4 };
  p.t = t; return p;
}
// position à l'écran de l'objet tenu (téléphone, tasse) pour y accrocher lueurs, étincelles et vapeur
const objetTenu = (p, c = 'mainD') => ({ x: p.x + p[c].x * p.s, y: p.y + (p[c].y - 30) * p.s });

// ---------- les plans ----------
function pCuisineNuit(t) {
  const nom = 'cuisineN', f = Q.fuite;
  cam(nom, piste(t, [[0, { cx: 540, cy: 1000, z: 1.0 }], [f - .05, { cx: 540, cy: 1000, z: 1.02 }, E.sine], [f + .35, { cx: 420, cy: 1080, z: 1.16 }, E.out]]));
  horlogeVivante(nom, 22, 0, 4 + t); lumPiece(nom, t);
  const avant = t < f + .1;
  // elle lit sur son téléphone, l'autre main vient faire défiler l'écran ; la fuite la fait sursauter, bras levés
  const s = vie(gestes(t, [
    [0, { x: 210, y: 1730, s: 1.15, bouche: 'neutre', regardX: .2, regardY: .9, tourne: .2, paup: .25, mainD: { x: 40, y: -640 }, formeD: 'tel', mainG: { x: -112, y: -420 }, formeG: 'ouverte', rim: { cote: 1, couleur: '#ffd9a0', force: .4 } }],
    [.85, {}], [1.3, { mainG: { x: -26, y: -612 }, formeG: 'pointe' }],
    [f - .07, {}], [f + .15, { bouche: 'cri', oeil: 1.12, paup: 0, sourcils: -1, sourcilsH: 1, sueur: 2, regardX: .9, regardY: .8, tourne: .45, inclin: 4, mainD: { x: 190, y: -800 }, mainG: { x: -165, y: -790 }, formeG: 'ouverte' }, E.back],
  ]), t, 2);
  if (t > 1.3 && t < f - .07) s.mainG.y += Math.max(0, Math.sin(t * 8)) * 7;   // le doigt fait défiler
  if (!avant) s.teteY = -8 * Math.max(0, Math.sin((t - f) * 9)) * Math.exp(-(t - f) * 2);
  s.cligne = clignement(t, 2);
  PERS[nom].poser(s);
  // gouttes du siphon et flaque qui s'agrandit
  let fx = '', om = ombre(210, 1732, 190);
  const fl = clamp(t / 12), px = 595;
  om += `<ellipse cx="560" cy="1432" rx="${70 + fl * 170}" ry="${12 + fl * 22}" fill="#8cc6e6" opacity=".85" stroke="#4d86a8" stroke-width="3"/><ellipse cx="${530 - fl * 30}" cy="${1426}" rx="${24 + fl * 60}" ry="5" fill="#fff" opacity=".55"/>`;
  for (const p of Q.plics) { const u = (t - p) / .32; if (u >= 0 && u < 1) fx += `<path d="M${px},${1192 + u * 230} c6,10 9,16 9,21 c0,6 -4,9 -9,9 c-5,0 -9,-3 -9,-9 c0,-5 3,-11 9,-21 z" fill="#8cd0f2" stroke="#2f6f96" stroke-width="2.5"/>`;
    const v = (t - p - .32) / .4; if (v >= 0 && v < 1) fx += `<ellipse cx="${px - 30}" cy="1430" rx="${20 + v * 50}" ry="${4 + v * 9}" fill="none" stroke="#fff" stroke-width="${4 * (1 - v)}" opacity="${1 - v}"/>`; }
  $(nom + '-ombres').innerHTML = om; $(nom + '-fxM').innerHTML = fx + (avant ? lueurEcran(270, 1150, .8) : '');
  let st = sticker('horloge22', 640, 210, t, Q.h22, f + .4, { s: .9, rot: -6 });
  st += sticker('goutte', 470, 1250, t, f + .05, 99, { s: .85, rot: -10 }) + sticker('goutte', 690, 1190, t, f + .15, 99, { s: .7, rot: 12 });
  st += sticker('alerte', 400, 640, t, f + .1, 99, { s: .95, rot: -8 }) + sticker('alerte', 90, 760, t, f + .25, 99, { s: .7, rot: 10 });
  $(nom + '-st').innerHTML = st;
}
// GROS PLAN DU TÉLÉPHONE : le site de Marc, « Fermé », l'appel impossible, pas de formulaire, pas de devis, la page se ferme
function pTel(t) {
  const u0 = clamp((t - Q.cTel) / .3), fin = clamp((t - Q.ferme[1]) / .3);
  const bob = Math.sin(t * 1.7) * 6, z = 1 + (t - Q.cTel) * .006;
  const sh = t >= Q.tap + .05 && t < Q.tap + .5 ? Math.sin((t - Q.tap) * 70) * 9 * (1 - (t - Q.tap) / .5) : 0;
  tr('tel-tel', `translate(${sh},${bob + fin * 260}) translate(540,760) scale(${(.9 + .1 * E.out(u0)) * z}) rotate(${-1.5 + fin * 4}) translate(-540,-760)`);
  $('tel-bokeh').innerHTML = bokehFenetre({ fenetres: [[60, 120, 960, 700]] }, t);
  const st = { ecran: 'nuit', grise: +clamp((t - Q.grise) / .35).toFixed(2), scroll: +prog(t, Q.scroll[0], Q.scroll[1], E.io).toFixed(3), ferme: +clamp((t - Q.ferme[0]) / (Q.ferme[1] - Q.ferme[0])).toFixed(3) };
  if (st.scroll >= 1) { st.ecran = 'bas'; st.scroll = 0; }
  majEcran('tel-ecran', st);
  // le pouce : au repos en bas à droite, appuie sur « Appeler », fait défiler, ferme la page, puis s'en va
  const btn = ecranVersMonde(TEL, 170, 678);
  // le bout de l'index : il attend en bas à droite, appuie sur « Appeler », fait défiler, ferme la page puis s'en va
  let px = 850, py = 1390, appui = 0;
  const vers = (x, y, t0, d) => { const u = E.io(clamp((t - t0) / d)); px = mix(px, x, u); py = mix(py, y, u); };
  px += Math.sin(t * 2.1) * 6; py += Math.cos(t * 1.7) * 5;
  vers(btn.x + 10, btn.y - 4, Q.tap - .45, .38);
  if (t >= Q.tap - .06 && t < Q.tap + .22) appui = Math.sin(Math.PI * clamp((t - Q.tap + .06) / .28));
  vers(660, 1020, Q.scroll[0] - .25, .25); if (t > Q.scroll[0]) vers(660, 660, Q.scroll[0], Q.scroll[1] - Q.scroll[0]);
  vers(640, 1150, Q.scroll[1] + .1, .4);
  if (t > Q.ferme[0] - .1) { vers(560, 1268, Q.ferme[0] - .3, .2); vers(560, 620, Q.ferme[0], Q.ferme[1] - Q.ferme[0]); }
  if (t > Q.ferme[1]) vers(1100, 1950, Q.ferme[1], .35);
  if (window.M3) attr('tel-index', 'transform', `translate(${px.toFixed(1)},${(py + bob).toFixed(1)}) rotate(-30) translate(0,${(appui * 12).toFixed(1)}) scale(${(1 - appui * .03).toFixed(3)})`);
  else $('tel-pouce').innerHTML = indexDroit(px, py + bob, appui);
  $('tel-fxE').innerHTML = ondeTap(btn.x, btn.y, t, Q.tap, '#e5484d');
  $('tel-fx').innerHTML = t >= Q.tap && t < Q.tap + .9 ? vibration(540, 640, t, 3.6) : '';
  let s = sticker('ferme', 860, 300, t, Q.grise, Q.ferme[0], { s: 1.25, rot: 8 });
  s += sticker('appel_x', 190, 1010, t, Q.tap + .05, Q.ferme[0], { s: 1.35, rot: -10 });
  s += sticker('form_x', 520, 780, t, Q.pasForm, Q.ferme[0], { s: 1.7, rot: -6 }) + sticker('devis_x', 720, 1000, t, Q.pasDevis, Q.ferme[0], { s: 1.5, rot: 7 });
  s += etincelles(560, 760, t, Q.ferme[0] + .05, 8, 300, .5);
  $('tel-st').innerHTML = s;
}
function pHorloge(t) {
  // gros plan sur l'horloge de la cuisine : les aiguilles filent de 22 h à 8 h, la nuit laisse place au matin
  const nom = 'cuisineN', u = E.io(clamp((t - Q.cRetour) / (Q.cMatin - Q.cRetour)));
  cam(nom, { cx: 872, cy: 369, z: 2.6 }); vis(nom + '-persos', false); $(nom + '-fxM').innerHTML = ''; $(nom + '-ombres').innerHTML = '';
  const min = 22 * 60 + 5 + u * (10 * 60 - 5), h = Math.floor(min / 60), m = min % 60;
  $(nom + '-lum').innerHTML = `<g opacity="${1 - u}">${lumiere(PIECES[nom], 'nuit', t)}</g><g opacity="${u}">${lumiere(PIECES[nom], 'matin', t)}</g>`;
  $(nom + '-bokeh').innerHTML = '';
  $(nom + '-insert').innerHTML = `<g>${horloge('hX', 872, 369, 150)}</g>` + traineeArc(872, 369, 175, -80 + u * 200, 20 + u * 200, t, .9) + traineeArc(872, 369, 175, 100 + u * 200, 160 + u * 200, t, .6);
  reglerHorloge('hX', h, m, (t * 60) % 60);
  $(nom + '-st').innerHTML = '';
}
function pCuisineMatin(t) {
  const nom = 'cuisineJ';
  cam(nom, piste(t, [[Q.cMatin, { cx: 520, cy: 1000, z: 1.04 }], [Q.cGa, { cx: 500, cy: 990, z: 1.09 }, E.sine]]));
  horlogeVivante(nom, 8, 2, t); lumPiece(nom, t);
  const tel = t >= Q.appel;
  // elle porte le téléphone à l'oreille d'un geste continu, l'autre main se pose sur la hanche
  const s = vie(gestes(t, [
    [Q.cMatin, { x: 210, y: 1730, s: 1.15, bouche: 'neutre', regardX: .3, regardY: .7, tourne: .3, sourcils: .2, mainD: { x: 40, y: -640 }, formeD: 'tel', mainG: { x: -112, y: -420 }, formeG: 'ouverte', rim: { cote: 1, couleur: '#fff1c8', force: .55 } }],
    [Q.appel - .5, {}], [Q.appel - .02, { regardX: .5, regardY: .1, mainD: { x: 128, y: -855 }, ecartCoude: 120, mainG: { x: -140, y: -450 }, formeG: 'hanche' }],
    [Q.express + .1, {}], [Q.express + .45, { sourcils: .5, joues: .6 }],
  ]), t, 5);
  s.bouche = !tel ? 'neutre' : t < Q.perdue - .2 ? parle(t, 9) : 'sourire';
  s.cligne = clignement(t, 5);
  PERS[nom].poser(s);
  $(nom + '-ombres').innerHTML = ombre(210, 1732, 190) + `<ellipse cx="560" cy="1432" rx="240" ry="34" fill="#8cc6e6" opacity=".85" stroke="#4d86a8" stroke-width="3"/><ellipse cx="500" cy="1426" rx="90" ry="5" fill="#fff" opacity=".55"/>`;
  $(nom + '-fxM').innerHTML = tel && t < Q.appel + .9 ? vibration(370, 620, t, .7) : '';
  let st = sticker('bulle', 420, 470, t, Q.appel + .1, 99, { s: .85, rot: 6, c: SK.vert });
  st += sticker('express', 720, 760, t, Q.express, 99, { s: 1.1, rot: -6 });
  st += sticker('logo_x', 760, 330, t, Q.perdue, 99, { s: 1.05, rot: 8 }) + sticker('coeur', 600, 250, t, Q.perdue + .12, 99, { s: .8, rot: -10, brise: true });
  $(nom + '-st').innerHTML = st;
}
function gaspardBase(t) {
  return { x: 540, y: 1650, s: 1.3, cligne: clignement(t, 2), queue: Math.sin(t * 3.4) * 10, ombre: 0, bouche: 'sourire', tourne: 0, regardX: 0, regardY: 0,
    mainG: { x: -200, y: -300 }, formeG: 'ouverte', mainD: { x: 200, y: -300 }, formeD: 'ouverte' };
}
function pGaspardA(t) {
  const nom = 'bureau';
  vis('bureau-telG', false);
  cam(nom, piste(t, [[Q.cGa, { cx: 540, cy: 1000, z: 1.02 }], [Q.telIn, { cx: 540, cy: 990, z: 1.06 }, E.sine]]));
  horlogeVivante(nom, 10, 15, t); lumPiece(nom, t);
  const g = gaspardBase(t), pop = clamp((t - Q.gaPop) / .35);
  if (t < Q.gaPop) { PERS.ga.poser(Object.assign(g, { s: .001 })); $(nom + '-ombres').innerHTML = ''; }
  else {
    const k = E.backS(pop); g.s = 1.3 * Math.max(.02, k); g.y += (1 - k) * 40;
    Object.assign(g, { bouche: t < Q.solution ? 'rire' : 'sourire', sourcils: .6, oeil: 1.05, mainD: { x: 200, y: -560 }, formeD: 'salut', mainG: { x: -190, y: -300 } });
    if (t >= Q.solution) Object.assign(g, { mainD: { x: 150, y: -640 }, formeD: 'pointe', bouche: Math.sin(t * 8) > 0 ? 'rire' : 'sourire', regardX: .4, regardY: -.5, tourne: .15 });
    PERS.ga.poser(g);
    $(nom + '-ombres').innerHTML = ombre(540, 1652, 300 * Math.min(1, k));
  }
  $(nom + '-fxM').innerHTML = '';
  let st = etincelles(540, 1250, t, Q.gaPop + .05, 10, 420, .7);
  st += sticker('etoile', 230, 900, t, Q.gaPop + .1, Q.solution + .2, { s: .6, rot: -12 }) + sticker('etoile', 860, 800, t, Q.gaPop + .2, Q.solution + .2, { s: .5, rot: 14 });
  st += sticker('ampoule', 760, 520, t, Q.solution, 99, { s: 1.1, rot: 8 });
  $(nom + '-st').innerHTML = st;
}
// GASPARD ET LE FORMULAIRE : le téléphone surgit à côté de lui, les blocs apparaissent, les réponses se remplissent
function pGaspardForm(t) {
  const nom = 'bureau';
  vis('bureau-telG', true);
  cam(nom, piste(t, [[Q.telIn - .05, { cx: 540, cy: 960, z: 1.0 }], [Q.cSalon, { cx: 540, cy: 955, z: 1.03 }, E.sine]]));
  horlogeVivante(nom, 10, 15, t); lumPiece(nom, t);
  const n = Q.blocs.filter(x => t >= x).length + (t >= Q.bloc4 ? 1 : 0);
  majEcran('ga-ecran', { ecran: 'form', n, sel1: t >= Q.sel1, cp: +clamp((t - Q.cp[0]) / (Q.cp[1] - Q.cp[0])).toFixed(2), sel3: t >= Q.sel3, photo: +clamp((t - Q.photo) / .35).toFixed(2) });
  const u = clamp((t - Q.telIn) / .4), k = E.back(u), cx = TG.x + TG.w / 2, cy = TG.y + TG.h / 2;
  tr('bureau-telG', `translate(${cx},${cy + Math.sin(t * 1.6) * 8}) rotate(${3 + (1 - k) * 18}) scale(${Math.max(.02, k)}) translate(${-cx},${-cy})`);
  // Gaspard à gauche montre le bloc dont on parle
  const g = gaspardBase(t); Object.assign(g, { x: 265, s: 1.18, tourne: .45, regardX: .9, regardY: -.2, bouche: Math.sin(t * 7) > 0 ? 'rire' : 'sourire', sourcils: .6 });
  const FENTE = [180, 290, 380, 516];
  let vise = -1;
  if (t >= Q.bloc4) vise = 3; else if (t >= Q.sel3 - .1) vise = 2; else if (t >= Q.cp[0] - .1) vise = 1; else if (t >= Q.blocs[0]) vise = Math.min(2, Math.floor((t - Q.blocs[0]) / .15));
  if (t >= Q.sel1 - .1 && t < Q.cp[0] - .1) vise = 0;
  if (vise >= 0) { const p = ecranVersMonde(TG, 30, FENTE[vise]); Object.assign(g, { mainD: { x: 250, y: Math.max(-700, (p.y - g.y) / g.s) }, formeD: 'pointe', coudeD: 1, regardY: (p.y - 900) / 600 }); }
  if (t >= Q.photo + .3) Object.assign(g, { tourne: .1, regardX: 0, regardY: 0, bouche: 'rire', mainD: { x: 220, y: -330 }, formeD: 'pouce', mainG: { x: -220, y: -260 } });
  PERS.ga.poser(g);
  $(nom + '-ombres').innerHTML = ombre(265, 1652, 270);
  // effets sur l'écran : appuis, étincelles quand une réponse est validée
  const M = (sx, sy) => ecranVersMonde(TG, sx, sy);
  const p1 = M(90, 167), p2 = M(306, 306), p3 = M(57, 392), p4 = M(170, 516);
  let fx = ondeTap(p1.x, p1.y, t, Q.sel1, '#d6921f') + ondeTap(p3.x, p3.y, t, Q.sel3, '#d6921f');
  $('bureau-telFx').innerHTML = fx;
  let st = etincelles(p1.x, p1.y, t, Q.sel1, 6, 110, .5) + etincelles(p2.x, p2.y, t, Q.cp[1], 6, 100, .5) + etincelles(p3.x, p3.y, t, Q.sel3, 6, 110, .5) + etincelles(p4.x, p4.y, t, Q.photo + .3, 9, 220, .6);
  Q.blocs.forEach((b, i) => { const q = M(170, FENTE[i]); st += etincelles(q.x, q.y, t, b, 5, 120, .45); });
  st += sticker('photo', 330, 820, t, Q.bloc4, 99, { s: .85, rot: -8 });
  $(nom + '-st').innerHTML = st;
  $(nom + '-fxM').innerHTML = '';
  op('flash', t >= Q.photo && t < Q.photo + .14 ? .55 * (1 - (t - Q.photo) / .14) : 0);
}
// Sophie assise au fond du canapé 3D : le haut du corps 2D se pose exactement sur le bassin modélisé (ceinture projetée).
// Repère local à la hanche ; le buste est un peu raccourci car on la voit d'au-dessus, le dos calé dans le dossier.
const canapeSophie = () => { const C = window.C3D || { ceinture: { x: 540, y: 1160 }, s: 1 };
  return { x: C.ceinture.x, y: C.ceinture.y + 34 * C.s, s: C.s, hanche: { x: 0, y: 0 }, jambes3d: !!window.C3D, busteSy: .92, rim: { cote: -1, couleur: '#ffd9a0', force: .45 } }; };
// ombre douce du buste sur les cuisses, juste sous le bas du tee shirt
const giron = () => { const C = window.C3D; return C ? `<ellipse cx="${C.ceinture.x}" cy="${(C.ceinture.y + 16 * C.s).toFixed(1)}" rx="${(118 * C.s).toFixed(1)}" ry="${(24 * C.s).toFixed(1)}" fill="#1a1020" opacity=".4" filter="url(#flou4)"/>` : ''; };
function pSalonEnvoi(t) {
  const nom = 'salonN', e = Q.envoi;
  cam(nom, piste(t, [[Q.cSalon, { cx: 540, cy: 1000, z: 1.1 }], [Q.canape, { cx: 540, cy: 980, z: 1.15 }, E.sine]]));
  horlogeVivante(nom, 22, 41, t); lumPiece(nom, t);
  // assise de face, téléphone dans une main, l'index de l'autre main appuie sur « Envoyer » puis elle se détend
  const s = vie(gestes(t, [
    [Q.cSalon, Object.assign({ bouche: 'malin', sourcils: .3, regardY: .9, tourne: .05, paup: .2, mainD: { x: 30, y: -300 }, formeD: 'tel', mainG: { x: -60, y: -262 }, formeG: 'pointe' }, canapeSophie())],
    [e - .4, {}], [e - .08, { mainG: { x: -26, y: -304 } }], [e + .08, { mainG: { x: -60, y: -262 } }],
    [e + .2, {}], [e + .65, { bouche: 'grand', sourcils: .6, joues: .8, regardY: .2, regardX: .3, oeil: 1.05, paup: 0, inclin: -3, mainD: { x: 44, y: -266 }, mainG: { x: -78, y: -26 }, formeG: 'genou' }],
  ]), t, 4);
  s.cligne = clignement(t, 4);
  PERS[nom].poser(s);
  $(nom + '-ombres').innerHTML = giron();
  const { x: tx, y: ty } = objetTenu(s);
  $(nom + '-fxM').innerHTML = lueurEcran(tx, ty + 200, 1) + etincelles(tx, ty, t, e, 8, 160, .6);
  // l'avion en papier part du téléphone et s'envole
  let st = '';
  const u = clamp((t - e) / .9);
  if (t >= e && u < 1) { const px = mix(tx, 1180, E.out(u)), py = mix(ty, 300, E.in(u)) - Math.sin(u * 3.14) * 80; st += `<path d="M${tx},${ty} Q${(tx + px) / 2},${py + 160} ${px},${py}" stroke="#fff" stroke-width="7" stroke-dasharray="4 18" stroke-linecap="round" fill="none" opacity="${1 - u}"/>` + `<g transform="translate(${px},${py}) rotate(${-20 + u * 10}) scale(.9)">${iconeSticker('avion')}</g>`; }
  st += sticker('envoye', 600, 270, t, e + .25, 99, { s: .95, rot: -3 });
  st += sticker('chrono', 880, 820, t, Q.chrono, 99, { s: 1, rot: 8, p: clamp((t - Q.chrono) / .6) });
  $(nom + '-st').innerHTML = st;
}
function pSalonThe(t) {
  const nom = 'salonN', u = t - (Q.canape + .1);
  cam(nom, { cx: 545, cy: 830 + u * 6, z: 1.6 - u * .02 });
  horlogeVivante(nom, 22, 42, t); lumPiece(nom, t);
  // elle souffle sur son thé puis le porte à ses lèvres : la tasse monte, s'incline, la tête part un peu en arrière
  const t0 = Q.canape + .1;
  const s = vie(gestes(t, [
    [t0, Object.assign({ yeux: 'heureux', bouche: 'souffle', joues: 1, sourcils: .4, tourne: .05, mainD: { x: 64, y: -242 }, coudeDPos: { x: 130, y: -206 }, formeD: 'tasse', mainG: { x: -78, y: -26 }, formeG: 'genou' }, canapeSophie())],
    // pour boire, le bras part vers nous : coude juste sous l'épaule (bras en raccourci), avant-bras qui remonte vers la bouche
    [t0 + .3, {}], [t0 + .8, { mainD: { x: 40, y: -420 }, coudeDPos: { x: 150, y: -292 }, tasseRot: -26, inclin: -6, bouche: 'neutre' }], [t0 + 1.6, { tasseRot: -34, inclin: -8 }, E.lin],
  ]), t, 6);
  PERS[nom].poser(s);
  $(nom + '-ombres').innerHTML = giron();
  // vapeur du thé, au dessus de la tasse
  let v = ''; const { x: tx, y: ty0 } = objetTenu(s), ty = ty0 - 70;
  for (let i = 0; i < 3; i++) { const k = (u * .8 + i / 3) % 1; v += `<path d="M${tx - 20 + i * 20},${ty - k * 120} q-14,-20 0,-40 q14,-20 0,-40" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="${.5 * Math.sin(k * 3.14)}" filter="url(#flou1)"/>`; }
  $(nom + '-fxM').innerHTML = v;
  $(nom + '-st').innerHTML = sticker('coeur', 860, 560, t, Q.canape + .4, 99, { s: .6, rot: 12 }) + sticker('etoile', 330, 520, t, Q.canape + .55, 99, { s: .45, rot: -10 });
}
function poseMarc(t) {
  const n = Q.notif, oreille = t >= Q.oreille;
  // café dans une main, téléphone dans l'autre ; la notification le fait sursauter, puis il porte le téléphone à l'oreille
  const m = vie(gestes(t, [
    [Q.cRue, { x: 450, y: 1720, s: 1.25, bouche: 'neutre', regardX: .3, regardY: .8, tourne: .2, mainD: { x: 50, y: -630 }, formeD: 'tel', mainG: { x: -70, y: -600 }, formeG: 'tasse', rim: { cote: -1, couleur: '#fff1c8', force: .6 } }],
    [n + .2, {}], [n + .36, { bouche: 'o', oeil: 1.15, sourcilsH: 1, paup: 0, teteY: -12, mainD: { x: 56, y: -660 } }, E.back], [n + .7, { teteY: 0 }],
    [n + .85, {}], [n + 1.05, { bouche: 'grand', oeil: 1.05, joues: .7, sourcils: .5, sourcilsH: 0 }],
    [Q.oreille - .45, {}], [Q.oreille, { mainD: { x: 128, y: -855 }, ecartCoude: 120, regardX: -.3, regardY: 0, tourne: -.1 }],
  ]), t, 3);
  if (oreille) m.bouche = parle(t, 10);
  m.cligne = clignement(t, 3);
  PERS.marc.poser(m);
  $('atelier-ombres').innerHTML = ombre(450, 1722, 210);
}
function pMarc(t) {
  const nom = 'atelier';
  cam(nom, piste(t, [[Q.cRue, { cx: 500, cy: 1000, z: 1.06 }], [Q.split, { cx: 500, cy: 980, z: 1.12 }, E.sine]]));
  horlogeVivante(nom, 8, 1, t); lumPiece(nom, t);
  poseMarc(t);
  $(nom + '-fxM').innerHTML = t >= Q.notif && t < Q.notif + .8 ? vibration(530, 1010, t, .7) : '';
  let st = sticker('notif', 600, 320, t, Q.notif + .05, 99, { s: .78, rot: -2, flotte: .4 });
  st += t >= Q.oreille ? sticker('bulle', 760, 640, t, Q.oreille + .1, 99, { s: .8, rot: 6, c: SK.vert }) : '';
  $(nom + '-st').innerHTML = st;
}
// ÉCRAN PARTAGÉ : Marc rappelle depuis son atelier (à gauche), Sophie décroche dans sa cuisine (à droite)
function pSplit(t) {
  const a = 'atelier', b = 'cuisineJ';
  vis(PIECES[a].g, true); vis(PIECES[b].g, true);
  attr(PIECES[a].g, 'clip-path', 'url(#clipG)'); attr(PIECES[b].g, 'clip-path', 'url(#clipD)'); vis('separation', true);
  cam(a, piste(t, [[Q.split, { cx: 450, cy: 900, z: 1.3 }], [Q.cFin, { cx: 450, cy: 890, z: 1.34 }, E.sine]]), 268);
  cam(b, piste(t, [[Q.split, { cx: 300, cy: 900, z: 1.3 }], [Q.cFin, { cx: 300, cy: 890, z: 1.34 }, E.sine]]), 812);
  horlogeVivante(a, 8, 9, t); lumPiece(a, t); horlogeVivante(b, 8, 9, t); lumPiece(b, t);
  poseMarc(Math.max(t, Q.oreille + .01));
  $(a + '-fxM').innerHTML = ''; $(a + '-st').innerHTML = '';
  const so = vie(gestes(t, [
    [Q.split, { x: 300, y: 1730, s: 1.15, bouche: 'o', oeil: 1.08, regardX: -.5, regardY: 0, tourne: -.3, sourcils: .6, sourcilsH: .6, joues: .9, mainD: { x: 128, y: -855 }, formeD: 'tel', ecartCoude: 120, mainG: { x: -140, y: -450 }, formeG: 'hanche', rim: { cote: 1, couleur: '#fff1c8', force: .55 } }],
    [Q.premier - .1, {}], [Q.premier + .25, { bouche: 'grand', mainG: { x: -150, y: -700 }, formeG: 'pouce' }, E.back],
  ]), t, 5);
  so.cligne = clignement(t, 5);
  PERS[b].poser(so);
  $(b + '-ombres').innerHTML = ombre(300, 1732, 190) + `<ellipse cx="560" cy="1432" rx="240" ry="34" fill="#8cc6e6" opacity=".85" stroke="#4d86a8" stroke-width="3"/>`;
  $(b + '-fxM').innerHTML = ''; $(b + '-st').innerHTML = '';
  let h = sticker('texte', 270, 200, t, Q.split + .2, 99, { s: .9, rot: -3, txt: 'Bonjour Sophie !', w: 400, queue: -1 });
  h += sticker('texte', 810, 200, t, Q.split + .65, 99, { s: .9, rot: 3, txt: 'Déjà ?!', w: 250, fond: '#ffd23f', bord: '#e8b84a', queue: 1 });
  h += sticker('medaille', 578, 190, t, Q.premier, 99, { s: 1.2, rot: 6 }) + etincelles(578, 190, t, Q.premier + .05, 10, 260, .7);
  $('haut').innerHTML = h;
}
function pFin(t) {
  const nom = 'bureau', u = t - Q.cFin;
  vis('bureau-telG', false);
  cam(nom, { cx: 540, cy: 1000 - u * 4, z: 1.02 + u * .01 });
  horlogeVivante(nom, 10, 16, t); lumPiece(nom, t);
  const g = gaspardBase(t);
  Object.assign(g, { mainG: { x: -190, y: -290 }, formeG: 'poing', mainD: { x: 190, y: -290 }, formeD: 'poing', bouche: 'sourire', sourcils: .3, oeil: 1.04 });
  if (u > .2 && u < .5) { const k = Math.sin((u - .2) / .3 * 3.14); g.sy = 1 + k * .04; g.sx = 1 - k * .03; }
  PERS.ga.poser(g);
  $(nom + '-ombres').innerHTML = ombre(540, 1652, 300);
  $(nom + '-fxM').innerHTML = '';
  let st = sticker('check', 210, 640, t, Q.cFin + .1, 99, { s: 1.1, rot: -8 }) + sticker('etoile', 170, 900, t, Q.cFin + .2, 99, { s: .6, rot: 10 }) + sticker('pouce', 880, 860, t, Q.cFin + .25, 99, { s: .9, rot: 8 })
    + sticker('trophee', 900, 1080, t, Q.cFin + .35, 99, { s: .9, rot: -6 }) + sticker('coeur', 200, 1100, t, Q.cFin + .4, 99, { s: .6, rot: -10 }) + sticker('etoile', 820, 640, t, Q.cFin + .45, 99, { s: .45, rot: -14 });
  st += sticker('cta', 540, 420, t, Q.cFin + .55, 99, { s: 1.15, rot: -2, flotte: .5 });
  st += etincelles(540, 1100, t, Q.cFin + .1, 10, 480, .8);
  $(nom + '-st').innerHTML = st;
}

const PLANS = () => [
  [0, Q.cTel, 'cuisineN', pCuisineNuit], [Q.cTel, Q.cRetour, 'tel', pTel], [Q.cRetour, Q.cMatin, 'cuisineN', pHorloge],
  [Q.cMatin, Q.cGa, 'cuisineJ', pCuisineMatin], [Q.cGa, Q.telIn - .05, 'bureau', pGaspardA], [Q.telIn - .05, Q.cSalon, 'bureau', pGaspardForm],
  [Q.cSalon, Q.canape + .1, 'salonN', pSalonEnvoi], [Q.canape + .1, Q.cRue, 'salonN', pSalonThe],
  [Q.cRue, Q.split, 'atelier', pMarc], [Q.split, Q.cFin, 'atelier', pSplit], [Q.cFin, 999, 'bureau', pFin],
];
let _plans;
function rendre(t) {
  _plans = _plans || PLANS();
  const [, , nom, f] = _plans.find(([a, b]) => t >= a && t < b) || _plans[_plans.length - 1];
  for (const k in PIECES) { vis(PIECES[k].g, k === nom); PIECES[k].g.removeAttribute('clip-path'); }
  for (const k in PIECES) if ($(k + '-insert')) { $(k + '-insert').innerHTML = ''; vis(k + '-persos', true); }
  vis('separation', false); $('haut').innerHTML = '';
  op('flash', 0);
  f(t);
}
