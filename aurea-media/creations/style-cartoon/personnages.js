// Personnages V3 (style cartoon enrichi, décembre 2026). Même interface que episodes/ep04/pantin.js : new Pantin(id, style), svg(), poser(p).
// Nouveautés : contours colorés (jamais noirs), lumière qui vient d'en haut à gauche (liseré clair à gauche, ombre propre à droite),
// iris colorés et deux reflets, sourcils courbes, nez dessiné, oreilles creusées, joues en dégradé, cheveux à mèches,
// vêtements cousus (surpiqûres, plis, poches, rivets), mains à doigts, chaussures lacées, ombre portée douce.
// Repère : pieds au sol en (0, 0), y vers le bas. Taille ≈ 780.

const STYLES_V3 = {
  artisan: {
    peau: '#f2b68c', peauOmbre: '#dc9a70', peauTrait: '#b9714b', barbe: '#5b3a27', barbeClair: '#7a5038', cheveux: '#5b3a27', iris: '#5a3a22',
    haut: '#f4f0e8', hautOmbre: '#dcd5c8', hautTrait: '#b9ae9c', bas: '#2d4373', basOmbre: '#223459', basTrait: '#16223f', couture: '#e7b955',
    bonnet: '#ff7b2c', bonnetOmbre: '#e0611a', bonnetTrait: '#b8470d', chaussure: '#7a4a2a', chaussureTrait: '#4a2a16', semelle: '#2b1c12', bouton: '#e7b955',
    largeurTete: 230, hauteurTete: 240, barbeOn: true, bonnetOn: true, salopette: true,
  },
  // Marc, plombier fictif de l'épisode 5 : casquette bleue, moustache, tee-shirt moutarde, salopette bleu de travail
  marc: {
    peau: '#f0b48f', peauOmbre: '#d9966f', peauTrait: '#b06a46', barbe: '#6b4128', barbeClair: '#8a5a3a', cheveux: '#6b4128', iris: '#3e5a7a',
    haut: '#f2c14e', hautOmbre: '#dba532', hautTrait: '#b07f18', bas: '#3a6db5', basOmbre: '#2c5594', basTrait: '#1c3a6b', couture: '#f2c14e',
    casquette: '#2f5fa8', casquetteOmbre: '#234a86', casquetteTrait: '#16315c', chaussure: '#5b3a2a', chaussureTrait: '#35200f', semelle: '#241710', bouton: '#d9dde3',
    largeurTete: 226, hauteurTete: 236, moustacheOn: true, casquetteOn: true, salopette: true, courts: true,
  },
  prospecte: {
    peau: '#c98d66', peauOmbre: '#b0744f', peauTrait: '#85502f', barbe: '#000', cheveux: '#2a1c16', cheveuxClair: '#5a3d2e', iris: '#3a2618',
    haut: '#3fa39a', hautOmbre: '#2f857d', hautTrait: '#1f5f59', bas: '#e9e2d4', basOmbre: '#d6cdbd', basTrait: '#a89c86', couture: '#fff',
    chaussure: '#ffffff', chaussureTrait: '#b9b1a3', semelle: '#c9c1b2', bouton: '#fff',
    largeurTete: 200, hauteurTete: 226, chignon: true, cils: true,
  },
  cliente: {
    peau: '#f6c7a6', peauOmbre: '#e3a985', peauTrait: '#c07f5a', barbe: '#000', cheveux: '#7a3f22', cheveuxClair: '#a65a33', iris: '#4f7a4a',
    haut: '#e9a93a', hautOmbre: '#d08e25', hautTrait: '#a86d12', bas: '#3c4f78', basOmbre: '#2e3e60', basTrait: '#1e2a45', couture: '#c9a961',
    chaussure: '#f1ece3', chaussureTrait: '#b3a995', semelle: '#9a8f80', bouton: '#fff',
    largeurTete: 200, hauteurTete: 226, chignon: true, lunettes: true, cils: true,
  },
  client: {
    peau: '#e9b48e', peauOmbre: '#d29a74', peauTrait: '#a96f4b', barbe: '#3a2a20', cheveux: '#3a2a20', cheveuxClair: '#5a4232', iris: '#4a3a2a',
    haut: '#7d8794', hautOmbre: '#666f7b', hautTrait: '#454c56', bas: '#2f3a52', basOmbre: '#252e42', basTrait: '#141a28', couture: '#9aa4b0',
    chaussure: '#d8d2c6', chaussureTrait: '#9c9384', semelle: '#8f877a', bouton: '#fff',
    largeurTete: 214, hauteurTete: 232, courts: true, capuche: true,
  },
};

class Pantin {
  constructor(id, nom) { this.id = id; this.c = STYLES_V3[nom]; this.nom = nom; }
  g(n) { return `${this.id}-${n}`; }

  svg() {
    const c = this.c, g = n => this.g(n), W = c.largeurTete, H = c.hauteurTete;
    const T = (coul, ep = 6) => `stroke="${coul}" stroke-width="${ep}" stroke-linejoin="round"`;
    // ----- Tête (centre du crâne en 0,0 ; cou en 0, H/2) -----
    const face = `M${-W / 2},${-H * .15} C${-W / 2},${-H * .55} ${-W * .35},${-H * .62} 0,${-H * .62} C${W * .35},${-H * .62} ${W / 2},${-H * .55} ${W / 2},${-H * .15}
      C${W / 2},${H * .25} ${W * .38},${H * .46} 0,${H * .48} C${-W * .38},${H * .46} ${-W / 2},${H * .25} ${-W / 2},${-H * .15} Z`;
    const yeux = (s, x) => `
      <g id="${g('oeil' + s)}" transform="translate(${x},${-H * .08})">
        <ellipse rx="26" ry="30" fill="#fffdf8"/>
        <g clip-path="url(#${g('clip' + s)})">
          <ellipse cx="0" cy="-14" rx="30" ry="14" fill="${c.peauOmbre}" opacity=".18"/>
          <g id="${g('pup' + s)}"><circle r="15" fill="${c.iris}"/><circle r="15" fill="none" stroke="#1c1410" stroke-width="2.5" opacity=".55"/><circle r="8.5" fill="#140d09"/>
            <circle cx="5" cy="-6" r="4.6" fill="#fff"/><circle cx="-5" cy="6" r="2" fill="#fff" opacity=".8"/></g>
          <g id="${g('paup' + s)}"><rect x="-32" y="-66" width="64" height="36" fill="${c.peau}"/><path d="M-28,-30 C-12,-25 12,-25 28,-30" stroke="${c.peauTrait}" stroke-width="5" stroke-linecap="round" fill="none"/></g>
          <g id="${g('paupB' + s)}"><rect x="-32" y="22" width="64" height="32" fill="${c.peau}"/></g>
        </g>
        <ellipse rx="26" ry="30" fill="none" stroke="${c.peauTrait}" stroke-width="3.5"/>
        ${c.cils ? `<path d="M${s === 'G' ? '-20,-24 l-10,-8 M-26,-14 l-11,-3' : '20,-24 l10,-8 M26,-14 l11,-3'}" stroke="#2a1a12" stroke-width="4" stroke-linecap="round"/>` : ''}
      </g>`;
    const B = '#3b1a14', L = '#e0584f';
    const bouches = {
      ferme: `<path d="M-22,0 C-8,6 8,6 22,0" stroke="${B}" stroke-width="6" stroke-linecap="round" fill="none"/>`,
      sourire: `<path d="M-30,-6 C-14,16 14,16 30,-6 C14,4 -14,4 -30,-6 Z" fill="${B}"/><path d="M-24,-3 C-10,4 10,4 24,-3 L22,2 C10,7 -10,7 -22,2 Z" fill="#fff"/><path d="M-34,-9 q4,4 1,9 M34,-9 q-4,4 -1,9" stroke="${c.peauTrait}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
      rire: `<path d="M-34,-8 C-30,30 30,30 34,-8 C14,-2 -14,-2 -34,-8 Z" fill="${B}"/><path d="M-30,-6 C-14,-1 14,-1 30,-6 L28,3 C14,7 -14,7 -28,3 Z" fill="#fff"/><path d="M-14,20 C-8,12 8,12 14,20 C8,24 -8,24 -14,20 Z" fill="${L}"/>`,
      o: `<ellipse cx="0" cy="4" rx="13" ry="17" fill="${B}"/><ellipse cx="0" cy="12" rx="8" ry="5" fill="${L}"/>`,
      a: `<path d="M-22,-4 C-20,24 20,24 22,-4 C10,-8 -10,-8 -22,-4 Z" fill="${B}"/><path d="M-18,-4 C-8,-6 8,-6 18,-4 L17,1 C8,0 -8,0 -17,1 Z" fill="#fff"/><ellipse cx="0" cy="13" rx="10" ry="5" fill="${L}"/>`,
      e: `<path d="M-26,-2 C-12,10 12,10 26,-2 C12,-6 -12,-6 -26,-2 Z" fill="${B}"/><path d="M-22,-2 C-10,-3 10,-3 22,-2 L21,3 C10,3 -10,3 -21,3 Z" fill="#fff"/>`,
      grimace: `<path d="M-30,2 C-16,-12 16,-12 30,2 C16,10 -16,10 -30,2 Z" fill="#fff" stroke="${B}" stroke-width="5"/><path d="M-30,2 C-16,0 16,0 30,2" stroke="#c9b9ad" stroke-width="2"/><path d="M-15,-6 v13 M0,-8 v15 M15,-6 v13" stroke="#c9b9ad" stroke-width="2"/>`,
      cri: `<path d="M-26,-6 C-30,40 30,40 26,-6 C12,-12 -12,-12 -26,-6 Z" fill="#2c120e"/><path d="M-20,-6 C-8,-9 8,-9 20,-6 L19,0 C8,-2 -8,-2 -19,0 Z" fill="#fff"/><ellipse cx="0" cy="24" rx="13" ry="7" fill="${L}"/>`,
      baille: `<ellipse cx="0" cy="10" rx="20" ry="27" fill="#2c120e"/><ellipse cx="0" cy="26" rx="12" ry="7" fill="${L}"/>`,
      moue: `<path d="M-20,6 C-8,-4 8,-4 20,6" stroke="${B}" stroke-width="6" stroke-linecap="round" fill="none"/>`,
      malin: `<path d="M-22,2 C-6,8 10,6 24,-8" stroke="${B}" stroke-width="6" stroke-linecap="round" fill="none"/>`,
    };
    const barbe = c.barbeOn ? `<path d="M${-W * .48},${-H * .02} C${-W * .48},${H * .3} ${-W * .32},${H * .5} 0,${H * .52} C${W * .32},${H * .5} ${W * .48},${H * .3} ${W * .48},${-H * .02}
        C${W * .38},${H * .14} ${W * .2},${H * .1} ${W * .1},${H * .1} C${W * .04},${H * .06} ${-W * .04},${H * .06} ${-W * .1},${H * .1} C${-W * .2},${H * .1} ${-W * .38},${H * .14} ${-W * .48},${-H * .02} Z" fill="${c.barbe}" ${T(c.peauTrait, 0)}/>
      ${[[-.34, .2], [-.22, .34], [-.06, .42], [.12, .4], [.28, .3], [.38, .16]].map(([x, y]) => `<path d="M${W * x},${H * y} q${W * .03},${H * .05} ${W * .07},${H * .04}" stroke="${c.barbeClair}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`).join('')}
      <path d="M${-W * .2},${H * .14} C${-W * .1},${H * .06} ${-W * .03},${H * .07} 0,${H * .1} C${W * .03},${H * .07} ${W * .1},${H * .06} ${W * .2},${H * .14} C${W * .1},${H * .18} ${W * .04},${H * .15} 0,${H * .16} C${-W * .04},${H * .15} ${-W * .1},${H * .18} ${-W * .2},${H * .14} Z" fill="${c.barbe}"/>` : '';
    // moustache en guidon (Marc)
    const moustache = c.moustacheOn ? `<path d="M0,${H * .1} C${-W * .08},${H * .04} ${-W * .2},${H * .06} ${-W * .27},${H * .16} C${-W * .3},${H * .2} ${-W * .34},${H * .19} ${-W * .35},${H * .14} C${-W * .3},${H * .22} ${-W * .2},${H * .24} ${-W * .1},${H * .18} C${-W * .05},${H * .16} ${-W * .02},${H * .16} 0,${H * .17}
        C${W * .02},${H * .16} ${W * .05},${H * .16} ${W * .1},${H * .18} C${W * .2},${H * .24} ${W * .3},${H * .22} ${W * .35},${H * .14} C${W * .34},${H * .19} ${W * .3},${H * .2} ${W * .27},${H * .16} C${W * .2},${H * .06} ${W * .08},${H * .04} 0,${H * .1} Z" fill="${c.barbe}" ${T(c.peauTrait, 3)}/>
      <path d="M${-W * .2},${H * .12} q${W * .06},${H * .02} ${W * .12},0 M${W * .08},${H * .12} q${W * .06},${H * .02} ${W * .12},0" stroke="${c.barbeClair}" stroke-width="4" fill="none" stroke-linecap="round"/>` : '';
    const bonnet = c.bonnetOn ? `<g id="${g('bonnet')}">
        <path d="M${-W * .53},${-H * .3} C${-W * .55},${-H * .78} ${W * .55},${-H * .78} ${W * .53},${-H * .3} Z" fill="${c.bonnet}" ${T(c.bonnetTrait)}/>
        <path d="M${W * .1},${-H * .74} C${W * .38},${-H * .7} ${W * .52},${-H * .52} ${W * .53},${-H * .3} L${W * .3},${-H * .3} C${W * .3},${-H * .5} ${W * .22},${-H * .64} ${W * .1},${-H * .74} Z" fill="${c.bonnetOmbre}"/>
        ${Array.from({ length: 7 }, (_, i) => `<path d="M${-W * .36 + i * W * .12},${-H * .66 + Math.abs(i - 3) * H * .02} C${-W * .38 + i * W * .12},${-H * .54} ${-W * .38 + i * W * .12},${-H * .46} ${-W * .37 + i * W * .12},${-H * .38}" stroke="${c.bonnetTrait}" stroke-width="3" fill="none" opacity=".35"/>`).join('')}
        <rect x="${-W * .56}" y="${-H * .38}" width="${W * 1.12}" height="${H * .16}" rx="${H * .07}" fill="${c.bonnetOmbre}" ${T(c.bonnetTrait)}/>
        ${Array.from({ length: 9 }, (_, i) => `<path d="M${-W * .5 + i * W * .125},${-H * .36} v${H * .12}" stroke="${c.bonnetTrait}" stroke-width="4" stroke-linecap="round" opacity=".45"/>`).join('')}
        <path d="M${-W * .5},${-H * .35} h${W * .5}" stroke="#ffb07a" stroke-width="4" stroke-linecap="round" opacity=".7"/>
        <circle cx="0" cy="${-H * .78}" r="${H * .09}" fill="${c.bonnet}" ${T(c.bonnetTrait, 5)}/><circle cx="${-H * .025}" cy="${-H * .81}" r="${H * .04}" fill="#ffa266"/></g>` : '';
    const casquette = c.casquetteOn ? `<g id="${g('bonnet')}">
        <path d="M${-W * .54},${-H * .22} C${-W * .58},${-H * .82} ${W * .58},${-H * .82} ${W * .54},${-H * .22} C${W * .2},${-H * .3} ${-W * .2},${-H * .3} ${-W * .54},${-H * .22} Z" fill="${c.casquette}" ${T(c.casquetteTrait)}/>
        <path d="M${W * .14},${-H * .76} C${W * .42},${-H * .7} ${W * .56},${-H * .5} ${W * .54},${-H * .22} C${W * .46},${-H * .24} ${W * .38},${-H * .26} ${W * .32},${-H * .27} C${W * .34},${-H * .5} ${W * .26},${-H * .66} ${W * .14},${-H * .76} Z" fill="${c.casquetteOmbre}"/>
        <path d="M0,${-H * .66} V${-H * .28}" stroke="${c.casquetteTrait}" stroke-width="3" opacity=".5"/><path d="M${-W * .3},${-H * .6} C${-W * .34},${-H * .5} ${-W * .32},${-H * .36} ${-W * .3},${-H * .27}" stroke="${c.casquetteTrait}" stroke-width="3" fill="none" opacity=".4"/>
        <path d="M${-W * .42},${-H * .5} C${-W * .32},${-H * .6} ${-W * .16},${-H * .64} ${-W * .02},${-H * .65}" stroke="#7fa6e0" stroke-width="7" fill="none" stroke-linecap="round" opacity=".55"/>
        <path d="M${-W * .56},${-H * .24} C${-W * .3},${-H * .34} ${W * .3},${-H * .34} ${W * .56},${-H * .24} C${W * .66},${-H * .2} ${W * .64},${-H * .1} ${W * .5},${-H * .12} C${W * .2},${-H * .2} ${-W * .2},${-H * .2} ${-W * .5},${-H * .12} C${-W * .64},${-H * .1} ${-W * .66},${-H * .2} ${-W * .56},${-H * .24} Z" fill="${c.casquetteOmbre}" ${T(c.casquetteTrait)}/>
        <circle cx="0" cy="${-H * .69}" r="9" fill="${c.casquetteOmbre}" ${T(c.casquetteTrait, 3)}/>
        <g transform="translate(${-W * .02},${-H * .52})"><rect x="-30" y="-17" width="60" height="34" rx="8" fill="#fff" ${T(c.casquetteTrait, 3)}/><path d="M-14,8 C-14,-6 -2,-10 0,-12 C2,-10 14,-6 14,8 C14,14 -14,14 -14,8 Z" fill="${c.casquette}" transform="scale(.9)"/></g></g>` : '';
    const chignon = c.chignon ? `<circle cx="0" cy="${-H * .7}" r="${H * .2}" fill="${c.cheveux}" ${T(c.peauTrait, 0)}/>
        <path d="M${-H * .12},${-H * .74} C${-H * .05},${-H * .86} ${H * .1},${-H * .84} ${H * .14},${-H * .7}" stroke="${c.cheveuxClair}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M${-W * .52},${-H * .05} C${-W * .6},${-H * .7} ${W * .6},${-H * .7} ${W * .52},${-H * .05} C${W * .45},${-H * .4} ${W * .1},${-H * .5} 0,${-H * .48} C${-W * .1},${-H * .5} ${-W * .45},${-H * .4} ${-W * .52},${-H * .05} Z" fill="${c.cheveux}"/>` : '';
    const lunettes = c.lunettes ? `<g fill="none" stroke="#2b2b30" stroke-width="5.5"><rect x="${-W * .2 - 34}" y="${-H * .08 - 28}" width="68" height="56" rx="19"/><rect x="${W * .2 - 34}" y="${-H * .08 - 28}" width="68" height="56" rx="19"/><path d="M-12,${-H * .08 - 4} q12,-8 24,0"/></g>
        <path d="M${-W * .2 - 24},${-H * .08 - 14} l14,-10 M${W * .2 - 24},${-H * .08 - 14} l14,-10" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>` : '';
    const sourcil = s => `<g id="${g('src' + s)}" transform="translate(${(s === 'G' ? -1 : 1) * W * .2},${-H * .26})"><path d="M-30,6 C-18,-8 14,-10 30,${s === 'G' ? 2 : 2}" stroke="${c.cheveux}" stroke-width="${c.cils ? 10 : 14}" stroke-linecap="round" fill="none" transform="scale(${s === 'G' ? 1 : -1},1)"/></g>`;
    const oreille = (cote, x, fill) => `<g id="${g('ore' + cote)}"><g transform="translate(${x},${H * .02})"><circle r="${H * .1}" fill="${fill}" ${T(c.peauTrait, 5)}/><path d="M${(cote === 'G' ? 1 : -1) * -H * .02},${-H * .05} C${(cote === 'G' ? -1 : 1) * H * .05},${-H * .03} ${(cote === 'G' ? -1 : 1) * H * .05},${H * .04} ${(cote === 'G' ? 1 : -1) * -H * .01},${H * .05}" stroke="${c.peauTrait}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/></g></g>`;
    const tete = `
      <g id="${g('tete')}">
        <path d="M-34,${H * .32} L-30,${H * .62} L30,${H * .62} L34,${H * .32} Z" fill="${c.peauOmbre}" ${T(c.peauTrait, 5)}/>
        <path d="M-32,${H * .4} C-10,${H * .5} 10,${H * .5} 32,${H * .4} L32,${H * .5} C10,${H * .58} -10,${H * .58} -32,${H * .5} Z" fill="${c.peauTrait}" opacity=".35"/>
        ${oreille('G', -W / 2, c.peauOmbre)}${oreille('D', W / 2, c.peau)}
        ${chignon}
        <path d="${face}" fill="${c.peau}" ${T(c.peauTrait, 6)}/>
        <path d="M${W * .3},${-H * .55} C${W * .5},${-H * .4} ${W * .52},${H * .1} ${W * .32},${H * .38} C${W * .44},${H * .05} ${W * .42},${-H * .3} ${W * .3},${-H * .55} Z" fill="${c.peauOmbre}" opacity=".6"/>
        <path d="M${-W * .44},${-H * .36} C${-W * .5},${-H * .18} ${-W * .5},${H * .04} ${-W * .42},${H * .2}" stroke="#fff4e6" stroke-width="7" fill="none" stroke-linecap="round" opacity=".55"/>
        <g id="${g('traits')}">
          <ellipse cx="${-W * .3}" cy="${H * .1}" rx="24" ry="14" fill="url(#${g('joue')})"/><ellipse cx="${W * .3}" cy="${H * .1}" rx="24" ry="14" fill="url(#${g('joue')})"/>
          ${barbe}
          ${yeux('G', -W * .2)}${yeux('D', W * .2)}
          ${lunettes}
          ${sourcil('G')}${sourcil('D')}
          <g id="${g('nez')}" transform="translate(0,${H * .05})"><path d="M-${c.barbeOn || c.moustacheOn ? 22 : 14},4 C-${c.barbeOn || c.moustacheOn ? 24 : 16},-18 -6,-24 0,-24 C10,-24 ${c.barbeOn || c.moustacheOn ? 26 : 17},-14 ${c.barbeOn || c.moustacheOn ? 24 : 15},6 C${c.barbeOn || c.moustacheOn ? 20 : 12},18 -${c.barbeOn || c.moustacheOn ? 18 : 11},18 -${c.barbeOn || c.moustacheOn ? 22 : 14},4 Z" fill="${c.peauOmbre}" ${T(c.peauTrait, 4)}/><ellipse cx="-6" cy="-9" rx="7" ry="5" fill="#fff" opacity=".45"/></g>
          ${moustache}
          <g id="${g('bouche')}" transform="translate(0,${H * (c.moustacheOn ? .26 : .24)})">${Object.entries(bouches).map(([k, v]) => `<g id="${g('b-' + k)}" style="display:none">${v}</g>`).join('')}</g>
          <g id="${g('sueur')}" opacity="0" transform="translate(${W * .44},${-H * .3})"><path d="M0,-22 C10,-6 13,6 0,10 C-13,6 -10,-6 0,-22 Z" fill="#8fd3ff" stroke="#3b8fc4" stroke-width="3"/><path d="M-4,-6 C-5,0 -4,4 0,6" stroke="#fff" stroke-width="3" fill="none"/></g>
        </g>
        ${c.chignon ? `<path d="M${-W * .54},${H * .1} C${-W * .66},${-H * .9} ${W * .66},${-H * .9} ${W * .54},${H * .1} C${W * .5},${-H * .2} ${W * .38},${-H * .34} ${W * .12},${-H * .36} C${W * .02},${-H * .28} ${-W * .2},${-H * .3} ${-W * .3},${-H * .34} C${-W * .44},${-H * .26} ${-W * .5},${-H * .12} ${-W * .54},${H * .1} Z" fill="${c.cheveux}" ${T(c.peauTrait, 0)}/>
          <path d="M${-W * .2},${-H * .52} C${-W * .02},${-H * .58} ${W * .2},${-H * .54} ${W * .34},${-H * .44}" stroke="${c.cheveuxClair}" stroke-width="8" fill="none" stroke-linecap="round"/>
          <path d="M${-W * .42},${-H * .3} C${-W * .36},${-H * .42} ${-W * .22},${-H * .5} ${-W * .1},${-H * .52} M${W * .1},${-H * .36} C${W * .24},${-H * .36} ${W * .38},${-H * .28} ${W * .46},${-H * .12}" stroke="${c.cheveuxClair}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
          <circle cx="${-W * .53}" cy="${H * .17}" r="7" fill="#e7b955" stroke="#a87e2a" stroke-width="2"/><circle cx="${W * .53}" cy="${H * .17}" r="7" fill="#e7b955" stroke="#a87e2a" stroke-width="2"/>` : ''}
        ${c.courts && !c.casquetteOn ? `<path d="M${-W * .53},${-H * .02} C${-W * .62},${-H * .78} ${W * .62},${-H * .78} ${W * .53},${-H * .02} C${W * .48},${-H * .34} ${W * .2},${-H * .44} ${W * .06},${-H * .36} C${-W * .14},${-H * .47} ${-W * .46},${-H * .36} ${-W * .53},${-H * .02} Z" fill="${c.cheveux}"/>
          <path d="M${-W * .22},${-H * .5} C${-W * .05},${-H * .58} ${W * .18},${-H * .55} ${W * .3},${-H * .46}" stroke="${c.cheveuxClair || '#5a4232'}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>
          <path d="M${W * .06},${-H * .36} l${-W * .04},${H * .06} M${-W * .14},${-H * .44} l${-W * .02},${H * .07}" stroke="${c.cheveux}" stroke-width="8" stroke-linecap="round"/>` : ''}
        ${c.courts && c.casquetteOn ? `<path d="M${-W * .54},${-H * .2} C${-W * .56},${-H * .02} ${-W * .5},${H * .02} ${-W * .47},${H * .04} L${-W * .44},${-H * .18} Z M${W * .54},${-H * .2} C${W * .56},${-H * .02} ${W * .5},${H * .02} ${W * .47},${H * .04} L${W * .44},${-H * .18} Z" fill="${c.cheveux}"/>` : ''}
        ${bonnet}${casquette}
        ${c.salopette && c.bonnetOn ? `<g id="${g('crayon')}" transform="translate(${W * .5},${-H * .12}) rotate(-28)"><rect x="-6" y="-46" width="12" height="76" rx="3" fill="#ffd23f" stroke="#b08a10" stroke-width="2.5"/><path d="M-6,30 l6,16 l6,-16 z" fill="#f3d9b0"/><path d="M-2.5,40 l2.5,6 l2.5,-6 z" fill="#333"/><rect x="-6" y="-46" width="12" height="10" fill="#ff8fa3"/></g>` : ''}
      </g>`;
    // ----- Torse (repère : hanches en 0,0 ; épaules à y = -230) -----
    const pique = (d, coul) => `<path d="${d}" stroke="${coul}" stroke-width="3" stroke-dasharray="7 6" fill="none" stroke-linecap="round" opacity=".85"/>`;
    const torse = c.salopette ? `
      <path d="M-98,-226 C-112,-200 -114,-120 -104,-40 C-100,-8 -96,8 -92,22 L92,22 C96,8 100,-8 104,-40 C114,-120 112,-200 98,-226 C60,-246 -60,-246 -98,-226 Z" fill="${c.haut}" ${T(c.hautTrait)}/>
      <path d="M60,-236 C96,-222 108,-180 108,-120 C108,-80 100,-40 96,-10 C88,-60 84,-150 60,-236 Z" fill="${c.hautOmbre}"/>
      <path d="M-34,-240 C-20,-226 20,-226 34,-240" stroke="${c.hautTrait}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M-74,-170 L74,-170 C84,-110 94,-40 100,26 L-100,26 C-94,-40 -84,-110 -74,-170 Z" fill="${c.bas}" ${T(c.basTrait)}/>
      <path d="M50,-170 L74,-170 C84,-110 94,-40 100,26 L70,26 C66,-40 60,-110 50,-170 Z" fill="${c.basOmbre}"/>
      <path d="M-70,-160 C-78,-100 -86,-40 -90,16" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".14"/>
      ${pique('M-66,-162 L66,-162', c.couture)}${pique('M-64,-162 C-74,-100 -84,-40 -90,18', c.couture)}${pique('M64,-162 C74,-100 84,-40 90,18', c.couture)}
      <rect x="-40" y="-152" width="80" height="64" rx="12" fill="${c.basOmbre}" ${T(c.basTrait, 4)}/>${pique('M-32,-130 h64', c.couture)}
      <path d="M-8,-152 v-14 h16 v14" fill="#ffd23f" stroke="#b08a10" stroke-width="2.5"/>
      <g id="${g('poche')}"></g>
      <path d="M-48,-60 C-30,-50 -14,-52 -6,-60 M14,-70 C26,-62 40,-62 52,-72" stroke="${c.basTrait}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/>
      <path d="M-62,-168 C-70,-200 -76,-222 -84,-236" stroke="${c.basTrait}" stroke-width="32" stroke-linecap="round" fill="none"/>
      <path d="M62,-168 C70,-200 76,-222 84,-236" stroke="${c.basTrait}" stroke-width="32" stroke-linecap="round" fill="none"/>
      <path d="M-62,-168 C-70,-200 -76,-222 -84,-236" stroke="${c.bas}" stroke-width="25" stroke-linecap="round" fill="none"/>
      <path d="M62,-168 C70,-200 76,-222 84,-236" stroke="${c.basOmbre}" stroke-width="25" stroke-linecap="round" fill="none"/>
      ${[-1, 1].map(s => `<g transform="translate(${s * 60},-160)"><rect x="-15" y="-13" width="30" height="26" rx="6" fill="${c.bouton}" stroke="#8a6a1c" stroke-width="3"/><circle r="6" fill="#fff6d6" stroke="#8a6a1c" stroke-width="2"/></g>`).join('')}
      <path d="M-100,-40 C-40,-28 40,-28 100,-40" stroke="${c.basTrait}" stroke-width="7" fill="none"/>
      <rect x="62" y="-34" width="22" height="58" rx="4" fill="${c.basOmbre}" ${T(c.basTrait, 3)} transform="rotate(-6 73 -5)"/>`
      : `
      <path d="M-86,-226 C-104,-200 -108,-120 -98,-40 C-94,-8 -90,8 -86,22 L86,22 C90,8 94,-8 98,-40 C108,-120 104,-200 86,-226 C50,-244 -50,-244 -86,-226 Z" fill="${c.haut}" ${T(c.hautTrait)}/>
      <path d="M50,-236 C88,-222 100,-180 100,-120 C100,-80 94,-40 90,-10 C82,-60 76,-150 50,-236 Z" fill="${c.hautOmbre}"/>
      <path d="M-74,-200 C-86,-150 -90,-90 -84,-40" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".22"/>
      ${c.capuche ? `<path d="M-62,-238 C-70,-200 -30,-186 0,-186 C30,-186 70,-200 62,-238" fill="${c.hautOmbre}" ${T(c.hautTrait, 5)}/><path d="M-16,-190 v46 M16,-190 v40" stroke="#e8e8ea" stroke-width="5" stroke-linecap="round"/><path d="M-60,-70 h120 v50 h-120 Z" fill="none" stroke="${c.hautTrait}" stroke-width="4" opacity=".6"/>`
        : `<path d="M-32,-240 L0,-188 L32,-240 Z" fill="#fff8ee" ${T(c.hautTrait, 4)}/>${[-160, -110, -60].map(y => `<circle cx="0" cy="${y}" r="6.5" fill="${c.bouton}" stroke="${c.hautTrait}" stroke-width="2.5"/>`).join('')}${pique('M-4,-186 V-30', c.hautTrait)}`}
      <path d="M-40,-120 C-28,-110 -18,-112 -10,-120 M24,-150 C34,-140 46,-140 56,-152" stroke="${c.hautTrait}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".45"/>
      <path d="M-98,-30 C-40,-20 40,-20 98,-30 L100,26 L-100,26 Z" fill="${c.bas}" ${T(c.basTrait)}/>
      <path d="M-98,-30 C-40,-20 40,-20 98,-30" stroke="${c.basTrait}" stroke-width="9" fill="none"/>`;
    return `<defs>
        <clipPath id="${g('clipG')}"><ellipse rx="26" ry="30"/></clipPath><clipPath id="${g('clipD')}"><ellipse rx="26" ry="30"/></clipPath>
        <radialGradient id="${g('joue')}"><stop offset="0" stop-color="#ff7a6a" stop-opacity=".55"/><stop offset="1" stop-color="#ff7a6a" stop-opacity="0"/></radialGradient>
        <radialGradient id="${g('ombreG')}"><stop offset="0" stop-color="#2a1a10" stop-opacity="1"/><stop offset=".6" stop-color="#2a1a10" stop-opacity=".6"/><stop offset="1" stop-color="#2a1a10" stop-opacity="0"/></radialGradient>
      </defs>
      <g id="${g('root')}">
        <ellipse id="${g('ombre')}" cx="0" cy="6" rx="170" ry="28" fill="url(#${g('ombreG')})" opacity=".3"/>
        <g id="${g('corps')}">
          <g id="${g('jambes')}"></g>
          <g id="${g('torse')}">${torse}</g>
          <g id="${g('teteP')}">${tete}</g>
          <g id="${g('brasG')}"></g><g id="${g('brasD')}"></g>
        </g>
      </g>`;
  }

  // Tube : contour coloré puis remplissage, passant par le point milieu M (courbe quadratique), avec liseré de lumière côté gauche
  tube(A, Mi, B, larg, coul, trait, lumiere = true) {
    const C = { x: 2 * Mi.x - (A.x + B.x) / 2, y: 2 * Mi.y - (A.y + B.y) / 2 };
    const d = `M${A.x.toFixed(1)},${A.y.toFixed(1)} Q${C.x.toFixed(1)},${C.y.toFixed(1)} ${B.x.toFixed(1)},${B.y.toFixed(1)}`;
    const o = larg * .22, d2 = `M${(A.x - o).toFixed(1)},${(A.y - o * .3).toFixed(1)} Q${(C.x - o).toFixed(1)},${(C.y - o * .3).toFixed(1)} ${(B.x - o).toFixed(1)},${(B.y - o * .3).toFixed(1)}`;
    return `<path d="${d}" stroke="${trait}" stroke-width="${larg + 11}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${coul}" stroke-width="${larg}" stroke-linecap="round" fill="none"/>`
      + (lumiere ? `<path d="${d2}" stroke="#fff" stroke-width="${larg * .18}" stroke-linecap="round" fill="none" opacity=".2"/>` : '');
  }
  surTube(A, Mi, B, u) {
    const C = { x: 2 * Mi.x - (A.x + B.x) / 2, y: 2 * Mi.y - (A.y + B.y) / 2 };
    const v = 1 - u;
    return { x: v * v * A.x + 2 * v * u * C.x + u * u * B.x, y: v * v * A.y + 2 * v * u * C.y + u * u * B.y };
  }
  articulation(A, B, L1, L2, sens) {
    const dx = B.x - A.x, dy = B.y - A.y, D = Math.max(1, Math.min(Math.hypot(dx, dy), L1 + L2 - 1));
    const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
    return { x: A.x + ux * a - uy * h * sens, y: A.y + uy * a + ux * h * sens };
  }

  main(P, angle, forme, cote) {
    const c = this.c, pouce = cote === 'G' ? -1 : 1, T = `stroke="${c.peauTrait}" stroke-width="4.5"`;
    let s = `<g transform="translate(${P.x.toFixed(1)},${P.y.toFixed(1)}) rotate(${angle.toFixed(1)})">`;
    if (forme === 'pointe') s += `<rect x="-9" y="8" width="18" height="48" rx="9" fill="${c.peau}" ${T}/><path d="M-4,46 h8" stroke="${c.peauTrait}" stroke-width="3" opacity=".6"/>`;
    if (forme === 'tel') s += `<g transform="translate(${-4 * pouce},34) rotate(${8 * pouce})"><rect x="-27" y="-53" width="54" height="106" rx="14" fill="#15181e" stroke="#4a4f57" stroke-width="3"/><rect x="-21" y="-47" width="42" height="94" rx="9" fill="#3b5c8f"/><path d="M-21,-20 L21,-47 V-30 L-21,-3 Z" fill="#fff" opacity=".12"/><circle cx="6" cy="-14" r="13" fill="#f4efe6" opacity="${c.salopette ? .95 : 0}"/></g>`;
    // paume et doigts : trois doigts repliés dessinés, pouce à part
    s += `<path d="M-26,-6 C-28,-24 -12,-30 0,-30 C14,-30 28,-22 27,-4 C26,16 14,28 0,28 C-14,28 -25,16 -26,-6 Z" fill="${c.peau}" ${T}/>`;
    if (forme === 'poing') s += `<path d="M-16,8 h32 M-14,-4 c4,6 8,6 10,0 M-2,-4 c4,6 8,6 10,0 M10,-4 c3,5 6,5 8,0" stroke="${c.peauTrait}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    else s += `<path d="M-10,14 v12 M2,16 v12 M14,12 v11" stroke="${c.peauTrait}" stroke-width="3" stroke-linecap="round" opacity=".7"/><ellipse cx="${18 * pouce}" cy="-6" rx="11" ry="15" fill="${c.peau}" ${T} transform="rotate(${-18 * pouce} ${18 * pouce} -6)"/>`;
    s += `<path d="M-18,-18 C-12,-24 -4,-26 2,-25" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".35"/>`;
    s += `<g id="${this.g('accessoire' + cote)}"></g></g>`;
    return s;
  }

  poser(p) {
    const c = this.c, g = n => this.g(n);
    p = Object.assign({ x: 0, y: 0, s: 1, sx: 1, sy: 1, rot: 0, bob: 0, pench: 0, tete: 0, teteY: 0, tourne: 0, regardX: 0, regardY: 0, oeil: 1, paup: .12, cligne: 0,
      sourcils: 0, froncer: 0, bouche: 'ferme', sueur: 0, mainG: { x: -118, y: -322 }, mainD: { x: 118, y: -322 }, coudeG: 1, coudeD: -1, formeG: 'ouverte', formeD: 'ouverte',
      angleMainG: null, angleMainD: null, piedG: { x: -60, y: 0 }, piedD: { x: 60, y: 0 }, hanche: -300, assis: false, ombre: .3 }, p);
    tr(g('root'), `translate(${p.x},${p.y}) rotate(${p.rot}) scale(${p.s * p.sx},${p.s * p.sy})`);
    op(g('ombre'), p.ombre);
    const H0 = { x: 0, y: p.hanche + p.bob };
    const rad = p.pench * Math.PI / 180, cs = Math.cos(rad), sn = Math.sin(rad);
    const rotP = (x, y) => ({ x: H0.x + x * cs - y * sn, y: H0.y + x * sn + y * cs });
    tr(g('torse'), `translate(${H0.x},${H0.y}) rotate(${p.pench})`);
    const cou = rotP(0, -236);
    tr(g('teteP'), `translate(${cou.x},${cou.y - c.hauteurTete * .55 + p.teteY}) rotate(${p.tete + p.pench * .5}) translate(0,0)`);
    let jambes = '';
    for (const [cote, sx] of [['G', -1], ['D', 1]]) {
      const hip = rotP(sx * 46, 0), pied = p['pied' + cote], L = 148;
      const genou = this.articulation(hip, pied, L, L, (p.genoux ?? 1) * (sx > 0 ? 1 : -1));
      jambes += this.tube(hip, genou, pied, 58, sx > 0 ? c.basOmbre : c.bas, c.basTrait);
      // revers du pantalon
      const rv = this.surTube(hip, genou, pied, .86);
      jambes += `<path d="M${(rv.x - 33).toFixed(1)},${rv.y.toFixed(1)} L${(rv.x + 33).toFixed(1)},${rv.y.toFixed(1)}" stroke="${c.basTrait}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
      const dir = sx;
      jambes += `<g transform="translate(${pied.x},${pied.y})"><path d="M-30,-22 C-32,-4 -30,4 -26,8 L${dir * 54},8 C${dir * 60},-4 ${dir * 44},-24 ${dir * 20},-26 Z" fill="${c.chaussure}" stroke="${c.chaussureTrait}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M${dir * 4},-24 l${dir * 10},10 M${dir * 12},-25 l${dir * 10},10" stroke="${c.chaussureTrait}" stroke-width="3.5" stroke-linecap="round"/>
        <rect x="${dir > 0 ? -32 : -60}" y="3" width="92" height="13" rx="6" fill="${c.semelle}"/><ellipse cx="${dir * 30}" cy="-10" rx="13" ry="6" fill="#fff" opacity=".3"/></g>`;
    }
    $(g('jambes')).innerHTML = jambes;
    for (const [cote, sx] of [['G', -1], ['D', 1]]) {
      const S = rotP(sx * 86, -206), M = p['main' + cote];
      const E1 = this.articulation(S, M, 128, 122, 1), E2 = this.articulation(S, M, 128, 122, -1);
      const note = Q => sx * (Q.x - S.x) + .6 * (Q.y - S.y);
      const E = note(E1) >= note(E2) ? E1 : E2;
      const fin = this.surTube(S, E, M, .27), milieu = this.surTube(S, E, M, .14);
      let s = this.tube(S, E, M, 40, c.peau, c.peauTrait);
      s += this.tube(S, milieu, fin, 52, sx > 0 ? c.hautOmbre : c.haut, c.hautTrait);
      s += `<path d="M${(fin.x - 22).toFixed(1)},${(fin.y + 2).toFixed(1)} L${(fin.x + 22).toFixed(1)},${(fin.y - 2).toFixed(1)}" stroke="${c.hautTrait}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
      const av = this.surTube(S, E, M, .9);
      const angle = p['angleMain' + cote] ?? (Math.atan2(M.y - av.y, M.x - av.x) * 180 / Math.PI - 90);
      s += this.main(M, angle, p['forme' + cote], cote);
      $(g('bras' + cote)).innerHTML = s;
    }
    const W = c.largeurTete, H = c.hauteurTete, t = p.tourne;
    tr(g('traits'), `translate(${t * 22},0)`);
    tr(g('oreG'), `translate(${t > 0 ? t * 6 : t * 2},0) scale(${1 - Math.max(0, -t) * .7},1)`);
    tr(g('oreD'), `translate(${t < 0 ? t * 6 : t * 2},0) scale(${1 - Math.max(0, t) * .7},1)`);
    const ferme = clamp(Math.max(p.cligne, p.paup));
    for (const [cote, sx] of [['G', -1], ['D', 1]]) {
      tr(g('oeil' + cote), `translate(${sx * W * .2},${-H * .08}) scale(${p.oeil})`);
      tr(g('pup' + cote), `translate(${p.regardX * 10},${p.regardY * 12})`);
      tr(g('paup' + cote), `translate(0,${ferme * 60})`);
      tr(g('paupB' + cote), `translate(0,${-Math.max(0, p.cligne - .5) * 20})`);
      const ang = -sx * p.froncer * 16;
      tr(g('src' + cote), `translate(${sx * W * .2},${-H * .26 - p.sourcils * 16 - (p.oeil - 1) * 30}) rotate(${ang})`);
    }
    for (const b of ['ferme', 'sourire', 'rire', 'o', 'a', 'e', 'grimace', 'cri', 'baille', 'moue', 'malin']) vis(g('b-' + b), p.bouche === b);
    op(g('sueur'), p.sueur);
  }
}

function clignement(t, graine = 0) {
  const periode = 2.9 + (graine % 3) * .8;
  const u = ((t + graine * 1.37) % periode) / periode, d = .05;
  return u < d ? Math.sin((u / d) * Math.PI) : 0;
}
function parler(t, vitesse = 11) {
  return ['a', 'e', 'o', 'ferme', 'a', 'e', 'ferme', 'o'][Math.floor(t * vitesse) % 8];
}
