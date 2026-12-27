// Capture des écrans des épisodes 15 à 47 dans un vrai navigateur (iPhone 13, 390 × 844 points, densité 3) : node capturer.js
// Écrit captures/*.png en 1080 × 2340 (deux fois l'écran du téléphone de la BD, pour des gros plans nets) et captures/positions.json (en pixels 540).
const { chromium, devices } = require('playwright'); const fs = require('fs'), path = require('path');
const ICI = __dirname, OUT = path.join(ICI, 'captures'), K = 540 / 390;
const types = { '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 } });
  await ctx.route('http://site.local/**', r => { const f = path.join(ICI, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, contentType: types[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(), pos = {}; p.on('pageerror', (e) => console.error('ERR', e.message));
  const boite = async s => p.evaluate(([s, K]) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x * K), y: Math.round(r.y * K), w: Math.round(r.width * K), h: Math.round(r.height * K) }; }, [s, K]);
  const page = async (url) => { await p.goto('http://site.local/' + url); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {})))); await p.waitForTimeout(250); };
  const M = { couvreur: ['p2', 'p2b', 'p3'], garagiste: ['p2', 'p3', 'p3b'], peintre: ['p2', 'p3', 'p3b', 'p3c'], paysagiste: ['p2', 'p3'], menuisier: ['p2', 'p3'],
    macon: ['p2', 'p2b', 'p2c', 'p3', 'p3b', 'p3c'], coiffeur: ['p2', 'p3', 'p3b'], restaurateur: ['p2', 'p3', 'p3b'], carreleur: ['p2', 'p2b', 'p3'], coach: ['p2', 'p3', 'p3b'], demenageur: ['p2', 'p3', 'p3b'], photographe: ['p2', 'p2b', 'p2c', 'p2d', 'p3', 'p3b'],
    vitrier: ['p2', 'p3', 'p3b', 'p3c'], estheticienne: ['p2', 'p3', 'p3b'], boulanger: ['p2', 'p3', 'p3b'], immobilier: ['p2a', 'p2', 'p3', 'p3b'], traiteur: ['p2', 'p3', 'p3b'], toiletteur: ['p2', 'p2b', 'p3', 'p3b'], cuisiniste: ['p2', 'p2b', 'p2c', 'p3', 'p3b', 'p3c'],
    ramoneur: ['p2', 'p3', 'p3b'], elagueur: ['p2', 'p3', 'p3b', 'p3c'], deratiseur: ['p2', 'p3', 'p3b'], storiste: ['p2', 'p3', 'p3b'], informaticien: ['p2', 'p3', 'p3b'], taxi: ['p2', 'p3', 'p3b'], depanneur: ['p2', 'p3', 'p3b'],
    facadier: ['p2', 'p2b', 'p3', 'p3b', 'p3c', 'p3d'], fleuriste: ['p2', 'p3', 'p3b'], plaquiste: ['p2', 'p2b', 'p2c', 'p3', 'p3b'], tatoueur: ['p2', 'p3', 'p3b'], autoecole: ['p2', 'p3', 'p3b'], pisciniste: ['p2', 'p3', 'p3b', 'p3c', 'p3d'], couturier: ['p2', 'p3', 'p3b'] };
  const Q = { macon: 'maçon', restaurateur: 'restaurant', coach: 'coach sportif', demenageur: 'déménageur', photographe: 'photographe de mariage', estheticienne: 'esthéticienne', immobilier: 'agent immobilier', elagueur: 'élagueur', deratiseur: 'dératiseur', storiste: 'réparation volet roulant', informaticien: 'dépannage informatique', depanneur: 'dépanneur machine à laver', facadier: 'façadier', autoecole: 'auto-école', couturier: 'retouche couture' };   // ce que la personne tape
  for (const m of (process.argv[2] ? process.argv[2].split(',') : Object.keys(M))) {
    fs.mkdirSync(`${OUT}/${m}`, { recursive: true }); pos[m] = {};
    const L = [['saisie', `google.html?m=${m}&mode=accueil`], ['saisie-sugg', `google.html?m=${m}&mode=accueil&sugg=1&q=${Q[m] || m}`], ['google-moi', `google.html?m=${m}&mode=local&q=${Q[m] || m}`],
      ['chat1', `chatgpt.html?m=${m}&etape=1`], ['chat2', `chatgpt.html?m=${m}&etape=2`], ['accueil', `metier.html?m=${m}&ecran=accueil`], ['appel', `telephone.html?m=${m}&ecran=appel`], ['vide', `telephone.html?m=${m}&ecran=vide`],
      ...M[m].map((e) => [e, `metier.html?m=${m}&ecran=${e}`])];
    for (const [nom, url] of L) {
      await page(url); await p.screenshot({ path: `${OUT}/${m}/${nom}-hd.png` });
      pos[m][nom] = await p.evaluate((K) => Object.fromEntries([...document.querySelectorAll('[id]')].map((e) => { const r = e.getBoundingClientRect(); return [e.id, [r.x, r.y, r.width, r.height].map((v) => Math.round(v * K))]; })), K);
    }
  }
  const pf = `${OUT}/positions.js`, old = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf, 'utf8').slice(12)) : {};
  fs.writeFileSync(pf, 'const POS =  ' + JSON.stringify(Object.assign(old, pos)));
  await b.close(); console.log('ok');
  require('child_process').execSync(`python3 -c "import glob,os;from PIL import Image\nfor f in glob.glob('${OUT}/*/*-hd.png'):\n  Image.open(f).convert('RGB').resize((1080,2340),Image.LANCZOS).save(f[:-7]+'.webp',quality=92); os.remove(f)"`);
})();
