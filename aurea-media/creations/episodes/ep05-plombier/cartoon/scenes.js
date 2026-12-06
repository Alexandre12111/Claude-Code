// Épisode 5 en style cartoon V3 : « Le téléphone de Marc ne sonne plus ». Même voix, même mixage (../son.wav) et mêmes repères que la V8.
// Plans : rue grise sous la pluie (Marc fixe son téléphone muet) · atelier : le vieux site sur l'ordinateur, Gaspard surgit, le numéro caché,
// Gaspard marche jusqu'au téléphone, illisible, zéro photo · le soleil entre, Gaspard claque des doigts · le nouveau site se construit sur
// le téléphone, Gaspard frappe le bouton · rue au soleil : l'appel vole jusqu'à Marc, il décroche · avant / après · carte de fin.
// Marc et ses clients sont fictifs. Les deux sites sont dessinés par sites.js (identiques à la V8).

// ---------- calage sur la voix ----------
function jetons(st) {
  const out = [];
  for (const b of st.replace(/\*/g, '').split(/\s+/)) { if (/^[?!:;.,…]+$/.test(b) && out.length) out[out.length - 1] += ' ' + b; else if (b) out.push(b); }
  return out;
}
function construireCalage(script, cal) {
  const ph = {};
  script.phrases.forEach(p => { const c = cal.phrases[p.id]; ph[p.id] = { debut: c.debut, fin: c.fin, mots: c.mots }; if (c.mots.length !== jetons(p.sous_titre).length) console.warn('mots', p.id); });
  return { phrases: ph, duree: cal.duree };
}
const P = id => CAL.phrases[id].debut, F = id => CAL.phrases[id].fin;
const W = (i, k) => { const m = CAL.phrases['l0' + i].mots; return m[Math.min(k, m.length - 1)].debut; };

// repères identiques à son.py (bruitages déjà mixés dans son.wav)
const T = {};
function reperes() {
  const v = i => P('l0' + i), e = i => F('l0' + i);
  Object.assign(T, { gasPop: W(1, 0) - .15, num: W(2, 2) - .1, numX: W(2, 6), blur: W(3, 2) - .1, zoom: W(3, 2) + .35, noImg: W(3, 5), soleil: [e(3) + .15, v(4) + .9],
    declic: W(4, 2), hdr: W(5, 1) - .05, photos: [W(5, 6), W(5, 7) + .05, W(5, 8)], btn: W(6, 2) - .05, btnSlam: W(6, 5),
    send: W(7, 1), fly: [W(7, 1) + .1, W(7, 1) + .7], ring: W(7, 4) - .05, decroche: W(7, 4) + .55, split: [e(7) + .62, v(8) - .08] });
  T.marcJoy = T.split[0] - .05; T.endCard = v(8) - .45; T.saut = [v(8) - .55, v(8) - .1];
  T.walk = [v(3) - 1.3, v(3) + .3]; T.pas = []; for (let k = 1; T.walk[0] + k * .14 < T.walk[1]; k++) T.pas.push(T.walk[0] + k * .14);
  T.scroll = [W(2, 2) - .9, W(2, 2) - .05];
  T.QT = [.35, W(1, 0) - .1, W(2, 0) - .1, W(3, 2) - .05, W(3, 5) - .05, W(4, 0) - .05, W(5, 0) - .1, W(5, 4) - .1, W(6, 5) - .05, W(7, 0) - .1];
  T.cAtelier = T.gasPop; T.cRue = 20.0; T.cSplit = T.split[0]; T.cFin = T.endCard;
}

// ---------- outils ----------
const L = {}, PERS = {};
function calque(id, html) { const g = el($('svg'), html); g.id = id; L[id] = g; return g; }
function camera(id, c, sh = { x: 0, y: 0, r: 0 }) { tr(id, `translate(${540 + sh.x},${960 + sh.y}) rotate(${sh.r}) scale(${c.z}) translate(${-c.cx},${-c.cy})`); }
const _ctx = document.createElement('canvas').getContext('2d');
function mesureTexte(t, taille, police = 'Bricolage', graisse = 800) { _ctx.font = `${graisse} ${taille}px ${police}`; return _ctx.measureText(t).width; }
function clignement(t, graine = 0) { const periode = 2.6 + (graine % 3) * .7, u = ((t + graine * 1.37) % periode) / periode, d = .055; return u < d ? Math.sin((u / d) * Math.PI) : 0; }
// rythme questions-réponses : carte blanche, point d'interrogation jaune
function question(txt, t, t0, d = 1.2, y = 300, rot = -3, q = true) {
  if (t < t0 || t > t0 + d) return '';
  const a = E.backS(clamp((t - t0) / .22)), b = clamp((t - t0 - d + .2) / .2), mots = txt.replace(/\s*\?$/, ''), w = mesureTexte(mots + (q ? ' ?' : ''), 92) + 110;
  return `<g transform="translate(540,${y - b * 30}) rotate(${rot + Math.sin((t - t0) * 9) * 1.5}) scale(${a * (1 - b * .2)})" opacity="${1 - b}">
    <rect x="${-w / 2}" y="-78" width="${w}" height="150" rx="40" fill="#fff" stroke="#15181e" stroke-width="10"/>
    <text y="34" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="92" fill="#15181e">${mots}${q ? ' <tspan fill="#f2a516">?</tspan>' : ''}</text></g>`;
}
function tampon(x, y, txt, coul, t, t0, rot = -9, taille = 96, d = 99) {
  if (t < t0 || t > t0 + d) return '';
  const k = clamp((t - t0) / .18), s = k < 1 ? mix(2.8, 1, E.in(k)) : 1 + .08 * Math.exp(-(t - t0 - .18) * 14) * Math.sin((t - t0) * 40);
  const w = mesureTexte(txt, taille) + 90;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" opacity="${clamp(k * 3)}">
    <rect x="${-w / 2}" y="${-taille * .85}" width="${w}" height="${taille * 1.5}" rx="18" fill="#fff" fill-opacity=".88" stroke="${coul}" stroke-width="12"/>
    <rect x="${-w / 2 + 16}" y="${-taille * .85 + 16}" width="${w - 32}" height="${taille * 1.5 - 32}" rx="10" fill="none" stroke="${coul}" stroke-width="4"/>
    <text y="${taille * .32}" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="${taille}" fill="${coul}" letter-spacing="2">${txt}</text></g>`;
}
function motCle(x, y, txt, t, t0, d = .9, coul = '#ffd23f', taille = 110, rot = -4) {
  if (t < t0 || t > t0 + d) return '';
  const a = E.backS(clamp((t - t0) / .22)), b = clamp((t - t0 - d + .2) / .2);
  return `<g transform="translate(${x},${y - b * 30}) rotate(${rot}) scale(${a * (1 - b * .2)})" opacity="${1 - b}"><text text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="${taille}" fill="${coul}" stroke="#15181e" stroke-width="16" paint-order="stroke" stroke-linejoin="round">${txt}</text></g>`;
}
// étiquette d'étape (1. MÉTIER, 2. PHOTOS, 3. BOUTON)
function etape(n, txt, t, t0, d, x = 540, y = 300) {
  if (t < t0 || t > t0 + d) return '';
  const a = E.backS(clamp((t - t0) / .22)), b = clamp((t - t0 - d + .2) / .2), w = mesureTexte(txt, 80) + 190;
  return `<g transform="translate(${x},${y - b * 30}) rotate(-2) scale(${a * (1 - b * .2)})" opacity="${1 - b}">
    <rect x="${-w / 2}" y="-70" width="${w}" height="136" rx="36" fill="#fff" stroke="#15181e" stroke-width="10"/>
    <circle cx="${-w / 2 + 70}" cy="-2" r="44" fill="#ffd23f" stroke="#15181e" stroke-width="8"/><text x="${-w / 2 + 70}" y="26" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="76" fill="#15181e">${n}</text>
    <text x="${-w / 2 + 130}" y="28" font-family="Bricolage" font-weight="800" font-size="80" fill="#15181e">${txt}</text></g>`;
}
function bulle(x, y, txt, s, coul = '#fff', encre = '#15181e') {
  const w = mesureTexte(txt, 46, 'Bricolage', 800) + 80;
  return `<g transform="translate(${x},${y}) scale(${s})"><rect x="${-w / 2}" y="-52" width="${w}" height="104" rx="52" fill="${coul}" stroke="#15181e" stroke-width="8"/>
    <path d="M-34,46 L-58,96 L4,50" fill="${coul}" stroke="#15181e" stroke-width="8" stroke-linejoin="round"/><rect x="-40" y="38" width="48" height="12" fill="${coul}"/>
    <text y="16" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="46" fill="${encre}">${txt}</text></g>`;
}
// pluie : traits obliques, déterministes ; gouttes qui éclatent au sol
function pluie(x0, y0, w, h, t, n = 90, op0 = .55, coul = '#e8f1fb') {
  let s = '';
  for (let i = 0; i < n; i++) {
    const v = 1500 + rnd(i, 7) * 700, x = x0 + rnd(i, 3) * w + 60, y = y0 + ((rnd(i, 5) * h + t * v) % h), l = 36 + rnd(i, 9) * 40;
    s += `<path d="M${x.toFixed(1)},${y.toFixed(1)} l${(-l * .25).toFixed(1)},${l.toFixed(1)}" stroke="${coul}" stroke-width="${2.5 + rnd(i, 11) * 2.5}" stroke-linecap="round" opacity="${op0 * (.5 + rnd(i, 13) * .5)}"/>`;
  }
  return s;
}
function eclaboussures(sol, t, n = 14) {
  let s = '';
  for (let i = 0; i < n; i++) { const p = .45 + rnd(i, 2) * .3, u = ((t + rnd(i, 4) * p) % p) / p, x = rnd(i, 6) * 1200 - 60, y = sol + 100 + rnd(i, 8) * 500;
    if (u < .5) s += `<ellipse cx="${x}" cy="${y}" rx="${6 + u * 40}" ry="${2 + u * 10}" fill="none" stroke="#e8f1fb" stroke-width="3" opacity="${(1 - u * 2) * .7}"/>`; }
  return s;
}
// téléphone cartoon (cadre noir arrondi), écran = image d'un canevas
function telephone(id, x, y, w, h) {
  return `<g><rect x="${x - 14}" y="${y - 16}" width="${w + 28}" height="${h + 32}" rx="${w * .17}" fill="#22252c" stroke="#0e1014" stroke-width="6"/>
    <rect x="${x - 6}" y="${y - 8}" width="${w + 12}" height="${h + 16}" rx="${w * .14}" fill="#0b0c0f"/>
    <clipPath id="${id}-clip"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * .12}"/></clipPath>
    <image id="${id}" x="${x}" y="${y}" width="${w}" height="${h}" clip-path="url(#${id}-clip)" preserveAspectRatio="none"/>
    <rect x="${x + w * .36}" y="${y + h * .015}" width="${w * .28}" height="${h * .035}" rx="${h * .017}" fill="#000"/>
    <path d="M${x + w * .08},${y + h * .05} L${x + w * .5},${y + h * .05} L${x + w * .08},${y + h * .5} Z" fill="#fff" opacity=".07"/></g>`;
}
// sites : canevas redessinés seulement quand leur état change
const CV = {}, CACHE = {};
function canevas(nom, w, h, k) { if (!CV[nom]) { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; CV[nom] = c; } return CV[nom]; }
function majTel(id, st) {
  const cle = JSON.stringify(st); if (CACHE[id] === cle) return; CACHE[id] = cle;
  const c = canevas('tel', SITES.TW, SITES.TH, 3), x = c.getContext('2d'); x.setTransform(3, 0, 0, 3, 0, 0); SITES.drawTel(x, st);
  attr(id, 'href', c.toDataURL('image/jpeg', .93));
}
function majPC(id, st) {
  const cle = JSON.stringify(st); if (CACHE[id] === cle) return; CACHE[id] = cle;
  const c = canevas('pc', SITES.PCW, SITES.PCH, 1), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); SITES.drawPC(x, st);
  attr(id, 'href', c.toDataURL('image/jpeg', .93));
}

// ---------- décors ----------
function decorRue(id) {
  return ciel('jour', 0, 1600).replace(/ciel-jour/g, id + '-cj') + `<g id="${id}-gris">${ciel('gris', 0, 1600).replace(/ciel-gris/g, id + '-cg')}
      <g opacity=".9">${nuage(160, 230, 1.25, '#c3cad6')}${nuage(760, 170, 1.1, '#b7bfcc')}${nuage(520, 400, .8, '#cdd3dd')}</g></g>`
    + immeuble(-70, 1500, 640, { graine: 2, boutique: { nom: 'MARC PLOMBERIE', couleur: '#2f5fa8', fonce: '#1c3a6b', store: '#2f5fa8', travee: 0, taille: 30 }, colonnes: 3 })
    + immeuble(590, 1500, 600, { graine: 5, pierre: '#f0e2c8', colonnes: 3, boutique: { nom: 'BOULANGERIE', couleur: '#7a2e2e', fonce: '#4e1a1a', store: '#c9a961', travee: 1, taille: 28 } })
    + plaqueRue(430, 1180, 'RUE DES', 'ARTISANS', '14e Arr<tspan font-size="10" baseline-shift="super">t</tspan>') + rue(1500, { pigeonX: 640, plaqueX: 880 })
    + arbre(1010, 1500, 1.05) + reverbere(70, 1500, 1.15) + potelet(640, 1500) + potelet(720, 1500);
}
function atelier() {
  let s = `<rect x="-500" y="-400" width="2300" height="1700" fill="#f1e3c8"/>`;
  for (let k = 0; k < 26; k++) s += `<rect x="${-500 + k * 90}" y="-400" width="40" height="1700" fill="#e9d8b8" opacity=".55"/>`;
  s += `<rect x="-500" y="980" width="2300" height="280" fill="#cfa877"/><rect x="-500" y="972" width="2300" height="16" fill="#e8c999" stroke="#9c7445" stroke-width="3"/>`;
  for (let k = 0; k < 23; k++) s += `<path d="M${-500 + k * 100},990 v270" stroke="#b8905f" stroke-width="4"/>`;
  // fenêtre : ciel gris / ciel bleu, rue d'en face en petit, pluie
  s += `<g transform="translate(250,160)"><rect x="-30" y="-30" width="560" height="660" rx="16" fill="#f8f3ea" stroke="#b9a98d" stroke-width="7"/>
    <clipPath id="at-vitre"><rect x="0" y="0" width="500" height="600" rx="6"/></clipPath>
    <g clip-path="url(#at-vitre)">${ciel('jour', 0, 600).replace(/ciel-jour/g, 'at-cj')}<g id="at-soleilAstre"><circle cx="390" cy="110" r="64" fill="#fff3b0"/><circle cx="390" cy="110" r="110" fill="#fff3b0" opacity=".3"/></g>
      <g id="at-cielGris">${ciel('gris', 0, 600).replace(/ciel-gris/g, 'at-cg')}${nuage(120, 110, .9, '#c0c7d3')}${nuage(380, 70, .8, '#b5bcc9')}</g>
      <g transform="translate(-40,190) scale(.5)">${immeuble(0, 900, 560, { graine: 3, etages: 3, ombreDroite: false })}${immeuble(580, 960, 520, { graine: 6, etages: 3, pierre: '#e6d6b8', ombreDroite: false })}</g>
      <rect id="at-voileGris" x="0" y="0" width="500" height="600" fill="#6d7a90" opacity=".35"/><g id="at-pluie"></g></g>
    <path d="M250,0 V600 M0,300 H500" stroke="#f8f3ea" stroke-width="18"/><rect x="-46" y="616" width="592" height="30" rx="8" fill="#f8f3ea" stroke="#b9a98d" stroke-width="6"/>
    <g transform="translate(70,560)"><path d="M-26,56 L26,56 L34,0 L-34,0 Z" fill="#d97c5a" stroke="#9a4f33" stroke-width="5"/><path d="M0,0 C-30,-50 -48,-80 -24,-112 M0,0 C8,-56 0,-90 24,-128 M0,0 C30,-30 56,-50 48,-90" stroke="#3f8f5c" stroke-width="13" fill="none" stroke-linecap="round"/></g></g>`;
  // étagère : tuyaux en cuivre, clé à molette, bocaux, horloge
  s += `<g transform="translate(980,560)"><rect x="0" y="0" width="560" height="22" rx="4" fill="#b7834f" stroke="#7a5530" stroke-width="5"/><path d="M40,22 l20,40 M500,22 l-20,40" stroke="#7a5530" stroke-width="10" stroke-linecap="round"/>
    <path d="M40,0 V-90 Q40,-130 80,-130 H170 Q210,-130 210,-170 V-200" stroke="#c8743a" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M40,0 V-90 Q40,-130 80,-130 H170 Q210,-130 210,-170 V-200" stroke="#f0a265" stroke-width="7" fill="none" opacity=".7" transform="translate(-6,-3)"/>
    <rect x="22" y="-104" width="36" height="22" rx="5" fill="#9e5a2b"/><rect x="192" y="-216" width="36" height="22" rx="5" fill="#9e5a2b"/>
    <g transform="translate(300,-24) rotate(-12)"><rect x="-10" y="-120" width="20" height="130" rx="8" fill="#aeb6c2" stroke="#5f6772" stroke-width="5"/><path d="M-34,-150 a34,34 0 1 1 68,0 l-14,14 h-40 Z" fill="#aeb6c2" stroke="#5f6772" stroke-width="5"/><rect x="-12" y="-170" width="24" height="26" fill="#f1e3c8"/></g>
    ${[0, 1, 2].map(i => `<g transform="translate(${390 + i * 52},-4)"><rect x="-20" y="-56" width="40" height="56" rx="8" fill="${['#e9c46a', '#8fc0d8', '#e07a5f'][i]}" stroke="#5b4630" stroke-width="4" opacity=".9"/><rect x="-22" y="-66" width="44" height="12" rx="3" fill="#7a5530"/></g>`).join('')}</g>
    <g transform="translate(1330,250)"><circle r="78" fill="#fff" stroke="#3a2f26" stroke-width="10"/><g id="at-aiguilles"></g><circle r="6" fill="#3a2f26"/></g>
    <g transform="translate(-200,330) rotate(-2)"><rect x="-120" y="-150" width="240" height="300" rx="10" fill="#7a5530"/><rect x="-100" y="-130" width="200" height="260" fill="#fffaf0"/>
      <text y="-60" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="30" fill="#1c3a6b">MARC</text><text y="-26" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="22" fill="#1c3a6b">PLOMBERIE</text>
      <circle cy="40" r="40" fill="#2f5fa8"/><path d="M0,14 C10,30 16,40 16,48 A16,16 0 0 1 -16,48 C-16,40 -10,30 0,14 Z" fill="#fff"/><text y="112" text-anchor="middle" font-family="Geist" font-size="16" fill="#7a6a55">depuis 1999</text></g>`;
  // rayon de soleil
  s += `<path id="at-rayon" d="M250,170 L750,170 L1300,1260 L380,1260 Z" fill="#fff2b8" opacity="0" style="mix-blend-mode:screen"/>`;
  // bureau
  s += `<rect x="-500" y="1560" width="2300" height="700" fill="url(#parquet)"/><rect x="-500" y="1560" width="2300" height="40" fill="#3b2a5a" opacity=".2"/>
    <rect x="-500" y="1290" width="2300" height="280" fill="#a8764a" stroke="#6f4a25" stroke-width="6"/>${[-200, 300, 800, 1300].map(x => `<rect x="${x}" y="1340" width="380" height="180" rx="12" fill="#b9875a" stroke="#7a5530" stroke-width="5"/><rect x="${x + 150}" y="1420" width="80" height="16" rx="8" fill="#e8c999" stroke="#7a5530" stroke-width="4"/>`).join('')}
    <rect x="-500" y="1246" width="2300" height="50" rx="8" fill="#c89262" stroke="#7a5530" stroke-width="6"/><rect x="-500" y="1250" width="2300" height="12" fill="#e2b07d"/>`;
  // ordinateur portable
  s += `<g><rect x="12" y="806" width="636" height="428" rx="26" fill="#2b2f38" stroke="#15181e" stroke-width="7"/><image id="at-pc" x="40" y="832" width="580" height="377" preserveAspectRatio="none"/>
    <path d="M44,836 L330,836 L44,1100 Z" fill="#fff" opacity=".06"/><circle cx="330" cy="820" r="5" fill="#4a505c"/>
    <path d="M-30,1234 L690,1234 L720,1250 L-60,1250 Z" fill="#c9ced6" stroke="#7e8591" stroke-width="5" stroke-linejoin="round"/><rect x="270" y="1236" width="120" height="8" rx="4" fill="#a3aab5"/></g>`;
  // tasse et carnet
  s += `<g transform="translate(1480,1250)"><path d="M-46,-110 L46,-110 L40,0 L-40,0 Z" fill="#fff" stroke="#8a7a66" stroke-width="5"/><path d="M46,-90 q40,0 34,36 q-6,26 -38,20" stroke="#8a7a66" stroke-width="10" fill="none"/><rect x="-44" y="-74" width="88" height="22" fill="#2f5fa8"/><g id="at-vapeur"></g></g>`;
  // support du téléphone (noyer) + téléphone
  s += `<path d="M1110,1250 L1250,1250 L1236,1170 L1124,1170 Z" fill="#8a5a33" stroke="#5a3818" stroke-width="5" stroke-linejoin="round"/>` + telephone('at-tel', 1080, 762, 200, 432);
  return s;
}

// ---------- construction ----------
function construireScenes() {
  reperes();
  $('defs').innerHTML = defsDecor() + `<radialGradient id="gHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe7a3" stop-opacity=".95"/><stop offset="1" stop-color="#ffe7a3" stop-opacity="0"/></radialGradient>
    <linearGradient id="gOr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#f2c457"/><stop offset="1" stop-color="#d49a2a"/></linearGradient>`;
  // RUE (grise puis au soleil)
  calque('rue', `<g id="ru-cam">${decorRue('ru')}<g id="ru-marc"></g><g id="ru-fxM"></g><rect id="ru-voile" x="-300" y="-300" width="1700" height="2600" fill="#55627a" opacity=".3" style="mix-blend-mode:multiply"/><g id="ru-pluie"></g></g><g id="ru-fx"></g>`);
  PERS.mr = new Marc3D('mr'); $('ru-marc').innerHTML = PERS.mr.svg();
  // ATELIER
  calque('at', `<g id="at-cam">${atelier()}<g id="at-gas"></g><g id="at-fxM"></g><rect id="at-gris" x="-500" y="-400" width="2300" height="2700" fill="#5a6782" opacity=".25" style="mix-blend-mode:multiply"/><g id="at-poussiere"></g></g><g id="at-fx"></g>`);
  PERS.ga = new Gaspard3D('ga'); $('at-gas').innerHTML = PERS.ga.svg();
  // AVANT / APRÈS
  calque('sp', `<rect width="540" height="1920" fill="#5d6b84"/><rect x="540" width="540" height="1920" fill="#ffd77a"/>
    <g opacity=".25">${Array.from({ length: 12 }, (_, i) => `<path d="M810,960 L${810 + Math.cos(i * .52) * 1400},${960 + Math.sin(i * .52) * 1400} L${810 + Math.cos(i * .52 + .22) * 1400},${960 + Math.sin(i * .52 + .22) * 1400} Z" fill="#fff"/>`).join('')}</g>
    <g id="sp-g">${telephone('sp-telA', 120, 520, 300, 648)}</g><g id="sp-d">${telephone('sp-telB', 660, 520, 300, 648)}</g>
    <rect x="532" width="16" height="1920" fill="#15181e"/><g id="sp-txt"></g>`);
  // FIN
  calque('fin', `<rect width="1080" height="1920" fill="#15181e"/><circle cx="540" cy="900" r="760" fill="url(#gHalo)" opacity=".12"/>
    <g id="fi-ga"></g>
    <g id="fi-a"><text x="540" y="330" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="104" fill="#fff">Toi aussi ?</text></g>
    <g id="fi-b"><text x="300" y="490" text-anchor="end" font-family="Bricolage" font-weight="700" font-size="64" fill="#cfc6b8">Écris</text><text x="508" y="490" font-family="Bricolage" font-weight="700" font-size="64" fill="#cfc6b8">en commentaire</text></g>
    <g id="fi-pill"><g id="fi-pillIn"><rect x="-90" y="-52" width="180" height="100" rx="28" fill="#e8b84a"/><text x="0" y="22" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="66" fill="#15181e">SITE</text></g></g>
    <g id="fi-logo"><image href="../../ep04/logo-aurea-media-clair.png" x="420" y="1810" width="240" height="84"/></g>
    <g id="fi-fx"></g>`);
  PERS.gf = new Gaspard3D('gf'); $('fi-ga').innerHTML = PERS.gf.svg();
  calque('ui', `<g id="ui-fx"></g>`);
}

// ---------- rendu d'une image ----------
function rendre(t) {
  for (const id in L) vis(L[id], false);
  vis(L.ui, true);
  let ui = '';
  if (t < T.cAtelier) { vis(L.rue, true); rRue(t, 'gris'); }
  else if (t < T.cRue) { vis(L.at, true); rAtelier(t); }
  else if (t < T.cSplit) { vis(L.rue, true); rRue(t, 'soleil'); }
  else if (t < T.cFin) { vis(L.sp, true); rSplit(t); }
  else { vis(L.fin, true); rFin(t); }
  // cartes du rythme questions-réponses (chaque « pop » de son.wav)
  const q = T.QT;
  ui += `<g transform="translate(0,0)">` + question('0 APPEL', t, q[0], T.gasPop - q[0] - .05, 290, -3, false) + `</g>`;
  if (t > q[0] && t < T.gasPop) ui += `<text x="540" y="430" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="54" fill="#fff" stroke="#15181e" stroke-width="12" paint-order="stroke" opacity="${clamp((t - q[0] - .2) / .2)}">CETTE SEMAINE</text>`;
  ui += question('LE PROBLÈME', t, q[1], 1.9, 300) + question('SON NUMÉRO', t, q[2], 1.15, 300, 3) + tampon(540, 330, 'CACHÉ', '#d23a3a', t, T.num + .05, -8, 100, T.walk[0] + .2 - T.num);
  ui += tampon(540, 310, 'ILLISIBLE', '#d23a3a', t, q[3], -7, 110, q[4] - q[3] - .05) + tampon(540, 330, '0 PHOTO', '#d23a3a', t, q[4], 6, 120, T.soleil[0] - q[4] + .3);
  ui += motCle(540, 330, 'ON RECOMMENCE !', t, q[5], 1.5, '#ffd23f', 104, -4);
  ui += etape(1, 'MÉTIER', t, q[6], q[7] - q[6] - .05) + etape(2, 'PHOTOS', t, q[7], T.btn - q[7] - .1) + etape(3, 'BOUTON', t, q[8], T.cRue - q[8] - .05);
  ui += question('RÉSULTAT', t, q[9], 1.1, 300);
  $('ui-fx').innerHTML = ui;
  // flash et fondus aux coupes
  let fl = 0; for (const c of [T.cAtelier, T.cRue, T.cSplit]) fl = Math.max(fl, .55 * (1 - Math.abs(t - c) / .08));
  fl = Math.max(fl, .85 * clamp(1 - Math.abs(t - T.declic) / .1));
  $('flash').style.opacity = clamp(fl);
  $('fondu').style.opacity = clamp((t - CAL.duree + .35) / .35);
  rendreSousTitres(t);
  const st = $('st'); st.style.top = t >= T.cFin ? '1500px' : '1290px';
  $('progression').firstElementChild.style.width = (clamp(t / CAL.duree) * 100) + '%';
}

// ---------------------------------- RUE ----------------------------------
function rRue(t, mode) {
  const gris = mode === 'gris';
  vis('ru-gris', gris); op('ru-voile', gris ? .32 : 0);
  let cam, fx = '', fxM = '';
  const m = { x: 430, y: 1560, s: 1, cligne: clignement(t, 4), ombre: .3 };
  if (gris) {
    cam = piste(t, [[0, { cx: 540, cy: 1080, z: 1.0 }], [T.gasPop, { cx: 470, cy: 1060, z: 1.22 }, E.sine]]);
    Object.assign(m, { bouche: 'moue', paup: .42, froncer: .5, sourcils: -.2, regardX: .25, regardY: .85, tourne: .15 + Math.sin(t * .7) * .04, pench: -3,
      mainD: { x: 62, y: -475 }, formeD: 'telMain', mainG: { x: -150, y: -260 }, formeG: 'ouverte' });
    if (t > 2.1) m.sueur = clamp((t - 2.1) / .3) * .9;
    $('ru-pluie').innerHTML = pluie(-300, -200, 1700, 2400, t, 160, .5) + eclaboussures(1500, t);
  } else {
    cam = piste(t, [[T.cRue, { cx: 520, cy: 1060, z: 1.18 }], [T.cSplit, { cx: 470, cy: 1020, z: 1.32 }, E.sine]]);
    $('ru-pluie').innerHTML = '';
    const sonne = t >= T.ring && t < T.decroche, decroche = t >= T.decroche;
    Object.assign(m, { bouche: 'ferme', paup: .25, regardX: .2, regardY: .7, tourne: .15, mainD: { x: 62, y: -475 }, formeD: 'telMain', mainG: { x: -150, y: -260 } });
    if (t > T.fly[0]) Object.assign(m, { bouche: 'o', sourcils: .8, paup: 0, oeil: 1.12, regardY: .3, regardX: -.3 });
    if (sonne) { const v = Math.sin(t * 90) * 8; m.mainD = { x: 62 + v, y: -475 }; m.bouche = 'rire'; m.sourcils = 1; }
    if (decroche) Object.assign(m, { mainD: { x: 95, y: -560 }, formeD: 'tel', bouche: 'rire', sourcils: .9, regardX: .5, regardY: 0, paup: .1, tourne: .25, oeil: 1.05 });
    if (t > T.marcJoy) { const s = saut(t, T.marcJoy, .22, 60); m.y += s.y; m.sx = s.sx; m.sy = s.sy; }
    // l'appel qui vole jusqu'au téléphone de Marc
    if (t >= T.fly[0] - .1 && t < T.ring + .05) {
      const u = clamp((t - T.fly[0]) / (T.fly[1] - T.fly[0])), a = apparition(t, T.fly[0] - .1, .25);
      const x = mix(1180, 492, E.io(u)), y = mix(620, 1085, E.io(u)) - Math.sin(Math.PI * u) * 260, sc = a * (1.1 - .45 * u);
      fxM += `<g transform="translate(${x},${y}) scale(${sc}) rotate(${Math.sin(t * 30) * 6})"><circle r="78" fill="#22c55e" stroke="#15181e" stroke-width="9"/>
        <path transform="translate(-34,-34) scale(2.9)" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" fill="#fff"/></g>`;
      for (let k = 1; k < 5; k++) { const uu = clamp(u - k * .05), xx = mix(1180, 492, E.io(uu)), yy = mix(620, 1085, E.io(uu)) - Math.sin(Math.PI * uu) * 260; if (u > .02 && u < 1) fxM += `<circle cx="${xx}" cy="${yy}" r="${30 - k * 6}" fill="#22c55e" opacity="${.5 - k * .1}"/>`; }
    }
    if (sonne) fxM += vibrations(492, 1085, t, true, 70, '#15181e') + onomatopee(640, 820, 'DRING !', t, T.ring, T.decroche - T.ring, '#ffd23f', 120, -10) + etincelles(492, 1085, t, T.ring, 8, 170, '#ffd23f', .6);
    if (decroche && t < T.cSplit) fx += bulle(700, 560, 'Allô, Marc Plomberie ?', apparition(t, T.decroche + .1, .3) * .92);
    if (t > T.marcJoy) fx += confettis(540, 700, t, T.marcJoy);
  }
  PERS.mr.poser(m);
  camera('ru-cam', cam);
  $('ru-fxM').innerHTML = fxM; $('ru-fx').innerHTML = fx;
}

// ---------------------------------- ATELIER ----------------------------------
function rAtelier(t) {
  const sol = prog(t, T.soleil[0], T.soleil[1], E.sine);
  // ciel, pluie, lumière
  op('at-cielGris', 1 - sol); op('at-voileGris', .35 * (1 - sol)); op('at-gris', .28 * (1 - sol)); op('at-rayon', .45 * sol);
  tr('at-soleilAstre', `translate(0,${(1 - sol) * 200})`);
  $('at-pluie').innerHTML = sol < 1 ? pluie(-40, -60, 560, 720, t, 50, .6 * (1 - sol), '#f2f6fb') : '';
  $('at-aiguilles').innerHTML = `<path d="M0,0 L${Math.sin(t * .4) * 40},${-Math.cos(t * .4) * 40}" stroke="#3a2f26" stroke-width="9" stroke-linecap="round"/><path d="M0,0 L${Math.sin(t * 4.8) * 60},${-Math.cos(t * 4.8) * 60}" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/>`;
  let vap = ''; for (let i = 0; i < 3; i++) { const u = ((t * .45 + i / 3) % 1); vap += `<path d="M${-14 + i * 14},${-120 - u * 120} q${12 * Math.sin(u * 6 + i)},-20 0,-40" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="${Math.sin(Math.PI * u) * .7}"/>`; }
  $('at-vapeur').innerHTML = vap;
  let pou = ''; if (sol > 0) for (let i = 0; i < 26; i++) { const u = (t * .05 + rnd(i, 3)) % 1, x = 420 + rnd(i, 1) * 600 + u * 160, y = 300 + rnd(i, 2) * 900 + Math.sin(t + i) * 20; pou += `<circle cx="${x}" cy="${y}" r="${2 + rnd(i, 5) * 3}" fill="#fff7d6" opacity="${sol * .7 * Math.sin(Math.PI * u)}"/>`; }
  $('at-poussiere').innerHTML = pou;

  // écrans
  majPC('at-pc', { scroll: +prog(t, T.scroll[0], T.scroll[1], E.io).toFixed(3), num: t >= T.num, numX: t >= T.numX, mq: Math.round(t * 30) * 2 });
  const wipe = clamp((t - (T.hdr - .45)) / .45);
  const stTel = wipe <= 0 ? { blur: t >= T.blur, zoom: +mix(1, 2.1, prog(t, T.zoom, T.zoom + .4, E.io)) .toFixed(3), noImg: t >= T.noImg, mq: Math.round(t * 30) * 2 }
    : { wipe: +wipe.toFixed(3), hdr: t >= T.hdr, ph: T.photos.filter(x => t >= x).length, extra: t >= T.photos[2] + .25, btn: t >= T.btn };
  if (wipe > 0 && wipe < 1) Object.assign(stTel, { zoom: 2.1, noImg: true, blur: true });
  majTel('at-tel', stTel);

  // caméra
  const cam = piste(t, [
    [T.gasPop, { cx: 470, cy: 1010, z: 1.2 }], [T.scroll[0], { cx: 450, cy: 1030, z: 1.3 }, E.sine],
    [T.scroll[1], { cx: 330, cy: 1110, z: 2.05 }], [T.walk[0], { cx: 330, cy: 1105, z: 2.0 }, E.lin],
    [T.walk[1] - .1, { cx: 1100, cy: 1000, z: 1.72 }, E.io], [T.zoom, { cx: 1120, cy: 990, z: 1.75 }, E.lin], [T.zoom + .4, { cx: 1150, cy: 980, z: 1.95 }],
    [T.soleil[0] - .05, { cx: 1150, cy: 985, z: 1.95 }, E.lin], [T.soleil[0] + .55, { cx: 700, cy: 860, z: .98 }, E.io], [T.declic - .3, { cx: 720, cy: 900, z: 1.04 }, E.sine],
    [T.hdr - .5, { cx: 1100, cy: 1000, z: 1.72 }, E.io], [T.btn - .15, { cx: 1110, cy: 1000, z: 1.78 }, E.sine], [T.btn + .35, { cx: 1150, cy: 1120, z: 2.35 }, E.io], [T.cRue, { cx: 1150, cy: 1110, z: 2.45 }, E.sine]]);
  const sh = tremble(t, T.btnSlam, 22, .35), sh2 = tremble(t, T.num, 10, .25);
  camera('at-cam', cam, { x: sh.x + sh2.x, y: sh.y + sh2.y, r: sh.r });

  // Gaspard
  const g = { x: 760, y: 1250, s: .62, cligne: clignement(t, 2), queue: Math.sin(t * 4) * 10, ombre: .25, bouche: 'sourire', tourne: -.35, regardX: -.8, regardY: .2 };
  const pop = apparition(t, T.gasPop, .4); g.y += (1 - pop) * 420;
  if (t < T.num) Object.assign(g, { bouche: 'grimace', sourcils: -.3, froncer: .6, paup: .25, mainG: { x: -200, y: -260 }, formeG: 'ouverte', mainD: { x: 160, y: -280 } });
  if (t >= T.gasPop - .2 && t < T.gasPop + .45) { const s = squashImpact(t, T.gasPop + .2, .3); g.sx = s.sx; g.sy = s.sy; }
  if (t >= T.num - .3 && t < T.walk[0]) Object.assign(g, { bouche: t >= T.numX ? 'grimace' : 'o', sourcils: .6, mainG: { x: -240, y: -170 + Math.sin(t * 14) * 8 }, formeG: 'pointe', mainD: { x: 180, y: -250 }, regardX: -1, regardY: .5 });
  if (t >= T.walk[0] && t < T.walk[1]) {
    const u = clamp((t - T.walk[0]) / (T.walk[1] - T.walk[0])); g.x = mix(760, 960, E.io(u)); g.tourne = .7;
    let k = 0; for (const p of T.pas) if (t >= p) k++;
    const ph = T.pas[k - 1] ?? T.walk[0], b = Math.sin(Math.PI * clamp((t - ph) / .14)); g.y -= b * 14;
    Object.assign(g, { bouche: 'plat', regardX: .8, regardY: .2, piedG: { x: -70 + (k % 2 ? 26 : -26), y: k % 2 ? -18 * b : 0 }, piedD: { x: 70 + (k % 2 ? -26 : 26), y: k % 2 ? 0 : -18 * b },
      mainG: { x: -200 + (k % 2 ? 30 : -30), y: -240 }, mainD: { x: 200 + (k % 2 ? -30 : 30), y: -240 } });
  }
  if (t >= T.walk[1]) Object.assign(g, { x: 960, tourne: .5, regardX: .9, regardY: .1 });
  if (t >= T.walk[1] && t < T.soleil[0]) Object.assign(g, { bouche: t > T.noImg ? 'o' : 'grimace', paup: t > T.blur ? .55 : .2, froncer: .6, sourcils: t > T.noImg ? .8 : -.2,
    mainD: { x: 150, y: -420 }, formeD: 'pointe', mainG: { x: -190, y: -230 } });
  if (t >= T.soleil[0] && t < T.hdr - .5) {
    const prep = t < T.declic;
    Object.assign(g, { tourne: 0, regardX: 0, regardY: 0, bouche: prep ? 'sourire' : 'rire', sourcils: .6, paup: prep ? .15 : 0, oeil: prep ? 1 : 1.08,
      mainD: { x: 210, y: prep ? -520 : -560 }, formeD: prep ? 'poing' : 'salut', coudeD: 1, mainG: { x: -220, y: -230 } });
    if (!prep) { const s = squashImpact(t, T.declic, .2); g.sx = s.sx; g.sy = s.sy; }
  }
  if (t >= T.hdr - .5 && t < T.btn) Object.assign(g, { tourne: .45, regardX: .9, regardY: -.1, bouche: Math.sin(t * 7) > 0 ? 'rire' : 'sourire', sourcils: .7, mainD: { x: 160, y: -430 }, formeD: 'pointe', mainG: { x: -220, y: -260 } });
  if (t >= T.photos[0] - .1 && t < T.btn) g.mainG = { x: -230, y: -330 - Math.abs(Math.sin(t * 10)) * 40 };
  if (t >= T.btn) {
    const lev = clamp((t - T.btn) / Math.max(.2, T.btnSlam - T.btn - .12)), frappe = t >= T.btnSlam - .08;
    Object.assign(g, { tourne: .5, regardX: .9, regardY: .5, bouche: frappe ? 'cri' : 'sourire', sourcils: frappe ? 1 : .4, froncer: frappe ? 0 : .5,
      mainD: frappe ? { x: 205, y: -150 } : { x: mix(160, 120, lev), y: mix(-300, -560, E.out(lev)) }, formeD: 'poing', coudeD: 1, mainG: { x: -200, y: -260 } });
    if (frappe) { const s = squashImpact(t, T.btnSlam, .25); g.sx = s.sx; g.sy = s.sy; }
    if (t > T.btnSlam + .45) Object.assign(g, { tourne: .1, regardX: 0, regardY: 0, bouche: 'rire', paup: 0, mainD: { x: 210, y: -330 }, formeD: 'pouce', mainG: { x: -220, y: -250 } });
  }
  PERS.ga.poser(g);

  // effets dans le décor
  let fxM = '';
  if (t >= T.num && t < T.walk[0] + .3) {   // le numéro caché : rond rouge + loupe
    
  }
  fxM += impact(760, 1000, t, T.gasPop + .15, .9, '#ffd23f') + etincelles(1180, 980, t, T.declic, 9, 260, '#ffd23f', .8) + etincelles(940, 830, t, T.declic, 7, 160, '#fff', .6);
  fxM += onomatopee(900, 740, 'CLAC !', t, T.declic, .6, '#ffd23f', 90, -8);
  T.photos.forEach((p, i) => { fxM += etincelles(1080 + [60, 100, 160][i], 1015, t, p, 6, 90, '#ffd23f', .5); });
  fxM += etincelles(1180, 860, t, T.hdr, 8, 160, '#ffd23f', .6);
  if (t >= T.btn) {   // le bouton qui pulse
    const pu = .5 + .5 * Math.sin((t - T.btn) * 9), a = apparition(t, T.btn, .3);
    fxM += `<rect x="${1085 - pu * 8}" y="${1141 - pu * 8}" width="${190 + pu * 16}" height="${40 + pu * 16}" rx="${28 + pu * 8}" fill="none" stroke="#ffd23f" stroke-width="${6 * a}" opacity="${.85 * a}"/>`;
    fxM += impact(1160, 1162, t, T.btnSlam, 1.1, '#ffd23f') + onomatopee(1180, 1050, 'BOUM !', t, T.btnSlam, .6, '#ffd23f', 70, 8) + etincelles(1160, 1162, t, T.btnSlam, 10, 200, '#ffd23f', .7);
  }
  $('at-fxM').innerHTML = fxM;
  $('at-fx').innerHTML = gouttesSueur(620, 760, t, T.noImg + .1, .6);
}

// ---------------------------------- AVANT / APRÈS ----------------------------------
function rSplit(t) {
  const u = t - T.cSplit, a = E.out(clamp(u / .35)), b = clamp((t - (T.cFin - .25)) / .25);
  majTel('sp-telA', { blur: true, zoom: 1, noImg: false, mq: 0 });
  majTel('sp-telB', { wipe: 1, hdr: true, ph: 3, extra: true, btn: true });
  tr('sp-g', `translate(${-(1 - a) * 600 - b * 600},0)`); tr('sp-d', `translate(${(1 - a) * 600 + b * 600},0)`);
  const ap = apparition(t, T.cSplit + .3, .35);
  $('sp-txt').innerHTML = `<g transform="translate(270,330) rotate(-4) scale(${ap})"><rect x="-170" y="-70" width="340" height="130" rx="30" fill="#fff" stroke="#15181e" stroke-width="9"/><text y="28" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="84" fill="#d23a3a">AVANT</text></g>
    <g transform="translate(810,330) rotate(4) scale(${ap})"><rect x="-170" y="-70" width="340" height="130" rx="30" fill="#fff" stroke="#15181e" stroke-width="9"/><text y="28" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="84" fill="#22a05a">APRÈS</text></g>`
    + etincelles(810, 860, t, T.cSplit + .4, 8, 260, '#fff', .6);
}

// ---------------------------------- FIN ----------------------------------
function rFin(t) {
  const u = t - T.cFin;
  const a = apparition(u, .35, .4), b = apparition(u, .8, .4);
  tr('fi-a', `translate(540,300) scale(${a}) translate(-540,-300)`);
  tr('fi-b', `translate(0,${(1 - b) * 40})`); op('fi-b', clamp(b));
  tr('fi-pill', `translate(404,${470 - Math.abs(Math.sin(u * 4)) * 14 * clamp(u - 1.4)})`); tr('fi-pillIn', `scale(${b}) rotate(${(1 - b) * -12 + Math.sin(u * 3) * 3})`);
  const s = saut(t, T.saut[0] + .12, .17, 120), arrive = apparition(u, 0, .4);
  PERS.gf.poser({ x: 540, y: 1440 + s.y + (1 - arrive) * 700, s: 1.1, sx: s.sx, sy: s.sy, bouche: u > 1 && Math.sin(u * 2.2) > .7 ? 'sourire' : 'rire', paup: 0, oeil: 1.05, sourcils: .8, queue: Math.sin(u * 8) * 18,
    mainD: { x: 230 + Math.sin(u * 12) * 30, y: -560 }, coudeD: 1, formeD: 'salut', mainG: { x: -230, y: -300 }, formeG: 'pointe', cligne: clignement(t, 1), ombre: .3, tourne: 0, regardX: 0, regardY: 0 });
  op('fi-logo', clamp((u - 1.2) / .4));
  $('fi-fx').innerHTML = etincelles(404, 470, t, T.cFin + .85, 8, 200, '#e8b84a', .7) + impact(540, 1400, t, T.cFin + .25, 1.2, '#e8b84a');
}
