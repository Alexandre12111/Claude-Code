// Aperçu : node apercu.js <dossier> t1 t2 ... (une image PNG par instant, demi-résolution)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ICI = __dirname, out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp' };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: .5 });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.route('https://cdn.jsdelivr.net/**', r => { const f = path.join(ICI, 'node_modules/three', new URL(r.request().url()).pathname.replace(/^\/npm\/three@[^/]+/, '')); r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f) }); });
  await p.route('http://episode.local/**', r => { const u = decodeURIComponent(new URL(r.request().url()).pathname); const f = u.startsWith('/mascotte-3d/') ? path.join(ICI, '../..', u) : path.join(ICI, u);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, contentType: types[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  await p.goto('http://episode.local/episode.html'); await p.waitForFunction(() => window.pret, null, { timeout: 90000 });
  console.log('durée', await p.evaluate(() => window.duree));
  for (const s of process.argv.slice(3)) { await p.evaluate(t => window.rendre(t), +s); await p.screenshot({ path: path.join(out, `t-${s}.png`) }); }
  await b.close();
})();
