// Images de partage 1200x630 : fond marine, monogramme, titre de la page.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const DIR='/home/user/Claude-Code/maquettes/culioli-paoli-institution';
const pages=JSON.parse(fs.readFileSync(DIR+'/og_pages.json','utf8'));
const lp=JSON.parse(fs.readFileSync(DIR+'/logo_paths.json','utf8'));
fs.mkdirSync(DIR+'/assets/og',{recursive:true});
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/(\w)'(?=\w)/g,'$1\u2019');
const html=(p)=>`<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;1,400&family=Manrope:wght@600&display=swap" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:radial-gradient(80% 110% at 85% 0%,rgba(201,168,106,.18),transparent 60%),linear-gradient(180deg,#0E1520,#0A0F18);color:#fff;font-family:'Cormorant Garamond',serif;position:relative}
.f{position:absolute;inset:28px;border:1px solid rgba(201,168,106,.4)}
.m{position:absolute;right:-60px;bottom:-40px;width:720px;opacity:.06;fill:#C9A86A}
.il{position:absolute;right:70px;top:70px;width:300px;height:300px;opacity:.75}.il *{fill:none;stroke:#C9A86A;stroke-width:1.4;vector-effect:non-scaling-stroke;stroke-linecap:round}
.k{position:absolute;left:84px;top:84px;font:600 15px/1 Manrope,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#C9A86A}
.t{position:absolute;left:84px;right:${p.ill?400:180}px;top:150px;font-weight:400;font-size:${p.h1.length>48?66:80}px;line-height:1.02;letter-spacing:-.02em}
.t em{font-style:italic;color:#C9A86A}
.b{position:absolute;left:84px;bottom:84px;display:flex;align-items:center;gap:22px;font:600 15px/1.4 Manrope,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.75)}
.b svg{height:44px;width:auto;fill:#C9A86A}.b i{width:1px;height:40px;background:rgba(255,255,255,.3)}</style></head><body>
<div class="f"></div>
<svg class="m" viewBox="-70 -409.6 1112.9 479.6"><path d="${lp.letters}"/></svg>
${p.ill?`<svg class="il" viewBox="0 0 400 400"><g>${p.ill}</g></svg>`:''}
<p class="k">${p.lang==='en'?'Criminal defence · Paris':'Avocat pénaliste · Paris · Essonne'}</p>
<h1 class="t">${esc(p.h1||p.nav)}</h1>
<div class="b"><svg viewBox="-70 -409.6 1112.9 479.6"><path d="${lp.letters}"/></svg><i></i><span>Charles Culioli-Paoli</span></div>
</body></html>`;
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1200,height:630}});
for(const p of pages){await pg.setContent(html(p),{waitUntil:'networkidle'});await pg.evaluate(()=>document.fonts.ready);
await pg.screenshot({type:"jpeg",quality:86,path:`${DIR}/assets/og/${p.slug}.jpg`});}
console.log(pages.length,'images');await b.close();})();
