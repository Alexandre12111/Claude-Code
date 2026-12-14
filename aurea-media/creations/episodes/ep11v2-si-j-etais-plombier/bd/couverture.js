// Vignette du Reel (1080×1920, l'essentiel dans le 3:4 central, y 240 à 1680 pour la grille Instagram).
// Gaspard au premier plan montre le téléphone où « Ma Plomberie » sort premier sur Google.
// Usage : node couverture.js [sortie.jpg]     (par défaut : ep11v2-bd-vignette.jpg à côté de ce fichier)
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

    // 1. fond : la cuisine de nuit de Julie (case C1), floutée et assombrie, puis halo doré et rayons
    const fond = await renderPanel('C1', TL.h23 + 0.5);
    { const r = Math.max(W / fond.width, H / fond.height) * 1.15, sw = W / r, sh = H / r;
      g.save(); g.filter = 'blur(10px) brightness(.42) saturate(1.1)';
      g.drawImage(fond, (fond.width - sw) / 2, (fond.height - sh) / 2, sw, sh, -20, -20, W + 40, H + 40); g.restore(); }
    { const gg = g.createRadialGradient(330, 1080, 40, 330, 1080, 900); gg.addColorStop(0, 'rgba(244,207,87,.38)'); gg.addColorStop(1, 'rgba(244,207,87,0)'); g.fillStyle = gg; g.fillRect(0, 0, W, H); }
    g.save(); g.globalAlpha = 0.5; BDK.burstLines(g, 330, 1080, 260, 1300, 44, 0.3, { color: OR, alpha: 0.45 }); g.restore();
    { const v = g.createLinearGradient(0, 0, 0, 640); v.addColorStop(0, 'rgba(10,10,10,.92)'); v.addColorStop(1, 'rgba(10,10,10,0)'); g.fillStyle = v; g.fillRect(0, 0, W, 640); }

    // 2. accroche en haut (dans la zone de la grille)
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    g.font = `600 30px ${BDK.MONO}`; g.letterSpacing = '7px'; g.fillStyle = OR_HI; g.fillText('GASPARD · ÉPISODE 11', W / 2, 300); g.letterSpacing = '0px';
    g.font = `800 92px ${BDK.TITLE}`; g.lineWidth = 16; g.strokeStyle = INK; g.strokeText('Plombier :', W / 2, 395); g.fillStyle = '#FFFFFF'; g.fillText('Plombier :', W / 2, 395);
    g.save(); g.translate(W / 2, 575); g.rotate(-0.04);
    g.font = '168px Bangers'; g.lineWidth = 26; g.strokeStyle = INK; g.fillStyle = INK; g.fillText('N°1 SUR GOOGLE', 10, 14); g.strokeText('N°1 SUR GOOGLE', 0, 0);
    { g.save(); g.shadowColor = 'rgba(244,207,87,.6)'; g.shadowBlur = 40; const fg = g.createLinearGradient(0, -150, 0, 10); fg.addColorStop(0, '#FFF3C4'); fg.addColorStop(0.55, OR_HI); fg.addColorStop(1, OR); g.fillStyle = fg; g.fillText('N°1 SUR GOOGLE', 0, 0); g.restore(); }
    g.restore();
    // pastille « en 3 étapes »
    g.save(); g.translate(W / 2, 690); g.rotate(0.03);
    g.font = `800 52px ${BDK.TITLE}`; const pt = 'en 3 étapes 👇'.replace(' 👇', ''), pw = g.measureText(pt).width + 80;
    g.fillStyle = INK; ST.rr(g, -pw / 2 + 7, -44 + 8, pw, 88, 44); g.fill();
    g.fillStyle = '#FFFFFF'; ST.rr(g, -pw / 2, -44, pw, 88, 44); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(pt, 0, 3); g.restore();

    // 3. le téléphone (case C2 au moment où la fiche brille), incliné, à gauche
    const tel = await renderPanel('C2', TL.moi + 0.6);
    { const PWd = 500, PHd = 880, cx = 320, cy = 1190;
      const r = Math.max(PWd / tel.width, PHd / tel.height) * 1.08, sw = PWd / r, sh = PHd / r;
      const sx = (tel.width - sw) / 2, sy = Math.max(0, tel.height * 0.5 - sh / 2);
      g.save(); g.translate(cx, cy); g.rotate(-0.07);
      g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 60; g.shadowOffsetY = 26; g.fillStyle = BDK.PAPER; g.fillRect(-PWd / 2 - 14, -PHd / 2 - 14, PWd + 28, PHd + 28); g.restore();
      g.drawImage(tel, sx, sy, sw, sh, -PWd / 2, -PHd / 2, PWd, PHd);
      BDK.frame(g, -PWd / 2, -PHd / 2, PWd, PHd, 7);
      g.restore(); }
    // « N°1 ! » qui éclate sur le téléphone
    BDK.sfx(g, 'N°1 !', 500, 860, 99, 0, { fs: 110, c1: '#FFF3C4', c2: OR_HI, rot: 0.14 });

    // 4. Gaspard au premier plan, à droite, qui montre le téléphone
    const pose = { x: 810, y: 2010, s: 1.62, lean: -4, shadow: false, tail: 22,
      head: { turn: -0.22, rot: -5 },
      face: { mouth: 'grin', mouthOpen: 0.7, lidL: 0.06, lidR: 0.06, px: -0.15, py: 0, browL: { dy: -14, rot: -6 }, browR: { dy: -16, rot: 8 } },
      armL: { sh: 150, el: -12, hand: 'point', front: true },
      armR: { sh: 18, el: -8, hand: 'relax' },
      legs: {} };
    const spr = await E.blurredSprite(() => Gaspard(pose), 0, 1, 0, Gaspard.defs);
    // liseré doré derrière Gaspard pour le détacher du fond
    { const halo = E.canvas(W, H), hg = halo.getContext('2d'); hg.filter = 'blur(14px)'; hg.drawImage(spr, 0, 0); hg.filter = 'none';
      hg.globalCompositeOperation = 'source-in'; hg.fillStyle = 'rgba(244,207,87,.85)'; hg.fillRect(0, 0, W, H);
      g.drawImage(halo, 0, 0); g.drawImage(halo, 0, 0); }
    g.drawImage(spr, 0, 0);

    // 5. bulle de Gaspard

    // 6. logo discret en bas (hors du recadrage de la grille)
    if (A.logo) { const lw = 280, lh = A.logo.height / A.logo.width * lw; g.save(); g.globalAlpha = 0.95; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 20; g.drawImage(A.logo, 60, 1780, lw, lh); g.restore(); }
    E.drawGrain(g, A.grain, 0, 0.04);
    return c.toDataURL('image/jpeg', 0.93);
  });
  fs.writeFileSync(sortie, Buffer.from(data.split(',')[1], 'base64'));
  await b.close();
  console.log('vignette ->', sortie);
})();
