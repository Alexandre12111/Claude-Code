// Décors de la case B (la situation), un par métier. Coordonnées de l'écran (1080 × 1920) : sol vers y 1690, personnage à gauche,
// le haut (y < 600) reste calme pour les grands sous-titres.
(function () {
  const L = '#2A1810', B = {}, st = (w = 6) => `stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const lg = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const sol = (c, c2, y = 1690) => { let s = `<rect x="-20" y="${y}" width="1120" height="300" fill="${c}"/><path d="M -20 ${y} H 1100" ${st(7)}/>`; for (let k = 0; k < 3; k++) s += `<path d="M -20 ${y + 60 + k * 70} H 1100" stroke="${c2}" stroke-width="5"/>`; for (let k = -1; k < 8; k++) s += `<path d="M ${k * 170 + 60} ${y} L ${k * 190 - 30} 1990" stroke="${c2}" stroke-width="5"/>`; return s; };
  const fenetre = (x, y, w, h, ciel) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${ciel}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#F1E9DA" stroke-width="28"/><path d="M ${x + w / 2} ${y} v ${h} M ${x} ${y + h * .45} h ${w}" stroke="#F1E9DA" stroke-width="16"/><rect x="${x - 14}" y="${y - 14}" width="${w + 28}" height="${h + 28}" fill="none" ${st(6)}/><rect x="${x - 34}" y="${y + h + 12}" width="${w + 68}" height="26" rx="6" fill="#F1E9DA" ${st(5)}/>`;

  B.couvreur = () => {   // le salon de Karim : plafond taché, canapé trempé
    let s = `<defs>${lg('m1', '#46587E', '#2C3A5C')}${lg('m2', '#1B2644', '#3B4A74')}</defs><rect width="1080" height="1920" fill="url(#m1)"/>`;
    for (let x = 0; x < 1080; x += 72) s += `<rect x="${x}" y="600" width="30" height="1100" fill="#506490" opacity=".35"/>`;
    s += fenetre(70, 740, 330, 400, 'url(#m2)');
    s += `<rect x="-10" y="-10" width="1100" height="610" fill="#C9C6C4"/><path d="M -10 600 H 1090" stroke="#EDE6D8" stroke-width="34"/><path d="M -10 582 H 1090 M -10 618 H 1090" ${st(5)}/>`;
    s += `<path d="M 560 600 Q 540 520 640 500 Q 700 440 800 478 Q 930 470 960 545 Q 1000 580 980 600 Z" fill="#9A8664"/><path d="M 620 600 Q 620 540 720 530 Q 830 505 900 560 L 920 600 Z" fill="#7C6845"/><path d="M 690 600 L 730 545 L 770 575 L 820 520" fill="none" ${st(7)}/>`;
    s += `<rect x="560" y="820" width="180" height="220" rx="8" fill="#C9A04A" ${st(6)}/><rect x="582" y="842" width="136" height="176" fill="#8FB5D6"/><path d="M 582 1018 L 640 930 L 676 976 L 718 910 V 1018 Z" fill="#6FA25E"/>`;
    s += sol('#6B4630', '#54341F') + `<ellipse cx="800" cy="1770" rx="330" ry="62" fill="#7FB4DE" ${st(5)}/><ellipse cx="780" cy="1760" rx="200" ry="28" fill="#A9D2F0" opacity=".8"/>`;
    return s + `<g transform="translate(500 655) scale(.62)">${Sofa()}</g>`;
  };

  B.garagiste = () => {   // bord de route, dimanche soir
    let s = `<defs>${lg('n1', '#141B3A', '#6A4A78')}</defs><rect width="1080" height="1920" fill="url(#n1)"/>`;
    for (let i = 0; i < 40; i++) s += `<circle cx="${(i * 277) % 1080}" cy="${(i * 173) % 900}" r="${2 + i % 3}" fill="#FFF6DC" opacity=".7"/>`;
    s += `<circle cx="150" cy="720" r="62" fill="#FFF1C9"/><circle cx="176" cy="704" r="54" fill="#39305C"/>`;
    for (let i = 0; i < 9; i++) { const h = 180 + (i * 97) % 240, x = -30 + i * 130; s += `<rect x="${x}" y="${1370 - h}" width="122" height="${h + 80}" fill="#262B4E" ${st(5)}/>`; for (let r = 0; r < Math.floor(h / 62); r++) for (let c = 0; c < 2; c++) s += `<rect x="${x + 20 + c * 48}" y="${1392 - h + r * 58}" width="26" height="32" fill="${(i * 3 + r + c) % 3 ? '#1C2040' : '#F7C76A'}"/>`; }
    s += `<path d="M -20 1420 Q 540 1370 1100 1420 V 1700 H -20 Z" fill="#33583F" ${st(6)}/>`;
    s += `<rect x="-20" y="1600" width="1120" height="400" fill="#3B3F52"/><path d="M -20 1600 H 1100" ${st(7)}/>`; for (let k = 0; k < 5; k++) s += `<path d="M ${-60 + k * 260} 1850 h 150" stroke="#F1E2CC" stroke-width="18"/>`;
    s += `<path d="M 40 1600 V 1060" stroke="${L}" stroke-width="26"/><path d="M 40 1600 V 1060" stroke="#7E86A0" stroke-width="14"/>`;
    return s;
  };

  B.peintre = () => {   // l'appartement vide de Thomas, murs à refaire
    let s = `<defs>${lg('p1', '#E8DCC0', '#D6C29A')}${lg('p2', '#8FCBF0', '#E6F4FB')}</defs><rect width="1080" height="1920" fill="url(#p1)"/>`;
    [[120, 700, 90], [760, 760, 130], [930, 1000, 100], [560, 1150, 80], [300, 1300, 120], [980, 1380, 90]].forEach(([x, y, r]) => { s += `<path d="M ${x - r} ${y} Q ${x - r} ${y - r * .7} ${x} ${y - r * .6} Q ${x + r * 1.1} ${y - r * .8} ${x + r} ${y} Q ${x + r * .9} ${y + r * .7} ${x} ${y + r * .55} Q ${x - r * 1.2} ${y + r * .7} ${x - r} ${y} Z" fill="#BFA470" opacity=".55"/>`; });
    s += `<path d="M 900 600 L 870 690 L 915 750 L 880 850 L 930 930" fill="none" ${st(8)}/><path d="M 915 750 L 970 790 M 880 850 L 830 880" fill="none" ${st(6)}/>`;
    s += `<path d="M 610 620 L 700 620 L 686 760 Q 650 800 620 750 Z" fill="#F6EFDD" ${st(5)}/>`;   // papier peint décollé
    s += fenetre(70, 720, 300, 400, 'url(#p2)') + `<rect x="-20" y="1630" width="1120" height="62" fill="#F4EEDF" ${st(6)}/>`;
    s += sol('#A87848', '#8A5E34');
    return s + `<path d="M 560 1690 L 1060 1690 L 1000 1900 L 420 1900 Z" fill="#FFF6D6" opacity=".22"/>`;
  };

  B.paysagiste = () => {   // le jardin de Nadia, envahi
    let s = `<defs>${lg('j1', '#7CC4EA', '#E9F5DC')}</defs><rect width="1080" height="1920" fill="url(#j1)"/><circle cx="930" cy="690" r="86" fill="#FFF0B0" ${st(5)}/>`;
    s += `<rect x="330" y="760" width="560" height="640" fill="#F3E3C4" ${st(7)}/><path d="M 280 770 L 610 540 L 940 770 Z" fill="#B4563A" ${st(7)}/>` + fenetre(420, 880, 150, 190, '#7FA8C4') + `<rect x="690" y="1010" width="140" height="390" rx="8" fill="#4B7A62" ${st(6)}/><circle cx="806" cy="1210" r="9" fill="#F4CF57"/>`;
    const arbre = (x, y, r, c) => [[0, 0, 1], [-.75, .35, .75], [.75, .35, .75], [0, .7, .85]].map(([a, b, k]) => `<circle cx="${x + a * r}" cy="${y + b * r}" r="${r * k}" fill="${c}" ${st(6)}/>`).join('') + `<circle cx="${x - r * .2}" cy="${y + r * .2}" r="${r * .7}" fill="${c}"/>`;
    s += arbre(120, 1010, 170, '#3E8A4E') + arbre(990, 1090, 150, '#4E9A52') + arbre(560, 1330, 100, '#5DA957');
    // lierre sur la maison
    for (let i = 0; i < 46; i++) s += `<ellipse cx="${350 + (i * 61) % 250}" cy="${800 + (i * 113) % 560}" rx="24" ry="17" fill="${i % 2 ? '#3E8A4E' : '#62B05C'}" ${st(3)} transform="rotate(${i * 47} ${350 + (i * 61) % 250} ${800 + (i * 113) % 560})"/>`;
    return s + `<rect x="-20" y="1440" width="1120" height="500" fill="#4C9148" ${st(6)}/>`;
  };

  B.menuisier = () => {   // la chambre de Paul : le portant plie, le tas de vêtements déborde
    let s = `<defs>${lg('c1', '#8FA3C8', '#6D80AA')}${lg('c2', '#26355A', '#4A5C88')}</defs><rect width="1080" height="1920" fill="url(#c1)"/>`;
    for (let y = 640; y < 1680; y += 92) for (let x = (y / 92 | 0) % 2 * 60; x < 1080; x += 120) s += `<circle cx="${x}" cy="${y}" r="9" fill="#A9BADA"/>`;
    s += fenetre(50, 730, 250, 330, 'url(#c2)') + `<rect x="-20" y="1636" width="1120" height="56" fill="#EDE6D8" ${st(6)}/>` + sol('#8A5A36', '#6C4224');
    s += `<path d="M 590 1690 V 1230 M 1050 1690 V 1230" stroke="${L}" stroke-width="22"/><path d="M 590 1690 V 1230 M 1050 1690 V 1230" stroke="#C9CFDA" stroke-width="11"/><path d="M 580 1230 Q 820 1330 1060 1230" fill="none" stroke="${L}" stroke-width="22"/><path d="M 580 1230 Q 820 1330 1060 1230" fill="none" stroke="#C9CFDA" stroke-width="11"/>`;
    ['#C24F62', '#E9B53E', '#4B8F6B', '#F1E2CC', '#5B8FD6', '#B07AB8', '#E27B4A'].forEach((c, i) => { const x = 620 + i * 62, y = 1240 + 46 * Math.sin((i + .8) / 7.6 * Math.PI); s += `<path d="M ${x} ${y} L ${x - 44} ${y + 40} L ${x - 40} ${y + 220 + (i % 3) * 30} L ${x + 44} ${y + 224 + (i % 2) * 36} L ${x + 46} ${y + 40} Z" fill="${c}" ${st(6)}/><path d="M ${x} ${y} v -14" ${st(6)}/>`; });
    return s;
  };
  window.BG_METIERS = B;
})();
