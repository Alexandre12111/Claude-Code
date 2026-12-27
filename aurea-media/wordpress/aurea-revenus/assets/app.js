"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const nf = (d) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
const eur = (c, d = 2) => c === null || c === undefined ? "n. c." : nf(d).format(c / 100) + "\u00a0€";
const eur0 = (c) => eur(c, 0);
const hrs = (c) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(c / 100) + "\u00a0h";
const mName = (m, o = { month: "long", year: "numeric" }) => { const s = new Date(m + "-15T12:00:00").toLocaleDateString("fr-FR", o); return s[0].toUpperCase() + s.slice(1); };
const num = (v) => { const s = String(v ?? "").replace(/[\s€]/g, "").replace(",", "."); if (s === "") return 0; const n = Number(s); if (!Number.isFinite(n)) throw new Error(`« ${v} » n'est pas un nombre.`); return Math.round(n * 100); };
const dec = (c) => c ? String(c / 100).replace(".", ",") : "";

const P = { down: "M6 9l6 6 6-6", compass: "M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5z", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z", home: "M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6", calendar: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4", layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5", trend: "M3 17l6-6 4 4 8-9M15 6h6v6", sliders: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4",
  plus: "M12 5v14M5 12h14", sun: "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4", moon: "M20 14A8 8 0 1110 4a6.5 6.5 0 0010 10z", external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6", menu: "M4 7h16M4 12h16M4 17h16", book: "M5 4h14v16H5zM9 4v16", left: "M15 5l-7 7 7 7", right: "M9 5l7 7-7 7", check: "M5 12l5 5 9-10", alert: "M12 3l10 18H2zM12 10v5M12 18v.5", x: "M6 6l12 12M18 6L6 18", info: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v5M12 7.5v.5", sparkles: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16v4M17 18h4", play: "M7 4.5v15l12-7.5z", coin: "M12 3a9 9 0 100 18 9 9 0 000-18zM14.8 9A3.4 3.4 0 009 11.8a3.4 3.4 0 005.8 2.6M8 11.2h4.5M8 13h4", copy: "M8 8h12v12H8zM16 8V4H4v12h4", up: "M12 16V4M7 9l5-5 5 5M4 20h16" };
const ic = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const icons = () => $$("i[data-i]").forEach((e) => { e.outerHTML = ic(e.dataset.i); });

let D = null;
async function api(path, opts = {}) {
  const o = { credentials: "same-origin", method: opts.method || "GET", headers: {} };
  if (opts.form) o.body = opts.form; else if (opts.body) { o.body = JSON.stringify(opts.body); o.headers["Content-Type"] = "application/json"; }
  const r = await Socle.call((n) => fetch(RV.root.replace(/\/$/, "") + path, { ...o, headers: { ...o.headers, "X-WP-Nonce": n } }), o.method !== "GET");
  let j = null; try { j = await r.json(); } catch (e) { /* réponse vide */ }
  if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? "Session expirée, reconnexion…" : (j && j.message) || `Erreur ${r.status}`);
  return j;
}
function toast(t, err) { const e = document.createElement("div"); e.className = "toast" + (err ? " err" : ""); e.innerHTML = ic(err ? "alert" : "check") + `<span>${esc(t)}</span>`; $("#toasts").append(e); setTimeout(() => e.remove(), err ? 7000 : 3200); }
async function load() { D = RV.data || await api("/all"); RV.data = null; D.src = Object.fromEntries(D.sources.map((s) => [s.id, s])); }
const again = () => load().then(render);
async function act(fn, ok) { Socle.start(); try { const r = await fn(); await load(); closeModal(); render(); if (ok) Socle.done(ok, again); return r; } catch (e) { toast(e.message, true); return null; } }

function openModal(html) { $("#modal-body").innerHTML = html; $("#modal").classList.add("open"); const f = $("#modal-body input:not([type=hidden]), #modal-body select"); if (f && matchMedia("(min-width: 901px)").matches) f.focus(); }
function closeModal() { $("#modal").classList.remove("open"); $("#modal-body").innerHTML = ""; }

// ------------------------------------------------------------ graphiques et chiffres : base commune (ui.js)
const { big, chip, chart, draw, legend, tipRow, donut, ring } = UI;

// ------------------------------------------------------------ éléments communs
const EYE = `<button class="ghost icon eye" data-act="hide" aria-label="Masquer ou afficher les montants" title="Masquer ou afficher les montants">${ic("eye")}</button>`;
/** Bandeau principal : o.label, o.value (centimes), o.sub, o.side, o.chart, o.foot. */
const hero = (o) => `<section class="hero-panel"><div class="hero-top"><div><div class="hero-label">${o.label}${EYE}</div><div class="hero-value" data-hv>${big(o.value)}</div><div class="hero-sub" data-hs>${o.sub}</div></div>${o.side || ""}</div>${o.chart || ""}${o.foot ? `<div class="hero-foot">${o.foot}</div>` : ""}</section>`;
/** Couleur fixe par catégorie de revenu, pastille aux initiales de la source. */
const COL = (k) => UI.HUES[Math.max(0, Object.keys(D.categories).indexOf(k)) % 6], mySite = (s) => s.category === "freelance" ? Logos.SELF : "", avS = (id, cls) => UI.mono(D.src[id].name, COL(D.src[id].category), mySite(D.src[id]));
const seg = (l, cur, href) => `<div class="seg">${l.map(([k, t]) => `<a class="btn sm" href="${href(k)}" ${String(k) === String(cur) ? 'aria-current="true"' : ""}>${esc(t)}</a>`).join("")}</div>`;
const pct = (d) => `${d > 0 ? "▲ +" : d < 0 ? "▼ " : ""}${nf(1).format(d * 100)}\u00a0%`;
const card = (label, value, sub = "", hero) => `<div class="card ${hero ? "hero" : ""}"><div class="label">${label}</div><div class="value">${value}</div><div class="sub">${sub}</div></div>`;
const delta = (a, b, txt) => { const d = Calc.delta(a, b); if (d === null) return ""; const p = Math.round(d * 1000) / 10; return `<span class="delta ${p >= 0 ? "up" : "down"}">${p >= 0 ? "▲ +" : "▼ "}${nf(1).format(p)}\u00a0%</span> ${esc(txt)}`; };
const catName = (k) => D.categories[k] || "Autre", kindTag = (k) => k === "salaire" ? "" : " · " + (Calc.KINDS[k] || "Selon le revenu");
const rank = (rows, fmt, href) => { const max = Math.max(1, ...rows.map((r) => r.v)); return `<div class="rank">${rows.map((r) => `<div class="row"><span class="name" title="${esc(r.name)}">${esc(r.name)}</span><span class="num"><b>${fmt(r.v)}</b>${r.sub ? ` <span class="muted small">${r.sub}</span>` : ""}</span><div class="track"><div style="width:${Math.max(0, r.v) / max * 100}%"></div></div></div>`).join("") || `<p class="muted">Rien à afficher.</p>`}</div>`; };
const panel = (title, body, extra = "") => `<div class="chart-panel"><div class="chart-head"><h2>${title}</h2>${extra}</div>${body}</div>`;
const emptyState = () => `<div class="panel empty">${ic("trend")}<b>Vos revenus apparaîtront ici</b><span>Importez votre fichier Google Sheets pour retrouver tout votre historique, ou ajoutez un premier revenu.</span><div class="toolbar"><a class="btn primary" href="#/reglages">Importer mon fichier</a><button data-act="add">Ajouter un revenu</button></div></div>`;
const pendingHtml = (l) => l.length ? `<div class="panel pending"><h2>À confirmer <span class="count">${l.length}</span></h2><ul class="issues">${l.map((p) => { const k = `data-id="${p.source_id}" data-m="${p.month}"`; return `<li>${avS(p.source_id)}<span><b>${esc(D.src[p.source_id].name)}</b>, ${mName(p.month).toLowerCase()}\u00a0: ${eur(p.net_cents)}${p.hours_c ? `, ${hrs(p.hours_c)}` : ""}${p.daily ? `<div class="small muted">${p.sessions} jours ouvrés. Corrigez si vous avez pris des congés.</div>` : `<div class="small muted">Comme en ${mName(p.from).toLowerCase()}.</div>`}</span><span class="pbtn"><button class="sm primary" data-act="confirm" ${k}>Confirmer</button><button class="sm" data-act="fix" ${k}>Corriger</button><button class="sm ghost" data-act="skip" ${k}>Pas ce mois ci</button></span></li>`; }).join("")}</ul></div>` : "";
const pend = (d) => Calc.pending(D, D.today).find((p) => p.source_id === +d.id && p.month === d.m);
const years = () => [...new Set(D.entries.map((e) => e.month.slice(0, 4)))].sort().reverse();

// ------------------------------------------------------------ vues
const V = {};
V.accueil = (q) => {
  const ys = years(); if (!ys.length) return ["Vue d'ensemble", emptyState()];
  const y = ys.includes(q.annee) ? q.annee : ys[0], t = Calc.year(D, +y), by = Calc.byMonth(D.entries), list = D.entries.filter((e) => e.month.startsWith(y)), py = +y - 1;
  const vs = t.compared && t.compared < t.months ? `vs ${py} (${t.compared} mois comparés)` : `vs ${py}`, cmp = (k) => t.prev ? delta(t.cur[k], t.prev[k], vs) : "";
  const items = Calc.yearMonths(+y).map((m) => { const c = by[m] ? Calc.sum(by[m]) : null, pm = Calc.shift(m, -12), p = by[pm] ? Calc.sum(by[pm]) : null; return { m, c, p }; });
  const short = (m) => mName(m, { month: "short" }).replace(".", "").slice(0, 4), goal = D.settings.objectif_cents;
  const srcs = Calc.bySource(list, D.sources), cats = Calc.byCategory(list, D.sources);
  const sus = Calc.suspects(D.entries).filter((e) => e.month.startsWith(y));
  const none = list.filter((e) => !e.hours_c && e.hours_ok === null && ["freelance", "job"].includes(D.src[e.source_id].category));
  const todo = [...sus.map((e) => `<li><span class="badge b-warn">Heures</span><span>${esc(D.src[e.source_id].name)}, ${mName(e.month)} : ${hrs(e.hours_c)} contre ${hrs(e.usual)} d'habitude.</span><span class="pbtn"><button class="sm primary" data-act="hoursok" data-id="${e.id}">C'est correct</button><button class="sm" data-act="edit" data-id="${e.id}">Corriger</button></span></li>`),
    ...(none.length ? [`<li><span class="badge b-info">À compléter</span><span>${none.length} mission(s) sans heures : elles ne comptent pas dans votre revenu par heure.</span><button class="sm" data-act="nohours" data-year="${y}">Voir</button></li>`] : [])];
  const d = t.prev ? Calc.delta(t.cur.net, t.prev.net) : null, hv = (i) => ({ v: big(i.c ? i.c.net : 0), s: `<b>${mName(i.m)}</b>${i.c && i.p && i.p.net ? `${chip(i.c.net - i.p.net, pct(Calc.delta(i.c.net, i.p.net)))}<span>vs ${py}</span>` : i.c ? "" : "<span>Rien de saisi</span>"}` });
  return ["Vue d'ensemble", `${Socle.invite()}${hero({ label: `Revenu net ${y}`, value: t.net, sub: `${d === null ? "" : `${chip(d, pct(d))}<span>${vs}</span>`}<span>${t.months} mois saisis</span>`,
      chart: chart("c1", { lead: true, label: `Revenu net par mois en ${y}`, stack: items.map((i) => ({ l: short(i.m), parts: [["--bar", i.c ? i.c.net : 0]], ghost: t.prev && i.p ? i.p.net : 0, href: "#/mois?m=" + i.m, tip: `<b>${mName(i.m)}</b>${i.c ? tipRow("--bar", y, eur(i.c.net)) : "Rien de saisi"}${i.p ? tipRow("--bar-prev", String(py), eur(i.p.net)) : ""}` })), hero: items.map(hv) }),
      foot: t.prev ? legend([["--bar", y, "sq"], ["--bar-prev", String(py), "sq"]]) + `<span class="small muted">Touchez un mois pour l'ouvrir</span>` : "" })}
    ${pendingHtml(Calc.pending(D, D.today))}${y === ys[0] ? Socle.filmCard(D.today, "Votre meilleur mois, vos sources, votre temps") : ""}
    <div class="cards">
      ${card("Revenu par heure", t.rate === null ? "n. c." : eur(t.rate), cmp("rate") || "Sur les activités avec des heures")}
      ${card("Moyenne par mois", eur(t.avg), `Sur ${t.months} mois`)}
      ${card("Temps de travail", hrs(Math.round(t.monthly / 100) * 100) + `<small> / mois</small>`, `${hrs(Math.round(t.weekly / 100) * 100)} par semaine, ${hrs(t.hours)} au total`)}
      ${goal ? `<div class="card with-ring">${ring(t.net / goal)}<div><div class="label">Objectif annuel</div><div class="value">${eur0(goal)}</div><div class="sub">${t.net >= goal ? "Objectif atteint" : `Il reste ${eur0(goal - t.net)}`}</div></div></div>` : `<a class="card link with-ring" href="#/reglages" style="text-decoration:none;color:inherit">${ring(0)}<div><div class="label">Objectif annuel</div><div class="sub">Fixez un objectif pour suivre votre progression</div></div></a>`}
    </div>
    ${Prevoir.tiles(y)}
    ${todo.length ? `<h2>À vérifier</h2><div class="panel check-list"><ul class="issues">${todo.join("")}</ul></div>` : ""}
    <div class="split">${panel("D'où vient votre argent", donut(cats.map((c) => ({ name: catName(c.category), v: c.net, color: COL(c.category) })), { label: "net en " + y, fmt: eur0 }))}
    ${panel("Ce qui rapporte le plus par heure", rank(srcs.filter((s) => s.rate !== null && s.hours >= 100 && s.paid > 0).sort((a, b) => b.rate - a.rate).slice(0, 7).map((s) => ({ name: s.name, v: s.rate, sub: "/h · " + hrs(s.hours) })), eur0), `<a class="small" href="#/sources?annee=${y}">Toutes les sources</a>`)}</div>
    ${panel("Revenu net par heure travaillée", chart("c2", { label: `Revenu net par heure en ${y}`, labels: items.map((i) => short(i.m)), series: [{ color: "--curve", area: true, values: items.map((i) => i.c ? i.c.rate : null) }], tips: items.map((i) => `<b>${mName(i.m)}</b>${i.c && i.c.rate !== null ? tipRow("--curve", "Par heure", eur(i.c.rate)) + tipRow("", "Heures", hrs(i.c.hours)) : "Aucune heure saisie"}`) }), `<span class="small muted">Hors primes et revenus sans heures</span>`)}
    <details><summary>Voir les chiffres en tableau</summary><div class="table-wrap"><table><thead><tr><th>Mois</th><th class="right">Net</th><th class="right">${py}</th><th class="right">Heures</th><th class="right">Net / heure</th></tr></thead><tbody>
      ${items.filter((i) => i.c || i.p).map((i) => `<tr class="click" data-go="#/mois?m=${i.m}"><td>${mName(i.m, { month: "long" })}</td><td class="num">${i.c ? eur(i.c.net) : ""}</td><td class="num">${i.p ? eur(i.p.net) : ""}</td><td class="num">${i.c ? hrs(i.c.hours) : ""}</td><td class="num">${i.c && i.c.rate !== null ? eur(i.c.rate) : ""}</td></tr>`).join("")}</tbody></table></div></details>`,
  seg(ys.map((k) => [k, k]), y, (k) => `#/?annee=${k}`)];
};
V.mois = (q) => {
  const by = Calc.byMonth(D.entries), known = Object.keys(by).sort(), now = D.today.slice(0, 7);
  const m = /^20\d\d-(0[1-9]|1[0-2])$/.test(q.m || "") ? q.m : now, l = by[m] || [], s = Calc.sum(l), pv = by[Calc.shift(m, -12)], pm = by[Calc.shift(m, -1)];
  const opts = []; for (let k = [now, known[known.length - 1] || now, m].sort()[2], end = [known[0] || now, m, now].sort()[0]; k >= end; k = Calc.shift(k, -1)) opts.push(k);
  const rows = l.map((e) => ({ ...e, s: D.src[e.source_id] })).sort((a, b) => b.net_cents - a.net_cents);
  return [mName(m), `
    <div class="toolbar"><div class="stepper"><a class="btn icon" aria-label="Mois précédent" href="#/mois?m=${Calc.shift(m, -1)}">${ic("left")}</a>
      <select id="msel" aria-label="Choisir un mois">${opts.map((k) => `<option value="${k}" ${k === m ? "selected" : ""}>${mName(k)}</option>`).join("")}</select>
      <a class="btn icon" aria-label="Mois suivant" href="#/mois?m=${Calc.shift(m, 1)}">${ic("right")}</a></div><span class="spacer"></span>
      ${pm ? `<button data-act="copy" data-m="${m}">${ic("copy")}Reprendre le mois précédent</button>` : ""}<button class="primary hide-sm" data-act="add" data-m="${m}">${ic("plus")}Ajouter</button></div>${pendingHtml(Calc.pending(D, D.today).filter((p) => p.month === m))}
    <div class="cards">
      ${card("Revenu net", eur(s.net), pv && l.length ? delta(s.net, Calc.sum(pv).net, "vs " + mName(Calc.shift(m, -12), { month: "short", year: "numeric" })) : "", true)}
      ${card("Revenu par heure", s.rate === null ? "n. c." : eur(s.rate), "Hors primes et revenus sans heures")}
      ${card("Heures travaillées", hrs(s.hours), `${hrs(Math.round(s.hours / (Calc.daysIn(m) / 7) / 100) * 100)} par semaine`)}
    </div>
    <h2>Détail du mois</h2>
    ${rows.length ? `<div class="table-wrap"><table class="list"><thead><tr><th>Source</th><th class="right">Net</th><th class="right hide-sm">Brut estimé</th><th class="right hide-sm">Prestations</th><th class="right">Heures</th><th class="right">Net / heure</th><th class="right hide-sm">Part</th></tr></thead><tbody>
      ${rows.map((e) => `<tr class="click" tabindex="0" data-act="edit" data-id="${e.id}"><td class="name m"><div class="who">${avS(e.source_id)}<div><b>${esc(e.s.name)}</b><div class="small muted">${esc(catName(e.s.category))}${kindTag(Prevoir.fam(e))}${e.day ? " · " + e.day.split("-").reverse().join("/") : ""}${e.note ? " · " + esc(e.note) : ""}</div></div></div></td><td class="num v"><b>${eur(e.net_cents)}</b></td><td class="num hide-sm muted">${eur(Math.round(e.net_cents * D.settings.brut_pct / 100))}</td><td class="num hide-sm">${e.sessions || ""}</td><td class="num hide-sm">${e.hours_c ? hrs(e.hours_c) : ""}</td><td class="num w muted">${e.hours_c ? `<span class="show-sm">${hrs(e.hours_c)} · </span>${eur(Math.round(e.net_cents / e.hours_c * 100))}<span class="show-sm">/h</span>` : ""}</td><td class="num hide-sm">${s.net ? nf(0).format(e.net_cents / s.net * 100) + " %" : ""}</td></tr>`).join("")}
      </tbody><tfoot><tr><td class="m">Total</td><td class="num v">${eur(s.net)}</td><td class="num hide-sm">${eur(Math.round(s.net * D.settings.brut_pct / 100))}</td><td class="num hide-sm">${s.sessions}</td><td class="num hide-sm">${hrs(s.hours)}</td><td class="num w">${s.rate === null ? "" : `<span class="show-sm">${hrs(s.hours)} · </span>${eur(s.rate)}<span class="show-sm">/h</span>`}</td><td class="hide-sm"></td></tr></tfoot></table></div>
      <div class="split">${panel("Répartition du mois", donut(rows.filter((e) => e.net_cents > 0).map((e, i) => ({ name: e.s.name, v: e.net_cents, color: UI.HUES[i % 6] })), { label: "net du mois", fmt: eur0 }))}${panel("Rentabilité par heure", rank(rows.filter((e) => e.hours_c && e.net_cents > 0).sort((a, b) => b.net_cents / b.hours_c - a.net_cents / a.hours_c).slice(0, 8).map((e) => ({ name: e.s.name, v: Math.round(e.net_cents / e.hours_c * 100), sub: "/h" })), eur0))}</div>`
      : `<div class="panel empty">${ic("calendar")}<span>Aucun revenu saisi pour ce mois.</span></div>`}`];
};
V.sources = (q) => {
  const ys = years(); if (!ys.length) return ["Sources", emptyState()];
  const y = ys.includes(q.annee) ? q.annee : "", rows = Calc.bySource(D.entries.filter((e) => e.month.startsWith(y)), D.sources), tot = rows.reduce((a, r) => a + r.net, 0);
  const sort = ["rate", "hours", "name"].includes(q.tri) ? q.tri : "net"; rows.sort((a, b) => sort === "name" ? a.name.localeCompare(b.name, "fr") : (b[sort] ?? -1) - (a[sort] ?? -1));
  return ["Sources", `<div class="toolbar"><p class="muted" style="margin:0;flex:1;min-width:220px">Touchez une source pour la renommer, la classer ou la fusionner avec une autre.</p><select id="sort" style="width:auto" aria-label="Trier par">${[["net", "Revenu total"], ["rate", "Net par heure"], ["hours", "Heures"], ["name", "Nom"]].map(([k, t]) => `<option value="${k}" ${k === sort ? "selected" : ""}>Trier : ${t}</option>`).join("")}</select></div>
    <div class="table-wrap"><table class="list"><thead><tr><th>Source</th><th class="right">Net</th><th class="right hide-sm">Part</th><th class="right">Heures</th><th class="right">Net / heure</th><th class="right hide-sm">Net / prestation</th><th class="hide-sm">Dernier mois</th></tr></thead><tbody>
    ${rows.map((r) => `<tr class="click" tabindex="0" data-act="source" data-id="${r.id}"><td class="name m"><div class="who">${avS(r.id)}<div><b>${esc(r.name)}</b><div class="small muted">${esc(catName(r.category))}${kindTag(Prevoir.ofSource(r.id))} · ${r.months} mois${r.recurring_since ? " · proposé chaque mois" : ""}</div></div></div></td><td class="num v"><b>${eur(r.net)}</b></td><td class="num hide-sm">${tot ? nf(1).format(r.net / tot * 100) + " %" : ""}</td><td class="num hide-sm">${r.hours ? hrs(r.hours) : ""}</td><td class="num w muted">${r.rate === null ? "" : `${eur(r.rate)}<span class="show-sm">/h</span>`}</td><td class="num hide-sm">${r.sessions ? eur(Math.round(r.net / r.sessions)) : ""}</td><td class="hide-sm">${mName(r.last, { month: "short", year: "numeric" })}</td></tr>`).join("")}</tbody></table></div>`,
  seg([["", "Tout"], ...ys.map((k) => [k, k])], y, (k) => `#/sources?tri=${sort}${k ? "&annee=" + k : ""}`)];
};
V.evolution = () => {
  const ys = years(); if (!ys.length) return ["Évolution", emptyState()];
  const roll = Calc.rolling(D), Y = ys.map((y) => ({ y, ...Calc.year(D, +y) })), by = Calc.byMonth(D.entries), ms = Object.keys(by).sort();
  const best = ms.map((m) => ({ m, ...Calc.sum(by[m]) })).sort((a, b) => b.net - a.net)[0], lab = (m) => m.slice(5) + "/" + m.slice(2, 4);
  const all = []; for (let m = ms[0]; m <= ms[ms.length - 1]; m = Calc.shift(m, 1)) all.push(m);
  const last = roll[roll.length - 1], ago = roll[roll.length - 13];
  return ["Évolution", `${roll.length > 1 ? hero({ label: "Revenu net sur 12 mois glissants", value: last.v, sub: ago ? `${chip(last.v - ago.v, pct(Calc.delta(last.v, ago.v)))}<span>sur un an</span>` : `<span>Efface l'effet des bons et des mauvais mois</span>`,
      chart: chart("e1", { lead: true, wide: 60, label: "Revenu cumulé sur 12 mois glissants", labels: roll.map((r) => lab(r.month)), series: [{ color: "--curve", area: true, values: roll.map((r) => r.v) }], hero: roll.map((r) => ({ v: big(r.v), s: `<b>${mName(r.month)}</b><span>et les 11 mois précédents</span>` })), tips: roll.map((r) => `<b>${mName(r.month)}</b>${tipRow("--curve", "12 mois", eur0(r.v))}`) }) }) : ""}
    <div class="cards">${card("Total depuis " + mName(ms[0]).toLowerCase(), eur0(Calc.sum(D.entries).net), `${ms.length} mois`)}${card("Meilleur mois", eur(best.net), mName(best.m))}${card("Moyenne par mois", eur0(Math.round(Calc.sum(D.entries).net / ms.length)), "Sur les mois saisis")}</div>
    ${panel("Tous les mois", chart("e2", { wide: 48, label: "Revenu net de chaque mois", stack: all.map((m) => { const s = by[m] ? Calc.sum(by[m]) : null; return { l: lab(m), parts: [["--bar", s ? s.net : 0]], href: "#/mois?m=" + m, tip: `<b>${mName(m)}</b>${s ? `${eur(s.net)}${s.rate !== null ? `<br>${eur(s.rate)} par heure` : ""}` : "Rien de saisi"}` }; }) }))}
    <h2>Année par année</h2><div class="table-wrap"><table class="list"><thead><tr><th>Année</th><th class="right">Net</th><th class="right">Évolution</th><th class="right">Moyenne / mois</th><th class="right">Heures / mois</th><th class="right">Net / heure</th></tr></thead><tbody>
    ${Y.map((t) => `<tr class="click" data-go="#/?annee=${t.y}"><td class="m"><b>${t.y}</b><div class="small muted">${t.months} mois, ${eur0(t.avg)} par mois</div></td><td class="num v"><b>${eur0(t.net)}</b></td><td class="num w">${t.prev ? delta(t.cur.net, t.prev.net, "") : ""}${t.prev && t.compared < t.months ? `<div class="small muted">sur ${t.compared} mois</div>` : ""}</td><td class="num">${eur0(t.avg)}</td><td class="num">${hrs(Math.round(t.monthly / 100) * 100)}</td><td class="num">${t.rate === null ? "" : eur(t.rate)}</td></tr>`).join("")}</tbody></table></div>`];
};
V.previsions = Prevoir.view;
V.reglages = () => ["Réglages et import", `${Socle.box()}
  <h2>Importer mon Google Sheets</h2><div class="panel panel-pad"><p style="margin-top:0">Dans Google Sheets : <b>Fichier, Télécharger, Microsoft Excel (.xlsx)</b>, puis choisissez le fichier ici. Vous verrez un aperçu avant de confirmer.</p>
  <label class="drop" for="xlsx">${ic("up")}<b>Choisir mon fichier .xlsx</b><span class="small">Les mois du fichier remplacent les mêmes mois ici, les autres ne bougent pas.</span></label><input type="file" id="xlsx" accept=".xlsx" class="sr-only">
  ${D.can_undo ? `<p><button data-act="undo">Annuler le dernier import ou la dernière restauration</button></p>` : ""}</div>
  <h2>Réglages</h2><form class="panel panel-pad" id="setf"><div class="grid2"><div class="field"><label for="obj">Objectif de revenu net par an (€)</label><input id="obj" name="obj" inputmode="decimal" value="${dec(D.settings.objectif_cents)}" placeholder="Par exemple 60000"></div>
  <div class="field"><label for="brut">Coefficient net vers brut estimé</label><input id="brut" name="brut" inputmode="decimal" value="${dec(D.settings.brut_pct)}"><div class="hint">1,25 dans votre tableau. Simple estimation, surtout valable pour les salaires.</div></div></div><button class="primary">Enregistrer</button></form>
  ${Prevoir.settings()}
  <h2>Mes données</h2><div class="panel panel-pad"><div class="toolbar" style="margin:0"><a class="btn" href="${esc(dl("csv"))}">Exporter pour Google Sheets (CSV)</a><a class="btn" href="${esc(dl("json"))}">Télécharger une sauvegarde</a><button data-act="pickrestore">Restaurer une sauvegarde</button><input type="file" id="json" accept=".json" class="sr-only" tabindex="-1" aria-label="Fichier de sauvegarde"></div><p class="hint">Ces données sont personnelles : elles ne sont ni dans la comptabilité de votre société, ni dans les sauvegardes d'Aurea Compta. Pensez à télécharger une sauvegarde de temps en temps.</p></div>`];
const dl = (t) => { const u = new URL(RV.root.replace(/\/$/, "") + "/export/" + t, location.href); if (u.searchParams.has("rest_route")) u.searchParams.set("rest_route", u.searchParams.get("rest_route").replace(/\/export\/.*$/, "") + "/export/" + t); u.searchParams.set("_wpnonce", RV.nonce); return u.href; };

// ------------------------------------------------------------ fenêtres
const catSelect = (v) => Object.entries(D.categories).map(([k, t]) => `<option value="${k}" ${k === v ? "selected" : ""}>${esc(t)}</option>`).join("");
function entryForm(e, month) { // e sans identifiant : proposition à corriger avant d'être enregistrée
  const recent = Calc.bySource(D.entries, D.sources).sort((a, b) => b.last.localeCompare(a.last) || b.net - a.net), today = D.today;
  openModal(`<h2>${e ? (e.id ? "Modifier le revenu" : "Corriger avant d'enregistrer") : "Ajouter un revenu"}</h2><form id="ef" data-id="${e && e.id || ""}">
    <div class="field"><label for="f-s">Source</label><input id="f-s" name="source" list="srcs" required maxlength="150" autocomplete="off" value="${e ? esc(D.src[e.source_id].name) : ""}" placeholder="Employeur, client, vente..."><datalist id="srcs">${recent.map((s) => `<option value="${esc(s.name)}">`).join("")}</datalist></div>
    <div class="grid2"><div class="field"><label for="f-m">Mois</label><input id="f-m" name="month" type="month" required value="${e ? e.month : month || today.slice(0, 7)}"></div><div class="field"><label for="f-n">Montant net (€)</label><input id="f-n" name="net" inputmode="decimal" value="${e ? dec(e.net_cents) : ""}" placeholder="0,00"></div></div>
    <div class="grid2"><div class="field"><label for="f-h">Heures travaillées</label><input id="f-h" name="hours" inputmode="decimal" value="${e ? dec(e.hours_c) : ""}" placeholder="Vide pour une prime"></div><div class="field"><label for="f-p">Prestations ou jours</label><input id="f-p" name="sessions" type="number" min="0" max="1000" value="${e ? e.sessions || "" : ""}"></div></div>
    <p class="hint" id="f-r" style="min-height:20px"></p>${Prevoir.field(e ? Prevoir.fam(e) : "")}
    <details ${e && (e.day || e.note) ? "open" : ""}><summary>Date précise et note (facultatif)</summary><div class="grid2" style="margin-top:10px"><div class="field"><label for="f-d">Date</label><input id="f-d" name="day" type="date" value="${e && e.day || ""}"></div><div class="field"><label for="f-t">Note</label><input id="f-t" name="note" maxlength="250" value="${e ? esc(e.note) : ""}"></div></div></details>
    <div class="actions">${e && e.id ? `<button type="button" class="danger" data-act="del" data-id="${e.id}">Supprimer</button>` : ""}<button type="button" data-act="close">Annuler</button><button class="primary">Enregistrer</button></div></form>`);
}
function copyForm(m) {
  const l = D.entries.filter((e) => e.month === Calc.shift(m, -1)), have = new Set(D.entries.filter((e) => e.month === m).map((e) => e.source_id));
  openModal(`<h2>Reprendre ${mName(Calc.shift(m, -1)).toLowerCase()}</h2><p class="muted">Cochez les revenus à recopier dans ${mName(m).toLowerCase()}, puis ajustez les montants et les heures.</p><form id="cf" data-m="${m}">${l.map((e) => `<label class="check"><input type="checkbox" name="ligne" value="${e.id}" ${!have.has(e.source_id) &&  D.src[e.source_id].category === "salaire" && !D.src[e.source_id].recurring_since ? "checked" : ""}><span style="flex:1">${esc(D.src[e.source_id].name)}${have.has(e.source_id) ? ` <span class="small muted">(déjà saisi ce mois ci)</span>` : ""}</span><span class="num">${eur(e.net_cents)}</span></label>`).join("")}<div class="actions"><button type="button" data-act="close">Annuler</button><button class="primary">Recopier</button></div></form>`);
}
function sourceForm(id) {
  const s = D.src[id], l = D.entries.filter((e) => e.source_id === id).sort((a, b) => b.month.localeCompare(a.month));
  openModal(`<div class="head-logo"><button type="button" class="logo-btn" data-act="logo" data-id="${id}" aria-label="Changer le logo">${avS(id)}</button><h2>${esc(s.name)}</h2></div><form id="sf" data-id="${id}"><div class="grid2"><div class="field"><label for="s-n">Nom</label><input id="s-n" name="name" required maxlength="150" value="${esc(s.name)}"></div><div class="field"><label for="s-c">Catégorie</label><select id="s-c" name="category">${catSelect(s.category)}</select></div></div>
    <div class="field"><label for="s-k">Comment l'encaissez vous ?</label><select id="s-k" name="kind">${Prevoir.opts(Prevoir.ofSource(id), !Prevoir.ofSource(id))}</select><div class="hint">Vaut pour ses revenus de ${D.today.slice(0, 4)} et les suivants</div></div>
    <label class="check" style="margin-bottom:12px"><input type="checkbox" name="recurring" ${s.recurring_since ? "checked" : ""}> Me proposer ce revenu chaque mois, à confirmer</label>
    <div class="field"><label for="s-m">Fusionner avec une autre source</label><select id="s-m" name="merge"><option value="">Ne pas fusionner</option>${D.sources.filter((x) => x.id !== id).map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join("")}</select></div>
    <div class="actions"><button type="button" data-act="close">Annuler</button><button class="primary">Enregistrer</button></div></form>
    <h3>Historique</h3><div class="table-wrap"><table><tbody>${l.slice(0, 48).map((e) => `<tr class="click" data-act="edit" data-id="${e.id}"><td>${mName(e.month)}</td><td class="num">${eur(e.net_cents)}</td><td class="num">${e.hours_c ? hrs(e.hours_c) : ""}</td><td class="num">${e.hours_c ? eur(Math.round(e.net_cents / e.hours_c * 100)) + "/h" : ""}</td></tr>`).join("")}</tbody></table></div>`);
}
let FILE = null;
async function preview(file) {
  try {
    const f = new FormData(); f.append("file", file); const { preview: p } = await api("/import", { method: "POST", form: f }); FILE = file;
    openModal(`<h2>Aperçu de l'import</h2><p>${p.length} mois, ${p.reduce((a, m) => a + m.lines, 0)} lignes, <b>${eur(p.reduce((a, m) => a + m.net_cents, 0))}</b> et ${hrs(p.reduce((a, m) => a + m.hours_c, 0))}.</p>${p.some((m) => m.replace) ? `<div class="alert warn">${ic("alert")}<span>${p.filter((m) => m.replace).length} mois déjà saisis ici seront remplacés par ceux du fichier. Vous pourrez annuler.</span></div>` : ""}
      <div class="actions" style="margin:0 0 12px"><button data-act="close">Annuler</button><button class="primary" data-act="import">Importer</button></div><div class="table-wrap"><table><thead><tr><th>Mois</th><th class="right">Lignes</th><th class="right">Net</th><th class="right">Heures</th></tr></thead><tbody>${[...p].reverse().map((m) => `<tr><td>${mName(m.month)}</td><td class="num">${m.lines}</td><td class="num">${eur(m.net_cents)}</td><td class="num">${hrs(m.hours_c)}</td></tr>`).join("")}</tbody></table></div>`);
  } catch (e) { toast(e.message, true); }
}

// ------------------------------------------------------------ événements
const go = (h) => { if (location.hash === h) render(); else location.hash = h; };
const A = {
  taxform: Prevoir.form, effectif: Prevoir.toggleEffect, whook: Prevoir.confirmAll,
  add: (d) => entryForm(null, d.m || (location.hash.startsWith("#/mois") ? (location.hash.match(/m=(\d{4}-\d\d)/) || [])[1] : "")),
  edit: (d) => entryForm(D.entries.find((e) => e.id === +d.id)), close: closeModal, copy: (d) => copyForm(d.m), source: (d) => sourceForm(+d.id), logo: (d) => Logos.edit(D.src[+d.id].name, mySite(D.src[+d.id]), () => { render(); sourceForm(+d.id); }),
  del: (d) => { if (confirm("Supprimer ce revenu ?")) act(() => api("/entries/" + d.id, { method: "DELETE" }), "Revenu supprimé"); },
  confirm: (d) => { const p = pend(d); if (p) act(() => api("/entries", { method: "POST", body: { source: D.src[p.source_id].name, month: p.month, net_cents: p.net_cents, hours_c: p.hours_c, sessions: p.sessions, tax_kind: p.tax_kind } }), "Revenu confirmé"); },
  fix: (d) => entryForm({ ...pend(d), id: 0, note: "" }),
  skip: (d) => act(() => api(`/sources/${d.id}/skip`, { method: "POST", body: { month: d.m } }), "Ce mois ne sera plus proposé"),
  hoursok: (d) => act(() => api(`/entries/${d.id}/ok`, { method: "POST" }), d.list ? "Noté : aucune heure" : "Heures confirmées").then((r) => { if (r && d.list) { A.nohours({ year: d.list }); if (!$("#modal-body tbody tr")) closeModal(); } }),
  nohours: (d) => { const l = D.entries.filter((e) => e.month.startsWith(d.year) && !e.hours_c && e.hours_ok === null && ["freelance", "job"].includes(D.src[e.source_id].category)); openModal(`<h2>Missions sans heures</h2><div class="table-wrap"><table><tbody>${l.map((e) => `<tr class="click" tabindex="0" data-act="edit" data-id="${e.id}"><td>${esc(D.src[e.source_id].name)}<div class="small muted">${mName(e.month)}</div></td><td class="num">${eur(e.net_cents)}</td><td class="right"><button class="sm" data-act="hoursok" data-id="${e.id}" data-list="${d.year}">Pas d'heures</button></td></tr>`).join("")}</tbody></table></div><p class="hint">Touchez une mission pour saisir ses heures, ou « Pas d'heures » si c'est normal (abonnement par exemple).</p><div class="actions" style="margin-top:14px"><button data-act="close">Fermer</button></div>`); },
  import: () => act(async () => { const f = new FormData(); f.append("file", FILE); f.append("apply", "1"); return api("/import", { method: "POST", form: f }); }, "Import terminé").then((r) => { if (r) go("#/"); }),
  undo: () => { if (confirm("Revenir à l'état d'avant le dernier import ou la dernière restauration ? Les saisies faites depuis seront perdues.")) act(() => api("/import/undo", { method: "POST" }), "Retour effectué"); },
  pickrestore: () => $("#json").click(),
  theme: UI.theme, hide: UI.discret,
  menu: () => { const s = $("#sidebar"); s.classList.toggle("open"); if (s.classList.contains("open")) { const c = document.createElement("div"); c.className = "scrim"; c.dataset.act = "menu"; s.after(c); } else $(".scrim")?.remove(); },
};
document.addEventListener("click", (e) => { if (e.target.id === "modal") return closeModal(); const t = e.target.closest("[data-act]"); if (t) { e.preventDefault(); if (["confirm", "skip"].includes(t.dataset.act)) { if (t.disabled) return; t.disabled = true; setTimeout(() => { t.disabled = false; }, 3000); } return A[t.dataset.act](t.dataset); } const g = e.target.closest("[data-go]"); if (g) go(g.dataset.go); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); if (e.key === "Enter" && e.target.matches("tr[data-act], tr[data-go], .hit")) e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); });
document.addEventListener("input", (e) => { if (!e.target.closest("#ef")) return; const f = $("#ef"); let t = ""; try { const n = num(f.net.value), h = num(f.hours.value); if (n && h) t = `Soit ${eur(Math.round(n / h * 100))} net par heure`; } catch (x) { /* saisie en cours */ } $("#f-r").textContent = t; if (e.target === f.day && f.day.value) f.month.value = f.day.value.slice(0, 7);
  if (e.target.name === "kind") f.dataset.kind = "1"; else if (e.target === f.source && !f.dataset.id && !f.dataset.kind) f.kind.value = Prevoir.usual(f.source.value); $("#f-k").textContent = Prevoir.hint(f.kind.value); });
document.addEventListener("change", (e) => { const t = e.target; if (t.dataset.who) return Prevoir.pick(t); if (t.id === "msel") go("#/mois?m=" + t.value); if (t.id === "sort") { const y = (location.hash.match(/annee=(\d{4})/) || [])[1]; go(`#/sources?tri=${t.value}${y ? "&annee=" + y : ""}`); }
  if (t.id === "xlsx" && t.files[0]) { preview(t.files[0]); t.value = ""; }
  if (t.id === "json" && t.files[0]) { const f = new FormData(); f.append("file", t.files[0]); t.value = ""; if (confirm("Remplacer toutes les données par celles de cette sauvegarde ?")) act(() => api("/restore", { method: "POST", form: f }), "Sauvegarde restaurée"); } });
document.addEventListener("submit", (e) => {
  e.preventDefault(); const f = e.target, v = Object.fromEntries(new FormData(f)), btn = $("button.primary", f); btn.disabled = true;
  const send = { taxf: () => Prevoir.save(f, v), mtaux: () => Prevoir.saveRate(v),
    ef: () => { const day = v.day && v.day.startsWith(v.month) ? v.day : ""; return act(() => api("/entries" + (f.dataset.id ? "/" + f.dataset.id : ""), { method: f.dataset.id ? "PUT" : "POST", body: { source: v.source, month: v.month, day, net_cents: num(v.net), hours_c: num(v.hours), sessions: +v.sessions || 0, note: v.note, tax_kind: v.kind || null } }), "Revenu enregistré"); },
    cf: () => { const ids = new FormData(f).getAll("ligne").map(Number); return ids.length ? act(() => api("/entries/bulk", { method: "POST", body: { entries: ids.map((id) => { const x = D.entries.find((y) => y.id === id); return { source: D.src[x.source_id].name, month: f.dataset.m, net_cents: x.net_cents, hours_c: x.hours_c, sessions: x.sessions, tax_kind: x.tax_kind }; }) } }), ids.length + " revenu(s) recopié(s)") : toast("Cochez au moins un revenu.", true); },
    sf: () => { const name = v.merge ? D.src[v.merge].name : v.name; const other = D.sources.find((s) => s.id === +v.merge); if (other && !confirm(`Fusionner « ${D.src[f.dataset.id].name} » dans « ${other.name} » ?`)) return null; return act(() => api("/sources/" + f.dataset.id, { method: "PUT", body: { name, category: v.category, ...(other ? {} : { recurring: !!v.recurring }), ...(!other && v.kind && (v.kind !== Prevoir.ofSource(+f.dataset.id) || !D.src[f.dataset.id].tax_kind) ? { tax_kind: v.kind, year: D.today.slice(0, 4) } : {}) } }), other ? "Sources fusionnées" : "Source enregistrée"); },
    setf: () => act(() => api("/settings", { method: "PUT", body: { objectif_cents: num(v.obj), brut_pct: num(v.brut) } }), "Réglages enregistrés") }[f.getAttribute("id")];
  Promise.resolve().then(send).catch((x) => toast(x.message, true)).finally(() => { btn.disabled = false; });
});
const wantsFilm = () => { if (/[?&]film=1/.test(location.hash)) Socle.play(); wantsEntry(); };
/** Lien venu de Prospection (#/ajouter?nom=…&montant=…) : le formulaire s'ouvre rempli, rien n'est enregistré sans validation. */
const wantsEntry = () => { if (!location.hash.startsWith("#/ajouter")) return; const q = new URLSearchParams(location.hash.split("?")[1] || ""), c = Math.round(+q.get("montant")) || 0; history.replaceState(null, "", "#/"); render(); entryForm(null); $("#f-s").value = (q.get("nom") || "").slice(0, 150); if (c > 0) $("#f-n").value = dec(c); $("#f-s").dispatchEvent(new Event("input", { bubbles: true })); };
addEventListener("hashchange", () => { closeModal(); render(); scrollTo(0, 0); wantsFilm(); });
function render() {
  const [path, qs] = location.hash.replace(/^#\/?/, "").split("?"), r = V[path] ? path : "accueil"; UI.reset();
  if ($("#sidebar").classList.contains("open")) A.menu();
  const [title, html, actions] = V[r](Object.fromEntries(new URLSearchParams(qs || "")));
  $("#title").textContent = title; $("#view").innerHTML = html; $("#actions").innerHTML = actions || ""; $("#actions").hidden = !actions;
  $$("[data-route]").forEach((a) => { if (a.dataset.route === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  UI.enter($("#view"), location.hash); draw(); Socle.mount(); Socle.badge(waiting());
}
/** Pastille de l'icône : revenus à confirmer, le mois en cours à partir du 25 seulement. */
const waiting = () => Calc.pending(D, D.today).filter((p) => p.month < D.today.slice(0, 7) || +D.today.slice(8) >= 25).length;
UI.sheet($("#modal-body"), closeModal);
Logos.self = RV.site; Socle.init({ cfg: RV, ic, toast, settings: "#/reglages", count: waiting, today: () => D.today, film: Prevoir.film }); Socle.awake(again);
icons();
load().then(render).then(wantsFilm).catch((e) => { $("#view").innerHTML = `<div class="alert bad">${ic("alert")}<span>${esc(e.message)}</span></div>`; });
