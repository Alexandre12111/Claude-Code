// node tests/calc.test.js : données fictives
const C = require("../assets/calc.js"); let n = 0, ko = 0;
const eq = (a, b, m, tol = 0) => { n++; const ok = typeof b === "number" && typeof a === "number" ? Math.abs(a - b) <= tol : JSON.stringify(a) === JSON.stringify(b); if (!ok) { ko++; console.log("KO", m, ":", JSON.stringify(a), "au lieu de", JSON.stringify(b)); } };
const S = { loan_count: "total", goal_cents: 0, livret_rate: 2, rates: { bourse: 6, crypto: 6, immobilier: 2, epargne: 2 }, monthly: {}, spread: 2, growth: 0, inflation: 2, withdraw: 4, years: 30, reinvest: 1, tax: { pfu: 31.4, pea: 18.6, av: 30, av8: 24.7 } };
let id = 0; const op = (o) => ({ id: ++id, asset_id: 1, account_id: 1, qty: 0, price: null, currency: "EUR", fx: 1, amount_cents: 0, fees_cents: 0, date_unknown: 0, note: "", ...o });
const buy = (date, qty, price, fees = 0, x = {}) => op({ date, type: "achat", qty, price, amount_cents: Math.round(qty * price * 100), fees_cents: fees, ...x });
const asset = (x) => ({ id: 1, name: "A", class: "etf", mode: "cote", provider: "manuel", currency: "EUR", watch: 0, price: null, prev_price: null, price_date: null, plan_cents: 0, plan_since: null, plan_skips: "", ...x });
const mk = (x) => ({ today: "2026-06-30", accounts: [{ id: 1, type: "pea", name: "PEA", opened: null }], assets: [asset({ price: 120, prev_price: 118, price_date: "2026-06-30" })], ops: [], loans: [], repays: [], prices: {}, fx: {}, settings: S, revenus: {}, ...x });

// PRU, vente, frais, dividende
let D = mk({ ops: [buy("2026-01-10", 10, 100, 500), buy("2026-02-10", 10, 110), op({ date: "2026-03-10", type: "vente", qty: 5, price: 130, amount_cents: 65000, fees_cents: 200 }), op({ date: "2026-04-10", type: "dividende", amount_cents: 3000 }), op({ date: "2026-04-11", type: "frais", amount_cents: 1000 })] });
let s = C.summary(D);
eq(s.open[0].pru, 105.25, "PRU moyen, frais compris", 1e-9); eq(s.open[0].qty, 15, "quantité"); eq(s.value, 180000, "valeur", 1e-6); eq(s.cost, 157875, "capital restant", 1e-6);
eq(s.realised, 64800 - 52625, "gain réalisé", 1e-6); eq(s.gain, 22125 + 12175 + 3000 - 1000, "gain total", 1e-6); eq(s.day, 3000, "variation du jour", 1e-6);
let M = C.monthly(D); eq([M["2026-01"].bourse, M["2026-02"].bourse, M["2026-03"].bourse], [100500, 110000, -64800], "investi par mois"); eq(M["2026-04"].dividends, 3000, "dividendes du mois");
eq(C.average(D).bourse, (100500 + 110000 - 64800) / 5, "moyenne sur les mois terminés", 1e-6);
// vente totale : plus de ligne ouverte, plus de capital
D = mk({ ops: [buy("2026-01-10", 3, 100), op({ date: "2026-02-10", type: "vente", qty: 3, price: 90, amount_cents: 27000 })] }); s = C.summary(D); eq([s.open.length, s.cost, s.realised], [0, 0, -3000], "vente totale");
// division d'actions
D = mk({ ops: [buy("2026-01-10", 2, 1000), op({ date: "2026-03-01", type: "split", qty: 10 })], prices: { 1: [["2026-01-31", 1000], ["2026-02-28", 1000], ["2026-03-31", 100]] }, assets: [asset({ price: 100, price_date: "2026-06-30" })] });
eq(C.summary(D).open[0].pru, 100, "PRU après division", 1e-9); eq(C.history(D).map((h) => Math.round(h.value)), [200000, 200000, 200000, 200000, 200000, 200000], "valeur stable pendant la division");
// même jour : l'achat passe avant la vente, quel que soit l'ordre de saisie
D = mk({ ops: [op({ date: "2026-01-10", type: "vente", qty: 1, price: 100, amount_cents: 10000 }), buy("2026-01-10", 2, 100)] }); eq(C.summary(D).open[0].qty, 1, "ordre le même jour");
// devise
D = mk({ assets: [asset({ currency: "USD", price: 220, price_date: "2026-06-30" })], fx: { USD: [["2026-01-01", 1], ["2026-06-30", 1.1]] }, ops: [buy("2026-01-10", 1, 200, 0, { currency: "USD", fx: 1 })] }); eq(C.summary(D).value, 20000, "cours en dollars ramené en euros", 1e-6);
// cours inconnu : valeur au prix de revient, signalée
D = mk({ assets: [asset({})], ops: [op({ date: "2026-05-01", type: "initial", qty: 2, price: 50, amount_cents: 10000 })] }); s = C.summary(D); eq([s.value, s.open[0].real, s.gain], [10000, false, 0], "sans cours, pas de gain inventé");
eq(C.monthly(D)["2026-05"].bourse, 0, "une position existante ne compte pas dans l'investi du mois");
// placement suivi en valeur
D = mk({ assets: [asset({ mode: "valeur", class: "epargne" })], ops: [op({ date: "2025-06-30", type: "versement", amount_cents: 100000 }), op({ date: "2025-12-31", type: "valeur", amount_cents: 110000 }), op({ date: "2026-01-01", type: "retrait", amount_cents: 55000 })] });
s = C.summary(D); eq([Math.round(s.value), Math.round(s.cost), Math.round(s.realised)], [55000, 50000, 5000], "retrait partiel proportionnel");
// TRI
eq(C.xirr([["2025-01-01", -1000], ["2026-01-01", 1100]]), .1, "TRI simple", 1e-9); eq(C.xirr([["2025-01-01", -1000], ["2026-01-01", 500]]), -.5, "TRI négatif", 1e-9); eq(C.xirr([["2025-01-01", -1000]]), null, "TRI impossible");
D = mk({ ops: [buy("2025-06-30", 10, 100)] }); eq(C.irr(D), .2, "TRI du portefeuille", 1e-6); D = mk({ ops: [buy("2026-06-01", 10, 100)] }); eq(C.irr(D), null, "moins de 90 jours : pas de taux annuel");
// date d'achat inconnue : la performance part de la valeur du jour, pas du PRU
D = mk({ today: "2026-06-30", assets: [asset({ price: 120, price_date: "2026-06-30" })], prices: { 1: [["2026-01-01", 100]] }, ops: [op({ date: "2026-01-01", type: "initial", qty: 10, price: 50, amount_cents: 50000, date_unknown: 1 })] }); eq(C.perf(D).total, .2, "performance depuis le suivi", 1e-9); eq(C.summary(D).gain, 70000, "gain depuis le PRU", 1e-6);
// performance sans l'effet des versements : +10 %, puis gros versement, puis -10 %
D = mk({ today: "2026-03-31", assets: [asset({ price: 99, price_date: "2026-03-31" })], prices: { 1: [["2026-01-31", 100], ["2026-02-28", 110], ["2026-03-01", 110], ["2026-03-31", 99]] }, ops: [buy("2026-01-31", 1, 100), buy("2026-03-01", 100, 110)] });
let p = C.perf(D); eq(p.rows.map((r) => +(r.r * 100).toFixed(1)), [0, 10, -10], "rendements mensuels", 0); eq(p.total, -.01, "chaînage", 1e-9); eq(p.drawdown, -.1, "baisse maximale", 1e-9); eq(p.coverage, 1, "cours réels");
eq(C.change(D, "2026-03").gain, -101 * 1100, "gain du mois hors versement", 1e-6);
// vente totale avec frais, puis rachat : pas de fausse perte totale
let D3 = mk({ assets: [asset({ price: 100, price_date: "2026-06-30" })], prices: { 1: [["2026-01-10", 100]] }, ops: [buy("2026-01-10", 1, 100), op({ date: "2026-02-10", type: "vente", qty: 1, price: 100, amount_cents: 10000, fees_cents: 200 }), buy("2026-04-10", 1, 100)] }); eq(C.perf(D3).total, -.02, "vente totale avec frais", 1e-9);
D3 = mk({ assets: [asset({ price: 100, price_date: "2026-06-30" })], ops: [buy("2026-01-10", 1, 100), op({ date: "2026-03-10", type: "dividende", amount_cents: 500 })] }); eq(C.perf(D3).total, .05, "dividende compté dans la performance", 1e-9);
// comparaison : même support, même résultat
D.assets.push(asset({ id: 2, watch: 1, price: 99, price_date: "2026-03-31" })); D.prices[2] = D.prices[1]; const D2 = { ...D }; eq(C.versus(D2, 2).value, C.summary(D2).value, "repère identique", 1e-6); eq(C.versus({ ...D2, prices: { 1: D.prices[1], 2: [["2026-02-28", 110]] } }, 2), null, "repère sans cours au départ"); eq(C.indexed(D2, 2, ["2026-02-28"])[0], 110, "repère base 100", 1e-9);
D = mk({ today: "2026-01-01", ops: [buy("2025-01-01", 1, 100)] }); eq(C.versus(D, "livret").value, 10200, "livret", 1e-6);
// emprunt : 10 000 € à 3 % sur 24 mois
let P = 42981, L = { id: 1, name: "Appartement", lender: "banque", principal_cents: 1000000, balance_cents: 1000000, balance_date: "2026-01-01", rate: 3, payment_cents: P, insurance_cents: 1000, day: 5, propose: 1, skips: "" };
let sc = C.schedule(1000000, 3, P, 0, "2026-01"); eq(sc.months, 24, "durée"); eq(sc.interest, 24 * P - 1000000, "intérêts", 30); eq(C.schedule(1000000, 3, 2000), null, "mensualité trop faible"); eq(C.schedule(100000, 0, 10000).months, 10, "prêt sans intérêt");
D = mk({ loans: [L], today: "2026-03-20" }); let q = C.pending(D); eq(q.map((x) => x.key), ["2026-01", "2026-02", "2026-03"], "échéances proposées"); eq([q[0].amount_cents, q[0].interest_cents], [43981, 2500], "détail de la première"); eq(q[1].interest_cents, Math.round((1000000 - (P - 2500)) * .0025), "intérêts dégressifs");
D = mk({ loans: [{ ...L, skips: "2026-02" }], today: "2026-03-20", repays: [{ id: 1, loan_id: 1, date: "2026-01-05", amount_cents: 43981, interest_cents: 2500, insurance_cents: 1000, extra: 0 }] }); eq(C.pending(D).map((x) => x.key), ["2026-03"], "mois payé ou passé non reproposé");
let l = C.loan(D, D.loans[0]); eq([l.left, l.capital, l.interest], [959519, 40481, 2500], "reste dû"); eq(C.monthly(D)["2026-01"].banque, 43981, "remboursement compté en entier"); eq(C.monthly({ ...D, settings: { ...S, loan_count: "capital" } })["2026-01"].banque, 40481, "ou capital seul");
let past = C.loanPast({ ...L, balance_cents: 959519, balance_date: "2026-01-10" }, "2025-01"); eq([past.length, past[0].date, past[0].interest_cents], [1, "2026-01-05", 2500], "échéances passées reconstituées, sans dépasser le montant emprunté");
// emprunt familial sans mensualité fixe : estimé sur les derniers versements
D = mk({ loans: [{ ...L, lender: "famille", rate: 0, payment_cents: 0, insurance_cents: 0, balance_date: "2026-04-01" }], repays: [4, 5, 6].map((m) => ({ id: m, loan_id: 1, date: `2026-0${m}-10`, amount_cents: 75000, interest_cents: 0, insurance_cents: 0, extra: 0 })) }); l = C.loan(D, D.loans[0]); eq([l.left, l.payment, l.plan.months, l.end], [775000, 75000, 11, "2027-05"], "emprunt familial"); eq(C.monthly(D)["2026-06"].proche, 75000, "750 € par mois"); eq(C.loan(D, D.loans[0], "2026-07-08").payment, 75000, "mois en cours pas encore payé : rythme inchangé"); eq(C.pending(D).length, 0, "rien à proposer sans mensualité");
// achat programmé
// différé : 3 échéances d'intérêts seuls, puis remboursement (chiffres fictifs)
const G = { ...L, principal_cents: 12000000, balance_cents: 12000000, balance_date: "2026-04-09", first_date: "2026-04-10", day: 10, rate: 3, payment_cents: 60000, insurance_cents: 2000, grace: 3 };
D = mk({ loans: [G] }); q = C.pending(D); eq(q.map((x) => [x.key, x.amount_cents, x.interest_cents]), [["2026-04", 32000, 30000], ["2026-05", 32000, 30000], ["2026-06", 32000, 30000]], "différé : intérêts et assurance seulement");
D = mk({ loans: [G], repays: q.map((x, i) => ({ id: i + 1, loan_id: 1, date: x.date, amount_cents: x.amount_cents, interest_cents: x.interest_cents, insurance_cents: 2000, extra: 0 })) }); l = C.loan(D, D.loans[0]);
eq([l.left, l.grace, l.next.date, l.next.amount, l.next.capital, l.next.left], [12000000, 0, "2026-07-10", 62000, 30000, 11970000], "première échéance avec capital"); eq([l.plan.rows[1].interest, l.plan.rows[1].left], [29925, 11939925], "intérêts arrondis au centime"); eq(C.pending(D).length, 0, "différé confirmé");
D = mk({ loans: [{ ...G, balance_date: "2026-08-09" }] }); l = C.loan(D, D.loans[0]); eq([l.start, l.next.amount, l.plan.rows[3].capital, C.pending(D).length], ["2026-08", 32000, 30000, 0], "emprunt qui commence plus tard");
eq(C.project(D)[2].debt, 12000000, "dette intacte pendant le différé"); eq(C.project(D)[5].debt, 11970000, "dette suivie au bon mois");
// investissements programmés
const plan = (x) => ({ id: 1, asset_id: 1, loan_id: 0, account_id: 1, amount_cents: 20000, every: 1, start: "2026-05-05", until: null, skips: "", ...x });
eq(C.occurrences(plan({ start: "2026-01-31" }), "2026-01-01", "2026-04-30"), ["2026-01-31", "2026-02-28", "2026-03-31", "2026-04-30"], "le 31 suit la fin des mois courts"); eq(C.occurrences(plan({ every: 3, until: "2026-11-05" }), "2026-01-01", "2027-12-31"), ["2026-05-05", "2026-08-05", "2026-11-05"], "chaque trimestre, date de fin comprise"); eq(C.occurrences(plan({ every: 0, start: "2027-01-15" }), "2026-01-01", "2030-01-01"), ["2027-01-15"], "une seule fois");
D = mk({ plans: [plan()] }); eq(C.pending(D).map((x) => [x.kind, x.key, x.amount_cents, x.ref]), [["plan", "2026-05-05", 20000, "1:2026-05-05"], ["plan", "2026-06-05", 20000, "1:2026-06-05"]], "programme arrivé à sa date");
eq(C.pending({ ...D, ops: [buy("2026-05-03", 2, 100)] }).map((x) => x.key), ["2026-06-05"], "achat saisi à la main reconnu"); eq(C.pending({ ...D, ops: [buy("2026-05-03", 1, 40)] }).length, 2, "montant très différent : autre achat"); eq(C.pending({ ...D, ops: [{ ...buy("2026-06-20", 1, 40), plan_ref: "1:2026-06-05" }] }).map((x) => x.key), ["2026-05-05"], "confirmation reconnue même corrigée"); eq(C.pending({ ...D, plans: [plan({ skips: "2026-05-05,2026-06-05" })] }).length, 0, "pas cette fois");
D = mk({ plans: [plan({ start: "2026-07-05" }), plan({ id: 2, every: 0, start: "2027-01-15", amount_cents: 100000 }), plan({ id: 3, asset_id: 0, loan_id: 1, every: 0, start: "2026-09-01", amount_cents: 75000 })], loans: [{ ...G, balance_date: "2026-06-30" }] });
eq(C.pending(D).length, 0, "rien à confirmer avant la date"); eq(C.summary(D).cost, 0, "le futur ne compte pas dans le présent"); let ah = C.ahead(D); eq([ah.rows[0].month, ah.rows[0].bourse, ah.rows[0].banque, ah.rows[2].banque, ah.rows[3].banque, ah.rows[6].bourse], ["2026-07", 20000, 32000, 32000 + 75000, 62000, 120000], "douze mois à venir"); eq(ah.items.length, 12 + 1 + 1 + 12, "liste des échéances");
eq([C.base(D)[0].monthly, C.project({ ...D, loans: [], settings: { ...S, rates: { ...S.rates, bourse: 0 } } })[7].put], [20000, 7 * 20000 + 100000], "projection : programmes et versement unique à sa date"); eq(C.project({ ...D, loans: [], settings: { ...S, monthly: { bourse: 0 }, rates: { ...S.rates, bourse: 0 } } })[7].put, 100000, "montant choisi prioritaire");
// projection
D = mk({ settings: { ...S, years: 20, monthly: { bourse: 10000, crypto: 0, immobilier: 0, epargne: 0 }, rates: { ...S.rates, bourse: 12 } }, ops: [buy("2026-01-01", 10, 100)] }); let R = C.project(D);
const i = Math.pow(1.12, 1 / 12) - 1; eq(R[240].value, 120000 * Math.pow(1.12, 20) + 10000 * (Math.pow(1 + i, 240) - 1) / i, "valeur dans 20 ans", 1); eq(R[240].put, 100000 + 2400000, "total versé", 1e-3); eq(R[12].real, R[12].value / 1.02, "euros d'aujourd'hui", 1e-6); eq(R[0].value, 120000, "départ", 1e-6);
D.settings.goal_cents = Math.round(R[120].value); eq(C.goal({ ...D }).k, 120, "objectif atteint au bon mois", 1); D.settings.goal_cents = Math.round(R[240].value * 2); const need = C.goal({ ...D }).need; eq(C.project({ ...D }, { extra: need })[240].value, D.settings.goal_cents, "effort nécessaire", 200);
D = mk({ settings: { ...S, years: 5, rates: { bourse: 0, crypto: 0, immobilier: 0, epargne: 0 } }, loans: [{ ...L, rate: 0, insurance_cents: 0, payment_cents: 100000, balance_date: "2026-06-30" }] }); R = C.project(D); eq([R[0].debt, R[10].debt, R[10].value, R[12].value], [1000000, 0, 0, 200000], "mensualité replacée après la fin du prêt"); eq(R[60].wealth, 5000000, "patrimoine net", 1e-6);
// impôt
D = mk({ ops: [buy("2026-01-10", 10, 100)] }); eq(C.taxes(D).total, 20000 * .314, "PEA récent", 1e-6); D = mk({ accounts: [{ id: 1, type: "pea", name: "PEA", opened: "2019-01-01" }], ops: [buy("2026-01-10", 10, 100)] }); eq(C.taxes(D).total, 20000 * .186, "PEA de plus de 5 ans", 1e-6);
// épargne rapportée au revenu
D = mk({ ops: [buy("2026-01-10", 10, 100), buy("2026-02-10", 10, 100)], revenus: { "2026-01": 400000 } }); eq(C.year(D, 2026).rate, .25, "taux d'épargne sur les mois connus", 1e-9);
// vide
D = mk({ assets: [] }); eq([C.summary(D).value, C.history(D).length, C.irr(D), C.perf(D).total, C.pending(D).length, C.average(D).months], [0, 0, null, null, 0, 0], "application vide"); eq(C.project(D)[360].value, 0, "projection vide");
console.log(`${n - ko} réussis, ${ko} échoués`); process.exit(ko ? 1 : 0);
