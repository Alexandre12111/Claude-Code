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
        else { const z = PM.p3c.sign, u = clamp((t - sg) / 0.8); c.save(); c.translate(z[0] + 40, z[1] - s + 96); c.strokeStyle = '#1F55B0'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); const N = 90; for (let i = 0; i <= N * u; i++) { const v = i / N, x = v * 300 + 30 * Math.sin(v * 38) * (1 - v * .5), y = -30 - 62 * Math.cos(v * 38) * Math.pow(1 - v, 1.3) * (0.55 + 0.45 * Math.sin(v * 9 + 1)) + (v > .82 ? 34 * Math.sin((v - .82) * 17) : 0); c[i ? 'lineTo' : 'moveTo'](x, y); } if (u > 0) c.stroke(); c.restore(); lueur(c, PM.p3c.cible, s, prog(t, sg + 0.7, sg + 0.9), t); } });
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
    } } };
const SCENE = SCENES[FI.m];
SCENE.init = async () => { A.bgB = await BDK.layer(BG_METIERS[FI.m](), [0, 0, 1080, 1920], 1080, 1920, FI.m === 'couvreur' || FI.m === 'garagiste' ? bdNight : (c, w, h) => bdDay(c, w, h, '#7A5A3A')); if (FI.m === 'menuisier') A.dressing = await loadImg('../sites/photos/men-hero.webp'); };
