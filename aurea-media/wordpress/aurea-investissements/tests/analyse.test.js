// node tests/analyse.test.js : données fictives
const A = require("../assets/analyse.js"), C = require("../assets/calc.js"); let n = 0, ko = 0;
const eq = (a, b, m, tol = 0) => { n++; const ok = typeof b === "number" && typeof a === "number" ? Math.abs(a - b) <= tol : JSON.stringify(a) === JSON.stringify(b); if (!ok) { ko++; console.log("KO", m, ":", JSON.stringify(a), "au lieu de", JSON.stringify(b)); } };
const S = { loan_count: "total", goal_cents: 0, livret_rate: 2, rates: { bourse: 6, crypto: 6, immobilier: 2, epargne: 2 }, monthly: { bourse: 0 }, spread: 2, growth: 0, inflation: 2, withdraw: 4, years: 30, reinvest: 1, tax: { pfu: 31.4, pea: 18.6, av: 30, av8: 24.7 }, account_fees: {}, target: { by: "group", goals: {} } };
let id = 0; const op = (o) => ({ id: ++id, asset_id: 1, account_id: 1, qty: 0, price: null, currency: "EUR", fx: 1, amount_cents: 0, fees_cents: 0, date_unknown: 0, note: "", ...o });
const have = (a, qty, price, x = {}) => op({ asset_id: a, date: "2026-01-10", type: "achat", qty, price, amount_cents: Math.round(qty * price * 100), ...x });
const asset = (i, x) => ({ id: i, name: "L" + i, class: "action", mode: "cote", provider: "manuel", currency: "EUR", watch: 0, price: 100, prev_price: 100, price_date: "2026-06-30", plan_cents: 0, plan_since: null, plan_skips: "", ...x });
const ref = (x) => ({ fee: null, countries: {}, sectors: {}, divs: null, cur: null, mine: [], ...x });
const mk = (x) => ({ today: "2026-06-30", accounts: [{ id: 1, type: "pea", name: "PEA", opened: null }, { id: 2, type: "av", name: "AV", opened: null }], assets: [], ops: [], loans: [], repays: [], plans: [], prices: {}, fx: {}, settings: S, revenus: {}, refs: {}, ...x });

// ---- croissance
eq(A.grow(1000, 0, 10, 2), 1210, "capital seul", 1e-9); eq(A.grow(0, 100, 0, 1), 1200, "versements sans rendement", 1e-9);
let v = 0; const r = Math.pow(1.06, 1 / 12) - 1; for (let i = 0; i < 24; i++) v = v * (1 + r) + 50; eq(A.grow(0, 50, 6, 2), v, "versements en fin de mois, comme un calcul mois par mois", 1e-6);

// ---- frais : 1 000 € d'un fonds à 0,38 %, 1 000 € d'une action, 1 000 € d'un fonds en assurance vie à 0,20 % + 0,60 %
let D = mk({ assets: [asset(1, { class: "etf" }), asset(2), asset(3, { class: "etf" })], ops: [have(1, 10, 100, { fees_cents: 199 }), have(2, 10, 100, { fees_cents: 101 }), have(3, 10, 100, { account_id: 2 })], refs: { 1: ref({ fee: .38, alt: { ticker: "X", name: "Moins cher", fee: .2 } }), 3: ref({ fee: .2 }) }, settings: { ...S, account_fees: { 2: .6 } } });
let f = A.fees(D);
eq(f.lines.map((l) => Math.round(l.cost)), [800, 380, 0], "coût par ligne, la plus chère d'abord"); eq(f.cost, 1180, "coût total", 1e-6); eq(f.avg, 1180 / 300000 * 100, "taux moyen", 1e-9); eq(f.trades, 300, "courtage sur 12 mois");
eq(f.save, 180, "économie avec le fonds moins cher", 1e-6); eq(f.unknown.length, 0, "rien d'inconnu");
eq(f.in10, A.grow(300000, f.monthly, 6, 10) - A.grow(300000, f.monthly, 6 - f.avg, 10), "coût sur dix ans, gains manqués compris", 1e-6); eq(f.in30 > f.in20 && f.in20 > f.in10 && f.in10 > 10 * f.cost, true, "le coût grandit avec le temps");
eq(A.fees({ ...D, settings: S }).unknown.map((l) => l.asset.id), [3], "frais d'assurance vie non renseignés : signalés"); eq(A.accountFee({ ...D, settings: S }, D.accounts[0]), 0, "un PEA n'a pas de frais annuels par défaut");
eq(A.fees(mk({})).cost, 0, "aucune ligne, aucun frais");

// ---- pays et secteurs en transparence
D = mk({ assets: [asset(1, { class: "etf" }), asset(2), asset(3), asset(4, { class: "crypto" })], ops: [have(1, 20, 100), have(2, 10, 100), have(3, 10, 100), have(4, 60, 100)], refs: { 1: ref({ countries: { us: 70, fr: 10, xx: 20 }, sectors: { tech: 100 } }), 2: ref({ countries: { fr: 100 }, sectors: { cyc: 100 } }) } });
let p = A.spread(D, "countries");
eq(p.rows.map((x) => [x.key, Math.round(x.value)]), [["us", 140000], ["fr", 120000], ["xx", 40000]], "pays : fonds et action additionnés, « autres » en dernier"); eq([p.total, p.na], [400000, 100000], "la crypto ne compte pas, l'action sans repère est à préciser"); eq(p.known, .75, "part connue", 1e-9);
eq(p.rows[1].from.map((x) => x.id), [2, 1], "origine de chaque pays"); eq(C.sum(p.rows, (x) => x.part), .75, "les parts se rapportent au total", 1e-9);

// ---- écart et note
const W = Object.entries(A.WORLD.countries).map(([key, value]) => ({ key, value })), WS = Object.entries(A.WORLD.sectors).map(([key, value]) => ({ key, value }));
eq(A.gap(W, A.WORLD.countries), 0, "marché mondial : aucun écart", 1e-9); eq(A.gap(WS, A.WORLD.sectors), 0, "secteurs mondiaux : aucun écart", 2e-4); eq(A.gap([{ key: "fr", value: 5 }], A.WORLD.countries), .8783, "un seul petit pays : presque tout diffère", 1e-4); eq(A.gap([], A.WORLD.countries), null, "sans donnée, pas de note");
const world = ref({ countries: A.WORLD.countries, sectors: A.WORLD.sectors });
let s = A.score(mk({ assets: [asset(1, { class: "etf" }), asset(2, { class: "epargne" })], ops: [have(1, 10, 100), have(2, 10, 100)], refs: { 1: world } })); eq(s.value, 100, "fonds monde et épargne à parts égales");
s = A.score(mk({ assets: [asset(1)], ops: [have(1, 10, 100)], refs: { 1: ref({ countries: { fr: 100 }, sectors: { cyc: 100 } }) } })); eq(s.value <= 15, true, "tout sur une seule action : note très basse"); eq(s.weak.key, "ligne", "le point faible est la ligne unique");
s = A.score(mk({ assets: [asset(1)], ops: [have(1, 10, 100)] })); eq(s.parts.map((x) => x.key), ["ligne", "familles"], "critères sans donnée retirés, pas inventés"); eq(A.score(mk({})).value, null, "aucune ligne, aucune note");

// ---- dividendes à venir
D = mk({ assets: [asset(1), asset(2, { currency: "USD" }), asset(3), asset(4), asset(5, { class: "etf" })], fx: { USD: [["2026-01-01", 1], ["2026-06-01", 1.25]] },
  ops: [have(1, 10, 100), have(2, 4, 100), have(3, 1, 100), have(4, 1, 100), have(5, 1, 100), op({ asset_id: 3, date: "2025-09-15", type: "dividende", amount_cents: 700 }), op({ asset_id: 3, date: "2025-06-15", type: "dividende", amount_cents: 900 }), op({ asset_id: 1, date: "2026-06-10", type: "dividende", amount_cents: 500 })],
  refs: { 1: ref({ divs: { 6: .5, 12: 1.5 }, cur: "EUR" }), 2: ref({ divs: { 8: 1 }, cur: "USD", mine: ["divs"] }), 5: ref({ divs: {} }) } });
let a = A.dividendsAhead(D);
eq(a.months.map((m) => m.month).filter((m, i) => !i || i === 11), ["2026-06", "2027-05"], "douze mois à partir de ce mois ci"); eq(a.months[0].v, 0, "dividende du mois déjà reçu : pas compté deux fois");
eq(a.months.filter((m) => m.v).map((m) => [m.month, m.v, m.items[0].how]), [["2026-08", 320, "saisi"], ["2026-09", 700, "passe"], ["2026-12", 1500, "repere"]], "dollars convertis, versement passé repris, repère appliqué"); eq(a.total, 2520, "total sur douze mois");
eq([a.unknown.map((x) => x.id), a.none.map((x) => x.id)], [[4], [5]], "inconnu et sans dividende bien distingués"); eq(a.next.month, "2026-08", "prochain versement");
eq(A.dividendsAhead({ ...D, fx: {} }).unknown.map((x) => x.id).includes(2), true, "sans taux de change, montant inconnu plutôt que faux");

// ---- répartition cible
eq(A.round100([{ key: "a", v: 1 }, { key: "b", v: 1 }, { key: "c", v: 1 }]), { a: 34, b: 33, c: 33 }, "arrondi à 100 exactement"); eq(A.round100([]), {}, "rien à arrondir");
D = mk({ assets: [asset(1, { class: "etf" }), asset(2, { class: "crypto" }), asset(3, { class: "epargne" })], ops: [have(1, 60, 100), have(2, 30, 100), have(3, 10, 100)] });
let t = A.target(D, 100000, { by: "group", goals: { bourse: 70, crypto: 20, epargne: 10 } });
eq(t.rows.map((x) => [x.key, x.put]), [["bourse", 94400], ["crypto", 0], ["epargne", 5600]], "le versement va aux familles en retard, rien à celle en avance"); eq(C.sum(t.rows, (x) => x.put), 100000, "tout le versement est placé"); eq(t.off, .1, "écart avant", 1e-9); eq(t.offAfter < t.off, true, "écart réduit après");
t = A.target(D, 33333, { by: "asset", goals: { 1: 50, 2: 50 } }); eq(t.rows.map((x) => x.put), [0, 33333], "par ligne, au centime près"); eq(t.rows[1].shares, 3.3333, "nombre de parts", 1e-9); eq(t.outside, 100000, "ligne hors cible signalée");
eq(A.target(D, 1000, { by: "asset", goals: { 1: 30, 99: 70 } }).rows.map((x) => [x.key, x.goal, x.put]), [["1", 1, 1000]], "ligne supprimée : retirée de la cible");
eq(A.target(D, 1000, { by: "group", goals: {} }), null, "sans cible, pas de proposition"); eq(A.target(D, 0, { by: "group", goals: { bourse: 100 } }).rows[0].put, 0, "versement nul");
t = A.target(mk({}), 50000, { by: "group", goals: { bourse: 60, crypto: 40 } }); eq(t.rows.map((x) => x.put), [30000, 20000], "premier versement selon la cible");
console.log(ko ? `${ko} erreur(s) sur ${n}` : `${n} contrôles, 0 erreur`); process.exit(ko ? 1 : 0);
