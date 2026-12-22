// Kitchen set — night / morning. Canvas space 1080x1920 (drawn with margins for camera moves).
(function () {
  const PAL = {
    night: {
      wall: '#25334F', wallLo: '#1C2840', sky1: '#141C33', sky2: '#2C3A63', bld: '#3A4770', bldSh: '#2C375A', roof: '#25304E', lit: '#F7C76A',
      frame: '#C9C4B6', cab: '#355264', cabSh: '#2A4252', cabLt: '#43657A', knob: '#C9A04A',
      tile: '#4A6079', grout: '#3A4C63', counter: '#7E5A3E', counterLt: '#9A7050', floor: '#3E3445', floorLn: '#30283A',
      jar: '#8FB2C9', plant: '#3E6E5A', pot: '#A2593B', curtain: '#5C6F8F', curtainSt: '#B9C4D6', interior: '#0E1220', pipe: '#B9C3CF',
      micro: '#2B3040', microFace: '#151A26', display: '#7CF2B8', moon: '#FFF1C9'
    },
    morning: {
      wall: '#F3DEC2', wallLo: '#EACFAD', sky1: '#BFE0F2', sky2: '#F6E6CF', bld: '#E9D2B4', bldSh: '#D2B794', roof: '#8C98AC', lit: '#FFF4DD',
      frame: '#FFFDF6', cab: '#8FAE96', cabSh: '#789A82', cabLt: '#A6C4AC', knob: '#C9A04A',
      tile: '#F7F1E6', grout: '#DCD2C2', counter: '#C88E5A', counterLt: '#DDA572', floor: '#C79466', floorLn: '#AE7C51',
      jar: '#CFE3EE', plant: '#5E9A6E', pot: '#C46A45', curtain: '#F1E6D2', curtainSt: '#D98A7E', interior: '#3A2A22', pipe: '#D6DCE3',
      micro: '#E6E1D8', microFace: '#2A2E3A', display: '#7CF2B8', moon: '#FFF1C9'
    }
  };
  const L = '#2A1810';

  function buildings(P, x0, y0, w, h, mode) {
    let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="url(#sky_${mode})"/>`;
    if (mode === 'night') s += `<circle cx="${x0 + w * 0.72}" cy="${y0 + 110}" r="46" fill="${P.moon}" opacity=".95"/><circle cx="${x0 + w * 0.72}" cy="${y0 + 110}" r="110" fill="${P.moon}" opacity=".08"/>`;
    else s += `<circle cx="${x0 + w * 0.75}" cy="${y0 + 120}" r="120" fill="#FFF6D6" opacity=".55"/>`;
    // far buildings
    const far = [[0, 250, 150], [140, 200, 130], [260, 270, 140], [380, 220, 120]];
    far.forEach(([bx, by, bw]) => {
      s += `<rect x="${x0 + bx}" y="${y0 + by}" width="${bw}" height="${h}" fill="${P.bldSh}" opacity=".8"/>`;
      s += `<path d="M ${x0 + bx - 6} ${y0 + by} L ${x0 + bx + bw / 2} ${y0 + by - 40} L ${x0 + bx + bw + 6} ${y0 + by} Z" fill="${P.roof}" opacity=".8"/>`;
    });
    // near Haussmann facade
    const fx = x0 + 30, fy = y0 + 300;
    s += `<rect x="${fx}" y="${fy}" width="${w - 60}" height="${h}" fill="${P.bld}"/>`;
    s += `<path d="M ${fx - 10} ${fy} L ${fx + 30} ${fy - 70} L ${fx + w - 90} ${fy - 70} L ${fx + w - 50} ${fy} Z" fill="${P.roof}"/>`;
    for (let i = 0; i < 3; i++) s += `<rect x="${fx + 60 + i * 110}" y="${fy - 60}" width="34" height="40" rx="4" fill="${P.bldSh}"/>`;
    s += `<rect x="${fx + 40}" y="${fy - 110}" width="22" height="50" fill="${P.bldSh}"/><rect x="${fx + 280}" y="${fy - 120}" width="26" height="60" fill="${P.bldSh}"/>`;
    let k = 0;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const wx = fx + 24 + c * 88, wy = fy + 30 + r * 96;
      const on = mode === 'night' ? ((r * 7 + c * 3 + k++) % 5 < 2) : false;
      s += `<rect x="${wx}" y="${wy}" width="46" height="66" rx="3" fill="${on ? P.lit : P.bldSh}" ${on ? 'class="litwin"' : ''}/>`;
      s += `<rect x="${wx - 6}" y="${wy + 60}" width="58" height="8" fill="${P.roof}"/>`;
      s += `<path d="M ${wx - 6} ${wy + 60} v -12 M ${wx + 6} ${wy + 60} v -12 M ${wx + 18} ${wy + 60} v -12 M ${wx + 30} ${wy + 60} v -12 M ${wx + 42} ${wy + 60} v -12" stroke="${P.roof}" stroke-width="2.5"/>`;
    }
    return s;
  }

  function jar(x, y, w, h, P, fill) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${P.jar}" opacity=".55" stroke="${L}" stroke-width="5"/>
      <rect x="${x + 6}" y="${y + h * 0.35}" width="${w - 12}" height="${h * 0.6}" rx="6" fill="${fill}"/>
      <rect x="${x - 3}" y="${y - 12}" width="${w + 6}" height="16" rx="4" fill="#B98A55" stroke="${L}" stroke-width="5"/>`;
  }

  // layer: 'far' (wall/window/cabinets), 'mid' (counter, cabinets, floor)
  window.KitchenBG = function (mode = 'night', opts = {}) {
    const P = PAL[mode];
    let s = `<defs>
      <linearGradient id="sky_${mode}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky1}"/><stop offset="1" stop-color="${P.sky2}"/></linearGradient>
      <linearGradient id="wall_${mode}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.wall}"/><stop offset="1" stop-color="${P.wallLo}"/></linearGradient>
      <clipPath id="win_${mode}"><rect x="96" y="176" width="420" height="590"/></clipPath>
    </defs>`;
    // wall
    s += `<rect x="-200" y="-200" width="1480" height="1460" fill="url(#wall_${mode})"/>`;
    // window
    s += `<g clip-path="url(#win_${mode})">${buildings(P, 96, 176, 420, 590, mode)}</g>`;
    s += `<rect x="80" y="160" width="452" height="622" rx="8" fill="none" stroke="${P.frame}" stroke-width="30"/>
      <rect x="80" y="160" width="452" height="622" rx="8" fill="none" stroke="${L}" stroke-width="5"/>
      <rect x="96" y="176" width="420" height="590" fill="none" stroke="${L}" stroke-width="5"/>
      <path d="M 306 176 V 766 M 96 470 H 516" stroke="${P.frame}" stroke-width="16"/><path d="M 306 176 V 766 M 96 470 H 516" stroke="${L}" stroke-width="3" opacity=".5"/>
      <rect x="60" y="770" width="492" height="34" rx="6" fill="${P.frame}" stroke="${L}" stroke-width="5"/>`;
    // café curtain (lower half)
    let st = '';
    for (let x = 100; x < 520; x += 42) st += `<rect x="${x}" y="560" width="20" height="210" fill="${P.curtainSt}" opacity=".55"/>`;
    s += `<g class="curtain"><path d="M 92 556 L 520 556 L 520 770 Q 470 760 420 772 Q 360 760 306 772 Q 250 760 196 772 Q 140 760 92 770 Z" fill="${P.curtain}" opacity=".92"/>${st}
      <path d="M 92 556 L 520 556" stroke="${P.knob}" stroke-width="8"/></g>`;
    // upper cabinets
    s += `<g><rect x="600" y="150" width="440" height="380" rx="10" fill="${P.cab}" stroke="${L}" stroke-width="6"/>
      <rect x="622" y="172" width="186" height="336" rx="8" fill="${P.cabLt}" stroke="${L}" stroke-width="4"/>
      <rect x="832" y="172" width="186" height="336" rx="8" fill="${P.cabLt}" stroke="${L}" stroke-width="4"/>
      <rect x="784" y="420" width="12" height="54" rx="6" fill="${P.knob}" stroke="${L}" stroke-width="3"/><rect x="844" y="420" width="12" height="54" rx="6" fill="${P.knob}" stroke="${L}" stroke-width="3"/>
      <rect x="600" y="500" width="440" height="30" fill="${P.cabSh}" opacity=".6"/></g>`;
    // shelf with jars + plant
    s += `<rect x="600" y="680" width="430" height="20" rx="4" fill="${P.counterLt}" stroke="${L}" stroke-width="5"/>
      ${opts.chaudiere ? '' : jar(624, 600, 62, 80, P, '#E0A955') + jar(700, 580, 70, 100, P, '#C76A48')}${jar(786, 620, 52, 60, P, '#F1E3C2')}
      <g class="plant"><path d="M 948 600 Q 920 560 900 540 M 960 600 Q 960 540 968 520 M 972 600 Q 1000 560 1024 552 M 952 610 Q 900 650 896 720 M 968 612 Q 1000 680 990 760" fill="none" stroke="${P.plant}" stroke-width="14" stroke-linecap="round"/>
      ${[[900, 540], [968, 518], [1024, 552], [896, 720], [990, 760], [920, 660], [1000, 690]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="20" ry="12" fill="${P.plant}" stroke="${L}" stroke-width="4" transform="rotate(-30 ${x} ${y})"/>`).join('')}</g>
      <path d="M 924 600 L 1000 600 L 990 680 L 934 680 Z" fill="${P.pot}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`;
    // backsplash tiles
    let tiles = '';
    for (let r = 0; r < 7; r++) for (let c = -1; c < 13; c++) {
      const tx = c * 92 + (r % 2 ? 46 : 0), ty = 820 + r * 40;
      tiles += `<rect x="${tx}" y="${ty}" width="88" height="36" rx="4" fill="${P.tile}" stroke="${P.grout}" stroke-width="4"/>`;
    }
    s += `<g>${tiles}</g><rect x="-200" y="812" width="1480" height="8" fill="${P.grout}"/>`;
    // faucet
    s += `<path d="M 700 1080 L 700 950 Q 700 900 750 900 Q 800 900 800 950 L 800 970" fill="none" stroke="${L}" stroke-width="${20 + 10}" stroke-linecap="round"/>
      <path d="M 700 1080 L 700 950 Q 700 900 750 900 Q 800 900 800 950 L 800 970" fill="none" stroke="${P.knob}" stroke-width="20" stroke-linecap="round"/>
      <rect x="676" y="1050" width="48" height="24" rx="6" fill="${P.knob}" stroke="${L}" stroke-width="5"/>`;
    // ép. 12 : prise murale sur la crédence (panne de courant)
    if (opts.prise) s += `<g><rect x="558" y="908" width="84" height="84" rx="14" fill="#E9E4DA" stroke="${L}" stroke-width="5"/>
      <circle cx="600" cy="950" r="26" fill="#D6D0C4" stroke="${L}" stroke-width="4"/><circle cx="590" cy="950" r="5" fill="${L}"/><circle cx="610" cy="950" r="5" fill="${L}"/>
      <path d="M 614 966 Q 628 983 622 1000" fill="none" stroke="#2B2B2B" stroke-width="5" opacity=".6"/><ellipse cx="618" cy="933" rx="16" ry="9" fill="#2B2420" opacity=".55"/></g>`;
    // ép. 13 : chaudière murale (tuyaux, façade, écran) ; l'écran et le voyant sont animés dans bd_panels.js
    if (opts.chaudiere) s += `<g>
      ${[620, 650, 690, 720].map((x) => `<path d="M ${x} 800 V 1062" stroke="${L}" stroke-width="16" stroke-linecap="round"/><path d="M ${x} 800 V 1062" stroke="#B8BDC4" stroke-width="9" stroke-linecap="round"/>`).join('')}
      <rect x="594" y="546" width="152" height="262" rx="18" fill="#F2F0EA" stroke="${L}" stroke-width="6"/>
      <rect x="594" y="760" width="152" height="48" rx="0" fill="#D9D6CE"/><rect x="594" y="546" width="152" height="262" rx="18" fill="none" stroke="${L}" stroke-width="6"/>
      <path d="M 594 760 H 746" stroke="${L}" stroke-width="4"/>
      <rect x="626" y="672" width="88" height="56" rx="8" fill="#10161C" stroke="${L}" stroke-width="4"/>
      <circle cx="636" cy="784" r="9" fill="#9AA0A8" stroke="${L}" stroke-width="3"/><circle cx="670" cy="784" r="9" fill="#9AA0A8" stroke="${L}" stroke-width="3"/><circle cx="704" cy="784" r="9" fill="#9AA0A8" stroke="${L}" stroke-width="3"/>
      <text x="670" y="610" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="20" fill="#8A8F96">THERMO</text>
      <rect x="610" y="566" width="18" height="160" rx="6" fill="#FFFFFF" opacity=".5"/></g>`;
    // microwave
    s += `<g><rect x="850" y="910" width="210" height="150" rx="14" fill="${P.micro}" stroke="${L}" stroke-width="6"/>
      <rect x="866" y="928" width="130" height="114" rx="8" fill="${P.microFace}" stroke="${L}" stroke-width="4"/>
      <rect x="1006" y="930" width="40" height="26" rx="4" fill="#0C1A14" stroke="${L}" stroke-width="3"/>
      <text x="1026" y="950" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="17" fill="${opts.prise ? '#5A2A2A' : P.display}" class="clock">${opts.clock || (mode === 'night' ? '22:00' : '08:00')}</text>
      ${[0, 1, 2].map((i) => `<circle cx="1026" cy="${980 + i * 24}" r="7" fill="${P.cabSh}" stroke="${L}" stroke-width="3"/>`).join('')}</g>`;
    // fruit bowl
    s += `<path d="M 160 1060 Q 160 1010 230 1010 Q 300 1010 300 1060 Z" fill="${P.cabLt}" stroke="${L}" stroke-width="5"/>
      <circle cx="200" cy="1000" r="26" fill="#E0703E" stroke="${L}" stroke-width="5"/><circle cx="246" cy="994" r="24" fill="#9BC25A" stroke="${L}" stroke-width="5"/><circle cx="226" cy="970" r="22" fill="#E2B84A" stroke="${L}" stroke-width="5"/>`;
    return s;
  };

  window.KitchenMid = function (mode = 'night', o = {}) {
    const P = PAL[mode];
    let s = '';
    // counter
    s += `<rect x="-200" y="1060" width="1480" height="44" fill="${P.counter}" stroke="${L}" stroke-width="6"/>
      <rect x="-200" y="1060" width="1480" height="12" fill="${P.counterLt}"/>
      <path d="M 560 1062 L 860 1062" stroke="${L}" stroke-width="6"/>`;
    // lower cabinets
    s += `<rect x="-200" y="1104" width="1480" height="420" fill="${P.cabSh}"/>`;
    const door = (x, w) => `<rect x="${x}" y="1124" width="${w}" height="360" rx="10" fill="${P.cab}" stroke="${L}" stroke-width="5"/>
      <rect x="${x + 18}" y="1142" width="${w - 36}" height="324" rx="8" fill="${P.cabLt}" opacity=".55" stroke="${L}" stroke-width="3"/>`;
    s += door(-60, 200) + door(160, 190) + door(370, 170) + door(880, 190) + door(1090, 200);
    s += [[330, 1170], [520, 1170], [900, 1170]].map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="60" rx="6" fill="${P.knob}" stroke="${L}" stroke-width="3"/>`).join('');
    // ép. 12 : placard fermé (pas de siphon) quand o.ferme
    if (o.ferme) s += door(560, 300) + `<rect x="840" y="1170" width="12" height="60" rx="6" fill="${P.knob}" stroke="${L}" stroke-width="3"/>`;
    else s += `<rect x="560" y="1124" width="300" height="360" fill="${P.interior}" stroke="${L}" stroke-width="6"/>
      <rect x="560" y="1124" width="300" height="70" fill="#000" opacity=".35"/>
      <path d="M 690 1124 L 690 1250 Q 690 1340 740 1340 Q 790 1340 790 1270 L 790 1250 L 840 1250" fill="none" stroke="${L}" stroke-width="44" stroke-linecap="round"/>
      <path d="M 690 1124 L 690 1250 Q 690 1340 740 1340 Q 790 1340 790 1270 L 790 1250 L 840 1250" fill="none" stroke="${P.pipe}" stroke-width="32" stroke-linecap="round"/>
      <path d="M 682 1140 L 682 1250 Q 684 1328 730 1334" fill="none" stroke="#fff" stroke-width="7" opacity=".5" stroke-linecap="round"/>
      <rect x="676" y="1262" width="30" height="18" rx="4" fill="${P.knob}" stroke="${L}" stroke-width="4"/>
      <path d="M 600 1420 L 640 1420 L 634 1478 L 606 1478 Z" fill="#C24B3A" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 860 1124 L 940 1104 L 940 1504 L 860 1484 Z" fill="${P.cab}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="872" y="1270" width="10" height="56" rx="5" fill="${P.knob}" stroke="${L}" stroke-width="3"/>`;
    // plinth + floor
    s += `<rect x="-200" y="1484" width="1480" height="40" fill="${P.cabSh}" stroke="${L}" stroke-width="5"/>`;
    s += `<rect x="-200" y="1524" width="1480" height="600" fill="${P.floor}"/>`;
    for (let i = 0; i < 14; i++) {
      const y = 1524 + i * i * 4.2 + i * 18;
      s += `<path d="M -200 ${y} L 1280 ${y}" stroke="${P.floorLn}" stroke-width="${3 + i * 0.4}"/>`;
      for (let j = -3; j < 12; j++) { const x = j * 150 + (i % 2) * 75; s += `<path d="M ${x} ${y} L ${x + (x - 540) * 0.05} ${1524 + (i + 1) * (i + 1) * 4.2 + (i + 1) * 18}" stroke="${P.floorLn}" stroke-width="3"/>`; }
    }
    // puddle
    s += `<ellipse cx="730" cy="1560" rx="${170 * (o.puddle ?? 1)}" ry="${26 * (o.puddle ?? 1)}" fill="${mode === 'night' ? '#6F9BD1' : '#A9D2EE'}" opacity=".55"/>
      <ellipse cx="700" cy="1554" rx="${70 * (o.puddle ?? 1)}" ry="${8 * (o.puddle ?? 1)}" fill="#fff" opacity=".35"/>`;
    return s;
  };
  window.KitchenBG.PAL = PAL;
})();
