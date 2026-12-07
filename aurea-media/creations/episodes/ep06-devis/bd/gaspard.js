// Gaspard — Aurea Media mascot, relift v1. Vector rig rendered as SVG.
// Local space: origin at feet (ground), y up = negative. Natural height ≈ 600u.
(function () {
  const C = {
    line: '#2A1810',
    fur: '#9C5A31', furSh: '#723E1E', furDk: '#5E321A',
    paw: '#86492A', pawSh: '#673619',
    cream: '#F4E3C6', creamSh: '#DCBE94',
    nose: '#2F1D17', noseLt: '#7A5546',
    eyeW: '#FFFDF8', eyeSh: '#E9DFD0', iris: '#5C3416', irisLt: '#8A5528', pupil: '#170C07',
    brow: '#3B2014',
    helmet: '#E9B53E', helmetSh: '#C08720', helmetLt: '#FBE29A', ridge: '#F6D47E', ridgeSh: '#D9A23A',
    navy: '#1F2B49', navySh: '#141C33', navyLt: '#33456F', stitch: '#E8D3A6',
    scarf: '#C8832A', scarfSh: '#9E6119', scarfDot: '#F3DDB0',
    gold: '#DDAE45', goldSh: '#B4862A', leather: '#A4612F', leatherSh: '#7C4320', canvas: '#22304F', canvasSh: '#172138', canvasLt: '#34476F',
    tail: '#5A3520', tailSh: '#3F2414', tailHatch: '#7B4F33',
    blush: '#E5846A', mouth: '#4A1B14', tongue: '#D56A5C', teeth: '#FFF9EF', teethSh: '#E8D8BC',
    foot: '#6B3A1F', footSh: '#52290F',
    wood: '#EBCB91', graphite: '#2B2B2B'
  };
  const LW = 6.5; // master line weight
  let N = 0;
  const id = (p) => `g${p}${++N}`;
  const r = (v) => Math.round(v * 100) / 100;
  const D2R = Math.PI / 180;

  // Cel shading: shape filled with shadow, lit area = same shape shifted toward the light (up-left).
  function cel(d, base, sh, o = {}) {
    const k = id('c');
    const sx = o.sx ?? -16, sy = o.sy ?? -12;
    const lw = o.lw ?? LW;
    return `<clipPath id="${k}"><path d="${d}"/></clipPath>
      ${window.BD ? `<pattern id="${k}p" patternUnits="userSpaceOnUse" width="9" height="9" patternTransform="rotate(28)"><rect width="9" height="9" fill="${base}"/><circle cx="4.5" cy="4.5" r="${window.BD.dot || 2.5}" fill="${sh}"/></pattern>` : ''}
      <g clip-path="url(#${k})"><path d="${d}" fill="${window.BD ? `url(#${k}p)` : sh}"/>
      <path d="${d}" fill="${base}" transform="translate(${sx} ${sy})"/>${o.inner || ''}</g>
      ${lw ? `<path d="${d}" fill="none" stroke="${o.stroke || C.line}" stroke-width="${lw}" stroke-linejoin="round"/>` : ''}`;
  }

  // ---------- HANDS (local: wrist at 0,0, hand extends toward +y) ----------
  function hand(type, side) {
    const pcs = [];
    const cap = (x1, y1, x2, y2, w) => pcs.push({ t: 'l', x1, y1, x2, y2, w });
    const circ = (cx, cy, rr) => pcs.push({ t: 'c', cx, cy, rr });
    const inner = -side; // thumb on the body side for relaxed/open hands
    let det = '';
    if (type === 'open' || type === 'wave') {
      circ(0, 18, 17);
      cap(-9, 26, -15, 46, 12); cap(0, 28, 0, 51, 12.5); cap(9, 26, 15, 46, 12);
      cap(inner * 12, 14, inner * 27, 24, 11.5);
    } else if (type === 'relax') {
      circ(0, 18, 16.5);
      cap(-8, 26, -9, 42, 12); cap(1, 28, 2, 44, 12.5); cap(9, 25, 11, 39, 11.5);
      cap(inner * 11, 14, inner * 20, 28, 11);
    } else if (type === 'point') {
      circ(0, 18, 18);
      cap(0, 26, 0, 56, 12);
      cap(-side * 12, 12, -side * 20, 24, 11.5);
      det = `<path d="M ${-side * 8} 32 q ${side * 6} 6 ${side * 12} 0" fill="none" stroke="${C.pawSh}" stroke-width="3" stroke-linecap="round"/>`;
    } else if (type === 'thumb') {
      circ(0, 20, 19);
      cap(side * 8, 14, side * 32, 14, 12.5);
      det = `<path d="M -10 28 q 5 6 10 0 M 0 29 q 5 6 10 0" fill="none" stroke="${C.pawSh}" stroke-width="3" stroke-linecap="round"/>`;
    } else { // fist
      circ(0, 20, 19.5);
      det = `<path d="M -11 30 q 5.5 6 11 0 M 0 31 q 5.5 6 11 0" fill="none" stroke="${C.pawSh}" stroke-width="3" stroke-linecap="round"/>`;
    }
    let out = '', fill = '';
    pcs.forEach((p) => {
      if (p.t === 'c') {
        out += `<circle cx="${p.cx}" cy="${p.cy}" r="${p.rr + LW * 0.75}" fill="${C.line}"/>`;
        fill += `<circle cx="${p.cx}" cy="${p.cy}" r="${p.rr}" fill="${C.paw}"/>`;
      } else {
        out += `<line x1="${r(p.x1)}" y1="${r(p.y1)}" x2="${r(p.x2)}" y2="${r(p.y2)}" stroke="${C.line}" stroke-width="${p.w + LW * 1.5}" stroke-linecap="round"/>`;
        fill += `<line x1="${r(p.x1)}" y1="${r(p.y1)}" x2="${r(p.x2)}" y2="${r(p.y2)}" stroke="${C.paw}" stroke-width="${p.w}" stroke-linecap="round"/>`;
      }
    });
    det += `<circle cx="${5 * side}" cy="22" r="11" fill="${C.pawSh}" opacity=".3"/>`;
    return `<g>${out}${fill}${det}</g>`;
  }

  // ---------- ARM ----------
  // side: -1 screen-left, +1 screen-right. sh: shoulder angle from straight down, + = outward/up.
  function arm(a, side) {
    const U = 74, F = 68;
    const S = { x: side * 100, y: -246 };
    const d1 = a.sh * D2R, d2 = (a.sh + a.el) * D2R;
    const E = { x: S.x + side * Math.sin(d1) * U, y: S.y + Math.cos(d1) * U };
    const W = { x: E.x + side * Math.sin(d2) * F, y: E.y + Math.cos(d2) * F };
    const Cc = { x: 2 * E.x - (S.x + W.x) / 2, y: 2 * E.y - (S.y + W.y) / 2 };
    const d = `M ${r(S.x)} ${r(S.y)} Q ${r(Cc.x)} ${r(Cc.y)} ${r(W.x)} ${r(W.y)}`;
    const ang = Math.atan2(W.y - E.y, W.x - E.x) / D2R - 90 + (a.hrot || 0) * side;
    const w = 27;
    return `<g>
      <path d="${d}" fill="none" stroke="${C.line}" stroke-width="${w + LW * 2}" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${C.furSh}" stroke-width="${w}" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${C.fur}" stroke-width="${w - 9}" stroke-linecap="round" transform="translate(${-3 * side - 1} -3)"/>
      <g transform="translate(${r(W.x)} ${r(W.y)}) rotate(${r(ang)}) scale(1.3)">${hand(a.hand || 'open', side)}</g>
    </g>`;
  }

  // ---------- TAIL ----------
  function tail(angle) {
    const d = 'M 0 -14 C 40 -34 118 -52 170 -36 C 210 -22 208 22 170 34 C 122 48 40 32 0 14 Z';
    const k = id('t');
    let hatch = '';
    for (let x = 20; x < 220; x += 19) hatch += `M ${x} -60 L ${x + 34} 60 M ${x + 34} -60 L ${x} 60 `;
    return `<g transform="translate(48 -74) rotate(${angle})">
      <clipPath id="${k}"><path d="${d}"/></clipPath>
      <g clip-path="url(#${k})"><path d="${d}" fill="${C.tailSh}"/><path d="${d}" fill="${C.tail}" transform="translate(-6 -9)"/>
      <path d="${hatch}" stroke="${C.tailHatch}" stroke-width="2.6" opacity=".5"/></g>
      <path d="${d}" fill="none" stroke="${C.line}" stroke-width="${LW}" stroke-linejoin="round"/></g>`;
  }

  // ---------- FEET ----------
  function feet(lg) {
    const one = (sd, lift) => {
      const x = sd * 60, y = -11 - lift;
      const d = `M ${x - 46} ${y + 4} C ${x - 48} ${y - 22} ${x + 44} ${y - 24} ${x + 48} ${y + 2} C ${x + 50} ${y + 16} ${x - 44} ${y + 20} ${x - 46} ${y + 4} Z`;
      const toes = `<path d="M ${x - 18 + sd * 14} ${y + 10} q 4 -10 8 0 M ${x - 4 + sd * 14} ${y + 11} q 4 -10 8 0" fill="none" stroke="${C.footSh}" stroke-width="3" stroke-linecap="round"/>`;
      const lx = sd * 44;
      const leg = `<path d="M ${lx - 26} ${-70 - lift * 0.5} L ${lx + 26} ${-70 - lift * 0.5} L ${x + 24} ${y - 4} L ${x - 24} ${y - 4} Z" fill="${C.furSh}" stroke="${C.line}" stroke-width="${LW}" stroke-linejoin="round"/>`;
      return leg + cel(d, C.foot, C.footSh, { sx: -6, sy: -6 }) + toes;
    };
    return one(-1, lg.l || 0) + one(1, lg.r || 0);
  }

  // ---------- TORSO ----------
  function torso(p) {
    const d = 'M -64 -304 C -112 -298 -126 -236 -126 -168 C -126 -100 -104 -36 0 -34 C 104 -36 126 -100 126 -168 C 126 -236 112 -298 64 -304 Z';
    const k = id('b');
    let inner = '';
    inner += `<ellipse cx="0" cy="-240" rx="72" ry="66" fill="${C.cream}"/>`;
    inner += `<ellipse cx="18" cy="-232" rx="72" ry="66" fill="${C.creamSh}" opacity=".0"/>`;
    inner += `<ellipse cx="6" cy="-300" rx="90" ry="24" fill="${C.furDk}" opacity=".45"/>`;
    // waist strap around the body (leather)
    inner += `<path d="M -140 -186 Q 0 -168 140 -186 L 140 -168 Q 0 -150 -140 -168 Z" fill="${C.leather}" stroke="${C.line}" stroke-width="4"/>`;
    const ap = 'M -50 -240 Q 0 -244 50 -240 L 56 -186 C 88 -182 100 -160 100 -130 L 100 -56 Q 100 -38 82 -38 L -82 -38 Q -100 -38 -100 -56 L -100 -130 C -100 -160 -88 -182 -56 -186 Z';
    const apIn = 'M -40 -230 Q 0 -233 40 -230 L 45 -178 C 76 -174 89 -156 89 -130 L 89 -60 Q 89 -49 78 -49 L -78 -49 Q -89 -49 -89 -60 L -89 -130 C -89 -156 -76 -174 -45 -178 Z';
    const strap = (sd) => `M ${sd * 42} -238 C ${sd * 50} -262 ${sd * 58} -286 ${sd * 60} -306`;
    const straps = [-1, 1].map((sd) => `<path d="${strap(sd)}" fill="none" stroke="${C.line}" stroke-width="${15 + LW * 2}"/>
      <path d="${strap(sd)}" fill="none" stroke="${C.leather}" stroke-width="15"/>`).join('');
    const rivet = (x, y, rr = 6.5) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${C.gold}" stroke="${C.line}" stroke-width="3"/><circle cx="${x - 2}" cy="${y - 2}" r="2.2" fill="#FFF1C9"/>`;
    const k2 = id('a');
    const pocket = 'M -66 -128 L 66 -128 L 62 -70 Q 61 -62 52 -62 L -52 -62 Q -61 -62 -62 -70 Z';
    const apron = `<clipPath id="${k2}"><path d="${ap}"/></clipPath>
      <g clip-path="url(#${k2})"><path d="${ap}" fill="${C.canvasSh}"/><path d="${ap}" fill="${C.canvas}" transform="translate(-14 -8)"/>
        <path d="M 40 -250 L 110 -250 L 110 -30 L 70 -30 C 90 -120 70 -190 40 -250 Z" fill="${C.canvasSh}" opacity=".35"/></g>
      <path d="${ap}" fill="none" stroke="${C.line}" stroke-width="${LW}" stroke-linejoin="round"/>
      <path d="${apIn}" fill="none" stroke="${C.stitch}" stroke-width="2.4" stroke-dasharray="7 6" opacity=".8"/>
      <g transform="translate(26 -142) rotate(14)"><rect x="-6" y="-30" width="12" height="44" fill="${C.wood}" stroke="${C.line}" stroke-width="3.2"/><path d="M -6 -30 L 0 -42 L 6 -30 Z" fill="${C.wood}" stroke="${C.line}" stroke-width="3.2" stroke-linejoin="round"/><path d="M -2 -38 L 0 -42 L 2 -38 Z" fill="${C.graphite}"/><rect x="-6" y="-30" width="12" height="44" fill="${C.canvasLt}" stroke="${C.line}" stroke-width="3.2" transform="translate(0 6)" opacity="0"/></g>
      <g transform="translate(-38 -140) rotate(-8)"><rect x="-8" y="-22" width="16" height="40" rx="2" fill="${C.gold}" stroke="${C.line}" stroke-width="3.2"/><path d="M -8 -14 h6 M -8 -6 h9 M -8 2 h6 M -8 10 h9" stroke="${C.line}" stroke-width="2.2"/></g>
      <path d="${pocket}" fill="${C.canvasLt}" stroke="${C.line}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M -58 -120 L 58 -120" stroke="${C.stitch}" stroke-width="2.2" stroke-dasharray="6 5" opacity=".8"/>
      <path d="M 0 -127 L 0 -63" stroke="${C.line}" stroke-width="3" opacity=".6"/>
      <g transform="translate(-30 -92) scale(.9)">${logoA(C.stitch, C.gold)}</g>
      ${rivet(-58, -126, 5)}${rivet(58, -126, 5)}${rivet(-44, -228)}${rivet(44, -228)}`;
    return `<clipPath id="${k}"><path d="${d}"/></clipPath>
      <g clip-path="url(#${k})"><path d="${d}" fill="${C.furSh}"/><path d="${d}" fill="${C.fur}" transform="translate(-16 -10)"/>${inner}</g>
      <path d="${d}" fill="none" stroke="${C.line}" stroke-width="${LW}"/>
      ${straps}${apron}`;
  }

  function logoA(fg, dot) {
    return `<path d="M 0 -14 L 13 11 L 3 11 C 3 4 5 -1 8 -4 C 1 -2 -3 4 -3 11 L -13 11 Z" fill="${fg}"/><circle cx="-1" cy="7.5" r="2.8" fill="${dot}"/>`;
  }

  // ---------- SCARF ----------
  function scarf() {
    const k = id('s');
    const band = 'M -82 -306 Q 0 -276 82 -306 L 78 -286 Q 0 -254 -78 -286 Z';
    const tri = 'M -36 -284 Q 0 -270 34 -286 Q 22 -252 4 -226 Q -2 -222 -6 -228 Q -24 -254 -36 -284 Z';
    let dots = '';
    for (let y = -300; y < -220; y += 13) for (let x = -90; x < 90; x += 14) dots += `<circle cx="${x + ((y / 13) % 2 ? 7 : 0)}" cy="${y}" r="2.1"/>`;
    return `<defs><clipPath id="${k}"><path d="${band}"/><path d="${tri}"/></clipPath></defs>
      <path d="${tri}" fill="${C.scarf}" stroke="${C.line}" stroke-width="${LW}" stroke-linejoin="round"/>
      <path d="${band}" fill="${C.scarf}" stroke="${C.line}" stroke-width="${LW}" stroke-linejoin="round"/>
      <g clip-path="url(#${k})"><path d="M 10 -290 Q 24 -258 4 -222 L 40 -222 L 40 -300 Z" fill="${C.scarfSh}"/>
        <g fill="${C.scarfDot}" opacity=".55">${dots}</g></g>
      <path d="${tri}" fill="none" stroke="${C.line}" stroke-width="${LW}" stroke-linejoin="round"/>
      <path d="${band}" fill="none" stroke="${C.line}" stroke-width="${LW}" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-282" rx="15" ry="11" fill="${C.scarf}" stroke="${C.line}" stroke-width="${LW - 1}"/>`;
  }

  // ---------- HEAD (local origin = neck) ----------
  function head(h, f) {
    const t = h.turn || 0;
    const ex = 45, ey = -114;
    const fx = t * 30, mx = t * 40, nx = t * 52;
    let s = '';
    // ears
    [-1, 1].forEach((sd) => {
      const vis = 1 - Math.max(0, sd * t) * 0.9;
      if (vis < 0.15) return;
      const x = sd * 112 - t * 16;
      s += `<g transform="translate(${r(x)} -158) scale(${r(vis)} 1)"><circle r="25" fill="${C.fur}" stroke="${C.line}" stroke-width="${LW}"/><circle r="13" cx="${sd * 2}" cy="2" fill="${C.furDk}"/></g>`;
    });
    // cheek tufts
    [-1, 1].forEach((sd) => {
      const x = sd * 122 + t * 6;
      s += `<path d="M ${x} -84 L ${x + sd * 17} -72 L ${x + sd * 1} -64 L ${x + sd * 13} -52 L ${x - sd * 6} -44 Z" fill="${C.fur}" stroke="${C.line}" stroke-width="${LW - 1}" stroke-linejoin="round"/>`;
    });
    // head shape
    const hd = 'M 0 -214 C 84 -214 130 -168 132 -104 C 135 -46 104 -8 0 -6 C -104 -8 -135 -46 -132 -104 C -130 -168 -84 -214 0 -214 Z';
    s += cel(hd, C.fur, C.furSh, { sx: -20 - t * 6, sy: -12, inner: `<ellipse cx="${-50 + fx}" cy="-150" rx="70" ry="44" fill="#C98455" opacity=".28"/>` });
    // blush
    [-1, 1].forEach((sd) => s += `<ellipse cx="${sd * 84 + mx * 0.8}" cy="-74" rx="17" ry="9" fill="${C.blush}" opacity=".42"/>`);
    // muzzle
    const md = `M ${-80 + mx} -58 C ${-82 + mx} -96 ${-38 + mx} -104 ${0 + mx} -96 C ${38 + mx} -104 ${82 + mx} -96 ${80 + mx} -58 C ${78 + mx} -26 ${40 + mx} -16 ${mx} -20 C ${-40 + mx} -16 ${-78 + mx} -26 ${-80 + mx} -58 Z`;
    s += cel(md, C.cream, C.creamSh, { sx: -10, sy: -10 });
    // whisker dots + whiskers
    [-1, 1].forEach((sd) => {
      [[40, -60], [52, -51], [38, -47]].forEach(([x, y]) => s += `<circle cx="${sd * x + mx}" cy="${y}" r="2.6" fill="${C.creamSh}"/>`);
      s += `<path d="M ${sd * 76 + mx} -64 L ${sd * 108 + mx} -72 M ${sd * 77 + mx} -53 L ${sd * 110 + mx} -52" stroke="${C.line}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>`;
    });
    // mouth + teeth
    s += mouth(f, mx);
    // nose
    s += `<path d="M ${-23 + nx} -92 C ${-24 + nx} -108 ${24 + nx} -108 ${23 + nx} -92 C ${22 + nx} -80 ${8 + nx} -71 ${nx} -71 C ${-8 + nx} -71 ${-22 + nx} -80 ${-23 + nx} -92 Z" fill="${C.nose}" stroke="${C.line}" stroke-width="3"/>
      <ellipse cx="${-8 + nx}" cy="-97" rx="8" ry="4.5" fill="${C.noseLt}" opacity=".9"/>`;
    // eyes
    [-1, 1].forEach((sd) => {
      const near = sd * t < 0 ? 1 + 0.06 * Math.abs(t) : 1 - 0.28 * Math.abs(t);
      s += eye(sd * ex + fx * (sd * t < 0 ? 0.8 : 1.15), ey, near, f, sd);
    });
    // brows
    [-1, 1].forEach((sd) => {
      const b = (sd < 0 ? f.browL : f.browR) || { dy: 0, rot: 0 };
      const near = sd * t < 0 ? 1 : 1 - 0.3 * Math.abs(t);
      const x = sd * (ex + 2) + fx * (sd * t < 0 ? 0.8 : 1.15);
      s += `<g transform="translate(${r(x)} ${-152 + (b.dy || 0)}) rotate(${(b.rot || 0) * -sd}) scale(${r(near)} 1)"><path d="M -18 3 C -12 -6 12 -7 19 1 C 14 5 -12 7 -18 3 Z" fill="${C.brow}" stroke="${C.brow}" stroke-width="4" stroke-linejoin="round"/></g>`;
    });
    // helmet
    s += helmet(t);
    return s;
  }

  function eye(cx, cy, sc, f, sd) {
    const k = id('e');
    const rx = 27 * sc, ry = 31;
    const lid = Math.min(1, Math.max(0, (sd < 0 ? f.lidL : f.lidR) ?? 0.16));
    const low = Math.min(1, Math.max(0, (sd < 0 ? f.lowL : f.lowR) ?? 0));
    const px = (f.px || 0) * 9 * sc, py = (f.py || 0) * 8;
    const top = cy - ry, ly = top + lid * ry * 2;
    const by = cy + ry - low * ry * 1.3;
    const ix = cx + px, iy = cy + py + 3;
    let inside = `<ellipse cx="${r(cx)}" cy="${cy}" rx="${r(rx)}" ry="${ry}" fill="${C.eyeW}"/>
      <ellipse cx="${r(cx + 4)}" cy="${cy + 6}" rx="${r(rx)}" ry="${ry}" fill="${C.eyeSh}" opacity=".0"/>
      <ellipse cx="${r(ix)}" cy="${iy}" rx="${r(15 * sc)}" ry="17.5" fill="${C.iris}"/>
      <ellipse cx="${r(ix)}" cy="${iy + 5}" rx="${r(11 * sc)}" ry="10" fill="${C.irisLt}" opacity=".55"/>
      <ellipse cx="${r(ix)}" cy="${iy}" rx="${r(8.5 * sc)}" ry="10.5" fill="${C.pupil}"/>
      <circle cx="${r(ix + 5 * sc)}" cy="${iy - 7}" r="5.2" fill="#fff"/>
      <circle cx="${r(ix - 5 * sc)}" cy="${iy + 6}" r="2.4" fill="#fff" opacity=".9"/>
      <path d="M ${r(cx - rx)} ${cy - ry + 2} Q ${r(cx)} ${cy - ry - 6} ${r(cx + rx)} ${cy - ry + 2} L ${r(cx + rx)} ${cy - ry + 14} Q ${r(cx)} ${cy - ry + 4} ${r(cx - rx)} ${cy - ry + 14} Z" fill="#000" opacity=".10"/>`;
    // upper lid
    inside += `<path d="M ${r(cx - rx - 4)} ${top - 6} L ${r(cx + rx + 4)} ${top - 6} L ${r(cx + rx + 4)} ${r(ly)} Q ${r(cx)} ${r(ly + 7)} ${r(cx - rx - 4)} ${r(ly)} Z" fill="${C.fur}"/>`;
    if (lid > 0.02) inside += `<path d="M ${r(cx - rx - 4)} ${r(ly)} Q ${r(cx)} ${r(ly + 7)} ${r(cx + rx + 4)} ${r(ly)}" fill="none" stroke="${C.line}" stroke-width="4.5"/>`;
    if (low > 0.02) {
      inside += `<path d="M ${r(cx - rx - 4)} ${cy + ry + 6} L ${r(cx + rx + 4)} ${cy + ry + 6} L ${r(cx + rx + 4)} ${r(by)} Q ${r(cx)} ${r(by - 9)} ${r(cx - rx - 4)} ${r(by)} Z" fill="${C.fur}"/>
        <path d="M ${r(cx - rx - 4)} ${r(by)} Q ${r(cx)} ${r(by - 9)} ${r(cx + rx + 4)} ${r(by)}" fill="none" stroke="${C.line}" stroke-width="4"/>`;
    }
    const closed = lid > 0.97 || (lid + low * 0.65) > 0.98;
    if (closed) {
      // closed eye = happy arc
      return `<path d="M ${r(cx - rx + 2)} ${cy + 2} Q ${r(cx)} ${cy - 16} ${r(cx + rx - 2)} ${cy + 2}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
    }
    return `<clipPath id="${k}"><ellipse cx="${r(cx)}" cy="${cy}" rx="${r(rx)}" ry="${ry}"/></clipPath>
      <g clip-path="url(#${k})">${inside}</g>
      <ellipse cx="${r(cx)}" cy="${cy}" rx="${r(rx)}" ry="${ry}" fill="none" stroke="${C.line}" stroke-width="${LW}"/>`;
  }

  function teeth(mx, y0, h) {
    return `<path d="M ${mx - 14} ${y0} L ${mx + 14} ${y0} L ${mx + 14} ${y0 + h - 4} Q ${mx + 14} ${y0 + h} ${mx + 10} ${y0 + h} L ${mx - 10} ${y0 + h} Q ${mx - 14} ${y0 + h} ${mx - 14} ${y0 + h - 4} Z" fill="${C.teeth}" stroke="${C.line}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M ${mx} ${y0 + 1} L ${mx} ${y0 + h - 1}" stroke="${C.line}" stroke-width="3"/>
      <path d="M ${mx - 12} ${y0 + h - 7} L ${mx + 12} ${y0 + h - 7}" stroke="${C.teethSh}" stroke-width="3" opacity=".8"/>`;
  }

  function mouth(f, mx) {
    const m = f.mouth || 'smile';
    const o = f.mouthOpen ?? 1;
    const ln = (d, w = 4.5) => `<path d="${d}" fill="none" stroke="${C.line}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const philtrum = ln(`M ${mx} -72 L ${mx} -63`, 4);
    if (m === 'open' || m === 'grin') {
      const depth = -64 + 40 * o;
      const k = id('m');
      const d = `M ${mx - 30} -64 Q ${mx} -58 ${mx + 30} -64 C ${mx + 28} ${depth - 8} ${mx + 12} ${depth + 2} ${mx} ${depth + 2} C ${mx - 12} ${depth + 2} ${mx - 28} ${depth - 8} ${mx - 30} -64 Z`;
      return philtrum + `<clipPath id="${k}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.mouth}"/>
        <g clip-path="url(#${k})"><ellipse cx="${mx + 2}" cy="${depth}" rx="18" ry="10" fill="${C.tongue}"/></g>
        <path d="${d}" fill="none" stroke="${C.line}" stroke-width="4.5" stroke-linejoin="round"/>` + teeth(mx, -62, 19);
    }
    if (m === 'o') {
      return philtrum + `<ellipse cx="${mx}" cy="-46" rx="${11 + 3 * o}" ry="${12 + 6 * o}" fill="${C.mouth}" stroke="${C.line}" stroke-width="4.5"/>` + teeth(mx, -62, 13);
    }
    if (m === 'smirk') return philtrum + ln(`M ${mx - 22} -60 Q ${mx + 2} -52 ${mx + 26} -68`) + teeth(mx - 1, -58, 20);
    if (m === 'flat') return philtrum + ln(`M ${mx - 18} -60 L ${mx + 18} -60`) + teeth(mx, -58, 19);
    if (m === 'frown') return philtrum + ln(`M ${mx - 22} -55 Q ${mx} -66 ${mx + 22} -55`) + teeth(mx, -61, 18);
    // smile
    return philtrum + ln(`M ${mx - 26} -64 Q ${mx} -50 ${mx + 26} -64`) + ln(`M ${mx - 29} -67 L ${mx - 24} -63 M ${mx + 29} -67 L ${mx + 24} -63`, 3.5) + teeth(mx, -57, 21);
  }

  function helmet(t) {
    const dome = 'M -120 -176 C -120 -252 -68 -292 0 -292 C 68 -292 120 -252 120 -176 Z';
    const rx = t * 30;
    const ridge = `M ${-15 + rx} -290 C ${-18 + rx * 1.1} -250 ${-17 + rx * 1.1} -205 ${-16 + rx} -178 L ${16 + rx} -178 C ${17 + rx * 1.1} -205 ${18 + rx * 1.1} -250 ${15 + rx} -290 Z`;
    const brim = 'M -154 -180 C -104 -196 104 -196 154 -180 C 160 -172 156 -162 144 -162 C 104 -176 -104 -176 -144 -162 C -156 -162 -160 -172 -154 -180 Z';
    const lx = -58 + t * 38, lsc = 1 - Math.abs(t) * 0.25;
    return cel(dome, C.helmet, C.helmetSh, {
      sx: -20, sy: -10,
      inner: `<path d="${ridge}" fill="${C.ridgeSh}"/><path d="${ridge}" fill="${C.ridge}" transform="translate(-5 -3)"/>
        <path d="M -94 -226 C -86 -258 -56 -280 -24 -284 C -52 -272 -74 -254 -82 -222 Z" fill="#FFF6D8" opacity=".7"/>
        <path d="M -120 -190 Q 0 -206 120 -190 L 120 -176 L -120 -176 Z" fill="${C.helmetSh}" opacity=".45"/>`
    }) + `<path d="${ridge}" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linejoin="round"/>
      <g transform="translate(${r(lx)} -228) scale(${r(lsc)} 1)"><circle r="19" fill="${C.navy}" stroke="${C.line}" stroke-width="3.5"/><g transform="scale(.95)">${logoA('#F4E3C6', C.gold)}</g></g>`
      + cel(brim, C.helmet, C.helmetSh, { sx: 0, sy: -7, inner: `<path d="M -150 -181 C -100 -196 100 -196 150 -181" fill="none" stroke="${C.helmetLt}" stroke-width="4" opacity=".9"/>` });
  }

  // ---------- FULL CHARACTER ----------
  window.Gaspard = function (p = {}) {
    const P = Object.assign({ x: 0, y: 0, s: 1, flip: 1, lean: 0, bob: 0, squash: 1, tail: 18, shadow: true }, p);
    const h = Object.assign({ rot: 0, turn: 0, dy: 0 }, p.head || {});
    const f = Object.assign({ mouth: 'smile', px: 0, py: 0, browL: { dy: 0, rot: 0 }, browR: { dy: 0, rot: 0 } }, p.face || {});
    const aL = Object.assign({ sh: 12, el: -6, hand: 'relax' }, p.armL || {});
    const aR = Object.assign({ sh: 12, el: -6, hand: 'relax' }, p.armR || {});
    const lg = p.legs || {};
    const sq = P.squash, sx = 1 / Math.sqrt(sq);
    const armG = (a, sd) => arm(a, sd);
    const back = (a) => !a.front;
    let body = '';
    body += tail(P.tail);
    if (back(aL)) body += armG(aL, -1);
    if (back(aR)) body += armG(aR, 1);
    body += feet(lg);
    body += torso(P);
    body += scarf();
    body += `<g transform="translate(0 ${-292 + h.dy}) rotate(${h.rot}) scale(1.14)">${head(h, f)}</g>`;
    if (!back(aL)) body += armG(aL, -1);
    if (!back(aR)) body += armG(aR, 1);
    const shadow = P.shadow ? `<ellipse cx="0" cy="2" rx="${150 * (1 - Math.min(0.5, (P.air || 0) / 400))}" ry="15" fill="#1a0f08" opacity="${0.28 * (1 - Math.min(0.7, (P.air || 0) / 300))}" filter="url(#gsoft)"/>` : '';
    return `<g transform="translate(${P.x} ${P.y}) scale(${P.s * P.flip} ${P.s})">${shadow}
      <g transform="translate(0 ${-(P.air || 0)}) rotate(${P.lean}) translate(0 ${P.bob}) scale(${r(sx)} ${r(sq)})">${body}</g></g>`;
  };
  window.Gaspard.defs = `<filter id="gsoft" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="6"/></filter>`;
  window.Gaspard.C = C;
  window.Gaspard.logoA = logoA;
})();
