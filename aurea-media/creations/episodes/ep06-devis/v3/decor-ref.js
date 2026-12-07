// Décors peints au style de la référence : intérieurs chaleureux, traits bruns fins, aplats rosés et bois chauds,
// meubles détaillés (bibliothèque, horloge, suspension, tableaux, canapé gris bleu, coussins moutarde, table basse encombrée).
// Chaque pièce est découpée en plans de profondeur : fond (mur et meubles du fond, flou), milieu (canapé, bureau), avant (très flou).
const OL = '#4a2f25';
const PAL = {
  mur: ['#e6c3a3', '#d6b093', '#c29a7f'], plafond: '#cfa98f',
  bois: ['#b98060', '#9c6548', '#7c4b37', '#5d3528'], boisClair: ['#d8a979', '#c08d62', '#a07150'],
  canape: ['#9aa49f', '#7f8a86', '#66706d', '#545c5a'], moutarde: ['#eab25a', '#d6973e', '#b77b2e'], orange: ['#e59a64', '#cf7e4a', '#ad6337'],
  livres: ['#4f7d84', '#b5533f', '#d29a45', '#e8d6b4', '#3f4d6b', '#7d8455', '#c77b5b', '#8a5a7a', '#e3b766', '#5f8f7a'],
  plante: ['#8aa66a', '#6f8a55', '#55703f', '#3f5630'], metal: ['#6b767b', '#4f585d', '#383f43'], papier: ['#fbf5ea', '#e9dfcd'],
  sauge: ['#b7bf9f', '#9ea788', '#838c70', '#6a7259'], carreau: ['#f1e5cf', '#dccab0'], sol: ['#b98263', '#a3704f', '#8b5d42'],
};
let _g = 1;
const graine = s => { _g = s * 9301 + 49297; };
const rnd = () => { _g = (_g * 9301 + 49297) % 233280; return _g / 233280; };
const choix = a => a[Math.floor(rnd() * a.length)];
const T = (w = 3) => `stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

function defsDecor3() {
  return `<linearGradient id="dMur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cba38a"/><stop offset=".35" stop-color="${PAL.mur[0]}"/><stop offset="1" stop-color="${PAL.mur[1]}"/></linearGradient>
  <linearGradient id="dMurOmbre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a4a" stop-opacity="0"/><stop offset="1" stop-color="#8a5a4a" stop-opacity=".28"/></linearGradient>
  <linearGradient id="dSol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.sol[2]}"/><stop offset="1" stop-color="${PAL.sol[0]}"/></linearGradient>
  <linearGradient id="dCiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9d3e0"/><stop offset=".7" stop-color="#f4dcc0"/><stop offset="1" stop-color="#f7cfa4"/></linearGradient>
  <linearGradient id="dNuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2347"/><stop offset=".7" stop-color="#3a3566"/><stop offset="1" stop-color="#5a4670"/></linearGradient>
  <linearGradient id="dEcran" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eaf2f5"/><stop offset="1" stop-color="#cfdfe6"/></linearGradient>
  <radialGradient id="dAmpoule" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff8dc"/><stop offset=".4" stop-color="#ffe3a0" stop-opacity=".8"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
  <radialGradient id="dPoolChaud" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd59a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb867" stop-opacity="0"/></radialGradient>
  <radialGradient id="dPoolFroid" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#a9c8ff" stop-opacity=".8"/><stop offset="1" stop-color="#7f9fe0" stop-opacity="0"/></radialGradient>
  <radialGradient id="dBokeh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2c8" stop-opacity=".95"/><stop offset=".7" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
  <linearGradient id="dRayon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3d8" stop-opacity=".85"/><stop offset="1" stop-color="#fff3d8" stop-opacity="0"/></linearGradient>
  <radialGradient id="dVignette" cx=".5" cy=".46" r=".75"><stop offset=".55" stop-color="#3a2018" stop-opacity="0"/><stop offset="1" stop-color="#3a2018" stop-opacity=".42"/></radialGradient>
  <radialGradient id="dOmbreSol" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3a2018" stop-opacity=".55"/><stop offset="1" stop-color="#3a2018" stop-opacity="0"/></radialGradient>
  <filter id="flou1" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.4"/></filter>
  <filter id="flou2" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.6"/></filter>
  <filter id="flou4" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="4.5"/></filter>
  <filter id="flou8" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="flou14" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>`;
}

// ---------------- éléments ----------------
function murFond(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#dMur)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#dMurOmbre)"/>
    <rect x="${x}" y="${y + 70}" width="${w}" height="16" fill="${PAL.mur[0]}" ${T(2.5)}/><rect x="${x}" y="${y + 86}" width="${w}" height="8" fill="${PAL.mur[2]}" opacity=".6"/>`;
}
function plinthe(x, y, w) { return `<rect x="${x}" y="${y - 30}" width="${w}" height="30" fill="${PAL.mur[0]}" ${T(2.5)}/><rect x="${x}" y="${y - 8}" width="${w}" height="8" fill="${PAL.mur[2]}"/>`; }
function parquet(x, y, w, h, vx = 540) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#dSol)"/>`;
  for (let i = -14; i <= 14; i++) { const xb = vx + i * 110, xt = vx + i * 46; o += `<path d="M${xt},${y} L${xb},${y + h}" stroke="${PAL.sol[2]}" stroke-width="2.5" opacity=".7"/>`; }
  for (let j = 1; j < 9; j++) { const yy = y + h * Math.pow(j / 9, 1.6); o += `<path d="M${x},${yy} L${x + w},${yy}" stroke="${PAL.sol[2]}" stroke-width="1.6" opacity=".35"/>`; }
  return o;
}
function tapis(cx, cy, rx, ry, c1 = '#c98f6a', c2 = '#e6b98e') {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c1}" ${T(3)}/><ellipse cx="${cx}" cy="${cy}" rx="${rx - 26}" ry="${ry - 12}" fill="none" stroke="${c2}" stroke-width="10" stroke-dasharray="18 12"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx * .55}" ry="${ry * .5}" fill="${c2}" opacity=".45"/>`;
}
function etagere(x, y, w, h, n = 4, g = 3, bas = true) {
  graine(g); const B = PAL.bois;
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${B[1]}" ${T(3)}/><rect x="${x + 16}" y="${y + 14}" width="${w - 32}" height="${h - 28}" fill="${B[3]}"/>`;
  const hb = bas ? h * .26 : 0, hs = (h - 28 - hb) / n;
  for (let i = 0; i < n; i++) {
    const y0 = y + 14 + i * hs, y1 = y0 + hs - 12;
    let cx = x + 22;
    while (cx < x + w - 40) {
      const r = rnd();
      if (r < .1) {   // pile de livres couchés
        let yy = y1; for (let k = 0; k < 3; k++) { const ww = 70 + rnd() * 30, hh = 14 + rnd() * 6; yy -= hh; o += `<rect x="${cx}" y="${yy}" width="${ww}" height="${hh}" fill="${choix(PAL.livres)}" ${T(2)}/>`; }
        cx += 104;
      } else if (r < .16) {  // petit pot ou boîte
        o += `<path d="M${cx + 4},${y1 - 46} L${cx + 50},${y1 - 46} L${cx + 44},${y1} L${cx + 10},${y1} Z" fill="#e3d2bb" ${T(2)}/><path d="M${cx + 27},${y1 - 46} C${cx + 10},${y1 - 80} ${cx + 4},${y1 - 70} ${cx},${y1 - 74} M${cx + 27},${y1 - 46} C${cx + 34},${y1 - 86} ${cx + 48},${y1 - 80} ${cx + 54},${y1 - 84}" stroke="${PAL.plante[1]}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
        cx += 66;
      } else {
        const k = 3 + Math.floor(rnd() * 5);
        for (let j = 0; j < k && cx < x + w - 40; j++) {
          const bw = 16 + rnd() * 16, bh = (hs - 26) * (.62 + rnd() * .34), c = choix(PAL.livres);
          o += `<rect x="${cx}" y="${y1 - bh}" width="${bw}" height="${bh}" fill="${c}" ${T(2)}/><path d="M${cx + 3},${y1 - bh + 10} L${cx + bw - 3},${y1 - bh + 10} M${cx + 3},${y1 - 10} L${cx + bw - 3},${y1 - 10}" stroke="#fff" stroke-width="2" opacity=".35"/>`;
          cx += bw + 1;
        }
        if (rnd() < .45) { const bw = 18, bh = hs * .72; o += `<rect x="${cx + 6}" y="${y1 - bh}" width="${bw}" height="${bh}" fill="${choix(PAL.livres)}" ${T(2)} transform="rotate(14 ${cx + 6} ${y1})"/>`; cx += 34; }
        cx += 14;
      }
    }
    o += `<rect x="${x + 10}" y="${y1}" width="${w - 20}" height="14" fill="${B[0]}" ${T(2.5)}/>`;
  }
  if (bas) { const yb = y + h - hb - 4; o += `<rect x="${x + 14}" y="${yb}" width="${w / 2 - 16}" height="${hb - 12}" fill="${B[1]}" ${T(2.5)}/><rect x="${x + w / 2 + 2}" y="${yb}" width="${w / 2 - 16}" height="${hb - 12}" fill="${B[1]}" ${T(2.5)}/>
    <circle cx="${x + w / 2 - 14}" cy="${yb + hb / 2}" r="5" fill="${B[3]}"/><circle cx="${x + w / 2 + 14}" cy="${yb + hb / 2}" r="5" fill="${B[3]}"/>`; }
  return o + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${T(3)}/><rect x="${x + w - 26}" y="${y}" width="26" height="${h}" fill="${B[2]}" opacity=".45"/>`;
}
function horloge(id, x, y, r) {
  let o = `<g transform="translate(${x},${y})"><circle r="${r}" fill="#6b5a55" ${T(3)}/><circle r="${r * .87}" fill="#f4ebdd" ${T(2)}/>`;
  for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, l = i % 5 ? .05 : .12; o += `<path d="M${Math.sin(a) * r * .8},${-Math.cos(a) * r * .8} L${Math.sin(a) * r * (.8 - l)},${-Math.cos(a) * r * (.8 - l)}" stroke="#3a2c28" stroke-width="${i % 5 ? 1.5 : 3.5}"/>`; }
  for (let i = 1; i <= 12; i++) { const a = i * 30 * Math.PI / 180; o += `<text x="${Math.sin(a) * r * .58}" y="${-Math.cos(a) * r * .58 + r * .07}" text-anchor="middle" font-family="IS" font-weight="600" font-size="${r * .19}" fill="#3a2c28">${i}</text>`; }
  o += `<g id="${id}-h"><path d="M0,${r * .08} L0,${-r * .42}" stroke="#2a1f1c" stroke-width="${r * .07}" stroke-linecap="round"/></g>
    <g id="${id}-m"><path d="M0,${r * .1} L0,${-r * .66}" stroke="#2a1f1c" stroke-width="${r * .045}" stroke-linecap="round"/></g>
    <g id="${id}-s"><path d="M0,${r * .16} L0,${-r * .7}" stroke="#c0392b" stroke-width="${r * .018}" stroke-linecap="round"/></g>
    <circle r="${r * .06}" fill="#2a1f1c"/><path d="M${-r * .5},${-r * .62} A${r * .8},${r * .8} 0 0 1 ${r * .3},${-r * .78}" stroke="#fff" stroke-width="${r * .06}" fill="none" opacity=".45" stroke-linecap="round"/></g>`;
  return o;
}
function reglerHorloge(id, h, m, s = 0) {
  tr(id + '-h', `rotate(${(h % 12) * 30 + m * .5})`); tr(id + '-m', `rotate(${m * 6 + s * .1})`); tr(id + '-s', `rotate(${s * 6})`);
}
function suspension(x, y) {
  const M = PAL.metal;
  return `<path d="M${x},-20 L${x},${y - 60}" stroke="#2c2522" stroke-width="4"/><rect x="${x - 12}" y="${y - 64}" width="24" height="22" rx="4" fill="${M[2]}" ${T(2.5)}/>
    <path d="M${x - 20},${y - 44} C${x - 70},${y - 30} ${x - 110},${y + 10} ${x - 118},${y + 44} L${x + 118},${y + 44} C${x + 110},${y + 10} ${x + 70},${y - 30} ${x + 20},${y - 44} Z" fill="${M[1]}" ${T(3)}/>
    <path d="M${x - 70},${y - 10} C${x - 50},${y - 30} ${x - 20},${y - 38} ${x},${y - 40}" stroke="${M[0]}" stroke-width="8" fill="none" stroke-linecap="round" opacity=".8"/>
    <ellipse cx="${x}" cy="${y + 44}" rx="118" ry="14" fill="${M[2]}" ${T(2.5)}/><ellipse cx="${x}" cy="${y + 48}" rx="40" ry="16" fill="#fff4cf"/>`;
}
function cadre(x, y, w, h, motif = 'soleil') {
  let art = '';
  if (motif === 'soleil') art = `<rect x="${x + 34}" y="${y + 34}" width="${w - 68}" height="${h - 68}" fill="#efcdae"/><circle cx="${x + w * .62}" cy="${y + h * .42}" r="${w * .14}" fill="#e2835e"/>
    <path d="M${x + 34},${y + h * .74} C${x + w * .3},${y + h * .56} ${x + w * .55},${y + h * .66} ${x + w - 34},${y + h * .6} L${x + w - 34},${y + h - 34} L${x + 34},${y + h - 34} Z" fill="#c98f71"/>
    <path d="M${x + w * .28},${y + h * .7} L${x + w * .28},${y + h * .5}" stroke="#7d5a48" stroke-width="5"/><circle cx="${x + w * .28}" cy="${y + h * .46}" r="${w * .07}" fill="#a3866a"/><circle cx="${x + w * .36}" cy="${y + h * .52}" r="${w * .05}" fill="#b49276"/>`;
  else art = `<rect x="${x + 34}" y="${y + 34}" width="${w - 68}" height="${h - 68}" fill="#e4d6c0"/><path d="M${x + 50},${y + h - 60} C${x + w * .3},${y + h * .3} ${x + w * .6},${y + h * .8} ${x + w - 50},${y + 60}" stroke="#c46a4e" stroke-width="14" fill="none"/>`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PAL.boisClair[1]}" ${T(3)}/><rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" fill="#f6ead8" ${T(2)}/>${art}
    <rect x="${x + 34}" y="${y + 34}" width="${w - 68}" height="${h - 68}" fill="none" ${T(2)}/><path d="M${x + 14},${y + h - 14} L${x + w - 14},${y + h - 14}" stroke="${PAL.bois[2]}" stroke-width="6" opacity=".4"/>`;
}
function liege(x, y, w, h, g = 5) {
  graine(g);
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PAL.boisClair[1]}" ${T(3)}/><rect x="${x + 12}" y="${y + 12}" width="${w - 24}" height="${h - 24}" fill="#d3a978"/>`;
  for (let i = 0; i < 40; i++) o += `<circle cx="${x + 16 + rnd() * (w - 32)}" cy="${y + 16 + rnd() * (h - 32)}" r="2" fill="#a97c50" opacity=".6"/>`;
  const items = [[.08, .1, .3, .42, 'p'], [.42, .08, .22, .22, 'y'], [.68, .12, .26, .36, 'p'], [.1, .58, .24, .3, 'y'], [.4, .4, .26, .46, 'p'], [.72, .56, .2, .22, 'r']];
  for (const [a, b, c, d, k] of items) {
    const xx = x + a * w, yy = y + b * h, ww = c * w, hh = d * h, rr = (rnd() - .5) * 8;
    const f = k === 'p' ? PAL.papier[0] : k === 'y' ? '#f1d16a' : '#f0a89a';
    o += `<g transform="rotate(${rr} ${xx + ww / 2} ${yy})"><rect x="${xx}" y="${yy}" width="${ww}" height="${hh}" fill="${f}" ${T(2)}/>`;
    if (k === 'p') for (let l = 0; l < 5; l++) o += `<path d="M${xx + 8},${yy + 14 + l * hh / 7} L${xx + ww - 8 - (l % 2) * 14},${yy + 14 + l * hh / 7}" stroke="#9c8f80" stroke-width="2"/>`;
    o += `<circle cx="${xx + ww / 2}" cy="${yy + 4}" r="5" fill="#c0392b" ${T(1.5)}/></g>`;
  }
  return o;
}
function plante(x, y, s = 1, g = 7, pot = '#e8dccb') {
  graine(g);
  let o = `<g transform="translate(${x},${y}) scale(${s})">`;
  const P = PAL.plante;
  for (let i = 0; i < 9; i++) {
    const a = -150 + i * 15 + rnd() * 10, l = 120 + rnd() * 90, ar = a * Math.PI / 180;
    const ex = Math.cos(ar) * l, ey = Math.sin(ar) * l - 30, c = P[i % 3];
    o += `<path d="M0,-30 Q${ex * .4},${ey * .6} ${ex},${ey}" stroke="${P[3]}" stroke-width="4" fill="none"/>
      <path d="M${ex * .55},${ey * .7 - 10} C${ex * .6 - 30},${ey * .9 - 30} ${ex + 10},${ey - 30} ${ex},${ey} C${ex - 20},${ey + 20} ${ex * .5},${ey * .8 + 20} ${ex * .55},${ey * .7 - 10} Z" fill="${c}" ${T(2.5)}/>
      <path d="M${ex * .58},${ey * .72 - 6} Q${ex * .8},${ey * .85} ${ex},${ey}" stroke="${P[3]}" stroke-width="2" fill="none" opacity=".6"/>`;
  }
  o += `<path d="M-48,-34 L48,-34 L38,40 Q0,48 -38,40 Z" fill="${pot}" ${T(3)}/><path d="M-52,-44 L52,-44 L50,-30 L-50,-30 Z" fill="${pot}" ${T(3)}/><path d="M24,-28 L18,38" stroke="#000" stroke-width="14" opacity=".08"/></g>`;
  return o;
}
function fenetre(x, y, w, h, mode = 'jour', rideau = '#c9867a') {
  let vue = '';
  if (mode === 'nuit') {
    vue = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#dNuit)"/>`;
    graine(11);
    for (let i = 0; i < 6; i++) { const bx = x + i * w / 5 - 20, bw = w / 5 + 10, bh = h * (.35 + rnd() * .35); vue += `<rect x="${bx}" y="${y + h - bh}" width="${bw}" height="${bh}" fill="#262a4f"/>`;
      for (let k = 0; k < 10; k++) if (rnd() < .55) vue += `<rect x="${bx + 10 + (k % 3) * bw / 3.4}" y="${y + h - bh + 20 + Math.floor(k / 3) * 34}" width="${bw / 6}" height="16" fill="#f7c873" opacity="${.5 + rnd() * .5}"/>`; }
    vue += `<circle cx="${x + w * .78}" cy="${y + h * .18}" r="${w * .07}" fill="#f6efd9" opacity=".9"/>`;
  } else {
    vue = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#dCiel)"/>`;
    graine(12);
    for (let i = 0; i < 5; i++) { const bx = x + i * w / 4 - 30, bw = w / 4 + 6, bh = h * (.3 + rnd() * .3); vue += `<rect x="${bx}" y="${y + h - bh}" width="${bw}" height="${bh}" fill="#e7cbb0"/>`;
      for (let k = 0; k < 6; k++) vue += `<rect x="${bx + 12 + (k % 2) * bw / 2}" y="${y + h - bh + 18 + Math.floor(k / 2) * 40}" width="${bw / 4}" height="22" fill="#b9c9cf"/>`; }
    vue += `<circle cx="${x + w * .25}" cy="${y + h * .2}" r="${w * .1}" fill="#fff3d6" opacity=".9"/><ellipse cx="${x + w * .7}" cy="${y + h * .7}" rx="${w * .22}" ry="${h * .2}" fill="#9db27d" opacity=".85"/>`;
  }
  const c = `<clipPath id="cf${x}${y}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`;
  return `${c}<rect x="${x - 18}" y="${y - 18}" width="${w + 36}" height="${h + 36}" fill="#efe3d0" ${T(3)}/><g clip-path="url(#cf${x}${y})">${vue}</g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${T(3)}/><path d="M${x + w / 2},${y} L${x + w / 2},${y + h} M${x},${y + h * .45} L${x + w},${y + h * .45}" stroke="#efe3d0" stroke-width="16"/>
    <path d="M${x + w / 2},${y} L${x + w / 2},${y + h} M${x},${y + h * .45} L${x + w},${y + h * .45}" stroke="${OL}" stroke-width="2" opacity=".5"/>
    <rect x="${x - 30}" y="${y + h + 14}" width="${w + 60}" height="22" fill="#efe3d0" ${T(3)}/>
    <path d="M${x - 70},${y - 40} C${x - 40},${y + h * .3} ${x - 64},${y + h * .7} ${x - 40},${y + h + 60} L${x + 30},${y + h + 60} C${x + 10},${y + h * .6} ${x + 30},${y + h * .3} ${x + 20},${y - 40} Z" fill="${rideau}" ${T(3)}/>
    <path d="M${x + w + 70},${y - 40} C${x + w + 40},${y + h * .3} ${x + w + 64},${y + h * .7} ${x + w + 40},${y + h + 60} L${x + w - 30},${y + h + 60} C${x + w - 10},${y + h * .6} ${x + w - 30},${y + h * .3} ${x + w - 20},${y - 40} Z" fill="${rideau}" ${T(3)}/>
    <path d="M${x - 30},${y} C${x - 26},${y + h * .4} ${x - 30},${y + h * .7} ${x - 14},${y + h + 50} M${x + w + 30},${y} C${x + w + 26},${y + h * .4} ${x + w + 30},${y + h * .7} ${x + w + 14},${y + h + 50}" stroke="#a5655a" stroke-width="4" fill="none" opacity=".7"/>
    <rect x="${x - 90}" y="${y - 52}" width="${w + 180}" height="14" rx="7" fill="${PAL.bois[2]}" ${T(2.5)}/>`;
}
function canape(x, y, w, h = 430) {
  const C = PAL.canape, M = PAL.moutarde, O = PAL.orange, n = w > 700 ? 3 : 2, bw = (w - 160) / n;
  let o = `<rect x="${x + 50}" y="${y}" width="${w - 100}" height="${h * .55}" rx="40" fill="${C[2]}" ${T(3)}/>`;
  for (let i = 0; i < n; i++) { const bx = x + 80 + i * bw; o += `<rect x="${bx}" y="${y + 18}" width="${bw - 4}" height="${h * .46}" rx="34" fill="${C[1]}" ${T(3)}/>
    <path d="M${bx + 20},${y + 40} Q${bx + bw / 2},${y + 30} ${bx + bw - 24},${y + 40}" stroke="${C[0]}" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>
    ${[.3, .7].map(f => `<circle cx="${bx + bw * f}" cy="${y + h * .25}" r="5" fill="${C[3]}"/><path d="M${bx + bw * f - 16},${y + h * .25 - 12} L${bx + bw * f},${y + h * .25} L${bx + bw * f + 16},${y + h * .25 - 12}" stroke="${C[3]}" stroke-width="2.5" fill="none"/>`).join('')}`; }
  // assise
  o += `<rect x="${x + 60}" y="${y + h * .46}" width="${w - 120}" height="${h * .3}" rx="26" fill="${C[1]}" ${T(3)}/>`;
  for (let i = 1; i < n; i++) o += `<path d="M${x + 60 + i * (w - 120) / n},${y + h * .48} L${x + 60 + i * (w - 120) / n},${y + h * .74}" stroke="${C[3]}" stroke-width="3"/>`;
  o += `<path d="M${x + 80},${y + h * .5} L${x + w - 80},${y + h * .5}" stroke="${C[0]}" stroke-width="8" stroke-linecap="round" opacity=".6"/>`;
  // base et pieds
  o += `<rect x="${x + 40}" y="${y + h * .74}" width="${w - 80}" height="${h * .16}" rx="12" fill="${C[2]}" ${T(3)}/>
    <path d="M${x + 80},${y + h * .9} L${x + 74},${y + h} L${x + 96},${y + h} L${x + 100},${y + h * .9} M${x + w - 80},${y + h * .9} L${x + w - 74},${y + h} L${x + w - 96},${y + h} L${x + w - 100},${y + h * .9}" fill="${PAL.bois[1]}" ${T(2.5)}/>`;
  // accoudoirs
  for (const s of [0, 1]) { const ax = s ? x + w - 110 : x; o += `<rect x="${ax}" y="${y + h * .3}" width="110" height="${h * .6}" rx="44" fill="${C[1]}" ${T(3)}/><path d="M${ax + 24},${y + h * .36} Q${ax + 55},${y + h * .32} ${ax + 86},${y + h * .36}" stroke="${C[0]}" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/><rect x="${ax + (s ? 0 : 70)}" y="${y + h * .34}" width="40" height="${h * .54}" rx="20" fill="${C[2]}" opacity=".5"/>`; }
  // coussins
  const coussin = (cx, cy, r, c, motif) => `<g transform="rotate(${r} ${cx} ${cy})"><path d="M${cx - 80},${cy - 70} Q${cx},${cy - 86} ${cx + 80},${cy - 70} Q${cx + 92},${cy} ${cx + 80},${cy + 70} Q${cx},${cy + 84} ${cx - 80},${cy + 70} Q${cx - 92},${cy} ${cx - 80},${cy - 70} Z" fill="${c[1]}" ${T(3)}/>
    ${motif ? Array.from({ length: 3 }, (_, k) => `<path d="M${cx - 56},${cy - 30 + k * 30} l14,-10 l14,10 l14,-10 l14,10 l14,-10 l14,10 l14,-10 l14,10" stroke="${c[0]}" stroke-width="5" fill="none"/>`).join('') : `<path d="M${cx - 40},${cy - 40} Q${cx},${cy - 10} ${cx + 30},${cy + 40}" stroke="${c[2]}" stroke-width="4" fill="none"/>`}
    <path d="M${cx + 40},${cy - 66} Q${cx + 86},${cy} ${cx + 60},${cy + 70}" stroke="${c[2]}" stroke-width="12" fill="none" opacity=".45"/></g>`;
  o += coussin(x + 150, y + h * .34, -12, M, true) + coussin(x + w - 150, y + h * .34, 10, O, false);
  return o;
}
function tableBasse(cx, cy, w, objets = true) {
  const B = PAL.bois, h = w * .22;
  let o = `<path d="M${cx - w * .4},${cy + h * .4} L${cx - w * .44},${cy + h * 1.7} L${cx - w * .4},${cy + h * 1.7} L${cx - w * .34},${cy + h * .4} M${cx + w * .4},${cy + h * .4} L${cx + w * .44},${cy + h * 1.7} L${cx + w * .4},${cy + h * 1.7} L${cx + w * .34},${cy + h * .4}" fill="${B[2]}" ${T(3)}/>
    <ellipse cx="${cx}" cy="${cy + 18}" rx="${w / 2}" ry="${h / 2}" fill="${B[2]}" ${T(3)}/><ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" fill="${B[0]}" ${T(3)}/>
    <ellipse cx="${cx - w * .1}" cy="${cy - h * .12}" rx="${w * .3}" ry="${h * .22}" fill="#fff" opacity=".12"/>`;
  if (objets) {
    graine(21);
    // livres empilés
    const lx = cx - w * .38, ly = cy - 6;
    [['#c25a3f', 120], ['#e6d3b0', 110], ['#4f7d84', 124]].forEach(([c, ww], k) => { const yy = ly - k * 22; o += `<path d="M${lx},${yy} L${lx + ww},${yy - 8} L${lx + ww},${yy - 28} L${lx},${yy - 20} Z" fill="${c}" ${T(2.5)}/><path d="M${lx + 6},${yy - 8} L${lx + ww - 4},${yy - 15}" stroke="#fff" stroke-width="2.5" opacity=".6"/>`; });
    // papiers
    for (let i = 0; i < 4; i++) { const px = cx - w * .14 + i * w * .1, py = cy - 10 + (i % 2) * 14, r = (rnd() - .5) * 24;
      o += `<g transform="rotate(${r} ${px} ${py})"><rect x="${px - 50}" y="${py - 30}" width="100" height="62" fill="${PAL.papier[0]}" ${T(2)}/>${[0, 1, 2, 3].map(l => `<path d="M${px - 40},${py - 18 + l * 12} L${px + 36 - (l % 2) * 18},${py - 18 + l * 12}" stroke="#a5998a" stroke-width="2"/>`).join('')}</g>`; }
    o += `<rect x="${cx - w * .02}" y="${cy - 26}" width="34" height="30" fill="#f1d16a" ${T(2)} transform="rotate(-8 ${cx} ${cy})"/><rect x="${cx + w * .22}" y="${cy + 4}" width="30" height="28" fill="#f1d16a" ${T(2)} transform="rotate(10 ${cx + w * .22} ${cy})"/>`;
    // livre ouvert
    const bx = cx + w * .3, by = cy - 4;
    o += `<path d="M${bx - 70},${by - 10} Q${bx - 34},${by - 26} ${bx},${by - 12} Q${bx + 34},${by - 26} ${bx + 70},${by - 10} L${bx + 72},${by + 22} Q${bx + 34},${by + 8} ${bx},${by + 22} Q${bx - 34},${by + 8} ${bx - 72},${by + 22} Z" fill="${PAL.papier[0]}" ${T(2.5)}/><path d="M${bx},${by - 12} L${bx},${by + 22}" ${T(2)}/>
      ${[0, 1, 2].map(l => `<path d="M${bx - 60},${by - 4 + l * 8} Q${bx - 32},${by - 14 + l * 8} ${bx - 8},${by - 4 + l * 8} M${bx + 8},${by - 4 + l * 8} Q${bx + 32},${by - 14 + l * 8} ${bx + 60},${by - 4 + l * 8}" stroke="#a5998a" stroke-width="2" fill="none"/>`).join('')}`;
  }
  return o;
}
function bureau(x, y, w, ecran = 'site') {
  const B = PAL.bois, M = PAL.metal;
  let o = `<rect x="${x}" y="${y}" width="${w}" height="26" fill="${B[0]}" ${T(3)}/><rect x="${x + 10}" y="${y + 26}" width="${w * .38}" height="300" fill="${B[1]}" ${T(3)}/>
    <rect x="${x + 24}" y="${y + 44}" width="${w * .38 - 28}" height="80" fill="${B[0]}" ${T(2.5)}/><rect x="${x + 24}" y="${y + 136}" width="${w * .38 - 28}" height="80" fill="${B[0]}" ${T(2.5)}/>
    <path d="M${x + w * .19 - 16},${y + 84} L${x + w * .19 + 16},${y + 84} M${x + w * .19 - 16},${y + 176} L${x + w * .19 + 16},${y + 176}" stroke="${B[3]}" stroke-width="6" stroke-linecap="round"/>
    <rect x="${x + w - 30}" y="${y + 26}" width="20" height="300" fill="${B[1]}" ${T(3)}/>`;
  // écran (iMac)
  const ex = x + w * .45, ew = w * .46, eh = ew * .62, ey = y - eh - 46;
  o += `<path d="M${ex + ew / 2 - 22},${ey + eh} L${ex + ew / 2 - 30},${y - 4} L${ex + ew / 2 + 30},${y - 4} L${ex + ew / 2 + 22},${ey + eh} Z" fill="#c9ccd0" ${T(2.5)}/><rect x="${ex + ew / 2 - 50}" y="${y - 8}" width="100" height="10" rx="4" fill="#c9ccd0" ${T(2.5)}/>
    <rect x="${ex}" y="${ey}" width="${ew}" height="${eh}" rx="10" fill="#2f2b2b" ${T(3)}/><rect x="${ex + 10}" y="${ey + 10}" width="${ew - 20}" height="${eh - 34}" fill="url(#dEcran)"/>
    <rect x="${ex}" y="${ey + eh - 24}" width="${ew}" height="24" rx="6" fill="#d7d9dc" ${T(2)}/>`;
  if (ecran === 'site') o += `<rect x="${ex + 10}" y="${ey + 10}" width="${ew - 20}" height="24" fill="#e8b84a"/><rect x="${ex + 24}" y="${ey + 48}" width="${ew * .4}" height="14" rx="4" fill="#3a3a3a"/><rect x="${ex + 24}" y="${ey + 70}" width="${ew * .3}" height="10" rx="4" fill="#9aa3a8"/>
      <rect x="${ex + ew * .55}" y="${ey + 44}" width="${ew * .34}" height="${eh * .44}" rx="6" fill="#fff" ${T(1.5)}/><rect x="${ex + ew * .58}" y="${ey + 56}" width="${ew * .28}" height="8" rx="4" fill="#d6dade"/><rect x="${ex + ew * .58}" y="${ey + 72}" width="${ew * .28}" height="8" rx="4" fill="#d6dade"/><rect x="${ex + ew * .58}" y="${ey + 90}" width="${ew * .2}" height="12" rx="6" fill="#22a05a"/>`;
  else o += `<rect x="${ex + 24}" y="${ey + 30}" width="${ew * .5}" height="14" rx="4" fill="#9aa3a8"/><rect x="${ex + 24}" y="${ey + 54}" width="${ew * .7}" height="10" rx="4" fill="#c4cace"/><rect x="${ex + 24}" y="${ey + 72}" width="${ew * .6}" height="10" rx="4" fill="#c4cace"/>`;
  // clavier, pot à crayons, lampe de bureau
  o += `<path d="M${ex + 20},${y - 2} L${ex + ew * .7},${y - 2} L${ex + ew * .66},${y - 16} L${ex + 30},${y - 16} Z" fill="#e3e5e7" ${T(2)}/>
    <rect x="${x + 40}" y="${y - 64}" width="44" height="64" rx="6" fill="#d58a5c" ${T(2.5)}/><path d="M${x + 50},${y - 64} L${x + 44},${y - 120} M${x + 62},${y - 64} L${x + 64},${y - 128} M${x + 74},${y - 64} L${x + 84},${y - 114}" stroke="${OL}" stroke-width="4"/>
    <path d="M${x + 44},${y - 120} l-4,-12 M${x + 64},${y - 128} l0,-12 M${x + 84},${y - 114} l4,-12" stroke="#e3b766" stroke-width="7" stroke-linecap="round"/>`;
  const lx = x + w * .3;
  o += `<ellipse cx="${lx}" cy="${y - 6}" rx="40" ry="10" fill="${M[2]}" ${T(2.5)}/><path d="M${lx},${y - 10} L${lx + 30},${y - 130} L${lx - 30},${y - 210}" stroke="${M[1]}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M${lx},${y - 10} L${lx + 30},${y - 130} L${lx - 30},${y - 210}" stroke="${OL}" stroke-width="2" fill="none" opacity=".5"/>
    <circle cx="${lx + 30}" cy="${y - 130}" r="9" fill="${M[2]}"/><path d="M${lx - 40},${y - 222} L${lx + 34},${y - 210} L${lx + 10},${y - 156} L${lx - 64},${y - 176} Z" fill="${M[1]}" ${T(3)}/><ellipse cx="${lx - 27}" cy="${y - 166}" rx="38" ry="10" fill="#fff1c8" transform="rotate(12 ${lx - 27} ${y - 166})"/>`;
  return o;
}
function chaiseBureau(x, y) {
  const M = PAL.metal;
  return `<path d="M${x - 70},${y - 260} Q${x},${y - 290} ${x + 70},${y - 260} L${x + 64},${y - 120} Q${x},${y - 104} ${x - 64},${y - 120} Z" fill="#5c4d49" ${T(3)}/><path d="M${x},${y - 110} L${x},${y - 40}" stroke="${M[2]}" stroke-width="14"/>
    <rect x="${x - 84}" y="${y - 120}" width="168" height="30" rx="14" fill="#6b5a55" ${T(3)}/><path d="M${x - 70},${y} L${x},${y - 40} L${x + 70},${y} M${x - 30},${y + 6} L${x},${y - 40} L${x + 30},${y + 6}" stroke="${M[2]}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
}
// ---------------- cuisine ----------------
function placard(x, y, w, h, n = 2, c = PAL.sauge) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c[2]}" ${T(3)}/>`;
  const dw = (w - 12) / n;
  for (let i = 0; i < n; i++) { const dx = x + 6 + i * dw; o += `<rect x="${dx + 4}" y="${y + 6}" width="${dw - 8}" height="${h - 12}" fill="${c[1]}" ${T(2.5)}/><rect x="${dx + 18}" y="${y + 20}" width="${dw - 36}" height="${h - 40}" fill="${c[0]}" ${T(2)} opacity=".9"/>
    <rect x="${i % 2 ? dx + 14 : dx + dw - 22}" y="${y + h / 2 - 22}" width="8" height="44" rx="4" fill="#c9a25a" ${T(1.5)}/>`; }
  return o;
}
function credence(x, y, w, h) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PAL.carreau[0]}"/>`;
  for (let yy = y; yy < y + h; yy += 44) for (let xx = x + ((yy - y) / 44 % 2) * 44; xx < x + w; xx += 88) o += `<rect x="${xx}" y="${yy}" width="86" height="42" fill="none" stroke="${PAL.carreau[1]}" stroke-width="3"/>`;
  return o;
}
function evier(cx, y, ouvert = true) {
  // plan de travail, cuve, robinet, caisson sous évier (portes ouvertes, siphon)
  const S = PAL.sauge;
  let o = `<path d="M${cx - 150},${y + 10} L${cx + 150},${y + 10} L${cx + 130},${y + 46} L${cx - 130},${y + 46} Z" fill="#9ea6a8" ${T(2.5)}/>
    <path d="M${cx - 10},${y + 10} L${cx - 10},${y - 120} Q${cx - 10},${y - 170} ${cx + 40},${y - 170} Q${cx + 86},${y - 170} ${cx + 86},${y - 120} L${cx + 86},${y - 100}" stroke="${OL}" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M${cx - 10},${y + 10} L${cx - 10},${y - 120} Q${cx - 10},${y - 170} ${cx + 40},${y - 170} Q${cx + 86},${y - 170} ${cx + 86},${y - 120} L${cx + 86},${y - 100}" stroke="#c7ced1" stroke-width="13" fill="none" stroke-linecap="round"/>
    <rect x="${cx - 46}" y="${y - 30}" width="20" height="36" rx="6" fill="#c7ced1" ${T(2)}/>`;
  return o;
}
function caissonEvier(x, y, w, h, ouvert = true) {
  const S = PAL.sauge;
  if (!ouvert) return placard(x, y, w, h, 2);
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#3b2c27" ${T(3)}/><rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" fill="#4a3730"/>
    <path d="M${x + 6},${y + h - 50} L${x + w - 6},${y + h - 50}" stroke="#5e4840" stroke-width="6"/>`;
  // siphon et tuyaux
  const sx = x + w / 2;
  o += `<path d="M${sx},${y + 6} L${sx},${y + h * .36} Q${sx},${y + h * .56} ${sx + 50},${y + h * .56} Q${sx + 96},${y + h * .56} ${sx + 96},${y + h * .36} L${sx + 96},${y + h * .3} L${x + w - 6},${y + h * .3}" stroke="${OL}" stroke-width="34" fill="none" stroke-linejoin="round"/>
    <path d="M${sx},${y + 6} L${sx},${y + h * .36} Q${sx},${y + h * .56} ${sx + 50},${y + h * .56} Q${sx + 96},${y + h * .56} ${sx + 96},${y + h * .36} L${sx + 96},${y + h * .3} L${x + w - 6},${y + h * .3}" stroke="#ded9cf" stroke-width="26" fill="none" stroke-linejoin="round"/>
    <rect x="${sx - 22}" y="${y + h * .33}" width="44" height="20" rx="6" fill="#c9c3b6" ${T(2.5)}/>
    <rect x="${x + 30}" y="${y + h - 120}" width="56" height="70" rx="10" fill="#d85b4a" ${T(2.5)}/><rect x="${x + 44}" y="${y + h - 134}" width="28" height="18" fill="#f2efe8" ${T(2)}/>
    <rect x="${x + w - 110}" y="${y + h - 110}" width="70" height="60" fill="#e6c86a" ${T(2.5)}/>`;
  // portes ouvertes en perspective
  o += `<path d="M${x},${y} L${x - 90},${y + 40} L${x - 90},${y + h + 30} L${x},${y + h} Z" fill="${S[1]}" ${T(3)}/><path d="M${x - 20},${y + 30} L${x - 74},${y + 56} L${x - 74},${y + h} L${x - 20},${y + h - 20} Z" fill="${S[0]}" ${T(2)}/>
    <path d="M${x + w},${y} L${x + w + 90},${y + 40} L${x + w + 90},${y + h + 30} L${x + w},${y + h} Z" fill="${S[2]}" ${T(3)}/><path d="M${x + w + 20},${y + 30} L${x + w + 74},${y + 56} L${x + w + 74},${y + h} L${x + w + 20},${y + h - 20} Z" fill="${S[1]}" ${T(2)}/>`;
  return o;
}
function frigo(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="#efe6d6" ${T(3)}/><path d="M${x},${y + h * .36} L${x + w},${y + h * .36}" ${T(3)}/>
    <rect x="${x + 18}" y="${y + h * .12}" width="14" height="${h * .18}" rx="7" fill="#c9bfae" ${T(2)}/><rect x="${x + 18}" y="${y + h * .42}" width="14" height="${h * .22}" rx="7" fill="#c9bfae" ${T(2)}/>
    <rect x="${x + w * .45}" y="${y + h * .46}" width="64" height="80" fill="#fff" ${T(2)} transform="rotate(-6 ${x + w * .45} ${y + h * .46})"/><rect x="${x + w * .48}" y="${y + h * .48}" width="52" height="46" fill="#9cc0d0" transform="rotate(-6 ${x + w * .45} ${y + h * .46})"/>
    <circle cx="${x + w * .7}" cy="${y + h * .18}" r="12" fill="#e07f5a" ${T(2)}/><rect x="${x + w * .5}" y="${y + h * .62}" width="56" height="36" fill="#f1d16a" ${T(2)}/>
    <rect x="${x + w - 30}" y="${y + 20}" width="16" height="${h - 40}" rx="8" fill="#000" opacity=".06"/>`;
}
function etagereMurale(x, y, w) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="16" fill="${PAL.bois[0]}" ${T(2.5)}/>`;
  const bocal = (bx, bh, c) => `<rect x="${bx}" y="${y - bh}" width="52" height="${bh}" rx="10" fill="#e9f1f2" fill-opacity=".7" ${T(2.5)}/><rect x="${bx + 4}" y="${y - bh * .6}" width="44" height="${bh * .6 - 4}" rx="6" fill="${c}"/><rect x="${bx - 2}" y="${y - bh - 12}" width="56" height="14" rx="4" fill="${PAL.bois[1]}" ${T(2)}/>`;
  o += bocal(x + 20, 90, '#e8c27a') + bocal(x + 86, 70, '#c86a4a') + bocal(x + 152, 100, '#d9d0b8') + plante(x + w - 60, y - 2, .4, 9, '#d88a62');
  return o;
}
// ---------------- atelier de Marc ----------------
function panneauOutils(x, y, w, h) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#caa47c" ${T(3)}/>`;
  for (let yy = y + 20; yy < y + h; yy += 28) for (let xx = x + 20; xx < x + w; xx += 28) o += `<circle cx="${xx}" cy="${yy}" r="3" fill="#8c6a4c"/>`;
  const acier = '#b7c0c4', rouge = '#c9553f', jaune = '#e3b23c';
  o += `<g transform="translate(${x + 70},${y + 60}) rotate(8)"><rect x="-12" y="0" width="24" height="190" rx="8" fill="${acier}" ${T(2.5)}/><path d="M-34,-20 L34,-20 L22,26 L-22,26 Z" fill="${acier}" ${T(2.5)}/><path d="M-12,-20 L12,-20 L8,6 L-8,6 Z" fill="#caa47c" ${T(2)}/></g>
    <g transform="translate(${x + 170},${y + 50})"><rect x="-14" y="40" width="28" height="200" rx="10" fill="${rouge}" ${T(2.5)}/><path d="M-40,0 L40,0 L40,44 L-40,44 Z" fill="${acier}" ${T(2.5)}/><path d="M-26,44 L26,44 L18,70 L-18,70 Z" fill="${acier}" ${T(2)}/></g>
    <g transform="translate(${x + 280},${y + 70}) rotate(-10)"><path d="M-14,0 L-6,160 L6,160 L14,0 Z" fill="${acier}" ${T(2.5)}/><path d="M-30,150 C-40,220 -10,240 -6,160 M30,150 C40,220 10,240 6,160" fill="${jaune}" ${T(2.5)}/></g>
    <g transform="translate(${x + 380},${y + 60})"><rect x="-8" y="0" width="16" height="200" rx="6" fill="#9c6548" ${T(2.5)}/><path d="M-50,-10 L50,-10 L46,22 L-46,22 Z" fill="${acier}" ${T(2.5)}/></g>
    <g transform="translate(${x + w - 120},${y + 40})"><path d="M0,0 C60,0 90,40 90,90 C90,140 60,180 0,180" stroke="#c07a4a" stroke-width="18" fill="none"/><path d="M0,0 C60,0 90,40 90,90 C90,140 60,180 0,180" stroke="${OL}" stroke-width="3" fill="none"/><path d="M20,20 C60,24 76,56 76,90 C76,126 60,154 20,160" stroke="#d99266" stroke-width="12" fill="none"/></g>
    <rect x="${x + 30}" y="${y + h - 120}" width="${w - 60}" height="16" fill="${PAL.bois[0]}" ${T(2.5)}/>
    ${[0, 1, 2, 3].map(i => `<rect x="${x + 50 + i * (w - 100) / 4}" y="${y + h - 196}" width="${(w - 100) / 4 - 20}" height="76" fill="#d4a46e" ${T(2.5)}/><rect x="${x + 70 + i * (w - 100) / 4}" y="${y + h - 176}" width="${(w - 100) / 4 - 60}" height="24" fill="#fbf5ea" ${T(1.5)}/>`).join('')}`;
  return o;
}
function calendrier(x, y) {
  let o = `<rect x="${x}" y="${y}" width="150" height="190" fill="#fbf5ea" ${T(2.5)}/><rect x="${x}" y="${y}" width="150" height="46" fill="#c9553f" ${T(2.5)}/><text x="${x + 75}" y="${y + 32}" text-anchor="middle" font-family="IS" font-weight="700" font-size="24" fill="#fff">DÉC</text>`;
  for (let i = 0; i < 20; i++) o += `<rect x="${x + 12 + (i % 5) * 26}" y="${y + 60 + Math.floor(i / 5) * 30}" width="20" height="20" fill="${i === 8 ? '#f1d16a' : '#e9dfcd'}"/>`;
  return o;
}
function etabli(x, y, w) {
  const B = PAL.bois;
  let o = `<rect x="${x}" y="${y}" width="${w}" height="30" fill="${B[0]}" ${T(3)}/><rect x="${x + 20}" y="${y + 30}" width="24" height="320" fill="${B[1]}" ${T(3)}/><rect x="${x + w - 44}" y="${y + 30}" width="24" height="320" fill="${B[1]}" ${T(3)}/>
    <rect x="${x + 44}" y="${y + 200}" width="${w - 88}" height="18" fill="${B[1]}" ${T(2.5)}/>
    <rect x="${x + 70}" y="${y + 120}" width="170" height="80" rx="8" fill="#c9553f" ${T(3)}/><path d="M${x + 120},${y + 120} Q${x + 155},${y + 90} ${x + 190},${y + 120}" stroke="${OL}" stroke-width="8" fill="none"/>`;
  // ordinateur portable
  const lx = x + w * .5;
  o += `<path d="M${lx - 120},${y} L${lx + 120},${y} L${lx + 110},${y - 12} L${lx - 110},${y - 12} Z" fill="#c9ccd0" ${T(2.5)}/><path d="M${lx - 104},${y - 12} L${lx - 94},${y - 170} L${lx + 94},${y - 170} L${lx + 104},${y - 12} Z" fill="#3a3f46" ${T(3)}/><path d="M${lx - 90},${y - 24} L${lx - 82},${y - 158} L${lx + 82},${y - 158} L${lx + 90},${y - 24} Z" fill="url(#dEcran)"/>`;
  // facture, tasse
  o += `<rect x="${x + w - 230}" y="${y - 10}" width="90" height="16" fill="${PAL.papier[0]}" ${T(2)} transform="rotate(-6 ${x + w - 230} ${y})"/>`;
  return o;
}
