/* Aurea : éléments d'interface communs à Compta, Revenus et Investissements (graphiques, anneaux, thème, gestes).
   Fichier source : wordpress/commun/ui.js, recopié dans chaque extension par commun/copier.sh. */
"use strict";
const UI = (() => {
  const $ = (s, r = document) => r.querySelector(s), esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const NB = "\u00a0", nf = (d, m = d) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: m, maximumFractionDigits: d }), root = document.documentElement, keep = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* stockage bloqué */ } };

  /** Grand montant : les centimes s'effacent derrière les euros. */
  const big = (c) => { if (c === null || c === undefined) return "n. c."; const [a, b] = nf(2).format((Math.abs(c) < .5 ? 0 : c) / 100).split(","); return `${a}<span class="cts">,${b}${NB}€</span>`; };
  const tone = (v) => v > 0 ? "up" : v < 0 ? "down" : "", chip = (v, html) => `<span class="chip ${tone(v)}">${html}</span>`;
  /** Pastille ronde : une icône, ou les premières lettres du nom. */
  const letters = (t) => { const w = String(t || "?").trim().split(/[\s.\-_']+/).filter((x) => /^[\p{L}\p{N}]/u.test(x)); return ((w[0] || "?")[0] + ((w[1] || "")[0] || (w[0] || "")[1] || "")).toUpperCase(); };
  const av = (html, color, cls = "") => `<span class="av ${cls}" aria-hidden="true" ${color ? `style="--c:var(${color})"` : ""}>${html}</span>`;
  const mono = (name, color, code) => { const t = code && code.length <= 5 ? code : letters(name); return av(esc(t), color, t.length > 3 ? "long" : ""); };
  const HUES = ["--g-bourse", "--g-crypto", "--g-immobilier", "--g-epargne", "--g-banque", "--g-proche"];
  const hue = (t) => { let h = 7; for (const c of String(t || "")) h = (h * 31 + c.codePointAt(0)) >>> 0; return HUES[h % 6]; };

  // ------------------------------------------------------------ courbes et barres
  let CH = [], seen = new Set(), n0 = 0; const G = {};
  const step1 = (v) => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= v * .999); };
  const axisE = (c) => { const v = c / 100, a = Math.abs(v); return a >= 1e6 ? nf(2, 0).format(v / 1e6) + NB + "M€" : a >= 1e4 ? nf(0).format(v / 1e3) + NB + "k€" : nf(a < 10 && a > 0 ? 2 : 0, 0).format(v) + NB + "€"; };
  /** Courbe souple qui ne dépasse jamais les points réels (interpolation monotone). */
  function curve(P) {
    if (P.length < 3) return P.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(""); const n = P.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0] || 1)); m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    let s = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`; for (let i = 0; i < n - 1; i++) { const h = (P[i + 1][0] - P[i][0]) / 3; s += `C${(P[i][0] + h).toFixed(1)} ${(P[i][1] + m[i] * h).toFixed(1)} ${(P[i + 1][0] - h).toFixed(1)} ${(P[i + 1][1] - m[i + 1] * h).toFixed(1)} ${P[i + 1][0].toFixed(1)} ${P[i + 1][1].toFixed(1)}`; } return s;
  }
  const runs = (V, f) => { const out = []; let cur = null; V.forEach((v, i) => { if (v === null || v === undefined) { cur = null; return; } if (!cur) out.push(cur = []); cur.push(f(v, i)); }); return out; };
  /**
   * o.stack : [{l, tip, href, parts: [[couleur, valeur]], ghost}] barres empilées, négatives vers le bas, ghost : repère derrière la barre.
   * o.series : [{color, dash, area, values}] avec o.labels et o.tips. o.band : [bas, haut]. o.hero : [{v, s}] chiffre du bandeau pour chaque point.
   */
  const chart = (id, o) => { CH.push([id, o]); return `<div class="chart ${o.tall ? "tall" : ""} ${o.lead ? "lead" : ""}" id="${id}" role="img" aria-label="${esc(o.label)}"></div>`; };
  const reset = () => { CH = []; hide(); };
  function draw() {
    for (const [id, o] of CH) {
      const el = $("#" + id); if (!el || !el.clientWidth) continue; const W = el.clientWidth, H = el.clientHeight, M = o.lead ? (W < 700 ? 18 : 28) : 0, B = 26, T = 14, ax = o.axis || axisE, n = o.stack ? o.stack.length : o.labels.length;
      const S = o.series || [], vals = o.stack ? o.stack.flatMap((i) => [i.parts.reduce((a, p) => a + Math.max(0, p[1]), 0), i.parts.reduce((a, p) => a + Math.min(0, p[1]), 0), i.ghost || 0]) : [...S.flatMap((s) => s.values), ...(o.band ? o.band.flat() : [])].filter((v) => v !== null && v !== undefined);
      let lo = o.stack || !o.free ? Math.min(0, ...vals) : Math.min(...vals), hi = Math.max(o.stack || !o.free ? 0 : -Infinity, ...vals); if (!vals.length || hi === lo) { hi = (vals[0] || 0) + 1; lo = Math.min(lo, 0); }
      const st = step1((hi - lo) / (H < 210 ? 3 : 4)) || 1; lo = Math.floor(lo / st + 1e-9) * st; hi = Math.ceil(hi / st - 1e-9) * st;
      const ticks = []; for (let v = lo; v <= hi + st / 2; v += st) ticks.push(Math.abs(v) < st / 1e6 ? 0 : v); const L = M + Math.max(...ticks.map((v) => ax(v).length)) * 6.5 + 14, R = M + (o.stack ? 0 : 7);
      const y = (v) => T + (H - T - B) * (1 - (v - lo) / (hi - lo)), step = (W - L - R) / n, cx = (i) => o.stack ? L + step * (i + .5) : n < 2 ? (L + W - R) / 2 : L + 6 + (W - L - R - 6) * i / (n - 1);
      let s = ticks.map((v) => `<line class="${v ? "gl" : "base"}" x1="${L}" x2="${W - M}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 10}" y="${y(v) + 4}" text-anchor="end">${esc(ax(v))}</text>`).join(""), defs = "", pts = "";
      if (o.stack) {
        const w = Math.min(30, Math.max(3, step * .56)), wide = Math.min(step - 2, w + 12);
        o.stack.forEach((it, i) => { if (it.ghost > 0) { const h = Math.max(1, y(0) - y(it.ghost)), r = Math.min(8, wide / 2, h); s += `<path class="ghost" d="M${cx(i) - wide / 2} ${y(0)}v${-(h - r)}q0 ${-r} ${r} ${-r}h${wide - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>`; }
          for (const sg of [1, -1]) { const ps = it.parts.filter((p) => p[1] * sg > 0); let a = 0; ps.forEach((p, k) => { const y0 = y(a), y1 = y(a + p[1]), last = k === ps.length - 1, h = Math.max(1.5, Math.abs(y0 - y1) - (last ? 0 : 2)), top = sg > 0 ? y0 - h : y0, r = last ? Math.min(6, w / 2, h) : 0, x = cx(i) - w / 2;
            s += `<path class="bar b${i} ${sg < 0 ? "dn" : ""}" style="fill:var(${p[0]});animation-delay:${Math.min(i * 22, 320)}ms" d="${sg > 0 ? `M${x} ${top + h}V${top + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${top + h}z` : `M${x} ${top}V${top + h - r}q0 ${r} ${r} ${r}h${w - 2 * r}q${r} 0 ${r} ${-r}V${top}z`}"/>`; a += p[1]; }); } });
      } else {
        const F = (v, i) => [cx(i), y(v)]; if (o.band) s += `<path class="band" d="${curve(o.band[1].map(F))}${curve(o.band[0].map(F).reverse()).replace("M", "L")}z"/>`;
        S.forEach((q, k) => { const rs = runs(q.values, F); if (q.area) { const g = `ar${id}${k}`; defs += `<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(${q.color});stop-opacity:.34"/><stop offset="1" style="stop-color:var(${q.color});stop-opacity:0"/></linearGradient>`; rs.filter((r) => r.length > 1).forEach((r) => { s += `<path class="area" fill="url(#${g})" d="${curve(r)}L${r[r.length - 1][0].toFixed(1)} ${H - B}L${r[0][0].toFixed(1)} ${H - B}z"/>`; }); }
          s += rs.map((r) => `<path class="line ${q.dash ? "dash" : ""}" ${q.dash ? "" : `pathLength="1"`} style="stroke:var(${q.color})" d="${curve(r)}"/>`).join(""); const e = q.values.map((v) => v !== null && v !== undefined).lastIndexOf(true); if (e >= 0 && !q.dash) s += `<circle class="halo" style="fill:var(${q.color})" cx="${cx(e)}" cy="${y(q.values[e])}" r="9"/><circle class="end" style="fill:var(${q.color})" cx="${cx(e)}" cy="${y(q.values[e])}" r="5"/>`; pts += `<circle class="pt" data-k="${k}" style="fill:var(${q.color})" r="5.5"/>`; });
      }
      const lab = o.stack ? o.stack.map((i) => i.l) : o.labels, every = Math.ceil(n / Math.max(1, Math.floor((W - L) / (o.wide || 44)))); lab.forEach((t, i) => { if ((n - 1 - i) % every === 0) s += `<text x="${Math.min(cx(i), W - R - 12)}" y="${H - 5}" text-anchor="middle">${esc(t)}</text>`; });
      if (o.stack) s += o.stack.map((it, i) => `<rect class="hit" data-i="${i}" x="${L + step * i}" y="${T - 8}" width="${step}" height="${H - B - T + 8}" rx="8" ${it.href ? `data-go="${esc(it.href)}" tabindex="0" role="link" aria-label="${esc(it.tip.replace(/<[^>]+>/g, " "))}"` : ""}/>`).join("");
      else s += `<line class="guide" y1="${T}" y2="${H - B}"/>${pts}`;
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${defs ? `<defs>${defs}</defs>` : ""}${s}</svg>`;
      G[id] = { o, n, cx, y, tips: o.stack ? o.stack.map((i) => i.tip) : o.tips }; if (!seen.has(id)) { seen.add(id); el.classList.add("draw"); setTimeout(() => el.classList.remove("draw"), 1300); }
    }
  }
  /** Lecture au doigt ou à la souris : infobulle, repère, et grand chiffre du bandeau qui suit. */
  let cur = null, back = null, off;
  function show(id, i) {
    const g = G[id], el = $("#" + id), b = $("#tip"); if (!g || !el || i < 0 || i >= g.n) return; if (cur && cur !== id) hide(); cur = id; el.classList.add("on");
    if (g.o.stack) { el.querySelectorAll(".bar.cur").forEach((x) => x.classList.remove("cur")); el.querySelectorAll(".b" + i).forEach((x) => x.classList.add("cur")); }
    else { const l = $(".guide", el); l.setAttribute("x1", g.cx(i)); l.setAttribute("x2", g.cx(i)); el.querySelectorAll(".pt").forEach((p) => { const v = g.o.series[+p.dataset.k].values[i], ok = v !== null && v !== undefined; p.classList.toggle("show", ok); if (ok) { p.setAttribute("cx", g.cx(i)); p.setAttribute("cy", g.y(v)); } }); }
    if (g.o.hero && g.o.hero[i]) { const v = $("[data-hv]"), s = $("[data-hs]"); if (v && s) { if (!back) back = [v, v.innerHTML, s, s.innerHTML]; v.innerHTML = g.o.hero[i].v; s.innerHTML = g.o.hero[i].s; } }
    if (b && g.tips && !(g.o.hero && innerWidth <= 900)) { b.innerHTML = g.tips[i]; b.hidden = false; const r = b.getBoundingClientRect(), x = el.getBoundingClientRect(), px = x.left + g.cx(i); b.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, px + (px > innerWidth / 2 ? -r.width - 16 : 16))) + "px"; b.style.top = Math.max(8, Math.min(innerHeight - r.height - 8, x.top + 10)) + "px"; }
  }
  function hide() { if (back) { back[0].innerHTML = back[1]; back[2].innerHTML = back[3]; back = null; } const e = cur && $("#" + cur); if (e) e.classList.remove("on"); cur = null; const b = $("#tip"); if (b) b.hidden = true; }
  const at = (e) => { const el = e.target.closest?.(".chart"), g = el && G[el.id]; if (!g) return cur && hide(); const x = e.clientX - el.getBoundingClientRect().left; let k = 0, best = Infinity; for (let i = 0; i < g.n; i++) { const d = Math.abs(g.cx(i) - x); if (d < best) { best = d; k = i; } } show(el.id, k); };
  document.addEventListener("pointermove", at); document.addEventListener("pointerdown", (e) => { clearTimeout(off); at(e); }); document.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") off = setTimeout(hide, 1400); }); document.addEventListener("pointercancel", hide);
  document.addEventListener("scroll", () => { if (cur) hide(); document.body.classList.toggle("scrolled", scrollY > 6); }, { capture: true, passive: true });
  document.addEventListener("focusin", (e) => { const h = e.target.closest?.(".hit"); if (h) show(h.closest(".chart").id, +h.dataset.i); else if (cur && e.target.closest?.("a, button, input, select, textarea, [tabindex='0']")) hide(); });
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(draw, 120); });

  const legend = (l) => `<div class="legend">${l.map(([c, t, k]) => `<span><i class="${k || ""}" style="background:var(${c});color:var(${c})"></i>${esc(t)}</span>`).join("")}</div>`;
  const tipRow = (c, t, v) => `<span class="tr">${c ? `<i style="background:var(${c})"></i>` : ""}${esc(t)}<em>${v}</em></span>`;
  /** Petite tendance, sans axe : décorative, le chiffre est écrit à côté. */
  const spark = (V, color) => { if (V.length < 2) return `<svg class="spark" aria-hidden="true"></svg>`; const lo = Math.min(...V), hi = Math.max(...V), P = V.map((v, i) => [i * 84 / (V.length - 1), hi === lo ? 15 : 27 - 24 * (v - lo) / (hi - lo)]); return `<svg class="spark" viewBox="0 0 84 30" aria-hidden="true"><path style="stroke:var(${color})" d="${curve(P)}"/></svg>`; };
  /** Anneau de répartition et sa liste. rows : [{name, v, color, go, val}], 6 parts au plus, le reste est regroupé. */
  function donut(rows, { label = "", total, fmt = axisE } = {}) {
    let l = rows.filter((r) => r.v > 0).sort((a, b) => b.v - a.v); if (!l.length) return `<p class="muted">Rien à afficher.</p>`; if (l.length > 6) l = [...l.slice(0, 5), { name: "Autres", v: l.slice(5).reduce((a, r) => a + r.v, 0), color: "--neutral" }];
    const T = l.reduce((a, r) => a + r.v, 0), C = 2 * Math.PI * 70, gap = l.length > 1 ? 3 : 0; let a = 0;
    const arcs = l.map((r, i) => { const d = r.v / T * C, x = `<circle class="s s${i}" cx="94" cy="94" r="70" style="stroke:var(${r.color})" stroke-dasharray="${Math.max(1, d - gap).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-a).toFixed(2)}" transform="rotate(-90 94 94)"/>`; a += d; return x; }).join("");
    return `<div class="donut"><svg viewBox="0 0 188 188" role="img" aria-label="${esc(label)}"><circle class="bg" cx="94" cy="94" r="70"/>${arcs}<text class="tot" x="94" y="95">${total === undefined ? fmt(T) : total}</text><text x="94" y="114">${esc(label)}</text></svg><ul>${l.map((r, i) => `<li data-arc="${i}" ${r.go ? `data-go="${esc(r.go)}" style="cursor:pointer"` : ""}><i class="dotg" style="background:var(${r.color})"></i><span class="name" title="${esc(r.name)}">${esc(r.name)}</span><span class="p">${nf(0).format(r.v / T * 100)}${NB}%</span><span class="num">${fmt(r.v)}</span></li>`).join("")}</ul></div>`;
  }
  document.addEventListener("pointerover", (e) => { const l = e.target.closest?.("[data-arc]"); document.querySelectorAll(".donut .cur").forEach((c) => c.classList.remove("cur")); if (l) l.closest(".donut").querySelector(".s" + l.dataset.arc)?.classList.add("cur"); });
  const ring = (p) => { const C = 2 * Math.PI * 27, v = Math.max(0, Math.min(1, p || 0)); return `<svg class="ring" viewBox="0 0 62 62" aria-hidden="true"><circle cx="31" cy="31" r="27"/>${v ? `<circle class="on" cx="31" cy="31" r="27" stroke-dasharray="${(v * C).toFixed(1)} ${C.toFixed(1)}"/>` : ""}<text x="31" y="36">${nf(0).format((p || 0) * 100)}%</text></svg>`; };

  // ------------------------------------------------------------ thème, montants masqués, gestes
  const theme = () => { const t = root.dataset.theme === "light" ? "dark" : "light"; root.dataset.theme = t; keep("aurea-theme", t); return t; };
  const discret = () => keep("aurea-discret", root.classList.toggle("discret") ? "1" : "0");
  /** Nouvelle page : les blocs arrivent en douceur. Une simple mise à jour des chiffres ne bouge pas. */
  let last = null; const enter = (view, key) => { view.querySelectorAll(".tabs .active, .seg [aria-current]").forEach((e) => { const b = e.parentElement, r = e.getBoundingClientRect(), p = b.getBoundingClientRect(); b.scrollLeft += r.left - p.left - (p.width - r.width) / 2; }); if (key === last) return; last = key; seen = new Set(); const n = ++n0; view.classList.remove("enter"); void view.offsetWidth; view.classList.add("enter"); setTimeout(() => { if (n === n0) view.classList.remove("enter"); }, 900); };
  /** Sur téléphone, une fenêtre se ferme en la tirant vers le bas depuis le haut. */
  const sheet = (box, close) => {
    if (!box) return; let y0 = null, dy = 0; const phone = () => matchMedia("(max-width: 900px)").matches;
    box.addEventListener("touchstart", (e) => { y0 = phone() && box.scrollTop <= 0 && e.touches.length === 1 && !e.target.closest("input, select, textarea, .table-wrap, .chart") && (e.touches[0].clientY - box.getBoundingClientRect().top) < 90 ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    box.addEventListener("touchmove", (e) => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); box.style.transition = "none"; box.style.transform = dy ? `translateY(${dy}px)` : ""; if (dy > 4 && e.cancelable) e.preventDefault(); }, { passive: false });
    const end = () => { if (y0 === null) return; y0 = null; box.style.transition = ""; box.style.transform = ""; if (dy > 90) close(); }; box.addEventListener("touchend", end); box.addEventListener("touchcancel", end);
  };
  return { big, chip, tone, av, mono, hue, HUES, chart, draw, reset, hide, legend, tipRow, spark, donut, ring, axisE, theme, discret, enter, sheet };
})();
