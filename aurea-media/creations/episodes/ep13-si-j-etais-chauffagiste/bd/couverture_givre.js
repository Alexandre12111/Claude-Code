// Vignette du Reel (1080×1920, l'essentiel dans le 3:4 central, y 240 à 1680 pour la grille Instagram).
// Variante « miroir givré » du modèle « Gaspard au premier plan » : fond flouté, accroche en deux lignes, une case en carte inclinée, Gaspard qui la montre.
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

    // Modèle « miroir givré » (ép. 13) : Gaspard à gauche, téléphone à droite, palette froide, encart de la chaudière en panne.
    const ICE = '#BFE3FF', ICE2 = '#6FB6F0';
    // 1. fond : la cuisine glacée, floutée, avec un halo bleu à droite et des rayons
    const fond = await renderPanel(CFG.fond.id, T(CFG.fond.t));
    { const r = Math.max(W / fond.width, H / fond.height) * 1.15, sw = W / r, sh = H / r;
      g.save(); g.filter = 'blur(12px) brightness(.4) saturate(1.2) hue-rotate(-8deg)';
      g.drawImage(fond, (fond.width - sw) / 2, (fond.height - sh) / 2, sw, sh, -20, -20, W + 40, H + 40); g.restore(); }
    { const gg = g.createRadialGradient(760, 1120, 40, 760, 1120, 950); gg.addColorStop(0, 'rgba(120,190,255,.40)'); gg.addColorStop(1, 'rgba(120,190,255,0)'); g.fillStyle = gg; g.fillRect(0, 0, W, H); }
    g.save(); g.globalAlpha = 0.5; BDK.burstLines(g, 760, 1120, 280, 1300, 44, 0.3, { color: ICE, alpha: 0.4 }); g.restore();
    { const v = g.createLinearGradient(0, 0, 0, 700); v.addColorStop(0, 'rgba(6,12,24,.94)'); v.addColorStop(1, 'rgba(6,12,24,0)'); g.fillStyle = v; g.fillRect(0, 0, W, 700); }
    // givre sur les bords et flocons
    { const P = { w: W, h: H, k: 1, vb: [0, 0, W, H] }; drawFrost(g, 1.3, P, 0.5); }

    // 2. accroche : bandeau incliné « Chaudière en panne ? », puis le grand titre doré
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.save(); g.translate(W / 2, 300); g.rotate(-0.035);
    g.font = `800 70px ${BDK.TITLE}`; const bt = CFG.l1, bw = g.measureText(bt).width + 90;
    g.fillStyle = INK; g.fillRect(-bw / 2 + 10, -58 + 12, bw, 116);
    g.fillStyle = '#E8F5FF'; g.fillRect(-bw / 2, -58, bw, 116); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-bw / 2, -58, bw, 116);
    g.fillStyle = '#123A66'; g.fillText(bt, 0, 4); g.restore();
    g.save(); g.translate(W / 2, 520); g.rotate(0.03); g.textBaseline = 'alphabetic';
    g.font = `${CFG.fs2 || 168}px Bangers`; g.lineWidth = 26; g.strokeStyle = INK; g.fillStyle = INK; g.fillText(CFG.l2, 10, 14); g.strokeText(CFG.l2, 0, 0);
    { g.save(); g.shadowColor = 'rgba(244,207,87,.6)'; g.shadowBlur = 40; const fg = g.createLinearGradient(0, -150, 0, 10); fg.addColorStop(0, '#FFF3C4'); fg.addColorStop(0.55, OR_HI); fg.addColorStop(1, OR); g.fillStyle = fg; g.fillText(CFG.l2, 0, 0); g.restore(); }
    g.restore();
    // pastille glacée
    g.save(); g.translate(W / 2, 640); g.rotate(-0.03);
    g.font = `800 50px ${BDK.TITLE}`; const pt = CFG.pastille, pw = g.measureText(pt).width + 80;
    g.fillStyle = INK; ST.rr(g, -pw / 2 + 7, -42 + 8, pw, 84, 42); g.fill();
    const pg2 = g.createLinearGradient(0, -42, 0, 42); pg2.addColorStop(0, '#FFFFFF'); pg2.addColorStop(1, ICE); g.fillStyle = pg2; ST.rr(g, -pw / 2, -42, pw, 84, 42); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; g.fillText(pt, 0, 3); g.restore();

    // 3. le téléphone (CFG.carte) à droite, incliné dans l'autre sens
    const tel = await renderPanel(CFG.carte.id, T(CFG.carte.t));
    { const PWd = 520, PHd = 900, cx = 735, cy = 1190;
      const r = Math.max(PWd / tel.width, PHd / tel.height) * (CFG.carte.zoom || 1.08), sw = PWd / r, sh = PHd / r;
      const sx = Math.max(0, (tel.width - sw) / 2), sy = Math.max(0, (tel.height - sh) / 2);
      g.save(); g.translate(cx, cy); g.rotate(0.07);
      g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 60; g.shadowOffsetY = 26; g.fillStyle = BDK.PAPER; g.fillRect(-PWd / 2 - 14, -PHd / 2 - 14, PWd + 28, PHd + 28); g.restore();
      g.drawImage(tel, sx, sy, sw, sh, -PWd / 2, -PHd / 2, PWd, PHd);
      BDK.frame(g, -PWd / 2, -PHd / 2, PWd, PHd, 7);
      g.restore(); }
    BDK.sfx(g, CFG.sfx, 940, 760, 99, 0, { fs: CFG.sfxFs || 110, c1: '#FFF3C4', c2: OR_HI, rot: 0.14 });

    // 4. encart rond : la chaudière en erreur (case A1)
    { const a1 = await renderPanel('A1', 1.0), R = 165, cx = 860, cy = 1640;
      const P = PANELS.A1, f = a1.width / P.vb[2], bx = (PRISE.x - P.vb[0]) * f, by = (PRISE.y - P.vb[1]) * f + 40 * f, s = 330 * f;
      g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 40; g.fillStyle = BDK.PAPER; g.beginPath(); g.arc(cx, cy, R + 14, 0, 7); g.fill(); g.restore();
      g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.drawImage(a1, bx - s / 2, by - s / 2, s, s, cx - R, cy - R, 2 * R, 2 * R); g.restore();
      g.lineWidth = 8; g.strokeStyle = INK; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
      BDK.sfx(g, 'BRRR !', cx - 30, cy + 170, 99, 0, { fs: 78, c1: '#FFFFFF', c2: ICE2, rot: -0.1 }); }

    // 5. Gaspard au premier plan, à gauche, qui montre le téléphone
    const pose = { x: 215, y: 1860, s: 1.36, lean: 4, shadow: false, tail: 22,
      head: { turn: 0.22, rot: 5 },
      face: { mouth: 'grin', mouthOpen: 0.7, lidL: 0.06, lidR: 0.06, px: 0.15, py: 0, browL: { dy: -16, rot: -8 }, browR: { dy: -14, rot: 6 } },
      armR: { sh: 150, el: -12, hand: 'point', front: true },
      armL: { sh: 18, el: -8, hand: 'relax' },
      legs: {} };
    const spr = await E.blurredSprite(() => Gaspard(pose), 0, 1, 0, Gaspard.defs);
    { const halo = E.canvas(W, H), hg = halo.getContext('2d'); hg.filter = 'blur(14px)'; hg.drawImage(spr, 0, 0); hg.filter = 'none';
      hg.globalCompositeOperation = 'source-in'; hg.fillStyle = 'rgba(191,227,255,.9)'; hg.fillRect(0, 0, W, H);
      g.drawImage(halo, 0, 0); g.drawImage(halo, 0, 0); }
    g.drawImage(spr, 0, 0);

    // 6. logo discret en haut à droite de la zone basse
    if (A.logo) { const lw = 260, lh = A.logo.height / A.logo.width * lw; g.save(); g.globalAlpha = 0.95; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 20; g.drawImage(A.logo, W - lw - 50, 110, lw, lh); g.restore(); }
    E.drawGrain(g, A.grain, 0, 0.04);
    return c.toDataURL('image/jpeg', 0.93);
  }, CFG);
  fs.writeFileSync(sortie, Buffer.from(data.split(',')[1], 'base64'));
  await b.close();
  console.log('vignette ->', sortie);
})();
