// Capture des écrans de l'épisode 14 dans un vrai navigateur (iPhone 13, 390 × 844 points, densité 3) : node capturer.js
// Écrit captures/*.png en 1080 × 2340 (deux fois l'écran du téléphone de la BD, pour des gros plans nets) et captures/positions.json (en pixels 540).
const { chromium, devices } = require('playwright'); const fs = require('fs'), path = require('path');
const ICI = __dirname, OUT = path.join(ICI, 'captures'), K = 540 / 390;
const types = { '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 } });
  await ctx.route('http://site.local/**', r => { const f = path.join(ICI, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, contentType: types[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(), pos = {};
  const boite = async s => p.evaluate(([s, K]) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x * K), y: Math.round(r.y * K), w: Math.round(r.width * K), h: Math.round(r.height * K) }; }, [s, K]);
  const page = async (url) => { await p.goto('http://site.local/' + url); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {})))); await p.waitForTimeout(250); };
  const q = '&heure=23:05&q=serrurier';
  const L = [
    ['saisie', 'google.html?mode=accueil&heure=23:04', ['#q']],
    ['saisie-sugg', 'google.html?mode=accueil&sugg=1&heure=23:04&q=serrurier', ['#q']],
    ['google-moi', 'google.html?mode=local&ordre=moi' + q, ['#carte', '#pin-moi', '#moi', '#moi-appel', '#renov']],
    ['chat1', 'chatgpt.html?etape=1', ['#question']],
    ['chat2', 'chatgpt.html?etape=2', ['#question', '#fiche']],
    ['arrivee', 'serrurier.html?ecran=arrivee&heure=23:06', ['#carte', '#delai', '#trente', '#appel']],
    ['prix', 'serrurier.html?ecran=prix&heure=23:06', ['#liste', '#l1', '#appel']],
    ['accueil', 'serrurier.html?ecran=accueil&heure=10:00', ['#avis', '#appel']],
    ['appel', 'telephone.html?ecran=appel', ['#nom']],
    ['vide', 'telephone.html?ecran=vide', ['#z']]];
  for (const [nom, url, sel] of L) {
    await page(url); await p.screenshot({ path: `${OUT}/${nom}-hd.png` }); pos[nom] = {};
    for (const s of sel) pos[nom][s.slice(1)] = await boite(s);
  }
  fs.writeFileSync(`${OUT}/positions.json`, JSON.stringify(pos, null, 1));
  await b.close(); console.log(JSON.stringify(pos));
  require('child_process').execSync(`python3 -c "import glob,os;from PIL import Image\nfor f in glob.glob('${OUT}/*-hd.png'):\n  Image.open(f).convert('RGB').resize((1080,2340),Image.LANCZOS).save(f[:-7]+'.png'); os.remove(f)"`);
})();
