/* Aurea : logos des fournisseurs, clients, comptes et placements, communs à Compta, Revenus et Investissements.
   Ordre : image choisie par vous, logo fourni avec l'application, icône officielle demandée par votre site, sinon les initiales. */
"use strict";
const Logos = (() => {
  // Noms reconnus, puis l'icône fournie ou l'adresse du site. « = » : nom exact seulement. « ~ » : prestataire de paiement, passe après les autres. « $ » : code en bourse.
  const LIST = `claude,claude ai:claude|anthropic:claude|gemini:googlegemini|perplexity:perplexity|mistral,mistral ai:mistralai|=cursor,cursor ai,anysphere:cursor|github copilot:githubcopilot|youtube music,youtubemusic,youtube premium:youtubemusic|youtube:youtube|spotify:spotify|netflix:netflix|=notion,notion labs,notion so:notion|figma:figma
ovh,ovhcloud,$OVH:ovh|ionos,1 1 ionos,1and1:ionos|~google:google|google one,google drive:googledrive|google cloud,google cloud platform:googlecloud|google ads,adwords:googleads|gmail:gmail|github:github|vercel:vercel|netlify:netlify|cloudflare,$NET:cloudflare|wordpress,automattic:wordpress|elementor:elementor
~stripe:stripe|~paypal,$PYPL:paypal|revolut:revolut|=wise,wise payments,transferwise:wise|n26:n26|~apple,~apple com bill,$AAPL:apple|apple music:applemusic|icloud:icloud|=orange,orange business,orange mobile,orange sa,orange internet,$ORA:orange|airbus,$AIR:airbus|renault,$RNO:renault|toyota:toyota|bmw,$BMW:bmw
bitcoin,$BTC:bitcoin|ethereum,ether,$ETH:ethereum|solana,$SOL:solana|ripple,=xrp,$XRP:ripple|cardano,$ADA:cardano.org|chainlink,$LINK:chainlink|polkadot,$DOT:polkadot|dogecoin,$DOGE:dogecoin|litecoin,$LTC:litecoin|binance,=bnb,$BNB:binance|coinbase,$COIN:coinbase
nvidia,$NVDA:nvidia|=amd,advanced micro devices,$AMD:amd|=intel,intel corp,$INTC:intel|tesla,$TSLA:tesla|=meta,meta platforms,meta ads,$META:meta|facebook,facebk:facebook|instagram:instagram|tiktok:tiktok|whatsapp:whatsapp|zoom,zoom us:zoom|dropbox:dropbox|trello:trello|=buffer,buffer plan,buffer inc,buffer com:buffer
brevo,sendinblue:brevo|hubspot:hubspot|zapier:zapier|=make,make com,celonis:make|n8n:n8n|=framer,framer com:framer|webflow:webflow|shopify,$SHOP:shopify|woocommerce:woocommerce.com|godaddy:godaddy|namecheap:namecheap|gandi:gandi|hostinger:hostinger|=uber,uber trip,uber eats,ubereats,uber bv,$UBER:uber|airbnb,$ABNB:airbnb
sncf,sncf connect,ouigo:sncf|air france:airfrance|ikea:ikea|deezer:deezer|envato,themeforest:envato|freepik:freepik|semrush:semrush|=miro,miro com:miro|=linear,linear app:linear|1password,agilebits:1password|bitwarden:bitwarden|nordvpn,nord vpn:nordvpn|proton,protonmail,proton ag:proton|surfshark:surfshark|playstation:playstation
=sap,sap se,$SAP:sap|siemens,$SIE:siemens|=sony,sony group,$SONY:sony|samsung:samsung|=visa,visa inc,$V:visa|mastercard,$MA:mastercard|dhl,$DHL:dhl|~sumup:sumup|carrefour,$CA:carrefour|fnac:fnac|mcdonalds,mcdonald s,$MCD:mcdonalds|elevenlabs:elevenlabs|suno:suno|deepl:deepl|calendly:calendly|lemonsqueezy,lemon squeezy:lemonsqueezy|fiverr:fiverr|=malt,malt community:malt
qonto,olinda:qonto.com|engie,$ENGI:engie.com|edf,electricite de france:particulier.edf.fr|totalenergies,total energies,$TTE:totalenergies.fr|openai,chatgpt:openai.com|microsoft,$MSFT:microsoft.com|linkedin:linkedin.com|~amazon,amzn,$AMZN:amazon.com|aws,amazon web services:aws.amazon.com|adobe,$ADBE:adobe.com|canva:canva.com|slack:slack.com|midjourney:midjourney.com|capcut:capcut.com|shutterstock:shutterstock.com|ahrefs:ahrefs.com|lovable:lovable.dev|twilio:twilio.com|~mollie:mollie.com|o2switch:o2switch.fr|infomaniak:infomaniak.com|rank math:rankmath.com|wp rocket:wp-rocket.me|crisp:crisp.chat|=tally:tally.so
=free,free mobile,free telecom,=iliad:free.fr|sfr:sfr.fr|bouygues telecom:bouyguestelecom.fr|bouygues,$EN:bouygues.com|sosh:sosh.fr|la poste,laposte:laposte.fr|la banque postale:labanquepostale.fr|chronopost:chronopost.fr|colissimo:laposte.fr|leboncoin:leboncoin.fr|doctolib:doctolib.fr|indy:indy.fr|pennylane:pennylane.com|dougs:dougs.fr|legalstart:legalstart.fr|legalplace:legalplace.fr|sedomicilier,se domicilier:sedomicilier.fr|kandbaz:kandbaz.com|digidom:digidom.pro|regus:regus.com|infogreffe:infogreffe.fr|urssaf:urssaf.fr|hiscox:hiscox.fr
axa,$CS:axa.fr|maif:maif.fr|macif:macif.fr|allianz,$ALV:allianz.fr|groupama:groupama.fr|matmut:matmut.fr|generali:generali.fr|alan:alan.com|mma:mma.fr|direct assurance:direct-assurance.fr|swile:swile.co
boursorama,boursobank,bourso bank:boursobank.com|fortuneo:fortuneo.fr|bnp paribas,bnp,$BNP:bnpparibas.com|hello bank:hellobank.fr|societe generale,$GLE:particuliers.sg.fr|credit agricole,$ACA:credit-agricole.fr|lcl,credit lyonnais:lcl.fr|credit mutuel:creditmutuel.fr|=cic,cic banque:cic.fr|banque populaire:banquepopulaire.fr|trade republic:traderepublic.com|degiro:degiro.fr|saxo:home.saxo|linxea:linxea.com|suravenir:suravenir.fr|yomoni:yomoni.fr|nalo:nalo.fr|goodvest:goodvest.fr|bitpanda:bitpanda.com|kraken:kraken.com|ledger:ledger.com|ing:ing.com|bitstack:bitstack-app.com|lydia,sumeria:sumeria.eu
corum:corum.fr|iroko:iroko.eu|remake:remake.fr|sofidy:sofidy.com|primonial:primonial.com|bricks:bricks.co|la premiere brique:lapremierebrique.fr|homunity:homunity.com|anaxago:anaxago.com
amundi,$AMUN:amundi.com|ishares:ishares.com|blackrock,$BLK:blackrock.com|vanguard:vanguard.com|lyxor:amundi.com|bnp paribas easy:bnpparibas-am.com|vaneck:vaneck.eu|invesco:invesco.com|spdr:ssga.com|carmignac:carmignac.com
lvmh,louis vuitton,$MC:lvmh.com|l oreal,loreal,$OR:loreal-paris.fr|hermes,$RMS:hermes.com|kering,$KER:kering.com|danone,$BN:danone.com|sanofi,$SAN:sanofi.com|air liquide,$AI:airliquide.com|schneider electric,$SU:se.com|safran,$SAF:safran.com|thales,$HO:thalesgroup.com|dassault systemes,$DSY:3ds.com|dassault aviation,$AM:dassault-aviation.com|essilorluxottica,$EL:essilorluxottica.com|vinci,$DG:vinci.com|veolia,$VIE:veolia.com|michelin,$ML:michelin.fr|pernod ricard,$RI:pernod-ricard.com|publicis,$PUB:publicisgroupe.com|capgemini,$CAP:capgemini.com|stellantis,$STLAP:stellantis.com|stmicroelectronics,$STMPA:st.com|edenred,$EDEN:edenred.com|eurofins,$ERF:eurofins.com|accor,$AC:accor.com|teleperformance,$TEP:tp.com|arcelormittal,$MT:arcelormittal.com|asml,$ASML:asml.com|rubis,$RUI:rubis.fr|=fdj,fdj united,$FDJU:fdjunited.com|eiffage,$FGR:eiffage.com|orpea,emeis:emeis.com|alstom,$ALO:alstom.com
alphabet,$GOOGL,$GOOG:google|coca cola,$KO:coca-colacompany.com|pepsico,$PEP:pepsico.com|johnson johnson,$JNJ:jnj.com|disney,$DIS:thewaltdisneycompany.com|palantir,$PLTR:palantir.com|broadcom,$AVGO:broadcom.com|novo nordisk:novonordisk.com|nestle:nestle.com|lidl:lidl.fr|aldi:aldi.fr|auchan:auchan.fr|leclerc,e leclerc:e.leclerc|monoprix:courses.monoprix.fr|franprix:franprix.fr|decathlon:decathlon.fr|darty:darty.com|boulanger com:boulanger.com|ldlc:ldlc.com|leroy merlin:leroymerlin.fr|castorama:castorama.fr|action:action.com|ratp,navigo,ile de france mobilites:iledefrance-mobilites.fr|blablacar:blablacar.fr|bolt:bolt.eu|=lime,lime ride:li.me|shell:shell.com|esso:esso.fr|starbucks:starbucks.fr|burger king:burgerking.fr|deliveroo:deliveroo.fr|basic fit:basic-fit.com|fitness park:fitnesspark.fr|canal,canal plus:canalplus.com|disney plus:disneyplus.com|prime video:primevideo.com|navan:navan.com
leyton:leyton.com|vinted:vinted.fr|profil plus:profilplus.fr|profil:profil.fr|gl events:gl-events.com|staffme:staffme.fr|brigad:brigad.co|qapa:qapa.fr|adecco:adecco.fr|manpower:manpower.fr|randstad:randstad.fr|crit interim,=crit:crit-job.com|indeed:indeed.com|france travail,pole emploi:francetravail.fr|=ameli,cpam,assurance maladie:ameli.fr
etsy:etsy.com|rakuten:rakuten.com|cdiscount:cdiscount.com|back market,backmarket:backmarket.fr|momox:momox.fr|easy cash,easycash:easycash.fr|cash converters:cashconverters.fr|depop:depop.com|igraal:igraal.com|poulpeo:poulpeo.com|getaround:getaround.com|allovoisins:allovoisins.com|jobbing com:jobbing.com|stootie:stootie.com|=stuart:stuart.com
superprof:superprof.fr|acadomia:acadomia.fr|completude:completude.com|wecasa:wecasa.fr|yoopies:yoopies.fr|comeup:comeup.com|codeur com,=codeur:codeur.com|upwork:upwork.com|freelancer com:freelancer.com|kicklox:kicklox.com|mooncard:mooncard.co|sodexo:sodexo.fr|accenture:accenture.com|deloitte:deloitte.com|=ey,ernst young:ey.com|pwc:pwc.fr`;
  const DROP = /\b(sas|sasu|sarl|eurl|sa|se|ltd|limited|inc|llc|pbc|gmbh|bv|srl|ireland|france|europe)\b/g;
  const flat = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, " ").trim();
  const norm = (s) => { const a = flat(s); return a.replace(DROP, " ").replace(/\s+/g, " ").trim() || a; };
  const CODE = {}, BRANDS = LIST.split(/[|\n]/).flatMap((x) => { const i = x.lastIndexOf(":"), to = x.slice(i + 1); return x.slice(0, i).split(",").filter((a) => { if (a[0] !== "$") return true; CODE[a.slice(1)] = to; return false; }).map((a) => ({ a: a.replace(/^[=~]/, ""), exact: a[0] === "=", pay: a[0] === "~", to })); }).sort((x, y) => x.pay - y.pay || y.a.length - x.a.length);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const words = (hay, w) => ` ${hay} `.includes(` ${w} `);
  /** Marque reconnue : nom d'une icône fournie ou adresse d'un site. */
  const brand = (name, code) => { const c = String(code || "").toUpperCase().split(/[.:]/)[0]; if (c && CODE[c]) return CODE[c]; const a = flat(name), b = norm(name); return BRANDS.find((x) => x.exact ? a === x.a || b === x.a : words(a, x.a))?.to || null; };
  const DOM = /^(?=.{4,80}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/;
  /** Adresse tapée ou collée par l'utilisateur, ramenée au nom du site. */
  const domain = (s) => { const d = String(s || "").trim().toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/[/?#].*$/, "").replace(/^www\./, "").replace(/:\d+$/, ""); return DOM.test(d) ? d : null; };

  let DB = { v: -1, names: {}, doms: {} }, API = null, ready = false, timer = 0; const ASK = new Set(), FALL = {};
  const own = (name) => { const n = norm(name); if (!n) return null; if (DB.names[n]) return DB.names[n]; const k = Object.keys(DB.names).filter((x) => x.length > 3 && words(n, x)).sort((a, b) => b.length - a.length)[0]; return k ? DB.names[k] : null; };
  const SELF = "@mon-site"; let selfUrl = "";
  const light = (h) => { const n = parseInt(h, 16); return .299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255) > 215; };
  const img = (x) => ({ cls: x.f ? "logo full" : "logo", html: `<img src="${esc(x.i)}" alt="" decoding="async">` });
  function site(d) { const x = DB.doms[d]; if (x) return x.i ? img(x) : null; if (ready && API) { ASK.add(d); clearTimeout(timer); timer = setTimeout(flush, 250); } return null; }
  function find(name, code) {
    const o = own(name); if (o) { if (o.n) return null; if (o.i) return img(o); if (o.d) return site(o.d); }
    if (code === SELF) return img({ i: selfUrl, f: 1 }); // vos propres sites : le logo de votre agence
    const b = brand(name, code); if (!b) return null; if (b.includes(".")) return site(b); const m = typeof MARQUES === "undefined" ? null : MARQUES[b]; if (!m) return null;
    return { cls: light(m[0]) ? "logo night" : "logo", html: `<svg viewBox="0 0 24 24" fill="#${m[0]}"><path d="${m[1]}"/></svg>` };
  }
  /** Pastille : le logo s'il est connu, sinon la pastille habituelle. Elle se met à jour seule quand un logo arrive. */
  function av(name, fallback, code = "", cls = "") {
    const l = find(name, code), k = [name, code, cls].join("\u241f"); FALL[k] = fallback;
    if (!l) return fallback.replace(/^<span /, `<span data-logo="${esc(k)}" `);
    return `<span class="av ${l.cls} ${cls}" data-logo="${esc(k)}" aria-hidden="true">${l.html}</span>`;
  }
  function update() { document.querySelectorAll("[data-logo]").forEach((e) => { const k = e.dataset.logo, [name, code, cls] = k.split("\u241f"); if (FALL[k]) e.outerHTML = av(name, FALL[k], code, cls); }); }
  const save = () => { try { localStorage.setItem("aurea-logos", JSON.stringify(DB)); } catch (e) { /* mémoire pleine ou bloquée : relu au prochain passage */ } };
  function take(d) { if (d && d.names) { DB = { v: d.v, names: d.names || {}, doms: d.doms || {} }; if (Array.isArray(DB.names)) DB.names = {}; if (Array.isArray(DB.doms)) DB.doms = {}; ready = true; save(); update(); } return d; }
  /** Icônes de sites encore inconnues, demandées par petits groupes. */
  async function flush() { const l = [...ASK].slice(0, 4); if (!l.length) return; l.forEach((x) => ASK.delete(x)); try { take(await API("/logos/auto", "POST", { doms: l })); } catch (e) { l.forEach((x) => { DB.doms[x] = {}; }); } if (ASK.size) flush(); }
  async function init(v, api) {
    API = api; try { const c = JSON.parse(localStorage.getItem("aurea-logos")); if (c && c.v === v) { DB = c; ready = true; } } catch (e) { /* rien en mémoire */ }
    if (!ready) try { take(await api("/logos")); } catch (e) { /* les initiales suffisent en attendant */ }
  }

  // ------------------------------------------------------------ choisir un logo
  const mono = (name, code) => UI.mono(name, UI.hue(name), code);
  /** Image ramenée à 128 points dans le navigateur ; f : elle remplit toute la pastille. */
  async function shrink(file) {
    const u = URL.createObjectURL(file); try {
      const i = new Image(); i.src = u; await i.decode(); const S = 128, w = i.naturalWidth || S, h = i.naturalHeight || S, k = Math.min(S / w, S / h), c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d"); x.drawImage(i, (S - w * k) / 2, (S - h * k) / 2, w * k, h * k);
      const p = x.getImageData(0, 0, S, S).data, a = [0, S - 1, S * (S - 1), S * S - 1].every((n) => p[n * 4 + 3] > 250); return { image: c.toDataURL("image/png"), full: a };
    } catch (e) { throw new Error("Cette image est illisible. Essayez un fichier PNG ou JPG."); } finally { URL.revokeObjectURL(u); }
  }
  let TOAST = () => {}, NAME = "", CODE1 = "", AFTER = null;
  const put = async (b) => { take(await API("/logos", "POST", { key: norm(NAME), ...b })); };
  function edit(name, code = "", after = null) {
    NAME = name; CODE1 = code; AFTER = after; const o = DB.names[norm(name)];
    window.openModal(`<h2>Logo de ${esc(name)}</h2><div class="logo-now">${mono(name, code)}<p class="muted small">Le même logo s'affiche dans Compta, Revenus et Investissements.</p></div>
      <label class="btn primary logo-file">Choisir une image<input type="file" accept="image/*" data-lg="file" hidden></label>
      <form data-lg="site" class="logo-site"><label for="lg-d">Ou l'adresse de son site</label><div class="inline"><input id="lg-d" name="d" placeholder="exemple.fr" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="url" required><button>Chercher</button></div><p class="hint">Votre site demande l'icône de cette adresse au service d'icônes de Google. Aucun montant n'est transmis.</p></form>
      <div class="toolbar">${o ? `<button type="button" class="ghost" data-lg="reset">Revenir au logo automatique</button>` : ""}${o?.n ? "" : `<button type="button" class="ghost" data-lg="none">Afficher les initiales</button>`}<button type="button" class="ghost" data-lg="close">Fermer</button></div>`);
  }
  const done = (msg) => { window.closeModal(); TOAST(msg); paint(); if (AFTER) AFTER(); };
  const act = async (b, fn) => { if (b) b.disabled = true; try { await fn(); } catch (e) { TOAST(e.message, true); } if (b) b.disabled = false; };
  /** Réglages : logos choisis, et ajout pour un nom libre. */
  const panel = () => `<h3>Logos</h3><p class="muted">Les marques connues sont reconnues toutes seules. Pour les autres, donnez une image ou l'adresse du site. Votre site demande les icônes une seule fois au service d'icônes de Google, qui reçoit seulement l'adresse de la marque, jamais vos montants.</p>
    ${Object.keys(DB.names).length ? `<ul class="devices logos">${Object.keys(DB.names).sort().map((n) => `<li>${mono(n)}<div><b>${esc(n[0].toUpperCase() + n.slice(1))}</b><div class="small muted">${DB.names[n].n ? "Initiales" : DB.names[n].d ? esc(DB.names[n].d) : "Votre image"}</div></div><button class="ghost sm" data-logo-edit="${esc(n)}">Modifier</button></li>`).join("")}</ul>` : ""}
    <form data-lg="new"><div class="inline"><input name="name" placeholder="Nom du fournisseur ou du client" aria-label="Nom" maxlength="80" required><button>Choisir son logo</button></div></form>`;
  function paint() { const p = typeof document === "undefined" ? null : document.getElementById("socle-logos"); if (p) p.innerHTML = panel(); }
  if (typeof document !== "undefined") {
    document.addEventListener("click", (e) => {
      const b = e.target.closest?.("[data-logo-edit]"); if (b) { e.preventDefault(); e.stopPropagation(); return edit(b.dataset.logoEdit, b.dataset.code || ""); }
      const g = e.target.closest?.("button[data-lg]"); if (!g) return; const k = g.dataset.lg;
      if (k === "close") { window.closeModal(); if (AFTER) AFTER(); } if (k === "none") act(g, async () => { await put({ none: 1 }); done("Les initiales sont affichées"); }); if (k === "reset") act(g, async () => { await put({ reset: 1 }); done("Logo automatique remis"); });
    }, true);
    document.addEventListener("change", (e) => { if (e.target.dataset?.lg !== "file" || !e.target.files[0]) return; const f = e.target.files[0]; act(null, async () => { await put(await shrink(f)); done("Logo enregistré"); }); });
    document.addEventListener("submit", (e) => {
      const f = e.target, k = f.dataset?.lg; if (!k) return; e.preventDefault(); e.stopPropagation();
      if (k === "new") return edit(f.name.value.trim()); const d = domain(f.d.value); if (!d) return TOAST("Tapez une adresse comme exemple.fr", true);
      act($btn(f), async () => { await put({ dom: d }); if (!DB.doms[d]?.i) { throw new Error("Aucune icône trouvée à cette adresse. Choisissez plutôt une image."); } done("Logo trouvé"); });
    }, true);
  }
  const $btn = (f) => f.querySelector("button");
  if (typeof UI !== "undefined") { const m = UI.mono; UI.mono = (name, color, code) => av(name, m(name, color, code), code || ""); }
  return { SELF, set self(u) { selfUrl = u; }, init, find, av, brand, norm, domain, edit, panel, paint, update, set toast(f) { TOAST = f; } };
})();
if (typeof module !== "undefined") module.exports = Logos;
