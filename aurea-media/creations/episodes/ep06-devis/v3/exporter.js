// Export de l'épisode 6 V3 (style de la référence) : rend episode.html image par image (30 i/s, 1080 x 1920), puis assemble avec ../son-v3.wav (voix et mixage inchangés).
// Usage : node exporter.js <dossier-images> [début fin]   ·   node exporter.js --apercu <dossier> t1 t2 ...   ·   node exporter.js --assembler <dossier>
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const fs = require('fs'), path = require('path');
const ICI = __dirname, RACINE = path.join(ICI, '../../..');   // creations/
const types = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const args = process.argv.slice(2), apercu = args[0] === '--apercu', assembler = args[0] === '--assembler';
const dossier = apercu || assembler ? args[1] : args[0];
const fps = 30;
function assemblage() {
  const run = c => execSync(`ffmpeg -y -loglevel error ${c}`, { cwd: ICI });
  const mes = execSync(`ffmpeg -hide_banner -i ../son-v3.wav -af ebur128 -f null - 2>&1`, { cwd: ICI }).toString();
  const I = parseFloat(mes.match(/I:\s+(-?[\d.]+) LUFS/g).pop().match(/-?[\d.]+/)[0]);
  const ln = `volume=${(-14.5 - I).toFixed(2)}dB,alimiter=limit=0.708:attack=3:release=60:level=disabled,aresample=48000:resampler=soxr`;
  run(`-framerate ${fps} -i ${dossier}/f%05d.jpg -i ../son-v3.wav -map 0:v -map 1:a -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow -tune animation -c:a aac -b:a 128k -af ${ln} -shortest -movflags +faststart ep06-v3-1080x1920.mp4`);
  run(`-ss 1.2 -i ep06-v3-1080x1920.mp4 -frames:v 1 -q:v 2 ep06-v3-couverture.jpg`);
  console.log('Export terminé');
}
(async () => {
  if (assembler) return assemblage();
  fs.mkdirSync(dossier, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERREUR', e.message));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('console', m.text()); });
  const NM = path.join(RACINE, 'episodes/ep04/node_modules/three');
  await p.route('https://cdn.jsdelivr.net/**', r => {
    const f = path.join(NM, new URL(r.request().url()).pathname.replace(/^\/npm\/three@[^/]+/, ''));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f) });
  });
  await p.route('http://episode.local/**', r => {
    const f = path.join(RACINE, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: types[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await p.goto('http://episode.local/episodes/ep06-devis/v3/episode.html');
  await p.waitForFunction(() => window.pret, null, { timeout: 120000 });
  if (apercu) {
    fs.mkdirSync(dossier, { recursive: true }); fs.writeFileSync(dossier + '/T.json', JSON.stringify(await p.evaluate(() => Q)));
    for (const t of args.slice(2).map(Number)) { await p.evaluate(t => window.rendre(t), t); await p.screenshot({ path: `${dossier}/t_${t.toFixed(2)}.jpg`, type: 'jpeg', quality: 88 }); }
    await b.close(); return;
  }
  const total = Math.round(fps * await p.evaluate(() => window.duree));
  const debut = +(args[1] || 0), fin = args[2] ? +args[2] : total;
  for (let f = debut; f < Math.min(fin, total); f++) {
    await p.evaluate(t => window.rendre(t), f / fps);
    await p.screenshot({ path: `${dossier}/f${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 95 });
    if (f % 100 === 0) console.log(`image ${f} / ${total}`);
  }
  await b.close();
  if (!args[1] && !args[2]) assemblage();
})();
