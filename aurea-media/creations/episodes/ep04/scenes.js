// Épisode 4 : « Zéro avis ». Repères calés sur la voix d'Alexandre : P(id) début de réplique, F(id) fin, M(id, k) début du mot k.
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
// Épisode 4 : Gaspard fait du bon travail (80 chantiers) mais n'a aucun avis Google : il ne demande jamais.
// Rénov Express en a 48 parce qu'il demande. Gaspard envoie un message avec le lien à la fin du chantier : 30 s pour la cliente,
// trois mois plus tard ses étoiles rattrapent celles du rival, la voisine l'appelle. Boucle : 80 chantiers, 80 avis.
const KP = 576 / 390, Y0 = -610 + 47 * KP, YB = 610 - 82 * KP, CAP = 'sites/captures/';
function cuisineDecor() {
  const carreaux = Array.from({ length: 4 }, (_, i) => Array.from({ length: 12 }, (_, j) => `<rect x="${-300 + j * 150}" y="${760 + i * 70}" width="146" height="66" rx="4" fill="${(i + j) % 2 ? '#f4efe6' : '#ebe4d6'}"/>`).join('')).join('');
  return `<rect x="-400" y="-400" width="1900" height="2700" fill="#f3d9b5"/>
    <g transform="translate(120,180)"><rect width="380" height="460" rx="18" fill="#fff"/><rect x="18" y="18" width="344" height="424" rx="10" fill="#9fd3f0"/><path d="M18,330 L120,240 L200,300 L280,220 L362,290 L362,442 L18,442 Z" fill="#7fbf6a"/><circle cx="290" cy="90" r="36" fill="#fff3c9"/><path d="M190,18 V442 M18,230 H362" stroke="#fff" stroke-width="12"/></g>
    ${carreaux}
    <g transform="translate(560,170)">${[0, 1, 2].map(i => `<rect x="${i * 160}" y="0" width="150" height="300" rx="12" fill="#5f8f86"/><rect x="${i * 160 + 66}" y="250" width="18" height="34" rx="6" fill="#e8d9c0"/>`).join('')}</g>
    <rect x="-400" y="1040" width="1900" height="46" fill="#e9e2d4"/><rect x="-400" y="1060" width="1900" height="12" fill="#cfc4b0"/>
    <g transform="translate(-60,1086)">${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${i * 190}" y="0" width="180" height="380" rx="14" fill="#5f8f86"/><rect x="${i * 190 + 70}" y="26" width="40" height="12" rx="6" fill="#e8d9c0"/>`).join('')}</g>
    <g transform="translate(700,1000)"><rect x="-120" y="20" width="240" height="20" rx="6" fill="#2b2f38"/>${[-60, 60].map(x => `<ellipse cx="${x}" cy="30" rx="40" ry="8" fill="#15181e"/>`).join('')}</g>
    <g transform="translate(260,960)"><path d="M-30,80 L30,80 L40,0 L-40,0 Z" fill="#d97c5a"/><path d="M0,0 C-40,-60 -60,-110 -30,-150 M0,0 C10,-70 0,-120 30,-170 M0,0 C40,-40 70,-70 60,-120" stroke="#3f8f5c" stroke-width="16" fill="none" stroke-linecap="round"/></g>
    <rect x="-400" y="1466" width="1900" height="900" fill="#c9a57c"/>${[0, 1, 2, 3, 4].map(i => `<rect x="-400" y="${1490 + i * 70}" width="1900" height="4" fill="#b38c62" opacity=".5"/>`).join('')}`;
}
function ecranWeb(pre) {
  const img = (n, h) => `<image href="${CAP}${n}.webp" x="0" y="0" width="576" height="${h}" preserveAspectRatio="none"/>`;
  const H = n => window.POS[n].hauteur * KP;
  return `<rect x="-288" y="-610" width="576" height="1220" fill="#fff"/>
    ${['fiche-gaspard', 'fiche-renov', 'fiche-gaspard80'].map(n => `<g id="${pre}-c-${n}" style="display:none">${img(n, H(n))}</g>`).join('')}
    ${['avis-0', 'avis-1', 'avis-2', 'avis-3', 'avis-4', 'avis-5', 'avis-texte'].map(n => `<g id="${pre}-c-${n}" style="display:none" transform="translate(-288,${Y0})">${img(n, 664 * KP)}</g>`).join('')}
    ${['messages-1', 'messages-2'].map(n => `<g id="${pre}-c-${n}" style="display:none" transform="translate(-288,${Y0})">${img(n, 664 * KP)}</g>`).join('')}
    <g id="${pre}-c-local" style="display:none" transform="translate(-288,${Y0})">${img('google-local-gaspard', 960 * KP)}</g>
    <g id="${pre}-dyn"></g><rect id="${pre}-haut" x="-288" y="-610" width="576" height="${47 * KP}" fill="#fff"/>
    <g id="${pre}-safari"><rect x="-288" y="${YB}" width="576" height="${610 - YB}" fill="#f6f6f8" fill-opacity=".97"/><rect x="-288" y="${YB}" width="576" height="1.5" fill="#d1d1d6"/>
      <rect x="-262" y="${YB + 12}" width="524" height="56" rx="17" fill="#e6e6ea"/>
      <text x="-244" y="${YB + 48}" font-family="Geist" font-size="19" font-weight="600" fill="#1c1c1e">A<tspan font-size="25">A</tspan></text>
      <text id="${pre}-dom" x="0" y="${YB + 48}" text-anchor="middle" font-family="Geist" font-size="23" fill="#1c1c1e">🔒 google.com</text>
      <g fill="none" stroke="#0a84ff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,${YB + 98})">
        <path d="M-224,-11 l-11,11 l11,11"/><path d="M-128,-11 l11,11 l-11,11" stroke="#b9b9be"/><path d="M-12,-2 v-17 M-19,-12 l7,-7 l7,7 M-20,-6 h-4 v22 h24 v-22 h-4"/>
        <path d="M96,-14 c10,-3 18,-3 24,2 c6,-5 14,-5 24,-2 v26 c-10,-3 -18,-3 -24,2 c-6,-5 -14,-5 -24,-2 z M120,-12 v26"/><rect x="200" y="-14" width="22" height="22" rx="4"/><path d="M206,-18 h20 v20"/></g></g>
    <rect x="-67" y="601" width="134" height="5" rx="2.5" fill="#111"/>`;
}
const COUCHES = ['fiche-gaspard', 'fiche-renov', 'fiche-gaspard80', 'avis-0', 'avis-1', 'avis-2', 'avis-3', 'avis-4', 'avis-5', 'avis-texte', 'messages-1', 'messages-2', 'local'];
function montrer(pre, c) { for (const n of COUCHES) $(`${pre}-c-${n}`).style.display = n === c ? '' : 'none'; vis(`${pre}-safari`, !c.startsWith('messages')); }
function defiler(pre, n, y) { tr(`${pre}-c-${n}`, `translate(-288,${Y0 - y * KP})`); }
// question posée au spectateur : grande carte blanche, point d'interrogation jaune (rythme questions-réponses)
function question(txt, t, t0, d = 1.2, y = 300, rot = -3) {
  if (t < t0 || t > t0 + d) return '';
  const a = E.backS(clamp((t - t0) / .22)), b = clamp((t - t0 - d + .2) / .2), mots = txt.replace(/\s*\?$/, ''), w = mesureTexte(mots + ' ?', 92) + 110;
  return `<g transform="translate(540,${y - b * 30}) rotate(${rot + Math.sin((t - t0) * 9) * 1.5}) scale(${a * (1 - b * .2)})" opacity="${1 - b}">
    <rect x="${-w / 2}" y="-78" width="${w}" height="150" rx="40" fill="#fff" stroke="#15181e" stroke-width="10"/>
    <text y="34" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="92" fill="#15181e">${mots} <tspan fill="#f2a516">?</tspan></text></g>`;
}
function compteur(x, y, n, txt, coul, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})"><text text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="150" fill="${coul}" stroke="#15181e" stroke-width="16" paint-order="stroke">${n}</text>
    <text y="70" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="56" fill="#fff" stroke="#15181e" stroke-width="10" paint-order="stroke">${txt}</text></g>`;
}

function construireScenes() {
  $('defs').innerHTML = `
    <filter id="flouFond" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="6"/></filter>
    <linearGradient id="gTitane" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2ded6"/><stop offset=".15" stop-color="#8e8a82"/><stop offset=".45" stop-color="#3a3835"/><stop offset=".7" stop-color="#55524d"/><stop offset=".9" stop-color="#a19c93"/><stop offset="1" stop-color="#e2ded6"/></linearGradient>
    <linearGradient id="gVerre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/></linearGradient>
    <linearGradient id="gOr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#f2c457"/><stop offset="1" stop-color="#d49a2a"/></linearGradient>
    <radialGradient id="gHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe7a3" stop-opacity=".95"/><stop offset="1" stop-color="#ffe7a3" stop-opacity="0"/></radialGradient>
    <clipPath id="clipEcran"><rect x="-288" y="-610" width="576" height="1220" rx="80"/></clipPath>`;
  // ---------------- CUISINE NEUVE de Madame Lefèvre ----------------
  calque('cuisine', `<g id="cu-cam">${cuisineDecor()}<g id="cu-scint"></g><g id="cu-boite"></g><g id="cu-gaspard"></g><g id="cu-cliente"></g><g id="cu-fx"></g></g>${lumiere('#fff1c9', '#3a2410', .3)}`);
  PERS.gc = new Gaspard3D('gc'); $('cu-gaspard').innerHTML = PERS.gc.svg();
  PERS.cc = new Pantin('cc', 'cliente'); $('cu-cliente').innerHTML = PERS.cc.svg();
  // ---------------- TÉLÉPHONE (vraies pages capturées) ----------------
  calque('gros', `<g id="te-cam">
    <g filter="url(#flouFond)"><rect x="-300" y="-300" width="1700" height="2600" fill="#f3d9b5"/><rect x="-300" y="1300" width="1700" height="1000" fill="#c9a57c"/><rect x="600" y="300" width="420" height="500" rx="20" fill="#5f8f86" opacity=".6"/><circle cx="200" cy="420" r="200" fill="#9fd3f0" opacity=".6"/></g>
    <g transform="translate(540,900) scale(.95)">${iphone('te-tel', '#fff')}</g><g id="te-fx"></g></g>${lumiere('#fff1c9', '#203050', .25)}`);
  // ---------------- ÉCRAN PARTAGÉ : Gaspard travaille aussi bien / Rénov Express demande ----------------
  calque('duel', `<g id="du-haut"><rect width="1080" height="960" fill="#f3d9b5"/><rect y="760" width="1080" height="200" fill="#c9a57c"/><g id="du-g"></g><g id="du-fxH"></g></g>
    <g id="du-bas"><rect y="960" width="1080" height="960" fill="#cfe3f2"/><rect y="1700" width="1080" height="220" fill="#9aa4ab"/>
      <g transform="translate(130,1330)"><rect width="560" height="300" rx="30" fill="#fff"/><rect x="400" y="40" width="150" height="130" rx="16" fill="#9fd3f0"/><text x="40" y="130" font-family="Bricolage" font-weight="800" font-size="56" fill="#e5484d">RÉNOV</text><text x="40" y="190" font-family="Bricolage" font-weight="800" font-size="40" fill="#15181e">EXPRESS</text>
      <circle cx="120" cy="310" r="60" fill="#2b2f38"/><circle cx="440" cy="310" r="60" fill="#2b2f38"/></g><g id="du-r"></g><g id="du-fxB"></g></g>
    <rect y="952" width="1080" height="16" fill="#15181e"/>`);
  PERS.gd = new Gaspard3D('gd'); $('du-g').innerHTML = PERS.gd.svg();
  PERS.rv = new Pantin('rv', 'artisan'); $('du-r').innerHTML = PERS.rv.svg();
  // ---------------- FIN ----------------
  calque('fin', `<rect width="1080" height="1920" fill="#15181e"/><circle cx="540" cy="900" r="760" fill="url(#gHalo)" opacity=".12"/>
    <g id="fi-ga"></g>
    <g id="fi-a"><text x="540" y="380" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="100" fill="#fff">Tu te reconnais ?</text></g>
    <g id="fi-b"><text x="290" y="520" text-anchor="end" font-family="Bricolage" font-weight="700" font-size="60" fill="#cfc6b8">Écris</text><text x="502" y="520" font-family="Bricolage" font-weight="700" font-size="60" fill="#cfc6b8">en commentaire</text></g>
    <g id="fi-pill"><g id="fi-pillIn"><rect x="-96" y="-50" width="192" height="96" rx="26" fill="#e8b84a"/><text x="0" y="22" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="64" fill="#15181e">AVIS</text></g></g>
    <g id="fi-logo"><image href="logo-aurea-media-clair.png" x="380" y="1640" width="320" height="112"/><text x="540" y="1800" text-anchor="middle" font-family="Geist" font-size="32" fill="#8a8478">aurea-media.fr</text></g>
    <g id="fi-fx"></g>`);
  PERS.gf = new Gaspard3D('gf'); $('fi-ga').innerHTML = PERS.gf.svg();
  calque('ui', `<g id="ui-fx"></g>`);
  $('te-tel-ecran').innerHTML = ecranWeb('te');
}

// ======================================================================================
const T = {};
function reperes() {
  T.c1 = P('l01') - .1; T.t4 = P('l04') - .1; T.du = P('l06') - .1; T.c7 = P('l07') - .1; T.t8 = P('l08') - .1; T.c12 = P('l12') - .1; T.fin = CAL.finTexte;
}
function rendre(t) {
  if (!T.c1) reperes();
  for (const id in L) vis(L[id], false);
  vis(L.ui, true);
  $('flash').style.opacity = 0; $('fondu').style.opacity = 0;
  const flash = v => { $('flash').style.opacity = Math.max(+$('flash').style.opacity, v); };
  window._ui = '';
  if (t < T.c1) { vis(L.gros, true); rTel(t, 'zero'); }
  else if (t < T.t4) { vis(L.cuisine, true); rCuisine(t, t < P('l02') - .1 ? 'range' : 'oublie'); }
  else if (t < T.du) { vis(L.gros, true); rTel(t, t < P('l05') - .1 ? 'vide' : 'rival'); }
  else if (t < T.c7) { vis(L.duel, true); rDuel(t); }
  else if (t < T.t8) { vis(L.cuisine, true); rCuisine(t, 'demande'); }
  else if (t < T.c12) { vis(L.gros, true); rTel(t, t < P('l09') - .1 ? 'message' : t < P('l10') - .1 ? 'avis' : t < P('l11') - .1 ? 'mois' : 'voisine'); }
  else if (t < T.fin) { vis(L.cuisine, true); rCuisine(t, 'fier'); }
  else { vis(L.fin, true); rFin(t); }
  for (const c of [T.c1, T.t4, T.du, T.c7, T.t8, T.c12]) flash(.5 * (1 - Math.abs(t - c) / .08));
  $('fondu').style.opacity = Math.max(clamp(1 - Math.abs(t - T.fin) / .2), clamp((t - CAL.duree + .3) / .3));
  $('ui-fx').innerHTML = window._ui;
  rendreSousTitres(t);
  if (t >= T.fin - .05) $('st').style.opacity = 0;
  $('progression').firstElementChild.style.width = (clamp(t / CAL.duree) * 100) + '%';
}

// ---------------------------------- CUISINE ----------------------------------
function rCuisine(t, mode) {
  let fx = '', cam, sh = { x: 0, y: 0, r: 0 };
  const g = { x: 330, y: 1640, s: .95, cligne: clignementG(t, 2), queue: Math.sin(t * 4) * 8, tourne: .3, bouche: 'sourire' };
  const c = { x: 2000, y: 1660, s: .95, cligne: clignementG(t, 5), tourne: -.5, regardX: -1, bouche: 'sourire' };
  $('cu-scint').innerHTML = [[640, 260], [900, 420], [180, 820], [820, 1000], [430, 1080]].map(([x, y], i) => { const a = Math.max(0, Math.sin(t * 3 + i * 1.7)); return etoile4(x, y, 22 * a, '#fff', t * 40); }).join('');
  let boite = '';
  if (mode === 'range') {
    // Gaspard range ses outils en sifflotant : il s'en va sans rien demander. Tampon JAMAIS DEMANDÉ.
    cam = piste(t, [[T.c1, { x: 480, y: 1180, z: 1.3 }], [P('l02') - .1, { x: 460, y: 1150, z: 1.4 }, E.sine]]);
    const ferme = E.io(clamp((t - T.c1 - .3) / .6));
    boite = `<g transform="translate(640,1560)"><rect x="-130" y="-90" width="260" height="110" rx="12" fill="#e5484d"/><rect x="-130" y="-90" width="260" height="22" fill="#c43a3f"/><path d="M-50,-90 v-40 h100 v40" stroke="#2b2f38" stroke-width="12" fill="none"/>
      <g transform="translate(0,-90) rotate(${-60 * (1 - ferme)})"><rect x="-130" y="-20" width="260" height="22" rx="6" fill="#c43a3f"/></g></g>`;
    Object.assign(g, { x: 400, regardX: .8, regardY: .4, bouche: 'o', paup: .15, mainD: { x: mix(260, 220, ferme), y: mix(-120, -200, ferme) }, objetD: ferme < .9 ? 'truelle' : undefined, formeD: 'tient', coudeD: 1 });
    fx += notes(470, 1000, t, T.c1, P('l02'));
    const tp = M('l01', 6) - .1;
    window._ui += question('POURQUOI ?', t, M('l01', 0) - .1, Math.max(.7, M('l01', 1) - M('l01', 0) + .3), 300);
    if (t >= tp) { sh = tremble(t, tp, 22, .3); window._ui += tampon(540, 520, 'JAMAIS DEMANDÉ', '#e5484d', t, tp, -8, 82); }
  } else if (mode === 'oublie') {
    // Madame Lefèvre adore sa cuisine (cœurs), poignée de main, puis elle oublie (le téléphone reste dans la poche)
    cam = piste(t, [[P('l02') - .1, { x: 560, y: 1120, z: 1.18 }], [P('l03'), { x: 560, y: 1100, z: 1.25 }, E.sine], [T.t4, { x: 580, y: 1060, z: 1.35 }, E.sine]]);
    c.x = 770;
    const main = M('l03', 3) - .15, oub = M('l03', 7) - .1, k = E.io(clamp((t - main + .4) / .4));
    if (t < P('l03') - .1) {
      Object.assign(c, { tourne: .5, regardX: .6, regardY: -.2, bouche: 'rire', mainG: { x: -60, y: -560 }, mainD: { x: 40, y: -560 }, coudeG: -1, coudeD: 1, sourcils: 1, oeil: 1.1 });
      for (let i = 0; i < 6; i++) { const u = ((t - P('l02')) * .7 + i / 6) % 1; if (t > P('l02')) fx += coeur(760 + Math.sin(u * 6 + i) * 70 + (i % 3) * 50, 640 - u * 380, .9 + (i % 2) * .5, '#ff5d73', Math.sin(Math.PI * u)); }
      fx += motCle(760, 380, 'ADORE', t, M('l02', 3) - .05, 1, '#ff5d73', 120, -6);
      Object.assign(g, { mainD: { x: 230, y: -330 }, formeD: 'pouce', coudeD: 1, regardX: .7 });
    } else {
      // poignée de main au centre
      Object.assign(g, { x: 420, mainD: { x: mix(230, 150, k), y: mix(-170, -420, k) }, coudeD: 1, formeD: 'ouverte', bouche: 'rire', regardX: .8 });
      Object.assign(c, { x: 680, mainG: { x: mix(-110, -150, k), y: mix(-322, -560, k) }, coudeG: 1, bouche: 'rire', sourcils: .6 });
      if (t > main) fx += bulle(780, 560, 'Merci, au revoir !', apparition(t, main, .3), '#fff', '#15181e');
      if (t > oub) {
        // sa poche : une notification « Donner un avis ? » qui s'efface
        const u = clamp((t - oub) / 1.2);
        fx += `<g transform="translate(820,1250) scale(${apparition(t, oub, .25)})" opacity="${1 - clamp((u - .6) / .4)}"><rect x="-180" y="-44" width="360" height="88" rx="22" fill="#fff" stroke="#d1d1d6" stroke-width="3"/><text x="0" y="12" text-anchor="middle" font-family="Geist" font-weight="700" font-size="30" fill="#15181e">Donner un avis ?</text></g>`;
        fx += `<path d="M640,${1120 - u * 40} q20,-40 40,0" stroke="#15181e" stroke-width="6" fill="none" opacity="${1 - u}"/>`;
        window._ui += motCle(540, 420, 'OUBLIÉ.', t, oub, 1.4, '#e5484d', 130, -5);
      }
    }
  } else if (mode === 'demande') {
    // la bonne méthode : à la fin du chantier, quand la cliente est ravie, Gaspard sort son téléphone
    cam = piste(t, [[T.c7, { x: 560, y: 1100, z: 1.22 }], [T.t8, { x: 560, y: 1060, z: 1.34 }, E.sine]]);
    c.x = 760; Object.assign(c, { tourne: -.3, bouche: 'rire', sourcils: .9, mainG: { x: -60, y: -560 }, mainD: { x: 40, y: -560 }, coudeG: -1, coudeD: 1 });
    const tel = M('l07', 6) - .2;
    Object.assign(g, { x: 400, regardX: .8, bouche: 'sourire', mainD: t > tel ? { x: 165, y: -405 } : { x: 230, y: -330 }, objetD: t > tel ? 'tel' : undefined, formeD: t > tel ? 'tient' : 'pouce', coudeD: 1, telCeinture: false });
    fx += bulle(780, 540, 'Elle est magnifique !', apparition(t, T.c7 + .2, .3), '#fff', '#15181e');
    if (t > tel) fx += etincelles(560, 1080, t, tel + .1, 8, 200, '#22c55e', .7);
    window._ui += question('LE BON MOMENT ?', t, M('l07', 0) - .1, Math.max(.8, M('l07', 3) - M('l07', 0) + .2), 300) + motCle(540, 380, 'RAVI', t, M('l07', 11) - .1, 1, '#ffd23f', 130, -5);
  } else {
    // fin : 80 chantiers, 80 avis. Gaspard fier, téléphone en main.
    cam = piste(t, [[T.c12, { x: 540, y: 1080, z: 1.25 }], [T.fin, { x: 540, y: 1020, z: 1.4 }, E.sine]]);
    Object.assign(g, { x: 540, s: 1.02, tourne: .1, bouche: 'rire', paup: 0, sourcils: .8, mainD: { x: 230, y: -330 }, formeD: 'pouce', coudeD: 1, mainG: { x: -165, y: -405 }, objetG: 'tel', formeG: 'tient', telCeinture: false });
    const a = M('l12', 0) - .05, b = M('l12', 2) - .05, d = M('l12', 4) - .1;
    window._ui += compteur(540, 380, '80', 'CHANTIERS', '#fff', apparition(t, a, .25) * (t < b ? 1 : .7));
    if (t > b) window._ui += compteur(540, 620, Math.round(80 * E.out(clamp((t - b) / .7))), 'AVIS ★', '#ffd23f', apparition(t, b, .25));
    if (t > d) fx += confettis(540, 700, t, d, 30, 1.8);
  }
  $('cu-boite').innerHTML = boite;
  camera('cu-cam', cam.x + bruit(t, 2) * 3, cam.y + bruit(t, 3) * 3, cam.z, 0, sh);
  PERS.gc.poser(g); PERS.cc.poser(c);
  $('cu-fx').innerHTML = fx;
}

// ---------------------------------- TÉLÉPHONE ----------------------------------
function pouceTap(fx, p, t, tap) { const k = E.io(clamp((t - tap + .45) / .45)); return fx + pouce(mix(1000, p.x + 40, k), mix(1750, p.y + 30, k), -30, clamp(1 - Math.abs(t - tap) / .1)) + onde(p.x, p.y, t, tap, '#1a73e8'); }
function rTel(t, mode) {
  let dyn = '', fx = '';
  const bx = 540, by = 900, sc = .95, pre = 'te';
  const ecran = (x, y) => ({ x: bx + x * sc, y: by + y * sc });
  const Pz = window.POS;
  const h = $('te-tel-heure'); if (h) h.textContent = mode === 'voisine' ? '18:05' : mode === 'mois' ? '09:12' : '17:42';
  op('te-haut', .96);
  let cam;
  if (mode === 'zero') {
    // ouverture : la fiche Google de Gaspard, « Aucun avis ». Compteur 80 chantiers puis 0 avis en rouge.
    cam = piste(t, [[0, { x: 540, y: 520, z: 1.7 }], [M('l00', 2) - .1, { x: 540, y: 560, z: 1.6 }, E.sine], [T.c1, { x: 540, y: 620, z: 1.45 }, E.sine]]);
    montrer(pre, 'fiche-gaspard'); defiler(pre, 'fiche-gaspard', 0);
    const z = M('l00', 2) - .1, n = Pz['fiche-gaspard'].note, r = ecran(-288 + n.x * KP, Y0 + n.y * KP);
    if (t > z) dyn += `<rect x="${-288 + (n.x - 6) * KP}" y="${Y0 + (n.y - 6) * KP}" width="${110 * KP}" height="${(n.h + 12) * KP}" rx="8" fill="none" stroke="#e5484d" stroke-width="5" opacity="${apparition(t, z, .25)}"/>`;
    window._ui += compteur(290, 340, Math.round(80 * E.out(clamp(t / .9))), 'CHANTIERS', '#fff', .9);
    if (t > z) window._ui += compteur(790, 340, 0, 'AVIS', '#e5484d', .9 * E.backS(clamp((t - z) / .3)));
  } else if (mode === 'vide') {
    // « Personne n'écrit un avis tout seul » : le bloc « Donner un avis » vide, toile d'araignée
    cam = piste(t, [[T.t4, { x: 540, y: 900, z: 1.05 }], [P('l05') - .1, { x: 540, y: 980, z: 1.3 }, E.sine]]);
    const d = Pz['fiche-gaspard'].donner, sy = Math.min(Pz['fiche-gaspard'].hauteur - 560, d.y - 300);
    montrer(pre, 'fiche-gaspard'); defiler(pre, 'fiche-gaspard', sy * E.io(clamp((t - T.t4) / .5)));
    const y = Y0 + (d.y - sy) * KP, a = apparition(t, T.t4 + .5, .5);
    dyn += `<g opacity="${a}" transform="translate(${-288 + (d.x + d.w - 70) * KP},${y + 10})" stroke="#8a8478" stroke-width="2" fill="none">${[0, 1, 2, 3].map(i => `<path d="M0,0 L${-90 + i * 30},${110 - i * 25}"/>`).join('')}${[30, 55, 80].map(r => `<path d="M${-r},${r * .4} Q${-r * .5},${r * .8} ${-r * .15},${r * 1.1}"/>`).join('')}</g>`;
    window._ui += question('TOUTE SEULE ?', t, M('l04', 7) - .15, Math.max(.8, M('l04', 9) - M('l04', 7)), 300) + motCle(540, 300, 'PERSONNE.', t, M('l04', 9) - .05, 1.2, '#e5484d', 130, 4);
  } else if (mode === 'rival') {
    // la fiche de Rénov Express : 4,8 étoiles, compteur jusqu'à 48
    cam = piste(t, [[P('l05') - .1, { x: 540, y: 560, z: 1.6 }], [T.du, { x: 540, y: 620, z: 1.45 }, E.sine]]);
    montrer(pre, 'fiche-renov'); defiler(pre, 'fiche-renov', 0);
    const n = Pz['fiche-renov'].note, q = M('l05', 5) - .15;
    window._ui += question('RÉNOV EXPRESS ?', t, M('l05', 3) - .1, Math.max(.6, q - M('l05', 3) + .1), 300, 3);
    dyn += `<rect x="${-288 + (n.x - 6) * KP}" y="${Y0 + (n.y - 6) * KP}" width="${130 * KP}" height="${(n.h + 12) * KP}" rx="8" fill="none" stroke="url(#gOr)" stroke-width="6" opacity="${apparition(t, q, .25)}"/>`;
    if (t > q) window._ui += compteur(540, 1110, Math.round(48 * E.out(clamp((t - q) / .8))), 'AVIS ★', '#ffd23f', E.backS(clamp((t - q) / .3)));
    fx += onomatopee(860, 400, 'DING !', t, q + .8, .5, '#ffd23f', 80, 6);
  } else if (mode === 'message') {
    // le message avec le lien (vraie conversation Messages)
    cam = piste(t, [[T.t8, { x: 540, y: 900, z: 1.0 }], [P('l09') - .1, { x: 540, y: 760, z: 1.28 }, E.sine]]);
    montrer(pre, 'messages-1');
    const l = Pz.messages.lien, k = M('l08', 5) - .1;
    window._ui += question('COMMENT ?', t, M('l08', 0) - .1, Math.max(.7, M('l08', 1) - M('l08', 0) + .3), 300);
    if (t > k) dyn += `<rect x="${-288 + (l.x - 6) * KP}" y="${Y0 + (l.y - 6) * KP}" width="${(l.w + 12) * KP}" height="${(l.h + 12) * KP}" rx="30" fill="none" stroke="url(#gOr)" stroke-width="7" opacity="${apparition(t, k, .25)}"/>`;
    fx += onomatopee(800, 1500, 'Envoyé ✓', t, T.t8 + .5, 1.2, '#22c55e', 64, 6);
    window._ui += motCle(540, 300, 'UN LIEN', t, k, 1.2, '#ffd23f', 120, -4);
  } else if (mode === 'avis') {
    // 30 secondes : la cliente touche 5 étoiles, écrit deux phrases, publie
    cam = piste(t, [[P('l09') - .1, { x: 540, y: 760, z: 1.2 }], [P('l10') - .1, { x: 540, y: 820, z: 1.1 }, E.sine]]);
    const t0 = P('l09'), dur = Math.max(1.2, F('l09') - t0), u = clamp((t - t0) / dur), n = Math.min(5, Math.floor(u * 7));
    montrer(pre, u > .85 ? 'avis-texte' : 'avis-' + n);
    if (n >= 1 && n <= 5 && u <= .85) { const e = Pz.avis.etoiles[n - 1], p = ecran(-288 + (e.x + e.w / 2) * KP, Y0 + (e.y + e.h / 2) * KP); fx = pouceTap(fx, p, t, t0 + (n / 7) * dur - .05); }
    window._ui += compteur(540, 1110, `${Math.round(30 * u)} s`, 'POUR LE CLIENT', '#22c55e', 1);
  } else if (mode === 'mois') {
    // trois mois plus tard : calendrier qui défile, les avis de Gaspard montent jusqu'à 80
    cam = piste(t, [[P('l10') - .1, { x: 540, y: 560, z: 1.6 }], [P('l11') - .1, { x: 540, y: 600, z: 1.5 }, E.sine]]);
    montrer(pre, 'fiche-gaspard80'); defiler(pre, 'fiche-gaspard80', 0);
    const u = clamp((t - P('l10')) / Math.max(1, F('l10') - P('l10'))), mois = ['DÉCEMBRE', 'JANVIER', 'FÉVRIER', 'MARS'][Math.min(3, Math.floor(u * 4))];
    fx += `<g transform="translate(540,300) rotate(-4)"><rect x="-230" y="-90" width="460" height="180" rx="22" fill="#fff" stroke="#15181e" stroke-width="10"/><rect x="-230" y="-90" width="460" height="56" rx="22" fill="#e5484d"/><text y="62" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="70" fill="#15181e">${mois}</text></g>`;
    window._ui += compteur(540, 1110, Math.round(80 * E.io(u)), 'AVIS ★', '#ffd23f', 1) + etincelles(540, 1060, t, M('l10', 5) - .1, 10, 260, '#ffd23f', .8);
  } else {
    // la voisine cherche « plombier clamart » : Gaspard en tête, elle touche « Appeler »
    cam = piste(t, [[P('l11') - .1, { x: 540, y: 900, z: 1.0 }], [T.c12, { x: 540, y: 820, z: 1.22 }, E.sine]]);
    montrer(pre, 'local'); $('te-dom').textContent = '🔒 google.com';
    const a = Pz.localG.appel, p = ecran(-288 + (a.x + a.w / 2) * KP, Y0 + (a.y + a.h / 2) * KP), tap = M('l11', 7) - .05, gz = Pz.localG.gaspard;
    window._ui += question('ELLE APPELLE QUI ?', t, M('l11', 4) - .1, Math.max(.6, M('l11', 7) - M('l11', 4)), 300);
    dyn += `<rect x="${-288 + 4 * KP}" y="${Y0 + gz.y * KP}" width="${382 * KP}" height="${gz.h * KP}" rx="18" fill="none" stroke="url(#gOr)" stroke-width="7" opacity="${apparition(t, P('l11') + .2, .3)}"/>`;
    fx = pouceTap(fx, p, t, tap);
    if (t > tap) fx += onomatopee(540, 520, 'DRIIING !', t, tap + .25, .9, '#ffd23f', 110, 6);
    window._ui += motCle(540, 300, 'TOI.', t, M('l11', 7) - .05, 1.2, '#22c55e', 170, -5);
  }
  camera('te-cam', cam.x + bruit(t, 31) * 3, cam.y + bruit(t, 32) * 3, cam.z);
  $('te-dyn').innerHTML = dyn;
  $('te-fx').innerHTML = fx;
}

// ---------------------------------- ÉCRAN PARTAGÉ ----------------------------------
function rDuel(t) {
  const u = t - T.du, k = E.out(clamp(u / .3));
  tr('du-haut', `translate(0,${(1 - k) * -960})`); tr('du-bas', `translate(0,${(1 - k) * 960})`);
  const dem = M('l06', 7) - .1;
  PERS.gd.poser({ x: 540, y: 900, s: .72, tourne: .2, cligne: clignementG(t, 3), bouche: 'sourire', sourcils: .4, regardX: .6, mainD: { x: 230 + Math.sin(t * 9) * 20, y: -300 }, objetD: 'truelle', formeD: 'tient', coudeD: 1, ombre: 0 });
  $('du-fxH').innerHTML = etincelles(760, 600, t, T.du + .3, 8, 160, '#ffd23f', .8) + question('MIEUX QUE TOI ?', t, M('l06', 0) - .1, Math.max(.8, M('l06', 5) - M('l06', 0)), 200) + motCle(540, 230, 'NON.', t, M('l06', 5) - .05, .9, '#e5484d', 150, -4);
  PERS.rv.poser({ x: 820, y: 1880, s: .62, tourne: -.4, cligne: clignementG(t, 7), bouche: t > dem ? 'rire' : 'sourire', sourcils: .5, regardX: -.4, regardY: .3, mainD: { x: 160, y: -420 }, coudeD: -1, formeD: 'tel', mainG: { x: -118, y: -322 }, ombre: 0 });
  let b = '';
  if (t > dem) { const w = clamp((t - dem) / .6); b += `<g transform="translate(${mix(760, 300, E.out(w))},${mix(1300, 1080, E.out(w))}) scale(${1 - w * .3})" opacity="${1 - clamp((w - .8) / .2)}"><rect x="-90" y="-40" width="180" height="80" rx="40" fill="#007aff"/><text y="14" text-anchor="middle" font-family="Geist" font-weight="700" font-size="34" fill="#fff">Un avis ?</text></g>`; }
  $('du-fxB').innerHTML = b + motCle(540, 1130, 'IL DEMANDE.', t, dem, 1.4, '#ffd23f', 110, 4);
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
