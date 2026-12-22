// Palier d'immeuble, la nuit (épisode 8) : la porte de Nadia, fermée, et la minuterie.
// Mêmes coordonnées que la cuisine (case A1, vb [-100, 330, 1280, 1486]) : sol vers y 1700.
(function () {
  const L = '#2A1810';
  window.PalierBG = function () {
    let s = `<defs>
      <linearGradient id="pmur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B3F5C"/><stop offset="1" stop-color="#2A2D45"/></linearGradient>
      <radialGradient id="plum" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFE3A0" stop-opacity=".55"/><stop offset="1" stop-color="#FFE3A0" stop-opacity="0"/></radialGradient>
      <linearGradient id="pporte" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7A3E2C"/><stop offset="1" stop-color="#5E2E20"/></linearGradient>
    </defs>`;
    s += `<rect x="-200" y="-200" width="1480" height="2400" fill="url(#pmur)"/>`;
    // soubassement + moulure
    s += `<rect x="-200" y="1180" width="1480" height="540" fill="#33364F"/><path d="M -200 1180 H 1280" stroke="#4A4E6E" stroke-width="14"/><path d="M -200 1180 H 1280" stroke="${L}" stroke-width="4"/>`;
    for (let x = -160; x < 600; x += 190) s += `<rect x="${x}" y="1240" width="150" height="400" rx="6" fill="none" stroke="#2A2D45" stroke-width="8"/>`;
    // halo de la minuterie
    s += `<ellipse cx="300" cy="560" rx="520" ry="460" fill="url(#plum)"/>`;
    s += `<rect x="255" y="430" width="90" height="46" rx="10" fill="#F6E9C8" stroke="${L}" stroke-width="5"/><rect x="268" y="440" width="64" height="26" rx="6" fill="#FFF6DC"/>`;
    // interrupteur de minuterie (bouton orange)
    s += `<rect x="70" y="1020" width="54" height="78" rx="8" fill="#E9E1CF" stroke="${L}" stroke-width="5"/><circle cx="97" cy="1059" r="15" fill="#E98A3A" stroke="${L}" stroke-width="4"/>`;
    // rampe d'escalier à gauche
    s += `<path d="M -200 1080 L 120 1320" stroke="#5A3A24" stroke-width="22" stroke-linecap="round"/><path d="M -200 1080 L 120 1320" stroke="${L}" stroke-width="5"/>`;
    for (let i = 0; i < 5; i++) { const x = -170 + i * 64, y = 1102 + i * 48; s += `<path d="M ${x} ${y} V 1700" stroke="${L}" stroke-width="7"/>`; }
    // porte de l'appartement (fermée)
    s += `<rect x="600" y="500" width="420" height="1210" fill="#4B3426" stroke="${L}" stroke-width="7"/>`;
    s += `<rect x="630" y="530" width="360" height="1180" fill="url(#pporte)" stroke="${L}" stroke-width="6"/>`;
    s += `<rect x="670" y="580" width="280" height="460" rx="8" fill="none" stroke="#4A2418" stroke-width="10"/><rect x="670" y="1100" width="280" height="540" rx="8" fill="none" stroke="#4A2418" stroke-width="10"/>`;
    // judas, numéro, poignée, serrure
    s += `<circle cx="810" cy="700" r="14" fill="#C9A04A" stroke="${L}" stroke-width="4"/><circle cx="810" cy="700" r="5" fill="#1A120C"/>`;
    s += `<rect x="770" y="780" width="80" height="44" rx="6" fill="#C9A04A" stroke="${L}" stroke-width="4"/><text x="810" y="812" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="28" fill="#2A1810" text-anchor="middle">3B</text>`;
    s += `<rect x="660" y="1030" width="34" height="140" rx="10" fill="#C9A04A" stroke="${L}" stroke-width="5"/><path d="M 677 1080 H 735" stroke="${L}" stroke-width="16" stroke-linecap="round"/><path d="M 677 1080 H 735" stroke="#E2C06A" stroke-width="8" stroke-linecap="round"/>`;
    s += `<circle cx="677" cy="1140" r="10" fill="#1A120C"/><path d="M 677 1140 V 1156" stroke="#1A120C" stroke-width="6" stroke-linecap="round"/>`;
    // paillasson
    s += `<path d="M 610 1712 L 1010 1712 L 1050 1770 L 570 1770 Z" fill="#9A6A3A" stroke="${L}" stroke-width="5"/>`;
    // sol (carrelage)
    s += `<rect x="-200" y="1700" width="1480" height="500" fill="#4E4A5E"/><path d="M -200 1700 H 1280" stroke="${L}" stroke-width="7"/>`;
    for (let x = -200; x < 1300; x += 120) s += `<path d="M ${x} 1700 L ${x - 60} 2200" stroke="#3E3A4E" stroke-width="5"/>`;
    s += `<path d="M -200 1800 H 1280 M -200 1930 H 1280" stroke="#3E3A4E" stroke-width="5"/>`;
    return s;
  };
})();
