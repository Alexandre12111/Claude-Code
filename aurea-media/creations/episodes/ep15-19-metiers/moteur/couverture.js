// Vignettes des Reels 15 à 26 (1080×1920, l'essentiel dans le 3:4 central, y 240 à 1680 pour la grille Instagram).
// Même univers (accroche, mot doré, bandeau, Gaspard), une composition différente par métier. Usage : EP=ep15-couvreur node couverture.js
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), EPN = process.env.EP;
const sortie = path.resolve(process.argv[2] || path.join(__dirname, '..', EPN, EPN + '-vignette.jpg'));
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', (e) => console.error('ERR', e.message));
  await pg.goto('file://' + path.join(__dirname, 'bd.html') + '?ep=' + EPN); await pg.evaluate('window.ready');
  const data = await pg.evaluate(async () => {
    const W = 1080, H = 1920, INK = '#0E0D0B', c = E.canvas(W, H), g = c.getContext('2d'), R = (i) => { const x = Math.sin(i * 127.1 + 11) * 43758.5453; return x - Math.floor(x); };
    const tr = (f, w = 12, s = INK) => { g.lineWidth = w; g.strokeStyle = s; g.lineJoin = 'round'; g.lineCap = 'round'; if (f) { g.fillStyle = f; g.fill(); } g.stroke(); };
    const jour = (p, cy = 1130, a = '#FBE09A', b2 = '#E9B949', d = '#C08A2C') => { g.save(); g.shadowColor = 'rgba(244,207,87,.75)'; g.shadowBlur = 120; g.fillStyle = '#F4CF57'; g.fill(p); g.restore(); g.save(); g.clip(p); g.drawImage(flatBG(W, H, a, b2, d, '#FFF3C4'), 0, 0); BDK.burstLines(g, 540, cy, 200, 1200, 40, 0.3, { color: '#FFFFFF', alpha: 0.6 }); g.restore(); };
    const gasp = async (o, p) => { const pose = Object.assign({ x: 540, y: 1700, s: 1.3, lean: 0, shadow: false, tail: 22, head: { turn: 0, rot: 3 }, face: { mouth: 'grin', mouthOpen: 0.7, lidL: 0.06, lidR: 0.06, px: 0, py: -0.1, browL: { dy: -14, rot: -6 }, browR: { dy: -14, rot: 6 } }, armL: { sh: 28, el: -110, hand: 'fist', front: true }, armR: { sh: 28, el: -110, hand: 'thumb', front: true }, legs: {} }, o); const spr = await E.blurredSprite(() => Gaspard(pose), 0, 1, 0, Gaspard.defs); g.save(); if (p) g.clip(p); g.drawImage(spr, 0, 0); g.restore(); };
    const M = {
      async couvreur() {   // un trou dans le toit, la nuit, sous la pluie
        g.drawImage(flatBG(W, H, '#33507E', '#1A2B4C', '#0B1428', '#4A6CA0'), 0, 0);
        for (let r = 13; r >= 0; r--) for (let k = -1; k < 8; k++) { const x = k * 158 + (r % 2) * 79, y = 640 + r * 96; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 158, y); g.lineTo(x + 158, y + 80); g.quadraticCurveTo(x + 79, y + 142, x, y + 80); g.closePath(); tr(['#8E3A28', '#A8412A', '#7A2E1E', '#9A4630'][Math.floor(R(r * 9 + k) * 4)], 8); }
        const p = new Path2D(), n = 22; for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = i % 2 ? 1 : 0.86 + 0.07 * R(i); p[i ? 'lineTo' : 'moveTo'](540 + Math.cos(a) * 400 * k, 1145 + Math.sin(a) * 395 * k); } p.closePath(); jour(p); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(p);
        await gasp({ y: 1690, s: 1.32 }, (() => { const q = new Path2D(); q.rect(0, 0, W, 1145); q.addPath(p); return q; })());
        g.strokeStyle = 'rgba(200,225,255,.75)'; g.lineCap = 'round'; for (let i = 0; i < 60; i++) { const x = R(i) * 1100, y = R(i + 90) * 1900; if (Math.hypot(x - 540, y - 1100) < 440) continue; g.lineWidth = 5 + 4 * R(i + 7); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 18, y + 74); g.stroke(); }
      },
      async garagiste() {   // Gaspard au centre d'un pneu géant
        g.drawImage(flatBG(W, H, '#4B86E4', '#1F55B0', '#0E2C66', '#7FB0F6'), 0, 0); BDK.burstLines(g, 540, 1150, 300, 1400, 44, 0.2, { color: '#FFFFFF', alpha: 0.2 });
        g.save(); g.translate(540, 1150); for (let i = 0; i < 30; i++) { g.save(); g.rotate(i / 30 * 6.283); g.beginPath(); g.rect(440, -30, 66, 60); tr('#262A36', 10); g.restore(); }
        g.beginPath(); g.arc(0, 0, 470, 0, 7); tr('#1B1E28', 14); g.beginPath(); g.arc(0, 0, 420, 0, 7); g.lineWidth = 8; g.strokeStyle = '#3B4152'; g.stroke(); g.beginPath(); g.arc(0, 0, 372, 0, 7); tr('#C9CFDA', 14); for (let i = 0; i < 10; i++) { g.save(); g.rotate(i / 10 * 6.283 + .3); g.beginPath(); g.arc(348, 0, 13, 0, 7); tr('#7E86A0', 7); g.restore(); } g.restore();
        const p = new Path2D(); p.arc(540, 1150, 324, 0, 7); jour(p, 1150); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(p); await gasp({ y: 1650, s: 1.24 }, (() => { const q = new Path2D(); q.rect(0, 0, W, 1150); q.addPath(p); return q; })());
      },
      async peintre() {   // un grand coup de rouleau sur un mur abîmé
        g.drawImage(flatBG(W, H, '#F6EFDF', '#DCCFB2', '#A8987A', '#FFFFFF'), 0, 0); g.beginPath(); g.moveTo(860, 0); g.lineTo(900, 90); g.lineTo(850, 170); g.lineTo(905, 250); tr(null, 9); g.beginPath(); g.moveTo(90, 1920); g.lineTo(130, 1800); g.lineTo(80, 1720); tr(null, 9);
        [['#6B3FA8', 640, 1], ['#8A5CC8', 990, -1], ['#6B3FA8', 1340, 1]].forEach(([col, y, d], k) => { const h = 372; g.beginPath(); g.moveTo(-40, y); for (let x = 0; x <= 1120; x += 40) g.lineTo(x, y + 10 * R(x + k * 7)); g.lineTo(1120, y + h); for (let x = 1120; x >= -40; x -= 40) { const q = R(x * 3 + k); g.lineTo(x, y + h + (k === 2 && q > .72 ? 120 * q : 12 * q)); } g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 9; for (let i = 0; i < 9; i++) { const yy = y + 34 + i * 37; g.beginPath(); g.moveTo(-10, yy); g.lineTo(1100, yy + 5); g.stroke(); } });
        g.save(); g.shadowColor = 'rgba(244,207,87,.9)'; g.shadowBlur = 90; g.fillStyle = '#F4CF57'; g.beginPath(); g.arc(500, 1190, 330, 0, 7); g.fill(); g.restore(); g.beginPath(); g.arc(500, 1190, 330, 0, 7); tr('#F4CF57', 14);
        await gasp({ x: 490, y: 1700, s: 1.32, armR: { sh: 62, el: -62, hand: "fist", front: true } });
        g.save(); g.translate(878, 1115); g.rotate(.2); g.beginPath(); g.moveTo(0, 60); g.lineTo(0, 170); g.lineTo(-70, 170); g.lineTo(-70, 260); g.lineWidth = 34; g.strokeStyle = INK; g.stroke(); g.lineWidth = 16; g.strokeStyle = '#C9CFDA'; g.stroke(); g.beginPath(); g.roundRect(-98, 250, 56, 200, 24); tr('#D9523C', 12); g.beginPath(); g.roundRect(-150, -64, 300, 134, 34); tr('#6B3FA8', 14); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.roundRect(-118, -44, 236, 26, 13); g.fill(); g.restore();
      },
      async paysagiste() {   // une arche taillée dans une haie, le soleil derrière
        g.drawImage(flatBG(W, H, '#3F8F4A', '#1F5E2C', '#0D3216', '#6CB85A'), 0, 0);
        const fe = (i, x, y, s) => { g.save(); g.translate(x, y); g.rotate(R(i) * 6.283); g.scale(s, s); g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(0, -40, 46, 0); g.quadraticCurveTo(0, 40, -46, 0); tr(['#2C7A3B', '#4E9A48', '#6CB85A', '#24652F'][Math.floor(R(i + 5) * 4)], 6); g.restore(); };
        for (let i = 0; i < 620; i++) fe(i, R(i + 1000) * 1120 - 20, R(i + 3000) * 1960 - 20, .8 + R(i + 40) * .7);
        const p = new Path2D(); p.moveTo(190, 1930); p.lineTo(190, 1110); p.arc(540, 1110, 350, Math.PI, 0); p.lineTo(890, 1930); p.closePath(); jour(p, 1110, '#CDEBFA', '#8FD0F0', '#5AA0C8'); g.save(); g.clip(p); g.beginPath(); g.arc(770, 940, 80, 0, 7); tr('#FFE58A', 9); g.beginPath(); g.ellipse(540, 1840, 620, 260, 0, 0, 7); tr('#6CB85A', 10); g.restore(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(p);
        await gasp({ y: 1740, s: 1.4 }, p);
        for (let i = 0; i < 64; i++) { const u = i / 63, a = Math.PI + u * Math.PI; fe(i + 77, 540 + Math.cos(a) * 372, 1110 + Math.sin(a) * 372, 1.05); if (i < 22) { fe(i + 200, 172, 1110 + i * 38, 1.05); fe(i + 300, 908, 1110 + i * 38, 1.05); } }
        [[150, 1010], [930, 990], [250, 800], [840, 770], [120, 1350], [965, 1330]].forEach(([x, y], i) => { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; g.moveTo(x, y); g.ellipse(x + Math.cos(a) * 30, y + Math.sin(a) * 30, 23, 23, 0, 0, 7); } tr(['#fff', '#F4CF57', '#F29BB8'][i % 3], 7); g.beginPath(); g.arc(x, y, 18, 0, 7); tr('#E98A3A', 6); });
      },
      async menuisier() {   // les portes du dressing s'ouvrent
        g.drawImage(flatBG(W, H, '#B0743C', '#7A4518', '#40220A', '#D8A060'), 0, 0); for (let k = 0; k < 7; k++) { g.strokeStyle = 'rgba(30,14,4,.5)'; g.lineWidth = 8; g.beginPath(); g.moveTo(k * 180, 0); g.lineTo(k * 180, 1920); g.stroke(); g.strokeStyle = 'rgba(30,14,4,.18)'; g.lineWidth = 5; for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(k * 180 + 40 + j * 46, 0); g.bezierCurveTo(k * 180 + 70 + j * 46, 600, k * 180 + 14 + j * 46, 1200, k * 180 + 50 + j * 46, 1920); g.stroke(); } }
        const p = new Path2D(); p.rect(215, 690, 650, 1240); jour(p, 1130); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(p);
        g.save(); g.clip(p); g.beginPath(); g.rect(215, 760, 650, 18); tr('#C9CFDA', 6); ['#C24F62', '#5B8FD6', '#4B8F6B', '#E27B4A', '#B07AB8', '#F1E2CC'].forEach((col, i) => { const x = [262, 330, 398, 682, 750, 818][i]; g.beginPath(); g.moveTo(x, 780); g.lineTo(x - 40, 820); g.lineTo(x - 36, 1080 + (i % 2) * 40); g.lineTo(x + 36, 1080 + (i % 2) * 40); g.lineTo(x + 40, 820); g.closePath(); tr(col, 9); }); g.restore();
        await gasp({ y: 1735, s: 1.36 }, p);
        [[-1, 215], [1, 865]].forEach(([s, x]) => { g.beginPath(); g.moveTo(x, 690); g.lineTo(x + s * 185, 610); g.lineTo(x + s * 185, 2000); g.lineTo(x, 1930); g.closePath(); tr('#C08648', 16); for (const [a, b3] of [[760, 1180], [1260, 1840]]) { g.beginPath(); g.moveTo(x + s * 38, a); g.lineTo(x + s * 147, a - 40); g.lineTo(x + s * 147, b3 + 20); g.lineTo(x + s * 38, b3); g.closePath(); tr('#A66A30', 9); } g.beginPath(); g.arc(x + s * 158, 1220, 17, 0, 7); tr('#F4CF57', 8); });
      },
      // ---------- épisodes 20 à 26 ----------
      async macon() {   // Gaspard traverse le mur de briques
        const COLB = ['#C4623A', '#B4532E', '#D27A4C', '#A84824'], mur = (ex) => { for (let r = -1; r < 21; r++) for (let k = -1; k < 7; k++) { const x = k * 200 + (r % 2 ? 100 : 0), y = r * 98; if (ex && !ex(x + 94, y + 44)) continue; g.beginPath(); g.roundRect(x, y, 188, 86, 8); tr(COLB[Math.floor(R(r * 13 + k * 7 + 90) * 4)], 8); } };
        g.fillStyle = '#E8D6BC'; g.fillRect(0, 0, W, H); mur(); const p = new Path2D(), n = 26; for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = i % 2 ? 1 : 0.82 + 0.1 * R(i + 3); p[i ? 'lineTo' : 'moveTo'](540 + Math.cos(a) * 405 * k, 1140 + Math.sin(a) * 420 * k); } p.closePath(); jour(p, 1140, '#BFE6FA', '#7FC4EC', '#4E98C8'); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(p);
        await gasp({ y: 1700, s: 1.36 }, (() => { const q = new Path2D(); q.rect(0, 0, W, 1140); q.addPath(p); return q; })());
        [[120, 840, -.5, 1], [955, 800, .6, 1.05], [80, 1240, .35, .9], [1000, 1290, -.4, .95], [215, 1480, .8, .85], [880, 1475, -.7, .9]].forEach(([x, y, a, s], i) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.beginPath(); g.roundRect(-92, -46, 184, 92, 10); tr(COLB[i % 4], 13); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-76, -34, 150, 16); g.restore(); });
      },
      async coiffeur() {   // le grand miroir du salon, ciseaux ouverts
        g.drawImage(flatBG(W, H, '#D8568F', '#8A1F54', '#4A0C2A', '#F29BC0'), 0, 0); for (let k = 0; k < 7; k++) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(k * 180, 0, 80, H); }
        g.beginPath(); g.roundRect(170, 680, 740, 1330, 370); tr('#F6E3B0', 18); const p = new Path2D(); p.roundRect(250, 760, 580, 1240, 290); jour(p, 1130, '#EAF6FC', '#BFE0F0', '#7FB4CC'); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(p);
        await gasp({ y: 1735, s: 1.34 }, p);
        for (let i = 0; i < 17; i++) { const u = i / 16, a = Math.PI * (1 + u), x = i === 0 || i === 16 ? 0 : 0, bx = 540 + Math.cos(a) * 330, by = 1050 + Math.sin(a) * 330; g.save(); g.shadowColor = 'rgba(255,236,160,1)'; g.shadowBlur = 44; g.beginPath(); g.arc(bx, by, 25, 0, 7); g.fillStyle = '#FFF6D0'; g.fill(); g.restore(); g.beginPath(); g.arc(bx, by, 25, 0, 7); tr('#FFF6D0', 8); if (i < 4) [210, 870].forEach((q) => { g.beginPath(); g.arc(q, 1150 + i * 118, 25, 0, 7); tr('#FFF6D0', 8); }); }
        const cis = (x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); [1, -1].forEach((d) => { g.save(); g.rotate(d * 0.3); g.beginPath(); g.moveTo(-14 * d, 20); g.lineTo(-20 * d, -250); g.quadraticCurveTo(12 * d, -190, 20 * d, 20); g.closePath(); tr('#E4E9F0', 11); g.beginPath(); g.moveTo(0, 10); g.lineTo(6 * d, 110); g.lineWidth = 40; g.strokeStyle = INK; g.stroke(); g.lineWidth = 20; g.strokeStyle = '#2B2B33'; g.stroke(); g.beginPath(); g.ellipse(22 * d, 168, 48, 62, 0, 0, 7); g.lineWidth = 44; g.strokeStyle = INK; g.stroke(); g.lineWidth = 22; g.strokeStyle = '#2B2B33'; g.stroke(); g.restore(); }); g.beginPath(); g.arc(0, 14, 18, 0, 7); tr('#F4CF57', 8); g.restore(); };
        cis(150, 1400, -.32, 1.0); g.save(); g.translate(945, 1370); g.rotate(.22); g.beginPath(); g.roundRect(-34, -240, 56, 480, 18); for (let i = 0; i < 17; i++) g.rect(20, -224 + i * 27, 66, 15); tr('#2FA6A0', 10); g.restore();
      },
      async restaurateur() {   // l'assiette vue du dessus, nappe à carreaux
        g.fillStyle = '#FBF3E6'; g.fillRect(0, 0, W, H); g.save(); g.translate(540, 960); g.rotate(.12); for (let y = -11; y < 11; y++) for (let x = -7; x < 7; x++) { const q = (x & 1) + (y & 1); if (!q) continue; g.fillStyle = q === 2 ? '#B8283E' : '#E58A94'; g.fillRect(x * 120, y * 120, 120, 120); } g.restore();
        g.save(); g.shadowColor = 'rgba(40,0,8,.5)'; g.shadowBlur = 60; g.shadowOffsetY = 26; g.beginPath(); g.arc(540, 1150, 408, 0, 7); g.fillStyle = '#fff'; g.fill(); g.restore(); g.beginPath(); g.arc(540, 1150, 408, 0, 7); tr('#FFFFFF', 15); const p = new Path2D(); p.arc(540, 1150, 318, 0, 7); jour(p, 1150); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(p);
        await gasp({ y: 1650, s: 1.22 }, (() => { const q = new Path2D(); q.rect(0, 0, W, 1150); q.addPath(p); return q; })());
        g.save(); g.translate(72, 1150); g.rotate(-.05); g.beginPath(); g.roundRect(-20, -40, 40, 400, 20); tr('#DCE2EA', 11); g.beginPath(); for (let i = 0; i < 4; i++) g.roundRect(-54 + i * 30, -330, 18, 210, 9); tr('#DCE2EA', 9); g.beginPath(); g.moveTo(-54, -160); g.lineTo(54, -160); g.quadraticCurveTo(54, -40, 0, -26); g.quadraticCurveTo(-54, -40, -54, -160); g.closePath(); tr('#DCE2EA', 9); g.restore();
        g.save(); g.translate(1008, 1150); g.rotate(.05); g.beginPath(); g.roundRect(-20, 0, 40, 360, 20); tr('#DCE2EA', 11); g.beginPath(); g.moveTo(-24, 20); g.lineTo(-24, -330); g.quadraticCurveTo(50, -270, 34, 20); g.closePath(); tr('#EEF2F6', 11); g.restore();
        [[150, 760, .4], [930, 760, -.5], [170, 1530, 1.2], [905, 1530, 2.2]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-74, 0); g.quadraticCurveTo(-20, -64, 74, 0); g.quadraticCurveTo(-20, 58, -74, 0); tr('#4E9A48', 9); g.beginPath(); g.moveTo(-60, 0); g.lineTo(58, 0); g.lineWidth = 6; g.stroke(); g.restore(); });
      },
      async carreleur() {   // mosaïque : des carreaux manquent, Gaspard apparaît dessous
        const T = 154, x0 = -2, y0 = 60, trou = (c, r) => [[2, 4], [3, 4], [4, 4], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [2, 9], [3, 9], [4, 9]].some(([a, b]) => a === c && b === r), p = new Path2D();
        g.fillStyle = '#E4DCCB'; g.fillRect(0, 0, W, H);
        const car = (x, y, i, s = T - 12) => { const A1 = ['#0F7C8C', '#F6FBFB', '#3FA0AE', '#0A5560'][i % 4], B1 = ['#F6FBFB', '#0F7C8C', '#F4CF57', '#84CCD6'][i % 4]; g.beginPath(); g.roundRect(x, y, s, s, 10); tr(A1, 8); g.save(); g.beginPath(); g.roundRect(x, y, s, s, 10); g.clip(); g.fillStyle = B1; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b]) => { g.beginPath(); g.arc(x + a * s, y + b * s, s * .42, 0, 7); g.fill(); }); g.fillStyle = A1; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b]) => { g.beginPath(); g.arc(x + a * s, y + b * s, s * .24, 0, 7); g.fill(); }); g.beginPath(); g.moveTo(x + s / 2, y + s * .3); g.lineTo(x + s * .7, y + s / 2); g.lineTo(x + s / 2, y + s * .7); g.lineTo(x + s * .3, y + s / 2); g.closePath(); g.fillStyle = B1; g.fill(); g.restore(); };
        for (let r = -1; r < 13; r++) for (let c2 = 0; c2 < 7; c2++) { if (trou(c2, r)) p.rect(x0 + c2 * T - 1, y0 + r * T - 1, T + 2, T + 2); else car(x0 + c2 * T + 6, y0 + r * T + 6, (c2 + r + 8) % 2 + 2 * ((r + 8) % 2)); }
        jour(p, 1140); await gasp({ y: 1720, s: 1.32 }, p);
        [[118, 1475, -.3, 0], [968, 1440, .34, 2], [962, 822, -.22, 1]].forEach(([x, y, a, i]) => { g.save(); g.translate(x, y); g.rotate(a); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 28; g.shadowOffsetY = 14; g.fillStyle = '#fff'; g.fillRect(-80, -80, 160, 160); g.shadowColor = 'transparent'; car(-84, -84, i, 168); g.restore(); });
      },
      async coach() {   // la barre sur les épaules
        g.drawImage(flatBG(W, H, '#F07A3E', '#B4300A', '#6A1A04', '#FFB488'), 0, 0); BDK.burstLines(g, 540, 1180, 260, 1500, 36, 0.4, { color: '#FFE2B0', alpha: 0.4 });
        g.beginPath(); g.ellipse(540, 1760, 640, 200, 0, 0, 7); tr('#2B3350', 14); g.save(); g.shadowColor = 'rgba(244,207,87,.95)'; g.shadowBlur = 110; g.beginPath(); g.arc(540, 1190, 330, 0, 7); g.fillStyle = '#F4CF57'; g.fill(); g.restore(); g.beginPath(); g.arc(540, 1190, 330, 0, 7); tr('#F4CF57', 14);
        const y = 1222; g.beginPath(); g.roundRect(70, y - 17, 940, 34, 14); g.globalCompositeOperation = 'source-over'; tr('#DCE2EA', 11); [[150, 196, '#D9523C'], [92, 150, '#F4CF57'], [40, 108, '#5B8FD6']].forEach(([x, h, c]) => [x, 1080 - x].forEach((q) => { g.beginPath(); g.roundRect(q - 28, y - h, 56, h * 2, 20); tr(c, 13); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(q - 14, y - h + 26, 11, h * 2 - 52); }));
        await gasp({ y: 1740, s: 1.3, armL: { sh: 152, el: 14, hand: 'fist', front: true }, armR: { sh: 152, el: 14, hand: 'fist', front: true }, face: { mouth: 'grin', mouthOpen: 0.8, lidL: 0.06, lidR: 0.06, px: 0, py: -0.1, browL: { dy: -2, rot: 14 }, browR: { dy: -2, rot: -14 } } });
      },
      async demenageur() {   // Gaspard surgit d'un carton géant
        g.drawImage(flatBG(W, H, '#3FA873', '#14603A', '#06301C', '#7FD0A4'), 0, 0); BDK.burstLines(g, 540, 1150, 260, 1500, 40, 0.1, { color: '#fff', alpha: 0.18 });
        const bte = (x, y, w, h, a, tx) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.rect(-w / 2, -h, w, h); tr('#C99A5E', 13); g.fillStyle = '#E8D2A4'; g.fillRect(-20, -h + 8, 40, h - 16); if (tx) { g.fillStyle = INK; g.font = `800 40px ${BDK.TITLE}`; g.textAlign = 'center'; g.fillText(tx, 0, -h * .3); } g.restore(); };
        bte(96, 1360, 230, 200, -.08, ''); bte(110, 1150, 190, 170, .1, ''); bte(990, 1370, 230, 210, .07, ''); bte(975, 1150, 180, 160, -.12, '');
        g.save(); g.shadowColor = 'rgba(244,207,87,.95)'; g.shadowBlur = 130; g.beginPath(); g.arc(540, 1080, 300, 0, 7); g.fillStyle = '#F4CF57'; g.fill(); g.restore();
        g.beginPath(); g.moveTo(190, 1370); g.lineTo(290, 1270); g.lineTo(790, 1270); g.lineTo(890, 1370); g.closePath(); tr('#7A5226', 14);
        await gasp({ y: 1660, s: 1.34 }, (() => { const q = new Path2D(); q.rect(0, 0, W, 1420); return q; })());
        g.beginPath(); g.rect(190, 1370, 700, 640); tr('#D2A264', 16); g.fillStyle = '#EBD6AA'; g.fillRect(495, 1380, 90, 620); [[-1, 190], [1, 890]].forEach(([s, x]) => { g.beginPath(); g.moveTo(x, 1370); g.lineTo(x + s * 150, 1470); g.lineTo(x + s * 120, 1560); g.lineTo(x, 1440); g.closePath(); tr('#B98848', 14); });
        g.beginPath(); g.moveTo(190, 1370); g.lineTo(890, 1370); g.lineTo(850, 1450); g.lineTo(230, 1450); g.closePath(); tr('#BC8B4C', 14);
      },
      async photographe() {   // un polaroid géant, dans le viseur
        g.drawImage(flatBG(W, H, '#8E5AA4', '#43204F', '#210E2A', '#C49AD6'), 0, 0); for (let i = 0; i < 9; i++) { const x = R(i + 2) * 1080, y = 640 + R(i + 30) * 1000, r = 40 + 70 * R(i + 60); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = `rgba(255,236,190,${.1 + .16 * R(i)})`; g.fill(); }
        const pola = (x, y, a, w, h, f) => { g.save(); g.translate(x, y); g.rotate(a); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 50; g.shadowOffsetY = 22; g.fillStyle = '#FFFDF6'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 12); g.fill(); g.shadowColor = 'transparent'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 12); tr('#FFFDF6', 13); if (f) f(); g.restore(); };
        const mini = (c1, c2) => () => { g.beginPath(); g.rect(-120, -150, 240, 230); tr(c1, 9); g.save(); g.scale(2, 2); g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(-52, -14, -34, -56, 0, -28); g.bezierCurveTo(34, -56, 52, -14, 0, 22); g.closePath(); tr(c2, 5); g.restore(); };
        pola(150, 900, -.28, 290, 350, mini('#F6C6D2', '#E9657F')); pola(945, 930, .25, 290, 350, mini('#CDE6F2', '#F4CF57'));
        g.save(); g.translate(540, 1170); g.rotate(-.035); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 60; g.shadowOffsetY = 26; g.fillStyle = '#FFFDF6'; g.beginPath(); g.roundRect(-355, -470, 710, 900, 16); g.fill(); g.restore(); g.save(); g.translate(540, 1170); g.rotate(-.035); g.beginPath(); g.roundRect(-355, -470, 710, 900, 16); tr('#FFFDF6', 16); g.restore();
        const p = new Path2D(), q0 = new Path2D(); q0.rect(-308, -424, 616, 690); p.addPath(q0, new DOMMatrix().translate(540, 1170).rotate(-2)); jour(p, 1130); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(p); await gasp({ y: 1720, s: 1.36 }, p);
        g.strokeStyle = '#fff'; g.lineWidth = 15; g.lineCap = 'round'; [[60, 700, 1, 1], [1020, 700, -1, 1], [60, 1500, 1, -1], [1020, 1500, -1, -1]].forEach(([x, y, a, b2]) => { g.beginPath(); g.moveTo(x + a * 90, y); g.lineTo(x, y); g.lineTo(x, y + b2 * 90); g.stroke(); });
      } };
    await M[FI.m]();
    // accroche
    { const v = g.createLinearGradient(0, 180, 0, 700); v.addColorStop(0, 'rgba(8,10,16,.0)'); v.addColorStop(.3, `rgba(8,10,16,${FI.m === 'peintre' ? .0 : .45})`); v.addColorStop(1, 'rgba(8,10,16,0)'); g.fillStyle = v; g.fillRect(0, 180, W, 520); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; const fs2 = Math.min(250, Math.round((FI.MOT.length > 11 ? 2010 : /^DÉ/.test(FI.MOT) ? 1900 : 2080) / FI.MOT.length));
    g.font = `800 104px ${BDK.TITLE}`; g.lineWidth = 24; g.strokeStyle = INK; g.strokeText('Si j\'étais', W / 2, 372); g.fillStyle = '#fff'; g.fillText('Si j\'étais', W / 2, 372);
    g.save(); g.translate(W / 2, /^DÉ/.test(FI.MOT) ? 622 : 600); g.rotate(-0.035); g.font = `${fs2}px Bangers`; g.lineWidth = 34; g.strokeStyle = INK; g.fillStyle = INK; g.fillText(FI.MOT, 10, 14); g.strokeText(FI.MOT, 0, 0);
    const fg = g.createLinearGradient(0, -200, 0, 10); fg.addColorStop(0, '#FFF3C4'); fg.addColorStop(0.55, '#F4CF57'); fg.addColorStop(1, '#C9A961'); g.fillStyle = fg; g.shadowColor = 'rgba(244,207,87,.6)'; g.shadowBlur = 40; g.fillText(FI.MOT, 0, 0); g.restore();
    // bandeau
    g.save(); g.translate(540, 1610); g.rotate(-0.03); g.font = `800 66px ${BDK.TITLE}`; const tx = 'je prendrais tes clients', bw = g.measureText(tx).width + 90;
    g.fillStyle = INK; ST.rr(g, -bw / 2 + 9, -62 + 11, bw, 124, 30); g.fill(); g.fillStyle = '#fff'; ST.rr(g, -bw / 2, -62, bw, 124, 30); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(tx, 0, 4); g.restore();
    E.drawGrain(g, A.grain, 0, 0.04);
    return c.toDataURL('image/jpeg', 0.93);
  });
  fs.writeFileSync(sortie, Buffer.from(data.split(',')[1], 'base64')); await b.close(); console.log('vignette ->', sortie);
})();
