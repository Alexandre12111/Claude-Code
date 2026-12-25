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

// du revenu net à l'impôt
const end = { categories: { salaire: { sure: 2400000, recurring: 0, other: 0 }, freelance: { sure: 500000, recurring: 0, other: 0 }, vente: { sure: 10000, recurring: 0, other: 0 } } }, K = { salaire: "salaire", freelance: "societe", vente: "non" };
let T = C.taxAhead(end, { kinds: K, parts: 1, couple: false, rate: null, after: true, extra_cents: 0 }); const ni = 24000 * 1.037;
eq(T.base, Math.round(ni * .9 * 100), "net imposable moins 10 %", 1); eq(T.tax, C.incomeTax(ni * .9).tax * 100, "impôt sur le seul salaire"); eq([T.withheld, T.left], [0, T.tax], "taux inconnu : rien de déduit"); eq(T.lines.map((l) => [l.category, l.taxable]), [["salaire", 2488800], ["freelance", 0], ["vente", 0]], "société et ventes hors de l'impôt personnel");
T = C.taxAhead(end, { kinds: K, parts: 1, rate: 5, after: true }); const before = 24000 / (1 - 1.037 * .05); eq(T.lines[0].taxable, Math.round(before * 1.037 * 100), "net saisi après prélèvement : remis avant", 1); eq(T.withheld, Math.round(before * 1.037 * .05 * 100), "prélevé dans l'année", 1); eq(Math.round(before * 100) - T.withheld, 2400000, "avant prélèvement moins prélevé = ce qui est arrivé sur le compte", 1); eq(T.left, T.tax - T.withheld, "reste à payer", 1);
T = C.taxAhead(end, { kinds: { ...K, freelance: "bnc" }, parts: 1, rate: null }); eq(T.base, Math.round((ni * .9 + 5000 * .66) * 100), "micro entreprise : abattement de 34 %", 1);
eq(C.taxAhead({ categories: { salaire: { sure: 20000000, recurring: 0, other: 0 } } }, { kinds: K, parts: 1 }).work, 1455500, "abattement plafonné"); eq(C.taxAhead({ categories: {} }, { kinds: K }).tax, 0, "aucun revenu, aucun impôt");

// part investie
const I = { entries: [e("2026-01", 1, 1000), e("2026-02", 1, 2000), e("2026-03", 1, 1000)], investi: { "2026-02": 50000, "2026-03": 40000, "2026-04": 99900 } }; const P = C.invested(I, 2026, "2026-04-10");
eq([P.net, P.put, P.months], [300000, 90000, 2], "seulement les mois suivis dans les deux applications"); eq(P.rate, .3, "part investie", 1e-9); eq(C.invested({ entries: I.entries }, 2026, "2026-04-10"), null, "sans l'application d'investissements : rien");
console.log(ko ? `${ko} erreur(s) sur ${n}` : `prévisions : ${n} contrôles, 0 erreur`); process.exit(ko ? 1 : 0);
