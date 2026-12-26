/* Coûts récurrents : ce que l'entreprise paie régulièrement, pointé par vous en deux familles, nécessaires et abonnements.
   Le pointage ne change ni les opérations ni les écritures : il sert seulement à compter. */
"use strict";
const Couts = (() => {
  const RHYTHM = { mois: ["par mois", "Chaque mois", 12], trimestre: ["par trimestre", "Chaque trimestre", 4], an: ["par an", "Une fois par an", 1] };
  const TYPE = { necessaire: ["Coûts nécessaires", "Coût nécessaire", "--g-crypto", "Sans eux, la société ne peut pas fonctionner\u00a0: domiciliation, banque, assurance…"], abonnement: ["Abonnements", "Abonnement", "--g-immobilier", "Vos outils et services, que vous pourriez arrêter\u00a0: Claude, YouTube Music…"], ignore: ["Non comptés", "Ne pas compter", "--neutral", ""] };
  let B = null, NEW = [];
  const inDays = (n) => n < -1 ? `attendu depuis ${-n} jours` : n <= 0 ? "attendu maintenant" : n === 1 ? "demain" : `dans ${n} jours`;
  const day = (a) => Math.round((new Date(a) - new Date(B.today)) / 864e5), find = (key) => B.items.find((x) => x.key === key), many = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`, month = (x) => x.yearly_cents / 12;
  const logo = (x) => UI.mono(x.supplier === x.name || Logos.find(x.name) ? x.name : x.supplier, UI.hue(x.name));

  // ------------------------------------------------------------ enregistrer, avec Annuler
  const back = (x) => x.free ? { free: true, type: x.type, name: x.name, cents: x.amount_cents, vat: x.vat_cents, rhythm: x.rhythm, start: x.since, end: x.end || "" } : { tx: x.tx, type: x.type, name: x.name === x.supplier ? "" : x.name, rhythm: x.rhythm, variable: x.variable };
  /** items : demandes envoyées ; undo : ce qui remet l'état d'avant, à partir des numéros reçus. */
  async function send(items, msg, undo) {
    let r; try { r = await post("/api/subscriptions", { items }); } catch (e) { toast(e.message, true); throw e; }
    B = r; const y = scrollY; paint(); scrollTo(0, y); if (undo) Socle.undoable(msg, () => post("/api/subscriptions", { items: undo(r.ids) }).then((b) => { B = b; if (location.hash.startsWith("#/couts")) paint(); else refreshView(); })); else toast(msg);
  }
  const point = (l, msg) => send(l.map((x) => ({ tx: x.tx, type: x.to, rhythm: x.rhythm })), msg, (ids) => ids.map((pid) => ({ pid, remove: 1 })));
  const change = (x, d, msg) => { const b = back(x); return send([{ pid: x.pid, ...d }], msg, () => [{ pid: x.pid, ...b }]); };
  const remove = (x) => { const b = back(x); return send([{ pid: x.pid, remove: 1 }], x.free ? "Coût supprimé" : "Pointage retiré", () => [b]); };

  // ------------------------------------------------------------ page
  const info = (x) => [RHYTHM[x.rhythm][1], !x.active ? `arrêté${x.last ? `, dernier paiement le ${d(x.last)}` : ""}` : x.next ? inDays(day(x.next)) : ""].filter(Boolean).join(" · ");
  const row = (x) => `<li class="abo" tabindex="0" role="button" data-c="${esc(x.key)}">${logo(x)}<div class="who-t"><b>${esc(x.name)}</b><small>${info(x)}</small></div>${x.active && x.rise ? `<span class="badge b-warn">+${Math.round(x.rise.pct * 100)} %</span>` : ""}<div class="abo-v"><b class="amt">${x.variable ? "≈ " : ""}${eur(x.active ? month(x) : x.amount_cents)}</b><small class="amt">${!x.active ? `${eur0(x.paid_cents)} sur 12 mois` : x.rhythm === "mois" ? `${eur0(x.yearly_cents)} par an` : `${eur(x.amount_cents)} ${RHYTHM[x.rhythm][0]}`}</small></div></li>`;
  const todo = (x) => { const o = x.suggest === "abonnement" ? ["abonnement", "necessaire"] : ["necessaire", "abonnement"]; return `<li class="cp">${logo(x)}<div class="who-t"><b>${esc(x.name)}</b><small><span class="amt">${eur(x.amount_cents)}</span> ${RHYTHM[x.rhythm][0]}${x.count > 1 ? `, ${x.count} paiements` : ""}</small></div><div class="cp-b">${o.map((t, i) => `<button class="sm ${i ? "" : "primary"}" data-p="${t}" data-k="${esc(x.key)}">${i ? "" : ic("check")}${TYPE[t][1]}</button>`).join("")}<button class="ghost sm cp-no" data-p="ignore" data-k="${esc(x.key)}" title="Ne pas compter" aria-label="Ne pas compter ${esc(x.name)}">${ic("x")}<span>Ne pas compter</span></button></div></li>`; };
  const list = (l) => `<ul class="abos">${l.map(row).join("")}</ul>`;
  function family(t, l) {
    const T = B.totals[t], [title, , col, sub] = TYPE[t]; l.sort((a, b) => b.yearly_cents - a.yearly_cents);
    return `<div class="panel cost"><div class="cost-h"><h2><i class="dotg" style="background:var(${col})"></i>${title}</h2><p class="muted small">${sub}</p><div class="cost-v"><b class="amt">${eur(T.year_cents / 12)}</b><span class="muted small">par mois, soit <span class="amt">${eur0(T.year_cents)}</span> par an</span></div></div>${l.length ? list(l) : `<p class="muted small cost-0">Aucun coût pointé ici pour l'instant.</p>`}</div>`;
  }
  function chart() {
    const M = B.months.filter((m, i) => B.months.slice(0, i + 1).some((x) => x.necessaire + x.abonnement)); if (M.length < 2) return "";
    const mean = M.reduce((a, m) => a + m.necessaire + m.abonnement, 0) / M.length;
    return `<div class="chart-panel"><div class="chart-head"><h2>Réellement payé, mois par mois</h2><span class="muted small">Moyenne : <b class="amt">${eur0(mean)}</b> par mois</span></div>${UI.chart("c-couts", { wide: 40, label: "Coûts récurrents payés chaque mois", stack: M.map((m) => ({ l: monthName(m.month, { month: "short" }), parts: [["--g-crypto", m.necessaire], ["--g-immobilier", m.abonnement]], tip: `<b>${monthName(m.month)}</b>${UI.tipRow("--g-crypto", "Nécessaires", eur(m.necessaire))}${UI.tipRow("--g-immobilier", "Abonnements", eur(m.abonnement))}${UI.tipRow("", "Total", eur(m.necessaire + m.abonnement))}` })) })}${UI.legend([["--g-crypto", "Nécessaires", "sq"], ["--g-immobilier", "Abonnements", "sq"]])}<p class="muted small" style="margin:12px 0 0">Un paiement annuel ou trimestriel apparaît le mois où il est payé.</p></div>`;
  }
  function paint() {
    UI.reset(); const I = B.items, on = I.filter((x) => x.active), wait = on.filter((x) => !x.type), kept = on.filter((x) => x.type === "necessaire" || x.type === "abonnement"), off = I.filter((x) => !x.active && x.type !== "ignore"), no = I.filter((x) => x.type === "ignore"), N = B.totals.necessaire, A = B.totals.abonnement, year = N.year_cents + A.year_cents, cost = N.cost_cents + A.cost_cents, up = on.filter((x) => x.rise && x.type !== "ignore"), soon = kept.filter((x) => x.next).sort((a, b) => a.next.localeCompare(b.next))[0], share = year ? Math.round(N.year_cents / year * 100) : 0;
    $("#view").innerHTML = `${kept.length ? `<section class="hero-panel"><div class="hero-label">Votre entreprise coûte, par mois${EYE}</div><div class="hero-value">${UI.big(year / 12)}</div>
        <div class="hero-sub"><span>Soit <b class="amt">${eur0(year)}</b> par an, TTC, pour ${many(kept.length, "coût")} pointé${kept.length > 1 ? "s" : ""}</span></div>
        <div class="cost-bar" role="img" aria-label="${share} % de coûts nécessaires, ${100 - share} % d'abonnements">${[[N.year_cents, "--g-crypto"], [A.year_cents, "--g-immobilier"]].filter((x) => x[0]).map((x) => `<i style="flex:${x[0]};background:var(${x[1]})"></i>`).join("")}</div>
        <div class="hero-foot">${UI.legend([["--g-crypto", `Nécessaires, ${share} %`, "sq"], ["--g-immobilier", `Abonnements, ${100 - share} %`, "sq"]])}${cost < year ? `<span class="small muted">Coût réel, TVA récupérée déduite : <b class="amt">${eur(cost / 12)}</b> par mois</span>` : ""}</div></section>`
      : I.length ? `<section class="hero-panel"><div class="hero-label">Coûts de fonctionnement</div><div class="cost-start"><h2>Pointez vos coûts réguliers</h2><p>${wait.length ? `${many(wait.length, "paiement")} régulier${wait.length > 1 ? "s" : ""} repéré${wait.length > 1 ? "s" : ""} dans vos opérations. Classez les ci dessous : le total se calcule au fur et à mesure.` : "Ajoutez un premier coût avec le bouton « Ajouter un coût »."}</p></div></section>` : ""}
      ${wait.length ? `<div class="panel cost-todo"><div class="cost-th"><h2>À pointer <span class="count">${wait.length}</span></h2>${wait.length > 1 ? `<button class="sm" data-all>${ic("check")}Tout classer comme proposé</button>` : ""}</div><ul class="abos">${wait.map(todo).join("")}</ul></div>` : ""}
      ${up.length ? `<div class="alert warn">${ic("up")}<span><b>${up.length > 1 ? `${up.length} hausses de prix repérées` : "Une hausse de prix repérée"} depuis un an.</b> ${up.map((x) => `${esc(x.name)} : ${eur(x.rise.from)} puis ${eur(x.rise.to)} depuis le ${d(x.rise.date)}`).join(". ")}.</span></div>` : ""}
      ${soon ? `<p class="muted cost-next">Prochain paiement : ${esc(soon.name)}, <span class="amt">${eur(soon.amount_cents)}</span>, ${inDays(day(soon.next))}.</p>` : ""}
      ${kept.length ? `<div class="split">${family("necessaire", kept.filter((x) => x.type === "necessaire"))}${family("abonnement", kept.filter((x) => x.type === "abonnement"))}</div>${chart()}` : ""}
      ${off.length ? `<details class="cost-more"><summary>Arrêtés <span class="count">${off.length}</span></summary><div class="panel">${list(off)}</div></details>` : ""}
      ${no.length ? `<details class="cost-more"><summary>Non comptés <span class="count">${no.length}</span></summary><div class="panel">${list(no)}</div></details>` : ""}
      ${I.length ? `<p class="hint">Un paiement est repéré après trois prélèvements réguliers du même fournisseur, ou deux s'il est annuel. Pour les autres, utilisez « Ajouter un coût ». Pointer ne change ni vos opérations ni vos écritures.${B.unknown_vat ? ` ${many(B.unknown_vat, "coût")} sans dépense rattachée : la TVA récupérée n'est pas encore connue, le montant TTC est retenu.` : ""}</p>` : `<div class="panel">${emptyState("Aucun paiement régulier repéré pour l'instant. Vous pouvez déjà ajouter un coût.", "sync")}</div>`}`;
    UI.draw();
  }
  async function route() {
    B = await api("/api/subscriptions"); setActions(`<button class="primary" onclick="Couts.add()">${ic("plus")}Ajouter un coût</button>`); paint();
    const v = $("#view"), open1 = (t) => { const l = t.closest(".abo[data-c]"); if (l) open(l.dataset.c); };
    v.onclick = async (e) => {
      if (!location.hash.startsWith("#/couts")) return; const p = e.target.closest("[data-p]"), all = e.target.closest("[data-all]");
      if (p) { p.closest(".cp").classList.add("wait"); const x = find(p.dataset.k), t = p.dataset.p; try { await point([{ ...x, to: t }], t === "ignore" ? `${x.name} ne sera pas compté` : `${x.name} : ${TYPE[t][1].toLowerCase()}`); } catch (er) { p.closest(".cp")?.classList.remove("wait"); } return; }
      if (all) { all.disabled = true; const l = B.items.filter((x) => x.active && !x.type); try { await point(l.map((x) => ({ ...x, to: x.suggest })), `${many(l.length, "coût")} classé${l.length > 1 ? "s" : ""}`); } catch (er) { all.disabled = false; } return; }
      open1(e.target);
    };
    v.onkeydown = (e) => { if (e.key === "Enter" && e.target.matches(".abo[data-c]")) open1(e.target); };
  }

  // ------------------------------------------------------------ fiche d'un coût
  const pick = (cur) => `<fieldset class="field"><legend>Type</legend><div class="picks small">${["necessaire", "abonnement", "ignore"].map((t) => `<label class="pick"><input type="radio" class="sr-only" name="type" value="${t}" ${t === cur ? "checked" : ""} required><i class="dotg" style="background:var(${TYPE[t][2]})"></i>${TYPE[t][1]}</label>`).join("")}</div></fieldset>`;
  const rhythms = (cur) => `<div class="field"><label for="co-r">Rythme</label><select id="co-r" name="rhythm">${Object.entries(RHYTHM).map(([k, v]) => `<option value="${k}" ${k === cur ? "selected" : ""}>${v[1]}</option>`).join("")}</select></div>`;
  const amounts = (x) => `<div class="grid2"><div class="field"><label for="co-m">Montant TTC, en euros</label><input id="co-m" name="amount" inputmode="decimal" required placeholder="0,00" value="${x ? (x.amount_cents / 100).toFixed(2).replace(".", ",") : ""}"></div><div class="field"><label for="co-v">Dont TVA récupérée</label><input id="co-v" name="vat" inputmode="decimal" placeholder="0,00" value="${x && x.vat_cents ? (x.vat_cents / 100).toFixed(2).replace(".", ",") : ""}"></div></div>`;
  const dates = (x) => `<div class="grid2"><div class="field"><label for="co-s">Premier paiement</label><input id="co-s" type="date" name="start" required value="${x ? x.since : B.today}"></div><div class="field"><label for="co-e">Arrêté le</label><input id="co-e" type="date" name="end" value="${x && x.end ? x.end : ""}"><div class="hint">Vide s'il continue</div></div></div>`;
  function open(key) {
    const x = find(key); if (!x) return; $("#modal-body").innerHTML = ""; const paid = x.history, k = RHYTHM[x.rhythm], cst = x.cost_cents !== null && x.cost_cents < x.amount_cents;
    openDrawer(`<div class="head-logo"><button type="button" class="logo-btn" data-co="logo" aria-label="Changer le logo">${logo(x)}</button><h2>${esc(x.name)}</h2></div>
      <div class="cards" style="grid-template-columns:1fr 1fr"><div class="card"><div class="label">${x.variable ? "Montant moyen" : "Prix actuel"}</div><div class="value">${eur(x.amount_cents)}</div><div class="sub">${k[1]}${cst ? `, ${eur(x.cost_cents)} sans la TVA récupérée` : ""}</div></div><div class="card"><div class="label">Coût par an</div><div class="value">${eur(x.yearly_cents)}</div><div class="sub">${eur(x.paid_cents)} payés sur 12 mois</div></div></div>
      ${x.rise ? `<div class="alert warn">${ic("up")}<span>Le prix est passé de ${eur(x.rise.from)} à ${eur(x.rise.to)} le ${d(x.rise.date)}, soit ${eur((x.rise.to - x.rise.from) * k[2])} de plus par an.</span></div>` : ""}
      <form id="co" class="co-form">${pick(x.type || x.suggest)}<div class="field"><label for="co-n">Nom affiché</label><input id="co-n" name="name" maxlength="80" value="${esc(x.name)}" ${x.free ? "required" : ""}></div>
        ${x.free ? amounts(x) + rhythms(x.rhythm) + dates(x) : ""}${x.manual ? rhythms(x.rhythm) + `<label class="check"><input type="checkbox" name="variable" ${x.variable ? "checked" : ""}> Montant variable : compter la moyenne de tous ses paiements</label>` : ""}
        <div class="toolbar"><button class="primary">${x.pid ? "Enregistrer" : "Pointer ce coût"}</button>${x.pid ? `<button type="button" class="ghost" data-co="del">${x.free ? "Supprimer" : "Retirer le pointage"}</button>` : ""}</div></form>
      <dl class="kv" style="margin-top:14px">${x.supplier !== x.name ? `<dt>Fournisseur</dt><dd>${esc(x.supplier)}</dd>` : ""}<dt>Suivi depuis</dt><dd>${d(x.since)}</dd>${x.last ? `<dt>Dernier paiement</dt><dd>${d(x.last)}</dd>` : ""}${x.active ? `<dt>Prochain, estimé</dt><dd>${d(x.next)}</dd>` : ""}${x.category ? `<dt>Catégorie</dt><dd>${esc(x.category)}</dd>` : ""}</dl>
      ${paid.length ? `<h3>Paiements</h3>${paid.length > 2 ? UI.spark(paid.map((h) => h.cents), "--curve") : ""}<div class="table-wrap"><table><tbody>${[...paid].reverse().map((h) => `<tr class="click" tabindex="0" onclick="openTx(${h.id})"><td>${d(h.date)}</td><td class="num"><b>${eur(h.cents)}</b></td></tr>`).join("")}</tbody></table></div>` : ""}`);
    $("[data-co=logo]").onclick = () => Logos.edit(x.supplier === x.name || x.free ? x.name : x.supplier, "", () => { paint(); open(key); });
    const rm = $("[data-co=del]"); if (rm) rm.onclick = async () => { await remove(x); closeDrawer(); };
    $("#co").onsubmit = async (e) => {
      e.preventDefault(); try { const f = read(e.target), nm = f.name === x.supplier ? "" : f.name; if (x.free) f.name = f.name || x.name; else f.name = nm;
        if (x.pid) await change(x, f, "Coût modifié"); else await send([{ tx: x.tx, rhythm: x.rhythm, ...f }], `${f.name || x.name} pointé`, (ids) => ids.map((pid) => ({ pid, remove: 1 }))); closeDrawer(); } catch (er) { if (!$("#toasts .err")) toast(er.message, true); }
    };
  }
  /** Formulaire vers demande : les montants en centimes, seulement les champs présents. */
  function read(form) { const f = new FormData(form), o = { type: f.get("type"), name: String(f.get("name") || "").trim() }; if (f.has("rhythm")) o.rhythm = f.get("rhythm"); if (form.elements.variable) o.variable = form.elements.variable.checked; if (f.has("amount")) { o.cents = toCents(f.get("amount")); o.vat = toCents(f.get("vat")) || 0; o.start = f.get("start"); o.end = f.get("end") || ""; } return o; }

  // ------------------------------------------------------------ ajouter
  async function add() {
    $("#drawer-body").innerHTML = ""; // un seul formulaire à la fois dans la page : libellés et champs portent le même numéro
    openModal(`<h2 style="margin-top:0">Ajouter un coût</h2><div class="skeleton" aria-busy="true"><div></div></div>`); try { NEW = (await api("/api/subscriptions/candidates")).items; } catch (e) { closeModal(); return toast(e.message, true); }
    openModal(`<h2 style="margin-top:0">Ajouter un coût</h2><p class="muted small">Choisissez un paiement qui revient mais qui n'a pas été repéré : trop récent, ou d'un montant qui change.</p>
      ${NEW.length ? `<input type="search" id="co-q" placeholder="Chercher un fournisseur" aria-label="Chercher un fournisseur"><ul class="abos co-list" id="co-l"></ul>` : `<p class="muted">Tous vos fournisseurs sont déjà dans la liste.</p>`}
      <div class="toolbar" style="margin-top:14px"><button type="button" id="co-free">${ic("plus")}Saisir un coût à la main</button><button type="button" class="ghost" onclick="closeModal()">Fermer</button></div>`);
    $("#co-free").onclick = () => form(null); const q = $("#co-q"); if (!q) return;
    const low = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), show = () => { const l = NEW.filter((x) => low(x.name).includes(low(q.value.trim()))).slice(0, 40); $("#co-l").innerHTML = l.map((x) => `<li class="abo" tabindex="0" role="button" data-n="${x.tx}">${UI.mono(x.name, UI.hue(x.name))}<div class="who-t"><b>${esc(x.name)}</b><small>${many(x.count, "paiement")}, dernier le ${d(x.date)}</small></div><div class="abo-v"><b class="amt">${eur(x.cents)}</b></div></li>`).join("") || `<li class="muted small" style="padding:14px 4px">Aucun fournisseur à ce nom. Vous pouvez le saisir à la main.</li>`; };
    q.oninput = show; show(); const go = (e) => { const l = e.target.closest("[data-n]"); if (l) form(NEW.find((x) => x.tx === +l.dataset.n)); }; $("#co-l").onclick = go; $("#co-l").onkeydown = (e) => { if (e.key === "Enter") go(e); };
  }
  function form(x) {
    openModal(`<h2 style="margin-top:0">${x ? esc(x.name) : "Un coût saisi à la main"}</h2>${x ? `<p class="muted small">Dernier paiement : ${eur(x.cents)} le ${d(x.date)}.</p>` : `<p class="muted small">À réserver aux coûts qui ne passent pas par le compte de la société. Sinon, choisissez son paiement dans la liste pour ne pas le compter deux fois.</p>`}
      <form id="co2">${pick(x ? x.suggest : "abonnement").replace(/<label class="pick"><input type="radio" class="sr-only" name="type" value="ignore".*?<\/label>/, "")}${x ? `<div class="field"><label for="co-n">Nom affiché</label><input id="co-n" name="name" maxlength="80" value="${esc(x.name)}"></div>${rhythms("mois")}<label class="check"><input type="checkbox" name="variable"> Montant variable : compter la moyenne de tous ses paiements</label>`
        : `<div class="field"><label for="co-n">Nom</label><input id="co-n" name="name" maxlength="80" required placeholder="Ex. YouTube Music"></div>${amounts(null)}${rhythms("mois")}${dates(null)}`}
        <div class="toolbar" style="margin-top:14px"><button class="primary">Ajouter</button><button type="button" class="ghost" id="co-back">Retour</button></div></form>`);
    $("#co-back").onclick = add; $("#co2").onsubmit = async (e) => { e.preventDefault(); try { const f = read(e.target); if (x && f.name === x.name) f.name = ""; await send([x ? { tx: x.tx, ...f } : { free: true, ...f }], `${f.name || x.name} ajouté`, (ids) => ids.map((pid) => ({ pid, remove: 1 }))); closeModal(); } catch (er) { if (!$("#toasts .err")) toast(er.message, true); } };
  }
  /** Ligne de l'accueil : le coût mensuel, ou l'invitation à pointer. */
  async function home() {
    const box = $("#home-cost"); if (!box) return; const b = await api("/api/subscriptions").catch(() => null); if (!b || !document.contains(box)) return; const n = b.totals.necessaire, a = b.totals.abonnement, y = n.year_cents + a.year_cents; if (!y && !b.todo.count) return;
    const l = b.items.filter((x) => x.active && (y ? x.type === "necessaire" || x.type === "abonnement" : !x.type)).slice(0, 4);
    box.innerHTML = `<a class="panel cost-home" href="#/couts"><span class="cost-l">${l.map((x) => UI.mono(x.supplier, UI.hue(x.name))).join("")}</span><span class="t">${y ? `Votre entreprise coûte <b class="amt">${eur0(y / 12)}</b> par mois` : "Combien coûte votre entreprise par mois ?"}<small>${y ? `<span class="amt">${eur0(n.year_cents / 12)}</span> nécessaires, <span class="amt">${eur0(a.year_cents / 12)}</span> d'abonnements${b.todo.count ? `, ${b.todo.count} à pointer` : ""}` : `${many(b.todo.count, "paiement")} régulier${b.todo.count > 1 ? "s" : ""} à pointer`}</small></span><svg class="icon go" aria-hidden="true"><use href="#i-chevron"/></svg></a>`;
  }
  return { route, add, home };
})();
