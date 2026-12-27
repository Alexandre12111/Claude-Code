"use strict";
/** Calculs purs : aucun accès à la page, vérifiables hors du navigateur. Dates à l'heure du site, « AAAA-MM-JJ HH:MM:SS ». */
const Logos = { init: () => Promise.resolve(), paint() {}, panel: () => "" }; // le socle commun attend ce nom ; ici, pas de logos de marques
const Calc = (() => {
  const T = (s) => s ? new Date(s.replace(" ", "T") + (s.length < 11 ? "T12:00:00" : "")).getTime() : null, DAY = 864e5;
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const shift = (day, n) => { const d = new Date(day.slice(0, 10) + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
  const days = (a, b) => Math.round((T(b.slice(0, 10)) - T(a.slice(0, 10))) / DAY);

  /** État d'un mail, du point de vue de l'envoi. */
  const STATES = { prevu: ["Prévu", ""], programme: ["Programmé", "b-info"], confirmer: ["À confirmer", "b-warn"], apublier: ["Maquette à publier", ""], aplanifier: ["Sans date", ""], annule: ["Annulé", ""], envoye: ["Envoyé", "b-accent"], relance: ["Relancé", "b-accent"], retard: ["Retardé", "b-warn"], rebond: ["Non délivré", "b-bad"], repondu: ["A répondu", "b-ok"], refus: ["Refus", "b-bad"], signe: ["Signé", "b-ok"] };
  const state = (p, now) => {
    if (!p.sent_at) return p.canceled ? "annule" : !p.online ? "apublier" : !p.planned_at ? "aplanifier" : T(now) - T(p.planned_at) > 2 * 36e5 ? "confirmer" : p.sched_at ? "programme" : "prevu";
    return p.bounce === "hard" ? "rebond" : p.refused_at ? "refus" : p.stage === "signe" ? "signe" : p.stage ? "repondu" : p.bounce === "soft" ? "retard" : p.follow_at ? "relance" : "envoye";
  };
  /** Mail encore à partir, programmé ou non. */
  const coming = (p, now) => ["prevu", "programme"].includes(state(p, now));
  const POS = ["interesse", "rdv", "devis", "signe"], replied = (p) => !!p.sent_at && p.bounce !== "hard" && (!!p.stage || !!p.refused_at), positive = (p) => POS.includes(p.stage), delivered = (p) => !!p.sent_at && p.bounce !== "hard";

  const totals = (l, seen = new Set()) => {
    const n = (f) => l.filter(f).length, sent = n((p) => p.sent_at), bad = n((p) => p.sent_at && p.bounce === "hard"), ok = sent - bad, rep = n(replied);
    return { all: l.length, planned: n((p) => !p.sent_at && !p.canceled), sent, bad, ok, late: n((p) => p.bounce === "soft"), rep, pos: n(positive), refus: n((p) => p.refused_at), rdv: n((p) => ["rdv", "devis", "signe"].includes(p.stage)), signe: n((p) => p.stage === "signe"), seen: n((p) => delivered(p) && seen.has(p.id)),
      amount: l.reduce((a, p) => a + (p.stage === "signe" ? p.amount_cents : 0), 0), open: l.reduce((a, p) => a + (["rdv", "devis"].includes(p.stage) ? p.amount_cents : 0), 0), rate: ok ? rep / ok : null, posRate: ok ? n(positive) / ok : null, badRate: sent ? bad / sent : null };
  };
  /** Entonnoir, avec la part de l'étape précédente. */
  const funnel = (l, seen, track) => { const t = totals(l, seen), s = [["Prospects", t.all], ["Envoyés", t.sent], ["Délivrés", t.ok], ...(track ? [["Maquette visitée", t.seen]] : []), ["Ont répondu", t.rep], ["Intéressés", t.pos], ["Rendez-vous", t.rdv], ["Signés", t.signe]]; return s.map(([name, v], i) => ({ name, v, of: i ? s[i - 1][1] : null })); };

  /** Fourchette à 95 % d'un taux (Wilson) : quelques réponses ne suffisent pas à comparer. */
  const range = (k, n) => { if (!n) return [0, 1]; const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), e = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [Math.max(0, (c - e) / d), Math.min(1, (c + e) / d)]; };
  /** Regroupe et mesure. key(p) rend un nom, ou null pour ignorer. */
  const FEW = "Moins de 5 mails chacun";
  const groups = (l, key, order) => {
    const g = new Map(); l.filter(delivered).forEach((p) => { const k = key(p); if (k === null || k === undefined || k === "") return; if (!g.has(k)) g.set(k, []); g.get(k).push(p); });
    if (!order) { const small = [...g].filter(([, x]) => x.length < 5); if (small.length > 1) { small.forEach(([k]) => g.delete(k)); g.set(FEW, small.flatMap(([, x]) => x)); } }
    const out = [...g].map(([name, x]) => { const rep = x.filter(replied).length; return { name, n: x.length, rep, pos: x.filter(positive).length, rate: rep / x.length, range: range(rep, x.length) }; });
    return out.sort(order ? (a, b) => order.indexOf(a.name) - order.indexOf(b.name) : (a, b) => (a.name === FEW) - (b.name === FEW) || b.rate - a.rate || b.n - a.n);
  };
  /** Un groupe se détache seulement si sa fourchette ne touche pas celle de tout le reste, avec au moins 15 mails. */
  const standouts = (gs) => { const N = gs.reduce((a, g) => a + g.n, 0), K = gs.reduce((a, g) => a + g.rep, 0); return gs.filter((g) => g.n >= 15 && N - g.n >= 15).map((g) => { const r = range(K - g.rep, N - g.n); return { ...g, up: g.range[0] > r[1], down: g.range[1] < r[0], rest: (K - g.rep) / (N - g.n) }; }).filter((g) => g.up || g.down); };

  const first = (msgs) => { const m = {}; msgs.forEach((x) => { if (x.kind === "reponse" && (!m[x.prospect_id] || x.at < m[x.prospect_id].at)) m[x.prospect_id] = x; }); return m; };
  const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  /** Heures entre l'envoi et la première réponse. */
  const delays = (l, msgs) => { const f = first(msgs); return l.filter((p) => p.sent_at && f[p.id] && f[p.id].at >= p.sent_at).map((p) => (T(f[p.id].at) - T(p.sent_at)) / 36e5); };

  /** Une barre par jour d'envoi, du premier au dernier. */
  const calendar = (l, now) => {
    const d = {}; l.forEach((p) => { const k = (p.sent_at || (p.canceled ? "" : p.planned_at) || "").slice(0, 10); if (!k) return; const s = state(p, now), x = d[k] = d[k] || { day: k, list: [], prevu: 0, ok: 0, rep: 0, bad: 0, wait: 0 }; x.list.push(p); x[s === "rebond" ? "bad" : replied(p) ? "rep" : p.sent_at ? "ok" : s === "confirmer" ? "wait" : "prevu"]++; });
    const k = Object.keys(d).sort(); if (!k.length) return []; const out = []; for (let x = k[0]; x <= k[k.length - 1] && out.length < 400; x = shift(x, 1)) { const w = new Date(x + "T12:00:00").getDay(); if (d[x] || (w && w < 6)) out.push(d[x] || { day: x, list: [], prevu: 0, ok: 0, rep: 0, bad: 0, wait: 0 }); } return out;
  };
  const monday = (day) => { const w = new Date(day.slice(0, 10) + "T12:00:00").getDay(); return shift(day, -((w + 6) % 7)); };
  /** Résultats par semaine d'envoi. */
  const weeks = (l) => { const g = {}; l.filter((p) => p.sent_at).forEach((p) => { const k = monday(p.sent_at); (g[k] = g[k] || []).push(p); }); return Object.keys(g).sort().map((k) => ({ week: k, ...totals(g[k]) })); };

  const slot = (p) => { if (!p.sent_at) return null; const h = +p.sent_at.slice(11, 13); return h < 10 ? "Avant 10 h" : h < 12 ? "De 10 h à 12 h" : h < 14 ? "De 12 h à 14 h" : h < 16 ? "De 14 h à 16 h" : "Après 16 h"; };
  const SLOTS = ["Avant 10 h", "De 10 h à 12 h", "De 12 h à 14 h", "De 14 h à 16 h", "Après 16 h"], WD = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"], weekday = (p) => p.sent_at ? WD[(new Date(p.sent_at.slice(0, 10) + "T12:00:00").getDay() + 6) % 7] : null;

  /** Maquettes sans réponse à retirer, et date à laquelle chacune arrive à échéance. */
  const removal = (l, now, keep) => l.filter((p) => p.sent_at && p.mockup && p.online && !p.gone_at && (p.refused_at || p.stage === "perdu" || !p.stage)).map((p) => ({ p, on: p.refused_at || p.stage === "perdu" ? now.slice(0, 10) : shift(p.sent_at, keep), why: p.refused_at ? "Refus : à retirer tout de suite" : p.stage === "perdu" ? "Sans suite" : p.bounce === "hard" ? "Mail non délivré" : `Sans réponse depuis ${keep} jours` })).filter((x) => x.on <= now.slice(0, 10)).sort((a, b) => a.on < b.on ? -1 : 1);
  // ------------------------------------------------------------ jours ouvrés
  /** Jours fériés en France métropolitaine. */
  const holidays = (y) => {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    const easter = `${y}-${String(Math.floor(n / 31)).padStart(2, "0")}-${String(n % 31 + 1).padStart(2, "0")}`; return new Set([...["01-01", "05-01", "05-08", "07-14", "08-15", "11-01", "11-11", "12-25"].map((x) => `${y}-${x}`), shift(easter, 1), shift(easter, 39), shift(easter, 50)]);
  };
  const HOL = {}, open = (day) => { const y = +day.slice(0, 4), w = new Date(day.slice(0, 10) + "T12:00:00").getDay(); return w > 0 && w < 6 && !(HOL[y] = HOL[y] || holidays(y)).has(day.slice(0, 10)); };
  const next = (day) => { let d = day.slice(0, 10); while (!open(d)) d = shift(d, 1); return d; };
  /** Avance de n jours ouvrés. */
  const plus = (day, n) => { let d = next(day); for (; n > 0; n--) d = next(shift(d, 1)); return d; };

  /** Tout décaler : chaque jour d'envoi garde son contenu et ses heures. Rend { id: nouvelle date }. */
  const postpone = (l, from, n) => { const map = {}, out = {}; let last = ""; [...new Set(l.filter((p) => p.planned_at && p.planned_at.slice(0, 10) >= from).map((p) => p.planned_at.slice(0, 10)))].sort().forEach((d) => { let t = plus(d, n); if (t <= last) t = plus(last, 1); map[d] = last = t; }); l.forEach((p) => { const d = p.planned_at && p.planned_at.slice(0, 10); if (map[d]) out[p.id] = `${map[d]} ${p.planned_at.slice(11, 16)}`; }); return out; };
  /** Répartir à nouveau : tant de mails par jour ouvré à partir d'une date, dans l'ordre actuel, à des heures irrégulières. */
  const spread = (l, from, per) => { const out = {}, A = 9 * 60 + 5, Z = 17 * 60 + 50; let day = next(from), k = 0; [...l].sort((a, b) => (a.planned_at || "9") < (b.planned_at || "9") ? -1 : 1).forEach((p) => { if (k >= per) { k = 0; day = plus(day, 1); } const w = (Z - A) / per, m = Math.round(A + w * k + (p.id * 37 % 100) / 100 * w * .8); out[p.id] = `${day} ${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; k++; }); return out; };
  /** Envois prévus un week end ou un jour férié. */
  const closed = (l, now) => l.filter((p) => coming(p, now) && !open(p.planned_at));

  // ------------------------------------------------------------ priorités
  /** Chaleur d'un prospect sur 100, avec les raisons. Ne compte que des faits : visites réelles de la maquette et réponses. */
  const heat = (p, visits, msgs, now) => {
    const why = []; let n = 0; if (!p.sent_at || p.refused_at || p.bounce === "hard" || ["signe", "perdu"].includes(p.stage)) return { n: 0, why };
    const v = visits.filter((x) => x.prospect_id === p.id), best = Math.max(0, ...v.map((x) => x.secs)), deep = Math.max(0, ...v.map((x) => x.depth)), last = v.reduce((a, x) => x.at > a ? x.at : a, ""), c = msgs.filter((m) => m.prospect_id === p.id && m.kind === "reponse").sort((a, b) => a.at < b.at ? 1 : -1)[0];
    if (c && c.class === "interesse") { n += 60; why.push("Intéressé"); } else if (c && c.class === "question") { n += 45; why.push("A posé une question"); } else if (c && c.class !== "refus") { n += 25; why.push("A répondu"); }
    if (v.length) { n += 20; if (v.length > 1) { n += Math.min(20, 10 * (v.length - 1)); why.push(`${v.length} visites de la maquette`); } if (best >= 45) { n += best >= 120 ? 20 : 12; why.push(best >= 60 ? `${Math.round(best / 60)} min sur la page` : `${best} s sur la page`); } if (deep >= 75) { n += 8; why.push("Page lue presque en entier"); } if (days(last, now) <= 2) { n += 12; why.push(days(last, now) ? "Vu ces derniers jours" : "Vu aujourd'hui"); } if (!why.length) why.push("A ouvert la maquette"); }
    return { n: Math.min(100, n), why };
  };
  const hottest = (l, visits, msgs, now) => l.map((p) => ({ p, ...heat(p, visits, msgs, now) })).filter((x) => x.n >= 40).sort((a, b) => b.n - a.n);
  /** Prochains créneaux à proposer : jours ouvrés, sans rendez-vous déjà pris à moins d'une heure. */
  const slots = (now, busy, n = 3) => { const out = []; let d = plus(now, 1); for (let k = 0; out.length < n && k < 40; k++) { for (const h of k % 2 ? ["14:30", "10:00"] : ["10:00", "14:30"]) { const s = `${d} ${h}`; if (out.length < n && !out.some((x) => x.slice(0, 10) === d) && busy.every((b) => Math.abs(T(b) - T(s + ":00")) >= 36e5)) out.push(s); } d = plus(d, 1); } return out; };
  /** Résultat probable quand toute la campagne sera partie : fourchette à 95 %, seulement avec assez de mails. */
  const forecast = (l, now) => { const t = totals(l), rest = l.filter((p) => coming(p, now) || state(p, now) === "apublier").length; if (t.ok < 20 || !rest) return null; const k = range(t.rep, t.ok), q = range(t.pos, t.ok), live = 1 - (t.badRate || 0); return { rest, rep: k.map((x) => t.rep + Math.round(x * rest * live)), pos: q.map((x) => t.pos + Math.round(x * rest * live)) }; };

  /** Jours où la charge dépasse la limite choisie. */
  const over = (cal, cap) => cal.filter((d) => d.list.length > cap);
  return { T, DAY, iso, shift, days, STATES, state, coming, holidays, open, next, plus, postpone, spread, closed, heat, hottest, slots, forecast, replied, positive, delivered, totals, funnel, range, groups, standouts, first, median, delays, calendar, monday, weeks, slot, SLOTS, WD, weekday, removal, over };
})();
if (typeof module !== "undefined") module.exports = Calc;
