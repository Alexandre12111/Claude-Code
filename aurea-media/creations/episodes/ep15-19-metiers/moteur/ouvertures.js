// ================== OUVERTURES · une petite scène propre à chaque métier (demande d'Alexandre, 27/12/2026) ==================
// Remplace l'ancienne accroche « TOI / MOI » à compteurs : un vrai lieu, des clients qui bougent dès la première image,
// une histoire en trois temps calée sur la voix : le contraste (metier), l'hésitation (voici), la bascule (prendrais), le gag (clients).
// Deux ouvertures qui se suivent ne doivent jamais avoir le même décor ni la même mise en scène.
const OB = { v: TL.voici, p: TL.prendrais, c: TL.clients, fin: TL.tr0 };
const TROUPE = ['nadia', 'thomas', 'julie', 'paul', 'camille', 'karim', 'fatou', 'louis', 'ines', 'lucas', 'clara', 'samir', 'elodie', 'yanis', 'lea', 'antoine'];
const CLI = {}, CW = 460, CH = 760, CP = 10;   // vignettes de clients, 10 phases de marche, une fois pour toutes
// client en pied, (x, y) = pieds. o : k phase de marche (tours), dir ±1, bras 'marche' | 'haut' | 'joie' | 'bas', mine, rot
async function cli(g, kind, x, y, s, o = {}) {
  const ph = o.k == null ? -1 : ((Math.floor(o.k * CP) % CP) + CP) % CP, dir = o.dir ?? 1, bras = o.bras || 'marche', mine = o.mine || 'smile', cle = [kind, ph, dir, bras, mine].join();
  if (!CLI[cle]) {
    const a = ph < 0 ? 0 : ph / CP * Math.PI * 2, S = Math.sin(a), on = ph < 0 ? 0 : 1;
    const B = { marche: [{ sh: 12 - 26 * S * on, el: -16 }, { sh: 12 + 26 * S * on, el: -16 }], haut: [{ sh: 152, el: 14 }, { sh: 152, el: 14 }], joie: [{ sh: 138 + 12 * S, el: -20 }, { sh: 138 - 12 * S, el: -20 }], bas: [{ sh: 10, el: -8 }, { sh: 10, el: -8 }] }[bras];
    const p = { x: CW / 2, y: CH - 24, s: 1, shadow: false, lean: 4 * dir * on, bob: -9 * Math.abs(Math.cos(a)) * on, head: { turn: 0.55 * dir, rot: 2 * S * on },
      face: { mouth: mine, mouthOpen: 0.7, px: 0.8 * dir, py: 0, lidL: 0.06, lidR: 0.06, browL: { dy: -5, rot: mine === 'o' || mine === 'worried' ? -12 : 0 }, browR: { dy: -5, rot: mine === 'o' || mine === 'worried' ? -12 : 0 } },
      armL: Object.assign({ hand: bras === 'joie' || bras === 'haut' ? 'open' : 'relax' }, B[0]), armR: Object.assign({ hand: bras === 'joie' || bras === 'haut' ? 'open' : 'relax' }, B[1]),
      legL: on ? { hip: 24 * S, knee: -8 - 30 * Math.max(0, -Math.cos(a)) } : undefined, legR: on ? { hip: 24 * S, knee: -8 - 30 * Math.max(0, Math.cos(a)) } : undefined };
    CLI[cle] = await BDK.layer(Human(kind, p), [0, 0, CW, CH], CW, CH);
  }
  g.save(); g.translate(x, y); if (o.ombre !== false) { g.fillStyle = 'rgba(20,12,8,.25)'; g.beginPath(); g.ellipse(0, 2, 92 * s, 13 * s, 0, 0, 7); g.fill(); }
  g.translate(0, -(o.saut || 0)); g.rotate(o.rot || 0); g.scale(s, s); if (o.dos) o.dos(g); g.drawImage(CLI[cle], -CW / 2, -(CH - 24)); if (o.porte) o.porte(g); g.restore();
}
// plan caméra à l'intérieur de la scène
const plan = async (g, x, y, z, f) => { g.save(); g.translate(540, 1200); g.scale(z, z); g.translate(-x, -y); await f(); g.restore(); };
const decor = {}; const fixe = (cle, f, post) => { if (!decor[cle]) { const c = E.canvas(1080, 1920), g = c.getContext('2d'); f(g); if (post) post(g, 1080, 1920); decor[cle] = c; } return decor[cle]; };
const boite = (g, x, y, w, h, f, lw = 8, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); trait(g, f, lw); };
function enseigne(g, x, y, w, h, txt, fond, encre, fs) { boite(g, x - w / 2, y - h / 2, w, h, fond, 9, 16); g.fillStyle = encre; g.font = `${fs}px Bangers`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0 + x, y + 5); }
function toile(g, x, y, r, sx = 1) { g.save(); g.translate(x, y); g.scale(sx, 1); g.strokeStyle = 'rgba(235,240,255,.8)'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); } [.4, .7, .95].forEach((k) => { g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 6; g[i ? 'quadraticCurveTo' : 'moveTo'](...(i ? [Math.cos(a - .26) * r * k * .82, Math.sin(a - .26) * r * k * .82] : []), Math.cos(a) * r * k, Math.sin(a) * r * k); } g.stroke(); }); g.restore(); }
function nuage(g, x, y, t, t0, k = 1) { const u = (t - t0) / 0.55; if (u <= 0 || u >= 1) return; for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8, d = (50 + 130 * ease.out(u)) * k; g.globalAlpha = 0.85 * (1 - u); g.beginPath(); g.arc(x + Math.cos(a) * d * 1.3, y + Math.sin(a) * d * .45, (34 - 16 * u) * k, 0, 7); trait(g, '#EDE6D8', 4); } g.globalAlpha = 1; }
function toiO(t, x, y, s, o = {}) {   // toi : tu regardes partir tes clients
  const d = o.desarroi ?? 0, lid = Math.max(o.lid ?? 0.1, blinkAt(t, 0.9), blinkAt(t, 2.2));
  return { x, y, s, lean: o.lean ?? 0, bob: Math.sin(t * 2.4) * 2, head: { turn: o.turn ?? 0.4, rot: o.rot ?? -3 }, face: { mouth: d > 0.5 ? 'o' : 'worried', mouthOpen: 0.7, lidL: lid, lidR: lid, px: o.px ?? 0.8, py: o.py ?? 0, browL: { dy: -8, rot: -16 }, browR: { dy: -8, rot: -16 } },
    armL: Object.assign({ sh: 20, el: -14, hand: 'open' }, o.armL), armR: Object.assign({ sh: 20, el: -14, hand: 'open', front: true }, o.armR), shadow: true };
}
function moiO(t, x, y, s, o = {}) {
  const parle = t > 0.1 && t < VT.l00.f, lid = Math.max(0.06, blinkAt(t, 1.5), blinkAt(t, 2.9));
  return { x, y, s, lean: o.lean ?? 0, bob: Math.sin(t * 6) * 3, head: { turn: o.turn ?? -0.2, rot: o.rot ?? 2 }, face: { mouth: parle ? 'open' : 'smile', mouthOpen: 0.25 + 0.35 * Math.abs(Math.sin(t * 9)), lidL: lid, lidR: lid, px: o.px ?? -0.4, py: o.py ?? 0, browL: { dy: -8 }, browR: { dy: -9 } },
    armL: Object.assign({ sh: 24, el: -16, hand: 'open' }, o.armL), armR: Object.assign({ sh: 24, el: -16, hand: 'open', front: true }, o.armR), shadow: true };
}

const OUVERTURES = {
  // ---------------------------------------------------------------- menuisier : la même rue, deux boutiques
  async menuisier(g, t) {
    const SOL = 1560;
    const fond = fixe('menuisier', (c) => {
      const ciel = c.createLinearGradient(0, 0, 0, 1300); ciel.addColorStop(0, '#6FB3D9'); ciel.addColorStop(1, '#DDEFF2'); c.fillStyle = ciel; c.fillRect(0, 0, 1080, 1920);
      // ma boutique : grande, éclairée, vitrine pleine de meubles
      boite(c, 452, 560, 700, 1000, '#C9783A', 10); for (let y = 600; y < 1560; y += 58) { c.strokeStyle = 'rgba(80,36,8,.28)'; c.lineWidth = 4; c.beginPath(); c.moveTo(458, y); c.lineTo(1100, y); c.stroke(); }
      boite(c, 800, 900, 262, 420, '#FFE9A8', 9); boite(c, 812, 1096, 238, 16, '#8C4F1D', 5);
      c.save(); c.translate(868, 1094); [[-34], [34]].forEach(([a]) => boite(c, a - 6, -50, 12, 50, '#B0743C', 5)); boite(c, -44, -66, 88, 18, '#D9984E', 5); boite(c, 28, -150, 14, 90, '#B0743C', 5); boite(c, -2, -150, 44, 20, '#D9984E', 5); c.restore();
      boite(c, 948, 980, 84, 114, '#D9984E', 6); [1018, 1056].forEach((y) => { c.beginPath(); c.moveTo(948, y); c.lineTo(1032, y); c.stroke(); });
      boite(c, 520, 880, 250, 680, '#5E3210', 10); const lum = c.createLinearGradient(0, 900, 0, 1560); lum.addColorStop(0, '#FFF0B8'); lum.addColorStop(1, '#F2B24A'); boite(c, 538, 900, 214, 660, lum, 7);
      // la tienne : grise, fermée, poussiéreuse
      boite(c, -40, 640, 492, 920, '#7E8796', 10); for (let y = 690; y < 1560; y += 62) { c.strokeStyle = 'rgba(20,28,46,.25)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, y); c.lineTo(446, y); c.stroke(); }
      boite(c, 262, 930, 160, 380, '#39435A', 9); c.beginPath(); c.moveTo(342, 930); c.lineTo(342, 1310); c.moveTo(262, 1110); c.lineTo(422, 1110); c.lineWidth = 7; c.stroke(); toile(c, 268, 936, 120); toile(c, 416, 1116, 86, -1);
      boite(c, 40, 960, 186, 600, '#4A5468', 9); boite(c, 62, 1000, 142, 250, '#2B3448', 6);
      // trottoir et rue
      c.fillStyle = '#C9BFAE'; c.fillRect(0, SOL, 1080, 400); c.strokeStyle = INKC; c.lineWidth = 9; c.beginPath(); c.moveTo(0, SOL); c.lineTo(1080, SOL); c.stroke(); c.strokeStyle = 'rgba(80,66,48,.4)'; c.lineWidth = 5; for (let x = -200; x < 1300; x += 190) { c.beginPath(); c.moveTo(540 + (x - 540) * .9, SOL + 4); c.lineTo(540 + (x - 540) * 1.5, 1760); c.stroke(); }
      c.fillStyle = '#5B6070'; c.fillRect(0, 1760, 1080, 200); c.lineWidth = 9; c.strokeStyle = INKC; c.beginPath(); c.moveTo(0, 1760); c.lineTo(1080, 1760); c.stroke();
    }, (c, w, h) => bdDay(c, w, h, '#6A5A4A'));
    const z = 1 + 0.05 * ease.io(prog(t, 0, OB.v)) + 0.05 * ease.io(prog(t, OB.p - .1, OB.p + .3));
    await plan(g, 540 + 14 * ease.io(prog(t, OB.p, OB.c)), 1200, z, async () => {
      g.drawImage(fond, 0, 0);
      // store de ma boutique et ampoules
      g.beginPath(); g.moveTo(468, 800); g.lineTo(1100, 800); g.lineTo(1100, 878); for (let i = 0; i < 8; i++) { const x = 1100 - i * 79; g.quadraticCurveTo(x - 20, 918, x - 79, 878); } g.closePath(); trait(g, '#F4CF57', 8); for (let i = 0; i < 4; i++) { g.fillStyle = '#FFFDF6'; g.beginPath(); const x = 507 + i * 158; g.moveTo(x, 804); g.lineTo(x + 79, 804); g.lineTo(x + 79, 880); g.quadraticCurveTo(x + 40, 916, x, 880); g.fill(); }
      halo2(g, 645, 1200, 330, 0.5); enseigne(g, 780, 716, 560, 132, 'CHEZ MOI', '#1F7A4D', '#FFF6D0', 104); for (let i = 0; i < 9; i++) { const on = (i + Math.floor(t * 7)) % 3 === 0; g.beginPath(); g.arc(526 + i * 63.5, 640, 11, 0, 7); trait(g, on ? '#FFF6B0' : '#E2A52E', 5); }
      // ton enseigne : elle tient par un clou, puis elle tombe
      const ch = clamp((t - OB.p - .28) / .3), ang = 0.09 + 0.03 * Math.sin(t * 3.2) + 0.45 * prog(t, OB.p, OB.p + .28), py = lerp(790, 1520, ease.in(ch)); g.save(); g.translate(230, py); g.rotate(ch >= 1 ? 0.14 : ang * (1 - ch * .4)); enseigne(g, 0, 0, 350, 112, 'CHEZ TOI', '#9AA3B2', '#39435A', 86); g.restore();
      const recul = ch >= 1 ? 1 : 0;
      await human(g, 'toi', (x) => toiO(x, 158, 1610, 0.92, { turn: x < OB.p ? 0.55 : 0.75, desarroi: prog(x, OB.p, OB.p + .1), armR: { sh: lerp(118, 74, prog(x, OB.p, OB.p + .2)) + 14 * Math.sin(x * 11), el: -18 } }), t);
      // ceux qui ressortent de chez moi, un meuble à bout de bras
      const meuble = [(c) => { boite(c, -96, -690, 192, 24, '#D9984E', 7); [-80, 66].forEach((a) => boite(c, a, -790, 16, 100, '#B0743C', 6)); boite(c, -96, -800, 192, 20, '#D9984E', 6); }, (c) => { boite(c, -76, -860, 152, 210, '#C98A52', 7); [-800, -740].forEach((y) => { c.beginPath(); c.moveTo(-76, y); c.lineTo(76, y); c.stroke(); }); }, (c) => { boite(c, -58, -690, 116, 22, '#B0743C', 7); [-50, 36].forEach((a) => boite(c, a, -670, 14, 0.1, '#B0743C', 5)); boite(c, 40, -830, 18, 144, '#B0743C', 6); boite(c, -14, -830, 72, 26, '#D9984E', 6); }];
      for (let i = 0; i < 7; i++) { const u = (t + 0.75 - i * 0.62) / 1.35; if (u <= 0 || u >= 1) continue; await cli(g, TROUPE[(i * 3 + 2) % 16], lerp(650, 1240, u), 1584 + 40 * u, lerp(0.56, 0.68, Math.min(1, u * 3)), { k: u * 2.6 + i * .3, dir: 1, bras: 'haut', porte: meuble[i % 3] }); }
      await human(g, 'moi', (x) => moiO(x, 930, 1700, 0.86, { turn: -0.35, armL: { sh: 104 + 16 * Math.sin(x * 9), el: -26 }, armR: { sh: 40, el: -70 } }), t);
      // la file : ils passent devant chez toi sans s'arrêter ; à la fin, c'est la ruée
      const file = []; for (let i = 0; i < 16; i++) { const t0 = i < 9 ? -1.75 + i * .46 : OB.p + (i - 9) * .13, d = i < 9 ? 1.9 : 1.0; file.push([t0, d, i]); }
      for (const [t0, d, i] of file) { if (i === 6) continue; const u = (t - t0) / d; if (u <= 0 || u >= 1) continue; const x = lerp(-150, 652, Math.min(1, u * 1.18)), dedans = ease.io(clamp((u - .66) / .3)), y = 1812 + (i % 3) * 22 - dedans * (232 + (i % 3) * 22), s = 0.72 * (1 - .24 * dedans);
        if (u > .92) g.globalAlpha = (1 - u) / .08; await cli(g, TROUPE[i % 16], x, y, s, { k: u * (i < 9 ? 4.4 : 3.6) + i * .37, dir: 1, bras: i < 9 ? 'marche' : 'joie', mine: i < 9 ? 'smile' : 'open' }); g.globalAlpha = 1; }
      // celle qui hésitait devant ta porte : elle se retourne et file chez moi
      { const u = clamp((t - OB.p + .05) / .95), x = lerp(356, 648, u), dd = ease.io(clamp((u - .5) / .5)); if (u < 1) await cli(g, 'manon', x, 1690 - dd * 104, 0.76 * (1 - .24 * dd), u <= 0 ? { dir: t < OB.v ? -1 : t < OB.v + .35 ? 1 : (Math.floor((t - OB.v) * 3) % 2 ? -1 : 1), bras: 'bas', mine: 'worried' } : { k: u * 3.4, dir: 1, bras: 'joie', mine: 'open' }); }
      if (recul) nuage(g, 230, 1590, t, OB.p + .58, 1.1);
    });
  },

  // ---------------------------------------------------------------- maçon : la grue vient chercher tes clients
  async macon(g, t) {
    const SOL = 1610;
    const fond = fixe('macon', (c) => {
      const ciel = c.createLinearGradient(0, 0, 0, 1500); ciel.addColorStop(0, '#3E7FB8'); ciel.addColorStop(1, '#FBE3B8'); c.fillStyle = ciel; c.fillRect(0, 0, 1080, 1920); c.fillStyle = 'rgba(255,255,255,.75)'; [[180, 760, 1], [620, 690, .8]].forEach(([x, y, k]) => { [[0, 0, 46], [52, -20, 58], [112, 0, 44]].forEach(([a, b, r]) => { c.beginPath(); c.arc(x + a * k, y + b * k, r * k, 0, 7); c.fill(); }); });
      c.fillStyle = '#7F9A5E'; c.beginPath(); c.moveTo(0, 1500); c.quadraticCurveTo(300, 1400, 620, 1490); c.quadraticCurveTo(860, 1420, 1080, 1480); c.lineTo(1080, 1620); c.lineTo(0, 1620); c.fill();
      c.fillStyle = '#C9A06A'; c.fillRect(0, SOL, 1080, 400); c.lineWidth = 9; c.strokeStyle = INKC; c.beginPath(); c.moveTo(0, SOL); c.lineTo(1080, SOL); c.stroke(); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(96,60,24,.35)'; c.beginPath(); c.ellipse(hsh(i) * 1080, 1640 + hsh(i + 60) * 260, 16, 6, 0, 0, 7); c.fill(); }
      // ton chantier : trois rangs de briques, un piquet, des herbes
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) boite(c, 30 + k * 82 + (r % 2) * 40, SOL - 42 - r * 42, 78, 38, ['#A8512E', '#8E4022'][(r + k) % 2], 6);
      [[24, 60], [300, 44], [350, 30]].forEach(([x, h]) => { c.strokeStyle = '#4E7A34'; c.lineWidth = 7; [-14, 0, 14].forEach((d) => { c.beginPath(); c.moveTo(x, SOL); c.quadraticCurveTo(x, SOL - h * .6, x + d, SOL - h); c.stroke(); }); });
      // la grue : mât à droite
      c.strokeStyle = INKC; for (let y = 560; y < SOL; y += 84) { c.beginPath(); c.moveTo(1000, y); c.lineTo(1066, y + 84); c.moveTo(1066, y); c.lineTo(1000, y + 84); c.lineWidth = 15; c.strokeStyle = INKC; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#F4B92E'; c.stroke(); } boite(c, 990, 540, 20, SOL - 540, '#F4B92E', 6); boite(c, 1056, 540, 20, SOL - 540, '#F4B92E', 6);
    }, (c, w, h) => bdDay(c, w, h, '#8A6A3A'));
    // trajet du crochet : un premier chargement arrive, il repart, attrape tes clients, les dépose
    const P1 = OB.p - .12, xs = [[0, 640], [0.35, 742], [0.62, 742], [1.32, 236], [P1, 236], [P1 + .28, 260], [OB.c + .12, 748], [9, 748]], hs = [[0, 1290], [0.4, 1604], [0.62, 1500], [0.98, 1120], [1.42, 1604], [P1, 1604], [P1 + .32, 1240], [OB.c - .12, 1240], [OB.c + .2, 1604], [9, 1604]];
    const xc = SM(t, xs), yp = SM(t, hs), vx = (SM(t + .04, xs) - SM(t - .04, xs)) / .08, pend = clamp(-vx / 5200, -.2, .2) + .02 * Math.sin(t * 7);
    const z = 1.0 + .06 * ease.io(prog(t, OB.p - .1, OB.p + .35));
    await plan(g, 540, 1200, z, async () => {
      g.drawImage(fond, 0, 0);
      // mes maisons poussent étage par étage
      const maison = (x, w, h, mur, toit, t0) => { const u = ease.back(clamp((t - t0) / .34)); if (u <= 0) return; g.save(); g.translate(x, SOL); g.scale(1 + (1 - u) * .25, u); boite(g, -w / 2, -h, w, h, mur, 8); for (let y = -h + 26; y < -20; y += 34) { g.strokeStyle = 'rgba(80,40,20,.25)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-w / 2 + 6, y); g.lineTo(w / 2 - 6, y); g.stroke(); } g.beginPath(); g.moveTo(-w / 2 - 26, -h + 4); g.lineTo(0, -h - w * .46); g.lineTo(w / 2 + 26, -h + 4); g.closePath(); trait(g, toit, 8); [[-w * .26, -h * .72], [w * .26, -h * .72]].forEach(([a, b]) => { boite(g, a - 26, b, 52, 58, '#FFE9A8', 6); }); boite(g, -26, -92, 52, 92, '#7A4418', 6); g.restore(); };
      maison(905, 210, 330, '#E8C79A', '#B5452E', -1); maison(700, 200, 430, '#F2DDBC', '#8E3B2A', .28); maison(540, 176, 300, '#DDB083', '#C4573A', 1.12); maison(850, 190, 560, '#F6E6C8', '#A33E28', OB.v + .1);
      nuage(g, 700, SOL, t, .3, .9); nuage(g, 540, SOL, t, 1.14, .9); nuage(g, 850, SOL, t, OB.v + .12, .9);
      const pan = (x, txt, f, e, k, r) => { boite(g, x - 8, SOL - 250 * k, 16, 250 * k, '#8C5A2C', 6); g.save(); g.translate(x, SOL - 280 * k); g.rotate(r); enseigne(g, 0, 0, 300 * k, 104 * k, txt, f, e, 80 * k); g.restore(); };
      { const y = 960; boite(g, 40, y, 16, SOL - y, '#8C5A2C', 6); g.save(); g.translate(190, y + 10); g.rotate(-.05 + .01 * Math.sin(t * 3)); enseigne(g, 0, 0, 312, 104, 'CHEZ TOI', '#9AA3B2', '#39435A', 82); g.restore(); }
      { g.lineWidth = 6; g.strokeStyle = INKC; [690, 930].forEach((x) => { g.beginPath(); g.moveTo(x, 630); g.lineTo(x, 740); g.stroke(); }); enseigne(g, 810, 770, 350, 112, 'CHEZ MOI', '#1F7A4D', '#FFF6D0', 92); }
      // flèche, câble et palette
      boite(g, -20, 596, 1040, 34, '#F4B92E', 8); g.lineWidth = 6; g.strokeStyle = INKC; for (let x = 0; x < 1000; x += 68) { g.beginPath(); g.moveTo(x, 628); g.lineTo(x + 34, 598); g.lineTo(x + 68, 628); g.stroke(); } boite(g, xc - 44, 622, 88, 36, '#C4573A', 7, 8);
      const charge1 = t < .62, charge2 = t > P1 - .02, L = yp - 640 - 470; g.save(); g.translate(xc, 650); g.rotate(pend); const yb = yp - 650; g.lineWidth = 8; g.strokeStyle = INKC; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, yb - 500); g.stroke();
      boite(g, -20, yb - 516, 40, 34, '#F4B92E', 6, 8); if (charge1 || charge2) { g.lineWidth = 6; g.beginPath(); g.moveTo(0, yb - 480); g.lineTo(-196, yb - 14); g.moveTo(0, yb - 480); g.lineTo(196, yb - 14); g.stroke(); } else { g.lineWidth = 12; g.beginPath(); g.arc(0, yb - 452, 26, -1.2, 2.4); g.stroke(); }
      if (charge1 || charge2) { const q = charge1 ? [['karim', -112], ['camille', 0], ['paul', 112]] : [['julie', -118], ['louis', 0], ['nadia', 118]]; for (const [k, a] of q) await cli(g, k, a, yb - 22, .68, { dir: a < 0 ? 1 : -1, bras: 'joie', k: t * 2 + a, mine: 'open', ombre: false }); boite(g, -212, yb - 24, 424, 26, '#C98A52', 7); [-180, -8, 164].forEach((a) => boite(g, a, yb + 2, 20, 16, '#8C5A2C', 5)); }
      g.restore();
      // tes clients qui attendaient encore, sur leur palette
      if (!charge2) { for (const [k, a, d] of [['julie', -118, 1], ['louis', 0, 1], ['nadia', 118, 1]]) await cli(g, k, 236 + a, 1582, .68, { dir: d, bras: 'bas', mine: t > OB.v - .1 ? 'o' : 'worried' }); boite(g, 24, 1580, 424, 26, '#C98A52', 7); [56, 228, 400].forEach((a) => boite(g, a, 1606, 20, 16, '#8C5A2C', 5)); }
      await human(g, 'toi', (x) => { const q = prog(x, P1, P1 + .25); return toiO(x, 138, 1880, 0.84, { turn: .45, rot: lerp(3, -14, q), py: lerp(.2, -1, q), desarroi: q, lid: lerp(.45, .06, q), armR: { sh: lerp(24, 150, q) + 8 * q * Math.sin(x * 16), el: lerp(-84, -10, q) }, armL: { sh: lerp(20, 118, q), el: -20 } }); }, t);
      // déjà déposés chez moi : ils sautent de joie
      if (t > .62) for (const [k, x, y, i] of [['karim', 560, 1700, 0], ['camille', 670, 1730, 1], ['paul', 780, 1706, 2]]) { const u = ease.out(clamp((t - .62) / .4)); await cli(g, k, lerp(742 + (i - 1) * 112, x, u), lerp(1582, y, u), .7, { dir: -1, bras: 'joie', k: t * 1.6 + i * .3, mine: 'open', saut: 34 * Math.abs(Math.sin(t * 6 + i)) }); }
      await human(g, 'moi', (x) => moiO(x, 948, 1790, .9, { turn: -.45, px: -.8, py: -.4, armL: { sh: 124 + 10 * Math.sin(x * 8), el: -14, hand: 'point' }, armR: { sh: 38, el: -86, hand: 'fist' } }), t);
    });
  },

  // ---------------------------------------------------------------- coiffeur : ton dernier client s'enfuit avec sa cape
  async coiffeur(g, t) {
    const fond = fixe('coiffeur', (c) => {
      const mur = c.createLinearGradient(0, 500, 0, 1600); mur.addColorStop(0, '#E58DB2'); mur.addColorStop(1, '#F6C3D6'); c.fillStyle = mur; c.fillRect(0, 0, 1080, 1920); c.fillStyle = 'rgba(178,52,107,.16)'; for (let x = 0; x < 1080; x += 90) c.fillRect(x, 0, 44, 1600);
      // la baie vitrée : la rue, et chez toi en face
      boite(c, 60, 630, 960, 400, '#BFE0F0', 12); c.save(); c.beginPath(); c.rect(66, 636, 948, 388); c.clip(); c.translate(0, -40); boite(c, 40, 1010, 1000, 200, '#B9B0A2', 7); boite(c, 250, 690, 580, 340, '#6E7788', 8); boite(c, 292, 800, 300, 230, '#39435A', 8); boite(c, 640, 800, 140, 230, '#2B3448', 8); toile(c, 298, 806, 90); toile(c, 586, 806, 70, -1);
      boite(c, -10, 760, 230, 300, '#D9A77C', 7); boite(c, 860, 730, 230, 330, '#C9B48E', 7); c.restore();
      c.fillStyle = '#3A2A38'; c.fillRect(0, 1560, 1080, 400); for (let y = 0; y < 4; y++) for (let x = 0; x < 9; x++) if ((x + y) % 2) { c.fillStyle = '#F6E9EE'; c.fillRect(x * 130 - 40, 1566 + y * 92, 130, 92); } c.lineWidth = 9; c.strokeStyle = INKC; c.beginPath(); c.moveTo(0, 1562); c.lineTo(1080, 1562); c.stroke();
    }, (c, w, h) => bdDay(c, w, h, '#8A3A5E'));
    const herisse = (c, col, k = 1) => { c.save(); c.translate(0, -486); c.scale(k, k); c.beginPath(); for (let i = 0; i <= 22; i++) { const a = Math.PI * (.94 + 1.12 * i / 22), r = i % 2 ? 236 + 26 * hsh(i) : 142; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * 1.02); } c.quadraticCurveTo(74, -52, 0, -72); c.quadraticCurveTo(-74, -52, Math.cos(Math.PI * .94) * 142, 24); c.closePath(); trait(c, col, 9); c.restore(); };
    const brushD = (c, col) => { c.save(); c.translate(0, -486); c.beginPath(); c.moveTo(-126, -60); c.bezierCurveTo(-206, 30, -206, 130, -166, 214); c.quadraticCurveTo(-206, 224, -214, 196); c.quadraticCurveTo(-190, 262, -110, 236); c.lineTo(110, 236); c.quadraticCurveTo(190, 262, 214, 196); c.quadraticCurveTo(206, 224, 166, 214); c.bezierCurveTo(206, 130, 206, 30, 126, -60); c.closePath(); trait(c, col, 9); c.restore(); };
    const brush = (c, col, lt) => { c.save(); c.translate(0, -486); c.beginPath(); c.moveTo(-122, 34); c.bezierCurveTo(-160, -90, -120, -196, -20, -214); c.bezierCurveTo(-4, -248, 90, -246, 74, -204); c.bezierCurveTo(166, -176, 158, -60, 122, 34); c.bezierCurveTo(120, -30, 96, -66, 52, -92); c.bezierCurveTo(20, -52, -60, -34, -92, -44); c.bezierCurveTo(-110, -20, -118, 4, -122, 34); c.closePath(); trait(c, col, 9); c.strokeStyle = lt; c.lineWidth = 11; c.beginPath(); c.moveTo(-96, -76); c.bezierCurveTo(-88, -140, -30, -178, 30, -176); c.moveTo(-50, -72); c.bezierCurveTo(-20, -112, 20, -126, 52, -130); c.moveTo(92, -120); c.quadraticCurveTo(122, -80, 118, -36); c.stroke(); c.restore(); };
    const cape = (c, col) => { c.beginPath(); c.moveTo(-34, -366); c.quadraticCurveTo(-130, -330, -150, -150); c.quadraticCurveTo(0, -112, 150, -150); c.quadraticCurveTo(130, -330, 34, -366); c.closePath(); trait(c, col, 8); };
    const z = 1.0 + .07 * ease.io(prog(t, 0, OB.v)), fuite = OB.v - .02;
    await plan(g, 540, 1200, z, async () => {
      g.drawImage(fond, 0, 0);
      // en face, chez toi : un seul client… puis plus personne
      g.save(); g.beginPath(); g.rect(66, 636, 948, 388); g.clip(); g.translate(0, -40); enseigne(g, 540, 744, 330, 84, 'CHEZ TOI', '#9AA3B2', '#39435A', 68);
      const uf = clamp((t - fuite) / .75); const hum = await BDK.layer(Human('toi', toiO(t, 230, 740, 1, { turn: .1 + .4 * uf, desarroi: uf > 0 ? 1 : 0, py: .2, armL: { sh: 116 * uf + 20, el: -16 }, armR: { sh: 116 * uf + 20, el: -16 } })), [0, 0, 460, 760], 460, 760); g.drawImage(hum, 350, 826, 460 * .36, 760 * .36);
      if (uf < 1) await cli(g, 'thomas', lerp(520, 1040, ease.in(uf)), 1096, .37, { k: uf > 0 ? uf * 3.6 : null, dir: 1, bras: uf > 0 ? 'joie' : 'bas', mine: uf > 0 ? 'open' : 'worried', porte: (c) => { cape(c, '#E9EDF4'); herisse(c, '#A8642E', 1); } });
      g.restore(); g.lineWidth = 12; g.strokeStyle = '#FFFDF6'; 
      enseigne(g, 540, 1076, 470, 104, 'CHEZ MOI', '#B2346B', '#FFF3C4', 90); for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(330 + i * 60, 1022, 10, 0, 7); trait(g, (i + Math.floor(t * 7)) % 3 ? '#E2A52E' : '#FFF6B0', 5); }
      // trois clients au fauteuil : tignasse, POUF, brushing, l'un après l'autre
      const F = [['fatou', 190, '#17110E', '#5A4334', .55], ['lucas', 500, '#8E6238', '#D8A060', 1.2], ['clara', 812, '#6E2C15', '#C46A3E', OB.p + .02]];
      for (const [k, x, col, lt, tp] of F) {
        const fait = t > tp, b = Math.exp(-Math.max(0, t - tp) * 7) * (fait ? 1 : 0); boite(g, x - 118, 1390, 236, 250, '#4B2F58', 9, 30); boite(g, x - 14, 1620, 28, 80, '#C9CFDA', 7); boite(g, x - 74, 1700, 148, 22, '#C9CFDA', 7, 10);
        g.save(); g.translate(x, 1706); g.scale(1 + .1 * b, 1 - .1 * b); await cli(g, k, 0, 0, .84, { dir: fait ? (x < 400 ? 1 : -1) : 1, bras: 'bas', mine: fait ? 'open' : 'worried', ombre: false, dos: (c) => { if (fait && k !== 'lucas') brushD(c, col); }, porte: (c) => { cape(c, ['#2FA6A0', '#F4CF57', '#7A5BB0'][F.findIndex((f) => f[0] === k)]); if (fait) brush(c, col, lt); else herisse(c, col, 1 + .03 * Math.sin(t * 18)); } }); g.restore();
        boite(g, x - 150, 1512, 40, 140, '#5E3C70', 7, 14); boite(g, x + 110, 1512, 40, 140, '#5E3C70', 7, 14);
        if (fait) { FX.pluie(g, x, 1300, 190, t, tp, 8); const u = clamp((t - tp) / .35); if (u < 1) { g.globalAlpha = 1 - u; for (let i = 0; i < 10; i++) { const a = i * .63; g.beginPath(); g.arc(x + Math.cos(a) * (70 + 170 * u), 1270 + Math.sin(a) * (70 + 150 * u), 40 * (1 - u * .5), 0, 7); trait(g, '#FFFDF6', 5); } g.globalAlpha = 1; } }
      }
      // moi, je passe de fauteuil en fauteuil, ciseaux et sèche cheveux
      const xm = SM(t, [[0, 330], [.75, 345], [1.05, 655], [OB.v + .2, 655], [OB.p - .1, 965], [9, 965]]), mar = Math.abs(SM(t + .05, [[0, 330], [.75, 345], [1.05, 655], [OB.v + .2, 655], [OB.p - .1, 965], [9, 965]]) - xm) > 4;
      await human(g, 'moi', (x) => moiO(x, xm, 1822, .96, { turn: -.4, armL: { sh: 112 + 12 * Math.sin(x * 22), el: -24, hand: 'hold' }, armR: { sh: 60 + 10 * Math.sin(x * 14), el: -60 } }), t);
      { const m = Human.world('moi', moiO(t, xm, 1822, .96, {}), -210, -400), o = Math.abs(Math.sin(t * 22)) * .5 + .1; g.save(); g.translate(m.x + 10, m.y - 40); [-1, 1].forEach((s) => { g.save(); g.rotate(-1.2 + s * o); g.beginPath(); g.moveTo(-8, 0); g.lineTo(96, -5); g.lineTo(96, 5); g.closePath(); trait(g, '#DDE3EE', 6); g.beginPath(); g.arc(-26, s * 4, 20, 0, 7); g.lineWidth = 9; g.strokeStyle = '#B2346B'; g.stroke(); g.restore(); }); g.restore(); }
      // le fuyard déboule chez moi, cape au vent, et les autres suivent
      const E2 = [['thomas', OB.p + .1, '#A8642E'], ['nadia', OB.p + .34, '#17110E'], ['antoine', OB.p + .52, '#5A3A22'], ['julie', OB.p + .7, '#B87B3E'], ['samir', OB.p + .86, '#1C1512']];
      for (let i = E2.length - 1; i >= 0; i--) { const [k, t0, col] = E2[i], u = clamp((t - t0) / .42); if (u <= 0) continue; const x = lerp(-240, 640 - i * 165, ease.out(u)); await cli(g, k, x, 1900 + (i % 2) * 24, .98, { k: u < 1 ? u * 1.8 : t * 1.4 + i, dir: 1, bras: 'joie', mine: 'open', saut: u < 1 ? 60 * Math.sin(u * Math.PI) : 14 * Math.abs(Math.sin(t * 8 + i)), porte: (c) => { if (!i) cape(c, '#E9EDF4'); herisse(c, col, 1); } }); }
    });
  },
};
