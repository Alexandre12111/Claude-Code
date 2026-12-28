const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'); const C = path.join(__dirname, '../../../../..'), D = __dirname;
(async () => {
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/castor.html' ? D + u : path.join(C, u); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html' }[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.error('ERR', e.message)); await p.goto(`http://localhost:${srv.address().port}/castor.html`); await p.waitForFunction('window.PRET', null, { timeout: 30000 });
  fs.mkdirSync(D + '/castor', { recursive: true }); const m = await p.evaluate('META()'); fs.writeFileSync(D + '/castor/meta.json', JSON.stringify(m)); console.log(m.length, 'maillages', m.reduce((s, x) => s + x.n, 0), 'sommets');
  for (let i = 840; i <= 981; i++) fs.writeFileSync(`${D}/castor/${i}.bin`, Buffer.from(await p.evaluate(`POS(${i / 30})`), 'base64')); console.log('images', fs.readdirSync(D + '/castor').length); fs.writeFileSync(`${D}/castor/999.bin`, Buffer.from(await p.evaluate('POS(999)'), 'base64')); await b.close(); srv.close();
})();
