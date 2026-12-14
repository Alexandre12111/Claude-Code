// Vignette du Reel pour la grille Instagram (1080×1920, l'essentiel dans le 3:4 central, y 240 à 1680).
// Usage : node couverture.js [sortie.jpg]     (par défaut : ep11-bd-vignette.jpg à côté de ce fichier)
// Réutilise la page bd.html : cases rendues par renderPanel, composants BDK (bulles, pastilles, onomatopées).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ICI = __dirname;
const sortie = path.resolve(process.argv[2] || path.join(ICI, 'ep11v2-bd-vignette.jpg'));

(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', (e) => console.error('ERR', e.message));
  await pg.goto('file://' + path.join(ICI, 'bd.html'));
  await pg.evaluate('window.ready');
  const data = await pg.evaluate(async () => {
    const W = 1080, H = 1920, OR = '#C9A961', OR_HI = '#F4CF57', INK = '#0E0D0B';
    const c = E.canvas(W, H), g = c.getContext('2d');
    // fond sombre et halo doré, comme le film
    g.fillStyle = INK; g.fillRect(0, 0, W, H);
    { const gg = g.createRadialGradient(780, 260, 40, 700, 500, 1300); gg.addColorStop(0, 'rgba(201,169,97,.30)'); gg.addColorStop(1, 'rgba(201,169,97,0)'); g.fillStyle = gg; g.fillRect(0, 0, W, H); }
    // surtitre
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = `600 34px ${BDK.MONO}`; g.letterSpacing = '7px'; g.fillStyle = OR_HI;
    g.fillText('GASPARD · ÉPISODE 11', W / 2, 318); g.letterSpacing = '0px';
    // titre, « plombier » en or
    g.font = `800 98px ${BDK.TITLE}`; g.fillStyle = '#FFFFFF';
    g.fillText('Si j\'ouvrais une', W / 2, 438);
    const a = '', m = 'plomberie', z = '…', wa = g.measureText(a).width, wm = g.measureText(m).width, wz = g.measureText(z).width;
    let x0 = W / 2 - (wa + wm + wz) / 2; g.textAlign = 'left';
    g.fillText(a, x0, 546); g.fillStyle = OR_HI; g.fillText(m, x0 + wa, 546); g.fillStyle = '#FFFFFF'; g.fillText(z, x0 + wa + wm, 546);
    // pastille « Voici la solution »
    g.save(); g.translate(W / 2, 640); g.rotate(-0.035);
    g.font = `800 50px ${BDK.TITLE}`; const tw = g.measureText('Fuite à 23 h : qui appeler ?').width + 76;
    g.fillStyle = INK; ST.rr(g, -tw / 2 + 7, -44 + 8, tw, 88, 18); g.fill();
    g.fillStyle = OR_HI; ST.rr(g, -tw / 2, -44, tw, 88, 18); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Fuite à 23 h : qui appeler ?', 0, 3);
    g.restore();
    // planche : papier crème et deux cases
    const PX = 40, PY = 720, PW = 1000, PH = 930;
    g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 50; g.shadowOffsetY = 18; g.fillStyle = BDK.PAPER; g.fillRect(PX, PY, PW, PH); g.restore();
    g.drawImage(A.paper, PX, PY, PW, PH);
    const cases = [
      { id: 'C1', t: TL.h23 + 0.5, x: 62, y: 742, w: 468, h: 886, cx: 0.50, cy: 0.55, s: 1.0 },
      { id: 'C2', t: TL.moi + 0.6, x: 550, y: 742, w: 468, h: 886, cx: 0.50, cy: 0.55, s: 1.0 },
    ];
    for (const K of cases) {
      const img = await renderPanel(K.id, K.t);
      // recadrage « remplir » autour d'un point d'intérêt, zoom K.s
      const r = Math.max(K.w / img.width, K.h / img.height) * K.s;
      const sw = K.w / r, sh = K.h / r;
      const sx = Math.min(img.width - sw, Math.max(0, img.width * K.cx - sw / 2)), sy = Math.min(img.height - sh, Math.max(0, img.height * K.cy - sh / 2));
      g.drawImage(img, sx, sy, sw, sh, K.x, K.y, K.w, K.h);
      BDK.frame(g, K.x, K.y, K.w, K.h, 7);
      K.map = (px, py) => ({ x: K.x + (px - sx) * r, y: K.y + (py - sy) * r });
    }
    // AVANT : le concurrent sans délais ni prix ; APRÈS : Ma Plomberie et ses prix
    BDK.pill(g, 296, 850, 'Fuite à 23 h', 99, 0, { fs: 40, dot: '#E0553D' });
    g.save(); g.beginPath(); g.rect(550, 742, 468, 886); g.clip();
    BDK.pill(g, 784, 850, 'Premier sur Google', 99, 0, { fs: 40, gold: true, icon: (cc, fs) => { cc.scale(fs / 46, fs / 46); ST.icon.check(cc, 0.95, 1, '#2E8B57'); } });
    g.restore();
    // étiquettes AVANT / APRÈS
    const etiquette = (txt, x, y, col, rot) => {
      g.save(); g.translate(x, y); g.rotate(rot); g.font = `800 60px ${BDK.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = g.measureText(txt).width + 70;
      g.fillStyle = INK; ST.rr(g, -w / 2 + 6, -46 + 8, w, 92, 22); g.fill();
      g.fillStyle = '#FFFFFF'; ST.rr(g, -w / 2, -46, w, 92, 22); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
      g.fillStyle = col; g.fillText(txt, 0, 4); g.restore();
    };
    etiquette('JULIE', 296, 1560, '#B44E7C', -0.04);
    etiquette('MOI !', 784, 1560, '#2E8B57', 0.04);
    // logo discret sous la planche (hors du recadrage de la grille)
    if (A.logo) { const lw = 300, lh = A.logo.height / A.logo.width * lw; g.globalAlpha = 0.9; g.drawImage(A.logo, W / 2 - lw / 2, 1730, lw, lh); g.globalAlpha = 1; }
    E.drawGrain(g, A.grain, 0, 0.04);
    return c.toDataURL('image/jpeg', 0.93);
  });
  fs.writeFileSync(sortie, Buffer.from(data.split(',')[1], 'base64'));
  await b.close();
  console.log('vignette ->', sortie);
})();
