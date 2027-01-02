/* Aurea Vidéos : analyse automatique. Calculs seuls, sans affichage : vidéos qui percent, ce qui les distingue, diagnostic de chacune, départs en flèche.
   Tout part de MARCHE.read : chaque publication y est déjà comparée à celles du même réseau sorties à la même période. */
"use strict";
const ANALYSE = (() => {
  const M = typeof MARCHE !== "undefined" ? MARCHE : require("./marche.js");
  const NB = "\u00a0", DAY = 864e5, NEAR = 16, mean = (l) => l.reduce((a, x) => a + x, 0) / l.length, median = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const NETS = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube" };
  const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], low = (s) => s ? s[0].toLowerCase() + s.slice(1) : s;
  const MOMENTS = [["matin", "le matin, avant 11 h", 11], ["midi", "vers midi, de 11 h à 14 h", 14], ["aprem", "l'après midi, de 14 h à 17 h", 17], ["soir", "en fin de journée, de 17 h à 20 h", 20], ["nuit", "après 20 h", 25]];

  // ------------------------------------------------------------ mesures d'une vidéo, comparées à d'habitude
  /** Ce que chaque mesure raconte. inv : plus c'est bas, mieux c'est. */
  const MES = {
    skip: { t: "Accroche", get: (p) => { const x = +p.extra?.skip; return x > 0 ? (x <= 1 ? x * 100 : x) : null; }, inv: true, u: "pct", n: "passent vite" },
    avg: { t: "Durée vue", get: (p) => +p.extra?.avg > 0 ? +p.extra.avg : null, u: "sec", n: "regardées en moyenne" },
    like: { t: "J'aime", get: (p) => rate(p, p.likes), u: "pct1", n: "de j'aime" },
    comment: { t: "Commentaires", get: (p) => rate(p, p.comments), u: "pct1", n: "de commentaires" },
    share: { t: "Partages", get: (p) => p.net === "youtube" ? null : rate(p, p.shares), u: "pct1", n: "de partages" },
    save: { t: "Enregistrements", get: (p) => p.net === "instagram" ? rate(p, p.saves) : null, u: "pct1", n: "d'enregistrements" },
  };
  const rate = (p, n) => p.views >= 50 ? (n || 0) / p.views * 100 : null;
  /** Mesure de chaque publication face à la médiane de ses voisines sur le même réseau, puis moyenne par vidéo. */
  function measure(rows) {
    const by = {}; rows.forEach((r) => r.posts.forEach((x) => (by[x.p.net] ||= []).push(x)));
    const out = new Map(rows.map((r) => [r, {}]));
    for (const [k, d] of Object.entries(MES)) {
      const rel = new Map();
      Object.values(by).forEach((l) => { const w = l.map((x) => [x, d.get(x.p)]).filter((y) => y[1] !== null); if (w.length < M.MIN) return; const soft = d.u === "pct1" ? .15 : d.u === "pct" ? 2 : .5;
        w.forEach(([x, v]) => { const ref = median(w.filter((y) => y[0] !== x).sort((a, b) => Math.abs(a[0].t - x.t) - Math.abs(b[0].t - x.t)).slice(0, NEAR).map((y) => y[1])); rel.set(x, { net: x.p.net, v, ref, rel: Math.log((v + soft) / (ref + soft)) * (d.inv ? -1 : 1) }); }); });
      rows.forEach((r) => { const l = r.posts.map((x) => rel.get(x)).filter(Boolean); if (l.length) out.get(r)[k] = { rel: mean(l.map((x) => x.rel)), best: l.sort((a, b) => Math.abs(b.rel) - Math.abs(a.rel))[0], l }; });
    }
    return out;
  }

  // ------------------------------------------------------------ choix faits pour chaque vidéo
  const words = (s) => M.norm(s).split(" ").filter(Boolean).length;
  const CALL = /(?:^|[^\p{L}])(commente[sz]?|en commentaire|dis moi|dites moi|enregistre[sz]?|sauvegarde[sz]?|partage[sz]?|abonne[sz]?|identifie[sz]?|envoie moi|écris moi)(?![\p{L}])/iu;
  /** Liste des choix d'une vidéo : [clé, famille du choix, phrase]. */
  function choices(r, i, l, date, med) {
    const f = [], d = date(r.v.at), h = d.getHours() + d.getMinutes() / 60, cap = r.v.cap || "", hook = r.hook?.text || "", tags = (cap.match(/#[^\s#]+/g) || []).length, w = words(cap.replace(/#[^\s#]+/g, "")), prev = l[i - 1];
    if (r.job && r.job.fam !== "Autres métiers") f.push(["fam:" + r.job.fam, "sujet", `Les métiers « ${r.job.fam} »`]);
    if (r.hook) f.push(["hook:" + r.hook.key, "accroche", `L'accroche « ${hook} »`]);
    f.push(["day:" + (d.getDay() + 6) % 7, "jour", `Publier le ${JOURS[(d.getDay() + 6) % 7]}`]); const m = MOMENTS.find((x) => h < x[2]); f.push(["time:" + m[0], "heure", `Publier ${m[1]}`]);
    if (hook) { if (/\?/.test(hook)) f.push(["q", "phrase", "Une question dans l'accroche"]); if (/\d/.test(hook)) f.push(["num", "phrase", "Un chiffre dans l'accroche"]); if (/\b(erreurs?|arr[êe]te[sz]?|jamais|stop|perds?|perdez|ne fais pas)(?![\p{L}])/iu.test(hook)) f.push(["warn", "phrase", "Une mise en garde dans l'accroche"]); if (words(hook) <= 8) f.push(["short", "phrase", "Une accroche de huit mots ou moins"]); if (/(?:^|[^\p{L}])(tu|te|toi|ton|ta|tes|t['’])(?![\p{L}])/iu.test(hook)) f.push(["tu", "phrase", "Parler directement à la personne (tu, ton, tes)"]); }
    if (CALL.test(cap)) f.push(["call", "texte", "Un appel à commenter, enregistrer ou partager"]);
    if (med.w > 0) f.push(w > med.w ? ["long", "texte", `Un texte de plus de ${Math.round(med.w)} mots`] : ["brief", "texte", `Un texte de ${Math.round(med.w)} mots ou moins`]);
    if (med.tags > 0) f.push(tags > med.tags ? ["tags", "texte", `Plus de ${Math.round(med.tags)} mots dièse`] : ["fewtags", "texte", `${Math.round(med.tags)} mots dièse ou moins`]);
    const len = r.posts.map((x) => +x.p.extra?.length).find((x) => x > 0); if (len && med.len > 0) f.push(len > med.len ? ["vlong", "durée", `Une vidéo de plus de ${Math.round(med.len)} secondes`] : ["vshort", "durée", `Une vidéo de ${Math.round(med.len)} secondes ou moins`]);
    if (prev) { const g = (d - date(prev.v.at)) / DAY; f.push(g < 1.5 ? ["daily", "rythme", "Publier le lendemain d'une autre vidéo"] : g >= 3 ? ["pause", "rythme", "Publier après une pause de trois jours ou plus"] : ["two", "rythme", "Publier un jour sur deux"]); }
    return f;
  }

  // ------------------------------------------------------------ ce qui fait vraiment la différence
  /** Test d'un choix : écart entre les vidéos qui l'ont et les autres, et solidité de cet écart. */
  function effect(vals, has) {
    const a = vals.filter((x, i) => has[i]), b = vals.filter((x, i) => !has[i]); if (a.length < 3 || b.length < 3) return null;
    const vr = (l) => { const m = mean(l); return l.reduce((s, x) => s + (x - m) ** 2, 0); }, df = a.length + b.length - 2, sd = Math.max(.15, Math.sqrt((vr(a) + vr(b)) / df)), diff = mean(a) - mean(b);
    return { diff, t: diff / (sd * Math.sqrt(1 / a.length + 1 / b.length)) / (1 + 1 / df), n: a.length };
  }
  /** Le choix le plus fort d'abord, puis son effet est retiré avant de chercher le suivant : deux choix toujours faits ensemble ne comptent pas double.
      Plus on teste de choix, plus la barre monte, sinon le hasard finirait toujours par donner un gagnant. */
  const KIND = ["accroche", "sujet", "jour", "heure", "durée", "phrase", "texte", "rythme"];
  function findings(rows, list) {
    const keys = new Map(); list.forEach((f, i) => f.forEach(([k, g, t]) => { if (!keys.has(k)) keys.set(k, { k, g, t, on: new Set() }); keys.get(k).on.add(i); }));
    const N = rows.length, seen = new Set(), sig = (x) => { const s = rows.map((r, i) => x.on.has(i) ? 1 : 0); return (s[0] ? s : s.map((y) => 1 - y)).join(""); }; // mêmes vidéos, ou exact contraire : une seule façon de le dire, la plus concrète
    const pool = [...keys.values()].filter((x) => x.on.size >= 3 && N - x.on.size >= 3).sort((a, b) => KIND.indexOf(a.g) - KIND.indexOf(b.g)).filter((x) => { const s = sig(x); return !seen.has(s) && seen.add(s); });
    const bar = Math.max(2.4, Math.sqrt(2 * Math.log(Math.max(2, pool.length))) + .55), out = []; let vals = rows.map((r) => r.s);
    const used = new Set();
    for (let n = 0; n < 8; n++) {
      let best = null; pool.forEach((x) => { if (used.has(x.k)) return; const e = effect(vals, rows.map((r, i) => x.on.has(i))); if (e && Math.abs(e.diff) > .13 && (!best || Math.abs(e.t) > Math.abs(best.t))) best = { ...x, ...e, text: x.t }; });
      if (!best || Math.abs(best.t) < bar * .88) break; used.add(best.k);
      vals = vals.map((v, i) => best.on.has(i) ? v - best.diff : v); out.push({ key: best.k, kind: best.g, text: best.text, n: best.n, up: (Math.exp(best.diff) - 1) * 100, level: Math.abs(best.t) >= bar ? "net" : "tendance", on: best.on });
    }
    return out;
  }
  /** Choix bien plus fréquents chez les vidéos qui percent que chez les autres. */
  function common(list, hits) {
    const H = [...hits]; if (H.length < 3) return []; const keys = new Map(), others = list.length - H.length; list.forEach((f, i) => f.forEach(([k, g, t]) => { if (!keys.has(k)) keys.set(k, { key: k, kind: g, text: t, a: 0, b: 0, on: [] }); keys.get(k)[hits.has(i) ? "a" : "b"]++; keys.get(k).on.push(i); }));
    const seen = new Set(); return [...keys.values()].sort((x, y) => KIND.indexOf(x.kind) - KIND.indexOf(y.kind)).filter((x) => { const s = x.on.join(); return !seen.has(s) && seen.add(s); }).map((x) => ({ ...x, n: H.length, share: x.a / H.length, base: others ? x.b / others : 0 })).filter((x) => x.a >= 3 && x.share >= .5 && x.share >= x.base * 1.4 && x.share - x.base >= .25).sort((a, b) => (b.share - b.base) - (a.share - a.base)).slice(0, 4);
  }
  /** Rang de Spearman : la mesure monte t elle en même temps que les vues ? */
  function links(rows, mes) {
    const rk = (l) => { const o = l.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), r = []; for (let i = 0; i < o.length;) { let j = i; while (j < o.length && o[j][0] === o[i][0]) j++; for (let k = i; k < j; k++) r[o[k][1]] = (i + j - 1) / 2; i = j; } return r; };
    return Object.keys(MES).map((k) => { const l = rows.filter((r) => mes.get(r)[k]); if (l.length < 8) return null; const a = rk(l.map((r) => mes.get(r)[k].rel)), b = rk(l.map((r) => r.s)), ma = mean(a), mb = mean(b), c = a.reduce((s, x, i) => s + (x - ma) * (b[i] - mb), 0), va = a.reduce((s, x) => s + (x - ma) ** 2, 0), vb = b.reduce((s, x) => s + (x - mb) ** 2, 0); if (!va || !vb) return null; const rho = c / Math.sqrt(va * vb); return { key: k, t: MES[k].t, rho, n: l.length, sure: Math.abs(rho) * Math.sqrt((l.length - 2) / Math.max(.05, 1 - rho * rho)) > 2.6 }; }).filter(Boolean).sort((a, b) => b.rho - a.rho);
  }

  // ------------------------------------------------------------ lecture complète
  const factor = (s) => Math.exp(s);
  /** Au moins deux fois plus de vues que d'habitude, et nettement hors de vos variations normales. */
  function level(s, sp) { const z = (s - sp.m) / sp.sd; return s >= Math.log(2) && z >= 1.5 ? (s >= Math.log(4) ? "explose" : "perce") : s <= -Math.log(2) && z <= -1.5 ? "rate" : s > .18 ? "bien" : s < -.18 ? "faible" : "normal"; }
  function run(videos, { now = Date.now(), date, net = "" }) {
    const R = M.read(videos, { net, now, date }), rows = [...R.rows].sort((a, b) => a.v.at.localeCompare(b.v.at)), n = rows.length; if (n < M.MIN) return { n, rows, young: young(videos, { now, date, net }), few: true };
    const S = rows.map((r) => r.s), m = median(S), sp = { m, sd: Math.max(.25, 1.4826 * median(S.map((x) => Math.abs(x - m)))) }, mes = measure(rows);
    const med = { w: median(rows.map((r) => words((r.v.cap || "").replace(/#[^\s#]+/g, "")))), tags: median(rows.map((r) => ((r.v.cap || "").match(/#[^\s#]+/g) || []).length)), len: (() => { const l = rows.map((r) => r.posts.map((x) => +x.p.extra?.length).find((x) => x > 0)).filter(Boolean); return l.length >= 6 ? median(l) : 0; })() };
    const list = rows.map((r, i) => choices(r, i, rows, date, med)), order = [...rows].sort((a, b) => b.s - a.s);
    rows.forEach((r) => { r.level = level(r.s, sp); r.x = factor(r.s); r.rank = order.indexOf(r) + 1; r.m = mes.get(r); r.nets = r.posts.map((p) => ({ net: p.p.net, s: p.s, x: factor(p.s), views: p.p.views })).sort((a, b) => b.s - a.s); });
    const top = order.filter((r) => ["perce", "explose"].includes(r.level)), solo = rows.filter((r) => !top.includes(r) && r.nets.length > 1 && r.nets[0].x >= 3 && r.nets[0].s - mean(r.nets.slice(1).map((x) => x.s)) > Math.log(2)).sort((a, b) => b.nets[0].s - a.nets[0].s), hits = new Set(top.map((r) => rows.indexOf(r))), total = rows.reduce((a, r) => a + r.views, 0);
    const F = findings(rows, list), recent = rows.slice(-10), before = rows.slice(-20, -10);
    return { n, rows, order, top, flop: order.filter((r) => r.level === "rate").reverse(), solo, share: total ? top.reduce((a, r) => a + r.views, 0) / total : 0, total, good: F.filter((x) => x.up > 0), bad: F.filter((x) => x.up < 0), common: common(list, hits), links: links(rows, mes), choices: new Map(rows.map((r, i) => [r, list[i]])), index: new Map(rows.map((r, i) => [r, i])), trend: trend(videos, { now, date, net }), best: hooks(rows), tests: tests(rows, list, F), young: young(videos, { now, date, net }), waiting: R.young, spread: sp, recent, before };
  }
  /** Progression : vues par vidéo des dix dernières face aux dix d'avant, réseau par réseau, pour ne pas mélanger les tailles. */
  function trend(videos, { now, date, net }) {
    const by = {}; videos.forEach((v) => v.pub.forEach((p) => { if (p.net === "google" || !p.fresh || (net && p.net !== net) || now - date(p.at) < M.WAIT * DAY) return; (by[p.net] ||= []).push(p); }));
    const l = Object.entries(by).map(([k, a]) => { a.sort((x, y) => y.at.localeCompare(x.at)); const n = Math.min(10, a.length >> 1); if (n < 4) return null; const A = median(a.slice(0, n).map((p) => p.views)), B = median(a.slice(n, 2 * n).map((p) => p.views)); return { net: k, n, now: A, was: B, up: (A - B) / Math.max(1, B) * 100, s: Math.log((A + 5) / (B + 5)) }; }).filter(Boolean);
    return l.length ? { nets: l.sort((a, b) => b.s - a.s), up: (Math.exp(mean(l.map((x) => x.s))) - 1) * 100, n: Math.max(...l.map((x) => x.n)) } : null;
  }
  /** Classement des accroches : les vues, avec un léger bonus quand les gens restent dans les premières secondes. Une accroche vue une seule fois est ramenée vers la moyenne. */
  function hooks(rows) {
    return M.group(rows, (r) => r.hook?.key, (k, l) => [...l].sort((a, b) => b.v.at.localeCompare(a.v.at))[0].hook.text).map((g) => { const sk = g.list.map((r) => r.m?.skip?.rel).filter((x) => x !== undefined), hold = sk.length ? mean(sk) : 0; return { ...g, hold: sk.length ? hold : null, score: (g.s * g.n + hold * .3 * g.n) / (g.n + 1.5), x: factor(g.s), open: g.list.some((r) => r.hook.open), top: [...g.list].sort((a, b) => b.s - a.s)[0] }; }).sort((a, b) => b.score - a.score);
  }
  /** Pistes à vérifier : prometteuses mais vues trop peu de fois, ou jamais essayées. */
  function tests(rows, list, found) {
    const m = new Map(), known = new Set(found.map((f) => f.key)), out = []; list.forEach((f, i) => f.forEach(([k, g, t]) => { if (!["accroche", "sujet", "jour", "heure"].includes(g)) return; if (!m.has(k)) m.set(k, { key: k, kind: g, text: t, l: [] }); m.get(k).l.push(rows[i].s); }));
    [...m.values()].filter((x) => x.l.length <= 2 && !known.has(x.key) && mean(x.l) > .4).sort((a, b) => mean(b.l) * b.l.length - mean(a.l) * a.l.length).slice(0, 3).forEach((x) => out.push({ kind: x.kind, text: x.text, why: `${x.l.length > 1 ? "Deux vidéos" : "Une seule vidéo"}, ${fx(factor(mean(x.l)))} vos vues habituelles`, todo: `Refaites la ${x.l.length > 1 ? "une fois" : "deux fois"} pour en être sûr.` }));
    const days = new Set([...m.keys()].filter((k) => k.startsWith("day:")).map((k) => +k.slice(4))), no = JOURS.filter((d, i) => !days.has(i)); if (rows.length >= 12 && no.length && no.length < 4) out.push({ kind: "jour", text: `Publier le ${no[no.length - 1]}`, why: "Jamais essayé", todo: "Trois vidéos suffisent pour comparer." });
    if (rows.length >= 9 && [...m.keys()].filter((k) => k.startsWith("time:")).length === 1) out.push({ kind: "heure", text: "Changer d'heure", why: "Toutes vos vidéos sortent au même moment", todo: "Essayez un autre moment de la journée sur trois vidéos." });
    if (rows.length >= 9 && [...m.keys()].filter((k) => k.startsWith("hook:")).length === 1) out.push({ kind: "accroche", text: "Une deuxième accroche", why: "Toutes vos vidéos commencent par la même phrase", todo: "Essayez en une autre sur trois métiers." });
    return out;
  }

  // ------------------------------------------------------------ vidéos toutes récentes
  /** Une vidéo de moins de trois jours est comparée aux autres au même âge, grâce aux relevés quotidiens (p.first : vues en fin de jour 0, 1, 2 et 3). */
  function young(videos, { now, date, net = "" }) {
    const by = {}, day = (d) => { const x = new Date(d); return Math.round(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / DAY); }; videos.forEach((v) => v.pub.forEach((p) => { if (p.net === "google" || !p.fresh || (net && p.net !== net)) return; (by[p.net] ||= []).push({ v, p, t: +date(p.at) }); }));
    const out = new Map(); Object.values(by).forEach((l) => l.forEach((x) => { if (now - x.t >= M.WAIT * DAY || now - x.t < 2 * 36e5) return; const k = day(now) - day(x.t), ref = l.filter((y) => y !== x && y.t < x.t && y.p.first?.[k] > 0).sort((a, b) => b.t - a.t).slice(0, NEAR).map((y) => y.p.first[k]); if (ref.length < M.MIN) return; if (!out.has(x.v.id)) out.set(x.v.id, { v: x.v, l: [] }); const r = median(ref); out.get(x.v.id).l.push({ net: x.p.net, views: x.p.views, ref: r, s: Math.log((x.p.views + 5) / (r + 5)) }); }));
    return [...out.values()].map((o) => { const s = mean(o.l.map((x) => x.s)); return { ...o, s, x: factor(s), hot: s >= Math.log(2) && o.l.reduce((a, x) => a + x.views, 0) >= 100, l: o.l.sort((a, b) => b.s - a.s) }; }).sort((a, b) => b.s - a.s);
  }

  // ------------------------------------------------------------ mots
  const nf = (n, d = 0) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: d }).format(n);
  const fx = (x) => x >= 1.95 ? `${nf(x, x < 10 ? 1 : 0)} fois` : `${x >= 1 ? "+" : ""}${nf((x - 1) * 100)}${NB}% sur`, val = (k, v) => MES[k].u === "sec" ? nf(v, 1) + NB + "s" : nf(v, MES[k].u === "pct1" ? (v < 1 ? 2 : 1) : 0) + NB + "%";
  const LEVEL = { explose: ["Explose", "gold"], perce: ["Perce", "gold"], bien: ["Au dessus de d'habitude", "ok"], normal: ["Comme d'habitude", ""], faible: ["En dessous de d'habitude", "warn"], rate: ["Bien en dessous", "bad"] };
  /** Diagnostic d'une vidéo : ce qui a bien marché, ce qui a freiné, et quoi faire ensuite. */
  function diagnose(r, A) {
    const plus = [], minus = [], next = [], m = r.m || {}, hit = ["perce", "explose"].includes(r.level), low1 = ["faible", "rate"].includes(r.level), i = A.index.get(r);
    const say = (k, up, down, cut = .16) => { const x = m[k]; if (!x || Math.abs(x.rel) < cut) return; const b = x.best, t = `${val(k, b.v)} contre ${val(k, b.ref)} d'habitude sur ${NETS[b.net]}`; (x.rel > 0 ? plus : minus).push({ k, w: Math.abs(x.rel), t: x.rel > 0 ? up : down, d: t }); };
    say("skip", "L'accroche retient", "L'accroche laisse partir", .1); say("avg", "Les gens regardent plus longtemps", "Les gens décrochent plus tôt", .1); say("share", "Très partagée", "Peu partagée", .35); say("save", "Souvent enregistrée", "Peu enregistrée", .35); say("comment", "Elle fait réagir en commentaire", "Peu de commentaires", .35); say("like", "Beaucoup de j'aime", "Peu de j'aime", .3);
    [...A.good, ...A.bad].forEach((f) => { if (f.on.has(i)) (f.up > 0 ? plus : minus).push({ k: f.key, w: Math.abs(Math.log(1 + f.up / 100)) * (f.level === "net" ? 1.2 : .7), t: f.text, d: `En général ${f.up > 0 ? "+" : ""}${nf(f.up)}${NB}% de vues chez vous${f.level === "net" ? "" : ", à confirmer"}` }); });
    if (r.nets.length > 1 && r.nets[0].s - r.nets[r.nets.length - 1].s > Math.log(2.2)) { const a = r.nets[0], b = r.nets[r.nets.length - 1]; if (a.s > .3) plus.push({ k: "net", w: .5, t: `Elle a surtout pris sur ${NETS[a.net]}`, d: `${fx(a.x)} vos vues habituelles` }); if (b.s < -.3) minus.push({ k: "net2", w: .4, t: `Elle n'a pas pris sur ${NETS[b.net]}`, d: `${nf((b.x - 1) * 100)}${NB}% par rapport à d'habitude` }); }
    plus.sort((a, b) => b.w - a.w); minus.sort((a, b) => b.w - a.w); const bad = (k) => minus.some((x) => x.k === k), good = (k) => plus.some((x) => x.k === k);
    if (hit) { if (r.hook) next.push({ t: r.hook.open ? "Refaites la même accroche sur un autre métier, pendant qu'elle marche." : "Refaites une vidéo avec la même première phrase, pendant qu'elle marche.", hook: r.hook.open ? r.hook.text : "" }); const w = r.nets.filter((x) => x.s < 0)[0]; if (w) next.push({ t: `Republiez la sur ${NETS[w.net]} avec une autre première phrase : elle y a fait moins que d'habitude.` }); next.push({ t: "Épinglez la en haut de votre profil et répondez aux commentaires : elle amène de nouvelles personnes." }); }
    else {
      if (bad("skip")) next.push({ t: "Retournez seulement les trois premières secondes : annoncez le bénéfice dès le premier mot, puis republiez." }); else if (bad("avg") && !good("skip")) next.push({ t: "Raccourcissez : l'accroche ne suffit pas à garder les gens jusqu'au bout." }); else if (good("skip") && bad("avg")) next.push({ t: "L'accroche marche, la suite moins : donnez la réponse plus tôt et coupez les temps morts." });
      if (low1 && (good("skip") || good("avg") || good("save") || good("share"))) next.push({ t: "Le contenu plaît à ceux qui l'ont vue. Republiez la un autre jour avec une nouvelle accroche." });
      const b = A.best.find((x) => x.open && x.s > .1 && x.key !== r.hook?.key); if (low1 && b) next.push({ t: "Essayez ce sujet avec votre meilleure accroche.", hook: b.label });
      if (!next.length) next.push({ t: low1 ? "Rien ne ressort nettement : passez à la suivante, une vidéo en dessous fait partie du jeu." : "Dans vos habitudes. Gardez l'accroche si vous voulez la comparer sur un autre métier." });
    }
    return { label: LEVEL[r.level][0], tone: LEVEL[r.level][1], x: r.x, rank: r.rank, n: A.n, plus: plus.slice(0, 5), minus: minus.slice(0, 4), next: next.slice(0, 3), measures: Object.entries(m).map(([k, x]) => ({ k, t: MES[k].t, rel: x.rel, v: val(k, x.best.v), ref: val(k, x.best.ref), net: x.best.net })) };
  }
  /** Phrases de tête : ce qu'il faut retenir, le plus utile d'abord. */
  function lessons(A) {
    const l = [], net = (x) => x.level === "net", g = A.good.find(net) || A.good[0], b = A.bad.find(net);
    if (g) l.push(["up", g.text, `${nf(g.up)}${NB}% de vues en plus que sans, sur ${g.n} vidéos${net(g) ? "" : ", à confirmer"}`]);
    if (b) l.push(["down", b.text, `${nf(-b.up)}${NB}% de vues en moins que sans, sur ${b.n} vidéos`]);
    const k = A.links.find((x) => x.sure && x.rho > .4); if (k) l.push(["link", { skip: "Tout se joue dans les premières secondes", avg: "Vos succès sont les vidéos regardées le plus longtemps", share: "Vos succès sont les vidéos que l'on partage", save: "Vos succès sont les vidéos que l'on enregistre", comment: "Vos succès sont les vidéos que l'on commente", like: "Vos succès sont les vidéos que l'on aime le plus" }[k.key], "C'est la mesure qui suit le mieux vos vues"]);
    return l;
  }
  return { run, diagnose, lessons, findings, common, hooks, young, trend, level, measure, choices, LEVEL, MES, NETS, fx, val, factor };
})();
if (typeof module !== "undefined") module.exports = ANALYSE;
