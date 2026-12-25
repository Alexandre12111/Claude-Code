/* Tri à la chaîne : une opération à la fois en plein écran, catégorie déjà proposée. Glisser à droite valide, à gauche remet à plus tard.
   La carte suivante arrive aussitôt, l'enregistrement se fait derrière. Chaque geste peut être annulé, dans l'ordre inverse. */
"use strict";
const Tri = (() => {
  const VAT = [["fr", "20", "20 %"], ["fr", "10", "10 %"], ["fr", "5.5", "5,5 %"], ["sans_tva", "0", "Sans TVA"], ["autoliquidation_ue", "20", "Fournisseur UE"], ["autoliquidation_hors_ue", "20", "Hors UE"]];
  const OUT = { associe: "Remboursement de mon compte courant", virement_interne: "Virement entre comptes de la société", tva: "Paiement de TVA", is: "Impôt sur les sociétés", cfe: "CFE" };
  const IN = { associe: "Apport personnel", remboursement_fournisseur: "Remboursement d'un fournisseur", virement_interne: "Virement entre comptes de la société", tva: "Remboursement de TVA", capital: "Versement du capital" };
  const NAMED = { vente: "Règlement d'une facture client", depense: "Paiement d'une facture fournisseur", compte: "Autre compte", doublon: "Doublon" };
  const isDep = (t) => t === "depense_nouvelle" || t === "remboursement_fournisseur";
  let Q = [], CATS = [], S = null, box = null, total = 0, n = 0, later = [], hist = [], made = [], job = Promise.resolve(), left = 0, watch = null;

  const name = (t) => t.counterparty || t.label || "Opération", same = (a, b) => name(a).toLowerCase() === name(b).toLowerCase() && (a.amount_cents < 0) === (b.amount_cents < 0);
  const cat = (id) => CATS.find((c) => c.id == id);
  /** Choix de départ pour une opération : la proposition du site, sinon l'idée tirée du nom du commerçant. */
  function first(t) {
    const p = t.suggestion || t.guess || {}, type = p.type && p.type !== "aucun" ? p.type : t.amount_cents < 0 ? "depense_nouvelle" : "";
    return { type, cat: isDep(type) && cat(p.category_id) ? p.category_id : null, regime: p.vat_regime || "", rate: p.vat_rate ? String(p.vat_rate) : "", vat: false, touched: false, all: false, why: p.explanation || "" };
  }
  /** TVA en vigueur sur la carte : choisie, sinon celle de Qonto, sinon 20 %. */
  function vatOf(t) {
    if (S.vat) return { regime: S.regime, rate: S.rate }; if (S.regime && S.regime !== "fr") return { regime: S.regime, rate: S.rate || "20" };
    if (t.qonto_vat_cents) return { regime: "fr", rate: String(t.qonto_vat_rate ?? ""), qonto: true }; return { regime: "fr", rate: S.rate && S.rate !== "-1" ? S.rate : "20" };
  }
  const ready = () => S && (isDep(S.type) ? !!S.cat : !!S.type);

  function payload(t) {
    if (!isDep(S.type)) return { type: S.type }; const v = vatOf(t), p = { type: S.type, category_id: +S.cat, vat_regime: v.regime, nature: "services" };
    if (!v.qonto) { p.vat_rate = v.regime === "sans_tva" ? "0" : v.rate; p.compute_vat = true; } return p;
  }

  // ------------------------------------------------------------ affichage
  const chipBtn = (act, v, label, on) => `<button type="button" class="pick" data-t="${act}" data-v="${esc(v)}" aria-pressed="${on ? "true" : "false"}">${esc(label)}</button>`;
  function card(t) {
    const debit = t.amount_cents < 0, v = vatOf(t), others = Q.slice(1).filter((x) => same(x, t)).length, sug = t.suggestion;
    const tops = [...new Set([S.cat, sug && sug.category_id, t.guess && t.guess.category_id].filter((c) => cat(c)).map(Number))]; CATS.forEach((c) => { if (tops.length < 5 && !tops.includes(+c.id)) tops.push(+c.id); });
    const rest = CATS.filter((c) => !tops.includes(+c.id)), kinds = debit ? OUT : IN, special = S.type && !isDep(S.type);
    const kindChips = debit ? "" : `<div class="tri-label">D'où vient cet argent ?</div><div class="picks">${sug && NAMED[sug.type] ? chipBtn("type", sug.type, NAMED[sug.type], S.type === sug.type) : `<button type="button" class="pick" data-t="full">Règlement d'une facture…</button>`}${["associe", "remboursement_fournisseur"].map((k) => chipBtn("type", k, IN[k], S.type === k)).join("")}</div>`;
    const catChips = debit ? !special : S.type === "remboursement_fournisseur";
    return `<article class="tri-card" data-id="${t.id}"><span class="tri-flag ok">${ic("check")}Valider</span><span class="tri-flag no">Plus tard</span>
      <div class="tri-top">${UI.mono(name(t), UI.hue(name(t)))}<div><h2>${esc(name(t))}</h2><p>${dayLong(t.date)}${t.counterparty && t.label && t.label.toLowerCase() !== t.counterparty.toLowerCase() ? ` · ${esc(t.label)}` : ""}</p></div></div>
      <div class="tri-amount amt">${eurSigned(t.amount_cents)}</div>
      <div class="tri-info"><span class="chip">${esc(OP_TYPES[t.operation_type] || "Opération")}</span>${debit ? t.doc ? `<span class="chip up">${ic("file")}Justificatif joint</span>` : `<span class="chip">${ic("file")}Sans justificatif</span>` : ""}</div>
      ${S.why ? `<p class="tri-why">${ic("sparkles")}<span>${esc(S.why)}</span></p>` : ""}
      ${kindChips}
      ${special && debit ? `<div class="tri-label">Nature</div><div class="picks">${chipBtn("type", S.type, NAMED[S.type] || OUT[S.type] || S.type, true)}<button type="button" class="pick" data-t="type" data-v="depense_nouvelle">C'est une dépense</button></div>` : ""}
      ${catChips ? `<div class="tri-label">Catégorie</div><div class="picks cats">${tops.map((id) => chipBtn("cat", id, cat(id).name, +S.cat === id)).join("")}
        <label class="pick sel"><span>Autre…</span><select data-t="cat" aria-label="Autre catégorie"><option value="">Autre catégorie</option>${rest.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select></label></div>
        <div class="tri-label">TVA${v.qonto ? ` <small>lue par Qonto : ${eur(t.qonto_vat_cents)}</small>` : ""}</div><div class="picks small">${VAT.map(([r, x, l]) => chipBtn("vat", r + "|" + x, l, v.regime === r && (r !== "fr" || v.rate === x))).join("")}</div>` : ""}
      ${others && ready() && isDep(S.type) ? `<label class="switch tri-all"><span><b>Pareil pour ${others > 1 ? `les ${others} autres` : "l'autre"} de ${esc(name(t))}</b><small>Et pour les prochaines opérations de ce nom</small></span><input type="checkbox" role="switch" data-t="all" ${S.all ? "checked" : ""}></label>` : ""}
      <div class="tri-more"><label class="link"><span>Autre nature d'opération</span><select data-t="type" aria-label="Autre nature d'opération"><option value="">Autre nature d'opération</option>${Object.entries({ ...kinds, ...(debit ? { depense_nouvelle: "Dépense" } : {}), doublon: "Doublon, à ignorer" }).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join("")}</select></label><button type="button" class="ghost sm" data-t="full">Fiche complète</button></div></article>`;
  }
  const dayLong = (s) => new Date(s + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  function paint(enter = true) {
    if (!box) return; const t = Q[0], stage = $(".tri-stage", box), seen = total - Q.length;
    $(".tri-bar b", box).style.transform = `scaleX(${total ? seen / total : 1})`; $(".tri-n", box).textContent = t ? `${seen + 1} sur ${total}` : ""; $("[data-t=undo]", box).disabled = !hist.length;
    $(".tri-foot", box).hidden = !t; if (!t) { finish(); return; }
    if (enter) S = first(t); stage.innerHTML = (Q[1] ? `<div class="tri-under" aria-hidden="true"></div>` : "") + card(t); $(".tri-card", stage).classList.toggle("in", enter); $("[data-t=ok]", box).classList.toggle("wait", !ready());
  }
  function finish() {
    const stage = $(".tri-stage", box), ids = made.slice(); $(".tri-n", box).textContent = "";
    stage.innerHTML = `<div class="tri-end">${UI.av(ic("check"), "--ok")}<h2>${n ? `${n} opération${n > 1 ? "s" : ""} classée${n > 1 ? "s" : ""}` : "Rien de classé cette fois"}</h2><p>${left ? `${left} opération${left > 1 ? "s" : ""} remise${left > 1 ? "s" : ""} à plus tard, elle${left > 1 ? "s" : ""} vous attend${left > 1 ? "ent" : ""} dans « À traiter ».` : "Il ne reste rien à catégoriser."}</p>
      ${ids.length ? `<p class="small muted">Les dépenses classées sont encore modifiables. Les valider fige les écritures : une correction passera ensuite par une contre passation.</p><button class="primary" data-t="validate">Valider ces ${ids.length} dépense${ids.length > 1 ? "s" : ""}</button>` : ""}<button data-t="close">Terminer</button></div>`;
  }

  // ------------------------------------------------------------ gestes
  function leave(dir) { const c = $(".tri-card", box); if (!c) return; const g = c.cloneNode(true); g.classList.remove("in"); g.setAttribute("aria-hidden", "true"); c.after(g); c.remove(); void g.offsetWidth; g.classList.add(dir > 0 ? "go-right" : "go-left"); setTimeout(() => g.remove(), 380); }
  function next(dir) { const ghost = box.querySelector(".tri-card"); leave(dir); const g = $(".go-right, .go-left", box); paint(); if (g) $(".tri-stage", box).appendChild(g); if (ghost) $(".tri-stage", box).scrollTop = 0; }
  function validate() {
    const t = Q[0]; if (!t) return; if (!ready()) { const c = $(".tri-card", box); c.classList.remove("no"); void c.offsetWidth; c.classList.add("no"); toast(t.amount_cents < 0 ? "Choisissez d'abord une catégorie." : "Dites d'abord d'où vient cet argent."); return; }
    const s = S, mates = s.all ? Q.slice(1).filter((x) => same(x, t)) : [], p = payload(t), plain = !s.touched && !!t.suggestion && !mates.length, h = { items: [t, ...mates], n: 1 + mates.length, tokens: null, made: [], state: "wait" };
    Q = Q.filter((x) => x !== t && !mates.includes(x)); n += h.n; hist.push(h); if (isDep(s.type) && !mates.length) Q.forEach((x) => { if (same(x, t) && !x.suggestion) x.guess = { ...p, vat_rate: p.vat_rate || "", explanation: "Comme l'opération précédente de ce nom." }; });
    job = job.then(async () => {
      Socle.start();
      try {
        const r = mates.length ? await post("/api/transactions/bulk", { ids: h.items.map((x) => x.id), remember: true, payload: p }) : await post(`/api/transactions/${t.id}/${plain ? "accept" : "classify"}`, plain ? {} : p);
        h.tokens = Socle.take(); h.made = mates.length ? r.expenses || [] : isDep(s.type) && r.id ? [r.id] : []; made.push(...h.made); h.state = "ok"; if (r.errors && r.errors.length) toast(r.errors[0], true);
      } catch (e) { h.state = "ko"; hist = hist.filter((x) => x !== h); n -= h.n; Q.push(...h.items); toast(`${name(t)} : ${e.message}`, true); if (Q.length === h.items.length) paint(); else head(); }
    });
    next(1);
  }
  const head = () => { if (box) { $(".tri-n", box).textContent = Q[0] ? `${total - Q.length + 1} sur ${total}` : ""; $("[data-t=undo]", box).disabled = !hist.length; } };
  function skip() { const t = Q.shift(); if (!t) return; left++; hist.push({ items: [t], later: true }); next(-1); }
  async function back() {
    const h = hist.pop(); if (!h) return; head();
    if (h.later) left--; else { const b = $("[data-t=undo]", box); b.disabled = true; await job; if (h.state !== "ok") return; try { if (!h.tokens) throw new Error("Cette opération ne peut plus être annulée d'ici : ouvrez sa fiche."); await Socle.api("/undo", "POST", { tokens: h.tokens }); } catch (e) { toast(e.message, true); paint(false); return; } n -= h.n; made = made.filter((x) => !h.made.includes(x)); }
    Q.unshift(...h.items); paint();
  }
  /** Fiche complète : la carte avance toute seule si l'opération y est enregistrée. */
  function full() {
    const t = Q[0], d = $("#drawer"); openTx(t.id); if (watch) watch.disconnect(); let seen = false;
    watch = new MutationObserver(async () => { if (d.classList.contains("open")) { seen = true; return; } if (!seen) return; watch.disconnect(); watch = null; const x = await api(`/api/transactions/${t.id}`).catch(() => null); if (x && box && Q[0] === t && !["a_traiter", "propose"].includes(x.status)) { Q.shift(); n++; next(1); } });
    watch.observe(d, { attributes: true, attributeFilter: ["class"] });
  }
  function choose(k, v) {
    if (v === "" || v === undefined) return; if (k === "cat") { S.cat = +v; if (!isDep(S.type)) S.type = Q[0].amount_cents < 0 ? "depense_nouvelle" : "remboursement_fournisseur"; } else if (k === "type") { S.type = v; if (!isDep(v)) { S.cat = null; S.all = false; } } else if (k === "vat") { [S.regime, S.rate] = v.split("|"); S.vat = true; }
    S.touched = true; S.why = ""; const y = $(".tri-stage", box).scrollTop; paint(false); $(".tri-stage", box).scrollTop = y; const f = $(`[data-t="${k}"][data-v="${CSS.escape(String(v))}"]`, box); if (f) f.focus({ preventScroll: true });
  }

  function bind() {
    box.addEventListener("click", async (e) => {
      const b = e.target.closest("button[data-t]"); if (!b || moved) return; const k = b.dataset.t;
      if (k === "close") close(); else if (k === "ok") validate(); else if (k === "later") skip(); else if (k === "undo") back(); else if (k === "full") full(); else if (k === "validate") { b.disabled = true; await job; try { const r = await post("/api/expenses/validate", { ids: made }); toast(`${r.validated} dépense${r.validated > 1 ? "s" : ""} validée${r.validated > 1 ? "s" : ""}`); (r.errors || []).slice(0, 2).forEach((m) => toast(m, true)); close(); } catch (x) { b.disabled = false; toast(x.message, true); } } else choose(k, b.dataset.v);
    });
    box.addEventListener("change", (e) => { const k = e.target.dataset.t; if (k === "all") S.all = e.target.checked; else if (k) choose(k, e.target.value); });
    // glisser la carte
    let c = null, x0 = 0, y0 = 0, dx = 0, on = false, moved = false;
    box.addEventListener("pointerdown", (e) => { moved = false; c = e.target.closest(".tri-card"); if (!c || e.button || e.target.closest("select, input") || (e.pointerType === "mouse" && e.target.closest("button"))) { c = null; return; } x0 = e.clientX; y0 = e.clientY; dx = 0; on = false; });
    box.addEventListener("pointermove", (e) => {
      if (!c) return; dx = e.clientX - x0; if (!on) { if (Math.abs(e.clientY - y0) > 12 && Math.abs(e.clientY - y0) > Math.abs(dx)) { c = null; return; } if (Math.abs(dx) < 10) return; on = moved = true; c.classList.remove("in"); c.classList.add("drag"); try { c.setPointerCapture(e.pointerId); } catch (x) { /* pointeur déjà relâché */ } }
      c.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`; c.style.setProperty("--go", Math.max(0, Math.min(1, dx / 90))); c.style.setProperty("--no", Math.max(0, Math.min(1, -dx / 90)));
    });
    const end = (e) => { if (!c) return; const k = c, go = on && e.type === "pointerup" && Math.abs(dx) > 90; c = null; if (!on) return; k.classList.remove("drag"); if (go && dx < 0) skip(); else if (go && ready()) validate(); else { k.style.transform = ""; k.style.setProperty("--go", 0); k.style.setProperty("--no", 0); if (go) validate(); } setTimeout(() => { moved = false; }, 60); };
    box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
  }
  function key(e) {
    if (!box || $(".drawer.open, .modal.open, .film") || e.ctrlKey || e.metaKey || e.altKey) return; const field = e.target.matches("select, input"), btn = e.target.matches("button");
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } else if (field) return; else if (e.key === "ArrowRight" || (e.key === "Enter" && !btn)) { e.preventDefault(); Q[0] ? validate() : close(); } else if (e.key === "ArrowLeft") { e.preventDefault(); skip(); } else if (/^[1-5]$/.test(e.key) && Q[0]) { const b = box.querySelectorAll("button[data-t=cat]")[+e.key - 1]; if (b) choose("cat", b.dataset.v); }
    else if (e.key === "Tab") { const l = [...box.querySelectorAll("button:not(:disabled), select, input")].filter((x) => x.offsetParent), i = l.indexOf(document.activeElement); if (!l.length) return; if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); } }
    if (e.key === "/") e.stopPropagation();
  }

  async function open() {
    if (box) return; const r = await run(() => api("/api/triage")); if (!r.items.length) { toast("Tout est déjà catégorisé"); clean(); return; }
    Q = r.items; CATS = r.categories; total = Q.length; n = left = 0; later = []; hist = []; made = []; job = Promise.resolve();
    box = document.createElement("div"); box.className = "tri"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Trier les opérations");
    box.innerHTML = `<header class="tri-head"><button type="button" class="ghost icon" data-t="close" aria-label="Fermer le tri">${ic("x")}</button><div class="tri-bar"><b></b></div><span class="tri-n" role="status"></span><button type="button" class="ghost sm" data-t="undo" disabled>Annuler</button></header>
      <div class="tri-stage"></div>
      <footer class="tri-foot"><button type="button" data-t="later">Plus tard</button><button type="button" class="primary" data-t="ok">${ic("check")}Valider</button><p class="hint hide-sm">Flèche droite pour valider, flèche gauche pour plus tard, 1 à 5 pour la catégorie</p></footer>`;
    document.body.appendChild(box); document.body.classList.add("filming"); addEventListener("keydown", key, true); bind(); paint(); $("[data-t=ok]", box).focus({ preventScroll: true });
  }
  const clean = () => { if (/[?&]tri=1/.test(location.hash)) history.replaceState(null, "", "#/operations"); };
  async function close(silent) {
    if (!box) return; const b = box; box = null; if (watch) { watch.disconnect(); watch = null; } removeEventListener("keydown", key, true); document.body.classList.remove("filming"); b.classList.add("bye"); setTimeout(() => b.remove(), 200); clean(); await job; if (!silent) refreshView();
  }
  return { open, close, get on() { return !!box; } };
})();
