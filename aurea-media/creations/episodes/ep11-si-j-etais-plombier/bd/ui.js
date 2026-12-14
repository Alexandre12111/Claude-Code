// UI kit: phone mockups + sticker icons in the episode's graphic language.
(function () {
  const L = '#2A1810', NAVY = '#1F2B49', GOLD = '#F2B83C', GOLD2 = '#DDAE45', CREAM = '#FFF8EC', PAPER = '#FBF6EC', INK = '#22304F', MUTE = '#8E7D69';
  const F = "font-family:'Plus Jakarta Sans'";
  const icons = {
    drop: `<path d="M 0 -15 C 8 -4 12 2 12 7 C 12 14 6 18 0 18 C -6 18 -12 14 -12 7 C -12 2 -8 -4 0 -15 Z" fill="${NAVY}"/><ellipse cx="-4" cy="6" rx="3" ry="4.5" fill="#fff" opacity=".6"/>`,
    pin: `<path d="M 0 18 C -10 6 -13 0 -13 -5 C -13 -12 -7 -17 0 -17 C 7 -17 13 -12 13 -5 C 13 0 10 6 0 18 Z" fill="${NAVY}"/><circle cy="-5" r="5" fill="${GOLD}"/>`,
    clock: `<circle r="15" fill="${NAVY}"/><path d="M 0 -9 V 0 L 7 5" fill="none" stroke="${GOLD}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    camera: `<rect x="-16" y="-9" width="32" height="23" rx="5" fill="${NAVY}"/><path d="M -7 -9 L -4 -15 L 4 -15 L 7 -9 Z" fill="${NAVY}"/><circle cy="2" r="7" fill="${GOLD}"/><circle cy="2" r="3.4" fill="${NAVY}"/>`,
    check: `<path d="M -10 0 L -3 8 L 11 -8" fill="none" stroke="${NAVY}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    phone: `<path d="M -10 -14 Q -14 -14 -14 -9 Q -12 6 6 14 Q 11 15 13 10 L 14 6 L 6 1 L 2 5 Q -6 1 -8 -7 L -4 -10 L -8 -17 Z" fill="${NAVY}"/>`,
    plane: `<path d="M -15 0 L 16 -13 L 8 15 L 1 6 Z" fill="${NAVY}"/><path d="M 1 6 L 16 -13 L -2 3 Z" fill="${GOLD}"/>`,
    x: `<path d="M -9 -9 L 9 9 M 9 -9 L -9 9" stroke="${NAVY}" stroke-width="5" stroke-linecap="round"/>`
  };
  // sticker icon: gold disc + dark outline
  function sticker(name, r = 30, bg = GOLD) {
    return `<circle r="${r}" fill="${bg}" stroke="${L}" stroke-width="${r * 0.13}"/><circle r="${r - r * 0.16}" cx="${-r * 0.08}" cy="${-r * 0.1}" fill="#fff" opacity=".18"/><g transform="scale(${r / 26})">${icons[name]}</g>`;
  }

  // phone frame; content drawn in screen coords 0..w,0..h
  function phone(w, h, screen) {
    return `<rect x="-14" y="-14" width="${w + 28}" height="${h + 28}" rx="64" fill="#151A28" stroke="${L}" stroke-width="7"/>
      <rect x="-8" y="-8" width="${w + 16}" height="${h + 16}" rx="58" fill="none" stroke="#3A4256" stroke-width="3"/>
      <clipPath id="scr"><rect width="${w}" height="${h}" rx="50"/></clipPath>
      <g clip-path="url(#scr)"><rect width="${w}" height="${h}" fill="${PAPER}"/>${screen}</g>
      <rect x="${w / 2 - 62}" y="16" width="124" height="34" rx="17" fill="#0E111A"/>`;
  }

  function statusBar(w, time) {
    return `<text x="46" y="44" style="${F}" font-weight="800" font-size="24" fill="${INK}">${time}</text>
      <g transform="translate(${w - 110} 26)" fill="${INK}"><rect x="0" y="12" width="5" height="8" rx="1"/><rect x="8" y="8" width="5" height="12" rx="1"/><rect x="16" y="4" width="5" height="16" rx="1"/>
      <rect x="34" y="4" width="40" height="18" rx="5" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="38" y="8" width="26" height="10" rx="2"/></g>`;
  }

  // "Demande de devis" form. state: {sel1, zip, sel3, photo, sent, hl}
  function formScreen(w, h, st = {}) {
    let s = statusBar(w, st.time || '22:41');
    s += `<g transform="translate(34 92)"><rect width="56" height="56" rx="16" fill="${GOLD}" stroke="${L}" stroke-width="3.5"/><text x="28" y="39" text-anchor="middle" style="${F}" font-weight="800" font-size="30" fill="${INK}">M</text>
      <text x="72" y="25" style="${F}" font-weight="800" font-size="27" fill="${INK}">Demande de devis</text>
      <text x="72" y="51" style="${F}" font-weight="600" font-size="18" fill="${MUTE}">Marc vous rappelle en premier</text></g>
      <rect x="34" y="168" width="${w - 68}" height="6" rx="3" fill="#EDE3D2"/><rect x="34" y="168" width="${(w - 68) * (st.progress ?? 0.75)}" height="6" rx="3" fill="${GOLD2}"/>`;
    const row = (y, n, title, done, hl) => `<g transform="translate(34 ${y})">${hl ? `<rect x="-14" y="-12" width="${w - 40}" height="${hl}" rx="22" fill="${GOLD}" opacity=".16"/>` : ''}
      <circle cx="17" cy="16" r="17" fill="${done ? GOLD : '#EDE3D2'}" stroke="${L}" stroke-width="3"/>
      ${done ? `<g transform="translate(17 16) scale(.7)">${icons.check}</g>` : `<text x="17" y="23" text-anchor="middle" style="${F}" font-weight="800" font-size="19" fill="${INK}">${n}</text>`}
      <text x="48" y="24" style="${F}" font-weight="800" font-size="24" fill="${INK}">${title}</text></g>`;
    const chip = (x, y, label, on, ico) => `<g transform="translate(${x} ${y})"><rect width="${label.length * 10.4 + (ico ? 54 : 30)}" height="50" rx="25" fill="${on ? GOLD : '#fff'}" stroke="${on ? L : '#E2D5C0'}" stroke-width="${on ? 3.2 : 2.4}"/>
      ${ico ? `<g transform="translate(24 25) scale(.6)">${icons[ico]}</g>` : ''}<text x="${ico ? 42 : 15}" y="32" style="${F}" font-weight="700" font-size="18" fill="${INK}">${label}</text></g>`;
    s += row(200, 1, 'Quel problème ?', st.sel1, st.hl === 1 ? 150 : 0);
    s += chip(34, 248, "Fuite d'eau", st.sel1, 'drop') + chip(200, 248, 'WC bouché', false) + chip(34, 308, 'Chauffe-eau', false) + chip(184, 308, 'Autre', false);
    s += row(392, 2, 'Où ?', st.zip, st.hl === 2 ? 96 : 0);
    s += `<g transform="translate(34 438)"><rect width="${w - 68}" height="52" rx="16" fill="#fff" stroke="${st.zip ? GOLD2 : '#E2D5C0'}" stroke-width="2.6"/>
      <g transform="translate(26 26) scale(.6)">${icons.pin}</g><text x="50" y="34" style="${F}" font-weight="${st.zip ? 700 : 500}" font-size="20" fill="${st.zip ? INK : '#B5A893'}">${st.zip ? '92140 Clamart' : 'Code postal'}</text></g>`;
    s += row(526, 3, 'Pour quand ?', st.sel3, st.hl === 3 ? 96 : 0);
    s += chip(34, 572, 'Urgent', st.sel3) + chip(136, 572, 'Cette semaine', false) + chip(311, 572, 'Plus tard', false);
    s += `<g transform="translate(34 650)"><rect width="${w - 68}" height="124" rx="20" fill="${st.photo ? '#fff' : 'none'}" stroke="${st.photo ? GOLD2 : '#D8CBB4'}" stroke-width="2.6" stroke-dasharray="${st.photo ? '0' : '9 8'}"/>
      ${st.photo ? `<rect x="12" y="12" width="132" height="100" rx="12" fill="#2C3A52"/><path d="M 52 12 V 60 Q 52 86 78 86 Q 104 86 104 66 V 60 H 144" fill="none" stroke="#B9C3CF" stroke-width="12"/><circle cx="78" cy="98" r="5" fill="#9CCBF5"/>
        <text x="162" y="52" style="${F}" font-weight="800" font-size="20" fill="${INK}">Photo ajoutée</text><text x="162" y="80" style="${F}" font-weight="600" font-size="17" fill="${MUTE}">sous-evier.jpg</text>`
      : `<g transform="translate(${(w - 68) / 2 - 70} 62) scale(.8)">${icons.camera}</g><text x="${(w - 68) / 2 - 40}" y="69" style="${F}" font-weight="700" font-size="20" fill="${MUTE}">Ajouter une photo</text>`}</g>`;
    s += `<g transform="translate(34 ${h - 150})"><rect width="${w - 68}" height="76" rx="38" fill="${st.ready ? GOLD : '#E9E1D3'}" stroke="${st.ready ? L : 'none'}" stroke-width="3.5"/>
      <text x="${(w - 68) / 2}" y="48" text-anchor="middle" style="${F}" font-weight="800" font-size="25" fill="${st.ready ? INK : '#A99B85'}">Envoyer ma demande</text></g>
      <text x="${w / 2}" y="${h - 40}" text-anchor="middle" style="${F}" font-weight="600" font-size="16" fill="${MUTE}">Gratuit · sans engagement · 30 secondes</text>`;
    return s;
  }

  // label card with sticker icon, for floating callouts
  function card(label, icon, num, wpx) {
    const w = wpx || (label.length * 22 + 130);
    return `<rect x="4" y="10" width="${w}" height="92" rx="46" fill="#000" opacity=".22"/>
      <rect width="${w}" height="92" rx="46" fill="${NAVY}" stroke="${L}" stroke-width="5"/>
      <rect x="6" y="6" width="${w - 12}" height="38" rx="19" fill="#fff" opacity=".06"/>
      <g transform="translate(46 46)">${sticker(icon, 30)}</g>
      ${num ? `<text x="${w - 30}" y="34" text-anchor="end" style="${F}" font-weight="800" font-size="16" fill="${GOLD}" letter-spacing="2">${num}</text>` : ''}
      <text x="92" y="${num ? 66 : 58}" style="${F}" font-weight="800" font-size="34" fill="${CREAM}">${label}</text>`;
  }

  window.UI = { phone, formScreen, statusBar, sticker, icons, card, C: { L, NAVY, GOLD, GOLD2, CREAM, PAPER, INK, MUTE } };
})();
