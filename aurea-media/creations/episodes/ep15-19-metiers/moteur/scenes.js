// ================== scènes propres à chaque métier : B (la situation), E (point 2), F (point 3 puis la bascule) ==================
const PM = POS[FI.m];
const YH = 150;   // défilement qui cache la barre du site : le titre arrive en haut, à droite du numéro

// personnage de la situation : il réagit, puis sort son téléphone (tel) ; heureux = sourire
function acteur(t, tel0, o = {}) {
  const tel = SM(t, [[tel0, 0], [tel0 + 0.4, 1]]), lid = Math.max(0.06, blinkAt(t, TL.sit + 0.9), blinkAt(t, TL.c2 + 0.6)), sec = o.sec ? Math.sin(t * 34) * (1 - tel) : 0, joie = o.joie ? o.joie(t) : 0;
  return { x: o.x ?? 300, y: 1740, s: 1.5, lean: 2 + sec * 0.6, bob: Math.sin(t * 2.4) * 2, head: { turn: lerp(0.45, 0.12, tel), rot: lerp(o.rot ?? -4, 6, tel) + sec * 0.6 },
    face: { mouth: joie > 0.5 ? 'smile' : tel > 0.5 ? 'worried' : 'o', mouthOpen: 0.5, lidL: lid, lidR: lid, px: lerp(0.8, 0.2, tel), py: lerp(o.py ?? -0.2, 0.7, tel), browL: { dy: -9, rot: joie > 0.5 ? 0 : 14 }, browR: { dy: -9, rot: joie > 0.5 ? 0 : 14 } },
    armL: { sh: lerp(20, 34, tel), el: lerp(-20, -130, tel), hand: tel > 0.4 ? 'hold' : 'open', prop: tel > 0.4 ? 'phoneScreen' : undefined, front: true, hrot: -12 * tel },
    armR: { sh: lerp(o.bras ?? 84, 26, tel) + sec, el: lerp(o.coude ?? -14, -40, tel), hand: tel > 0.4 ? 'relax' : 'open', front: true } };
}
const horlogeIc = (c, fs) => { c.strokeStyle = '#141412'; c.lineWidth = fs * 0.1; c.beginPath(); c.arc(0, 0, fs * 0.36, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -fs * 0.22); c.moveTo(0, 0); c.lineTo(fs * 0.16, fs * 0.06); c.stroke(); };
function trait(g, f, w = 7) { g.lineWidth = w; g.strokeStyle = INKC; g.lineJoin = 'round'; g.lineCap = 'round'; if (f) { g.fillStyle = f; g.fill(); } g.stroke(); }
const mot = (g, s, x, y, t, t0, t1, fs, pal, r = 205, sx = 1.5) => { FX.eclat(g, x, y, r, t, t0 - 0.02, t1, { c1: pal === ROUGE ? '#FFD9CE' : pal === BLEU ? '#FFFFFF' : '#FFF3D0', c2: pal === ROUGE ? '#FFB9A6' : pal === BLEU ? '#D6E6FA' : '#F6E3B0', n: 15, sx, seed: 6, tilt: -0.05 }); BDK.sfx(g, s, x, y, t, t0, Object.assign({ fs, rot: -0.05, tOut: t1 }, pal)); };
// téléphone plein cadre : etapes = [[image, début, défilement]], fondu de 0,2 s ; dessus(c, sy) dessine par dessus en unités 540 × 1170
function tele(g, t, entree, sc, sy, etapes, dessus) {
  return gros(g, t, { top: 640, sc, enter: (t - entree - 0.05) / 0.42 }, (c) => {
    fondEcran(c, '#f5f6f8');
    etapes.forEach(([im, t0, s]) => { const a = t0 < 0 ? 1 : ease.out(prog(t, t0, t0 + 0.2)); if (a > 0) img(c, A.g[im], s ?? sy, a); });
    if (dessus) dessus(c, sy);
  });
}
const lueur = (c, b, sy, a, t, col = '#F4CF57') => glowRect(c, dec(b, sy), col, a * pulse(t));
function doigt(g, pt, b, sy, t, tt) { if (t < tt - 0.45 || t > tt + 0.3) return; const p = pt(b[0] + b[2] * 0.72, b[1] + b[3] / 2 - sy), q = ease.out(prog(t, tt - 0.45, tt - 0.08)); g.save(); g.translate(p.x + (1 - q) * 160, p.y + (1 - q) * 190); g.scale(1.5, 1.5); touchDot(g, 0, 0, fen(t, tt - 0.35, tt + 0.3, 0.12), prog(t, tt - 0.04, tt + 0.05)); g.restore(); }
// bascule « il m'appelle » : le doigt touche Appeler, l'écran d'appel arrive, le téléphone vibre
function versAppel(t, tt, sy0, b) { return lerp(sy0, Math.max(sy0, b[1] - 420), ease.io(prog(t, tt - 0.75, tt - 0.3))); }

// signature tracée au doigt sur le devis (écran p3c)
function signature(c, s, u) { const z = PM.p3c.sign; c.save(); c.translate(z[0] + 40, z[1] - s + 96); c.strokeStyle = '#1F55B0'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); const N = 90; for (let i = 0; i <= N * u; i++) { const v = i / N, x = v * 300 + 30 * Math.sin(v * 38) * (1 - v * .5), y = -30 - 62 * Math.cos(v * 38) * Math.pow(1 - v, 1.3) * (0.55 + 0.45 * Math.sin(v * 9 + 1)) + (v > .82 ? 34 * Math.sin((v - .82) * 17) : 0); c[i ? 'lineTo' : 'moveTo'](x, y); } if (u > 0) c.stroke(); c.restore(); }
// feuille de calendrier : bandeau de couleur (mois) et grand nombre
function calendrier(g, x, y, k, mois, num, col, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.fillStyle = 'rgba(20,12,8,.3)'; ST.rr(g, -172, -192, 372, 420, 34); g.fill(); ST.rr(g, -186, -210, 372, 420, 34); trait(g, '#FFFDF6', 10);
  g.save(); ST.rr(g, -186, -210, 372, 420, 34); g.clip(); g.fillStyle = col; g.fillRect(-190, -214, 380, 118); g.restore(); g.beginPath(); g.moveTo(-186, -96); g.lineTo(186, -96); g.stroke(); [-95, 95].forEach((d) => { g.beginPath(); g.roundRect(d - 13, -246, 26, 74, 12); trait(g, '#C9CFDA', 7); });
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = `800 62px ${BDK.TITLE}`; g.fillText(mois, 0, -146); g.fillStyle = INKC; g.font = '270px Bangers'; g.fillText(num, -6, 66); g.restore();
}
// carton de déménagement
function carton(g, w, h, txt, c = '#C99A5E') { g.beginPath(); g.rect(-w / 2, -h, w, h); trait(g, c, 8); g.fillStyle = '#E8D2A4'; g.fillRect(-16, -h + 4, 32, h - 8); if (txt) { g.fillStyle = INKC; g.font = `800 ${Math.min(34, w / 6)}px ${BDK.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(txt, 0, -h * .32); } }
// diaporama : l'image k arrive en glissant à l'instant ts[k]
function glisse(c, t, sy, ims, ts) { ims.forEach((im, k) => { const q = k ? ease.out(prog(t, ts[k], ts[k] + 0.28)) : 1; if (q <= 0) return; c.save(); c.translate((1 - q) * 560, 0); img(c, A.g[im], sy); c.restore(); }); }
const halo2 = (g, x, y, r, a) => { const gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, `rgba(255,244,190,${a})`); gr.addColorStop(1, 'rgba(255,244,190,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
function etoiles5(g, t, t0, t1, y) { for (let i = 0; i < 5; i++) { const P = ST.pop(t, t0 + 0.1 * i, t1, { freq: 3, damp: 7, rot0: 0.8, tilt: 0 }); if (!P) continue; g.save(); g.translate(280 + i * 130, y + Math.sin(i / 4 * Math.PI) * -24); g.rotate(P.rot); g.scale(P.s, P.s); g.globalAlpha = P.a; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 27 : 60; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); trait(g, '#F4CF57', 9); g.restore(); } }
// réservation : on touche le bouton (p3), la confirmation arrive (p3b)
function reserve(g, t, tt, o = {}) {
  const sy = versAppel(t, tt, YH, PM.p3.appel), sb = o.sb ?? 118;   // le bouton remonte avant d'être touché
  const pt = tele(g, t, TL.tr4, 1.54, sy, [['p3', -1], ['p3b', tt + 0.08, sb]], (c, s) => { if (t < tt) { if (o.avant) o.avant(c, s); lueur(c, PM.p3.appel, s, prog(t, tt - 0.75, tt - 0.55), t); } else { if (o.apres) o.apres(c, sb); lueur(c, PM.p3b.cible, sb, prog(t, TL.act - 0.1, TL.act + 0.1), t); } });
  badge(g, t, 3, TL.trois + 0.6, TL.tr5 + 0.5); doigt(g, pt, PM.p3.appel, sy, t, tt); FX.pluie(g, 540, 1150, 430, t, tt + 0.2, 9); return pt;
}

// mot en haut de la page de confirmation, à la place de la coche : l'information reste lisible dessous
const motHaut = (g, s, t, t0, t1, fs = 104) => mot(g, s, 560, 812, t, t0, t1, fs, GOLDS, 138, Math.max(1.6, s.length * 0.19));
const SCENES = {
  // ---------------------------------------------------------------- couvreur
  couvreur: {
    moi: { chapeau: 'casque', top: '#A8412A', topSh: '#7C2C1B', topLt: '#C96A50' }, fonds: { E: ['#C4573A', '#6E2413', '#431208', '#E08A6C'], F: ['#5A83B4', '#26456E', '#142A48', '#86ABD6'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); g.save(); g.beginPath(); g.rect(84, 754, 302, 372); g.clip(); g.strokeStyle = 'rgba(190,215,245,.8)'; g.lineWidth = 4; for (let i = 0; i < 26; i++) { const y = 700 + ((t * 900 + i * 173) % 470), x = 90 + (i * 67) % 320; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 10, y + 46); g.stroke(); } g.restore();
      [[640, 0, 1390], [720, .33, 1400], [790, .62, 1600], [862, .15, 1400], [930, .8, 1410]].forEach(([x, d, fond]) => { for (let k = 0; k < 2; k++) { const u = ((t * 1.25 + d + k * .5) % 1), y = lerp(615, fond, u * u); if (u < .93) { g.beginPath(); g.moveTo(x, y - 46); g.quadraticCurveTo(x + 20, y - 4, x, y + 12); g.quadraticCurveTo(x - 20, y - 4, x, y - 46); trait(g, '#8CC8F2', 5); } else { g.strokeStyle = '#D6EEFF'; g.lineWidth = 7; [-1, 0, 1].forEach((s) => { g.beginPath(); g.moveTo(x + s * 14, fond - 6); g.lineTo(x + s * 36, fond - 40 + Math.abs(s) * 14); g.stroke(); }); } } });
      // le seau devant le canapé
      g.beginPath(); g.moveTo(712, 1612); g.lineTo(868, 1612); g.lineTo(846, 1764); g.lineTo(734, 1764); g.closePath(); trait(g, '#D9523C'); g.beginPath(); g.ellipse(790, 1612, 78, 20, 0, 0, 7); trait(g, '#8CC8F2');
      await human(g, 'karim', (x) => acteur(x, TL.c2 + 0.15, { sec: 1, rot: -10, py: -0.8, bras: 128, coude: -10 }), t);
      mot(g, 'PLOC PLOC !', 745, 860, t, TL.c1, TL.tr1 + 0.4, 104, BLEU, 190, 1.7);
    },
    async E(g, t) {
      const b = PM.p2.cible, v = ease.io(prog(t, TL.p2b - 0.05, TL.p2b + 0.75)), sy = YH;
      tele(g, t, TL.tr3, 1.56, sy, [['p2', -1]], (c) => {
        const x = lerp(b[0] + b[2] + 4, b[0] - 2, v); c.save(); c.beginPath(); c.rect(x, 0, 600, 1170); c.clip(); img(c, A.g.p2b, sy); c.restore();
        if (v > 0 && v < 1) { c.fillStyle = '#fff'; c.fillRect(x - 4, b[1] - sy, 8, b[3]); c.beginPath(); c.arc(x, b[1] - sy + b[3] / 2, 30, 0, 7); trait(c, '#F4CF57', 5); }
        lueur(c, b, sy, v >= 1 ? 1 : fen(t, TL.p2a, TL.p2b), t); });
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); if (v >= 1) FX.pluie(g, 540, 1080, 430, t, TL.p2b + 0.78, 9);
    },
    async F(g, t) {
      const tt = TL.act + 0.1, sy = versAppel(t, tt, YH, PM.p3.appel);
      const pt = tele(g, t, TL.tr4, 1.54, sy, [['p3', -1], ['appel', tt + 0.05, 100]], (c, s) => { if (t < tt) { lueur(c, PM.p3.cible, s, fen(t, TL.p3a, TL.donc), t); lueur(c, PM.p3.appel, s, prog(t, TL.donc - 0.1, TL.donc + 0.1), t); } });
      badge(g, t, 3, TL.trois + 0.6, TL.donc); mot(g, 'ASSURÉ !', 690, 1330, t, TL.p3a + 0.45, TL.donc - 0.25, 130, GOLDS); doigt(g, pt, PM.p3.appel, sy, t, tt); FX.vibre(g, 540, 1300, 190, t, tt + 0.15, TL.tr5 + 0.5);
    } },
  // ---------------------------------------------------------------- garagiste
  garagiste: {
    moi: { chapeau: 'casquette', top: '#1F55B0', topSh: '#153C80', topLt: '#4A7BD0' }, fonds: { E: ['#3C73CC', '#173A7C', '#0C2350', '#6C9BE4'], F: ['#E2922E', '#94520E', '#5E3006', '#F4B868'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const on = t > TL.c2 - 0.35 ? 0.82 + 0.18 * Math.sin(t * 9) : (Math.sin(t * 23) > 0.7 ? 0.5 : 0);
      // la voiture en panne, capot fumant
      g.save(); g.translate(0, Math.sin(t * 40) * (t < TL.c1 + 0.6 ? 2 : 0)); for (let i = 0; i < 6; i++) { const u = (t * 0.45 + i / 6) % 1; g.globalAlpha = 0.75 * (1 - u); g.fillStyle = '#E9ECF4'; g.beginPath(); g.arc(560 - u * 60 + Math.sin(i * 9 + t) * 26, 1390 - u * 240, 26 + u * 62, 0, 7); g.fill(); } g.globalAlpha = 1;
      g.beginPath(); g.moveTo(470, 1640); g.lineTo(470, 1500); g.quadraticCurveTo(480, 1440, 560, 1430); g.lineTo(690, 1412); g.lineTo(770, 1290); g.quadraticCurveTo(790, 1262, 830, 1262); g.lineTo(1100, 1262); g.lineTo(1100, 1640); g.closePath(); trait(g, '#D9523C', 9);
      g.beginPath(); g.moveTo(728, 1412); g.lineTo(800, 1306); g.lineTo(930, 1306); g.lineTo(930, 1412); g.closePath(); trait(g, '#BFD8EE'); g.beginPath(); g.rect(958, 1306, 150, 106); trait(g, '#BFD8EE'); g.beginPath(); g.moveTo(944, 1420); g.lineTo(944, 1640); g.stroke();
      g.beginPath(); g.ellipse(506, 1520, 26, 34, 0, 0, 7); trait(g, '#FFF1B0'); g.beginPath(); g.roundRect(452, 1600, 80, 34, 10); trait(g, '#8C96AC'); [[650, 1650], [1040, 1650]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 76, 0, 7); trait(g, '#1E2130', 9); g.beginPath(); g.arc(x, y, 34, 0, 7); trait(g, '#C9CFDA'); }); g.restore();
      // le voyant, en très gros
      g.save(); g.translate(745, 930); g.shadowColor = `rgba(255,60,40,${on})`; g.shadowBlur = 90 * on; g.beginPath(); g.arc(0, 0, 172, 0, 7); g.fillStyle = '#12141E'; g.fill(); g.shadowBlur = 0; trait(g, '#12141E', 14); g.beginPath(); g.arc(0, 0, 150, 0, 7); g.lineWidth = 6; g.strokeStyle = '#4A5068'; g.stroke();
      g.strokeStyle = on ? `rgba(255,${70 + 40 * on | 0},50,${Math.max(.35, on)})` : '#3A2A30'; g.lineWidth = 15; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-62, -34); g.lineTo(-26, -34); g.lineTo(-8, -56); g.lineTo(46, -56); g.lineTo(62, -30); g.lineTo(62, 44); g.lineTo(-34, 44); g.lineTo(-62, 16); g.closePath(); g.moveTo(-92, -20); g.lineTo(-92, 26); g.moveTo(-92, 2); g.lineTo(-62, 2); g.moveTo(62, 6); g.lineTo(92, 6); g.moveTo(92, -24); g.lineTo(92, 34); g.moveTo(-6, -56); g.lineTo(-6, -82); g.moveTo(-34, -84); g.lineTo(26, -84); g.stroke(); g.restore();
      FX.vibre(g, 745, 930, 205, t, TL.c2 - 0.3, TL.c2 + 0.7);
      await human(g, 'sarah', (x) => acteur(x, TL.c2 + 0.25, { x: 250, rot: -2, bras: 96, coude: -8, py: 0 }), t);
      BDK.pill(g, 740, 690, 'Dimanche 21:14', t, TL.c1, { fs: 56, gold: true, rot0: 0.4, tilt: 0.03, icon: horlogeIc });
    },
    async E(g, t) {
      const b = PM.p2.cible, sy = YH, L = 16 + b[0], cases = [[0, 0], [0, 2], [1, 1], [1, 2], [2, 0], [2, 1], [3, 1], [3, 2]];
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { cases.forEach(([r, k], i) => { const p = ST.pop(t, TL.p2a + 0.09 * i, 1e9, { freq: 3, damp: 8 }); if (!p) return; const x = b[0] + 147 + k * 114, y = b[1] - sy + 27 + r * 107; glowRect(c, [x, y, 104, 76], '#17A264', Math.min(1, p.a) * (0.75 + 0.25 * Math.sin(t * 8 + i))); }); lueur(c, b, sy, prog(t, TL.p2b - 0.1, TL.p2b + 0.1), t); });
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); mot(g, 'LIBRE !', 800, 1300, t, TL.p2b, TL.tr4 + 0.4, 112, GOLDS, 150, 1.4);
    },
    async F(g, t) {
      const tt = TL.p3b + 0.2, sy = lerp(YH, YH + 30, ease.io(prog(t, TL.p3a, TL.p3a + 0.4)));
      const pt = tele(g, t, TL.tr4, 1.54, sy, [['p3', -1], ['p3b', tt + 0.08]], (c, s) => { if (t < tt) { lueur(c, PM.p3.appel, s, prog(t, TL.p3a - 0.1, TL.p3a + 0.1), t); } else { lueur(c, PM.p3.ferme, s, fen(t, tt + 0.2, TL.donc), t, '#E0553D'); lueur(c, PM.p3b.cible, s, prog(t, TL.act - 0.1, TL.act + 0.1), t); } });
      badge(g, t, 3, TL.trois + 0.6, TL.tr5 + 0.5); doigt(g, pt, PM.p3.appel, sy, t, tt); FX.pluie(g, 540, 1150, 430, t, tt + 0.2, 9);
    } },
  // ---------------------------------------------------------------- peintre
  peintre: {
    moi: { chapeau: 'peintre', top: '#F3EFE4', topSh: '#CFC8B6', topLt: '#FFFFFF', under: '#6B3FA8', underSh: '#4E2C80' }, fonds: { E: ['#8A5CC8', '#46227C', '#2A114E', '#B48EE6'], F: ['#3FA08C', '#14594C', '#0A3830', '#72CCB8'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0);
      // les cartons tombent en pile
      [[840, 1690, 300, 210, 0], [760, 1480, 220, 170, .14], [945, 1480, 170, 150, .24], [850, 1310, 210, 150, .38]].forEach(([x, y, w, h, d], i) => { const u = clamp((t - TL.tr0 - 0.15 - d) / 0.3), q = ease.in(u); if (u <= 0) return; const yy = lerp(y - 900, y, q), sq = t > TL.tr0 + 0.45 + d ? 1 - 0.07 * Math.exp(-(t - TL.tr0 - 0.45 - d) * 9) * Math.cos((t - TL.tr0 - 0.45 - d) * 30) : 1; g.save(); g.translate(x, yy); g.scale(2 - sq, sq); g.beginPath(); g.rect(-w / 2, -h, w, h); trait(g, i % 2 ? '#C99A5E' : '#B9854A', 8); g.fillStyle = '#E8D2A4'; g.fillRect(-18, -h + 4, 36, h - 8); g.fillStyle = INKC; g.font = `800 34px ${BDK.TITLE}`; g.textAlign = 'center'; if (i < 2) g.fillText(['CUISINE', 'LIVRES'][i], 0, -h * .32); g.restore(); });
      await human(g, 'thomas', (x) => acteur(x, TL.c2 + 0.2, { rot: -4, py: -0.3, bras: 96, coude: -8 }), t);
      mot(g, '1 MOIS !', 760, 880, t, TL.c2 - 0.05, TL.tr1 + 0.4, 140, ROUGE, 200, 1.45);
    },
    async E(g, t) {
      const b = PM.p2.cible, sy = YH, w = (b[2] - 14) / 2, h = (b[3] - 14) / 2;
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { [0, 1, 2, 3].forEach((i) => { const x = b[0] + (i % 2) * (w + 14), y = b[1] - sy + (i > 1 ? h + 14 : 0), t0 = TL.p2b - 0.1 + 0.2 * i, on = prog(t, t0, t0 + 0.12); if (t > TL.p2a && on < 1) { c.save(); c.globalAlpha = 0.5 * (1 - on) * prog(t, TL.p2a, TL.p2a + 0.2); c.fillStyle = '#1B0C34'; ST.rr(c, x, y, w, h, 27); c.fill(); c.restore(); } glowRect(c, [x, y, w, h], '#F4CF57', on * pulse(t + i)); }); });
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); FX.pluie(g, 540, 1080, 430, t, TL.p2b + 0.7, 9);
    },
    async F(g, t) {
      const tt = TL.p3b + 0.4, sg = TL.act - 0.05, sy = lerp(YH, 235, ease.io(prog(t, TL.p3b - 0.3, TL.p3b + 0.1))), b = PM.p3.ph, s3 = 145;
      const pt = tele(g, t, TL.tr4, 1.54, t < TL.donc - 0.15 ? sy : s3, [['p3', -1], ['p3c', TL.donc - 0.2, s3]], (c, s) => {
        if (t < TL.donc - 0.15) { const w = (b[2] - 25) / 3; [0, 1, 2].forEach((i) => { const p = ST.pop(t, TL.p3a + 0.2 * i, 1e9, { freq: 3, damp: 9 }); if (!p) return; const x = b[0] + i * (w + 12.5), y = b[1] - s; c.save(); c.beginPath(); c.rect(x, y - 10, w, b[3] + 20); c.translate(x + w / 2, y + b[3] / 2); c.scale(p.s, p.s); c.translate(-x - w / 2, -y - b[3] / 2); c.clip(); img(c, A.g.p3b, s); c.restore(); }); lueur(c, b, s, fen(t, TL.p3a + 0.5, TL.p3b), t); lueur(c, PM.p3.appel, s, prog(t, TL.p3b - 0.1, TL.p3b + 0.1), t); }
        else { signature(c, s, clamp((t - sg) / 0.8)); lueur(c, PM.p3c.cible, s, prog(t, sg + 0.7, sg + 0.9), t); } });
      badge(g, t, 3, TL.trois + 0.6, TL.tr5 + 0.5); mot(g, '2 MINUTES', 660, 1285, t, TL.p3f - 0.55, TL.donc - 0.2, 108, GOLDS, 180, 1.6); if (t < TL.donc) doigt(g, pt, PM.p3.appel, sy, t, tt);
      mot(g, 'SIGNÉ !', 790, 1330, t, sg + 0.8, TL.tr5 + 0.5, 112, GOLDS, 140, 1.5);
    } },
  // ---------------------------------------------------------------- paysagiste
  paysagiste: {
    moi: { chapeau: 'paille', top: '#2C7A3B', topSh: '#1D5628', topLt: '#4E9E5C' }, fonds: { E: ['#5BA85E', '#1F5E2C', '#103A1A', '#8CCB86'], F: ['#E6B244', '#946512', '#5E3E06', '#F6D27A'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0);
      await human(g, 'nadia', (x) => acteur(x, TL.c2 + 0.2, { rot: -6, py: -0.3, bras: 110, coude: -10 }), t);
      // herbes folles au premier plan, elles montent pendant la phrase
      const m = ease.out(prog(t, TL.tr0, TL.c2 + 0.2)); for (let k = 0; k < 3; k++) for (let i = 0; i < 25; i++) { const x = i * 47 - 40 + k * 17, h = (190 + 200 * hsh(i + k * 40)) * (0.6 + 0.4 * m) * (x > 480 ? 1.6 : 0.85), y = 1840 + k * 60, v = Math.sin(t * 1.8 + i * .7 + k) * 22; g.beginPath(); g.moveTo(x - 17, y + 40); g.quadraticCurveTo(x - 6, y - h * .5, x + v + (i % 2 ? 26 : -26), y - h); g.quadraticCurveTo(x + 14, y - h * .45, x + 17, y + 40); g.closePath(); trait(g, ['#357D3C', '#4E9A48', '#6CB85A'][(i + k) % 3], 5); }
      for (let i = 0; i < 7; i++) { const x = 560 + i * 78, y = 1430 - 90 * hsh(i + 7) + Math.sin(t * 1.8 + i) * 8; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; g.moveTo(x, y); g.ellipse(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 15, 15, 0, 0, 7); } trait(g, ['#F4CF57', '#fff', '#E27BA0'][i % 3], 4); g.beginPath(); g.arc(x, y, 12, 0, 7); trait(g, '#E98A3A', 4); }
      mot(g, 'LA JUNGLE !', 740, 860, t, TL.c2, TL.tr1 + 0.4, 118, { c1: '#E9F7C8', c2: '#7CC45A' }, 205, 1.7);
    },
    async E(g, t) {
      const z = PM.p2.zone, b = PM.p2.cible, q = ease.back(prog(t, TL.p2a - 0.1, TL.p2a + 0.45)), sy = lerp(YH, 160, ease.io(prog(t, TL.p2a + 0.3, TL.p2b)));
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { const cx = z[0] + z[2] / 2, cy = z[1] + z[3] / 2 - sy; c.save(); c.beginPath(); c.rect(0, 0, 540, b[1] - sy); c.clip(); for (let k = 0; k < 2; k++) { const u = (t * 0.6 + k * .5) % 1; c.globalAlpha = (1 - u) * 0.8 * clamp(q); c.strokeStyle = '#2C7A3B'; c.lineWidth = 7; c.beginPath(); c.arc(cx, cy, z[2] / 2 * u, 0, 7); c.stroke(); } c.globalAlpha = 1; if (q > 0) { const yy = cy - (1 - q) * 300; c.beginPath(); c.arc(cx, yy - 62, 34, Math.PI * 0.85, Math.PI * 0.15); c.lineTo(cx, yy); c.closePath(); trait(c, '#ea4335', 5); c.beginPath(); c.arc(cx, yy - 63, 13, 0, 7); c.fillStyle = '#fff'; c.fill(); } c.restore(); lueur(c, b, sy, prog(t, TL.p2b - 0.15, TL.p2b + 0.1), t); });
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); FX.pluie(g, 540, 1240, 420, t, TL.p2b + 0.1, 9);
    },
    async F(g, t) {
      const tt = TL.act + 0.1, sy = versAppel(t, tt, YH, PM.p3.appel), n = PM.p3.note;
      const pt = tele(g, t, TL.tr4, 1.54, sy, [['p3', -1], ['appel', tt + 0.05, 100]], (c, s) => { if (t < tt) { lueur(c, n, s, fen(t, TL.p3a - 0.1, TL.p3a + 0.7), t); lueur(c, PM.p3.cible, s, fen(t, TL.p3a + 0.6, TL.donc), t); lueur(c, PM.p3.appel, s, prog(t, TL.donc - 0.1, TL.donc + 0.1), t); } });
      badge(g, t, 3, TL.trois + 0.6, TL.donc); for (let i = 0; i < 5; i++) { const P = ST.pop(t, TL.p3a + 0.1 * i, TL.donc - 0.25, { freq: 3, damp: 7, rot0: 0.8, tilt: 0 }); if (!P) continue; g.save(); g.translate(300 + i * 130, 1385 + Math.sin(i / 4 * Math.PI) * -24); g.rotate(P.rot); g.scale(P.s, P.s); g.globalAlpha = P.a; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 27 : 60; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); trait(g, '#F4CF57', 9); g.restore(); }
      doigt(g, pt, PM.p3.appel, sy, t, tt); FX.vibre(g, 540, 1300, 190, t, tt + 0.15, TL.tr5 + 0.5);
    } },
  // ---------------------------------------------------------------- menuisier
  menuisier: {
    moi: { chapeau: 'crayon', top: '#8C4F1D', topSh: '#623510', topLt: '#B0743C', under: '#F2EEE4', underSh: '#D4CCBA' }, fonds: { E: ['#C08648', '#6E4014', '#452606', '#E2B47C'], F: ['#4F8F8A', '#1C524E', '#0C3330', '#84C2BC'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0);
      const C = ['#C24F62', '#5B8FD6', '#E9B53E', '#4B8F6B', '#F1E2CC', '#B07AB8', '#E27B4A', '#8896B8', '#D98A7E', '#C9A961', '#5FAE9A', '#D9523C'];   // le tas de vêtements qui grossit
      C.forEach((c, i) => { const u = clamp((t - TL.tr0 - 0.1 - 0.1 * i) / 0.32); if (u <= 0) return; const r = Math.floor(i / 5), x = 590 + (i % 5) * 104 + r * 52 + 14 * hsh(i), y = lerp(900, 1770 - r * 74, ease.in(u)); g.save(); g.translate(x, y); g.rotate((hsh(i + 3) - .5) * .7 * u); g.beginPath(); g.moveTo(-88, 34); g.quadraticCurveTo(-96, -30, -40, -34); g.quadraticCurveTo(0, -56, 44, -30); g.quadraticCurveTo(96, -30, 86, 34); g.quadraticCurveTo(0, 52, -88, 34); trait(g, c, 7); g.beginPath(); g.moveTo(-40, -6); g.quadraticCurveTo(-6, 14, 34, -8); g.lineWidth = 4; g.stroke(); g.restore(); });
      await human(g, 'paul', (x) => acteur(x, TL.c2 + 1.1, { rot: -8, py: -0.6, bras: 118, coude: -12, joie: (y) => SM(y, [[TL.c2 - 0.1, 0], [TL.c2 + 0.1, 1]]) }), t);
      const P = ST.pop(t, TL.c2 - 0.12, TL.tr1 + 0.5, { freq: 2.4, damp: 8, rot0: 0.1, tilt: 0 });   // la bulle : le dressing rêvé
      if (P) { g.save(); g.translate(735, 905); g.scale(P.s, P.s); g.globalAlpha = P.a; [[-262, 230, 22], [-222, 178, 34]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); trait(g, '#fff', 7); }); const nu = () => { g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, a2 = (i + 1) / 12 * 6.283, am = (a + a2) / 2; const p = (z, k) => [Math.cos(z) * 262 * k, Math.sin(z) * 236 * k]; if (!i) g.moveTo(...p(a, 1)); g.quadraticCurveTo(...p(am, 1.22), ...p(a2, 1)); } g.closePath(); }; nu(); trait(g, '#fff', 10); g.save(); g.beginPath(); g.ellipse(0, 0, 232, 206, 0, 0, 7); g.clip(); const im = A.dressing, k = 470 / im.width; g.drawImage(im, -235, -im.height * k / 2 + 10, 470, im.height * k); g.restore(); g.beginPath(); g.ellipse(0, 0, 232, 206, 0, 0, 7); g.lineWidth = 6; g.strokeStyle = INKC; g.stroke(); g.restore(); FX.pluie(g, 735, 905, 300, t, TL.c2 + 0.1, 8); }
    },
    async E(g, t) {
      const ch = TL.p2a + 0.02, q = ease.out(prog(t, ch, ch + 0.22)), sy = lerp(150, 300, ease.io(prog(t, TL.p2b - 0.55, TL.p2b)));
      tele(g, t, TL.tr3, 1.54, sy, [], (c) => { fondEcran(c, '#fff'); if (q < 1) { c.strokeStyle = '#8C4F1D'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.arc(270, 300, 44, t * 9, t * 9 + 4.2); c.stroke(); } if (q > 0) { c.save(); c.translate(0, (1 - q) * 500); img(c, A.g.p2, sy, q); c.restore(); } lueur(c, PM.p2.cible, sy, prog(t, TL.p2b - 0.1, TL.p2b + 0.1), t); });
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); mot(g, 'INSTANTANÉ !', 640, 1300, t, ch + 0.15, TL.p2b - 0.6, 112, GOLDS, 195, 1.75); FX.pluie(g, 540, 1080, 430, t, TL.p2b + 0.05, 9);
    },
    async F(g, t) {
      const b = PM.p3.cible, tt = TL.p3f - 0.35, sy = 175;
      const pt = tele(g, t, TL.tr4, 1.54, sy, [['p3', -1], ['appel', tt + 0.05, 100]], (c, s) => { if (t < tt) lueur(c, b, s, prog(t, TL.p3a - 0.15, TL.p3a + 0.05), t); });
      badge(g, t, 3, TL.trois + 0.6, TL.donc); if (t < tt) FX.vibre(g, 540, 640 + (b[1] + b[3] / 2 - sy) * 1.54, 420, t, TL.p3b - 0.1, tt); doigt(g, pt, b, sy, t, tt); FX.vibre(g, 540, 1300, 190, t, tt + 0.15, TL.donc + 0.3);
      mot(g, 'C’EST MOI !', 620, 1290, t, w0('l05', iw('l05', /^moi/)), TL.tr5 + 0.5, 124, GOLDS, 200, 1.7);
    } },
  // ================================================================ épisodes 20 à 26
  macon: {
    moi: { chapeau: 'casque', top: '#B85C12', topSh: '#874008', topLt: '#D98240' }, fonds: { E: ['#D9823C', '#7E3E0A', '#4E2404', '#F2B07A'], F: ['#4F7FB0', '#1E3F68', '#0E2442', '#86B0DC'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0);
      const q = ease.back(prog(t, TL.c1 - 0.05, TL.c1 + 0.4)), sq = 1 + 0.035 * Math.sin(t * 13) * (1 - q);
      // l'extension rêvée, en pointillés
      if (q > 0) { g.save(); g.translate(772, 1640); g.scale(q, q); g.globalAlpha = 0.9; g.fillStyle = 'rgba(255,247,214,.72)'; g.fillRect(0, -290, 262, 290); g.setLineDash([26, 18]); g.lineDashOffset = -t * 60; g.lineWidth = 11; g.strokeStyle = '#D9523C'; g.strokeRect(4, -290, 256, 286); g.beginPath(); g.rect(46, -190, 170, 186); g.stroke(); g.setLineDash([]); g.fillStyle = INKC; g.font = `800 58px ${BDK.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('+25 m²', 131, -238); g.restore(); }
      // la petite maison, serrée
      g.save(); g.translate(626, 1640); g.scale(2 - sq, sq); g.beginPath(); g.rect(-140, -330, 280, 330); trait(g, '#F6E4C2', 9); g.beginPath(); g.rect(68, -540, 44, 120); trait(g, '#B4563A', 8); g.beginPath(); g.moveTo(-178, -322); g.lineTo(0, -512); g.lineTo(178, -322); g.closePath(); trait(g, '#B4563A', 9);
      g.beginPath(); g.rect(-34, -168, 76, 168); trait(g, '#3E8C7A', 7); g.beginPath(); g.arc(26, -82, 7, 0, 7); g.fillStyle = '#F4CF57'; g.fill(); [[-112, -276], [58, -276]].forEach(([x, y]) => { g.beginPath(); g.rect(x, y, 60, 72); trait(g, '#BFE0F2', 7); g.beginPath(); g.moveTo(x + 30, y); g.lineTo(x + 30, y + 72); g.stroke(); });
      // elle déborde : ballon, vélo, peluche aux fenêtres
      [[-82, -212, '#D9523C', 24], [86, -214, '#F4CF57', 22]].forEach(([x, y, c, r]) => { g.beginPath(); g.arc(x, y - 6, r, 0, 7); trait(g, c, 6); }); g.restore();
      await human(g, 'lucas', (x) => acteur(x, TL.c2 + 0.35, { x: 270, rot: -4, py: -0.2, bras: 96, coude: -8 }), t);
      mot(g, 'TROP PETITE !', 725, 850, t, TL.c1 + 0.1, TL.tr1 + 0.4, 104, ROUGE, 205, 1.75);
    },
    async E(g, t) {
      const rem = w0('l03', iw('l03', /^à/)), cl = w0('l03', iw('l03', /^clés/)) - 0.2, b = PM.p2.cible, sy = YH;
      tele(g, t, TL.tr3, 1.54, sy, [], (c) => { glisse(c, t, sy, ['p2', 'p2b', 'p2c'], [0, w1('l03', iw('l03', /^pelle/)) - 0.05, cl]); lueur(c, b, sy, t < rem ? fen(t, TL.p2a, rem) : prog(t, cl + 0.2, cl + 0.35), t); lueur(c, PM.p2.pas, sy, fen(t, TL.p2b, cl + 0.8), t); });
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); FX.pluie(g, 540, 1080, 430, t, cl + 0.25, 9);
    },
    async F(g, t) {
      const tt = w1('l04', iw('l04', /^ligne/)) - 0.05, sg = TL.act + 0.05, sy = 145, sA = versAppel(t, tt, YH, PM.p3.appel), b = PM.p3.cible;
      const pt = tele(g, t, TL.tr4, 1.54, sA, [['p3', -1], ['p3b', tt + 0.08, 118], ['p3c', TL.donc - 0.2, sy]], (c, s) => {
        if (t < tt) { for (let i = 0; i < 3; i++) { const p = prog(t, TL.p3a - 0.35 + 0.22 * i, TL.p3a - 0.2 + 0.22 * i); glowRect(c, [b[0] + 14, b[1] - s + 16 + i * (b[3] - 32) / 3, b[2] - 28, (b[3] - 40) / 3], '#F4CF57', p * pulse(t + i)); } lueur(c, PM.p3.appel, s, prog(t, tt - 0.5, tt - 0.35), t); }
        else if (t < TL.donc - 0.15) lueur(c, PM.p3b.cible, 118, prog(t, TL.p3b - 0.1, TL.p3b + 0.1), t);
        else { signature(c, sy, clamp((t - sg) / 0.8)); lueur(c, PM.p3c.cible, sy, prog(t, sg + 0.7, sg + 0.9), t); } });
      badge(g, t, 3, TL.trois + 0.6, TL.tr5 + 0.5); if (t < tt + 0.4) doigt(g, pt, PM.p3.appel, sA, t, tt); FX.vibre(g, 540, 1180, 330, t, TL.p3b, TL.p3b + 1);
      motHaut(g, 'RAPPELÉ !', t, w0('l04', iw('l04', /^lendemain/)), TL.donc - 0.25); mot(g, 'SIGNÉ !', 790, 1330, t, sg + 0.8, TL.tr5 + 0.5, 112, GOLDS, 140, 1.5);
    } },
  // ---------------------------------------------------------------- coiffeur
  coiffeur: {
    moi: { chapeau: 'peigne', top: '#2B2B33', topSh: '#17171C', topLt: '#4A4A56', under: '#B2346B', underSh: '#84204C' }, fonds: { E: ['#C94F86', '#6E1A42', '#430C26', '#EC8DB4'], F: ['#4A4F9E', '#1E2258', '#101238', '#7F86D6'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0);
      for (let i = 0; i < 16; i++) { const y = 672 + 34 * Math.sin(i * 1.15 + .4) + 16, a = 0.35 + 0.35 * Math.sin(t * 5 + i * 2); halo2(g, 20 + i * 70, y, 60, a); }
      // le calendrier : 29, 30, 31
      const jours = [TL.tr0 + 0.35, TL.c2 - 0.1, TL.c2 + 0.28]; let n = 0; jours.forEach((x, i) => { if (t >= x) n = i; });
      const P = ST.pop(t, TL.tr0 + 0.35, 1e9, { freq: 2.6, damp: 8, rot0: 0.25, tilt: 0.04 }); if (P) { const u = clamp((t - jours[n]) / 0.3), b = 1 + 0.12 * Math.exp(-(t - jours[n]) * 8); calendrier(g, 760, 960, P.s * b, 'DÉC.', String(29 + n), n === 2 ? '#D9523C' : '#7A4E8C', P.rot + 0.03 * Math.sin(t * 2));
        if (n && u < 1) { g.save(); g.globalAlpha = 1 - u; calendrier(g, 760 + 260 * u, 960 + 500 * u * u, 1, 'DÉC.', String(28 + n), '#7A4E8C', u * 0.9); g.restore(); } }
      await human(g, 'ines', (x) => acteur(x, TL.c2 + 0.75, { x: 270, rot: -6, py: -0.3, bras: 138, coude: -40 }), t);
      mot(g, '2 JOURS !', 745, 1300, t, TL.c2 + 0.3, TL.tr1 + 0.4, 112, ROUGE, 170, 1.55);
    },
    async E(g, t) {
      const b = PM.p2.cible, sy = YH, w = (b[2] - 14) / 2, h = (b[3] - 14) / 2;
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => [0, 1, 2, 3].forEach((i) => { const x = b[0] + (i % 2) * (w + 14), y = b[1] - sy + (i > 1 ? h + 14 : 0), on = prog(t, TL.p2a - 0.1 + 0.13 * i, TL.p2a + 0.13 * i); glowRect(c, [x, y, w, h], '#F4CF57', on * (1 - prog(t, TL.p2b - 0.1, TL.p2b + 0.05)) * pulse(t + i)); glowRect(c, [x + 6, y + h - 78, w - 12, 72], '#F4CF57', prog(t, TL.p2b - 0.1 + 0.08 * i, TL.p2b + 0.05 + 0.08 * i) * pulse(t + i)); }));
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); mot(g, 'ZÉRO APPEL !', 660, 1330, t, w0('l03', iw('l03', /^devoir/)), TL.tr4 + 0.4, 112, GOLDS, 190, 1.75);
    },
    async F(g, t) {
      const tt = TL.p3a + 0.75; reserve(g, t, tt, { sb: YH, avant: (c, s) => lueur(c, PM.p3.cible, s, fen(t, TL.p3a - 0.3, tt - 0.5), t), apres: (c, s) => lueur(c, PM.p3.ferme, s, fen(t, TL.p3b - 0.15, TL.donc), t, '#E0553D') });
      
    } },
  // ---------------------------------------------------------------- restaurateur
  restaurateur: {
    moi: { chapeau: 'toque', top: '#FBF8F0', topSh: '#D6CFC0', topLt: '#FFFFFF', under: '#A32638', underSh: '#7A1826' }, fonds: { E: ['#C24A56', '#6E1422', '#440A14', '#E88A90'], F: ['#3E8C7A', '#144A40', '#0A3029', '#78C4B0'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0);
      // les amis arrivent un par un : 8 avec Amine
      [[610, 1450], [735, 1450], [860, 1450], [985, 1450], [672, 1610], [797, 1610], [922, 1610]].forEach(([x, y], i) => { const t0 = lerp(TL.tr0 + 0.35, TL.c2 - 0.05, i / 6), P = ST.pop(t, t0, 1e9, { freq: 3, damp: 8, rot0: 0.3, tilt: 0 }); if (!P) return; client(g, x, y + Math.sin(t * 5 + i * 1.7) * 7, i + 1, 1.32 * P.s, P.rot); });
      await human(g, 'amine', (x) => acteur(x, TL.c2 + 0.35, { x: 270, rot: -4, py: 0, bras: 92, coude: -10 }), t);
      mot(g, 'ON EST 8 !', 725, 900, t, TL.c2 - 0.02, TL.tr1 + 0.4, 118, { c1: '#FFF3C4', c2: '#F2A93B' }, 185, 1.65);
    },
    async E(g, t) {
      const b = PM.p2.cible, sy = YH;
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { for (let i = 0; i < 3; i++) glowRect(c, [b[0] + 12, b[1] - sy + 16 + i * 139, b[2] - 24, 128], '#F4CF57', prog(t, TL.p2a - 0.15 + 0.22 * i, TL.p2a + 0.22 * i) * (1 - prog(t, TL.p2b - 0.4, TL.p2b - 0.2)) * pulse(t + i)); lueur(c, b, sy, prog(t, TL.p2b - 0.2, TL.p2b), t); });
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); mot(g, 'PAS DE PDF !', 660, 1330, t, TL.p2b - 0.02, TL.tr4 + 0.4, 112, GOLDS, 190, 1.75);
    },
    async F(g, t) {
      const tt = TL.p3b + 0.12, b = PM.p3.cible; reserve(g, t, tt, { avant: (c, s) => { for (let i = 0; i < 3; i++) glowRect(c, [b[0] + 14, b[1] - s + 16 + i * (b[3] - 32) / 3, b[2] - 28, (b[3] - 40) / 3], '#F4CF57', prog(t, TL.p3a - 0.2 + 0.2 * i, TL.p3a - 0.05 + 0.2 * i) * pulse(t + i)); } });
      motHaut(g, '30 SECONDES', t, w0('l04', iw('l04', /^secondes/)), TL.donc - 0.05); motHaut(g, 'BON APPÉTIT !', t, TL.act, TL.tr5 + 0.5);
    } },
  // ---------------------------------------------------------------- carreleur
  carreleur: {
    moi: { chapeau: 'casquette:#0F7C8C:#0A5560:carreau', top: '#0F7C8C', topSh: '#0A5560', topLt: '#4AA6B4' }, fonds: { E: ['#3FA0AE', '#0E4E5A', '#07323A', '#84CCD6'], F: ['#E08A4E', '#8A3E12', '#562406', '#F6B888'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0);
      const f = clamp((t - TL.tr0 - 0.1) / 0.3), fort = ease.out(prog(t, TL.c2 - 0.25, TL.c2 + 0.1));
      // la pomme de douche goutte, puis tout gicle par la fissure
      for (let i = 0; i < 10; i++) { const u = (t * 1.5 + i / 10) % 1, x = 712 + (i % 5) * 32; g.strokeStyle = '#7FC1EE'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 780 + u * 800); g.lineTo(x - 2, 780 + u * 800 + 52); g.stroke(); }
      if (fort > 0) for (let i = 0; i < 34; i++) { const u = (t * 1.9 + i * 0.137) % 1, a = -2.75 + (i % 7) * 0.13, v = 430 + (i * 53) % 260, x = 985 + Math.cos(a) * v * u, y = 1130 + Math.sin(a) * v * u + 760 * u * u; g.beginPath(); g.arc(x, y, (13 + (i % 4) * 5) * (1 - u * .35) * fort, 0, 7); trait(g, i % 3 ? '#8CC8F2' : '#D6EEFF', 5); }
      // l'eau monte, le canard flotte
      const niv = lerp(1840, 1690, ease.io(clamp((t - TL.tr0) / Math.max(1, TL.tr1 - TL.tr0)))) ; await human(g, 'camille', (x) => acteur(x, TL.c2 + 0.55, { x: 255, sec: 1, rot: -8, py: -0.4, bras: 122, coude: -14 }), t);
      g.beginPath(); g.moveTo(-20, 1960); g.lineTo(-20, niv); for (let x = -20; x <= 1110; x += 30) g.lineTo(x, niv + Math.sin(x * 0.02 + t * 4) * 12); g.lineTo(1110, 1960); g.closePath(); g.fillStyle = 'rgba(110,184,232,.82)'; g.fill(); g.lineWidth = 8; g.strokeStyle = INKC; g.stroke();
      g.save(); g.translate(640 + Math.sin(t * 1.3) * 30, niv + Math.sin(t * 4 + 1) * 10); g.rotate(Math.sin(t * 3) * 0.1); g.beginPath(); g.moveTo(-74, -30); g.quadraticCurveTo(-60, 30, 0, 30); g.quadraticCurveTo(66, 30, 64, -24); g.quadraticCurveTo(30, -10, 10, -26); g.quadraticCurveTo(-40, -44, -74, -30); trait(g, '#F4CF57', 7); g.beginPath(); g.arc(26, -56, 38, 0, 7); trait(g, '#F4CF57', 7); g.beginPath(); g.moveTo(58, -62); g.lineTo(92, -50); g.lineTo(58, -40); g.closePath(); trait(g, '#E98A3A', 6); g.beginPath(); g.arc(36, -66, 6, 0, 7); g.fillStyle = INKC; g.fill(); g.restore();
      mot(g, 'PSCHHHH !', 720, 905, t, TL.c2 - 0.05, TL.tr1 + 0.4, 126, BLEU, 195, 1.65);
    },
    async E(g, t) { await SCENES.couvreur.E(g, t); },
    async F(g, t) {
      const tt = TL.act + 0.15, sy = versAppel(t, tt, YH, PM.p3.appel);
      const pt = tele(g, t, TL.tr4, 1.54, sy, [['p3', -1], ['appel', tt + 0.05, 100]], (c, s) => { if (t >= tt) return;
        ['bD', 'bÉ', 'bC', 'bF'].forEach((k, i) => { const z = PM.p3[k], t0 = lerp(TL.p3a, TL.p3b, i / 3.4), q = ease.io(prog(t, t0, t0 + 0.3)); if (q < 1) { c.fillStyle = '#eef1f4'; c.fillRect(z[0] + z[2] * q, z[1] - s - 1, z[2] * (1 - q) + 1, z[3] + 2); } });
        lueur(c, [PM.p3.total[0], PM.p3.total[1], 250, PM.p3.total[3]], s, fen(t, TL.p3b - 0.1, TL.donc), t); lueur(c, PM.p3.appel, s, prog(t, TL.donc - 0.1, TL.donc + 0.1), t); });
      badge(g, t, 3, TL.trois + 0.6, TL.donc); FX.pluie(g, 540, 1080, 430, t, TL.p3b + 0.1, 9); doigt(g, pt, PM.p3.appel, sy, t, tt); FX.vibre(g, 540, 1300, 190, t, tt + 0.15, TL.tr5 + 0.5);
    } },
  // ---------------------------------------------------------------- coach
  coach: {
    moi: { chapeau: 'bandeau', top: '#D9481C', topSh: '#9E2E0C', topLt: '#F07A50', under: '#FBF8F0', underSh: '#D6CFC0' }, fonds: { E: ['#EE7440', '#9A2C0A', '#5E1804', '#FBAA80'], F: ['#4C62B8', '#1C2A66', '#0E1640', '#8496E0'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0);
      const P = ST.pop(t, TL.c1 - 0.35, 1e9, { freq: 2.4, damp: 7, rot0: -0.3, tilt: -0.04 }); if (P) calendrier(g, 770, 930, P.s, 'JANVIER', '1', '#D9523C', P.rot + 0.02 * Math.sin(t * 2));
      // confettis de la veille
      for (let i = 0; i < 26; i++) { const y = 640 + ((t * 95 + i * 137) % 1010), x = (i * 211) % 1080 + Math.sin(t * 2 + i) * 18; g.save(); g.translate(x, y); g.rotate(t * 2 + i); g.fillStyle = ['#F4CF57', '#5B8FD6', '#D9523C', '#7FB08A'][i % 4]; g.fillRect(-9, -5, 18, 10); g.restore(); }
      // l'haltère roule vers Julie
      const r = ease.out(prog(t, TL.c2 - 0.6, TL.c2 + 0.2)), hx = lerp(1300, 760, r), a = -(1 - r) * 9; g.save(); g.translate(hx, 1735); g.beginPath(); g.roundRect(-120, -14, 240, 28, 10); trait(g, '#C9CFDA', 8); [[-120, 82], [-160, 60], [120, 82], [160, 60]].forEach(([x, h]) => { g.beginPath(); g.roundRect(x - 20, -h, 40, h * 2, 13); trait(g, '#2B3350', 8); g.fillStyle = '#4C5678'; g.fillRect(x - 10, -h + 14 + ((a * 20) % 20), 7, h * 2 - 28); }); g.restore();
      await human(g, 'julie', (x) => acteur(x, TL.c2 + 0.35, { x: 270, rot: -4, py: -0.2, bras: 118, coude: -30, joie: (y) => SM(y, [[TL.c1, 0], [TL.c1 + 0.3, 1], [TL.c2 + 0.4, 1], [TL.c2 + 0.6, 0]]) }), t);
      mot(g, 'ON Y VA !', 740, 1310, t, TL.c2, TL.tr1 + 0.4, 116, { c1: '#FFF3C4', c2: '#F2A93B' }, 185, 1.6);
    },
    async E(g, t) {
      const sy = YH, ts = [TL.p2a, lerp(TL.p2a, TL.p2b, .55) + 0.1, TL.p2b + 0.1];
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { ts.forEach((t0, i) => { const z = PM.p2['et' + (i + 1)], on = prog(t, t0 - 0.1, t0 + 0.05); if (on < 1 && t > TL.p2a - 0.4) { c.save(); c.globalAlpha = 0.72 * (1 - on) * prog(t, TL.p2a - 0.4, TL.p2a - 0.2); c.fillStyle = '#fff'; c.fillRect(z[0], z[1] - sy, z[2], z[3]); c.restore(); } glowRect(c, [z[0] - 12, z[1] - sy + 4, z[2] + 24, z[3] - 6], '#F4CF57', on * pulse(t + i)); }); });
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); FX.pluie(g, 540, 1080, 430, t, w0('l03', iw('l03', /^secondes/)), 9);
    },
    async F(g, t) {
      const tt = TL.p3b + 0.35; reserve(g, t, tt, { avant: (c, s) => lueur(c, PM.p3.choix, s, prog(t, TL.p3a - 0.1, TL.p3a + 0.1), t, '#17A264') });
      motHaut(g, 'C’EST PARTI !', t, TL.act + 0.05, TL.tr5 + 0.5);
    } },
  // ---------------------------------------------------------------- déménageur
  demenageur: {
    moi: { chapeau: 'casquette:#1F7A4D:#125232:carton', top: '#1F7A4D', topSh: '#125232', topLt: '#4CA878' }, fonds: { E: ['#45A070', '#125232', '#083420', '#86CFA6'], F: ['#D9A04C', '#86560E', '#543404', '#F4CC88'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0);
      const b = Math.sin(t * 6) * 0.02, cl = t < TL.c2 ? 0 : 1;
      // « loué » : le panneau tombe sur la façade
      const P = ST.pop(t, TL.c1 - 0.1, 1e9, { freq: 2.6, damp: 7, rot0: 0.5, tilt: -0.05 });
      // la petite voiture et la montagne d'affaires
      const pile = [[(gg) => { gg.beginPath(); gg.roundRect(-190, -88, 380, 88, 26); trait(gg, '#5B8FD6', 8); gg.beginPath(); gg.roundRect(-206, -140, 56, 140, 22); trait(gg, '#4678BC', 8); gg.beginPath(); gg.roundRect(150, -140, 56, 140, 22); trait(gg, '#4678BC', 8); }, 0, 92], [(gg) => carton(gg, 200, 128, 'CUISINE'), -90, 126], [(gg) => carton(gg, 164, 110, 'LIVRES', '#B9854A'), 104, 0], [(gg) => carton(gg, 210, 116, 'FRAGILE'), 10, 114], [(gg) => { gg.beginPath(); gg.rect(-8, -118, 16, 118); trait(gg, '#C9A04A', 6); gg.beginPath(); gg.moveTo(-36, -190); gg.lineTo(36, -190); gg.lineTo(62, -104); gg.lineTo(-62, -104); gg.closePath(); trait(gg, '#F4CF57', 7); }, -46, 0], [(gg) => { gg.beginPath(); gg.moveTo(-34, -56); gg.lineTo(34, -56); gg.lineTo(26, 0); gg.lineTo(-26, 0); gg.closePath(); trait(gg, '#D9523C', 7); for (let k = -2; k < 3; k++) { gg.save(); gg.translate(0, -54); gg.rotate(k * .42); gg.beginPath(); gg.ellipse(0, -52, 17, 52, 0, 0, 7); trait(gg, '#5DA957', 5); gg.restore(); } }, 72, 0]];
      g.save(); g.translate(775, 1455); let y = 0; g.rotate(b * .4);
      pile.forEach(([f, x, h], i) => { const t0 = TL.tr0 + 0.12 + 0.2 * i, u = clamp((t - t0) / 0.26); const w = b * (1 + i * .9); if (u > 0) { g.save(); g.translate(x + w * 160, y - (1 - ease.in(u)) * 900); g.rotate(w); f(g); g.restore(); } y -= h; });
      g.restore();
      const ec = 1 - 0.07 * Math.abs(Math.sin(t * 6)); g.save(); g.translate(775, 1745); g.scale(1, ec); g.beginPath(); g.moveTo(-262, -60); g.lineTo(-262, -150); g.quadraticCurveTo(-250, -186, -190, -192); g.lineTo(-140, -286); g.lineTo(140, -286); g.lineTo(196, -192); g.quadraticCurveTo(266, -184, 268, -130); g.lineTo(268, -60); g.closePath(); trait(g, '#E9657F', 9); g.beginPath(); g.moveTo(-160, -194); g.lineTo(-118, -262); g.lineTo(-10, -262); g.lineTo(-10, -194); g.closePath(); trait(g, '#CDE6F2', 7); g.beginPath(); g.moveTo(16, -194); g.lineTo(16, -262); g.lineTo(122, -262); g.lineTo(166, -194); g.closePath(); trait(g, '#CDE6F2', 7); [[-150, -48], [160, -48]].forEach(([x, yy]) => { g.beginPath(); g.arc(x, yy, 58, 0, 7); trait(g, '#1E2130', 9); g.beginPath(); g.arc(x, yy, 24, 0, 7); trait(g, '#C9CFDA', 6); }); g.restore();
      if (P) { g.save(); g.translate(575, 800); g.rotate(P.rot); g.scale(P.s, P.s); g.beginPath(); g.roundRect(-150, -72, 300, 144, 24); trait(g, '#1F7A4D', 10); g.fillStyle = '#fff'; g.font = '112px Bangers'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LOUÉ !', 0, 6); g.restore(); }
      await human(g, 'mehdi', (x) => acteur(x, TL.c2 + 0.45, { x: 250, rot: -8, py: -0.5, bras: 122, coude: -16, joie: (z) => SM(z, [[TL.c1 - 0.2, 0], [TL.c1, 1], [TL.c2, 1], [TL.c2 + 0.2, 0]]) }), t);
      mot(g, 'ÇA PASSE PAS !', 675, 1290, t, TL.c2 + 0.05, TL.tr1 + 0.4, 96, ROUGE, 175, 1.85);
    },
    async E(g, t) {
      const sy = YH;
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { lueur(c, PM.p2.note, sy, fen(t, TL.p2a - 0.1, TL.p2b + 0.1), t); [1, 2].forEach((i) => lueur(c, PM.p2['com' + i], sy, prog(t, TL.p2a + 0.25 + 0.4 * i, TL.p2a + 0.4 + 0.4 * i), t + i)); });
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); etoiles5(g, t, TL.p2a, TL.tr4 + 0.4, 1370);
    },
    async F(g, t) {
      const tt = TL.p3b + 0.35, ad = w0('l04', iw('l04', /^adresses/)), d = PM.p3.dep, a = PM.p3.arr, sy = versAppel(t, tt, YH, PM.p3.appel);
      const pt = tele(g, t, TL.tr4, 1.54, sy, [['p3', -1], ['p3b', TL.donc - 0.15, 118]], (c, s) => { if (t < TL.donc - 0.15) { lueur(c, d, s, fen(t, TL.p3a - 0.1, tt), t); lueur(c, a, s, fen(t, ad - 0.1, tt), t); const u = ease.io(prog(t, ad, ad + 0.6)); if (u > 0 && t < tt) { c.beginPath(); c.arc(d[0] + 37, lerp(d[1] + d[3] / 2, a[1] + a[3] / 2, u) - s, 17, 0, 7); trait(c, '#F4CF57', 5); } lueur(c, PM.p3.appel, s, prog(t, TL.p3b - 0.3, TL.p3b - 0.1), t); } else lueur(c, PM.p3b.cible, 118, prog(t, TL.act - 0.2, TL.act), t); });
      badge(g, t, 3, TL.trois + 0.6, TL.tr5 + 0.5); if (t < TL.donc) doigt(g, pt, PM.p3.appel, sy, t, tt);
      mot(g, '2 MINUTES', 680, 1335, t, TL.p3f - 0.55, TL.donc - 0.2, 118, GOLDS, 175, 1.65); FX.pluie(g, 540, 1150, 430, t, TL.donc + 0.1, 9); motHaut(g, 'J’ARRIVE !', t, TL.act - 0.05, TL.tr5 + 0.5);
    } },
  // ---------------------------------------------------------------- photographe
  photographe: {
    moi: { chapeau: 'beret', top: '#7A4E8C', topSh: '#543062', topLt: '#A27CB2', under: '#F2EEE4', underSh: '#D4CCBA' }, fonds: { E: ['#9A6CAE', '#472456', '#2A1236', '#C8A2D8'], F: ['#E08AA0', '#8E3450', '#581A30', '#F6B8C6'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0);
      const coeur = (x, y, s, col, w = 6) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 34); g.bezierCurveTo(-62, -10, -40, -58, 0, -26); g.bezierCurveTo(40, -58, 62, -10, 0, 34); trait(g, col, w / s); g.restore(); };
      for (let i = 0; i < 9; i++) { const u = (t * 0.32 + i * 0.137) % 1; g.save(); g.globalAlpha = Math.min(1, 3 * (1 - u)); coeur(560 + (i * 97) % 460 + Math.sin(t * 2 + i) * 22, 1560 - u * 760, 0.55 + (i % 3) * 0.22, ['#E9657F', '#fff', '#F29BB8'][i % 3], 6); g.restore(); }
      const P = ST.pop(t, TL.c2 - 0.3, 1e9, { freq: 2.4, damp: 7, rot0: 0.3, tilt: 0.04 }); if (P) calendrier(g, 795, 1240, P.s * 0.92, 'JUIN', '12', '#E9657F', P.rot + 0.02 * Math.sin(t * 2.2));
      await human(g, 'manon', (x) => acteur(x, TL.c2 + 0.4, { x: 270, rot: -4, py: -0.1, bras: 112, coude: -46, joie: () => 1 }), t);
      mot(g, 'ELLE A DIT OUI !', 690, 850, t, TL.c1 - 0.05, TL.tr1 + 0.4, 98, { c1: '#FFFFFF', c2: '#F7A8BC' }, 190, 2.0);
    },
    async E(g, t) {
      const sy = 158, ts = [0, w0('l03', iw('l03', /^jusqu/)) - 0.1, w0('l03', iw('l03', /^dernière/)) - 0.05, w0('l03', iw('l03', /^danse/)) - 0.02], b = PM.p2.cible;
      tele(g, t, TL.tr3, 1.54, sy, [], (c) => { glisse(c, t, sy, ['p2', 'p2b', 'p2c', 'p2d'], ts); lueur(c, b, sy, t < TL.p2b ? prog(t, TL.p2a - 0.1, TL.p2a + 0.1) : prog(t, ts[3] + 0.25, ts[3] + 0.4), t); lueur(c, PM.p2.h, sy, fen(t, TL.p2b - 0.1, ts[3] + 0.3), t); });
      const fl = ts.slice(1).reduce((m, x) => Math.max(m, t > x ? Math.exp(-(t - x) * 9) : 0), 0); if (fl > .02) { g.save(); g.globalAlpha = 0.75 * fl; g.fillStyle = '#fff'; g.fillRect(0, 0, PW, PH_); g.restore(); }   // éclair de flash à chaque photo
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); FX.pluie(g, 540, 1080, 430, t, ts[3] + 0.3, 9);
    },
    async F(g, t) {
      const tt = w0('l04', iw('l04', /^est/)) + 0.05, t2 = TL.act + 0.12, sb = versAppel(t, t2, 118, PM.p3b.appel), sA = versAppel(t, tt, YH, PM.p3.appel), z = PM.p3.date;
      const pt = tele(g, t, TL.tr4, 1.54, sA, [['p3', -1], ['p3b', tt + 0.08, sb]], (c, s) => { if (t < tt) { if (t > TL.p3a - 0.15) { const p = prog(t, TL.p3a - 0.15, TL.p3a + 0.1); c.beginPath(); c.arc(z[0] + z[2] / 2, z[1] - s + z[3] / 2, 43, -1.6, -1.6 + 6.283 * p); c.lineWidth = 8; c.strokeStyle = '#D9523C'; c.stroke(); } lueur(c, PM.p3.appel, s, prog(t, tt - 0.35, tt - 0.2), t); } else { lueur(c, PM.p3b.cible, sb, fen(t, TL.p3b, TL.donc), t); lueur(c, PM.p3b.appel, sb, prog(t, TL.donc - 0.1, TL.donc + 0.1), t); } });
      badge(g, t, 3, TL.trois + 0.6, TL.tr5 + 0.5); if (t < tt + 0.4) doigt(g, pt, PM.p3.appel, sA, t, tt); else doigt(g, pt, PM.p3b.appel, sb, t, t2);
      motHaut(g, 'LIBRE !', t, TL.p3b, TL.donc - 0.1, 120); FX.pluie(g, 540, 1150, 430, t, t2 + 0.05, 9); mot(g, 'RÉSERVÉ !', 560, 830, t, t2 + 0.1, TL.tr5 + 0.5, 116, GOLDS, 150, 1.8);
    } } };
const SCENE = SCENES[FI.m];
SCENE.init = async () => { A.bgB = await BDK.layer(BG_METIERS[FI.m](), [0, 0, 1080, 1920], 1080, 1920, ['couvreur', 'garagiste', 'restaurateur'].includes(FI.m) ? bdNight : (c, w, h) => bdDay(c, w, h, '#7A5A3A')); if (FI.m === 'menuisier') A.dressing = await loadImg('../sites/photos/men-hero.webp'); };
