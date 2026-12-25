/* node tests/prevision.test.js (données fictives) : fin d'année, impôt, part investie */
const C = require("../assets/calc.js"); let n = 0, ko = 0;
const eq = (a, b, m, tol = 0) => { n++; const ok = typeof b === "number" && typeof a === "number" ? Math.abs(a - b) <= tol : JSON.stringify(a) === JSON.stringify(b); if (!ok) { ko++; console.log("KO", m, ":", JSON.stringify(a), "au lieu de", JSON.stringify(b)); } };
const e = (month, source_id, net) => ({ id: ++n0, month, source_id, net_cents: net * 100, hours_c: 0, sessions: 0 }); let n0 = 0;
const S = [{ id: 1, name: "Emploi", category: "salaire", recurring_since: "2026-01", skips: "2026-11" }, { id: 2, name: "Missions", category: "freelance", recurring_since: null, skips: "" }];
const all = (to) => Array.from({ length: to }, (_, i) => `2026-${String(i + 1).padStart(2, "0")}`);
// fin septembre : 9 mois saisis, salaire récurrent (novembre ignoré), missions de 100 puis 300 en alternance
let D = { sources: S, entries: all(9).flatMap((m, i) => [e(m, 1, 2000), e(m, 2, i % 2 ? 300 : 100)]) };
let E = C.yearEnd(D, 2026, "2026-10-01"); const v = (100 * 5 + 300 * 4) / 9;
eq(E.sure, 1970000, "déjà saisi"); eq(E.recurring, 400000, "octobre et décembre, sans novembre ignoré"); eq(E.other, Math.round(v * 3 * 100), "moyenne des missions sur trois mois"); eq(E.total, E.sure + E.recurring + E.other, "total", 1); eq(E.low < E.total && E.high > E.total && E.low >= E.sure + E.recurring, true, "fourchette autour du total, jamais sous ce qui est acquis");
eq(E.months.filter((m) => m.recurring).map((m) => m.month), ["2026-10", "2026-12"], "mois attendus"); eq(Math.round(C.sum([]).net + E.months.reduce((a, m) => a + m.sure + m.recurring + m.other, 0)), E.total, "les mois font le total", 1);
eq(C.yearEnd(D, 2025, "2026-10-01"), null, "année finie : pas d'estimation"); eq(C.yearEnd({ sources: S, entries: [e("2026-09", 1, 1)] }, 2026, "2026-10-01"), null, "trop peu de mois : rien d'inventé");
// mois en cours déjà commencé : seulement le reste du mois
D.entries.push(e("2026-10", 2, 500)); E = C.yearEnd(D, 2026, "2026-10-21"); eq(E.months[9].other, v * 100 * 10 / 31, "reste du mois en cours au prorata", 1e-6);
// en décembre, tout est presque joué
let F = { sources: S, entries: all(12).flatMap((m) => [e(m, 1, 2000), e(m, 2, 100)]) }; E = C.yearEnd(F, 2026, "2026-12-31"); eq([E.total, E.other, E.high], [2520000, 0, 2520000], "31 décembre : l'estimation est le réel");
// janvier : la moyenne vient de l'année d'avant
E = C.yearEnd(F, 2027, "2027-01-10"); eq([E.recurring, E.other], [2400000, 120000], "dès janvier, grâce aux douze derniers mois");

// barème : valeurs calculées à la main, tranche par tranche
eq(C.incomeTax(11855).tax, 0, "première tranche"); eq(C.incomeTax(30230).gross, 2021, "haut de la tranche à 11 %"); eq(C.incomeTax(30230).tax, 2021, "décote épuisée", 0); eq(C.incomeTax(50000).tax, Math.round(18375 * .11 + 19770 * .3), "tranche à 30 %"); eq(C.incomeTax(100000).tax, Math.round(18375 * .11 + 56208 * .3 + 13562 * .41), "tranche à 41 %"); eq(C.incomeTax(200000).tax, Math.round(18375 * .11 + 56208 * .3 + 99481 * .41 + 14081 * .45), "tranche à 45 %");
eq([11000, 20000, 50000, 100000, 200000].map((x) => C.incomeTax(x).marginal), [0, .11, .3, .41, .45], "taux marginal");
const g = 8145 * .11, dec = 915 - .4525 * g; eq(C.incomeTax(20000).tax, Math.round(g - dec), "décote d'une personne seule"); eq(C.incomeTax(14000).tax, 0, "décote plus forte que l'impôt"); eq(C.incomeTax(16100).tax, 0, "moins de 61 € : rien à payer");
eq(C.incomeTax(60000, 2, true).tax, 2 * Math.round(C.incomeTax(30000).gross), "couple : deux fois la moitié", 1); eq(C.incomeTax(100000, 2.5, true).capped, true, "quotient familial plafonné"); eq(C.incomeTax(100000, 2.5, true).tax, C.incomeTax(100000, 2, true).tax - 1847, "avantage limité à 1 847 € par demi part", 1); eq(C.incomeTax(-500).tax, 0, "revenu négatif");
let last = -1, up = true; for (let x = 0; x < 250000; x += 50) { const t = C.incomeTax(x).tax; if (t < last) up = false; last = t; } eq(up, true, "l'impôt ne baisse jamais quand le revenu monte");

// qui encaisse : le revenu, puis sa source, puis la proposition de la catégorie
const K = { salaire: "salaire", freelance: "societe", vente: "non" }, Q = { kinds: K, parts: 1, couple: false, rate: null, after: true, extra_cents: 0, rates: { micro: { pay: 25.6, cut: 34 } }, vl: false };
eq([C.kindOf({ tax_kind: "direct" }, { category: "freelance", tax_kind: "micro" }, Q), C.kindOf({ tax_kind: null }, { category: "freelance", tax_kind: "micro" }, Q), C.kindOf({}, { category: "freelance", tax_kind: null }, Q), C.kindOf({}, { category: "autre" }, undefined)], ["direct", "micro", "societe", "non"], "ordre des choix");
const W = [{ id: 1, name: "Emploi", category: "salaire" }, { id: 2, name: "Client A", category: "freelance", tax_kind: "micro" }, { id: 3, name: "Client B", category: "freelance" }, { id: 4, name: "Client C", category: "freelance" }], ke = (m, s, v, k) => ({ ...e(m, s, v), tax_kind: k || null });
const mix = { sources: W, settings: { tax: Q }, entries: [ke("2026-01", 1, 2000), ke("2026-01", 2, 300), ke("2026-02", 1, 2000), ke("2026-02", 2, 500, "societe"), ke("2026-02", 3, 400), ke("2026-03", 3, 100, "direct"), ke("2026-03", 4, 70, "non"), ke("2025-12", 4, 70)] };
E = C.yearEnd(mix, 2026, "2026-12-31"); eq(Object.fromEntries(Object.entries(E.kinds).map(([k, v]) => [k, v.sure])), { salaire: 400000, micro: 30000, societe: 90000, direct: 10000, non: 7000 }, "chaque revenu est rangé selon son propre choix"); eq(Object.values(E.kinds).reduce((a, v) => a + v.sure, 0), E.sure, "rien n'est perdu ni compté deux fois");
eq(C.undecided(mix, 2026).map((s) => [s.name, s.open.length, s.all]), [["Client B", 1, 2]], "à confirmer : ni les salaires, ni ce qui est déjà choisi, ni l'an dernier");
const R = { sources: [{ id: 1, name: "Client", category: "freelance", recurring_since: "2026-01", skips: "" }], settings: { tax: Q }, entries: [ke("2026-01", 1, 100, "societe"), ke("2026-02", 1, 100, "micro")] }; eq(C.yearEnd(R, 2026, "2026-03-01").kinds.micro.recurring, 100000, "revenu récurrent : il garde le dernier choix"); eq(C.pending(R, "2026-03-05")[0].tax_kind, "micro", "proposition du mois : même choix");

// du revenu net à l'impôt
const k0 = (o) => ({ kinds: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { sure: v * 100, recurring: 0, other: 0 }])) }), end = k0({ salaire: 24000, societe: 5000, non: 100 }), ni = 24000 * 1.037;
let T = C.taxAhead(end, Q);
eq(T.base, Math.round(ni * .9 * 100), "net imposable moins 10 %", 1); eq(T.tax, C.incomeTax(ni * .9).tax * 100, "impôt sur le seul salaire"); eq([T.withheld, T.left], [0, T.tax], "taux inconnu : rien de déduit"); eq(T.lines.map((l) => [l.kind, l.taxable]), [["salaire", Math.round(ni * 90)], ["societe", 0], ["non", 0]], "SASU et ventes hors de l'impôt personnel"); eq([T.due, T.total], [[], T.tax], "sans micro entreprise : seulement l'impôt sur le revenu");
T = C.taxAhead(end, { ...Q, rate: 5 }); const before = 24000 / (1 - 1.037 * .05); eq(T.lines[0].taxable, Math.round(before * 1.037 * 90), "net saisi après prélèvement : remis avant", 1); eq(T.withheld, Math.round(before * 1.037 * .05 * 100), "prélevé dans l'année", 1); eq(Math.round(before * 100) - T.withheld, 2400000, "avant prélèvement moins prélevé = ce qui est arrivé sur le compte", 1);
const all3 = k0({ salaire: 24000, micro: 10000, direct: 2000, societe: 5000 }); T = C.taxAhead(all3, Q); eq(T.base, Math.round((ni * .9 + 6600 + 1320) * 100), "micro entreprise et en direct : abattement de 34 %", 1); eq(T.lines.reduce((a, l) => a + l.taxable, 0), T.base, "les lignes font le revenu imposable", 2); eq(T.due, [{ kind: "micro", net: 1000000, rate: 25.6, amount: 256000 }], "taux payé sur ce que les clients ont versé"); eq(T.total, T.tax + 256000, "total à prévoir");
T = C.taxAhead(all3, { ...Q, rates: { micro: { pay: 0, cut: 71 }, direct: { pay: 10, cut: 100 }, societe: { pay: 15, cut: 100 }, salaire: { cut: 0 } }, plus: 0 }); eq(T.base, Math.round((24000 + 2900) * 100), "tous les taux se règlent"); eq(T.due.map((d) => [d.kind, d.amount]).sort(), [["direct", 20000], ["societe", 75000]], "un taux possible sur chaque encaissement"); eq(C.taxAhead(k0({ direct: 200 }), { ...Q, rates: { direct: { cut: 0 } } }).base, 20000, "sans abattement : tout est imposable");
eq(C.taxAhead(k0({ direct: 200 }), Q).base, 0, "abattement minimum de 305 €"); eq(C.taxAhead(k0({ micro: -50 }), Q).base, 0, "remboursement plus grand que les ventes");
T = C.taxAhead(all3, { ...Q, vl: true }); const full = C.taxAhead(all3, Q); eq(T.tax, Math.round(full.tax / 100 * (1 - 660000 / full.base)) * 100, "les autres revenus gardent le taux de l'ensemble"); eq(T.due, full.due, "le taux payé ne change pas"); eq(T.tax < full.tax && T.tax > C.taxAhead(k0({ salaire: 24000, direct: 2000 }), Q).tax, true, "entre les deux");
T = C.taxAhead(k0({ micro: 10000 }), { parts: 1, vl: true }); eq([T.tax, T.total], [0, 230000], "réglages de départ : 23 %, impôt compris, rien de plus"); eq(C.taxAhead(k0({ salaire: 200000 }), Q).work, 1455500, "abattement plafonné"); eq(C.taxAhead({ kinds: {} }, Q).tax, 0, "aucun revenu, aucun impôt"); eq(C.taxAhead({ kinds: {} }, { ...Q, extra_cents: 3000000 }).base, 2700000, "seulement le salaire du conjoint");

// part investie
const I = { entries: [e("2026-01", 1, 1000), e("2026-02", 1, 2000), e("2026-03", 1, 1000)], investi: { "2026-02": 50000, "2026-03": 40000, "2026-04": 99900 } }; const P = C.invested(I, 2026, "2026-04-10");
eq([P.net, P.put, P.months], [300000, 90000, 2], "seulement les mois suivis dans les deux applications"); eq(P.rate, .3, "part investie", 1e-9); eq(C.invested({ entries: I.entries }, 2026, "2026-04-10"), null, "sans l'application d'investissements : rien");
console.log(ko ? `${ko} erreur(s) sur ${n}` : `prévisions : ${n} contrôles, 0 erreur`); process.exit(ko ? 1 : 0);
