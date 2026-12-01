// Capture des pages de l'épisode 4 dans un vrai navigateur, en émulation iPhone 13 (390 × 664 points, densité 3) : node capturer.js
// Écrit captures/*.webp et captures/positions.json (positions des éléments utiles, en points CSS).
const { chromium, devices } = require('playwright'); const fs = require('fs'), path = require('path');
const ICI = __dirname, OUT = path.join(ICI, 'captures');
const types = { '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  await ctx.route('http://site.local/**', r => { const f = path.join(ICI, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, contentType: types[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(), pos = {};
  const boite = async s => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }; }, s);
  const page = async (url) => { await p.goto('http://site.local/' + url); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {})))); await p.waitForTimeout(300); };
  const q = encodeURIComponent('gaspard btp clamart'), qr = encodeURIComponent('rénov express clamart');
  for (const [nom, url] of [['fiche-gaspard', `google.html?mode=fiche&qui=gaspard&q=${q}`], ['fiche-renov', `google.html?mode=fiche&qui=renov&q=${qr}`], ['fiche-gaspard80', `google.html?mode=fiche&qui=gaspard80&q=${q}`]]) {
    await page(url); await p.screenshot({ path: `${OUT}/${nom}.png`, fullPage: true });
    pos[nom] = { hauteur: await p.evaluate(() => document.documentElement.scrollHeight), note: await boite('.kp .note'), avis: await boite('#bloc-avis'), donner: await boite('#donner'), appel: await boite('.ronds .pr') };
  }
  for (const n of [0, 1, 2, 3, 4, 5]) { await page(`google.html?mode=avis&qui=gaspard&q=${q}&etoiles=${n}`); await p.screenshot({ path: `${OUT}/avis-${n}.png` }); }
  pos.avis = { etoiles: [1, 2, 3, 4, 5].map(() => null) };
  for (const i of [1, 2, 3, 4, 5]) pos.avis.etoiles[i - 1] = await boite('#e' + i);
  await page(`google.html?mode=avis&qui=gaspard&q=${q}&etoiles=5&texte=${encodeURIComponent('Notre nouvelle cuisine est magnifique. Travail soigné, délais tenus. Merci Gaspard !')}`); await p.screenshot({ path: `${OUT}/avis-texte.png` });
  for (const e of [1, 2]) { await page(`messages.html?etape=${e}`); await p.screenshot({ path: `${OUT}/messages-${e}.png` }); }
  pos.messages = { lien: await boite('#lien') };
  await page(`google.html?mode=local&ordre=gaspard&q=${encodeURIComponent('plombier clamart')}`); await p.screenshot({ path: `${OUT}/google-local-gaspard.png`, fullPage: true });
  pos.localG = { gaspard: await boite('#gaspard'), appel: await boite('#gaspard-appel') };
  await page(`google.html?mode=local&q=${encodeURIComponent('plombier clamart')}`); await p.screenshot({ path: `${OUT}/google-local.png`, fullPage: true });
  fs.writeFileSync(`${OUT}/positions.json`, JSON.stringify(pos, null, 1));
  await b.close(); console.log(JSON.stringify(pos));
  require('child_process').execSync(`python3 -c "import glob,os;from PIL import Image\nfor f in glob.glob('${OUT}/*.png'): Image.open(f).save(f[:-4]+'.webp',quality=92,method=5); os.remove(f)"`);
})();
