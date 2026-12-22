/* =====================================================================
   Principes de fonctionnement : le mécanisme de chaque technologie,
   animé dans un médaillon (<canvas data-principe="vis">).
   Repère de dessin : cercle de rayon 100 centré en 0,0. Les schémas ne
   tournent que lorsqu’ils sont visibles ; image fixe si le visiteur a
   demandé moins d’animations.
   ===================================================================== */
(() => {
  const { lerp, born, lisse } = AFI.outils, TAU = Math.PI * 2;
  const AIR = '56,182,240', ACIER = ['#EAF1F8', '#9DB2C9'], hasard = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const metal = (x, a, b, c, d) => { const g = x.createLinearGradient(a, b, c, d); g.addColorStop(0, ACIER[0]); g.addColorStop(1, ACIER[1]); return g; };
  const rond = (x, cx, cy, r, c) => { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = c; x.fill(); };
  const cartouche = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); };

  /* profil d’un rotor : rayon moyen R, amplitude A, n lobes */
  const rotor = (x, cx, cy, R, A, n, a, signe) => {
    x.beginPath();
    for (let i = 0; i <= 120; i++) { const f = i / 120 * TAU, r = R + signe * A * Math.cos(n * (f - a)); x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(f) * r, cy + Math.sin(f) * r); }
    x.closePath(); x.fillStyle = metal(x, cx - R, cy - R, cx + R, cy + R); x.fill();
    rond(x, cx, cy, 8, '#0B2445'); rond(x, cx, cy, 3.4, '#5CCBFF');
  };
  const carter = (x, l) => {
    x.beginPath(); l.forEach(([cx, cy, r]) => { x.moveTo(cx + r, cy); x.arc(cx, cy, r, 0, TAU); });
    x.lineWidth = 9; x.strokeStyle = 'rgba(157,178,201,.55)'; x.stroke();
    l.forEach(([cx, cy, r]) => rond(x, cx, cy, r, '#0E335F'));
  };

  const P = {};
  P.vis = (x, t, eau) => {
    const M = [-46, 0], F = [39, 0], a = t * 1.5;
    carter(x, [[M[0], M[1], 47], [F[0], F[1], 64]]);
    rotor(x, F[0], F[1], 51, 11, 6, Math.PI - a * 4 / 6, -1); rotor(x, M[0], M[1], 34, 11, 4, a, 1);
    if (eau) for (let i = 0; i < 16; i++) { const k = (hasard(i) + t * .5) % 1, d = (hasard(i + 40) - .5) * 26; x.globalAlpha = 1 - k; rond(x, -10 + d * (.3 + k * 2.2), lerp(-72, 66, k), 3.2, '#5CCBFF'); } x.globalAlpha = 1;
  };
  P['vis-eau'] = (x, t) => P.vis(x, t, true);
  P.lobes = (x, t) => {
    const a = t * 1.3; carter(x, [[-36, 0, 51], [36, 0, 51]]);
    rotor(x, -36, 0, 35.5, 12.5, 3, a, 1); rotor(x, 36, 0, 35.5, 12.5, 3, Math.PI - a + Math.PI / 3, 1);
    for (let i = 0; i < 10; i++) { const k = (hasard(i) + t * .45) % 1, s = i % 2 ? 1 : -1; x.globalAlpha = Math.sin(k * Math.PI) * .9; rond(x, s * (70 * Math.sin(k * Math.PI) + 10), lerp(-88, 88, k), 2.6, '#5CCBFF'); } x.globalAlpha = 1;
  };
  const cylindre = (x, cx, haut, larg, course, a, bas) => {
    const y0 = haut + 12, c = (1 - Math.cos(a)) / 2, y = y0 + c * course, p = 1 - c;                   // c = 0 en haut
    x.fillStyle = `rgba(${AIR},${.16 + p * p * .7})`; x.fillRect(cx - larg / 2, haut, larg, y - haut);
    x.strokeStyle = 'rgba(157,178,201,.8)'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx - larg / 2 - 3, y0 + course + 26); x.lineTo(cx - larg / 2 - 3, haut - 3); x.lineTo(cx + larg / 2 + 3, haut - 3); x.lineTo(cx + larg / 2 + 3, y0 + course + 26); x.stroke();
    // soupapes
    const asp = Math.sin(a) > 0, w = larg * .2;
    x.lineWidth = 5; x.strokeStyle = asp ? '#5CCBFF' : '#58718F'; x.beginPath(); x.moveTo(cx - larg * .27 - w / 2, haut - (asp ? -5 : 3)); x.lineTo(cx - larg * .27 + w / 2, haut - (asp ? -5 : 3)); x.stroke();
    const ref = !asp && c < .35; x.strokeStyle = ref ? '#5CCBFF' : '#58718F'; x.beginPath(); x.moveTo(cx + larg * .27 - w / 2, haut - (ref ? 11 : 3)); x.lineTo(cx + larg * .27 + w / 2, haut - (ref ? 11 : 3)); x.stroke();
    const mx = cx + Math.sin(a) * course / 2, my = bas - Math.cos(a) * course / 2;
    rond(x, cx, bas, course / 2 + 9, 'rgba(157,178,201,.28)');
    x.strokeStyle = '#C9D6E4'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx, y + 13); x.lineTo(mx, my); x.stroke();
    cartouche(x, cx - larg / 2 + 1, y, larg - 2, 26, 5); x.fillStyle = metal(x, cx - larg / 2, y, cx + larg / 2, y + 26); x.fill();
    x.fillStyle = 'rgba(11,36,69,.5)'; x.fillRect(cx - larg / 2 + 1, y + 6, larg - 2, 2.5); x.fillRect(cx - larg / 2 + 1, y + 11, larg - 2, 2.5);
    rond(x, mx, my, 7, '#EAF1F8'); rond(x, mx, my, 2.8, '#0B2445');
  };
  P.piston = (x, t) => cylindre(x, 0, -70, 62, 42, t * 2.6, 56);
  P.bietage = (x, t) => {
    x.strokeStyle = 'rgba(92,203,255,.75)'; x.lineWidth = 5; x.beginPath(); x.moveTo(-14, -58); x.bezierCurveTo(-8, -92, 26, -92, 30, -40); x.stroke();
    cylindre(x, -30, -52, 50, 34, t * 2.6, 48); cylindre(x, 42, -34, 30, 26, t * 2.6 + Math.PI, 48);
  };
  P.palettes = (x, t) => {
    const Rs = 80, Rr = 60, ex = 0, ey = 17, n = 8, a0 = t * 1.1, bout = a => { const ux = Math.cos(a), uy = Math.sin(a), b = ex * ux + ey * uy, c = ex * ex + ey * ey - Rs * Rs; return -b + Math.sqrt(b * b - c); };
    carter(x, [[0, 0, Rs]]);
    for (let i = 0; i < n; i++) {                                                                      // chambres : plus le volume est petit, plus l’air est dense
      const a = a0 + i / n * TAU, b = a + TAU / n, m = (a + b) / 2, v = born((bout(m) - Rr) / (Rs + ey - Rr)); x.beginPath();
      for (let k = 0; k <= 10; k++) { const f = lerp(a, b, k / 10), r = bout(f); x[k ? 'lineTo' : 'moveTo'](ex + Math.cos(f) * r, ey + Math.sin(f) * r); }
      for (let k = 10; k >= 0; k--) { const f = lerp(a, b, k / 10); x.lineTo(ex + Math.cos(f) * Rr, ey + Math.sin(f) * Rr); }
      x.closePath(); x.fillStyle = `rgba(${AIR},${lerp(.8, .14, v)})`; x.fill();
    }
    rond(x, ex, ey, Rr, metal(x, -Rr, ey - Rr, Rr, ey + Rr));
    x.lineCap = 'butt';
    for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, r = bout(a) - 1; x.strokeStyle = 'rgba(11,36,69,.55)'; x.lineWidth = 8; x.beginPath(); x.moveTo(ex + Math.cos(a) * 26, ey + Math.sin(a) * 26); x.lineTo(ex + Math.cos(a) * Rr, ey + Math.sin(a) * Rr); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.moveTo(ex + Math.cos(a) * (r - 34), ey + Math.sin(a) * (r - 34)); x.lineTo(ex + Math.cos(a) * r, ey + Math.sin(a) * r); x.stroke(); }
    rond(x, ex, ey, 9, '#0B2445'); rond(x, ex, ey, 3.6, '#5CCBFF');
  };
  P.scroll = (x, t) => {
    const a = 4.15, e = 6, o = Math.PI * a - e, w = t * 2.4, spire = (dx, dy, dir, c) => {
      x.beginPath(); for (let i = 0; i <= 260; i++) { const f = 1.2 + i / 260 * 17.6, px = a * (Math.cos(f) + f * Math.sin(f)), py = a * (Math.sin(f) - f * Math.cos(f)); x[i ? 'lineTo' : 'moveTo'](dx + dir * px, dy + dir * py); }
      x.strokeStyle = c; x.lineWidth = e; x.lineCap = 'round'; x.stroke();
    };
    const g = x.createRadialGradient(0, 0, 4, 0, 0, 88); g.addColorStop(0, `rgba(${AIR},.95)`); g.addColorStop(.35, `rgba(${AIR},.4)`); g.addColorStop(1, `rgba(${AIR},.08)`); rond(x, 0, 0, 88, g);
    spire(0, 0, 1, '#7F95AE'); spire(Math.cos(w) * o, Math.sin(w) * o, -1, '#F2F7FC');
  };

  /* ---------- Séchage, filtration, gaz : des particules ---------- */
  const flot = (x, t, n, f) => { for (let i = 0; i < n; i++) f((hasard(i) + t * (.1 + hasard(i + 9) * .05)) % 1, i, hasard(i + 21), hasard(i + 57)); x.globalAlpha = 1; };
  P.frigo = (x, t) => {
    // serpentin froid
    x.strokeStyle = 'rgba(157,178,201,.75)'; x.lineWidth = 7; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-34, -96);
    for (let i = 0; i < 4; i++) { const px = -34 + i * 23; x.lineTo(px, i % 2 ? -52 : 34); x.lineTo(px + 23, i % 2 ? -52 : 34); } x.lineTo(58, -96); x.stroke();
    x.strokeStyle = 'rgba(92,203,255,.9)'; x.lineWidth = 2.2; x.setLineDash([9, 12]); x.lineDashOffset = -t * 26; x.stroke(); x.setLineDash([]);
    flot(x, t, 26, (k, i, a) => { const px = lerp(-100, 100, k), sec = px > 34; x.globalAlpha = .85; if (!sec || i % 5 === 0) rond(x, px, lerp(-44, 26, a) + Math.sin(k * 14 + i) * 3, sec ? 1.8 : 2.6, sec ? '#fff' : '#5CCBFF'); });
    flot(x, t * 2.4, 9, (k, i, a) => { const y = 34 + k * k * 46; x.globalAlpha = 1 - k * .3; rond(x, -34 + Math.round(a * 4) * 21, y, 4.2, '#2AA0E8'); });
    x.fillStyle = 'rgba(42,160,232,.85)'; x.beginPath(); x.moveTo(-100, 78); x.quadraticCurveTo(-50, 74 + Math.sin(t * 2) * 3, 0, 78); x.quadraticCurveTo(50, 82 - Math.sin(t * 2) * 3, 100, 78); x.lineTo(100, 100); x.lineTo(-100, 100); x.fill();
  };
  const colonnes = (retenu, passe) => (x, t) => {
    const T = 7, ph = (t / T) % 2, act = ph < 1 ? 0 : 1, k = ph % 1;
    [-40, 40].forEach((cx, c) => {
      cartouche(x, cx - 31, -74, 62, 148, 26); x.fillStyle = 'rgba(157,178,201,.16)'; x.fill(); x.strokeStyle = 'rgba(200,214,228,.85)'; x.lineWidth = 4.5; x.stroke();
      const on = c === act, charge = on ? k : 1 - lisse(k);
      for (let l = 0; l < 8; l++) for (let m = 0; m < 4; m++) {
        const bx = cx - 21 + m * 14 + (l % 2 ? 0 : 0), by = 50 - l * 14.4, plein = born(charge * 9.5 - l);
        rond(x, bx, by, 5.9, '#C9D6E4'); if (plein > 0) { x.globalAlpha = plein; rond(x, bx, by, 5.9, retenu); x.globalAlpha = 1; }
      }
      flot(x, t * 3.1, 9, (q, i, a) => { const px = cx - 22 + a * 44; if (on) { const y = lerp(98, -100, q); x.globalAlpha = .95; if (y < -58 || y > 58) rond(x, px, y, 2.7, y > 58 && i % 2 ? retenu : passe); } else if (k < .8) { const y = lerp(56, 100, q); x.globalAlpha = 1 - q; rond(x, px, y, 2.7, retenu); } });
    });
  };
  P.adsorption = colonnes('#2AA0E8', '#FFFFFF'); P['psa-n2'] = colonnes('#F0796B', '#8ED3FA'); P['psa-o2'] = colonnes('#8ED3FA', '#F0796B');
  const fibres = (sort, reste) => (x, t) => {
    [-46, 0, 46].forEach((y, c) => {
      x.fillStyle = 'rgba(157,178,201,.16)'; x.fillRect(-100, y - 15, 200, 30); x.strokeStyle = 'rgba(214,225,236,.95)'; x.lineWidth = 3; x.setLineDash([9, 5]);
      [-15, 15].forEach(d => { x.beginPath(); x.moveTo(-100, y + d); x.lineTo(100, y + d); x.stroke(); }); x.setLineDash([]);
      flot(x, t * 1.5 + c * .3, 17, (k, i, a, b) => {
        const fuit = i % 2, px = lerp(-104, 104, k); let py = y + (a - .5) * 18; x.globalAlpha = .95;
        if (fuit) { const s = -70 + b * 120, d = born((px - s) / 60); py += (b > .5 ? 1 : -1) * d * 21; x.globalAlpha = 1 - d; }
        rond(x, px, py, fuit ? 2.7 : 2.9, fuit ? sort : reste);
      });
    });
  };
  P.membrane = fibres('#2AA0E8', '#FFFFFF'); P['membrane-n2'] = fibres('#F0796B', '#8ED3FA');
  const media = (grain, arrete) => (x, t) => {
    if (grain) for (let i = 0; i < 74; i++) rond(x, -24 + hasard(i) * 48, -96 + hasard(i + 77) * 192, 5.5 + hasard(i + 31) * 3.5, i % 3 ? '#26374B' : '#3C5068');
    else { x.lineCap = 'round'; for (let i = 0; i < 62; i++) { const y = -100 + hasard(i) * 200, a = hasard(i + 13) * 3, l = 9 + hasard(i + 29) * 13, px = -20 + hasard(i + 51) * 40; x.strokeStyle = `rgba(226,236,246,${.35 + hasard(i + 3) * .55})`; x.lineWidth = 1.6; x.beginPath(); x.moveTo(px - Math.cos(a) * l, y - Math.sin(a) * l); x.quadraticCurveTo(px + 6, y + 5, px + Math.cos(a) * l, y + Math.sin(a) * l); x.stroke(); } }
    flot(x, t * 1.7, 40, (k, i, a, b) => {
      const sale = i % 5 < 2, y = lerp(-84, 84, a) + Math.sin(k * 9 + i) * 3; let px = lerp(-104, 104, k); x.globalAlpha = 1;
      if (sale) { const s = -24 + b * 24; if (px > s) { x.globalAlpha = 1 - born((px - s) / 70); px = s; } rond(x, px, y, grain ? 2.4 : 3.6, arrete[i % arrete.length]); } else rond(x, px, y, 2, '#8ED3FA');
    });
  };
  P.filtre = media(false, ['#D9942B', '#B9C6D5']); P.charbon = media(true, ['#D9942B']);

  /* ---------- Lecture ---------- */
  const actifs = new Set(); let tourne = false;
  const dessine = (c, s) => {
    const w = c.clientWidth; if (!w) return; const d = Math.min(2, window.devicePixelRatio || 1), n = Math.round(w * d);
    if (c.width !== n) { c.width = n; c.height = n; }
    const x = c.getContext('2d'), k = n / 200; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, n, n);
    const f = x.createRadialGradient(n * .42, n * .34, 0, n * .5, n * .5, n * .62); f.addColorStop(0, '#12406F'); f.addColorStop(1, '#071C38'); x.fillStyle = f; x.fillRect(0, 0, n, n);
    x.setTransform(k * .93, 0, 0, k * .93, n / 2, n / 2); x.lineJoin = 'round'; x.lineCap = 'round'; P[c.dataset.principe](x, s);
  };
  const boucle = t => { if (!actifs.size || document.hidden) { tourne = false; return; } actifs.forEach(c => dessine(c, t / 1000)); requestAnimationFrame(boucle); };
  const tous = [...document.querySelectorAll('canvas[data-principe]')].filter(c => P[c.dataset.principe]);
  const lance = () => { if (!tourne && !AFI.calme) { tourne = true; requestAnimationFrame(boucle); } };
  if (!('IntersectionObserver' in window)) { tous.forEach(c => dessine(c, 1.2)); return; }
  const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { actifs.add(e.target); dessine(e.target, 1.2); } else actifs.delete(e.target); }); lance(); }, { rootMargin: '60px' });
  tous.forEach(c => io.observe(c));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) lance(); });
})();
