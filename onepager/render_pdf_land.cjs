const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 860 }, deviceScaleFactor: 2 });
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(500);
  console.log(JSON.stringify(await p.evaluate(() => { const pg = document.querySelector('.page'), r = document.querySelector('.rcol'), h = document.querySelector('.hero');
    return { page: pg.scrollHeight, client: pg.clientHeight, rcol: r.scrollHeight, rcolC: r.clientHeight, hero: h.scrollHeight, heroC: h.clientHeight }; })));
  await p.locator('.page').screenshot({ path: process.argv[3] });
  await p.emulateMedia({ media: 'print' });
  await p.pdf({ path: process.argv[4], width: '297mm', height: '210mm', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  await b.close();
})();
