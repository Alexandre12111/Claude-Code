/* Calculs, sans affichage : testables avec node. Montants en centimes d'euro, sauf les cours (devise du support). */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.Calc = make(); })(typeof self !== "undefined" ? self : this, function () {
"use strict";
const GROUPS = { bourse: "Bourse", crypto: "Crypto", immobilier: "Immobilier", epargne: "Épargne et autre", banque: "Emprunt banque", proche: "Emprunt proche" };
const INVEST = ["bourse", "crypto", "immobilier", "epargne"];
const ORDER = { initial: 0, achat: 1, versement: 1, split: 2, vente: 3, retrait: 3, dividende: 4, frais: 4, valeur: 5 };
const groupOf = (a) => ({ action: "bourse", etf: "bourse", fonds: "bourse", crypto: "crypto", immobilier: "immobilier" })[a.class] || "epargne";
const loanGroup = (l) => l.lender === "banque" ? "banque" : "proche";
const byId = (l) => Object.fromEntries(l.map((x) => [x.id, x]));
const sum = (l, f = (x) => x) => l.reduce((a, x) => a + f(x), 0);

// ------------------------------------------------------------ dates
const DAY = 864e5, ts = (d) => Date.parse(d + "T00:00:00Z");
const days = (a, b) => Math.round((ts(b) - ts(a)) / DAY);
const addDays = (d, n) => new Date(ts(d) + n * DAY).toISOString().slice(0, 10);
const shift = (m, n) => { const k = +m.slice(0, 4) * 12 + +m.slice(5, 7) - 1 + n; return `${Math.floor(k / 12)}-${String(k % 12 + 1).padStart(2, "0")}`; };
const between = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + +b.slice(5, 7) - +a.slice(5, 7);
const monthEnd = (m) => addDays(shift(m, 1) + "-01", -1);

// ------------------------------------------------------------ cours et changes
/** Dernier point connu à une date : [date, valeur] ou null. Points triés. */
function at(points, date) {
  if (!points || !points.length || points[0][0] > date) return null;
  let a = 0, b = points.length - 1;
  while (a < b) { const m = (a + b + 1) >> 1; if (points[m][0] <= date) a = m; else b = m - 1; }
  return points[a];
}
const CACHE = new WeakMap();
function ctx(D) {
  if (CACHE.has(D)) return CACHE.get(D);
  const assets = byId(D.assets), accounts = byId(D.accounts), order = (a, b) => a.date.localeCompare(b.date) || ORDER[a.type] - ORDER[b.type] || a.id - b.id;
  const ops = D.ops.filter((o) => assets[o.asset_id]).sort(order), fxs = D.fx || {};
  const fx = (cur, date) => { if (cur === "EUR") return 1; const p = at(fxs[cur], date) || (fxs[cur] && fxs[cur][0]); return p ? p[1] : null; };
  const points = {};
  for (const a of D.assets) {
    const m = new Map();
    for (const o of ops) if (o.asset_id === a.id && o.price && (o.type === "achat" || o.type === "vente")) { const r = o.currency === a.currency ? 1 : fx(a.currency, o.date) / o.fx; if (r) m.set(o.date, o.price * r); }
    for (const [d, p] of (D.prices || {})[a.id] || []) m.set(d, p);
    if (a.price && a.price_date) m.set(a.price_date, a.price);
    points[a.id] = [...m].sort((x, y) => x[0] < y[0] ? -1 : 1);
  }
  const c = { assets, accounts, ops, fx, points }; CACHE.set(D, c); return c;
}
/** Cours en euros à une date, ou null. */
function eurAt(D, id, date) { const c = ctx(D), p = at(c.points[id], date), f = p && c.fx(c.assets[id].currency, date); return p && f ? p[1] / f : null; }

// ------------------------------------------------------------ rejeu des opérations
function engine(D) {
  const c = ctx(D), L = new Map();
  const line = (o) => { const k = o.asset_id + ":" + o.account_id; if (!L.has(k)) L.set(k, { key: k, asset: c.assets[o.asset_id], account_id: o.account_id, qty: 0, cost: 0, held: 0, realised: 0, dividends: 0, fees: 0, buyFees: 0, first: o.date, last: o.date }); return L.get(k); };
  const out = (l, r, net) => { const part = l.cost * Math.min(1, r); l.realised += net - part; l.cost -= part; };
  return {
    lines: L,
    apply(o) {
      const l = line(o), a = o.amount_cents, f = o.fees_cents; l.last = o.date;
      if (o.type === "initial" || o.type === "achat" || o.type === "versement") { l.qty += o.qty; l.cost += a + f; l.held += a; l.buyFees += f; }
      else if (o.type === "split") l.qty *= o.qty;
      else if (o.type === "vente") { out(l, l.qty ? o.qty / l.qty : 1, a - f); l.qty -= o.qty; l.buyFees += f; if (l.qty < 1e-10) { l.qty = 0; l.cost = 0; } }
      else if (o.type === "retrait") { out(l, l.held ? a / l.held : 1, a - f); l.held -= a; l.buyFees += f; }
      else if (o.type === "dividende") l.dividends += a - f;
      else if (o.type === "frais") l.fees += a;
      else if (o.type === "valeur") l.held = a;
    },
    /** Valeur d'une ligne à une date. real : le cours date de moins de 10 jours. */
    value(l, date) {
      if (l.asset.mode === "valeur") return { v: l.held, real: true };
      if (!l.qty) return { v: 0, real: true };
      const p = at(c.points[l.asset.id], date), f = p && c.fx(l.asset.currency, date);
      return p && f ? { v: l.qty * p[1] / f * 100, real: days(p[0], date) <= 10 } : { v: l.cost, real: false };
    },
  };
}
/** Argent entré (+) ou sorti (-) du portefeuille pour une opération. */
function flow(D, o) {
  const a = o.amount_cents, f = o.fees_cents;
  if (o.type === "initial" && o.date_unknown) { // date d'achat inconnue : la performance démarre à la valeur du jour de la saisie
    const as = ctx(D).assets[o.asset_id];
    if (as.mode === "valeur") { const v = D.ops.find((x) => x.type === "valeur" && x.asset_id === o.asset_id && x.account_id === o.account_id && x.date === o.date); return v ? v.amount_cents : a; }
    const p = eurAt(D, o.asset_id, o.date); return p ? o.qty * p * 100 : a + f;
  }
  return { initial: a + f, achat: a + f, versement: a + f, vente: f - a, retrait: f - a, dividende: f - a, frais: a }[o.type] || 0;
}

/** Positions du jour et totaux. */
function summary(D, only) {
  const c = ctx(D); if (!only && c.summary) return c.summary; const e = engine(D); c.ops.filter((o) => !only || only(o)).forEach((o) => e.apply(o));
  const lines = [...e.lines.values()].map((l) => {
    const { v, real } = e.value(l, D.today), a = l.asset, gain = v - l.cost, f = c.fx(a.currency, D.today);
    const day = a.mode === "cote" && l.qty && a.price && a.prev_price && f && days(a.price_date, D.today) <= 5 ? l.qty * (a.price - a.prev_price) / f * 100 : null;
    return { ...l, account: c.accounts[l.account_id], group: groupOf(a), value: v, real, gain, pct: l.cost > 0 ? gain / l.cost : null, day, dayPct: day !== null && v - day ? day / (v - day) : null, pru: l.qty ? l.cost / l.qty / 100 : null, open: l.qty > 0 || (a.mode === "valeur" && l.held > 0) };
  });
  const open = lines.filter((l) => l.open), t = { value: sum(open, (l) => l.value), cost: sum(open, (l) => l.cost), realised: sum(lines, (l) => l.realised), dividends: sum(lines, (l) => l.dividends), fees: sum(lines, (l) => l.fees), buyFees: sum(lines, (l) => l.buyFees), day: sum(open, (l) => l.day || 0) };
  open.forEach((l) => { l.weight = t.value ? l.value / t.value : 0; });
  t.latent = t.value - t.cost; t.gain = t.latent + t.realised + t.dividends - t.fees;
  t.dayPct = t.value - t.day ? t.day / (t.value - t.day) : null; t.hasDay = open.some((l) => l.day !== null);
  const all = sum(c.ops.filter((o) => (!only || only(o)) && ["initial", "achat", "versement"].includes(o.type)), (o) => o.amount_cents + o.fees_cents);
  t.gainPct = all ? t.gain / all : null; // gain total rapporté à tout ce qui a été placé
  const r = { lines, open: open.sort((a, b) => b.value - a.value), ...t }; if (!only) c.summary = r; return r;
}

// ------------------------------------------------------------ ce qui est investi, mois par mois
const interestPart = (r) => r.interest_cents + r.insurance_cents;
function monthly(D) {
  const M = {}, c = ctx(D), row = (m) => M[m] = M[m] || { month: m, bourse: 0, crypto: 0, immobilier: 0, epargne: 0, banque: 0, proche: 0, put: 0, sold: 0, dividends: 0, fees: 0, interest: 0, capital: 0 };
  for (const o of c.ops) {
    const r = row(o.date.slice(0, 7)), g = groupOf(c.assets[o.asset_id]), a = o.amount_cents, f = o.fees_cents;
    if (o.type === "achat" || o.type === "versement") { r[g] += a + f; r.put += a + f; r.fees += f; }
    else if (o.type === "vente" || o.type === "retrait") { r[g] -= a - f; r.sold += a - f; r.fees += f; }
    else if (o.type === "dividende") r.dividends += a - f;
    else if (o.type === "frais") r.fees += a;
  }
  const loans = byId(D.loans);
  for (const p of D.repays) { const l = loans[p.loan_id]; if (!l) continue; const r = row(p.date.slice(0, 7)), i = interestPart(p); r[loanGroup(l)] += D.settings.loan_count === "capital" ? p.amount_cents - i : p.amount_cents; r.interest += i; r.capital += p.amount_cents - i; }
  for (const r of Object.values(M)) { r.invest = sum(INVEST, (g) => r[g]); r.loan = r.banque + r.proche; r.total = r.invest + r.loan; }
  return M;
}
const EMPTY = { bourse: 0, crypto: 0, immobilier: 0, epargne: 0, banque: 0, proche: 0, put: 0, sold: 0, dividends: 0, fees: 0, interest: 0, capital: 0, invest: 0, loan: 0, total: 0 };
const addUp = (l) => l.reduce((a, r) => { for (const k in EMPTY) a[k] += r[k] || 0; return a; }, { ...EMPTY });
/** Premier mois où de l'argent a été placé ou remboursé. */
const firstMonth = (D) => { const m = Object.values(monthly(D)).filter((r) => r.put || r.loan).map((r) => r.month).sort(); return m[0] || null; };
/** Moyenne par mois sur les 12 derniers mois terminés (moins si le suivi est plus récent, mois en cours si c'est le premier). */
function average(D) {
  const M = monthly(D), now = D.today.slice(0, 7), f = firstMonth(D); if (!f) return { ...EMPTY, months: 0 };
  const n = Math.min(12, between(f, now)), l = n < 1 ? [now] : Array.from({ length: n }, (_, i) => shift(now, i - n)), t = addUp(l.map((m) => M[m] || EMPTY));
  for (const k in EMPTY) t[k] /= l.length; return { ...t, months: l.length, current: n < 1 };
}
function year(D, y) {
  const M = monthly(D), l = Array.from({ length: 12 }, (_, i) => `${y}-${String(i + 1).padStart(2, "0")}`), now = D.today.slice(0, 7), f = firstMonth(D);
  const past = l.filter((m) => m <= now && f && m >= f), rev = D.revenus || {}, withRev = past.filter((m) => rev[m] > 0), income = sum(withRev, (m) => rev[m]);
  const t = addUp(l.map((m) => M[m] || EMPTY));
  return { ...t, rows: l.map((m) => ({ ...EMPTY, month: m, ...(M[m] || {}) })), months: past.length, avg: past.length ? t.total / past.length : 0, income, rate: income ? sum(withRev, (m) => (M[m] || EMPTY).total) / income : null, rateMonths: withRev.length };
}

// ------------------------------------------------------------ historique et performance
/** Une photo par fin de mois, plus aujourd'hui. ix : performance cumulée (100 au départ), sans l'effet des versements : la valeur est relevée à chaque opération. */
function history(D, only) {
  const c = ctx(D); if (!only && c.history) return c.history;
  const ops = c.ops.filter((o) => !only || only(o)), out = []; if (!ops.length) return out;
  const e = engine(D), now = D.today.slice(0, 7), total = (d) => { let v = 0; for (const l of e.lines.values()) v += e.value(l, d).v; return v; }; let i = 0, v = 0, ix = 100;
  for (let m = ops[0].date.slice(0, 7); m <= now; m = shift(m, 1)) {
    const end = m === now ? D.today : monthEnd(m); let F = 0, active = v > 0;
    for (; i < ops.length && ops[i].date <= end; i++) {
      const o = ops[i], f = flow(D, o), before = total(o.date); if (v > 0) ix *= before / v;
      e.apply(o); v = total(o.date); F += f; const base = before + Math.max(0, f); if (base > 0) { ix *= Math.max(0, (v - Math.min(0, f)) / base); active = true; }
    }
    const s = { month: m, date: end, value: 0, cost: 0, real: 0, flow: F, groups: {} };
    for (const l of e.lines.values()) { const x = e.value(l, end); s.value += x.v; s.cost += l.cost; if (x.real) s.real += x.v; const g = groupOf(l.asset); s.groups[g] = (s.groups[g] || 0) + x.v; }
    if (v > 0) ix *= s.value / v; v = s.value; s.ix = ix; s.active = active; out.push(s);
  }
  if (!only) c.history = out; return out;
}
/** Taux de rendement interne annuel. flows : [date, montant] vus de votre poche (négatif quand vous versez). */
function xirr(flows) {
  if (!flows.some((f) => f[1] > 0) || !flows.some((f) => f[1] < 0)) return null;
  const t0 = flows.map((f) => f[0]).sort()[0], F = flows.map((f) => [days(t0, f[0]) / 365, f[1]]), npv = (r) => sum(F, (f) => f[1] * Math.pow(1 + r, -f[0]));
  let a = -.9999, b = 1; while (npv(b) > 0 && b < 1e6) b *= 4; if (npv(a) * npv(b) > 0) return null;
  for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (npv(a) * npv(m) <= 0) b = m; else a = m; }
  return (a + b) / 2;
}
const MIN_DAYS = 90; // en dessous, un rendement annuel n'a pas de sens
function irr(D, only, value) {
  const ops = ctx(D).ops.filter((o) => !only || only(o)); if (!ops.length || days(ops[0].date, D.today) < MIN_DAYS) return null;
  return xirr([...ops.map((o) => [o.date, -flow(D, o)]).filter((f) => f[1]), [D.today, value === undefined ? summary(D, only).value : value]]);
}
/** Performance mois par mois, sans l'effet des versements. */
function perf(D, only) {
  const H = history(D, only), R = []; let last = 100, top = 100, dd = 0;
  for (const h of H) { top = Math.max(top, h.ix); dd = Math.min(dd, h.ix / top - 1); R.push({ month: h.month, date: h.date, r: last ? h.ix / last - 1 : 0, ix: h.ix, active: h.active }); last = h.ix; }
  const ix = last;
  const act = R.filter((r) => r.active), n = act.length, span = H.length ? days(ctx(D).ops.filter((o) => !only || only(o))[0].date, D.today) : 0;
  const full = act.slice(1, D.today === monthEnd(D.today.slice(0, 7)) ? undefined : -1), mean = full.length ? sum(full, (r) => r.r) / full.length : 0; // mois entiers seulement
  const vol = full.length >= 6 ? Math.sqrt(sum(full, (r) => (r.r - mean) ** 2) / (full.length - 1)) * Math.sqrt(12) : null;
  const annual = span >= 365 ? Math.pow(ix / 100, 365 / span) - 1 : null, sorted = [...act].sort((a, b) => a.r - b.r), hv = H.filter((h) => h.value > 0);
  return { rows: R, total: n ? ix / 100 - 1 : null, annual, span, vol, drawdown: n > 1 ? dd : null, best: sorted[n - 1] || null, worst: sorted[0] || null, up: n ? act.filter((r) => r.r > 0).length / n : null, months: n,
    sharpe: annual !== null && vol && full.length >= 12 ? (annual - (D.settings.livret_rate || 0) / 100) / vol : null, coverage: hv.length ? sum(hv, (h) => h.real / h.value) / hv.length : 1 };
}
/** Même argent, mêmes dates, placé ailleurs : repère de marché ou livret. */
function versus(D, id) {
  const ops = ctx(D).ops; if (!ops.length) return null; let value;
  if (id === "livret") { const r = (D.settings.livret_rate || 0) / 100; value = sum(ops, (o) => flow(D, o) * Math.pow(1 + r, days(o.date, D.today) / 365)); }
  else { const now = eurAt(D, id, D.today); if (!now) return null; let u = 0; for (const o of ops) { const p = eurAt(D, id, o.date); if (!p) return null; u += flow(D, o) / p; } value = u * now; }
  return { value, irr: irr(D, null, value) };
}
/** Repère ramené à 100 au départ du portefeuille, aux mêmes dates. */
function indexed(D, id, dates) { const a = ctx(D).ops[0] && eurAt(D, id, ctx(D).ops[0].date); return dates.map((d) => { const p = eurAt(D, id, d); return a && p ? p / a * 100 : null; }); }
/** Gain sur une période, versements déduits. */
function change(D, since) {
  const H = history(D), i = H.findIndex((h) => h.month === since); if (!H.length) return null;
  const prev = i > 0 ? H[i - 1] : null, l = H.slice(i < 0 ? 0 : i), v0 = prev ? prev.value : 0, last = H[H.length - 1], gain = last.value - v0 - sum(l, (h) => h.flow), R = perf(D).rows.slice(i < 0 ? 0 : i);
  return { gain, pct: R.reduce((a, r) => a * (1 + r.r), 1) - 1 };
}
function dividends(D) {
  const M = monthly(D), now = D.today.slice(0, 7), last = Array.from({ length: 12 }, (_, i) => shift(now, i - 11)), t = sum(last, (m) => (M[m] || EMPTY).dividends), s = summary(D), Y = {};
  for (const r of Object.values(M)) if (r.dividends) Y[r.month.slice(0, 4)] = (Y[r.month.slice(0, 4)] || 0) + r.dividends;
  return { last12: t, yield: s.value ? t / s.value : null, onCost: s.cost ? t / s.cost : null, years: Y, rows: last.map((m) => ({ month: m, v: (M[m] || EMPTY).dividends })) };
}
function allocation(D, by) {
  const s = summary(D), m = {}, key = { class: (l) => l.asset.class, group: (l) => l.group, account: (l) => l.account_id, currency: (l) => l.asset.currency, asset: (l) => l.asset.id }[by];
  for (const l of s.open) { const k = key(l), r = m[k] = m[k] || { key: k, value: 0, cost: 0 }; r.value += l.value; r.cost += l.cost; }
  return Object.values(m).map((r) => ({ ...r, part: s.value ? r.value / s.value : 0 })).sort((a, b) => b.value - a.value);
}
/** Diversification : nombre de lignes de même taille qui donneraient la même concentration. */
const spreadCount = (D) => { const h = sum(allocation(D, "asset"), (r) => r.part ** 2); return h ? 1 / h : 0; };

// ------------------------------------------------------------ impôt estimé si tout était vendu aujourd'hui
function taxRate(D, acc) {
  const t = D.settings.tax, age = acc && acc.opened ? days(acc.opened, D.today) / 365.25 : 0;
  return { pea: age >= 5 ? t.pea : t.pfu, av: age >= 8 ? t.av8 : t.av, livret: 0, immobilier: null }[acc ? acc.type : "cto"] ?? (acc && acc.type === "immobilier" ? null : t.pfu);
}
function taxes(D) {
  const m = {}; for (const l of summary(D).open) { const r = m[l.account_id] = m[l.account_id] || { account: l.account, gain: 0, value: 0 }; r.gain += l.gain; r.value += l.value; }
  const rows = Object.values(m).map((r) => { const rate = taxRate(D, r.account); return { ...r, rate, tax: rate === null ? 0 : Math.max(0, r.gain) * rate / 100 }; });
  const base = rows.filter((r) => r.rate !== null), v = sum(base, (r) => r.value);
  return { rows, total: sum(rows, (r) => r.tax), avg: v ? sum(base, (r) => r.value * r.rate) / v : D.settings.tax.pfu };
}

// ------------------------------------------------------------ emprunts
const dueDate = (l, m) => `${m}-${String(l.day).padStart(2, "0")}`;
/** Premier mois d'échéance après le solde connu. */
const firstDue = (l) => { const m = l.balance_date.slice(0, 7); return dueDate(l, m) > l.balance_date ? m : shift(m, 1); };
/** Nombre d'échéances d'intérêts seuls encore à venir à partir d'un mois (différé). */
const graceLeft = (l, m) => Math.max(0, between(m, shift(firstDue(l), l.grace || 0)));
/** Une échéance : intérêts arrondis au centime comme le fait la banque, puis capital. La dernière absorbe les arrondis. */
function due(left, rate, payment, extra, grace) {
  const interest = Math.round(left * rate / 1200); let capital = Math.max(0, Math.min(left, (grace ? 0 : payment - interest) + extra));
  if (!grace && left - capital < payment * .01) capital = left; return { interest, capital };
}
/** Échéancier : payment hors assurance, grace premiers mois sans remboursement de capital. null si la dette ne se termine jamais. */
function schedule(left, rate, payment, extra = 0, start = "2000-01", grace = 0) {
  const rows = []; let paid = 0;
  if (left <= 0) return { months: 0, interest: 0, rows }; if (!(payment + extra > left * rate / 1200)) return null;
  for (let k = 0; left > .5 && k < 720; k++) { const e = due(left, rate, payment, extra, k < grace); left -= e.capital; paid += e.interest; rows.push({ month: shift(start, k), ...e, left: Math.max(0, left) }); }
  return left > .5 ? null : { months: rows.length, interest: paid, rows };
}
function loan(D, l, date = D.today) {
  const P = D.repays.filter((r) => r.loan_id === l.id && r.date <= date), cap = (r) => r.amount_cents - interestPart(r), left = Math.max(0, l.balance_cents - sum(P.filter((r) => r.date > l.balance_date), cap));
  const now = date.slice(0, 7), done = P.some((r) => !r.extra && r.date.slice(0, 7) === now) || l.skips.split(",").includes(now), regular = P.filter((r) => r.date.slice(0, 7) > shift(now, -6));
  const months = regular.length ? Math.max(1, between(regular.map((r) => r.date.slice(0, 7)).sort()[0], now) + (done ? 1 : 0)) : 0, payment = l.payment_cents || (months ? Math.round(sum(regular, cap) / months + left * l.rate / 1200) : 0);
  const first = firstDue(l), next = done || !l.payment_cents ? shift(now, 1) : now, start = first > next ? first : next, grace = graceLeft(l, start), run = (extra) => payment ? schedule(left, l.rate, payment, extra, start, grace) : null, plan = run(0), r0 = plan && plan.rows[0];
  return { loan: l, repays: P, left, paid: sum(P, (r) => r.amount_cents), interest: sum(P, (r) => r.interest_cents), insurance: sum(P, (r) => r.insurance_cents), capital: sum(P, cap), payment, estimated: !l.payment_cents, start, grace, plan, run,
    next: r0 ? { date: dueDate(l, r0.month), amount: r0.interest + r0.capital + l.insurance_cents, ...r0 } : null,
    pct: l.principal_cents ? Math.min(1, Math.max(0, (l.principal_cents - left) / l.principal_cents)) : null, end: plan && plan.months ? plan.rows[plan.months - 1].month : null, insuranceLeft: plan ? plan.months * l.insurance_cents : 0 };
}
/** Échéances déjà payées avant le solde connu, reconstituées en remontant le temps. */
function loanPast(l, from) {
  const i = l.rate / 1200, out = []; let left = l.balance_cents, m = l.balance_date.slice(0, 7); const day = String(l.day).padStart(2, "0");
  if (m + "-" + day > l.balance_date) m = shift(m, -1);
  for (; m >= from && out.length < 480 && l.payment_cents; m = shift(m, -1)) { const before = (left + l.payment_cents) / (1 + i); if (l.principal_cents && before > l.principal_cents * 1.002) break; const int = Math.round(before - left > 0 ? before * i : 0); out.unshift({ date: `${m}-${day}`, amount_cents: l.payment_cents + l.insurance_cents, interest_cents: int, insurance_cents: l.insurance_cents }); left = before; }
  return out;
}

// ------------------------------------------------------------ investissements programmés
/** Dates d'un programme entre deux jours compris. Le 31 devient le dernier jour des mois plus courts. */
function occurrences(p, from, to) {
  const out = [], d = p.start.slice(8), last = p.until && p.until < to ? p.until : to;
  for (let k = 0; k < 1200; k++) { const m = shift(p.start.slice(0, 7), k * p.every), e = monthEnd(m), date = e.slice(8) < d ? e : `${m}-${d}`; if (date > last) break; if (date >= from) out.push(date); if (!p.every) break; }
  return out;
}
/** Date déjà traitée : passée, confirmée, ou achat saisi à la main le même mois pour un montant proche. À appeler dans l'ordre des dates. */
function settled(D, p) {
  const skip = new Set((p.skips || "").split(",")), used = new Set(), L = p.loan_id ? D.repays.filter((r) => r.loan_id === p.loan_id) : D.ops.filter((o) => o.asset_id === p.asset_id && (o.type === "achat" || o.type === "versement"));
  return (date) => {
    if (skip.has(date)) return true;
    const hit = L.find((o) => { if (used.has(o.id)) return false; if (o.plan_ref) { const [id, d] = o.plan_ref.split(":"); return +id === p.id && (!p.every || Math.abs(days(d, date)) < 15); }
      return !p.loan_id && (!p.account_id || o.account_id === p.account_id) && o.date.slice(0, 7) === date.slice(0, 7) && Math.abs(days(o.date, date)) <= 10 && Math.abs(o.amount_cents - p.amount_cents) <= p.amount_cents * .3; });
    if (hit) used.add(hit.id); return !!hit;
  };
}
const planGroup = (D, p) => { if (p.loan_id) { const l = D.loans.find((x) => x.id === p.loan_id); return l ? loanGroup(l) : null; } const a = ctx(D).assets[p.asset_id]; return a ? groupOf(a) : null; };
const plansOf = (D) => (D.plans || []).filter((p) => planGroup(D, p));

/** Échéances et programmes arrivés à leur date, pas encore traités. key identifie la proposition : un mois pour un emprunt, une date pour un programme. */
function pending(D) {
  const now = D.today.slice(0, 7), out = [];
  for (const l of D.loans) {
    if (!l.propose || !l.payment_cents) continue;
    let left = l.balance_cents; const P = D.repays.filter((r) => r.loan_id === l.id), skip = l.skips.split(","), first = firstDue(l);
    const capIn = (m) => sum(P.filter((r) => r.date > l.balance_date && r.date.slice(0, 7) === m), (r) => r.amount_cents - interestPart(r));
    for (let m = l.balance_date.slice(0, 7), k = 0; m <= now && k < 600; m = shift(m, 1), k++) {
      const date = dueDate(l, m);
      if (m >= first && date <= D.today && left > .5 && !skip.includes(m) && !P.some((r) => !r.extra && r.date.slice(0, 7) === m)) { const e = due(left, l.rate, l.payment_cents, 0, graceLeft(l, m) > 0); out.push({ kind: "loan", id: l.id, loan_id: l.id, key: m, date, amount_cents: e.capital + e.interest + l.insurance_cents, interest_cents: e.interest, insurance_cents: l.insurance_cents }); left -= e.capital; }
      left -= capIn(m);
    }
  }
  for (const p of plansOf(D)) { const ok = settled(D, p); for (const date of occurrences(p, p.start, D.today)) if (!ok(date)) out.push({ kind: "plan", id: p.id, asset_id: p.asset_id, loan_id: p.loan_id, account_id: p.account_id, key: date, date, amount_cents: p.amount_cents, ref: `${p.id}:${date}` }); }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
/** Ce qui est prévu après aujourd'hui, jusqu'à la fin du énième mois suivant. */
function upcoming(D, n = 12) {
  const end = monthEnd(shift(D.today.slice(0, 7), n)), out = [];
  for (const l of D.loans) { if (!l.payment_cents) continue; const x = loan(D, l), skip = l.skips.split(",");
    for (const r of x.plan ? x.plan.rows : []) { const date = dueDate(l, r.month); if (date > end) break; if (date > D.today && !skip.includes(r.month)) out.push({ kind: "loan", id: l.id, loan_id: l.id, date, group: loanGroup(l), amount_cents: r.interest + r.capital + l.insurance_cents, capital: r.capital }); } }
  for (const p of plansOf(D)) { const ok = settled(D, p); for (const date of occurrences(p, p.start, end)) if (!ok(date) && date > D.today) out.push({ kind: "plan", id: p.id, asset_id: p.asset_id, loan_id: p.loan_id, date, group: planGroup(D, p), amount_cents: p.amount_cents, capital: p.amount_cents, every: p.every }); }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
/** Douze mois à venir, dans les mêmes familles que le passé. Le mois en cours compte s'il reste des échéances. */
function ahead(D) {
  const now = D.today.slice(0, 7), U = upcoming(D, 12), first = U.length && U[0].date.slice(0, 7) === now ? now : shift(now, 1);
  const rows = Array.from({ length: 12 }, (_, i) => ({ ...EMPTY, month: shift(first, i) }));
  for (const u of U) { const r = rows[between(first, u.date.slice(0, 7))]; if (!r) continue; const v = u.kind === "loan" && D.settings.loan_count === "capital" ? u.capital : u.amount_cents; r[u.group] += v; r.total += v; }
  return { rows, items: U, total: sum(rows, (r) => r.total) };
}
/** Versements réguliers programmés, ramenés au mois, pour une famille. */
const recurring = (D, g, m) => sum(plansOf(D).filter((p) => p.asset_id && p.every && planGroup(D, p) === g && p.start.slice(0, 7) <= m && (!p.until || p.until.slice(0, 7) >= m)), (p) => p.amount_cents / p.every);
const oneOff = (D, g, m) => sum(plansOf(D).filter((p) => p.asset_id && !p.every && planGroup(D, p) === g && p.start > D.today && p.start.slice(0, 7) === m), (p) => p.amount_cents);

// ------------------------------------------------------------ projection
/** Point de départ : valeur, versement par mois (choisi, sinon le plus élevé entre la moyenne réelle et les programmes) et rendement supposé de chaque famille. */
function base(D) {
  const s = D.settings, avg = average(D), start = Object.fromEntries(allocation(D, "group").map((g) => [g.key, g]));
  return INVEST.map((g) => ({ group: g, value: (start[g] || {}).value || 0, cost: (start[g] || {}).cost || 0, average: Math.max(0, Math.round(avg[g])), fixed: !!s.monthly && s.monthly[g] != null, monthly: s.monthly && s.monthly[g] != null ? s.monthly[g] : Math.max(0, Math.round(avg[g]), Math.round(recurring(D, g, shift(D.today.slice(0, 7), 1)))), rate: s.rates[g] }));
}
function project(D, { shiftRate = 0, only = null, years, extra = 0 } = {}) {
  const s = D.settings, B = base(D), now = D.today.slice(0, 7), n = (years || s.years) * 12, L = D.loans.map((l) => loan(D, l)).filter((l) => l.left > 0), tax = taxes(D).avg / 100;
  const G = B.map((b) => ({ v: b.value, b, more: b.group === "bourse" ? extra : 0, g: b.group, r: Math.pow(1 + Math.max(-.99, (only !== null ? only : b.rate + (b.group === "epargne" ? 0 : shiftRate)) / 100), 1 / 12) - 1 }));
  let put = sum(B, (b) => b.cost); const rows = [];
  const snap = (k) => { const value = sum(G, (g) => g.v), debt = sum(L, (l) => { if (!l.plan) return l.left; const i = between(l.start, shift(now, k)); return k === 0 || i < 0 ? l.left : (l.plan.rows[i] || { left: 0 }).left; }), real = Math.pow(1 + s.inflation / 100, k / 12), net = value - Math.max(0, value - put) * tax;
    return { k, value, put, gain: value - put, debt, wealth: value - debt, real: value / real, net, netReal: net / real, passive: value * s.withdraw / 1200, passiveReal: value * s.withdraw / 1200 / real }; };
  rows.push(snap(0));
  const planned = plansOf(D).some((p) => p.asset_id);
  for (let k = 1; k <= n; k++) {
    const m = shift(now, k), up = Math.pow(1 + s.growth / 100, Math.floor((k - 1) / 12)), freed = s.reinvest ? sum(L, (l) => l.plan && m > l.end ? l.payment + l.loan.insurance_cents : 0) : 0;
    for (const g of G) { const c = ((g.b.fixed || !planned ? g.b.monthly : Math.max(0, Math.round(g.b.average), recurring(D, g.g, m))) + g.more) * up + (planned ? oneOff(D, g.g, m) + (k === 1 ? oneOff(D, g.g, now) : 0) : 0) + (g.g === "bourse" ? freed : 0); g.v = g.v * (1 + g.r) + c; put += c; }
    rows.push(snap(k));
  }
  return rows;
}
/** Mois où l'objectif est atteint (null : pas avant 60 ans) et versement mensuel nécessaire pour y arriver dans le délai choisi. */
function goal(D) {
  const g = D.settings.goal_cents; if (!g) return null; const R = project(D, { years: 60 }), k = R.findIndex((r) => r.value >= g), n = D.settings.years * 12;
  const a = R[n] ? R[n].value : 0, b = project(D, { extra: 1e4 })[n].value; return { target: g, k: k < 0 ? null : k, now: R[0].value / g, need: a >= g ? 0 : (g - a) / ((b - a) / 1e4) };
}
return { GROUPS, INVEST, groupOf, loanGroup, days, addDays, shift, between, monthEnd, at, eurAt, summary, monthly, average, year, history, xirr, irr, perf, versus, indexed, change, dividends, allocation, spreadCount, taxRate, taxes, schedule, loan, loanPast, firstDue, graceLeft, occurrences, pending, upcoming, ahead, recurring, base, project, goal, flow, firstMonth, addUp, sum };
});
