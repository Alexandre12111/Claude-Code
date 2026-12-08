import sys, re
R = sys.argv[1]
logo = open(R + '/logo.svg', encoding='utf-8').read()
logo = re.sub(r'<svg ', '<svg aria-hidden="true" focusable="false" ', logo, 1)
MAIL, TEL, TELH = 'info@confiserie-schiesser.ch', '+41 61 261 60 77', 'tel:+41612616077'
FLECHE = '<svg class="fl" width="22" height="8" viewBox="0 0 22 8" aria-hidden="true"><path d="M0 4h20M17 1l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1"/></svg>'

CSS = r"""
@font-face{font-family:'EB Garamond';src:url(fonts/eb-garamond.woff2) format('woff2');font-weight:400 800;font-display:swap}
@font-face{font-family:'EB Garamond';font-style:italic;src:url(fonts/eb-garamond-italic.woff2) format('woff2');font-weight:400 800;font-display:swap}
@font-face{font-family:'Libre Baskerville';src:url(fonts/libre-baskerville.woff2) format('woff2');font-weight:400 700;font-display:swap}
@font-face{font-family:'Libre Baskerville';font-style:italic;src:url(fonts/libre-baskerville-italic.woff2) format('woff2');font-weight:400 700;font-display:swap}
:root{
  --ivoire:#F6F1E9;--creme:#EEE6D8;--encre:#2A1C12;--texte:#4A3A2C;--doux:#7A6A58;--chocolat:#231810;
  --vert:#174633;--laiton:#A8895A;--filet:rgba(42,28,18,.13);--filet-c:rgba(246,241,233,.14);
  --serif:'EB Garamond',Garamond,'Times New Roman',serif;--corps:'Libre Baskerville',Georgia,serif;
  --pad:clamp(20px,5vw,80px);--sec:clamp(96px,11vw,168px);--max:1200px;--ease:cubic-bezier(.22,.61,.36,1);
  --barre:34px;--tete:74px;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:90px}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{margin:0;background:var(--ivoire);color:var(--texte);font:15px/1.85 var(--corps);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
img{display:block;max-width:100%}
a{color:inherit}
h1,h2,h3{font-family:var(--serif);font-weight:400;color:var(--encre);margin:0}
p,figure,dl,dd{margin:0}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
:focus-visible{outline:1px solid var(--laiton);outline-offset:5px}
.lbl{font-family:var(--serif);font-size:12px;letter-spacing:.32em;text-transform:uppercase;color:var(--doux)}
.boite{max-width:calc(var(--max) + 2*var(--pad));margin:0 auto;padding:0 var(--pad)}
section{--fond:var(--ivoire);background:var(--fond)}
.f-creme{--fond:var(--creme)}
.f-choc{--fond:var(--chocolat);color:#D8CCBB}
.f-choc h2,.f-choc h3{color:#F6F1E9}
.f-choc .lbl{color:var(--laiton)}

/* Titre de section : numéro de catalogue, titre, filet */
.tete-sec{display:flex;align-items:baseline;gap:22px;margin-bottom:clamp(44px,5vw,72px)}
.tete-sec .no{font-family:var(--serif);font-style:italic;font-size:17px;color:var(--laiton);white-space:nowrap}
.tete-sec h2{font-size:clamp(32px,3.2vw,46px);line-height:1.1}
.tete-sec::after{content:"";flex:1;height:1px;background:var(--filet);transform:translateY(-10px);min-width:40px}
.f-choc .tete-sec::after{background:var(--filet-c)}

/* Lien minimal */
.lien{display:inline-flex;align-items:center;gap:12px;font-family:var(--serif);font-size:12.5px;letter-spacing:.28em;text-transform:uppercase;text-decoration:none;color:var(--encre)}
.lien .fl{transition:transform .5s var(--ease)}
.lien:hover .fl,.lien:focus-visible .fl{transform:translateX(6px)}
.f-choc .lien{color:#F6F1E9}

/* ===== Le cadre Schiesser : coins creusés et filet laiton décalé ===== */
.cadre{--r:22px;--d:9px;--l:rgba(168,137,90,.62);position:relative;margin:0}
.cadre .ph{position:relative;overflow:hidden;
  -webkit-mask:radial-gradient(circle at 0 0,#0000 var(--r),#000 calc(var(--r) + .5px)) top left/51% 51% no-repeat,radial-gradient(circle at 100% 0,#0000 var(--r),#000 calc(var(--r) + .5px)) top right/51% 51% no-repeat,radial-gradient(circle at 0 100%,#0000 var(--r),#000 calc(var(--r) + .5px)) bottom left/51% 51% no-repeat,radial-gradient(circle at 100% 100%,#0000 var(--r),#000 calc(var(--r) + .5px)) bottom right/51% 51% no-repeat;
  mask:radial-gradient(circle at 0 0,#0000 var(--r),#000 calc(var(--r) + .5px)) top left/51% 51% no-repeat,radial-gradient(circle at 100% 0,#0000 var(--r),#000 calc(var(--r) + .5px)) top right/51% 51% no-repeat,radial-gradient(circle at 0 100%,#0000 var(--r),#000 calc(var(--r) + .5px)) bottom left/51% 51% no-repeat,radial-gradient(circle at 100% 100%,#0000 var(--r),#000 calc(var(--r) + .5px)) bottom right/51% 51% no-repeat}
.cadre .ph img{width:100%;height:100%;object-fit:cover;transition:transform 1.6s var(--ease),opacity .9s var(--ease)}
.cadre::after{--rl:calc(var(--r) + var(--d)*.414);content:"";position:absolute;inset:calc(var(--d)*-1);pointer-events:none;
  background:
   linear-gradient(var(--l),var(--l)) top/calc(100% - 2*var(--rl)) 1px no-repeat,
   linear-gradient(var(--l),var(--l)) bottom/calc(100% - 2*var(--rl)) 1px no-repeat,
   linear-gradient(var(--l),var(--l)) left/1px calc(100% - 2*var(--rl)) no-repeat,
   linear-gradient(var(--l),var(--l)) right/1px calc(100% - 2*var(--rl)) no-repeat,
   radial-gradient(circle at 0 0,#0000 calc(var(--rl) - 1px),var(--l) calc(var(--rl) - .5px),var(--l) var(--rl),#0000 calc(var(--rl) + .5px)) top left/var(--rl) var(--rl) no-repeat,
   radial-gradient(circle at 100% 0,#0000 calc(var(--rl) - 1px),var(--l) calc(var(--rl) - .5px),var(--l) var(--rl),#0000 calc(var(--rl) + .5px)) top right/var(--rl) var(--rl) no-repeat,
   radial-gradient(circle at 0 100%,#0000 calc(var(--rl) - 1px),var(--l) calc(var(--rl) - .5px),var(--l) var(--rl),#0000 calc(var(--rl) + .5px)) bottom left/var(--rl) var(--rl) no-repeat,
   radial-gradient(circle at 100% 100%,#0000 calc(var(--rl) - 1px),var(--l) calc(var(--rl) - .5px),var(--l) var(--rl),#0000 calc(var(--rl) + .5px)) bottom right/var(--rl) var(--rl) no-repeat;
  transition:inset .8s var(--ease)}
.cadre .etiquette{position:absolute;z-index:1;top:calc(var(--d)*-1);left:calc(var(--r) + 22px);transform:translateY(-52%);padding:0 10px;background:var(--fond);font-family:var(--serif);font-size:11.5px;letter-spacing:.3em;text-transform:uppercase;color:var(--doux);line-height:1.4}
.f-choc .cadre{--l:rgba(198,167,116,.55)}
a:hover .cadre .ph img,a:focus-visible .cadre .ph img{transform:scale(1.035)}
a:hover .cadre::after{inset:calc(var(--d)*-1 - 3px)}

/* ===== Barre d'infos et en-tête ===== */
.barre{height:var(--barre);display:flex;align-items:center;justify-content:space-between;gap:20px;padding:0 var(--pad);background:var(--chocolat);color:#CDBFAC;font-size:11.5px;letter-spacing:.04em}
.barre .statut{display:inline-flex;align-items:center;gap:9px;color:#F6F1E9}
.barre .statut i,.statut i{width:6px;height:6px;border-radius:50%;background:#8FB79D;box-shadow:0 0 0 4px rgba(143,183,157,.16)}
.barre .sep{opacity:.4;margin:0 10px}
.tete{position:sticky;top:0;z-index:50;height:var(--tete);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 var(--pad);background:rgba(246,241,233,.96);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transition:box-shadow .5s}
.tete.colle{box-shadow:0 1px 0 var(--filet)}
.tete nav ul{display:flex;gap:clamp(18px,2.4vw,36px);list-style:none;margin:0;padding:0}
.tete nav a{font-family:var(--serif);font-size:16px;text-decoration:none;color:var(--encre);background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat;transition:background-size .5s var(--ease);padding-bottom:2px}
.tete nav a:hover{background-size:100% 1px}
.tete .mini{width:112px;color:var(--encre);opacity:0;transform:translateY(-4px);transition:opacity .5s,transform .5s var(--ease);pointer-events:none}
.tete.colle .mini{opacity:1;transform:none;pointer-events:auto}
.tete .mini svg{width:100%;height:auto}
.langues{justify-self:end;display:flex;gap:16px;font-family:var(--serif);font-size:13px;letter-spacing:.2em}
.langues a{text-decoration:none;color:var(--doux)}.langues a[aria-current]{color:var(--encre);border-bottom:1px solid var(--laiton)}
.menu-btn{display:none;justify-self:start;background:none;border:0;padding:10px 0;color:var(--encre);cursor:pointer}
.menu-btn i{display:grid;gap:6px;width:24px}.menu-btn i::before,.menu-btn i::after{content:"";height:1px;background:currentColor}
.nav-mobile{position:fixed;inset:0;z-index:60;background:var(--ivoire);display:flex;flex-direction:column;justify-content:center;padding:0 28px;opacity:0;visibility:hidden;transition:opacity .45s var(--ease),visibility 0s .45s}
.nav-mobile.ouvert{opacity:1;visibility:visible;transition:opacity .45s var(--ease)}
.nav-mobile ul{list-style:none;margin:0;padding:0}
.nav-mobile li a{display:block;padding:10px 0;font-family:var(--serif);font-size:34px;text-decoration:none;color:var(--encre);border-bottom:1px solid var(--filet)}
.nav-mobile .fermer{position:absolute;top:18px;right:22px;background:none;border:0;font:28px/1 var(--serif);color:var(--encre);cursor:pointer;padding:8px}
.nav-mobile .infos{margin-top:34px;font-size:13px;color:var(--doux)}

/* ===== Hero : la photo actuelle, le logo, une flèche ===== */
.hero{padding:0 14px 14px}
.hero .cadre{--r:34px;--d:-18px;--l:rgba(246,241,233,.5);height:calc(100svh - var(--barre) - var(--tete) - 14px);min-height:520px}
.hero .cadre::after{--rl:calc(var(--r) + var(--d)*.414);z-index:2}
.hero .ph{height:100%;background:var(--chocolat)}
.hero .ph img{object-position:30% 55%;animation:lent 20s var(--ease) both}
@keyframes lent{from{transform:scale(1.07)}to{transform:none}}
.hero .ph::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(40,24,12,.34),rgba(40,24,12,.56) 82%)}
.hero .logo{position:absolute;z-index:3;left:50%;top:50%;width:min(420px,62vw);color:#F6F1E9;transform:translate(-50%,-50%);opacity:0;animation:apparait 2s .3s var(--ease) forwards}
.hero .logo svg{width:100%;height:auto;filter:drop-shadow(0 4px 24px rgba(0,0,0,.25))}
@keyframes apparait{from{opacity:0;margin-top:10px}to{opacity:1;margin-top:0}}
.hero .fleche{position:absolute;z-index:3;left:50%;bottom:34px;transform:translateX(-50%);color:#F6F1E9;display:grid;place-items:center;width:48px;height:48px;opacity:0;animation:apparait 1.4s 1.6s var(--ease) forwards}
.hero .fleche svg{animation:respire 2.8s 3s ease-in-out infinite}
@keyframes respire{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}

/* Textes du hero */
.intro{padding:clamp(90px,10vw,150px) var(--pad) clamp(70px,8vw,120px);text-align:center}
.intro h1{font-size:clamp(34px,4vw,58px);line-height:1.1}
.intro h1 em{display:block;color:var(--vert)}
.intro p{max-width:46ch;margin:26px auto 34px;font-size:15.5px}
.intro .orn{display:block;width:1px;height:64px;margin:56px auto 0;background:var(--laiton)}

/* ===== 01 Ein Haus. Zwei Etagen. ===== */
.etages{padding:var(--sec) 0 calc(var(--sec)*.6)}
.etages .grille{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(28px,4vw,64px)}
.etage{display:block;text-decoration:none;color:inherit}
.etage .ph{aspect-ratio:6/5}
.etage .tx{padding:34px 4px 0;max-width:46ch}
.etage h3{font-size:clamp(27px,2.4vw,34px);line-height:1.15;margin-bottom:12px}
.etage p{margin-bottom:22px}
.separateur{display:flex;align-items:center;gap:14px;margin-top:clamp(70px,8vw,110px)}
.separateur::before,.separateur::after{content:"";flex:1;height:1px;background:var(--filet)}
.separateur span{width:5px;height:5px;transform:rotate(45deg);border:1px solid var(--laiton)}
.separateur span:nth-child(2){background:var(--laiton)}

/* ===== 02 Handwerk ===== */
.handwerk{padding:var(--sec) 0}
.handwerk .grille{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:0 clamp(24px,3vw,48px)}
.handwerk .colle-photo{grid-column:1 / span 6;position:sticky;top:calc(var(--tete) + 36px);align-self:start}
.handwerk .colle-photo .ph{height:min(660px,calc(100svh - var(--tete) - 130px))}
.handwerk .pile img{position:absolute;inset:0;opacity:0}
.handwerk .pile img.actif{opacity:1}
.handwerk .legende{display:flex;justify-content:space-between;margin-top:26px;font-family:var(--serif);font-size:12.5px;letter-spacing:.26em;text-transform:uppercase;color:var(--doux)}
.handwerk .legende b{font-weight:400;color:var(--encre)}
.etapes{grid-column:8 / span 5;list-style:none;margin:0;padding:0;border-left:1px solid var(--filet)}
.etape{position:relative;min-height:min(46vh,420px);padding:6px 0 60px 40px;opacity:.38;transition:opacity .7s var(--ease)}
.etape:last-child{min-height:min(60vh,560px)}
.etape.actif{opacity:1}
.etape::before{content:"";position:absolute;left:-1px;top:8px;width:1px;height:58px;background:var(--vert);transform:scaleY(0);transform-origin:top;transition:transform .8s var(--ease)}
.etape.actif::before{transform:none}
.etape .n{font-family:var(--serif);font-style:italic;font-size:17px;color:var(--laiton)}
.etape h3{font-size:clamp(26px,2.3vw,32px);margin:6px 0 10px}
.etape p{max-width:36ch}
.etape .cadre{display:none}

/* ===== 03 Die Zeitleiste ===== */
.zeitleiste{padding:var(--sec) 0 calc(var(--sec)*.8)}
.rail{display:flex;gap:clamp(26px,3vw,44px);overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;scroll-padding-inline:var(--pad);padding:14px var(--pad) 10px;margin:0 auto;max-width:calc(var(--max) + 2*var(--pad));cursor:grab;-webkit-overflow-scrolling:touch}
.rail::-webkit-scrollbar{display:none}
.rail.tire{cursor:grabbing;scroll-snap-type:none}
.carte-date{flex:0 0 clamp(250px,25vw,330px);scroll-snap-align:start;user-select:none}
.carte-date .cadre{--r:18px;--d:8px}
.carte-date .ph{aspect-ratio:3/4}
.carte-date .ph img{filter:sepia(.25) contrast(1.03);pointer-events:none}
.carte-date .jahr{display:block;margin-top:30px;font-family:var(--serif);font-style:italic;font-size:clamp(34px,3vw,44px);line-height:1;color:#E9DCC6}
.carte-date h3{font-size:21px;margin:12px 0 8px}
.carte-date p{font-size:13px;line-height:1.8;color:#B9AA97}
.carte-date p a{color:#E9DCC6}
.rail-pied{display:flex;justify-content:space-between;align-items:center;margin-top:44px}
.rail-pied .lbl{color:#A8988A}
.fleches{display:flex;gap:12px}
.fleches button{width:46px;height:46px;border-radius:50%;border:1px solid var(--filet-c);background:none;color:#F6F1E9;cursor:pointer;display:grid;place-items:center;transition:border-color .4s}
.fleches button:hover{border-color:var(--laiton)}
.fleches button:first-child svg{transform:scaleX(-1)}

/* ===== 04 So finden Sie uns ===== */
.besuch{padding:var(--sec) 0}
.besuch .grille{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:0 clamp(24px,3vw,48px);align-items:stretch}
.besuch .carte-cadre{grid-column:1 / span 7}
.besuch .carte-cadre .ph{height:100%;min-height:480px}
#carte{position:absolute;inset:0;background:#d9ccb8}
#carte .leaflet-tile-pane{filter:grayscale(1) sepia(.35) brightness(1.04) contrast(.92)}
.pin{width:auto!important;height:auto!important;background:none;border:0}
.pin span{display:block;transform:translate(-50%,-100%);padding:8px 12px;background:var(--ivoire);color:var(--encre);font:11px/1 var(--serif);letter-spacing:.24em;text-transform:uppercase;white-space:nowrap;box-shadow:0 6px 20px rgba(35,24,16,.18)}
.pin span::after{content:"";position:absolute;left:50%;bottom:-6px;width:10px;height:10px;background:var(--ivoire);transform:translateX(-50%) rotate(45deg)}
.besuch .infos{grid-column:9 / span 4;align-self:center}
.besuch .infos h3{font-size:clamp(26px,2.4vw,34px);margin:14px 0 0}
.lignes{margin-top:28px;border-top:1px solid var(--filet)}
.ligne{display:grid;grid-template-columns:110px minmax(0,1fr);gap:14px;padding:15px 0;border-bottom:1px solid var(--filet);font-size:13.5px;line-height:1.7}
.ligne dt{font-family:var(--serif);font-size:11.5px;letter-spacing:.26em;text-transform:uppercase;color:var(--doux);padding-top:2px}
.ligne dd{color:var(--encre)}
.ligne small{display:block;color:var(--doux);font-size:12.5px}
.ligne .statut{display:inline-flex;align-items:center;gap:9px;color:var(--vert)}
.besuch .boutons{display:flex;flex-wrap:wrap;gap:16px 34px;margin-top:32px}
.besuch .boutons .lien:first-child{color:var(--vert)}

/* ===== 05 FAQ ===== */
.faq{padding:var(--sec) 0}
.faq .liste{border-top:1px solid var(--filet)}
.faq details{border-bottom:1px solid var(--filet)}
.faq summary{list-style:none;display:grid;grid-template-columns:56px minmax(0,1fr) 34px;align-items:center;padding:24px 0;cursor:pointer;font-family:var(--serif);font-size:clamp(19px,1.7vw,23px);color:var(--encre)}
.faq summary::-webkit-details-marker{display:none}
.faq summary .q{font-style:italic;font-size:15px;color:var(--laiton)}
.faq summary::after{content:"+";justify-self:end;width:30px;height:30px;display:grid;place-items:center;border:1px solid var(--filet);border-radius:50%;font-size:18px;line-height:1;color:var(--laiton);transition:transform .4s var(--ease)}
.faq details[open] summary::after{transform:rotate(45deg)}
.faq .rep{padding:0 34px 28px 56px;max-width:calc(62ch + 56px);font-size:14.5px}
.faq .rep a{color:var(--vert)}
.faq .rep small{display:block;margin-top:8px;color:var(--doux);font-size:12.5px}

/* ===== Weiter im Haus ===== */
.weiter{padding:var(--sec) 0}
.weiter .titre{text-align:center;margin-bottom:clamp(50px,6vw,80px)}
.weiter .titre h2{font-size:clamp(32px,3.2vw,46px);margin-top:14px}
.weiter .titre h2 em{color:var(--vert)}
.weiter .grille{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(28px,3vw,44px)}
.renvoi{display:flex;text-decoration:none;color:inherit}
.renvoi .cadre{flex:1;display:flex}
.renvoi .cadre{--r:16px;--d:0px;--l:rgba(168,137,90,.5)}
.renvoi .corps{flex:1;padding:38px 34px 34px;min-height:236px;display:flex;flex-direction:column}
.renvoi h3{font-size:24px;line-height:1.2;margin:14px 0 10px}
.renvoi p{font-size:13.5px;line-height:1.8}
.renvoi .fl{margin-top:auto;padding-top:22px;color:var(--encre);width:22px;box-sizing:content-box;transition:transform .5s var(--ease)}
.renvoi:hover .fl{transform:translateX(6px)}
.renvoi:hover .cadre::after{inset:-4px}

/* ===== Pied de page ===== */
.pied{--fond:var(--chocolat);background:var(--chocolat);color:#CDBFAC;padding:clamp(80px,9vw,130px) 0 0;overflow:hidden;font-size:13.5px}
.pied .grille{display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr;gap:40px}
.pied .logo-pied{width:150px;color:#F6F1E9}
.pied .logo-pied svg{width:100%;height:auto}
.pied .presentation{margin-top:26px;max-width:38ch;line-height:1.9}
.pied .reseaux{display:flex;gap:10px;margin-top:24px}
.pied .reseaux a{width:38px;height:38px;border:1px solid var(--filet-c);border-radius:50%;display:grid;place-items:center;color:#F6F1E9;transition:border-color .4s}
.pied .reseaux a:hover{border-color:var(--laiton)}
.pied h2{font-family:var(--serif);font-size:11.5px;letter-spacing:.3em;text-transform:uppercase;color:var(--laiton);margin-bottom:16px}
.pied ul{list-style:none;margin:0;padding:0;line-height:2.1}
.pied .grille a{text-decoration:none;color:#EDE3D4}
.pied .grille a:hover{color:var(--laiton)}
.pied .bas{display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px 24px;margin-top:80px;padding:24px 0;border-top:1px solid var(--filet-c);font-size:12px;color:#9E8F7E}
.pied .bas a{text-decoration:none}
.pied .legal{display:flex;flex-wrap:wrap;gap:6px 20px}
.pied .agence{opacity:.55;font-size:11px}
.pied .filigrane{font-family:var(--serif);font-size:clamp(90px,17vw,250px);line-height:.72;text-align:center;letter-spacing:.06em;color:transparent;-webkit-text-stroke:1px rgba(246,241,233,.08);margin-top:10px;user-select:none}

/* Apparition */
.rv{opacity:0;transform:translateY(22px);transition:opacity 1.2s var(--ease),transform 1.2s var(--ease)}
.rv.vu{opacity:1;transform:none}
.d1{transition-delay:.12s}.d2{transition-delay:.24s}
@media(prefers-reduced-motion:reduce){.rv{opacity:1;transform:none;transition:none}.hero .ph img,.hero .fleche svg{animation:none}.hero .logo,.hero .fleche{animation-duration:.01s;animation-delay:0s}}

/* ===== Tablette et mobile ===== */
@media(max-width:1000px){
  .tete{grid-template-columns:1fr auto 1fr}.tete nav:not(.langues){display:none}.menu-btn{display:block}
  .barre .droite{display:none}
  .handwerk .colle-photo{display:none}
  .etapes{grid-column:1 / -1;border-left:0}
  .etape{min-height:0;padding:0 0 56px;opacity:1}
  .etape::before{display:none}
  .etape .cadre{display:block;margin-top:30px}
  .etape .cadre .ph{aspect-ratio:3/2}
  .etape + .etape{padding-top:44px;border-top:1px solid var(--filet)}
  .besuch .carte-cadre,.besuch .infos{grid-column:1 / -1}
  .besuch .carte-cadre .ph{min-height:0;aspect-ratio:4/3}
  .besuch .infos{margin-top:46px}
  .weiter .grille{grid-template-columns:1fr}
  .pied .grille{grid-template-columns:1fr 1fr}
}
@media(max-width:640px){
  :root{--tete:64px}
  .hero{padding:0 10px 10px}
  .hero .cadre{--r:24px;--d:-12px}
  .hero .ph img{object-position:22% 50%}
  .etages .grille{grid-template-columns:1fr;gap:56px}
  .tete-sec{gap:14px}
  .tete-sec::after{display:none}
  .carte-date{flex-basis:78vw}
  .faq summary{grid-template-columns:36px minmax(0,1fr) 34px}
  .faq .rep{padding:0 0 26px 36px}
  .pied .grille{grid-template-columns:1fr}
  .pied .bas{flex-direction:column}
  .ligne{grid-template-columns:96px minmax(0,1fr)}
}
"""

JS = r"""
(function(){
  var tete=document.querySelector('.tete'), hero=document.querySelector('.hero');
  function defile(){ tete.classList.toggle('colle', window.scrollY > hero.offsetTop + hero.offsetHeight*0.75); }
  window.addEventListener('scroll', defile, {passive:true}); defile();
  // menu mobile
  var nm=document.getElementById('nav-mobile'), mb=document.querySelector('.menu-btn'), mf=nm.querySelector('.fermer');
  function menu(o){ nm.classList.toggle('ouvert',o); mb.setAttribute('aria-expanded',o); document.documentElement.style.overflow=o?'hidden':''; (o?mf:mb).focus(); }
  mb.addEventListener('click',function(){menu(true);}); mf.addEventListener('click',function(){menu(false);});
  nm.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){menu(false);});});
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&nm.classList.contains('ouvert')) menu(false); });
  // apparition
  var io=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('vu'); io.unobserve(e.target);} });},{rootMargin:'0px 0px -10% 0px'});
  document.querySelectorAll('.rv').forEach(function(el){io.observe(el);});
  // Handwerk : l'étape au centre de l'écran choisit la photo
  var photos=document.querySelectorAll('.pile img'), etapes=document.querySelectorAll('.etape'), num=document.querySelector('.colle-photo b');
  var ie=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){ var i=[].indexOf.call(etapes,e.target);
      etapes.forEach(function(s,k){s.classList.toggle('actif',k===i);}); photos.forEach(function(p,k){p.classList.toggle('actif',k===i);}); if(num) num.textContent=['I','II','III','IV'][i]; } });},{rootMargin:'-45% 0px -45% 0px'});
  etapes.forEach(function(s){ie.observe(s);});
  // Zeitleiste : flèches et glisser
  var rail=document.querySelector('.rail');
  document.querySelectorAll('.fleches button').forEach(function(b){ b.addEventListener('click',function(){ var c=rail.querySelector('.carte-date'); rail.scrollBy({left:(c.offsetWidth+40)*(+b.dataset.sens),behavior:'smooth'}); }); });
  var x0=null,s0=0,bouge=false;
  rail.addEventListener('pointerdown',function(e){ if(e.pointerType!=='mouse') return; x0=e.clientX; s0=rail.scrollLeft; bouge=false; });
  window.addEventListener('pointermove',function(e){ if(x0===null) return; var dx=e.clientX-x0; if(Math.abs(dx)>4){ bouge=true; rail.classList.add('tire'); rail.scrollLeft=s0-dx; } });
  window.addEventListener('pointerup',function(){ if(x0===null) return; x0=null; rail.classList.remove('tire'); });
  rail.addEventListener('click',function(e){ if(bouge){ e.preventDefault(); bouge=false; } },true);
  // ouvert ou fermé, heure de Bâle (jours particuliers inclus)
  try{
    var now=new Date(), p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Zurich',weekday:'short',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(now), g=function(t){return p.find(function(x){return x.type===t;}).value;};
    var j=g('weekday'), h=+g('hour')+g('minute')/60, cle=g('month')+'-'+g('day');
    var sp={'12-24':[7.5,16,'7.30–16'],'12-25':null,'12-26':null};
    var ouv = (cle in sp) ? sp[cle] : (j==='Sun' ? [11.5,18,'11.30–18'] : [8,18,'8–18']);
    var ok = ouv && h>=ouv[0] && h<ouv[1];
    var txt = ok ? 'Geöffnet · '+ouv[2]+' Uhr' : (ouv && h<ouv[0] ? 'Geschlossen · öffnet um '+ouv[2].split('–')[0]+' Uhr' : 'Geschlossen');
    var dot = ok ? '<i></i>' : '<i style="background:#C49A78;box-shadow:0 0 0 4px rgba(196,154,120,.16)"></i>';
    document.querySelectorAll('.js-statut').forEach(function(s){ s.innerHTML=dot+txt; });
    var d=new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',weekday:'long',day:'numeric',month:'long'}).format(now);
    document.querySelectorAll('.js-date').forEach(function(s){ s.textContent=d; });
  }catch(e){}
  if(window.L){
    var m=L.map('carte',{scrollWheelZoom:false,zoomControl:false,attributionControl:true}).setView([47.5584,7.5878],17);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(m);
    L.marker([47.5584,7.5878],{icon:L.divIcon({className:'pin',html:'<span>Schiesser</span>'})}).addTo(m);
  }
})();
"""

def cadre(img, alt, etiquette='', cls='', lazy=True, extra=''):
    e = '<span class="etiquette">%s</span>' % etiquette if etiquette else ''
    return '<figure class="cadre %s"><div class="ph">%s<img src="img/%s.jpg" alt="%s"%s></div>%s</figure>' % (cls, extra, img, alt, ' loading="lazy"' if lazy else '', e)

ETAGES = [
  ('confiserie', 'Der Laden der Confiserie Schiesser im Erdgeschoss', 'Erdgeschoss', 'Die Confiserie', 'Pralinés, Läckerli, Torten und feines Gebäck, mit Sorgfalt von Hand gemacht, wie seit Generationen.', 'Zur Confiserie'),
  ('tea-room', 'Der Tea Room im ersten Stock mit Fenstern zum Marktplatz', 'Erster Stock', 'Der Tea Room', 'Vom Frühstück bis zum Zvieri, süss wie salzig, mit Blick auf Marktplatz und Rathaus.', 'Zum Tea Room'),
]
GESTES = [
  ('zutaten', 'Junger Konditor in der historischen Backstube der Confiserie Schiesser', 'Die Zutaten', 'Es beginnt mit den besten Zutaten, von Mandeln über Honig bis zur Schokolade.'),
  ('handwerk', 'Drei Konditoren der Confiserie Schiesser dekorieren Torten in der Backstube', 'Das Handwerk', 'Rollen, schneiden, formen: Was zählt, machen wir bis heute von Hand.'),
  ('feinschliff', 'Veredeln der Schokolade von Hand', 'Der Feinschliff', 'Glasur, Dekor und Kontrolle: der letzte Schliff macht den Unterschied.'),
  ('schaufenster', 'Historisches Schaufenster der Confiserie Schiesser mit dem Schriftzug «Seit 1870 Schiesser»', 'Das Schaufenster', 'Frühmorgens wandert alles ins Schaufenster und hinauf in den Tea Room.'),
]
ROM = ['I', 'II', 'III', 'IV']
DATES = [
  ('archiv-1870', 'Drei Konditoren der Confiserie Schiesser dekorieren Torten in der Backstube', '1870', 'Die Gründung', '1870 schliesst Rudolf Schiesser aus dem Glarnerland seine Ausbildung zum Konditor ab. 1873 kauft er das Haus am Basler Marktplatz, gegenüber dem Rathaus, und eröffnet seine Confiserie.'),
  ('archiv-1889', 'Fassade der Confiserie Schiesser um 1889 mit den Schriftzügen Patisserie, Leckerly und Schiesser Confiseur', '1889', 'Patisserie, Leckerly', 'Auf der Fassade steht schon, wofür das Haus bekannt ist: «Patisserie», «Leckerly», «Schiesser Confiseur».'),
  ('archiv-1900', 'Das Schiesserhaus am Marktplatz mit Café, Tea-Room und Confiserie, davor der Markt', '1900', 'Mitten im Markt', 'Vor dem Haus die Marktstände, im Haus die Confiserie. Der Markt findet bis heute vor unseren Fenstern statt.'),
  ('archiv-nach-1900', 'Historische Verkaufstheke der Confiserie Schiesser mit Pralinen in der Vitrine', 'Nach 1900', 'Tea Room und Rathstübli', 'Hans Schiesser lässt das Haus neu bauen, mit neugotischer Fassade nach dem Vorbild des Rathauses. Unter ihm entstehen im ersten Stock auch der Tea Room und das «Rathstübli».'),
  ('heute', 'Die Confiserie Schiesser heute', 'Heute', 'Immer noch am Marktplatz', 'Tea Room und Confiserie mit eigener Backstube unter einem Dach. <a href="#">Unsere Geschichte lesen</a>.'),
]
FAQ = [
  ('Wo kauft man Basler Läckerli in Basel?', 'In der <a href="#">Confiserie Schiesser am Marktplatz</a>, gegenüber dem Rathaus. Unsere Basler Läckerli gibt es zu 100 g, 200 g und 500 g sowie in der Geschenkbox. Sie halten mehrere Wochen* und eignen sich gut zum Mitnehmen.<small>* Je nach Mindesthaltbarkeitsdatum auf der Verpackung.</small>'),
  ('Wann ist die Confiserie geöffnet?', 'Wir sind täglich für Sie da: Montag bis Samstag von 8 bis 18 Uhr und Sonntag von 11.30 bis 18 Uhr. An Feiertagen können die Zeiten abweichen: siehe <a href="#">Besuch</a>, oder rufen Sie uns an.'),
  ('Was ist das Besondere an diesem Haus?', 'Das Haus geht auf das Jahr 1870 zurück und vereint Kaffeehaus, Tea Room und Confiserie mit eigener Backstube unter einem Dach: eine Verbindung, die in der Schweiz wohl nirgends sonst so weitgehend im Original erhalten ist. Mehr dazu in unserer <a href="#">Geschichte</a>.'),
  ('Was bringt man aus Basel als süsses Souvenir mit?', 'Basler Läckerli, die mehrere Wochen halten*, oder unsere Pralinés in der 9er- oder 16er-Box. Für grössere Geschenke gibt es die Bonbonnière bis 850 g.<small>* Je nach Mindesthaltbarkeitsdatum auf der Verpackung.</small>'),
]
WEITER = [
  ('Erster Stock', 'Tea Room am Marktplatz', 'Frühstück, Kaffee, Tee und hausgemachte heisse Schokolade in einem der ältesten Kaffeehäuser der Schweiz.'),
  ('Seit 1870', 'Geschichte des Hauses', 'Vom Glarner Konditor Rudolf Schiesser bis heute, mit Bildern aus dem Archiv.'),
  ('Für Firmen', 'Firmengeschenke aus Basel', 'Pralinen- und Läckerli-Boxen für Ihre Kundschaft und Ihr Team.'),
]

etages = ''.join('<a class="etage rv%s" href="#">%s<div class="tx"><h3>%s</h3><p>%s</p><span class="lien">%s %s</span></div></a>' % (' d1' if i else '', cadre(f, a, et), t, x, l, FLECHE) for i, (f, a, et, t, x, l) in enumerate(ETAGES))
pile = ''.join('<img src="img/%s.jpg" alt="%s"%s loading="lazy">' % (f, a, ' class="actif"' if i == 0 else '') for i, (f, a, _, _) in enumerate(GESTES))
etapes = ''.join('<li class="etape%s"><span class="n">%s</span><h3>%s</h3><p>%s</p>%s</li>' % (' actif' if i == 0 else '', ROM[i], t, x, cadre(f, a)) for i, (f, a, t, x) in enumerate(GESTES))
dates = ''.join('<article class="carte-date">%s<span class="jahr">%s</span><h3>%s</h3><p>%s</p></article>' % (cadre(f, a), y, t, x) for f, a, y, t, x in DATES)
faq = ''.join('<details><summary><span class="q">%s</span><span>%s</span></summary><div class="rep">%s</div></details>' % ('%02d' % (i + 1), q, r) for i, (q, r) in enumerate(FAQ))
weiter = ''.join('<a class="renvoi rv%s" href="#"><div class="cadre"><div class="corps"><span class="lbl">%s</span><h3>%s</h3><p>%s</p>%s</div></div></a>' % ((' d1', '', ' d2')[i % 3] if i else '', l, t, x, FLECHE) for i, (l, t, x) in enumerate(WEITER))

IG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg>'
FB = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg>'
MAILI = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 6l9 7 9-7"/></svg>'

H = """<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Confiserie Schiesser Basel · Confiserie und Tea Room seit 1870 (Entwurf)</title>
<meta name="robots" content="noindex,nofollow">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>{{css}}</style></head><body>

<div class="barre"><span class="gauche"><span class="statut js-statut"><i></i>Geöffnet · 8–18 Uhr</span><span class="sep">|</span><span class="js-date">Dienstag, 8. Dezember</span></span><span class="droite">Confiserie &amp; Tea Room · Marktplatz Basel · seit 1870</span></div>

<header class="tete">
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav-mobile" aria-label="Menü öffnen"><i aria-hidden="true"></i></button>
  <nav aria-label="Hauptmenü"><ul><li><a href="#">Confiserie</a></li><li><a href="#">Tea Room</a></li><li><a href="#">Geschichte</a></li><li><a href="#besuch">Besuch</a></li><li><a href="#">Kontakt</a></li></ul></nav>
  <a class="mini" href="#" aria-label="Confiserie Schiesser, Startseite">{{logo}}</a>
  <nav class="langues" aria-label="Sprache"><a href="#" aria-current="true" lang="de">DE</a><a href="#" lang="en">EN</a><a href="#" lang="fr">FR</a></nav>
</header>
<div class="nav-mobile" id="nav-mobile" role="dialog" aria-modal="true" aria-label="Menü">
  <button class="fermer" type="button" aria-label="Menü schliessen">×</button>
  <ul><li><a href="#">Confiserie</a></li><li><a href="#">Tea Room</a></li><li><a href="#">Geschichte</a></li><li><a href="#besuch">Besuch</a></li><li><a href="#">Kontakt</a></li></ul>
  <p class="infos">Marktplatz 19 · 4051 Basel<br><a href="{{telh}}">{{tel}}</a></p>
</div>

<main>
<!-- Hero : la photo actuelle, le logo, une flèche -->
<section class="hero" aria-label="Willkommen">
  <figure class="cadre"><div class="ph"><img src="img/hero.jpg" alt="Gebäck wird in der Backstube der Confiserie Schiesser von Hand dressiert" fetchpriority="high"></div></figure>
  <div class="logo">{{logo}}</div>
  <a class="fleche" href="#willkommen" aria-label="Nach unten"><svg width="20" height="38" viewBox="0 0 20 38" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M10 0v36M1 27l9 9 9-9"/></svg></a>
</section>

<!-- Textes du hero -->
<section class="intro" id="willkommen">
  <h1 class="rv">Confiserie und Tea Room <em>seit 1870 am Basler Marktplatz</em></h1>
  <p class="rv d1">Feine Confiserie aus eigener Herstellung und ein Tea Room mit Blick aufs Rathaus.</p>
  <a class="lien rv d2" href="#besuch">Besuchen Sie uns {{fleche}}</a>
  <span class="orn rv d2" aria-hidden="true"></span>
</section>

<!-- 01 · Ein Haus. Zwei Etagen. Eine Geschichte. -->
<section class="etages f-creme" aria-labelledby="t-etages"><div class="boite">
  <div class="tete-sec rv"><span class="no">N° 01</span><h2 id="t-etages">Ein Haus. Zwei Etagen. Eine Geschichte.</h2></div>
  <div class="grille">{{etages}}</div>
  <div class="separateur" aria-hidden="true"><span></span><span></span><span></span></div>
</div></section>

<!-- 02 · Handwerk, das man sieht -->
<section class="handwerk" id="handwerk" aria-labelledby="t-handwerk"><div class="boite">
  <div class="tete-sec rv"><span class="no">N° 02</span><h2 id="t-handwerk">Handwerk, das man sieht</h2></div>
  <div class="grille">
    <div class="colle-photo"><figure class="cadre"><div class="ph pile">{{pile}}</div></figure><p class="legende"><span>Die Backstube</span><span><b>I</b> / IV</span></p></div>
    <ol class="etapes">{{etapes}}</ol>
  </div>
</div></section>

<!-- 03 · Die Zeitleiste -->
<section class="zeitleiste f-choc" id="geschichte" aria-labelledby="t-zeit">
  <div class="boite"><div class="tete-sec rv"><span class="no">N° 03</span><h2 id="t-zeit">Die Zeitleiste</h2></div></div>
  <div class="rail" tabindex="0" aria-label="Zeitleiste, horizontal scrollbar">{{dates}}</div>
  <div class="boite"><div class="rail-pied"><span class="lbl">Zum Entdecken ziehen</span><div class="fleches"><button type="button" data-sens="-1" aria-label="Zurück">{{fleche}}</button><button type="button" data-sens="1" aria-label="Weiter">{{fleche}}</button></div></div></div>
</section>

<!-- 04 · So finden Sie uns -->
<section class="besuch f-creme" id="besuch" aria-labelledby="t-besuch"><div class="boite">
  <div class="tete-sec rv"><span class="no">N° 04</span><h2 id="t-besuch">So finden Sie uns</h2></div>
  <div class="grille">
    <figure class="cadre carte-cadre rv"><div class="ph"><div id="carte" role="img" aria-label="Karte: Confiserie Schiesser, Marktplatz 19, Basel"></div></div><span class="etiquette">Marktplatz 19</span></figure>
    <div class="infos rv d1"><p class="lbl">Gegenüber dem Rathaus</p><h3>Marktplatz 19, Basel</h3>
      <dl class="lignes">
        <div class="ligne"><dt>Adresse</dt><dd>Marktplatz 19<small>4051 Basel, Schweiz</small></dd></div>
        <div class="ligne"><dt>Öffnungs&shy;zeiten</dt><dd><span class="statut js-statut"><i></i>Geöffnet · 8–18 Uhr</span><small>Mo–Sa 8–18 · So 11.30–18</small></dd></div>
        <div class="ligne"><dt>Gruppen</dt><dd>Auf Reservation<small>Kaffee, Degustationen, Geschenkboxen</small></dd></div>
        <div class="ligne"><dt>Kontakt</dt><dd><a href="{{telh}}">{{tel}}</a><small><a href="mailto:{{mail}}">{{mail}}</a></small></dd></div>
      </dl>
      <div class="boutons"><a class="lien" href="#">Schreiben Sie uns {{fleche}}</a><a class="lien" href="https://www.google.com/maps/search/?api=1&amp;query=Confiserie+Schiesser+Marktplatz+19+Basel">Route {{fleche}}</a></div>
    </div>
  </div>
</div></section>

<!-- 05 · Häufige Fragen zur Confiserie -->
<section class="faq" aria-labelledby="t-faq"><div class="boite">
  <div class="tete-sec rv"><span class="no">N° 05</span><h2 id="t-faq">Häufige Fragen zur Confiserie</h2></div>
  <div class="liste rv d1">{{faq}}</div>
</div></section>

<!-- Weiter im Haus -->
<section class="weiter f-creme" aria-labelledby="t-weiter"><div class="boite">
  <div class="titre rv"><p class="lbl">Weiter im Haus</p><h2 id="t-weiter">Confiserie, Tea Room <em>und mehr</em></h2></div>
  <div class="grille">{{weiter}}</div>
</div></section>
</main>

<footer class="pied"><div class="boite">
  <div class="grille">
    <div><div class="logo-pied">{{logo}}</div>
      <p class="presentation">Die Confiserie Schiesser geht auf das Jahr 1870 zurück. Am Basler Marktplatz entstehen Läckerli, Pralinés, Torten und Gebäck in der eigenen Backstube; im ersten Stock liegt der Tea Room, eines der ältesten Kaffeehäuser der Schweiz.</p>
      <div class="reseaux"><a href="https://www.instagram.com/confiserie_schiesser/" aria-label="Instagram">{{ig}}</a><a href="https://www.facebook.com/confiserie.schiesser/" aria-label="Facebook">{{fb}}</a><a href="mailto:{{mail}}" aria-label="E-Mail">{{mailicon}}</a></div></div>
    <div><h2>Adresse &amp; Kontakt</h2><ul><li>Marktplatz 19, 4051 Basel, Schweiz</li><li>Mo–Sa 8–18 · So 11.30–18</li><li><a href="mailto:{{mail}}">{{mail}}</a></li><li><a href="{{telh}}">{{tel}}</a></li></ul></div>
    <div><h2>Auf dieser Seite</h2><ul><li><a href="#handwerk">Handwerk, das man sieht</a></li><li><a href="#geschichte">Die Zeitleiste</a></li><li><a href="#besuch">So finden Sie uns</a></li></ul></div>
    <div><h2>Entdecken</h2><ul><li><a href="#">Confiserie</a></li><li><a href="#">Tea Room</a></li><li><a href="#">Firmengeschenke</a></li><li><a href="#">Geschichte</a></li><li><a href="#besuch">Besuch</a></li><li><a href="#">Kontakt</a></li></ul></div>
  </div>
  <div class="bas"><span>© 2026 Confiserie Schiesser</span><span class="legal"><a href="#">Impressum</a><a href="#">Datenschutz</a><a href="#">Cookie-Einstellungen</a><span class="agence">Website erstellt von <a href="https://aurea-media.fr/realisations/confiserie-schiesser/">Aurea Media</a></span></span><span>Marktplatz 19 · Basel</span></div>
</div>
<div class="filigrane" aria-hidden="true">SCHIESSER</div>
</footer>

<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>{{js}}</script>
</body></html>"""
for k, v in {'css': CSS, 'js': JS, 'logo': logo, 'etages': etages, 'pile': pile, 'etapes': etapes, 'dates': dates, 'faq': faq, 'weiter': weiter,
             'fleche': FLECHE, 'ig': IG, 'fb': FB, 'mailicon': MAILI, 'tel': TEL, 'telh': TELH, 'mail': MAIL}.items():
    H = H.replace('{{%s}}' % k, v)
assert '{{' not in H
open(R + '/index.html', 'w', encoding='utf-8').write(H)
print('ok', len(H), sorted(set(re.findall(r'img/([a-z0-9-]+\.jpg)', H))))
