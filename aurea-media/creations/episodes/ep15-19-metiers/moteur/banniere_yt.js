// Bannière YouTube 2560×1440 : un mur de cases BD. Tout l'essentiel tient dans la zone sûre de 1546×423 au centre (x 507 à 2053, y 508 à 931).
// Usage : node banniere_yt.js sortie.jpg
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const sortie = path.resolve(process.argv[2] || 'banniere-youtube.jpg'), RAC = path.join(__dirname, '..');
const ordre = ['restaurateur', 'garagiste', 'paysagiste', 'photographe', 'coiffeur', 'macon', 'boulanger', 'toiletteur', 'cuisiniste', 'traiteur', 'peintre', 'menuisier'];
const dirs = fs.readdirSync(RAC), vig = ordre.map((m) => { const d = dirs.find((x) => /^ep\d+/.test(x) && x.includes(m)); if (!d) throw new Error('vignette absente : ' + m); return 'data:image/jpeg;base64,' + fs.readFileSync(path.join(RAC, d, d + '-vignette.jpg')).toString('base64'); });
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--allow-file-access-from-files'] }), pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', (e) => console.error('ERR', e.message));
  await pg.goto('file://' + path.join(__dirname, 'bd.html') + '?ep=ep15-couvreur'); await pg.evaluate('window.ready');
  const data = await pg.evaluate(async (vig) => {
    const W = 2560, H = 1440, INK = '#0E0D0B', c = E.canvas(W, H), g = c.getContext('2d');
    g.fillStyle = INK; g.fillRect(0, 0, W, H);
    const im = await Promise.all(vig.map((s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s; })));
    const cases = []; for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) cases.push([14 + k * 508, r ? 966 : 14, 494, 460]);
    cases.push([14, 488, 446, 464], [2100, 488, 446, 464]);
    cases.forEach(([x, y, w, h], i) => { const sw = 780, sh = sw * h / w; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(im[i], 150, 1515 - sh, sw, sh, x, y, w, h); g.restore(); });
    // case centrale
    const X = 474, Y = 488, CW = 1612, CH = 464; g.save(); g.beginPath(); g.rect(X, Y, CW, CH); g.clip();
    g.drawImage(flatBG(CW, CH, '#2B4A86', '#16264A', '#0A1228', '#3F68AE'), X, Y);
    const gl = g.createRadialGradient(1800, 730, 40, 1800, 730, 460); gl.addColorStop(0, 'rgba(244,207,87,1)'); gl.addColorStop(.55, 'rgba(233,185,73,.75)'); gl.addColorStop(1, 'rgba(233,185,73,0)'); g.fillStyle = gl; g.fillRect(X, Y, CW, CH);
    BDK.burstLines(g, 1800, 740, 230, 900, 40, 0.2, { color: '#FFFFFF', alpha: 0.22 });
    const spr = await E.blurredSprite(() => Gaspard({ x: 540, y: 1700, s: 1.3, lean: 0, shadow: false, tail: 22, head: { turn: 0, rot: 3 }, face: { mouth: 'grin', mouthOpen: 0.7, lidL: 0.06, lidR: 0.06, px: 0, py: -0.1, browL: { dy: -14, rot: -6 }, browR: { dy: -14, rot: 6 } }, armL: { sh: 28, el: -110, hand: 'fist', front: true }, armR: { sh: 28, el: -110, hand: 'thumb', front: true }, legs: {} }), 0, 1, 0, Gaspard.defs);
    const d = spr.getContext('2d').getImageData(0, 0, spr.width, spr.height).data; let top = 0; o: for (let y = 0; y < spr.height; y++) for (let x = 0; x < spr.width; x += 2) if (d[(y * spr.width + x) * 4 + 3] > 40) { top = y; break o; }
    const k = 0.62 * 1080 / spr.width; g.drawImage(spr, 1800 - spr.width * k / 2, 522 - top * k, spr.width * k, spr.height * k); g.restore();
    // accroche
    g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const cx = 1050;
    const mot = (t, y, fs, or) => { g.save(); g.translate(cx, y); g.rotate(-0.02); g.font = `${fs}px Bangers`; g.lineWidth = 26; g.strokeStyle = INK; g.fillStyle = INK; g.fillText(t, 8, 11); g.strokeText(t, 0, 0); if (or) { const f = g.createLinearGradient(0, -fs * .8, 0, 8); f.addColorStop(0, '#FFF3C4'); f.addColorStop(.55, '#F4CF57'); f.addColorStop(1, '#C9A961'); g.fillStyle = f; } else g.fillStyle = '#fff'; g.fillText(t, 0, 0); g.restore(); };
    mot('Un site qui te ramène', 644, 108); mot('DES CLIENTS', 802, 174, true);
    g.font = `800 42px ${BDK.TITLE}`; const tx = 'Agence web à Paris  ·  aurea-media.fr', bw = g.measureText(tx).width + 70; g.save(); g.translate(cx, 868); g.rotate(-0.02);
    g.fillStyle = INK; ST.rr(g, -bw / 2 + 6, -36 + 8, bw, 72, 20); g.fill(); g.fillStyle = '#fff'; ST.rr(g, -bw / 2, -36, bw, 72, 20); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(tx, 0, 3); g.restore();
    return c.toDataURL('image/jpeg', 0.92);
  }, vig);
  fs.writeFileSync(sortie, Buffer.from(data.split(',')[1], 'base64')); await b.close(); console.log(sortie);
})();
