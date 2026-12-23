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
  /* Même règle que le tableau : x % du revenu jusqu'au seuil, puis tout le surplus. Un montant réellement investi prend le dessus. */
  invest(net, m) {
    if (!m) return 0;
    if (m.invested_cents !== null && m.invested_cents !== undefined) return m.invested_cents;
    const th = m.threshold_cents, p = m.invest_pct / 100;
    if (!th || net <= th) return Math.round(net * p);
    return Math.round(th * p) + net - th;
  },
  /* Année comparée à la précédente sur les mêmes mois seulement. */
  year(data, y) {
    const by = Calc.byMonth(data.entries), ms = Calc.yearMonths(y), filled = ms.filter((m) => by[m]);
    const pick = (l) => Calc.sum(l.flatMap((m) => by[m] || []));
    const cfg = Object.fromEntries(data.months.map((m) => [m.month, m]));
    const same = filled.map((m) => Calc.shift(m, -12)).filter((m) => by[m]);
    const cmp = filled.filter((m) => by[Calc.shift(m, -12)]);
    const t = pick(filled), days = filled.reduce((s, m) => s + Calc.daysIn(m), 0);
    return { ...t, months: filled.length, avg: filled.length ? Math.round(t.net / filled.length) : 0,
      weekly: days ? t.hours / (days / 7) : 0, monthly: filled.length ? t.hours / filled.length : 0,
      invested: filled.reduce((s, m) => s + Calc.invest(pick([m]).net, cfg[m]), 0),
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
        out.push({ source_id: s.id, month: m, net_cents: l.net_cents, sessions: days, hours_c: daily ? Math.round(l.hours_c / l.sessions * days) : l.hours_c, daily, from: l.month });
      }
    }
    return out.sort((a, b) => a.month.localeCompare(b.month));
  },
  /* Heures inhabituelles : au moins 4 fois la médiane de la même source (15 saisi pour 1,5 par exemple). */
  suspects(entries) {
    const o = {}; for (const e of entries) if (e.hours_c > 0) (o[e.source_id] = o[e.source_id] || []).push(e);
    return Object.values(o).filter((l) => l.length >= 4).flatMap((l) => {
      const h = l.map((e) => e.hours_c).sort((a, b) => a - b), med = h[Math.floor((h.length - 1) / 2)];
      return l.filter((e) => e.hours_c >= 4 * med && e.hours_c >= 500).map((e) => ({ ...e, usual: med }));
    });
  },
};
if (typeof module !== "undefined") module.exports = Calc;
