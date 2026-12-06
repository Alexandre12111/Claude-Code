// Capture d'une page du dossier creations/ (sans serveur) : node style-cartoon/capturer.js <page relative à creations/> <sortie.png> [largeur hauteur] [expression JS à attendre]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const RACINE = path.join(__dirname, '..'), [page, sortie, L = 1080, H = 1920, attente = 'window.pret'] = process.argv.slice(2);
const types = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +L, height: +H } });
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
  p.on('pageerror', e => console.log('[erreur]', e.message));
  const NM = path.join(RACINE, 'episodes/ep04/node_modules/three');
  await p.route('https://cdn.jsdelivr.net/**', r => {
    const f = path.join(NM, new URL(r.request().url()).pathname.replace(/^\/npm\/three@[^/]+/, ''));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f) });
  });
  await p.route('http://local/**', r => {
    const f = path.join(RACINE, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: types[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await p.goto('http://local/' + page);
  await p.waitForFunction(attente, null, { timeout: 120000 });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: sortie });
  await b.close();
})();
