/* Analyses : frais, pays et secteurs, dividendes à venir, répartition cible. Sans affichage, testable avec node.
   Montants en centimes d'euro. Les repères (D.refs) sont livrés avec l'extension et corrigeables : tout ce qui en sort est une estimation. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./calc.js")); else root.Analyse = make(root.Calc); })(typeof self !== "undefined" ? self : this, function (Calc) {
"use strict";
const sum = Calc.sum, FUND = ["etf", "fonds"], STOCKS = ["action", "etf", "fonds"];
/** Répartition du marché mondial (MSCI World, 30/11/2026), qui sert de point de comparaison. */
const WORLD = { countries: { us: 72.85, jp: 5.67, gb: 3.52, ca: 3.42, ch: 2.37, xx: 12.17 }, sectors: { tech: 27.78, fin: 16.48, ind: 10.92, sante: 10.43, cyc: 9.35, com: 7.75, base: 5.61, nrj: 4.19, mat: 3.2, util: 2.61, immo: 1.66 } };
const refOf = (D, id) => (D.refs || {})[id] || { fee: null, countries: {}, sectors: {}, divs: null };
const held = (D) => Calc.summary(D).open.filter((l) => STOCKS.includes(l.asset.class));
const clamp = (x) => Math.max(0, Math.min(1, x));

// ------------------------------------------------------------ frais
/** Frais annuels d'un compte en %, ou null s'ils ne sont pas connus. Un PEA, un compte titres ou un livret n'en ont généralement pas. */
function accountFee(D, a) { const f = (D.settings.account_fees || {})[a.id]; return f !== undefined && f !== null ? +f : ["av", "per"].includes(a.type) ? null : 0; }
/** Valeur après n années, versements en fin de mois, à un taux annuel en %. */
function grow(value, monthly, rate, years) { const r = Math.pow(1 + rate / 100, 1 / 12) - 1, n = years * 12, g = Math.pow(1 + r, n); return value * g + (r ? monthly * (g - 1) / r : monthly * n); }
function fees(D) {
  const open = Calc.summary(D).open.filter((l) => l.group === "bourse" || (l.account && ["av", "per"].includes(l.account.type)));
  const lines = open.map((l) => { const r = refOf(D, l.asset.id), fund = FUND.includes(l.asset.class), fee = fund ? r.fee : 0, acc = l.account ? accountFee(D, l.account) : 0;
    return { asset: l.asset, account: l.account, value: l.value, fund, fee, acc, cost: l.value * ((fee || 0) + (acc || 0)) / 100, known: fee !== null && acc !== null, alt: r.alt && fee !== null && r.alt.fee < fee ? { ...r.alt, save: l.value * (fee - r.alt.fee) / 100 } : null }; }).sort((a, b) => b.cost - a.cost || b.value - a.value);
  const value = sum(lines, (l) => l.value), cost = sum(lines, (l) => l.cost), from = Calc.addDays(D.today, -365), avg = value ? cost / value * 100 : 0;
  const trades = sum(D.ops.filter((o) => o.date > from && o.date <= D.today && !o.date_unknown && o.type !== "initial"), (o) => o.fees_cents), b = Calc.base(D).find((x) => x.group === "bourse") || { monthly: 0, rate: 5 };
  const later = (years, f = avg) => grow(value, b.monthly, b.rate, years) - grow(value, b.monthly, b.rate - f, years);
  const save = sum(lines, (l) => l.alt ? l.alt.save : 0);
  return { lines, value, cost, avg, trades, monthly: b.monthly, rate: b.rate, in10: later(10), in20: later(20), in30: later(30), save, save20: save && value ? later(20) - later(20, avg - save / value * 100) : 0, unknown: lines.filter((l) => !l.known) };
}

// ------------------------------------------------------------ pays, secteurs, score
/** Actions et fonds regardés en transparence. by : countries ou sectors. */
function spread(D, by) {
  const L = held(D), total = sum(L, (l) => l.value), m = {}; let na = 0;
  for (const l of L) { const w = Object.entries(refOf(D, l.asset.id)[by] || {}), t = sum(w, (x) => +x[1]); if (!t) { na += l.value; continue; } for (const [k, p] of w) { const x = m[k] = m[k] || { key: k, value: 0, from: {} }, v = l.value * p / t; x.value += v; x.from[l.asset.id] = (x.from[l.asset.id] || 0) + v; } }
  const rows = Object.values(m).map((x) => ({ ...x, part: total ? x.value / total : 0, from: Object.entries(x.from).map(([id, v]) => ({ id: +id, value: v })).sort((a, b) => b.value - a.value) })).sort((a, b) => (a.key === "xx") - (b.key === "xx") || b.value - a.value);
  return { rows, total, na, known: total ? 1 - na / total : 0 };
}
/** Écart avec le marché mondial : 0 pour la même répartition, 1 pour rien en commun. Un pays absent du détail mondial est compté dans ses « autres ». */
function gap(rows, ref) {
  const t = sum(rows, (r) => r.value); if (!t) return null; let d = 0, other = 0; const w = Object.fromEntries(rows.map((r) => [r.key, r.value / t * 100]));
  for (const k in ref) if (k !== "xx") d += Math.abs((w[k] || 0) - ref[k]); for (const k in w) if (!(k in ref) || k === "xx") other += w[k]; return (d + Math.abs(other - (ref.xx || 0))) / 200;
}
/** Note sur 100, quatre critères de 25 points. Un critère sans donnée est retiré et la note ramenée sur 100. */
function score(D) {
  const L = held(D), total = sum(L, (l) => l.value), C = spread(D, "countries"), S = spread(D, "sectors"), one = {};
  L.filter((l) => l.asset.class === "action").forEach((l) => { const x = one[l.asset.id] = one[l.asset.id] || { asset: l.asset, value: 0 }; x.value += l.value; });
  const big = Object.values(one).sort((a, b) => b.value - a.value)[0], fam = Calc.allocation(D, "group")[0], ratio = (g) => clamp((1 - g) / .75), gc = gap(C.rows, WORLD.countries), gs = gap(S.rows, WORLD.sectors), bp = total && big ? big.value / total : 0;
  const parts = [
    total ? { key: "ligne", pts: 25 * clamp((.4 - bp) / .35), part: bp, asset: big && big.asset } : null,
    gc === null ? null : { key: "pays", pts: 25 * ratio(gc), top: C.rows.filter((r) => r.key !== "xx")[0], gap: gc },
    gs === null ? null : { key: "secteurs", pts: 25 * ratio(gs), top: S.rows.filter((r) => r.key !== "xx")[0], gap: gs },
    fam ? { key: "familles", pts: 5 + 20 * clamp((1 - fam.part) / .4), part: fam.part, group: fam.key } : null].filter(Boolean);
  return { value: parts.length ? Math.round(sum(parts, (p) => p.pts) / parts.length * 4) : null, parts, weak: [...parts].sort((a, b) => a.pts - b.pts)[0] || null };
}

// ------------------------------------------------------------ dividendes à venir
/** Douze prochains mois, ce mois ci compris. Ordre des sources : votre correction, le repère, sinon ce que la ligne a versé depuis un an. Montants bruts. */
function dividendsAhead(D) {
  const now = D.today.slice(0, 7), months = Array.from({ length: 12 }, (_, i) => ({ month: Calc.shift(now, i), v: 0, items: [] })), unknown = [], none = [], L = {}, from = Calc.addDays(D.today, -365), paid = {};
  for (const l of held(D)) { const x = L[l.asset.id] = L[l.asset.id] || { asset: l.asset, qty: 0, value: 0 }; x.qty += l.qty; x.value += l.value; }
  for (const o of D.ops) if (o.type === "dividende" && o.date > from && o.date <= D.today) (paid[o.asset_id] = paid[o.asset_id] || []).push(o);
  const add = (i, a, v, how) => { if (v > 0) { months[i].v += v; months[i].items.push({ asset: a, v, how }); } };
  for (const { asset: a, qty } of Object.values(L)) {
    const r = refOf(D, a.id), mine = paid[a.id] || [], got = (m) => mine.some((o) => o.date.slice(0, 7) === m);
    if (r.divs) {
      const cur = r.cur || a.currency, fx = cur === "EUR" ? 1 : (() => { const p = Calc.at((D.fx || {})[cur], D.today); return p ? p[1] : null; })(), E = Object.entries(r.divs); if (!E.length || !qty) { none.push(a); continue; } if (!fx) { unknown.push(a); continue; }
      for (const [m, v] of E) { const i = (+m - +now.slice(5) + 12) % 12; if (i === 0 && got(now)) continue; add(i, a, Math.round(qty * v / fx * 100), (r.mine || []).includes("divs") ? "saisi" : "repere"); }
    } else if (mine.length) { for (const o of mine) { const i = (+o.date.slice(5, 7) - +now.slice(5) + 12) % 12; if (i === 0 && o.date.slice(0, 7) === now) continue; add(i, a, o.amount_cents, "passe"); } }
    else (a.class === "action" ? unknown : none).push(a);
  }
  const total = sum(months, (m) => m.v), value = sum(Object.values(L), (x) => x.value); months.forEach((m) => m.items.sort((x, y) => y.v - x.v));
  return { months, total, yield: value ? total / value : 0, unknown, none, next: months.find((m) => m.v > 0) || null };
}

// ------------------------------------------------------------ répartition cible
/** Arrondit des parts pour que leur somme fasse 100 exactement (plus forts restes). */
function round100(parts) {
  const t = sum(parts, (p) => p.v); if (!t) return {}; const l = parts.map((p) => { const x = p.v / t * 100; return { key: p.key, n: Math.floor(x), r: x % 1 }; }); let left = 100 - sum(l, (x) => x.n);
  [...l].sort((a, b) => b.r - a.r).forEach((x) => { if (left-- > 0) x.n++; }); return Object.fromEntries(l.map((x) => [x.key, x.n]));
}
/** Valeur actuelle par famille ou par ligne. */
function current(D, by) { return Calc.allocation(D, by).map((r) => ({ key: String(r.key), v: r.value })); }
/** Où placer un versement pour se rapprocher de la cible, sans rien vendre. Une ligne supprimée depuis sort de la cible, les autres sont ramenées à 100. */
function target(D, amount, T = D.settings.target) {
  const by = (T || {}).by === "asset" ? "asset" : "group", kept = Object.entries((T || {}).goals || {}).filter((g) => +g[1] > 0 && (by === "group" || D.assets.some((a) => String(a.id) === g[0]))), all = sum(kept, (g) => +g[1]); if (!all) return null;
  const goals = kept.map(([k, g]) => [k, g / all * 100]), cur = Object.fromEntries(current(D, by).map((x) => [x.key, x.v]));
  const now = sum(goals, ([k]) => cur[k] || 0), total = now + amount, rows = goals.map(([k, g]) => { const v = cur[k] || 0; return { key: k, goal: +g / 100, value: v, part: now ? v / now : 0, need: Math.max(0, total * g / 100 - v), put: 0 }; }), need = sum(rows, (r) => r.need);
  if (need > 0) rows.forEach((r) => { r.put = Math.round(amount * r.need / need / 100) * 100; }); const best = [...rows].sort((a, b) => b.need - a.need)[0]; if (best) best.put += amount - sum(rows, (r) => r.put);
  rows.forEach((r) => { r.after = total ? (r.value + r.put) / total : 0; r.gap = r.part - r.goal; const a = by === "asset" ? D.assets.find((x) => String(x.id) === r.key) : null, e = a && a.mode === "cote" ? Calc.eurAt(D, a.id, D.today) : null; r.asset = a; r.shares = e ? r.put / 100 / e : null; });
  return { by, rows: rows.sort((a, b) => b.goal - a.goal), now, total, off: sum(rows, (r) => Math.abs(r.gap)) / 2, offAfter: sum(rows, (r) => Math.abs(r.after - r.goal)) / 2, outside: sum(Object.entries(cur).filter(([k]) => !goals.some((g) => g[0] === k)), (x) => x[1]) };
}
/** Montant proposé : ce qui est investi chaque mois, sinon 100 €. */
const nextAmount = (D) => Math.round(sum(Calc.base(D), (b) => b.monthly) / 100) * 100 || 1e4;

return { WORLD, refOf, accountFee, grow, fees, spread, gap, score, dividendsAhead, round100, current, target, nextAmount };
});
