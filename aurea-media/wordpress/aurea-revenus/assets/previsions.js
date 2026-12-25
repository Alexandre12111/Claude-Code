/* Écran Prévisions : fin d'année, impôt sur le revenu, part investie. Et film de l'année. Les calculs sont dans calc.js. */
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

  function taxHtml(E) {
    const T = tax(E), t = D.settings.tax, y = now(); if (!T) return "";
    const known = t.rate !== null, next = y + 1, line = (l) => `<li><i class="dotg" style="background:var(${COL(l.category)})"></i><span class="name">${esc(catName(l.category))}<small>${esc(Calc.KINDS[l.kind])}</small></span><span class="num">${eur0(l.net)}<small>${l.taxable > 0 ? `${eur0(l.taxable)} imposables` : "hors impôt"}</small></span></li>`;
    return `<div class="split tax">${`<div class="chart-panel"><div class="chart-head"><h2>Impôt sur le revenu ${y}</h2><button class="sm" data-act="taxform">Régler</button></div>
        <div class="big-line">${eur0(T.tax)}</div><p class="muted">${T.tax ? `soit ${p1(T.share)} de vos revenus imposables. Chaque euro de plus est imposé à ${p1(T.marginal, 0)}.` : "D'après vos réglages, vous ne seriez pas imposable."}</p>
        <dl class="kv sums"><dt>Revenu net imposable</dt><dd>${eur0(T.base)}</dd>${T.decote ? `<dt>Décote déduite</dt><dd>${eur0(T.decote * 100)}</dd>` : ""}${known ? `<dt>Déjà prélevé sur vos salaires</dt><dd>${eur0(T.withheld)}</dd><dt><b>${T.left >= 0 ? `Resterait à payer en ${next}` : `Vous serait remboursé en ${next}`}</b></dt><dd><b>${eur0(Math.abs(T.left))}</b></dd>` : ""}</dl>
        ${t.ok ? "" : `<div class="alert warn">${ic("alert")}<span>Vérifiez d'abord comment chaque revenu est imposé, votre nombre de parts et votre taux de prélèvement : sans cela, ce montant n'est qu'un ordre de grandeur. <button class="link-btn" data-act="taxform">Vérifier maintenant</button></span></div>`}</div>`}
      ${panel("Ce qui est compté", `<ul class="rows taxed">${T.lines.filter((l) => l.net).map(line).join("")}</ul>${T.work ? `<p class="hint">Abattement de 10 % sur les salaires : ${eur0(T.work)}.</p>` : ""}`)}</div>
      <p class="hint">Estimation, pas une déclaration. Barème de la loi de finances pour 2027, voté en décembre 2026, appliqué aux revenus de 2026. Le net imposable d'un salaire est estimé à 3,7 % de plus que le net avant impôt (CSG et CRDS non déductibles) : votre fiche de paie de décembre donne le chiffre exact. Ne sont pas comptés : les réductions et crédits d'impôt, les dividendes et les gains de placements. ${y > Calc.TAX.year ? "Le barème sera mis à jour avec la prochaine loi de finances. " : ""}Le simulateur officiel est sur <a href="https://www.impots.gouv.fr/simulateurs" target="_blank" rel="noopener">impots.gouv.fr</a>.</p>`;
  }

  function investHtml() {
    const y = now(), I = Calc.invested(D, y, D.today); if (!I) return "";
    return `${panel("Part de vos revenus investie", `<div class="big-line">${p1(I.rate)}</div><p class="muted">${eur0(I.put)} investis sur ${eur0(I.net)} de revenus en ${y}, remboursements d'emprunts compris si vous les suivez dans Investissements.</p>${chart("p2", { label: "Revenu et montant investi par mois", stack: I.rows.map((r) => ({ l: short(r.month), ghost: r.net, parts: r.put ? [["--g-epargne", r.put]] : [], tip: `<b>${mName(r.month)}</b>${tipRow("--bar-prev", "Revenu net", eur0(r.net))}${tipRow("--g-epargne", "Investi", eur0(r.put))}${r.net > 0 && r.put > 0 ? tipRow("", "Part", p1(r.put / r.net)) : ""}` })) })}${legend([["--g-epargne", "Investi"], ["--bar-prev", "Revenu net", "sq"]])}`)}`;
  }

  function view() {
    if (!D.entries.length) return ["Prévisions", emptyState()]; const E = end();
    return ["Prévisions", E ? `${yearHtml(E)}<h2>Impôt à prévoir</h2>${taxHtml(E)}${investHtml()}` : `<div class="panel empty">${ic("trend")}<b>Encore un peu tôt</b><span>L'estimation demande au moins deux mois saisis sur les douze derniers.</span></div>`];
  }

  function form() {
    const t = D.settings.tax, dot = (v) => String(v).replace(".", ","), used = new Set(D.entries.filter((e) => e.month.startsWith(String(now()))).map((e) => D.src[e.source_id].category));
    openModal(`<h2>Régler l'estimation d'impôt</h2><form id="taxf"><h3>Comment chaque revenu est imposé</h3>${Object.entries(D.categories).filter(([k]) => used.has(k)).map(([k, l]) => `<div class="field"><label for="k-${k}">${esc(l)}</label><select id="k-${k}" name="kind-${k}">${Object.entries(Calc.KINDS).map(([v, n]) => `<option value="${v}" ${t.kinds[k] === v ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></div>`).join("")}
      <h3>Votre foyer</h3><div class="grid2"><div class="field"><label for="x-p">Nombre de parts</label><input id="x-p" name="parts" inputmode="decimal" value="${dot(t.parts)}"><div class="hint">1 seul, 2 en couple, 0,5 de plus pour chacun des deux premiers enfants</div></div><div class="field"><label for="x-e">Autres salaires du foyer sur l'année (€)</label><input id="x-e" name="extra" inputmode="decimal" value="${dec(t.extra_cents)}" placeholder="0"><div class="hint">Net imposable, par exemple celui de votre conjoint</div></div></div>
      <label class="check"><input type="checkbox" name="couple" ${t.couple ? "checked" : ""}> Couple marié ou pacsé, une seule déclaration</label>
      <h3>Prélèvement à la source</h3><div class="field"><label for="x-r">Taux sur votre fiche de paie (%)</label><input id="x-r" name="rate" inputmode="decimal" value="${t.rate === null ? "" : dot(t.rate)}" placeholder="Laissez vide si vous ne savez pas"></div>
      <label class="check"><input type="checkbox" name="after" ${t.after ? "checked" : ""}> Je saisis mes salaires tels qu'ils arrivent sur mon compte, donc après prélèvement</label>
      <div class="actions"><button type="button" data-act="close">Annuler</button><button class="primary">Enregistrer</button></div></form>`);
  }
  const save = (f, v) => { const n = (x, d) => { const s = String(x ?? "").replace(/[\s€%]/g, "").replace(",", "."); if (s === "") return d; if (!Number.isFinite(+s)) throw new Error(`« ${x} » n'est pas un nombre.`); return +s; };
    return act(() => api("/settings", { method: "PUT", body: { tax: { ok: true, parts: n(v.parts, 1), couple: !!v.couple, rate: n(v.rate, null), after: !!v.after, extra_cents: num(v.extra), kinds: { ...D.settings.tax.kinds, ...Object.fromEntries(Object.entries(v).filter(([k]) => k.startsWith("kind-")).map(([k, x]) => [k.slice(5), x])) } } } }), "Estimation mise à jour"); };

  /** Raccourcis sur l'accueil, pour l'année en cours. */
  function tiles(y) {
    const E = +y === now() && end(); if (!E) return ""; const T = tax(E), I = Calc.invested(D, now(), D.today), t = (l, v, s) => `<a class="card link" href="#/previsions"><div class="label">${l}</div><div class="value">${v}</div><div class="sub">${s}</div></a>`;
    return `<h2>Prévisions</h2><div class="cards">${t(`Fin ${y}, estimation`, eur0(E.total), E.recurring + E.other > 100 ? `${eur0(E.recurring + E.other)} encore attendus` : "Presque tout est connu")}${T ? t("Impôt à prévoir", eur0(T.tax), D.settings.tax.ok ? (D.settings.tax.rate !== null && T.left > 0 ? `${eur0(T.left)} à payer en ${+y + 1}` : "Estimation") : "Estimation à vérifier") : ""}${I ? t("Part investie", p1(I.rate, 0), `${eur0(I.put)} en ${y}`) : ""}</div>`;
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
  return { view, form, save, tiles, film };
})();
