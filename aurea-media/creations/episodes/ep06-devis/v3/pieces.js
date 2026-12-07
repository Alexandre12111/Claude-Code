// Les pièces de l'épisode, découpées en plans de profondeur (fond, milieu, avant) + leur lumière animée.
// Cadre de référence : 1080 x 1920. Le fond est flouté (profondeur de champ), l'avant encore plus, les personnages restent nets.
function ombreSol(x, y, rx, ry) { return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#dOmbreSol)"/>`; }
// c3d : le canapé est modélisé en 3D (canape3d.js) avec Sophie assise dedans ; il n'est alors pas dessiné ici
function salonSophie(c3d = false) {
  const fond = murFond(0, 0, 1080, 1330) + fenetre(80, 330, 280, 470, 'nuit', '#b5786e') + cadre(640, 470, 190, 240, 'courbe')
    + etagere(860, 470, 260, 860, 4, 8, true) + plante(938, 470, .55, 4, '#e8dccb')
    + (c3d ? '' : `<rect x="740" y="1020" width="120" height="310" fill="${PAL.bois[1]}" ${T(3)}/><path d="M760,1020 L800,900 L840,1020 Z" fill="#f0dfc0" ${T(3)}/><rect x="796" y="900" width="8" height="120" fill="${PAL.metal[1]}"/>`)
    + plinthe(0, 1330, 1080) + parquet(0, 1330, 1080, 590) + tapis(540, 1600, 500, 150, '#b98a74', '#d9b08e') + (c3d ? '' : ombreSol(540, 1372, 470, 40) + plante(90, 1320, 1.05, 2, '#d88a62')) + ombreSol(990, 1334, 170, 22) + suspension(540, 170);
  const milieu = c3d ? '' : canape(120, 920, 840, 450) + `<path d="M120,1090 C150,1060 200,1060 214,1100 L230,1300 C190,1320 140,1310 128,1290 Z" fill="#c9776a" ${T(3)}/><path d="M140,1120 L150,1280 M170,1110 L182,1296 M200,1100 L210,1300" stroke="#e8a08f" stroke-width="7"/>`;
  const ty = c3d ? 1790 : 1690;   // avec le canapé 3D, la table basse recule vers nous : on voit les baskets posées au sol
  const avant = tableBasse(540, ty, 700, true) + `<rect x="700" y="${ty - 80}" width="44" height="60" rx="6" fill="#e9f1f2" fill-opacity=".8" ${T(2.5)}/><rect x="704" y="${ty - 58}" width="36" height="34" rx="4" fill="#9fd2ea"/>`;
  return { fond, milieu, avant, lampes: [[540, 250, 520], [800, 960, 300]], fenetres: [[80, 330, 280, 470]], horloge: { id: 'hS', x: 560, y: 330, r: 88 } };
}
function cuisineSophie(mode) {
  const sol = (() => { let o = `<rect x="0" y="1360" width="1080" height="560" fill="#c9b293"/>`; for (let j = 0; j < 7; j++) { const y0 = 1360 + 560 * Math.pow(j / 7, 1.5), y1 = 1360 + 560 * Math.pow((j + 1) / 7, 1.5); for (let i = -8; i < 9; i++) { if ((i + j) % 2) continue; const a = 540 + i * (60 + j * 12), b = 540 + (i + 1) * (60 + j * 12), c = 540 + (i + 1) * (60 + (j + 1) * 12), d = 540 + i * (60 + (j + 1) * 12); o += `<path d="M${a},${y0} L${b},${y0} L${c},${y1} L${d},${y1} Z" fill="#b39778"/>`; } } return o; })();
  const fond = murFond(0, 0, 1080, 1360) + credence(0, 560, 800, 340) + placard(0, 150, 330, 400, 2) + fenetre(400, 290, 300, 380, mode === 'nuit' ? 'nuit' : 'jour', '#d9b48c')
    + etagereMurale(40, 800, 270)
    + `<rect x="-10" y="900" width="820" height="44" fill="#d8cbb6" ${T(3)}/><rect x="-10" y="934" width="820" height="10" fill="#b9ab95"/>`
    + placard(0, 944, 340, 416, 2) + caissonEvier(400, 944, 290, 416, true) + evier(545, 900) + frigo(800, 380, 260, 980)
    + `<path d="M170,900 C170,850 250,850 250,900 Z" fill="#c4613f" ${T(3)}/><circle cx="190" cy="862" r="16" fill="#e6b84a" ${T(2)}/><circle cx="222" cy="858" r="18" fill="#9aa84f" ${T(2)}/><circle cx="206" cy="842" r="15" fill="#d8553f" ${T(2)}/>
       <path d="M700,898 L704,830 Q712,800 740,800 Q768,800 772,830 L776,898 Z" fill="#e8dfd2" ${T(3)}/><path d="M772,830 C800,830 800,870 776,872" stroke="${OL}" stroke-width="6" fill="none"/>`
    + plinthe(0, 1360, 1080) + sol + ombreSol(400, 1366, 440, 30) + ombreSol(930, 1366, 150, 24);
  const avant = `<path d="M600,1830 Q840,1770 1120,1790 L1120,1940 L560,1940 Z" fill="${PAL.bois[0]}" ${T(4)}/><ellipse cx="880" cy="1800" rx="110" ry="30" fill="#e8dccb" ${T(3)}/><circle cx="850" cy="1770" r="34" fill="#e6b84a" ${T(3)}/><circle cx="910" cy="1766" r="38" fill="#d8553f" ${T(3)}/>`;
  return { fond, milieu: '', avant, lampes: [[300, 560, 420], [545, 760, 260]], fenetres: [[400, 290, 300, 380]], horloge: { id: 'hC', x: 870, y: 230, r: 74 }, fuite: { x: 545, y: 1180 } };
}
function bureauGaspard() {
  const fond = murFond(0, 0, 1080, 1340) + etagere(-20, 400, 320, 940, 4, 3, true) + plante(150, 400, .62, 6, '#e8dccb')
    + cadre(780, 300, 230, 290, 'soleil') + liege(380, 520, 250, 180) + bureau(660, 990, 420, 'site') + chaiseBureau(800, 1300)
    + plinthe(0, 1340, 1080) + parquet(0, 1340, 1080, 580) + tapis(540, 1640, 500, 150, '#c98f6a', '#e6b98e') + ombreSol(540, 1414, 440, 40) + ombreSol(140, 1344, 190, 24) + ombreSol(870, 1340, 230, 26) + plante(1010, 1330, .9, 3, '#e8dccb') + suspension(540, 160);
  const milieu = canape(140, 980, 800, 430);
  const avant = tableBasse(540, 1790, 640, true);
  return { fond, milieu, avant, lampes: [[540, 230, 420]], fenetres: [], horloge: { id: 'hG', x: 560, y: 360, r: 84 } };
}
function atelierMarc() {
  const fond = murFond(0, 0, 1080, 1340) + fenetre(70, 300, 290, 440, 'jour', '#b9a98a') + calendrier(150, 860)
    + panneauOutils(440, 230, 610, 620) + etabli(400, 990, 690)
    + `<rect x="${400 + 690 - 210}" y="905" width="60" height="78" rx="8" fill="#f1e9dc" ${T(3)}/><path d="M${400 + 690 - 152},925 C${400 + 690 - 126},925 ${400 + 690 - 126},960 ${400 + 690 - 152},960" stroke="${OL}" stroke-width="6" fill="none"/><path d="M${400 + 690 - 210},935 L${400 + 690 - 150},935" stroke="#c96a4a" stroke-width="8"/>`
    + plinthe(0, 1340, 1080) + parquet(0, 1340, 1080, 580) + ombreSol(745, 1344, 360, 30) + plante(80, 1330, .95, 5, '#d88a62');
  const avant = `<g transform="translate(130,1820)"><rect x="-150" y="-70" width="300" height="140" rx="14" fill="#c9553f" ${T(4)}/><path d="M-60,-70 Q0,-130 60,-70" stroke="${OL}" stroke-width="14" fill="none"/><rect x="-150" y="-20" width="300" height="14" fill="#a8432f"/></g>
    <g transform="translate(960,1840)"><path d="M-120,40 C-120,-40 120,-40 120,40" stroke="#c07a4a" stroke-width="34" fill="none"/><path d="M-80,40 C-80,-10 80,-10 80,40" stroke="#c07a4a" stroke-width="30" fill="none"/></g>`;
  return { fond, milieu: '', avant, lampes: [], fenetres: [[70, 300, 290, 440]], horloge: { id: 'hM', x: 215, y: 150, r: 62 }, tasse: { x: 400 + 690 - 180, y: 900 } };
}

// lumière animée posée par-dessus la scène (personnages compris), sous les autocollants
function lumiere(piece, mode, t, cam) {
  let o = '';
  if (mode === 'nuit') {
    o += `<rect x="-400" y="-400" width="1880" height="2720" fill="#3b2f5e" opacity=".34" style="mix-blend-mode:multiply"/>`;
    for (const [x, y, r] of piece.lampes) o += `<ellipse cx="${x}" cy="${y + r * .35}" rx="${r * 1.25}" ry="${r * 1.1}" fill="url(#dPoolChaud)" opacity="${.62 + Math.sin(t * 7.3 + x) * .015}" style="mix-blend-mode:screen"/>`;
    for (const [x, y, w, h] of piece.fenetres) o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#dPoolFroid)" opacity=".25" style="mix-blend-mode:screen"/>`;
  } else {
    const chaud = mode === 'matin' ? '#ffcf8f' : '#fff0d2';
    // rayons de soleil en diagonale, qui respirent doucement
    const k = .9 + Math.sin(t * .8) * .1;
    for (const [x0, w, o_] of [[-200, 170, .5], [120, 110, .38], [380, 210, .45], [760, 90, .3]])
      o += `<path d="M${x0},-60 L${x0 + w},-60 L${x0 + w + 900},1500 L${x0 + 900},1500 Z" fill="${chaud}" opacity="${o_ * .42 * k}" style="mix-blend-mode:soft-light"/><path d="M${x0},-60 L${x0 + w},-60 L${x0 + w + 900},1500 L${x0 + 900},1500 Z" fill="${chaud}" opacity="${o_ * .14 * k}" style="mix-blend-mode:screen"/>`;
    // poussière en suspension dans la lumière
    for (let i = 0; i < 26; i++) { const sx = (i * 197 + t * (8 + (i % 5) * 3)) % 1080, sy = (i * 331 + Math.sin(t * .6 + i) * 30 + t * 6) % 1500, r = 2 + (i % 4);
      o += `<circle cx="${sx}" cy="${sy}" r="${r}" fill="#fff6e0" opacity="${.25 + .25 * Math.sin(t * 1.3 + i * 2)}" filter="url(#flou1)"/>`; }
    if (mode === 'matin') o += `<rect x="-400" y="-400" width="1880" height="2720" fill="#ffb86b" opacity=".12" style="mix-blend-mode:soft-light"/>`;
    o += `<rect x="-400" y="-400" width="1880" height="2720" fill="#7a4a3a" opacity=".1" style="mix-blend-mode:multiply"/>`;
  }
  return o;
}
// bokeh des lumières de la ville dans les vitres la nuit, qui scintillent
function bokehFenetre(piece, t) {
  let o = '';
  for (const [x, y, w, h] of piece.fenetres) {
    for (let i = 0; i < 14; i++) {
      const bx = x + ((i * 73) % w), by = y + h * .3 + ((i * 131) % (h * .65)), r = 10 + (i % 4) * 7;
      o += `<circle cx="${bx}" cy="${by}" r="${r}" fill="url(#dBokeh)" opacity="${.45 + .35 * Math.sin(t * (1.1 + i * .13) + i)}"/>`;
    }
  }
  return o;
}
