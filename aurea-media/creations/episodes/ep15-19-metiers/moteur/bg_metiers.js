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

  // ---------- épisodes 20 à 26 ----------
  const nuage = (x, y, k) => `<path d="M ${x - 90 * k} ${y} q -6 ${-44 * k} ${38 * k} ${-42 * k} q ${14 * k} ${-46 * k} ${60 * k} ${-24 * k} q ${46 * k} ${-14 * k} ${50 * k} ${28 * k} q ${36 * k} 4 ${28 * k} ${38 * k} Z" fill="#fff" ${st(5)}/>`;
  const arbreR = (x, y, r, c) => `<path d="M ${x} ${y + r * .4} V ${y + r * 1.9}" stroke="${L}" stroke-width="${r * .3 + 10}"/><path d="M ${x} ${y + r * .4} V ${y + r * 1.9}" stroke="#8A5A36" stroke-width="${r * .3}"/>` + [[0, 0, 1], [-.7, .35, .7], [.7, .35, .7]].map(([a, b, k]) => `<circle cx="${x + a * r}" cy="${y + b * r}" r="${r * k}" fill="${c}" ${st(6)}/>`).join('') + `<circle cx="${x - r * .2}" cy="${y + r * .15}" r="${r * .72}" fill="${c}"/>`;

  B.macon = () => {   // le jardin de Lucas : une petite maison, de la place à côté
    let s = `<defs>${lg('a1', '#7CC4EA', '#FBF0D4')}</defs><rect width="1080" height="1920" fill="url(#a1)"/>` + nuage(880, 720, .9) + nuage(180, 800, .8);
    s += `<path d="M -20 1420 Q 240 1240 560 1380 T 1100 1330 V 1700 H -20 Z" fill="#8FC98A" ${st(6)}/>` + arbreR(90, 1190, 100, '#4E9A52');
    return s + `<rect x="-20" y="1620" width="1120" height="320" fill="#5FAE57" ${st(7)}/><path d="M 420 1920 Q 560 1760 610 1632 L 700 1632 Q 700 1780 620 1920 Z" fill="#E6D2A8" ${st(5)}/>` + Array.from({ length: 14 }, (_, i) => `<path d="M ${(i * 173) % 1080} ${1690 + (i * 61) % 200} q 6 -26 14 0 q 6 -30 16 0" fill="none" stroke="#3E8A4E" stroke-width="6" stroke-linecap="round"/>`).join('');
  };

  B.coiffeur = () => {   // la chambre d'Inès : miroir, guirlande, robe de fête
    let s = `<defs>${lg('q1', '#8E5A92', '#C98BA8')}${lg('q2', '#1D2450', '#47437A')}</defs><rect width="1080" height="1920" fill="url(#q1)"/>`;
    for (let x = 20; x < 1080; x += 90) s += `<path d="M ${x} 600 V 1640" stroke="#A56C9E" stroke-width="16" opacity=".55"/>`;
    s += `<path d="M -10 640 Q 180 760 360 660 T 720 660 T 1090 650" fill="none" ${st(5)}/>`; for (let i = 0; i < 16; i++) { const x = 20 + i * 70, y = 672 + 34 * Math.sin(i * 1.15 + .4); s += `<circle cx="${x}" cy="${y + 16}" r="15" fill="${['#F4CF57', '#F29BB8', '#8CC8F2', '#B7E08A'][i % 4]}" ${st(4)}/>`; }
    s += fenetre(50, 800, 230, 320, 'url(#q2)') + `<circle cx="210" cy="880" r="30" fill="#FFF1C9"/>`;
    s += `<rect x="-20" y="1630" width="1120" height="62" fill="#F1E2EC" ${st(6)}/>` + sol('#8A5A62', '#6E424C');
    s += `<rect x="560" y="1400" width="470" height="290" rx="14" fill="#F1E2CC" ${st(7)}/><path d="M 560 1500 H 1030 M 795 1500 V 1690" ${st(6)}/><circle cx="765" cy="1595" r="11" fill="#C9A04A" ${st(4)}/><circle cx="825" cy="1595" r="11" fill="#C9A04A" ${st(4)}/>`;
    [['#D94F7C', 620, 90], ['#5B8FD6', 690, 70], ['#F4CF57', 960, 84]].forEach(([c, x, h]) => { s += `<rect x="${x - 24}" y="${1400 - h}" width="48" height="${h}" rx="10" fill="${c}" ${st(5)}/><rect x="${x - 12}" y="${1400 - h - 24}" width="24" height="26" fill="#F1E2CC" ${st(4)}/>`; });
    return s;
  };

  B.restaurateur = () => {   // la rue le soir, bras dessus bras dessous
    let s = `<defs>${lg('r1', '#2A2F5E', '#C97A6A')}</defs><rect width="1080" height="1920" fill="url(#r1)"/>`;
    for (let i = 0; i < 24; i++) s += `<circle cx="${(i * 277) % 1080}" cy="${600 + (i * 97) % 240}" r="${2 + i % 3}" fill="#FFF6DC" opacity=".8"/>`;
    [['#8E4A4A', -30, 330, 520], ['#5E4A78', 300, 330, 610], ['#A8643E', 630, 470, 560]].forEach(([c, x, w, h], k) => { s += `<rect x="${x}" y="${1640 - h - 260}" width="${w}" height="${h + 260}" fill="${c}" ${st(7)}/>`; for (let r = 0; r < 3; r++) for (let i = 0; i < Math.floor(w / 130); i++) s += `<rect x="${x + 36 + i * 125}" y="${1640 - h - 210 + r * 150}" width="66" height="96" fill="${(i + r + k) % 3 ? '#F7C76A' : '#3A3358'}" ${st(5)}/>`; });
    [[-10, 320, '#D9523C'], [330, 280, '#3E8C7A'], [650, 420, '#C9A04A']].forEach(([x, w, c]) => { s += `<rect x="${x + 10}" y="1390" width="${w - 20}" height="250" fill="#FFE2A0" ${st(6)}/>`; const n = Math.round(w / 56); for (let i = 0; i < n; i++) s += `<path d="M ${x + i * w / n} 1330 h ${w / n} v 58 q ${-w / n / 2} 34 ${-w / n} 0 Z" fill="${i % 2 ? '#FBF3E2' : c}" ${st(5)}/>`; });
    s += `<rect x="-20" y="1640" width="1120" height="300" fill="#4A4666"/><path d="M -20 1640 H 1100" ${st(7)}/>`; for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) s += `<rect x="${-60 + i * 140 + (r % 2) * 70}" y="${1662 + r * 66}" width="124" height="52" rx="14" fill="#5B5678" stroke="#3A3654" stroke-width="5"/>`;
    return s;
  };

  B.carreleur = () => {   // la douche de Camille
    let s = `<rect width="1080" height="1920" fill="#CFE8EA"/>`;
    for (let y = 600; y < 1700; y += 110) for (let x = -20 - ((y / 110 | 0) % 2) * 80; x < 1100; x += 160) s += `<rect x="${x}" y="${y}" width="154" height="104" rx="6" fill="${['#DDF1F3', '#C6E3E7', '#D4ECEE'][(x * 7 + y) % 3 | 0] || '#D4ECEE'}" stroke="#94BCC2" stroke-width="6"/>`;
    s += `<rect x="-20" y="1000" width="1120" height="50" fill="#3FA0AE" ${st(5)}/>`;
    // colonne de douche
    s += `<path d="M 900 1420 V 760 Q 900 700 840 700 H 790" fill="none" stroke="${L}" stroke-width="40" stroke-linecap="round"/><path d="M 900 1420 V 760 Q 900 700 840 700 H 790" fill="none" stroke="#C9CFDA" stroke-width="26" stroke-linecap="round"/><path d="M 690 760 Q 700 700 780 696 Q 850 700 860 760 Z" fill="#DCE2EA" ${st(7)}/><rect x="830" y="1210" width="140" height="66" rx="30" fill="#DCE2EA" ${st(7)}/><circle cx="830" cy="1243" r="34" fill="#D9523C" ${st(6)}/><circle cx="970" cy="1243" r="34" fill="#5B8FD6" ${st(6)}/>`;
    s += `<path d="M 1010 1080 L 985 1130 L 1020 1180 L 990 1250 M 985 1130 L 950 1150" fill="none" ${st(7)}/>`;
    return s + `<rect x="430" y="1600" width="680" height="110" rx="24" fill="#F6F8F8" ${st(8)}/>` + sol('#7FB3BA', '#5E979F', 1706);
  };

  B.coach = () => {   // le salon de Julie, le 1er janvier : canapé, restes de fête
    let s = `<defs>${lg('s1', '#F0B98A', '#E59A6E')}${lg('s2', '#BFE0F2', '#F3FAFD')}</defs><rect width="1080" height="1920" fill="url(#s1)"/>`;
    for (let i = 0; i < 9; i++) s += `<path d="M ${i * 136 - 20} 600 l 68 90 l 68 -90 Z" fill="${['#D9523C', '#F4CF57', '#3E8C7A'][i % 3]}" ${st(5)}/>`; s += `<path d="M -20 602 H 1100" ${st(8)}/>`;
    s += fenetre(50, 800, 260, 330, 'url(#s2)'); for (let i = 0; i < 12; i++) s += `<circle cx="${70 + (i * 71) % 220}" cy="${830 + (i * 97) % 280}" r="7" fill="#fff" stroke="#9CC4DA" stroke-width="2"/>`;
    s += `<rect x="-20" y="1630" width="1120" height="62" fill="#F8E8D4" ${st(6)}/>` + sol('#9A6440', '#7C4C2C');
    return s + `<g transform="translate(500 655) scale(.62)">${Sofa()}</g>`;
  };

  B.demenageur = () => {   // la rue du nouvel appartement
    let s = `<defs>${lg('d1', '#8FCBF0', '#F4F3DC')}</defs><rect width="1080" height="1920" fill="url(#d1)"/>` + nuage(170, 760, .9);
    s += `<rect x="430" y="700" width="700" height="940" fill="#E9A66C" ${st(8)}/><rect x="410" y="660" width="740" height="60" fill="#C97A46" ${st(7)}/>`; for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) s += `<rect x="${490 + i * 200}" y="${780 + r * 220}" width="120" height="140" fill="#CDE6F2" ${st(6)}/><path d="M ${550 + i * 200} ${780 + r * 220} v 140" ${st(4)}/><rect x="${476 + i * 200}" y="${926 + r * 220}" width="148" height="20" fill="#F6EAD6" ${st(5)}/>`;
    s += arbreR(110, 1180, 120, '#5DA957');
    s += `<rect x="-20" y="1640" width="1120" height="60" fill="#D9D3C6" ${st(7)}/><rect x="-20" y="1700" width="1120" height="240" fill="#5A6074" ${st(6)}/>`; for (let k = 0; k < 5; k++) s += `<path d="M ${-60 + k * 260} 1850 h 150" stroke="#F1E2CC" stroke-width="18"/>`;
    return s;
  };

  B.photographe = () => {   // le jardin de la cérémonie rêvée, au soleil couchant
    let s = `<defs>${lg('f1', '#F2A7B4', '#FCE7BE')}</defs><rect width="1080" height="1920" fill="url(#f1)"/><circle cx="800" cy="1180" r="190" fill="#FFF3C4" opacity=".9"/><circle cx="800" cy="1180" r="130" fill="#FFE58A"/>`;
    s += `<path d="M -20 1440 Q 260 1290 560 1410 T 1100 1370 V 1700 H -20 Z" fill="#9CBF7E" ${st(6)}/><rect x="-20" y="1560" width="1120" height="380" fill="#7DB26A" ${st(7)}/><path d="M 640 1562 L 960 1562 L 1100 1940 L 500 1940 Z" fill="#FBF3E6" ${st(5)}/>`;
    s += `<path d="M 610 1600 V 1200 Q 610 1010 800 1010 Q 990 1010 990 1200 V 1600" fill="none" stroke="${L}" stroke-width="40"/><path d="M 610 1600 V 1200 Q 610 1010 800 1010 Q 990 1010 990 1200 V 1600" fill="none" stroke="#FBF8F0" stroke-width="26"/>`;
    const fl = (x, y, r, c) => { let q = ''; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; q += `<circle cx="${x + Math.cos(a) * r}" cy="${y + Math.sin(a) * r}" r="${r * .72}" fill="${c}" ${st(4)}/>`; } return q + `<circle cx="${x}" cy="${y}" r="${r * .6}" fill="#F4CF57" ${st(4)}/>`; };
    for (let i = 0; i < 17; i++) { const a = Math.PI + i / 16 * Math.PI, x = 800 + Math.cos(a) * 190, y = 1200 + Math.sin(a) * 190; s += `<ellipse cx="${x + 18}" cy="${y + 16}" rx="28" ry="16" fill="#5B9A55" ${st(4)} transform="rotate(${i * 40} ${x} ${y})"/>` + fl(x, y, 22, ['#fff', '#F29BB8', '#E9657F'][i % 3]); }
    [[610, 1290], [610, 1400], [990, 1290], [990, 1400]].forEach(([x, y], i) => { s += fl(x, y, 20, ['#F29BB8', '#fff'][i % 2]); });
    return s;
  };

  // ---------- épisodes 27 à 33 ----------
  B.vitrier = () => {   // le salon d'Antoine : une grande fenêtre sur le jardin (la vitre est dessinée dans scenes.js)
    let s = `<defs>${lg('v1', '#F3D9A8', '#E8BE82')}${lg('v2', '#8FD0F2', '#E6F5EE')}</defs><rect width="1080" height="1920" fill="url(#v1)"/>`;
    for (let x = 30; x < 1080; x += 108) s += `<path d="M ${x} 600 V 1640" stroke="#EFCB94" stroke-width="22" opacity=".7"/>`;
    s += `<rect x="520" y="740" width="500" height="560" fill="url(#v2)" ${st(8)}/>` + nuage(860, 850, .6) + `<path d="M 524 1180 Q 660 1080 800 1150 T 1016 1130 V 1296 H 524 Z" fill="#7DBB70" ${st(5)}/>` + arbreR(620, 1050, 60, '#4E9A52');
    s += `<path d="M 500 700 H 1040" stroke="${L}" stroke-width="26" stroke-linecap="round"/><path d="M 500 700 H 1040" stroke="#C9A04A" stroke-width="14" stroke-linecap="round"/><path d="M 470 706 H 560 Q 566 1040 506 1340 H 452 Z" fill="#D9704A" ${st(7)}/><path d="M 1070 706 H 984 Q 980 1040 1036 1340 H 1100 Z" fill="#D9704A" ${st(7)}/>`;
    return s + `<rect x="-20" y="1632" width="1120" height="58" fill="#FBF1E0" ${st(6)}/>` + sol('#A8703E', '#885628') + `<ellipse cx="760" cy="1800" rx="300" ry="70" fill="#5B8FB8" ${st(6)}/><ellipse cx="760" cy="1800" rx="240" ry="48" fill="none" stroke="#F1E2CC" stroke-width="10"/>`;
  };

  B.estheticienne = () => {   // la salle de bain de Clara, tailleur prêt pour l'entretien
    let s = `<defs>${lg('e1', '#F7D5DE', '#EDB4C4')}${lg('e2', '#F4FBFD', '#C9E6F0')}</defs><rect width="1080" height="1920" fill="url(#e1)"/>`;
    for (let y = 1130; y < 1640; y += 104) for (let x = -20; x < 1100; x += 104) s += `<rect x="${x}" y="${y}" width="98" height="98" rx="8" fill="${(x / 104 + y / 104 | 0) % 2 ? '#FBE9EE' : '#F6DCE4'}" stroke="#DDA4B4" stroke-width="4"/>`;
    s += `<rect x="-20" y="1108" width="1120" height="26" fill="#B84A78" ${st(5)}/><rect x="40" y="740" width="300" height="350" rx="150" fill="url(#e2)" ${st(9)}/><path d="M 110 960 L 230 800 M 150 1000 L 280 830" stroke="#fff" stroke-width="16" stroke-linecap="round"/>`;
    s += `<rect x="-20" y="1630" width="1120" height="62" fill="#fff" ${st(6)}/>` + sol('#C98A9A', '#A86E80');
    s += `<rect x="560" y="1400" width="480" height="292" rx="16" fill="#FBF3EE" ${st(7)}/><path d="M 800 1450 V 1692" ${st(6)}/><circle cx="770" cy="1570" r="11" fill="#C9A04A" ${st(4)}/><circle cx="830" cy="1570" r="11" fill="#C9A04A" ${st(4)}/><rect x="530" y="1376" width="540" height="46" rx="20" fill="#fff" ${st(7)}/>`;
    [['#E9658F', 590, 80], ['#5B8FD6', 650, 60], ['#F4CF57', 1010, 74]].forEach(([c, x, h]) => { s += `<rect x="${x - 24}" y="${1376 - h}" width="48" height="${h}" rx="12" fill="${c}" ${st(5)}/><rect x="${x - 12}" y="${1376 - h - 22}" width="24" height="24" fill="#fff" ${st(4)}/>`; });
    return s;
  };

  B.boulanger = () => {   // la salle à manger de Samir : la table est prête, il manque la galette
    let s = `<defs>${lg('b1', '#8A3E4E', '#C46A5E')}${lg('b2', '#22305E', '#6A6AA0')}</defs><rect width="1080" height="1920" fill="url(#b1)"/>`;
    for (let y = 640; y < 1640; y += 120) for (let x = (y / 120 | 0) % 2 * 70; x < 1100; x += 140) s += `<path d="M ${x} ${y - 14} l 12 14 l -12 14 l -12 -14 Z" fill="#E8A87C" opacity=".6"/>`;
    s += fenetre(50, 790, 240, 320, 'url(#b2)') + [[90, 850], [150, 960], [230, 880], [210, 1040], [110, 1060]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff"/>`).join('');
    s += `<path d="M 780 600 V 700" ${st(8)}/><path d="M 660 800 Q 670 690 780 690 Q 890 690 900 800 Z" fill="#F4CF57" ${st(7)}/>`;
    s += `<rect x="-20" y="1630" width="1120" height="62" fill="#F1E2CC" ${st(6)}/>` + sol('#7A4A2E', '#5E3620');
    s += `<path d="M 560 1560 L 540 1850 M 1030 1560 L 1050 1850" stroke="${L}" stroke-width="44"/><path d="M 560 1560 L 540 1850 M 1030 1560 L 1050 1850" stroke="#9A6440" stroke-width="30"/><rect x="480" y="1500" width="640" height="62" rx="14" fill="#B9794A" ${st(8)}/><path d="M 500 1500 H 1110 L 1090 1590 L 1030 1556 L 960 1596 L 890 1556 L 820 1596 L 750 1556 L 680 1596 L 610 1556 L 540 1592 Z" fill="#FBF3E6" ${st(6)}/><ellipse cx="790" cy="1490" rx="230" ry="36" fill="#fff" ${st(7)}/><ellipse cx="790" cy="1486" rx="168" ry="22" fill="#EDF1F4" ${st(4)}/>`;
    return s;
  };

  B.immobilier = () => {   // l'immeuble de Fatou
    let s = `<defs>${lg('i1', '#9BC8EC', '#FBE8C8')}</defs><rect width="1080" height="1920" fill="url(#i1)"/>` + nuage(180, 760, .9) + nuage(960, 690, .6);
    s += `<rect x="440" y="780" width="560" height="860" fill="#F0DDBE" ${st(8)}/><path d="M 400 790 L 470 660 H 970 L 1040 790 Z" fill="#5B6E8E" ${st(8)}/>`;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const x = 490 + i * 170, y = 840 + r * 220, k = r === 1 && i === 1; s += `<rect x="${x}" y="${y}" width="112" height="136" fill="${k ? '#FFE08A' : '#BFDDEE'}" ${st(6)}/><path d="M ${x + 56} ${y} v 136" ${st(4)}/><path d="M ${x - 14} ${y + 100} h 140 v 44 h -140 Z M ${x + 14} ${y + 100} v 44 M ${x + 42} ${y + 100} v 44 M ${x + 70} ${y + 100} v 44 M ${x + 98} ${y + 100} v 44" fill="none" ${st(5)}/>`; }
    s += arbreR(80, 1190, 110, '#5DA957');
    return s + `<rect x="-20" y="1640" width="1120" height="60" fill="#D9D3C6" ${st(7)}/><rect x="-20" y="1700" width="1120" height="240" fill="#7DB26A" ${st(6)}/>`;
  };

  B.traiteur = () => {   // le salon de Louis, prêt pour la fête
    let s = `<defs>${lg('t1', '#3E6E8E', '#7FB0BE')}</defs><rect width="1080" height="1920" fill="url(#t1)"/>`;
    for (let x = 40; x < 1080; x += 100) s += `<path d="M ${x} 600 V 1640" stroke="#4C7E9C" stroke-width="18" opacity=".7"/>`;
    for (let i = 0; i < 9; i++) { const x = i * 128 - 20, y = 640 + 46 * Math.sin((i + .5) / 9 * Math.PI); s += `<path d="M ${x} ${y} h 104 l -52 92 Z" fill="${['#F4CF57', '#E9657F', '#fff', '#7FD0A4'][i % 4]}" ${st(5)}/>`; }
    s += `<rect x="-20" y="1630" width="1120" height="62" fill="#F1E2CC" ${st(6)}/>` + sol('#8A5A36', '#6C4224');
    return s;
  };

  B.toiletteur = () => {   // le salon clair d'Élodie, avant la catastrophe
    let s = `<defs>${lg('o1', '#DDEBE2', '#BFD8CB')}${lg('o2', '#A9D8F2', '#EAF6EE')}</defs><rect width="1080" height="1920" fill="url(#o1)"/>`;
    for (let y = 650; y < 1630; y += 110) for (let x = (y / 110 | 0) % 2 * 60; x < 1100; x += 120) s += `<path d="M ${x} ${y} q 14 -26 28 0 q -14 20 -28 0" fill="#A6C8B6"/>`;
    s += fenetre(50, 790, 250, 330, 'url(#o2)') + `<rect x="-20" y="1630" width="1120" height="62" fill="#fff" ${st(6)}/>` + sol('#D8B48A', '#B8926A');
    s += `<g transform="translate(500 640) scale(.6)">${Sofa()}</g>`;
    return s + `<ellipse cx="740" cy="1800" rx="360" ry="86" fill="#FBF6EC" ${st(7)}/>`;
  };

  B.cuisiniste = () => {   // la vieille cuisine de Yanis
    let s = `<rect width="1080" height="1920" fill="#C9B878"/>`;
    for (let y = 1080; y < 1330; y += 84) for (let x = -20; x < 1100; x += 84) s += `<rect x="${x}" y="${y}" width="78" height="78" fill="${(x / 84 + y / 84 | 0) % 3 ? '#D8C88E' : '#B8894E'}" stroke="#8E7A46" stroke-width="4"/>`;
    s += `<path d="M 330 640 L 360 700 L 338 760 L 372 830" fill="none" ${st(5)}/><path d="M 60 700 q 40 40 10 90" fill="none" stroke="#A8945A" stroke-width="12"/>`;
    s += `<rect x="-20" y="1330" width="1120" height="40" fill="#8E8A7E" ${st(7)}/><rect x="-20" y="1370" width="1120" height="290" fill="#A8743E" ${st(7)}/>`; for (let i = 0; i < 5; i++) s += `<rect x="${i * 222 - 6}" y="1396" width="196" height="238" fill="#B9854A" ${st(6)} transform="rotate(${[0, 2, 0, -3, 0][i]} ${i * 222 + 90} 1510)"/><circle cx="${i * 222 + 162}" cy="1510" r="10" fill="#6E5A36" ${st(4)}/>`;
    s += `<path d="M 930 1330 V 1240 Q 930 1200 890 1200 H 860 V 1226" fill="none" stroke="${L}" stroke-width="32"/><path d="M 930 1330 V 1240 Q 930 1200 890 1200 H 860 V 1226" fill="none" stroke="#A9AFB8" stroke-width="19"/>`;
    return s + `<rect x="-20" y="1660" width="1120" height="34" fill="#6E4C28" ${st(6)}/>` + sol('#A89A78', '#8A7C5C', 1694);
  };

  // ---------- épisodes 34 à 40 ----------
  B.ramoneur = () => {   // le salon de Karim et sa cheminée (le feu et la fumée sont dessinés dans scenes.js)
    let s = `<defs>${lg('r1', '#E9C9A0', '#CF9A6A')}</defs><rect width="1080" height="1920" fill="url(#r1)"/>`;
    for (let y = 640; y < 1640; y += 130) for (let x = (y / 130 | 0) % 2 * 70 - 20; x < 1100; x += 140) s += `<path d="M ${x} ${y} q 16 -30 32 0 q -16 30 -32 0" fill="#DDB286"/>`;
    s += `<rect x="-20" y="1630" width="1120" height="62" fill="#FBF1E0" ${st(6)}/>` + sol('#8A5A36', '#6C4224');
    s += `<rect x="560" y="-20" width="420" height="1180" fill="#B4553A" ${st(8)}/>`; for (let r = 0; r < 20; r++) for (let k = 0; k < 4; k++) s += `<rect x="${566 + k * 104 - (r % 2) * 50 + (r % 2 && !k ? 50 : 0)}" y="${570 + r * 30}" width="${r % 2 && !k ? 46 : 96}" height="24" fill="${['#C4623A', '#A84A30', '#BC5A3C'][(r + k) % 3]}"/>`;
    s += `<rect x="566" y="1140" width="408" height="1" fill="none"/><rect x="500" y="1200" width="540" height="500" fill="#EFE3CC" ${st(9)}/><rect x="470" y="1140" width="600" height="66" rx="10" fill="#FBF3E2" ${st(9)}/><path d="M 590 1690 V 1390 Q 590 1290 770 1290 Q 950 1290 950 1390 V 1690 Z" fill="#241812" ${st(9)}/><rect x="450" y="1684" width="640" height="42" rx="8" fill="#9A938A" ${st(8)}/>`;
    s += `<rect x="520" y="1050" width="70" height="90" rx="8" fill="#5B8FD6" ${st(6)}/><circle cx="1000" cy="1098" r="42" fill="#fff" ${st(7)}/><path d="M 1000 1098 V 1070 M 1000 1098 L 1020 1106" ${st(6)}/>`;
    return s;
  };

  B.elagueur = () => {   // le jardin de Sarah après la tempête (la branche est dessinée dans scenes.js)
    let s = `<defs>${lg('g1', '#6E8496', '#C6D3CC')}</defs><rect width="1080" height="1920" fill="url(#g1)"/>`;
    [[180, 700, 1], [620, 660, .8], [900, 780, 1]].forEach(([x, y, k]) => { s += nuage(x, y, k).replace('#fff', '#A9B8C2'); });
    s += `<path d="M -20 1500 Q 260 1400 560 1470 T 1100 1440 V 1950 H -20 Z" fill="#7DA765" ${st(6)}/>` + arbreR(60, 1290, 70, '#5C8F4A');
    s += `<rect x="470" y="1360" width="430" height="350" fill="#F6E4C4" ${st(8)}/><rect x="560" y="1440" width="110" height="120" fill="#BFDDEE" ${st(7)}/><path d="M 615 1440 v 120 M 560 1500 h 110" ${st(5)}/><rect x="735" y="1490" width="110" height="220" rx="6" fill="#4E7FA8" ${st(7)}/><circle cx="822" cy="1610" r="8" fill="#F4CF57" ${st(4)}/>`;
    s += `<path d="M 425 1378 L 540 1190 H 830 L 945 1378 Z" fill="#B4553A" ${st(9)}/>`; for (let k = 0; k < 4; k++) s += `<path d="M ${515 - k * 26} ${1232 + k * 40} H ${855 + k * 26}" stroke="#8E3E28" stroke-width="7"/>`;
    s += `<path d="M 960 1760 Q 1000 1500 985 1200 Q 975 900 1000 560 H 1100 V 1780 Z" fill="#7A5230" ${st(9)}/><path d="M 1030 700 Q 1016 1100 1040 1600" fill="none" stroke="#5C3B20" stroke-width="9"/>`;
    return s + `<path d="M -20 1710 H 1100 V 1950 H -20 Z" fill="#8FBB72" ${st(6)}/>`;
  };

  B.deratiseur = () => {   // la cuisine de Théo, la nuit
    let s = `<defs>${lg('d1', '#2B3560', '#46507E')}${lg('d2', '#141B3A', '#3A4A86')}</defs><rect width="1080" height="1920" fill="url(#d1)"/>`;
    s += fenetre(60, 760, 250, 310, 'url(#d2)') + `<circle cx="240" cy="840" r="34" fill="#FFF1C9"/>`;
    for (let y = 1090; y < 1330; y += 80) for (let x = 400; x < 1100; x += 80) s += `<rect x="${x}" y="${y}" width="74" height="74" rx="4" fill="${(x / 80 + y / 80 | 0) % 2 ? '#5A6696' : '#52608E'}" stroke="#39446E" stroke-width="4"/>`;
    for (let i = 0; i < 3; i++) s += `<rect x="${420 + i * 224}" y="690" width="212" height="290" fill="#7C86B4" ${st(7)}/><rect x="${444 + i * 224}" y="714" width="164" height="242" fill="none" stroke="#5E689A" stroke-width="7"/><circle cx="${(i ? 446 : 606) + i * 224}" cy="870" r="9" fill="#C9CFDA" ${st(4)}/>`;
    s += `<rect x="400" y="1322" width="700" height="46" fill="#C2C9DE" ${st(7)}/><rect x="400" y="1368" width="700" height="292" fill="#6A74A4" ${st(7)}/>`;
    for (let i = 0; i < 3; i++) if (i !== 1) s += `<rect x="${424 + i * 224}" y="1392" width="196" height="240" fill="#7C86B4" ${st(6)}/><circle cx="${594 + i * 224}" cy="1510" r="9" fill="#C9CFDA" ${st(4)}/>`;
    s += `<rect x="648" y="1392" width="196" height="240" fill="#10142A" ${st(6)}/>`;
    return s + `<rect x="-20" y="1660" width="1120" height="34" fill="#39446E" ${st(6)}/>` + sol('#5A5478', '#464062', 1694);
  };

  B.storiste = () => {   // la chambre de Léa, le matin (le volet est dessiné dans scenes.js)
    let s = `<defs>${lg('s1', '#A9B6CE', '#8494B4')}${lg('s2', '#8FD0F2', '#FBF0D4')}</defs><rect width="1080" height="1920" fill="url(#s1)"/>`;
    for (let x = 30; x < 1080; x += 100) s += `<path d="M ${x} 600 V 1640" stroke="#9AA8C4" stroke-width="20" opacity=".7"/>`;
    s += `<rect x="500" y="770" width="520" height="590" fill="url(#s2)" ${st(8)}/>` + nuage(860, 1240, .7) + `<path d="M 504 1300 Q 640 1220 800 1290 T 1016 1270 V 1356 H 504 Z" fill="#8FC98A" ${st(5)}/>`;
    s += `<rect x="-20" y="1630" width="1120" height="62" fill="#F4F0E8" ${st(6)}/>` + sol('#A8764A', '#885A34');
    return s + `<rect x="560" y="1560" width="560" height="150" rx="30" fill="#D98A7E" ${st(8)}/><rect x="560" y="1500" width="190" height="100" rx="36" fill="#fff" ${st(7)}/><path d="M 740 1560 H 1110 V 1660 H 700 Q 700 1580 740 1560 Z" fill="#F4CF57" ${st(7)}/>`;
  };

  B.informaticien = () => {   // le bureau de Hugo, la veille de l'examen
    let s = `<defs>${lg('h1', '#4C5E92', '#7E8EC0')}</defs><rect width="1080" height="1920" fill="url(#h1)"/>`;
    for (let i = 0; i < 26; i++) s += `<path d="M ${(i * 197) % 1080} ${640 + (i * 283) % 960} h 34 m -17 -17 v 34" stroke="#8C9CCC" stroke-width="7" opacity=".55"/>`;
    s += `<rect x="-20" y="1630" width="1120" height="62" fill="#E9ECF6" ${st(6)}/>` + sol('#8A6A52', '#6C5040');
    s += `<rect x="60" y="850" width="270" height="24" fill="#B9794A" ${st(6)}/>`; [['#D9523C', 40, 120], ['#F4CF57', 34, 140], ['#4B8F6B', 46, 104], ['#E9ECF6', 34, 130], ['#5B8FD6', 42, 116]].reduce((x, [c, w, h]) => { s += `<rect x="${x}" y="${850 - h}" width="${w}" height="${h}" rx="5" fill="${c}" ${st(5)}/>`; return x + w; }, 74);
    s += `<path d="M 540 1540 V 1850 M 1040 1540 V 1850" stroke="${L}" stroke-width="42"/><path d="M 540 1540 V 1850 M 1040 1540 V 1850" stroke="#9A6440" stroke-width="28"/><rect x="450" y="1490" width="670" height="60" rx="12" fill="#C98A52" ${st(8)}/>`;
    return s + `<rect x="700" y="1408" width="120" height="70" fill="#8E96AA" ${st(7)}/><rect x="650" y="1466" width="220" height="28" rx="12" fill="#A9B1C4" ${st(7)}/><rect x="960" y="1400" width="74" height="92" rx="12" fill="#F4CF57" ${st(7)}/><path d="M 1034 1420 q 34 4 30 30 q -4 22 -30 22" fill="none" ${st(9)}/><path d="M 486 1488 h 130 v -22 h -130 z M 494 1466 h 116 v -20 h -116 z" fill="#E9657F" ${st(5)}/>`;
  };

  B.taxi = () => {   // l'entrée de Julien, la veille au soir
    let s = `<defs>${lg('x1', '#3A3560', '#6E5A8E')}${lg('x2', '#151B40', '#4A4E90')}</defs><rect width="1080" height="1920" fill="url(#x1)"/>`;
    for (let x = 0; x < 1080; x += 90) s += `<rect x="${x}" y="600" width="38" height="1040" fill="#4A4374" opacity=".5"/>`;
    s += `<rect x="470" y="690" width="570" height="430" fill="url(#x2)"/>` + Array.from({ length: 16 }, (_, i) => `<circle cx="${490 + (i * 137) % 530}" cy="${710 + (i * 71) % 260}" r="${3 + i % 3}" fill="#FFF6DC"/>`).join('');
    for (let i = 0; i < 8; i++) { const h = 50 + (i * 53) % 90; s += `<rect x="${474 + i * 71}" y="${1118 - h}" width="68" height="${h}" fill="#0E1230"/><rect x="${490 + i * 71}" y="${1134 - h}" width="12" height="14" fill="#F7C76A"/>`; }
    s += `<rect x="470" y="690" width="570" height="430" fill="none" stroke="#F1E9DA" stroke-width="30"/><path d="M 456 676 H 1054 V 1134 H 456 Z M 486 706 H 1024 V 1104 H 486 Z" fill="none" ${st(6)}/>`;
    s += `<rect x="-20" y="1630" width="1120" height="62" fill="#D8CDE6" ${st(6)}/>` + sol('#7A5640', '#5E402E');
    return s + `<path d="M 560 1500 V 1740 M 860 1500 V 1740" stroke="${L}" stroke-width="38"/><path d="M 560 1500 V 1740 M 860 1500 V 1740" stroke="#9A6440" stroke-width="24"/><rect x="510" y="1456" width="400" height="54" rx="12" fill="#C98A52" ${st(8)}/>`;
  };

  B.depanneur = () => {   // la buanderie de Sophie (la machine est dessinée dans scenes.js)
    let s = `<defs>${lg('k1', '#BFE4E0', '#8EC6C2')}</defs><rect width="1080" height="1920" fill="url(#k1)"/>`;
    for (let y = 1100; y < 1640; y += 108) for (let x = -20; x < 1100; x += 108) s += `<rect x="${x}" y="${y}" width="102" height="102" rx="8" fill="${(x / 108 + y / 108 | 0) % 2 ? '#E4F6F4' : '#D2EEEA'}" stroke="#8FC4C0" stroke-width="4"/>`;
    s += `<rect x="-20" y="1078" width="1120" height="26" fill="#0C7A72" ${st(5)}/><rect x="470" y="880" width="580" height="30" fill="#B9794A" ${st(6)}/>`;
    [['#5B8FD6', 520, 130], ['#F4CF57', 620, 106], ['#E9657F', 710, 120]].forEach(([c, x, h]) => { s += `<rect x="${x}" y="${880 - h}" width="74" height="${h}" rx="14" fill="${c}" ${st(6)}/><rect x="${x + 20}" y="${858 - h}" width="34" height="26" fill="#fff" ${st(5)}/><circle cx="${x + 37}" cy="${880 - h / 2}" r="18" fill="#fff"/>`; });
    s += `<path d="M 850 820 h 170 l -16 58 h -138 z" fill="#F6E4C4" ${st(6)}/><path d="M 862 820 q 20 -50 60 -24 q 30 -40 64 -6 q 24 4 22 30 z" fill="#fff" ${st(6)}/>`;
    return s + `<rect x="-20" y="1630" width="1120" height="62" fill="#fff" ${st(6)}/>` + sol('#A9B8BC', '#8E9EA4');
  };
  B.facadier = () => {   // la maison d'Inès vue de la rue (la crasse est dessinée dans scenes.js)
    let s = `<defs>${lg('f1', '#A9C8DE', '#E6EEF0')}</defs><rect width="1080" height="1920" fill="url(#f1)"/>` + nuage(230, 760, .9) + nuage(420, 640, .6) + arbreR(110, 1180, 130, '#7FB08A');
    s += `<rect x="455" y="880" width="700" height="760" fill="#D9CDB4" ${st(8)}/><path d="M 380 890 L 790 650 L 1200 890 Z" fill="#8E4A34" ${st(9)}/><path d="M 400 880 H 1100 V 912 H 400 Z" fill="#6E3626" ${st(6)}/>`;
    for (const [x, y] of [[520, 990], [850, 990]]) s += `<rect x="${x}" y="${y}" width="150" height="190" fill="#9CC4DA" ${st(7)}/><path d="M ${x + 75} ${y} v 190 M ${x} ${y + 90} h 150" stroke="#F1E9DA" stroke-width="12"/><rect x="${x - 14}" y="${y + 190}" width="178" height="22" fill="#F1E9DA" ${st(5)}/>`;
    s += `<rect x="860" y="1330" width="150" height="306" rx="8" fill="#2E5E72" ${st(8)}/><circle cx="985" cy="1490" r="11" fill="#F4CF57" ${st(4)}/><rect x="520" y="1330" width="200" height="180" fill="#9CC4DA" ${st(7)}/><path d="M 620 1330 v 180" stroke="#F1E9DA" stroke-width="12"/>`;
    return s + `<rect x="-20" y="1636" width="1120" height="320" fill="#B9B4AC"/><path d="M -20 1636 H 1100" ${st(7)}/><path d="M -20 1760 H 1100 M 200 1640 L 130 1920 M 560 1640 L 540 1920 M 900 1640 L 960 1920" stroke="#98928A" stroke-width="6"/>`;
  };
  B.fleuriste = () => {   // la salle à manger de Paul : un vase, une fleur fanée
    let s = `<defs>${lg('r1', '#F0D6C4', '#DDB49C')}</defs><rect width="1080" height="1920" fill="url(#r1)"/>`; for (let x = 0; x < 1080; x += 120) s += `<rect x="${x}" y="560" width="52" height="1080" fill="#E6C2AC" opacity=".7"/>`;
    s += `<rect x="60" y="760" width="230" height="270" fill="#FFFDF6" ${st(8)}/><rect x="84" y="784" width="182" height="222" fill="#BFD8E6" ${st(4)}/><circle cx="142" cy="880" r="32" fill="#EDB892" ${st(5)}/><circle cx="208" cy="874" r="32" fill="#D9A07A" ${st(5)}/><path d="M 98 1004 q 44 -92 88 0 q 28 -92 74 0" fill="#fff" ${st(5)}/>`;
    s += `<rect x="-20" y="1630" width="1120" height="62" fill="#fff" ${st(6)}/>` + sol('#9A6A48', '#7A5034');
    return s + `<path d="M 520 1560 V 1830 M 980 1560 V 1830" stroke="${L}" stroke-width="40"/><path d="M 520 1560 V 1830 M 980 1560 V 1830" stroke="#8A5A36" stroke-width="26"/><rect x="450" y="1520" width="600" height="52" rx="14" fill="#B9794A" ${st(8)}/><path d="M 745 1430 C 750 1370 730 1340 690 1356" fill="none" stroke="${L}" stroke-width="16"/><path d="M 745 1430 C 750 1370 730 1340 690 1356" fill="none" stroke="#7C8A4A" stroke-width="7"/><path d="M 690 1356 m -30 4 q -10 34 14 40 q 22 6 34 -14 q 14 -24 -8 -34 q -26 -10 -40 8 z" fill="#B98A6E" ${st(6)}/><path d="M 712 1420 H 778 Q 772 1452 790 1480 Q 800 1520 768 1522 H 722 Q 690 1520 700 1480 Q 718 1452 712 1420 Z" fill="#9ED0E4" ${st(8)}/>`;
  };
  B.plaquiste = () => {   // les combles de Camille : charpente nue, cartons, poussière
    let s = `<defs>${lg('p1', '#C49A6C', '#8E6844')}</defs><rect width="1080" height="1920" fill="url(#p1)"/>`;
    for (let i = 0; i < 9; i++) s += `<path d="M 540 420 L ${-460 + i * 250} 1640" stroke="#A67C50" stroke-width="7"/>`;
    s += `<path d="M 540 460 L -120 1420 M 540 460 L 1200 1420" stroke="${L}" stroke-width="66"/><path d="M 540 460 L -120 1420 M 540 460 L 1200 1420" stroke="#7A5230" stroke-width="50"/><path d="M -20 1300 H 1100" stroke="${L}" stroke-width="54"/><path d="M -20 1300 H 1100" stroke="#8A6038" stroke-width="40"/><path d="M 540 470 V 640" stroke="${L}" stroke-width="7"/><circle cx="540" cy="664" r="28" fill="#FFF0B0" ${st(6)}/>`;
    s += `<rect x="-20" y="1630" width="1120" height="330" fill="#A9805A"/><path d="M -20 1630 H 1100" ${st(7)}/>`; for (let k = 0; k < 4; k++) s += `<path d="M -20 ${1690 + k * 66} H 1100" stroke="#86603E" stroke-width="6"/>`;
    return s + `<rect x="800" y="1500" width="230" height="190" fill="#C99A5E" ${st(8)}/><path d="M 800 1500 l 40 -34 h 230 l -40 34 M 1030 1690 l 40 -34 V 1466" fill="#B08048" ${st(7)}/><rect x="520" y="1560" width="210" height="140" fill="#D2A66C" ${st(8)}/><path d="M 620 1560 v 140" stroke="#E8D2A4" stroke-width="26"/>`;
  };
  B.tatoueur = () => {   // la chambre de Lucas, ses affiches et sa guitare
    let s = `<defs>${lg('t1', '#7C86B4', '#A9AFD2')}</defs><rect width="1080" height="1920" fill="url(#t1)"/>`; for (let i = 0; i < 40; i++) s += `<circle cx="${(i * 211) % 1080}" cy="${600 + (i * 149) % 1020}" r="9" fill="#8E98C6"/>`;
    s += `<rect x="70" y="720" width="220" height="280" fill="#22222E" ${st(7)}/><path d="M 180 760 l 22 60 64 2 -50 40 18 62 -54 -36 -54 36 18 -62 -50 -40 64 -2 z" fill="#F4CF57" ${st(5)}/><rect x="110" y="950" width="140" height="20" fill="#E9657F"/>`;
    s += `<rect x="-20" y="1630" width="1120" height="62" fill="#E9ECF6" ${st(6)}/>` + sol('#8A5E48', '#6A4634');
    return s + `<g transform="translate(985 1500) rotate(9)"><rect x="-15" y="-330" width="30" height="280" fill="#6A4026" ${st(6)}/><rect x="-26" y="-390" width="52" height="66" rx="8" fill="#3A2418" ${st(6)}/><path d="M 0 -80 C 60 -84 66 -24 50 0 C 96 40 90 150 0 152 C -90 150 -96 40 -50 0 C -66 -24 -60 -84 0 -80 Z" fill="#D98A3A" ${st(8)}/><circle cy="40" r="30" fill="#3A2418" ${st(5)}/></g><ellipse cx="640" cy="1790" rx="420" ry="70" fill="#5B6FC0" ${st(7)}/><ellipse cx="640" cy="1790" rx="350" ry="50" fill="none" stroke="#8C9CE0" stroke-width="8"/>`;
  };
  B.autoecole = () => {   // l'arrêt de bus de Yanis, sous la pluie (le bus est dessiné dans scenes.js)
    let s = `<defs>${lg('q1', '#6C7C98', '#B4C0D0')}</defs><rect width="1080" height="1920" fill="url(#q1)"/>`; for (let i = 0; i < 7; i++) { const h = 480 + (i * 137) % 260; s += `<rect x="${i * 170 - 40}" y="${1500 - h}" width="164" height="${h}" fill="${['#8494B0', '#76869F', '#93A2BC'][i % 3]}" ${st(6)}/>`; for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) s += `<rect x="${i * 170 - 14 + k * 64}" y="${1536 - h + r * 96}" width="42" height="56" fill="${(i + r + k) % 3 ? '#5E6E88' : '#FFE29A'}"/>`; }
    s += `<rect x="-20" y="1500" width="1120" height="130" fill="#A9A9B0" ${st(7)}/><rect x="-20" y="1630" width="1120" height="330" fill="#4E5464" ${st(7)}/><path d="M 40 1800 h 180 M 400 1800 h 180 M 760 1800 h 180" stroke="#F6F0E0" stroke-width="20"/><ellipse cx="560" cy="1740" rx="240" ry="34" fill="#8FB4CC" ${st(5)}/>`;
    return s + `<path d="M 60 1000 V 1640" stroke="${L}" stroke-width="30"/><path d="M 60 1000 V 1640" stroke="#C9CFDA" stroke-width="16"/><rect x="-10" y="860" width="140" height="150" rx="16" fill="#1766B0" ${st(8)}/><text x="60" y="958" font-family="sans-serif" font-weight="800" font-size="50" fill="#fff" text-anchor="middle">BUS</text>`;
  };
  B.pisciniste = () => {   // le jardin de Nadia, en plein soleil
    let s = `<defs>${lg('n1', '#8FD0F2', '#E4F4F6')}</defs><rect width="1080" height="1920" fill="url(#n1)"/><circle cx="170" cy="740" r="96" fill="#FFE27A" ${st(7)}/>`; for (let i = 0; i < 12; i++) s += `<path d="M ${170 + Math.cos(i * .5236) * 124} ${740 + Math.sin(i * .5236) * 124} L ${170 + Math.cos(i * .5236) * 168} ${740 + Math.sin(i * .5236) * 168}" stroke="#FFE27A" stroke-width="16" stroke-linecap="round"/>`;
    s += arbreR(1010, 1210, 120, '#6FAE6A') + arbreR(80, 1250, 100, '#7FBE74'); for (let x = -10; x < 1090; x += 74) s += `<path d="M ${x} 1640 V 1400 l 34 -34 l 34 34 V 1640 Z" fill="#F3E3C4" ${st(6)}/>`;
    s += `<path d="M -20 1460 H 1100 M -20 1580 H 1100" stroke="#D8C29A" stroke-width="16"/><rect x="-20" y="1630" width="1120" height="330" fill="#8CC772" ${st(7)}/>`; for (let i = 0; i < 26; i++) s += `<path d="M ${(i * 157) % 1080} ${1690 + (i * 61) % 210} l 8 -26 l 8 26 l 10 -20" fill="none" stroke="#6CA855" stroke-width="6"/>`;
    return s;
  };
  B.couturier = () => {   // la chambre de Julie (le mannequin et sa robe sont dessinés dans scenes.js)
    let s = `<defs>${lg('j1', '#D6C4E8', '#F0DCEA')}</defs><rect width="1080" height="1920" fill="url(#j1)"/>`; for (let i = 0; i < 30; i++) s += `<path d="M ${(i * 193) % 1080} ${600 + (i * 167) % 1000} q 12 -20 24 0 q -4 18 -24 26 q -20 -8 -24 -26 q 12 -20 24 0" fill="#C4ACDC" opacity=".6"/>`;
    s += `<ellipse cx="150" cy="960" rx="120" ry="210" fill="#D8EEF6" ${st(9)}/><ellipse cx="150" cy="960" rx="120" ry="210" fill="none" stroke="#F4CF57" stroke-width="12"/><path d="M 90 1040 L 190 860 M 130 1080 L 220 920" stroke="#fff" stroke-width="12" opacity=".8"/>`;
    s += `<rect x="-20" y="1630" width="1120" height="62" fill="#fff" ${st(6)}/>` + sol('#B48464', '#946A4C');
    return s + `<ellipse cx="745" cy="1790" rx="330" ry="80" fill="#F6D8E4" ${st(7)}/><ellipse cx="745" cy="1790" rx="270" ry="58" fill="none" stroke="#E0A8C0" stroke-width="8"/>`;
  };
  window.BG_METIERS = B;
})();
