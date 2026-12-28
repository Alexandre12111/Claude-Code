// FAUX_DIR=<dossier> node inspire.e2e.js <adresse> <dossier WordPress> : comptes qui inspirent dans un vrai navigateur, avec faux.php, claude.php et une vidéo wp-content/video.webm
const { chromium, devices } = require('playwright'); const fs = require('fs'), [B, W] = process.argv.slice(2), F = W + '/wp-content/', J = process.env.FAUX_DIR;
let bad = 0; const ok = (t, x, d = '') => { if (!x) bad++; console.log(x ? 'OK  ' : 'KO  ', t, x ? '' : JSON.stringify(d)); };
const claude = (x) => fs.writeFileSync(J + '/claude.json', JSON.stringify({ lent: 30000, ...x })), faux = (x) => fs.writeFileSync(F + 'faux.json', JSON.stringify(x)), appels = () => { try { return fs.readFileSync(J + '/claude.jsonl', 'utf8').trim().split('\n').filter(Boolean).length; } catch (e) { return 0; } };
(async () => {
  const b = await chromium.launch(), errs = []; claude({ pirate: 1 }); faux({ pirate: 1, perime: 1 }); fs.rmSync(J + '/claude.jsonl', { force: true });
  const c = await b.newContext({ ...devices['iPhone 14 Pro'], defaultBrowserType: undefined, locale: 'fr-FR', timezoneId: 'Europe/Paris', permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  ok('rien sans connexion', (await Promise.all(['comptes', 'fichier?ext=ig1'].map((u) => c.request.get(`${B}/stats/api/${u}`)))).every((r) => r.status() === 401));
  await p.goto(`${B}/wp-login.php?redirect_to=${encodeURIComponent(B + '/stats/')}`); await p.fill('#user_login', 'test'); await p.fill('#user_pass', 'test-local'); await p.click('#wp-submit'); await p.waitForSelector('.hero-panel');
  ok('demande forgée refusée', (await c.request.post(B + '/stats/api/fiche', { data: { ext: 'ig1' } })).status() === 403);
  const toast = async (t) => { await p.waitForSelector(`.toast:has-text("${t}")`); }, compte = () => p.evaluate(async () => (await api('comptes')).list[0]), fiches = () => p.evaluate(async () => Object.keys((await api('comptes')).fiches).length);
  // ajout
  await p.click('[data-act=menu]'); await p.click('#nav [data-route=inspiration]'); await p.fill('#cn', 'compte.perso'); await p.click('#cf .primary'); await toast('professionnels'); ok('compte personnel : expliqué, le nom reste dans le champ', await p.inputValue('#cn') === 'compte.perso');
  await p.fill('#cn', 'https://www.instagram.com/tiny.shops/'); await p.press('#cn', 'Enter'); await p.waitForSelector('.chead'); ok('compte ajouté depuis son adresse', (await p.innerText('#title')) === '@tiny.shops');
  // clé payée à l'usage, facultative
  await p.click('.etapes [data-act=lien]'); await p.click('#modal-body summary'); await p.click('#modal-body [data-act=key]'); await p.fill('#kv', 'sk-ant-mauvaise-cle-0000'); await p.click('#kf .primary'); await toast('refusée'); ok('mauvaise clé : rien n\'est enregistré', !(await p.evaluate(async () => (await api('data')).keys.claude)));
  if (await p.locator('[data-act=cleia]').count()) { await p.click('[data-act=cleia]'); ok('clé reprise depuis Compta', true); } else { await p.fill('#kv', 'sk-ant-demonstration-0001'); await p.click('#kf .primary'); }
  await p.waitForSelector('[data-act=study]');
  // crédit épuisé, puis arrêt, puis reprise
  claude({ credit: 1 }); await p.click('[data-act=study]'); await p.click('[data-act=studygo]'); await toast('crédit'); await p.waitForSelector('.offer'); ok('crédit épuisé : arrêt immédiat', appels() <= 2 && await fiches() === 0, appels());
  claude({ pirate: 1 }); await p.click('[data-act=study]'); await p.click('[data-act=studygo]'); await p.waitForFunction(() => /Vidéo [3-9]/.test(document.querySelector('.run-h b')?.textContent || '')); await p.click('[data-act=runstop]'); await toast('Analyse arrêtée'); const n1 = await fiches(), a1 = appels();
  ok('arrêt : ce qui est fait est gardé', n1 >= 2 && n1 < 12 && new RegExp(`${12 - n1}\\svidéos à préparer`).test(await p.innerText('.etapes')), n1);
  let cut = 0; await p.route('**/api/fiche', async (r) => { if (cut++ === 1) { await r.fetch(); return r.abort(); } r.continue(); }); await p.reload(); await p.waitForSelector('[data-act=study]'); await p.click('[data-act=study]'); await p.click('[data-act=studygo]'); await p.waitForSelector('.prios', { timeout: 60000 });
  ok('reprise après rechargement et coupure : aucune vidéo payée deux fois', appels() - a1 === 12 - n1 + 1 && await fiches() === 12, [appels() - a1, n1]); await p.unroute('**/api/fiche');
  const x = await compte(); ok('adresse de vidéo expirée : relue toute seule', JSON.parse(fs.readFileSync(F + 'faux.json')).perime >= 3); ok('coût réel enregistré', x.cost > .3 && x.cost < 1.5, x.cost);
  const f = await p.evaluate(async () => (await api('comptes')).fiches); ok('vidéos sans fichier : couverture seule', Object.values(f).filter((y) => !y.full).length === 2);
  // texte piégé
  for (const v of ['conseils', 'tourner', 'compte', 'videos']) { await p.click(`.ctabs a[href$="v=${v}"]`); await p.waitForTimeout(150); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) ok('largeur ' + v, false); }
  await p.locator('.vrow[data-act=film]').first().click(); await p.waitForSelector('.fd'); ok('textes piégés affichés comme du texte', !(await p.evaluate(() => window.PIRATE)) && (await p.innerText('#modal-body')).includes('<img src=x'));
  // vidéo depuis l'appareil
  const sans = Object.entries(f).find(([, y]) => !y.full && !y.mine)[0]; await p.click('#modal-body .actions [data-act=close] >> nth=-1'); await p.click(`[data-act=film][data-e="${sans}"]`); await p.click('#modal-body summary'); await p.setInputFiles('#fv', F + 'video.webm'); await p.fill('#fs', 'Bonjour, voici ma boutique'); await p.click('#ff .primary'); await toast('Images prêtes');
  ok('fichier de l\'appareil : images prêtes', (await p.evaluate(async () => (await api('comptes')).images))[sans].full);
  await p.click('.ctabs a[href$="v=conseils"]'); await p.click('.view > details.more summary, #view > details.more summary'); await p.click('.offer [data-act=study]'); await p.click('[data-act=studygo]'); await toast('Comparaison prête'); ok('refaire avec la clé : la vidéo revue en entier', (await p.evaluate(async () => (await api('comptes')).fiches))[sans].full);
  ok('paroles transmises', fs.readFileSync(J + '/claude.jsonl', 'utf8').includes('voici ma boutique'));
  // copier, garder une idée
  await p.click('.ctabs a[href$="v=tourner"]'); await p.click('.scr .primary'); ok('tout copier', (await p.evaluate(() => navigator.clipboard.readText())).includes('Phrase') || (await p.evaluate(() => navigator.clipboard.readText())).includes('Accroche :'));
  await p.click('.scr [data-act=idea]'); ok('idée gardée', await p.evaluate(() => D.ideas.keep.includes('Le fleuriste que personne ne trouve'))); await p.click('.toast .undo');
  // la connexion reste vivante pendant une réponse lente
  claude({ lent: 5000000 }); const t = await p.evaluate(async (e) => { const t0 = performance.now(), r = await fetch(BASE + '/api/fiche', { method: 'POST', headers: { 'X-Aurea': '1' }, body: JSON.stringify({ ext: e, sheets: [await INSPIRE.cover(document.querySelector('.face').src)] }) }), g = r.body.getReader(); await g.read(); const a = performance.now() - t0; let d = 0; while (!(d = await g.read()).done); return [a, performance.now() - t0]; }, sans); ok('des signes de vie partent avant la réponse', t[0] < 2500 && t[1] > 5000, t); claude({});
  // retirer
  await p.click('[data-act=cdrop]'); ok('compte retiré de la liste', await p.locator('.crow').count() === 0); await p.click('.toast .undo'); await p.waitForSelector('.crow'); ok('annulé : il revient', true);
  await p.click('.crow'); await p.click('[data-act=cdrop]'); await p.waitForTimeout(7200); ok('retiré pour de bon, vos fiches restent', !(await compte()) && await fiches() === 6 && await p.locator('.crow').count() === 0, await fiches());
  ok('aucune erreur dans la page', !errs.length, errs); await b.close(); claude({}); faux({}); console.log(bad ? `${bad} en échec` : 'tout est bon'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
