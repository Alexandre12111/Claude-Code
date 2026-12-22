// Aurea "atelier" set — warm, golden, contextual backdrop for Gaspard's solution moments.
(function () {
  const L = '#2A1810';
  window.AtelierBG = function () {
    let s = `<defs>
      <linearGradient id="aw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9B866"/><stop offset=".6" stop-color="#E2A957"/><stop offset="1" stop-color="#C98A3E"/></linearGradient>
      <radialGradient id="ag" cx=".7" cy=".18" r=".7"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".9"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient>
    </defs>`;
    s += `<rect x="-200" y="-200" width="1480" height="2400" fill="url(#aw)"/>`;
    // wainscot
    s += `<rect x="-200" y="1180" width="1480" height="900" fill="#B87A3A"/>`;
    for (let x = -200; x < 1300; x += 96) s += `<rect x="${x + 8}" y="1200" width="80" height="420" rx="8" fill="#C4884A" stroke="${L}" stroke-width="4" opacity=".9"/>`;
    // window with light
    s += `<rect x="640" y="120" width="380" height="520" rx="190" fill="#FFF2CE" stroke="${L}" stroke-width="6"/>
      <path d="M 830 120 V 640 M 640 380 H 1020" stroke="#C4884A" stroke-width="14"/><rect x="620" y="630" width="420" height="30" rx="6" fill="#C4884A" stroke="${L}" stroke-width="5"/>`;
    // pegboard with tools
    s += `<rect x="40" y="220" width="520" height="440" rx="18" fill="#D49B54" stroke="${L}" stroke-width="6"/>`;
    for (let y = 250; y < 650; y += 34) for (let x = 70; x < 540; x += 34) s += `<circle cx="${x}" cy="${y}" r="4" fill="#A86E30"/>`;
    s += `<g stroke="${L}" stroke-width="5" stroke-linejoin="round">
      <rect x="100" y="280" width="26" height="170" rx="10" fill="#8A5A34"/><rect x="72" y="270" width="84" height="40" rx="8" fill="#4E5868"/>
      <path d="M 210 280 L 230 280 L 236 470 L 204 470 Z" fill="#9AA6B8"/><circle cx="220" cy="290" r="24" fill="none" stroke-width="16" stroke="#9AA6B8"/>
      <path d="M 300 300 L 470 300 L 470 360 L 330 420 Z" fill="#C9D1DC"/><rect x="290" y="290" width="44" height="80" rx="10" fill="#B4563A"/>
      <rect x="120" y="520" width="380" height="34" rx="6" fill="${'#F2C14E'}"/></g>
      <path d="M 140 520 v 14 M 180 520 v 20 M 220 520 v 14 M 260 520 v 20 M 300 520 v 14 M 340 520 v 20 M 380 520 v 14 M 420 520 v 20 M 460 520 v 14" stroke="${L}" stroke-width="3"/>`;
    // shelf with plants & jars
    s += `<rect x="600" y="820" width="460" height="22" rx="4" fill="#9A6432" stroke="${L}" stroke-width="5"/>
      <path d="M 660 820 L 740 820 L 730 740 L 670 740 Z" fill="#B4563A" stroke="${L}" stroke-width="5"/>
      ${[[700, 700], [670, 680], [735, 676], [700, 650]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="26" ry="14" fill="#5E9A6E" stroke="${L}" stroke-width="4" transform="rotate(${x % 3 * 20 - 20} ${x} ${y})"/>`).join('')}
      <rect x="800" y="740" width="70" height="80" rx="10" fill="#F4E3C6" stroke="${L}" stroke-width="5"/><rect x="890" y="720" width="60" height="100" rx="10" fill="#22304F" stroke="${L}" stroke-width="5"/>
      <rect x="966" y="760" width="56" height="60" rx="8" fill="#F2C14E" stroke="${L}" stroke-width="5"/>`;
    // pendant lamp
    s += `<path d="M 330 -200 V 760" stroke="${L}" stroke-width="5"/><path d="M 250 820 Q 250 760 330 756 Q 410 760 410 820 Z" fill="#22304F" stroke="${L}" stroke-width="6"/>
      <ellipse cx="330" cy="822" rx="44" ry="12" fill="#FFF3C6"/>`;
    // workbench
    s += `<rect x="-200" y="1560" width="1480" height="60" fill="#9A6432" stroke="${L}" stroke-width="6"/><rect x="-200" y="1620" width="1480" height="600" fill="#7A4A22"/>`;
    s += `<rect x="-200" y="-200" width="1480" height="2400" fill="url(#ag)"/>`;
    return s;
  };
})();
