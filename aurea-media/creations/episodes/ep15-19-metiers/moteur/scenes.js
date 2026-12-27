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

// choix validé au doigt : cadre vert et coche (créneau, réponse d'un formulaire)
function coche(c, T, s, q) { if (q <= 0) return; c.save(); c.globalAlpha = q; c.beginPath(); c.roundRect(T[0] + 2, T[1] - s + 2, T[2] - 4, T[3] - 4, 20); c.lineWidth = 9; c.strokeStyle = '#17A264'; c.stroke(); const x = T[0] + T[2] - 8, y = T[1] - s + 8; c.beginPath(); c.arc(x, y, 22, 0, 7); c.fillStyle = '#17A264'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x - 3, y + 8); c.lineTo(x + 10, y - 8); c.stroke(); c.restore(); }
// souris (épisode 36), tournée vers la droite, avec ou sans fromage
function souris(g, x, y, k, t, fromage) { g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'round'; g.beginPath(); g.moveTo(-64, 6); g.bezierCurveTo(-120, 20, -110, -40 + 8 * Math.sin(t * 9), -160, -26); g.lineWidth = 15; g.strokeStyle = INKC; g.stroke(); g.lineWidth = 7; g.strokeStyle = '#E9A0B0'; g.stroke();
  g.beginPath(); g.moveTo(-70, 24); g.quadraticCurveTo(-76, -52, 4, -54); g.quadraticCurveTo(60, -50, 92, 6); g.quadraticCurveTo(84, 28, 50, 28); g.closePath(); trait(g, '#A9AFC0', 7); [[-40, 30], [30, 30]].forEach(([a, b]) => { g.beginPath(); g.ellipse(a + 6 * Math.sin(t * 30 + a), b, 17, 8, 0, 0, 7); trait(g, '#E9A0B0', 5); }); [[14, -52, 25], [44, -44, 23]].forEach(([a, b, r]) => { g.beginPath(); g.arc(a, b, r, 0, 7); trait(g, '#A9AFC0', 6); g.beginPath(); g.arc(a, b, r * .55, 0, 7); g.fillStyle = '#E9A0B0'; g.fill(); }); g.beginPath(); g.arc(58, -14, 7, 0, 7); g.fillStyle = INKC; g.fill(); g.beginPath(); g.arc(93, 6, 8, 0, 7); trait(g, '#E9657F', 4);
  if (fromage) { g.beginPath(); g.moveTo(92, 14); g.lineTo(168, -8); g.lineTo(168, 40); g.lineTo(96, 40); g.closePath(); trait(g, '#F4CF57', 6); [[142, 14, 8], [120, 28, 6]].forEach(([a, b, r]) => { g.beginPath(); g.arc(a, b, r, 0, 7); g.fillStyle = '#D9A02C'; g.fill(); }); } g.restore(); }
// taxi de profil (épisode 39), il roule vers la gauche
function voiture(g, x, y, k, t) { g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.roundRect(-52, -262, 104, 44, 10); trait(g, '#FFF6D0', 8); g.fillStyle = INKC; g.font = '36px Bangers'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TAXI', 0, -238); g.beginPath(); g.moveTo(-160, -110); g.lineTo(-96, -212); g.quadraticCurveTo(-88, -222, -70, -222); g.lineTo(86, -222); g.quadraticCurveTo(110, -222, 124, -204); g.lineTo(186, -110); g.closePath(); trait(g, '#F4CF57', 10); g.beginPath(); g.moveTo(-122, -118); g.lineTo(-76, -192); g.lineTo(-6, -192); g.lineTo(-6, -118); g.closePath(); trait(g, '#CDEBFA', 7); g.beginPath(); g.moveTo(16, -118); g.lineTo(16, -192); g.lineTo(88, -192); g.lineTo(140, -118); g.closePath(); trait(g, '#CDEBFA', 7);
  g.beginPath(); g.moveTo(-262, -10); g.lineTo(-262, -70); g.quadraticCurveTo(-256, -108, -160, -116); g.lineTo(200, -116); g.quadraticCurveTo(258, -108, 262, -70); g.lineTo(262, -10); g.closePath(); trait(g, '#F4CF57', 10); for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? INKC : '#fff'; g.fillRect(-226 + i * 25, -72, 25, 15); g.fillStyle = i % 2 ? '#fff' : INKC; g.fillRect(-226 + i * 25, -57, 25, 15); } g.beginPath(); g.ellipse(-246, -76, 16, 20, 0, 0, 7); trait(g, '#FFF6D0', 6); [-160, 156].forEach((d) => { g.beginPath(); g.arc(d, -8, 54, 0, 7); trait(g, '#262A36', 9); g.beginPath(); g.arc(d, -8, 25, 0, 7); trait(g, '#C9CFDA', 6); g.save(); g.translate(d, -8); g.rotate(-t * 14); g.beginPath(); g.moveTo(-20, 0); g.lineTo(20, 0); g.moveTo(0, -20); g.lineTo(0, 20); g.lineWidth = 6; g.stroke(); g.restore(); }); g.restore(); }

// bulle de rêve ronde : une photo dans un nuage, reliée au personnage par trois ronds
function bulleReve(g, x, y, r, im, t, t0, de) { const P = ST.pop(t, t0, 1e9, { freq: 2.6, damp: 7 }); if (!P) return; const s = P.s; [.12, .3, .52].forEach((u, i) => { g.beginPath(); g.arc(lerp(de[0], x - r * .55, u * 1.6), lerp(de[1], y + r * .75, u * 1.6), (14 + 12 * i) * s, 0, 7); trait(g, '#fff', 7); });
  g.save(); g.translate(x, y + 7 * Math.sin(t * 2)); g.scale(s, s); const n = 11, p = new Path2D(); for (let i = 0; i < n; i++) { const a = i / n * 6.283, X = Math.cos(a) * r * .96, Y = Math.sin(a) * r * .8; p.moveTo(X + r * .32, Y); p.arc(X, Y, r * .32, 0, 7); } p.addPath((() => { const q = new Path2D(); q.ellipse(0, 0, r, r * .85, 0, 0, 7); return q; })()); g.lineWidth = 18; g.strokeStyle = INKC; g.stroke(p); g.fillStyle = '#fff'; g.fill(p); g.beginPath(); g.ellipse(0, 0, r * 1.02, r * .86, 0, 0, 7); g.clip(); const k = Math.max(2.1 * r / im.width, 1.8 * r / im.height); g.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); g.restore(); }
// dessins de tatouage (épisode 44) : 0 boussole, 1 rose, 2 ancre
function motif(g, k, s, col = '#2A2333') { g.save(); g.scale(s, s); g.lineWidth = 7; g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; const L = (P, f) => { g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); if (f) { g.closePath(); g.fill(); } else g.stroke(); };
  if (k === 0) { g.beginPath(); g.arc(0, 0, 76, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); L([[0, -96], [15, -15], [0, 0]], 1); g.beginPath(); g.moveTo(0, -96); g.lineTo(-15, -15); g.lineTo(0, 0); g.stroke(); g.restore(); } }
  if (k === 1) { g.beginPath(); for (let a = 0; a < 15; a += .2) { const r = 4 + a * 3.7; g.lineTo(Math.cos(a) * r, -26 + Math.sin(a) * r * .9); } g.stroke(); g.beginPath(); g.moveTo(0, 32); g.quadraticCurveTo(14, 70, -6, 108); g.stroke(); [[1, 60], [-1, 84]].forEach(([d, y]) => { g.beginPath(); g.moveTo(2, y); g.quadraticCurveTo(d * 30, y - 36, d * 62, y - 14); g.quadraticCurveTo(d * 34, y + 14, 2, y); g.stroke(); }); }
  if (k === 2) { g.lineWidth = 12; g.beginPath(); g.arc(0, -72, 18, 0, 7); g.stroke(); L([[0, -54], [0, 84]]); L([[-40, -28], [40, -28]]); g.beginPath(); g.arc(0, 10, 74, .25, Math.PI - .25); g.stroke(); L([[-92, 42], [-70, 8], [-50, 44]], 1); L([[92, 42], [70, 8], [50, 44]], 1); } g.restore(); }
// choix en ligne puis demande de devis : on touche le bouton (p3), la confirmation (p3d) arrive
function devisEnLigne(g, t, tt, etapes, avant) { const sy = versAppel(t, tt, YH + 118, PM.p3.appel), pt = tele(g, t, TL.tr4, 1.54, sy, [...etapes, ['p3d', tt + .08, 118]], (c, s) => { if (t < tt) { avant(c, s); lueur(c, PM.p3.appel, s, prog(t, tt - .5, tt - .35), t); } else lueur(c, PM.p3d.cible, 118, prog(t, TL.act - .1, TL.act + .1), t); }); badge(g, t, 3, TL.trois + .6, TL.tr5 + .5); doigt(g, pt, PM.p3.appel, sy, t, tt); FX.pluie(g, 540, 1150, 430, t, tt + .2, 9); return pt; }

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
      motHaut(g, 'LIBRE !', t, TL.p3b, TL.donc - 0.1, 120); FX.pluie(g, 540, 1150, 430, t, t2 + 0.05, 9); mot(g, 'RÉSERVÉ !', 560, 782, t, t2 + 0.1, TL.tr5 + 0.5, 88, GOLDS, 104, 1.9);
    } },
  // ================================================================ épisodes 27 à 33
  // ---------------------------------------------------------------- vitrier
  vitrier: {
    moi: { chapeau: 'casquette:#1877A8:#0E4F73:carreau', top: '#1877A8', topSh: '#0E4F73', topLt: '#56A8D0' }, fonds: { E: ['#4FA3CC', '#125578', '#08344C', '#94CDE8'], F: ['#D98A4E', '#84400F', '#522406', '#F4BC8C'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const ch = TL.c1 + 0.02, X = 770, Y = 1010, casse = t >= ch;
      // la vitre, puis le trou en étoile et les fissures
      g.save(); g.beginPath(); g.rect(524, 744, 492, 552); g.clip(); g.fillStyle = 'rgba(225,244,255,.34)'; g.fillRect(524, 744, 492, 552); g.fillStyle = 'rgba(255,255,255,.4)'; [[560, 70], [660, 26]].forEach(([x, l]) => { g.beginPath(); g.moveTo(x + 150, 744); g.lineTo(x + 150 + l, 744); g.lineTo(x - 130 + l, 1296); g.lineTo(x - 130, 1296); g.closePath(); g.fill(); });
      if (casse) { const u = ease.out(prog(t, ch, ch + 0.12)); g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + 0.2, l = (300 + 160 * hsh(i)) * u; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a + 0.12) * l * .5, Y + Math.sin(a + 0.12) * l * .5); g.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); g.stroke(); } [150, 235].forEach((r) => { g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 13; i++) { const a = i / 13 * 6.283 + 0.2 + 0.06, q = r * u * (0.86 + 0.25 * hsh(i % 13 + r)); g[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * q, Y + Math.sin(a) * q); } g.stroke(); });
        g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, r = (i % 2 ? 62 : 112) * u; g[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * r, Y + Math.sin(a) * r); } g.closePath(); trait(g, '#5FA0C4', 7); }
      g.restore(); g.lineWidth = 34; g.strokeStyle = INKC; g.strokeRect(520, 740, 500, 560); g.lineWidth = 20; g.strokeStyle = '#FBF3E6'; g.strokeRect(520, 740, 500, 560);
      // les éclats tombent
      if (casse) for (let i = 0; i < 16; i++) { const u = t - ch, vx = (hsh(i) - .5) * 900, vy = -260 - 420 * hsh(i + 20), fin = 1760 + 90 * hsh(i + 40), y = Math.min(fin, Y + vy * u + 1500 * u * u), pose = y >= fin, tq = pose ? 0.9 : u; const x = X + vx * Math.min(tq, .85); g.save(); g.translate(x, y); g.rotate(pose ? hsh(i) * 6 : u * 9 * (hsh(i) - .5) + i); const s = 18 + 26 * hsh(i + 7); g.beginPath(); g.moveTo(-s, s * .6); g.lineTo(0, -s); g.lineTo(s * .8, s * .7); g.closePath(); trait(g, '#DDF2FC', 5); g.restore(); }
      await human(g, 'antoine', (x) => acteur(x, TL.c2 + 0.75, { x: 255, sec: t > ch && t < ch + 0.5 ? 1 : 0, rot: -7, py: -0.3, bras: 122, coude: -16 }), t);
      // le ballon grossit derrière la vitre, la traverse, rebondit sur le tapis
      let bx, by, r; if (!casse) { const u = clamp((t - ch + 0.5) / 0.5); bx = lerp(980, X, u); by = lerp(900, Y, u) - 90 * Math.sin(u * 3.14); r = lerp(14, 58, u * u); if (t < ch - 0.5) r = 0; } else { const u = clamp((t - ch) / 0.42), v = Math.max(0, t - ch - 0.42); bx = lerp(X, 700, u) - Math.min(v, 1.2) * 60; by = u < 1 ? lerp(Y, 1745, u * u) : 1745 - Math.abs(Math.sin(v * 6)) * 190 * Math.exp(-v * 2.1); r = lerp(58, 92, u); }
      if (r > 0) { g.save(); g.translate(bx, by); g.rotate(t * (casse ? 5 * Math.exp(-(t - ch) * .9) : 9)); g.scale(r / 92, r / 92); g.beginPath(); g.arc(0, 0, 92, 0, 7); trait(g, '#fff', 10); g.save(); g.beginPath(); g.arc(0, 0, 90, 0, 7); g.clip(); const pent = (x, y, s, a0) => { g.beginPath(); for (let k = 0; k < 5; k++) { const a = a0 + k * 1.2566; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * s, y + Math.sin(a) * s); } g.closePath(); g.fillStyle = INKC; g.fill(); }; pent(0, 0, 32, -1.57); for (let k = 0; k < 5; k++) { const a = -1.57 + k * 1.2566; g.lineWidth = 6; g.strokeStyle = INKC; g.beginPath(); g.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); g.lineTo(Math.cos(a) * 62, Math.sin(a) * 62); g.stroke(); pent(Math.cos(a) * 88, Math.sin(a) * 88, 30, a + 3.14); } g.restore(); g.restore(); }
      mot(g, 'CRAAAC !', 725, 1450, t, ch + 0.02, TL.tr1 + 0.4, 128, BLEU, 180, 1.65);
    },
    async E(g, t) {
      const b = PM.p2.cible, sy = YH;
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { lueur(c, b, sy, prog(t, TL.p2a - 0.1, TL.p2a + 0.1), t); });
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); mot(g, 'EN 1 HEURE !', 650, 1330, t, TL.p2b, TL.tr4 + 0.4, 118, GOLDS, 190, 1.75); FX.pluie(g, 540, 1080, 430, t, TL.p2b + 0.05, 9);
    },
    async F(g, t) {
      const ph = TL.p3a + 0.05, rc = w0('l04', iw('l04', /^reçoit/)), tt = rc - 0.25, sA = versAppel(t, tt, YH, PM.p3b.appel), sb = 118;
      const pt = tele(g, t, TL.tr4, 1.54, sA, [['p3', -1], ['p3b', ph + 0.12], ['p3c', tt + 0.1, sb]], (c, s) => { if (t < tt) { lueur(c, PM.p3.ph, s, fen(t, ph - 0.3, tt - 0.4), t); lueur(c, PM.p3b.appel, s, prog(t, tt - 0.5, tt - 0.3), t); } else { lueur(c, PM.p3c.cible, sb, fen(t, TL.p3b - 0.1, TL.donc), t); lueur(c, PM.p3c.appel, sb, prog(t, TL.donc, TL.donc + 0.15), t); } });
      const fl = t > ph ? Math.exp(-(t - ph) * 9) : 0; if (fl > .02) { g.save(); g.globalAlpha = .8 * fl; g.fillStyle = '#fff'; g.fillRect(0, 0, PW, PH_); g.restore(); }
      badge(g, t, 3, TL.trois + 0.6, TL.tr5 + 0.5); if (t < tt + 0.4) doigt(g, pt, PM.p3b.appel, sA, t, tt); else doigt(g, pt, PM.p3c.appel, sb, t, TL.act);
      motHaut(g, 'DANS L’HEURE !', t, w0('l04', iw('l04', /^l.heure/)), TL.act - 0.02, 98); motHaut(g, 'RÉPARÉE !', t, TL.act + 0.04, TL.tr5 + 0.5); FX.pluie(g, 540, 1150, 430, t, TL.act + 0.05, 9);
    } },
  // ---------------------------------------------------------------- esthéticienne
  estheticienne: {
    moi: { chapeau: 'fleur', top: '#FBF8F6', topSh: '#E2D0D8', topLt: '#FFFFFF', under: '#B84A78', underSh: '#8A3056' }, fonds: { E: ['#DC7FA4', '#8A2E56', '#561632', '#F6B8CE'], F: ['#6C8FC4', '#2C4A7E', '#162A50', '#A8C2E6'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0);
      // le tailleur de l'entretien, sur son cintre
      const bal = Math.sin(t * 1.7) * 0.02; g.save(); g.translate(905, 700); g.rotate(bal); g.lineWidth = 9; g.strokeStyle = INKC; g.beginPath(); g.arc(0, -16, 20, 2.6, 7.4); g.stroke(); g.beginPath(); g.moveTo(0, 6); g.lineTo(-118, 66); g.lineTo(118, 66); g.closePath(); trait(g, '#B9794A', 8); g.beginPath(); g.moveTo(-40, 40); g.lineTo(-150, 84); g.lineTo(-176, 330); g.lineTo(-122, 336); g.lineTo(-112, 400); g.lineTo(112, 400); g.lineTo(122, 336); g.lineTo(176, 330); g.lineTo(150, 84); g.lineTo(40, 40); g.lineTo(0, 190); g.closePath(); trait(g, '#33446E', 9); g.beginPath(); g.moveTo(-40, 40); g.lineTo(0, 190); g.lineTo(40, 40); g.quadraticCurveTo(0, 62, -40, 40); trait(g, '#fff', 7); g.beginPath(); g.moveTo(0, 190); g.lineTo(0, 400); g.stroke(); [240, 310].forEach((y) => { g.beginPath(); g.arc(16, y, 8, 0, 7); trait(g, '#F4CF57', 4); }); g.restore();
      const P = ST.pop(t, TL.c2 - 0.3, 1e9, { freq: 2.4, damp: 7, rot0: 0.3, tilt: -0.05 }); if (P) calendrier(g, 730, 1130, P.s * 0.86, 'VENDREDI', '8', '#B84A78', P.rot + 0.02 * Math.sin(t * 2));
      await human(g, 'clara', (x) => acteur(x, TL.c2 + 0.45, { x: 262, rot: -7, py: -0.3, bras: 138, coude: -36 }), t);
      mot(g, 'ENTRETIEN !', 640, 850, t, TL.c1, TL.c2 - 0.15, 112, GOLDS, 180, 1.7); mot(g, 'DANS 3 JOURS !', 700, 1430, t, TL.c2 + 0.1, TL.tr1 + 0.4, 100, ROUGE, 165, 1.95);
    },
    async E(g, t) {
      const sy = YH, px = w0('l03', iw('l03', /^prix/));
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => [0, 1, 2].forEach((i) => { const s = PM.p2['s' + i], fin = 1 - prog(t, TL.p2b - 0.12, TL.p2b); glowRect(c, [s[0] - 10, s[1] - sy + 4, s[2] + 20, s[3] - 8], '#F4CF57', prog(t, TL.p2a - 0.1 + 0.14 * i, TL.p2a + 0.05 + 0.14 * i) * fin * pulse(t + i)); lueur(c, PM.p2['d' + i], sy, prog(t, TL.p2b - 0.05 + 0.08 * i, TL.p2b + 0.08 + 0.08 * i), t + i); lueur(c, PM.p2['x' + i], sy, prog(t, px - 0.05 + 0.08 * i, px + 0.08 + 0.08 * i), t + i); }));
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); FX.pluie(g, 540, 1080, 430, t, px + 0.15, 9);
    },
    async F(g, t) {
      const tt = TL.p3a + 0.8, b = PM.p3.cible, ma = w0('l04', iw('l04', /^m.appeler/)); reserve(g, t, tt, { avant: (c, s) => { for (let i = 0; i < 3; i++) glowRect(c, [b[0] + 14, b[1] - s + 16 + i * (b[3] - 32) / 3, b[2] - 28, (b[3] - 40) / 3], '#F4CF57', prog(t, TL.p3a - 0.2 + 0.18 * i, TL.p3a - 0.05 + 0.18 * i) * pulse(t + i)); } });
      motHaut(g, 'SANS APPELER !', t, ma, TL.donc, 98); motHaut(g, 'CHEZ MOI !', t, w0('l05', iw('l05', /^chez/)), TL.tr5 + 0.5);
    } },
  // ---------------------------------------------------------------- boulanger
  boulanger: {
    moi: { chapeau: 'calot:#FFFFFF:#D9D3C6:#A8641A', top: '#FBF8F0', topSh: '#D6CFC0', topLt: '#FFFFFF', under: '#A8641A', underSh: '#7A440C' }, fonds: { E: ['#D99A48', '#86500E', '#543004', '#F6CC8C'], F: ['#8A5AA0', '#43225A', '#260F36', '#BE94D2'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const ga = TL.c2 - 0.02, so = w0('l01', iw('l01', /^soir/));
      // la couronne descend, puis la galette se pose dessous
      const galette = (x, y, k, a) => { g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.ellipse(0, 22, 190, 58, 0, 0, 7); trait(g, '#A8641A', 9); g.beginPath(); g.ellipse(0, 0, 190, 58, 0, 0, 7); trait(g, '#E8A84A', 9); g.save(); g.beginPath(); g.ellipse(0, 0, 184, 54, 0, 0, 7); g.clip(); g.scale(1, 58 / 190); g.lineWidth = 9; g.strokeStyle = '#9A5A16'; for (let i = 0; i < 11; i++) { const q = i / 11 * 6.283 + a; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(q + .5) * 110, Math.sin(q + .5) * 110, Math.cos(q) * 190, Math.sin(q) * 190); g.stroke(); } g.restore(); g.restore(); };
      const u = clamp((t - ga) / 0.3); if (u > 0) { const ec = u < 1 ? 1 : 1 + 0.12 * Math.exp(-(t - ga - .3) * 8) * Math.sin((t - ga - .3) * 24); g.save(); g.translate(790, 1478); g.scale(1, ec); galette(0, lerp(-900, -22, ease.in(u)), 1.12, 0); g.restore(); for (let i = 0; i < 3; i++) if (u >= 1) { g.lineWidth = 12; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < 14; k++) { const yy = 1390 - k * 11 - ((t * 60) % 20), xx = 700 + i * 90 + Math.sin(k * .55 + t * 5 + i) * 13; g[k ? 'lineTo' : 'moveTo'](xx, yy); } g.stroke(); } }
      const cy = lerp(500, 1010, ease.back(prog(t, TL.c1 - 0.15, TL.c1 + 0.3))) + Math.sin(t * 2.4) * 10; g.save(); g.translate(790, cy); g.rotate(Math.sin(t * 1.8) * 0.05); g.scale(1.25, 1.25); halo2(g, 0, 0, 260, .45); g.beginPath(); g.moveTo(-130, 74); g.lineTo(-156, -62); g.lineTo(-78, -4); g.lineTo(0, -106); g.lineTo(78, -4); g.lineTo(156, -62); g.lineTo(130, 74); g.quadraticCurveTo(0, 104, -130, 74); g.closePath(); trait(g, '#F4CF57', 9); [[-156, -68, '#D9523C'], [0, -114, '#5B8FD6'], [156, -68, '#D9523C']].forEach(([x, y, c]) => { g.beginPath(); g.arc(x, y, 17, 0, 7); trait(g, c, 6); }); [[-74, 46, '#5B8FD6'], [0, 56, '#D9523C'], [74, 46, '#5B8FD6']].forEach(([x, y, c]) => { g.beginPath(); g.ellipse(x, y, 17, 22, 0, 0, 7); trait(g, c, 6); }); g.restore();
      await human(g, 'samir', (x) => acteur(x, so + 0.1, { x: 262, rot: -4, py: 0.1, bras: 96, coude: -12, joie: (y) => SM(y, [[TL.c1 - .1, 0], [TL.c1 + .1, 1], [so, 1], [so + .2, 0]]) }), t);
      mot(g, 'POUR CE SOIR !', 730, 1262, t, so - 0.05, TL.tr1 + 0.4, 84, ROUGE, 122, 2.2);
    },
    async E(g, t) {
      const sy = YH, px = w0('l03', iw('l03', /^prix/));
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => [0, 1, 2].forEach((i) => { const s = PM.p2['s' + i], z = PM.p2['d' + i]; glowRect(c, [s[0] - 10, s[1] - sy + 4, s[2] + 20, s[3] - 8], '#F4CF57', prog(t, TL.p2a - 0.1 + 0.14 * i, TL.p2a + 0.05 + 0.14 * i) * (1 - prog(t, TL.p2b - 0.12, TL.p2b)) * pulse(t + i)); lueur(c, [z[0] - 9, z[1], Math.min(z[2], 190) + 12, z[3]], sy, prog(t, TL.p2b - 0.05 + 0.08 * i, TL.p2b + 0.08 + 0.08 * i), t + i); lueur(c, PM.p2['x' + i], sy, prog(t, px - 0.05 + 0.08 * i, px + 0.08 + 0.08 * i), t + i); }));
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); FX.pluie(g, 540, 1080, 430, t, px + 0.15, 9);
    },
    async F(g, t) {
      const tt = TL.p3a + 0.75, b = PM.p3.cible; reserve(g, t, tt, { avant: (c, s) => { for (let i = 0; i < 3; i++) glowRect(c, [b[0] + 14, b[1] - s + 16 + i * (b[3] - 32) / 3, b[2] - 28, (b[3] - 40) / 3], '#F4CF57', prog(t, TL.p3a - 0.2 + 0.18 * i, TL.p3a - 0.05 + 0.18 * i) * pulse(t + i)); }, apres: (c, s) => lueur(c, PM.p3b.cible, s, fen(t, TL.p3b - 0.1, TL.donc - 0.05), t) });
      motHaut(g, 'PRÊTE À 18 H !', t, TL.p3b, TL.donc, 98); motHaut(g, 'MIAM !', t, TL.act, TL.tr5 + 0.5, 124);
    } },
  // ---------------------------------------------------------------- agent immobilier
  immobilier: {
    moi: { chapeau: 'casquette:#23508E:#163766:maison', top: '#23508E', topSh: '#163766', topLt: '#4F7CBC', under: '#FFFFFF', underSh: '#D6DCE6' }, fonds: { E: ['#4A7AC0', '#173A70', '#0A2146', '#88AEE4'], F: ['#3FA08A', '#125646', '#08362B', '#84D0BC'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const v = TL.c1 + 0.02;
      // son appartement s'allume
      const a = prog(t, TL.c2 - .1, TL.c2 + .1); if (a > 0) { halo2(g, 716, 1128, 260, .7 * a); g.save(); g.globalAlpha = a; g.lineWidth = 16; g.strokeStyle = '#F4CF57'; g.strokeRect(646, 1046, 140, 164); g.lineWidth = 6; g.strokeStyle = INKC; g.strokeRect(636, 1036, 160, 184); g.restore(); }
      // le panneau se plante dans la pelouse
      const u = clamp((t - v + .22) / .22); if (u > 0) { const osc = u < 1 ? 0 : Math.exp(-(t - v) * 5) * Math.sin((t - v) * 30) * .09; g.save(); g.translate(775, 1800 - (1 - ease.in(u)) * 1300); g.rotate(osc - .02); g.beginPath(); g.rect(-16, -330, 32, 350); trait(g, '#B9794A', 8); g.beginPath(); g.roundRect(-232, -520, 464, 214, 22); trait(g, '#fff', 11); g.beginPath(); g.roundRect(-212, -500, 424, 174, 14); g.fillStyle = '#D0342A'; g.fill(); g.fillStyle = '#fff'; g.font = '132px Bangers'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('À VENDRE', 0, -404); g.restore(); if (u >= 1) for (let i = 0; i < 8; i++) { const q = clamp((t - v) / .5), x = 775 + (i - 3.5) * 40 * (1 + q); if (q < 1) { g.beginPath(); g.arc(x, 1800 - 90 * Math.sin(q * 3.14) * (0.5 + hsh(i)), 13 * (1 - q * .5), 0, 7); trait(g, '#7A5230', 4); } } }
      await human(g, 'fatou', (x) => acteur(x, TL.c2 + 0.55, { x: 258, rot: -6, py: -0.3, bras: 112, coude: -16 }), t);
      mot(g, 'À QUEL PRIX ?', 700, 860, t, TL.c2 + 0.12, TL.tr1 + 0.4, 108, { c1: '#FFF3C4', c2: '#F2A93B' }, 180, 1.8);
    },
    async E(g, t) {
      const b = PM.p2.cible, sy = YH, w = (b[2] - 14) / 2, h = (b[3] - 14) / 2;
      tele(g, t, TL.tr3, 1.54, sy, [['p2a', -1]], (c) => { for (let i = 0; i < 4; i++) { const x = b[0] + (i % 2) * (w + 14), y = b[1] - sy + (i > 1 ? h + 14 : 0), t0 = TL.p2b - .08 + .17 * i, q = prog(t, t0, t0 + .16); glowRect(c, [x, y, w, h], '#F4CF57', prog(t, TL.p2a - .1 + .1 * i, TL.p2a + .1 * i) * (1 - prog(t, TL.p2b + .6, TL.p2b + .8)) * pulse(t + i)); if (q > 0) { const k = lerp(2.2, 1, ease.out(q)); c.save(); c.globalAlpha = Math.min(1, q * 1.6); c.translate(x + w / 2, y + h * .4); c.rotate(-.12); c.scale(k, k); c.beginPath(); c.roundRect(-88, -33, 176, 66, 10); c.fillStyle = '#D0342A'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#fff'; c.font = `800 44px ${BDK.TITLE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VENDU', 0, 2); c.restore(); } } });
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); FX.pluie(g, 540, 1080, 430, t, w0('l03', iw('l03', /^quartier/)), 9);
    },
    async F(g, t) {
      const tt = TL.p3a + 0.75, b = PM.p3.cible, mn = w0('l04', iw('l04', /^minutes/)); reserve(g, t, tt, { avant: (c, s) => { for (let i = 0; i < 3; i++) glowRect(c, [b[0] + 14, b[1] - s + 16 + i * (b[3] - 32) / 3, b[2] - 28, (b[3] - 40) / 3], '#F4CF57', prog(t, TL.p3a - 0.2 + 0.18 * i, TL.p3a - 0.05 + 0.18 * i) * pulse(t + i)); }, apres: (c, s) => lueur(c, PM.p3b.cible, s, fen(t, TL.p3b - 0.1, TL.donc - 0.05), t) });
      motHaut(g, '2 MINUTES !', t, mn - .1, TL.donc + .1); motHaut(g, 'J’AI LES CLÉS !', t, TL.act + .05, TL.tr5 + 0.5, 96);
    } },
  // ---------------------------------------------------------------- traiteur
  traiteur: {
    moi: { chapeau: 'calot:#2B2B33:#17171C:#9A2F3C', top: '#2B2B33', topSh: '#17171C', topLt: '#4A4A56', under: '#FBF8F0', underSh: '#D6CFC0' }, fonds: { E: ['#C45866', '#701826', '#450A14', '#EC9AA4'], F: ['#C9A04A', '#785410', '#483004', '#F0D08C'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const q4 = TL.c2;
      // les invités arrivent
      [[600, 1500], [725, 1500], [850, 1500], [975, 1500], [540, 1665], [662, 1665], [787, 1665], [912, 1665], [1030, 1665]].forEach(([x, y], i) => { const t0 = TL.tr0 + .25 + .12 * i, P = ST.pop(t, t0, 1e9, { freq: 3, damp: 8, rot0: .3, tilt: 0 }); if (P) client(g, x, y + Math.sin(t * 6 + i * 1.7) * 9, i + 1, 1.3 * P.s, P.rot); });
      // les ballons 4 et 0
      const chif = (x, y, s, c, r) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.lineWidth = 5; g.strokeStyle = INKC; g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(26, 250, 0, 340); g.stroke(); g.font = '400px Bangers'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 44; g.strokeText(c, 0, 0); g.lineWidth = 24; g.strokeStyle = '#F4CF57'; g.strokeText(c, 0, 0); const gr = g.createLinearGradient(0, -170, 0, 170); gr.addColorStop(0, '#FFF3C4'); gr.addColorStop(.5, '#F4CF57'); gr.addColorStop(1, '#D9A02C'); g.fillStyle = gr; g.fillText(c, 0, 0); g.restore(); };
      [['4', 640, -.06], ['0', 865, .06]].forEach(([c, x, r], i) => { const P = ST.pop(t, q4 - .1 + .14 * i, 1e9, { freq: 2.4, damp: 7, rot0: .4, tilt: r }); if (P) chif(x, 1010 + Math.sin(t * 2.2 + i) * 12, P.s, c, P.rot); });
      for (let i = 0; i < 30; i++) { const y = 640 + ((t * 170 + i * 137) % 1100), x = (i * 211) % 1080 + Math.sin(t * 2 + i) * 18; if (t < q4) break; g.save(); g.translate(x, y); g.rotate(t * 3 + i); g.fillStyle = ['#F4CF57', '#fff', '#E9657F', '#7FD0A4'][i % 4]; g.fillRect(-10, -5, 20, 10); g.restore(); }
      await human(g, 'louis', (x) => acteur(x, TL.c2 + 0.65, { x: 250, rot: -4, py: -0.1, bras: 132, coude: -20, joie: (y) => SM(y, [[TL.sit, 1], [TL.c2 + .6, 1], [TL.c2 + .8, 0]]) }), t);
      mot(g, 'TOUT LE MONDE A FAIM !', 690, 1385, t, TL.c2 + 0.45, TL.tr1 + 0.4, 72, ROUGE, 125, 2.7);
    },
    async E(g, t) {
      const sy = YH;
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => [0, 1, 2].forEach((i) => { const s = PM.p2['s' + i]; glowRect(c, [s[0] - 10, s[1] - sy + 4, s[2] + 20, s[3] - 8], '#F4CF57', prog(t, TL.p2a - 0.1 + 0.16 * i, TL.p2a + 0.05 + 0.16 * i) * (1 - prog(t, TL.p2b - 0.12, TL.p2b)) * pulse(t + i)); lueur(c, PM.p2['x' + i], sy, prog(t, TL.p2b - 0.05 + 0.1 * i, TL.p2b + 0.08 + 0.1 * i), t + i); }));
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); FX.pluie(g, 540, 1080, 430, t, w0('l03', iw('l03', /^personne/)), 9);
    },
    async F(g, t) {
      const rc = w0('l04', iw('l04', /^reçoit/)), tt = rc - .25, inv = w0('l04', iw('l04', /^nombre/)), b = PM.p3.cible, h3 = (b[3] - 32) / 3; reserve(g, t, tt, { avant: (c, s) => { [TL.p3a, inv].forEach((o, i) => glowRect(c, [b[0] + 14, b[1] - s + 16 + i * h3, b[2] - 28, h3 - 8], '#F4CF57', prog(t, o - .1, o + .05) * pulse(t + i))); }, apres: (c, s) => lueur(c, PM.p3b.cible, s, fen(t, TL.p3b - 0.1, TL.donc - .05), t) });
      motHaut(g, 'DEVIS REÇU !', t, TL.p3b, TL.donc + .05); motHaut(g, 'À TABLE !', t, TL.act, TL.tr5 + 0.5);
    } },
  // ---------------------------------------------------------------- toiletteur
  toiletteur: {
    moi: { chapeau: 'casquette:#C4601A:#8A400C:patte', top: '#C4601A', topSh: '#8A400C', topLt: '#E28C4E' }, fonds: { E: ['#E08A48', '#84400C', '#522404', '#F8BE90'], F: ['#4F9FB4', '#165060', '#08323E', '#92D0E0'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const ro = TL.c1, bo = TL.c2;
      const tache = (x, y, r, s, c = '#6B4724') => { g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, a2 = (i + 1) / 12 * 6.283, k = r * (.7 + .5 * hsh(i + s)), k2 = r * (.7 + .5 * hsh((i + 1) % 12 + s)); const p = [x + Math.cos(a) * k, y + Math.sin(a) * k], q = [x + Math.cos(a2) * k2, y + Math.sin(a2) * k2]; if (!i) g.moveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); else g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } g.closePath(); trait(g, c, 5); };
      // les pas de boue, puis les éclaboussures sur le canapé et le mur
      for (let i = 0; i < 7; i++) if (t > TL.tr0 + .1 + .09 * i) { const x = 1040 - i * 52, y = 1730 + (i % 2) * 44; g.fillStyle = '#6B4724'; g.beginPath(); g.ellipse(x, y, 17, 12, 0, 0, 7); g.fill(); [-13, 0, 13].forEach((d) => { g.beginPath(); g.arc(x - 18, y + d, 6, 0, 7); g.fill(); }); }
      [[640, 1330, 46], [900, 1290, 54], [1000, 1460, 40], [560, 1180, 30], [820, 1090, 38], [1010, 1130, 28], [720, 1500, 36], [500, 1420, 24]].forEach(([x, y, r], i) => { const u = ease.back(prog(t, bo + .02 + .03 * i, bo + .16 + .03 * i)); if (u > 0) { tache(x, y, r * u, i * 5); g.strokeStyle = '#6B4724'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + r * .4); g.lineTo(x, y + r * .4 + 46 * prog(t, bo + .3, bo + 1.6)); g.stroke(); } });
      // Moka roule, puis se secoue
      const roule = clamp((t - TL.tr0 - .1) / Math.max(.5, bo - TL.tr0 - .15)), sec = t > bo - .05 ? Math.sin(t * 46) * Math.exp(-(t - bo) * 1.1) : 0; g.save(); g.translate(lerp(1200, 745, ease.out(roule)), 1690); g.rotate(roule < 1 ? -(1 - roule) * 9 : sec * .09); g.scale(1.16 + sec * .02, 1.16);
      const C = '#E8B878', D = '#C08A4A'; g.lineWidth = 34; g.strokeStyle = INKC; g.lineCap = 'round'; const q = Math.sin(t * 14) * 24; g.beginPath(); g.moveTo(126, -30); g.quadraticCurveTo(186, -70, 178 + q, -128); g.stroke(); g.lineWidth = 20; g.strokeStyle = C; g.stroke();
      [[-84, 74], [-36, 82], [66, 82], [108, 74]].forEach(([x, y]) => { g.beginPath(); g.roundRect(x - 19, y - 66, 38, 84, 16); trait(g, C, 7); }); g.beginPath(); g.ellipse(14, -8, 138, 82, 0, 0, 7); trait(g, C, 8); g.save(); g.beginPath(); g.ellipse(14, -8, 134, 78, 0, 0, 7); g.clip(); g.fillStyle = '#6B4724'; [[60, 40, 60], [-30, 50, 46], [100, -30, 34], [10, -50, 30], [130, 30, 40]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.restore();
      g.save(); g.translate(-122, -88); g.rotate(sec * .16); g.beginPath(); g.arc(0, 0, 82, 0, 7); trait(g, C, 8); [[-1, -62], [1, 62]].forEach(([s, x]) => { g.save(); g.translate(x, -48); g.rotate(s * (.35 + Math.abs(sec) * .9)); g.beginPath(); g.ellipse(0, 38, 27, 62, 0, 0, 7); trait(g, D, 7); g.restore(); }); g.beginPath(); g.ellipse(-8, 32, 46, 34, 0, 0, 7); trait(g, '#F6DDB4', 6); g.beginPath(); g.ellipse(-10, 14, 18, 13, 0, 0, 7); g.fillStyle = INKC; g.fill(); g.beginPath(); g.moveTo(-34, 40); g.quadraticCurveTo(-8, 62, 18, 40); g.lineWidth = 6; g.strokeStyle = INKC; g.stroke(); g.beginPath(); g.ellipse(-6, 62, 14, 20, 0, 0, 7); trait(g, '#E9658F', 5); [[-36, -16], [24, -16]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fillStyle = INKC; g.fill(); g.beginPath(); g.arc(x + 3, y - 4, 4, 0, 7); g.fillStyle = '#fff'; g.fill(); }); g.fillStyle = '#6B4724'; [[44, -52, 20], [-52, 4, 12], [58, 20, 13]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.restore(); g.restore();
      if (t > bo - .05) for (let i = 0; i < 22; i++) { const u = (t - bo + .05) * 1.5 - (i % 5) * .06; if (u < 0 || u > 1) continue; const a = -3.0 + i / 22 * 2.9, v = 420 + 380 * hsh(i); g.beginPath(); g.arc(745 + Math.cos(a) * v * u, 1640 + Math.sin(a) * v * u + 520 * u * u, 15 * (1 - u * .5), 0, 7); trait(g, '#6B4724', 4); }
      await human(g, 'elodie', (x) => acteur(x, TL.c2 + 0.65, { x: 250, sec: t > bo && t < bo + .6 ? 1 : 0, rot: 2, py: 0.3, bras: 118, coude: -20 }), t);
      mot(g, 'SPLATCH !', 720, 900, t, bo, TL.tr1 + 0.4, 138, { c1: '#F6DDB4', c2: '#C98A4A' }, 200, 1.7);
    },
    async E(g, t) { await SCENES.couvreur.E(g, t); },
    async F(g, t) {
      const tt = TL.p3b + .3, ch = TL.p3a + .12, T1 = PM.p3.t1; reserve(g, t, tt, { avant: (c, s) => { [0, 1, 2].forEach((i) => glowRect(c, dec(PM.p3['t' + i], s), '#F4CF57', fen(t, TL.p3a - .5 + .12 * i, ch) * .7 * pulse(t + i))); const q = prog(t, ch, ch + .15); if (q > 0) { c.save(); c.globalAlpha = q; c.beginPath(); c.roundRect(T1[0] + 2, T1[1] - s + 2, T1[2] - 4, T1[3] - 4, 22); c.lineWidth = 9; c.strokeStyle = '#17A264'; c.stroke(); c.beginPath(); c.arc(T1[0] + T1[2] - 8, T1[1] - s + 8, 22, 0, 7); c.fillStyle = '#17A264'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(T1[0] + T1[2] - 18, T1[1] - s + 8); c.lineTo(T1[0] + T1[2] - 11, T1[1] - s + 16); c.lineTo(T1[0] + T1[2] + 2, T1[1] - s); c.stroke(); c.restore(); } lueur(c, PM.p3.cre, s, prog(t, TL.p3b - .5, TL.p3b - .3), t); } });
      motHaut(g, 'TOUT PROPRE !', t, TL.act, TL.tr5 + 0.5);
      if (t > TL.act) for (let i = 0; i < 12; i++) { const u = ((t - TL.act) * .5 + i * .083) % 1, x = 90 + (i * 233) % 900 + Math.sin(t * 2 + i) * 20, y = 1640 - u * 900, r = 20 + 26 * hsh(i); g.save(); g.globalAlpha = Math.min(1, 4 * (1 - u)) * prog(t, TL.act, TL.act + .2); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = 'rgba(225,245,255,.55)'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.beginPath(); g.arc(x - r * .35, y - r * .35, r * .2, 0, 7); g.fillStyle = '#fff'; g.fill(); g.restore(); }
    } },
  // ---------------------------------------------------------------- cuisiniste
  cuisiniste: {
    moi: { chapeau: 'crayon', top: '#2F6B57', topSh: '#1C4839', topLt: '#5C9A84', under: '#F2EEE4', underSh: '#D4CCBA' }, fonds: { E: ['#4F9A80', '#154A3A', '#082C22', '#94D0BA'], F: ['#D98A62', '#823A18', '#50200A', '#F6BE9E'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const ch = TL.tr0 + .55;
      // les vieux placards : la porte tombe
      [[470, 0], [690, 1], [910, 2]].forEach(([x, i]) => { g.beginPath(); g.rect(x, 700, 200, 300); trait(g, '#8E6030', 8); g.fillStyle = '#4E3216'; g.fillRect(x + 12, 712, 176, 276); if (i === 1) { [[740, 960, '#D9523C'], [800, 960, '#F1E2CC'], [850, 960, '#5B8FD6']].forEach(([a, b, c]) => { g.beginPath(); g.roundRect(a - 22, b - 60, 44, 74, 8); trait(g, c, 5); }); return; } g.beginPath(); g.rect(x + 8, 708, 184, 284); trait(g, '#B9854A', 7); g.beginPath(); g.arc(x + 165, 860, 10, 0, 7); trait(g, '#6E5A36', 4); });
      const u = t - ch; g.save(); if (u < 0) { g.translate(698, 708); g.rotate(Math.sin(t * 20) * .012 + .03); } else { const f = Math.min(u / .5, 1); g.translate(lerp(698, 640, f), lerp(708, 1500, f * f)); g.rotate(lerp(.03, -.5, f) + (f >= 1 ? .05 * Math.exp(-(u - .5) * 7) * Math.sin(u * 40) : 0)); } g.beginPath(); g.rect(0, 0, 184, 284); trait(g, '#B9854A', 7); g.beginPath(); g.arc(158, 150, 10, 0, 7); trait(g, '#6E5A36', 4); g.restore();
      // le robinet goutte
      for (let k = 0; k < 2; k++) { const q = (t * 1.3 + k * .5) % 1; g.beginPath(); g.arc(860, 1236 + 96 * q * q, 9, 0, 7); trait(g, '#8CC8F2', 4); }
      await human(g, 'yanis', (x) => acteur(x, TL.c2 + 0.6, { x: 258, rot: -8, py: -0.6, bras: 118, coude: -12, joie: (y) => SM(y, [[TL.c1, 0], [TL.c1 + 0.2, 1]]) }), t);
      const P = ST.pop(t, TL.c1 - 0.05, TL.tr1 + 0.5, { freq: 2.4, damp: 8, rot0: 0.1, tilt: 0 });   // la bulle : la cuisine rêvée
      if (P) { g.save(); g.translate(735, 925); g.scale(P.s, P.s); g.globalAlpha = P.a; [[-262, 230, 22], [-222, 178, 34]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); trait(g, '#fff', 7); }); g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, a2 = (i + 1) / 12 * 6.283, am = (a + a2) / 2, p = (z, k) => [Math.cos(z) * 270 * k, Math.sin(z) * 240 * k]; if (!i) g.moveTo(...p(a, 1)); g.quadraticCurveTo(...p(am, 1.22), ...p(a2, 1)); } g.closePath(); trait(g, '#fff', 10); g.save(); g.beginPath(); g.ellipse(0, 0, 240, 210, 0, 0, 7); g.clip(); const im = A.reve, k = 430 / im.height; g.drawImage(im, -im.width * k / 2, -215, im.width * k, 430); g.restore(); g.beginPath(); g.ellipse(0, 0, 240, 210, 0, 0, 7); g.lineWidth = 6; g.strokeStyle = INKC; g.stroke(); g.restore(); FX.pluie(g, 735, 925, 300, t, TL.c1 + 0.2, 8); }
      mot(g, 'BLAM !', 800, 1390, t, ch + .48, TL.c2, 120, ROUGE, 150, 1.5);
    },
    async E(g, t) {
      const b = PM.p2.cible, sy = YH, t1 = TL.p2b - .05, t2 = w0('l03', iw('l03', /^mes/, iw('l03', /^posées/))) + .15;
      tele(g, t, TL.tr3, 1.54, sy, [], (c) => { glisse(c, t, sy, ['p2', 'p2b', 'p2c'], [0, t1, t2]); lueur(c, b, sy, t < t1 ? fen(t, TL.p2a - .1, t1) : prog(t, t2 + .3, t2 + .45), t); });
      badge(g, t, 2, TL.deux + 0.6, TL.tr4 + 0.5); FX.pluie(g, 540, 1080, 430, t, t2 + 0.3, 9);
    },
    async F(g, t) {
      const tt = w0('l04', iw('l04', /^je/)) - .12, sg = TL.act + .05, sy = 145, sA = versAppel(t, tt, YH, PM.p3.appel);
      const pt = tele(g, t, TL.tr4, 1.54, sA, [['p3', -1], ['p3b', tt + .08, YH], ['p3c', TL.donc - .1, sy]], (c, s) => { if (t < tt) { lueur(c, PM.p3.plan, s, fen(t, TL.p3a - .15, tt - .15), t); lueur(c, PM.p3.appel, s, prog(t, tt - .45, tt - .25), t); } else if (t < TL.donc - .05) lueur(c, PM.p3b.cible, YH, prog(t, TL.p3b - .05, TL.p3b + .1), t); else { signature(c, sy, clamp((t - sg) / .8)); lueur(c, PM.p3c.cible, sy, prog(t, sg + .7, sg + .9), t); } });
      badge(g, t, 3, TL.trois + 0.6, TL.tr5 + 0.5); if (t < tt + 0.4) doigt(g, pt, PM.p3.appel, sA, t, tt); FX.pluie(g, 540, 1080, 430, t, w0('l04', iw('l04', /^future/)), 9);
      mot(g, 'SIGNÉ !', 790, 1330, t, sg + 0.75, TL.tr5 + 0.5, 112, GOLDS, 140, 1.5);
    } },
  // ================================================================ épisodes 34 à 40
  // ---------------------------------------------------------------- ramoneur
  ramoneur: {
    moi: { chapeau: 'casquette:#33475C:#1F2D3C:flamme', top: '#40566E', topSh: '#28384A', topLt: '#7088A2', under: '#F2EEE4', underSh: '#D4CCBA' }, fonds: { E: ['#6A86A6', '#2C435C', '#152636', '#A8C0D8'], F: ['#D98A4E', '#84400F', '#522406', '#F4BC8C'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const fe = TL.c1, fu = w0('l01', iw('l01', /^remplit/)), a = prog(t, fe, fe + .2);
      g.save(); g.beginPath(); g.rect(596, 1290, 350, 400); g.clip(); if (a > 0) halo2(g, 770, 1580, 330, .75 * a);
      const fl = (x, h, w, c, s) => { const k = h * a * (1 + .13 * Math.sin(t * 13 + s)), d = 16 * Math.sin(t * 9 + s); g.beginPath(); g.moveTo(x - w, 1650); g.quadraticCurveTo(x - w * 1.1, 1650 - k * .5, x + d, 1650 - k); g.quadraticCurveTo(x + w * 1.1, 1650 - k * .5, x + w, 1650); g.closePath(); trait(g, c, 6); };
      if (a > 0) { fl(700, 170, 46, '#E8573A', 0); fl(840, 180, 46, '#E8573A', 2); fl(770, 240, 62, '#F2A93B', 4); fl(770, 140, 36, '#FFE58A', 1); }
      [[690, 1660, .12], [850, 1660, -.12], [770, 1636, 0]].forEach(([x, y, r]) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.roundRect(-96, -22, 192, 44, 20); trait(g, '#7A4A2E', 7); g.beginPath(); g.ellipse(84, 0, 13, 20, 0, 0, 7); trait(g, '#C98A52', 5); g.restore(); }); g.restore();
      // la fumée sort du foyer et envahit le salon
      const bouffee = (i, av) => { const u = (t - fu + .3) * 1.15 - i * .07; if (u <= 0) return; const v = Math.min(u, 1.15), x = 770 + (hsh(i) - .5) * 260 * (1 + v) - v * 260 * hsh(i + 9), y = 1420 - v * (430 + 330 * hsh(i + 4)), r = (70 + 82 * hsh(i + 2)) * Math.min(1, v * 3) * (1 + .05 * Math.sin(t * 3 + i)); g.save(); g.globalAlpha = av ? .82 : 1; g.beginPath(); g.arc(x, y, r, 0, 7); trait(g, ['#7D7F88', '#9698A0', '#6A6C76'][i % 3], 7); g.beginPath(); g.arc(x - r * .25, y - r * .28, r * .5, 0, 7); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(); g.restore(); };
      for (let i = 0; i < 17; i++) bouffee(i);
      await human(g, 'karim', (x) => acteur(x, TL.c2 + .4, { x: 250, sec: t > fu && t < fu + .8 ? 1 : 0, rot: 2, py: .2, bras: 104, coude: -22, joie: (y) => SM(y, [[TL.sit, 1], [fu - .35, 1], [fu - .15, 0]]) }), t);
      for (let i = 20; i < 24; i++) bouffee(i, true);
      mot(g, 'KOF KOF !', 730, 830, t, TL.c2 - .1, TL.tr1 + .4, 124, { c1: '#FFFFFF', c2: '#AEB4C0' }, 190, 1.8);
    },
    async E(g, t) {
      const sy = lerp(YH, 345, ease.io(prog(t, TL.p2b - .45, TL.p2b)));   // la page défile jusqu'au certificat
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { [0, 1, 2].forEach((i) => lueur(c, PM.p2['x' + i], sy, prog(t, TL.p2a - .1 + .12 * i, TL.p2a + .05 + .12 * i), t + i)); lueur(c, PM.p2.cert, sy, prog(t, TL.p2b - .1, TL.p2b + .05), t); });
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); FX.pluie(g, 540, 1180, 430, t, TL.p2b + .1, 9);
    },
    async F(g, t) {
      reserve(g, t, TL.p3a + .75, { avant: (c, s) => coche(c, PM.p3.cre, s, prog(t, TL.p3a, TL.p3a + .15)) });
      motHaut(g, 'SANS APPELER !', t, TL.p3b, TL.donc, 98); motHaut(g, 'RAMONÉE !', t, TL.act, TL.tr5 + .5);
    } },
  // ---------------------------------------------------------------- élagueur
  elagueur: {
    moi: { chapeau: 'casque', top: '#3C7A2A', topSh: '#25521A', topLt: '#74AE60' }, fonds: { E: ['#6CAA55', '#275A1A', '#12340A', '#AEDC9A'], F: ['#5A9CC4', '#1E5070', '#0C2E44', '#9ED0EC'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const cr = TL.c1, to = TL.c2, tr = Math.sin(t * 38) * Math.exp(-(t - cr) * 2.4) * (t > cr ? 1 : 0);
      // la branche craque puis penche au dessus du toit
      const an = .16 - .3 * ease.back(prog(t, cr - .03, cr + .25)) - .2 * ease.out(prog(t, to - .1, to + .2)) + tr * .03 + Math.sin(t * 2.2) * .008; g.save(); g.translate(1008, 880); g.rotate(an);
      g.beginPath(); g.moveTo(30, -44); g.quadraticCurveTo(-200, -46, -420, -10); g.lineTo(-424, 14); g.quadraticCurveTo(-200, 24, 30, 46); g.closePath(); trait(g, '#7A5230', 9); g.beginPath(); g.moveTo(-210, -16); g.lineTo(-290, -130); g.lineWidth = 34; g.strokeStyle = INKC; g.stroke(); g.lineWidth = 20; g.strokeStyle = '#7A5230'; g.stroke();
      [[-420, 0, 96], [-330, -70, 84], [-300, 46, 74], [-470, -80, 78], [-390, -140, 72], [-250, -150, 66]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); trait(g, '#4E8A3C', 8); }); [[-420, 0, 78], [-330, -70, 70], [-470, -80, 58], [-390, -140, 52], [-300, 40, 52]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x - 4, y - 6, r, 0, 7); g.fillStyle = '#5FA04A'; g.fill(); });
      if (t > cr) { g.fillStyle = '#F1DDB4'; g.beginPath(); g.moveTo(-6, -40); g.lineTo(-34, -10); g.lineTo(-12, 2); g.lineTo(-38, 24); g.lineTo(-4, 40); g.lineTo(10, 0); g.closePath(); trait(g, '#F1DDB4', 6); } g.restore();
      // feuilles et vent
      for (let i = 0; i < 24; i++) { const x = 1140 - ((t * (260 + 160 * hsh(i)) + i * 151) % 1260), y = 660 + (i * 173) % 980 + Math.sin(t * 3 + i) * 34; g.save(); g.translate(x, y); g.rotate(t * 4 + i); g.beginPath(); g.moveTo(-18, 0); g.quadraticCurveTo(0, -15, 18, 0); g.quadraticCurveTo(0, 15, -18, 0); trait(g, ['#5FA04A', '#D99A3A', '#8CBB5A'][i % 3], 4); g.restore(); }
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 8; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = 1200 - ((t * 620 + i * 260) % 1500), y = 720 + i * 130; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 170, y - 8); g.stroke(); }
      await human(g, 'sarah', (x) => acteur(x, to + .45, { x: 240, sec: t > cr && t < cr + .5 ? 1 : 0, rot: -10, py: -.7, bras: 128, coude: -12 }), t);
      mot(g, 'CRAAAC !', 690, 1540, t, cr, TL.tr1 + .4, 124, ROUGE, 180, 1.7);
    },
    async E(g, t) {
      const sy = YH;
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { lueur(c, PM.p2.cible, sy, fen(t, TL.p2a - .1, TL.p2b + .1), t); lueur(c, PM.p2.ass, sy, prog(t, TL.p2b - .1, TL.p2b + .05), t); });
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); FX.pluie(g, 540, 1180, 430, t, TL.p2b + .1, 9);
    },
    async F(g, t) {
      const ph = TL.p3a + .05, rc = w0('l04', iw('l04', /^reçoit/)), tt = rc - .15, sA = versAppel(t, tt, YH, PM.p3b.appel), sb = 118;
      const pt = tele(g, t, TL.tr4, 1.54, sA, [['p3', -1], ['p3b', ph + .12], ['p3c', tt + .1, sb]], (c, s) => { if (t < tt) { lueur(c, PM.p3.ph, s, fen(t, ph - .3, tt - .4), t); lueur(c, PM.p3b.appel, s, prog(t, tt - .5, tt - .3), t); } else { lueur(c, PM.p3c.cible, sb, fen(t, TL.p3b - .1, TL.donc), t); lueur(c, PM.p3c.appel, sb, prog(t, TL.donc, TL.donc + .15), t); } });
      const fl = t > ph ? Math.exp(-(t - ph) * 9) : 0; if (fl > .02) { g.save(); g.globalAlpha = .8 * fl; g.fillStyle = '#fff'; g.fillRect(0, 0, PW, PH_); g.restore(); }
      badge(g, t, 3, TL.trois + .6, TL.tr5 + .5); if (t < tt + .4) doigt(g, pt, PM.p3b.appel, sA, t, tt); else doigt(g, pt, PM.p3c.appel, sb, t, TL.act);
      motHaut(g, 'LE JOUR MÊME !', t, w0('l04', iw('l04', /^même/)) - .1, TL.act - .02, 98); motHaut(g, 'TOIT SAUVÉ !', t, TL.act + .04, TL.tr5 + .5); FX.pluie(g, 540, 1150, 430, t, TL.act + .05, 9);
    } },
  // ---------------------------------------------------------------- dératiseur
  deratiseur: {
    moi: { chapeau: 'casquette:#B8322A:#7C1C16:souris', top: '#B8322A', topSh: '#7C1C16', topLt: '#DE6E64' }, fonds: { E: ['#D0584C', '#74180F', '#470A04', '#F2A49A'], F: ['#4A5AA8', '#1A2458', '#0A1032', '#8E9CDC'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const gr = TL.c1, cu = TL.c2, sec = t > gr ? Math.sin(t * 52) * (.35 + .65 * Math.abs(Math.sin((t - gr) * 7))) : 0;
      // dans le noir, deux yeux ; la porte du placard tremble
      const oe = prog(t, TL.tr0 + .25, TL.tr0 + .4) * (1 - prog(t, cu - .1, cu)); if (oe > 0) [[716, 0], [776, 0]].forEach(([x]) => { const ouv = Math.abs(Math.sin(t * 1.7 + .6)) > .1 ? 1 : .15; g.save(); g.globalAlpha = oe; g.beginPath(); g.ellipse(x, 1560, 17, 21 * ouv, 0, 0, 7); g.fillStyle = '#FFE58A'; g.fill(); g.beginPath(); g.arc(x + 4, 1562, 8 * ouv, 0, 7); g.fillStyle = INKC; g.fill(); g.restore(); });
      const ouvre = ease.out(prog(t, cu - .15, cu + .1)); g.save(); g.translate(648 + sec * 5, 1392 + sec * 2); g.scale(1 - .62 * ouvre, 1); g.beginPath(); g.rect(0, 0, 196, 240); if (ouvre > .02 || oe < .5) trait(g, '#7C86B4', 7); else { g.globalAlpha = .0; } g.restore();
      if (t > gr && t < cu + .1) for (let i = 0; i < 5; i++) { const q = ((t * 5 + i * .2) % 1); g.save(); g.globalAlpha = 1 - q; g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round'; const a = -2.7 + i * .55; g.beginPath(); g.moveTo(746 + Math.cos(a) * 170, 1480 + Math.sin(a) * 150); g.lineTo(746 + Math.cos(a) * (200 + 40 * q), 1480 + Math.sin(a) * (180 + 40 * q)); g.stroke(); g.restore(); }
      // la souris file avec le fromage
      const u = (t - cu) / .9; if (u > 0) { const v = clamp(u), x = lerp(740, 860, v < .5 ? v * 2 : 1) , y = 1770 - Math.abs(Math.sin(t * 16)) * 14 * (v < 1 ? 1 : .25); souris(g, lerp(740, 850, ease.out(v)), lerp(1640, y, Math.min(1, v * 4)), 1.5, t, true); }
      await human(g, 'theo', (x) => acteur(x, cu + .45, { x: 250, sec: t > gr && t < cu ? .7 : 0, rot: 4, py: .4, bras: 70, coude: -30 }), t);
      mot(g, 'GRRT GRRT !', 730, 860, t, gr, TL.tr1 + .4, 112, { c1: '#FFF3C4', c2: '#F2A93B' }, 190, 1.85);
    },
    async E(g, t) {
      const sy = YH, k0 = iw('l03', /^étape/), ts = [w0('l03', k0) - .1, w0('l03', k0 + 1), w0('l03', k0 + 2)];
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { lueur(c, PM.p2.cible, sy, fen(t, TL.p2a - .1, ts[0] + .1), t); [0, 1, 2].forEach((i) => { const s = PM.p2['e' + i]; glowRect(c, [s[0] - 12, s[1] - sy + 4, s[2] + 24, s[3] - 8], '#F4CF57', prog(t, ts[i], ts[i] + .12) * pulse(t + i)); }); });
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); FX.pluie(g, 540, 1080, 430, t, ts[2] + .15, 9);
    },
    async F(g, t) {
      const dors = w0('l04', iw('l04', /^dors/)); reserve(g, t, TL.p3b + .05, { avant: (c, s) => { lueur(c, PM.p3.cible, s, fen(t, TL.p3a - .3, TL.p3b - .3), t); lueur(c, PM.p3.ferme, s, prog(t, TL.p3b - .35, TL.p3b - .2), t); } });
      motHaut(g, 'TU DORS !', t, dors - .05, TL.donc, 112); motHaut(g, 'BONNE NUIT !', t, TL.act, TL.tr5 + .5);
      if (t > dors - .3) for (let i = 0; i < 7; i++) { const u = ((t - dors) * .42 + i * .143) % 1, x = 860 + Math.sin(u * 6 + i) * 46 - i % 3 * 330, y = 1660 - u * 820; g.save(); g.globalAlpha = Math.min(1, 4 * (1 - u), 6 * u) * prog(t, dors - .3, dors - .1); g.translate(x, y); g.rotate(-.18); g.font = `${54 + 60 * u}px Bangers`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 13; g.strokeStyle = INKC; g.strokeText('Z', 0, 0); g.fillStyle = '#CFE0FF'; g.fillText('Z', 0, 0); g.restore(); }
    } },
  // ---------------------------------------------------------------- storiste
  storiste: {
    moi: { chapeau: 'casquette:#B4640A:#7C4204:volet', top: '#B4640A', topSh: '#7C4204', topLt: '#DE9A48' }, fonds: { E: ['#DDA04E', '#84500C', '#523004', '#F8D098'], F: ['#5A90B4', '#1E4C6A', '#0C2C40', '#9EC8E4'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const bl = TL.c2, m = ease.io(prog(t, TL.c1 + .1, bl)), sec = t > bl - .05 ? Math.sin(t * 44) * Math.exp(-(t - bl) * 2.6) : Math.sin(t * 30) * .12 * (m > 0 && m < 1 ? 1 : 0);
      // le volet remonte un peu, puis se coince de travers
      const bas = lerp(1352, 1196, m), rot = .055 * ease.back(prog(t, bl - .06, bl + .16)); g.save(); g.beginPath(); g.rect(504, 774, 512, 582); g.clip(); g.fillStyle = 'rgba(30,38,60,.3)'; g.fillRect(504, 774, 512, 582); g.translate(760 + sec * 5, bas); g.rotate(rot + sec * .012); g.translate(0, -640);
      for (let i = 0; i < 17; i++) { g.beginPath(); g.rect(-290, i * 37.6, 580, 37.6); trait(g, i % 2 ? '#E9E4DA' : '#D8D0C2', 5); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-280, i * 37.6 + 6, 560, 6); } g.beginPath(); g.rect(-290, 636, 580, 26); trait(g, '#8E96AA', 7); g.restore();
      g.lineWidth = 34; g.strokeStyle = INKC; g.strokeRect(500, 770, 520, 590); g.lineWidth = 20; g.strokeStyle = '#FBF3E6'; g.strokeRect(500, 770, 520, 590); g.beginPath(); g.roundRect(468, 690, 584, 96, 16); trait(g, '#C9CFDA', 9);
      // le boîtier et ses boutons, la poussière au moment du blocage
      g.beginPath(); g.roundRect(398, 1080, 62, 116, 14); trait(g, '#fff', 7); [[1112, -1], [1160, 1]].forEach(([y, d]) => { g.beginPath(); g.moveTo(429 - 13, y + 7 * -d); g.lineTo(429 + 13, y + 7 * -d); g.lineTo(429, y + 13 * d); g.closePath(); g.fillStyle = d < 0 && t < bl ? '#17A264' : INKC; g.fill(); });
      if (t > bl) for (let i = 0; i < 12; i++) { const u = (t - bl) * 1.5; if (u > 1) break; const a = i / 12 * 6.283; g.save(); g.globalAlpha = 1 - u; g.beginPath(); g.arc(760 + Math.cos(a) * (250 + 90 * u), 1210 + Math.sin(a) * (40 + 90 * u), 24 * (1 - u * .4), 0, 7); trait(g, '#EDE6D8', 5); g.restore(); }
      await human(g, 'lea', (x) => acteur(x, bl + .5, { x: 220, sec: t > bl && t < bl + .5 ? 1 : 0, rot: -5, py: -.3, bras: 104, coude: -10 }), t);
      mot(g, 'CLONK !', 750, 1010, t, bl, TL.tr1 + .4, 146, ROUGE, 190, 1.6);
    },
    async E(g, t) {
      const sy = lerp(205, 370, ease.io(prog(t, TL.p2b - .4, TL.p2b)));
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { lueur(c, PM.p2.cible, sy, prog(t, TL.p2a - .15, TL.p2a), t); lueur(c, PM.p2.dem, sy, prog(t, TL.p2b - .15, TL.p2b), t); });
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); FX.pluie(g, 540, 1180, 430, t, TL.p2b + .1, 9);
    },
    async F(g, t) {
      const c3 = iw('l04', /^clics/), T3 = [w0('l04', c3 - 2) - .12, w0('l04', c3 - 1) + .02, w0('l04', c3) + .05], tt = TL.p3b - .1, Q = ['q00', 'q11', 'q20'];
      reserve(g, t, tt, { avant: (c, s) => { lueur(c, PM.p3.cible, s, fen(t, TL.p3a - .3, T3[0]), t); Q.forEach((q, i) => coche(c, PM.p3[q], s, prog(t, T3[i], T3[i] + .12))); } });
      motHaut(g, 'DANS L’HEURE !', t, w0('l04', iw('l04', /^l.heure/)), TL.donc + .05, 98); motHaut(g, 'DÉBLOQUÉ !', t, TL.act, TL.tr5 + .5);
    } },
  // ---------------------------------------------------------------- informaticien
  informaticien: {
    moi: { chapeau: 'casquette:#2C56C6:#1A3888:ecran', top: '#2C56C6', topSh: '#1A3888', topLt: '#6C90EC' }, fonds: { E: ['#5A80E4', '#1C3C94', '#0C2058', '#A0BAFA'], F: ['#3FA08A', '#125646', '#08362B', '#84D0BC'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const pl = TL.c1, ex = TL.c2, bug = t >= pl, sec = bug ? Math.sin(t * 50) * Math.exp(-(t - pl) * 3) : 0;
      g.save(); g.translate(760 + sec * 9, 1230); g.rotate(sec * .02); g.beginPath(); g.roundRect(-260, -190, 520, 380, 26); trait(g, '#2B2F3E', 10); g.save(); g.beginPath(); g.roundRect(-232, -164, 464, 312, 12); g.clip();
      if (!bug) { g.fillStyle = '#F4F7FF'; g.fillRect(-240, -170, 480, 330); g.fillStyle = '#2C56C6'; g.fillRect(-240, -170, 480, 54); g.fillStyle = '#fff'; g.font = `800 34px ${BDK.TITLE}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Mes révisions', -210, -141); for (let i = 0; i < 6; i++) { g.fillStyle = i % 3 ? '#C4CEE6' : '#F4CF57'; g.fillRect(-206, -92 + i * 38, (300 + 100 * hsh(i)) * clamp((t - TL.tr0 - .1 * i) * 3), 18); } }
      else { g.fillStyle = '#1F4FD8'; g.fillRect(-240, -170, 480, 330); if (t < pl + .3) for (let i = 0; i < 9; i++) { g.fillStyle = ['#fff', '#E9657F', '#7FD0E4', '#0B1430'][i % 4]; g.fillRect(-240 + 400 * hsh(i + Math.floor(t * 24)), -170 + 36 * i, 170, 20); } g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 120px ${BDK.TITLE}`; g.fillText(':(', 0, -56); g.font = `800 48px ${BDK.TITLE}`; g.fillText('ERREUR', 0, 60); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-130, 104, 260, 14); g.fillStyle = '#fff'; g.fillRect(-130, 104, 26, 14); }
      g.restore(); g.restore();
      if (bug) { for (let k = 0; k < 3; k++) for (let i = 0; i < 1; i++) { const u = ((t - pl) * .6 + k * .33) % 1; if ((t - pl) * .6 < k * .33 - .02) continue; g.save(); g.globalAlpha = .85 * (1 - u); g.beginPath(); g.arc(880 + 26 * Math.sin(u * 7 + k), 1036 - u * 210, 22 + 34 * u, 0, 7); trait(g, '#9698A0', 6); g.restore(); } }
      await human(g, 'hugo', (x) => acteur(x, ex + .45, { x: 240, sec: t > pl && t < pl + .6 ? 1 : 0, rot: 2, py: .1, bras: 112, coude: -26, joie: (y) => SM(y, [[TL.sit, 1], [pl - .05, 1], [pl + .08, 0]]) }), t);
      mot(g, 'BZZZT !', 740, 880, t, pl, ex - .15, 138, BLEU, 190, 1.6); mot(g, 'EXAMEN DEMAIN !', 700, 880, t, ex - .05, TL.tr1 + .4, 88, ROUGE, 140, 2.45);
    },
    async E(g, t) {
      const sy = YH;
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => [0, 1, 2].forEach((i) => { const s = PM.p2['s' + i]; glowRect(c, [s[0] - 10, s[1] - sy + 4, s[2] + 20, s[3] - 8], '#F4CF57', prog(t, TL.p2a - .1 + .14 * i, TL.p2a + .05 + .14 * i) * pulse(t + i)); }));
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); motHaut(g, 'SANS APPELER !', t, TL.p2b - .1, TL.tr4 + .4, 98); FX.pluie(g, 540, 1080, 430, t, TL.p2b + .05, 9);
    },
    async F(g, t) {
      const at = w0('l04', iw('l04', /^l.atelier/)), T3 = [TL.p3a, at, TL.p3b], tt = TL.p3f + .1;
      reserve(g, t, tt, { avant: (c, s) => { [0, 1, 2].forEach((i) => { const z = PM.p3['o' + i], off = i < 2 ? 1 - prog(t, T3[i + 1] - .08, T3[i + 1] + .05) : 1; glowRect(c, [z[0], z[1] - s, z[2], z[3]], '#F4CF57', prog(t, T3[i] - .08, T3[i] + .05) * off * pulse(t + i)); }); coche(c, PM.p3.o2, s, prog(t, TL.p3b + .1, TL.p3b + .22)); } });
      motHaut(g, 'FICHIERS SAUVÉS !', t, TL.act, TL.tr5 + .5, 90);
    } },
  // ---------------------------------------------------------------- taxi
  taxi: {
    moi: { chapeau: 'casquette:#2A2E38:#14161C:taxi', top: '#2A2E38', topSh: '#14161C', topLt: '#565C6C', under: '#FBF8F0', underSh: '#D6CFC0' }, fonds: { E: ['#F2C23E', '#A06C04', '#5E3C00', '#FFE79A'], F: ['#5A62B4', '#20265E', '#0C1036', '#9CA4EC'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const av = TL.c1, si = TL.c2, sec = t > si ? Math.sin(t * 46) * Math.exp(-(t - si) * .9) : 0;
      // l'avion passe dans la fenêtre
      const u = (t - av + .35) / 1.9; if (u > 0 && u < 1) { g.save(); g.beginPath(); g.rect(486, 706, 538, 398); g.clip(); g.translate(lerp(380, 1180, u), lerp(1010, 760, u)); g.rotate(-.3); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 12; g.lineCap = 'round'; [-10, 14].forEach((d) => { g.beginPath(); g.moveTo(-130, d); g.lineTo(-420, d); g.stroke(); }); g.beginPath(); g.moveTo(-40, 6); g.lineTo(-90, 96); g.lineTo(-46, 96); g.lineTo(40, 8); g.closePath(); trait(g, '#B9C6E0', 6); g.beginPath(); g.moveTo(-110, -14); g.lineTo(-150, -76); g.lineTo(-110, -76); g.lineTo(-62, -20); g.closePath(); trait(g, '#E9657F', 6); g.beginPath(); g.moveTo(-126, 0); g.quadraticCurveTo(-110, -30, -40, -30); g.lineTo(90, -30); g.quadraticCurveTo(140, -24, 146, 2); g.quadraticCurveTo(130, 24, 80, 24); g.lineTo(-60, 24); g.quadraticCurveTo(-110, 22, -126, 0); trait(g, '#fff', 7); g.fillStyle = '#4E7FC4'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-40 + i * 28, -8, 8, 0, 7); g.fill(); } g.restore(); }
      // la valise, puis le réveil réglé sur six heures
      g.save(); g.translate(985, 1740); g.beginPath(); g.roundRect(-40, -330, 80, 110, 12); g.lineWidth = 26; g.strokeStyle = INKC; g.stroke(); g.lineWidth = 12; g.strokeStyle = '#C9CFDA'; g.stroke(); g.beginPath(); g.roundRect(-92, -250, 184, 240, 26); trait(g, '#E9657F', 9); [-46, 0, 46].forEach((x) => { g.beginPath(); g.moveTo(x, -226); g.lineTo(x, -34); g.lineWidth = 7; g.strokeStyle = '#B83A56'; g.stroke(); }); [-56, 56].forEach((x) => { g.beginPath(); g.arc(x, 4, 17, 0, 7); trait(g, '#2B2B33', 6); }); g.restore();
      g.save(); g.translate(710 + sec * 7, 1330); g.rotate(sec * .06); [[-66, -112, -.5], [66, -112, .5]].forEach(([x, y, r]) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.arc(0, 0, 46, Math.PI, 0); g.closePath(); trait(g, '#F4CF57', 8); g.restore(); }); [[-70, 104], [70, 104]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x * .7, y * .8); g.lineTo(x, y + 18); g.lineWidth = 26; g.strokeStyle = INKC; g.stroke(); g.lineWidth = 12; g.strokeStyle = '#D9523C'; g.stroke(); }); g.beginPath(); g.arc(0, 0, 126, 0, 7); trait(g, '#D9523C', 10); g.beginPath(); g.arc(0, 0, 98, 0, 7); trait(g, '#FFFDF6', 7);
      const h = ease.io(prog(t, si - .5, si)); g.fillStyle = INKC; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.arc(Math.cos(a) * 80, Math.sin(a) * 80, i % 3 ? 5 : 9, 0, 7); g.fill(); } const ai = (a, l, w, c) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * l, -Math.cos(a) * l); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }; ai(lerp(-3.6, 3.1416, h), 48, 16, INKC); ai(lerp(-31.4, 0, h), 72, 11, INKC); g.beginPath(); g.arc(0, 0, 11, 0, 7); trait(g, '#F4CF57', 5); g.restore();
      FX.vibre(g, 710, 1310, 190, t, si, si + 1.1);
      await human(g, 'julien', (x) => acteur(x, si + .75, { x: 245, sec: t > si && t < si + .6 ? 1 : 0, rot: -2, py: .1, bras: 98, coude: -20, joie: (y) => SM(y, [[TL.sit, 1], [si - .1, 1], [si + .05, 0]]) }), t);
      mot(g, 'À 6 H DU MATIN !', 700, 880, t, si, TL.tr1 + .4, 92, ROUGE, 150, 2.4);
    },
    async E(g, t) {
      const sy = YH;
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { lueur(c, PM.p2.prix, sy, prog(t, TL.p2a - .1, TL.p2a + .05), t); lueur(c, PM.p2.appel, sy, prog(t, w0('l03', iw('l03', /^réserver/)) - .1, w0('l03', iw('l03', /^réserver/)) + .05), t); });
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); motHaut(g, 'PRIX CONNU !', t, TL.p2b, TL.tr4 + .4); FX.pluie(g, 540, 1080, 430, t, TL.p2b + .05, 9);
    },
    async F(g, t) {
      const tt = TL.p3a + .5, b = PM.p3.cible; reserve(g, t, tt, { avant: (c, s) => { for (let i = 0; i < 3; i++) glowRect(c, [b[0] + 14, b[1] - s + 16 + i * (b[3] - 32) / 3, b[2] - 28, (b[3] - 40) / 3], '#F4CF57', prog(t, TL.p3a - .35 + .16 * i, TL.p3a - .2 + .16 * i) * pulse(t + i)); }, apres: (c, s) => lueur(c, PM.p3b.cible, s, fen(t, TL.p3b - .1, TL.donc), t) });
      motHaut(g, 'CONFIRMÉ !', t, TL.p3b, TL.donc + .05); motHaut(g, 'EN ROUTE !', t, TL.act, TL.tr5 + .5);
      const u = (t - TL.act) / 1.5; if (u > 0) voiture(g, lerp(1500, 540, ease.out(clamp(u))) - Math.max(0, u - 1) * 60, 1395 + Math.sin(t * 22) * 3, 1.0, t);
    } },
  // ---------------------------------------------------------------- dépanneur
  depanneur: {
    moi: { chapeau: 'casquette:#0C7A72:#064E48:cle', top: '#0C7A72', topSh: '#064E48', topLt: '#4CB0A8' }, fonds: { E: ['#3AA69C', '#0A5850', '#04342E', '#90DCD4'], F: ['#6C7FD0', '#2A3A84', '#121E50', '#AAB8F4'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const ar = TL.c1, pl = TL.c2, marche = 1 - prog(t, ar - .05, ar + .1), sec = Math.sin(t * 40) * (marche * .55 + (t > ar ? Math.exp(-(t - ar) * 4) : 0)), eau = ease.out(prog(t, pl - .25, pl + .5));
      const fl = ease.out(prog(t, pl, pl + 1.1)); if (fl > 0) { g.beginPath(); g.ellipse(740, 1800, 370 * fl, 78 * fl, 0, 0, 7); trait(g, '#7FC4EC', 7); g.beginPath(); g.ellipse(700, 1788, 220 * fl, 34 * fl, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); }
      g.save(); g.translate(745 + sec * 7, 1450); g.rotate(sec * .008); g.beginPath(); g.roundRect(-245, -330, 490, 640, 34); trait(g, '#FBFCFE', 11); g.beginPath(); g.moveTo(-245, -210); g.lineTo(245, -210); g.lineWidth = 8; g.strokeStyle = INKC; g.stroke(); g.beginPath(); g.roundRect(-212, -298, 150, 60, 12); trait(g, '#D8E2EC', 6); g.beginPath(); g.arc(20, -268, 32, 0, 7); trait(g, '#C9CFDA', 7); g.beginPath(); g.moveTo(20, -268); g.lineTo(20 + 24 * Math.cos(t * 2 * marche), -268 + 24 * Math.sin(t * 2 * marche)); g.stroke(); g.beginPath(); g.arc(120, -268, 13, 0, 7); trait(g, marche > .5 ? '#17A264' : Math.floor(t * 5) % 2 ? '#E0352B' : '#7A1C16', 5); g.beginPath(); g.arc(176, -268, 13, 0, 7); trait(g, '#F4CF57', 5);
      // le hublot : le linge tourne, puis l'eau monte
      g.beginPath(); g.arc(0, 50, 196, 0, 7); trait(g, '#C9D2DE', 11); g.beginPath(); g.arc(0, 50, 154, 0, 7); trait(g, '#22405A', 9); g.save(); g.beginPath(); g.arc(0, 50, 150, 0, 7); g.clip(); const rt = t < ar ? t * 7 : ar * 7 + .6 * (1 - Math.exp(-(t - ar) * 4)), nv = lerp(96, -46, eau); [['#E9657F', 0, 62], ['#F4CF57', 1.6, 58], ['#5B8FD6', 3.1, 64], ['#fff', 4.7, 52]].forEach(([c, a, r], i) => { const X = Math.cos(rt + a) * 78 * (t < ar ? 1 : .8), Y = 50 + Math.sin(rt + a) * 78 * .9; g.beginPath(); g.ellipse(X, Y, r, r * .7, rt + i, 0, 7); trait(g, c, 6); });
      g.beginPath(); g.moveTo(-160, 260); for (let x = -160; x <= 160; x += 16) g.lineTo(x, 50 + nv + 11 * Math.sin(x * .035 + t * 7)); g.lineTo(160, 260); g.closePath(); g.fillStyle = 'rgba(110,196,240,.78)'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#E4F6FF'; g.stroke(); for (let i = 0; i < 9; i++) { const u = (t * .8 + i * .11) % 1; g.beginPath(); g.arc(-110 + i * 27, 190 - u * (150 - nv), 8 + 8 * hsh(i), 0, 7); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); } g.restore();
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.arc(0, 50, 122, 3.6, 4.5); g.stroke(); g.restore();
      if (t > pl) for (let k = 0; k < 9; k++) { const u = ((t - pl) * 1.5 + k * .111) % 1, d = k % 2 ? 1 : -1; if ((t - pl) * 1.5 < k * .111) continue; g.beginPath(); g.arc(745 + d * (150 + 170 * u * (.5 + hsh(k))), 1600 - 90 * Math.sin(u * 2.4) + 220 * u * u, 13, 0, 7); trait(g, '#8CC8F2', 5); }
      await human(g, 'sophie', (x) => acteur(x, pl + .5, { x: 235, sec: t > pl && t < pl + .5 ? 1 : 0, rot: 4, py: .3, bras: 104, coude: -22 }), t);
      mot(g, 'CLAC !', 745, 940, t, ar, pl - .02, 140, ROUGE, 180, 1.45); mot(g, 'GLOU GLOU !', 720, 940, t, pl + .05, TL.tr1 + .4, 112, BLEU, 170, 1.95);
    },
    async E(g, t) {
      const sy = YH, d = Math.max(.12, (TL.p2b + .1 - TL.p2a) / 6);
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => [0, 1, 2, 3, 4, 5].forEach((i) => { const t0 = TL.p2a - .1 + d * i; lueur(c, PM.p2['k' + i], sy, prog(t, t0, t0 + .12), t + i); }));
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); FX.pluie(g, 540, 1080, 430, t, TL.p2b + .1, 9);
    },
    async F(g, t) {
      reserve(g, t, TL.p3b + .6, { avant: (c, s) => { lueur(c, PM.p3.mod, s, fen(t, TL.p3a - .15, TL.p3b - .1), t); coche(c, PM.p3.cre, s, prog(t, TL.p3b, TL.p3b + .15)); } });
      motHaut(g, 'RÉPARÉE !', t, TL.act, TL.tr5 + .5);
      if (t > TL.act) for (let i = 0; i < 12; i++) { const u = ((t - TL.act) * .5 + i * .083) % 1, x = 90 + (i * 233) % 900 + Math.sin(t * 2 + i) * 20, y = 1640 - u * 900, r = 20 + 26 * hsh(i); g.save(); g.globalAlpha = Math.min(1, 4 * (1 - u)) * prog(t, TL.act, TL.act + .2); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = 'rgba(225,245,255,.55)'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }
    } },
  // ---------------------------------------------------------------- façadier
  facadier: {
    moi: { chapeau: 'casquette:#B4532A:#7E341A:maison', top: '#B4532A', topSh: '#7E341A', topLt: '#DC8258' }, fonds: { E: ['#D9825A', '#8A3E1C', '#54220C', '#F4B494'], F: ['#5A9AC0', '#1E5272', '#0C3046', '#9ED0EA'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const q = ease.io(prog(t, TL.c1 - .25, TL.c2 + .2));
      // la crasse descend du toit et gagne tout le mur
      g.save(); g.beginPath(); g.rect(455, 884, 640, 748); g.clip(); for (let i = 0; i < 15; i++) { const x = 440 + i * 46, h = (330 + 420 * hsh(i + 3)) * (.25 + .75 * q), w = 40 + 26 * hsh(i); g.globalAlpha = .5 + .3 * hsh(i + 9); g.fillStyle = i % 3 ? '#4A463F' : '#33312C'; g.beginPath(); g.moveTo(x - w, 880); g.lineTo(x + w, 880); g.quadraticCurveTo(x + w * .8, 880 + h * .7, x + 6, 880 + h); g.quadraticCurveTo(x - w * .7, 880 + h * .7, x - w, 880); g.fill(); }
      g.globalAlpha = .75 * q; g.fillStyle = '#3F5236'; for (let i = 0; i < 12; i++) { g.beginPath(); g.ellipse(470 + i * 56, 1634, 46, 50 + 60 * hsh(i + 20), 0, 0, 7); g.fill(); } g.restore(); g.globalAlpha = 1;
      // fissure et morceau d'enduit qui tombe
      const f = prog(t, TL.c2 - .1, TL.c2 + .25); g.save(); g.beginPath(); g.moveTo(760, 900); [[738, 960], [772, 1010], [742, 1066], [768, 1110]].slice(0, Math.ceil(f * 4)).forEach((p) => g.lineTo(...p)); g.lineWidth = 9; g.strokeStyle = INKC; g.lineJoin = 'round'; if (f > 0) g.stroke(); g.restore();
      for (let i = 0; i < 6; i++) { const u = (t - TL.c2) * 1.3 - i * .12; if (u < 0 || u > 1) continue; g.save(); g.translate(700 + i * 34, 1060 + 600 * u * u); g.rotate(u * 5 + i); g.beginPath(); g.moveTo(-20, -12); g.lineTo(16, -18); g.lineTo(22, 12); g.lineTo(-12, 18); g.closePath(); trait(g, '#8C8579', 6); g.restore(); }
      await human(g, 'ines', (x) => acteur(x, TL.c2 + .45, { x: 240, sec: x > TL.c2 && x < TL.c2 + .4 ? 1 : 0, rot: -8, py: -.6, bras: 116, coude: -12 }), t);
      mot(g, 'BEURK !', 770, 1200, t, TL.c2, TL.tr1 + .4, 138, ROUGE, 190, 1.5);
    },
    async E(g, t) {
      const sy = YH, b = PM.p2.cible, v = ease.io(prog(t, TL.p2b - .45, TL.p2b + .15)), xv = lerp(b[0] + b[2], b[0], v);
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { if (v > 0) { c.save(); c.beginPath(); c.rect(xv, 0, 540, 1170); c.clip(); img(c, A.g.p2b, sy); c.restore(); if (v < 1) { c.fillStyle = '#fff'; c.fillRect(xv - 5, b[1] - sy, 10, b[3]); c.beginPath(); c.arc(xv, b[1] - sy + b[3] / 2, 26, 0, 7); trait(c, '#F4CF57', 5); } } lueur(c, b, sy, prog(t, TL.p2a - .1, TL.p2a + .1), t); });
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); FX.pluie(g, 540, 1080, 430, t, TL.p2b + .15, 9);
    },
    async F(g, t) {
      const a = TL.p3a, tt = TL.p3b - .05, P = PM.p3, pt = devisEnLigne(g, t, tt, [['p3', -1], ['p3b', a - .1], ['p3c', a + .55]], (c, s) => { coche(c, P.t1, s, prog(t, a - .15, a - .02) * (1 - prog(t, a + .42, a + .5))); coche(c, P.t2, s, prog(t, a + .5, a + .62)); });
      motHaut(g, 'COMME NEUVE !', t, TL.act, TL.tr5 + .5, 96);
    } },
  // ---------------------------------------------------------------- fleuriste
  fleuriste: {
    moi: { chapeau: 'paille', top: '#B8326E', topSh: '#7E1C48', topLt: '#E476A4' }, fonds: { E: ['#DC6A9C', '#8A1E50', '#520C2C', '#F8AECC'], F: ['#5FAE86', '#1E6644', '#0C3C26', '#A6DCC0'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const o = TL.c1, P = ST.pop(t, o - .1, 1e9, { freq: 3, damp: 7 }), s = P ? P.s : 0;
      calendrier(g, 735, 1010 + 6 * Math.sin(t * 3), 1.02 * s, 'JANVIER', '19', '#D9523C', .04);
      // le cœur tracé autour de la date
      const q = prog(t, TL.c2 - .55, TL.c2 - .1); if (q > 0) { g.save(); g.translate(730, 1066); g.scale(8.4, 8.4); g.setLineDash([120 * q, 200]); g.beginPath(); g.moveTo(0, 16); g.bezierCurveTo(-26, -2, -16, -22, 0, -10); g.bezierCurveTo(16, -22, 26, -2, 0, 16); g.lineWidth = 1.9; g.strokeStyle = '#E0355E'; g.lineCap = 'round'; g.stroke(); g.restore(); }
      // la fleur fanée perd ses pétales
      for (let i = 0; i < 5; i++) { const u = (t * .45 + i * .2) % 1; g.save(); g.globalAlpha = 1 - u * u; g.translate(690 + 40 * Math.sin(u * 7 + i) - i * 8, 1370 + 140 * u); g.rotate(u * 6 + i); g.beginPath(); g.ellipse(0, 0, 15, 9, 0, 0, 7); trait(g, '#B98A6E', 4); g.restore(); }
      await human(g, 'paul', (x) => acteur(x, TL.c2 + .3, { x: 235, sec: x > o && x < TL.c2 + .3 ? 1 : 0, rot: 8, py: -.5, bras: 140, coude: -96 }), t);
      mot(g, 'OUPS !', 745, 1265, t, TL.c2, TL.tr1 + .4, 140, ROUGE, 175, 1.35);
    },
    async E(g, t) {
      const d = Math.max(.16, (TL.p2b - .1 - TL.p2a) / 3), sy = lerp(YH, 238, ease.io(prog(t, TL.p2b - .4, TL.p2b)));
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { [0, 1, 2].forEach((i) => { const t0 = TL.p2a - .1 + d * i; lueur(c, PM.p2['s' + i], sy, fen(t, t0, TL.p2b + .05), t + i); lueur(c, PM.p2['x' + i], sy, prog(t, TL.p2b - .05 + .1 * i, TL.p2b + .08 + .1 * i), t); }); });
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); FX.pluie(g, 540, 1080, 430, t, TL.p2b + .15, 9);
    },
    async F(g, t) {
      reserve(g, t, TL.p3a + .75, { avant: (c, s) => { lueur(c, PM.p3.bq, s, fen(t, TL.p3a - .2, TL.p3a + .5), t); } }); motHaut(g, 'LIVRÉ !', t, TL.p3b + .1, TL.donc + .05, 128); motHaut(g, 'SAUVÉ !', t, TL.act, TL.tr5 + .5, 128);
      if (t > TL.act) for (let i = 0; i < 16; i++) { const u = ((t - TL.act) * .6 + i * .0625) % 1; g.save(); g.globalAlpha = prog(t, TL.act, TL.act + .2) * Math.min(1, 4 * (1 - u)); g.translate(70 + (i * 233) % 950 + 30 * Math.sin(t * 2 + i), 620 + 1000 * u); g.rotate(t * 2 + i); g.beginPath(); g.ellipse(0, 0, 24, 13, 0, 0, 7); trait(g, ['#F29BB8', '#fff', '#E0557E'][i % 3], 5); g.restore(); }
    } },
  // ---------------------------------------------------------------- plaquiste
  plaquiste: {
    moi: { chapeau: 'casque', top: '#3E5C9A', topSh: '#26396A', topLt: '#7C98D2' }, fonds: { E: ['#6C8AC8', '#263E78', '#122048', '#AEC4F0'], F: ['#C89A62', '#7A5222', '#48300E', '#ECCB9C'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); bulleReve(g, 745, 1010, 268, A.reve, t, TL.c1 - .1, [380, 1330]);
      for (let i = 0; i < 26; i++) { const u = (t * .12 + hsh(i)) % 1; g.globalAlpha = .75 * Math.sin(u * 3.14); g.fillStyle = '#FFF2D0'; g.beginPath(); g.arc(60 + hsh(i + 5) * 980 + 20 * Math.sin(t + i), 700 + 900 * u, 5 + 5 * hsh(i + 2), 0, 7); g.fill(); } g.globalAlpha = 1;
      const e = TL.c2; if (t > e) for (let i = 0; i < 12; i++) { const u = (t - e) * 1.5; if (u > 1) break; const a = -.7 + i * .12; g.save(); g.globalAlpha = 1 - u; g.beginPath(); g.arc(360 + Math.cos(a) * 330 * u, 1330 + Math.sin(a) * 260 * u, 18 + 40 * u, 0, 7); trait(g, '#E9DDC2', 5); g.restore(); }
      await human(g, 'camille', (x) => acteur(x, e + .5, { x: 235, sec: x > e - .1 && x < e + .3 ? 1 : 0, rot: x > e && x < e + .3 ? 14 : -8, py: -.6, bras: 112, coude: -14, joie: (y) => fen(y, TL.c1, e - .05) }), t);
      mot(g, 'ATCHOUM !', 700, 1450, t, e, TL.tr1 + .4, 116, BLEU, 170, 1.7);
    },
    async E(g, t) {
      const m = (TL.p2a + TL.p2b) / 2 + .1, sy = YH + 100; tele(g, t, TL.tr3, 1.54, sy, [['p2', -1], ['p2b', m], ['p2c', TL.p2b - .05]], (c) => { lueur(c, PM.p2.cible, sy, prog(t, TL.p2a - .15, TL.p2a), t); if (t > TL.p2b) lueur(c, PM.p2c.pas, sy, prog(t, TL.p2b, TL.p2b + .12), t); });
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); FX.pluie(g, 540, 1080, 430, t, TL.p2b + .1, 9);
    },
    async F(g, t) {
      reserve(g, t, TL.p3b - .05, { avant: (c, s) => { lueur(c, PM.p3.cible, s, fen(t, TL.p3a - .3, TL.p3a + .1), t); coche(c, PM.p3.cre, s, prog(t, TL.p3a, TL.p3a + .15)); } }); motHaut(g, 'AMÉNAGÉS !', t, TL.act, TL.tr5 + .5);
    } },
  // ---------------------------------------------------------------- tatoueur
  tatoueur: {
    moi: { chapeau: 'bandeau', top: '#2A2333', topSh: '#15101C', topLt: '#6A5C80' }, fonds: { E: ['#8A6CB4', '#3C2660', '#1E1034', '#C8B0E8'], F: ['#C4574E', '#6E1E1A', '#400C0A', '#EC9E96'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0);
      // les dessins arrivent un par un sur le mur
      [[590, 930, -.07, 0], [880, 900, .06, 1], [735, 1235, -.02, 2]].forEach(([x, y, r, k]) => { const P = ST.pop(t, TL.c1 - .3 + .22 * k, 1e9, { freq: 3, damp: 7, rot0: .4, tilt: r }); if (!P) return; g.save(); g.translate(x, y); g.rotate(P.rot + .015 * Math.sin(t * 2 + k)); g.scale(P.s, P.s); g.beginPath(); g.rect(-118, -140, 236, 280); trait(g, '#FFFBEF', 8); g.beginPath(); g.rect(-34, -160, 68, 34); trait(g, '#F4CF57', 5); motif(g, k, 1); g.restore(); });
      await human(g, 'lucas', (x) => acteur(x, TL.c2 + .45, { x: 235, sec: x > TL.c2 && x < TL.c2 + .45 ? 1 : 0, rot: -6, py: -.4, bras: 66, coude: -78 }), t);
      mot(g, 'AÏE ?', 745, 1490, t, TL.c2, TL.tr1 + .4, 146, ROUGE, 165, 1.3);
    },
    async E(g, t) {
      const sy = lerp(YH, 390, ease.io(prog(t, TL.p2b - .45, TL.p2b)));
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { lueur(c, PM.p2.cible, sy, fen(t, TL.p2a - .15, TL.p2b), t); lueur(c, PM.p2.hyg, sy, prog(t, TL.p2b - .1, TL.p2b + .05), t); });
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); FX.pluie(g, 540, 1280, 430, t, TL.p2b + .15, 9);
    },
    async F(g, t) {
      reserve(g, t, TL.p3b + .2, { avant: (c, s) => { lueur(c, PM.p3.ide, s, fen(t, TL.p3a - .25, TL.p3b - .1), t); coche(c, PM.p3.cre, s, prog(t, TL.p3b - .25, TL.p3b - .1)); } }); motHaut(g, 'UNIQUE !', t, TL.act, TL.tr5 + .5, 124);
    } },
  // ---------------------------------------------------------------- moniteur d'auto-école
  autoecole: {
    moi: { chapeau: 'casquette:#1766B0:#0C4076:volant', top: '#1766B0', topSh: '#0C4076', topLt: '#5CA0E0' }, fonds: { E: ['#4C9AE0', '#104E8C', '#062C54', '#A4D0F8'], F: ['#E08A4A', '#8E4812', '#562804', '#F8C294'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const sp = TL.c2 - .05, x = lerp(1500, -900, prog(t, sp - 1.05, sp + 1.05));
      // la pluie, puis le bus qui passe sans s'arrêter
      const bus = () => { g.save(); g.translate(x, 1690 + 3 * Math.sin(t * 24)); g.beginPath(); g.roundRect(-420, -520, 840, 450, 44); trait(g, '#17A264', 11); g.fillStyle = '#0E7A4A'; g.fillRect(-414, -190, 828, 50); for (let i = 0; i < 5; i++) { g.beginPath(); g.roundRect(-380 + i * 154, -456, 134, 160, 16); trait(g, '#BFE6F6', 8); } g.beginPath(); g.roundRect(-405, -506, 260, 44, 10); trait(g, '#22222A', 5); g.fillStyle = '#F4CF57'; g.font = '36px Bangers'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('COMPLET', -275, -483); [-240, 250].forEach((a) => { g.beginPath(); g.arc(a, -62, 68, 0, 7); trait(g, '#262A36', 10); g.beginPath(); g.arc(a, -62, 30, 0, 7); trait(g, '#C9CFDA', 7); }); g.beginPath(); g.roundRect(-430, -130, 26, 40, 8); trait(g, '#FFF6B0', 6); g.restore(); };
      bus(); g.strokeStyle = 'rgba(225,240,255,.75)'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const u = (t * 1.7 + hsh(i)) % 1, X = 40 + hsh(i + 40) * 1080, Y = 560 + 1300 * u; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 14, Y + 50); g.stroke(); }
      await human(g, 'yanis', (y) => acteur(y, sp + .55, { x: 270, sec: y > sp && y < sp + .5 ? 1 : 0, rot: 6, py: -.2, bras: 118, coude: -10 }), t);
      if (t > sp) for (let k = 0; k < 16; k++) { const u = (t - sp) * 1.25; if (u > 1) break; const a = .25 + k * .17, r = 120 + 460 * u * (.6 + .4 * hsh(k)); g.save(); g.globalAlpha = 1 - u * u; g.translate(560 + Math.cos(a) * r, 1740 - Math.sin(a) * r * 1.15 + 420 * u * u); g.beginPath(); g.ellipse(0, 0, 26 - 12 * u, 34 - 14 * u, a, 0, 7); trait(g, '#9ED6F6', 6); g.restore(); }
      mot(g, 'SPLASH !', 775, 960, t, sp, TL.tr1 + .4, 118, BLEU, 160, 1.5);
    },
    async E(g, t) {
      const d = .28; tele(g, t, TL.tr3, 1.54, 70, [['p2', -1]], (c) => { [0, 1, 2].forEach((i) => lueur(c, PM.p2['s' + i], 70, fen(t, TL.p2a - .15 + d * i, TL.p2b - .05), t + i)); lueur(c, PM.p2.ferme, 70, prog(t, TL.p2b - .1, TL.p2b + .05), t, '#E8604C'); });
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); FX.pluie(g, 540, 1080, 430, t, TL.p2b + .15, 9);
    },
    async F(g, t) {
      const tt = TL.p3a + .75, sy = lerp(70, 210, ease.io(prog(t, tt - .7, tt - .25))), pt = tele(g, t, TL.tr4, 1.54, sy, [['p3', -1], ['p3b', tt + .08, 118]], (c, s) => { if (t < tt) { lueur(c, PM.p3.ferme, s, fen(t, TL.trois + .5, tt - .5), t, '#E8604C'); lueur(c, PM.p3.appel, s, prog(t, tt - .55, tt - .4), t); } else lueur(c, PM.p3b.cible, 118, prog(t, TL.act - .1, TL.act + .1), t); });
      badge(g, t, 3, TL.trois + .6, TL.tr5 + .5); doigt(g, pt, PM.p3.appel, sy, t, tt); FX.pluie(g, 540, 1150, 430, t, tt + .2, 9); motHaut(g, 'DIMANCHE SOIR !', t, TL.p3b, TL.donc + .05, 92); motHaut(g, 'EN ROUTE !', t, TL.act, TL.tr5 + .5, 116);
    } },
  // ---------------------------------------------------------------- pisciniste
  pisciniste: {
    moi: { chapeau: 'casquette:#0A7E9E:#04526A:vague', top: '#0A7E9E', topSh: '#04526A', topLt: '#4CB8D6' }, fonds: { E: ['#3AAECC', '#065E78', '#023646', '#96E0F2'], F: ['#E8B04A', '#94600E', '#5A3804', '#F8DA9C'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); bulleReve(g, 745, 960, 250, A.reve, t, TL.c1 - .1, [385, 1330]); const c = TL.c2, d = ease.out(prog(t, c, c + .8));
      // la piscine gonflable se dégonfle d'un coup
      g.save(); g.translate(745, 1770); if (d > 0) { g.beginPath(); g.ellipse(0, 24, 360 * d, 74 * d, 0, 0, 7); trait(g, '#8FD6EE', 6); } const h = lerp(150, 34, d), L = 250 + 30 * d; for (let k = 2; k >= 0; k--) { const y = -h * (k + .5) / 3; g.beginPath(); g.roundRect(-L + 6 * k + (d > 0 && d < 1 ? 8 * Math.sin(t * 60 + k) : 0), y - h / 6 - 8, 2 * L - 12 * k, h / 3 + 16, 26); trait(g, ['#E9657F', '#FFFDF6', '#4CB0E0'][k], 8); } if (d < .5) { g.beginPath(); g.ellipse(0, -h - 2, L - 30, 24, 0, 0, 7); trait(g, '#8FD6EE', 7); } g.translate(-60, -h - 26); g.rotate(-.2 + 1.3 * d); g.beginPath(); g.ellipse(0, 0, 40, 26, 0, 0, 7); trait(g, '#F4CF57', 6); g.beginPath(); g.arc(30, -30, 22, 0, 7); trait(g, '#F4CF57', 6); g.beginPath(); g.moveTo(50, -34); g.lineTo(72, -26); g.lineTo(50, -20); g.closePath(); trait(g, '#E2722E', 5); g.restore();
      if (t > c) for (let i = 0; i < 10; i++) { const u = ((t - c) * 2 + i * .1) % 1; if (t > c + 1) break; g.globalAlpha = 1 - u; g.beginPath(); g.arc(1000 + 90 * u, 1660 - 130 * u + (i % 3) * 24, 14 + 26 * u, 0, 7); trait(g, '#fff', 5); g.globalAlpha = 1; }
      await human(g, 'nadia', (x) => acteur(x, c + .5, { x: 235, sec: x > c && x < c + .5 ? 1 : 0, rot: x > c ? 6 : -8, py: x > c ? .4 : -.6, bras: 112, coude: -14, joie: (y) => fen(y, TL.c1, c - .05) }), t);
      mot(g, 'PSCHIIIT !', 745, 1440, t, c, TL.tr1 + .4, 122, BLEU, 175, 1.75);
    },
    async E(g, t) {
      const sy = lerp(YH, 420, ease.io(prog(t, TL.p2b - .45, TL.p2b)));
      tele(g, t, TL.tr3, 1.54, sy, [['p2', -1]], (c) => { lueur(c, PM.p2.cible, sy, fen(t, TL.p2a - .15, TL.p2b), t); lueur(c, PM.p2.dur, sy, prog(t, TL.p2b - .1, TL.p2b + .05), t); });
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); FX.pluie(g, 540, 1280, 430, t, TL.p2b + .15, 9);
    },
    async F(g, t) {
      const a = TL.p3a, f = w0('l04', iw('l04', /^forme/)), P = PM.p3; devisEnLigne(g, t, TL.p3b - .05, [['p3', -1], ['p3b', a], ['p3c', f]], (c, s) => { coche(c, P.q01, s, prog(t, a - .05, a + .1)); coche(c, P.q11, s, prog(t, f - .05, f + .1)); });
      motHaut(g, 'PLOUF !', t, TL.act, TL.tr5 + .5, 130); if (t > TL.act) for (let i = 0; i < 14; i++) { const u = (t - TL.act) * .95; if (u > 1) break; const an = -2.7 + i * .18; g.save(); g.globalAlpha = 1 - u * u; g.beginPath(); g.ellipse(540 + Math.cos(an) * 620 * u, 1560 + Math.sin(an) * 760 * u + 620 * u * u, 24, 32, an, 0, 7); trait(g, '#8FD6EE', 6); g.restore(); }
    } },
  // ---------------------------------------------------------------- couturier
  couturier: {
    moi: { chapeau: 'beret', top: '#7A3FA0', topSh: '#4E2070', topLt: '#B07CD6' }, fonds: { E: ['#A46CCC', '#4E1E74', '#2A0A44', '#DCB4F4'], F: ['#E07A92', '#8C2A44', '#540E22', '#F8B8C8'] },
    async B(g, t) {
      g.drawImage(A.bgB, 0, 0); const c = TL.c1, q = ease.out(prog(t, c - .04, c + .22)), se = t > c - .05 ? Math.sin(t * 46) * Math.exp(-(t - c) * 4) : 0;
      // la robe sur son mannequin, la couture lâche
      g.save(); g.translate(745 + se * 9, 0); g.beginPath(); g.moveTo(0, 1480); g.lineTo(0, 1760); g.lineWidth = 34; g.strokeStyle = INKC; g.stroke(); g.lineWidth = 18; g.strokeStyle = '#B9794A'; g.stroke(); g.beginPath(); g.ellipse(0, 1766, 120, 26, 0, 0, 7); trait(g, '#B9794A', 8); g.beginPath(); g.roundRect(-26, 806, 52, 70, 14); trait(g, '#E9CFA8', 8); g.beginPath(); g.ellipse(0, 800, 44, 24, 0, 0, 7); trait(g, '#B9794A', 8);
      g.beginPath(); g.moveTo(-96, 880); g.quadraticCurveTo(0, 940, 96, 880); g.quadraticCurveTo(124, 1000, 88, 1130); g.quadraticCurveTo(210, 1360, 262, 1600); for (let i = 0; i < 7; i++) g.quadraticCurveTo(262 - 37 - i * 75, 1650, 262 - 75 - i * 75, 1600); g.quadraticCurveTo(-210, 1360, -88, 1130); g.quadraticCurveTo(-124, 1000, -96, 880); g.closePath(); trait(g, '#D8365A', 11); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(-60, 1140); g.quadraticCurveTo(-150, 1380, -170, 1590); g.lineTo(-110, 1600); g.quadraticCurveTo(-90, 1380, -30, 1140); g.fill(); g.beginPath(); g.rect(-92, 1104, 184, 42); trait(g, '#F4CF57', 8);
      const w = 62 * q; g.beginPath(); g.moveTo(66, 1170); for (let i = 1; i <= 6; i++) g.lineTo(66 + i * 16 + w * (i % 2 ? .55 : .85), 1170 + i * 56); for (let i = 6; i >= 1; i--) g.lineTo(66 + i * 16 - w * (i % 2 ? .75 : .45), 1170 + i * 56); g.closePath(); if (q > 0) { trait(g, '#3A0E1E', 7); g.strokeStyle = '#FFD7DF'; g.lineWidth = 5; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(66 + i * 16 - w * .4, 1170 + i * 56); g.quadraticCurveTo(66 + i * 16, 1200 + i * 56 + 10 * Math.sin(t * 8 + i), 66 + i * 16 + w * .4, 1176 + i * 56); g.stroke(); } } else { g.setLineDash([12, 10]); g.beginPath(); g.moveTo(66, 1170); g.lineTo(166, 1520); g.lineWidth = 5; g.strokeStyle = '#FFD7DF'; g.stroke(); g.setLineDash([]); } g.restore();
      await human(g, 'julie', (x) => acteur(x, TL.c2 + .55, { x: 235, sec: x > c && x < TL.c2 + .3 ? 1 : 0, rot: -5, py: 0, bras: 134, coude: -86 }), t);
      mot(g, 'CRAAAC !', 745, 990, t, c, TL.c2 - .02, 136, ROUGE, 185, 1.6); const P = ST.pop(t, TL.c2, 1e9, { freq: 3, damp: 7 }); if (P) calendrier(g, 850, 990, .8 * P.s, 'MARIAGE', 'J-2', '#7A3FA0', .06);
    },
    async E(g, t) {
      tele(g, t, TL.tr3, 1.54, YH, [['p2', -1]], (c) => [0, 1, 2, 3].forEach((i) => { lueur(c, PM.p2['d' + i], YH, prog(t, TL.p2a - .1 + .09 * i, TL.p2a + .03 + .09 * i), t, '#17A264'); lueur(c, PM.p2['x' + i], YH, prog(t, TL.p2b - .08 + .09 * i, TL.p2b + .05 + .09 * i), t); }));
      badge(g, t, 2, TL.deux + .6, TL.tr4 + .5); FX.pluie(g, 540, 1080, 430, t, TL.p2b + .4, 9);
    },
    async F(g, t) {
      reserve(g, t, TL.p3b + .35, { avant: (c, s) => { lueur(c, PM.p3.rob, s, fen(t, TL.trois + .5, TL.p3a), t); coche(c, PM.p3.cre, s, prog(t, TL.p3b - .3, TL.p3b - .15)); } }); motHaut(g, 'ELLE DANSE !', t, TL.act, TL.tr5 + .5, 108);
    } } };
const SCENE = SCENES[FI.m];
SCENE.init = async () => { A.bgB = await BDK.layer(BG_METIERS[FI.m](), [0, 0, 1080, 1920], 1080, 1920, ['couvreur', 'garagiste', 'restaurateur', 'boulanger', 'deratiseur', 'taxi'].includes(FI.m) ? bdNight : (c, w, h) => bdDay(c, w, h, '#7A5A3A')); if (FI.m === 'menuisier') A.dressing = await loadImg('../sites/photos/men-hero.webp'); if (['plaquiste', 'pisciniste'].includes(FI.m)) A.reve = await loadImg(`../sites/photos/${FI.m.slice(0, 3)}-hero.webp`); if (FI.m === 'cuisiniste') A.reve = await loadImg('../sites/photos/cui-hero.webp'); };
