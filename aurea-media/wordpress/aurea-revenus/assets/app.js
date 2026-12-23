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

const P = { home: "M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6", calendar: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4", layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5", trend: "M3 17l6-6 4 4 8-9M15 6h6v6", sliders: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4",
  plus: "M12 5v14M5 12h14", moon: "M20 14A8 8 0 1110 4a6.5 6.5 0 0010 10z", external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6", menu: "M4 7h16M4 12h16M4 17h16", book: "M5 4h14v16H5zM9 4v16", left: "M15 5l-7 7 7 7", right: "M9 5l7 7-7 7", check: "M5 12l5 5 9-10", alert: "M12 3l10 18H2zM12 10v5M12 18v.5", copy: "M8 8h12v12H8zM16 8V4H4v12h4", up: "M12 16V4M7 9l5-5 5 5M4 20h16" };
const ic = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const icons = () => $$("i[data-i]").forEach((e) => { e.outerHTML = ic(e.dataset.i); });

let D = null;
async function api(path, opts = {}) {
  const o = { credentials: "same-origin", method: opts.method || "GET", headers: { "X-WP-Nonce": RV.nonce } };
  if (opts.form) o.body = opts.form; else if (opts.body) { o.body = JSON.stringify(opts.body); o.headers["Content-Type"] = "application/json"; }
  const r = await fetch(RV.root.replace(/\/$/, "") + path, o);
  let j = null; try { j = await r.json(); } catch (e) { /* réponse vide */ }
  if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? "Session expirée : rechargez la page." : (j && j.message) || `Erreur ${r.status}`);
  return j;
}
function toast(t, err) { const e = document.createElement("div"); e.className = "toast" + (err ? " err" : ""); e.innerHTML = ic(err ? "alert" : "check") + `<span>${esc(t)}</span>`; $("#toasts").append(e); setTimeout(() => e.remove(), err ? 7000 : 3200); }
async function load() { D = await api("/all"); D.src = Object.fromEntries(D.sources.map((s) => [s.id, s])); }
async function act(fn, ok) { try { const r = await fn(); await load(); closeModal(); render(); if (ok) toast(ok); return r; } catch (e) { toast(e.message, true); return null; } }

function openModal(html) { $("#modal-body").innerHTML = html; $("#modal").classList.add("open"); const f = $("#modal-body input:not([type=hidden]), #modal-body select"); if (f && matchMedia("(min-width: 901px)").matches) f.focus(); }
function closeModal() { $("#modal").classList.remove("open"); $("#modal-body").innerHTML = ""; }

// ------------------------------------------------------------ graphiques
const nice = (v) => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((k) => k * p).find((k) => k >= v); };
const TIPS = {}; let CH = [];
function chart(id, opt) { CH.push([id, opt]); return `<div class="chart" id="${id}" role="img" aria-label="${esc(opt.label)}"></div>`; }
function draw() {
  for (const [id, o] of CH) {
    const el = $("#" + id); if (!el) continue;
    const W = el.clientWidth, H = el.clientHeight, L = 46, B = 24, T = 18, n = o.items.length, max = nice(Math.max(1, ...o.items.flatMap((i) => [i.v || 0, i.p || 0])));
    const y = (v) => T + (H - T - B) * (1 - Math.max(0, v) / max), step = (W - L) / n, cx = (i) => L + step * (i + .5);
    let s = [0, .5, 1].map((k) => `<line class="${k ? "gl" : "base"}" x1="${L}" x2="${W}" y1="${y(max * k)}" y2="${y(max * k)}"/><text x="${L - 8}" y="${y(max * k) + 4}" text-anchor="end">${esc(o.axis(max * k))}</text>`).join("");
    const best = o.items.reduce((b, it, i) => (it.v || 0) > (o.items[b].v || 0) ? i : b, 0);
    if (o.type === "line") {
      let d = "", pen = false; o.items.forEach((it, i) => { if (it.v === null) { pen = false; return; } d += `${pen ? "L" : "M"}${cx(i)} ${y(it.v)}`; pen = true; });
      s += `<path class="line" d="${d}"/>` + (n <= 24 ? o.items.map((it, i) => it.v === null ? "" : `<circle class="dot" cx="${cx(i)}" cy="${y(it.v)}" r="4.5"/>`).join("") : "");
    } else {
      const two = o.items.some((i) => i.p), w = Math.min(24, Math.max(2, (step * .72 - (two ? 2 : 0)) / (two ? 2 : 1)));
      const bar = (x, v, c) => { if (!(v > 0)) return ""; const h = y(0) - y(v), r = Math.min(4, w / 2, h); return `<path class="${c}" d="M${x} ${y(0)}V${y(v) + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${y(0)}z"/>`; };
      o.items.forEach((it, i) => { s += two ? bar(cx(i) - w - 1, it.p, "p") + bar(cx(i) + 1, it.v, "b") : bar(cx(i) - w / 2, it.v, "b"); });
    }
    if (o.items[best].v) s += `<text class="val" x="${Math.min(W - 24, Math.max(L + 22, cx(best)))}" y="${y(o.items[best].v) - 9}" text-anchor="middle">${esc(o.axis(o.items[best].v))}</text>`;
    const every = Math.ceil(n / Math.max(1, Math.floor((W - L) / (o.wide || 30))));
    o.items.forEach((it, i) => { if (i % every === 0) s += `<text x="${cx(i)}" y="${H - 6}" text-anchor="middle">${esc(it.l)}</text>`; });
    TIPS[id] = o.items.map((i) => i.tip);
    s += o.items.map((it, i) => `<rect class="hit" x="${L + step * i}" y="${T - 8}" width="${step}" height="${H - B - T + 8}" data-tip="${id}:${i}" ${it.href ? `data-go="${esc(it.href)}" tabindex="0" role="link" aria-label="${esc(it.tip.replace(/<[^>]+>/g, " "))}"` : ""}/>`).join("");
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
  }
}
const tipAt = (e) => { const t = e.target.closest?.("[data-tip]"), b = $("#tip"); if (!t) { b.hidden = true; return; } const [id, i] = t.dataset.tip.split(":"); b.innerHTML = TIPS[id][i]; b.hidden = false;
  const r = b.getBoundingClientRect(), box = t.getBoundingClientRect(), x = e.clientX ?? box.left, y = e.clientY ?? box.top; b.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x + 14)) + "px"; b.style.top = Math.max(8, y - r.height - 12) + "px"; };

// ------------------------------------------------------------ éléments communs
const card = (label, value, sub = "", hero) => `<div class="card ${hero ? "hero" : ""}"><div class="label">${label}</div><div class="value">${value}</div><div class="sub">${sub}</div></div>`;
const delta = (a, b, txt) => { const d = Calc.delta(a, b); if (d === null) return ""; const p = Math.round(d * 1000) / 10; return `<span class="delta ${p >= 0 ? "up" : "down"}">${p >= 0 ? "▲ +" : "▼ "}${nf(1).format(p)}\u00a0%</span> ${esc(txt)}`; };
const catName = (k) => D.categories[k] || "Autre";
const rank = (rows, fmt, href) => { const max = Math.max(1, ...rows.map((r) => r.v)); return `<div class="rank">${rows.map((r) => `<div class="row"><span class="name" title="${esc(r.name)}">${esc(r.name)}</span><span class="num"><b>${fmt(r.v)}</b>${r.sub ? ` <span class="muted small">${r.sub}</span>` : ""}</span><div class="track"><div style="width:${Math.max(0, r.v) / max * 100}%"></div></div></div>`).join("") || `<p class="muted">Rien à afficher.</p>`}</div>`; };
const panel = (title, body, extra = "") => `<div class="chart-panel"><div class="chart-head"><h2>${title}</h2>${extra}</div>${body}</div>`;
const emptyState = () => `<div class="panel empty">${ic("trend")}<b>Vos revenus apparaîtront ici</b><span>Importez votre fichier Google Sheets pour retrouver tout votre historique, ou ajoutez un premier revenu.</span><div class="toolbar"><a class="btn primary" href="#/reglages">Importer mon fichier</a><button data-act="add">Ajouter un revenu</button></div></div>`;
const pendingHtml = (l) => l.length ? `<div class="panel pending"><ul class="issues">${l.map((p) => { const k = `data-id="${p.source_id}" data-m="${p.month}"`; return `<li><span class="badge b-accent">À confirmer</span><span><b>${esc(D.src[p.source_id].name)}</b>, ${mName(p.month).toLowerCase()} : ${eur(p.net_cents)}${p.hours_c ? `, ${hrs(p.hours_c)}` : ""}${p.daily ? `<div class="small muted">${p.sessions} jours ouvrés. Corrigez si vous avez pris des congés.</div>` : `<div class="small muted">Comme en ${mName(p.from).toLowerCase()}.</div>`}</span><span class="pbtn"><button class="sm primary" data-act="confirm" ${k}>Confirmer</button><button class="sm" data-act="fix" ${k}>Corriger</button><button class="sm ghost" data-act="skip" ${k}>Pas ce mois ci</button></span></li>`; }).join("")}</ul></div>` : "";
const pend = (d) => Calc.pending(D, D.today).find((p) => p.source_id === +d.id && p.month === d.m);
const years = () => [...new Set(D.entries.map((e) => e.month.slice(0, 4)))].sort().reverse();

// ------------------------------------------------------------ vues
const V = {};
V.accueil = (q) => {
  const ys = years(); if (!ys.length) return ["Vue d'ensemble", emptyState()];
  const y = ys.includes(q.annee) ? q.annee : ys[0], t = Calc.year(D, +y), by = Calc.byMonth(D.entries), list = D.entries.filter((e) => e.month.startsWith(y)), py = +y - 1;
  const vs = t.compared && t.compared < t.months ? `vs ${py} (${t.compared} mois comparés)` : `vs ${py}`, cmp = (k) => t.prev ? delta(t.cur[k], t.prev[k], vs) : "";
  const items = Calc.yearMonths(+y).map((m) => { const c = by[m] ? Calc.sum(by[m]) : null, pm = Calc.shift(m, -12), p = by[pm] ? Calc.sum(by[pm]) : null; return { m, c, p }; });
  const short = (m) => mName(m, { month: "short" }).replace(".", "").slice(0, 4), proj = Calc.projection(D, +y, D.today), goal = D.settings.objectif_cents;
  const srcs = Calc.bySource(list, D.sources), cats = Calc.byCategory(list, D.sources);
  const sus = Calc.suspects(D.entries).filter((e) => e.month.startsWith(y));
  const none = list.filter((e) => !e.hours_c && ["freelance", "job"].includes(D.src[e.source_id].category));
  const todo = [...sus.map((e) => `<li><span class="badge b-warn">Heures</span><span>${esc(D.src[e.source_id].name)}, ${mName(e.month)} : ${hrs(e.hours_c)} contre ${hrs(e.usual)} d'habitude.</span><button class="sm" data-act="edit" data-id="${e.id}">Vérifier</button></li>`),
    ...(none.length ? [`<li><span class="badge b-info">À compléter</span><span>${none.length} mission(s) sans heures : elles ne comptent pas dans votre revenu par heure.</span><button class="sm" data-act="nohours" data-year="${y}">Voir</button></li>`] : [])];
  return ["Vue d'ensemble", `${pendingHtml(Calc.pending(D, D.today))}
    <div class="cards">
      ${card("Revenu net " + y, eur(t.net), cmp("net") || `${t.months} mois saisis`, true)}
      ${card("Revenu par heure", t.rate === null ? "n. c." : eur(t.rate), cmp("rate") || "Sur les activités avec des heures")}
      ${card("Moyenne par mois", eur(t.avg), proj ? `Projection ${y} : ${eur0(proj)}` : `Sur ${t.months} mois`)}
      ${card("Temps de travail", hrs(Math.round(t.monthly / 100) * 100) + " / mois", `${hrs(Math.round(t.weekly / 100) * 100)} par semaine, ${hrs(t.hours)} au total`)}
      ${t.invested ? card("Investissement", eur(t.invested), t.net ? `${nf(1).format(t.invested / t.net * 100)} % du revenu` : "") : ""}
      ${goal ? `<div class="card"><div class="label">Objectif annuel</div><div class="value">${nf(0).format(t.net / goal * 100)} %</div><div class="sub">${t.net >= goal ? "Objectif atteint" : `Il reste ${eur0(goal - t.net)}`} sur ${eur0(goal)}</div><div class="goal"><div style="width:${Math.min(100, t.net / goal * 100)}%"></div></div></div>` : ""}
    </div>
    ${panel("Revenu net par mois", chart("c1", { label: `Revenu net par mois en ${y}`, axis: eur0, items: items.map((i) => ({ l: short(i.m), v: i.c ? i.c.net : 0, p: t.prev && i.p ? i.p.net : 0, href: "#/mois?m=" + i.m, tip: `<b>${mName(i.m)}</b>${i.c ? eur(i.c.net) : "Rien de saisi"}${i.p ? `<br>${py} : ${eur(i.p.net)}` : ""}` })) }), t.prev ? `<div class="legend"><span><i></i>${y}</span><span><i class="prev"></i>${py}</span></div>` : "")}
    ${panel("Revenu net par heure travaillée", chart("c2", { type: "line", label: `Revenu net par heure en ${y}`, axis: (v) => eur0(v), items: items.map((i) => ({ l: short(i.m), v: i.c ? i.c.rate : null, href: "#/mois?m=" + i.m, tip: `<b>${mName(i.m)}</b>${i.c && i.c.rate !== null ? `${eur(i.c.rate)} par heure<br>${hrs(i.c.hours)} travaillées` : "Aucune heure saisie"}` })) }), `<span class="small muted">Hors primes et revenus sans heures</span>`)}
    <div class="split">${panel("D'où vient votre argent", rank(cats.map((c) => ({ name: catName(c.category), v: c.net, sub: t.net ? nf(0).format(c.net / t.net * 100) + " %" : "" })), eur0))}
    ${panel("Ce qui rapporte le plus par heure", rank(srcs.filter((s) => s.rate !== null && s.hours >= 100 && s.paid > 0).sort((a, b) => b.rate - a.rate).slice(0, 7).map((s) => ({ name: s.name, v: s.rate, sub: "/h · " + hrs(s.hours) })), eur0), `<a class="small" href="#/sources?annee=${y}">Toutes les sources</a>`)}</div>
    ${todo.length ? `<h2>À vérifier</h2><div class="panel"><ul class="issues">${todo.join("")}</ul></div>` : ""}
    <details><summary>Voir les chiffres en tableau</summary><div class="table-wrap"><table><thead><tr><th>Mois</th><th class="right">Net</th><th class="right">${py}</th><th class="right">Heures</th><th class="right">Net / heure</th></tr></thead><tbody>
      ${items.filter((i) => i.c || i.p).map((i) => `<tr class="click" data-go="#/mois?m=${i.m}"><td>${mName(i.m, { month: "long" })}</td><td class="num">${i.c ? eur(i.c.net) : ""}</td><td class="num">${i.p ? eur(i.p.net) : ""}</td><td class="num">${i.c ? hrs(i.c.hours) : ""}</td><td class="num">${i.c && i.c.rate !== null ? eur(i.c.rate) : ""}</td></tr>`).join("")}</tbody></table></div></details>`,
  `<div class="seg">${ys.map((k) => `<a class="btn sm" href="#/?annee=${k}" ${k === y ? 'aria-current="true"' : ""}>${k}</a>`).join("")}</div>`];
};
V.mois = (q) => {
  const by = Calc.byMonth(D.entries), known = Object.keys(by).sort(), now = D.today.slice(0, 7);
  const m = /^20\d\d-(0[1-9]|1[0-2])$/.test(q.m || "") ? q.m : now, l = by[m] || [], s = Calc.sum(l), pv = by[Calc.shift(m, -12)], pm = by[Calc.shift(m, -1)];
  const cfg = D.months.find((x) => x.month === m) || { invest_pct: 0, threshold_cents: 0, invested_cents: null }, inv = Calc.invest(s.net, cfg);
  const opts = []; for (let k = [now, known[known.length - 1] || now, m].sort()[2], end = [known[0] || now, m, now].sort()[0]; k >= end; k = Calc.shift(k, -1)) opts.push(k);
  const rows = l.map((e) => ({ ...e, s: D.src[e.source_id] })).sort((a, b) => b.net_cents - a.net_cents);
  return [mName(m), `
    <div class="toolbar"><div class="stepper"><a class="btn icon" aria-label="Mois précédent" href="#/mois?m=${Calc.shift(m, -1)}">${ic("left")}</a>
      <select id="msel" aria-label="Choisir un mois">${opts.map((k) => `<option value="${k}" ${k === m ? "selected" : ""}>${mName(k)}</option>`).join("")}</select>
      <a class="btn icon" aria-label="Mois suivant" href="#/mois?m=${Calc.shift(m, 1)}">${ic("right")}</a></div><span class="spacer"></span>
      ${pm ? `<button data-act="copy" data-m="${m}">${ic("copy")}Reprendre le mois précédent</button>` : ""}<button class="primary" data-act="add" data-m="${m}">${ic("plus")}Ajouter</button></div>${pendingHtml(Calc.pending(D, D.today).filter((p) => p.month === m))}
    <div class="cards">
      ${card("Revenu net", eur(s.net), pv && l.length ? delta(s.net, Calc.sum(pv).net, "vs " + mName(Calc.shift(m, -12), { month: "short", year: "numeric" })) : "", true)}
      ${card("Revenu par heure", s.rate === null ? "n. c." : eur(s.rate), "Hors primes et revenus sans heures")}
      ${card("Heures travaillées", hrs(s.hours), `${hrs(Math.round(s.hours / (Calc.daysIn(m) / 7) / 100) * 100)} par semaine`)}
      <div class="card"><div class="label">Investissement</div><div class="value">${eur(inv)}</div><div class="sub">${cfg.invested_cents !== null ? "Montant réel" : "Calculé selon votre règle"} · reste ${eur0(s.net - inv)} <button class="ghost sm" data-act="invest" data-m="${m}">Modifier</button></div></div>
    </div>
    <h2>Détail du mois</h2>
    ${rows.length ? `<div class="table-wrap"><table><thead><tr><th>Source</th><th class="right">Net</th><th class="right hide-sm">Brut estimé</th><th class="right hide-sm">Prestations</th><th class="right">Heures</th><th class="right">Net / heure</th><th class="right hide-sm">Part</th></tr></thead><tbody>
      ${rows.map((e) => `<tr class="click" tabindex="0" data-act="edit" data-id="${e.id}"><td class="name">${esc(e.s.name)}<div class="small muted">${esc(catName(e.s.category))}${e.day ? " · " + e.day.split("-").reverse().join("/") : ""}${e.note ? " · " + esc(e.note) : ""}</div></td><td class="num">${eur(e.net_cents)}</td><td class="num hide-sm muted">${eur(Math.round(e.net_cents * D.settings.brut_pct / 100))}</td><td class="num hide-sm">${e.sessions || ""}</td><td class="num">${e.hours_c ? hrs(e.hours_c) : ""}</td><td class="num">${e.hours_c ? eur(Math.round(e.net_cents / e.hours_c * 100)) : ""}</td><td class="num hide-sm">${s.net ? nf(0).format(e.net_cents / s.net * 100) + " %" : ""}</td></tr>`).join("")}
      </tbody><tfoot><tr><td>Total</td><td class="num">${eur(s.net)}</td><td class="num hide-sm">${eur(Math.round(s.net * D.settings.brut_pct / 100))}</td><td class="num hide-sm">${s.sessions}</td><td class="num">${hrs(s.hours)}</td><td class="num">${s.rate === null ? "" : eur(s.rate)}</td><td class="hide-sm"></td></tr></tfoot></table></div>
      <div class="split">${panel("Répartition du mois", rank(rows.filter((e) => e.net_cents > 0).slice(0, 8).map((e) => ({ name: e.s.name, v: e.net_cents })), eur0))}${panel("Rentabilité par heure", rank(rows.filter((e) => e.hours_c && e.net_cents > 0).sort((a, b) => b.net_cents / b.hours_c - a.net_cents / a.hours_c).slice(0, 8).map((e) => ({ name: e.s.name, v: Math.round(e.net_cents / e.hours_c * 100), sub: "/h" })), eur0))}</div>`
      : `<div class="panel empty">${ic("calendar")}<span>Aucun revenu saisi pour ce mois.</span></div>`}`];
};
V.sources = (q) => {
  const ys = years(); if (!ys.length) return ["Sources", emptyState()];
  const y = ys.includes(q.annee) ? q.annee : "", rows = Calc.bySource(D.entries.filter((e) => e.month.startsWith(y)), D.sources), tot = rows.reduce((a, r) => a + r.net, 0);
  const sort = ["rate", "hours", "name"].includes(q.tri) ? q.tri : "net"; rows.sort((a, b) => sort === "name" ? a.name.localeCompare(b.name, "fr") : (b[sort] ?? -1) - (a[sort] ?? -1));
  return ["Sources", `<div class="toolbar"><p class="muted" style="margin:0;flex:1;min-width:220px">Touchez une source pour la renommer, la classer ou la fusionner avec une autre.</p><select id="sort" style="width:auto" aria-label="Trier par">${[["net", "Revenu total"], ["rate", "Net par heure"], ["hours", "Heures"], ["name", "Nom"]].map(([k, t]) => `<option value="${k}" ${k === sort ? "selected" : ""}>Trier : ${t}</option>`).join("")}</select></div>
    <div class="table-wrap"><table><thead><tr><th>Source</th><th class="right">Net</th><th class="right hide-sm">Part</th><th class="right">Heures</th><th class="right">Net / heure</th><th class="right hide-sm">Net / prestation</th><th class="hide-sm">Dernier mois</th></tr></thead><tbody>
    ${rows.map((r) => `<tr class="click" tabindex="0" data-act="source" data-id="${r.id}"><td class="name">${esc(r.name)}<div class="small muted">${esc(catName(r.category))} · ${r.months} mois${r.recurring_since ? " · proposé chaque mois" : ""}</div></td><td class="num">${eur(r.net)}</td><td class="num hide-sm">${tot ? nf(1).format(r.net / tot * 100) + " %" : ""}</td><td class="num">${r.hours ? hrs(r.hours) : ""}</td><td class="num">${r.rate === null ? "" : eur(r.rate)}</td><td class="num hide-sm">${r.sessions ? eur(Math.round(r.net / r.sessions)) : ""}</td><td class="hide-sm">${mName(r.last, { month: "short", year: "numeric" })}</td></tr>`).join("")}</tbody></table></div>`,
  `<div class="seg"><a class="btn sm" href="#/sources?tri=${sort}" ${y ? "" : 'aria-current="true"'}>Tout</a>${ys.map((k) => `<a class="btn sm" href="#/sources?annee=${k}&tri=${sort}" ${k === y ? 'aria-current="true"' : ""}>${k}</a>`).join("")}</div>`];
};
V.evolution = () => {
  const ys = years(); if (!ys.length) return ["Évolution", emptyState()];
  const roll = Calc.rolling(D), Y = ys.map((y) => ({ y, ...Calc.year(D, +y) })), by = Calc.byMonth(D.entries), ms = Object.keys(by).sort();
  const best = ms.map((m) => ({ m, ...Calc.sum(by[m]) })).sort((a, b) => b.net - a.net)[0], lab = (m) => m.slice(5) + "/" + m.slice(2, 4);
  const all = []; for (let m = ms[0]; m <= ms[ms.length - 1]; m = Calc.shift(m, 1)) all.push(m);
  return ["Évolution", `<div class="cards">${card("Total depuis " + mName(ms[0]).toLowerCase(), eur0(Calc.sum(D.entries).net), `${ms.length} mois`, true)}${card("Meilleur mois", eur(best.net), mName(best.m))}${roll.length ? card("12 derniers mois saisis", eur0(roll[roll.length - 1].v), roll.length > 12 ? delta(roll[roll.length - 1].v, roll[roll.length - 13].v, "sur un an") : "") : ""}</div>
    ${roll.length > 1 ? panel("Revenu cumulé sur 12 mois glissants", chart("e1", { type: "line", wide: 48, label: "Revenu cumulé sur 12 mois glissants", axis: eur0, items: roll.map((r) => ({ l: lab(r.month), v: r.v, tip: `<b>${mName(r.month)}</b>${eur0(r.v)} sur les 12 mois précédents, ce mois compris` })) }), `<span class="small muted">Efface l'effet des bons et des mauvais mois</span>`) : ""}
    ${panel("Tous les mois", chart("e2", { wide: 48, label: "Revenu net de chaque mois", axis: eur0, items: all.map((m) => { const s = by[m] ? Calc.sum(by[m]) : null; return { l: lab(m), v: s ? s.net : 0, href: "#/mois?m=" + m, tip: `<b>${mName(m)}</b>${s ? `${eur(s.net)}${s.rate !== null ? `<br>${eur(s.rate)} par heure` : ""}` : "Rien de saisi"}` }; }) }))}
    <h2>Année par année</h2><div class="table-wrap"><table><thead><tr><th>Année</th><th class="right">Net</th><th class="right">Évolution</th><th class="right">Moyenne / mois</th><th class="right">Heures / mois</th><th class="right">Net / heure</th><th class="right">Investi</th></tr></thead><tbody>
    ${Y.map((t) => `<tr class="click" data-go="#/?annee=${t.y}"><td><b>${t.y}</b><div class="small muted">${t.months} mois</div></td><td class="num">${eur0(t.net)}</td><td class="num">${t.prev ? delta(t.cur.net, t.prev.net, "") : ""}${t.prev && t.compared < t.months ? `<div class="small muted">sur ${t.compared} mois</div>` : ""}</td><td class="num">${eur0(t.avg)}</td><td class="num">${hrs(Math.round(t.monthly / 100) * 100)}</td><td class="num">${t.rate === null ? "" : eur(t.rate)}</td><td class="num">${eur0(t.invested)}</td></tr>`).join("")}</tbody></table></div>`];
};
V.reglages = () => ["Réglages et import", `
  <h2 style="margin-top:0">Importer mon Google Sheets</h2><div class="panel panel-pad"><p style="margin-top:0">Dans Google Sheets : <b>Fichier, Télécharger, Microsoft Excel (.xlsx)</b>, puis choisissez le fichier ici. Vous verrez un aperçu avant de confirmer.</p>
  <label class="drop" for="xlsx">${ic("up")}<b>Choisir mon fichier .xlsx</b><span class="small">Les mois du fichier remplacent les mêmes mois ici, les autres ne bougent pas.</span></label><input type="file" id="xlsx" accept=".xlsx" class="sr-only">
  ${D.can_undo ? `<p><button data-act="undo">Annuler le dernier import ou la dernière restauration</button></p>` : ""}</div>
  <h2>Réglages</h2><form class="panel panel-pad" id="setf"><div class="grid2"><div class="field"><label for="obj">Objectif de revenu net par an (€)</label><input id="obj" name="obj" inputmode="decimal" value="${dec(D.settings.objectif_cents)}" placeholder="Par exemple 60000"></div>
  <div class="field"><label for="brut">Coefficient net vers brut estimé</label><input id="brut" name="brut" inputmode="decimal" value="${dec(D.settings.brut_pct)}"><div class="hint">1,25 dans votre tableau. Simple estimation, surtout valable pour les salaires.</div></div></div><button class="primary">Enregistrer</button></form>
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
    <p class="hint" id="f-r" style="min-height:20px"></p>
    <details ${e && (e.day || e.note) ? "open" : ""}><summary>Date précise et note (facultatif)</summary><div class="grid2" style="margin-top:10px"><div class="field"><label for="f-d">Date</label><input id="f-d" name="day" type="date" value="${e && e.day || ""}"></div><div class="field"><label for="f-t">Note</label><input id="f-t" name="note" maxlength="250" value="${e ? esc(e.note) : ""}"></div></div></details>
    <div class="actions">${e && e.id ? `<button type="button" class="danger" data-act="del" data-id="${e.id}">Supprimer</button>` : ""}<button type="button" data-act="close">Annuler</button><button class="primary">Enregistrer</button></div></form>`);
}
function copyForm(m) {
  const l = D.entries.filter((e) => e.month === Calc.shift(m, -1)), have = new Set(D.entries.filter((e) => e.month === m).map((e) => e.source_id));
  openModal(`<h2>Reprendre ${mName(Calc.shift(m, -1)).toLowerCase()}</h2><p class="muted">Cochez les revenus à recopier dans ${mName(m).toLowerCase()}, puis ajustez les montants et les heures.</p><form id="cf" data-m="${m}">${l.map((e) => `<label class="check"><input type="checkbox" name="ligne" value="${e.id}" ${!have.has(e.source_id) &&  D.src[e.source_id].category === "salaire" && !D.src[e.source_id].recurring_since ? "checked" : ""}><span style="flex:1">${esc(D.src[e.source_id].name)}${have.has(e.source_id) ? ` <span class="small muted">(déjà saisi ce mois ci)</span>` : ""}</span><span class="num">${eur(e.net_cents)}</span></label>`).join("")}<div class="actions"><button type="button" data-act="close">Annuler</button><button class="primary">Recopier</button></div></form>`);
}
function investForm(m) {
  const c = D.months.find((x) => x.month === m) || { invest_pct: 0, threshold_cents: 0, invested_cents: null };
  openModal(`<h2>Investissement, ${mName(m).toLowerCase()}</h2><form id="if" data-m="${m}"><div class="grid2"><div class="field"><label for="i-p">Part du revenu à investir (%)</label><input id="i-p" name="pct" type="number" min="0" max="100" value="${c.invest_pct}"></div><div class="field"><label for="i-s">Au dessus de cette somme, tout est investi (€)</label><input id="i-s" name="seuil" inputmode="decimal" value="${dec(c.threshold_cents)}" placeholder="Vide : pas de seuil"></div></div>
    <div class="field"><label for="i-r">Montant réellement investi (€)</label><input id="i-r" name="reel" inputmode="decimal" value="${c.invested_cents === null ? "" : String(c.invested_cents / 100).replace(".", ",")}" placeholder="Vide : calculé avec la règle"><div class="hint">Si vous le renseignez, il remplace le calcul dans tous les totaux.</div></div><div class="actions"><button type="button" data-act="close">Annuler</button><button class="primary">Enregistrer</button></div></form>`);
}
function sourceForm(id) {
  const s = D.src[id], l = D.entries.filter((e) => e.source_id === id).sort((a, b) => b.month.localeCompare(a.month));
  openModal(`<h2>${esc(s.name)}</h2><form id="sf" data-id="${id}"><div class="grid2"><div class="field"><label for="s-n">Nom</label><input id="s-n" name="name" required maxlength="150" value="${esc(s.name)}"></div><div class="field"><label for="s-c">Catégorie</label><select id="s-c" name="category">${catSelect(s.category)}</select></div></div>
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
  add: (d) => entryForm(null, d.m || (location.hash.startsWith("#/mois") ? (location.hash.match(/m=(\d{4}-\d\d)/) || [])[1] : "")),
  edit: (d) => entryForm(D.entries.find((e) => e.id === +d.id)), close: closeModal, copy: (d) => copyForm(d.m), invest: (d) => investForm(d.m), source: (d) => sourceForm(+d.id),
  del: (d) => { if (confirm("Supprimer ce revenu ?")) act(() => api("/entries/" + d.id, { method: "DELETE" }), "Revenu supprimé"); },
  confirm: (d) => { const p = pend(d); if (p) act(() => api("/entries", { method: "POST", body: { source: D.src[p.source_id].name, month: p.month, net_cents: p.net_cents, hours_c: p.hours_c, sessions: p.sessions } }), "Revenu confirmé"); },
  fix: (d) => entryForm({ ...pend(d), id: 0, note: "" }),
  skip: (d) => act(() => api(`/sources/${d.id}/skip`, { method: "POST", body: { month: d.m } }), "Ce mois ne sera plus proposé"),
  nohours: (d) => { const l = D.entries.filter((e) => e.month.startsWith(d.year) && !e.hours_c && ["freelance", "job"].includes(D.src[e.source_id].category)); openModal(`<h2>Missions sans heures</h2><div class="table-wrap"><table><tbody>${l.map((e) => `<tr class="click" tabindex="0" data-act="edit" data-id="${e.id}"><td>${esc(D.src[e.source_id].name)}<div class="small muted">${mName(e.month)}</div></td><td class="num">${eur(e.net_cents)}</td></tr>`).join("")}</tbody></table></div><div class="actions" style="margin-top:14px"><button data-act="close">Fermer</button></div>`); },
  import: () => act(async () => { const f = new FormData(); f.append("file", FILE); f.append("apply", "1"); return api("/import", { method: "POST", form: f }); }, "Import terminé").then((r) => { if (r) go("#/"); }),
  undo: () => { if (confirm("Revenir à l'état d'avant le dernier import ou la dernière restauration ? Les saisies faites depuis seront perdues.")) act(() => api("/import/undo", { method: "POST" }), "Retour effectué"); },
  pickrestore: () => $("#json").click(),
  theme: () => { const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; const t = dark ? "light" : "dark"; document.documentElement.dataset.theme = t; try { localStorage.setItem("rv-theme", t); } catch (e) { /* stockage bloqué */ } },
  menu: () => { const s = $("#sidebar"); s.classList.toggle("open"); if (s.classList.contains("open")) { const c = document.createElement("div"); c.className = "scrim"; c.dataset.act = "menu"; s.after(c); } else $(".scrim")?.remove(); },
};
document.addEventListener("click", (e) => { if (e.target.id === "modal") return closeModal(); const t = e.target.closest("[data-act]"); if (t) { e.preventDefault(); if (["confirm", "skip"].includes(t.dataset.act)) { if (t.disabled) return; t.disabled = true; setTimeout(() => { t.disabled = false; }, 3000); } return A[t.dataset.act](t.dataset); } const g = e.target.closest("[data-go]"); if (g) go(g.dataset.go); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); if (e.key === "Enter" && e.target.matches("tr[data-act], tr[data-go], .hit")) e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); });
document.addEventListener("pointermove", tipAt); document.addEventListener("focusin", tipAt); document.addEventListener("scroll", () => { $("#tip").hidden = true; }, true);
document.addEventListener("input", (e) => { if (!e.target.closest("#ef")) return; const f = $("#ef"); let t = ""; try { const n = num(f.net.value), h = num(f.hours.value); if (n && h) t = `Soit ${eur(Math.round(n / h * 100))} net par heure`; } catch (x) { /* saisie en cours */ } $("#f-r").textContent = t; if (e.target === f.day && f.day.value) f.month.value = f.day.value.slice(0, 7); });
document.addEventListener("change", (e) => { const t = e.target; if (t.id === "msel") go("#/mois?m=" + t.value); if (t.id === "sort") { const y = (location.hash.match(/annee=(\d{4})/) || [])[1]; go(`#/sources?tri=${t.value}${y ? "&annee=" + y : ""}`); }
  if (t.id === "xlsx" && t.files[0]) { preview(t.files[0]); t.value = ""; }
  if (t.id === "json" && t.files[0]) { const f = new FormData(); f.append("file", t.files[0]); t.value = ""; if (confirm("Remplacer toutes les données par celles de cette sauvegarde ?")) act(() => api("/restore", { method: "POST", form: f }), "Sauvegarde restaurée"); } });
document.addEventListener("submit", (e) => {
  e.preventDefault(); const f = e.target, v = Object.fromEntries(new FormData(f)), btn = $("button.primary", f); btn.disabled = true;
  const send = { ef: () => { const day = v.day && v.day.startsWith(v.month) ? v.day : ""; return act(() => api("/entries" + (f.dataset.id ? "/" + f.dataset.id : ""), { method: f.dataset.id ? "PUT" : "POST", body: { source: v.source, month: v.month, day, net_cents: num(v.net), hours_c: num(v.hours), sessions: +v.sessions || 0, note: v.note } }), "Revenu enregistré"); },
    cf: () => { const ids = new FormData(f).getAll("ligne").map(Number); return ids.length ? act(() => api("/entries/bulk", { method: "POST", body: { entries: ids.map((id) => { const x = D.entries.find((y) => y.id === id); return { source: D.src[x.source_id].name, month: f.dataset.m, net_cents: x.net_cents, hours_c: x.hours_c, sessions: x.sessions }; }) } }), ids.length + " revenu(s) recopié(s)") : toast("Cochez au moins un revenu.", true); },
    if: () => act(() => api("/months/" + f.dataset.m, { method: "PUT", body: { invest_pct: +v.pct || 0, threshold_cents: num(v.seuil), invested_cents: v.reel.trim() === "" ? null : num(v.reel) } }), "Investissement enregistré"),
    sf: () => { const name = v.merge ? D.src[v.merge].name : v.name; const other = D.sources.find((s) => s.id === +v.merge); if (other && !confirm(`Fusionner « ${D.src[f.dataset.id].name} » dans « ${other.name} » ?`)) return null; return act(() => api("/sources/" + f.dataset.id, { method: "PUT", body: { name, category: v.category, ...(other ? {} : { recurring: !!v.recurring }) } }), other ? "Sources fusionnées" : "Source enregistrée"); },
    setf: () => act(() => api("/settings", { method: "PUT", body: { objectif_cents: num(v.obj), brut_pct: num(v.brut) } }), "Réglages enregistrés") }[f.getAttribute("id")];
  Promise.resolve().then(send).catch((x) => toast(x.message, true)).finally(() => { btn.disabled = false; });
});
let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(draw, 120); });
addEventListener("hashchange", () => { closeModal(); render(); scrollTo(0, 0); });
function render() {
  const [path, qs] = location.hash.replace(/^#\/?/, "").split("?"), r = V[path] ? path : "accueil"; CH = []; $("#tip").hidden = true;
  if ($("#sidebar").classList.contains("open")) A.menu();
  const [title, html, actions] = V[r](Object.fromEntries(new URLSearchParams(qs || "")));
  $("#title").textContent = title; $("#view").innerHTML = html; $("#actions").innerHTML = actions || ""; $("#actions").hidden = !actions;
  $$("[data-route]").forEach((a) => { if (a.dataset.route === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  draw();
}
try { const t = localStorage.getItem("rv-theme"); if (t) document.documentElement.dataset.theme = t; } catch (e) { /* stockage bloqué */ }
icons();
load().then(render).catch((e) => { $("#view").innerHTML = `<div class="alert bad">${ic("alert")}<span>${esc(e.message)}</span></div>`; });
