// Personnages « ronds » au style de la vidéo de référence : grosse tête ronde à contour noir épais, sans nez ni oreilles,
// yeux blancs cerclés, bras en traits noirs souples, vêtements en aplats avec une ombre franche, jambes en tubes.
// Repère local : pieds au sol en (0,0), y vers le bas, unité = 1 px à l'échelle 1 (environ 1 060 px de haut debout).
const ROND = { trait: '#1a1310', peau: ['#f6cda5', '#ebb385', '#d39463'], bouche: '#5e2222', langue: '#d9605e' };
const STYLES_ROND = {
  sophie: {
    haut: ['#ecbf5c', '#d8a23f', '#b4812b'], bas: ['#4f5d7c', '#3d4864', '#2c3449'], chaussure: ['#f6f1e8', '#d6cdbd'], semelle: '#bfb4a2',
    cheveux: ['#86503a', '#653a26', '#4a291b'], lunettes: '#2f2420', chignon: true, col: 'v',
  },
  marc: {
    haut: ['#819c66', '#647f4e', '#4c633a'], dessous: ['#f1e6d0', '#dccdb2'], bas: ['#7a7262', '#645c4d', '#4e483c'], chaussure: ['#94603c', '#734628'], semelle: '#3a2a20',
    bonnet: ['#e88447', '#c9672f', '#a24f22'], barbe: ['#c8733a', '#a85a2b', '#83431f'], col: 'veste',
  },
};
const _deg = Math.PI / 180;
const _f = v => (+v).toFixed(1);
function _ik(A, B, l1, l2, dir) {
  const dx = B.x - A.x, dy = B.y - A.y; let d = Math.hypot(dx, dy) || 1e-3;
  const dd = Math.min(l1 + l2 - .5, Math.max(Math.abs(l1 - l2) + .5, d));
  const a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const ux = dx / d, uy = dy / d;
  return { x: A.x + a * ux - dir * h * uy, y: A.y + a * uy + dir * h * ux, cible: { x: A.x + ux * Math.min(d, l1 + l2 - .5), y: A.y + uy * Math.min(d, l1 + l2 - .5) } };
}

class Rond {
  constructor(id, style) { this.id = id; this.st = STYLES_ROND[style]; this.nom = style; }
  svg() { return `<g id="${this.id}"></g>`; }

  // ---------- tête ----------
  tete(p) {
    const st = this.st, T = ROND.trait, id = this.id, R = 125;
    const fx = (p.tourne || 0) * 30, fy = (p.leve || 0) * 14;
    let o = '';
    // chignon de Sophie (derrière le haut du crâne)
    if (st.chignon) o += `<g transform="translate(${18 + fx * .3},-142)"><circle r="54" fill="${st.cheveux[1]}" stroke="${T}" stroke-width="8"/>
      <path d="M-30,-14 C-14,-40 26,-38 34,-8 M-24,18 C-4,30 22,24 34,6" stroke="${st.cheveux[2]}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M-18,-30 C-4,-40 14,-38 22,-30" stroke="${st.cheveux[0]}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
    // crâne
    o += `<circle r="${R}" fill="url(#${id}-peau)" stroke="${T}" stroke-width="9"/>`;
    // ombre propre (côté opposé à la lumière), en croissant
    o += `<path d="M${R * .52},${-R * .82} A${R},${R} 0 0 1 ${-R * .35},${R * .96} A${R * 1.08},${R * 1.08} 0 0 0 ${R * .52},${-R * .82} Z" fill="${ROND.peau[2]}" opacity=".45"/>`;
    // lueur d'écran ou de bord (intégration à la lumière du décor)
    if (p.lueur) o += `<circle r="${R - 6}" fill="url(#${id}-lueur)" opacity="${p.lueur}"/>`;
    if (p.rim) o += `<path d="M${p.rim.cote * R * .2},${-R * .97} A${R - 7},${R - 7} 0 0 ${p.rim.cote > 0 ? 1 : 0} ${p.rim.cote * R * .9},${R * .35}" stroke="${p.rim.couleur || '#fff3d6'}" stroke-width="7" fill="none" stroke-linecap="round" opacity="${p.rim.force ?? .55}"/>`;
    // joues
    if (p.joues) o += `<ellipse cx="${fx - 66}" cy="30" rx="20" ry="11" fill="#e88a7a" opacity="${p.joues * .45}"/><ellipse cx="${fx + 66}" cy="30" rx="20" ry="11" fill="#e88a7a" opacity="${p.joues * .45}"/>`;
    // barbe de Marc (sous la bouche)
    if (st.barbe) o += `<path d="M${-R + 2},14 C${-R + 4},80 -70,${R + 18} 0,${R + 22} C70,${R + 18} ${R - 4},80 ${R - 2},14 C${R - 22},44 ${fx + 70},46 ${fx + 42},44 C${fx + 18},34 ${fx - 18},34 ${fx - 42},44 C${fx - 70},46 ${-R + 22},44 ${-R + 2},14 Z"
      fill="${st.barbe[1]}" stroke="${T}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M${-R + 30},40 C-80,${R} 60,${R + 4} ${R - 34},48" stroke="${st.barbe[2]}" stroke-width="7" fill="none" opacity=".55"/>
      <path d="M-60,70 l6,14 M-30,90 l4,14 M10,96 l2,14 M44,84 l-2,14 M74,62 l-4,13" stroke="${st.barbe[0]}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
    // yeux
    const yeux = p.yeux || 'ouverts', ex = [fx - 43, fx + 43], ey = -6 + fy;
    for (let k = 0; k < 2; k++) {
      const x = ex[k], c = `${id}-oeil${k}`;
      if (yeux === 'ouverts') {
        const ry = 36 * (p.oeil || 1), rx = 30 * (p.oeil || 1);
        o += `<clipPath id="${c}"><ellipse cx="${x}" cy="${ey}" rx="${rx}" ry="${ry}"/></clipPath>`;
        o += `<ellipse cx="${x}" cy="${ey}" rx="${rx}" ry="${ry}" fill="#fffdf8"/>`;
        const px = x + (p.regardX || 0) * 13, py = ey + (p.regardY || 0) * 15;
        o += `<g clip-path="url(#${c})"><circle cx="${px}" cy="${py}" r="${13 * (p.pupille || 1)}" fill="#120c0a"/><circle cx="${px - 4}" cy="${py - 5}" r="4.5" fill="#fff"/>`;
        const pa = Math.max(p.paup || 0, p.cligne || 0);
        if (pa > 0) { const yl = ey - ry + 2 * ry * pa; o += `<path d="M${x - rx - 4},${ey - ry - 4} L${x + rx + 4},${ey - ry - 4} L${x + rx + 4},${yl} Q${x},${yl + 8} ${x - rx - 4},${yl} Z" fill="${ROND.peau[1]}"/><path d="M${x - rx},${yl} Q${x},${yl + 8} ${x + rx},${yl}" stroke="${T}" stroke-width="5" fill="none"/>`; }
        o += `</g><ellipse cx="${x}" cy="${ey}" rx="${rx}" ry="${ry}" fill="none" stroke="${T}" stroke-width="6"/>`;
      } else if (yeux === 'heureux') o += `<path d="M${x - 24},${ey + 8} Q${x},${ey - 22} ${x + 24},${ey + 8}" stroke="${T}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
      else if (yeux === 'fermes') o += `<path d="M${x - 24},${ey} Q${x},${ey + 16} ${x + 24},${ey}" stroke="${T}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
      else if (yeux === 'plisses') { const s = k ? -1 : 1; o += `<path d="M${x - 20 * s},${ey - 14} L${x + 16 * s},${ey} L${x - 20 * s},${ey + 14}" stroke="${T}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
      // cernes (fatigue, inquiétude)
      if (p.cernes) o += `<path d="M${x - 28},${ey + 26} Q${x},${ey + 50} ${x + 28},${ey + 26} Q${x},${ey + 38} ${x - 28},${ey + 26} Z" fill="#9a5f57" opacity="${p.cernes * .75}"/>`;
    }
    // lunettes rondes de Sophie
    if (st.lunettes) {
      const L = st.lunettes;
      o += `<circle cx="${ex[0]}" cy="${ey}" r="45" fill="#fff" fill-opacity=".1" stroke="${L}" stroke-width="7"/><circle cx="${ex[1]}" cy="${ey}" r="45" fill="#fff" fill-opacity=".1" stroke="${L}" stroke-width="7"/>
        <path d="M${ex[0] + 45},${ey - 4} Q${fx},${ey - 16} ${ex[1] - 45},${ey - 4}" stroke="${L}" stroke-width="6" fill="none"/>
        <path d="M${ex[0] - 45},${ey - 6} L${-R + 4},${ey - 14} M${ex[1] + 45},${ey - 6} L${R - 4},${ey - 14}" stroke="${L}" stroke-width="6"/>
        <path d="M${ex[0] - 26},${ey - 22} l10,-8 M${ex[1] - 26},${ey - 22} l10,-8" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
    }
    // sourcils : -1 inquiet (bouts intérieurs relevés), +1 fâché
    const sa = p.sourcils || 0, sh = (p.sourcilsH || 0) * 14, by = ey - 58 - sh;
    const sc = st.barbe ? st.barbe[2] : st.cheveux ? st.cheveux[2] : T;
    for (const k of [0, 1]) {
      const s = k ? 1 : -1, xo = ex[k] + s * 24, xi = ex[k] - s * 20, yo = by + sa * -8 + (sa < 0 ? 8 : 0), yi = by + sa * 14;
      o += `<path d="M${xo},${yo} Q${(xo + xi) / 2},${Math.min(yo, yi) - 9} ${xi},${yi}" stroke="${sc}" stroke-width="${st.barbe ? 11 : 8}" fill="none" stroke-linecap="round"/>`;
    }
    // bouche
    o += `<g transform="translate(${fx},${58 + fy})">${this.bouche(p.bouche || 'neutre')}</g>`;
    // cheveux de Sophie (calotte, raie sur le côté, mèches)
    if (st.cheveux) {
      const H = st.cheveux;
      o += `<path d="M${-R - 6},${10} C${-R - 14},-70 -84,${-R - 14} 0,${-R - 10} C84,${-R - 14} ${R + 14},-70 ${R + 6},${10} C${R - 6},-28 ${R - 26},-62 ${60 + fx * .4},-80 C${30 + fx * .4},-92 ${-10 + fx * .4},-94 ${-24 + fx * .4},-82 C${-44 + fx * .4},-60 ${-86},-42 ${-R + 8},-10 C${-R + 2},0 ${-R - 2},6 ${-R - 6},10 Z"
        fill="${H[1]}" stroke="${T}" stroke-width="9" stroke-linejoin="round"/>
        <path d="M${-24 + fx * .4},-82 C-60,-102 -96,-84 ${-R + 4},-30" stroke="${H[2]}" stroke-width="7" fill="none" opacity=".7"/>
        <path d="M-70,-104 C-40,-118 10,-120 44,-108" stroke="${H[0]}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>
        <path d="M${R - 2},0 C${R + 6},34 ${R - 4},58 ${R - 16},74 M${-R + 2},0 C${-R - 8},30 ${-R + 2},54 ${-R + 12},68" stroke="${H[1]}" stroke-width="12" fill="none" stroke-linecap="round"/>
        <path d="M${R - 2},0 C${R + 6},34 ${R - 4},58 ${R - 16},74 M${-R + 2},0 C${-R - 8},30 ${-R + 2},54 ${-R + 12},68" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`;
    }
    // bonnet de Marc
    if (st.bonnet) {
      const B = st.bonnet;
      o += `<path d="M${-R - 8},-62 C${-R - 12},-120 -80,${-R - 34} 0,${-R - 34} C80,${-R - 34} ${R + 12},-120 ${R + 8},-62 Z" fill="${B[1]}" stroke="${T}" stroke-width="9"/>
        <path d="M-40,${-R - 26} C-26,-140 -22,-124 -20,-108 M30,${-R - 26} C40,-140 42,-124 42,-108 M-86,-136 C-80,-126 -78,-116 -78,-106 M86,-136 C90,-126 92,-116 92,-106" stroke="${B[2]}" stroke-width="5" fill="none" opacity=".6"/>
        <path d="M-70,${-R - 6} C-40,${-R - 22} 20,${-R - 24} 60,${-R - 12}" stroke="${B[0]}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>
        <path d="M${-R - 10},-104 Q0,-130 ${R + 10},-104 L${R + 6},-62 Q0,-84 ${-R - 6},-62 Z" fill="${B[0]}" stroke="${T}" stroke-width="9" stroke-linejoin="round"/>
        ${Array.from({ length: 13 }, (_, i) => { const x = -R + 4 + i * 20; return `<path d="M${x},${-106 + Math.abs(x) * .17} L${x},${-64 + Math.abs(x) * .16}" stroke="${B[2]}" stroke-width="4" opacity=".55"/>`; }).join('')}`;
    }
    // sueur
    if (p.sueur) for (const [x, y, s] of [[-78, -66, 1], [-46, -92, .75]].slice(0, p.sueur > 1.5 ? 2 : 1))
      o += `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,-26 C10,-8 16,4 16,12 C16,22 8,28 0,28 C-8,28 -16,22 -16,12 C-16,4 -10,-8 0,-26 Z" fill="#7fc6f0" stroke="${T}" stroke-width="4"/><path d="M-6,8 C-7,14 -4,19 0,20" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
    return o;
  }

  bouche(b) {
    const T = ROND.trait, B = ROND.bouche, Lg = ROND.langue;
    switch (b) {
      case 'sourire': return `<path d="M-30,-6 Q0,22 30,-6" stroke="${T}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      case 'malin': return `<path d="M-26,0 Q4,16 30,-10" stroke="${T}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      case 'grand': return `<path d="M-38,-8 Q0,52 38,-8 Q0,0 -38,-8 Z" fill="${B}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/><path d="M-30,-5 Q0,1 30,-5 L28,4 Q0,9 -28,4 Z" fill="#fff"/><path d="M-14,24 Q0,14 14,24 Q0,32 -14,24 Z" fill="${Lg}"/>`;
      case 'o': return `<ellipse cx="0" cy="4" rx="13" ry="16" fill="${B}" stroke="${T}" stroke-width="6"/>`;
      case 'cri': return `<path d="M-30,-10 Q-34,40 0,42 Q34,40 30,-10 Q0,-18 -30,-10 Z" fill="${B}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/><path d="M-24,-10 Q0,-15 24,-10 L22,-1 Q0,-5 -22,-1 Z" fill="#fff"/><path d="M-16,32 Q0,20 16,32 Q0,40 -16,32 Z" fill="${Lg}"/>`;
      case 'triste': return `<path d="M-24,10 Q0,-10 24,10" stroke="${T}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      case 'moue': return `<path d="M-20,6 Q-8,-4 0,2 Q8,8 20,0" stroke="${T}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      case 'souffle': return `<ellipse cx="0" cy="2" rx="9" ry="6" fill="${B}" stroke="${T}" stroke-width="5"/><path d="M-60,-10 q-8,6 0,12 M60,-10 q8,6 0,12" stroke="${T}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      case 'a': return `<path d="M-20,-4 Q0,30 20,-4 Q0,-8 -20,-4 Z" fill="${B}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/><path d="M-9,16 Q0,10 9,16 Q0,21 -9,16 Z" fill="${Lg}"/>`;
      case 'e': return `<path d="M-24,-2 Q0,18 24,-2 Q0,-6 -24,-2 Z" fill="${B}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`;
      case 'dents': return `<path d="M-30,-8 L30,-8 Q32,14 0,16 Q-32,14 -30,-8 Z" fill="#fff" stroke="${T}" stroke-width="6" stroke-linejoin="round"/><path d="M-30,3 L30,3 M-10,-8 L-10,15 M10,-8 L10,15" stroke="${T}" stroke-width="3"/>`;
      default: return `<path d="M-18,2 Q0,6 18,2" stroke="${T}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    }
  }

  // ---------- mains (orientées selon l'avant-bras) ----------
  main(H, ang, forme, cote) {
    const T = ROND.trait, P = ROND.peau, a = ang / _deg;
    if (forme === 'hanche') return `<g transform="translate(${_f(H.x)},${_f(H.y)}) rotate(${_f(a)})"><ellipse cx="10" cy="0" rx="22" ry="17" fill="${T}"/><ellipse cx="6" cy="-14" rx="10" ry="7" fill="${T}" transform="rotate(-30 6 -14)"/></g>`;
    let o = `<g transform="translate(${_f(H.x)},${_f(H.y)}) rotate(${_f(a)})">`;
    if (forme === 'ouverte' || forme === 'salut') o += `<path d="M-6,-16 C10,-24 30,-22 44,-14 C52,-10 52,-4 44,-3 L30,-4 C40,-2 50,2 48,8 C46,13 38,12 30,10 C36,14 40,20 34,23 C28,26 18,20 12,18 C4,22 -8,18 -10,6 C-12,-4 -12,-12 -6,-16 Z" fill="${P[1]}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M2,-18 C-2,-30 6,-38 14,-32 C18,-28 16,-22 12,-18" fill="${P[1]}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
    else if (forme === 'pointe') o += `<path d="M-8,-14 C6,-22 22,-20 30,-12 L58,-10 C66,-10 66,0 58,0 L30,0 C34,6 32,16 22,18 C8,20 -8,16 -12,4 C-14,-4 -12,-10 -8,-14 Z" fill="${P[1]}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M8,2 Q18,4 24,10" stroke="${T}" stroke-width="3" fill="none"/>`;
    else if (forme === 'pouce') o += `<g transform="rotate(${_f(-a)})"><path d="M-18,-6 C-18,-20 -4,-24 4,-20 L6,-46 C6,-56 18,-56 20,-46 L22,-18 C34,-18 36,-6 30,-2 C36,4 32,12 26,14 C30,20 24,28 14,26 L-8,24 C-18,22 -20,10 -18,-6 Z" fill="${P[1]}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M-4,4 L26,2 M-4,14 L22,14" stroke="${T}" stroke-width="3"/></g>`;
    else o += `<circle cx="10" cy="0" r="22" fill="${P[1]}" stroke="${T}" stroke-width="5"/><path d="M18,-14 Q24,-6 18,2 M18,2 Q24,10 16,16" stroke="${T}" stroke-width="3" fill="none"/>`;
    return o + `</g>`;
  }

  telephone(H, p) {
    const T = ROND.trait, r = (p.telRot || 0);
    const glow = p.ecranLumiere ? `<ellipse cx="0" cy="-60" rx="46" ry="62" fill="#d8ecff" opacity="${.22 * p.ecranLumiere}"/>` : '';
    return `<g transform="translate(${_f(H.x)},${_f(H.y - 38)}) rotate(${r})">${glow}
      <rect x="-30" y="-58" width="60" height="112" rx="13" fill="#2b2f38" stroke="${T}" stroke-width="6"/>
      <rect x="-22" y="-50" width="26" height="30" rx="8" fill="#3a404b"/><circle cx="-14" cy="-42" r="6" fill="#151820" stroke="#596070" stroke-width="2"/><circle cx="-4" cy="-30" r="5" fill="#151820" stroke="#596070" stroke-width="2"/>
      <path d="M22,-50 L22,40" stroke="#4b5260" stroke-width="3" opacity=".7"/></g>
      ${this.main({ x: H.x, y: H.y - 6 }, -Math.PI / 2, 'poing')}`;
  }

  // ---------- corps ----------
  poser(p) {
    const st = this.st, T = ROND.trait, id = this.id;
    const pench = (p.pench || 0) * _deg, cs = Math.cos(pench), sn = Math.sin(pench);
    const hanche = p.hanche || { x: 0, y: -420 }, resp = 1 + Math.sin((p.t || 0) * 2.4) * .006;
    const rot = (x, y) => ({ x: hanche.x + x * cs - y * resp * sn, y: hanche.y + x * sn + y * resp * cs });
    let o = `<defs><radialGradient id="${id}-peau" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${ROND.peau[0]}"/><stop offset=".55" stop-color="${ROND.peau[1]}"/><stop offset="1" stop-color="${ROND.peau[1]}"/></radialGradient>
      <radialGradient id="${id}-lueur" cx=".5" cy="1" r=".9"><stop offset="0" stop-color="#cfe8ff" stop-opacity=".55"/><stop offset="1" stop-color="#9fd0ff" stop-opacity="0"/></radialGradient></defs>`;
    // ---- jambes (tubes) ----
    const ass = p.assis;
    const piedG = p.piedG || { x: -58, y: 0 }, piedD = p.piedD || { x: 58, y: 0 };
    const jambe = (cote, pied, genouF) => {
      const hip = rot(cote * 52, -14), ank = { x: pied.x, y: pied.y - 44 };
      const k = genouF || _ik(hip, ank, 205, 200, cote * (ass ? 1 : -.15));
      const W = 88, d = `M${_f(hip.x)},${_f(hip.y)} L${_f(k.x)},${_f(k.y)} L${_f(ank.x)},${_f(ank.y)}`;
      let s = `<path d="${d}" stroke="${T}" stroke-width="${W + 16}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${d}" stroke="${st.bas[1]}" stroke-width="${W}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${d}" transform="translate(${W * .22},4)" stroke="${st.bas[2]}" stroke-width="${W * .38}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
        <path d="${d}" transform="translate(${-W * .26},0)" stroke="${st.bas[0]}" stroke-width="${W * .14}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`;
      if (st.nom === 'marc' || this.nom === 'marc') { const mx = (hip.x + k.x) / 2 + cote * 18, my = (hip.y + k.y) / 2 + 10; s += `<rect x="${_f(mx - 22)}" y="${_f(my - 24)}" width="44" height="52" rx="6" fill="${st.bas[1]}" stroke="${T}" stroke-width="5"/><path d="M${_f(mx - 22)},${_f(my - 10)} L${_f(mx + 22)},${_f(my - 10)}" stroke="${T}" stroke-width="4"/>`; }
      // pli au genou
      s += `<path d="M${_f(k.x - 22)},${_f(k.y - 4)} Q${_f(k.x)},${_f(k.y + 8)} ${_f(k.x + 18)},${_f(k.y - 6)}" stroke="${st.bas[2]}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      // chaussure vue de face
      const C = st.chaussure, sx = pied.x, sy = pied.y;
      s += `<path d="M${sx - 58},${sy - 6} C${sx - 60},${sy - 40} ${sx - 34},${sy - 58} ${sx},${sy - 58} C${sx + 34},${sy - 58} ${sx + 60},${sy - 40} ${sx + 58},${sy - 6} Z" fill="${C[0]}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
        <path d="M${sx - 26},${sy - 46} L${sx + 26},${sy - 46} M${sx - 22},${sy - 34} L${sx + 22},${sy - 34}" stroke="${C[1]}" stroke-width="5" stroke-linecap="round"/>
        <path d="M${sx - 60},${sy - 12} L${sx + 60},${sy - 12} L${sx + 60},${sy + 4} Q${sx},${sy + 10} ${sx - 60},${sy + 4} Z" fill="${st.semelle}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`;
      return s;
    };
    const legs = jambe(-1, piedG, p.genouG) + jambe(1, piedD, p.genouD);
    // ---- buste (dans le repère tourné de la hanche) ----
    const H = st.haut;
    let buste = `<g transform="translate(${_f(hanche.x)},${_f(hanche.y)}) rotate(${_f(p.pench || 0)}) scale(1,${(resp * .9).toFixed(4)})">`;
    const corps = `M-116,-398 C-138,-384 -136,-340 -128,-300 L-114,-36 Q-116,8 -84,10 L84,10 Q116,8 114,-36 L128,-300 C136,-340 138,-384 116,-398 Q0,-430 -116,-398 Z`;
    buste += `<path d="${corps}" fill="${H[1]}" stroke="${T}" stroke-width="9" stroke-linejoin="round"/>`;
    buste += `<clipPath id="${id}-corps"><path d="${corps}"/></clipPath><g clip-path="url(#${id}-corps)">
      <path d="M60,-420 C90,-300 96,-120 80,20 L140,20 L140,-420 Z" fill="${H[2]}" opacity=".75"/>
      <path d="M-104,-380 C-112,-300 -108,-160 -100,-40" stroke="${H[0]}" stroke-width="12" fill="none" stroke-linecap="round" opacity=".7"/>
      <path d="M-140,-28 L140,-28 L140,30 L-140,30 Z" fill="${H[2]}" opacity=".55"/>`;
    if (st.col === 'v') buste += `<path d="M-60,-414 L0,-320 L60,-414 Z" fill="${ROND.peau[1]}"/><path d="M-62,-414 L0,-318 L62,-414" stroke="${H[2]}" stroke-width="16" fill="none" stroke-linejoin="round"/><path d="M-70,-414 L0,-306 L70,-414" stroke="${T}" stroke-width="6" fill="none" stroke-linejoin="round"/>
      ${[-240, -170, -100].map(y => `<circle cx="0" cy="${y}" r="7" fill="${H[2]}" stroke="${T}" stroke-width="3"/>`).join('')}
      <path d="M0,-306 L0,0" stroke="${T}" stroke-width="4"/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${-100 + i * 25},-20 L${-100 + i * 25},6" stroke="${H[2]}" stroke-width="4"/>`).join('')}`;
    if (st.col === 'veste') {
      const D = st.dessous;
      buste += `<path d="M-44,-420 L-34,20 L34,20 L44,-420 Z" fill="${D[0]}"/><path d="M14,-420 L18,20 L34,20 L44,-420 Z" fill="${D[1]}"/>
        <path d="M-46,-416 L-36,20 M46,-416 L36,20" stroke="${T}" stroke-width="7"/>
        <path d="M-46,-416 L-92,-330 L-62,-322 L-40,-250 M46,-416 L92,-330 L62,-322 L40,-250" stroke="${T}" stroke-width="6" fill="${H[0]}" stroke-linejoin="round"/>
        <rect x="-104" y="-268" width="54" height="60" rx="6" fill="${H[1]}" stroke="${T}" stroke-width="5"/><path d="M-104,-252 L-50,-252" stroke="${T}" stroke-width="4"/>
        <rect x="50" y="-268" width="54" height="60" rx="6" fill="${H[1]}" stroke="${T}" stroke-width="5"/><path d="M50,-252 L104,-252" stroke="${T}" stroke-width="4"/>
        <path d="M-30,-410 Q0,-380 30,-410" stroke="${D[1]}" stroke-width="10" fill="none"/>`;
    }
    buste += `</g><path d="${corps}" fill="none" stroke="${T}" stroke-width="9" stroke-linejoin="round"/></g>`;
    // assise vue de face : les cuisses viennent vers nous, on les voit en raccourci (deux rondeurs qui couvrent le bas du buste)
    if (ass) for (const cote of [-1, 1]) {
      const hip = rot(cote * 56, -10), k = p['genou' + (cote < 0 ? 'G' : 'D')] || { x: cote * 88, y: hanche.y + 18 }, B = st.bas;
      const cx = (hip.x + k.x) / 2, cy = (hip.y + k.y) / 2 + 6;
      buste += `<ellipse cx="${_f(cx)}" cy="${_f(cy)}" rx="66" ry="60" fill="${B[1]}" stroke="${T}" stroke-width="8"/>
        <path d="M${_f(cx + 22)},${_f(cy - 46)} C${_f(cx + 58)},${_f(cy - 22)} ${_f(cx + 54)},${_f(cy + 32)} ${_f(cx + 14)},${_f(cy + 52)}" stroke="${B[2]}" stroke-width="16" fill="none" stroke-linecap="round" opacity=".8"/>
        <ellipse cx="${_f(cx - 18)}" cy="${_f(cy - 18)}" rx="20" ry="14" fill="${B[0]}" opacity=".45"/>`;
    }
    // ---- tête ----
    const inc = (p.inclin || 0) * _deg + pench, cou = rot(0, -371);
    const tc = { x: cou.x + Math.sin(inc) * 104 + (p.teteX || 0), y: cou.y - Math.cos(inc) * 104 + (p.teteY || 0) };
    const tete = `<g transform="translate(${_f(tc.x)},${_f(tc.y)}) rotate(${_f(inc / _deg)})">${this.tete(p)}</g>`;
    // ---- bras (traits noirs souples) et mains ----
    const bras = (cote) => {
      const S = rot(cote * 108, -335), m = p['main' + (cote < 0 ? 'G' : 'D')] || { x: cote * 138, y: -440 + 40 * (1 - .9) };
      const forme = p['forme' + (cote < 0 ? 'G' : 'D')] || 'ouverte';
      const dir = (p['coude' + (cote < 0 ? 'G' : 'D')] ?? 1) * cote;
      const E = _ik(S, m, 190, 190, dir), Hm = E.cible;
      const mx = (S.x + Hm.x) / 2, my = (S.y + Hm.y) / 2, c = { x: mx + (E.x - mx) * 1.35, y: my + (E.y - my) * 1.35 };
      let s = `<path d="M${_f(S.x)},${_f(S.y)} Q${_f(c.x)},${_f(c.y)} ${_f(Hm.x)},${_f(Hm.y)}" stroke="${T}" stroke-width="13" fill="none" stroke-linecap="round"/>`;
      if (forme === 'tel') s += this.telephone(Hm, p);
      else if (forme === 'tasse') s += `<g transform="translate(${_f(Hm.x)},${_f(Hm.y - 30)})"><path d="M-30,-34 L30,-34 L26,34 Q0,42 -26,34 Z" fill="#f1e9dc" stroke="${T}" stroke-width="6" stroke-linejoin="round"/><path d="M28,-18 C50,-18 50,14 26,14" stroke="${T}" stroke-width="7" fill="none"/><path d="M-22,-24 L-20,24" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/><path d="M-30,-6 L30,-6" stroke="#c96a4a" stroke-width="8"/></g>${this.main({ x: Hm.x, y: Hm.y }, -Math.PI / 2, 'poing')}`;
      else s += this.main(Hm, Math.atan2(Hm.y - E.y, Hm.x - E.x), forme, cote);
      return s;
    };
    const devant = p.brasDevant ?? true;
    o += legs + (devant ? '' : bras(-1) + bras(1)) + buste + tete + (devant ? bras(-1) + bras(1) : '');
    const g = document.getElementById(id);
    g.setAttribute('transform', `translate(${_f(p.x)},${_f(p.y)}) scale(${(p.s || 1) * (p.flip || 1)},${p.s || 1})`);
    g.innerHTML = o;
  }
}
window.Rond = Rond;
