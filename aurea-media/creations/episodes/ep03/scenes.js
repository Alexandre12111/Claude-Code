// Épisode 3 : « Le client de 22 h ». Repères calés sur la voix d'Alexandre : P(id) début de réplique, F(id) fin, M(id, k) début du mot k.
// Fil rouge : il est 22 h, une fuite d'eau, le client trouve le site de Gaspard sur son téléphone… illisible. Il appelle Rénov Express.
// Rétention : horloge 22:00 en ouverture, jet d'eau, eau qui monte en bas de l'écran pendant toute la galère, zoom au doigt, chrono de
// chargement, écran partagé, zone du pouce, construction du site, et la revanche à 22:02 quand c'est le téléphone de Gaspard qui sonne.
function jetons(st) {
  const out = [];
  for (const b of st.replace(/\*/g, '').split(/\s+/)) { if (/^[?!:;.,…]+$/.test(b) && out.length) out[out.length - 1] += ' ' + b; else if (b) out.push(b); }
  return out;
}
function construireCalage(script, cal) {
  const ph = {};
  script.phrases.forEach((p, i) => {
    let debut, fin, mots;
    if (cal && cal.phrases[p.id]) ({ debut, fin, mots } = cal.phrases[p.id]);
    else { debut = p.debut_prevu; fin = (script.phrases[i + 1] ? script.phrases[i + 1].debut_prevu : debut + 3) - .45; }
    const toks = jetons(p.sous_titre);
    if (!mots || mots.length !== toks.length) {
      const poids = toks.map(m => m.length + 2), tot = poids.reduce((a, b) => a + b, 0);
      let c = debut; mots = toks.map((m, k) => { const d = (fin - debut) * poids[k] / tot; const o = { debut: c, fin: c + d }; c += d; return o; });
    }
    ph[p.id] = { debut, fin, mots };
  });
  const der = ph[script.phrases[script.phrases.length - 1].id];
  return { phrases: ph, duree: (cal && cal.duree) || der.fin + .5 + script.fin.duree, finTexte: der.fin + .4 };
}
const P = id => CAL.phrases[id].debut, F = id => CAL.phrases[id].fin;
const M = (id, k) => CAL.phrases[id].mots[Math.min(k, CAL.phrases[id].mots.length - 1)].debut;
const L = {};
function calque(id, html) { const g = el($('svg'), html); g.id = id; L[id] = g; return g; }
function camera(id, cx, cy, z, r = 0, sh = { x: 0, y: 0, r: 0 }) { tr(id, `translate(${540 + sh.x},${960 + sh.y}) rotate(${r + sh.r}) scale(${z}) translate(${-cx},${-cy})`); }
const PERS = {};
function lumiere(cle = '#ffd59a', froid = '#1b2a5a', force = .35) {
  const id = 'lu' + Math.round(Math.random() * 1e6);
  return `<defs><radialGradient id="${id}a" cx=".85" cy=".1" r="1.1"><stop offset="0" stop-color="${cle}" stop-opacity="${force}"/><stop offset=".6" stop-color="${cle}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}b" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="${froid}" stop-opacity="0"/><stop offset="1" stop-color="${froid}" stop-opacity=".38"/></radialGradient></defs>
    <rect width="1080" height="1920" fill="url(#${id}a)" style="mix-blend-mode:soft-light;pointer-events:none"/><rect width="1080" height="1920" fill="url(#${id}b)" style="pointer-events:none"/>`;
}
function clignementG(t, graine = 0) { const periode = 2.6 + (graine % 3) * .7, u = ((t + graine * 1.37) % periode) / periode, d = .055; return u < d ? Math.sin((u / d) * Math.PI) : 0; }
const _ctxMesure = document.createElement('canvas').getContext('2d');
function mesureTexte(t, taille, police = 'Bricolage', graisse = 800) { _ctxMesure.font = `${graisse} ${taille}px ${police}`; return _ctxMesure.measureText(t).width; }

// ---------- éléments réutilisables ----------
// iPhone récent en SVG : cadre titane fin, Dynamic Island, barre d'état. Écran 564 x 1204 centré sur (0,0). contenu : id du groupe d'écran.
function iphone(id, fond = '#f4efe6', statutClair = false) {
  const c = statutClair ? '#fff' : '#15181e';
  return `<g id="${id}">
    <rect x="-292" y="-614" width="612" height="1252" rx="96" fill="#2a1a10" opacity=".22" transform="translate(22,34)"/>
    <rect x="-318" y="-360" width="8" height="64" rx="3" fill="url(#gTitane)"/><rect x="-318" y="-270" width="8" height="110" rx="3" fill="url(#gTitane)"/><rect x="-318" y="-140" width="8" height="110" rx="3" fill="url(#gTitane)"/><rect x="310" y="-300" width="8" height="160" rx="3" fill="url(#gTitane)"/>
    <rect x="-312" y="-634" width="624" height="1268" rx="100" fill="url(#gTitane)"/><rect x="-302" y="-624" width="604" height="1248" rx="92" fill="#050506"/>
    <g clip-path="url(#clipEcran)"><rect x="-288" y="-610" width="576" height="1220" fill="${fond}"/><g id="${id}-ecran"></g>
      <text id="${id}-heure" x="-212" y="-552" font-family="Geist" font-weight="600" font-size="26" fill="${c}">9:41</text>
      <g id="${id}-icones" transform="translate(176,-561)" fill="${c}"><rect x="0" y="0" width="22" height="14" rx="2"/><rect x="28" y="-1" width="36" height="16" rx="4" fill="none" stroke="${c}" stroke-width="2.5"/><rect x="31" y="2" width="27" height="10" rx="2"/></g>
      <rect x="-288" y="-610" width="576" height="1220" fill="url(#gVerre)"/></g>
    <rect x="-66" y="-590" width="132" height="38" rx="19" fill="#000"/><circle cx="38" cy="-571" r="7" fill="#1d2a44"/>
  </g>`;
}
const etoiles = (n, x, y, taille = 26, coul = '#f2a516', vide = '#d8d1c4') => [0, 1, 2, 3, 4].map(i => `<text x="${x + i * taille * 1.05}" y="${y}" font-size="${taille}" fill="${i < n ? coul : vide}">★</text>`).join('');
// tampon (CHANTIER PERDU / GAGNÉ) qui s'abat : grand, de travers, avec écrasement
function tampon(x, y, txt, coul, t, t0, rot = -9, taille = 96) {
  if (t < t0) return '';
  const k = clamp((t - t0) / .18), s = k < 1 ? mix(2.8, 1, E.in(k)) : 1 + .08 * Math.exp(-(t - t0 - .18) * 14) * Math.sin((t - t0) * 40);
  const w = mesureTexte(txt, taille) + 90;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" opacity="${clamp(k * 3)}">
    <rect x="${-w / 2}" y="${-taille * .85}" width="${w}" height="${taille * 1.5}" rx="18" fill="${coul}" fill-opacity=".1" stroke="${coul}" stroke-width="12"/>
    <rect x="${-w / 2 + 16}" y="${-taille * .85 + 16}" width="${w - 32}" height="${taille * 1.5 - 32}" rx="10" fill="none" stroke="${coul}" stroke-width="4"/>
    <text y="${taille * .32}" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="${taille}" fill="${coul}" letter-spacing="2">${txt}</text></g>`;
}
// mot-clé géant qui jaillit (rétention : renforce le mot fort de la réplique)
function motCle(x, y, txt, t, t0, d = .9, coul = '#ffd23f', taille = 110, rot = -4) {
  if (t < t0 || t > t0 + d) return '';
  const a = E.backS(clamp((t - t0) / .22)), b = clamp((t - t0 - d + .2) / .2);
  return `<g transform="translate(${x},${y - b * 30}) rotate(${rot}) scale(${a * (1 - b * .2)})" opacity="${1 - b}"><text text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="${taille}" fill="${coul}" stroke="#15181e" stroke-width="16" paint-order="stroke" stroke-linejoin="round">${txt}</text></g>`;
}
function coeur(x, y, s, coul = '#ff5d73', o = 1) { return `<path transform="translate(${x},${y}) scale(${s})" d="M0,18 C-30,-6 -24,-34 -6,-30 C2,-28 0,-20 0,-18 C0,-20 -2,-28 6,-30 C24,-34 30,-6 0,18 Z" fill="${coul}" opacity="${o}"/>`; }
function mouche(x, y, t) { const a = Math.sin(t * 60) * .5 + .5; return `<g transform="translate(${x},${y})"><ellipse rx="10" ry="7" fill="#1b1f2a"/><ellipse cx="-6" cy="-8" rx="9" ry="${4 + a * 4}" fill="#cfe3ff" opacity=".8"/><ellipse cx="6" cy="-8" rx="9" ry="${4 + (1 - a) * 4}" fill="#cfe3ff" opacity=".8"/></g>`; }


// ---------- éléments propres à l'épisode 3 ----------
// horloge à chiffres lumineux (four, réveil) : affiche hh:mm, deux points qui clignotent
function horloge(x, y, txt, s = 1, coul = '#ff5a4a', t = 0) {
  const deux = Math.sin(t * Math.PI * 2) > -.2 ? 1 : .25;
  return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-190" y="-80" width="380" height="160" rx="26" fill="#0b0d12" stroke="#2b2f38" stroke-width="8"/>
    <text x="0" y="44" text-anchor="middle" font-family="Geist" font-weight="700" font-size="124" fill="${coul}" letter-spacing="6" style="filter:drop-shadow(0 0 14px ${coul})">${txt.replace(':', `<tspan opacity="${deux}">:</tspan>`)}</text></g>`;
}
// pouce mouillé (main du client) qui vient toucher l'écran
function pouce(x, y, rot = -30, appui = 0) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${1 - appui * .06})"><path d="M-46,10 C-50,-60 -30,-104 4,-106 C40,-108 52,-64 50,4 L60,420 L-70,420 Z" fill="#e9b48e" stroke="#b07a55" stroke-width="5"/>
    <path d="M-26,-60 C-24,-90 -6,-98 10,-97 C28,-96 34,-80 32,-58 C30,-42 -24,-40 -26,-60 Z" fill="#f6d2b8"/><circle cx="18" cy="-20" r="7" fill="#bfe3f7" opacity=".8"/><circle cx="-14" cy="20" r="5" fill="#bfe3f7" opacity=".7"/></g>`;
}
function onde(x, y, t, t0, coul = '#22a05a') { const a = clamp(1 - Math.abs(t - t0) / .14); return a > 0 ? `<circle cx="${x}" cy="${y}" r="${30 + (1 - a) * 70}" fill="none" stroke="${coul}" stroke-width="7" opacity="${a}"/>` : ''; }
// gouttes d'eau sur la vitre du téléphone (détail : l'écran est mouillé)
function gouttesVitre(t) {
  return [[-190, -300, 16], [150, -120, 11], [-90, 240, 13], [200, 380, 9], [40, -470, 8], [-230, 60, 7]].map(([x, y, r], i) =>
    `<g transform="translate(${x},${y + ((t * 6 + i * 13) % 40) * (i % 2)})"><ellipse rx="${r}" ry="${r * 1.15}" fill="#cfe9ff" opacity=".28"/><ellipse cx="${-r * .3}" cy="${-r * .35}" rx="${r * .3}" ry="${r * .22}" fill="#fff" opacity=".7"/></g>`).join('');
}
// eau qui monte en bas de l'image pendant que le client galère (fil conducteur visuel)
function eauMonte(t, niveau) {
  if (niveau <= 0) return '';
  const y = 1920 - niveau, pts = [];
  for (let x = 0; x <= 1080; x += 40) pts.push(`${x},${(y + Math.sin(x / 70 + t * 4) * 10 + Math.sin(x / 31 - t * 6) * 5).toFixed(1)}`);
  return `<path d="M0,1920 L${pts.join(' L')} L1080,1920 Z" fill="#3d8fd1" opacity=".55"/><path d="M${pts.join(' L')}" fill="none" stroke="#bfe3f7" stroke-width="6" opacity=".8"/>
    ${[0, 1, 2, 3, 4].map(i => { const u = ((t * .8 + i * .21) % 1); return `<circle cx="${(i * 227 + 90) % 1080}" cy="${1920 - u * niveau}" r="${4 + i % 3 * 2}" fill="#e6f4ff" opacity="${(1 - u) * .7}"/>`; }).join('')}`;
}
function bulle(x, y, txt, s, coul = '#fff', encre = '#15181e', queue = 'bas') {
  const w = mesureTexte(txt, 40, 'Geist', 700) + 70;
  return `<g transform="translate(${x},${y}) scale(${s})"><rect x="${-w / 2}" y="-46" width="${w}" height="92" rx="46" fill="${coul}"/>
    ${queue === 'bas' ? `<path d="M-20,40 L0,74 L18,40 Z" fill="${coul}"/>` : ''}<text y="14" text-anchor="middle" font-family="Geist" font-weight="700" font-size="40" fill="${encre}">${txt}</text></g>`;
}

// ======================================================================================
function construireScenes() {
  $('defs').innerHTML = `
    <filter id="flouFond" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="pixel" x="0" y="0" width="100%" height="100%"><feFlood x="2" y="2" width="5" height="5"/><feComposite width="9" height="9"/><feTile result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/><feMorphology operator="dilate" radius="4"/></filter>
    <linearGradient id="gTitane" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2ded6"/><stop offset=".15" stop-color="#8e8a82"/><stop offset=".45" stop-color="#3a3835"/><stop offset=".7" stop-color="#55524d"/><stop offset=".9" stop-color="#a19c93"/><stop offset="1" stop-color="#e2ded6"/></linearGradient>
    <linearGradient id="gVerre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/></linearGradient>
    <linearGradient id="gOr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#f2c457"/><stop offset="1" stop-color="#d49a2a"/></linearGradient>
    <linearGradient id="gVieux" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d7fa8"/><stop offset="1" stop-color="#2d4a73"/></linearGradient>
    <radialGradient id="gHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe7a3" stop-opacity=".95"/><stop offset="1" stop-color="#ffe7a3" stop-opacity="0"/></radialGradient>
    <radialGradient id="gLampe" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffd59a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd59a" stop-opacity="0"/></radialGradient>
    <radialGradient id="gTele" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7fb6ff" stop-opacity=".55"/><stop offset="1" stop-color="#7fb6ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="gPouce" cx=".78" cy="1" r=".95"><stop offset="0" stop-color="#22c55e" stop-opacity=".55"/><stop offset=".55" stop-color="#22c55e" stop-opacity=".25"/><stop offset=".8" stop-color="#f2c457" stop-opacity=".18"/><stop offset="1" stop-color="#e5484d" stop-opacity=".22"/></radialGradient>
    <clipPath id="clipEcran"><rect x="-288" y="-610" width="576" height="1220" rx="80"/></clipPath>`;

  // ---------------- CUISINE DE NUIT (accroche, revanche) ----------------
  const carrelage = Array.from({ length: 8 }, (_, i) => Array.from({ length: 10 }, (_, j) => `<rect x="${-300 + j * 170}" y="${1420 + i * 120}" width="166" height="116" fill="${(i + j) % 2 ? '#2a3350' : '#323c5c'}"/>`).join('')).join('');
  calque('cuisine', `<g id="cu-cam">
    <rect x="-400" y="-400" width="1900" height="2800" fill="#1f2944"/>
    ${Array.from({ length: 9 }, (_, i) => `<rect x="${-300 + i * 180}" y="-400" width="4" height="1820" fill="#18203a"/>`).join('')}
    <g transform="translate(90,250)"><rect width="330" height="420" rx="16" fill="#0e1430" stroke="#3a4466" stroke-width="16"/><circle cx="230" cy="110" r="50" fill="#f4efd8"/><circle cx="212" cy="98" r="50" fill="#0e1430"/>
      ${[[60, 60], [120, 240], [260, 300], [80, 340]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff" opacity=".8"/>`).join('')}<path d="M165,0 v420 M0,210 h330" stroke="#3a4466" stroke-width="10"/></g>
    <g transform="translate(560,120)"><rect x="-4" y="0" width="8" height="160" fill="#2a2f3a"/><path d="M-90,160 L90,160 L60,230 L-60,230 Z" fill="#e8b84a"/><ellipse cx="0" cy="230" rx="60" ry="10" fill="#fff3c9"/></g>
    <path d="M560,240 L180,1500 L940,1500 Z" fill="url(#gLampe)"/>
    <g transform="translate(640,560)"><rect x="-230" y="-40" width="460" height="560" rx="20" fill="#d9dde4"/><rect x="-200" y="160" width="400" height="300" rx="14" fill="#1a1e26" stroke="#9aa1ab" stroke-width="8"/><rect x="-170" y="200" width="340" height="12" rx="6" fill="#3a404c"/>
      <g id="cu-horlogeFour"></g></g>
    ${carrelage}
    <g transform="translate(-60,1060)"><rect width="760" height="40" rx="8" fill="#c9b79c"/><rect x="20" y="40" width="720" height="380" fill="#8a6a4c"/>
      <rect x="40" y="60" width="330" height="340" rx="10" fill="#9b7a5a"/><g id="cu-porte"><rect x="390" y="60" width="330" height="340" rx="10" fill="#9b7a5a"/><circle cx="410" cy="230" r="10" fill="#e8d9c0"/></g>
      <rect x="400" y="70" width="310" height="320" fill="#1a1410" opacity=".85"/><path d="M500,70 v120 q0,40 40,40 h60 q30,0 30,30 v140" stroke="#b9c2cc" stroke-width="26" fill="none"/>
      <g transform="translate(200,-110)"><rect x="-90" y="0" width="180" height="110" rx="10" fill="#b9c2cc"/><path d="M40,0 v-70 q0,-26 -26,-26 h-40" stroke="#c9d1d9" stroke-width="18" fill="none" stroke-linecap="round"/></g></g>
    <ellipse id="cu-flaque" cx="560" cy="1520" rx="10" ry="4" fill="#3d8fd1" opacity=".6"/>
    <g id="cu-jet"></g>
    <g id="cu-client"></g>
    <g id="cu-fx"></g></g>
    <rect width="1080" height="1920" fill="#0a1030" opacity=".18" style="pointer-events:none"/>`);
  PERS.cl = new Pantin('cl', 'client'); $('cu-client').innerHTML = PERS.cl.svg();

  // ---------------- SALON DE GASPARD (« pas toi », écran partagé, revanche, fin) ----------------
  calque('salon', `<g id="sa-cam">
    <rect x="-400" y="-400" width="1900" height="2800" fill="#3b2a3e"/>
    ${Array.from({ length: 14 }, (_, i) => `<rect x="${-300 + i * 120}" y="-400" width="60" height="1830" fill="#402d44"/>`).join('')}
    <g transform="translate(120,300)"><rect width="300" height="220" rx="8" fill="#e8b84a"/><rect x="14" y="14" width="272" height="192" fill="#5f8fb0"/><path d="M14,206 L110,110 L170,160 L220,120 L286,190 L286,206 Z" fill="#3f6e4a"/><circle cx="230" cy="60" r="22" fill="#ffe7a3"/></g>
    <g transform="translate(820,560)"><rect x="-10" y="0" width="20" height="840" fill="#2b2230"/><path d="M-110,0 L110,0 L80,-150 L-80,-150 Z" fill="#f2c27a"/><path d="M-110,0 L110,0 L300,840 L-300,840 Z" fill="url(#gLampe)" opacity=".7"/></g>
    <rect x="-400" y="1430" width="1900" height="1000" fill="#5a3f2c"/>${[0, 1, 2, 3, 4].map(i => `<rect x="-400" y="${1450 + i * 90}" width="1900" height="5" fill="#4a3322"/>`).join('')}
    <g transform="translate(-40,1060)"><rect x="0" y="80" width="560" height="290" rx="40" fill="#c86a4a"/><rect x="0" y="0" width="560" height="160" rx="50" fill="#d97c5a"/><rect x="-30" y="90" width="80" height="250" rx="34" fill="#b85d3f"/><rect x="510" y="90" width="80" height="250" rx="34" fill="#b85d3f"/>
      <rect x="60" y="120" width="200" height="110" rx="30" fill="#e8b84a"/></g>
    <g transform="translate(760,1300)"><rect x="-120" y="0" width="240" height="24" rx="10" fill="#7a5233"/><rect x="-100" y="24" width="20" height="140" fill="#6a4529"/><rect x="80" y="24" width="20" height="140" fill="#6a4529"/>
      <g id="sa-tel" transform="translate(0,-8)"></g></g>
    <circle cx="200" cy="900" r="420" fill="url(#gTele)" opacity=".5"/>
    <g id="sa-gaspard"></g>
    <g id="sa-fx"></g></g>${lumiere('#ffd59a', '#140a20', .32)}`);
  PERS.gs = new Gaspard3D('gs'); $('sa-gaspard').innerHTML = PERS.gs.svg();

  // ---------------- TÉLÉPHONE DU CLIENT (gros plan) ----------------
  calque('gros', `<g id="te-cam">
    <g filter="url(#flouFond)"><rect x="-300" y="-300" width="1700" height="2600" fill="#1f2944"/><circle cx="560" cy="300" r="260" fill="#e8b84a" opacity=".35"/><rect x="-300" y="1300" width="1700" height="1000" fill="#2a3350"/><rect x="600" y="700" width="420" height="500" rx="20" fill="#d9dde4" opacity=".5"/></g>
    <g id="te-telPos" transform="translate(540,900) scale(.95)">${iphone('te-tel', '#fff')}</g>
    <g id="te-fx"></g></g>${lumiere('#bcd6ff', '#0a1030', .3)}`);

  // ---------------- ÉCRAN PARTAGÉ : le client appelle le concurrent, Gaspard attend ----------------
  calque('appel', `<g id="ap-haut"><g id="ap-hautIn"></g></g><g id="ap-bas"><g id="ap-basIn"></g></g><rect y="952" width="1080" height="16" fill="#15181e"/><g id="ap-fx"></g>`);

  // ---------------- URGENCE : partout, des téléphones qui cherchent ----------------
  calque('urgence', `<rect width="1080" height="1920" fill="#101521"/><circle cx="540" cy="900" r="760" fill="url(#gHalo)" opacity=".08"/>${[0, 1, 2, 3, 4, 5].map(i => `<g id="ur-m${i}" opacity="0">${iphoneMini(i)}</g>`).join('')}<g id="ur-cont"></g>`);

  // ---------------- POUCE : se lire d'une seule main ----------------
  calque('pouce', `<rect width="1080" height="1920" fill="#16314f"/>${Array.from({ length: 24 }, (_, i) => `<path d="M${i * 60 - 200},0 V1920" stroke="#fff" stroke-opacity=".04" stroke-width="2"/>`).join('')}
    <g id="po-cam"><g id="po-telPos" transform="translate(600,900) scale(.92)">${iphone('po-tel', '#f5f0e8')}</g><g id="po-main"></g><g id="po-gaspard"></g><g id="po-fx"></g></g>${lumiere('#d8ecff', '#081a38', .22)}`);
  PERS.gp = new Gaspard3D('gp'); $('po-gaspard').innerHTML = PERS.gp.svg();

  // ---------------- VITRINE : le nouveau site se construit ----------------
  calque('vitrine', `<g id="vi-cam"><rect x="-300" y="-300" width="1700" height="2600" fill="#1d4b84"/>
      ${Array.from({ length: 30 }, (_, i) => `<path d="M${-300 + i * 60},-300 V2300 M-300,${-300 + i * 90} H1400" stroke="#fff" stroke-opacity=".06" stroke-width="2"/>`).join('')}
      <circle cx="540" cy="760" r="760" fill="#3f7fc4" opacity=".3"/>
      <g transform="translate(470,820) scale(.96)">${iphone('vi-tel', '#f5f0e8')}</g>
      <g id="vi-gaspard"></g><g id="vi-fx"></g></g>${lumiere('#d8ecff', '#081a38', .25)}`);
  PERS.gv = new Gaspard3D('gv'); $('vi-gaspard').innerHTML = PERS.gv.svg();

  // ---------------- FIN ----------------
  calque('fin', `<rect width="1080" height="1920" fill="#15181e"/><circle cx="540" cy="900" r="760" fill="url(#gHalo)" opacity=".12"/>
    <g id="fi-ga"></g>
    <g id="fi-a"><text x="540" y="380" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="100" fill="#fff">Tu te reconnais ?</text></g>
    <g id="fi-b"><text x="290" y="520" text-anchor="end" font-family="Bricolage" font-weight="700" font-size="60" fill="#cfc6b8">Écris</text><text x="502" y="520" font-family="Bricolage" font-weight="700" font-size="60" fill="#cfc6b8">en commentaire</text></g>
    <g id="fi-pill"><g id="fi-pillIn"><rect x="-96" y="-50" width="192" height="96" rx="26" fill="#e8b84a"/><text x="0" y="22" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="64" fill="#15181e">SITE</text></g></g>
    <g id="fi-logo"><image href="logo-aurea-media-clair.png" x="380" y="1640" width="320" height="112"/><text x="540" y="1800" text-anchor="middle" font-family="Geist" font-size="32" fill="#8a8478">aurea-media.fr</text></g>
    <g id="fi-fx"></g>`);
  PERS.gf = new Gaspard3D('gf'); $('fi-ga').innerHTML = PERS.gf.svg();

  calque('ui', `<g id="ui-fx"></g>`);
  for (const pre of ['te', 'po', 'vi']) $(`${pre}-tel-ecran`).innerHTML = ecranWeb(pre);
}

// ======================================================================================
const T = {};
function reperes() {
  T.pt = M('l00', 10) - .08;                 // « et ce ne sera pas toi » : on passe chez Gaspard
  T.tamp = M('l00', 14) - .02;               // tampon PAS TOI
  T.tel = P('l01') - .12; T.ap = P('l07') - .1; T.ur = P('l08') - .1; T.po = P('l09') - .1; T.vi = P('l10') - .1;
  T.re = P('l11') - .1;                       // revanche : 22:02, le client appuie sur le bouton de Gaspard
  T.so = M('l11', 3) - .1;                   // « Et cette fois » : le téléphone de Gaspard sonne
  T.sd = P('l12') - .1; T.fin = CAL.finTexte;
}
function rendre(t) {
  if (!T.pt) reperes();
  for (const id in L) vis(L[id], false);
  vis(L.ui, true);
  $('flash').style.opacity = 0; $('fondu').style.opacity = 0;
  for (const id in L) { L[id].removeAttribute('filter'); tr(L[id], ''); op(L[id], 1); }
  const flash = v => { $('flash').style.opacity = Math.max(+$('flash').style.opacity, v); };
  let ui = ''; window._ui = '';
  if (t < T.pt) { vis(L.cuisine, true); rCuisine(t, 'fuite'); }
  if (t >= T.pt && t < T.tel) { vis(L.salon, true); rSalon(t, 'attend'); }
  if (t >= T.tel && t < T.ap) { vis(L.gros, true); rTel(t, 'galere'); }
  if (t >= T.ap && t < T.ur) { vis(L.appel, true); rAppel(t); }
  if (t >= T.ur && t < T.po) { vis(L.urgence, true); rUrgence(t); }
  if (t >= T.po && t < T.vi) { vis(L.pouce, true); rPouce(t); }
  if (t >= T.vi && t < T.re) { vis(L.vitrine, true); rVitrine(t); }
  if (t >= T.re && t < T.so) { vis(L.gros, true); rTel(t, 'revanche'); }
  if (t >= T.so && t < T.fin) { vis(L.salon, true); rSalon(t, t < T.sd ? 'sonne' : 'fier'); }
  if (t >= T.fin) { vis(L.fin, true); rFin(t); }
  // transitions : flash bref à chaque changement de plan, lignes de vitesse sur les entrées du téléphone
  for (const c of [T.pt, T.ap, T.ur, T.po, T.vi, T.so]) flash(.5 * (1 - Math.abs(t - c) / .08));
  $('fondu').style.opacity = Math.max(clamp(1 - Math.abs(t - T.fin) / .2), clamp((t - CAL.duree + .3) / .3));
  ui += lignesVitesse(t, T.tel - .05, .4, 540, 960, '#fff', .6) + lignesVitesse(t, T.re - .05, .4, 540, 960, '#fff', .6);
  // l'eau monte pendant toute la galère du client (cuisine puis téléphone), et redescend quand il a appelé quelqu'un
  if ((t >= T.tel && t < T.ap)) ui += eauMonte(t, mix(40, 230, clamp((t - T.tel) / (T.ap - T.tel))));
  ui += window._ui;
  $('ui-fx').innerHTML = ui;
  rendreSousTitres(t);
  if (t >= T.fin - .05) $('st').style.opacity = 0;
  $('progression').firstElementChild.style.width = (clamp(t / CAL.duree) * 100) + '%';
}

// ---------------------------------- CUISINE ----------------------------------
function rCuisine(t, mode) {
  let fx = '';
  // ouverture : gros plan sur l'horloge du four (21:59 → 22:00), puis recul brutal sur la cuisine inondée
  const bascule = .32, recul = M('l00', 2) - .05, jet0 = M('l00', 3) - .12;
  const cam = piste(t, [[0, { x: 640, y: 720, z: 3.1 }], [recul, { x: 640, y: 740, z: 2.9 }, E.sine], [jet0 + .1, { x: 560, y: 1020, z: 1.08 }, E.expoIo], [T.pt, { x: 600, y: 1060, z: 1.22 }, E.sine]]);
  const sh = t > jet0 ? tremble(t, jet0, 16, .3) : { x: 0, y: 0, r: 0 };
  camera('cu-cam', cam.x + bruit(t, 2) * 3, cam.y + bruit(t, 3) * 3, cam.z, 0, sh);
  const heure = t < bascule ? '21:59' : '22:00', flip = clamp(1 - Math.abs(t - bascule) / .06);
  $('cu-horlogeFour').innerHTML = horloge(0, 70, heure, .9 * (1 + flip * .08), '#ff5a4a', t);
  // jet d'eau sous l'évier : arcs de gouttes, flaque qui grandit
  let jet = '';
  if (t > jet0) {
    const k = clamp((t - jet0) / .25);
    for (let i = 0; i < 44; i++) {
      const u = ((t * 1.9 + i * .0831) % 1), a = -1.35 + (i % 9) * .12, v = 1150 * k;
      const x = 500 + Math.cos(a) * v * u * .9, y = 1250 + Math.sin(a) * v * u * .8 + 1100 * u * u;
      if (y < 1520) jet += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(10 + (i % 3) * 5) * (1 - u * .4)}" fill="#8fd3ff" opacity="${.85 - u * .3}"/>`;
    }
    jet += `<path d="M470,1250 q40,-70 ${120 * k},-60" stroke="#bfe3f7" stroke-width="${26 * k}" fill="none" stroke-linecap="round" opacity=".9"/><path d="M470,1250 q60,-120 ${200 * k},-110" stroke="#8fd3ff" stroke-width="${14 * k}" fill="none" stroke-linecap="round" opacity=".7"/>`;
  }
  $('cu-jet').innerHTML = jet;
  const fl = clamp((t - jet0) / 2.5);
  attr('cu-flaque', 'rx', 10 + 420 * fl); attr('cu-flaque', 'ry', 4 + 40 * fl);
  // le client paniqué : main sur la tête, téléphone dans l'autre main
  const pan = t > jet0;
  PERS.cl.poser({ x: mix(1350, 860, E.out(clamp((t - recul) / .35))), y: 1640, s: .98, tourne: -.4, cligne: clignementG(t, 4), regardX: -1, bouche: pan ? 'cri' : 'ferme', oeil: pan ? 1.25 : 1, sourcils: pan ? 1.2 : 0, sueur: pan ? 1 : 0,
    mainG: pan ? { x: -70, y: -560 + Math.sin(t * 9) * 10 } : { x: -118, y: -322 }, coudeG: 1, mainD: { x: 160, y: -420 }, coudeD: -1, formeD: 'tel', bob: pan ? Math.abs(Math.sin(t * 9)) * -10 : 0 });
  if (t > jet0) fx += onomatopee(330, 980, 'PSCHHH !', t, jet0, .9, '#8fd3ff', 104, -8) + poussiere(500, 1250, t, jet0, 7, 1.2, '#bfe3f7', .6);
  window._ui += motCle(540, 330, '22 H', t, bascule, Math.max(.6, recul - .05), '#ff5a4a', 170, -4);
  $('cu-fx').innerHTML = fx;
}

// ---------------------------------- SALON DE GASPARD ----------------------------------
function telTable(t, sonne, ecran) {
  const vib = sonne ? Math.sin(t * 70) * 5 : 0;
  return `<g transform="translate(${vib},0) rotate(${vib * .6})"><rect x="-70" y="-22" width="140" height="26" rx="10" fill="#15181e"/>
    <rect x="-62" y="-19" width="124" height="20" rx="6" fill="${ecran}"/></g>`;
}
function rSalon(t, mode) {
  let fx = '', cam, sh = { x: 0, y: 0, r: 0 };
  const g = { x: 400, y: 1600, s: .95, cligne: clignementG(t, 6), queue: Math.sin(t * 3) * 6, tourne: .3, ombre: .25 };
  if (mode === 'attend') {
    // 22 h chez Gaspard : tasse de tisane, le téléphone reste muet sur la table. Tampon PAS TOI.
    cam = piste(t, [[T.pt, { x: 520, y: 1100, z: 1.3 }], [T.tel, { x: 520, y: 1080, z: 1.42 }, E.sine]]);
    Object.assign(g, { bouche: 'sourire', paup: .3, sourcils: 0, regardX: .6, regardY: .3, mainG: { x: -170, y: -330 }, objetG: 'tasse', formeG: 'tient', coudeG: 1, mainD: { x: 210, y: -170 } });
    $('sa-tel').innerHTML = telTable(t, false, '#1c2230');
    if (t >= T.tamp) { sh = tremble(t, T.tamp, 24, .3); window._ui += tampon(540, 640, 'PAS TOI.', '#e5484d', t, T.tamp, -8, 110); }
    fx += onomatopee(760, 1120, 'zzz', t, T.pt + .1, 2, '#cfc6b8', 50, 0);
  } else if (mode === 'sonne') {
    // la revanche : le téléphone vibre, Gaspard bondit, décroche, rit
    cam = piste(t, [[T.so, { x: 620, y: 1120, z: 1.5 }], [T.so + .5, { x: 580, y: 1080, z: 1.3 }, E.out], [T.sd, { x: 560, y: 1060, z: 1.26 }, E.sine]]);
    const prend = T.so + .55, s = saut(t, T.so + .1, .22, 200);
    $('sa-tel').innerHTML = t < prend ? telTable(t, true, '#22c55e') : '';
    Object.assign(g, { x: mix(400, 620, E.io(clamp((t - T.so) / .5))), y: 1600 + s.y, sx: s.sx, sy: s.sy, bouche: t > prend ? 'rire' : 'o', oeil: 1.15, paup: 0, sourcils: 1,
      mainG: { x: -170, y: -330 }, objetG: 'tasse', formeG: 'tient', coudeG: 1, mainD: t > prend ? { x: 165, y: -405 } : { x: 230, y: -300 }, objetD: t > prend ? 'tel' : undefined, formeD: t > prend ? 'tient' : 'ouverte', telCeinture: false, regardX: .4 });
    if (t < prend) fx += vibrations(760, 1290, t, true, 90, '#22c55e') + onomatopee(800, 1040, 'DRIIING !', t, T.so, .7, '#ffd23f', 100, 8);
    // éclaboussure de tisane quand il bondit (détail comique)
    for (let i = 0; i < 6; i++) { const u = clamp((t - T.so - .15) / .5); if (u > 0 && u < 1) fx += `<circle cx="${400 - 170 + (i - 3) * 22 + u * (i - 3) * 30}" cy="${1600 - 330 * .95 - 60 - Math.sin(u * Math.PI) * 120 + u * 60}" r="7" fill="#c98d3a" opacity="${1 - u}"/>`; }
    fx += etincelles(620, 1100, t, prend, 10, 300, '#ffd23f', .8);
    if (t > prend + .2) fx += bulle(840, 820, 'Gaspard, j\'écoute !', apparition(t, prend + .2, .3), '#fff', '#15181e');
  } else {
    // fin douce : Gaspard fier, le téléphone en main affiche son site
    cam = piste(t, [[T.sd, { x: 560, y: 1040, z: 1.3 }], [T.fin, { x: 560, y: 1000, z: 1.42 }, E.sine]]);
    $('sa-tel').innerHTML = '';
    Object.assign(g, { x: 560, y: 1600, s: 1.02, tourne: .15, bouche: 'sourire', paup: .12, sourcils: .5, mainD: { x: 230, y: -330 }, formeD: 'pouce', coudeD: 1, mainG: { x: -165, y: -405 }, objetG: 'tel', formeG: 'tient', telCeinture: false });
    const k = M('l12', 9) - .1;
    fx += motCle(560, 560, 'Dans la poche.', t, k, 1.5, '#ffd23f', 96, -3) + etincelles(560, 700, t, k + .05, 10, 300, '#ffd23f', 1);
  }
  camera('sa-cam', cam.x + bruit(t, 11) * 3, cam.y + bruit(t, 12) * 3, cam.z, 0, sh);
  PERS.gs.poser(g);
  $('sa-fx').innerHTML = fx;
}

// ---------------------------------- TÉLÉPHONE DU CLIENT (vraies pages capturées dans un navigateur iPhone) ----------------------------------
// Écran SVG de 576 px de large = 390 points iOS. Barre d'état 47 pt, barre Safari en bas 82 pt.
const KP = 576 / 390, Y0 = -610 + 47 * KP, YB = 610 - 82 * KP;
const CAP = 'sites/captures/';
// calques d'écran créés une seule fois (images décodées avant le rendu), puis seulement déplacés / affichés
function ecranWeb(pre) {
  const img = (n, h, extra = '') => `<image href="${CAP}${n}.webp" x="0" y="0" width="576" height="${h}" preserveAspectRatio="none" ${extra}/>`;
  return `<rect x="-288" y="-610" width="576" height="1220" fill="#fff"/>
    <g id="${pre}-c-marque" style="display:none" transform="translate(-288,${Y0})">${img('google-marque', 698 * KP)}</g>
    <g id="${pre}-c-local" style="display:none" transform="translate(-288,${Y0})">${img('google-local', 909 * KP)}</g>
    <g id="${pre}-c-vieux" style="display:none">${img('vieux', 1669 * 576 / 980)}</g>
    <g id="${pre}-c-nouveau" style="display:none">${img('nouveau', 1419 * KP)}</g>
    <g id="${pre}-c-construit" style="display:none"><rect x="-288" y="-610" width="576" height="1220" fill="#f6f2ea"/>
      ${['metier', 'photos', 'zone'].map(b => `<rect id="${pre}-ph-${b}" x="-276" y="6" width="552" height="${window.POS.nouveau[b].h * KP - 12}" rx="22" fill="#efe9de" stroke="#c9bfae" stroke-width="3" stroke-dasharray="12 10"/>
        <g id="${pre}-b-${b}"><image href="${CAP}nouveau-${b}.webp" x="-288" y="0" width="576" height="${window.POS.nouveau[b].h * KP}"/></g>`).join('')}</g>
    <g id="${pre}-c-bouton" style="display:none" transform="translate(${-288 + 12 * KP},${YB - 70 * KP})"><image href="${CAP}nouveau-bouton.webp" width="${366 * KP}" height="${58 * KP}"/></g>
    <g id="${pre}-dyn"></g><rect id="${pre}-haut" x="-288" y="-610" width="576" height="${47 * KP}" fill="#fff"/>
    <g id="${pre}-safari"><rect x="-288" y="${YB}" width="576" height="${610 - YB}" fill="#f6f6f8" fill-opacity=".97"/><rect x="-288" y="${YB}" width="576" height="1.5" fill="#d1d1d6"/>
      <rect x="-262" y="${YB + 12}" width="524" height="56" rx="17" fill="#e6e6ea"/>
      <text x="-244" y="${YB + 48}" font-family="Geist" font-size="19" font-weight="600" fill="#1c1c1e">A<tspan font-size="25">A</tspan></text>
      <text id="${pre}-dom" x="0" y="${YB + 48}" text-anchor="middle" font-family="Geist" font-size="23" fill="#1c1c1e"></text>
      <path d="M236,${YB + 30} a11,11 0 1 1 -3.5,-8 M233,${YB + 22} v-8 h8" fill="none" stroke="#1c1c1e" stroke-width="2.6" stroke-linecap="round" transform="translate(0,6)"/>
      <rect id="${pre}-prog" x="-262" y="${YB + 64}" width="0" height="4" rx="2" fill="#0a84ff"/>
      <g fill="none" stroke="#0a84ff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,${YB + 98})">
        <path d="M-224,-11 l-11,11 l11,11"/><path d="M-128,-11 l11,11 l-11,11" stroke="#b9b9be"/><path d="M-12,-2 v-17 M-19,-12 l7,-7 l7,7 M-20,-6 h-4 v22 h24 v-22 h-4"/>
        <path d="M96,-14 c10,-3 18,-3 24,2 c6,-5 14,-5 24,-2 v26 c-10,-3 -18,-3 -24,2 c-6,-5 -14,-5 -24,-2 z M120,-12 v26"/><rect x="200" y="-14" width="22" height="22" rx="4"/><path d="M206,-18 h20 v20"/></g>
      <rect x="-67" y="601" width="134" height="5" rx="2.5" fill="#111"/></g>`;
}
function montrer(pre, couche) { for (const c of ['marque', 'local', 'vieux', 'nouveau', 'construit', 'bouton']) $(`${pre}-c-${c}`).style.display = (Array.isArray(couche) ? couche.includes(c) : couche === c) ? '' : 'none'; }
function barreEtat(pre, heure, clair) { op(`${pre}-haut`, clair ? 0 : .96); const h = $(`${pre}-tel-heure`); if (h) { h.textContent = heure; h.setAttribute('fill', clair ? '#fff' : '#15181e'); } const ic = $(`${pre}-tel-icones`); if (ic) ic.setAttribute('fill', clair ? '#fff' : '#15181e'); }
function rTel(t, mode) {
  let dyn = '', fx = '', cam;
  const bx = 540, by = 900, sc = .95, pre = 'te';
  const versEcran = (x, y) => ({ x: bx + x * sc, y: by + y * sc });   // coordonnées écran → image finale
  const minute = mode === 'galere' ? (t < P('l06') ? '22:00' : '22:01') : '22:02';
  if (mode === 'galere') {
    const tTap = M('l01', 4) - .15;
    const ph = t < P('l02') - .1 ? 'google' : t < P('l05') - .1 ? 'vieux' : t < P('l06') - .12 ? 'charge' : 'rival';
    cam = piste(t, [[T.tel, { x: 540, y: 900, z: 1.0 }], [P('l02'), { x: 540, y: 820, z: 1.05 }], [M('l02', 6) - .2, { x: 540, y: 620, z: 1.55 }, E.expoIo], [P('l03') - .05, { x: 540, y: 640, z: 1.45 }, E.sine],
      [P('l04'), { x: 540, y: 900, z: 1.0 }, E.io], [M('l04', 5) - .2, { x: 540, y: 980, z: 1.35 }, E.expoIo], [P('l05') - .1, { x: 540, y: 980, z: 1.35 }], [P('l05') + .2, { x: 540, y: 900, z: 1.0 }, E.io],
      [P('l06') + .2, { x: 540, y: 900, z: 1.02 }], [T.ap, { x: 540, y: 940, z: 1.22 }, E.sine]]);
    camera('te-cam', cam.x + bruit(t, 31) * 4, cam.y + bruit(t, 32) * 4, cam.z);
    if (ph === 'google') {
      montrer(pre, 'marque'); $('te-dom').textContent = '🔒 google.com'; attr('te-prog', 'width', 0); barreEtat(pre, minute, false);
      const lx = -288 + 195 * KP, ly = Y0 + 228 * KP, p = versEcran(lx, ly), k = E.io(clamp((t - tTap + .45) / .45));
      dyn += `<rect x="${-288 + 10 * KP}" y="${Y0 + 136 * KP}" width="${370 * KP}" height="${125 * KP}" rx="14" fill="#1a73e8" opacity="${.12 * clamp(1 - Math.abs(t - tTap) / .25)}"/>`;
      fx += pouce(mix(1000, p.x + 40, k), mix(1750, p.y + 30, k), -30, clamp(1 - Math.abs(t - tTap) / .1)) + onde(p.x, p.y, t, tTap, '#1a73e8');
      window._ui += motCle(540, 270, 'Trouvé !', t, M('l01', 4) - .05, .8, '#ffd23f', 96, -4);
    } else if (ph === 'vieux') {
      montrer(pre, 'vieux'); $('te-dom').textContent = '⚠ Non sécurisé — gaspard-btp.fr'; barreEtat(pre, minute, false);
      const z0 = M('l03', 0) - .05, d0 = M('l03', 3) - .1, c0 = M('l03', 6) - .1, b0 = P('l04') - .1;
      // chargement de la page (barre bleue), puis zoom au doigt, défilement, recherche du numéro
      attr('te-prog', 'width', t < P('l02') + .5 ? 524 * E.out(clamp((t - P('l02') + .1) / .6)) : 0);
      const v = piste(t, [[P('l02'), { z: 1, x: 0, y: 0 }], [z0, { z: 1, x: 0, y: 0 }], [z0 + .45, { z: 3, x: 288 - 250 * 3, y: -120 }, E.out], [d0, { z: 3, x: 288 - 250 * 3, y: -160 }], [d0 + .8, { z: 3, x: 288 - 300 * 3, y: -861 }, E.io],
        [c0, { z: 1.6, x: 288 - 288 * 1.6, y: -300 }, E.io], [b0, { z: 1.6, x: 288 - 288 * 1.6, y: -420 }, E.io], [M('l04', 5) - .2, { z: 2.2, x: 288 - 288 * 2.2, y: -484 }, E.io]]);
      tr('te-c-vieux', `translate(${-288 + v.x},${Y0 + v.y}) scale(${v.z})`);
      if (t > z0 - .3 && t < z0 + .7) { const k = E.out(clamp((t - z0) / .45)), p = versEcran(0, 0); fx += `<circle cx="${p.x - 30 - k * 160}" cy="${p.y + 30 + k * 120}" r="38" fill="#fff" opacity=".35" stroke="#fff" stroke-width="4"/><circle cx="${p.x + 30 + k * 160}" cy="${p.y - 30 - k * 120}" r="38" fill="#fff" opacity=".35" stroke="#fff" stroke-width="4"/>`; }
      if (t > d0 - .1 && t < c0 + .6) { const u = ((t - d0) % .7) / .7, p = versEcran(120, 300 - u * 500); fx += `<circle cx="${p.x}" cy="${p.y}" r="36" fill="#fff" opacity="${.4 * Math.sin(Math.PI * u)}" stroke="#fff" stroke-width="4"/>`; }
      window._ui += motCle(540, 270, 'minuscule', t, M('l02', 6) - .1, .9, '#ffd23f', 40, -3) + motCle(540, 270, 'MINUSCULE', t, M('l02', 6) + .8, .5, '#ffd23f', 120, -3);
      if (t > c0 && t < b0) for (let i = 0; i < 3; i++) fx += onomatopee([250, 820, 540][i], [520, 640, 380][i], '?', t, c0 + i * .2, .8, '#fff', 120, (i - 1) * 12);
      if (t > b0) {
        // le numéro est une image : il tape deux fois, rien ne se passe
        const nx = -288 + v.x + 288 * v.z, ny = Y0 + v.y + 534 * v.z, n = versEcran(nx, ny);
        const tap1 = M('l04', 9) - .25, tap2 = tap1 + .4, k = E.io(clamp((t - tap1 + .45) / .45));
        dyn += `<rect x="${nx - 112 * v.z}" y="${ny - 18 * v.z}" width="${224 * v.z}" height="${36 * v.z}" rx="6" fill="none" stroke="#ffd23f" stroke-width="5" stroke-dasharray="12 9" opacity="${apparition(t, M('l04', 1), .3) * .95}"/>`;
        fx += pouce(mix(1000, n.x + 40, k), mix(1750, n.y + 30, k), -30, Math.max(clamp(1 - Math.abs(t - tap1) / .1), clamp(1 - Math.abs(t - tap2) / .1)));
        fx += onde(n.x, n.y, t, tap1, '#e5484d') + onde(n.x, n.y, t, tap2, '#e5484d');
        if (t > tap2 + .1) fx += `<g transform="translate(${n.x + 190},${n.y - 90}) scale(${apparition(t, tap2 + .1, .25)})"><circle r="48" fill="#e5484d"/><path d="M-18,-18 L18,18 M18,-18 L-18,18" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>`;
        window._ui += motCle(540, 300, 'IMPOSSIBLE', t, M('l04', 9) - .1, 1.1, '#e5484d', 104, -5) + onomatopee(800, 1240, 'tap tap', t, tap1, .9, '#fff', 54, 8);
      }
    } else if (ph === 'charge') {
      // il touche « Contact » : page blanche, la barre de chargement de Safari avance à peine, chrono géant
      montrer(pre, []); $('te-dom').textContent = '⚠ Non sécurisé — gaspard-btp.fr'; barreEtat(pre, minute, false);
      const u = clamp((t - P('l05') + .1) / (F('l05') - P('l05') + .3));
      attr('te-prog', 'width', 524 * (.1 + .25 * u));
      const s = Math.min(10, 1 + Math.floor(u * 10));
      fx += `<g transform="translate(540,330) scale(${1 + .06 * Math.sin(t * 20)})"><text text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="190" fill="#ffd23f" stroke="#15181e" stroke-width="18" paint-order="stroke">${s} s</text></g>`;
      fx += onomatopee(860, 1500, 'tic… tac…', t, P('l05'), 1.6, '#fff', 54, 6);
    } else {
      // retour sur Google : il cherche « plombier urgence clamart », Rénov Express en tête du pack local, bouton Appeler
      montrer(pre, 'local'); $('te-dom').textContent = '🔒 google.com'; attr('te-prog', 'width', 0); barreEtat(pre, minute, false);
      const g0 = P('l06') - .12, glisse = E.out(clamp((t - g0) / .3));
      tr('te-c-local', `translate(${-288 + (1 - glisse) * -576},${Y0})`);
      const tC = M('l06', 8) - .1, tApp = M('l06', 13) - .1, h = apparition(t, tC, .3);
      if (h > 0) dyn += `<rect x="${-288 + 6 * KP}" y="${Y0 + 386 * KP}" width="${378 * KP}" height="${158 * KP}" rx="18" fill="none" stroke="url(#gOr)" stroke-width="7" opacity="${clamp(h)}"/>`;
      if (h > 0) fx += onomatopee(860, 420, 'DING !', t, tC, .55, '#ffd23f', 90, 6);
      const ax = -288 + 66.7 * KP, ay = Y0 + 514 * KP, p = versEcran(ax, ay), k = E.io(clamp((t - tApp + .45) / .45));
      fx += pouce(mix(1000, p.x + 40, k), mix(1750, p.y + 30, k), -30, clamp(1 - Math.abs(t - tApp) / .1)) + onde(p.x, p.y, t, tApp, '#1a73e8');
      window._ui += motCle(540, 270, 'En un clic.', t, tApp - .05, 1, '#22c55e', 100, -4);
    }
  } else {
    // revanche à 22:02 : le nouveau site de Gaspard, il appuie sur « Appeler Gaspard »
    cam = piste(t, [[T.re, { x: 540, y: 900, z: 1.0 }], [T.so, { x: 540, y: 980, z: 1.15 }, E.sine]]);
    camera('te-cam', cam.x + bruit(t, 31) * 4, cam.y + bruit(t, 32) * 4, cam.z);
    montrer(pre, ['nouveau', 'bouton']); tr('te-c-nouveau', `translate(-288,${-610})`); $('te-dom').textContent = '🔒 gaspard-renovation.fr'; attr('te-prog', 'width', 0); barreEtat(pre, minute, true);
    const tApp = M('l11', 2) - .12, bx2 = -288 + 135 * KP, by2 = YB - 41 * KP, p = versEcran(bx2, by2), k = E.io(clamp((t - tApp + .45) / .45));
    fx += pouce(mix(1000, p.x + 40, k), mix(1750, p.y + 30, k), -30, clamp(1 - Math.abs(t - tApp) / .1)) + onde(p.x, p.y, t, tApp);
    fx += horloge(540, 230, '22:02', .8 * apparition(t, T.re, .3), '#22c55e', t);
  }
  $('te-dyn').innerHTML = dyn + gouttesVitre(t);
  $('te-fx').innerHTML = fx;
}

// ---------------------------------- ÉCRAN PARTAGÉ ----------------------------------
function rAppel(t) {
  const u = t - T.ap, k = E.out(clamp(u / .3));
  tr('ap-haut', `translate(0,${(1 - k) * -960})`); tr('ap-bas', `translate(0,${(1 - k) * 960})`);
  // chrono « 30 secondes plus tard »
  const ch = Math.min(30, Math.round(30 * E.out(clamp(u / .9))));
  // haut : le client, soulagé, au téléphone avec Rénov Express
  $('ap-hautIn').innerHTML = `<rect width="1080" height="960" fill="#1f2944"/><path d="M560,0 L200,960 L920,960 Z" fill="url(#gLampe)" opacity=".7"/><rect y="820" width="1080" height="140" fill="#2a3350"/><g id="ap-cl"></g>
    <text x="60" y="120" font-family="Geist" font-weight="700" font-size="34" fill="#aab3c5">Appel en cours · Rénov Express</text><text x="60" y="176" font-family="Geist" font-weight="700" font-size="50" fill="#7ee0a0">00:${String(ch).padStart(2, '0')}</text>`;
  if (!PERS.ca) { PERS.ca = new Pantin('ca', 'client'); }
  $('ap-cl').innerHTML = PERS.ca.svg();
  PERS.ca.poser({ x: 700, y: 1040, s: .78, tourne: -.3, cligne: clignementG(t, 2), bouche: Math.sin(t * 12) > 0 ? 'a' : 'sourire', sourcils: .5, regardX: -.6, mainD: { x: 60, y: -560 }, coudeD: 1, formeD: 'tel', mainG: { x: -118, y: -322 }, ombre: 0 });
  let fx = bulle(320, 560, 'Demain 8 h ? Parfait !', apparition(t, M('l07', 6) - .3, .3), '#fff', '#15181e');
  fx += motCle(540, 300, '30 s', t, T.ap + .05, .9, '#ffd23f', 150, -6);
  // bas : Gaspard dans son salon, téléphone muet, mouche (le rival a décroché)
  $('ap-basIn').innerHTML = `<rect y="960" width="1080" height="960" fill="#3b2a3e"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 120}" y="960" width="60" height="960" fill="#402d44"/>`).join('')}<rect y="1700" width="1080" height="220" fill="#5a3f2c"/><g id="ap-g"></g>`;
  if (!PERS.ga) { PERS.ga = new Gaspard3D('ga'); }
  $('ap-g').innerHTML = PERS.ga.svg();
  PERS.ga.poser({ x: 540, y: 1890, s: .74, tourne: .1, cligne: clignementG(t, 7), bouche: 'plat', paup: .35, sourcils: -.2, froncer: .3, regardX: .4, regardY: .5,
    mainD: { x: 150, y: -330 }, objetD: 'tel', formeD: 'tient', telCeinture: false, mainG: { x: -170, y: -330 }, objetG: 'tasse', formeG: 'tient', ombre: 0 });
  const mx = 540 + Math.sin(t * 2.3) * 300, my = 1240 + Math.sin(t * 4.1) * 120;
  fx += mouche(mx, my, t) + onomatopee(mx + 90, my - 60, 'bzzz…', t, T.ap + .4, 2, '#cfc6b8', 44, 0) + motCle(540, 1060, '…', t, M('l07', 6), 1.2, '#fff', 120, 0);
  $('ap-fx').innerHTML = fx;
}

// ---------------------------------- URGENCE ----------------------------------
const REQ = ["fuite d'eau urgent", 'plombier ouvert ce soir', 'chauffe-eau en panne', 'volet roulant bloqué', 'serrurier maintenant', 'dégât des eaux que faire'];
function rUrgence(t) {
  const req = REQ;
  let s = '';
  req.forEach((r, i) => {
    const t0 = T.ur + .1 + i * ((F('l08') - T.ur - .6) / req.length), k = E.backS(clamp((t - t0) / .3));
    if (k <= 0) { op(`ur-m${i}`, 0); return; }
    const x = 190 + (i % 3) * 350, y = 640 + Math.floor(i / 3) * 640, flot = Math.sin(t * 2 + i) * 8;
    tr(`ur-m${i}`, `translate(${x},${y + flot}) scale(${k})`); op(`ur-m${i}`, 1);
  });
  const ug = M('l08', 10) - .1;
  if (t > ug) s += `<rect width="1080" height="1920" fill="#e5484d" opacity="${.18 * Math.max(0, Math.sin((t - ug) * 9))}"/>`;
  s += motCle(540, 260, 'Sur leur téléphone', t, M('l08', 5) - .1, Math.max(.6, ug - M('l08', 5)), '#fff', 80, -3) + motCle(540, 260, 'L\'URGENCE', t, ug, 1.4, '#e5484d', 124, -4);
  $('ur-cont').innerHTML = s;
}
// petit iPhone avec une vraie capture de recherche Google (haut d'écran)
function iphoneMini(i) {
  const w = 300, h = 300 * 664 / 390;
  return `<rect x="${-w / 2 - 10}" y="${-h / 2 - 34}" width="${w + 20}" height="${h + 60}" rx="44" fill="url(#gTitane)"/><rect x="${-w / 2 - 4}" y="${-h / 2 - 28}" width="${w + 8}" height="${h + 48}" rx="40" fill="#000"/>
    <rect x="${-w / 2}" y="${-h / 2 - 24}" width="${w}" height="${h + 40}" rx="36" fill="#fff"/><image href="${CAP}urgence-${i}.webp" x="${-w / 2}" y="${-h / 2 + 2}" width="${w}" height="${h}"/>
    <rect x="-34" y="${-h / 2 - 18}" width="68" height="20" rx="10" fill="#000"/>
    <g transform="translate(0,${h / 2 + 62})"><rect x="-158" y="-30" width="316" height="60" rx="30" fill="#fff"/><text y="9" text-anchor="middle" font-family="Geist" font-weight="700" font-size="${REQ[i].length > 18 ? 22 : 26}" fill="#15181e">${REQ[i]}</text></g><text x="${-w / 2 + 26}" y="${-h / 2 - 4}" font-family="Geist" font-weight="600" font-size="13" fill="#15181e">22:00</text>`;
}

// ---------------------------------- POUCE : se lire d'une seule main ----------------------------------
function rPouce(t) {
  const u = t - T.po;
  camera('po-cam', 560, 920, mix(1.0, 1.06, clamp(u / 3)));
  montrer('po', ['nouveau', 'bouton']); tr('po-c-nouveau', 'translate(-288,-610)'); $('po-dom').textContent = '🔒 gaspard-renovation.fr'; attr('po-prog', 'width', 0); barreEtat('po', '22:01', true);
  const z = E.out(clamp((t - M('l09', 5) + .1) / .4));
  $('po-dyn').innerHTML = `<rect x="-288" y="-610" width="576" height="1220" fill="url(#gPouce)" opacity="${z}"/>` + (z > 0 ? `<g opacity="${z}"><rect x="40" y="250" width="200" height="44" rx="22" fill="#fff" fill-opacity=".9"/><text x="140" y="280" text-anchor="middle" font-family="Geist" font-weight="700" font-size="24" fill="#15181e">zone du pouce</text></g>` : '');
  const a = Math.sin(clamp((t - M('l09', 9)) / 1.2) * Math.PI * 2) * 22;
  $('po-main').innerHTML = `<g transform="translate(860,1520)"><path d="M-160,40 C-200,160 -120,420 40,420 L220,420 L240,60 C200,-20 -60,-40 -160,40 Z" fill="#e9b48e" stroke="#b07a55" stroke-width="6"/>
    <g transform="translate(-120,60) rotate(${-40 + a})"><path d="M0,0 C-20,-120 -10,-220 30,-250 C70,-270 90,-230 80,-170 L60,10 Z" fill="#e9b48e" stroke="#b07a55" stroke-width="6"/><path d="M14,-210 C18,-240 50,-250 64,-226 C70,-210 60,-196 40,-196 C26,-196 14,-200 14,-210 Z" fill="#f6d2b8"/></g></g>`;
  $('po-fx').innerHTML = motCle(560, 230, 'Une seule main', t, M('l09', 5) - .1, Math.min(1.2, M('l09', 9) - M('l09', 5) - .1), '#ffd23f', 92, -4) + motCle(560, 230, 'Le pouce 👍', t, M('l09', 9) - .1, 1, '#22c55e', 100, 4);
  PERS.gp.poser({ x: 230, y: 1760, s: .74, tourne: .45, cligne: clignementG(t, 9), bouche: Math.sin(t * 10) > .3 && t < F('l09') ? 'ouvert' : 'sourire', sourcils: .6, regardX: .9,
    mainD: { x: 260, y: -460 }, formeD: 'pointe', coudeD: 1, mainG: { x: -210, y: -170 }, ombre: 0 });
}

// ---------------------------------- VITRINE : le vrai nouveau site se construit bloc par bloc ----------------------------------
function rVitrine(t) {
  const u = t - T.vi;
  camera('vi-cam', 560 + bruit(t, 21) * 2, 880 + bruit(t, 22) * 2, mix(1.0, 1.08, clamp(u / 4)));
  const mots = [M('l10', 1), M('l10', 5), M('l10', 7), M('l10', 10)];   // métier, photos, zone, bouton
  const P0 = window.POS.nouveau, blocs = ['metier', 'photos', 'zone'];
  // défilement pour garder le bloc en cours bien visible
  const sy = piste(t, [[T.vi, 0], [mots[1] - .1, 0], [mots[1] + .3, 300, E.io], [mots[2] - .1, 300], [mots[2] + .3, 560, E.io]]);
  blocs.forEach((b, i) => {
    const r = P0[b], k = E.backS(clamp((t - mots[i] + .15) / .3)), y = -610 + (r.y - sy) * KP, hh = r.h * KP;
    attr(`vi-ph-${b}`, 'y', y + 6); op(`vi-ph-${b}`, k <= 0 ? 1 : 0);
    tr(`vi-b-${b}`, `translate(0,${y + hh / 2}) scale(${Math.max(.001, k)}) translate(0,${-hh / 2})`); op(`vi-b-${b}`, k <= 0 ? 0 : 1);
  });
  montrer('vi', t > mots[3] - .15 ? ['construit', 'bouton'] : 'construit');
  $('vi-dom').textContent = '🔒 gaspard-renovation.fr'; attr('vi-prog', 'width', 0); barreEtat('vi', '22:01', sy < 200);
  const kb = E.backS(clamp((t - mots[3] + .15) / .3)); tr('vi-c-bouton', `translate(${-288 + 12 * KP + 183 * KP * (1 - kb)},${YB - 70 * KP + 29 * KP * (1 - kb)}) scale(${Math.max(.001, kb)})`);
  $('vi-dyn').innerHTML = '';
  let fx = '';
  const lab = ['MÉTIER EN GROS', 'PHOTOS', 'ZONE', 'BOUTON APPELER'];
  mots.forEach((m, i) => { fx += etincelles(470, [500, 700, 820, 1300][i], t, m, 7, 170, '#ffd23f', .6) + motCle(540, 230 + (i % 2) * 40, lab[i], t, m - .1, .8, '#ffd23f', 70, i % 2 ? 6 : -6); });
  $('vi-fx').innerHTML = fx;
  let dernier = -1; mots.forEach((m, i) => { if (t > m - .3) dernier = i; });
  const w = dernier >= 0 ? t - mots[dernier] : -1, geste = w > -.3 && w < .25;
  PERS.gv.poser({ x: 910, y: 1700, s: .72, tourne: -.4, cligne: clignementG(t, 9), bouche: geste ? 'ouvert' : 'sourire', sourcils: .5, regardX: -.9,
    mainG: geste ? { x: -250, y: -340 } : { x: -210, y: -170 }, coudeG: geste ? 1 : -1, mainD: t > mots[3] + .4 ? { x: 230, y: -330 } : { x: 210, y: -170 }, formeD: t > mots[3] + .4 ? 'pouce' : 'ouverte', ombre: 0 });
}


// ---------------------------------- FIN ----------------------------------
function rFin(t) {
  const u = t - T.fin;
  const a = apparition(u, .1, .4), b = apparition(u, .4, .4), d = clamp((u - 1.1) / .4);
  tr('fi-a', `translate(540,360) scale(${a}) translate(-540,-360)`);
  tr('fi-b', `translate(0,${(1 - b) * 40})`); op('fi-b', b);
  tr('fi-pill', `translate(398,${500 - Math.abs(Math.sin(u * 4)) * 14 * clamp(u - 1)})`); tr('fi-pillIn', `scale(${b}) rotate(${(1 - b) * -12 + Math.sin(u * 3) * 3})`);
  const s = saut(u, .55, .2, 80), arrive = apparition(u, .3, .45);
  PERS.gf.poser({ x: 540, y: 1460 + s.y + (1 - arrive) * 700, s: 1.25, sx: s.sx, sy: s.sy, bouche: 'rire', paup: 0, oeil: 1.05, sourcils: .8, queue: Math.sin(u * 8) * 18,
    mainD: { x: 230 + Math.sin(u * 12) * 30, y: -560 }, coudeD: 1, formeD: 'salut', mainG: { x: -220, y: -170 }, cligne: clignementG(t, 1), ombre: .3 });
  op('fi-logo', d);
  $('fi-fx').innerHTML = etincelles(398, 500, t, T.fin + .45, 8, 200, '#e8b84a', .7);
}
