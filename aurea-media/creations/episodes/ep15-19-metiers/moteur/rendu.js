// Rendu de la planche BD animée (remplace rv.py, version Node + Playwright local).
//
// Images fixes :  node rendu.js stills 2.6,7.0,14.9 /chemin/prefixe
// Film complet :  node rendu.js film /chemin/sortie.mp4 [t0 t1] [--workers 4] [--crf 19] [--audio audio/son_bd.wav]
//
// Chaque worker rend une plage contiguë dans son propre onglet, encode un morceau,
// puis les morceaux sont concaténés et mixés avec le son final (audio/son_bd.wav, fabriqué par son/mix.py).
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const ICI = __dirname;
const EPD = path.join(ICI, '..', process.env.EP);
const PROPRE = fs.existsSync(path.join(EPD, 'page.html'));   // épisode avec sa propre page (ep48) : page.html et tl.json dans son dossier
const PAGE = PROPRE ? 'file://' + path.join(EPD, 'page.html') : 'file://' + path.join(ICI, 'bd.html') + '?ep=' + process.env.EP;
const FPS = 30;
// durée du film : fin du final (TL.END, calculée dans bd_panels.js à partir de timing.js)
const DUREE = (() => { if (!PROPRE) require('child_process').execFileSync('node', [path.join(__dirname, 'dump_tl.js')]); return +JSON.parse(fs.readFileSync(path.join(EPD, 'tl.json'), 'utf8')).END.toFixed(3); })();   // = TL.END (tl.js)

function args() {
  const a = process.argv.slice(2), o = { pos: [] };
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--workers') o.workers = +a[++i];
    else if (a[i] === '--audio') o.audio = a[++i];
    else if (a[i] === '--page') o.page = a[++i];
    else if (a[i] === '--crf') o.crf = a[++i];
    else o.pos.push(a[i]);
  }
  return o;
}

async function ouvrir(browser, page) {
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', (e) => console.error('ERREUR page :', e.message));
  pg.on('console', (m) => { if (m.type() === 'error') console.error('console :', m.text()); });
  await pg.goto(page || PAGE);
  await pg.evaluate('window.ready');
  return pg;
}

const jpeg = (d) => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');

async function plage(browser, t0, n, sortie, num, page, crf) {
  const pg = await ouvrir(browser, page);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf || 19), '-pix_fmt', 'yuv420p', '-r', String(FPS), sortie], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fin = new Promise((ok, ko) => ff.on('close', (c) => (c === 0 ? ok() : ko(new Error('ffmpeg ' + c)))));
  const st = Date.now();
  for (let i = 0; i < n; i++) {
    const t = +(t0 + i / FPS).toFixed(5);
    const d = await pg.evaluate((x) => window.renderFrame(x), t);
    if (!ff.stdin.write(jpeg(d))) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 60 === 0) console.log(`w${num} ${i}/${n} (${((Date.now() - st) / 1000).toFixed(0)} s)`);
  }
  ff.stdin.end();
  await fin;
  await pg.close();
}

(async () => {
  const o = args();
  const mode = o.pos[0];
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-web-security', '--allow-file-access-from-files'] });
  try {
    if (mode === 'stills') {
      const ts = o.pos[1].split(',').map(Number), prefixe = o.pos[2];
      const pg = await ouvrir(browser, o.page);
      for (const t of ts) {
        const d = await pg.evaluate((x) => window.renderFrame(x), t);
        fs.writeFileSync(`${prefixe}_${t.toFixed(2)}.jpg`, jpeg(d));
      }
      console.log(`${ts.length} images -> ${prefixe}_*.jpg`);
    } else if (mode === 'film') {
      const sortie = path.resolve(o.pos[1]);
      const t0 = o.pos[2] != null ? +o.pos[2] : 0, t1 = o.pos[3] != null ? +o.pos[3] : DUREE;
      const N = Math.round((t1 - t0) * FPS), W = o.workers || 4;
      const tmp = fs.mkdtempSync(path.join(path.dirname(sortie), '.rendu-'));
      const parts = [];
      const taille = Math.ceil(N / W);
      for (let w = 0; w < W; w++) {
        const a = w * taille, n = Math.min(taille, N - a);
        if (n > 0) parts.push({ a, n, f: path.join(tmp, `p${w}.mp4`), w });
      }
      const st = Date.now();
      await Promise.all(parts.map((p) => plage(browser, t0 + p.a / FPS, p.n, p.f, p.w, o.page, o.crf)));
      fs.writeFileSync(path.join(tmp, 'liste.txt'), parts.map((p) => `file '${p.f}'`).join('\n') + '\n');
      const video = path.join(tmp, 'video.mp4');
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'liste.txt'), '-c', 'copy', video]);
      const audio = o.audio ? path.resolve(o.audio) : path.join(EPD, 'audio', 'son_bd.wav');
      if (fs.existsSync(audio) && t0 === 0) {
        execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', video, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
          '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', sortie]);
      } else {
        fs.copyFileSync(video, sortie);
      }
      fs.rmSync(tmp, { recursive: true, force: true });
      console.log(`${N} images en ${((Date.now() - st) / 1000).toFixed(0)} s -> ${sortie}`);
    } else {
      console.log('usage : node rendu.js stills t1,t2 prefixe | node rendu.js film sortie.mp4 [t0 t1] [--workers N]');
    }
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
