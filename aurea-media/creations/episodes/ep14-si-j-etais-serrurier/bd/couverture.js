// Vignette du Reel (1080×1920, l'essentiel dans le 3:4 central, y 240 à 1680 pour la grille Instagram).
// Modèle « trou de serrure » : une porte sombre, un trou de serrure géant qui s'ouvre sur la lumière dorée,
// Gaspard et la fiche « Mon Serrurier » dedans. Même univers que les épisodes précédents, composition différente.
// Usage : node couverture.js [sortie.jpg]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const sortie = path.resolve(process.argv[2] || path.join(__dirname, 'ep14-bd-vignette.jpg'));
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', (e) => console.error('ERR', e.message));
  await pg.goto('file://' + path.join(__dirname, 'bd.html')); await pg.evaluate('window.ready');
  const data = await pg.evaluate(async () => {
    const W = 1080, H = 1920, INK = '#0E0D0B', c = E.canvas(W, H), g = c.getContext('2d');
    // 1. la porte
    g.drawImage(flatBG(W, H, '#27345A', '#141B33', '#0A0E1C', '#3A4A78'), 0, 0);
    g.strokeStyle = 'rgba(8,10,20,.75)'; g.lineWidth = 14; ST.rr(g, 60, 60, 960, 660, 20); g.stroke(); ST.rr(g, 60, 790, 960, 1070, 20); g.stroke();
    g.strokeStyle = 'rgba(120,145,210,.28)'; g.lineWidth = 5; ST.rr(g, 72, 72, 936, 636, 16); g.stroke(); ST.rr(g, 72, 802, 936, 1046, 16); g.stroke();
    // 2. la plaque dorée et le trou de serrure
    const trou = (dx = 0) => { const p = new Path2D(); const cx = 540, cy = 1085, r = 318 + dx; const a = 0.30 * Math.PI; p.moveTo(cx - r * Math.sin(a), cy + r * Math.cos(a)); p.arc(cx, cy, r, Math.PI / 2 + a, Math.PI / 2 - a + 2 * Math.PI); p.lineTo(cx + 400 + dx, 1905 + dx); p.lineTo(cx - 400 - dx, 1905 + dx); p.closePath(); return p; };
    g.save(); g.shadowColor = 'rgba(244,207,87,.7)'; g.shadowBlur = 120; g.fillStyle = '#F4CF57'; g.fill(trou(34)); g.restore();
    { const m = g.createLinearGradient(200, 760, 900, 1800); m.addColorStop(0, '#FFF3C4'); m.addColorStop(0.45, '#E2B53C'); m.addColorStop(1, '#8A6420'); g.fillStyle = m; g.fill(trou(38)); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(trou(38)); }
    g.save(); g.clip(trou()); g.drawImage(flatBG(W, H, '#FBE09A', '#E9B949', '#C08A2C', '#FFF3C4'), 0, 0); BDK.burstLines(g, 540, 1130, 200, 1200, 40, 0.3, { color: '#FFFFFF', alpha: 0.6 });
    // la fiche Google « Mon Serrurier », en grand
    g.restore(); g.save(); g.clip(trou());
    const pose = { x: 540, y: 1925, s: 1.42, lean: 0, shadow: false, tail: 22, head: { turn: 0, rot: 3 }, face: { mouth: 'grin', mouthOpen: 0.7, lidL: 0.06, lidR: 0.06, px: 0, py: -0.1, browL: { dy: -14, rot: -6 }, browR: { dy: -14, rot: 6 } }, armL: { sh: 28, el: -110, hand: 'fist', front: true }, armR: { sh: 28, el: -110, hand: 'thumb', front: true }, legs: {} };
    const spr = await E.blurredSprite(() => Gaspard(pose), 0, 1, 0, Gaspard.defs); g.drawImage(spr, 0, 0); g.restore();
    g.lineWidth = 12; g.strokeStyle = INK; g.stroke(trou());
    // 3. accroche
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    g.font = `800 104px ${BDK.TITLE}`; g.lineWidth = 22; g.strokeStyle = INK; g.strokeText('Si j\'étais', W / 2, 372); g.fillStyle = '#fff'; g.fillText('Si j\'étais', W / 2, 372);
    g.save(); g.translate(W / 2, 600); g.rotate(-0.035); g.font = '240px Bangers'; g.lineWidth = 32; g.strokeStyle = INK; g.fillStyle = INK; g.fillText('SERRURIER', 10, 14); g.strokeText('SERRURIER', 0, 0);
    const fg = g.createLinearGradient(0, -200, 0, 10); fg.addColorStop(0, '#FFF3C4'); fg.addColorStop(0.55, '#F4CF57'); fg.addColorStop(1, '#C9A961'); g.fillStyle = fg; g.shadowColor = 'rgba(244,207,87,.6)'; g.shadowBlur = 40; g.fillText('SERRURIER', 0, 0); g.restore();
    // 4. bandeau
    g.save(); g.translate(540, 1625); g.rotate(-0.03); g.font = `800 66px ${BDK.TITLE}`; const tx = 'je prendrais tes clients', bw = g.measureText(tx).width + 90;
    g.fillStyle = INK; ST.rr(g, -bw / 2 + 9, -62 + 11, bw, 124, 30); g.fill(); g.fillStyle = '#fff'; ST.rr(g, -bw / 2, -62, bw, 124, 30); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(tx, 0, 4); g.restore();
    E.drawGrain(g, A.grain, 0, 0.04);
    return c.toDataURL('image/jpeg', 0.93);
  });
  fs.writeFileSync(sortie, Buffer.from(data.split(',')[1], 'base64')); await b.close(); console.log('vignette ->', sortie);
})();
