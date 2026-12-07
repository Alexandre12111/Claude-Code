// Épisode 6 V3, au style de la vidéo de référence : intérieurs peints chaleureux avec profondeur de champ, personnages ronds
// aux bras en traits noirs, icônes autocollants qui surgissent et tournent autour des têtes, plans fixes et coupes franches.
// Seul Gaspard est conservé de l'ancien design. Voix et repères identiques à ../son.py. Marc et Sophie sont fictifs.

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
async function construire() {
  reperes();
  $('defs').innerHTML = defsDecor3() + `<filter id="ombreSt" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="9" stdDeviation="8" flood-color="#3a2018" flood-opacity=".32"/></filter>
    <filter id="tonGaspard"><feColorMatrix type="matrix" values=".93 .05 .02 0 .01  .03 .9 .02 0 .005  .02 .04 .84 0 0  0 0 0 1 0"/></filter>`;
  const def = { cuisineN: () => cuisineSophie('nuit'), salonN: salonSophie, cuisineJ: () => cuisineSophie('jour'), bureau: bureauGaspard, atelier: atelierMarc };
  for (const [nom, f] of Object.entries(def)) {
    const pc = f(); PIECES[nom] = pc;
    const [fond, milieu, avant] = await Promise.all([figer(`<g filter="url(#flou2)">${pc.fond}</g>`), pc.milieu ? figer(`<g filter="url(#flou1)">${pc.milieu}</g>`) : null, figer(`<g filter="url(#flou8)">${pc.avant}</g>`, 1)]);
    const h = pc.horloge;
    const g = el($('svg'), `<g id="${nom}-cam">
        <image href="${fond}" width="1080" height="1920"/>
        <g filter="url(#flou2)">${horloge(h.id + nom, h.x, h.y, h.r)}</g>
        <g id="${nom}-bokeh" filter="url(#flou4)"></g><g id="${nom}-decorFx"></g>
        ${milieu ? `<image href="${milieu}" width="1080" height="1920"/>` : ''}
        <g id="${nom}-ombres"></g><g id="${nom}-persos"></g><g id="${nom}-fxM"></g>
        <image href="${avant}" width="1080" height="1920"/>
        <g id="${nom}-lum"></g><g id="${nom}-insert"></g><g id="${nom}-st" filter="url(#ombreSt)"></g></g>`);
    g.id = nom; PIECES[nom].g = g;
  }
  // personnages : une Sophie par pièce où elle apparaît, Marc dans son atelier, Gaspard dans son bureau
  for (const nom of ['cuisineN', 'salonN', 'cuisineJ']) { const s = new Rond('so-' + nom, 'sophie'); $(nom + '-persos').innerHTML = s.svg(); PERS[nom] = s; }
  PERS.marc = new Rond('marc', 'marc'); $('atelier-persos').innerHTML = PERS.marc.svg();
  PERS.ga = new Gaspard3D('ga'); $('bureau-persos').innerHTML = `<g filter="url(#tonGaspard)">${PERS.ga.svg()}</g>`;
  el($('svg'), `<rect width="1080" height="1920" fill="url(#dVignette)"/><rect id="flash" width="1080" height="1920" fill="#fff" opacity="0"/>`);
}

// ---------- outils ----------
function cam(nom, c) {
  const z = c.z, cx = clamp(c.cx, 540 / z, 1080 - 540 / z), cy = clamp(c.cy, 960 / z, 1920 - 960 / z);
  tr(nom + '-cam', `translate(540,960) scale(${z}) translate(${-cx},${-cy})`);
}
const ombre = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * .16}" fill="url(#dOmbreSol)"/>`;
const lueurEcran = (x, y, a = 1) => `<ellipse cx="${x}" cy="${y - 140}" rx="170" ry="210" fill="url(#dPoolFroid)" opacity="${.55 * a}" style="mix-blend-mode:screen"/>`;
function horlogeVivante(nom, h, m, s) { const id = PIECES[nom].horloge.id + nom; reglerHorloge(id, h, m, s); }
function lumPiece(nom, t, mode = MODES[nom]) { $(nom + '-lum').innerHTML = lumiere(PIECES[nom], mode, t); $(nom + '-bokeh').innerHTML = mode === 'nuit' ? bokehFenetre(PIECES[nom], t) : ''; }
function clignement(t, graine = 0) { const periode = 2.6 + (graine % 3) * .7, u = ((t + graine * 1.37) % periode) / periode, d = .055; return u < d ? Math.sin((u / d) * Math.PI) : 0; }
const parle = (t, f = 11) => Math.sin(t * f) > .3 ? 'a' : Math.sin(t * f * .7) > 0 ? 'e' : 'sourire';
// Sophie assise sur le canapé (vue de face, cuisses en raccourci)
const ASSISE = { assis: true, hanche: { x: 0, y: -250 }, genouG: { x: -88, y: -232 }, genouD: { x: 88, y: -232 }, piedG: { x: -98, y: 0 }, piedD: { x: 98, y: 0 } };

// ---------- les plans ----------
function pCuisineNuit(t) {
  const nom = 'cuisineN', pc = PIECES[nom], f = Q.fuite;
  cam(nom, piste(t, [[0, { cx: 540, cy: 1000, z: 1.0 }], [f - .05, { cx: 540, cy: 1000, z: 1.02 }, E.sine], [f + .35, { cx: 420, cy: 1080, z: 1.16 }, E.out]]));
  horlogeVivante(nom, 22, 0, 4 + t); lumPiece(nom, t);
  const avant = t < f + .1;
  const s = { x: 210, y: 1730, s: 1.15, t, cligne: clignement(t, 2), bouche: 'neutre', regardX: .2, regardY: .9, tourne: .2, paup: .25,
    mainD: { x: 60, y: -540 }, formeD: 'tel', mainG: { x: -30, y: -500 }, formeG: 'poing', coudeG: 1, coudeD: -1, rim: { cote: 1, couleur: '#ffd9a0', force: .4 } };
  if (!avant) Object.assign(s, { bouche: 'cri', oeil: 1.12, paup: 0, sourcils: -1, sourcilsH: 1, sueur: 2, regardX: .9, regardY: .8, tourne: .45, inclin: 4,
    mainD: { x: 210, y: -860 }, formeD: 'tel', mainG: { x: -170, y: -830 }, formeG: 'ouverte', coudeG: 1, coudeD: 1, teteY: -8 * Math.max(0, Math.sin((t - f) * 9)) });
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
  st += sticker('alerte', 360, 700, t, f + .1, 99, { s: .95, rot: -8 }) + sticker('alerte', 90, 820, t, f + .25, 99, { s: .7, rot: 10 });
  $(nom + '-st').innerHTML = st;
}
function sophieCanape(nom, t, extra) {
  const s = Object.assign({ x: 560, y: 1520, s: 1.2, t, cligne: clignement(t, 4), bouche: 'neutre', regardX: .05, regardY: .9, paup: .2, inclin: 3,
    mainD: { x: 36, y: -470 }, formeD: 'tel', mainG: { x: -24, y: -440 }, formeG: 'poing', coudeG: 1, coudeD: -1, rim: { cote: -1, couleur: '#ffd9a0', force: .45 } }, ASSISE, extra);
  PERS[nom].poser(s);
  return s;
}
function pSalonA(t) {
  const nom = 'salonN';
  cam(nom, piste(t, [[Q.cTel, { cx: 560, cy: 1010, z: 1.02 }], [Q.pasForm, { cx: 560, cy: 990, z: 1.07 }, E.sine]]));
  horlogeVivante(nom, 22, 4, t * 1.2); lumPiece(nom, t);
  const g = t >= Q.grise, x = { bouche: g ? 'triste' : 'sourire', sourcils: g ? -.8 : 0, cernes: g ? .7 : 0, sueur: t >= Q.tap + .1 ? 1 : 0 };
  if (t >= Q.tap - .1 && t < Q.tap + .15) x.mainG = { x: 10, y: -500 }, x.formeG = 'pointe';
  sophieCanape(nom, t, x);
  $(nom + '-ombres').innerHTML = ombre(560, 1522, 230);
  $(nom + '-fxM').innerHTML = lueurEcran(600, 1120) + (t >= Q.tap && t < Q.tap + .9 ? vibration(605, 970, t, .8) : '');
  let st = sticker('site', 800, 740, t, Q.cTel + .3, 99, { s: .95, rot: 4, gris: g });
  st += sticker('ferme', 790, 520, t, Q.grise, 99, { s: .9, rot: -4 });
  st += sticker('appel_x', 300, 640, t, Q.tap + .05, 99, { s: 1, rot: -8 });
  $(nom + '-st').innerHTML = st;
}
function pSalonB(t) {
  const nom = 'salonN', fe = Q.ferme[0];
  cam(nom, piste(t, [[Q.pasForm - .05, { cx: 560, cy: 800, z: 1.5 }], [fe, { cx: 560, cy: 790, z: 1.56 }, E.sine], [fe + .3, { cx: 560, cy: 840, z: 1.5 }, E.out]]));
  horlogeVivante(nom, 22, 5, t * 1.2); lumPiece(nom, t);
  const x = { bouche: 'triste', sourcils: -1, cernes: 1, paup: .35, sueur: 2, regardY: .95 };
  const lache = clamp((t - fe) / .25);
  if (t >= fe) Object.assign(x, { mainD: { x: mix(36, 120, E.in(lache)), y: mix(-470, -300, E.in(lache)) }, formeD: lache < 1 ? 'tel' : 'ouverte', mainG: { x: -120, y: -330 }, formeG: 'ouverte',
    bouche: 'souffle', yeux: 'fermes', inclin: -4, pench: -3, sueur: 1, regardY: 0 });
  sophieCanape(nom, t, x);
  $(nom + '-ombres').innerHTML = ombre(560, 1522, 230);
  $(nom + '-fxM').innerHTML = (t < fe ? lueurEcran(600, 1120) : '') + (t >= fe && t < fe + .3 ? traineeArc(560, 970, 190, -10, 50, t, 1 - (t - fe) / .3) : '');
  // les problèmes tournent autour de sa tête, puis éclatent quand elle pose le téléphone
  const tete = { x: 560, y: 1520 - 805 * 1.2 }, sortie = fe + .1;
  const items = [['site', Q.pasForm - .05, { gris: true, s: .6 }], ['ferme', Q.pasForm - .05, { s: .6 }], ['appel_x', Q.pasForm - .05, { s: .7 }], ['form_x', Q.pasForm, { s: .9 }], ['devis_x', Q.pasDevis, { s: .9 }]];
  let st = '', derriere = '';
  items.forEach(([type, t0, o], i) => {
    const p = orbite(i, items.length, tete.x, tete.y - 40, 270, 110, t, .9);
    const s = sticker(type, p.x, p.y, t, t0, sortie + i * .03, Object.assign({ flotte: .5, rot: (i % 2 ? 6 : -6) }, o));
    if (p.devant) st += s; else derriere += s;
  });
  st += etincelles(tete.x, tete.y - 40, t, sortie + .05, 8, 260, .5);
  $(nom + '-st').innerHTML = derriere + st;
}
function pHorloge(t) {
  // gros plan : les aiguilles filent de 22 h à 8 h, la nuit laisse place au matin
  const nom = 'salonN', u = E.io(clamp((t - Q.cRetour) / (Q.cMatin - Q.cRetour)));
  cam(nom, { cx: 560, cy: 330, z: 2.6 }); vis(nom + '-persos', false); $(nom + '-fxM').innerHTML = '';
  const min = 22 * 60 + 5 + u * (10 * 60 - 5), h = Math.floor(min / 60), m = min % 60;
  $(nom + '-lum').innerHTML = `<g opacity="${1 - u}">${lumiere(PIECES[nom], 'nuit', t)}</g><g opacity="${u}">${lumiere(PIECES[nom], 'matin', t)}</g>`;
  $(nom + '-bokeh').innerHTML = '';
  $(nom + '-insert').innerHTML = `<g>${horloge('hX', 560, 330, 150)}</g>` + traineeArc(560, 330, 175, -80 + u * 200, 20 + u * 200, t, .9) + traineeArc(560, 330, 175, 100 + u * 200, 160 + u * 200, t, .6);
  reglerHorloge('hX', h, m, (t * 60) % 60);
  $(nom + '-st').innerHTML = '';
}
function pCuisineMatin(t) {
  const nom = 'cuisineJ';
  cam(nom, piste(t, [[Q.cMatin, { cx: 520, cy: 1000, z: 1.04 }], [Q.cGa, { cx: 500, cy: 990, z: 1.09 }, E.sine]]));
  horlogeVivante(nom, 8, 2, t); lumPiece(nom, t);
  const tel = t >= Q.appel, perdu = t >= Q.perdue;
  const s = { x: 210, y: 1730, s: 1.15, t, cligne: clignement(t, 5), bouche: tel ? parle(t, 9) : 'neutre', regardX: .5, regardY: .1, tourne: .3, sourcils: .2,
    mainD: tel ? { x: 120, y: -920 } : { x: 60, y: -540 }, formeD: 'tel', coudeD: 1, mainG: { x: -150, y: -450 }, formeG: 'hanche', coudeG: -1, rim: { cote: 1, couleur: '#fff1c8', force: .55 } };
  if (t >= Q.express + .3) Object.assign(s, { bouche: t < Q.perdue - .2 ? parle(t, 9) : 'sourire', sourcils: .5, joues: .6 });
  PERS[nom].poser(s);
  $(nom + '-ombres').innerHTML = ombre(210, 1732, 190) + `<ellipse cx="560" cy="1432" rx="240" ry="34" fill="#8cc6e6" opacity=".85" stroke="#4d86a8" stroke-width="3"/><ellipse cx="500" cy="1426" rx="90" ry="5" fill="#fff" opacity=".55"/>`;
  $(nom + '-fxM').innerHTML = tel && t < Q.appel + .9 ? vibration(370, 620, t, .7) : '';
  let st = sticker('bulle', 400, 470, t, Q.appel + .1, 99, { s: .85, rot: 6, c: SK.vert });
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
  cam(nom, piste(t, [[Q.cGa, { cx: 540, cy: 1000, z: 1.02 }], [Q.blocs[0], { cx: 540, cy: 990, z: 1.06 }, E.sine]]));
  horlogeVivante(nom, 10, 15, t); lumPiece(nom, t);
  const g = gaspardBase(t), pop = clamp((t - Q.gaPop) / .35);
  if (t < Q.gaPop) { PERS.ga.poser(Object.assign(g, { s: .001 })); $(nom + '-ombres').innerHTML = ''; }
  else {
    const k = E.backS(pop); g.s = 1.3 * Math.max(.02, k); g.y += (1 - k) * 40;
    Object.assign(g, { bouche: t < Q.solution ? 'rire' : 'sourire', sourcils: .6, oeil: 1.05, mainD: { x: 200, y: -560 }, formeD: 'salut', mainG: { x: -190, y: -300 } });
    if (t >= Q.solution) Object.assign(g, { mainD: { x: 150, y: -640 }, formeD: 'pointe', bouche: Math.sin(t * 8) > 0 ? 'rire' : 'sourire', regardX: .4, regardY: -.5, tourne: .15 });
    if (t >= Q.telIn) Object.assign(g, { mainD: { x: 210, y: -430 }, formeD: 'ouverte', mainG: { x: -210, y: -430 }, formeG: 'ouverte', regardX: 0, regardY: 0, tourne: 0, bouche: 'rire' });
    PERS.ga.poser(g);
    $(nom + '-ombres').innerHTML = ombre(540, 1652, 300 * Math.min(1, k));
  }
  $(nom + '-fxM').innerHTML = '';
  let st = etincelles(540, 1250, t, Q.gaPop + .05, 10, 420, .7);
  st += sticker('etoile', 230, 900, t, Q.gaPop + .1, Q.solution + .2, { s: .6, rot: -12 }) + sticker('etoile', 860, 800, t, Q.gaPop + .2, Q.solution + .2, { s: .5, rot: 14 });
  st += sticker('ampoule', 760, 520, t, Q.solution, 99, { s: 1.1, rot: 8 });
  $(nom + '-st').innerHTML = st;
}
function pGaspardB(t) {
  const nom = 'bureau';
  cam(nom, piste(t, [[Q.blocs[0] - .3, { cx: 640, cy: 940, z: 1.24 }], [Q.cSalon, { cx: 640, cy: 930, z: 1.29 }, E.sine]]));
  horlogeVivante(nom, 10, 15, t); lumPiece(nom, t);
  const g = gaspardBase(t); g.x = 470;
  const cartes = [[560, Q.blocs[0]], [730, Q.blocs[1]], [900, Q.blocs[2]]];
  const cx = 830;
  // Gaspard montre la carte dont on parle
  let vise = null;
  if (t >= Q.sel3) vise = 2; else if (t >= Q.cp[0]) vise = 1; else if (t >= Q.sel1 - .1) vise = 0; else if (t >= Q.blocs[0]) vise = Math.min(2, Math.floor((t - Q.blocs[0]) / .15));
  if (t >= Q.bloc4) vise = 3;
  Object.assign(g, { bouche: Math.sin(t * 7) > 0 ? 'rire' : 'sourire', sourcils: .5, regardX: .6, regardY: -.3, tourne: .25 });
  if (vise !== null && vise < 3) { const cy = cartes[vise][0]; Object.assign(g, { mainD: { x: 250, y: -(1650 - cy) / 1.3 + 40 }, formeD: 'pointe', regardY: (cy - 900) / 500 }); }
  if (vise === 3) Object.assign(g, { mainG: { x: -220, y: -560 }, formeG: 'pointe', mainD: { x: 200, y: -300 }, formeD: 'pouce', regardX: -.6, tourne: -.2 });
  PERS.ga.poser(g);
  $(nom + '-ombres').innerHTML = ombre(470, 1652, 300);
  // les 3 questions, puis la photo
  const typed = '92140 Clamart', n = Math.round(clamp((t - Q.cp[0]) / (Q.cp[1] - Q.cp[0])) * typed.length);
  const q = [
    { titre: 'Quel problème ?', ic: 'pb', rep: t >= Q.sel1 ? 'Fuite d’eau' : '', ok: t >= Q.sel1 + .1, repW: 170 },
    { titre: 'Où ?', ic: 'ou', rep: t >= Q.cp[0] ? typed.slice(0, n) + (n < typed.length ? '|' : '') : '', ok: t >= Q.cp[1] + .05, repW: 200 },
    { titre: 'Pour quand ?', ic: 'quand', rep: t >= Q.sel3 ? 'Urgent' : '', ok: t >= Q.sel3 + .1, repW: 120 },
  ];
  let st = '';
  cartes.forEach(([cy, t0], i) => { st += sticker('question', cx, cy, t, t0, 99, Object.assign({ s: .95, rot: [-3, 2, -2][i], flotte: .6 }, q[i])); });
  st += etincelles(cx + 130, 560, t, Q.sel1 + .1, 6, 90, .45) + etincelles(cx + 130, 730, t, Q.cp[1] + .05, 6, 90, .45) + etincelles(cx + 130, 900, t, Q.sel3 + .1, 6, 90, .45);
  st += sticker('photo', 250, 760, t, Q.bloc4, 99, { s: .95, rot: -8 });
  $(nom + '-st').innerHTML = st;
  $(nom + '-fxM').innerHTML = '';
  op('flash', t >= Q.photo && t < Q.photo + .14 ? .55 * (1 - (t - Q.photo) / .14) : 0);
}
function pSalonEnvoi(t) {
  const nom = 'salonN', e = Q.envoi;
  cam(nom, piste(t, [[Q.cSalon, { cx: 560, cy: 1000, z: 1.1 }], [Q.canape, { cx: 560, cy: 980, z: 1.15 }, E.sine]]));
  horlogeVivante(nom, 22, 41, t); lumPiece(nom, t);
  const x = { bouche: 'malin', sourcils: .3, regardY: .9 };
  if (t >= e - .3 && t < e + .05) Object.assign(x, { mainG: { x: 10, y: -500 }, formeG: 'pointe' });
  if (t >= e + .1) Object.assign(x, { bouche: 'grand', sourcils: .6, joues: .8, regardY: .4, regardX: .4, oeil: 1.05 });
  sophieCanape(nom, t, x);
  $(nom + '-ombres').innerHTML = ombre(560, 1522, 230);
  $(nom + '-fxM').innerHTML = lueurEcran(600, 1120, 1) + etincelles(600, 950, t, e, 8, 160, .6);
  // l'avion en papier part du téléphone et s'envole
  let st = '';
  const u = clamp((t - e) / .9);
  if (t >= e && u < 1) { const px = mix(600, 1180, E.in(u)), py = mix(950, 380, u) - Math.sin(u * 3.14) * 120; st += `<path d="M600,950 Q${(600 + px) / 2},${py + 160} ${px},${py}" stroke="#fff" stroke-width="7" stroke-dasharray="4 18" stroke-linecap="round" fill="none" opacity="${1 - u}"/>` + `<g transform="translate(${px},${py}) rotate(${-20 + u * 10}) scale(.9)">${iconeSticker('avion')}</g>`; }
  st += sticker('envoye', 560, 260, t, e + .25, 99, { s: .95, rot: -3 });
  st += sticker('chrono', 860, 830, t, Q.chrono, 99, { s: 1, rot: 8, p: clamp((t - Q.chrono) / .6) });
  $(nom + '-st').innerHTML = st;
}
function pSalonThe(t) {
  const nom = 'salonN', u = t - (Q.canape + .1);
  cam(nom, { cx: 560, cy: 760 + u * 6, z: 1.65 - u * .02 });
  horlogeVivante(nom, 22, 42, t); lumPiece(nom, t);
  const boit = Math.sin(u * 2.2) > .2;
  sophieCanape(nom, t, { pench: -6, inclin: -6, yeux: 'heureux', bouche: boit ? 'souffle' : 'sourire', joues: 1, sourcils: .4,
    mainD: { x: 150, y: boit ? -640 : -590 }, formeD: 'tasse', coudeD: 1, mainG: { x: -150, y: -420 }, formeG: 'ouverte', coudeG: 1 });
  $(nom + '-ombres').innerHTML = ombre(560, 1522, 230);
  // vapeur du thé
  let v = ''; const tx = 560 + 150 * 1.2, ty = 1520 - (boit ? 640 : 590) * 1.2 - 110;
  for (let i = 0; i < 3; i++) { const k = (u * .8 + i / 3) % 1; v += `<path d="M${tx - 20 + i * 20},${ty - k * 120} q-14,-20 0,-40 q14,-20 0,-40" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="${.5 * Math.sin(k * 3.14)}" filter="url(#flou1)"/>`; }
  $(nom + '-fxM').innerHTML = v;
  $(nom + '-st').innerHTML = sticker('coeur', 820, 560, t, Q.canape + .4, 99, { s: .6, rot: 12 }) + sticker('etoile', 300, 520, t, Q.canape + .55, 99, { s: .45, rot: -10 });
}
function pMarc(t) {
  const nom = 'atelier';
  cam(nom, piste(t, [[Q.cRue, { cx: 500, cy: 1000, z: 1.06 }], [Q.split, { cx: 500, cy: 980, z: 1.12 }, E.sine]]));
  horlogeVivante(nom, 8, 1, t); lumPiece(nom, t);
  const n = Q.notif, oreille = t >= Q.oreille;
  const m = { x: 450, y: 1720, s: 1.25, t, cligne: clignement(t, 3), bouche: 'neutre', regardX: .3, regardY: .8, tourne: .2,
    mainD: oreille ? { x: 110, y: -900 } : { x: 70, y: -560 }, formeD: 'tel', coudeD: oreille ? 1 : -1, mainG: { x: -130, y: -640 }, formeG: 'tasse', coudeG: -1, rim: { cote: -1, couleur: '#fff1c8', force: .6 } };
  if (t >= n + .25) Object.assign(m, { bouche: 'o', oeil: 1.15, sourcilsH: 1, paup: 0 });
  if (t >= n + .9) Object.assign(m, { bouche: 'grand', oeil: 1.05, joues: .7, sourcils: .5 });
  if (oreille) Object.assign(m, { bouche: parle(t, 10), regardX: -.3, regardY: 0, tourne: -.1 });
  PERS.marc.poser(m);
  $(nom + '-ombres').innerHTML = ombre(450, 1722, 210);
  $(nom + '-fxM').innerHTML = t >= n && t < n + .8 ? vibration(530, 1010, t, .7) : '';
  let st = sticker('notif', 600, 320, t, n + .05, 99, { s: .78, rot: -2, flotte: .4 });
  st += oreille ? sticker('bulle', 760, 640, t, Q.oreille + .1, 99, { s: .8, rot: 6, c: SK.vert }) : '';
  $(nom + '-st').innerHTML = st;
}
function pSophieRepond(t) {
  const nom = 'cuisineJ';
  cam(nom, piste(t, [[Q.split, { cx: 420, cy: 860, z: 1.42 }], [Q.cFin, { cx: 420, cy: 850, z: 1.47 }, E.sine]]));
  horlogeVivante(nom, 8, 9, t); lumPiece(nom, t);
  PERS[nom].poser({ x: 380, y: 1730, s: 1.15, t, cligne: clignement(t, 5), bouche: t < Q.premier + .2 ? 'o' : 'grand', oeil: 1.08, regardX: .5, regardY: 0, tourne: .3, sourcils: .6, sourcilsH: .6, joues: .9,
    mainD: { x: 120, y: -920 }, formeD: 'tel', coudeD: 1, mainG: { x: -190, y: -700 }, formeG: 'pouce', coudeG: -1, rim: { cote: 1, couleur: '#fff1c8', force: .55 } });
  $(nom + '-ombres').innerHTML = ombre(380, 1732, 190);
  $(nom + '-fxM').innerHTML = '';
  let st = sticker('medaille', 640, 470, t, Q.premier, 99, { s: 1.1, rot: 6 }) + etincelles(640, 480, t, Q.premier + .05, 8, 200, .6);
  st += sticker('etoile', 520, 330, t, Q.premier + .15, 99, { s: .5, rot: -14 }) + sticker('check', 760, 680, t, Q.premier + .25, 99, { s: .7, rot: 8 });
  $(nom + '-st').innerHTML = st;
}
function pFin(t) {
  const nom = 'bureau', u = t - Q.cFin;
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
  [0, Q.cTel, 'cuisineN', pCuisineNuit], [Q.cTel, Q.pasForm - .05, 'salonN', pSalonA], [Q.pasForm - .05, Q.cRetour, 'salonN', pSalonB],
  [Q.cRetour, Q.cMatin, 'salonN', pHorloge], [Q.cMatin, Q.cGa, 'cuisineJ', pCuisineMatin], [Q.cGa, Q.blocs[0] - .3, 'bureau', pGaspardA],
  [Q.blocs[0] - .3, Q.cSalon, 'bureau', pGaspardB], [Q.cSalon, Q.canape + .1, 'salonN', pSalonEnvoi], [Q.canape + .1, Q.cRue, 'salonN', pSalonThe],
  [Q.cRue, Q.split, 'atelier', pMarc], [Q.split, Q.cFin, 'cuisineJ', pSophieRepond], [Q.cFin, 999, 'bureau', pFin],
];
let _plans;
function rendre(t) {
  _plans = _plans || PLANS();
  const [, , nom, f] = _plans.find(([a, b]) => t >= a && t < b) || _plans[_plans.length - 1];
  for (const k in PIECES) vis(PIECES[k].g, k === nom);
  $(nom + '-insert').innerHTML = ''; vis(nom + '-persos', true);
  op('flash', 0);
  f(t);
}
