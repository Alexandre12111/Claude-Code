// Personnages construits exactement comme celui de la vidéo de référence, puis légèrement modifiés pour devenir Sophie et Marc.
// Mesures relevées image par image sur la référence (personnage debout, de face) et ramenées à une tête de 256 px :
//   hauteur totale = 4 têtes ; tête ronde posée directement sur le col (pas de cou visible) ; yeux ovales collés au milieu de la tête ;
//   épaules étroites (≈ 0,65 tête), gilet sans manches qui s'évase jusqu'à la taille (≈ 0,87 tête) ; tee shirt qui dépasse sous le gilet ;
//   jambes ≈ 1,5 tête, pantalon droit et large ; baskets en toile ; bras en traits noirs épais qui partent du haut du gilet.
// Repère local : pieds au sol en (0,0), y vers le bas. Même interface que les anciens personnages : svg(), poser(p).
const REF = { trait: '#1e0f0d', peau: ['#ecbd92', '#e2ad82', '#cf9870'], cou: '#b98060', bouche: '#4a1a1a', langue: '#d9605e', blanc: '#fbfbfa' };
const STYLES_REF = {
  // le personnage de la référence, tel quel (sert à vérifier les proportions)
  ref: { gilet: ['#46423a', '#35322b', '#24211c'], tee: ['#6b6355', '#564e44', '#403933'], bas: ['#3b3a36', '#2f2e2a', '#22211e'], chaussure: ['#4a4944', '#383836'],
    semelle: '#f1eee6', lacets: '#f1eee6', chaine: '#dcdcd8', impression: 'graff', logo: '#bdb9b0', cargo: true },
  // Sophie : même construction, chignon et cheveux châtains, cils, gilet moutarde, tee shirt crème, jean brut, baskets blanches
  sophie: { gilet: ['#e3ad4c', '#cb9332', '#a97624'], tee: ['#f3ebdc', '#e0d3bf', '#c9b9a0'], bas: ['#4a5774', '#3a4560', '#2b3348'], chaussure: ['#f5f1ea', '#ddd6c9'],
    semelle: '#ffffff', lacets: '#d8d0c2', chaine: '#d9ab3e', impression: null, logo: null, cargo: false, cheveux: ['#93593a', '#6e4029', '#4a2818'], cils: true },
  // Marc : le personnage de la référence presque à l'identique, avec un bonnet orange, une barbe de trois jours,
  // le logo de sa plomberie sur le gilet et des chaussures de chantier
  marc: { gilet: ['#46423a', '#35322b', '#24211c'], tee: ['#6b6355', '#564e44', '#403933'], bas: ['#3b3a36', '#2f2e2a', '#22211e'], chaussure: ['#a5733f', '#80582f'],
    semelle: '#3b2b20', lacets: '#ead8b9', chaine: null, impression: 'M', logo: '#ee8c47', cargo: true, bonnet: ['#f0904a', '#d27331', '#aa5620'], barbe: '#8a4f2e', bottes: true },
};
const _rd = Math.PI / 180, _r = v => (+v).toFixed(1);
function _ikR(A, B, l1, l2, dir) {
  const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1e-3;
  const dd = Math.min(l1 + l2 - .5, Math.max(Math.abs(l1 - l2) + .5, d));
  const a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), ux = dx / d, uy = dy / d;
  return { x: A.x + a * ux - dir * h * uy, y: A.y + a * uy + dir * h * ux, cible: { x: A.x + ux * Math.min(d, l1 + l2 - .5), y: A.y + uy * Math.min(d, l1 + l2 - .5) } };
}

class PersoRef {
  constructor(id, style) { this.id = id; this.st = STYLES_REF[style]; this.nom = style; }
  svg() { return `<g id="${this.id}"></g>`; }

  // ---------------- tête (rayon 128) ----------------
  tete(p) {
    const st = this.st, T = REF.trait, R = 128, id = this.id;
    const fx = (p.tourne || 0) * 34, fy = (p.leve || 0) * 12;
    let o = '';
    if (st.cheveux) {   // chignon, derrière le crâne
      const H = st.cheveux;
      o += `<g transform="translate(${_r(16 + fx * .4)},${-R - 14})"><ellipse rx="52" ry="46" fill="${H[1]}" stroke="${T}" stroke-width="8"/>
        <path d="M-30,-10 C-14,-34 22,-34 32,-6 M-26,16 C-6,28 20,24 32,8" stroke="${H[2]}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M-16,-26 C-2,-36 14,-34 22,-26" stroke="${H[0]}" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
    }
    // crâne : aplat de peau, contour noir épais (comme la référence), ombre propre très douce
    o += `<circle r="${R}" fill="${REF.peau[1]}" stroke="${T}" stroke-width="8"/>
      <path d="M${R * .55},${-R * .8} A${R},${R} 0 0 1 ${-R * .3},${R * .96} A${R * 1.1},${R * 1.1} 0 0 0 ${R * .55},${-R * .8} Z" fill="${REF.peau[2]}" opacity=".32"/>
      <ellipse cx="${-R * .42}" cy="${-R * .5}" rx="${R * .3}" ry="${R * .2}" transform="rotate(-35 ${-R * .42} ${-R * .5})" fill="${REF.peau[0]}" opacity=".55"/>`;
    if (p.rim) o += `<path d="M${p.rim.cote * R * .2},${-R * .97} A${R - 6},${R - 6} 0 0 ${p.rim.cote > 0 ? 1 : 0} ${p.rim.cote * R * .9},${R * .35}" stroke="${p.rim.couleur || '#fff3d6'}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${(p.rim.force ?? .5) * .8}"/>`;
    if (p.joues) o += `<ellipse cx="${fx - 70}" cy="34" rx="20" ry="11" fill="#e07c6a" opacity="${p.joues * .4}"/><ellipse cx="${fx + 70}" cy="34" rx="20" ry="11" fill="#e07c6a" opacity="${p.joues * .4}"/>`;
    // barbe de trois jours de Marc
    if (st.barbe) o += `<path d="M${-R + 8},18 C${-R + 16},92 -64,${R - 2} 0,${R - 1} C64,${R - 2} ${R - 16},92 ${R - 8},18 C${R - 30},58 ${fx + 60},${74 + fy} ${fx},${76 + fy} C${fx - 60},${74 + fy} ${-R + 30},58 ${-R + 8},18 Z" fill="${st.barbe}" opacity=".38"/>
      <path d="M${fx - 40},${44 + fy} C${fx - 20},${34 + fy} ${fx + 20},${34 + fy} ${fx + 40},${44 + fy} C${fx + 20},${40 + fy} ${fx - 20},${40 + fy} ${fx - 40},${44 + fy} Z" fill="${st.barbe}" opacity=".55"/>`;
    // yeux : deux ovales blancs collés, pupilles noires pleines, légèrement tournées vers l'intérieur
    const yeux = p.yeux || 'ouverts', ex = [fx - 34, fx + 34], ey = -8 + fy;
    for (let k = 0; k < 2; k++) {
      const x = ex[k], c = `${id}-oe${k}`;
      if (yeux === 'ouverts') {
        const rx = 33 * (p.oeil || 1), ry = 39 * (p.oeil || 1);
        o += `<clipPath id="${c}"><ellipse cx="${x}" cy="${ey}" rx="${rx}" ry="${ry}"/></clipPath><ellipse cx="${x}" cy="${ey}" rx="${rx}" ry="${ry}" fill="${REF.blanc}"/>`;
        const px = x + (p.regardX || 0) * 14 + (k ? -5 : 5), py = ey + 3 + (p.regardY || 0) * 17;
        o += `<g clip-path="url(#${c})"><circle cx="${_r(px)}" cy="${_r(py)}" r="${9.5 * (p.pupille || 1)}" fill="#050303"/>`;
        const pa = Math.max(p.paup || 0, p.cligne || 0);
        if (pa > 0) { const yl = ey - ry + 2 * ry * pa; o += `<path d="M${x - rx - 4},${ey - ry - 4} L${x + rx + 4},${ey - ry - 4} L${x + rx + 4},${_r(yl)} Q${x},${_r(yl + 7)} ${x - rx - 4},${_r(yl)} Z" fill="${REF.peau[1]}"/><path d="M${x - rx},${_r(yl)} Q${x},${_r(yl + 7)} ${x + rx},${_r(yl)}" stroke="${T}" stroke-width="5" fill="none"/>`; }
        o += `</g><ellipse cx="${x}" cy="${ey}" rx="${rx}" ry="${ry}" fill="none" stroke="${T}" stroke-width="5"/>`;
        if (st.cils) { const s = k ? 1 : -1; o += `<path d="M${x + s * rx * .72},${ey - ry * .72} l${s * 12},-10 M${x + s * rx * .92},${ey - ry * .4} l${s * 13},-5" stroke="${T}" stroke-width="5" stroke-linecap="round"/>`; }
      } else if (yeux === 'heureux') o += `<path d="M${x - 24},${ey + 8} Q${x},${ey - 22} ${x + 24},${ey + 8}" stroke="${T}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      else if (yeux === 'fermes') o += `<path d="M${x - 24},${ey} Q${x},${ey + 16} ${x + 24},${ey}" stroke="${T}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      else if (yeux === 'plisses') { const s = k ? -1 : 1; o += `<path d="M${x - 20 * s},${ey - 14} L${x + 16 * s},${ey} L${x - 20 * s},${ey + 14}" stroke="${T}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
      // cernes violacées (fatigue), comme dans la référence
      if (p.cernes) o += `<path d="M${x - 32},${ey + 22} Q${x},${ey + 58} ${x + 32},${ey + 22} Q${x},${ey + 42} ${x - 32},${ey + 22} Z" fill="#4e3442" opacity="${p.cernes * .62}"/>`;
    }
    // sourcils fins : -1 inquiet (bouts intérieurs relevés), +1 fâché (bouts intérieurs baissés, plus épais)
    const sa = p.sourcils || 0, by = ey - 62 - (p.sourcilsH || 0) * 12;
    for (const k of [0, 1]) {
      const s = k ? 1 : -1, xo = ex[k] + s * 26, xi = ex[k] - s * 12, yo = by + (sa < 0 ? 8 : -sa * 4), yi = by + sa * 16;
      o += `<path d="M${xo},${_r(yo)} Q${(xo + xi) / 2},${_r(Math.min(yo, yi) - 10)} ${xi},${_r(yi)}" stroke="${T}" stroke-width="${sa > .5 ? 8 : 6}" fill="none" stroke-linecap="round"/>`;
    }
    o += `<g transform="translate(${_r(fx * 1.1)},${62 + fy})">${this.bouche(p.bouche || 'neutre')}</g>`;
    // cheveux de Sophie : calotte avec raie sur le côté et deux mèches qui encadrent le visage
    if (st.cheveux) {
      const H = st.cheveux, k = fx * .4;
      o += `<path d="M${-R - 6},14 C${-R - 14},-70 -86,${-R - 14} 0,${-R - 10} C86,${-R - 14} ${R + 14},-70 ${R + 6},14 C${R - 6},-26 ${R - 26},-62 ${60 + k},-82 C${30 + k},-94 ${-10 + k},-96 ${-24 + k},-84 C${-44 + k},-62 -88,-44 ${-R + 8},-10 C${-R + 2},0 ${-R - 2},8 ${-R - 6},14 Z" fill="${H[1]}" stroke="${T}" stroke-width="8" stroke-linejoin="round"/>
        <path d="M${-24 + k},-84 C-60,-104 -98,-86 ${-R + 4},-30" stroke="${H[2]}" stroke-width="6" fill="none" opacity=".7"/>
        <path d="M-72,-106 C-40,-120 10,-122 46,-110" stroke="${H[0]}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".85"/>
        <path d="M${R - 2},0 C${R + 6},34 ${R - 4},60 ${R - 16},78 M${-R + 2},0 C${-R - 8},32 ${-R + 2},56 ${-R + 12},72" stroke="${H[1]}" stroke-width="13" fill="none" stroke-linecap="round"/>
        <path d="M${R - 2},0 C${R + 6},34 ${R - 4},60 ${R - 16},78 M${-R + 2},0 C${-R - 8},32 ${-R + 2},56 ${-R + 12},72" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>`;
    }
    // bonnet de Marc
    if (st.bonnet) {
      const B = st.bonnet;
      o += `<path d="M${-R - 8},-60 C${-R - 12},-120 -80,${-R - 36} 0,${-R - 36} C80,${-R - 36} ${R + 12},-120 ${R + 8},-60 Z" fill="${B[1]}" stroke="${T}" stroke-width="8"/>
        <path d="M-40,${-R - 28} C-26,-142 -22,-126 -20,-110 M30,${-R - 28} C40,-142 42,-126 42,-110 M-86,-138 C-80,-128 -78,-118 -78,-108 M86,-138 C90,-128 92,-118 92,-108" stroke="${B[2]}" stroke-width="5" fill="none" opacity=".6"/>
        <path d="M-70,${-R - 8} C-40,${-R - 24} 20,${-R - 26} 60,${-R - 14}" stroke="${B[0]}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>
        <path d="M${-R - 10},-102 Q0,-128 ${R + 10},-102 L${R + 6},-58 Q0,-82 ${-R - 6},-58 Z" fill="${B[0]}" stroke="${T}" stroke-width="8" stroke-linejoin="round"/>
        ${Array.from({ length: 13 }, (_, i) => { const x = -R + 6 + i * 20; return `<path d="M${x},${_r(-104 + Math.abs(x) * .17)} L${x},${_r(-62 + Math.abs(x) * .16)}" stroke="${B[2]}" stroke-width="4" opacity=".55"/>`; }).join('')}`;
    }
    if (p.sueur) for (const [x, y, s] of [[-86, -70, 1], [-54, -98, .75]].slice(0, p.sueur > 1.5 ? 2 : 1))
      o += `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,-26 C10,-8 16,4 16,12 C16,22 8,28 0,28 C-8,28 -16,22 -16,12 C-16,4 -10,-8 0,-26 Z" fill="#9fd4f2" stroke="${T}" stroke-width="4"/><path d="M-6,8 C-7,14 -4,19 0,20" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
    return o;
  }

  bouche(b) {
    const T = REF.trait, B = REF.bouche, Lg = REF.langue;
    switch (b) {
      // le petit sourire en coin de la référence, avec le pli du menton
      case 'sourire': return `<path d="M-44,-4 Q-6,26 40,-12" stroke="${T}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-12,24 Q-2,28 8,23" stroke="${T}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
      case 'malin': return `<path d="M-26,0 Q6,14 32,-12" stroke="${T}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      case 'grand': return `<path d="M-38,-8 Q0,50 38,-8 Q0,0 -38,-8 Z" fill="${B}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M-30,-5 Q0,1 30,-5 L28,4 Q0,9 -28,4 Z" fill="#fff"/><path d="M-14,24 Q0,14 14,24 Q0,32 -14,24 Z" fill="${Lg}"/>`;
      case 'o': return `<ellipse cx="0" cy="6" rx="14" ry="18" fill="${B}" stroke="${T}" stroke-width="5"/><path d="M-8,16 Q0,10 8,16 Q0,21 -8,16 Z" fill="${Lg}"/>`;
      case 'cri': return `<path d="M-30,-12 Q-36,40 0,44 Q36,40 30,-12 Q0,-20 -30,-12 Z" fill="${B}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M-24,-12 Q0,-17 24,-12 L22,-3 Q0,-7 -22,-3 Z" fill="#fff"/><path d="M-16,32 Q0,20 16,32 Q0,40 -16,32 Z" fill="${Lg}"/>`;
      case 'triste': return `<path d="M-22,8 Q0,-8 22,8" stroke="${T}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      case 'inquiet': return `<path d="M-26,6 Q-13,-4 0,3 Q13,10 26,0" stroke="${T}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      case 'moue': return `<path d="M-20,6 Q-8,-4 0,2 Q8,8 20,0" stroke="${T}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      case 'souffle': return `<ellipse cx="0" cy="2" rx="9" ry="6" fill="${B}" stroke="${T}" stroke-width="4"/><path d="M-60,-10 q-8,6 0,12 M60,-10 q8,6 0,12" stroke="${T}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      // bouche ouverte inquiète de la référence (dents du haut, langue)
      case 'a': return `<path d="M-22,-4 Q0,30 22,-4 Q0,-9 -22,-4 Z" fill="${B}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M-17,-4 Q0,-7 17,-4 L16,2 Q0,0 -16,2 Z" fill="#fff"/><path d="M-9,16 Q0,10 9,16 Q0,21 -9,16 Z" fill="${Lg}"/>`;
      case 'e': return `<path d="M-24,-2 Q0,18 24,-2 Q0,-6 -24,-2 Z" fill="${B}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
      case 'dents': return `<path d="M-30,-8 L30,-8 Q32,14 0,16 Q-32,14 -30,-8 Z" fill="#fff" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M-30,3 L30,3 M-10,-8 L-10,15 M10,-8 L10,15" stroke="${T}" stroke-width="3"/>`;
      default: return `<path d="M-18,2 Q0,6 18,2" stroke="${T}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    }
  }

  // ---------------- mains : peau, contour sombre, doigts distincts (longueur ≈ 0,34 tête, comme la référence) ----------------
  // Repère local de la main : poignet en (0,0), doigts vers +x, pouce du côté -y. Chaque doigt est une gélule cernée,
  // dessinée du plus lointain au plus proche pour que les séparations restent lisibles ; la paume recouvre les racines.
  _gelule(x1, y1, x2, y2, w, cx, cy) {
    const T = REF.trait, P = REF.peau[1], d = cx === undefined ? `M${_r(x1)},${_r(y1)} L${_r(x2)},${_r(y2)}` : `M${_r(x1)},${_r(y1)} Q${_r(cx)},${_r(cy)} ${_r(x2)},${_r(y2)}`;
    return `<path d="${d}" stroke="${T}" stroke-width="${w + 9}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${P}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  }
  _paume(d, bord = true) {
    const T = REF.trait, P = REF.peau[1];
    return bord ? `<path d="${d}" fill="${T}" stroke="${T}" stroke-width="9" stroke-linejoin="round"/>` : `<path d="${d}" fill="${P}"/>`;
  }
  formeMain(forme) {
    const G = (a, b, c, d, w, e, f) => this._gelule(a, b, c, d, w, e, f), T = REF.trait, P2 = REF.peau[2];
    const paume = 'M0,-19 C16,-25 36,-26 46,-19 C52,-7 52,9 46,19 C32,26 12,25 0,19 Z';
    const pli = `<path d="M10,-6 Q24,-2 34,-8" stroke="${P2}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (forme === 'ouverte' || forme === 'salut' || forme === 'genou') {
      // main détendue : doigts légèrement repliés, pouce relevé
      return this._paume(paume) + G(36, 18, 66, 24, 12, 54, 24) + G(40, 7, 78, 13, 13.5, 62, 11) + G(42, -4, 82, -1, 14, 64, -3) + G(40, -14, 78, -14, 13.5, 60, -16)
        + this._paume(paume, false) + pli + G(12, -16, 42, -36, 14, 24, -32);
    }
    if (forme === 'pointe') {
      // poing fermé, index tendu
      return this._paume(paume) + G(38, 16, 52, 18, 13) + G(42, 6, 56, 8, 14) + G(44, -4, 58, -3, 14) + G(40, -14, 88, -16, 13.5)
        + this._paume(paume, false) + `<path d="M50,13 L50,-6" stroke="${T}" stroke-width="3.5" opacity=".7"/>` + G(14, -14, 40, -4, 14, 30, -18);
    }
    if (forme === 'pouce') {
      // poing vu de face, pouce levé vers le haut de l'écran (le repère est redressé par l'appelant)
      return `<path d="M-22,-4 C-24,-24 -6,-30 14,-28 L30,-26 C40,-24 42,-10 36,-4 C44,2 42,14 34,16 C40,22 34,32 24,32 L-6,32 C-20,32 -24,18 -22,-4 Z" fill="${REF.peau[1]}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M-6,4 L30,2 M-6,16 L30,16" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/>` + G(-10, -20, -12, -62, 15, -4, -44);
    }
    // poing (aussi pour la main sur la hanche)
    return this._paume(paume) + G(40, 16, 52, 17, 13) + G(44, 6, 57, 7, 14) + G(45, -4, 58, -3, 14) + G(42, -14, 54, -14, 13.5)
      + this._paume(paume, false) + G(14, -14, 40, -6, 14, 30, -18);
  }
  // main au bout de l'avant-bras ; le pouce est retourné vers l'intérieur et le haut, comme une vraie main
  main(H, ang, forme, cote = 1) {
    const a = ang / _rd, th = { x: Math.sin(ang), y: -Math.cos(ang) }, pref = { x: -cote, y: -1 };
    const flip = th.x * pref.x + th.y * pref.y < 0 ? -1 : 1;
    if (forme === 'pouce') return `<g transform="translate(${_r(H.x)},${_r(H.y)}) scale(${cote < 0 ? -1 : 1},1)">${this.formeMain('pouce')}</g>`;
    return `<g transform="translate(${_r(H.x)},${_r(H.y)}) rotate(${_r(a)}) scale(1,${flip})">${this.formeMain(forme)}</g>`;
  }
  // téléphone vu de dos (bloc photo visible) ; la main le saisit par le bas, doigts repliés sur le dos de l'appareil
  telephone(C, p, cote) {
    const T = REF.trait, r = p.telRot || 0, c = p.telCote || cote, G = (a, b, x, y, w, e, f) => this._gelule(a, b, x, y, w, e, f);
    const glow = p.ecranLumiere ? `<ellipse cx="0" cy="-30" rx="70" ry="80" fill="#cfe6ff" opacity="${.25 * p.ecranLumiere}"/>` : '';
    const paume = `M${46 * c},4 C${58 * c},12 ${60 * c},52 ${48 * c},70 C${36 * c},80 ${14 * c},78 ${6 * c},66 L${24 * c},10 Z`;
    return `<g transform="translate(${_r(C.x)},${_r(C.y)}) rotate(${r})">${glow}
      ${this._paume(paume)}
      <rect x="-34" y="-64" width="68" height="124" rx="14" fill="#2f3542" stroke="${T}" stroke-width="5"/>
      <rect x="${c > 0 ? -26 : -2}" y="-56" width="28" height="32" rx="8" fill="#3d4453"/><circle cx="${c > 0 ? -18 : 6}" cy="-48" r="6" fill="#151820" stroke="#5c6475" stroke-width="2"/><circle cx="${c > 0 ? -7 : 17}" cy="-35" r="5" fill="#151820" stroke="#5c6475" stroke-width="2"/>
      <path d="M${-26 * c},-12 L${-26 * c},48" stroke="#59627a" stroke-width="3" opacity=".7"/>
      ${G(44 * c, 52, -10 * c, 52, 13)}${G(46 * c, 34, -20 * c, 34, 14)}${G(46 * c, 16, -24 * c, 16, 14)}${G(44 * c, -2, -20 * c, -2, 13.5)}
      ${this._paume(paume, false)}<path d="M${36 * c},20 Q${44 * c},40 ${36 * c},60" stroke="${REF.peau[2]}" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${G(-30 * c, -30, -38 * c, -8, 13)}</g>`;
  }
  // tasse tenue à pleine main (doigts autour du corps de la tasse), inclinable pour boire
  tasse(C, p, cote) {
    const T = REF.trait, r = p.tasseRot || 0, c = cote, G = (a, b, x, y, w) => this._gelule(a, b, x, y, w);
    const paume = `M${44 * c},-14 C${58 * c},-6 ${60 * c},30 ${48 * c},44 C${36 * c},52 ${18 * c},50 ${12 * c},40 L${26 * c},-10 Z`;
    return `<g transform="translate(${_r(C.x)},${_r(C.y)}) rotate(${_r(r * c)})">${this._paume(paume)}
      <path d="M${-30 * c},-30 C${-52 * c},-30 ${-54 * c},6 ${-30 * c},8" stroke="${T}" stroke-width="12" fill="none"/><path d="M${-30 * c},-30 C${-52 * c},-30 ${-54 * c},6 ${-30 * c},8" stroke="#f1e9dc" stroke-width="5" fill="none"/>
      <path d="M-32,-42 L32,-42 L28,38 Q0,46 -28,38 Z" fill="#f1e9dc" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="0" cy="-42" rx="32" ry="7" fill="#7a4a2e" stroke="${T}" stroke-width="4"/>
      <path d="M-32,-18 L31,-18" stroke="#c96a4a" stroke-width="8"/><path d="M${-22 * c},-30 L${-20 * c},28" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>
      ${G(46 * c, 32, -2 * c, 32, 12.5)}${G(48 * c, 15, -10 * c, 15, 13.5)}${G(48 * c, -2, -12 * c, -2, 13.5)}
      ${this._paume(paume, false)}${G(30 * c, -16, 4 * c, -36, 13)}</g>`;
  }

  // ---------------- jambes : pantalon droit et large, baskets en toile ----------------
  jambe(hip, k, pied, cote) {
    const st = this.st, T = REF.trait, B = st.bas, W = 100, ank = { x: pied.x, y: pied.y - 40 };
    const d = `M${_r(hip.x)},${_r(hip.y)} L${_r(k.x)},${_r(k.y)} L${_r(ank.x)},${_r(ank.y)}`;
    let s = `<path d="${d}" stroke="${T}" stroke-width="${W + 14}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" stroke="${B[1]}" stroke-width="${W}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" transform="translate(${cote * W * .26},2)" stroke="${B[2]}" stroke-width="${W * .3}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>
      <path d="${d}" transform="translate(${-cote * W * .2},0)" stroke="${B[0]}" stroke-width="${W * .16}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`;
    // poche cargo à rabat sur l'extérieur de la cuisse (orientée comme la cuisse)
    if (st.cargo) {
      const a = Math.atan2(k.y - hip.y, k.x - hip.x) / _rd - 90, mx = hip.x + (k.x - hip.x) * .55, my = hip.y + (k.y - hip.y) * .55;
      s += `<g transform="translate(${_r(mx)},${_r(my)}) rotate(${_r(a)}) translate(${cote * 40},0)"><rect x="-21" y="-34" width="42" height="72" rx="5" fill="${B[1]}" stroke="${T}" stroke-width="4"/>
        <path d="M-23,-34 L23,-34 L21,-12 L-21,-12 Z" fill="${B[0]}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/><circle cx="0" cy="-18" r="3" fill="${T}"/></g>`;
    }
    // plis du bas du pantalon
    s += `<path d="M${_r(ank.x - 30)},${_r(ank.y - 34)} q14,8 26,2 M${_r(ank.x + 4)},${_r(ank.y - 18)} q12,6 22,0" stroke="${B[2]}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    return s + this.chaussure(pied, cote);
  }
  // chaussure vue de face, légèrement tournée vers l'extérieur
  chaussure(pied, cote) {
    const st = this.st, T = REF.trait, C = st.chaussure, x = pied.x + cote * 18, y = pied.y;
    let s = '';
    if (st.bottes) s += `<g transform="translate(${_r(x)},${_r(y)})"><path d="M-56,-4 C-58,-44 -36,-62 0,-62 C36,-62 58,-44 56,-4 Z" fill="${C[0]}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M-20,-52 L20,-52 M-22,-40 L22,-40" stroke="${st.lacets}" stroke-width="5" stroke-linecap="round"/><path d="M-38,-26 Q0,-36 38,-26" stroke="${C[1]}" stroke-width="5" fill="none"/>
        <path d="M-60,-12 L60,-12 L60,4 Q0,10 -60,4 Z" fill="${st.semelle}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/></g>`;
    else s += `<g transform="translate(${_r(x)},${_r(y)})"><path d="M-60,-6 C-62,-40 -36,-56 0,-56 C36,-56 62,-40 60,-6 Z" fill="${C[1]}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M-34,-22 C-34,-36 -18,-42 0,-42 C18,-42 34,-36 34,-22 Z" fill="${st.semelle}" stroke="${T}" stroke-width="4"/>
        <path d="M-18,-50 L18,-50 M-20,-44 L20,-44" stroke="${st.lacets}" stroke-width="4" stroke-linecap="round"/>
        <path d="M-63,-16 L63,-16 L63,2 Q0,9 -63,2 Z" fill="${st.semelle}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M-60,-8 L60,-8" stroke="${C[1]}" stroke-width="3" opacity=".5"/></g>`;
    return s;
  }

  // jambes assises vues de face (comme la référence assise au bord du canapé) : cuisses raccourcies par la perspective
  // qui avancent vers nous et s'écartent, genoux ronds, tibias qui descendent droit jusqu'aux pieds posés au sol
  tibiaFace(k, pied, cote) {
    const st = this.st, T = REF.trait, B = st.bas, W = 100, ank = { x: pied.x, y: pied.y - 40 };
    const d = `M${_r(k.x)},${_r(k.y)} L${_r(ank.x)},${_r(ank.y)}`;
    let s = `<path d="${d}" stroke="${T}" stroke-width="${W + 14}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${B[1]}" stroke-width="${W}" fill="none" stroke-linecap="round"/>
      <path d="${d}" transform="translate(${cote * 30},4)" stroke="${B[2]}" stroke-width="28" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M${_r(ank.x - 30)},${_r(ank.y - 34)} q14,8 26,2 M${_r(ank.x + 4)},${_r(ank.y - 18)} q12,6 22,0" stroke="${B[2]}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    return s + this.chaussure(pied, cote);
  }
  cuisseFace(h, k, cote) {
    const st = this.st, T = REF.trait, B = st.bas, w0 = 52, w1 = 64;
    const d = `M${_r(h.x - w0)},${_r(h.y - 6)} L${_r(h.x + w0)},${_r(h.y - 6)} L${_r(k.x + w1)},${_r(k.y)} Q${_r(k.x + w1 + 4)},${_r(k.y + 46)} ${_r(k.x)},${_r(k.y + 50)} Q${_r(k.x - w1 - 4)},${_r(k.y + 46)} ${_r(k.x - w1)},${_r(k.y)} Z`;
    let s = `<path d="${d}" fill="${B[1]}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M${_r(h.x - cote * 40)},${_r(h.y)} L${_r(k.x - cote * 48)},${_r(k.y + 10)}" stroke="${B[2]}" stroke-width="18" stroke-linecap="round" opacity=".7"/>
      <ellipse cx="${_r(k.x + cote * 6)}" cy="${_r(k.y + 18)}" rx="40" ry="22" fill="${B[0]}" opacity=".5"/>
      <path d="M${_r(k.x - 30)},${_r(k.y + 34)} Q${_r(k.x)},${_r(k.y + 42)} ${_r(k.x + 30)},${_r(k.y + 34)}" stroke="${B[2]}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (st.cargo) s += `<g transform="translate(${_r((h.x + k.x) / 2 + cote * 40)},${_r((h.y + k.y) / 2 + 4)})"><rect x="-16" y="-20" width="32" height="40" rx="5" fill="${B[1]}" stroke="${T}" stroke-width="4"/><path d="M-18,-20 L18,-20 L16,-6 L-16,-6 Z" fill="${B[0]}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/></g>`;
    return s;
  }

  // ---------------- buste : gilet sans manches ouvert sur le tee shirt (repère de la hanche) ----------------
  buste(p) {
    const st = this.st, T = REF.trait, G = st.gilet, Te = st.tee, id = this.id;
    let o = '';
    // tee shirt : dépasse sous le gilet, col rond côtelé, chaîne, impression
    o += `<path d="M-100,-64 L-102,-34 Q0,-26 104,-34 L102,-64 Z" fill="${Te[1]}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-40,-372 L40,-372 L42,-40 L-42,-40 Z" fill="${Te[0]}"/><path d="M8,-372 L40,-372 L42,-40 L12,-40 Z" fill="${Te[1]}" opacity=".7"/>
      <path d="M-40,-150 L42,-150 L42,-40 L-42,-40 Z" fill="${Te[2]}" opacity=".35"/>`;
    if (st.impression === 'graff') o += `<path d="M-24,-292 l6,22 l6,-22 M-6,-292 l0,22 l12,0 M12,-292 l14,0 M19,-292 l0,24" stroke="#cfcac0" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`;
    if (st.impression === 'M') o += `<g transform="translate(0,-280)"><rect x="-20" y="-18" width="40" height="36" rx="8" fill="${st.logo}"/><path d="M-11,10 L-11,-9 L0,3 L11,-9 L11,10" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/></g>`;
    if (st.chaine) o += `<path d="M-30,-366 Q-14,-310 0,-300 Q14,-310 30,-366" stroke="${st.chaine}" stroke-width="4" fill="none" stroke-dasharray="5 3"/><circle cx="0" cy="-298" r="${st.cils ? 6 : 4}" fill="${st.chaine}" stroke="${T}" stroke-width="2"/>`;
    // col montant du gilet, visible de chaque côté du bas de la tête
    o += `<path d="M-72,-370 Q-80,-404 -52,-414 L52,-414 Q80,-404 72,-370 Z" fill="${G[2]}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`;
    // col rond et cou dans l'ombre de la tête
    o += `<ellipse cx="0" cy="-374" rx="44" ry="18" fill="${Te[2]}" stroke="${T}" stroke-width="5"/><ellipse cx="0" cy="-376" rx="34" ry="11" fill="${REF.cou}"/>`;
    // gilet : deux pans qui s'évasent vers la taille, bord côte en bas
    const pan = (c) => {
      const s = c, fill = c < 0 ? G[0] : G[1];
      const d = `M${-40 * s},-372 L${-64 * s},-378 Q${-88 * s},-370 ${-90 * s},-344 C${-98 * s},-280 ${-108 * s},-170 ${-112 * s},-64 L${-38 * s},-64 L${-38 * s},-340 Z`;
      return `<path d="${d}" fill="${fill}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
        <path d="M${-84 * s},-330 C${-92 * s},-260 ${-100 * s},-170 ${-104 * s},-96" stroke="${G[2]}" stroke-width="14" fill="none" stroke-linecap="round" opacity=".55"/>
        <path d="M${-106 * s},-94 L${-39 * s},-94" stroke="${T}" stroke-width="4"/>
        ${Array.from({ length: 7 }, (_, i) => `<path d="M${(-46 - i * 10) * s},-90 L${(-46 - i * 10) * s},-67" stroke="${G[2]}" stroke-width="3" opacity=".8"/>`).join('')}
        <path d="M${-40 * s},-338 L${-40 * s},-98" stroke="#dcd6cc" stroke-width="4" stroke-dasharray="4 4" opacity=".9"/>
        <path d="M${-58 * s},-200 L${-86 * s},-150" stroke="${T}" stroke-width="5" stroke-linecap="round"/><path d="M${-60 * s},-196 L${-84 * s},-154" stroke="${G[0]}" stroke-width="2" opacity=".6" transform="translate(${3 * s},2)"/>
        <path d="M${-40 * s},-372 L${-66 * s},-380 Q${-80 * s},-350 ${-62 * s},-306 L${-40 * s},-330 Z" fill="${G[2]}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
    };
    o += pan(-1) + pan(1);
    if (st.logo && st.impression !== 'M') o += `<path d="M44,-306 q6,-8 12,0 q6,8 12,0 M46,-294 l20,0" stroke="${st.logo}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (st.impression === 'M') o += `<g transform="translate(64,-300) rotate(4)"><rect x="-20" y="-11" width="40" height="22" rx="5" fill="${st.logo}" stroke="${T}" stroke-width="3"/><text x="0" y="6" text-anchor="middle" font-family="IS" font-weight="800" font-size="15" fill="#fff">MARC</text></g>`;
    // étiquette orange du tee shirt (détail de la référence)
    o += `<rect x="70" y="-60" width="10" height="16" fill="#e0763a" stroke="${T}" stroke-width="2"/>`;
    return o;
  }

  poser(p) {
    const st = this.st, T = REF.trait, id = this.id, B = st.bas;
    const pench = (p.pench || 0) * _rd, cs = Math.cos(pench), sn = Math.sin(pench), face = p.assis === 'face', j3d = !!p.jambes3d;
    // jambes3d : le bassin et les jambes sont modélisés en 3D (canape3d.js) ; on ne dessine que le haut du corps, posé dessus.
    // busteSy raccourcit légèrement le buste quand on le voit d'en haut (assise, dos calé dans le dossier)
    const H0 = p.hanche || { x: 0, y: -380 }, resp = (1 + Math.sin((p.t || 0) * 2.4) * .006) * (p.busteSy || 1);
    const rot = (x, y) => ({ x: H0.x + x * cs - y * resp * sn, y: H0.y + x * sn + y * resp * cs });
    const X = H0.x, Y = H0.y;
    // jambes
    const pG = p.piedG || { x: -56, y: 0 }, pD = p.piedD || { x: 58, y: 0 };
    let jambes = '', cuisses = '', bassin;
    if (j3d) bassin = '';
    else if (face) {
      const hG = { x: X - 52, y: Y + 22 }, hD = { x: X + 52, y: Y + 22 }, kG = p.genouG || { x: X - 112, y: Y + 50 }, kD = p.genouD || { x: X + 114, y: Y + 50 };
      jambes = this.tibiaFace({ x: kG.x * .94 + pG.x * .06, y: kG.y + 46 }, pG, -1) + this.tibiaFace({ x: kD.x * .94 + pD.x * .06, y: kD.y + 46 }, pD, 1);
      cuisses = this.cuisseFace(hG, kG, -1) + this.cuisseFace(hD, kD, 1);
      bassin = `<path d="M${X - 112},${Y - 38} L${X + 114},${Y - 38} L${X + 112},${Y + 26} L${X - 110},${Y + 26} Z" fill="${B[1]}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
        <path d="M${X + 4},${Y - 30} L${X + 4},${Y + 22}" stroke="${B[2]}" stroke-width="4"/>`;
    } else {
      const hipG = { x: X - 54, y: Y + 34 }, hipD = { x: X + 54, y: Y + 34 };
      const kG = p.genouG || _ikR(hipG, { x: pG.x, y: pG.y - 40 }, 172, 172, -.05), kD = p.genouD || _ikR(hipD, { x: pD.x, y: pD.y - 40 }, 172, 172, .05);
      jambes = this.jambe(hipG, kG, pG, -1) + this.jambe(hipD, kD, pD, 1);
      bassin = p.assis
        ? `<ellipse cx="${X - 10}" cy="${Y + 20}" rx="104" ry="50" fill="${B[1]}" stroke="${T}" stroke-width="7"/>`
        : `<path d="M${X - 112},${Y - 38} L${X + 114},${Y - 38} L${X + 113},${Y + 44} L${X + 8},${Y + 64} L${X - 6},${Y + 64} L${X - 111},${Y + 44} Z" fill="${B[1]}"/>
        <path d="M${X - 111},${Y + 44} L${X - 112},${Y - 38} L${X + 114},${Y - 38} L${X + 113},${Y + 44}" stroke="${T}" stroke-width="7" fill="none" stroke-linejoin="round"/>
        <path d="M${X - 86},${Y - 34} Q${X - 70},${Y + 4} ${X - 96},${Y + 22} M${X + 88},${Y - 34} Q${X + 72},${Y + 4} ${X + 98},${Y + 22}" stroke="${B[2]}" stroke-width="4" fill="none"/>
        <path d="M${X + 4},${Y - 30} L${X + 4},${Y + 48}" stroke="${B[2]}" stroke-width="4"/>`;
    }
    const buste = `<g transform="translate(${_r(X)},${_r(Y)}) rotate(${_r(p.pench || 0)}) scale(1,${resp.toFixed(4)})">${this.buste(p)}</g>`;
    // tête : posée directement sur le col, pivote autour du cou
    const inc = (p.inclin || 0) * _rd + pench, cou = rot(0, -380);
    const tc = { x: cou.x + Math.sin(inc) * 134 + (p.teteX || 0), y: cou.y - Math.cos(inc) * 134 + (p.teteY || 0) };
    const tete = `<g transform="translate(${_r(tc.x)},${_r(tc.y)}) rotate(${_r(inc / _rd)})">${this.tete(p)}</g>`;
    // bras : traits noirs fins de longueur constante (bras 150, avant-bras 140), coude arrondi qui retombe naturellement
    // vers le bas et l'extérieur ; ils sortent de l'emmanchure du gilet, en haut de l'épaule
    const bras = (cote) => {
      const S = rot(cote * 84, -350), cle = cote < 0 ? 'G' : 'D';
      // point d'attache du poignet : sur le côté de l'objet tenu, sinon la main elle-même
      const poignet = q => { const forme = q['forme' + cle] || 'ouverte', m = q['main' + cle] || { x: cote * 120, y: -440 };
        return { forme, m, W: forme === 'tel' ? { x: m.x + cote * 50, y: m.y + 8 } : forme === 'tasse' ? { x: m.x + cote * 52, y: m.y - 10 } : m }; };
      // coude d'une pose : tiré vers un pôle fixe, en bas et vers l'extérieur, il reste du même côté du bras ; près de la
      // ligne où les deux solutions se valent, il se rapproche de l'axe épaule poignet au lieu de sauter. S'il s'écarte trop
      // du corps, on le rapproche : l'avant-bras part alors vers nous, en raccourci, comme sur la référence
      const coude = q => {
        const sol = _ikR(S, poignet(q).W, 150, 140, 1), Wc = sol.cible, d = Math.hypot(Wc.x - S.x, Wc.y - S.y) || 1, a = (150 * 150 - 140 * 140 + d * d) / (2 * d);
        const base = { x: S.x + (Wc.x - S.x) * a / d, y: S.y + (Wc.y - S.y) * a / d }, hMax = q.ecartCoude ?? 62, Dp = { x: cote, y: .8 };
        let ox = sol.x - base.x, oy = sol.y - base.y, h = Math.hypot(ox, oy);
        if (ox * Dp.x + oy * Dp.y < 0) { ox = -ox; oy = -oy; }
        const wv = h > 1e-3 ? (ox * Dp.x + oy * Dp.y) / (h * Math.hypot(Dp.x, Dp.y)) : 1, lisse = wv >= .3 ? 1 : (wv / .3) * (wv / .3) * (3 - 2 * wv / .3);
        ox *= lisse; oy *= lisse; h *= lisse;
        const E = h > hMax ? { x: base.x + ox * hMax / h, y: base.y + oy * hMax / h + (h - hMax) * .35 } : { x: base.x + ox, y: base.y + oy };
        return { E, Wc };
      };
      const { forme, m, W } = poignet(p);
      let { E, Wc } = coude(p);
      // pendant un geste, le coude glisse d'une pose clé à l'autre au lieu d'être recalculé à chaque image :
      // le bras ne peut plus se retourner en route, même quand la main passe tout près de l'épaule
      if (!p['coude' + cle + 'Pos'] && p._ga && p._gb) {
        const A = coude(p._ga).E, B = coude(p._gb).E, k = p._gk;
        E = { x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k };
      }
      if (p['coude' + cle + 'Pos']) E = p['coude' + cle + 'Pos'];
      const vers = (A, Bp, d) => { const l = Math.hypot(Bp.x - A.x, Bp.y - A.y) || 1; return { x: A.x + (Bp.x - A.x) * Math.min(.45, d / l), y: A.y + (Bp.y - A.y) * Math.min(.45, d / l) }; };
      const a1 = vers(E, S, 30), a2 = vers(E, Wc, 30);
      let s = `<path d="M${_r(S.x)},${_r(S.y)} L${_r(a1.x)},${_r(a1.y)} Q${_r(E.x)},${_r(E.y)} ${_r(a2.x)},${_r(a2.y)} L${_r(Wc.x)},${_r(Wc.y)}" stroke="${T}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      const dx = Wc.x - W.x, dy = Wc.y - W.y;   // si la cible est hors de portée, l'objet suit la main
      if (forme === 'tel') s += this.telephone({ x: m.x + dx, y: m.y - 30 + dy }, p, cote);
      else if (forme === 'tasse') s += this.tasse({ x: m.x + dx, y: m.y - 30 + dy }, p, cote);
      else s += this.main(Wc, Math.atan2(Wc.y - E.y, Wc.x - E.x), forme, cote);
      return s;
    };
    const devant = p.brasDevant ?? true, BR = bras(-1) + bras(1);
    let o;
    if (j3d) o = (devant ? '' : BR) + buste + tete + (devant ? BR : '');
    else if (face) o = jambes + bassin + (devant ? '' : BR) + buste + cuisses + tete + (devant ? BR : '');
    else if (p.assis) o = bassin + (devant ? '' : BR) + buste + jambes + tete + (devant ? BR : '');
    else o = jambes + bassin + (devant ? '' : BR) + buste + tete + (devant ? BR : '');
    const g = document.getElementById(id);
    g.setAttribute('transform', `translate(${_r(p.x)},${_r(p.y)}) scale(${(p.s || 1) * (p.flip || 1)},${p.s || 1})`);
    g.innerHTML = o;
  }
}
window.PersoRef = PersoRef;
