/* Écran Prévisions : fin d'année, impôt sur le revenu, qui encaisse chaque revenu, part investie. Et film de l'année. Les calculs sont dans calc.js. */
"use strict";
const Prevoir = (() => {
  const p1 = (x, d = 1) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: d }).format(x * 100) + "\u00a0%", low = (m) => mName(m, { month: "long" }).toLowerCase(), short = (m) => mName(m, { month: "short" }).replace(".", "").slice(0, 4);
  const now = () => +D.today.slice(0, 4), end = () => Calc.yearEnd(D, now(), D.today), tax = (E) => now() >= Calc.TAX.year ? Calc.taxAhead(E, D.settings.tax) : null;

  function yearHtml(E) {
    const y = now(), goal = D.settings.objectif_cents, rest = E.recurring + E.other, spread = E.high - E.low;
    const bars = E.months.map((m) => { const t = m.sure + m.recurring + m.other; return { l: short(m.month), href: "#/mois?m=" + m.month, parts: [["--bar", m.sure], ["--bar-soft", Math.round(m.recurring + m.other)]], tip: `<b>${mName(m.month)}</b>${m.sure ? tipRow("--bar", "Saisi", eur0(m.sure)) : ""}${m.recurring ? tipRow("--bar-soft", "Revenu récurrent attendu", eur0(m.recurring)) : ""}${m.other >= 100 ? tipRow("--bar-soft", "Autres, en moyenne", eur0(m.other)) : ""}${t ? "" : "Rien de saisi"}` }; });
    return `${hero({ label: `Revenu net estimé fin ${y}`, value: E.total, sub: `<span>${spread > 200 ? `entre ${eur0(E.low)} et ${eur0(E.high)}, selon vos revenus irréguliers` : "presque tout est déjà connu"}</span>`, chart: chart("p1", { lead: true, label: `Revenu net de ${y}, saisi et attendu`, stack: bars }), foot: legend([["--bar", "Déjà saisi"], ["--bar-soft", "Attendu"]]) })}
      <div class="cards">${card("Déjà saisi", eur0(E.sure), p1(E.total ? E.sure / E.total : 0, 0) + " de l'estimation")}${card("Récurrents attendus", eur0(E.recurring), E.recurring ? "Au dernier montant connu" : D.sources.some((s) => s.recurring_since) ? "Tous déjà saisis" : "Aucune source récurrente")}${card("Autres revenus attendus", eur0(E.other), `Moyenne de vos ${E.base} derniers mois`)}
      ${goal ? `<div class="card with-ring">${ring(E.total / goal)}<div><div class="label">Objectif annuel</div><div class="value">${eur0(goal)}</div><div class="sub">${E.total >= goal ? `Dépassé de ${eur0(E.total - goal)}` : `Il manquerait ${eur0(goal - E.total)}`}</div></div></div>` : ""}</div>${rest ? "" : `<p class="hint">Plus rien d'attendu d'ici la fin de l'année.</p>`}`;
  }

  const pc = (x) => p1(x / 100, 2);
  const plural = (n, a, b) => `${n} ${n > 1 ? b : a}`, todo = () => Calc.undecided(D, now()), WHO = "#/previsions?v=encaissement";

  function taxHtml(E) {
    const T = tax(E), t = D.settings.tax, y = now(); if (!T) return "";
    const known = t.rate !== null, next = y + 1, open = todo(), has = (k) => T.lines.some((l) => l.kind === k && l.net > 0), why = (l) => [T.due.some((d) => d.kind === l.kind) ? `${pc(t.rates[l.kind].pay)} à payer${l.free ? ", impôt compris" : ""}` : "", !l.free && l.cut < 100 ? (l.cut ? `Abattement de ${pc(l.cut)}` : "Sans abattement") : "", l.kind === "societe" && !t.rates.societe.pay ? "Hors de votre impôt personnel" : ""].filter(Boolean).join(", ");
    const line = (l) => { const d = T.due.find((x) => x.kind === l.kind); return `<li><i class="dotg" style="background:var(${KC(l.kind)})"></i><span class="name">${Calc.KINDS[l.kind]}<small>${why(l)}</small></span><span class="num">${eur0(l.net)}<small>${l.taxable > 0 && !l.free ? `${eur0(l.taxable)} imposables` : d ? `${eur0(d.amount)} à payer` : "hors impôt"}</small></span></li>`; };
    return `<div class="split tax"><div class="chart-panel"><div class="chart-head"><h2>À prévoir pour ${y}</h2><button class="sm" data-act="taxform">Modifier les taux</button></div>
        <div class="big-line">${eur0(T.total)}</div><p class="muted">${T.total ? `soit ${p1(T.share)} des revenus concernés.` : "D'après vos réglages, vous n'auriez rien à payer."}</p>
        <dl class="kv sums"><dt>Impôt sur le revenu</dt><dd>${eur0(T.tax)}</dd>${T.due.map((d) => `<dt>${Calc.KINDS[d.kind]}, ${pc(d.rate)} de ${eur0(d.net)}</dt><dd>${eur0(d.amount)}</dd>`).join("")}</dl>
        <h3>Impôt sur le revenu</h3><dl class="kv sums"><dt>Revenu net imposable</dt><dd>${eur0(T.base)}</dd>${T.tax ? `<dt>Taux sur chaque euro de plus</dt><dd>${p1(T.marginal, 0)}</dd>` : ""}${T.decote ? `<dt>Décote déduite</dt><dd>${eur0(T.decote * 100)}</dd>` : ""}${known ? `<dt>Déjà prélevé sur vos salaires</dt><dd>${eur0(T.withheld)}</dd><dt><b>${T.left >= 0 ? `Resterait à payer en ${next}` : `Vous serait remboursé en ${next}`}</b></dt><dd><b>${eur0(Math.abs(T.left))}</b></dd>` : ""}</dl>
        ${open.length ? `<div class="alert warn">${ic("alert")}<span>${plural(open.length, "source attend", "sources attendent")} votre choix : salaire, micro entreprise, SASU ou en direct. L'impôt en dépend. <a href="${WHO}">Choisir maintenant</a></span></div>` : t.ok ? "" : `<div class="alert warn">${ic("alert")}<span>Vérifiez les taux, votre nombre de parts et votre taux de prélèvement : sans cela, ce montant n'est qu'un ordre de grandeur. <button class="link-btn" data-act="taxform">Vérifier maintenant</button></span></div>`}</div>
      ${panel("Ce qui est compté", `<ul class="rows taxed">${T.lines.filter((l) => l.net).map(line).join("")}</ul>${has("direct") ? `<p class="hint">Un paiement reçu en direct est imposable aussi, même sans facture. S'il revient régulièrement, passez le par votre micro entreprise.</p>` : ""}`, `<a class="btn sm" href="${WHO}">Modifier</a>`)}</div>
      <p class="hint">Estimation, pas une déclaration. Barème de la loi de finances pour 2027, voté en décembre 2026, appliqué aux revenus de 2026. Le net imposable d'un salaire est estimé à ${pc(D.settings.tax.plus)} de plus que le net avant impôt (CSG et CRDS non déductibles) : votre fiche de paie de décembre donne le chiffre exact. Pour la micro entreprise et les paiements en direct, le montant saisi doit être celui payé par le client. Ne sont pas comptés : les réductions et crédits d'impôt, les dividendes et les gains de placements. ${y > Calc.TAX.year ? "Le barème sera mis à jour avec la prochaine loi de finances. " : ""}Le simulateur officiel est sur <a href="https://www.impots.gouv.fr/simulateurs" target="_blank" rel="noopener">impots.gouv.fr</a>.</p>`;
  }

  // ------------------------------------------------------------ qui encaisse chaque revenu
  const KC = (k) => UI.HUES[Math.max(0, Object.keys(Calc.KINDS).indexOf(k)) % 6], fam = (e) => Calc.kindOf(e, D.src[e.source_id], D.settings.tax), OPEN = new Set();
  /** Ce que chaque choix implique, avec vos taux. */
  const hint = (k) => { const t = D.settings.tax, r = t.rates[k]; if (!r) return "Vous pourrez aussi décider plus tard, dans Prévisions.";
    const pay = r.pay ? `${pc(r.pay)} à payer${k === "micro" && t.vl ? ", impôt compris" : ""}. ` : "", cut = r.cut >= 100 || (k === "micro" && t.vl) ? "" : r.cut ? `Imposé après un abattement de ${pc(r.cut)}. ` : "Imposé en totalité. ";
    return pay + cut + ({ micro: "Saisissez ce que le client a payé.", societe: "Encaissé par votre société, hors de votre impôt personnel.", direct: "Payé à vous, sans passer par une entreprise : c'est imposable aussi.", non: "Vente d'objets personnels, remboursement, cadeau." }[k] || ""); };
  /** Choix commun à tous les revenus d'une source cette année, "" s'ils diffèrent. */
  const ofSource = (id) => { const l = D.entries.filter((e) => e.source_id === id), y = l.filter((e) => e.month.startsWith(String(now()))), k = [...new Set((y.length ? y : l).map(fam))]; return k.length > 1 ? "" : k[0] || Calc.kindOf(null, D.src[id], D.settings.tax); };
  const opts = (cur, mixed) => `${mixed ? `<option value="" ${cur ? "" : "selected"}>Selon le revenu</option>` : ""}${Object.entries(Calc.KINDS).map(([k, n]) => `<option value="${k}" ${k === cur ? "selected" : ""}>${n}</option>`).join("")}`;
  const menu = (type, id, cur, label, mixed) => `<label class="pick sel who-pick"><i class="dotg" style="background:var(${cur ? KC(cur) : "--line-strong"})"></i><span>${cur ? Calc.KINDS[cur] : "Selon le revenu"}</span>${ic("down")}<select id="w-${type}-${id}" data-who="${type}" data-id="${id}" aria-label="Encaissement de ${esc(label)}">${opts(cur, mixed)}</select></label>`;

  function whoHtml() {
    const y = now(), list = D.entries.filter((e) => e.month.startsWith(String(y))), open = new Map(todo().map((s) => [s.id, s])), sum = {}; for (const e of list) sum[fam(e)] = (sum[fam(e)] || 0) + e.net_cents;
    if (!list.length) return `<div class="panel empty">${ic("layers")}<b>Rien de saisi en ${y}</b><span>Vos revenus de l'année apparaîtront ici.</span></div>`;
    const rows = Calc.bySource(list, D.sources).sort((a, b) => open.has(b.id) - open.has(a.id) || b.net - a.net);
    const row = (s) => { const l = list.filter((e) => e.source_id === s.id).sort((a, b) => b.month.localeCompare(a.month) || b.id - a.id), cur = ofSource(s.id);
      return `<li>${avS(s.id)}<span class="name"><b>${esc(s.name)}</b><small>${eur0(s.net)}, ${plural(l.length, "revenu", "revenus")}</small></span>${open.has(s.id) ? `<span class="badge b-warn">À confirmer</span>` : ""}${menu("s", s.id, cur, s.name, l.length > 1)}
        ${l.length > 1 ? `<details data-src="${s.id}" ${!cur || OPEN.has(s.id) ? "open" : ""}><summary>Choisir revenu par revenu</summary><ul class="rows">${l.map((e) => `<li><span class="name">${mName(e.month)}<small>${eur(e.net_cents)}${e.note ? `, ${esc(e.note)}` : ""}</small></span>${menu("e", e.id, fam(e), `${s.name}, ${mName(e.month).toLowerCase()}`)}</li>`).join("")}</ul></details>` : ""}</li>`; };
    return `${open.size ? `<div class="alert warn">${ic("alert")}<span>${plural(open.size, "source est à confirmer", "sources sont à confirmer")}. Les choix affichés sont des propositions : corrigez ce qui est faux, puis validez le reste.</span><button class="sm" data-act="whook">Tout est correct</button></div>` : ""}
      ${panel(`Vos revenus de ${y}`, donut(Object.keys(Calc.KINDS).filter((k) => sum[k] > 0).map((k) => ({ name: Calc.KINDS[k], v: sum[k], color: KC(k) })), { label: "net en " + y, fmt: eur0 }))}
      <h2>Source par source</h2><div class="panel panel-pad"><ul class="rows who-list">${rows.map(row).join("")}</ul></div>
      <p class="hint">Le choix fait sur une source vaut pour tous ses revenus de ${y} et pour les suivants. Pour une exception, ouvrez « Choisir revenu par revenu ».</p>`;
  }
  /** Un choix vient d'être fait dans une liste. */
  function pick(el) {
    const type = el.dataset.who, id = +el.dataset.id, k = el.value; if (!k) return null; const e = type === "e" && D.entries.find((x) => x.id === id), s = D.src[e ? e.source_id : id]; if (e) OPEN.add(s.id);
    return act(() => api("/kinds", { method: "POST", body: { year: String(now()), [e ? "entries" : "sources"]: { [id]: k } } }), `${s.name} : ${Calc.KINDS[k]}`).then(() => { const n = document.getElementById(el.id); if (n) n.focus({ preventScroll: true }); });
  }
  /** « Tout est correct » : les propositions deviennent vos choix, sans toucher à ceux déjà faits. */
  function confirmAll() {
    const b = { year: String(now()), sources: {}, entries: {} }, of = (e) => fam(e);
    for (const s of todo()) if (s.open.length === s.all) b.sources[s.id] = of(s.open[0]); else for (const e of s.open) b.entries[e.id] = of(e);
    return act(() => api("/kinds", { method: "POST", body: b }), "Choix enregistrés");
  }
  /** Dans la fiche d'un revenu : une touche par possibilité. */
  const field = (cur) => `<fieldset class="field"><legend>Comment l'encaissez vous ?</legend><div class="picks small">${Object.entries(Calc.KINDS).map(([k, n]) => `<label class="pick"><input type="radio" class="sr-only" name="kind" value="${k}" ${k === cur ? "checked" : ""}>${n}</label>`).join("")}</div><p class="hint" id="f-k">${hint(cur)}</p></fieldset>`;
  /** Dernier choix connu pour une source, proposé quand on la saisit de nouveau. */
  const usual = (name) => { const s = D.sources.find((x) => x.name.toLowerCase() === String(name).trim().toLowerCase()); if (!s) return ""; const l = D.entries.filter((e) => e.source_id === s.id).sort((a, b) => a.month.localeCompare(b.month) || a.id - b.id).pop(); return Calc.kindOf(l, s, D.settings.tax); };
  addEventListener("toggle", (e) => { const id = +(e.target.dataset || {}).src; if (id) OPEN[e.target.open ? "add" : "delete"](id); }, true);

  function investHtml() {
    const y = now(), I = Calc.invested(D, y, D.today); if (!I) return "";
    return `${panel("Part de vos revenus investie", `<div class="big-line">${p1(I.rate)}</div><p class="muted">${eur0(I.put)} investis sur ${eur0(I.net)} de revenus en ${y}, remboursements d'emprunts compris si vous les suivez dans Investissements.</p>${chart("p2", { label: "Revenu et montant investi par mois", stack: I.rows.map((r) => ({ l: short(r.month), ghost: r.net, parts: r.put ? [["--g-epargne", r.put]] : [], tip: `<b>${mName(r.month)}</b>${tipRow("--bar-prev", "Revenu net", eur0(r.net))}${tipRow("--g-epargne", "Investi", eur0(r.put))}${r.net > 0 && r.put > 0 ? tipRow("", "Part", p1(r.put / r.net)) : ""}` })) })}${legend([["--g-epargne", "Investi"], ["--bar-prev", "Revenu net", "sq"]])}`)}`;
  }

  function view(q) {
    if (!D.entries.length) return ["Prévisions", emptyState()]; const who = q.v === "encaissement", E = end();
    return ["Prévisions", who ? whoHtml() : E ? `${yearHtml(E)}<h2>Impôt à prévoir</h2>${taxHtml(E)}${investHtml()}` : `<div class="panel empty">${ic("trend")}<b>Encore un peu tôt</b><span>L'estimation demande au moins deux mois saisis sur les douze derniers.</span></div>`,
      seg([["", "Estimation"], ["encaissement", "Encaissement"]], who ? "encaissement" : "", (k) => "#/previsions" + (k ? "?v=" + k : ""))];
  }

  /** Tous les taux et le foyer. Le même formulaire dans Réglages et depuis Prévisions. */
  function fields() {
    const t = D.settings.tax, dot = (v) => String(v).replace(".", ","), f = (name, label, v, hint = "", more = "") => `<div class="field"><label for="x-${name}">${label}</label><input id="x-${name}" name="${name}" inputmode="decimal" value="${v}" ${more}>${hint ? `<div class="hint">${hint}</div>` : ""}</div>`, rate = (k, x, label, hint) => f(`${k}-${x}`, label, dot(t.rates[k][x]), hint);
    return `<h3>Micro entreprise</h3><div class="grid2">${rate("micro", "pay", "À payer sur ce que vous encaissez (%)", "Cotisations, et impôt si la case est cochée")}${rate("micro", "cut", "Abattement avant l'impôt (%)", "50 pour des services, 34 pour une activité libérale, 71 pour des ventes")}</div>
      <label class="check"><input type="checkbox" name="vl" ${t.vl ? "checked" : ""}> L'impôt sur le revenu est compris dans ce taux (versement libératoire)</label>
      <h3>Ma SASU</h3>${rate("societe", "pay", "À payer sur ce que vous encaissez (%)", "0 : votre société paie elle même, rien n'est compté ici")}
      <h3>En direct</h3><div class="grid2">${rate("direct", "pay", "À payer sur ce que vous encaissez (%)")}${rate("direct", "cut", "Abattement avant l'impôt (%)", "100 : hors impôt sur le revenu")}</div>
      <h3>Salaire</h3><div class="grid2">${f("rate", "Prélèvement à la source (%)", t.rate === null ? "" : dot(t.rate), "Le taux de votre fiche de paie", 'placeholder="Vide si vous ne savez pas"')}${rate("salaire", "cut", "Abattement avant l'impôt (%)")}</div>${f("plus", "Net imposable, en plus du net versé (%)", dot(t.plus), "CSG et CRDS non déductibles")}
      <label class="check"><input type="checkbox" name="after" ${t.after ? "checked" : ""}> Je saisis mes salaires tels qu'ils arrivent sur mon compte, donc après prélèvement</label>
      <h3>Votre foyer</h3><div class="grid2">${f("parts", "Nombre de parts", dot(t.parts), "1 seul, 2 en couple, 0,5 de plus pour chacun des deux premiers enfants")}${f("extra", "Autres salaires du foyer sur l'année (€)", dec(t.extra_cents), "Net imposable, par exemple celui de votre conjoint", 'placeholder="0"')}</div>
      <label class="check"><input type="checkbox" name="couple" ${t.couple ? "checked" : ""}> Couple marié ou pacsé, une seule déclaration</label>`;
  }
  const form = () => openModal(`<h2>Taux et impôt</h2><form id="taxf">${fields()}<div class="actions"><button type="button" data-act="close">Annuler</button><button class="primary">Enregistrer</button></div></form>`);
  /** La même chose, dans l'écran Réglages. */
  const settings = () => `<h2>Taux et impôt</h2><form class="panel panel-pad taxes" id="taxf"><p class="muted">Ils servent à estimer ce que vous aurez à payer. Qui encaisse chaque revenu se choisit dans <a href="${WHO}">Prévisions, Encaissement</a>.</p>${fields()}<button class="primary">Enregistrer</button></form>`;
  const save = (f, v) => { const t = D.settings.tax, n = (x, d) => { const s = String(x ?? "").replace(/[\s€%]/g, "").replace(",", "."); if (s === "") return d; if (!Number.isFinite(+s)) throw new Error(`« ${x} » n'est pas un nombre.`); return +s; };
    const rates = Object.fromEntries(Object.entries(t.rates).map(([k, r]) => [k, Object.fromEntries(Object.keys(r).map((x) => [x, `${k}-${x}` in v ? n(v[`${k}-${x}`], 0) : r[x]]))]));
    return act(() => api("/settings", { method: "PUT", body: { tax: { ok: true, parts: n(v.parts, 1), couple: !!v.couple, rate: n(v.rate, null), after: !!v.after, extra_cents: num(v.extra), rates, vl: !!v.vl, plus: n(v.plus, 0), kinds: t.kinds } } }), "Taux enregistrés"); };

  /** Raccourcis sur l'accueil, pour l'année en cours. */
  function tiles(y) {
    const E = +y === now() && end(); if (!E) return ""; const T = tax(E), I = Calc.invested(D, now(), D.today), t = (l, v, s) => `<a class="card link" href="#/previsions"><div class="label">${l}</div><div class="value">${v}</div><div class="sub">${s}</div></a>`;
    return `<h2>Prévisions</h2><div class="cards">${t(`Fin ${y}, estimation`, eur0(E.total), E.recurring + E.other > 100 ? `${eur0(E.recurring + E.other)} encore attendus` : "Presque tout est connu")}${T ? t("Impôt à prévoir", eur0(T.total), todo().length ? plural(todo().length, "source à confirmer", "sources à confirmer") : D.settings.tax.ok ? (T.due.length ? `dont ${eur0(T.tax)} d'impôt sur le revenu` : D.settings.tax.rate !== null && T.left > 0 ? `${eur0(T.left)} à payer en ${+y + 1}` : "Estimation") : "Estimation à vérifier") : ""}${I ? t("Part investie", p1(I.rate, 0), `${eur0(I.put)} en ${y}`) : ""}</div>`;
  }

  /** Pages du film de l'année y. */
  function film(y) {
    const l = D.entries.filter((e) => e.month.startsWith(String(y))); if (!l.length) return null; const T = Calc.year(D, y), by = Calc.byMonth(l), ms = Calc.yearMonths(y).map((m) => ({ m, v: by[m] ? Calc.sum(by[m]).net : 0 })), best = [...ms].sort((a, b) => b.v - a.v)[0], src = Calc.bySource(l, D.sources).filter((s) => s.net > 0), rate = src.filter((s) => s.rate !== null && s.hours >= 100).sort((a, b) => b.rate - a.rate), cat = Calc.byCategory(l, D.sources).filter((c) => c.net > 0), b = (v) => `<p class="film-big">${big(v)}</p>`, partial = D.today < `${y}-12-31`, I = Calc.invested(D, y, D.today), d = T.prev && T.compared ? Calc.delta(T.cur.net, T.prev.net) : null;
    return [{ over: "Aurea Revenus", title: `Votre année ${y} en images`, html: `<p>Votre travail, vos sources et vos meilleurs moments.${partial ? " Les chiffres sont arrêtés à aujourd'hui." : ""}</p>`, tint: "--gold" },
      { over: "Au total", title: "Vous avez gagné, en net", html: `${b(T.net)}${Socle.bars(ms.map((x) => [mName(x.m, { month: "narrow" }).toUpperCase(), Math.max(0, x.v)]))}<p>${eur0(T.avg)} par mois en moyenne.</p>`, tint: "--g-bourse" },
      d !== null ? { over: `Par rapport à ${y - 1}`, title: d >= 0 ? "Vous avez fait mieux" : "Une année plus calme", html: `<p class="film-big">${d > 0 ? "+" : ""}${p1(d)}</p><p>${d >= 0 ? eur0(T.cur.net - T.prev.net) + " de plus" : eur0(T.prev.net - T.cur.net) + " de moins"}${T.compared < T.months ? `, sur les ${T.compared} mois comparables` : ""}.</p>`, tint: d >= 0 ? "--g-epargne" : "--g-proche" } : null,
      T.months > 1 ? { over: "Votre meilleur mois", title: mName(best.m, { month: "long" }), html: `${b(best.v)}<p>${T.avg > 0 ? `${p1(best.v / T.avg - 1, 0)} au dessus de votre mois moyen.` : ""}</p>`, tint: "--g-epargne" } : null,
      src.length > 1 ? { over: "Vos sources", title: `${esc(src[0].name)} arrive en tête`, html: `${Socle.top(src.slice(0, 5).map((s) => [s.name, s.net, eur0(s.net)]))}<p>${src.length} sources différentes cette année.</p>`, tint: "--g-crypto" } : null,
      rate.length > 1 ? { over: "Votre temps le mieux payé", title: `${esc(rate[0].name)}`, html: `${Socle.top(rate.slice(0, 5).map((s) => [s.name, s.rate, eur0(s.rate) + " / h"]))}<p>Net par heure travaillée. Votre moyenne : ${eur(T.rate)}.</p>`, tint: "--g-immobilier" } : null,
      T.hours ? { over: "Votre temps", title: `${hrs(Math.round(T.hours / 100) * 100)} de travail`, html: `<p>Soit ${hrs(Math.round(T.weekly / 100) * 100)} par semaine en moyenne${cat.length > 1 ? `, réparties sur ${cat.length} types d'activités` : ""}.</p>`, tint: "--g-banque" } : null,
      { over: "Pour finir", title: `Merci pour tout ce travail`, html: `<p>${I && I.rate > 0 ? `Vous avez investi ${p1(I.rate, 0)} de vos revenus. ` : ""}Belle année ${y + 1} !</p>`, tint: "--gold" }].filter(Boolean);
  }
  return { view, form, settings, save, tiles, film, pick, confirmAll, field, hint, usual, opts, ofSource, fam };
})();
