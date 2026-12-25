const { chromium, devices } = require('playwright'); const B='http://localhost:8099', S=process.argv[2];
(async()=>{ const b=await chromium.launch(); const c=await b.newContext({...devices['iPhone 14 Pro'],defaultBrowserType:undefined,locale:'fr-FR',timezoneId:'Europe/Paris'}); const p=await c.newPage(); const err=[]; p.on('pageerror',e=>err.push(e.message)); p.on('console',m=>m.type()==='error'&&err.push(m.text()+' '+(m.location().url||'')));
 const ok=(t,x)=>console.log(x?'OK  ':'KO  ',t);
 // accès refusé sans connexion
 for (const r of ['data','reglages','history?video=1']) { const x=await c.request.get(`${B}/stats/api/${r}`); ok('refus sans session '+r, x.status()===401); }
 for (const r of ['settings','sync','key','comments/reply','push/test','passkey/options']) { const x=await c.request.post(`${B}/stats/api/${r}`,{data:{},headers:{'X-Aurea':'1'}}); ok('refus sans session POST '+r, x.status()===401); }
 await p.goto(B+'/stats/'); await p.waitForSelector('#lock:not([hidden])'); await p.waitForTimeout(300); await p.screenshot({path:S+'/01-connexion.png'});
 await p.click('text=Se connecter avec WordPress'); await p.fill('#user_login','test'); await p.fill('#user_pass','test-local'); await p.click('#wp-submit'); await p.waitForURL('**/stats/'); await p.waitForSelector('.empty'); await p.waitForTimeout(500); await p.screenshot({path:S+'/02-vide.png'});
 const x=await c.request.post(`${B}/stats/api/settings`,{data:{days:7}}); ok('refus sans en-tete anti falsification', x.status()===403);
 await p.goto(B+'/stats/#/reglages'); await p.waitForSelector('[data-k=meta]');
 await p.click('[data-act=key][data-k=meta]'); await p.fill('#kv','mauvais-jeton-de-test'); await p.click('#kf .primary'); await p.waitForSelector('.toast.err'); ok('mauvais jeton refuse', (await p.textContent('.toast.err')).includes('expiré')); await p.screenshot({path:S+'/03-cle.png'});
 await p.fill('#kv','jeton-de-demonstration-meta'); await p.click('#kf .primary'); await p.waitForSelector('text=Connecté : Studio Démo'); await p.waitForTimeout(3500);
 await p.click('[data-act=key][data-k=buffer]'); await p.fill('#kv','cle-de-demonstration-buffer'); await p.click('#kf .primary'); await p.waitForSelector('text=Connecté : Buffer'); await p.waitForTimeout(5000);
 const d=await (await c.request.get(B+'/stats/api/data')).json(); console.log('videos',d.videos.length,'posts',d.posts.length,'comments',d.comments.length,'todo',d.badge,'thumbs',Object.keys(d.thumbs).length,JSON.stringify(d.state)); const raw=JSON.stringify(d)+JSON.stringify(await (await c.request.get(B+'/stats/api/reglages')).json()); ok('aucune cle renvoyee', !raw.includes('demonstration'));
 await c.storageState({path:S+'/etat.json'});
 for (const [n,h] of [['10-accueil','#/'],['11-videos','#/videos'],['12-video','#/video?id='+d.posts.find(q=>q.net==='instagram').video_id],['13-avenir','#/avenir'],['14-commentaires','#/commentaires'],['15-evolution','#/evolution'],['16-reglages','#/reglages']]) { await p.goto(B+'/stats/'+h); await p.waitForTimeout(1600); await p.screenshot({path:`${S}/${n}.png`,fullPage:true}); const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth); if(w>0) console.log('KO   débordement',n,w); }
 console.log('erreurs',err); await b.close(); })().catch(e=>{console.error(e);process.exit(1)});
