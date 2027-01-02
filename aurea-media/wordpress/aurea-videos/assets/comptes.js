/* Aurea Vidéos : comptes qui inspirent. Liste, lecture d'un compte, analyse par Claude et comparaison avec vos vidéos. */
"use strict";
const COMPTES = (() => {
  const N = 6, UNE = .065, FIN = .2, POIDS = 130000; // vidéos étudiées de chaque côté, et coût estimé en dollars d'une fiche puis de la comparaison
  let C = null, RUN = null, LOAD = null, ERR = "", adding = false, WAIT = 0, KEY = null;
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), usd = (n) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + NB + "$";
  const here = () => /^#\/(inspiration|compte)/.test(location.hash), again = () => { if (here()) render(true); };
  const list = () => (C?.list || []).filter((c) => !(D.gone || []).includes(c.id)), find = (id) => list().find((c) => c.id === +id), fiche = (id) => C?.fiches[id];
  const load = (force) => LOAD && !force ? LOAD : LOAD = api("comptes").then((r) => { C = r; ERR = ""; return r; }).catch((e) => { LOAD = null; if (e instanceof Auth) { lock(); throw e; } ERR = e.message; throw e; });
  /** Vos propres publications Instagram, dans la même forme que celles d'un autre compte. */
  const mine = () => D.posts.filter((p) => p.net === "instagram" && p.status === "published" && X.v[p.video_id] && !X.v[p.video_id].hidden).map((p) => ({ id: p.ext, vid: p.video_id, type: "video", cap: p.caption, at: p.at, likes: p.likes, com: p.comments, views: p.views, url: p.url }));
  const film = (id) => { for (const c of list()) { const m = c.medias.find((x) => x.id === id); if (m) return { m, c }; } const m = mine().find((x) => x.id === id); return m ? { m, c: null } : null; };
  /** Vidéos retenues. Le site choisit : l'application et Claude parlent ainsi des mêmes. */
  const pick = (l, ids) => { const by = new Map(l.map((m) => [m.id, m])), r = (ids || []).map((i) => by.get(i)).filter(Boolean); return r.length ? r : INSPIRE.choose(l, N); };
  const set = (c) => ({ eux: pick(c.medias, c.pick), moi: pick(mine(), C.moi) }), images = (id) => C?.images?.[id], lien = () => C?.lien || D.ia?.lien || {};
  const todo = (c) => { const s = set(c); return [...s.eux, ...s.moi].filter((m) => !fiche(m.id) || images(m.id)); }, bare = (c) => todo(c).filter((m) => !images(m.id));
  const phrase = (c) => `Avec Aurea Vidéos, analyse le compte @${c.user} et compare le à mes vidéos.`;
  const face = (c, cls = "") => c.img ? `<img class="face ${cls}" src="${esc(c.img)}" alt="" loading="lazy">` : `<span class="face ${cls}">${esc((c.user[0] || "?").toUpperCase())}</span>`;
  const shot = (m) => m.vid ? thumb({ id: m.vid }) : m.img ? `<img class="thumb" src="${esc(m.img)}" alt="" loading="lazy" decoding="async">` : `<div class="thumb">${ic("film")}</div>`;
  const name = (m) => MARCHE.first(m.cap) || "Vidéo du " + dm(dt(m.at)), say = (x, l = "Copier ce texte") => `<div class="say"><span>${esc(x)}</span><button class="icon-btn" data-act="copy" data-t="${esc(x)}" aria-label="${l}">${ic("copy")}</button></div>`;
  const ready = () => D.keys.claude && D.ia?.php && D.ia?.sdk;

  // ---------------------------------------------------------- analyse
  /** Une demande longue. Connexion coupée : le site termine seul, on attend son résultat au lieu de payer deux fois. */
  async function ask(run, path, body, seen) {
    for (let i = 0, slow = 0; ;) {
      let r; try { r = await api(path, body); } catch (e) {
        if (e.code === 429 && slow++ < 4) { run.note = "Claude demande une petite pause"; paint(); for (let k = 0; k < 45 && !run.stop; k++) await wait(1000); run.note = ""; if (run.stop) throw e; continue; }
        if (!e.net && !e.cut) throw e; r = { attente: true };
      }
      if (!r.attente) return r;
      for (let k = 0; k < 30 && !run.stop; k++) { await wait(6000); try { await load(true); } catch (e) { if (e instanceof Auth) throw e; continue; } const x = seen(); if (x) return x; }
      if (run.stop || ++i > 1) throw new Error("La connexion a été coupée. Reprenez : ce qui est fait est gardé.");
    }
  }
  async function video(id) {
    let r; try { r = await fetch(`${BASE}/api/fichier?ext=${encodeURIComponent(id)}`, { credentials: "same-origin", cache: "no-store" }); } catch (e) { throw Object.assign(new Error("Pas de connexion pour le moment."), { net: true }); }
    if (r.status === 401) throw new Auth("Connexion nécessaire."); if (!r.ok || !/^video\//.test(r.headers.get("content-type") || "")) throw new Error("fichier"); return r.blob();
  }
  /** Images clés de la vidéo, sinon sa couverture. */
  async function pictures(it, step, o = {}) {
    if (it.blob) return { ...await INSPIRE.sheets(it.blob, step, o), full: true };
    if (it.m.vid || it.m.file) try { return { ...await INSPIRE.sheets(await video(it.m.id), step, o), full: true }; } catch (e) { if (e instanceof Auth) throw e; }
    const u = it.m.vid ? D.thumbs?.[it.m.vid] : it.m.img; if (!u) throw new Error("Ni la vidéo ni sa couverture ne sont disponibles"); return { sheets: [await INSPIRE.cover(u, o.max)], dur: 0, full: false };
  }
  /** « prep » : les images sont seulement rangées sur le site, où le Claude de l'abonnement viendra les lire. Rien n'est payé. */
  async function study(id, only, prep) {
    if (RUN) return toast("Une analyse est déjà en cours", true); const c = find(id); if (!c) return;
    const run = RUN = { id: c.id, prep: !!prep, one: !!only || !!prep, items: (only || (prep ? bare(c) : todo(c)).map((m) => ({ m }))).map((x) => ({ ...x, st: "" })), stop: false, note: "", cost: 0, end: false }; let film1 = Promise.resolve(), awake = null, fatal = null, i = 0; again();
    try { awake = await navigator.wakeLock?.request("screen"); } catch (e) { /* l'écran pourra s'éteindre */ }
    const work = async () => {
      while (i < run.items.length && !run.stop && !fatal) {
        const it = run.items[i++]; it.st = "images"; paint();
        try {
          const p = film1.then(() => run.stop ? null : pictures(it, (x) => { it.p = x; paint(); }, prep ? { width: 240, max: POIDS } : {})); film1 = p.catch(() => {}); const s = await p; if (!s) break; // une vidéo à la fois : la mémoire d'un téléphone est limitée
          if (prep) { await api("images", { ext: it.m.id, ...s, say: it.say || "" }); it.st = s.full ? "ok" : "cover"; paint(); continue; }
          it.st = "claude"; it.p = 1; paint(); const t0 = fiche(it.m.id)?.at, r = await ask(run, "fiche", { ext: it.m.id, compte: c.id, ...s, say: it.say || "" }, () => { const f = fiche(it.m.id); return f && f.at !== t0 ? { fiche: f, cost: 0 } : null; });
          C.fiches[it.m.id] = { at: new Date().toISOString().slice(0, 19).replace("T", " "), ...r.fiche }; run.cost += r.cost || 0; it.st = s.full ? "ok" : "cover";
        } catch (e) { it.st = "ko"; it.err = e.message; if (e instanceof Auth || [401, 402].includes(e.code) || e.net || (!only && run.items.filter((x) => x.st === "ko").length > 3)) fatal = e; }
        paint();
      }
    };
    await Promise.all([work(), work()]);
    if (!fatal && !run.stop && !run.one) {
      run.end = true; paint(); const t0 = c.done;
      try { const r = await ask(run, "comparaison", { id: c.id }, () => C.list.some((x) => x.id === c.id && x.done !== t0) && { cost: 0 }); run.cost += r.cost || 0; } catch (e) { fatal = e; }
    }
    try { awake?.release(); } catch (e) { /* déjà relâché */ } const ko = run.items.filter((x) => x.st === "ko"), stopped = run.stop; RUN = null; if (fatal instanceof Auth) return lock();
    try { await load(true); } catch (e) { if (e instanceof Auth) return; }
    again(); if (fatal || (only && ko.length)) return toast((fatal || { message: ko[0].err }).message, true);
    if (stopped) return toast(prep ? "Préparation arrêtée. Ce qui est fait est gardé." : "Analyse arrêtée. Ce qui est fait est gardé."); if (prep) return toast(ko.length ? `Images prêtes, ${pl(ko.length, "vidéo ignorée", "vidéos ignorées")}` : "Images prêtes. Il reste à demander à Claude."); toast(only ? "Vidéo analysée. Refaites la comparaison pour en tenir compte." : `Comparaison prête${ko.length ? `, ${pl(ko.length, "vidéo ignorée", "vidéos ignorées")}` : ""}`); if (!only && location.hash.startsWith("#/compte?id=" + c.id)) location.hash = `#/compte?id=${c.id}&v=conseils`;
  }
  function progress() {
    const r = RUN, t = r.items.length + (r.one ? 0 : 1), done = r.items.reduce((a, x) => a + (["ok", "cover", "ko"].includes(x.st) ? 1 : x.st === "claude" ? .55 : x.st === "images" ? (x.p || 0) * .45 : 0), 0), n = r.items.filter((x) => ["ok", "cover", "ko"].includes(x.st)).length, cur = r.items.filter((x) => ["images", "claude"].includes(x.st)), c = find(r.id);
    return `<div class="run-h"><b>${r.stop ? "Arrêt en cours" : r.end ? "Comparaison avec vos vidéos" : r.items.length ? `Vidéo ${fmt(Math.min(n + 1, r.items.length))} sur ${fmt(r.items.length)}` : "Préparation"}</b><button class="sm ghost" data-act="runstop" ${r.stop ? "disabled" : ""}>Arrêter</button></div>
      <div class="runbar" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(done / t * 100)}"><i style="width:${Math.max(2, done / t * 100)}%"></i></div>
      <ul class="runlist">${r.note ? `<li>${ic("clock")}<span>${esc(r.note)}</span></li>` : ""}${r.end ? `<li>${ic("spark")}<span>Claude relit toutes les fiches et rédige vos conseils</span></li>` : cur.map((x) => `<li>${ic(x.st === "images" ? "film" : "spark")}<span><b>${x.m.vid ? "Vous" : "@" + esc(c?.user || "")}</b> ${esc(name(x.m))}<small>${x.st === "images" ? "Lecture des images" : "Analyse par Claude"}</small></span></li>`).join("")}</ul>
      <p class="hint">Gardez l'application ouverte. En cas de coupure, ${r.prep ? "la préparation" : "l'analyse"} reprend où elle s'est arrêtée.${r.cost ? ` Dépensé pour l'instant : ${usd(r.cost)}.` : ""}</p>`;
  }
  function paint() { const e = $("#run"); if (e && RUN) e.innerHTML = progress(); }

  // ---------------------------------------------------------- liste
  const status = (c) => RUN?.id === c.id ? `<span class="badge b-info">En cours</span>` : c.result ? `<span class="badge b-ok">Comparé</span>` : `<span class="badge">À comparer</span>`;
  const V1 = {};
  V1.inspiration = () => {
    if (!C && !ERR) { load().then(again).catch(again); return ["Inspiration", `<div class="skeleton" style="height:220px"></div>`]; }
    if (!C) return ["Inspiration", empty("alert", "Liste indisponible", esc(ERR), `<button class="primary" data-act="insreload">Réessayer</button>`)];
    const l = list(), m = INSPIRE.stats(mine(), Date.now(), dt);
    const form = `<form id="cf" class="addc"><label for="cn">Compte Instagram à étudier</label><div class="inline"><input id="cn" name="name" required maxlength="200" placeholder="@nom.du.compte" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="primary" ${adding ? "disabled" : ""}>${adding ? "Lecture..." : "Ajouter"}</button></div><p class="hint">Le nom du compte ou l'adresse de son profil. Il doit être public et professionnel (créateur ou entreprise) : Meta ne laisse pas lire les comptes personnels.</p></form>`;
    if (!D.keys.meta) return ["Inspiration", empty("eye", "Connectez d'abord Instagram", "La lecture d'un autre compte passe par votre clé Meta.", `<a class="btn primary" href="#/reglages">Connecter</a>`)];
    return ["Inspiration", `<div class="panel panel-pad">${form}</div>${l.length ? `<div class="when"><h2>Comptes suivis</h2><span class="small muted">${pl(l.length, "compte")}</span></div><ul class="vlist">${l.map((c) => { const s = INSPIRE.stats(c.medias, Date.now(), dt); return `<li><a class="vrow crow" href="#/compte?id=${c.id}">${face(c)}<div><b>${esc(c.name || "@" + c.user)}</b><span class="small muted">@${esc(c.user)}, ${short(c.followers)} abonnés</span><div class="nets" style="margin-top:8px">${status(c)}</div></div><div class="r"><b>${s.views === null ? short(s.react || 0) : short(s.views)}</b><span class="small muted">${s.views === null ? "réactions par vidéo" : "vues par vidéo"}</span></div></a></li>`; }).join("")}</ul>${m.views !== null ? `<p class="hint">À titre de repère, vos vidéos font ${short(m.views)} vues sur Instagram.</p>` : ""}`
      : `<h2>Ce que vous obtenez</h2><ol class="how"><li><b>Ses vidéos, décortiquées</b><span>Accroche, visuels, trame, rythme et phrase de fin, pour ses vidéos les plus vues et ses plus récentes.</span></li><li><b>Une comparaison avec les vôtres</b><span>Point par point : ce que ce compte fait, ce que vous faites, et ce qu'il faut changer.</span></li><li><b>Une vidéo prête à tourner</b><span>Des accroches et des phrases de fin écrites pour vous, et un script complet plan par plan.</span></li></ol>`}`];
  };

  // ---------------------------------------------------------- un compte
  const GAP = { fort: ["b-bad", "Grand écart"], moyen: ["b-warn", "Écart moyen"], faible: ["b-info", "Petit écart"], "en avance": ["b-ok", "Vous êtes devant"] };
  const versus = (l) => `<div class="versus">${l.filter((x) => x[1] !== null && x[2] !== null).map(([t, a, b, f, d]) => { const mx = Math.max(a, b, 1e-9); return `<div><div class="t"><b>${t}</b>${d ? `<span class="small muted">${d}</span>` : ""}</div><div class="v"><span>Ce compte</span><i style="width:${Math.max(1.5, a / mx * 100)}%"></i><b>${f(a)}</b></div><div class="v me"><span>Vous</span><i style="width:${Math.max(1.5, b / mx * 100)}%"></i><b>${f(b)}</b></div></div>`; }).join("")}</div>`;
  /** Bouton discret pour qui a aussi une clé payée à l'usage. */
  const paid = (c) => ready() ? `<p class="hint">Ou <button class="lien" data-act="study" data-id="${c.id}">lancer l'analyse avec votre clé payante</button>, environ ${usd(todo(c).length * UNE + FIN)}.</p>` : "";
  const step = (n, ok, t, d, b = "") => `<li class="${ok ? "ok" : ""}"><span class="no">${ok ? ic("check") : n}</span><div><b>${t}</b>${d ? `<span class="small muted">${d}</span>` : ""}${b}</div></li>`;
  function offer(c, redo) {
    const s = set(c), n = s.eux.length + s.moi.length, left = todo(c), sans = bare(c), l = lien(), lu = n - left.length;
    if (!s.eux.length) return `<p class="says">${ic("alert")}<span>Aucune vidéo dans les 50 dernières publications de ce compte : il n'y a rien à analyser.</span></p>`;
    if (!s.moi.length) return `<p class="says">${ic("alert")}<span>Aucune de vos vidéos Instagram n'est encore lue par l'application. Touchez Actualiser, puis revenez ici.</span></p>`;
    const ask = `<div class="say"><span>${esc(phrase(c))}</span><button class="icon-btn" data-act="demande" data-id="${c.id}" aria-label="Copier la demande">${ic("copy")}</button></div><div class="bt"><a class="btn ${sans.length || !l.vu ? "" : "primary"}" data-ask="${c.id}" href="https://claude.ai/new?q=${encodeURIComponent(phrase(c))}" target="_blank" rel="noopener">${ic("spark")}Ouvrir Claude</a></div>`;
    return `<div class="panel panel-pad offer"><h2>${redo ? "Refaire la comparaison" : "Faire analyser par votre Claude"}</h2><p class="muted">Le Claude de votre abonnement regarde ${pl(s.eux.length, "vidéo")} de ce compte et ${fmt(s.moi.length)} des vôtres, puis range ses conseils ici. Aucun paiement en plus.</p>
      <ol class="etapes">${step(1, !!l.vu, l.vu ? "Claude est relié" : "Relier Claude", l.vu ? "Dernier passage " + ago(l.vu) : "Une seule fois, pour toutes vos analyses", l.vu ? "" : `<div class="bt"><button class="primary" data-act="lien">Relier</button></div>`)}
      ${step(2, !sans.length, sans.length ? "Préparer les images" : "Images prêtes", sans.length ? `${pl(sans.length, "vidéo")} à préparer sur cet appareil` : lu ? `${pl(lu, "vidéo déjà analysée", "vidéos déjà analysées")}` : "", sans.length ? `<div class="bt"><button class="${l.vu ? "primary" : ""}" data-act="prep" data-id="${c.id}">Préparer</button></div>` : "")}
      ${step(3, false, WAIT === c.id ? "Claude travaille" : "Demander à Claude", WAIT === c.id ? `${fmt(lu)} vidéos lues sur ${fmt(n)}. Les conseils apparaîtront ici.` : "Dans une conversation Claude, sur iPhone ou sur PC", ask)}</ol>${paid(c)}</div>`;
  }
  const TABS = { conseils: "Conseils", tourner: "À tourner", compte: "Compte", videos: "Vidéos" };
  const W = {};
  W.conseils = (c) => { const r = c.result, left = todo(c).length;
    return `<div class="panel panel-pad brief"><p>${esc(r.resume)}</p></div>
      <h2>À changer en premier</h2><ol class="prios">${r.priorites.map((p) => `<li><b>${esc(p.titre)}</b><span class="muted">${esc(p.pourquoi)}</span><p>${esc(p.comment)}</p></li>`).join("")}</ol>
      ${panel("Ligne éditoriale", `<div class="duel"><div><h3>Ce compte</h3><p>${esc(r.ligne.eux)}</p></div><div><h3>Vous</h3><p>${esc(r.ligne.moi)}</p></div></div><p class="do">${ic("target")}<span>${esc(r.ligne.faire)}</span></p>`)}
      <h2>Point par point</h2><div class="axes">${r.axes.map((a, i) => { const g = GAP[a.ecart] || ["", a.ecart]; return `<details class="axe" ${i < 2 ? "open" : ""}><summary><b>${esc(a.axe)}</b><span class="badge ${g[0]}">${esc(g[1])}</span></summary><div class="duel"><div><h3>Ce compte</h3><p>${esc(a.eux)}</p></div><div><h3>Vous</h3><p>${esc(a.moi)}</p></div></div><p class="do">${ic("target")}<span>${esc(a.faire)}</span></p>${a.exemple ? say(a.exemple, "Copier l'exemple") : ""}${a.preuve ? `<p class="hint">${esc(a.preuve)}</p>` : ""}</details>`; }).join("")}</div>
      ${r.forces.length ? panel("Ce que vous faites déjà bien", `<ul class="points ok">${r.forces.map((x) => point({ t: x }, "check")).join("")}</ul>`) : ""}
      <p class="hint">${esc(r.prudence)} Comparaison du ${dm(dt(c.done))}, sur ${pl(r.n[0], "vidéo")} de ce compte et ${fmt(r.n[1])} des vôtres.${c.cost ? ` Dépensé pour ce compte : ${usd(c.cost)}.` : ""}</p>
      ${RUN?.id === c.id ? "" : `<details class="more"><summary>Refaire la comparaison${left ? `, ${pl(left, "nouvelle vidéo", "nouvelles vidéos")}` : ""}</summary>${offer(c, true)}</details>`}`; };
  const script = (v) => [v.titre, "", `Accroche : ${v.accroche}`, "", ...v.plans.flatMap((p) => [p.temps, `Image : ${p.image}`, `Voix : ${p.voix}`, ...(p.ecran ? [`Texte à l'écran : ${p.ecran}`] : []), ""]), `Fin : ${v.fin}`, "", "Légende :", v.legende].join("\n");
  W.tourner = (c) => { const r = c.result, v = r.video, hk = (l, t) => `<ol class="hooks">${l.map((x) => `<li><div><b>${esc(x.texte)}</b><span class="small muted">${esc(x.pourquoi)}</span></div><button class="icon-btn" data-act="copy" data-t="${esc(x.texte)}" aria-label="${t}">${ic("copy")}</button></li>`).join("")}</ol>`;
    return `<div class="panel panel-pad scr"><div class="chart-head"><h2>${esc(v.titre)}</h2><button class="sm primary" data-act="copy" data-t="${esc(script(v))}">${ic("copy")}Tout copier</button></div><h3>Accroche</h3>${say(v.accroche, "Copier l'accroche")}
        <h3>Plan par plan</h3><ol class="plans">${v.plans.map((p) => `<li><span class="tm">${esc(p.temps)}</span><div><b>${esc(p.voix)}</b><span class="muted">${esc(p.image)}</span>${p.ecran ? `<span class="ecr">${esc(p.ecran)}</span>` : ""}</div></li>`).join("")}</ol>
        <h3>Phrase de fin</h3>${say(v.fin, "Copier la phrase de fin")}<h3>Légende</h3><div class="say cap2"><span>${esc(v.legende)}</span><button class="icon-btn" data-act="copy" data-t="${esc(v.legende)}" aria-label="Copier la légende">${ic("copy")}</button></div>
        <div class="bt"><button class="sm" data-act="idea" data-n="${esc(v.titre.slice(0, 80))}" data-to="keep">Garder dans mes idées</button></div></div>
      ${panel("Accroches pour vous", hk(r.accroches, "Copier l'accroche"))}${panel("Phrases de fin pour vous", hk(r.fins, "Copier la phrase"))}
      ${panel("Sa façon de construire une vidéo", `<ol class="next">${r.recette.map((x) => `<li><b>${esc(x.etape)}</b><br><span class="muted">${esc(x.detail)}</span></li>`).join("")}</ol>`)}
      <p class="hint">Ces textes sont écrits par Claude à partir de vos sujets. Relisez les avant de tourner, et vérifiez chaque promesse faite à vos clients.</p>`; };
  W.compte = (c) => { const a = INSPIRE.stats(c.medias, Date.now(), dt), b = INSPIRE.stats(mine(), Date.now(), dt), g = INSPIRE.ctas(c.medias), h = INSPIRE.ctas(mine()), top = INSPIRE.rank(c.medias).slice(0, 6), one = (n) => fmt(n, n < 10 ? 1 : 0), cl = (l) => l.length ? `<ul class="points">${l.slice(0, 5).map((x) => point({ t: x.label, d: x.words.length ? "Mots demandés : " + x.words.slice(0, 5).join(", ") : "", x: `<span class="chip">${fmt(x.share * 100)}${NB}%</span>` }, x.type ? "chat" : "clock")).join("")}</ul>` : `<p class="muted">Aucune vidéo lue.</p>`;
    return `${panel("Ses chiffres et les vôtres", versus([["Vues par vidéo", a.views, b.views, short, "Une vidéo sur deux fait mieux"], ["Commentaires pour 1 000 vues", a.com, b.com, one], ["J'aime pour 1 000 vues", a.likes, b.likes, one], ["Publications par semaine", a.week, b.week, one, "Sur les deux derniers mois"]] ) + (a.views === null ? `<p class="says">${ic("alert")}<span>Ce compte masque ses vues : ses vidéos sont classées par j'aime et commentaires.</span></p>` : `<p class="hint">Les vues comptent aussi les publicités éventuelles de ce compte : Meta ne les distingue pas.</p>`))}
      <div class="split">${panel("Ce qu'il demande de faire", cl(g))}${panel("Ce que vous demandez", cl(h))}</div>
      ${top.length ? panel("Les premières phrases de ses meilleures légendes", `<ol class="hooks">${top.map((r) => `<li><div><b>${esc(name(r.m))}</b><span class="small muted">${r.m.views === null ? `${short((r.m.likes || 0) + (r.m.com || 0))} réactions` : `${short(r.m.views)} vues`}</span></div>${r.x ? `<span class="chip ${r.x >= 1.95 ? "gold" : ""}">${xtxt(r.x)}</span>` : ""}</li>`).join("")}</ol>`) : ""}`; };
  const frow = (m, x) => { const f = fiche(m.id); return `<li><button class="vrow" data-act="film" data-e="${esc(m.id)}">${shot(m)}<div><b>${esc(m.vid ? X.v[m.vid].title : name(m))}</b><span class="small muted">${dm(dt(m.at))}, ${short(m.com || 0)}${NB}commentaire${(m.com || 0) > 1 ? "s" : ""}</span>${images(m.id) ? `<span class="small muted">Images prêtes</span>` : f ? `<span class="small ok2">${f.full ? "Analysée" : "Analysée sur sa couverture"}</span>` : ""}</div><div class="r">${x ? `<span class="chip ${x >= 1.95 ? "gold" : ""}">${xtxt(x)}</span>` : ""}<span class="small muted">${m.views === null ? `${short((m.likes || 0) + (m.com || 0))} réactions` : `${short(m.views)} vues`}</span></div></button></li>`; };
  W.videos = (c) => { const l = INSPIRE.rank(c.medias), me = INSPIRE.rank(mine()).filter((r) => fiche(r.m.id));
    return `<div class="when"><h2>Ses vidéos, de la plus vue à la moins vue</h2></div><ul class="vlist">${l.slice(0, 20).map((r) => frow(r.m, r.x)).join("")}</ul>${me.length ? `<div class="when"><h2>Vos vidéos analysées</h2></div><ul class="vlist">${me.map((r) => frow(r.m, r.x)).join("")}</ul>` : ""}<p class="hint">Le chiffre compare chaque vidéo à la vidéo type du même compte. Touchez une vidéo pour voir sa fiche.</p>`; };
  V1.compte = (q) => {
    if (!C && !ERR) { load().then(again).catch(again); return ["Compte", `<div class="skeleton" style="height:220px"></div>`]; }
    const c = find(q.id); if (!c) return ["Compte", empty("eye", C ? "Ce compte n'est plus suivi" : "Compte indisponible", esc(ERR), `<a class="btn" href="#/inspiration">Tous les comptes</a>`)];
    const has = !!c.result, keys = has ? ["conseils", "tourner", "compte", "videos"] : ["compte", "videos"], t = keys.includes(q.v) ? q.v : keys[0], run = RUN?.id === c.id;
    return ["@" + c.user, `<a class="back" href="#/inspiration">${ic("left")}Tous les comptes</a><div class="vhead chead">${face(c, "xl")}<div><h2>${esc(c.name || "@" + c.user)}</h2><span class="muted small">${short(c.followers)} abonnés, ${fmt(c.posts)} publications. Lu ${ago(c.at)}</span></div></div><div class="nets cbt"><a class="btn sm" href="https://www.instagram.com/${encodeURIComponent(c.user)}/" target="_blank" rel="noopener">${ic("external")}Instagram</a><button class="sm" data-act="cread" data-id="${c.id}">${ic("refresh")}Relire</button><button class="sm ghost" data-act="cdrop" data-id="${c.id}">Retirer</button></div>
      ${run ? `<div class="panel panel-pad runbox" id="run">${progress()}</div>` : has ? "" : offer(c)}<div class="toolbar ctabs">${seg(keys.map((k) => [k, TABS[k]]), t, (k) => `#/compte?id=${c.id}&v=${k}`)}</div>${W[t](c)}`];
  };

  // ---------------------------------------------------------- fiche d'une vidéo
  function sheet(id) {
    const x = film(id); if (!x) return; const { m, c } = x, f = fiche(id), back = c || find(+new URLSearchParams(location.hash.split("?")[1]).get("id")), dl = (l) => `<dl class="fd">${l.filter((y) => y[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`;
    openModal(`<h2>${esc(m.vid ? X.v[m.vid].title : name(m))}</h2><p class="muted small">${c ? "@" + esc(c.user) : "Votre vidéo"}, ${fday(dt(m.at), { day: "numeric", month: "long" })} : ${m.views === null ? "" : `${fmt(m.views)} vues, `}${fmt(m.likes || 0)} j'aime, ${pl(m.com || 0, "commentaire")}</p>
      ${f ? `${f.full ? "" : `<p class="says">${ic("alert")}<span>Instagram ne donne pas cette vidéo. Seules la couverture et la légende ont été lues : la trame et la fin sont des suppositions.</span></p>`}
        <h3>Accroche</h3>${f.accroche.texte ? `<p class="quote">« ${esc(f.accroche.texte)} »</p>` : ""}${dl([["Type", f.accroche.type], ["À l'image", f.accroche.visuel], ["Effet", f.accroche.effet]])}
        <h3>Trame${f.duree ? `, ${sec(f.duree)}` : ""}</h3><ol class="plans">${f.trame.map((p) => `<li><span class="tm">${esc(p.temps)}</span><div><b>${esc(p.role)}</b><span class="muted">${esc(p.image)}</span>${p.texte ? `<span class="ecr">${esc(p.texte)}</span>` : ""}</div></li>`).join("")}</ol>
        <h3>Visuels</h3>${dl([["Style", f.visuel.style], ["Décor", f.visuel.decor], ["Personnages", f.visuel.personnages], ["Cadrage", f.visuel.cadrage], ["Lumière", f.visuel.lumiere], ["Texte à l'écran", f.visuel.texte_ecran], ["Rythme", f.visuel.rythme], ["IA", f.ia], ["Ton", f.ton]])}
        <h3>Phrase de fin</h3>${f.fin.texte ? `<p class="quote">« ${esc(f.fin.texte)} »</p>` : ""}${dl([["Type", f.fin.type], ["En échange", f.fin.offre]])}
        <h3>Ce qui peut expliquer son résultat</h3><ul class="points ok">${f.forces.map((y) => point({ t: y }, "check")).join("")}</ul>${f.limite ? `<p class="hint">${esc(f.limite)}</p>` : ""}` : `<p class="muted">${esc(m.cap.slice(0, 600)) || "Pas de légende."}</p>`}
      ${!RUN && back ? `<details class="more"><summary>${f ? "Refaire avec le fichier de la vidéo" : "Ajouter le fichier de la vidéo"}</summary><form id="ff" data-e="${esc(id)}" data-c="${back.id}"><div class="field"><label for="fv">Fichier vidéo de cet appareil${m.vid || m.file ? " (facultatif)" : ""}</label><input id="fv" name="file" type="file" accept="video/*"></div><div class="field"><label for="fs">Ce qui est dit dans la vidéo (facultatif)</label><textarea id="fs" name="say" maxlength="6000" placeholder="Claude n'entend pas le son. Collez ici les paroles si elles ne sont pas écrites à l'image."></textarea></div><p class="hint">Le fichier reste sur votre appareil, seules quelques images sont gardées. Demandez ensuite l'analyse à Claude.</p><div class="actions"><button class="primary">Préparer les images</button></div></form></details>` : ""}
      <div class="actions"><button type="button" data-act="close">Fermer</button>${m.url ? `<a class="btn" href="${esc(m.url)}" target="_blank" rel="noopener">${ic("external")}Voir la vidéo</a>` : ""}</div>`);
  }
  async function add(n) {
    if (adding) return; adding = true; const b = $("#cf button"); if (b) { b.disabled = true; b.textContent = "Lecture..."; }
    try { const r = await api("compte", { name: n }); await load(true); adding = false; location.hash = "#/compte?id=" + r.compte.id; toast(`@${r.compte.user} est ajouté`); } catch (e) { adding = false; if (e instanceof Auth) return lock(); const b2 = $("#cf button"); if (b2) { b2.disabled = false; b2.textContent = "Ajouter"; } toast(e.message, true); }
  }
  async function demande(id) { const c = find(id); if (!c) return; try { await navigator.clipboard.writeText(phrase(c)); toast("Demande copiée. Collez la dans Claude."); } catch (e) { /* la demande reste affichée */ } WAIT = c.id; setTimeout(again, 600); }
  /** Relier le Claude de l'abonnement : adresse et clé à coller dans ses connecteurs. */
  function modal() {
    const l = lien(), cp = (t, x) => `<div class="field"><label>${t}</label><div class="say"><span class="mono">${esc(x)}</span><button class="icon-btn" data-act="copy" data-t="${esc(x)}" aria-label="Copier">${ic("copy")}</button></div></div>`;
    openModal((`<h2>Relier votre Claude</h2>${l.vu ? `<p class="says sure">${ic("check")}<span>Claude est relié. Dernier passage ${ago(l.vu)}, ${l.par === "conversation" ? "depuis une conversation déjà reliée au site" : "par le connecteur"}.</span></p>` : ""}
      ${KEY ? `<ol class="steps-list"><li>Ouvrez <a href="https://claude.ai/customize/connectors" target="_blank" rel="noopener">vos connecteurs Claude</a>, touchez « + », puis « Ajouter un connecteur personnalisé » (Add custom connector).</li><li>Collez cette adresse et continuez.${cp("Adresse", KEY.adresse)}</li><li>Pour la connexion (Sign in method), choisissez « Clé API » (API key), collez cette clé et choisissez l'envoi « x-api-key ».${cp("Clé", KEY.cle)}</li><li>Validez avec « Ajouter ». C'est tout.</li></ol><p class="hint">La clé ne sera plus affichée. Ne la donnez à personne d'autre que votre Claude.</p><p class="says" id="lw">${ic("clock")}<span>En attente du premier passage de Claude</span></p>`
      : `<p>C'est votre Claude habituel, sur iPhone et sur PC, qui fera l'analyse. Il n'y a rien à payer en plus : l'analyse compte dans l'utilisation normale de votre abonnement.</p><ul class="points">${[["check", "Il lit les comptes suivis, les images préparées et les chiffres de vos vidéos Instagram."], ["check", "Il range ici ses fiches et ses conseils."], ["alert", "Il ne peut rien publier, rien supprimer, et ne voit aucune de vos clés."]].map((x) => point({ t: x[1] }, x[0])).join("")}</ul><button class="primary" data-act="lienkey">${l.cle ? "Créer une nouvelle clé" : "Créer ma clé"}</button>${l.cle ? `<p class="hint">Une clé existe déjà. En créer une nouvelle remplace l'ancienne.</p>` : ""}`}
      <details class="more"><summary>Autres réglages</summary><div class="bt"><button class="sm" data-act="key" data-k="claude">${D.keys.claude ? "Changer la clé payante" : "Utiliser une clé payée à l'usage"}</button>${l.cle || l.vu ? `<button class="sm ghost" data-act="liencut">Couper l'accès de Claude</button>` : ""}</div></details>
      <div class="actions"><button type="button" data-act="close">Fermer</button></div>`).replace(/« /g, "«" + NB).replace(/ »/g, NB + "»"));
  }
  /** Tant que Claude travaille dans sa propre fenêtre, la page se met à jour toute seule. */
  let busy = false;
  async function watch() {
    if (busy || RUN || !D || !C || document.hidden) return; const lw = $("#lw"), id = +(/^#\/compte\?id=(\d+)/.exec(location.hash)?.[1] || 0), c = find(id);
    if (!lw && !(c && (WAIT === id || (lien().vu && todo(c).length)))) return; busy = true;
    try {
      const a = JSON.stringify([c?.done, lien().vu && 1, Object.keys(C.fiches).length, Object.keys(C.images || {}).length]), t0 = c?.done; await load(true); const n = find(id), b = JSON.stringify([n?.done, lien().vu && 1, Object.keys(C.fiches).length, Object.keys(C.images || {}).length]);
      if (lw && lien().vu) { KEY = null; D.ia.lien = lien(); closeModal(); toast("Claude est relié"); again(); } else if (n && n.done !== t0) { WAIT = 0; toast("Vos conseils sont prêts"); if (location.hash === `#/compte?id=${id}&v=conseils`) again(); else location.hash = `#/compte?id=${id}&v=conseils`; } else if (a !== b && !$("#modal").classList.contains("open") && !document.activeElement?.matches("input, textarea")) again();
    } catch (e) { /* nouvel essai au prochain passage */ } finally { busy = false; }
  }
  setInterval(watch, 8000); document.addEventListener("visibilitychange", watch);
  const A1 = {
    insreload: () => { ERR = ""; render(); }, film: (d) => sheet(d.e), runstop: () => { if (RUN) { RUN.stop = true; paint(); } },
    study: (d) => { const c = find(d.id); if (!c) return; const n = todo(c).length, cost = n * UNE + FIN; openModal(`<h2>Lancer l'analyse ?</h2><p>Les images clés de ${n ? pl(n, "vidéo") : "vos vidéos, déjà analysées,"}, leurs légendes et leurs chiffres sont envoyés à Claude, le service d'Anthropic.</p><p>Coût estimé : <b>environ ${usd(cost)}</b>, prélevé sur le crédit de votre clé. Le montant réel s'affiche à la fin.</p><p class="hint">Une vidéo déjà analysée n'est jamais payée deux fois. Gardez l'application ouverte pendant l'analyse, de préférence en Wi-Fi.</p><div class="actions"><button data-act="close">Annuler</button><button class="primary" data-act="studygo" data-id="${c.id}">Lancer</button></div>`); },
    studygo: (d) => { closeModal(); study(d.id); }, prep: (d) => { study(d.id, null, true); },
    demande: (d) => demande(d.id),
    lien: () => modal(), lienkey: () => run(async () => { KEY = await api("lien", {}); await load(true).catch(() => {}); modal(); }),
    liencut: () => run(async () => { KEY = null; await api("lien/drop", {}); closeModal(); await load(true).catch(() => {}); await refresh(); toast("Claude n'a plus accès à l'application"); }),
    cread: (d) => run(async () => { const c = find(d.id); toast("Lecture du compte..."); await api("compte", { name: c.user }); await load(true); again(); toast("Chiffres à jour"); }),
    cdrop: (d) => { const c = find(d.id); if (RUN?.id === c.id) return toast("Arrêtez d'abord l'analyse en cours", true); location.hash = "#/inspiration"; later(`@${c.user} est retiré`, { path: "compte/drop", body: { id: c.id }, apply: () => { D.gone = [...(D.gone || []), c.id]; }, done: () => { if (C) C.list = C.list.filter((x) => x.id !== c.id); } }); },
    cleia: () => run(async () => { await api("key", { net: "claude", compta: true }); closeModal(); await refresh(); render(true); toast("Claude est connecté"); }),
  };
  document.addEventListener("submit", (e) => {
    const f = e.target; if (f.id === "cf") add(new FormData(f).get("name"));
    if (f.id === "ff") { const v = new FormData(f), file = v.get("file"), x = film(f.dataset.e), blob = file && file.size ? file : null; if (!x) return; if (!blob && !x.m.vid && !x.m.file && !x.m.img) return toast("Choisissez le fichier de la vidéo", true); closeModal(); study(f.dataset.c, [{ m: x.m, blob, say: String(v.get("say") || "").trim() }], true); }
  });
  document.addEventListener("click", (e) => { const a = e.target.closest("a[data-ask]"); if (a) demande(a.dataset.ask); }); // un vrai lien : l'iPhone peut ouvrir l'application Claude
  addEventListener("beforeunload", (e) => { if (RUN && !RUN.stop) e.preventDefault(); });
  return { V: V1, A: A1, lien, clear: () => { C = null; KEY = null; WAIT = 0; LOAD = null; ERR = ""; if (RUN) RUN.stop = true; } };
})();
