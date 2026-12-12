// Living room (night) and Paris street (morning) sets.
(function () {
  const L = '#2A1810';
  // ---------------- LIVING ROOM — night ----------------
  window.LivingBG = function () {
    let s = `<defs>
      <linearGradient id="lw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26355A"/><stop offset="1" stop-color="#1B2644"/></linearGradient>
      <linearGradient id="lsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121A32"/><stop offset="1" stop-color="#2D3B66"/></linearGradient>
      <clipPath id="lwin"><rect x="110" y="230" width="380" height="520"/></clipPath>
    </defs>`;
    s += `<rect x="-200" y="-200" width="1480" height="2400" fill="url(#lw)"/>`;
    // wallpaper subtle stripes
    for (let x = -200; x < 1300; x += 60) s += `<rect x="${x}" y="-200" width="26" height="1500" fill="#2A3A61" opacity=".45"/>`;
    // window
    s += `<g clip-path="url(#lwin)"><rect x="110" y="230" width="380" height="520" fill="url(#lsky)"/>
      <circle cx="400" cy="320" r="36" fill="#FFF1C9"/><circle cx="400" cy="320" r="90" fill="#FFF1C9" opacity=".08"/>
      <rect x="120" y="470" width="360" height="300" fill="#34426C"/><path d="M 110 470 L 150 420 L 450 420 L 490 470 Z" fill="#26304F"/>
      ${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${140 + c * 86}" y="${500 + r * 86}" width="42" height="56" rx="3" fill="${(r + c) % 3 === 0 ? '#F7C76A' : '#2A3557'}"/>`).join('')).join('')}</g>
      <rect x="96" y="216" width="408" height="548" rx="8" fill="none" stroke="#C9C4B6" stroke-width="26"/><rect x="96" y="216" width="408" height="548" rx="8" fill="none" stroke="${L}" stroke-width="5"/>
      <path d="M 300 230 V 750 M 110 480 H 490" stroke="#C9C4B6" stroke-width="14"/>
      <path d="M 70 200 Q 60 480 96 790 L 40 790 Q 20 480 30 200 Z" fill="#7C3B4A" stroke="${L}" stroke-width="5"/><path d="M 530 200 Q 540 480 504 790 L 560 790 Q 580 480 570 200 Z" fill="#7C3B4A" stroke="${L}" stroke-width="5"/>
      <rect x="10" y="186" width="580" height="18" rx="9" fill="#C9A04A" stroke="${L}" stroke-width="4"/>`;
    // picture frame + clock
    s += `<rect x="640" y="300" width="170" height="210" rx="8" fill="#C9A04A" stroke="${L}" stroke-width="5"/><rect x="660" y="320" width="130" height="170" fill="#7FA3C9"/><path d="M 660 460 L 710 400 L 750 440 L 790 390 L 790 490 L 660 490 Z" fill="#4E7A5E"/><circle cx="755" cy="360" r="16" fill="#FFE7A0"/>
      <circle cx="900" cy="290" r="62" fill="#F3EBDD" stroke="${L}" stroke-width="6"/><path d="M 900 290 L 900 250 M 900 290 L 930 300" stroke="${L}" stroke-width="6" stroke-linecap="round"/>`;
    // floor lamp
    s += `<path d="M 960 1500 L 960 720" stroke="${L}" stroke-width="14"/><path d="M 960 1500 L 960 720" stroke="#C9A04A" stroke-width="7"/>
      <path d="M 890 720 L 1030 720 L 1000 600 L 920 600 Z" fill="#F6D78E" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="960" cy="1500" rx="60" ry="14" fill="#C9A04A" stroke="${L}" stroke-width="5"/>`;
    // plant
    s += `<path d="M 60 1500 L 150 1500 L 140 1380 L 70 1380 Z" fill="#B4563A" stroke="${L}" stroke-width="5"/>
      ${[[90, 1330], [120, 1290], [70, 1270], [130, 1240], [100, 1210]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="40" ry="18" fill="#4E8A62" stroke="${L}" stroke-width="4" transform="rotate(${i * 37 - 60} ${x} ${y})"/>`).join('')}`;
    // floor + rug
    s += `<rect x="-200" y="1500" width="1480" height="700" fill="#3A2C3C"/><path d="M -200 1500 H 1280" stroke="${L}" stroke-width="6"/>
      <ellipse cx="540" cy="1720" rx="560" ry="130" fill="#6E3A44" stroke="${L}" stroke-width="5"/><ellipse cx="540" cy="1720" rx="480" ry="100" fill="none" stroke="#C9A04A" stroke-width="5" stroke-dasharray="16 12"/>`;
    return s;
  };
  // sofa (mid layer, behind the seated character)
  window.Sofa = function () {
    const c = '#C99A45', sh = '#A97B2E', lt = '#E2B65E';
    return `<g stroke="${L}" stroke-width="6" stroke-linejoin="round" transform="translate(0 110)">
      <path d="M 150 1080 Q 150 990 240 990 L 840 990 Q 930 990 930 1080 L 930 1300 L 150 1300 Z" fill="${c}"/>
      <path d="M 200 1050 Q 200 1010 250 1010 L 530 1010 Q 560 1010 560 1050 L 560 1290 L 200 1290 Z" fill="${lt}" opacity=".55" stroke-width="4"/>
      <path d="M 520 1050 Q 520 1010 570 1010 L 830 1010 Q 880 1010 880 1050 L 880 1290 L 520 1290 Z" fill="${lt}" opacity=".55" stroke-width="4"/>
      <rect x="160" y="1270" width="760" height="110" rx="26" fill="${lt}"/>
      <rect x="160" y="1360" width="760" height="140" rx="20" fill="${sh}"/>
      <path d="M 70 1160 Q 70 1110 130 1110 L 200 1110 Q 250 1110 250 1160 L 250 1500 L 70 1500 Z" fill="${c}"/>
      <path d="M 830 1160 Q 830 1110 880 1110 L 950 1110 Q 1010 1110 1010 1160 L 1010 1500 L 830 1500 Z" fill="${c}"/>
      <rect x="100" y="1490" width="22" height="40" fill="#5A3A20"/><rect x="960" y="1490" width="22" height="40" fill="#5A3A20"/>
      <rect x="720" y="1150" width="150" height="130" rx="30" fill="#5E86B8" transform="rotate(12 795 1215)"/></g>`;
  };

  // ---------------- PARIS STREET — morning ----------------
  window.StreetBG = function () {
    let s = `<defs><linearGradient id="ssky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD0EE"/><stop offset="1" stop-color="#F7E8CF"/></linearGradient></defs>`;
    s += `<rect x="-200" y="-200" width="1480" height="2400" fill="url(#ssky)"/>`;
    s += `<circle cx="880" cy="150" r="140" fill="#FFF6D6" opacity=".6"/>`;
    // Haussmann facade
    s += `<rect x="-200" y="160" width="1480" height="1300" fill="#F1DDBA"/>`;
    s += `<path d="M -200 160 L -160 40 L 1240 40 L 1280 160 Z" fill="#7E8CA6" stroke="${L}" stroke-width="6"/>`;
    for (let i = 0; i < 6; i++) s += `<path d="M ${-120 + i * 240} 160 v -70 q 40 -40 80 0 v 70" fill="#6A7894" stroke="${L}" stroke-width="5"/><rect x="${-104 + i * 240}" y="100" width="48" height="56" rx="20" fill="#3B4560"/>`;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      const x = -140 + c * 240, y = 230 + r * 300;
      s += `<rect x="${x}" y="${y}" width="120" height="200" rx="6" fill="#4E5D7E" stroke="${L}" stroke-width="5"/><path d="M ${x + 60} ${y} v 200 M ${x} ${y + 80} h 120" stroke="#E8D8BC" stroke-width="7"/>`;
      s += `<rect x="${x - 16}" y="${y + 180}" width="152" height="40" fill="none" stroke="${L}" stroke-width="5"/>`;
      for (let k = 0; k < 7; k++) s += `<path d="M ${x - 10 + k * 22} ${y + 182} v 36" stroke="${L}" stroke-width="3.5"/>`;
      s += `<path d="M ${x - 24} ${y - 16} h 168" stroke="#D9C29C" stroke-width="12"/>`;
    }
    s += `<path d="M -200 1140 H 1280" stroke="#D9C29C" stroke-width="22"/>`;
    // shopfronts
    s += `<rect x="-200" y="1160" width="1480" height="300" fill="#3D5A4A"/>`;
    s += `<rect x="40" y="1200" width="440" height="260" fill="#CFE3EE" stroke="${L}" stroke-width="6"/><rect x="600" y="1200" width="440" height="260" fill="#CFE3EE" stroke="${L}" stroke-width="6"/>`;
    // awnings
    const aw = (x) => { let a = `<path d="M ${x} 1170 L ${x + 460} 1170 L ${x + 500} 1270 L ${x - 40} 1270 Z" fill="#FFF8EC" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>`; for (let k = 0; k < 10; k++) a += `<path d="M ${x + k * 46} 1170 L ${x + 23 + k * 46} 1170 L ${x + 25 + k * 54 - 20} 1270 L ${x + k * 54 - 20} 1270 Z" fill="#E35D4F"/>`; return a + `<path d="M ${x - 40} 1270 ${Array.from({ length: 11 }, (_, k) => `q 25 26 54 0`).join(' ')}" fill="#FFF8EC" stroke="${L}" stroke-width="5"/>`; };
    s += aw(30) + aw(590);
    s += `<rect x="120" y="1110" width="280" height="54" rx="8" fill="#22304F" stroke="${L}" stroke-width="5"/><text x="260" y="1148" text-anchor="middle" font-family="Fraunces" font-weight="800" font-size="34" fill="#F5C451">Boulangerie</text>`;
    s += `<rect x="680" y="1110" width="280" height="54" rx="8" fill="#22304F" stroke="${L}" stroke-width="5"/><text x="820" y="1148" text-anchor="middle" font-family="Fraunces" font-weight="800" font-size="34" fill="#F5C451">Café</text>`;
    // pavement
    s += `<rect x="-200" y="1460" width="1480" height="800" fill="#B9AE9E"/><path d="M -200 1460 H 1280" stroke="${L}" stroke-width="6"/>`;
    for (let i = 0; i < 9; i++) { const y = 1480 + i * i * 6 + i * 30; s += `<path d="M -200 ${y} H 1280" stroke="#A69A88" stroke-width="3"/>`; }
    // tree + lamppost
    s += `<rect x="960" y="900" width="34" height="560" fill="#6A4A30" stroke="${L}" stroke-width="5"/>
      ${[[980, 820, 150], [900, 900, 110], [1060, 900, 110], [980, 980, 120]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#6FA25E" stroke="${L}" stroke-width="5"/>`).join('')}
      <rect x="40" y="700" width="20" height="760" fill="#2B3B33" stroke="${L}" stroke-width="4"/><path d="M 20 700 L 80 700 L 70 620 L 30 620 Z" fill="#FFF3C6" stroke="${L}" stroke-width="5"/>`;
    return s;
  };
})();
