// Image 1200×900 pour la fiche Google, tirée de la miniature. Usage : node image_google.js ep17-peintre PEINTRE sortie.jpg
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const [EP, MOT, S] = process.argv.slice(2), AVANT = process.env.AVANT || 'Un site de';
const v = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, '..', EP, EP + '-vignette.jpg')).toString('base64');
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--allow-file-access-from-files'] }), pg = await b.newPage(); pg.on('pageerror', (e) => console.error('ERR', e.message));
  await pg.goto('file://' + path.join(__dirname, 'bd.html') + '?ep=' + EP); await pg.evaluate('window.ready');
  const d = await pg.evaluate(async ([v, MOT, AVANT]) => {
    const W = 1200, H = 900, INK = '#0E0D0B', c = E.canvas(W, H), g = c.getContext('2d'), im = new Image(); await new Promise((r) => { im.onload = r; im.src = v; });
    g.drawImage(flatBG(W, H, '#2B4A86', '#16264A', '#0A1228', '#3F68AE'), 0, 0);
    // case de droite : la scène de la miniature, sans ses textes
    g.save(); g.beginPath(); g.moveTo(690, 0); g.lineTo(1200, 0); g.lineTo(1200, 900); g.lineTo(610, 900); g.closePath(); g.save(); g.clip(); const sh = 780, sw = sh * 590 / 900; g.drawImage(im, 500 - sw / 2, 1520 - sh, sw, sh, 610, 0, 590, 900); g.restore(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.restore();
    g.textAlign = 'center'; g.lineJoin = 'round'; const cx = 325;
    const t = (s, y, max, or, f0) => { let fs = f0; g.font = `${fs}px Bangers`; fs = Math.min(fs, fs * max / g.measureText(s).width); g.font = `${fs}px Bangers`; g.save(); g.translate(cx, y); g.rotate(-.03); g.lineWidth = 24; g.strokeStyle = INK; g.fillStyle = INK; g.fillText(s, 7, 10); g.strokeText(s, 0, 0); g.fillStyle = or ? '#F4CF57' : '#fff'; g.fillText(s, 0, 0); g.restore(); };
    t(AVANT, 270, 540, false, 110); t(MOT, 450, 560, true, 200); t('qui te ramène', 580, 540, false, 96); t('des clients', 690, 540, false, 96);
    g.font = `800 34px ${BDK.TITLE}`; const bw = g.measureText('Maquette gratuite').width + 60; g.fillStyle = '#fff'; ST.rr(g, cx - bw / 2, 750, bw, 64, 18); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.fillText('Maquette gratuite', cx, 794);
    return c.toDataURL('image/jpeg', .92);
  }, [v, MOT, AVANT]); fs.writeFileSync(S, Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
