// Human cast (Sophie, Marc) — same graphic language as Gaspard.
(function () {
  const LINE = '#2A1810';
  let LW = 6.5;
  let N = 0;
  const id = (p) => `h${p}${++N}`;
  const r = (v) => Math.round(v * 100) / 100;
  const D2R = Math.PI / 180;
  const META = {};

  function cel(d, base, sh, o = {}) {
    const k = id('c');
    const lw = o.lw ?? LW;
    return `<clipPath id="${k}"><path d="${d}"/></clipPath>
      ${window.BD ? `<pattern id="${k}p" patternUnits="userSpaceOnUse" width="9" height="9" patternTransform="rotate(28)"><rect width="9" height="9" fill="${base}"/><circle cx="4.5" cy="4.5" r="${window.BD.dot || 2.5}" fill="${sh}"/></pattern>` : ''}
      <g clip-path="url(#${k})"><path d="${d}" fill="${window.BD ? `url(#${k}p)` : sh}"/><path d="${d}" fill="${base}" transform="translate(${o.sx ?? -14} ${o.sy ?? -10})"/>${o.inner || ''}</g>
      ${lw ? `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="${lw}" stroke-linejoin="round"/>` : ''}`;
  }

  const SPECS = {
    sophie: { femme: true,
      skin: '#F2C3A0', skinSh: '#D99C78', blush: '#E9897A',
      hair: '#9A4526', hairSh: '#6E2C15', hairLt: '#C46A3E',
      top: '#D98A7E', topSh: '#B86A60', topLt: '#EDA89C', under: '#F6EBDD', underSh: '#DCCBB5',
      pants: '#36486E', pantsSh: '#26344F', shoe: '#F1E2CC', shoeSh: '#D2BE9F',
      eye: '#3A2416', height: 1, shoulder: 62, hip: 62, glasses: '#3A2218'
    },
    julie: { femme: true,
      skin: '#F0C4A2', skinSh: '#D49E7C', blush: '#E8887A',
      hair: '#B87B3E', hairSh: '#8A5626', hairLt: '#D89E5E',
      top: '#B44E7C', topSh: '#8E3860', topLt: '#CE6E98', under: '#F6EBDD', underSh: '#DCCBB5',
      pants: '#36486E', pantsSh: '#26344F', shoe: '#F1E2CC', shoeSh: '#D2BE9F',
      eye: '#3A2416', height: 1, shoulder: 62, hip: 62
    },
    lea: { femme: true,
      skin: '#E8B48F', skinSh: '#C98E68', blush: '#E08672',
      hair: '#4A2C1C', hairSh: '#2E190E', hairLt: '#6E4630',
      top: '#3E8C7A', topSh: '#2C6A5C', topLt: '#5FAE9A', under: '#F6EBDD', underSh: '#DCCBB5',
      pants: '#36486E', pantsSh: '#26344F', shoe: '#F1E2CC', shoeSh: '#D2BE9F',
      eye: '#3A2416', height: 1, shoulder: 62, hip: 62
    },
    nadia: { femme: true,
      skin: '#C98E66', skinSh: '#A9704C', blush: '#D27A62',
      hair: '#1E1614', hairSh: '#0E0908', hairLt: '#3A2C26',
      top: '#D4A23A', topSh: '#AE8024', topLt: '#E8BE62', under: '#F6EBDD', underSh: '#DCCBB5',
      pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F',
      eye: '#2A1A10', height: 1, shoulder: 62, hip: 62
    },
    sarah: { femme: true,
      skin: '#E9BD98', skinSh: '#CB9670', blush: '#E0836E', hair: '#7A2E22', hairSh: '#54190F', hairLt: '#A24A38',
      top: '#3B7FA8', topSh: '#285C7E', topLt: '#5F9FC6', under: '#F6EBDD', underSh: '#DCCBB5',
      pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#3A2416', height: 1, shoulder: 62, hip: 62
    },
    karim: {
      skin: '#C9905F', skinSh: '#A87246', blush: '#CF7A5C', hair: '#1C1512', hairSh: '#0E0A08', hairLt: '#3A2D26',
      top: '#C9813A', topSh: '#A06226', topLt: '#E0A05C', under: '#F2EEE4', underSh: '#D4CCBA',
      pants: '#34405A', pantsSh: '#252E42', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1.03, shoulder: 76, hip: 66, beard: true, badge: ''
    },
    thomas: {
      skin: '#F2C8A6', skinSh: '#D4A07C', blush: '#E9907A', hair: '#A8642E', hairSh: '#7C441A', hairLt: '#C98A50',
      top: '#4B8F6B', topSh: '#336B4E', topLt: '#6DB18C', under: '#F2EEE4', underSh: '#D4CCBA',
      pants: '#36486E', pantsSh: '#26344F', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1.03, shoulder: 74, hip: 66, beard: false, badge: ''
    },
    paul: {
      skin: '#8A5A3C', skinSh: '#6A4028', blush: '#A85A48', hair: '#17110E', hairSh: '#0A0706', hairLt: '#33261F',
      top: '#C24F62', topSh: '#973446', topLt: '#DC7688', under: '#F2EEE4', underSh: '#D4CCBA',
      pants: '#2F3340', pantsSh: '#22252F', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#1E120A', height: 1.04, shoulder: 76, hip: 66, beard: false, badge: ''
    },
    lucas: { 
      skin: '#F0C29E', skinSh: '#D09A74', blush: '#E39078', hair: '#6E4426', hairSh: '#4A2C16', hairLt: '#8E6238',
      top: '#3B7FA8', topSh: '#285C7E', topLt: '#5F9FC6', under: '#F2EEE4', underSh: '#D4CCBA', pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1.04, shoulder: 76, hip: 66, beard: false, badge: ''
    },
    ines: { femme: true, 
      skin: '#D9A07A', skinSh: '#B88058', blush: '#DB846C', hair: '#241A16', hairSh: '#120C0A', hairLt: '#44342C',
      top: '#E27B4A', topSh: '#B4572A', topLt: '#F29E74', under: '#F2EEE4', underSh: '#D4CCBA', pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1, shoulder: 62, hip: 62
    },
    amine: { 
      skin: '#C98E66', skinSh: '#A9704C', blush: '#D27A62', hair: '#1C1512', hairSh: '#0E0A08', hairLt: '#3A2D26',
      top: '#6B5BB0', topSh: '#4A3D86', topLt: '#8E80CC', under: '#F2EEE4', underSh: '#D4CCBA', pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1.04, shoulder: 76, hip: 66, beard: true, badge: ''
    },
    camille: { femme: true, 
      skin: '#F2C8A6', skinSh: '#D4A07C', blush: '#E9907A', hair: '#C8842E', hairSh: '#96601A', hairLt: '#E2A858',
      top: '#5F9E6E', topSh: '#437A50', topLt: '#86BE92', under: '#F2EEE4', underSh: '#D4CCBA', pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1, shoulder: 62, hip: 62, glasses: '#3A2218'
    },
    mehdi: { 
      skin: '#B97F56', skinSh: '#96623E', blush: '#C46E54', hair: '#17110E', hairSh: '#0A0706', hairLt: '#33261F',
      top: '#E0B23A', topSh: '#B08620', topLt: '#F0CC6A', under: '#F2EEE4', underSh: '#D4CCBA', pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1.04, shoulder: 76, hip: 66, beard: false, badge: ''
    },
    manon: { femme: true, 
      skin: '#F0C4A2', skinSh: '#D49E7C', blush: '#E8887A', hair: '#8E3A24', hairSh: '#621F10', hairLt: '#B45C40',
      top: '#F6F0E6', topSh: '#D4CAB8', topLt: '#FFFFFF', under: '#F2EEE4', underSh: '#D4CCBA', pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1, shoulder: 62, hip: 62
    },
    antoine: { 
      skin: '#F0C29E', skinSh: '#D09A74', blush: '#E39078', hair: '#5A3A22', hairSh: '#3A2412', hairLt: '#7C5636',
      top: '#D9523C', topSh: '#A83822', topLt: '#EC7C68', under: '#F2EEE4', underSh: '#D4CCBA', pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1.04, shoulder: 76, hip: 66, beard: true, badge: ''
    },
    clara: { femme: true, 
      skin: '#F2C8A6', skinSh: '#D4A07C', blush: '#E9907A', hair: '#4A2A1A', hairSh: '#2E180C', hairLt: '#6E4630',
      top: '#2FA6A0', topSh: '#1C7A74', topLt: '#62C6C0', under: '#F2EEE4', underSh: '#D4CCBA', pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1, shoulder: 62, hip: 62
    },
    samir: { 
      skin: '#C98E66', skinSh: '#A9704C', blush: '#D27A62', hair: '#1C1512', hairSh: '#0E0A08', hairLt: '#3A2D26',
      top: '#3E6FB0', topSh: '#284E84', topLt: '#6A98D2', under: '#F2EEE4', underSh: '#D4CCBA', pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1.04, shoulder: 76, hip: 66, beard: true, badge: ''
    },
    fatou: { femme: true, 
      skin: '#8A5A3C', skinSh: '#6A4028', blush: '#A85A48', hair: '#17110E', hairSh: '#0A0706', hairLt: '#33261F',
      top: '#E0A32E', topSh: '#AE7A14', topLt: '#F0C264', under: '#F2EEE4', underSh: '#D4CCBA', pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1, shoulder: 62, hip: 62
    },
    louis: { 
      skin: '#F2C8A6', skinSh: '#D4A07C', blush: '#E9907A', hair: '#C8963E', hairSh: '#966A1E', hairLt: '#E2B868',
      top: '#4B7F5E', topSh: '#325C42', topLt: '#70A584', under: '#F2EEE4', underSh: '#D4CCBA', pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1.04, shoulder: 76, hip: 66, beard: false, badge: ''
    },
    elodie: { femme: true, 
      skin: '#F0C29E', skinSh: '#D09A74', blush: '#E39078', hair: '#C8842E', hairSh: '#96601A', hairLt: '#E2A858',
      top: '#7A5BB0', topSh: '#583E88', topLt: '#A084CE', under: '#F2EEE4', underSh: '#D4CCBA', pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1, shoulder: 62, hip: 62
    },
    yanis: { 
      skin: '#D9A07A', skinSh: '#B88058', blush: '#DB846C', hair: '#1C1512', hairSh: '#0E0A08', hairLt: '#3A2D26',
      top: '#E27B4A', topSh: '#B4572A', topLt: '#F29E74', under: '#F2EEE4', underSh: '#D4CCBA', pants: '#2F3A4F', pantsSh: '#202838', shoe: '#F1E2CC', shoeSh: '#D2BE9F', eye: '#2A1A10', height: 1.04, shoulder: 76, hip: 66, beard: false, badge: ''
    },
    toi: {
      skin: '#F0C29E', skinSh: '#D09A74', blush: '#E39078',
      hair: '#2E2622', hairSh: '#1A1411', hairLt: '#4A3D36',
      top: '#6B5A52', topSh: '#50423B', topLt: '#86736A', under: '#E0A526', underSh: '#B8861A',
      pants: '#2F3340', pantsSh: '#22252F', shoe: '#3A2A1E', shoeSh: '#261A12',
      eye: '#2A1A10', height: 1.06, shoulder: 80, hip: 70, beard: false, badge: 'TOI'
    },
    hugo: {
      skin: '#F0C29E', skinSh: '#D09A74', blush: '#E39078',
      hair: '#2E2622', hairSh: '#1A1411', hairLt: '#4A3D36',
      top: '#3A4B5E', topSh: '#2A3747', topLt: '#56697F', under: '#E0A526', underSh: '#B8861A',
      pants: '#2F3340', pantsSh: '#22252F', shoe: '#3A2A1E', shoeSh: '#261A12',
      eye: '#2A1A10', height: 1.06, shoulder: 80, hip: 70, beard: false, badge: 'HUGO'
    },
    theo: {
      skin: '#E2A882', skinSh: '#C2865E', blush: '#DE8670',
      hair: '#7A4A26', hairSh: '#56321A', hairLt: '#9A6440',
      top: '#1F8A68', topSh: '#16694F', topLt: '#36A884', under: '#F2EEE4', underSh: '#D4CCBA',
      pants: '#2F3A4F', pantsSh: '#202838', shoe: '#3A2A1E', shoeSh: '#261A12',
      eye: '#2A1A10', height: 1.04, shoulder: 78, hip: 68, beard: false, badge: 'THÉO'
    },
    client: {
      skin: '#D9A07A', skinSh: '#B88058', blush: '#DB846C',
      hair: '#2B211C', hairSh: '#18120E', hairLt: '#45372E',
      top: '#6E7F94', topSh: '#56657A', topLt: '#8A9AAE', under: '#EDE6D8', underSh: '#CFC5B2',
      pants: '#34405A', pantsSh: '#252E42', shoe: '#F1E2CC', shoeSh: '#D2BE9F',
      eye: '#2A1A10', height: 1.03, shoulder: 74, hip: 66, beard: false, badge: ''
    },
    julien: {
      skin: '#F0C09A', skinSh: '#D09872', blush: '#E48C74',
      hair: '#B8863E', hairSh: '#8A6228', hairLt: '#D6A65C',
      top: '#ECE8DE', topSh: '#CFC8B8', topLt: '#FAF7F0', under: '#D9653B', underSh: '#B24E2A',
      pants: '#E2DDD0', pantsSh: '#C4BCAA', shoe: '#5A4636', shoeSh: '#3E2F23',
      eye: '#2A1A10', height: 1.05, shoulder: 78, hip: 68, beard: false, badge: 'JULIEN'
    },
    moi: {
      skin: '#E8B08A', skinSh: '#C88E66', blush: '#DE8670',
      hair: '#3A2A22', hairSh: '#221812', hairLt: '#5A4334',
      top: '#24406E', topSh: '#182E52', topLt: '#3A5A8E', under: '#C9A961', underSh: '#A88A44',
      pants: '#2F3A4F', pantsSh: '#202838', shoe: '#3A2A1E', shoeSh: '#261A12',
      eye: '#2A1A10', height: 1.05, shoulder: 80, hip: 68, beard: false, badge: 'MOI'
    },
    marc: {
      skin: '#EDB892', skinSh: '#CF9068', blush: '#E08870',
      hair: '#C5602A', hairSh: '#94421A', hairLt: '#E0844A',
      top: '#2F5FA8', topSh: '#22478A', topLt: '#4A7BC4', under: '#E9E3D6', underSh: '#C9C0AE',
      pants: '#3A3F4A', pantsSh: '#2A2E37', shoe: '#5A3A24', shoeSh: '#3F2615',
      eye: '#2A1A10', height: 1.08, shoulder: 82, hip: 70, beard: true
    }
  };

  // ---------- hands ----------
  function hand(type, side, S) {
    const pcs = [];
    const cap = (x1, y1, x2, y2, w) => pcs.push({ t: 'l', x1, y1, x2, y2, w });
    const circ = (cx, cy, rr) => pcs.push({ t: 'c', cx, cy, rr });
    const inner = -side;
    let det = '';
    if (type === 'open') {
      circ(0, 16, 14);
      cap(-8, 22, -13, 40, 9.5); cap(-2.5, 24, -3, 44, 10); cap(3, 24, 4, 44, 10); cap(8, 22, 12, 39, 9.5);
      cap(inner * 10, 12, inner * 23, 20, 9.5);
    } else if (type === 'relax') {
      circ(0, 16, 14);
      cap(-6, 22, -7, 36, 10); cap(1, 23, 1, 38, 10.5); cap(7, 21, 9, 34, 10);
      cap(inner * 9, 12, inner * 16, 24, 9.5);
    } else if (type === 'point') {
      circ(0, 16, 15);
      cap(0, 24, 0, 48, 10);
      cap(-side * 10, 10, -side * 17, 22, 9.5);
    } else if (type === 'thumb') {
      circ(0, 17, 16);
      cap(side * 7, 12, side * 28, 12, 10.5);
      det = `<path d="M -9 25 q 4.5 5 9 0 M 0 26 q 4.5 5 9 0" fill="none" stroke="${S.skinSh}" stroke-width="2.6" stroke-linecap="round"/>`;
    } else if (type === 'hold') { // gripping an object, fingers wrap over
      circ(0, 16, 15.5);
      cap(inner * 10, 8, inner * 16, 22, 10);
    } else {
      circ(0, 17, 16.5);
      det = `<path d="M -9 26 q 4.5 5 9 0 M 0 27 q 4.5 5 9 0" fill="none" stroke="${S.skinSh}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    let out = '', fill = '';
    pcs.forEach((p) => {
      if (p.t === 'c') {
        out += `<circle cx="${p.cx}" cy="${p.cy}" r="${p.rr + LW * 0.7}" fill="${LINE}"/>`;
        fill += `<circle cx="${p.cx}" cy="${p.cy}" r="${p.rr}" fill="${S.skin}"/>`;
      } else {
        out += `<line x1="${r(p.x1)}" y1="${r(p.y1)}" x2="${r(p.x2)}" y2="${r(p.y2)}" stroke="${LINE}" stroke-width="${p.w + LW * 1.4}" stroke-linecap="round"/>`;
        fill += `<line x1="${r(p.x1)}" y1="${r(p.y1)}" x2="${r(p.x2)}" y2="${r(p.y2)}" stroke="${S.skin}" stroke-width="${p.w}" stroke-linecap="round"/>`;
      }
    });
    det += `<circle cx="${4 * side}" cy="19" r="9" fill="${S.skinSh}" opacity=".35"/>`;
    return `<g>${out}${fill}${det}</g>`;
  }

  function prop(name) {
    if (name === 'phone') {
      return `<g transform="translate(0 30) rotate(90)"><rect x="-34" y="-17" width="68" height="34" rx="7" fill="#1C2233" stroke="${LINE}" stroke-width="4"/>
        <rect x="-29" y="-12" width="58" height="24" rx="4" fill="#BFD4F2"/><rect x="-29" y="-12" width="58" height="9" rx="3" fill="#fff" opacity=".45"/></g>`;
    }
    if (name === 'phoneScreen') { // phone held up, screen toward character, back to camera
      return `<g transform="translate(0 22)"><rect x="-19" y="-36" width="38" height="70" rx="8" fill="#232A3D" stroke="${LINE}" stroke-width="4"/><circle cx="-8" cy="-24" r="4" fill="#3B4560"/><circle cx="-8" cy="-12" r="4" fill="#3B4560"/></g>`;
    }
    if (name === 'phoneEar') {
      return `<g transform="translate(-4 14) rotate(-8)"><rect x="-14" y="-40" width="30" height="70" rx="7" fill="#232A3D" stroke="${LINE}" stroke-width="4"/><rect x="-9" y="-34" width="20" height="10" rx="3" fill="#3B4560"/></g>`;
    }
    if (name === 'flashlight') {
      return `<g transform="translate(0 26)"><rect x="-11" y="-30" width="22" height="58" rx="5" fill="#2E3445" stroke="${LINE}" stroke-width="4"/><rect x="-15" y="24" width="30" height="16" rx="4" fill="#C9CFDA" stroke="${LINE}" stroke-width="4"/><rect x="-11" y="-14" width="22" height="7" fill="#E9B53E"/></g>`;
    }
    return '';
  }

  // ---------- limbs ----------
  function limb(S0, a, b, angA, angB, side, w, col, colSh) {
    const d1 = angA * D2R, d2 = (angA + angB) * D2R;
    const E = { x: S0.x + side * Math.sin(d1) * a, y: S0.y + Math.cos(d1) * a };
    const W = { x: E.x + side * Math.sin(d2) * b, y: E.y + Math.cos(d2) * b };
    const Cc = { x: 2 * E.x - (S0.x + W.x) / 2, y: 2 * E.y - (S0.y + W.y) / 2 };
    const d = `M ${r(S0.x)} ${r(S0.y)} Q ${r(Cc.x)} ${r(Cc.y)} ${r(W.x)} ${r(W.y)}`;
    const g = `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="${w + LW * 2}" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${colSh}" stroke-width="${w}" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${col}" stroke-width="${w - 10}" stroke-linecap="round" transform="translate(${-3 * side - 1} -3)"/>`;
    return { g, E, W, ang: Math.atan2(W.y - E.y, W.x - E.x) / D2R - 90 };
  }

  function arm(a, side, S, H) {
    const sh = { x: side * (S.shoulder - 10), y: -H.shoulderY };
    const L = limb(sh, 78, 72, a.sh, a.el, side, 30, S.top, S.topSh);
    // cuff
    const cuffAng = L.ang;
    const cuff = `<g transform="translate(${r(L.W.x)} ${r(L.W.y)}) rotate(${r(cuffAng)})"><rect x="-17" y="-12" width="34" height="13" rx="5" fill="${S.topLt}" stroke="${LINE}" stroke-width="4"/></g>`;
    META[side] = { x: L.W.x, y: L.W.y, ang: cuffAng + (a.hrot || 0) * side, E: L.E };
    const hd = `<g transform="translate(${r(L.W.x)} ${r(L.W.y)}) rotate(${r(cuffAng + (a.hrot || 0) * side)}) scale(1.25)">${a.prop && a.propBehind ? prop(a.prop) : ''}${hand(a.hand || 'relax', side, S)}${a.prop && !a.propBehind ? prop(a.prop) : ''}</g>`;
    return L.g + hd + cuff;
  }

  function leg(l, side, S, H) {
    const hip = { x: side * (S.hip - 26), y: -H.hipY };
    const thigh = 90 * (l.k ?? 1), shin = 88;
    const L = limb(hip, thigh, shin, l.hip || 0, l.knee || 0, side, 40, S.pants, S.pantsSh);
    const shoeD = 'M -30 2 C -32 -22 40 -24 48 0 C 50 13 -28 17 -30 2 Z';
    const fx = L.W.x, fy = L.W.y + 10;
    return L.g + `<g transform="translate(${r(fx)} ${r(fy)}) scale(${side} 1)">${cel(shoeD, S.shoe, S.shoeSh, { sx: -5, sy: -5 })}</g>`;
  }

  // ---------- torso ----------
  function torso(S, H, kind) {
    const sh = S.shoulder, hp = S.hip, top = -H.shoulderY - 14, bot = -H.hipY + 26;
    const d = `M ${-sh + 18} ${top} C ${-sh - 4} ${top + 4} ${-sh - 8} ${top + 40} ${-sh + 2} ${top + 80} C ${-hp + 4} ${bot - 60} ${-hp - 6} ${bot - 20} ${-hp - 2} ${bot} L ${hp + 2} ${bot} C ${hp + 6} ${bot - 20} ${hp - 4} ${bot - 60} ${sh - 2} ${top + 80} C ${sh + 8} ${top + 40} ${sh + 4} ${top + 4} ${sh - 18} ${top} Z`;
    let inner = '';
    if (S.femme) {
      // cream top in a V + cardigan edges + buttons
      inner += `<path d="M -34 ${top - 4} L 0 ${top + 92} L 34 ${top - 4} Z" fill="${S.under}"/>`;
      inner += `<path d="M -34 ${top - 4} L 0 ${top + 92} L 34 ${top - 4}" fill="none" stroke="${S.topSh}" stroke-width="5"/>`;
      inner += `<path d="M 0 ${top + 92} L 0 ${bot}" stroke="${S.topSh}" stroke-width="4"/>`;
      for (let i = 0; i < 3; i++) inner += `<circle cx="-8" cy="${top + 112 + i * 34}" r="5.5" fill="${S.under}" stroke="${LINE}" stroke-width="2.5"/>`;
      inner += `<path d="M ${-hp - 10} ${bot - 18} L ${hp + 10} ${bot - 18}" stroke="${S.topSh}" stroke-width="5"/>`;
    } else {
      // work jacket: collar, zip, chest pocket with name patch
      inner += `<path d="M -30 ${top - 6} L 0 ${top + 34} L 30 ${top - 6} Z" fill="${S.under}"/>`;
      inner += `<path d="M -44 ${top - 4} L -6 ${top + 40} L -2 ${top + 22} L -26 ${top - 6} Z M 44 ${top - 4} L 6 ${top + 40} L 2 ${top + 22} L 26 ${top - 6} Z" fill="${S.topLt}" stroke="${LINE}" stroke-width="4" stroke-linejoin="round"/>`;
      inner += `<path d="M 0 ${top + 38} L 0 ${bot}" stroke="${LINE}" stroke-width="3.5"/><path d="M 3 ${top + 40} L 3 ${bot}" stroke="#C9CFDA" stroke-width="2" stroke-dasharray="3 3"/>`;
      inner += `<rect x="-62" y="${top + 66}" width="42" height="38" rx="4" fill="${S.topSh}" stroke="${LINE}" stroke-width="3.5"/>`;
      if (S.badge !== '') inner += `<rect x="16" y="${top + 70}" width="46" height="20" rx="4" fill="#F4E3C6" stroke="${LINE}" stroke-width="3"/><text x="39" y="${top + 85}" font-family="Plus Jakarta Sans" font-weight="800" font-size="13" fill="#22304F" text-anchor="middle">${S.badge || 'MARC'}</text>`;
      inner += `<rect x="${-hp - 10}" y="${bot - 30}" width="${2 * hp + 20}" height="18" fill="${S.topSh}" stroke="${LINE}" stroke-width="3.5"/>`;
    }
    inner += `<ellipse cx="4" cy="${top - 4}" rx="70" ry="16" fill="#000" opacity=".14"/>`;
    return cel(d, S.top, S.topSh, { sx: -14, sy: -8, inner });
  }

  // ---------- head ----------
  function head(S, h, f, kind) {
    const t = h.turn || 0;
    const fx = t * 28, nx = t * 40;
    let s = '';
    const hd = 'M 0 -110 C 72 -110 104 -60 104 0 C 104 64 64 104 0 104 C -64 104 -104 64 -104 0 C -104 -60 -72 -110 0 -110 Z';
    // back hair
    if (S.femme) {
      s += `<path d="M -112 10 C -128 -96 -60 -136 0 -134 C 60 -136 128 -96 112 10 C 114 50 96 74 80 78 L -80 78 C -96 74 -114 50 -112 10 Z" fill="${S.hairSh}" stroke="${LINE}" stroke-width="${LW}"/>`;
      // bun
      s += `<g transform="translate(${-t * 20} -142)">${cel('M 0 -46 C 34 -46 50 -22 50 0 C 50 26 30 40 0 40 C -30 40 -50 26 -50 0 C -50 -22 -34 -46 0 -46 Z', S.hair, S.hairSh, { sx: -8, sy: -6, inner: `<path d="M -30 -20 Q 0 -40 30 -16 M -36 4 Q 0 -18 38 8" fill="none" stroke="${S.hairSh}" stroke-width="4"/>` })}</g>`;
      s += `<rect x="${-34 - t * 20}" y="-112" width="68" height="14" rx="7" fill="#E9B53E" stroke="${LINE}" stroke-width="4" opacity="0"/>`;
    }
    // ears
    [-1, 1].forEach((sd) => {
      const vis = 1 - Math.max(0, sd * t) * 0.95;
      if (vis < 0.2) return;
      s += `<g transform="translate(${sd * 100 - t * 14} 14) scale(${r(vis)} 1)"><ellipse rx="16" ry="22" fill="${S.skin}" stroke="${LINE}" stroke-width="${LW - 1}"/><path d="M ${sd * -2} -8 q ${sd * 8} 8 0 16" fill="none" stroke="${S.skinSh}" stroke-width="4"/></g>`;
    });
    s += cel(hd, S.skin, S.skinSh, { sx: -16 - t * 4, sy: -8 });
    // blush
    [-1, 1].forEach((sd) => s += `<ellipse cx="${sd * 60 + fx * 1.1}" cy="44" rx="16" ry="9" fill="${S.blush}" opacity=".45"/>`);
    // beard (Marc)
    if (S.beard) {
      const bx = fx * 0.6;
      const bd = `M -104 0 C -104 40 -96 70 -70 92 C -44 116 -18 128 ${bx} 130 C 18 128 44 116 70 92 C 96 70 104 40 104 0 C 92 10 86 44 66 56 C 44 66 ${bx + 30} 52 ${bx} 54 C ${bx - 30} 52 -44 66 -66 56 C -86 44 -92 10 -104 0 Z`;
      s += cel(bd, S.hair, S.hairSh, { sx: -10, sy: -10, inner: `<path d="M -60 80 q 6 10 14 4 M 40 86 q 8 8 14 -2 M -12 112 q 8 8 16 0" fill="none" stroke="${S.hairSh}" stroke-width="4" stroke-linecap="round"/>` });
    }
    // mouth
    s += hmouth(S, f, fx * 1.05, S.beard ? 64 : 60);
    // moustache (Marc)
    if (S.beard) {
      const m = fx * 1.05;
      s += `<path d="M ${m - 46} 52 C ${m - 40} 30 ${m - 14} 30 ${m} 38 C ${m + 14} 30 ${m + 40} 30 ${m + 46} 52 C ${m + 30} 46 ${m + 14} 48 ${m} 50 C ${m - 14} 48 ${m - 30} 46 ${m - 46} 52 Z" fill="${S.hair}" stroke="${LINE}" stroke-width="4.5" stroke-linejoin="round"/>`;
    }
    // nose
    s += `<path d="M ${nx - 13} 30 C ${nx - 14} 14 ${nx + 14} 14 ${nx + 13} 30 C ${nx + 12} 40 ${nx - 12} 40 ${nx - 13} 30 Z" fill="${S.skinSh}" opacity=".9"/><ellipse cx="${nx - 4}" cy="22" rx="5" ry="3" fill="#fff" opacity=".4"/>`;
    // eyes
    [-1, 1].forEach((sd) => {
      const sc = sd * t < 0 ? 1 + 0.05 * Math.abs(t) : 1 - 0.28 * Math.abs(t);
      s += heye(S, sd * 37 + fx * (sd * t < 0 ? 0.8 : 1.15), 2, sc, f, sd);
    });
    // glasses
    if (S.glasses) {
      const gx = (sd) => sd * 38 + fx * (sd * t < 0 ? 0.8 : 1.15);
      [-1, 1].forEach((sd) => {
        const sc = sd * t < 0 ? 1 : 1 - 0.28 * Math.abs(t);
        s += `<ellipse cx="${r(gx(sd))}" cy="2" rx="${r(31 * sc)}" ry="29" fill="#DDEBFA" fill-opacity=".14" stroke="${S.glasses}" stroke-width="5.5"/>`;
        s += `<path d="M ${r(gx(sd) - 16 * sc)} -14 l 10 -6" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
      });
      s += `<path d="M ${r(gx(-1) + 30)} -2 Q ${r((gx(-1) + gx(1)) / 2)} -10 ${r(gx(1) - 30)} -2" fill="none" stroke="${S.glasses}" stroke-width="5"/>`;
    }
    // brows
    [-1, 1].forEach((sd) => {
      const b = (sd < 0 ? f.browL : f.browR) || {};
      const sc = sd * t < 0 ? 1 : 1 - 0.3 * Math.abs(t);
      const x = sd * 38 + fx * (sd * t < 0 ? 0.8 : 1.15);
      s += `<g transform="translate(${r(x)} ${(S.glasses ? -42 : -34) + (b.dy || 0)}) rotate(${(b.rot || 0) * -sd}) scale(${r(sc)} 1)"><path d="M -17 3 C -11 -5 11 -6 18 1 C 13 4 -11 6 -17 3 Z" fill="${S.hairSh}" stroke="${S.hairSh}" stroke-width="4" stroke-linejoin="round"/></g>`;
    });
    // front hair
    if (S.femme) {
      const hx = t * 16;
      s += cel(`M -108 10 C -118 -70 -70 -118 0 -118 C 70 -118 118 -70 108 10 C 100 -30 84 -60 56 -74 C 30 -40 -10 -40 -40 -62 C -60 -40 -90 -26 -108 10 Z`.replace(/(-?\d+) (-?\d+)/g, (m, x, y) => `${r(+x + hx * (1 - Math.abs(+x) / 140))} ${y}`), S.hair, S.hairSh, {
        sx: -8, sy: -8, inner: `<path d="M ${-50 + hx} -100 Q ${-20 + hx} -90 ${10 + hx} -104" fill="none" stroke="${S.hairLt}" stroke-width="7" stroke-linecap="round" opacity=".8"/>`
      });
      // loose strand
      s += `<path d="M ${94 + hx} -10 C ${104 + hx} 20 ${98 + hx} 44 ${90 + hx} 58" fill="none" stroke="${LINE}" stroke-width="${10 + LW}" stroke-linecap="round"/><path d="M ${94 + hx} -10 C ${104 + hx} 20 ${98 + hx} 44 ${90 + hx} 58" fill="none" stroke="${S.hair}" stroke-width="10" stroke-linecap="round"/>`;
    } else {
      const hx = t * 14;
      s += cel(`M -106 0 C -112 -80 -70 -126 0 -126 C 70 -126 112 -80 106 0 C 100 -40 92 -56 80 -66 C 50 -60 20 -70 4 -86 C -14 -70 -50 -62 -80 -66 C -92 -56 -100 -40 -106 0 Z`.replace(/(-?\d+) (-?\d+)/g, (m, x, y) => `${r(+x + hx * (1 - Math.abs(+x) / 140))} ${y}`), S.hair, S.hairSh, { sx: -8, sy: -8, inner: `<path d="M ${-40 + hx} -108 Q ${10 + hx} -120 ${60 + hx} -96" fill="none" stroke="${S.hairLt}" stroke-width="7" stroke-linecap="round" opacity=".8"/>` });
    }
    if (S.chapeau) s += chapeau(S.chapeau, t * 16);
    return s;
  }

  // coiffes de métier (épisodes 15 à 26)
  function chapeau(c, hx) {
    const st = `stroke="${LINE}" stroke-width="${LW}" stroke-linejoin="round"`;
    const bombe = (col, sh, inner = '') => cel(`M ${-112 + hx * .3} -46 C ${-116 + hx} -132 ${-56 + hx} -170 ${hx} -170 C ${56 + hx} -170 ${116 + hx} -132 ${112 + hx * .3} -46 Q 0 -74 ${-112 + hx * .3} -46 Z`, col, sh, { inner });
    if (c === 'casque') return bombe('#F4B92E', '#C98A12', `<path d="M ${hx - 26} -172 Q ${hx - 34} -110 ${hx - 26} -58 M ${hx + 26} -172 Q ${hx + 34} -110 ${hx + 26} -58" fill="none" stroke="#C98A12" stroke-width="7"/>`) + `<path d="M ${-132 + hx} -44 Q ${hx} -84 ${132 + hx} -44 Q ${134 + hx} -28 ${118 + hx} -28 Q ${hx} -62 ${-118 + hx} -28 Q ${-134 + hx} -28 ${-132 + hx} -44 Z" fill="#F4B92E" ${st}/>`;
    if (c.startsWith('casquette:')) { const [, a, b, ic] = c.split(':'); return bombe(a, b, `<circle cx="${hx}" cy="-168" r="9" fill="${b}"/>`) + `<path d="M ${-84 + hx * 2} -56 Q ${hx * 2} -92 ${84 + hx * 2} -56 Q ${60 + hx * 3} -26 ${hx * 3} -28 Q ${-60 + hx * 3} -26 ${-84 + hx * 2} -56 Z" fill="${b}" ${st}/><circle cx="${hx * 1.6}" cy="-112" r="24" fill="#fff" ${st}/>` + (ic === 'volant' ? `<g transform="translate(${hx * 1.6} -112)" fill="none" stroke="${a}" stroke-width="5"><circle r="14"/><path d="M -14 -2 h 28 M 0 0 v 14"/></g>` : ic === 'vague' ? `<path d="M -16 -5 q 8 -9 16 0 t 16 0 M -16 8 q 8 -9 16 0 t 16 0" transform="translate(${hx * 1.6} -112)" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round"/>` : ic === 'patte' ? `<g fill="${a}" transform="translate(${hx * 1.6} -110)"><ellipse cy="6" rx="9" ry="7.500"/><circle cx="-11" cy="-3" r="4"/><circle cx="-4" cy="-10" r="4"/><circle cx="4.500" cy="-10" r="4"/><circle cx="11" cy="-3" r="4"/></g>` : ic === 'maison' ? `<path d="M ${hx * 1.6 - 14} -111 l 14 -13 l 14 13 m -24 -2 v 14 h 20 v -14" fill="none" stroke="${a}" stroke-width="5" stroke-linejoin="round"/>` : ic === 'flamme' ? `<path d="M 0 -14 c 2 7 11 9 11 18 a 11 11 0 0 1 -22 0 c 0 -5 4 -7 5 -10 c 2 2 3 2 4 4 c 2 -5 1 -8 2 -12 z" transform="translate(${hx * 1.6} -112)" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ic === 'feuille' ? `<path d="M -12 10 c -2 -16 8 -22 24 -21 c 1 16 -6 24 -20 21 m -5 4 l 15 -15" transform="translate(${hx * 1.6} -112)" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ic === 'souris' ? `<path d="M 13 6 c -3 6 -18 7 -24 3 c -1 -9 6 -13 13 -11 c 5 1 9 4 11 8 m -13 -8 a 5 5 0 1 1 7 0" transform="translate(${hx * 1.6} -112)" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ic === 'volet' ? `<path d="M -12 -12 h 24 M -12 -4 h 24 M -12 4 h 24 M -12 12 h 24" transform="translate(${hx * 1.6} -112)" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ic === 'ecran' ? `<path d="M -13 -11 h 26 v 17 h -26 z M -6 13 h 12" transform="translate(${hx * 1.6} -112)" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ic === 'cle' ? `<path d="M -11 11 l 13 -13 m -2 -5 a 8 8 0 1 0 9 9" transform="translate(${hx * 1.6} -112)" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ic === 'taxi' ? `<text x="${hx * 1.6}" y="-106" text-anchor="middle" font-family="Bangers" font-size="19" fill="#1B1B1F">TAXI</text>` : ic === 'carreau' ? `<path d="M ${hx * 1.6 - 11} -123 h 22 v 22 h -22 z m 11 0 v 22 m -11 -11 h 22" fill="none" stroke="${a}" stroke-width="5"/>` : `<path d="M ${hx * 1.6 - 12} -121 h 24 v 19 h -24 z m 12 0 v 9" fill="none" stroke="${a}" stroke-width="5.500"/>`); }
    if (c.startsWith('calot:')) { const [, a, b, l] = c.split(':'); return cel(`M ${-104 + hx * .4} -56 L ${-92 + hx} -150 Q ${hx} -186 ${92 + hx} -150 L ${104 + hx * .4} -56 Q ${hx} -88 ${-104 + hx * .4} -56 Z`, a, b) + `<path d="M ${-108 + hx * .4} -84 Q ${hx} -116 ${108 + hx * .4} -84 L ${106 + hx * .3} -46 Q ${hx} -78 ${-106 + hx * .3} -46 Z" fill="${l}" ${st}/>`; }
    if (c === 'fleur') return `<path d="M ${-110 + hx * .3} -70 Q ${hx} -110 ${110 + hx * .3} -70 L ${108 + hx * .3} -38 Q ${hx} -76 ${-108 + hx * .3} -38 Z" fill="#F6D3E0" ${st}/><g transform="translate(${66 + hx * .6} -92)">${[0, 72, 144, 216, 288].map((q) => `<ellipse cx="0" cy="-22" rx="16" ry="20" fill="#E9658F" ${st} transform="rotate(${q})"/>`).join('')}<circle r="13" fill="#F4CF57" ${st}/></g>`;
    if (c === 'toque') return cel(`M ${-92 + hx * .8} -78 C ${-150 + hx} -112 ${-138 + hx} -190 ${-74 + hx} -184 C ${-56 + hx} -232 ${54 + hx} -232 ${74 + hx} -184 C ${138 + hx} -190 ${150 + hx} -112 ${92 + hx * .8} -78 Z`, '#FFFFFF', '#D9D3C6', { inner: `<path d="M ${hx - 36} -92 Q ${hx - 44} -140 ${hx - 34} -172 M ${hx + 36} -92 Q ${hx + 44} -140 ${hx + 34} -172" fill="none" stroke="#CFC8B8" stroke-width="7"/>` }) + `<path d="M ${-104 + hx * .4} -96 Q ${hx} -124 ${104 + hx * .4} -96 L ${106 + hx * .3} -52 Q ${hx} -82 ${-106 + hx * .3} -52 Z" fill="#FFFFFF" ${st}/>`;
    if (c === 'bandeau') return `<path d="M ${-110 + hx * .3} -66 Q ${hx} -104 ${110 + hx * .3} -66 L ${108 + hx * .3} -30 Q ${hx} -66 ${-108 + hx * .3} -30 Z" fill="#D9481C" ${st}/><path d="M ${-104 + hx * .3} -48 Q ${hx} -85 ${104 + hx * .3} -48" fill="none" stroke="#fff" stroke-width="7"/>`;
    if (c === 'beret') return cel(`M ${-116 + hx * .5} -62 C ${-168 + hx} -130 ${-60 + hx} -178 ${22 + hx} -170 C ${120 + hx} -166 ${168 + hx} -108 ${112 + hx * .5} -58 Q ${hx} -100 ${-116 + hx * .5} -62 Z`, '#4B2F58', '#341E40', { inner: `<path d="M ${-70 + hx} -124 Q ${hx} -156 ${70 + hx} -138" fill="none" stroke="#7A4E8C" stroke-width="8" stroke-linecap="round"/>` }) + `<path d="M ${20 + hx} -170 q 4 -14 14 -18" fill="none" stroke="${LINE}" stroke-width="11" stroke-linecap="round"/>`;
    if (c === 'peigne') return `<g transform="translate(${112 + hx * .3} -70) rotate(-52)"><path d="M -62 -13 H 62 V 0 H -62 Z ${Array.from({ length: 10 }, (_, i) => `M ${-60 + i * 12.6} 0 h 7 v 20 h -7 Z`).join(' ')}" fill="#B2346B" ${st.replace(/stroke-width="[^"]*"/, 'stroke-width="4"')}/></g>`;
    if (c === 'casquette') return bombe('#1F55B0', '#153C80', `<circle cx="${hx}" cy="-168" r="9" fill="#153C80"/>`) + `<path d="M ${-84 + hx * 2} -56 Q ${hx * 2} -92 ${84 + hx * 2} -56 Q ${60 + hx * 3} -26 ${hx * 3} -28 Q ${-60 + hx * 3} -26 ${-84 + hx * 2} -56 Z" fill="#153C80" ${st}/><circle cx="${hx * 1.6}" cy="-112" r="24" fill="#fff" ${st}/><path d="M ${hx * 1.6 - 9} -103 l 14 -14 m -3 -6 a 8 8 0 1 0 9 9" fill="none" stroke="#1F55B0" stroke-width="7" stroke-linecap="round"/>`;
    if (c === 'peintre') return bombe('#FBF8F0', '#D6CFC0', `<ellipse cx="${hx - 50}" cy="-118" rx="20" ry="13" fill="#6B3FA8"/><ellipse cx="${hx + 34}" cy="-138" rx="17" ry="12" fill="#E2A52E"/><ellipse cx="${hx + 66}" cy="-92" rx="13" ry="10" fill="#D9523C"/>`) + `<path d="M ${-88 + hx * 2} -56 Q ${hx * 2} -90 ${88 + hx * 2} -56 Q ${60 + hx * 3} -30 ${hx * 3} -32 Q ${-60 + hx * 3} -30 ${-88 + hx * 2} -56 Z" fill="#E9E3D4" ${st}/>`;
    if (c === 'paille') return `<ellipse cx="${hx * .6}" cy="-62" rx="186" ry="36" fill="#E3B95C" ${st}/>` + cel(`M ${-90 + hx} -66 C ${-88 + hx} -150 ${-46 + hx} -174 ${hx} -174 C ${46 + hx} -174 ${88 + hx} -150 ${90 + hx} -66 Q ${hx} -40 ${-90 + hx} -66 Z`, '#F0CD78', '#CF9F42', { inner: `<path d="M ${-100 + hx} -84 Q ${hx} -56 ${100 + hx} -84" fill="none" stroke="#2C7A3B" stroke-width="22"/>` });
    if (c === 'crayon') return `<g transform="translate(${116 + hx * .3} -66) rotate(-38) scale(.92)"><path d="M -62 -9 L 48 -9 L 68 0 L 48 9 L -62 9 Z" fill="#F2A93B" ${st}/><path d="M 48 -9 L 68 0 L 48 9 Z" fill="#F6DDB4" ${st}/><rect x="-64" y="-9" width="16" height="18" fill="#D9523C" ${st}/></g>`;
    return '';
  }

  function heye(S, cx, cy, sc, f, sd) {
    const k = id('e');
    const rx = 15.5 * sc, ry = 19;
    const lid = Math.min(1, Math.max(0, (sd < 0 ? f.lidL : f.lidR) ?? 0.08));
    const low = Math.min(1, Math.max(0, (sd < 0 ? f.lowL : f.lowR) ?? 0));
    if (lid > 0.96 || lid + low * 0.7 > 0.98) {
      return `<path d="M ${r(cx - rx)} ${cy + 2} Q ${r(cx)} ${cy - 12} ${r(cx + rx)} ${cy + 2}" fill="none" stroke="${LINE}" stroke-width="5.5" stroke-linecap="round"/>`;
    }
    const px = (f.px || 0) * 6 * sc, py = (f.py || 0) * 6;
    const ly = cy - ry + lid * ry * 2, by = cy + ry - low * ry * 1.3;
    let inside = `<ellipse cx="${r(cx)}" cy="${cy}" rx="${r(rx)}" ry="${ry}" fill="#FFFDF8"/>
      <ellipse cx="${r(cx + px)}" cy="${cy + py + 2}" rx="${r(10.5 * sc)}" ry="12" fill="${S.eye}"/>
      <circle cx="${r(cx + px + 3.5 * sc)}" cy="${cy + py - 3}" r="3.8" fill="#fff"/>
      <path d="M ${r(cx - rx - 3)} ${cy - ry - 4} L ${r(cx + rx + 3)} ${cy - ry - 4} L ${r(cx + rx + 3)} ${r(ly)} Q ${r(cx)} ${r(ly + 5)} ${r(cx - rx - 3)} ${r(ly)} Z" fill="${S.skin}"/>`;
    if (lid > 0.02) inside += `<path d="M ${r(cx - rx - 3)} ${r(ly)} Q ${r(cx)} ${r(ly + 5)} ${r(cx + rx + 3)} ${r(ly)}" fill="none" stroke="${LINE}" stroke-width="4"/>`;
    if (low > 0.02) inside += `<path d="M ${r(cx - rx - 3)} ${cy + ry + 4} L ${r(cx + rx + 3)} ${cy + ry + 4} L ${r(cx + rx + 3)} ${r(by)} Q ${r(cx)} ${r(by - 7)} ${r(cx - rx - 3)} ${r(by)} Z" fill="${S.skin}"/><path d="M ${r(cx - rx - 3)} ${r(by)} Q ${r(cx)} ${r(by - 7)} ${r(cx + rx + 3)} ${r(by)}" fill="none" stroke="${LINE}" stroke-width="3.5"/>`;
    return `<clipPath id="${k}"><ellipse cx="${r(cx)}" cy="${cy}" rx="${r(rx)}" ry="${ry}"/></clipPath><g clip-path="url(#${k})">${inside}</g>
      <ellipse cx="${r(cx)}" cy="${cy}" rx="${r(rx)}" ry="${ry}" fill="none" stroke="${LINE}" stroke-width="4.5"/>
      <path d="M ${r(cx + sd * rx * 0.6)} ${cy - ry - 2} l ${sd * 6} -6" stroke="${LINE}" stroke-width="4" stroke-linecap="round" opacity="${S.beard ? 0 : 1}"/>`;
  }

  function hmouth(S, f, mx, my) {
    const m = f.mouth || 'smile', o = f.mouthOpen ?? 1;
    const ln = (d, w = 4.5) => `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (m === 'open') {
      const dep = my + 6 + 26 * o, k = id('m');
      const d = `M ${mx - 24} ${my} Q ${mx} ${my + 4} ${mx + 24} ${my} C ${mx + 22} ${dep - 6} ${mx + 10} ${dep} ${mx} ${dep} C ${mx - 10} ${dep} ${mx - 22} ${dep - 6} ${mx - 24} ${my} Z`;
      return `<clipPath id="${k}"><path d="${d}"/></clipPath><path d="${d}" fill="#4A1B14"/><g clip-path="url(#${k})"><rect x="${mx - 24}" y="${my - 4}" width="48" height="9" fill="#fff"/><ellipse cx="${mx + 2}" cy="${dep}" rx="15" ry="8" fill="#D56A5C"/></g><path d="${d}" fill="none" stroke="${LINE}" stroke-width="4.5" stroke-linejoin="round"/>`;
    }
    if (m === 'o') return `<ellipse cx="${mx}" cy="${my + 8}" rx="${9 + 3 * o}" ry="${10 + 6 * o}" fill="#4A1B14" stroke="${LINE}" stroke-width="4.5"/>`;
    if (m === 'flat') return ln(`M ${mx - 16} ${my + 4} L ${mx + 16} ${my + 4}`);
    if (m === 'frown') return ln(`M ${mx - 18} ${my + 10} Q ${mx} ${my - 2} ${mx + 18} ${my + 10}`);
    if (m === 'worried') return ln(`M ${mx - 18} ${my + 8} Q ${mx - 9} ${my + 2} ${mx} ${my + 6} Q ${mx + 9} ${my + 10} ${mx + 18} ${my + 4}`);
    if (m === 'smirk') return ln(`M ${mx - 18} ${my + 4} Q ${mx + 2} ${my + 12} ${mx + 22} ${my - 4}`);
    return ln(`M ${mx - 22} ${my} Q ${mx} ${my + 18} ${mx + 22} ${my}`) + ln(`M ${mx - 25} ${my - 3} L ${mx - 20} ${my + 1} M ${mx + 25} ${my - 3} L ${mx + 20} ${my + 1}`, 3.5);
  }

  window.Human = function (kind, p = {}) {
    LW = 6.5 * (p.lw ?? 1);
    const S = SPECS[kind];
    const P = Object.assign({ x: 0, y: 0, s: 1, flip: 1, lean: 0, bob: 0, air: 0, shadow: true }, p);
    const H = { hipY: 186, shoulderY: 356 };
    const h = Object.assign({ rot: 0, turn: 0, dy: 0 }, p.head || {});
    const f = Object.assign({ mouth: 'smile' }, p.face || {});
    const aL = Object.assign({ sh: 10, el: -8, hand: 'relax' }, p.armL || {});
    const aR = Object.assign({ sh: 10, el: -8, hand: 'relax' }, p.armR || {});
    const lL = Object.assign({ hip: 7, knee: -5 }, p.legL || {});
    const lR = Object.assign({ hip: 3, knee: -1 }, p.legR || {});
    const drop = p.sit ? 74 : 0; // sitting lowers the pelvis
    let body = '';
    body += `<g transform="translate(0 ${drop})">`;
    if (!aL.front) body += arm(aL, -1, S, H);
    if (!aR.front) body += arm(aR, 1, S, H);
    body += '</g>';
    body += `<g transform="translate(0 ${drop})">` + leg(p.sit ? Object.assign({ k: 0.3, hip: 10, knee: -8 }, p.legL || {}) : lL, -1, S, H) + leg(p.sit ? Object.assign({ k: 0.3, hip: 8, knee: -6 }, p.legR || {}) : lR, 1, S, H) + '</g>';
    body += `<g transform="translate(0 ${drop})">`;
    if (p.sit) { const hp = S.hip + 16, y0 = -H.hipY + 4; body += `<path d="M ${-hp} ${y0} L ${hp} ${y0} L ${hp + 4} ${y0 + 34} Q ${hp} ${y0 + 56} ${hp - 40} ${y0 + 56} L ${-hp + 40} ${y0 + 56} Q ${-hp} ${y0 + 56} ${-hp - 4} ${y0 + 34} Z" fill="${S.pants}" stroke="${LINE}" stroke-width="${LW}" stroke-linejoin="round"/><path d="M 0 ${y0 + 10} L 0 ${y0 + 54}" stroke="${S.pantsSh}" stroke-width="5"/>`; }
    body += torso(S, H, kind);
    // neck
    body += `<path d="M -22 ${-H.shoulderY - 30} L 22 ${-H.shoulderY - 30} L 24 ${-H.shoulderY - 2} L -24 ${-H.shoulderY - 2} Z" fill="${S.skinSh}" stroke="${LINE}" stroke-width="${LW}"/>`;
    body += `<g transform="translate(0 ${-H.shoulderY - 12 + h.dy}) rotate(${h.rot}) scale(1.12) translate(0 -100)">${head(S, h, f, kind)}</g>`;
    if (aL.front) body += arm(aL, -1, S, H);
    if (aR.front) body += arm(aR, 1, S, H);
    body += '</g>';
    const k = S.height;
    const shadow = P.shadow ? `<ellipse cx="0" cy="2" rx="${120 * (p.sit ? 1.3 : 1)}" ry="14" fill="#1a0f08" opacity=".26" filter="url(#gsoft)"/>` : '';
    return `<g transform="translate(${P.x} ${P.y}) scale(${P.s * P.flip * k} ${P.s * k})">${shadow}
      <g transform="translate(0 ${-(P.air || 0)}) rotate(${P.lean}) translate(0 ${P.bob})">${body}</g></g>`;
  };
  window.Human.SPECS = SPECS;
  window.Human.META = META;
  // local (character space) point -> world, mirroring the transform chain in Human()
  window.Human.world = function (kind, p, lx, ly) {
    const k = SPECS[kind].height, s = (p.s ?? 1) * k, fl = p.flip ?? 1;
    const a = (p.lean || 0) * D2R;
    let x = lx, y = ly + (p.bob || 0) + (p.sit ? 74 : 0);
    const xr = x * Math.cos(a) - y * Math.sin(a), yr = x * Math.sin(a) + y * Math.cos(a);
    return { x: (p.x || 0) + s * fl * xr, y: (p.y || 0) + s * (yr - (p.air || 0)) };
  };
})();
