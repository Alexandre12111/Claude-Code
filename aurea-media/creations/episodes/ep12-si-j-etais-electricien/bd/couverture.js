// Vignette du Reel (1080×1920, l'essentiel dans le 3:4 central, y 240 à 1680 pour la grille Instagram).
// Modèle « Gaspard au premier plan » : fond flouté, accroche en deux lignes, une case en carte inclinée, Gaspard qui la montre.
// Réglages dans couverture.json (cases, instants en expressions de TL, textes). Même fichier dans chaque épisode.
// Usage : node couverture.js [sortie.jpg]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ICI = __dirname;
const CFG = JSON.parse(fs.readFileSync(path.join(ICI, 'couverture.json'), 'utf8'));
const sortie = path.resolve(process.argv[2] || path.join(ICI, CFG.sortie));

(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', (e) => console.error('ERR', e.message));
  await pg.goto('file://' + path.join(ICI, 'bd.html'));
  await pg.evaluate('window.ready');
  const data = await pg.evaluate(async (CFG) => {
    const T = (expr) => Function('TL', 'return (' + expr + ')')(TL);
    const W = 1080, H = 1920, OR = '#C9A961', OR_HI = '#F4CF57', INK = '#0E0D0B';
    const c = E.canvas(W, H), g = c.getContext('2d');

    // 1. fond : une case de l'épisode (CFG.fond), floutée et assombrie, puis halo doré et rayons
    const fond = await renderPanel(CFG.fond.id, T(CFG.fond.t));
    { const r = Math.max(W / fond.width, H / fond.height) * 1.15, sw = W / r, sh = H / r;
      g.save(); g.filter = 'blur(10px) brightness(.42) saturate(1.1)';
      g.drawImage(fond, (fond.width - sw) / 2, (fond.height - sh) / 2, sw, sh, -20, -20, W + 40, H + 40); g.restore(); }
    { const gg = g.createRadialGradient(330, 1080, 40, 330, 1080, 900); gg.addColorStop(0, 'rgba(244,207,87,.38)'); gg.addColorStop(1, 'rgba(244,207,87,0)'); g.fillStyle = gg; g.fillRect(0, 0, W, H); }
    g.save(); g.globalAlpha = 0.5; BDK.burstLines(g, 330, 1080, 260, 1300, 44, 0.3, { color: OR, alpha: 0.45 }); g.restore();
    { const v = g.createLinearGradient(0, 0, 0, 640); v.addColorStop(0, 'rgba(10,10,10,.92)'); v.addColorStop(1, 'rgba(10,10,10,0)'); g.fillStyle = v; g.fillRect(0, 0, W, 640); }

    // 2. accroche en haut (dans la zone de la grille)
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    g.font = `800 92px ${BDK.TITLE}`; g.lineWidth = 16; g.strokeStyle = INK; g.strokeText(CFG.l1, W / 2, 395); g.fillStyle = '#FFFFFF'; g.fillText(CFG.l1, W / 2, 395);
    g.save(); g.translate(W / 2, 575); g.rotate(-0.04);
    g.font = `${CFG.fs2 || 168}px Bangers`; g.lineWidth = 26; g.strokeStyle = INK; g.fillStyle = INK; g.fillText(CFG.l2, 10, 14); g.strokeText(CFG.l2, 0, 0);
    { g.save(); g.shadowColor = 'rgba(244,207,87,.6)'; g.shadowBlur = 40; const fg = g.createLinearGradient(0, -150, 0, 10); fg.addColorStop(0, '#FFF3C4'); fg.addColorStop(0.55, OR_HI); fg.addColorStop(1, OR); g.fillStyle = fg; g.fillText(CFG.l2, 0, 0); g.restore(); }
    g.restore();
    // pastille « en 3 étapes »
    g.save(); g.translate(W / 2, 690); g.rotate(0.03);
    g.font = `800 52px ${BDK.TITLE}`; const pt = CFG.pastille, pw = g.measureText(pt).width + 80;
    g.fillStyle = INK; ST.rr(g, -pw / 2 + 7, -44 + 8, pw, 88, 44); g.fill();
    g.fillStyle = '#FFFFFF'; ST.rr(g, -pw / 2, -44, pw, 88, 44); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(pt, 0, 3); g.restore();

    // 3. la case mise en avant (CFG.carte), inclinée, à gauche
    const tel = await renderPanel(CFG.carte.id, T(CFG.carte.t));
    { const PWd = 500, PHd = 880, cx = 320, cy = 1190;
      const r = Math.max(PWd / tel.width, PHd / tel.height) * (CFG.carte.zoom || 1.08), sw = PWd / r, sh = PHd / r;
      const cxr = CFG.carte.cx ?? 0.5, cyr = CFG.carte.cy ?? 0.5;
      const sx = Math.min(tel.width - sw, Math.max(0, tel.width * cxr - sw / 2)), sy = Math.min(tel.height - sh, Math.max(0, tel.height * cyr - sh / 2));
      g.save(); g.translate(cx, cy); g.rotate(-0.07);
      g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 60; g.shadowOffsetY = 26; g.fillStyle = BDK.PAPER; g.fillRect(-PWd / 2 - 14, -PHd / 2 - 14, PWd + 28, PHd + 28); g.restore();
      g.drawImage(tel, sx, sy, sw, sh, -PWd / 2, -PHd / 2, PWd, PHd);
      BDK.frame(g, -PWd / 2, -PHd / 2, PWd, PHd, 7);
      g.restore(); }
    // « N°1 ! » qui éclate sur le téléphone
    BDK.sfx(g, CFG.sfx, 500, 860, 99, 0, { fs: CFG.sfxFs || 110, c1: '#FFF3C4', c2: OR_HI, rot: 0.14 });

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
  }, CFG);
  fs.writeFileSync(sortie, Buffer.from(data.split(',')[1], 'base64'));
  await b.close();
  console.log('vignette ->', sortie);
})();
