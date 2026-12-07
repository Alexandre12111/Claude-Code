// Épisode 6 en style cartoon : « Sophie ne peut pas appeler à 22 h ». Voix d'Alexandre, mixage ../son.wav, repères identiques à ../son.py.
// Plans : cuisine de nuit, la fuite sous l'évier · gros plan du téléphone : le site de Marc à 22 h, bouton grisé, pas de formulaire, la page se ferme ·
// cuisine de nuit (Sophie dépitée) · cuisine au matin : elle appelle un autre plombier, sa camionnette arrive · Gaspard et la demande de devis
// qui se construit (3 questions et une photo) · le salon : Sophie envoie sa demande depuis son canapé · la rue au matin : Marc reçoit la demande
// et rappelle Sophie en premier (écran partagé) · carte de fin « Écris DEVIS en commentaire ». Marc et Sophie sont fictifs.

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

// repères (mêmes formules dans son.py)
const T = {};
function reperes() {
  const v = i => P('l0' + i), e = i => F('l0' + i);
  Object.assign(T, {
    h22: W(0, 0) - .1, fuite: W(0, 6) - .1,
    cTel: W(1, 0) - .15, grise: W(1, 6) - .05, tap: W(1, 10) - .12,
    scroll: [W(2, 0) - .4, W(2, 0) + .1], pasForm: W(2, 1), pasDevis: W(2, 4), ferme: [W(2, 7), W(2, 7) + .55],
    cRetour: W(2, 9) + .3, cMatin: v(3) - .3, appel: v(3) + .05, express: W(3, 5) - .1, perdue: e(3) + .15,
    cGa: v(4) - .2, gaPop: v(4) - .1, telIn: W(4, 3) - .25, blocs: [W(4, 7) - .05, W(4, 7) + .2, W(4, 8) + .1],
    sel1: W(5, 1) + .05, cp: [W(5, 2) - .05, W(5, 3) - .1], sel3: W(5, 4) + .05, bloc4: W(5, 5) - .1, photo: W(5, 7) - .05,
    cSalon: v(6) - .25, envoi: W(6, 1) + .05, chrono: W(6, 5) - .05, canape: W(6, 7) - .1,
    cRue: v(7) - .3, notif: v(7) - .1, oreille: W(7, 4) - .3, split: W(7, 4) - .05, premier: W(7, 5) - .05,
  });
  T.cFin = e(7) + .5;
  T.plics = []; for (let x = .35; x < T.cMatin + 6; x += .82) T.plics.push(+x.toFixed(3));
  T.QT = [T.h22, T.grise, T.pasForm, T.pasDevis, T.express, W(4, 0) - .1, W(5, 0) - .1, W(5, 2) - .1, W(5, 3) - .1, T.bloc4, T.premier];
}

// ---------- outils ----------
const L = {}, PERS = {};
function calque(id, html) { const g = el($('svg'), html); g.id = id; L[id] = g; return g; }
function camera(id, c, sh = { x: 0, y: 0, r: 0 }) { tr(id, `translate(${540 + sh.x},${960 + sh.y}) rotate(${sh.r}) scale(${c.z}) translate(${-c.cx},${-c.cy})`); }
const _ctx = document.createElement('canvas').getContext('2d');
function mesureTexte(t, taille, police = 'Bricolage', graisse = 800) { _ctx.font = `${graisse} ${taille}px ${police}`; return _ctx.measureText(t).width; }
function clignement(t, graine = 0) { const periode = 2.6 + (graine % 3) * .7, u = ((t + graine * 1.37) % periode) / periode, d = .055; return u < d ? Math.sin((u / d) * Math.PI) : 0; }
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
  const w = mesureTexte(txt, taille) + 90, f = clamp((t - t0 - d + .2) / .2);
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" opacity="${clamp(k * 3) * (1 - f)}">
    <rect x="${-w / 2}" y="${-taille * .85}" width="${w}" height="${taille * 1.5}" rx="18" fill="#fff" fill-opacity=".9" stroke="${coul}" stroke-width="12"/>
    <rect x="${-w / 2 + 16}" y="${-taille * .85 + 16}" width="${w - 32}" height="${taille * 1.5 - 32}" rx="10" fill="none" stroke="${coul}" stroke-width="4"/>
    <text y="${taille * .32}" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="${taille}" fill="${coul}" letter-spacing="2">${txt}</text></g>`;
}
function motCle(x, y, txt, t, t0, d = .9, coul = '#ffd23f', taille = 110, rot = -4) {
  if (t < t0 || t > t0 + d) return '';
  const a = E.backS(clamp((t - t0) / .22)), b = clamp((t - t0 - d + .2) / .2);
  return `<g transform="translate(${x},${y - b * 30}) rotate(${rot}) scale(${a * (1 - b * .2)})" opacity="${1 - b}"><text text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="${taille}" fill="${coul}" stroke="#15181e" stroke-width="16" paint-order="stroke" stroke-linejoin="round">${txt}</text></g>`;
}
function etape(n, txt, t, t0, d, x = 540, y = 300) {
  if (t < t0 || t > t0 + d) return '';
  const a = E.backS(clamp((t - t0) / .22)), b = clamp((t - t0 - d + .2) / .2), w = mesureTexte(txt, 80) + 190;
  return `<g transform="translate(${x},${y - b * 30}) rotate(-2) scale(${a * (1 - b * .2)})" opacity="${1 - b}">
    <rect x="${-w / 2}" y="-70" width="${w}" height="136" rx="36" fill="#fff" stroke="#15181e" stroke-width="10"/>
    <circle cx="${-w / 2 + 70}" cy="-2" r="44" fill="#ffd23f" stroke="#15181e" stroke-width="8"/><text x="${-w / 2 + 70}" y="26" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="76" fill="#15181e">${n}</text>
    <text x="${-w / 2 + 130}" y="28" font-family="Bricolage" font-weight="800" font-size="80" fill="#15181e">${txt}</text></g>`;
}
function bulle(x, y, txt, s, coul = '#fff', encre = '#15181e', taille = 46, queue = 1) {
  if (s <= 0) return '';
  const w = mesureTexte(txt, taille, 'Bricolage', 800) + 80, h = taille * 2.26;
  return `<g transform="translate(${x},${y}) scale(${s})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${coul}" stroke="#15181e" stroke-width="8"/>
    <path d="M${-34 * queue},${h / 2 - 6} L${-58 * queue},${h / 2 + 44} L${4 * queue},${h / 2 - 2}" fill="${coul}" stroke="#15181e" stroke-width="8" stroke-linejoin="round"/><rect x="${queue > 0 ? -40 : -8}" y="${h / 2 - 14}" width="48" height="12" fill="${coul}"/>
    <text y="${taille * .35}" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="${taille}" fill="${encre}">${txt}</text></g>`;
}
function telephone(id, x, y, w, h) {
  return `<g><rect x="${x - 14}" y="${y - 16}" width="${w + 28}" height="${h + 32}" rx="${w * .17}" fill="#22252c" stroke="#0e1014" stroke-width="6"/>
    <rect x="${x - 6}" y="${y - 8}" width="${w + 12}" height="${h + 16}" rx="${w * .14}" fill="#0b0c0f"/>
    <clipPath id="${id}-clip"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * .12}"/></clipPath>
    <image id="${id}" x="${x}" y="${y}" width="${w}" height="${h}" clip-path="url(#${id}-clip)" preserveAspectRatio="none"/>
    <rect x="${x + w * .36}" y="${y + h * .015}" width="${w * .28}" height="${h * .035}" rx="${h * .017}" fill="#000"/>
    <path d="M${x + w * .08},${y + h * .05} L${x + w * .5},${y + h * .05} L${x + w * .08},${y + h * .5} Z" fill="#fff" opacity=".07"/></g>`;
}
const CV = {}, CACHE = {};
function canevas(nom, w, h, k) { if (!CV[nom]) { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; CV[nom] = c; } return CV[nom]; }
function majEcran(id, st) {
  const cle = JSON.stringify(st); if (CACHE[id] === cle) return; CACHE[id] = cle;
  const c = canevas(id, SITES.TW, SITES.TH, 3), x = c.getContext('2d'); x.setTransform(3, 0, 0, 3, 0, 0); SITES.drawEcran(x, st);
  attr(id, 'href', c.toDataURL('image/jpeg', .93));
}
// pouce de Sophie (gros plan) : bout du pouce en (x, y)
function pouce(x, y, appui = 0, rot = -28) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${.8 * (1 - .06 * appui)})"><path d="M-46,10 C-50,-30 -30,-58 0,-58 C30,-58 50,-30 46,10 L60,420 L-80,420 Z" fill="#f6c7a6" stroke="#c07f5a" stroke-width="8" stroke-linejoin="round"/>
    <path d="M-28,-24 C-26,-44 -12,-50 0,-50 C14,-50 28,-44 28,-24 C28,-10 18,-4 0,-4 C-18,-4 -28,-10 -28,-24 Z" fill="#fbe1d0" stroke="#e3a985" stroke-width="4"/>
    <path d="M-40,90 q40,16 86,0" stroke="#e3a985" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-60,200 C-40,240 30,250 56,214" stroke="#e9a93a" stroke-width="0" fill="none"/>
    <path d="M-80,300 L60,300 L70,420 L-90,420 Z" fill="#e9a93a" stroke="#a86d12" stroke-width="7" stroke-linejoin="round"/></g>`;
}
function ondeTap(x, y, t, t0, coul = '#fff') {
  if (t < t0 || t > t0 + .5) return '';
  const u = (t - t0) / .5; return `<circle cx="${x}" cy="${y}" r="${20 + u * 90}" fill="none" stroke="${coul}" stroke-width="${10 * (1 - u)}" opacity="${1 - u}"/>`;
}
// goutte qui tombe (chute de y0 à y1 en d secondes), puis éclaboussure
function goutte(x, y0, y1, t, t0, d = .32) {
  if (t < t0) return '';
  const u = (t - t0) / d;
  if (u < 1) { const y = mix(y0, y1, u * u), s = .7 + .3 * u; return `<path transform="translate(${x},${y}) scale(${s})" d="M0,-20 C8,-6 13,2 13,9 A13,13 0 0 1 -13,9 C-13,2 -8,-6 0,-20 Z" fill="#7cc4ef" stroke="#2d6f9e" stroke-width="4"/>`; }
  const v = (t - t0 - d) / .35; if (v > 1) return '';
  let s = ''; for (let k = 0; k < 5; k++) { const a = Math.PI * (1.1 + k * .2), r = 14 + v * 46; s += `<circle cx="${x + Math.cos(a) * r}" cy="${y1 + Math.sin(a) * r * .55}" r="${6 * (1 - v)}" fill="#7cc4ef"/>`; }
  return s + `<ellipse cx="${x}" cy="${y1}" rx="${20 + v * 50}" ry="${6 + v * 10}" fill="none" stroke="#bfe4fa" stroke-width="${5 * (1 - v)}"/>`;
}

// ---------- décors ----------
function decorCuisine() {
  let s = cuisine();
  // vue nocturne dans la fenêtre (posée sur la vue de jour, fondu selon le moment)
  s += `<g id="cu-vitreNuit"><svg x="90" y="170" width="380" height="460" viewBox="0 0 380 460">${ciel('nuit', 0, 460).replace(/ciel-nuit/g, 'cu-cn')}
      ${Array.from({ length: 22 }, (_, i) => `<circle cx="${rnd(i, 3) * 380}" cy="${rnd(i, 5) * 200}" r="${1.5 + rnd(i, 7) * 2}" fill="#fff" opacity="${.4 + rnd(i, 9) * .5}"/>`).join('')}
      <circle cx="300" cy="80" r="34" fill="#f4efd6"/><circle cx="286" cy="72" r="30" fill="#2a3266"/>
      <g transform="translate(0,120) scale(.42)">${immeuble(-40, 900, 520, { graine: 4, etages: 3, nuit: true, ombreDroite: false })}${immeuble(500, 960, 460, { graine: 8, etages: 3, nuit: true, pierre: '#cdbd9f', ombreDroite: false })}</g></svg></g>`;
  // camionnette du concurrent qui arrive dans la rue (vue par la fenêtre)
  s += `<clipPath id="cu-vitreClip"><rect x="90" y="170" width="380" height="460"/></clipPath><g clip-path="url(#cu-vitreClip)"><g id="cu-van">${camionnette(0, 0, .3, { nom: 'EXPRESS', sous: 'Plomberie', accent: '#c0392b' })}</g></g>
    <path d="M280,170 V630 M90,400 H470" stroke="#fbf6ee" stroke-width="14"/>`;
  // micro-ondes avec l'heure
  s += `<g transform="translate(860,1030)"><rect x="0" y="-118" width="190" height="118" rx="12" fill="#dfe3e8" stroke="#7d8794" stroke-width="5"/><rect x="14" y="-104" width="118" height="90" rx="6" fill="#2b2f38"/>
    <rect x="140" y="-104" width="38" height="90" rx="5" fill="#c9ced6"/><rect x="146" y="-96" width="26" height="20" rx="3" fill="#0f2a1c"/>
    ${[0, 1, 2].map(i => `<circle cx="159" cy="${-56 + i * 18}" r="5" fill="#9aa2ad"/>`).join('')}</g>`;
  // placard sous l'évier, porte ouverte : siphon qui fuit
  s += `<g><rect x="512" y="1088" width="176" height="386" fill="#2a2320"/><rect x="512" y="1088" width="176" height="40" fill="#000" opacity=".3"/>
    <path d="M600,1088 V1210 C600,1270 660,1270 660,1210 V1180" stroke="#cfd5dc" stroke-width="26" fill="none"/><path d="M600,1088 V1210 C600,1270 660,1270 660,1210 V1180" stroke="#eef1f4" stroke-width="8" fill="none" opacity=".7"/>
    <rect x="586" y="1150" width="28" height="18" rx="4" fill="#9aa4b0"/>
    <rect x="530" y="1380" width="64" height="86" rx="10" fill="#e5484d" stroke="#8a2a2d" stroke-width="4"/><rect x="540" y="1370" width="44" height="14" rx="5" fill="#f4f1ea"/>
    <path d="M512,1088 L430,1060 L430,1500 L512,1474 Z" fill="#8fae8a" stroke="#5f7d5b" stroke-width="5" stroke-linejoin="round"/><rect x="448" y="1270" width="12" height="44" rx="6" fill="#e8c46a"/></g>
    <g id="cu-flaque"></g>`;
  return s;
}
function decorSalon() {
  let s = `<rect x="-300" y="-300" width="1700" height="2600" fill="#2e3566"/>`;
  for (let k = 0; k < 18; k++) s += `<rect x="${-300 + k * 100}" y="-300" width="46" height="1800" fill="#343c72" opacity=".6"/>`;
  // fenêtre de nuit
  s += `<g transform="translate(90,250)"><rect x="-18" y="-18" width="396" height="476" rx="14" fill="#3b4478" stroke="#1c2147" stroke-width="5"/>
    <svg x="0" y="0" width="360" height="440" viewBox="0 0 360 440">${ciel('nuit', 0, 440).replace(/ciel-nuit/g, 'sa-cn')}<g transform="translate(-30,120) scale(.42)">${immeuble(0, 900, 520, { graine: 2, etages: 3, nuit: true, ombreDroite: false })}${immeuble(540, 960, 420, { graine: 7, etages: 3, nuit: true, ombreDroite: false })}</g></svg>
    <path d="M180,0 V440 M0,210 H360" stroke="#3b4478" stroke-width="12"/></g>`;
  // cadres et horloge
  s += `<g transform="translate(640,330)"><rect x="-70" y="-90" width="140" height="180" rx="8" fill="#e7b955" stroke="#8a6a1c" stroke-width="5"/><rect x="-54" y="-74" width="108" height="148" fill="#7fb7b0"/><path d="M-54,40 L-10,-10 L20,20 L54,-20 V74 H-54 Z" fill="#4f8a80"/><circle cx="24" cy="-40" r="14" fill="#fff3c9"/></g>
    <g transform="translate(860,300)"><circle r="70" fill="#f4efe6" stroke="#8a7a66" stroke-width="8"/><g id="sa-aiguilles"></g><circle r="6" fill="#3a2f26"/></g>`;
  // halo du lampadaire
  s += `<ellipse cx="980" cy="900" rx="560" ry="700" fill="url(#gHalo)" opacity=".35"/>`;
  s += `<g transform="translate(1000,1480)"><ellipse cx="0" cy="0" rx="60" ry="12" fill="#1c2147"/><rect x="-6" y="-660" width="12" height="660" fill="#c9a961"/><path d="M-90,-640 L90,-640 L60,-780 L-60,-780 Z" fill="#f2d28a" stroke="#a8862a" stroke-width="5"/></g>`;
  // sol
  s += `<rect x="-300" y="1480" width="1700" height="900" fill="#6b4a3a"/><rect x="-300" y="1480" width="1700" height="20" fill="#000" opacity=".2"/>
    <ellipse cx="540" cy="1640" rx="560" ry="90" fill="#c9785a" opacity=".55"/>`;
  // dossier du canapé
  s += `<path d="M140,1300 V1040 C140,990 180,960 240,960 H840 C900,960 940,990 940,1040 V1300 Z" fill="#e0a23c" stroke="#8a5a12" stroke-width="7" stroke-linejoin="round"/>
    <path d="M250,1010 C250,990 270,980 290,980 H520 V1270 H250 Z" fill="#eab04e" stroke="#a86d12" stroke-width="5"/><path d="M560,980 H790 C810,980 830,990 830,1010 V1270 H560 Z" fill="#eab04e" stroke="#a86d12" stroke-width="5"/>
    <rect x="660" y="1060" width="140" height="120" rx="30" fill="#7fb7b0" stroke="#3f7a72" stroke-width="5" transform="rotate(8 730 1120)"/>`;
  return s;
}
function decorSalonDevant() {
  return `<path d="M120,1300 H960 C980,1300 990,1312 990,1330 V1420 C990,1436 976,1448 960,1448 H120 C104,1448 90,1436 90,1420 V1330 C90,1312 100,1300 120,1300 Z" fill="#d6922c" stroke="#8a5a12" stroke-width="7"/>
    <path d="M150,1310 H930" stroke="#f0bf62" stroke-width="8" stroke-linecap="round" opacity=".7"/>
    <path d="M70,1150 C70,1120 100,1110 130,1110 H170 C200,1110 220,1130 220,1160 V1440 H70 Z" fill="#e0a23c" stroke="#8a5a12" stroke-width="7"/>
    <path d="M860,1160 C860,1130 880,1110 910,1110 H950 C980,1110 1010,1120 1010,1150 V1440 H860 Z" fill="#e0a23c" stroke="#8a5a12" stroke-width="7"/>
    <rect x="120" y="1448" width="20" height="34" fill="#5a3a20"/><rect x="940" y="1448" width="20" height="34" fill="#5a3a20"/>
    <path d="M330,1250 C380,1230 640,1228 720,1250 L760,1440 L300,1440 Z" fill="#4f8a80" stroke="#2f5a52" stroke-width="6" stroke-linejoin="round"/>
    ${[0, 1, 2, 3].map(i => `<path d="M${320 + i * 6},${1290 + i * 40} H${740 + i * 6}" stroke="#e9d9b5" stroke-width="7" opacity=".7"/>`).join('')}
    <g transform="translate(830,1600)"><rect x="-150" y="-20" width="300" height="24" rx="8" fill="#a8764a" stroke="#6f4a25" stroke-width="5"/><rect x="-130" y="4" width="16" height="70" fill="#6f4a25"/><rect x="114" y="4" width="16" height="70" fill="#6f4a25"/>
      <path d="M-40,-80 L30,-80 L24,-20 L-34,-20 Z" fill="#f4efe6" stroke="#8a7a66" stroke-width="4"/><path d="M30,-70 q24,0 20,22 q-4,16 -24,12" stroke="#8a7a66" stroke-width="7" fill="none"/></g>`;
}
function decorRue(id) {
  return ciel('jour', 0, 1600).replace(/ciel-jour/g, id + '-cj') + `<g opacity=".9">${nuage(160, 230, 1.1, '#ffffff')}${nuage(780, 160, .9, '#ffffff')}</g>
    <circle cx="900" cy="330" r="80" fill="#fff3b0"/><circle cx="900" cy="330" r="140" fill="#fff3b0" opacity=".3"/>`
    + immeuble(-70, 1500, 640, { graine: 2, boutique: { nom: 'MARC PLOMBERIE', couleur: '#2f5fa8', fonce: '#1c3a6b', store: '#2f5fa8', travee: 0, taille: 30 }, colonnes: 3 })
    + immeuble(590, 1500, 600, { graine: 5, pierre: '#f0e2c8', colonnes: 3, boutique: { nom: 'BOULANGERIE', couleur: '#7a2e2e', fonce: '#4e1a1a', store: '#c9a961', travee: 1, taille: 28 } })
    + plaqueRue(430, 1180, 'RUE DES', 'ARTISANS', '14e Arr<tspan font-size="10" baseline-shift="super">t</tspan>') + rue(1500, { pigeonX: 640, plaqueX: 880 })
    + arbre(1010, 1500, 1.05) + reverbere(70, 1500, 1.15) + potelet(640, 1500) + potelet(720, 1500);
}
function rayonsFond(cx, cy, n, coul, o) { let s = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = a + Math.PI / n;
  s += `<path d="M${cx},${cy} L${cx + Math.cos(a) * 1600},${cy + Math.sin(a) * 1600} L${cx + Math.cos(b) * 1600},${cy + Math.sin(b) * 1600} Z" fill="${coul}" opacity="${o}"/>`; } return s; }

// ---------- construction ----------
const TEL = { x: 290, y: 150, w: 500, h: 1081 }, TG = { x: 480, y: 60, w: 540, h: 1167 };
const ecranVersMonde = (R, sx, sy) => ({ x: R.x + sx * R.w / 340, y: R.y + sy * R.h / 735 });
function construireScenes() {
  reperes();
  $('defs').innerHTML = defsDecor() + `<radialGradient id="gHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe7a3" stop-opacity=".95"/><stop offset="1" stop-color="#ffe7a3" stop-opacity="0"/></radialGradient>
    <radialGradient id="gEcran" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#cfe6ff" stop-opacity=".75"/><stop offset="1" stop-color="#cfe6ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="gFond" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#f6b93b"/></radialGradient>
    <clipPath id="sa-clipSo"><rect x="-300" y="-300" width="1700" height="1720"/></clipPath>
    <filter id="boil" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence id="boilT" type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="1"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="boilF" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence id="boilTF" type="fractalNoise" baseFrequency=".03" numOctaves="1" seed="1"/><feDisplacementMap in="SourceGraphic" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter>
    <clipPath id="clipG"><rect id="clipGr" x="0" y="0" width="540" height="1920"/></clipPath><clipPath id="clipD"><rect id="clipDr" x="540" y="0" width="540" height="1920"/></clipPath>
    <clipPath id="clipTear"><polygon id="clipTearP" points="0,0"/></clipPath><clipPath id="clipIris"><circle id="clipIrisC" cx="540" cy="960" r="0"/></clipPath>`;
  // CUISINE (nuit puis matin)
  calque('cu', `<g id="cu-cam">${decorCuisine()}<g id="cu-so"></g><g id="cu-fxM"></g>
      <rect id="cu-nuit" x="-300" y="-300" width="1700" height="2600" fill="#27306a" opacity=".72" style="mix-blend-mode:multiply"/>
      <g id="cu-lumieres"><text x="938" y="969" text-anchor="middle" font-family="Geist" font-weight="700" font-size="26" fill="#6cf29a">22:00</text><g id="cu-halo"></g></g>
      <g id="cu-gouttes"></g></g><g id="cu-fx"></g>`);
  PERS.so = new Sophie3D('so'); $('cu-so').innerHTML = PERS.so.svg();
  // GROS PLAN DU TÉLÉPHONE
  calque('te', `<rect x="-100" y="-100" width="1300" height="2200" fill="#1b2140"/>${Array.from({ length: 14 }, (_, i) => `<circle cx="${rnd(i, 2) * 1080}" cy="${rnd(i, 4) * 1920}" r="${40 + rnd(i, 6) * 90}" fill="${['#f2d28a', '#7fb7b0', '#6d7ab8'][i % 3]}" opacity=".12"/>`).join('')}
    <g id="te-tel"><ellipse cx="540" cy="700" rx="460" ry="640" fill="url(#gEcran)" opacity=".35"/>${telephone('te-ecran', TEL.x, TEL.y, TEL.w, TEL.h)}<g id="te-fxE"></g></g><g id="te-pouce"></g><g id="te-fx"></g>`);
  // GASPARD ET LA DEMANDE DE DEVIS
  calque('ga', `<rect x="-100" y="-100" width="1300" height="2200" fill="url(#gFond)"/>${rayonsFond(330, 900, 20, '#fff', .2)}
    <g id="ga-gas"></g><g id="ga-tel">${telephone('ga-ecran', TG.x, TG.y, TG.w, TG.h)}</g><g id="ga-fx"></g>`);
  PERS.ga = new Gaspard3D('ga'); $('ga-gas').innerHTML = PERS.ga.svg();
  // SALON
  calque('sa', `<g id="sa-cam">${decorSalon()}<g clip-path="url(#sa-clipSo)"><g id="sa-so"></g></g>${decorSalonDevant()}<g id="sa-fxM"></g>
      <rect x="-300" y="-300" width="1700" height="2600" fill="#1e2450" opacity=".35" style="mix-blend-mode:multiply"/><g id="sa-halo"></g></g><g id="sa-fx"></g>`);
  PERS.sc = new Sophie3D('sc'); $('sa-so').innerHTML = PERS.sc.svg();
  // RUE AU MATIN (Marc)
  calque('ru', `<g id="ru-cam">${decorRue('ru')}<g id="ru-marc"></g><g id="ru-fxM"></g></g><g id="ru-fx"></g>`);
  PERS.mr = new Marc3D('mr'); $('ru-marc').innerHTML = PERS.mr.svg();
  // FIN
  calque('fin', `<rect width="1080" height="1920" fill="#15181e"/><circle cx="540" cy="900" r="760" fill="url(#gHalo)" opacity=".12"/>
    <g id="fi-ga"></g>
    <g id="fi-a"><text x="540" y="330" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="104" fill="#fff">Toi aussi ?</text></g>
    <g id="fi-b"><text x="248" y="490" text-anchor="end" font-family="Bricolage" font-weight="700" font-size="64" fill="#cfc6b8">Écris</text><text x="546" y="490" font-family="Bricolage" font-weight="700" font-size="64" fill="#cfc6b8">en commentaire</text></g>
    <g id="fi-pill"><g id="fi-pillIn"><rect x="-120" y="-52" width="240" height="100" rx="28" fill="#e8b84a"/><text x="0" y="22" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="66" fill="#15181e">DEVIS</text></g></g>
    <g id="fi-logo"><image href="../../ep04/logo-aurea-media-clair.png" x="420" y="1810" width="240" height="84"/></g>
    <g id="fi-fx"></g>`);
  PERS.gf = new Gaspard3D('gf'); $('fi-ga').innerHTML = PERS.gf.svg();
  calque('ui', `<g id="ui-fx"></g>`);
}

// ---------- rendu d'une image ----------
// TEXTURE FAIT MAIN : les scènes sont animées « en deux » (12 images par seconde), le trait vibre à chaque nouvelle image,
// le papier se décale légèrement ; les cartes, tampons et sous-titres restent fluides à 30 images par seconde.
const BOIL = { cu: 'boil', sa: 'boil', ru: 'boil', ga: 'boil', fin: 'boil', te: 'boilF' };
function texture(t, tq) {
  const k = Math.round(tq * 12) % 3;
  attr($('boilT'), 'seed', 1 + k); attr($('boilTF'), 'seed', 1 + k);
  for (const id in BOIL) if (L[id]) attr(L[id], 'filter', `url(#${BOIL[id]})`);
  $('papier').style.transform = `translate(${[0, -13, -27][k]}px,${[0, -21, -8][k]}px)`;
  // étalonnage : nuit bleue, matin doré, ailleurs une chaleur légère
  let c = '#f2c46b', o = .18;
  if (t < T.cMatin) { c = '#2b4fa8'; o = t >= T.cTel && t < T.cRetour ? .35 : .55; }
  else if (t < T.cGa) { c = '#ffb238'; o = .5; }
  else if (t >= T.cSalon && t < T.cRue) { c = '#3a4fa0'; o = .38; }
  else if (t >= T.cRue && t < T.cFin) { c = '#ffbb45'; o = .45; }
  else if (t >= T.cFin) { o = 0; }
  $('etalon').style.background = c; $('etalon').style.opacity = o;
}
function rendre(t0) {
  let t = Math.floor(t0 * 12 + 1e-6) / 12;   // temps des scènes, en deux
  for (const id in L) { vis(L[id], false); L[id].removeAttribute('clip-path'); }
  texture(t0, t);
  vis(L.ui, true);
  if (t < T.cTel) { vis(L.cu, true); rCuisine(t, 'nuit'); }
  else if (t < T.cRetour) { vis(L.te, true); rTel(t); }
  else if (t < T.cMatin) { vis(L.cu, true); rCuisine(t, 'nuit'); }
  else if (t < T.cGa) { vis(L.cu, true); rCuisine(t, 'matin'); }
  else if (t < T.cSalon) {
    vis(L.ga, true); rGaspard(t);
    if (t < T.cGa + DECH) { vis(L.cu, true); rCuisine(t, 'matin'); attr('clipTearP', 'points', dechirure(t)); attr(L.ga, 'clip-path', 'url(#clipTear)'); }
  }
  else if (t < T.cRue) { vis(L.sa, true); rSalon(t); }
  else if (t < T.cFin) {
    vis(L.ru, true); rRue(t);
    if (t < T.cRue + IRIS) { vis(L.sa, true); rSalon(t); attr('clipIrisC', 'r', 1400 * E.in(clamp((t - T.cRue) / IRIS))); attr(L.ru, 'clip-path', 'url(#clipIris)'); }
    if (t >= T.split) {
      vis(L.cu, true); rCuisine(t, 'split');
      const xs = mix(1080, 540, E.out(clamp((t - T.split) / .35)));
      attr('clipDr', 'x', xs); attr('clipDr', 'width', 1080 - xs); attr('clipGr', 'width', xs);
    }
  }
  else { vis(L.fin, true); rFin(t); }
  const tq = t; t = t0;   // cartes, tampons, flash et sous-titres : fluides ; les bords de transition suivent tq
  // cartes et tampons
  let ui = '';
  ui += tampon(540, 300, '22 H', '#15181e', t, T.h22, -6, 120, T.fuite - T.h22 - .05);
  ui += onomatopee(700, 1210, 'PLIC !', t, T.fuite + .25, .7, '#7cc4ef', 100, -8);
  ui += tampon(540, 880, 'FERMÉ', '#d23a3a', t, T.tap + .1, -8, 120, T.scroll[0] - T.tap - .05);
  ui += tampon(540, 760, 'PAS DE FORMULAIRE', '#d23a3a', t, T.pasForm, -6, 74, T.ferme[0] - T.pasForm) + tampon(540, 960, 'PAS DE DEVIS', '#d23a3a', t, T.pasDevis, 5, 84, T.ferme[0] - T.pasDevis);
  ui += tampon(540, 330, 'CLIENTE PERDUE', '#d23a3a', t, T.perdue, -7, 72, T.cGa - T.perdue + .05);
  ui += question('LA SOLUTION', t, W(4, 0) - .1, T.telIn - W(4, 0) + .05, 300);
  ui += motCle(540, 1260, '3 QUESTIONS', t, T.blocs[0] - .05, W(5, 0) - T.blocs[0] - .05, '#ffd23f', 104, -4);
  ui += etape(1, 'PROBLÈME', t, W(5, 0) - .1, W(5, 2) - W(5, 0) - .05, 540, 1250) + etape(2, 'OÙ', t, W(5, 2) - .1, W(5, 3) - W(5, 2) - .05, 540, 1250)
    + etape(3, 'QUAND', t, W(5, 3) - .1, T.bloc4 - W(5, 3), 540, 1250) + etape('+', 'PHOTO', t, T.bloc4, T.cSalon - T.bloc4 - .05, 540, 1250);
  ui += motCle(540, 330, '30 SECONDES', t, T.chrono, T.cRue - T.chrono - .05, '#ffd23f', 100, -4);
  ui += tampon(540, 300, 'EN PREMIER', '#1f9d55', t, T.premier, -6, 100, T.cFin - T.premier - .05);
  if (tq >= T.cGa && tq < T.cGa + DECH) ui += bordsDechirure(tq);
  if (tq >= T.cRue && tq < T.cRue + IRIS) { const r = 1400 * E.in(clamp((tq - T.cRue) / IRIS)); ui += `<circle cx="${IRIS_C.x}" cy="${IRIS_C.y}" r="${r}" fill="none" stroke="#15181e" stroke-width="14"/><circle cx="${IRIS_C.x}" cy="${IRIS_C.y}" r="${r + 9}" fill="none" stroke="#ffd23f" stroke-width="6"/>`; }
  if (tq >= T.split && tq < T.cFin) { const xs = mix(1080, 540, E.out(clamp((tq - T.split) / .35))); ui += `<rect x="${xs - 7}" y="-10" width="14" height="1940" fill="#fffaf0" stroke="#15181e" stroke-width="5"/>`; }
  ui += generique(t);
  $('ui-fx').innerHTML = ui;
  // flash et fondus
  let fl = 0;
  fl = Math.max(fl, .7 * clamp(1 - Math.abs(t - T.photo - .3) / .08));
  $('flash').style.opacity = clamp(fl);
  $('fondu').style.opacity = clamp((t - CAL.duree + .35) / .35);
  rendreSousTitres(t);
  $('st').style.top = t >= T.cFin ? '1500px' : (t >= T.cGa && t < T.cSalon) ? '1390px' : '1290px';
  $('progression').firstElementChild.style.width = (clamp(t / CAL.duree) * 100) + '%';
}

// ---------------------------------- TRANSITIONS RACONTÉES ----------------------------------
const DECH = .5, IRIS = .45, IRIS_C = { x: 540, y: 960 };
// déchirure : le matin de Sophie se déchire comme une feuille, Gaspard apparaît dans la brèche
function bordTear(t, cote) {
  const u = E.in(clamp((t - T.cGa) / DECH)), w = 14 + u * 760, pts = [];
  for (let i = 0; i <= 24; i++) { const y = -20 + i * 82, z = ((i * 37) % 5 - 2) * 16 + Math.sin(i * 1.7) * 10; pts.push([540 + cote * (w + z * (1 - u * .4)) + (y - 960) * .12 * cote * u, y]); }
  return pts;
}
function dechirure(t) { const g = bordTear(t, -1), d = bordTear(t, 1).reverse(); return [...g, ...d].map(p => p.map(v => v.toFixed(1)).join(',')).join(' '); }
function bordsDechirure(t) {
  let o = '';
  for (const c of [-1, 1]) { const p = bordTear(t, c); o += `<polyline points="${p.map(q => q.join(',')).join(' ')}" fill="none" stroke="#fffaf0" stroke-width="16" stroke-linejoin="round"/><polyline points="${p.map(q => q.join(',')).join(' ')}" fill="none" stroke="#15181e" stroke-width="4" stroke-linejoin="round" transform="translate(${c * 8},0)"/>`; }
  // trois coups de griffe de Gaspard au moment où ça se déchire
  const g = clamp((t - T.cGa) / .12), f = 1 - clamp((t - T.cGa - .25) / .2);
  if (f > 0) for (let i = 0; i < 3; i++) o += `<path d="M${440 + i * 60},${700 + i * 20} L${560 + i * 60},${mix(700, 1240, g) + i * 20}" stroke="#fffaf0" stroke-width="22" stroke-linecap="round" opacity="${f}"/><path d="M${440 + i * 60},${700 + i * 20} L${560 + i * 60},${mix(700, 1240, g) + i * 20}" stroke="#15181e" stroke-width="7" stroke-linecap="round" opacity="${f}"/>`;
  return o;
}
// générique de la série : un tampon « GASPARD » posé pendant la seconde d'ambiance avant la voix
function generique(t) {
  if (t > 1.0) return '';
  const a = E.backS(clamp((t - .05) / .22)), b = E.in(clamp((t - .78) / .2)), r = -6 + Math.sin(t * 9) * 1.5;
  return `<g transform="translate(540,${760 - b * 900}) rotate(${r}) scale(${a})">
    <rect x="-330" y="-110" width="660" height="220" rx="44" fill="#ffd23f" stroke="#15181e" stroke-width="12"/>
    <text y="34" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="128" fill="#15181e" letter-spacing="4">GASPARD</text>
    <g transform="translate(0,150) rotate(4)"><rect x="-150" y="-40" width="300" height="80" rx="20" fill="#15181e"/><text y="16" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="48" fill="#fffaf0">ÉPISODE 6</text></g></g>`;
}

// ---------------------------------- CUISINE ----------------------------------
function rCuisine(t, mode) {
  const nuit = mode === 'nuit', split = mode === 'split';
  const aube = mode === 'matin' ? 1 - E.io(clamp((t - T.cMatin) / .6)) : 0;
  op('cu-nuit', nuit ? .72 : .72 * aube); vis('cu-vitreNuit', nuit || aube > 0); op('cu-vitreNuit', nuit ? 1 : aube); vis('cu-lumieres', nuit || aube > 0); op('cu-lumieres', nuit ? 1 : aube);
  let fx = '', fxM = '', gt = '', cam;
  const s = { x: 330, y: 1650, s: .95, cligne: clignement(t, 3), tourne: .35, regardX: .6, regardY: .3, ombre: .25, bouche: 'o', sourcils: .7, mainD: { x: 62, y: -475 }, formeD: 'telMain', coudeD: -1, mainG: { x: -120, y: -320 } };
  // la fuite : gouttes du siphon, flaque qui grandit
  const fl = clamp(t / 14);
  $('cu-flaque').innerHTML = `<ellipse cx="560" cy="1478" rx="${50 + fl * 170}" ry="${10 + fl * 26}" fill="#7cc4ef" opacity=".75"/><ellipse cx="${540 - fl * 40}" cy="1472" rx="${20 + fl * 60}" ry="${4 + fl * 6}" fill="#fff" opacity=".45"/>`;
  for (const p of T.plics) gt += goutte(630, 1262, 1470, t, p);
  $('cu-gouttes').innerHTML = gt;
  if (nuit) {
    const avant = t < T.cTel;
    cam = avant ? piste(t, [[0, { cx: 520, cy: 1060, z: 1.0 }], [T.fuite - .1, { cx: 520, cy: 1080, z: 1.05 }, E.sine], [T.fuite + .25, { cx: 600, cy: 1330, z: 1.9 }, E.io], [T.cTel - .45, { cx: 470, cy: 1060, z: 1.35 }, E.io], [T.cTel, { cx: 388, cy: 1128, z: 5.5 }, E.in]])
      : piste(t, [[T.cRetour, { cx: 380, cy: 960, z: 1.6 }], [T.cMatin, { cx: 380, cy: 980, z: 1.5 }, E.sine]]);
    if (avant) {
      Object.assign(s, { regardX: .9, regardY: .9, tourne: .5, bouche: t > T.fuite ? 'cri' : 'o', sueur: t > T.fuite ? .9 : 0 });
      if (t > T.fuite + .6) Object.assign(s, { tourne: .1, regardX: .3, regardY: .5, bouche: 'moue', mainD: { x: 62, y: -480 } });
    } else Object.assign(s, { tourne: .05, regardX: 0, regardY: .7, bouche: 'moue', paup: .45, froncer: .5, sourcils: -.3, mainD: { x: 62, y: -440 }, pench: -3, sueur: .6 });
    // lueur de l'écran du téléphone sur Sophie
    const hx = s.x + s.mainD.x * s.s, hy = s.y + s.mainD.y * s.s;
    $('cu-halo').innerHTML = `<ellipse cx="${hx}" cy="${hy - 80}" rx="260" ry="300" fill="url(#gEcran)" style="mix-blend-mode:screen"/>`;
    if (!avant) fx += `<g opacity="${clamp((t - T.cRetour) / .3)}"><text x="540" y="430" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="70" fill="#fff" stroke="#15181e" stroke-width="14" paint-order="stroke">Soupir…</text></g>`;
    tr('cu-van', 'translate(-400,640)');
  } else {
    // matin : elle appelle un autre plombier ; la camionnette EXPRESS se gare devant chez elle
    cam = split ? { cx: 760, cy: 1020, z: 1.25 } : piste(t, [[T.cMatin, { cx: 470, cy: 1020, z: 1.2 }], [T.cGa, { cx: 430, cy: 980, z: 1.35 }, E.sine]]);
    const tel = t >= T.appel;
    Object.assign(s, { tourne: .2, regardX: -.6, regardY: -.2, bouche: tel ? (Math.sin(t * 13) > 0 ? 'a' : 'e') : 'ferme', sourcils: .3, sueur: 0,
      mainD: tel ? { x: 150, y: -630 } : { x: 62, y: -475 }, formeD: tel ? 'tel' : 'telMain', coudeD: 1 });
    if (t > T.express + .4) Object.assign(s, { bouche: 'sourire', sourcils: .6 });
    const u = clamp((t - T.express) / .9);
    tr('cu-van', `translate(${mix(620, 260, E.out(u))},640)`);
    if (!split && t > T.express) fx += bulle(700, 560, 'Plomberie Express, j\'arrive !', apparition(t, T.express, .3) * .9, '#fff', '#15181e', 40, -1);
    if (split) {
      Object.assign(s, { x: 760, mainD: { x: 150, y: -630 }, formeD: 'tel', bouche: 'rire', regardX: -.4, regardY: 0, sourcils: .9, oeil: 1.06, paup: 0, tourne: -.15 });
      tr('cu-van', 'translate(-400,640)');
      attr(L.cu, 'clip-path', 'url(#clipD)');
    }
  }
  PERS.so.poser(s);
  camera('cu-cam', cam, split ? { x: 270, y: 0, r: 0 } : { x: 0, y: 0, r: 0 });
  $('cu-fxM').innerHTML = fxM; $('cu-fx').innerHTML = split ? '' : fx;
}

// ---------------------------------- GROS PLAN DU TÉLÉPHONE ----------------------------------
function rTel(t) {
  const a = apparition(t, T.cTel, .3);
  tr('te-tel', `translate(540,700) scale(${.45 + .55 * E.out(a)}) translate(-540,-700)`);
  const st = { ecran: 'nuit', grise: +clamp((t - T.grise) / .35).toFixed(2), scroll: +prog(t, T.scroll[0], T.scroll[1], E.io).toFixed(3), ferme: +clamp((t - T.ferme[0]) / (T.ferme[1] - T.ferme[0])).toFixed(3) };
  if (st.scroll >= 1) { st.ecran = 'bas'; st.scroll = 0; }
  majEcran('te-ecran', st);
  // le pouce : au repos en bas à droite, appuie sur le bouton, fait défiler, ferme la page
  const btn = ecranVersMonde(TEL, 170, 678);
  let px = 860, py = 1250, appui = 0;
  const vers = (x, y, t0, d) => { const u = E.io(clamp((t - t0) / d)); px = mix(px, x, u); py = mix(py, y, u); };
  vers(btn.x + 60, btn.y + 10, T.tap - .45, .35);
  if (t >= T.tap - .05 && t < T.tap + .2) appui = Math.sin(Math.PI * clamp((t - T.tap + .05) / .25));
  vers(700, 900, T.scroll[0] - .25, .25); if (t > T.scroll[0]) vers(700, 560, T.scroll[0], T.scroll[1] - T.scroll[0]);
  vers(560, 1180, T.scroll[1] + .1, .4);
  if (t > T.ferme[0] - .1) { vers(560, 1210, T.ferme[0] - .3, .2); vers(560, 520, T.ferme[0], T.ferme[1] - T.ferme[0]); }
  if (t > T.ferme[1]) vers(900, 1500, T.ferme[1], .4);
  $('te-pouce').innerHTML = pouce(px, py, appui);
  const sh = tremble(t, T.tap + .1, 14, .3);
  tr('te-tel', `translate(${sh.x},${sh.y}) translate(540,700) scale(${.45 + .55 * E.out(a)}) translate(-540,-700)`);
  $('te-fxE').innerHTML = ondeTap(btn.x, btn.y, t, T.tap, '#e5484d');
  $('te-fx').innerHTML = '';
}

// ---------------------------------- GASPARD ET LE FORMULAIRE ----------------------------------
function rGaspard(t) {
  const n = T.blocs.filter(x => t >= x).length + (t >= T.bloc4 ? 1 : 0);
  majEcran('ga-ecran', { ecran: 'form', n, sel1: t >= T.sel1, cp: +clamp((t - T.cp[0]) / (T.cp[1] - T.cp[0])).toFixed(2), sel3: t >= T.sel3, photo: +clamp((t - T.photo) / .35).toFixed(2) });
  const u = clamp((t - T.telIn) / .45);
  const zk = E.in(clamp((t - T.cSalon + .3) / .3)), zx = TG.x + TG.w / 2, zy = TG.y + TG.h / 2;
  tr('ga-tel', `translate(${(1 - E.backS(u)) * 700},0) translate(${mix(zx, 540, zk)},${mix(zy, 960, zk)}) scale(${1 + zk * 3}) translate(${-zx},${-zy})`);
  // Gaspard : surgit, présente, montre chaque bloc
  const g = { x: 250, y: 1330, s: .9, cligne: clignement(t, 2), queue: Math.sin(t * 4) * 10, ombre: .25, bouche: 'sourire', tourne: 0, regardX: 0, regardY: 0 };
  const pop = apparition(t, T.gaPop, .4); g.y += (1 - pop) * 700;
  if (t < T.telIn) Object.assign(g, { bouche: Math.sin(t * 11) > 0 ? 'rire' : 'sourire', sourcils: .8, oeil: 1.06, mainD: { x: 230, y: -540 }, formeD: 'pointe', coudeD: 1, mainG: { x: -220, y: -300 }, formeG: 'ouverte' });
  if (t >= T.gaPop - .1 && t < T.gaPop + .5) { const s = squashImpact(t, T.gaPop + .25, .3); g.sx = s.sx; g.sy = s.sy; }
  if (t >= T.telIn) Object.assign(g, { tourne: .45, regardX: .9, regardY: -.2, bouche: Math.sin(t * 7) > 0 ? 'rire' : 'sourire', sourcils: .6, mainD: { x: 250, y: -470 + Math.sin(t * 6) * 10 }, formeD: 'pointe', coudeD: 1, mainG: { x: -210, y: -280 } });
  if (t >= T.photo + .2) Object.assign(g, { tourne: .1, regardX: 0, regardY: 0, bouche: 'rire', mainD: { x: 230, y: -330 }, formeD: 'pouce', mainG: { x: -220, y: -260 } });
  // Gaspard acteur : il lance chaque bloc du formulaire dans le téléphone
  const LANCE = [...T.blocs, T.bloc4], FENTE = [180, 290, 380, 516];
  let cartes = '';
  LANCE.forEach((b, i) => {
    const u = (t - (b - .38)) / .38;
    if (u < -.25 || u > 1) return;
    if (u < 0) Object.assign(g, { mainD: { x: 120, y: -380 }, formeD: 'poing', tourne: .3, regardX: .8, bouche: 'malin' });   // il arme
    else {
      Object.assign(g, { mainD: { x: 260, y: -560 }, formeD: 'ouverte', tourne: .45, regardX: .9, regardY: -.2, bouche: 'rire' });
      const k = E.out(u), dep = { x: g.x + 200 * g.s, y: g.y - 520 * g.s }, arr = ecranVersMonde(TG, 170, FENTE[i]);
      const x = mix(dep.x, arr.x, k), y = mix(dep.y, arr.y, k) - Math.sin(Math.PI * k) * 220, sc = mix(.55, 1, k), rot = (1 - k) * -40;
      cartes += `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})"><rect x="-150" y="-42" width="300" height="84" rx="18" fill="#fffaf0" stroke="#15181e" stroke-width="7"/>
        <rect x="-126" y="-14" width="${[150, 90, 120, 70][i]}" height="12" rx="6" fill="#d6921f"/><rect x="-126" y="8" width="200" height="10" rx="5" fill="#cfc6b8"/></g>`;
    }
  });
  PERS.ga.poser(g);
  // effets : appuis sur l'écran, étincelles quand une réponse est validée
  const M = (sx, sy) => ecranVersMonde(TG, sx, sy);
  let fx = impact(250, 1000, t, T.gaPop + .2, 1, '#fff');
  const p1 = M(90, 167), p2 = M(306, 306), p3 = M(57, 392), p4 = M(170, 516);
  fx += ondeTap(p1.x, p1.y, t, T.sel1, '#d6921f') + etincelles(p1.x, p1.y, t, T.sel1, 6, 110, '#ffd23f', .5);
  fx += etincelles(p2.x, p2.y, t, T.cp[1], 6, 100, '#22c55e', .5);
  fx += ondeTap(p3.x, p3.y, t, T.sel3, '#d6921f') + etincelles(p3.x, p3.y, t, T.sel3, 6, 110, '#ffd23f', .5);
  fx += etincelles(p4.x, p4.y, t, T.photo + .3, 9, 220, '#fff', .6);
  T.blocs.forEach((b, i) => { const q = M(170, [180, 290, 380][i]); fx += etincelles(q.x, q.y, t, b, 5, 120, '#ffd23f', .45); });
  $('ga-fx').innerHTML = fx + cartes;
}

// ---------------------------------- SALON ----------------------------------
function rSalon(t) {
  const cam = piste(t, [[T.cSalon, { cx: 529, cy: 1009, z: 4.5 }], [T.cSalon + .5, { cx: 540, cy: 1060, z: 1.45 }, E.out], [T.canape - .1, { cx: 540, cy: 1080, z: 1.5 }, E.sine], [T.canape + .7, { cx: 540, cy: 1060, z: 1.0 }, E.io], [T.cRue, { cx: 540, cy: 1040, z: .98 }, E.sine]]);
  camera('sa-cam', cam);
  const envoye = t >= T.envoi;
  const s = { x: 470, y: 1460, s: .95, cligne: clignement(t, 5), tourne: .1, regardX: .3, regardY: .8, ombre: 0, bouche: 'ferme', sourcils: .2, paup: .2,
    mainD: { x: 62, y: -475 }, formeD: 'telMain', coudeD: -1, mainG: { x: -30, y: -440 }, formeG: 'pointe', coudeG: 1 };
  if (t >= T.envoi - .25 && t < T.envoi + .1) s.mainG = { x: 20, y: -470 };
  if (envoye) Object.assign(s, { bouche: 'sourire', sourcils: .7, paup: 0, regardY: .2, mainG: { x: -150, y: -320 }, formeG: 'ouverte' });
  if (t > T.canape + .2) {   // elle se détend, bras en l'air
    const k = E.io(clamp((t - T.canape - .2) / .4));
    Object.assign(s, { bouche: t > T.canape + .8 ? 'baille' : 'sourire', paup: t > T.canape + .8 ? .7 : .1, regardY: -.3, tourne: 0,
      mainG: { x: mix(-150, -180, k), y: mix(-320, -700, k) }, mainD: { x: mix(70, 180, k), y: mix(-420, -700, k) }, coudeG: 1, coudeD: -1, pench: 4 * k });
  }
  PERS.sc.poser(s);
  $('sa-aiguilles').innerHTML = `<path d="M0,0 L${Math.sin(5.9) * 36},${-Math.cos(5.9) * 36}" stroke="#3a2f26" stroke-width="8" stroke-linecap="round"/><path d="M0,0 L${Math.sin(4.3 + t * .3) * 54},${-Math.cos(4.3 + t * .3) * 54}" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/>`;
  const hx = s.x + 62 * s.s, hy = s.y - 475 * s.s;
  $('sa-halo').innerHTML = t < T.canape + .2 ? `<ellipse cx="${hx}" cy="${hy - 100}" rx="240" ry="280" fill="url(#gEcran)" style="mix-blend-mode:screen"/>` : '';
  // l'avion en papier qui part du téléphone, puis la confirmation
  let fxM = '', fx = '';
  if (t >= T.envoi && t < T.envoi + 1.2) {
    const u = clamp((t - T.envoi) / 1.1), x = mix(hx, 1250, E.in(u)), y = mix(hy - 40, 200, E.in(u)) - Math.sin(Math.PI * u) * 120;
    fxM += `<g transform="translate(${x},${y}) rotate(${-25 - u * 10}) scale(${1.2 - .3 * u})"><path d="M-60,10 L70,-30 L-20,40 Z" fill="#fff" stroke="#15181e" stroke-width="6" stroke-linejoin="round"/><path d="M-20,40 L-8,6 L70,-30 Z" fill="#dfe7f2" stroke="#15181e" stroke-width="6" stroke-linejoin="round"/></g>`;
    for (let k = 1; k < 6; k++) { const uu = clamp(u - k * .04), xx = mix(hx, 1250, E.in(uu)), yy = mix(hy - 40, 200, E.in(uu)) - Math.sin(Math.PI * uu) * 120; fxM += `<circle cx="${xx}" cy="${yy}" r="${12 - k * 2}" fill="#fff" opacity="${.6 - k * .1}"/>`; }
  }
  fxM += etincelles(hx, hy - 40, t, T.envoi, 8, 160, '#22c55e', .6);
  if (envoye && t < T.canape + .6) {
    const a = apparition(t, T.envoi + .15, .3);
    fx += `<g transform="translate(540,1180) scale(${a})"><rect x="-330" y="-62" width="660" height="124" rx="62" fill="#22a05a" stroke="#15181e" stroke-width="9"/>
      <circle cx="-266" cy="0" r="40" fill="#fff"/><path d="M-286,0 l14,14 l26,-28" stroke="#22a05a" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="40" y="20" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="56" fill="#fff">Demande envoyée</text></g>`;
  }
  $('sa-fxM').innerHTML = fxM; $('sa-fx').innerHTML = fx;
}

// ---------------------------------- RUE (MARC LE MATIN) ----------------------------------
function rRue(t) {
  const split = t >= T.split;
  const cam = split ? { cx: 430, cy: 1000, z: 1.25 } : piste(t, [[T.cRue, { cx: 520, cy: 1060, z: 1.15 }], [T.oreille, { cx: 470, cy: 1020, z: 1.3 }, E.sine]]);
  const m = { x: 430, y: 1560, s: 1, cligne: clignement(t, 4), ombre: .3, bouche: 'sourire', paup: .15, regardX: .25, regardY: .85, tourne: .15,
    mainD: { x: 62, y: -475 }, formeD: 'telMain', mainG: { x: -150, y: -260 }, formeG: 'ouverte' };
  if (t > T.notif + .4) Object.assign(m, { bouche: 'o', sourcils: .8, oeil: 1.1, paup: 0 });
  if (t > T.notif + 1.1) Object.assign(m, { bouche: 'rire', sourcils: .7, oeil: 1.04 });
  if (t >= T.oreille) Object.assign(m, { mainD: { x: 95, y: -560 }, formeD: 'tel', bouche: Math.sin(t * 12) > 0 ? 'rire' : 'sourire', regardX: .5, regardY: 0, tourne: .25, sourcils: .8 });
  PERS.mr.poser(m);
  camera('ru-cam', cam, split ? { x: -270, y: 0, r: 0 } : { x: 0, y: 0, r: 0 });
  let fx = '';
  // la notification qui descend
  if (t >= T.notif && t < T.oreille + .2) {
    const a = E.backS(clamp((t - T.notif) / .35)), b = clamp((t - T.oreille) / .2);
    fx += `<g transform="translate(540,${mix(120, 430, a) - b * 300})" opacity="${1 - b}"><rect x="-440" y="-120" width="880" height="240" rx="44" fill="#fff" fill-opacity=".97" stroke="#15181e" stroke-width="8"/>
      <rect x="-404" y="-86" width="76" height="76" rx="20" fill="#e8b84a"/><text x="-366" y="-30" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="50" fill="#fff">M</text>
      <text x="-306" y="-58" font-family="Geist" font-weight="700" font-size="28" fill="#8a8f98" letter-spacing="2">MARC PLOMBERIE · SITE</text><text x="400" y="-58" text-anchor="end" font-family="Geist" font-weight="600" font-size="26" fill="#8a8f98">8:01</text>
      <text x="-306" y="-8" font-family="Bricolage" font-weight="800" font-size="46" fill="#15181e">Nouvelle demande de devis</text>
      <text x="-306" y="52" font-family="Geist" font-weight="600" font-size="32" fill="#4a505c">Sophie · Fuite d'eau · Urgent · 1 photo</text></g>`;
  }
  if (t >= T.notif) fx += etincelles(540, 300, t, T.notif + .2, 8, 260, '#ffd23f', .6);
  if (t >= T.oreille && t < T.split) fx += vibrations(500, 960, t, true, 60, '#15181e');
  if (split) {
    attr(L.ru, 'clip-path', 'url(#clipG)');
    const a = apparition(t, T.split + .25, .3), b = apparition(t, T.split + .7, .3);
    fx += `<rect x="532" y="0" width="16" height="1920" fill="#15181e"/>` + bulle(300, 620, 'Bonjour Sophie !', a * .82, '#fff', '#15181e', 44, -1) + bulle(800, 620, 'Déjà ?!', b * .9, '#ffd23f', '#15181e', 48, 1);
    fx += confettis(540, 700, t, T.premier + .1, 24, 1.4);
  }
  $('ru-fx').innerHTML = fx;
}

// ---------------------------------- FIN ----------------------------------
function rFin(t) {
  const u = t - T.cFin;
  const a = apparition(u, .35, .4), b = apparition(u, .8, .4);
  tr('fi-a', `translate(540,300) scale(${a}) translate(-540,-300)`);
  tr('fi-b', `translate(0,${(1 - b) * 40})`); op('fi-b', clamp(b));
  tr('fi-pill', `translate(397,${470 - Math.abs(Math.sin(u * 4)) * 14 * clamp(u - 1.4)})`); tr('fi-pillIn', `scale(${b}) rotate(${(1 - b) * -12 + Math.sin(u * 3) * 3})`);
  const s = saut(t, T.cFin + .1, .17, 120), arrive = apparition(u, 0, .4);
  PERS.gf.poser({ x: 540, y: 1440 + s.y + (1 - arrive) * 700, s: 1.1, sx: s.sx, sy: s.sy, bouche: u > 1 && Math.sin(u * 2.2) > .7 ? 'sourire' : 'rire', paup: 0, oeil: 1.05, sourcils: .8, queue: Math.sin(u * 8) * 18,
    mainD: { x: 230 + Math.sin(u * 12) * 30, y: -560 }, coudeD: 1, formeD: 'salut', mainG: { x: -230, y: -300 }, formeG: 'pointe', cligne: clignement(t, 1), ombre: .3, tourne: 0, regardX: 0, regardY: 0 });
  op('fi-logo', clamp((u - 1.2) / .4));
  $('fi-fx').innerHTML = etincelles(399, 470, t, T.cFin + .85, 8, 200, '#e8b84a', .7) + impact(540, 1400, t, T.cFin + .25, 1.2, '#e8b84a');
}
