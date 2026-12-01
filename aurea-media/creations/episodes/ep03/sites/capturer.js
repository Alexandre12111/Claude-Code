// Capture des pages dans un vrai navigateur, en émulation iPhone 13 (390 × 664 points, densité 3) : node capturer.js
// Écrit captures/*.png et captures/positions.json (positions des éléments utiles, en points CSS).
const { chromium, devices } = require('playwright'); const fs = require('fs'), path = require('path');
const ICI = __dirname, OUT = path.join(ICI, 'captures');
const types = { '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  await ctx.route('http://site.local/**', r => { const f = path.join(ICI, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, contentType: types[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(), pos = {};
  const boite = async s => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }; }, s);
  const page = async (url) => { await p.goto('http://site.local/' + url); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); };
  // ancien site (sans balise viewport : le navigateur réduit la page de 980 px à la largeur du téléphone)
  await page('vieux-site.html'); await p.screenshot({ path: `${OUT}/vieux.png`, fullPage: true });
  pos.vieux = { taille: await p.evaluate(() => [innerWidth, document.documentElement.scrollHeight * innerWidth / document.documentElement.scrollWidth]), tel: await boite('#pied .tel') };
  pos.vieux.echelle = await p.evaluate(() => innerWidth / document.documentElement.scrollWidth);
  // nouveau site : page entière sans la barre d'appel, puis chaque bloc séparément (pour la construction animée)
  await page('nouveau-site.html');
  await p.addStyleTag({ content: '.barre{display:none!important}' }); await p.screenshot({ path: `${OUT}/nouveau.png`, fullPage: true });
  pos.nouveau = { hauteur: await p.evaluate(() => document.documentElement.scrollHeight) };
  for (const bl of ['metier', 'photos', 'zone']) { pos.nouveau[bl] = await boite(`[data-bloc=${bl}]`); await p.locator(`[data-bloc=${bl}]`).screenshot({ path: `${OUT}/nouveau-${bl}.png` }); }
  await page('nouveau-site.html'); pos.nouveau.bouton = await boite('[data-bloc=bouton]');
  await p.locator('[data-bloc=bouton]').screenshot({ path: `${OUT}/nouveau-bouton.png`, omitBackground: true });
  // Google : recherche du nom, puis recherche d'urgence (pack local avec bouton Appeler)
  await page('google.html?mode=marque&q=gaspard%20r%C3%A9novation'); await p.screenshot({ path: `${OUT}/google-marque.png`, fullPage: true }); pos.marque = { lien: await boite('#lien-gaspard .titre') };
  await page('google.html?mode=local&q=plombier%20urgence%20clamart'); await p.screenshot({ path: `${OUT}/google-local.png`, fullPage: true });
  pos.local = { renov: await boite('#renov'), appel: await boite('#renov-appel'), gaspard: await boite('#gaspard') };
  // recherches d'urgence (haut d'écran seulement)
  const req = ["fuite d'eau urgent", 'plombier ouvert ce soir', 'chauffe-eau en panne', 'volet roulant bloqué', 'serrurier maintenant', 'dégât des eaux que faire'];
  for (const [i, q] of req.entries()) { await page('google.html?mode=local&q=' + encodeURIComponent(q)); await p.screenshot({ path: `${OUT}/urgence-${i}.png` }); }
  fs.writeFileSync(`${OUT}/positions.json`, JSON.stringify(pos, null, 1));
  await b.close(); console.log(JSON.stringify(pos));
  // conversion en WebP (fichiers plus légers, lus par scenes.js)
  require('child_process').execSync(`python3 -c "import glob,os;from PIL import Image\nfor f in glob.glob('${OUT}/*.png'): Image.open(f).save(f[:-4]+'.webp',quality=92,method=5); os.remove(f)"`);
})();
