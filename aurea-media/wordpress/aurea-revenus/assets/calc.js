/* Calculs (sans affichage) : testés dans tests/calc.test.js. Montants en centimes, heures en centièmes. */
const Calc = {
  /* Net par heure : seules les lignes avec des heures comptent, sinon une prime ou une vente sans heures fausserait le taux. */
  sum(entries) {
    const s = { net: 0, hours: 0, sessions: 0, paid: 0, n: entries.length };
    for (const e of entries) { s.net += e.net_cents; s.hours += e.hours_c; s.sessions += e.sessions; if (e.hours_c > 0) s.paid += e.net_cents; }
    s.rate = s.hours ? Math.round(s.paid / s.hours * 100) : null;
    return s;
  },
  shift(month, n) { const [y, m] = month.split("-").map(Number); const t = y * 12 + m - 1 + n; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, "0")}`; },
  yearMonths(y) { return Array.from({ length: 12 }, (_, i) => `${y}-${String(i + 1).padStart(2, "0")}`); },
  daysIn(month) { const [y, m] = month.split("-").map(Number); return new Date(y, m, 0).getDate(); },
  byMonth(entries) { const o = {}; for (const e of entries) (o[e.month] = o[e.month] || []).push(e); return o; },
  /* Année comparée à la précédente sur les mêmes mois seulement. */
  year(data, y) {
    const by = Calc.byMonth(data.entries), ms = Calc.yearMonths(y), filled = ms.filter((m) => by[m]);
    const pick = (l) => Calc.sum(l.flatMap((m) => by[m] || []));
    const same = filled.map((m) => Calc.shift(m, -12)).filter((m) => by[m]);
    const cmp = filled.filter((m) => by[Calc.shift(m, -12)]);
    const t = pick(filled), days = filled.reduce((s, m) => s + Calc.daysIn(m), 0);
    return { ...t, months: filled.length, avg: filled.length ? Math.round(t.net / filled.length) : 0,
      weekly: days ? t.hours / (days / 7) : 0, monthly: filled.length ? t.hours / filled.length : 0,
      prev: same.length ? pick(same) : null, cur: pick(cmp), compared: cmp.length };
  },
  delta(a, b) { return b ? (a - b) / Math.abs(b) : null; },
  /* Projection : mois terminés de l'année + moyenne de ces mois pour le reste. */
  projection(data, y, today) {
    const by = Calc.byMonth(data.entries), cur = today.slice(0, 7);
    const done = Calc.yearMonths(y).filter((m) => m < cur && by[m]);
    if (!cur.startsWith(String(y)) || done.length < 2 || cur.endsWith("-12")) return null;
    const total = Calc.sum(done.flatMap((m) => by[m])).net;
    const now = by[cur] ? Calc.sum(by[cur]).net : 0, avg = total / done.length, left = 12 - Number(cur.slice(5));
    return Math.round(total + Math.max(now, left || !now ? avg : now) + avg * left);
  },
  /* Fin d'année : ce qui est saisi, les revenus récurrents encore attendus, puis la moyenne des autres sur 12 mois. Fourchette : la dispersion de ces autres revenus. */
  yearEnd(data, y, today) {
    const cur = today.slice(0, 7); if (!cur.startsWith(String(y))) return null;
    const src = Object.fromEntries(data.sources.map((s) => [s.id, s])), tax = (data.settings || {}).tax, kind = (e) => Calc.kindOf(e, src[e.source_id], tax), rec = new Set(data.sources.filter((s) => s.recurring_since).map((s) => s.id)), have = new Set(data.entries.map((e) => e.month));
    const W = []; for (let i = -12; i < 0; i++) if (have.has(Calc.shift(cur, i))) W.push(Calc.shift(cur, i)); if (W.length < 2) return null;
    const C = {}, at = (k) => C[k] = C[k] || { sure: 0, recurring: 0, other: 0 }, months = Calc.yearMonths(y).map((m) => ({ month: m, sure: 0, recurring: 0, other: 0 })), row = Object.fromEntries(months.map((m) => [m.month, m]));
    for (const e of data.entries) if (row[e.month]) { row[e.month].sure += e.net_cents; at(kind(e)).sure += e.net_cents; }
    const add = (m, k, f, v) => { row[m][f] += v; at(k)[f] += v; };
    for (const s of data.sources.filter((x) => x.recurring_since)) {
      const mine = data.entries.filter((e) => e.source_id === s.id).sort((a, b) => a.month.localeCompare(b.month) || a.net_cents - b.net_cents), skip = (s.skips || "").split(",");
      for (const { month: m } of months) { if (m <= s.recurring_since || skip.includes(m) || mine.some((e) => e.month === m)) continue; const l = mine.filter((e) => e.month < m).pop(); if (l) add(m, kind(l), "recurring", l.net_cents); }
    }
    const V = W.map((m) => data.entries.filter((e) => e.month === m && !rec.has(e.source_id))), per = V.map((l) => l.reduce((a, e) => a + e.net_cents, 0)), avg = per.reduce((a, v) => a + v, 0) / W.length, mean = {};
    for (const e of V.flat()) mean[kind(e)] = (mean[kind(e)] || 0) + e.net_cents / W.length;
    const started = data.entries.some((e) => e.month === cur && !rec.has(e.source_id)), dim = Calc.daysIn(cur); let n = 0;
    for (const { month: m } of months) { if (m < cur) continue; const f = m > cur || !started ? 1 : (dim - Number(today.slice(8))) / dim; n += f; for (const k in mean) add(m, k, "other", mean[k] * f); }
    const sum = (f) => months.reduce((a, m) => a + m[f], 0), sure = sum("sure"), recurring = sum("recurring"), other = sum("other"), total = sure + recurring + other, sd = Math.sqrt(per.reduce((a, v) => a + (v - avg) ** 2, 0) / (W.length - 1)) * Math.sqrt(n);
    return { sure, recurring, other: Math.round(other), total: Math.round(total), low: Math.round(Math.max(sure + recurring, total - sd)), high: Math.round(total + sd), months, kinds: C, base: W.length };
  },
  /* Impôt sur le revenu, règles votées pour les revenus de 2026 (loi de finances pour 2027). Montants du barème en euros. */
  TAX: { year: 2026, steps: [[11855, 0], [30230, .11], [86438, .3], [185919, .41], [Infinity, .45]], decote: [915, 1513], slope: .4525, cap: 1847, work: { min: 509, max: 14555 }, floor: 61 },
  /* Qui encaisse un revenu, et ce que cela change pour l'impôt. */
  KINDS: { salaire: "Salaire", micro: "Micro entreprise", societe: "Ma SASU", non: "Non imposable" },
  /* Taux de départ, en %, modifiables dans les réglages. pay : à payer sur le montant encaissé. cut : abattement avant l'impôt sur le revenu (100 : hors impôt). */
  RATES: { salaire: { pay: 0, cut: 10 }, micro: { pay: 23, cut: 50 }, societe: { pay: 0, cut: 100 }, non: { pay: 0, cut: 100 } },
  /* Le choix fait sur le revenu, sinon celui de sa source, sinon la proposition de la catégorie (même règle que RV_Store::kind_of). */
  kindOf: (e, s, tax) => (e && e.tax_kind) || s.tax_kind || ((tax || {}).kinds || {})[s.category] || "non",
  /* Sources de l'année dont personne n'a encore dit qui encaisse. Salaires et primes : pas de doute. */
  undecided(data, y) {
    const o = {}; for (const e of data.entries) if (e.month.startsWith(String(y))) (o[e.source_id] = o[e.source_id] || []).push(e);
    return data.sources.filter((s) => o[s.id] && !s.tax_kind && !["salaire", "prime"].includes(s.category)).map((s) => ({ ...s, open: o[s.id].filter((e) => !e.tax_kind), all: o[s.id].length })).filter((s) => s.open.length);
  },
  /* Impôt d'un foyer. base : revenu net imposable en euros, après abattements. */
  incomeTax(base, parts = 1, couple = false) {
    const T = Calc.TAX, one = (r) => { let t = 0, from = 0; for (const [to, k] of T.steps) { if (r > from) t += (Math.min(r, to) - from) * k; from = to; } return t; }, own = couple ? 2 : 1, R = Math.max(0, Math.floor(base));
    const split = parts * one(R / parts), full = own * one(R / own), least = full - Math.max(0, parts - own) * 2 * T.cap, gross = Math.max(split, least), cut = gross ? Math.max(0, Math.min(gross, T.decote[couple ? 1 : 0] - T.slope * gross)) : 0, tax = Math.round(gross - cut);
    return { tax: tax < T.floor ? 0 : tax, gross: Math.round(gross), decote: Math.round(cut), capped: least > split, marginal: (T.steps.find(([to]) => R / (least > split ? own : parts) <= to) || T.steps[4])[1] };
  },
  /* Impôt à prévoir sur l'année, à partir de l'estimation de fin d'année. Deux morceaux : l'impôt sur le revenu (tax), et ce qui se paie en part du montant encaissé (due). */
  taxAhead(end, t) {
    const T = Calc.TAX, R = Object.fromEntries(Object.entries(Calc.RATES).map(([k, r]) => [k, { ...r, ...(t.rates || {})[k] }])), UP = 1 + (t.plus ?? 3.7) / 100, rate = (t.rate || 0) / 100, net = Object.fromEntries(Object.entries(end.kinds).map(([k, c]) => [k, c.sure + c.recurring + c.other])); let withheld = 0, pay = 0;
    if (net.salaire) { const before = t.after && rate ? net.salaire / (1 - UP * rate) : net.salaire; pay = Math.max(0, before * UP); withheld = before * UP * rate; }
    const wages = pay + (t.extra_cents || 0), work = wages && R.salaire.cut ? Math.min(wages, Math.max(T.work.min * 100, Math.min(T.work.max * 100, wages * R.salaire.cut / 100))) : 0, less = (k) => { const v = Math.max(0, net[k] || 0), c = R[k].cut; return c >= 100 ? 0 : c ? Math.max(0, v - Math.max(30500, v * c / 100)) : v; };
    const taxed = { salaire: wages ? pay - work * pay / wages : 0 }; for (const k in net) if (k !== "salaire") taxed[k] = less(k);
    /* Versement libératoire : l'impôt est déjà dans le taux de la micro entreprise, elle n'entre pas dans l'impôt sur le revenu. effect : ce que la règle officielle du taux effectif ajouterait à l'impôt des autres revenus, compté seulement si t.eff. */
    const sum = wages - work + Object.entries(taxed).reduce((a, [k, v]) => a + (k === "salaire" ? 0 : v), 0), free = t.vl ? taxed.micro || 0 : 0, base = sum - free, own1 = Calc.incomeTax(base / 100, t.parts || 1, !!t.couple), whole = free ? Calc.incomeTax(sum / 100, t.parts || 1, !!t.couple) : own1;
    const effect = free && sum ? Math.max(0, Math.round(whole.tax * base / sum) - own1.tax) * 100 : 0, r = t.eff && effect ? whole : own1, tax = own1.tax * 100 + (t.eff ? effect : 0); if (t.vl) taxed.micro = 0;
    const due = Object.keys(net).filter((k) => R[k].pay && net[k] > 0).map((k) => ({ kind: k, net: Math.round(net[k]), rate: R[k].pay, amount: Math.round(net[k] * R[k].pay / 100) })), total = tax + due.reduce((a, d) => a + d.amount, 0);
    const lines = Object.entries(net).map(([k, v]) => ({ kind: k, net: Math.round(v), cut: R[k].cut, taxable: Math.round(taxed[k] || 0), free: k === "micro" && !!t.vl })).sort((a, b) => b.net - a.net), own = lines.filter((l) => l.taxable > 0 || due.some((d) => d.kind === l.kind)).reduce((a, l) => a + l.net, 0);
    return { ...r, tax, effect, due, total, lines, base: Math.round(base), work: Math.round(work), withheld: Math.round(withheld), left: Math.round(tax - withheld), share: own ? total / own : 0 };
  },
  /* Part du revenu net investie, mois par mois. inv : montants investis par mois (Aurea Investissements). */
  invested(data, y, today) {
    const inv = data.investi || {}, by = Calc.byMonth(data.entries), first = Object.keys(inv).sort()[0], now = today.slice(0, 7), rows = Calc.yearMonths(y).map((m) => ({ month: m, net: by[m] ? Calc.sum(by[m]).net : 0, put: inv[m] || 0 })), ok = rows.filter((r) => first && r.month >= first && r.month <= now && r.net > 0);
    const net = ok.reduce((a, r) => a + r.net, 0), put = ok.reduce((a, r) => a + r.put, 0); return ok.length ? { rows, net, put, rate: net ? put / net : 0, months: ok.length } : null;
  },
  bySource(entries, sources) {
    const o = {}; for (const e of entries) (o[e.source_id] = o[e.source_id] || []).push(e);
    return sources.filter((s) => o[s.id]).map((s) => ({ ...s, ...Calc.sum(o[s.id]), months: new Set(o[s.id].map((e) => e.month)).size, last: o[s.id].reduce((a, e) => e.month > a ? e.month : a, "") })).sort((a, b) => b.net - a.net);
  },
  byCategory(entries, sources) {
    const cat = Object.fromEntries(sources.map((s) => [s.id, s.category])), o = {};
    for (const e of entries) (o[cat[e.source_id]] = o[cat[e.source_id]] || []).push(e);
    return Object.entries(o).map(([k, l]) => ({ category: k, ...Calc.sum(l) })).sort((a, b) => b.net - a.net);
  },
  /* Somme glissante sur 12 mois, seulement là où les 12 mois existent. */
  rolling(data) {
    const by = Calc.byMonth(data.entries), ms = Object.keys(by).sort(); if (!ms.length) return [];
    const out = []; for (let m = Calc.shift(ms[0], 11); m <= ms[ms.length - 1]; m = Calc.shift(m, 1)) {
      let t = 0; for (let i = 0; i < 12; i++) t += by[Calc.shift(m, -i)] ? Calc.sum(by[Calc.shift(m, -i)]).net : 0; out.push({ month: m, v: t }); }
    return out;
  },
  /* Jours ouvrés du mois : du lundi au vendredi, hors jours fériés français. */
  workdays(month) {
    const [y, m] = month.split("-").map(Number), a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
      l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, k = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * k + 114, easter = Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1);
    const off = new Set([[1, 1], [5, 1], [5, 8], [7, 14], [8, 15], [11, 1], [11, 11], [12, 25]].map(([p, d]) => Date.UTC(y, p - 1, d)).concat([1, 39, 50].map((d) => easter + d * 864e5)));
    let t = 0; for (let d = 1; d <= Calc.daysIn(month); d++) { const x = Date.UTC(y, m - 1, d), w = new Date(x).getUTCDay(); if (w && w < 6 && !off.has(x)) t++; }
    return t;
  },
  /* Revenus récurrents attendus et pas encore saisis, jusqu'au mois en cours. Montant : le dernier connu. Heures : jours ouvrés x durée d'une journée. */
  pending(data, today) {
    const now = today.slice(0, 7), out = [];
    for (const s of data.sources.filter((x) => x.recurring_since)) {
      const mine = data.entries.filter((e) => e.source_id === s.id), skip = (s.skips || "").split(",");
      for (let m = [Calc.shift(s.recurring_since, 1), Calc.shift(now, -11)].sort()[1]; m <= now; m = Calc.shift(m, 1)) {
        if (skip.includes(m) || mine.some((e) => e.month === m)) continue;
        const l = mine.filter((e) => e.month < m).sort((a, b) => a.month.localeCompare(b.month) || a.net_cents - b.net_cents).pop(); if (!l) continue;
        const daily = l.sessions >= 4 && l.hours_c > 0, days = daily ? Calc.workdays(m) : l.sessions;
        out.push({ source_id: s.id, month: m, net_cents: l.net_cents, tax_kind: l.tax_kind || null, sessions: days, hours_c: daily ? Math.round(l.hours_c / l.sessions * days) : l.hours_c, daily, from: l.month });
      }
    }
    return out.sort((a, b) => a.month.localeCompare(b.month));
  },
  /* Heures inhabituelles : au moins 4 fois la médiane de la même source (15 saisi pour 1,5 par exemple). */
  suspects(entries) {
    const o = {}; for (const e of entries) if (e.hours_c > 0) (o[e.source_id] = o[e.source_id] || []).push(e);
    return Object.values(o).filter((l) => l.length >= 4).flatMap((l) => {
      const h = l.map((e) => e.hours_c).sort((a, b) => a - b), med = h[Math.floor((h.length - 1) / 2)];
      return l.filter((e) => e.hours_c >= 4 * med && e.hours_c >= 500 && e.hours_ok !== e.hours_c).map((e) => ({ ...e, usual: med }));
    });
  },
};
if (typeof module !== "undefined") module.exports = Calc;
