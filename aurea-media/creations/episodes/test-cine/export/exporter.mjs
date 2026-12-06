// Lancer depuis /root/lemo-opuscar/core/render (copie de ce fichier) : node _export_aurea.mjs <dossier export> <dossier sortie>
import { openDemo, closeServer } from './page.mjs';
import fs from 'fs';
const [dir, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const { page, browser } = await openDemo(dir, { w: 400, h: 400 });
const E = await page.evaluate(() => window.EXPORT);
for (const [k, v] of Object.entries(E)) { fs.writeFileSync(`${out}/${k}.${k.startsWith('ecran') ? 'png' : 'glb'}`, Buffer.from(v, 'base64')); console.log(k, v.length); }
await browser.close(); process.exit(0);
