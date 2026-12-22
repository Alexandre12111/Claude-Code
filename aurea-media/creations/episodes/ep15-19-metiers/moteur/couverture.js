// Vignettes des Reels 15 à 19 (1080×1920, l'essentiel dans le 3:4 central, y 240 à 1680 pour la grille Instagram).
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
      } };
    await M[FI.m]();
    // accroche
    { const v = g.createLinearGradient(0, 180, 0, 700); v.addColorStop(0, 'rgba(8,10,16,.0)'); v.addColorStop(.3, `rgba(8,10,16,${FI.m === 'peintre' ? .0 : .45})`); v.addColorStop(1, 'rgba(8,10,16,0)'); g.fillStyle = v; g.fillRect(0, 180, W, 520); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; const fs2 = Math.min(250, Math.round(2080 / FI.MOT.length));
    g.font = `800 104px ${BDK.TITLE}`; g.lineWidth = 24; g.strokeStyle = INK; g.strokeText('Si j\'étais', W / 2, 372); g.fillStyle = '#fff'; g.fillText('Si j\'étais', W / 2, 372);
    g.save(); g.translate(W / 2, 600); g.rotate(-0.035); g.font = `${fs2}px Bangers`; g.lineWidth = 34; g.strokeStyle = INK; g.fillStyle = INK; g.fillText(FI.MOT, 10, 14); g.strokeText(FI.MOT, 0, 0);
    const fg = g.createLinearGradient(0, -200, 0, 10); fg.addColorStop(0, '#FFF3C4'); fg.addColorStop(0.55, '#F4CF57'); fg.addColorStop(1, '#C9A961'); g.fillStyle = fg; g.shadowColor = 'rgba(244,207,87,.6)'; g.shadowBlur = 40; g.fillText(FI.MOT, 0, 0); g.restore();
    // bandeau
    g.save(); g.translate(540, 1610); g.rotate(-0.03); g.font = `800 66px ${BDK.TITLE}`; const tx = 'je prendrais tes clients', bw = g.measureText(tx).width + 90;
    g.fillStyle = INK; ST.rr(g, -bw / 2 + 9, -62 + 11, bw, 124, 30); g.fill(); g.fillStyle = '#fff'; ST.rr(g, -bw / 2, -62, bw, 124, 30); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(tx, 0, 4); g.restore();
    E.drawGrain(g, A.grain, 0, 0.04);
    return c.toDataURL('image/jpeg', 0.93);
  });
  fs.writeFileSync(sortie, Buffer.from(data.split(',')[1], 'base64')); await b.close(); console.log('vignette ->', sortie);
})();
