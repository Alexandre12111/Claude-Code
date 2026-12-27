/* node tests/calc.test.js (données fictives) */
const assert = require("assert"), C = require("../assets/calc.js"), eq = assert.deepStrictEqual;
const now = "2027-03-10 12:00:00", p = (id, x = {}) => ({ id, name: "Atelier " + id, planned_at: null, sent_at: null, sent_by: "", canceled: 0, refused_at: null, online: 1, bounce: "", stage: "", sched_at: null, follow_at: null, gone_at: null, rdv_at: null, amount_cents: 0, ...x });
eq([p(1, { planned_at: "2027-03-12 09:00:00" }), p(2, { planned_at: "2027-03-12 09:00:00", sched_at: now }), p(3, { planned_at: "2027-03-12 09:00:00", online: 0 }), p(4), p(5, { planned_at: "2027-03-09 09:00:00" }), p(6, { canceled: 1 }), p(7, { sent_at: "2027-03-01 09:00:00", bounce: "hard" })].map((x) => C.state(x, now)), ["prevu", "programme", "apublier", "aplanifier", "confirmer", "annule", "rebond"], "état de chaque mail");
eq(["2027-03-29", "2027-05-01", "2027-05-06", "2027-05-17", "2027-07-14", "2027-03-27", "2027-03-30"].map(C.open), [false, false, false, false, false, false, true], "week ends et jours fériés");
eq([C.next("2027-03-27"), C.plus("2027-03-26", 1)], ["2027-03-30", "2027-03-30"], "lundi de Pâques sauté");
const L = [p(1, { planned_at: "2027-03-15 09:17:00" }), p(2, { planned_at: "2027-03-15 14:20:00" }), p(3, { planned_at: "2027-03-19 09:05:00" }), p(4, { planned_at: "2027-03-15 10:00:00", canceled: 1 })];
eq(C.postpone(L.slice(0, 3), "2027-03-15", 2), { 1: "2027-03-17 09:17", 2: "2027-03-17 14:20", 3: "2027-03-23 09:05" }, "décalage en jours ouvrés, heure gardée");
const S = C.spread(L.slice(0, 3), "2027-03-26", 2); eq(Object.values(S).map((d) => d.slice(0, 10)), ["2027-03-26", "2027-03-26", "2027-03-30"], "deux par jour, jours ouvrés");
eq(C.closed([p(1, { planned_at: "2027-03-29 09:00:00" }), L[0]], now).map((x) => x.id), [1], "envoi un jour férié signalé");
const v = [{ prospect_id: 1, at: "2027-03-09 10:00:00", secs: 95, depth: 90, device: "o" }, { prospect_id: 1, at: "2027-03-10 08:00:00", secs: 40, depth: 60, device: "m" }], s = p(1, { sent_at: "2027-03-08 09:00:00" });
assert(C.heat(s, v, [], now).n >= 40, "maquette revue : intérêt"); eq(C.heat({ ...s, refused_at: now }, v, [], now).n, 0, "un refus n'est jamais à appeler"); eq(C.heat(p(1), v, [], now).n, 0); eq(C.hottest([s, p(2, { sent_at: s.sent_at })], v, [], now).map((x) => x.p.id), [1]);
const F = Array.from({ length: 30 }, (_, i) => p(i, { sent_at: "2027-03-01 09:00:00", stage: i < 3 ? "interesse" : "" })), f = C.forecast([...F, ...L], now);
assert(f.rest === 3 && f.rep[0] >= 3 && f.rep[1] <= 6, "projection bornée"); eq(C.forecast(L, now), null, "rien à projeter sans recul");
const z = C.slots("2027-03-26 12:00:00", [], 3); eq(z.length, 3); assert(z.every((d) => C.open(d.slice(0, 10)) && d > "2027-03-26"), "créneaux ouvrés à venir");
console.log("calculs : tous les tests passent");
