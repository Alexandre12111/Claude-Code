/* Écrans d'analyse : diversification, frais, dividendes, répartition cible, et film de l'année. Les calculs sont dans analyse.js et calc.js. */
"use strict";
const Vues = (() => {
  const TABS = { diversification: "Diversification", frais: "Frais", dividendes: "Dividendes", cible: "Répartition cible" };
  const p2 = (v) => nf(2, 0).format(v) + NB + "%", level = (v) => v >= 80 ? "Très bonne" : v >= 60 ? "Bonne" : v >= 40 ? "Moyenne" : "Faible", tone = (v) => v >= 60 ? "--ok" : v >= 40 ? "--warn" : "--bad";
  const src = () => `Repères de ${mName(D.refs_date).toLowerCase()}, livrés avec l'application : composition des indices (MSCI, State Street, justETF), frais annoncés par les fonds, dividendes versés en 2026. Ils sont renouvelés à chaque mise à jour de l'extension. Quantités et cours : les vôtres.`;
  const fix = (id, t = "Corriger") => `<button class="sm" data-act="ref" data-id="${id}">${t}</button>`;
  const dial = (v) => { const C = 2 * Math.PI * 52; return `<svg class="dial" viewBox="0 0 128 128" role="img" aria-label="Note ${v} sur 100"><circle cx="64" cy="64" r="52"/><circle class="on" cx="64" cy="64" r="52" style="stroke:var(${tone(v)})" stroke-dasharray="${(v / 100 * C).toFixed(1)} ${C.toFixed(1)}"/><text x="64" y="70">${v}</text><text class="s" x="64" y="90">sur 100</text></svg>`; };

  // ------------------------------------------------------------ diversification
  function partText(p) {
    const near = p.gap <= .25 ? "proche du marché mondial" : p.gap <= .5 ? "un peu éloigné du marché mondial" : "loin du marché mondial";
    if (p.key === "ligne") return ["Poids d'une seule entreprise", p.asset ? `${esc(p.asset.name)} pèse ${pct(p.part, 0)} de vos actions et fonds` : "Aucune action en direct, seulement des fonds"];
    if (p.key === "pays") return ["Pays", `${p.top ? `${esc(D.countries[p.top.key])} en tête, ${pct(p.top.part, 0)}` : "Pays très variés"} : ${near}`];
    if (p.key === "secteurs") return ["Secteurs", `${p.top ? `${esc(D.sectors[p.top.key])} en tête, ${pct(p.top.part, 0)}` : "Secteurs variés"} : ${near}`];
    return ["Familles de placements", `${grp(p.group)} : ${pct(p.part, 0)} de tout ce que vous suivez ici`];
  }
  const TIP = { ligne: "Un fonds large diluerait le poids de cette entreprise.", pays: "Un fonds monde complète des actions d'un seul pays.", secteurs: "Un fonds large rééquilibre des secteurs trop présents.", familles: "Une autre famille amortirait une baisse de celle ci." };
  function diversification() {
    const s = Analyse.score(D), C = Analyse.spread(D, "countries"), S = Analyse.spread(D, "sectors"); if (!C.total) return `<div class="panel empty">${ic("globe")}<b>Ajoutez d'abord une action ou un fonds</b><span>Les pays et les secteurs se calculent à partir de vos lignes de bourse.</span></div>`;
    const list = (X, names) => { const l = X.rows.filter((r) => r.key !== "xx").slice(0, 9), rest = X.rows.filter((r) => !l.includes(r)); return rank([...l.map((r) => ({ name: names[r.key] || r.key, v: r.value, sub: pct(r.part, 0) })), ...(rest.length ? [{ name: names.xx, v: Calc.sum(rest, (r) => r.value), sub: pct(Calc.sum(rest, (r) => r.part), 0), color: "--neutral" }] : []), ...(X.na ? [{ name: "À préciser", v: X.na, sub: pct(X.na / X.total, 0), color: "--neutral" }] : [])]); };
    const miss = [...new Map(Calc.summary(D).open.filter((l) => ["action", "etf", "fonds"].includes(l.asset.class)).map((l) => [l.asset.id, l.asset])).values()].filter((a) => { const r = Analyse.refOf(D, a.id); return !Object.keys(r.countries).length || !Object.keys(r.sectors).length; });
    return `<section class="hero-panel score"><div>${dial(s.value)}</div><div class="score-t"><div class="hero-label">Votre diversification</div><h2>${level(s.value)}</h2><p>${s.weak && s.weak.pts < 20 ? `Le point à renforcer : ${partText(s.weak)[0].toLowerCase()}. ${TIP[s.weak.key]}` : "Vos placements sont bien répartis, rien ne dépasse nettement."}${Math.min(C.known, S.known) < .9 ? ` Note calculée sur les ${pct(Math.min(C.known, S.known), 0)} dont les pays et secteurs sont connus.` : ""}</p></div>
      <ul class="crit">${s.parts.map((p) => { const [t, x] = partText(p); return `<li><div><b>${t}</b><small>${x}</small></div><span class="num">${Math.round(p.pts)}<small> / 25</small></span><div class="track"><div style="width:${p.pts * 4}%;background:var(${tone(p.pts * 4)})"></div></div></li>`; }).join("")}</ul></section>
      <div class="split">${panel("Par pays", list(C, D.countries))}${panel("Par secteur", list(S, D.sectors))}</div>
      ${miss.length ? `<div class="panel check-list"><ul class="issues">${miss.map((a) => `<li>${avA(a)}<span><b>${esc(a.name)}</b><div class="small muted">Pays ou secteurs inconnus</div></span>${fix(a.id, "Préciser")}</li>`).join("")}</ul></div>` : ""}
      <details class="panel panel-pad"><summary>Comment la note est calculée</summary><p>Quatre critères de 25 points. Le poids de votre plus grosse action (tous les points sous 5 %, aucun au delà de 40 %). La ressemblance de vos pays, puis de vos secteurs, avec le marché mondial (indice MSCI World). Et le poids de votre plus grande famille de placements (tous les points sous 60 %). C'est un repère pour comparer, pas un conseil : une note plus basse peut être un choix assumé.</p></details>
      <p class="hint">Vos fonds sont regardés en transparence : un fonds monde compte pour chacun des pays qu'il contient. ${src()}</p>`;
  }

  // ------------------------------------------------------------ frais
  function frais() {
    const f = Analyse.fees(D), rows = f.lines.filter((l) => l.fund || l.acc || !l.known); if (!f.lines.length) return `<div class="panel empty">${ic("scan")}<b>Ajoutez d'abord une action ou un fonds</b><span>Le scanner de frais regarde vos fonds et vos comptes.</span></div>`;
    const alts = f.lines.filter((l) => l.alt && l.alt.save > 50).sort((a, b) => b.alt.save - a.alt.save);
    return `${hero({ label: "Vos placements en bourse coûtent, par an", value: f.cost, sub: `<span>${f.cost ? `soit ${p2(f.avg)} de ${eur0(f.value)}. Ces frais sont pris dans le cours des fonds, vous ne les voyez jamais passer.` : "Aucun frais annuel connu sur vos lignes."}</span>` })}
      <div class="cards">${card("Coût sur 10 ans", eur0(f.in10), "Frais et gains manqués sur ces frais")}${card("Coût sur 20 ans", eur0(f.in20), `Avec ${eur0(f.monthly)} versés par mois`)}${card("Coût sur 30 ans", eur0(f.in30), `À ${p2(f.rate)} de rendement par an`)}${card("Frais de courtage, 12 mois", eur(f.trades), "Ceux de vos ordres, déjà payés")}</div>
      ${alts.length ? `<div class="alert info">${ic("info")}<span>${alts.slice(0, 2).map((l) => `<b>${esc(l.asset.name)}</b> prend ${p2(l.fee)} par an. ${esc(l.alt.name)} (${esc(l.alt.ticker)}) suit le même indice pour ${p2(l.alt.fee)}, soit ${eur(l.alt.save)} de moins par an sur votre ligne actuelle.`).join(" ")}${f.save20 > 100 ? ` Sur 20 ans, l'écart ferait environ ${eur0(f.save20)}.` : ""} À comparer avec les frais de courtage. Dans un PEA, vendre pour racheter n'est pas imposé tant que l'argent reste dans le plan.</span></div>` : ""}
      <h2>Ligne par ligne</h2>${rows.length ? table([["Support"], ["Frais du fonds", "right"], ["Frais du compte", "right hide-sm"], ["Par an", "right"]], rows.map((l) => `<tr class="click" tabindex="0" data-act="ref" data-id="${l.asset.id}"><td class="name m"><div class="who">${avA(l.asset)}<div>${esc(l.asset.name)}<div class="small muted">${esc(l.account ? l.account.name : "")}</div></div></div></td><td class="num">${l.fund ? l.fee === null ? `<span class="muted">à indiquer</span>` : p2(l.fee) : "aucun"}</td><td class="num hide-sm">${l.acc === null ? `<span class="muted">à indiquer</span>` : l.acc ? p2(l.acc) : "aucun"}</td><td class="num"><b>${l.known || l.cost ? eur(l.cost) : NA}</b></td></tr>`), `<tr><td class="m">Total</td><td></td><td class="hide-sm"></td><td class="num">${eur(f.cost)}</td></tr>`) : `<p class="muted">Vous ne détenez que des actions en direct, dans des comptes sans frais annuels : rien à payer chaque année.</p>`}
      ${f.unknown.length ? `<p class="hint">Les lignes « à indiquer » comptent pour zéro : touchez les pour donner leurs frais, ils figurent dans le document d'informations clés du fonds.</p>` : ""}
      <p class="hint">Les frais annuels d'un compte (souvent ceux d'une assurance vie ou d'un PER) se règlent dans sa fiche : <a href="#/reglages">Réglages, Mes comptes</a>. Les coûts à long terme reprennent les hypothèses de la <a href="#/projection">Projection</a>. ${src()}</p>`;
  }

  // ------------------------------------------------------------ dividendes
  function dividendes() {
    const a = Analyse.dividendsAhead(D), past = Calc.dividends(D), ago = Object.fromEntries(Object.values(Calc.monthly(D)).map((r) => [r.month, r.dividends])), HOW = { repere: "comme en 2026", saisi: "montant que vous avez saisi", passe: "comme l'an dernier" };
    const bars = a.months.map((m) => ({ l: mShort(m.month), ghost: ago[Calc.shift(m.month, -12)] || 0, parts: m.v ? [["--bar", m.v]] : [], tip: `<b>${mName(m.month)}</b>${m.items.map((i) => tipRow("", i.asset.name, eur(i.v))).join("") || "Rien d'attendu"}${m.items.length > 1 ? tipRow("--bar", "Total", eur(m.v)) : ""}${ago[Calc.shift(m.month, -12)] ? tipRow("--bar-prev", "Reçu un an avant", eur(ago[Calc.shift(m.month, -12)])) : ""}` }));
    const full = a.months.filter((m) => m.v);
    return `${hero({ label: "Dividendes estimés sur 12 mois", value: a.total, sub: `<span>${a.total ? `soit ${eur0(a.total / 12)} par mois en moyenne, ${pct(a.yield)} de vos actions et fonds, avant impôt` : "Aucun dividende attendu sur vos lignes actuelles."}</span>`, chart: a.total ? chart("dv", { label: "Dividendes estimés pour les douze prochains mois", wide: 34, lead: true, stack: bars }) : "", foot: a.total ? legend([["--bar", "Estimé"], ["--bar-prev", "Reçu un an avant", "sq"]]) : "" })}
      <div class="cards">${a.next ? card("Prochain versement", eur(a.next.v), `${mName(a.next.month)}, ${a.next.items.length > 1 ? plural(a.next.items.length, "société") : esc(a.next.items[0].asset.name)}`) : ""}${card("Reçus sur 12 mois", eur(past.last12), past.last12 ? `${pct(past.yield)} de la valeur actuelle` : "Notez les pour affiner l'estimation")}${full.length ? card("Mois le plus généreux", mName([...full].sort((x, y) => y.v - x.v)[0].month, { month: "long" }), eur([...full].sort((x, y) => y.v - x.v)[0].v)) : ""}</div>
      ${full.length ? `<h2>Mois par mois</h2><div class="panel months">${full.map((m) => `<section><header><b>${mName(m.month)}</b><span class="num">${eur(m.v)}</span></header><ul class="rows">${m.items.map((i) => `<li data-act="ref" data-id="${i.asset.id}">${avA(i.asset)}<span class="name">${esc(i.asset.name)}<small>${HOW[i.how]}</small></span><span class="num">${eur(i.v)}</span></li>`).join("")}</ul></section>`).join("")}</div>` : ""}
      ${a.unknown.length ? `<h2>Sans information</h2><div class="panel check-list"><ul class="issues">${a.unknown.map((x) => `<li>${avA(x)}<span><b>${esc(x.name)}</b><div class="small muted">Dividende inconnu, compté pour zéro</div></span>${fix(x.id, "Indiquer")}</li>`).join("")}</ul></div>` : ""}
      ${a.none.length ? `<p class="muted">Sans dividende attendu : ${a.none.map((x) => esc(x.name)).join(", ")}. La plupart des fonds proposés dans un PEA réinvestissent les dividendes tout seuls.</p>` : ""}
      <p class="hint">Estimation : les mêmes montants par action que cette année, aux mêmes mois, pour les quantités que vous détenez aujourd'hui. Une société peut augmenter, réduire ou supprimer son dividende. Touchez une ligne pour la corriger. ${src()}</p>`;
  }

  // ------------------------------------------------------------ répartition cible
  let EDIT = null, AMOUNT = null;
  const nameOf = (by, k) => by === "asset" ? (D.as[+k] || {}).name || "Ligne supprimée" : grp(k), colOf = (by, k) => by === "asset" ? D.as[+k] ? gcol(Calc.groupOf(D.as[+k])) : "--neutral" : gcol(k);
  function cibleForm() {
    const by = EDIT.by, cur = Analyse.current(D, by), T = D.settings.target || {}, goals = T.by === by && T.goals ? T.goals : Analyse.round100(cur), tot = Calc.sum(cur, (c) => c.v), keys = [...new Set([...(by === "group" ? Calc.INVEST : []), ...cur.map((c) => c.key), ...Object.keys(goals)])].filter((k) => by === "group" || D.as[+k]);
    return `<div class="panel panel-pad"><h2 class="flat">Quelle répartition visez vous ?</h2><p class="muted">Partez de votre répartition actuelle et ajustez. L'application vous dira ensuite où placer chaque versement pour vous en rapprocher, sans rien vendre.</p>
      <div class="seg"><button type="button" class="btn sm" data-act="tby" data-v="group" ${by === "group" ? 'aria-current="true"' : ""}>Par famille</button><button type="button" class="btn sm" data-act="tby" data-v="asset" ${by === "asset" ? 'aria-current="true"' : ""}>Par ligne</button></div>
      <form id="tarf" data-by="${by}"><ul class="goals">${keys.map((k) => { const c = cur.find((x) => x.key === k); return `<li><i class="dotg" style="background:var(${colOf(by, k)})"></i><label for="g-${k}"><b>${esc(nameOf(by, k))}</b><small>Aujourd'hui ${pct(c && tot ? c.v / tot : 0, 0)}</small></label><span class="pc"><input id="g-${k}" name="${k}" inputmode="decimal" value="${goals[k] ? fr(goals[k]) : ""}" placeholder="0"><span>%</span></span></li>`; }).join("")}</ul>
      <p id="tar-sum" class="tar-sum" role="status"></p><div class="actions">${T.goals ? `<button type="button" class="danger" data-act="tdel">Retirer la cible</button><button type="button" data-act="tedit" data-v="">Annuler</button>` : ""}<button class="primary">Enregistrer</button></div></form></div>`;
  }
  function sumGoals() {
    const f = $("#tarf"), o = $("#tar-sum"); if (!f) return; const v = [...f.querySelectorAll("input")].map((i) => +raw(i.value) || 0), t = Math.round(Calc.sum(v) * 100) / 100, ok = Math.abs(t - 100) < .05;
    o.innerHTML = ok ? `${ic("check")}100 % répartis` : t < 100 ? `Encore ${p2(100 - t)} à répartir` : `${p2(t - 100)} de trop`; o.classList.toggle("ok", ok); f.querySelector("button.primary").disabled = !ok;
  }
  function plan() {
    const T = Analyse.target(D, AMOUNT); if (!T) return "";
    return `<ul class="plan">${T.rows.map((r) => `<li><i class="dotg" style="background:var(${colOf(T.by, r.key)})"></i><div class="who-t"><b>${esc(nameOf(T.by, r.key))}</b><small>${pct(r.part, 1)} aujourd'hui, ${pct(r.goal, 0)} visés${Math.abs(r.gap) >= .02 ? `, ${r.gap > 0 ? "trop présent" : "en retard"}` : ""}</small></div><div class="put">${r.put > 0 ? `<b>${eur0(r.put)}</b>${r.shares ? `<small>${r.shares < 1 ? `${qtyf(+r.shares.toFixed(2))} part` : `environ ${plural(Math.round(r.shares), "part")}`}</small>` : ""}` : `<span class="muted">rien</span>`}</div>
      <div class="track two"><div style="width:${Math.min(100, r.part * 100)}%;background:var(${colOf(T.by, r.key)})"></div><i style="left:${Math.min(100, r.goal * 100)}%"></i></div></li>`).join("")}</ul>
      <p class="muted">Après ce versement, l'écart avec votre cible passerait de ${pct(T.off)} à ${pct(T.offAfter)}.${T.outside > 100 ? ` ${eur0(T.outside)} de placements ne font pas partie de la cible.` : ""}</p>`;
  }
  function cible() {
    if (empty() || !Calc.summary(D).open.length) return `<div class="panel empty">${ic("target")}<b>Ajoutez d'abord vos placements</b><span>La cible se compare à ce que vous détenez.</span></div>`;
    if (EDIT || !((D.settings.target || {}).goals && Object.keys(D.settings.target.goals).length)) { EDIT = EDIT || { by: "group" }; return cibleForm(); }
    if (AMOUNT === null) AMOUNT = Analyse.nextAmount(D);
    return `<div class="panel panel-pad"><div class="tar-head"><div><h2 class="flat">Où placer mon prochain versement ?</h2><p class="muted">Pour revenir vers votre cible sans rien vendre.</p></div><button class="sm" data-act="tedit" data-v="${D.settings.target.by}">Modifier la cible</button></div>
      <div class="field amount"><label for="tamt">Montant à placer</label><div class="pc big"><input id="tamt" inputmode="decimal" value="${fr(AMOUNT / 100)}"><span>€</span></div></div><div id="tplan">${plan()}</div></div>
      <p class="hint">Le trait marque votre cible, la barre votre répartition actuelle. Un calcul de répartition, pas un conseil en investissement.</p>`;
  }

  // ------------------------------------------------------------ fiche des repères d'un support
  const MONTHS = ["Janv", "Févr", "Mars", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"];
  function refForm(id) {
    const a = D.as[id], r = Analyse.refOf(D, id), u = r.auto || {}, mine = r.mine || [], fund = ["etf", "fonds"].includes(a.class), d = mine.includes("divs") ? r.divs : null, tot = (o) => o ? Object.values(o).reduce((x, y) => x + +y, 0) : null, auto = tot(u.divs);
    const pick = (k, l, list, cur, au) => field("r-" + k, l, `<select id="r-${k}" name="${k}"><option value="">${au ? `Automatique : ${esc(list[au])}` : Object.keys(k === "country" ? r.countries : r.sectors).length && !mine.includes(k) ? "Automatique : répartition du fonds" : "À préciser"}</option>${Object.entries(list).filter((x) => x[0] !== "xx").map(([c, n]) => `<option value="${c}" ${mine.includes(k) && cur === c ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>`);
    openModal(`<h2>${esc(a.name)}</h2><p class="muted">Laissez vide pour garder le repère automatique${r.label ? `, ici l'indice ${esc(r.label)}` : ""}.</p><form id="reff" data-id="${id}">
      <div class="grid3">${fund ? field("r-f", "Frais annuels (%)", inp("r-f", "fee", mine.includes("fee") ? fr(r.fee) : "", u.fee !== null && u.fee !== undefined ? `${fr(u.fee)} (automatique)` : "0,20")) : ""}${pick("country", "Pays", D.countries, Object.keys(r.countries)[0], u.country)}${pick("sector", "Secteur", D.sectors, Object.keys(r.sectors)[0], u.sector)}</div>
      ${field("r-d", `Dividende par action sur un an (${esc(a.currency)})`, inp("r-d", "div", d ? fr(+tot(d).toFixed(4)) : "", auto !== null ? `${fr(+auto.toFixed(4))} (automatique)` : "0,00"), "0 si la société n'en verse pas")}
      <fieldset><legend>Mois de versement</legend><div class="ticks months12">${MONTHS.map((m, i) => `<label class="check"><input type="checkbox" name="mo" value="${i + 1}" ${(d || u.divs || {})[i + 1] ? "checked" : ""}> ${m}</label>`).join("")}</div></fieldset>${buttons("")}</form>`);
  }

  // ------------------------------------------------------------ accueil et film
  /** Quatre raccourcis sur l'accueil. */
  function tiles() {
    const s = Analyse.score(D); if (s.value === null || !Analyse.spread(D, "countries").total) return ""; const f = Analyse.fees(D), a = Analyse.dividendsAhead(D), T = Analyse.target(D, Analyse.nextAmount(D)), first = T && [...T.rows].sort((x, y) => y.put - x.put)[0];
    const t = (v, icon, l, val, sub) => `<a class="card link" href="#/analyse?v=${v}"><div class="label">${ic(icon)}${l}</div><div class="value">${val}</div><div class="sub">${sub}</div></a>`;
    return `<h2>Analyse</h2><div class="cards">${t("diversification", "globe", "Diversification", `${s.value}<span class="muted"> / 100</span>`, level(s.value))}${t("frais", "scan", "Frais par an", eur0(f.cost), `${eur0(f.in20)} sur 20 ans`)}${t("dividendes", "coin", "Dividendes estimés", eur0(a.total), a.next ? `Prochain : ${mName(a.next.month, { month: "long" }).toLowerCase()}` : "Sur 12 mois")}${t("cible", "target", "Répartition cible", T ? pct(T.off, 0) : "À définir", T ? `d'écart. Priorité : ${esc(nameOf(T.by, first.key))}` : "Où placer le prochain versement")}</div>`;
  }
  /** Pages du film de l'année y. */
  function film(y) {
    const H = Calc.history(D), Y = Calc.year(D, y), l = H.filter((h) => h.month.startsWith(String(y))); if (!l.length) return null;
    const before = H.filter((h) => h.month < `${y}-01`).pop(), end = l[l.length - 1], gainY = end.value - (before ? before.value : 0) - Calc.sum(l, (h) => h.flow), R = Calc.perf(D).rows.filter((r) => r.active && r.month.startsWith(String(y))), best = [...R].sort((a, b) => b.r - a.r)[0], partial = D.today < `${y}-12-31`, bigv = (v) => `<p class="film-big">${big(v)}</p>`, M = Y.rows.map((r) => [mName(r.month, { month: "narrow" }).toUpperCase(), r.total]), top = [...Y.rows].sort((a, b) => b.total - a.total)[0];
    const s = Calc.summary(D), stars = [...s.open].filter((x) => x.pct !== null && x.asset.mode === "cote" && x.real && x.gain > 0).sort((a, b) => b.gain - a.gain).slice(0, 4), sc = Analyse.score(D), fams = ALL.filter((g) => Y[g] > 0).map((g) => [grp(g), Y[g], eur0(Y[g])]).sort((a, b) => b[1] - a[1]), grown = l.filter((h) => h.month >= `${y}-02`);
    return [{ over: "Aurea Investissements", title: `Votre année ${y} en images`, html: `<p>Ce que vous avez mis de côté, ce que ça a rapporté, et ce qui a compté.${partial ? " Les chiffres sont arrêtés à aujourd'hui." : ""}</p>`, tint: "--gold" },
      Y.total > 0 ? { over: "Ce que vous avez investi", title: `En ${y}, vous avez mis de côté`, html: `${bigv(Y.total)}${Socle.bars(M)}<p>${Y.avg ? `${eur0(Y.avg)} par mois en moyenne` : ""}${top.total > 0 ? `, avec un record en ${mName(top.month, { month: "long" }).toLowerCase()}` : ""}.</p>`, tint: "--g-bourse" } : null,
      fams.length > 1 ? { over: "Où est allé votre argent", title: "Répartition de vos versements", html: Socle.top(fams), tint: "--g-crypto" } : null,
      { over: "Ce que ça a rapporté", title: gainY >= 0 ? "Vos placements ont gagné" : "Vos placements ont reculé de", html: `${bigv(Math.abs(gainY))}<p>${l.length < 12 && !before ? `Sur les ${plural(l.length, "mois", "mois")} suivis dans l'application, vos versements mis à part.` : "Sur l'année, vos versements mis à part."}</p>`, tint: gainY >= 0 ? "--g-epargne" : "--g-proche" },
      best && R.length > 2 && best.r > 0 ? { over: "Votre meilleur mois", title: mName(best.month, { month: "long" }), html: `<p class="film-big">${spct(best.r)}</p><p>${plural(R.filter((r) => r.r > 0).length, "mois", "mois")} sur ${R.length} se ${R.filter((r) => r.r > 0).length > 1 ? "sont terminés" : "est terminé"} en hausse.</p>`, tint: "--g-epargne" } : null,
      stars.length ? { over: "Vos lignes vedettes", title: `${esc(stars[0].asset.name)} mène la danse`, html: `${Socle.top(stars.map((x) => [x.asset.name, x.gain, `${seur(x.gain, 0)}`]))}<p>Gain depuis l'achat, pour les lignes que vous détenez encore.</p>`, tint: "--g-immobilier" } : null,
      Y.dividends > 0 ? { over: "Dividendes et intérêts", title: "De l'argent reçu sans rien vendre", html: `${bigv(Y.dividends)}<p>Reçus en ${y}.</p>`, tint: "--g-crypto" } : null,
      { over: "Pour finir", title: `Vous terminez à ${eur0(end.value)}`, html: `<p>${Y.capital > 0 ? `Et votre dette a baissé de ${eur0(Y.capital)}. ` : ""}${sc.value !== null ? `Diversification : ${sc.value} sur 100. ` : ""}Belle année ${y + 1} !</p>`, tint: "--g-banque" }].filter(Boolean);
  }

  const VIEWS = { diversification, frais, dividendes, cible };
  return {
    tiles, film, sumGoals,
    view: (q) => { const v = VIEWS[q.v] ? q.v : "diversification"; if (v !== "cible") EDIT = null; if (v === "cible") setTimeout(sumGoals); return ["Analyse", `<div class="toolbar">${seg(Object.entries(TABS), v, (k) => `#/analyse?v=${k}`)}</div>${VIEWS[v]()}`, refreshBtn()]; },
    acts: {
      ref: (d) => refForm(+d.id), tby: (d) => { EDIT = { by: d.v }; render(); }, tedit: (d) => { EDIT = d.v ? { by: d.v } : null; render(); },
      tdel: () => { if (confirm("Retirer votre répartition cible ?")) { EDIT = null; act(() => api("/settings", { method: "PUT", body: { target: { goals: {} } } }), "Cible retirée"); } },
    },
    subs: {
      reff: (f, v) => act(() => api("/settings", { method: "PUT", body: { ref: { id: +f.dataset.id, fee: raw(v.fee || "") === "" ? "" : numb(v.fee, "Frais annuels"), country: v.country, sector: v.sector, div: raw(v.div) === "" ? "" : numb(v.div, "Dividende"), months: new FormData(f).getAll("mo").map(Number) } } }), "Repères enregistrés"),
      tarf: (f, v) => { const goals = Object.fromEntries(Object.entries(v).filter((x) => raw(x[1]) !== "" && +raw(x[1]) > 0).map(([k, x]) => [k, numb(x, "Répartition")])), keep = EDIT; EDIT = null; return act(() => api("/settings", { method: "PUT", body: { target: { by: f.dataset.by, goals } } }), "Répartition cible enregistrée").then((r) => { if (!r) EDIT = keep; }); },
    },
    input: (t) => { if (t.closest("#tarf")) sumGoals(); else if (t.id === "tamt") { let n = 0; try { n = cents(t.value, "Montant"); } catch (e) { return; } if (n >= 0 && n <= 1e11) { AMOUNT = n; $("#tplan").innerHTML = plan(); } } },
  };
})();
