/* Aurea Compta : interface locale (aucune dépendance externe). */
"use strict";

// ------------------------------------------------------------------ utilitaires
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const eur = (c) => (c === null || c === undefined || c === "") ? "–" : new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(c / 100);
/** Entrée d'argent en vert, sortie en couleur neutre : le rouge reste réservé aux problèmes. */
const eurSigned = (c) => `<span class="amt ${c > 0 ? "pos" : ""}">${c > 0 ? "+" : ""}${eur(c)}</span>`;
const d = (s) => s ? new Date(s.length === 10 ? s + "T12:00:00" : s).toLocaleDateString("fr-FR") : "";
const today = () => new Date().toISOString().slice(0, 10);
const thisMonth = () => new Date().toISOString().slice(0, 7);
const toCents = (v) => { if (v === "" || v === null || v === undefined) return null; const n = String(v).replace(/\s/g, "").replace(",", "."); if (isNaN(Number(n))) throw new Error("Montant invalide : " + v); return Math.round(Number(n) * 100); };
const centsToInput = (c) => (c === null || c === undefined) ? "" : (c / 100).toFixed(2).replace(".", ",");

const ICONS = {"play": "<path d=\"M7 4.5v15l12-7.5z\"/>", "home": "<path d=\"M3 10.5 12 3l9 7.5\"/><path d=\"M5 9.5V21h14V9.5\"/><path d=\"M10 21v-6h4v6\"/>", "bank": "<path d=\"M3 21h18\"/><path d=\"M5 21v-9M9.5 21v-9M14.5 21v-9M19 21v-9\"/><path d=\"M2 9.5 12 3l10 6.5z\"/>", "invoice": "<path d=\"M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z\"/><path d=\"M14 3v6h6M8 13h8M8 17h5\"/>", "card": "<rect x=\"2.5\" y=\"5\" width=\"19\" height=\"14\" rx=\"2\"/><path d=\"M2.5 10h19M6 15h4\"/>", "user": "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21a8 8 0 0 1 16 0\"/>", "percent": "<path d=\"M19 5 5 19\"/><circle cx=\"6.5\" cy=\"6.5\" r=\"2.5\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"2.5\"/>", "book": "<path d=\"M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z\"/><path d=\"M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z\"/>", "archive": "<rect x=\"2\" y=\"3\" width=\"20\" height=\"5\" rx=\"1\"/><path d=\"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4\"/>", "sliders": "<path d=\"M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6\"/>", "search": "<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/>", "sparkles": "<path d=\"M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8z\"/><path d=\"M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2-2.2-.8 2.2-.8z\"/>", "moon": "<path d=\"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z\"/>", "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/>", "menu": "<path d=\"M4 6h16M4 12h16M4 18h16\"/>", "x": "<path d=\"M18 6 6 18M6 6l12 12\"/>", "external": "<path d=\"M15 3h6v6M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5\"/>", "upload": "<path d=\"M12 16V4M7 9l5-5 5 5\"/><path d=\"M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3\"/>", "download": "<path d=\"M12 4v12M7 11l5 5 5-5\"/><path d=\"M4 20h16\"/>", "sync": "<path d=\"M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8\"/><path d=\"M21 3v5h-5M3 21v-5h5\"/>", "check": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m8 12 3 3 5-6\"/>", "alert": "<path d=\"M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z\"/><path d=\"M12 9v4M12 17h.01\"/>", "info": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 16v-4M12 8h.01\"/>", "wallet": "<path d=\"M20 7H5a2 2 0 0 1 0-4h13v4\"/><path d=\"M3 5v14a2 2 0 0 0 2 2h15V7\"/><circle cx=\"16\" cy=\"14\" r=\"1.2\"/>", "up": "<path d=\"m3 17 6-6 4 4 8-8\"/><path d=\"M14 7h7v7\"/>", "down": "<path d=\"m3 7 6 6 4-4 8 8\"/><path d=\"M14 17h7v-7\"/>", "scale": "<path d=\"M12 3v18M7 21h10M5 7h14\"/><path d=\"M5 7 2 14a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z\"/>", "inbox": "<path d=\"M22 12h-6l-2 3h-4l-2-3H2\"/><path d=\"M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z\"/>", "more": "<circle cx=\"5\" cy=\"12\" r=\"1.2\"/><circle cx=\"12\" cy=\"12\" r=\"1.2\"/><circle cx=\"19\" cy=\"12\" r=\"1.2\"/>", "plus": "<path d=\"M12 5v14M5 12h14\"/>", "calendar": "<rect x=\"3\" y=\"4.5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 9.5h18M8 3v3M16 3v3\"/>", "route": "<circle cx=\"6\" cy=\"19\" r=\"3\"/><circle cx=\"18\" cy=\"5\" r=\"3\"/><path d=\"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15\"/>", "scooter": "<circle cx=\"5.5\" cy=\"17.5\" r=\"2.5\"/><circle cx=\"18.5\" cy=\"17.5\" r=\"2.5\"/><path d=\"M8 17.5h8l2-6h-4l-2 6M15 5h2l2 6.5M3 13h6\"/>", "file": "<path d=\"M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z\"/><path d=\"M14 3v6h6\"/>", "eye": "<path d=\"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>", "chevron": "<path d=\"m9 5 7 7-7 7\"/>"};
// Sprite SVG unique (icônes au trait, style Lucide) : utilisé par le gabarit et par les vues.
document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("")}</svg>`);
const ic = (name, label) => `<svg class="icon" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><use href="#i-${name}"/></svg>`;
const emptyState = (text, icon = "inbox") => `<div class="empty">${ic(icon)}<div>${text}</div></div>`;

// Les chemins « /api/xxx » de l'interface correspondent à l'API REST WordPress « aurea/v1/xxx ».
function restUrl(path, withNonce = false) {
  const [p, qs] = path.replace(/^\/api\//, "").split("?");
  let u = AC.root + p;
  const extra = [qs, withNonce ? "_wpnonce=" + AC.nonce : ""].filter(Boolean).join("&");
  if (extra) u += (u.includes("?") ? "&" : "?") + extra;
  return u;
}
// Liens de téléchargement (PDF, ZIP, justificatifs) : authentifiés par le jeton WordPress.
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("a[href^='/api/']");
  if (a) a.href = restUrl(a.getAttribute("href"), true);
}, true);

async function api(path, opts = {}) {
  if (!opts.method && AC.first && path in AC.first) { const v = AC.first[path]; delete AC.first[path]; return v; } // joint à la page : évite un appel à l'ouverture
  path = restUrl(path);
  const { quiet, ...rest } = opts, o = { credentials: "same-origin", ...rest, headers: { ...(opts.headers || {}) } };
  if (o.body && !(o.body instanceof FormData)) { o.headers["Content-Type"] = "application/json"; o.body = JSON.stringify(o.body); }
  const r = await Socle.call((n) => fetch(path, { ...o, headers: { ...o.headers, "X-WP-Nonce": n } }), !!o.method && o.method !== "GET" && !quiet);
  if (!r.ok) {
    let msg = r.statusText;
    try { const j = await r.json(); msg = typeof j.detail === "string" ? j.detail : (j.message || JSON.stringify(j.detail)); } catch (e) { /* ignore */ }
    if (r.status === 401 || r.status === 403) msg = "Session expirée, reconnexion…";
    throw new Error(msg);
  }
  const ct = r.headers.get("content-type") || "";
  return ct.includes("json") ? r.json() : r;
}
const post = (p, body) => api(p, { method: "POST", body: body || {} });
const put = (p, body) => api(p, { method: "PUT", body });
const del = (p) => api(p, { method: "DELETE" });

function toast(msg, err = false) {
  const t = document.createElement("div");
  t.className = "toast" + (err ? " err" : "");
  t.setAttribute("role", err ? "alert" : "status");
  t.innerHTML = ic(err ? "alert" : "check") + `<span>${esc(msg)}</span>`;
  $$("#toasts > .toast:not(.undo)").forEach((x) => x.remove()); // un seul message à la fois, « Annuler » reste
  $("#toasts").appendChild(t);
  setTimeout(() => t.remove(), err ? 7000 : 3500);
}
async function run(fn, okMsg) {
  Socle.start();
  try { const r = await fn(); if (okMsg) Socle.done(okMsg, refreshView); return r; } catch (e) { toast(e.message, true); throw e; }
}
let lastFocus = null;
function openDrawer(html) {
  if (!$("#drawer").classList.contains("open")) lastFocus = document.activeElement;
  $("#drawer-body").innerHTML = html;
  const h = $("#drawer-body h2"); if (h) h.id = "drawer-title";
  $("#drawer").classList.add("open"); $("#drawer").setAttribute("aria-hidden", "false");
  $("#drawer .drawer-panel").scrollTop = 0;
  setTimeout(() => $("#drawer .close").focus({ preventScroll: true }), 30);
}
function closeDrawer() {
  if (!$("#drawer").classList.contains("open")) return;
  $("#drawer").classList.remove("open"); $("#drawer").setAttribute("aria-hidden", "true");
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}
function toggleSidebar(force) {
  const sb = $("#sidebar"); const open = force === undefined ? !sb.classList.contains("open") : force;
  sb.classList.toggle("open", open);
  $(".menu").setAttribute("aria-expanded", String(open));
  let scrim = $(".scrim");
  if (open && !scrim) { scrim = document.createElement("div"); scrim.className = "scrim"; scrim.onclick = () => toggleSidebar(false); document.body.appendChild(scrim); }
  if (!open && scrim) scrim.remove();
}
$("#drawer").addEventListener("click", (e) => { if (e.target.id === "drawer") closeDrawer(); });
function openModal(html) { $("#modal-body").innerHTML = html; $("#modal").classList.add("open"); setTimeout(() => { const f = $("#modal-body input, #modal-body select, #modal-body button"); if (f) f.focus(); }, 30); }
function closeModal() { $("#modal").classList.remove("open"); }
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeDrawer(); closeModal(); toggleSidebar(false); }
  if (e.key === "Enter" && e.target.matches && e.target.matches("tr.click, .card.link")) e.target.click();
  if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
});
function formData(form) {
  const o = {};
  $$("[name]", form).forEach((el) => { o[el.name] = el.type === "checkbox" ? el.checked : el.value; });
  return o;
}
function setActions(html) { $("#top-actions").innerHTML = html || ""; }
function themeIcon() { const b = $("#theme-btn"); if (b) b.innerHTML = ic(document.documentElement.dataset.theme === "light" ? "moon" : "sun"); }
UI.sheet($("#modal-body"), closeModal); UI.sheet($("#drawer .drawer-panel"), closeDrawer);

const STATUS = {
  a_traiter: ["À catégoriser", "b-warn"], propose: ["Proposition", "b-info"], rapproche: ["Rapprochée", "b-ok"], ignore: ["Ignorée", ""],
  importe: ["Importée", "b-info"], propose_ia: ["Proposée par l'IA", "b-ai"], a_valider: ["À valider", "b-warn"], valide: ["Validée", "b-ok"],
  brouillon: ["Provisoire", "b-warn"], emise: ["Émise", ""], annulee: ["Annulée", "b-bad"],
  payee: ["Payée", "b-ok"], partielle: ["Partiellement payée", "b-warn"], impayee: ["Impayée", "b-bad"], rembourse: ["Remboursé", "b-ok"], impute: ["Imputé", "b-info"],
  preparee: ["Préparée", "b-info"], validee: ["Validée", "b-ok"], deposee: ["Déposée", "b-ok"],
  bloquant: ["Bloquant", "b-bad"], a_verifier: ["À vérifier", "b-warn"], info: ["Info", "b-info"],
};
const badge = (s) => { const [l, c] = STATUS[s] || [s, ""]; return `<span class="badge ${c}">${esc(l)}</span>`; };
const OP_TYPES = { card: "Carte", direct_debit: "Prélèvement", transfer: "Virement émis", income: "Virement reçu", qonto_fee: "Frais Qonto", check: "Chèque", recall: "Rappel de virement", swift_income: "Virement international reçu" };
const PAYMENT = { qonto: "Compte Qonto", perso: "Payée personnellement", a_payer: "À payer" };
const REGIMES = { fr: "TVA française", sans_tva: "Sans TVA", autoliquidation_ue: "Autoliquidation (fournisseur UE)", autoliquidation_hors_ue: "Autoliquidation (hors UE)" };

let CACHE = { categories: null, accounts: null };
async function categories() { return CACHE.categories ||= await api("/api/categories"); }
async function accountsList() { return CACHE.accounts ||= await api("/api/accounts"); }

function entriesHtml(entries) {
  if (!entries || !entries.length) return `<p class="muted small">Aucune écriture.</p>`;
  return entries.filter(Boolean).map((e) => `
    <div class="entry"><div class="entry-head"><span><b>${esc(e.journal)}</b> · ${d(e.date)} · ${esc(e.label)}</span>
      <span>${e.number ? `<span class="mono">${esc(e.number)}</span>` : ""} ${badge(e.status)}</span></div>
      <table>${e.lines.map((l) => `<tr><td class="mono">${esc(l.account)}</td><td>${esc(l.account_label || "")}${l.aux ? ` <span class="muted">· ${esc(l.aux)}</span>` : ""}</td>
        <td class="num">${l.debit_cents ? eur(l.debit_cents) : ""}</td><td class="num">${l.credit_cents ? eur(l.credit_cents) : ""}</td></tr>`).join("")}</table></div>`).join("");
}
function issuesHtml(issues, empty = "Aucun problème à corriger.") {
  if (!issues.length) return `<div class="alert ok">${empty}</div>`;
  return `<div class="panel"><ul class="issues">${issues.map((i) => `<li>${badge(i.niveau)}<span style="flex:1">${esc(i.message)}</span>${(i.actions || []).map((x) => `<button class="sm ghost" onclick="issueAction(${ref(x)}, this)">${esc(x.label)}</button>`).join(" ")}${i.lien ? `<a href="${i.lien}" onclick="closeDrawer();closeModal()">Corriger</a>` : ""}</li>`).join("")}</ul></div>`;
}
async function issueAction(x, btn) {
  if (x.confirm && !confirm(x.confirm)) return;
  await run(() => post(x.url, x.body || {}), x.done || "Enregistré");
  const li = btn.closest("li"); if (li) li.remove();
  if (x.reload) refreshView();
}
function docLink(doc) { return doc ? `<a class="doc-link" href="/api/documents/${doc.id}/file" target="_blank">${ic("file")}${esc(doc.original_name || "Justificatif")}</a>` : `<span class="badge b-warn">Justificatif manquant</span>`; }

// ------------------------------------------------------------------ routeur
const ROUTES = {};
const TITLES = { "": "Vue d'ensemble", operations: "Opérations", banque: "Opérations", recettes: "Recettes et factures clients", depenses: "Opérations",
  associe: "Apports personnels et compte courant", tva: "TVA", echeances: "Échéances et obligations", comptabilite: "Comptabilité et écritures", cloture: "Clôture annuelle et exports", parametres: "Paramètres" };
// Paramètres de l'adresse : réduits aux caractères attendus (un lien piégé ne peut pas injecter de code). « q » est du texte libre, toujours échappé.
function params() { const q = location.hash.split("?")[1] || ""; return Object.fromEntries([...new URLSearchParams(q)].map(([k, v]) => [k, k === "q" ? v : v.replace(/[^\w.:-]/g, "")])); }
// Données passées à un bouton : gardées en mémoire et désignées par un numéro, jamais recopiées dans le code HTML.
const REG = [];
const ref = (v) => `REG[${REG.push(v) - 1}]`;
async function route(keepOverlay = false) {
  if (keepOverlay !== true) { closeDrawer(); closeModal(); }
  const name = (location.hash.replace(/^#\/?/, "").split("?")[0]) || "";
  const navName = ["banque", "depenses"].includes(name) ? "operations" : name;
  $$("#nav a, .bottom-nav a").forEach((a) => { if (a.dataset.route === navName) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  $("#page-title").textContent = TITLES[name] || "";
  toggleSidebar(false);
  UI.reset();
  if (keepOverlay !== true) setActions(""), $("#view").innerHTML = `<div class="skeleton" aria-busy="true" aria-label="Chargement"><div></div><div></div><div></div></div>`;
  try { await (ROUTES[name] || ROUTES[""])(params()); } catch (e) { $("#view").innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; }
  UI.enter($("#view"), location.hash); UI.draw();
  if (ROUTES[name] && name) refreshCounts();
}
window.addEventListener("hashchange", () => { if (Tri.on && !/[?&]tri=1/.test(location.hash)) Tri.close(true); route(); });
let BADGE = 0;
async function refreshCounts(known) {
  try {
    const o = known || await api("/api/overview"); BADGE = o.pastille || 0; Socle.badge(BADGE);
    $("#c-operations").textContent = o.a_verifier.operations || "";
    $("#b-operations").textContent = $("#c-operations").textContent;
    const prov = o.parametres_provisoires;
    $("#banner").innerHTML = (o.mode_demo ? `<div class="alert info">Mode démonstration : données fictives séparées de votre base réelle.</div>` : "") +
      (prov.length ? `<div class="alert warn">${ic("alert")}<span>Paramètres provisoires utilisés (${prov.map((p) => p === "tax" ? "régimes fiscaux" : "société").join(", ")}). <a href="#/parametres">Les confirmer</a></span></div>` : "");
  } catch (e) { /* ignore */ }
}

// ------------------------------------------------------------------ vue d'ensemble
const kpi = (href, icon, label, value, sub, cls = "") => `<div class="card link ${cls}" role="link" tabindex="0" onclick="location.hash='${href}'"><div class="label">${ic(icon)}${label}</div><div class="value">${value}</div><div class="sub">${sub}</div></div>`;
const EYE = `<button class="ghost icon eye" onclick="UI.discret()" aria-label="Masquer ou afficher les montants" title="Masquer ou afficher les montants">${ic("eye")}</button>`;
const eur0 = (c) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(c / 100) + "\u00a0€";
const monthName = (m, o = { month: "long", year: "numeric" }) => { const t = new Date(m + "-15T12:00:00").toLocaleDateString("fr-FR", o).replace(".", ""); return t[0].toUpperCase() + t.slice(1); };
const PERIODS = [[31, "1 mois"], [92, "3 mois"], [183, "6 mois"], [365, "1 an"]];
let HOME = null;
/** Bandeau de l'accueil : solde de la banque et sa courbe sur la période choisie. */
function bankHero(days) {
  const { o, t } = HOME, all = t ? t.solde : [], l = all.slice(-days), src = `<span>${esc(o.solde_source)}</span>`, chip = (v, txt) => `${UI.chip(v, eurPlus(v))}<span>${txt}</span>`;
  const day = (x) => new Date(x.date + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  HOME.days = days;
  return `<section class="hero-panel" id="bank-hero"><div class="hero-top"><div><div class="hero-label">Solde bancaire${EYE}</div><div class="hero-value" data-hv>${UI.big(o.solde_bancaire_cents)}</div>
      <div class="hero-sub" data-hs>${l.length > 1 ? chip(l[l.length - 1].cents - l[0].cents, `sur ${PERIODS.find((x) => x[0] === days)[1]}`) : ""}${src}</div></div></div>
    ${l.length > 1 ? UI.chart("c-bank", { lead: true, wide: 74, label: "Solde bancaire jour par jour", labels: l.map((x) => new Date(x.date + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" }).replace(".", "")), series: [{ color: "--curve", area: true, values: l.map((x) => x.cents) }],
      hero: l.map((x) => ({ v: UI.big(x.cents), s: `<b>${day(x)}</b>` })), tips: l.map((x, i) => `<b>${day(x)}</b>${UI.tipRow("--curve", "Solde", eur(x.cents))}${i ? UI.tipRow("", "Mouvement du jour", eurPlus(x.cents - l[i - 1].cents)) : ""}`) }) : ""}
    ${all.length > 31 ? `<div class="hero-foot"><span class="small muted">Calculé depuis vos opérations Qonto</span><div class="seg">${PERIODS.filter(([n], i) => !i || all.length > PERIODS[i - 1][0]).map(([n, txt]) => `<button class="btn sm" ${n === days ? 'aria-current="true"' : ""} onclick="bankPeriod(${n})">${txt}</button>`).join("")}</div></div>` : ""}</section>`;
}
const eurPlus = (c) => (c > 0 ? "+" : "") + eur(c);
function bankPeriod(days) { const mois = HOME.chart; UI.reset(); $("#bank-hero").outerHTML = bankHero(days); if (mois) mois(); UI.draw(); }
ROUTES[""] = async (p = {}) => {
  const [o, t] = await Promise.all([api("/api/overview"), api("/api/overview/trends").catch(() => null)]);
  setActions(`<button onclick="syncQonto()">${ic("sync")}Synchroniser Qonto</button><button onclick="location.hash='#/comptabilite?tab=mois'">${ic("check")}Vérifier le mois</button>`);
  const tva = o.tva || {};
  const tvaVal = tva.credit_cents ? eur(tva.credit_cents) : eur(tva.a_payer_cents || 0);
  const todo = o.a_verifier;
  const totalTodo = todo.operations + todo.depenses + todo.justificatifs_manquants + todo.pieces_non_traitees;
  const old = !o.dernier_export_complet || (Date.now() - new Date(o.dernier_export_complet)) > 35 * 864e5;
  const line = (href, icon, col, title, sub, n) => `<a href="${href}">${UI.av(ic(icon), col)}<span class="t">${title}<small>${sub}</small></span>${n ? `<span class="n">${n}</span>` : ""}<svg class="icon go" aria-hidden="true"><use href="#i-chevron"/></svg></a>`;
  const mois = t ? t.mois : [], active = mois.some((m) => m.recettes_cents || m.depenses_cents), res = mois.reduce((a, m) => a + m.resultat_cents, 0);
  const chart = () => UI.chart("c-mois", { wide: 40, label: "Recettes et dépenses par mois", stack: mois.map((m) => ({ l: monthName(m.month, { month: "short" }), parts: [["--bar", m.recettes_cents], ["--neutral", -m.depenses_cents]],
    tip: `<b>${monthName(m.month)}</b>${UI.tipRow("--bar", "Recettes", eur(m.recettes_cents))}${UI.tipRow("--neutral", "Dépenses", eur(m.depenses_cents))}${UI.tipRow("", "Résultat", eurPlus(m.resultat_cents))}` })) });
  HOME = { o, t, chart: active ? chart : null, days: HOME && HOME.days || 365 };
  refreshCounts(o);
  $("#view").innerHTML = `${Socle.invite()}
    ${bankHero(HOME.days)}
    ${Socle.filmCard(today(), "Chiffre d'affaires, meilleur mois, clients et dépenses")}
    <div class="cards">
      ${kpi("#/recettes", "up", "Recettes de l'exercice (HT)", eur(o.recettes_cents), `Facturé du ${d(o.exercice.start_date)} au ${d(o.exercice.end_date)}`)}
      ${kpi("#/operations?tab=depenses", "down", "Dépenses de l'exercice (HT)", eur(o.depenses_cents), "Charges comptables, amortissements compris")}
      ${kpi("#/cloture?tab=impot", "scale", "Résultat provisoire", `<span class="${o.resultat_cents < 0 ? "neg" : ""}">${eur(o.resultat_cents)}</span>`, (o.resultat_cents >= 0 ? "Bénéficiaire" : "Déficitaire") + " avant impôt")}
      ${kpi("#/tva", "percent", tva.credit_cents ? "Crédit de TVA estimé" : "TVA estimée à payer", tvaVal, "Période " + esc(tva.periode || ""))}
      ${kpi("#/associe", "user", "Apports non remboursés", eur(o.apports_non_rembourses_cents), "Somme due par la société")}
      ${kpi("#/operations", "inbox", "Opérations à vérifier", String(totalTodo), totalTodo ? `${todo.operations} opération(s), ${todo.depenses} dépense(s), ${todo.justificatifs_manquants} justificatif(s) manquant(s)` : "Tout est à jour")}
    </div>
    <div class="split"><div class="panel" id="todo"><h2 class="ph">À faire</h2><div class="todo">
      ${todo.operations ? line("#/operations?tri=1", "bank", "--g-bourse", "Opérations à catégoriser", "Les trier à la chaîne, une par une", todo.operations) : ""}
      ${todo.depenses ? line("#/operations?tab=depenses&status=a_valider", "card", "--g-immobilier", "Dépenses à valider", "Les écritures sont prêtes", todo.depenses) : ""}
      ${todo.justificatifs_manquants ? line("#/operations?tab=depenses", "file", "--g-banque", "Dépenses sans justificatif", "Ajoutez la facture ou déclarez la perdue", todo.justificatifs_manquants) : ""}
      ${todo.pieces_non_traitees ? line("#/operations?tab=pieces", "upload", "--g-crypto", "Justificatifs à rattacher", "Déposés, pas encore liés à une opération", todo.pieces_non_traitees) : ""}
      ${old ? line("#/cloture?tab=sauvegardes", "archive", "--g-proche", "Télécharger une archive complète", o.dernier_export_complet ? `La dernière date du ${d(o.dernier_export_complet)}` : "Aucune copie hors de l'hébergement pour l'instant") : ""}
      ${!totalTodo ? `<a href="#/comptabilite?tab=mois">${UI.av(ic("check"), "--ok")}<span class="t">Tout est à jour<small>Vous pouvez vérifier le mois</small></span><svg class="icon go" aria-hidden="true"><use href="#i-chevron"/></svg></a>` : ""}
    </div></div>
    <div class="panel"><h2 class="ph">Prochaines échéances</h2><div class="todo" id="next-deadlines"><p class="muted small" style="margin:8px 20px 20px">Aucune échéance dans les 45 jours.</p></div></div></div>
    ${active ? `<div class="chart-panel"><div class="chart-head"><h2>Recettes et dépenses, 12 derniers mois</h2>${UI.chip(res, `Résultat ${eur0(res)}`)}</div>${chart()}${UI.legend([["--bar", "Recettes HT", "sq"], ["--neutral", "Dépenses HT", "sq"]])}</div>` : ""}
    <p class="muted small" style="margin-top:20px">${o.sync.enabled ? `Synchronisation Qonto automatique active. Dernière synchronisation : ${o.sync.last_sync ? new Date(o.sync.last_sync).toLocaleString("fr-FR") : "jamais"}.` : "Synchronisation Qonto non configurée : <a href='#/parametres?tab=qonto'>configurer</a> ou importer un CSV dans Banque."}
    ${o.sync.last_error ? `<br><span class="neg">${esc(o.sync.last_error)}</span>` : ""}</p>
    <p class="muted small">Trésorerie et résultat sont différents : le résultat tient compte des factures non encaissées, des dettes et des amortissements ; la trésorerie est l'argent disponible.</p>`;
  loadNextDeadlines(); homeClosing();
  if (p.film) Socle.play();
};
/** « Votre année en images ». */
async function yearFilm(y) {
  const r = await api(`/api/year/${y}`), sum = (k) => r.mois.reduce((a, m) => a + m[k], 0), ca = sum("recettes_cents"), dep = sum("depenses_cents"), res = sum("resultat_cents"), best = [...r.mois].sort((a, b) => b.recettes_cents - a.recettes_cents)[0], partial = today() < `${y}-12-31`, one = (k) => r.mois.map((m) => [monthName(m.month, { month: "narrow" }).toUpperCase(), m[k]]);
  if (!ca && !dep) return null; const big = (v) => `<p class="film-big">${UI.big(v)}</p>`, worked = r.mois.filter((m) => m.recettes_cents > 0).length;
  return [{ over: "Aurea Compta", title: `Votre année ${y} en images`, html: `<p>Quelques pages pour revoir ce que votre société a accompli.${partial ? " Les chiffres sont arrêtés à aujourd'hui." : ""}</p>`, tint: "--gold" },
    ca ? { over: "Chiffre d'affaires", title: "Vous avez facturé, hors taxes", html: `${big(ca)}${Socle.bars(one("recettes_cents"))}<p>${worked} mois avec des ventes sur 12.</p>`, tint: "--g-bourse" } : null,
    ca && worked > 1 ? { over: "Votre meilleur mois", title: monthName(best.month, { month: "long" }).replace(/^./, (c) => c.toUpperCase()), html: `${big(best.recettes_cents)}<p>Soit ${Math.round(best.recettes_cents / ca * 100)} % de l'année en un seul mois.</p>`, tint: "--g-epargne" } : null,
    r.clients.length ? { over: "Vos clients", title: r.clients.length > 1 ? `${r.clients[0].name} arrive en tête` : `${r.clients[0].name} vous a fait confiance`, html: Socle.top(r.clients.map((c) => [c.name, +c.cents, eur0(+c.cents)])), tint: "--g-crypto" } : null,
    r.categories.length ? { over: "Où est parti l'argent", title: `${eur0(dep)} de dépenses, hors taxes`, html: `${Socle.top(r.categories.map((c) => [c.name, +c.cents, eur0(+c.cents)]))}${r.abonnements ? `<p>Vos abonnements en cours pèsent ${eur0(r.abonnements)} TTC sur une année pleine.</p>` : ""}`, tint: "--g-immobilier" } : null,
    { over: "Ce qu'il reste", title: res >= 0 ? "Bénéfice avant impôt" : "Perte de l'année", html: `${big(res)}<p>${ca ? `Pour 100 € facturés, ${Math.abs(Math.round(res / ca * 100))} € ${res >= 0 ? "restent à la société" : "de perte"} avant l'impôt.` : "Une année d'investissement avant les premières ventes."}</p>`, tint: res >= 0 ? "--g-epargne" : "--g-proche" },
    { over: "Et derrière les chiffres", title: `${r.operations} opérations rangées, ${r.factures} facture${r.factures > 1 ? "s" : ""} émise${r.factures > 1 ? "s" : ""}`, html: `<p>Tout est classé et prêt pour la clôture. Belle année ${y + 1} !</p>`, tint: "--g-banque" }].filter(Boolean);
}
async function loadNextDeadlines() {
  const box = $("#next-deadlines"); if (!box) return;
  const c = await api("/api/calendar").catch(() => null); if (!c) return;
  const next = c.items.filter((it) => !it.done && it.days <= 45).slice(0, 4);
  const nav = $("#c-echeances"); if (nav) nav.textContent = c.items.filter((it) => !it.done && it.days <= 15).length || "";
  if (!next.length || !document.contains(box)) return;
  box.innerHTML = next.map((it) => { const [n, m] = new Date(it.due + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" }).split(" "); return `<a href="${it.link && it.link.startsWith("#") ? esc(it.link) : "#/echeances"}"><span class="av day ${it.state}" aria-hidden="true"><b>${n}</b>${m}</span><span class="t">${esc(it.title)}<small>${it.days < 0 ? `En retard de ${-it.days} j` : it.days === 0 ? "Aujourd'hui" : `Dans ${it.days} j`}</small></span><svg class="icon go" aria-hidden="true"><use href="#i-chevron"/></svg></a>`; }).join("") + `<a href="#/echeances"><span class="t small muted">Toutes les échéances</span><svg class="icon go" aria-hidden="true"><use href="#i-chevron"/></svg></a>`;
}
async function syncQonto(full = false) {
  toast("Synchronisation en cours…");
  const r = await run(() => post("/api/qonto/sync" + (full ? "?full=true" : "")));
  toast(`${r.imported} nouvelle(s) opération(s), ${r.duplicates} déjà connue(s), ${r.attachments} justificatif(s).`);
  if (r.skipped) toast(`${r.skipped} opération(s) hors de vos exercices comptables n'ont pas été importées : vérifiez Paramètres, Exercices.`, true);
  if (r.attachments_remaining) { toast(`Récupération de ${r.attachments_remaining} justificatif(s) Qonto…`); await fetchQontoDocs(); return; }
  route();
}

// ------------------------------------------------------------------ banque
// ------------------------------------------------------------------ opérations (banque, dépenses, justificatifs, frais kilométriques)
// Champ de fichier en français, au style de l'application (remplace le bouton natif « Choose File »).
const fileField = (name, label = "Ajouter un justificatif", accept = ".pdf,image/*") => `<label class="file-field">
  <input type="file" name="${name}" accept="${accept}" class="sr-only" onchange="this.closest('.file-field').classList.toggle('has-file', !!this.files[0]); this.closest('.file-field').querySelector('.file-name').textContent = this.files[0] ? this.files[0].name : 'PDF, JPG ou PNG'">
  ${ic("upload")}<span class="file-btn">${label}</span><span class="file-name">PDF, JPG ou PNG</span></label>`;
// Bouton qui ajoute directement un justificatif à une opération ou une dépense.
const attachButton = (kind, id, small = false) => `<label class="attach-btn ${small ? "sm" : ""}" onclick="event.stopPropagation()" title="Ajouter le justificatif">
  <input type="file" accept=".pdf,image/*" class="sr-only" onchange="attachFile('${kind}', ${id}, this)">${ic("upload")}<span>${small ? "Ajouter" : "Ajouter le justificatif"}</span></label>`;
async function attachFile(kind, id, input) {
  if (!input.files[0]) return;
  const fd = new FormData(); fd.append("file", input.files[0]);
  await run(() => api(`/api/${kind === "tx" ? "transactions" : "expenses"}/${id}/document`, { method: "POST", body: fd }), "Justificatif ajouté");
  if ($("#drawer").classList.contains("open")) { kind === "tx" ? openTx(id) : openExpense(id); }
  refreshView();
}
// Remboursement reçu d'un fournisseur : montant affiché en vert, en déduction des charges.
const expAmt = (x, c) => x.ttc_cents < 0 && c ? `<span class="pos">+${eur(-c)}</span>` : eur(Math.abs(c) ? c : 0);
const netAmt = (c) => c < 0 ? `<span class="pos">+${eur(-c)}</span>` : eur(c);
// Justificatif d'une dépense : présent, déclaré perdu, non requis (relevé bancaire, IK, perso) ou à ajouter.
const expDocCell = (x) => x.document_id
  ? `<a class="doc-ok" href="/api/documents/${x.document_id}/file" target="_blank" onclick="event.stopPropagation()" title="Voir le justificatif">${ic("file")}</a>`
  : x.doc_status === "perdu" ? `<span class="badge plain" title="${esc(x.doc_note || "Justificatif perdu")}">Perdu</span>`
  : ["personnel", "ik"].includes(x.rule) ? ""
  : (x.code === "banque" && !Number(x.vat_cents)) ? `<span class="badge plain" title="Frais bancaire sans TVA : le relevé Qonto suffit">Relevé</span>`
  : `<span class="doc-actions">${attachButton("exp", x.id, true)}<button type="button" class="link-btn" onclick="event.stopPropagation();lostForm(${x.id})" title="Justificatif perdu">Perdu ?</button></span>`;
function lostForm(id) {
  openModal(`<h2 style="margin-top:0">Justificatif perdu</h2>
    <p class="small">La dépense reste déductible du résultat si elle est professionnelle et prouvée par le paiement. En revanche, <b>sans facture, la TVA ne peut pas être récupérée</b> (article 271 du CGI) : elle sera ajoutée au coût de la dépense. Si vous retrouvez la facture, ajoutez-la : la TVA redeviendra récupérable.</p>
    <p class="small muted">Conseil : demandez un duplicata au fournisseur (la plupart des factures se retéléchargent depuis leur espace client).</p>
    <form id="lostf"><div class="field"><label>Explication (conservée dans le dossier)</label><textarea name="note" rows="2" placeholder="Ex. ticket de caisse égaré, achat professionnel du 12 mars"></textarea></div>
    <label class="check"><input type="checkbox" name="drop_vat" checked> Ne pas récupérer la TVA de cette dépense (obligatoire sans facture)</label>
    <div class="toolbar" style="margin-top:14px"><button class="primary" type="submit">Confirmer</button><button type="button" class="ghost" onclick="closeModal()">Annuler</button></div></form>`);
  $("#lostf").onsubmit = async (e) => { e.preventDefault(); const f = formData(e.target);
    await run(() => post(`/api/expenses/${id}/lost`, { note: f.note, drop_vat: !!f.drop_vat }), "Justificatif déclaré perdu");
    closeModal(); if ($("#drawer").classList.contains("open")) openExpense(id); refreshView(); };
}
async function unlost(id) { await run(() => post(`/api/expenses/${id}/unlost`), "Justificatif de nouveau attendu"); openExpense(id); refreshView(); }
async function validateAllExpenses(n) {
  if (!confirm(`Valider les ${n} dépense(s) à valider ? Les écritures seront figées (une correction passera par une contre-passation).`)) return;
  const r = await run(() => post("/api/expenses/validate", {}));
  toast(`${r.validated} dépense(s) validée(s)`); r.errors.forEach((m) => toast(m, true)); refreshView();
}
const docCell = (t) => t.document_id
  ? `<a class="doc-ok" href="/api/documents/${t.document_id}/file" target="_blank" onclick="event.stopPropagation()" title="Voir le justificatif">${ic("file")}<span class="sr-only">Justificatif</span></a>`
  : t.doc_status === "perdu" ? `<span class="badge plain">Perdu</span>` : t.doc_status === "releve" ? `<span class="badge plain" title="Le relevé Qonto suffit">Relevé</span>`
  : (t.attachment_count ? `<span class="badge b-info" title="Justificatif présent dans Qonto, en cours de récupération">Qonto</span>` : (t.needs_document ? attachButton("tx", t.id, true) : ""));

const OPS_TABS = { a_traiter: "À traiter", toutes: "Toutes les opérations", depenses: "Dépenses et notes de frais", abonnements: "Abonnements", pieces: "Justificatifs déposés", km: "Frais kilométriques" };
ROUTES.operations = async (p) => {
  const tab = p.tab || "a_traiter";
  setActions(`<button onclick="syncQonto()">${ic("sync")}Synchroniser Qonto</button>
    <button onclick="$('#up').click()">${ic("upload")}Déposer des justificatifs</button><input type="file" id="up" multiple accept=".pdf,image/*" hidden onchange="uploadDocs(this.files)">
    <button onclick="addMenu()">${ic("plus")}Importer ou saisir</button>`);
  const counts = await api("/api/overview").catch(() => null);
  const n = counts ? counts.a_verifier : {};
  const badgeN = (k) => { const v = { a_traiter: n.operations, depenses: n.depenses, pieces: n.pieces_non_traitees }[k]; return v ? ` <span class="count">${v}</span>` : ""; };
  $("#view").innerHTML = `<div class="tabs" role="tablist">${Object.entries(OPS_TABS).map(([k, l]) => `<button role="tab" aria-selected="${k === tab}" class="${k === tab ? "active" : ""}" onclick="location.hash='#/operations?tab=${k}'">${l}${badgeN(k)}</button>`).join("")}</div><div id="tab"></div>`;
  if (tab === "a_traiter" || tab === "toutes") await renderTransactions(p, tab);
  else if (tab === "depenses") await renderExpenses(p);
  else if (tab === "pieces") await renderPieces();
  else if (tab === "km") await renderMileage(p);
  else if (tab === "abonnements") await renderSubscriptions();
  if (p.tri) Tri.open();
  if (p.tx) openTx(Number(p.tx));
  if (p.id) openExpense(Number(p.id));
};
// Anciennes adresses (liens des contrôles) : redirigées vers la rubrique unique.
ROUTES.banque = (p) => ROUTES.operations({ ...p, tab: p.status === "a_verifier" ? "a_traiter" : (p.tx ? "toutes" : (p.tab || "toutes")) });
ROUTES.depenses = (p) => ROUTES.operations({ ...p, tab: p.tab || "depenses" });

/** Bouton rond du téléphone et bouton « Ajouter » du menu : les gestes de tous les jours. */
function quickAdd() {
  toggleSidebar(false);
  openModal(`<h2 style="margin-top:0">Ajouter</h2><div class="choice-list">
    <button onclick="$('#up-quick').click()">${ic("upload")}<span><b>Un justificatif</b><small>Photo ou PDF, lu et rattaché à son opération</small></span></button>
    <button onclick="closeModal();expenseForm()">${ic("card")}<span><b>Une dépense</b><small>Facture à payer, achat payé par la société</small></span></button>
    <button onclick="closeModal();expenseForm(null,'perso')">${ic("user")}<span><b>Une note de frais</b><small>Payée personnellement, la société vous la doit</small></span></button>
    <button onclick="closeModal();invoiceForm()">${ic("invoice")}<span><b>Une facture client</b><small>Émise, à rapprocher de son virement</small></span></button>
    <button onclick="closeModal();location.hash='#/operations?tab=km'">${ic("route")}<span><b>Un trajet professionnel</b><small>Frais kilométriques au barème</small></span></button>
  </div><input type="file" id="up-quick" multiple accept=".pdf,image/*" hidden onchange="const l=this.files;closeModal();uploadDocs(l)">`);
}
function addMenu() {
  openModal(`<h2 style="margin-top:0">Ajouter</h2><div class="choice-list">
    <button onclick="closeModal();expenseForm()">${ic("card")}<span><b>Dépense ou facture fournisseur</b><small>Facture à payer, achat payé par la société</small></span></button>
    <button onclick="closeModal();expenseForm(null,'perso')">${ic("user")}<span><b>Note de frais payée personnellement</b><small>La société vous la doit (compte courant)</small></span></button>
    <button onclick="closeModal();location.hash='#/operations?tab=km'">${ic("route")}<span><b>Trajet professionnel</b><small>Frais kilométriques au barème</small></span></button>
    <button onclick="closeModal();$('#csv-input').click()">${ic("upload")}<span><b>Importer un relevé CSV</b><small>Export Qonto, en secours de la synchronisation</small></span></button>
    <button onclick="closeModal();manualTx()">${ic("bank")}<span><b>Saisir une opération bancaire</b><small>Seulement si elle n'est pas dans Qonto</small></span></button>
    <button onclick="closeModal();fetchQontoDocs()">${ic("download")}<span><b>Récupérer les justificatifs Qonto</b><small>Télécharge les pièces jointes déposées dans Qonto</small></span></button>
    <button onclick="closeModal();$('#reprise-input').click()">${ic("archive")}<span><b>Reprendre un dossier (Dougs)</b><small>Applique les catégories de votre ancien outil</small></span></button>
  </div><input type="file" id="csv-input" accept=".csv" hidden onchange="importCsv(this)"><input type="file" id="reprise-input" accept=".json,application/json" hidden onchange="repriseFile(this)">`);
}
/* Reprise d'un dossier Dougs : contrôle à blanc, puis catégorisation par lots (hébergement mutualisé). */
let REPRISE = null;
async function reprisePass(dry, validate, align = []) {
  const acc = { total: 0, classees: 0, deja_traitees: 0, corrigees: 0, alignees: 0, differences: [], a_verifier: [], introuvables: [], erreurs: [], trajets: 0, regles: 0 };
  let offset = 0;
  for (let i = 0; i < 60; i++) {
    const r = await run(() => post("/api/reprise", { data: REPRISE, offset, dry, validate, align }));
    acc.total = r.total; ["classees", "deja_traitees", "corrigees", "alignees", "trajets", "regles"].forEach((k) => (acc[k] += r[k] || 0));
    ["a_verifier", "introuvables", "erreurs", "differences"].forEach((k) => acc[k].push(...(r[k] || [])));
    if (r.next_offset === null || r.next_offset === undefined) break;
    offset = r.next_offset;
    if (!dry) toast(`Reprise en cours : ${offset} / ${r.total} opérations…`);
  }
  return acc;
}
function repriseList(title, rows, render) {
  if (!rows.length) return "";
  return `<details ${rows.length < 8 ? "open" : ""}><summary><b>${title}</b> (${rows.length})</summary><ul class="small" style="margin:8px 0 0;padding-left:18px">${rows.map((x) => `<li>${render(x)}</li>`).join("")}</ul></details>`;
}
async function repriseFile(input) {
  const f = input.files[0]; input.value = "";
  if (!f) return;
  try { REPRISE = JSON.parse(await f.text()); } catch (e) { toast("Fichier illisible : choisissez le fichier .json de reprise.", true); return; }
  toast("Contrôle du fichier…");
  const r = await reprisePass(true, true);
  openModal(`<h2 style="margin-top:0">Reprise depuis ${esc(REPRISE.source || "l'ancien logiciel")}</h2>
    <p class="muted small">${esc(REPRISE.company || "")} · ${r.total} opérations bancaires et ${r.trajets} trajets dans le fichier. Aucune opération déjà traitée ne sera modifiée.</p>
    <dl class="kv"><dt>À catégoriser</dt><dd><b>${r.classees}</b></dd><dt>Déjà traitées ici</dt><dd>${r.deja_traitees}</dd>${r.corrigees ? `<dt>TVA à corriger</dt><dd><b>${r.corrigees}</b> dépense(s) reprise(s) précédemment</dd>` : ""}
      <dt>Classées autrement</dt><dd>${r.differences.length}</dd><dt>À vérifier par vous</dt><dd>${r.a_verifier.length}</dd><dt>Introuvables dans Qonto</dt><dd>${r.introuvables.length}</dd><dt>Trajets</dt><dd>${r.trajets}</dd></dl>
    ${repriseList("Introuvables", r.introuvables, (x) => `${d(x.date)} · ${esc(x.label)} · ${eur(x.amount_cents)}`)}
    ${r.differences.length ? `<h3>Classées autrement que dans ${esc(REPRISE.source || "l'ancien logiciel")} (${r.differences.length})</h3>
      <p class="small muted" style="margin-top:0">Cochez celles à réaligner. Les écritures validées sont contre passées puis refaites : tout reste tracé.</p>
      <div class="choice-diff">${r.differences.map((x) => `<label class="check" style="align-items:flex-start"><input type="checkbox" class="align-ref" value="${esc(x.ref)}" checked>
        <span><b>${d(x.date)} · ${esc(x.label)} · ${eur(x.amount_cents)}</b>${x.memo ? ` <span class="muted">${esc(x.memo)}</span>` : ""}<br>
        <span class="small">Ici : <span class="neg">${esc(x.app)}</span> → ${esc(REPRISE.source || "")} : <span class="pos">${esc(x.dougs)}</span></span></span></label>`).join("")}</div>` : ""}
    <label class="check" style="margin-top:12px"><input type="checkbox" id="reprise-validate" checked> Valider les écritures (elles l'étaient déjà dans ${esc(REPRISE.source || "l'ancien logiciel")})</label>
    <div class="toolbar" style="margin-top:16px"><button class="primary" onclick="repriseRun()">Lancer la reprise</button><button class="ghost" onclick="closeModal()">Annuler</button></div>`);
}
async function repriseRun() {
  const validate = $("#reprise-validate").checked;
  const align = $$(".align-ref").filter((c) => c.checked).map((c) => c.value);
  closeModal(); toast("Reprise lancée…");
  const r = await reprisePass(false, validate, align);
  openModal(`<h2 style="margin-top:0">Reprise terminée</h2>
    <dl class="kv"><dt>Opérations catégorisées</dt><dd><b>${r.classees}</b></dd><dt>Règles automatiques créées</dt><dd>${r.regles}</dd><dt>Trajets ajoutés</dt><dd>${r.trajets}</dd>
      <dt>Déjà traitées (inchangées)</dt><dd>${r.deja_traitees}</dd>${r.corrigees ? `<dt>TVA corrigée</dt><dd>${r.corrigees}</dd>` : ""}${r.alignees ? `<dt>Réalignées sur ${esc(REPRISE.source || "")}</dt><dd>${r.alignees}</dd>` : ""}</dl>
    ${repriseList("À vérifier par vous", r.a_verifier, (x) => `${d(x.date)} · ${esc(x.label)} · ${eur(x.amount_cents)}<br><span class="muted">${esc(x.reason)}</span>`)}
    ${repriseList("Introuvables dans Qonto", r.introuvables, (x) => `${d(x.date)} · ${esc(x.label)} · ${eur(x.amount_cents)}`)}
    ${repriseList("Erreurs", r.erreurs, (x) => `${d(x.date)} · ${esc(x.label)} · ${eur(x.amount_cents)}<br><span class="muted">${esc(x.message)}</span>`)}
    <div class="toolbar" style="margin-top:16px"><button class="primary" onclick="closeModal();location.hash='#/operations'">Voir les opérations</button></div>`);
  refreshView();
}
async function fetchQontoDocs() {
  let total = 0;
  toast("Relecture de toutes les opérations Qonto…");
  for (let i = 0; i < 40; i++) {
    const r = await run(() => post("/api/qonto/attachments", i === 0 ? { full: true } : {}));
    total += r.fetched;
    toast(`${total} justificatif(s) récupéré(s)${r.remaining ? `, encore ${r.remaining}…` : "."}`);
    if (!r.remaining || (!r.fetched && i > 0)) break;
  }
  refreshView();
}

let SELECTED = new Set();
async function renderTransactions(p, tab) {
  const month = p.month || "";
  const status = tab === "a_traiter" ? "a_verifier" : (p.status || "");
  const [rows, groups] = await Promise.all([api(`/api/transactions?status=${status}&month=${month}&q=${encodeURIComponent(p.q || "")}`), tab === "a_traiter" ? api("/api/transactions/groups") : []]);
  SELECTED = new Set();
  const proposals = rows.filter((r) => r.status === "propose" && r.suggestion && r.suggestion.confidence >= 0.9).length;
  const sel = tab === "a_traiter";
  $("#tab").innerHTML = `
    ${sel && rows.length ? `<button type="button" class="tri-start" onclick="Tri.open()"><span class="tri-stack" aria-hidden="true"><i></i><i></i><i></i></span><span><b>Trier à la chaîne</b><small>Une opération à la fois, catégorie déjà proposée. Glissez pour valider.</small></span><span class="n">${rows.length}</span></button>` : ""}
    ${groups.length ? `<h2 style="margin-top:4px">Opérations récurrentes</h2><p class="muted small" style="margin-top:-6px">Catégorisez en un clic tous les prélèvements d'un même fournisseur (abonnements, hébergement…). La règle s'appliquera aussi aux prochains.</p>
      <div class="group-grid">${groups.slice(0, 8).map((g, i) => `<div class="group-card"><div><b>${esc(g.name)}</b><div class="small muted">${g.count} opération(s) · ${eurSigned(g.total_cents)}</div></div>
        <button class="sm ${i === 0 ? "primary" : ""}" onclick="bulkForm(${ref(g.ids)}, ${ref(g.name)}, true, ${g.debit})">Tout catégoriser</button></div>`).join("")}</div>` : ""}
    <div class="toolbar" style="margin-top:${groups.length ? 22 : 0}px">
      ${tab === "toutes" ? `<select style="width:auto" onchange="location.hash='#/operations?tab=toutes&status='+this.value"><option value="">Tous statuts</option><option value="rapproche" ${p.status === "rapproche" ? "selected" : ""}>Rapprochées</option><option value="a_traiter" ${p.status === "a_traiter" ? "selected" : ""}>À catégoriser</option></select>` : ""}
      <input type="month" value="${esc(month)}" style="width:auto" aria-label="Mois" onchange="location.hash='#/operations?tab=${tab}&month='+this.value">
      <input placeholder="Rechercher un libellé ou un montant" style="width:240px" value="${esc(p.q || "")}" aria-label="Rechercher" onkeydown="if(event.key==='Enter')location.hash='#/operations?tab=${tab}&q='+encodeURIComponent(this.value)">
      <span class="spacer"></span>
      ${proposals ? `<button class="accent" onclick="acceptAll()">${ic("check")}Accepter ${proposals} proposition(s) sûre(s)</button>` : ""}
    </div>
    <div class="bulk-bar" id="bulk-bar" hidden><span id="bulk-n"></span><span class="spacer"></span><button class="sm" onclick="SELECTED.clear();$$('.row-check').forEach(c=>c.checked=false);updateBulk()">Annuler</button><button class="sm primary" onclick="bulkForm([...SELECTED], null, false, null)">Catégoriser la sélection</button></div>
    <div class="table-wrap"><table class="list">
      <thead><tr>${sel ? `<th style="width:36px"><input type="checkbox" aria-label="Tout sélectionner" onchange="$$('.row-check').forEach(c=>{c.checked=this.checked; c.checked?SELECTED.add(+c.value):SELECTED.delete(+c.value)});updateBulk()"></th>` : ""}<th>Date</th><th>Opération</th><th class="right">Montant</th><th>Pièce</th><th>${sel ? "Proposition" : "Affectation"}</th></tr></thead>
      <tbody>${rows.map((t) => `<tr class="click" tabindex="0" onclick="openTx(${t.id})">
        ${sel ? `<td class="c" onclick="event.stopPropagation()"><input type="checkbox" class="row-check" value="${t.id}" aria-label="Sélectionner" onchange="this.checked?SELECTED.add(${t.id}):SELECTED.delete(${t.id});updateBulk()"></td>` : ""}
        <td>${d(t.date)}</td><td class="m">${whoCell(t.counterparty || t.label, t.date, t.counterparty ? t.label : "", t.note)}</td>
        <td class="num v"><b>${eurSigned(t.amount_cents)}</b></td><td class="w">${docCell(t)}</td>
        <td class="small x">${t.allocations.length ? t.allocations.map((a) => a.target_type === "depense" && a.amount_cents > 0 ? `<span class="pos">Remboursement reçu</span>${a.category ? " · " + esc(a.category) : ""}` : esc(a.category || allocLabel(a))).join(", ") + " " + badge(t.status)
          : (t.suggestion ? `<span class="muted">${esc(t.suggestion.explanation)}</span>` : badge(t.status))}</td></tr>`).join("")}</tbody>
    </table>${rows.length ? "" : emptyState(tab === "a_traiter" ? "Tout est catégorisé." : "Aucune opération. Synchronisez Qonto ou importez un relevé CSV.", tab === "a_traiter" ? "check" : "bank")}</div>`;
}
/** Première colonne des listes : pastille aux initiales, nom, puis date (téléphone) et libellé. */
const whoCell = (name, date, label, note = "", extra = "") => { if (String(label || "").trim().toLowerCase() === String(name || "").trim().toLowerCase()) label = ""; return `<div class="who">${UI.mono(name || "?", UI.hue(name))}<div><b>${esc(name || "Sans nom")}</b>${extra}<div class="small muted"><span class="show-sm">${d(date)}${label ? " · " : ""}</span>${esc(label || "")}${note ? `<br>${esc(note)}` : ""}</div></div></div>`; };
function updateBulk() {
  const b = $("#bulk-bar"); if (!b) return;
  b.hidden = SELECTED.size === 0; $("#bulk-n").textContent = `${SELECTED.size} opération(s) sélectionnée(s)`;
}
async function bulkForm(ids, name, fromGroup, debit) {
  const cats = await categories();
  const rule = fromGroup ? null : null;
  openModal(`<h2 style="margin-top:0">Catégoriser ${ids.length} opération(s)${name ? ` · ${esc(name)}` : ""}</h2>
    <form id="bulkf">
      <div class="field"><label>Catégorie</label><select name="category_id">${cats.filter((c) => c.active && !c.is_asset && c.rule !== "ik").map((c) => `<option value="${c.id}" ${/heberg/.test(c.code) && /ionos|o2switch|ovh|hostinger/i.test(name || "") ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
      <div class="grid3"><div class="field"><label>TVA</label><select name="vat_regime">${Object.entries(REGIMES).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div>
        <div class="field"><label>Taux</label><select name="vat_rate">${["20", "10", "5.5", "2.1", "0"].map((r) => `<option>${r}</option>`).join("")}</select></div>
        <div class="field"><label>Nature</label><select name="nature"><option value="services">Services</option><option value="biens">Biens</option></select></div></div>
      <label class="check"><input type="checkbox" name="validate" checked> Valider directement ces dépenses</label>
      ${name ? `<label class="check"><input type="checkbox" name="remember" checked> Appliquer automatiquement aux prochaines opérations de ${esc(name)}</label>` : ""}
      ${debit === false ? `<p class="hint">Ces opérations sont des crédits : elles seront enregistrées comme remboursements du fournisseur (avoirs).</p>` : ""}
      <p class="hint">La TVA est recalculée à partir du taux choisi sur le montant de chaque prélèvement. Les justificatifs déjà présents dans Qonto sont rattachés automatiquement.</p>
      <div class="toolbar" style="margin-top:12px"><button class="primary" type="submit">${ic("check")}Catégoriser ${ids.length} opération(s)</button><button type="button" class="ghost" onclick="closeModal()">Annuler</button></div>
    </form>`);
  $("#bulkf").onsubmit = async (e) => {
    e.preventDefault(); const f = formData(e.target);
    const r = await run(() => post("/api/transactions/bulk", { ids, remember: !!f.remember, payload: { type: "depense_nouvelle", category_id: Number(f.category_id), vat_regime: f.vat_regime, vat_rate: f.vat_rate, nature: f.nature, validate: !!f.validate } }));
    Socle.done(`${r.done} opération(s) catégorisée(s).`, refreshView);
    r.errors.forEach((m) => toast(m, true));
    closeModal(); refreshView();
  };
}

async function renderExpenses(p) {
  const month = p.month || "";
  const rows = await api(`/api/expenses?month=${month}&status=${p.status || ""}&payment=${p.payment || ""}`);
  const total = rows.filter((r) => r.rule !== "personnel").reduce((a, r) => ({ ht: a.ht + r.ht_cents, ttc: a.ttc + r.ttc_cents }), { ht: 0, ttc: 0 });
  const pending = (await api("/api/expenses?status=a_valider")).filter((x) => x.category_id).length;
  $("#tab").innerHTML = `
    ${pending ? `<div class="bulk-bar" style="position:static;margin-bottom:12px"><span>${pending} dépense(s) catégorisée(s) à valider (abonnements, frais…)</span><button class="primary sm" onclick="validateAllExpenses(${pending})">${ic("check")}Tout valider</button></div>` : ""}
    <div class="toolbar">
      <select style="width:auto" aria-label="Paiement" onchange="location.hash='#/operations?tab=depenses&month=${month}&payment='+this.value"><option value="">Tous les paiements</option>${Object.entries(PAYMENT).map(([k, l]) => `<option value="${k}" ${p.payment === k ? "selected" : ""}>${l}</option>`).join("")}</select>
      <select style="width:auto" aria-label="Statut" onchange="location.hash='#/operations?tab=depenses&month=${month}&status='+this.value"><option value="">Tous statuts</option>${["a_valider", "propose_ia", "valide"].map((s) => `<option value="${s}" ${p.status === s ? "selected" : ""}>${STATUS[s][0]}</option>`).join("")}</select>
      <input type="month" style="width:auto" aria-label="Mois" value="${esc(month)}" onchange="location.hash='#/operations?tab=depenses&month='+this.value">
    </div>
    <div class="table-wrap"><table class="list"><thead><tr><th>Date</th><th>Dépense</th><th>Catégorie</th><th class="right">HT et TVA</th><th class="right">TTC</th><th>Pièce</th><th>Statut</th></tr></thead>
    <tbody>${rows.map((x) => `<tr class="click" tabindex="0" onclick="openExpense(${x.id})"><td>${d(x.date)}</td><td class="m">${whoCell(x.supplier_name || x.label, x.date, x.supplier_name ? x.label : "", "", x.ttc_cents < 0 ? ` <span class="badge b-ok" title="Vient en déduction de vos charges">Remboursement reçu</span>` : "")}</td><td class="x">${esc(x.category || "–")}<div class="small muted hide-sm">${PAYMENT[x.payment_method]}</div><span class="show-sm"> · ${badge(x.status)}</span></td>
      <td class="num">${expAmt(x, x.ht_cents)}<div class="small muted">${x.vat_cents ? `TVA ${expAmt(x, x.vat_cents)}` : "Sans TVA"}${x.vat_recovery < 100 && x.vat_cents ? ` <span class="badge plain" title="TVA non récupérable">NR</span>` : ""}</div></td><td class="num v"><b>${expAmt(x, x.ttc_cents)}</b></td>
      <td class="w">${expDocCell(x)}</td><td>${badge(x.status)}</td></tr>`).join("")}</tbody>
    <tfoot><tr><td colspan="3" class="m">Total net (remboursements reçus déduits, hors dépenses personnelles)</td><td class="num">${netAmt(total.ht)}</td><td class="num v">${netAmt(total.ttc)}</td><td colspan="2"></td></tr></tfoot></table>
    ${rows.length ? "" : emptyState("Aucune dépense sur cette période.", "card")}</div>`;
}

// ------------------------------------------------------------------ abonnements
const RHYTHM = { mois: ["par mois", "Chaque mois"], trimestre: ["par trimestre", "Chaque trimestre"], an: ["par an", "Une fois par an"] };
const inDays = (n) => n < -1 ? `attendu depuis ${-n} jours` : n <= 0 ? "attendu maintenant" : n === 1 ? "demain" : `dans ${n} jours`;
async function renderSubscriptions() {
  const { items, today: now } = await api("/api/subscriptions"), on = items.filter((x) => x.active), off = items.filter((x) => !x.active), year = on.reduce((a, x) => a + x.yearly_cents, 0), up = on.filter((x) => x.rise), day = (a) => Math.round((new Date(a) - new Date(now)) / 864e5);
  const soon = [...on].sort((a, b) => a.next.localeCompare(b.next))[0];
  const row = (x) => `<li class="abo" tabindex="0" role="button" data-sub="${items.indexOf(x)}">${UI.mono(x.name, UI.hue(x.name))}<div class="who-t"><b>${esc(x.name)}</b><small>${[x.category ? esc(x.category) : "", RHYTHM[x.rhythm][1].toLowerCase(), x.active ? inDays(day(x.next)) : `arrêté, dernier prélèvement le ${d(x.last)}`].filter(Boolean).join(" · ")}</small></div>${x.active && x.rise ? `<span class="badge b-warn">+${Math.round(x.rise.pct * 100)} %</span>` : ""}${x.history.length > 2 ? `<span class="hide-sm">${UI.spark(x.history.map((h) => h.cents), x.active ? "--curve" : "--neutral")}</span>` : ""}<div class="abo-v"><b class="amt">${eur(x.amount_cents)}</b><small class="amt">${x.active ? `${eur0(x.yearly_cents)} par an` : `${eur0(x.paid_cents)} sur 12 mois`}</small></div></li>`;
  $("#tab").innerHTML = items.length ? `
    ${on.length ? `<section class="hero-panel"><div class="hero-label">Vos abonnements coûtent, par an${EYE}</div><div class="hero-value">${UI.big(year)}</div><div class="hero-sub"><span>Soit ${eur(year / 12)} par mois, TTC, pour ${on.length} abonnement${on.length > 1 ? "s" : ""} actif${on.length > 1 ? "s" : ""}</span></div></section>` : `<p class="muted">Aucun abonnement actif repéré ces derniers temps.</p>`}
    ${up.length ? `<div class="alert warn">${ic("up")}<span><b>${up.length > 1 ? `${up.length} hausses de prix repérées` : "Une hausse de prix repérée"} depuis un an.</b> ${up.map((x) => `${esc(x.name)} : ${eur(x.rise.from)} puis ${eur(x.rise.to)} depuis le ${d(x.rise.date)}`).join(". ")}.</span></div>` : ""}
    ${soon ? `<p class="muted">Prochain prélèvement : ${esc(soon.name)}, ${eur(soon.amount_cents)}, ${inDays(day(soon.next))}.</p>` : ""}
    ${on.length ? `<div class="panel"><ul class="abos">${on.map(row).join("")}</ul></div>` : ""}
    ${off.length ? `<h2>Arrêtés</h2><div class="panel"><ul class="abos">${off.map(row).join("")}</ul></div>` : ""}
    <p class="hint">Repérés dans vos opérations Qonto : au moins trois prélèvements réguliers du même fournisseur (deux pour un paiement annuel). Un écart de moins de 4 % n'est pas compté comme une hausse, il vient souvent du cours du dollar.</p>` : `<div class="panel">${emptyState("Aucun prélèvement régulier repéré pour l'instant. Il en faut au moins trois du même fournisseur.", "sync")}</div>`;
  $("#tab").onclick = (e) => { const l = e.target.closest("[data-sub]"); if (l) openSub(items[+l.dataset.sub]); }; $("#tab").onkeydown = (e) => { if (e.key === "Enter" && e.target.dataset.sub) openSub(items[+e.target.dataset.sub]); };
}
function openSub(x) {
  openDrawer(`<h2>${esc(x.name)}</h2><div class="cards" style="grid-template-columns:1fr 1fr"><div class="card"><div class="label">Prix actuel</div><div class="value">${eur(x.amount_cents)}</div><div class="sub">${RHYTHM[x.rhythm][1]}</div></div><div class="card"><div class="label">Coût par an</div><div class="value">${eur(x.yearly_cents)}</div><div class="sub">${eur(x.paid_cents)} payés sur 12 mois</div></div></div>
    <dl class="kv" style="margin-top:14px"><dt>Suivi depuis</dt><dd>${d(x.since)}</dd><dt>Dernier prélèvement</dt><dd>${d(x.last)}</dd>${x.active ? `<dt>Prochain, estimé</dt><dd>${d(x.next)}</dd>` : ""}${x.category ? `<dt>Catégorie</dt><dd>${esc(x.category)}</dd>` : ""}</dl>
    ${x.rise ? `<div class="alert warn">${ic("up")}<span>Le prix est passé de ${eur(x.rise.from)} à ${eur(x.rise.to)} le ${d(x.rise.date)}, soit ${eur((x.rise.to - x.rise.from) * (x.rhythm === "mois" ? 12 : x.rhythm === "trimestre" ? 4 : 1))} de plus par an.</span></div>` : ""}
    <h3>Prélèvements</h3><div class="table-wrap"><table><tbody>${[...x.history].reverse().map((h) => `<tr class="click" tabindex="0" onclick="openTx(${h.id})"><td>${d(h.date)}</td><td class="num"><b>${eur(h.cents)}</b></td></tr>`).join("")}</tbody></table></div>`);
}

async function renderMileage(p) {
  const year = Number(p.year || new Date().getFullYear());
  const m = await api(`/api/mileage?year=${year}`);
  const v = m.vehicle;
  const kmf = (x10) => (x10 / 10).toLocaleString("fr-FR", { maximumFractionDigits: 1 });
  $("#tab").innerHTML = `
    <div class="cards">
      <div class="card hero"><div class="label">${ic("route")}Distance ${year}</div><div class="value">${kmf(m.km_x10)} km</div><div class="sub">${m.trips.length} trajet(s)</div></div>
      <div class="card"><div class="label">${ic("wallet")}Indemnités ${year}</div><div class="value">${eur(m.amount_cents)}</div><div class="sub">Dues par la société (compte courant)</div></div>
      <div class="card"><div class="label">${ic("scooter")}Véhicule</div><div class="value" style="font-size:18px">${esc(v.name)}</div><div class="sub">${esc(m.types[v.type] || "")} · ${esc((m.cv_options[v.type] || {})[v.cv] || "")} <a href="#" onclick="vehicleForm();return false">Modifier</a></div></div>
    </div>
    ${v.confirmed ? "" : `<div class="alert warn">${ic("alert")}<span>Vérifiez la puissance fiscale sur la carte grise (case P.6) de votre ${esc(v.name)} : elle détermine le barème. <a href="#" onclick="vehicleForm();return false">Confirmer le véhicule</a></span></div>`}
    <h2>Nouveau trajet professionnel</h2>
    <form id="kmf" class="panel panel-pad"><datalist id="places">${m.places.map((x) => `<option value="${esc(x)}">`).join("")}</datalist>
      <div class="grid4"><div class="field"><label>Date</label><input type="date" name="date" value="${today()}" required></div>
        <div class="field"><label>Départ</label><input name="from_place" list="places" placeholder="Meudon" required></div>
        <div class="field"><label>Arrivée</label><input name="to_place" list="places" placeholder="Client, ville" required></div>
        <div class="field"><label>Distance (km)</label><input name="km" inputmode="decimal" placeholder="12,5" required></div></div>
      <div class="grid2"><div class="field"><label>Motif professionnel</label><input name="purpose" placeholder="Rendez vous client Cabinet Durand" required></div>
        <div class="field" style="display:flex;align-items:flex-end"><label class="check"><input type="checkbox" name="round_trip" checked> Aller et retour (distance doublée)</label></div></div>
      <button class="primary" type="submit">${ic("plus")}Ajouter le trajet</button>
    </form>
    <details class="panel panel-pad" style="margin-top:12px"><summary><b>Saisir un total sur une période</b> <span class="muted small">(par exemple 2 000 km sur l'année)</span></summary>
      <p class="small" style="margin:10px 0">C'est possible, mais l'administration peut demander le détail : <b>date, trajet, distance et motif de chaque déplacement</b>. Gardez votre agenda (Google Agenda, rendez vous clients) qui le prouve. Un récapitulatif <b>mensuel</b> est plus sûr qu'un total annuel, et la société vous doit l'indemnité dès la fin de la période.</p>
      <form id="kmr"><div class="grid4"><div class="field"><label>Du</label><input type="date" name="from" value="${year}-01-01" required></div>
        <div class="field"><label>Au</label><input type="date" name="to" value="${today() < year + "-12-31" ? today() : year + "-12-31"}" required></div>
        <div class="field"><label>Total (km)</label><input name="km" inputmode="decimal" placeholder="2000" required></div>
        <div class="field"><label>Justification</label><input name="purpose" value="Rendez vous clients et prospects (détail dans l'agenda)" required></div></div>
        <button type="submit">${ic("plus")}Ajouter le récapitulatif</button></form></details>
    <div class="toolbar" style="margin-top:22px"><h2 style="margin:0">Trajets ${year}</h2><span class="spacer"></span>
      <select style="width:auto" aria-label="Année" onchange="location.hash='#/operations?tab=km&year='+this.value">${[year - 1, year, year + 1].map((y) => `<option ${y === year ? "selected" : ""}>${y}</option>`).join("")}</select>
      <a class="btn" href="/api/mileage/pdf?year=${year}" target="_blank">${ic("download")}État annuel (PDF)</a></div>
    <div class="table-wrap"><table class="list"><thead><tr><th>Date</th><th>Trajet</th><th>Motif</th><th class="right">Km</th><th class="right">Indemnité</th><th></th></tr></thead>
      <tbody>${m.trips.map((t) => `<tr><td>${d(t.date)}</td><td class="m">${esc(t.from_place)} ${t.round_trip ? "⇄" : "→"} ${esc(t.to_place)}<div class="small muted show-sm">${d(t.date)} · ${esc(t.purpose)}</div></td><td class="muted">${esc(t.purpose)}</td>
        <td class="num w">${kmf(t.km_x10 * (t.round_trip ? 2 : 1))}<span class="show-sm"> km</span></td><td class="num v">${eur(t.amount_cents)}</td>
        <td class="right x"><button class="ghost icon sm" aria-label="Supprimer le trajet" onclick="delTrip(${t.id})">${ic("x")}</button></td></tr>`).join("")}</tbody>
      <tfoot><tr><td colspan="3" class="m">Total</td><td class="num w">${kmf(m.km_x10)}<span class="show-sm"> km</span></td><td class="num v">${eur(m.amount_cents)}</td><td></td></tr></tfoot></table>
      ${m.trips.length ? "" : emptyState("Aucun trajet enregistré cette année.", "route")}</div>
    <div class="panel panel-pad" style="margin-top:16px"><h3 style="margin-top:0">Règles</h3><ul class="small muted" style="margin:0;padding-left:18px">${m.rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>`;
  $("#kmr").onsubmit = async (e) => {
    e.preventDefault(); const f = formData(e.target);
    if (f.to < f.from) { toast("La date de fin précède la date de début.", true); return; }
    const r = await run(() => post("/api/mileage", { date: f.to, from_place: `Récapitulatif du ${d(f.from)} au ${d(f.to)}`, to_place: "Plusieurs déplacements professionnels", km: f.km, purpose: f.purpose }));
    Socle.done(`Récapitulatif enregistré : ${eur(r.amount_cents)}.`, refreshView); refreshView();
  };
  $("#kmf").onsubmit = async (e) => {
    e.preventDefault(); const f = formData(e.target);
    const r = await run(() => post("/api/mileage", f));
    Socle.done(`Trajet enregistré : ${eur(r.amount_cents)}.`, refreshView); refreshView();
  };
}
async function delTrip(id) { if (!confirm("Supprimer ce trajet ?")) return; await run(() => del(`/api/mileage/${id}`), "Trajet supprimé"); refreshView(); }
async function vehicleForm() {
  const m = await api("/api/mileage"); const v = m.vehicle;
  openModal(`<h2 style="margin-top:0">Véhicule personnel</h2><form id="vf">
    <div class="field"><label>Nom</label><input name="name" value="${esc(v.name)}"></div>
    <div class="grid2"><div class="field"><label>Type</label><select name="type" id="vtype">${Object.entries(m.types).map(([k, l]) => `<option value="${k}" ${v.type === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      <div class="field"><label>Puissance fiscale (carte grise, case P.6)</label><select name="cv" id="vcv"></select></div></div>
    <p class="hint">Honda Forza 350 : scooter de plus de 50 cm³, catégorie « moto ». Indiquez la puissance inscrite sur votre carte grise.</p>
    <button class="primary">Enregistrer</button></form>`);
  const fill = () => { const t = $("#vtype").value; $("#vcv").innerHTML = Object.entries(m.cv_options[t]).map(([k, l]) => `<option value="${k}" ${v.cv === k ? "selected" : ""}>${l}</option>`).join(""); };
  $("#vtype").onchange = fill; fill();
  $("#vf").onsubmit = async (e) => { e.preventDefault(); await run(() => put("/api/settings/vehicle", { ...formData(e.target), confirmed: true }), "Véhicule enregistré"); closeModal(); refreshView(); };
}

const ALLOC = { vente: "Règlement client", depense: "Dépense", associe: "Compte courant associé", capital: "Capital", tva: "TVA", is: "Impôt sur les sociétés", virement_interne: "Virement interne", compte: "Compte" };
const allocLabel = (a) => (a.target_type === "depense" && a.amount_cents > 0 ? "Remboursement reçu" : (ALLOC[a.target_type] || a.target_type)) + (a.account && a.target_type === "compte" ? " " + a.account : "");
async function importCsv(input) {
  const f = new FormData(); f.append("file", input.files[0]);
  const r = await run(() => api("/api/import/csv", { method: "POST", body: f }));
  toast(`${r.imported} opération(s) importée(s), ${r.duplicates} doublon(s) ignoré(s).`); route();
}
async function acceptAll() { const r = await run(() => post("/api/transactions/accept-all")); Socle.done(`${r.accepted} opération(s) rapprochée(s).`, refreshView); route(); }
function manualTx() {
  openModal(`<h2 style="margin-top:0">Saisir une opération bancaire</h2><form id="mtx">
    <div class="grid2"><div class="field"><label>Date</label><input type="date" name="date" value="${today()}"></div>
    <div class="field"><label>Montant (négatif pour un débit)</label><input name="amount" placeholder="-120,00"></div></div>
    <div class="field"><label>Tiers / libellé</label><input name="label"></div>
    <p class="hint">À utiliser seulement si l'opération n'est pas importée depuis Qonto (sinon doublon).</p>
    <button class="primary" type="submit">Enregistrer</button></form>`);
  $("#mtx").onsubmit = async (e) => { e.preventDefault(); const f = formData(e.target);
    await run(() => post("/api/transactions", { date: f.date, amount_cents: toCents(f.amount), label: f.label }), "Opération ajoutée"); closeModal(); route(); };
}

async function openTx(id) {
  const t = await api(`/api/transactions/${id}`);
  const [cats, invs, exps] = await Promise.all([categories(), api("/api/invoices"), api("/api/expenses?payment=a_payer")]);
  const s = t.suggestion;
  const credit = t.amount_cents > 0;
  openDrawer(`
    <h2>${esc(t.counterparty || t.label || "Opération")}</h2>
    <div class="cards" style="grid-template-columns:1fr 1fr 1fr"><div class="card"><div class="label">Montant</div><div class="value">${eurSigned(t.amount_cents)}</div></div>
      <div class="card"><div class="label">Date</div><div class="value" style="font-size:18px">${d(t.date)}</div></div>
      <div class="card"><div class="label">Statut</div><div style="margin-top:8px">${badge(t.status)}</div></div></div>
    <dl class="kv" style="margin-top:14px"><dt>Libellé</dt><dd>${esc(t.label || "")}</dd><dt>Type d'opération</dt><dd>${esc(OP_TYPES[t.operation_type] || t.operation_type || "")}</dd>
      <dt>Référence</dt><dd>${esc(t.reference || "")}</dd><dt>Source</dt><dd>${esc(t.source)} · <span class="mono small">${esc(t.external_id)}</span></dd>
      ${t.qonto_vat_cents ? `<dt>TVA indiquée dans Qonto</dt><dd>${eur(t.qonto_vat_cents)} (${esc(t.qonto_vat_rate || "")} %)</dd>` : ""}
      <dt>Justificatif</dt><dd>${t.documents.filter((x) => x.kind !== "alias").length ? t.documents.filter((x) => x.kind !== "alias").map(docLink).join(", ") : (t.amount_cents < 0 ? attachButton("tx", t.id) : `<span class="muted">Non requis pour un encaissement</span>`)}</dd></dl>
    ${s && t.status !== "rapproche" ? `<div class="alert ${s.confidence >= 0.9 ? "info" : "warn"}"><b>Proposition</b> (confiance ${Math.round(s.confidence * 100)} %) : ${esc(s.explanation)}
      <div style="margin-top:8px"><button class="primary sm" onclick="acceptTx(${t.id})">Accepter</button></div></div>` : ""}
    ${t.allocations.length ? `<h3>Affectation actuelle</h3><div class="panel panel-pad">${t.allocations.map((a) => `<div>${esc(allocLabel(a))} : ${eur(a.amount_cents)}
      ${a.target && a.target_type === "depense" ? ` · <a href="#/depenses?id=${a.target.id}">${esc(a.target.supplier_name || "")} ${esc(a.target.label)}</a>` : ""}
      ${a.target && a.target_type === "vente" ? ` · <a href="#/recettes?id=${a.target.id}">Facture ${esc(a.target.number)}</a>` : ""}</div>`).join("")}</div>` : ""}
    <h3>${t.allocations.length ? "Modifier l'affectation" : "Catégoriser"}</h3>
    <form id="classify" class="panel panel-pad">
      <div class="field"><label>Nature de l'opération</label><select name="type" id="ctype">
        ${credit ? `<option value="vente">Règlement d'une facture client</option><option value="remboursement_fournisseur">Remboursement d'un fournisseur (abonnement, avoir)</option><option value="associe">Apport personnel en compte courant</option>
          <option value="capital">Libération du capital social</option><option value="tva">Remboursement de crédit de TVA</option><option value="compte">Autre (compte comptable)</option>`
        : `<option value="depense_nouvelle">Dépense (nouvelle)</option><option value="depense">Paiement d'une facture fournisseur déjà saisie</option>
          <option value="associe">Remboursement de mon compte courant</option><option value="tva">Paiement de TVA</option><option value="cfe">CFE (cotisation foncière des entreprises)</option><option value="is">Impôt sur les sociétés</option>
          <option value="compte">Autre (compte comptable)</option>`}
        <option value="virement_interne">Virement entre comptes de la société</option><option value="doublon">Doublon (à ignorer)</option></select></div>
      <div id="cfields"></div>
      <button class="primary" type="submit">Enregistrer</button>
    </form>
    <h3>Écritures comptables</h3>${entriesHtml(t.entries)}`);
  const sel = $("#ctype");
  if (s && [...sel.options].some((o) => o.value === s.type)) sel.value = s.type;
  else if (t.allocations[0]) sel.value = t.allocations[0].target_type === "depense" ? "depense_nouvelle" : t.allocations[0].target_type;
  const render = () => {
    const v = sel.value; let h = "";
    if (v === "depense_nouvelle" || v === "remboursement_fournisseur") h = `${v === "remboursement_fournisseur" ? `<div class="alert info">${ic("info")}<span>Le fournisseur vous rembourse une dépense (abonnement résilié, avoir) : la charge et la TVA déductible sont diminuées d'autant. Choisissez la catégorie de la dépense d'origine.</span></div>` : ""}
      <div class="grid2"><div class="field"><label>Catégorie</label><select name="category_id">${cats.filter((c) => c.active).map((c) => `<option value="${c.id}" ${s && s.category_id == c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
      <div class="field"><label>Fournisseur</label><input name="supplier_name" value="${esc(t.counterparty || "")}"></div></div>
      <div class="field"><label>Libellé</label><input name="label" value="${esc(t.label || "")}"></div>
      <div class="grid3"><div class="field"><label>TVA</label><select name="vat_regime">${Object.entries(REGIMES).map(([k, l]) => `<option value="${k}" ${s && s.vat_regime === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      <div class="field"><label>Taux</label><select name="vat_rate">${["20", "10", "5.5", "2.1", "0"].map((r) => `<option ${t.qonto_vat_rate === r ? "selected" : ""}>${r}</option>`).join("")}<option value="multi">Plusieurs taux</option></select></div>
      <div class="field"><label>Montant TVA (facultatif)</label><input name="vat" value="${centsToInput(t.qonto_vat_cents)}" placeholder="calculé"></div></div>
      <div class="grid2"><div class="field"><label>Nature</label><select name="nature"><option value="services">Services</option><option value="biens">Biens</option></select></div>
      <div class="field"><label>Justificatif</label>${t.documents.filter((x) => x.kind !== "alias").length ? `<div class="muted small" style="padding-top:10px">${ic("file")} Justificatif de l'opération repris automatiquement</div>` : fileField("file")}</div></div>
      <div class="field"><label>Commentaire (objet, invités, bénéficiaire…)</label><input name="comment"></div>`;
    else if (v === "depense") h = `<div class="field"><label>Facture fournisseur à payer</label><select name="expense_id">${exps.map((x) => `<option value="${x.id}">${d(x.date)} · ${esc(x.supplier_name || "")} · ${eur(x.ttc_cents)}</option>`).join("")}</select>
      ${exps.length ? "" : `<p class="hint">Aucune dépense « à payer ». Utilisez « Dépense (nouvelle) ».</p>`}</div>`;
    else if (v === "vente") { const open = invs.filter((i) => i.kind === "facture" && i.remaining_cents > 0);
      h = `<div class="field"><label>Facture client</label><select name="invoice_id">${open.map((i) => `<option value="${i.id}" ${s && s.invoice_id == i.id ? "selected" : ""}>${esc(i.number)} · ${esc(i.client)} · reste ${eur(i.remaining_cents)}</option>`).join("")}</select></div>
      <p class="hint">Un acompte ou un paiement en plusieurs fois ? Choisissez la même facture à chaque virement : elle passe en « partielle » jusqu'au solde, et la TVA n'est due que sur ce qui est encaissé.</p>
      <div class="grid2"><div class="field"><label>Commission de la plateforme de paiement</label><input name="commission" value="${centsToInput(s && s.commission_cents ? s.commission_cents : null)}" placeholder="0,00"><div class="hint">Retenue par SumUp, Stripe… : la facture est soldée pour son montant total, la commission est enregistrée en frais bancaires. La TVA reste due sur le total facturé.</div></div>
      <div class="field"><label>Plateforme</label><input name="provider" value="${esc(/sumup|stripe|paypal|payplug|lydia|qonto/i.test(t.counterparty || "") ? t.counterparty : "")}" placeholder="SumUp, Stripe…"></div></div>`; }
    else if (v === "compte") h = `<div class="field"><label>Compte</label><input name="account" list="acc-list" placeholder="ex. 775000"><datalist id="acc-list"></datalist></div>`;
    else if (v === "associe") h = `<div class="alert info">${credit ? "Apport : la société vous doit cette somme (compte 455). Ce n'est pas un chiffre d'affaires." : "Remboursement : diminue la somme que la société vous doit. Ce n'est ni une charge ni une rémunération."}</div><div class="field"><label>Commentaire</label><input name="comment"></div>`;
    else if (v === "capital") h = `<div class="alert info">Libération du capital social (compte 1013), distincte d'un apport en compte courant.</div>`;
    else if (v === "cfe") h = `<div class="alert info">Charge de l'année (compte 63511), sans TVA. Joignez l'avis de CFE comme justificatif.</div>`;
    else if (v === "doublon") h = `<div class="field"><label>Motif</label><input name="comment" value="Doublon"></div>`;
    $("#cfields").innerHTML = h;
    if (v === "compte") accountsList().then((a) => { $("#acc-list").innerHTML = a.map((x) => `<option value="${x.number}">${esc(x.label)}</option>`).join(""); });
  };
  sel.onchange = render; render();
  $("#classify").onsubmit = async (e) => {
    e.preventDefault(); const f = formData(e.target); const payload = { type: f.type };
    if (f.type === "depense_nouvelle" || f.type === "remboursement_fournisseur") {
      let doc = null;
      const fi = e.target.querySelector("[name=file]"); const file = fi && fi.files[0];
      if (file) { const fd = new FormData(); fd.append("file", file); fd.append("process", "false"); doc = (await run(() => api("/api/documents", { method: "POST", body: fd }))).document_id; }
      Object.assign(payload, { category_id: Number(f.category_id), supplier_name: f.supplier_name, label: f.label, vat_regime: f.vat_regime,
        vat_rate: f.vat_rate, nature: f.nature, comment: f.comment, document_id: doc });
      if (f.vat) payload.vat_cents = toCents(f.vat);
    }
    if (f.type === "depense") payload.expense_id = Number(f.expense_id);
    if (f.type === "vente") { payload.invoice_id = Number(f.invoice_id); const c = toCents(f.commission); if (c) payload.commission_cents = c; payload.provider = f.provider; }
    if (f.type === "compte") payload.account = f.account;
    if (f.comment && !["depense_nouvelle", "remboursement_fournisseur"].includes(f.type)) payload.comment = f.comment;
    await run(() => post(`/api/transactions/${id}/classify`, payload), "Opération enregistrée");
    openTx(id); refreshView();
  };
}
async function acceptTx(id) { await run(() => post(`/api/transactions/${id}/accept`), "Proposition acceptée"); openTx(id); refreshView(); }
function refreshView() { const y = window.scrollY; route(true).then(() => window.scrollTo(0, y)); }

// ------------------------------------------------------------------ recettes
ROUTES.recettes = async (p) => {
  setActions(`<button class="primary" onclick="invoiceForm()">${ic("plus")}Nouvelle facture</button>`);
  const rows = await api("/api/invoices");
  const tot = rows.filter((r) => r.kind === "facture").reduce((a, r) => a + r.remaining_cents, 0);
  $("#view").innerHTML = `
    <section class="hero-panel"><div class="hero-label">Reste à encaisser${EYE}</div><div class="hero-value">${UI.big(tot)}</div><div class="hero-sub"><span>Une facture émise n'est pas un encaissement : elle devient « payée » lorsqu'un virement Qonto lui est rapproché.</span></div></section>
    <div class="table-wrap"><table class="list"><thead><tr><th>Client</th><th>Date</th><th class="right">HT</th><th class="right">TVA</th><th class="right">TTC</th><th class="right">Reste dû</th><th>Statut</th></tr></thead>
    <tbody>${rows.map((r) => `<tr class="click" tabindex="0" onclick="openInvoice(${r.id})"><td class="m">${whoCell(r.client, r.issue_date, r.number, "", r.kind === "avoir" ? ` <span class="badge b-info">Avoir</span>` : Number(r.is_deposit) ? ` <span class="badge b-info">Acompte</span>` : "")}</td><td>${d(r.issue_date)}</td>
      <td class="num">${eur(r.kind === "avoir" ? -r.ht_cents : r.ht_cents)}</td><td class="num">${eur(r.kind === "avoir" ? -r.vat_cents : r.vat_cents)}</td><td class="num v"><b>${eur(r.kind === "avoir" ? -r.ttc_cents : r.ttc_cents)}</b></td>
      <td class="num">${r.kind === "facture" ? eur(r.remaining_cents) : ""}</td><td class="w">${badge(r.payment_status)}</td></tr>`).join("")}</tbody></table>
    ${rows.length ? "" : emptyState("Aucune facture. Créez votre première facture ou importez un PDF.", "invoice")}</div>`;
  if (p.id) openInvoice(Number(p.id));
};
async function invoiceForm(credited) {
  const [clients, next] = await Promise.all([api("/api/parties?kind=client"), api(`/api/invoices/next-number?kind=${credited ? "avoir" : "facture"}`)]);
  const orig = credited ? await api(`/api/invoices/${credited}`) : null;
  const deps = credited ? [] : await api("/api/invoices/deposits");
  openDrawer(`<h2>${credited ? "Nouvel avoir sur " + esc(orig.number) : "Nouvelle facture client"}</h2>
    <form id="invf">
      ${credited ? `<p class="muted">Client : ${esc(orig.client)} · facture de ${eur(orig.ttc_cents)} TTC</p>` : `
      <div class="grid2"><div class="field"><label>Client</label><input name="client_name" list="clients" required><datalist id="clients">${clients.map((c) => `<option value="${esc(c.name)}">`).join("")}</datalist></div>
      <div class="field"><label>N° TVA du client (UE)</label><input name="client_vat_number"></div></div>`}
      <div class="grid3"><div class="field"><label>Numéro</label><input name="number" value="${esc(next.number)}"><div class="hint">Numérotation continue proposée</div></div>
        <div class="field"><label>Date d'émission</label><input type="date" name="issue_date" value="${today()}"></div>
        <div class="field"><label>Échéance</label><input type="date" name="due_date"></div></div>
      ${credited ? "" : `<div class="field"><label>Type de facture</label><select name="is_deposit"><option value="">Facture normale ou facture de solde</option><option value="1">Facture d'acompte</option></select>
        <div class="hint" id="dep-hint"></div></div>
      <div class="grid2"><div class="field"><label>Nature</label><select name="nature"><option value="services">Prestations de services (TVA à l'encaissement)</option><option value="biens">Ventes de biens (TVA à la facturation)</option></select></div>
        <div class="field"><label>Régime de TVA</label><select name="vat_regime"><option value="fr">TVA française</option><option value="autoliquidation_ue">Client professionnel UE (autoliquidation)</option><option value="export">Client hors UE</option><option value="exonere">Exonérée</option></select></div></div>`}
      <h3>Lignes</h3>
      <table class="lines-table"><thead><tr><th>Description</th><th style="width:70px">Qté</th><th style="width:120px">Prix unitaire HT</th><th style="width:80px">TVA %</th><th></th></tr></thead><tbody id="ilines"></tbody></table>
      <button type="button" class="sm" style="margin:8px 0" onclick="addInvLine()">Ajouter une ligne</button>
      <div id="invdeps"></div>
      <div class="field"><label>PDF de la facture (facultatif)</label>${fileField("file", "Joindre le PDF", ".pdf")}</div>
      <div class="field"><label>Notes</label><input name="notes"></div>
      <div id="invtot" class="muted"></div>
      <button class="primary" type="submit">${credited ? "Émettre l'avoir" : "Enregistrer la facture"}</button>
    </form>`);
  addInvLine(credited ? { description: "Avoir sur facture " + orig.number, price: "" } : {});
  $("#invf").addEventListener("input", invTotals);
  const drawDeps = () => { // acomptes de ce client à déduire de la facture de solde
    const f = $("#invf"); if (credited) return;
    const dep = f.is_deposit.value, name = f.client_name.value.trim().toLowerCase(), l = dep ? [] : deps.filter((x) => x.client.toLowerCase() === name);
    $("#dep-hint").textContent = dep ? "Saisissez seulement le montant de l'acompte. Il est gardé en avance reçue et deviendra du chiffre d'affaires avec la facture de solde." : "";
    $("#invdeps").innerHTML = l.length ? `<div class="alert info" style="display:block"><b>Acompte à déduire</b><div class="small" style="margin:4px 0 8px">Dans les lignes, saisissez le prix total de la prestation, puis cochez l'acompte déjà facturé.</div>${l.map((x) => `<label class="depline"><input type="checkbox" data-dep="${x.id}" data-ht="${x.ht_cents}" data-vat="${x.vat_cents}"> ${esc(x.number)} du ${d(x.issue_date)} : ${eur(x.ttc_cents)} TTC</label>`).join("")}</div>` : "";
    invTotals();
  };
  if (!credited) { $("#invf").client_name.addEventListener("input", drawDeps); $("#invf").is_deposit.addEventListener("change", drawDeps); }
  $("#invf").onsubmit = async (e) => {
    e.preventDefault(); const f = formData(e.target);
    const lines = $$("#ilines tr").map((tr) => ({ description: $("[data-k=desc]", tr).value, quantity: $("[data-k=qty]", tr).value.replace(",", "."),
      unit_price_cents: toCents($("[data-k=price]", tr).value), vat_rate: $("[data-k=rate]", tr).value })).filter((l) => l.unit_price_cents);
    let document_id = null; const file = e.target.querySelector("[name=file]").files[0];
    if (file) { const fd = new FormData(); fd.append("file", file); fd.append("kind", "facture-client"); fd.append("process", "false"); document_id = (await api("/api/documents", { method: "POST", body: fd })).document_id; }
    const body = { ...f, lines, document_id, kind: credited ? "avoir" : "facture", credited_invoice_id: credited || null, is_deposit: f.is_deposit ? 1 : 0, deposit_ids: $$("#invdeps [data-dep]:checked").map((x) => Number(x.dataset.dep)) };
    delete body.file;
    const r = await run(() => post("/api/invoices", body), credited ? "Avoir émis" : "Facture enregistrée");
    (r.warnings || []).forEach((w) => toast(w, true));
    closeDrawer(); route();
  };
}
function addInvLine(l = {}) {
  const tr = document.createElement("tr");
  tr.innerHTML = `<td><input data-k="desc" value="${esc(l.description || "")}"></td><td><input data-k="qty" value="1"></td><td><input data-k="price" value="${esc(l.price || "")}"></td>
    <td><select data-k="rate">${["20", "10", "5.5", "2.1", "0"].map((r) => `<option>${r}</option>`).join("")}</select></td><td><button type="button" class="ghost sm" aria-label="Supprimer la ligne" onclick="this.closest('tr').remove();invTotals()">${ic("x")}</button></td>`;
  $("#ilines").appendChild(tr);
}
function invTotals() {
  let ht = 0, tva = 0;
  $$("#ilines tr").forEach((tr) => { try { const p = toCents($("[data-k=price]", tr).value) || 0; const q = Number($("[data-k=qty]", tr).value.replace(",", ".")) || 0; const h = Math.round(p * q); ht += h; tva += Math.round(h * Number($("[data-k=rate]", tr).value) / 100); } catch (e) { /* */ } });
  $$("#invdeps [data-dep]:checked").forEach((x) => { ht -= Number(x.dataset.ht); tva -= Number(x.dataset.vat); });
  $("#invtot").innerHTML = `Total HT ${eur(ht)} · TVA ${eur(tva)} · <b>TTC ${eur(ht + tva)}</b>`;
}
async function openInvoice(id) {
  const r = await api(`/api/invoices/${id}`);
  openDrawer(`<h2>${r.kind === "avoir" ? "Avoir" : Number(r.is_deposit) ? "Facture d'acompte" : "Facture"} ${esc(r.number)}</h2>
    <div style="margin-bottom:12px">${badge(r.payment_status)} ${r.kind === "facture" && r.payment_status !== "payee" ? `<span class="muted small">Reste dû ${eur(r.remaining_cents)}</span>` : ""}</div>
    <dl class="kv"><dt>Client</dt><dd>${esc(r.client)} ${r.client_vat ? `<span class="muted">(${esc(r.client_vat)})</span>` : ""}</dd><dt>Date</dt><dd>${d(r.issue_date)}</dd><dt>Échéance</dt><dd>${d(r.due_date)}</dd>
      <dt>Nature</dt><dd>${r.nature === "services" ? "Prestations de services" : "Ventes de biens"} · ${esc(r.vat_regime)}</dd>
      <dt>Montants</dt><dd>HT ${eur(r.ht_cents)} · TVA ${eur(r.vat_cents)} · TTC <b>${eur(r.ttc_cents)}</b></dd>
      <dt>PDF</dt><dd>${r.document_id ? `<a href="/api/documents/${r.document_id}/file" target="_blank">Ouvrir</a>` : `<span class="muted">Non archivé</span>`}</dd></dl>
    <h3>Lignes</h3><div class="table-wrap"><table>${r.lines.map((l) => `<tr><td>${esc(l.description)}</td><td class="num">${esc(l.quantity)} × ${eur(l.unit_price_cents)}</td><td class="num">${l.vat_rate} %</td><td class="num">${eur(l.ht_cents)}</td></tr>`).join("")}</table></div>
    <h3>Encaissements</h3>${r.payments.length ? `<div class="panel panel-pad">${r.payments.map((p) => `<div>${d(p.date)} · ${eur(p.amount_cents)} · <a href="#/banque?tx=${p.bank_transaction_id}" onclick="closeDrawer()">${esc(p.label || "opération")}</a></div>`).join("")}</div>` : `<p class="muted small">Aucun encaissement rapproché. Rapprochez le virement dans Banque.</p>`}
    ${r.credit_notes.length ? `<h3>Avoirs</h3>${r.credit_notes.map((c) => `<div><a href="#/recettes?id=${c.id}">${esc(c.number)}</a> · ${eur(c.ttc_cents)}</div>`).join("")}` : ""}
    <div class="toolbar" style="margin-top:16px">${r.kind === "facture" ? `<button onclick="invoiceForm(${r.id})">Émettre un avoir</button>` : ""}</div>
    <h3>Écritures comptables</h3>${entriesHtml(r.entries)}
    <p class="hint">Une facture émise ne se modifie pas et ne se supprime pas : la correction passe par un avoir.</p>`);
}

// ------------------------------------------------------------------ dépenses
function setupDrop() {
  const z = $("#dropzone"); if (!z) return;
  z.onclick = () => $("#up").click();
  z.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("#up").click(); } };
  z.ondragover = (e) => { e.preventDefault(); z.classList.add("over"); };
  z.ondragleave = () => z.classList.remove("over");
  z.ondrop = (e) => { e.preventDefault(); z.classList.remove("over"); uploadDocs(e.dataTransfer.files); };
}
async function uploadDocs(files) {
  const results = [];
  for (const f of files) {
    toast(`Lecture de ${f.name}…`);
    const fd = new FormData(); fd.append("file", f);
    try { results.push({ name: f.name, ...(await api("/api/documents", { method: "POST", body: fd })) }); } catch (e) { toast(`${f.name} : ${e.message}`, true); }
  }
  const auto = results.filter((r) => r.status === "rattache").length;
  toast(`${results.length} justificatif(s) déposé(s), ${auto} rattaché(s) automatiquement.`);
  location.hash = "#/operations?tab=pieces";
  route();
}
async function renderPieces() {
  const docs = await api("/api/documents?unlinked=true");
  $("#tab").innerHTML = `
    <div id="dropzone" class="drop" role="button" tabindex="0" aria-label="Déposer des justificatifs">${ic("upload")}<strong>Déposez vos factures et tickets</strong><span class="small">PDF, JPG ou PNG, ou prenez une photo sur téléphone : lecture automatique et rapprochement avec Qonto.</span></div>
    <p class="muted small" style="margin-top:14px">Justificatifs déposés ici et pas encore rattachés à une opération. Les pièces jointes dans Qonto sont rattachées automatiquement à leur opération. Les données lues par l'IA sont des propositions : vérifiez-les avant de valider.</p>
    <div class="table-wrap"><table><thead><tr><th>Fichier</th><th>Fournisseur</th><th>Date</th><th class="right">TTC</th><th>Lecture</th><th></th></tr></thead>
    <tbody>${docs.map((x) => `<tr><td><a href="/api/documents/${x.id}/file" target="_blank">${esc(x.original_name)}</a></td><td>${esc(x.party_name || "")}</td><td>${d(x.doc_date)}</td>
      <td class="num">${x.amount_cents ? eur(x.amount_cents) : ""}</td><td>${x.ai_data ? `<span class="badge ${x.ai_data.source === "facturx" ? "b-ok" : "b-ai"}">${x.ai_data.source === "facturx" ? "Factur-X" : "IA"}</span>` : `<span class="badge">${x.ai_status === "manuel" ? "Saisie manuelle" : "Non lu"}</span>`}</td>
      <td class="right"><button class="sm" onclick="openPiece(${x.id})">Traiter</button></td></tr>`).join("")}</tbody></table>
    ${docs.length ? "" : emptyState("Aucun justificatif en attente.", "file")}</div>`;
  setupDrop();
}
async function openPiece(id) {
  const docs = await api("/api/documents"); const doc = docs.find((x) => x.id === id);
  let ex = doc.ai_data; let matches = [];
  if (!ex) {
    try { const r = await post(`/api/documents/${id}/process`); ex = r.extraction; matches = r.matches || []; if (r.status === "manuel") toast(r.message); } catch (e) { toast(e.message, true); }
  } else {
    try { const r = await post(`/api/documents/${id}/process`); ex = r.extraction || ex; matches = r.matches || []; } catch (e) { /* lecture déjà faite */ }
  }
  ex = ex || {};
  const exps = (await api("/api/expenses")).filter((x) => !x.document_id).slice(0, 80);
  const cats = await categories();
  openDrawer(`<h2>${esc(doc.original_name)}</h2>
    <p><a href="/api/documents/${id}/file" target="_blank">Ouvrir le document</a> ${ex.source ? `<span class="badge ${ex.source === "facturx" ? "b-ok" : "b-ai"}">${ex.source === "facturx" ? "Lu depuis la facture électronique" : "Proposé par l'IA"}</span>` : ""}</p>
    ${(ex.anomalies || []).length ? `<div class="alert warn"><b>Points d'attention</b><ul style="margin:4px 0 0 18px;padding:0">${ex.anomalies.map((a) => `<li>${esc(a)}</li>`).join("")}</ul></div>` : ""}
    <form id="pf" class="panel panel-pad">
      <div class="grid2"><div class="field"><label>Fournisseur</label><input name="supplier_name" value="${esc(ex.supplier_name || "")}"></div>
        <div class="field"><label>Date</label><input type="date" name="date" value="${esc(ex.date || today())}"></div></div>
      <div class="grid2"><div class="field"><label>Libellé</label><input name="label" value="${esc(ex.description || "")}"></div>
        <div class="field"><label>N° de facture</label><input name="invoice_number" value="${esc(ex.invoice_number || "")}"></div></div>
      <div class="grid4"><div class="field"><label>HT</label><input name="ht" value="${centsToInput(ex.ht_cents)}"></div><div class="field"><label>TVA</label><input name="vat" value="${centsToInput(ex.vat_cents)}"></div>
        <div class="field"><label>TTC</label><input name="ttc" value="${centsToInput(ex.ttc_cents)}"></div><div class="field"><label>Taux</label><select name="vat_rate">${["20", "10", "5.5", "2.1", "0"].map((r) => `<option ${ex.vat_rate === r ? "selected" : ""}>${r}</option>`).join("")}<option value="multi" ${ex.vat_rate === "multi" ? "selected" : ""}>Plusieurs taux</option></select></div></div>
      <div class="grid3"><div class="field"><label>Catégorie</label><select name="category_id">${cats.filter((c) => c.active).map((c) => `<option value="${c.id}" ${ex.category_id == c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
        <div class="field"><label>TVA</label><select name="vat_regime">${Object.entries(REGIMES).map(([k, l]) => `<option value="${k}" ${ex.vat_regime === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="field"><label>Nature</label><select name="nature"><option value="services">Services</option><option value="biens" ${ex.nature === "biens" ? "selected" : ""}>Biens</option></select></div></div>
      <h3>Rattacher à</h3>
      ${matches.map((m, i) => `<label class="check"><input type="radio" name="target" value="tx:${m.transaction.id}" ${i === 0 ? "checked" : ""}> Opération Qonto du ${d(m.transaction.date)} · ${esc(m.transaction.counterparty || "")} · ${eur(m.transaction.amount_cents)} <span class="badge b-info">${Math.round(m.score * 100)} %</span></label>`).join("")}
      ${exps.length ? `<label class="check"><input type="radio" name="target" value="exp" ${matches.length ? "" : ""}> Dépense déjà saisie sans justificatif : <select name="expense_id" style="width:auto;margin-left:6px">${exps.map((x) => `<option value="${x.id}">${d(x.date)} ${esc(x.supplier_name || "")} ${eur(x.ttc_cents)}</option>`).join("")}</select></label>` : ""}
      <label class="check"><input type="radio" name="target" value="new" ${matches.length ? "" : "checked"}> Nouvelle dépense non encore payée par Qonto
        <select name="payment_method" style="width:auto;margin-left:6px"><option value="perso">payée personnellement</option><option value="a_payer">à payer</option></select></label>
      <div style="margin-top:14px"><button class="primary" type="submit">Valider la proposition</button></div>
    </form>`);
  $("#pf").onsubmit = async (e) => {
    e.preventDefault(); const f = formData(e.target); const target = $("input[name=target]:checked", e.target)?.value || "new";
    const expense = { supplier_name: f.supplier_name, label: f.label, invoice_number: f.invoice_number, category_id: Number(f.category_id), vat_regime: f.vat_regime,
      vat_rate: f.vat_rate, nature: f.nature, ht_cents: toCents(f.ht), vat_cents: toCents(f.vat), ttc_cents: toCents(f.ttc), date: f.date };
    let body;
    if (target.startsWith("tx:")) { body = { action: "transaction", transaction_id: Number(target.slice(3)), expense: { ...expense, ht_cents: undefined, ttc_cents: undefined } }; }
    else if (target === "exp") body = { action: "expense", expense_id: Number(f.expense_id) };
    else body = { action: "new_expense", expense: { ...expense, payment_method: f.payment_method, status: "a_valider", source: ex.source === "ia" ? "ia" : "manuel" } };
    await run(() => post(`/api/documents/${id}/confirm`, body), "Justificatif traité");
    closeDrawer(); route();
  };
}
async function expenseForm(x, mode) {
  const cats = await categories();
  x = x || { date: today(), payment_method: mode === "perso" ? "perso" : "a_payer", vat_regime: "fr", vat_rate: "20", nature: "services" };
  const edit = !!x.id;
  const html = `<h2>${edit ? "Modifier la dépense" : mode === "perso" ? "Dépense payée personnellement" : "Nouvelle dépense"}</h2>
    ${mode === "perso" ? `<div class="alert info">La dépense est enregistrée en charge et le montant est inscrit à votre crédit en compte courant d'associé (la société vous le doit). Son remboursement ultérieur ne sera pas compté une seconde fois.</div>` : ""}
    <form id="xf">
      <div class="grid2"><div class="field"><label>Date</label><input type="date" name="date" value="${esc(x.date)}"></div><div class="field"><label>Fournisseur</label><input name="supplier_name" value="${esc(x.supplier_name || "")}"></div></div>
      <div class="grid2"><div class="field"><label>Libellé</label><input name="label" value="${esc(x.label || "")}"></div><div class="field"><label>N° de facture</label><input name="invoice_number" value="${esc(x.invoice_number || "")}"></div></div>
      <div class="grid4"><div class="field"><label>HT</label><input name="ht" value="${edit ? centsToInput(x.ht_cents) : ""}"></div><div class="field"><label>TVA</label><input name="vat" value="${edit ? centsToInput(x.vat_cents) : ""}"></div>
        <div class="field"><label>TTC</label><input name="ttc" value="${edit ? centsToInput(x.ttc_cents) : ""}"></div><div class="field"><label>Taux</label><select name="vat_rate">${["20", "10", "5.5", "2.1", "0"].map((r) => `<option ${String(x.vat_rate) === r ? "selected" : ""}>${r}</option>`).join("")}<option value="multi" ${x.vat_rate === "multi" ? "selected" : ""}>Plusieurs taux</option></select></div></div>
      <p class="hint" style="margin-top:-6px">Renseignez le TTC et le taux : HT et TVA sont calculés. Ou saisissez les montants exacts de la facture. Ticket avec plusieurs taux (repas à 10 %, vin à 20 %) : choisissez « Plusieurs taux » et saisissez le total de TVA du ticket.</p>
      <div class="grid3"><div class="field"><label>Catégorie</label><select name="category_id"><option value="">Choisir…</option>${cats.filter((c) => c.active || c.id === x.category_id).map((c) => `<option value="${c.id}" ${x.category_id === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
        <div class="field"><label>TVA</label><select name="vat_regime">${Object.entries(REGIMES).map(([k, l]) => `<option value="${k}" ${x.vat_regime === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="field"><label>Nature</label><select name="nature"><option value="services">Services</option><option value="biens" ${x.nature === "biens" ? "selected" : ""}>Biens</option></select></div></div>
      <div class="grid3"><div class="field"><label>Paiement</label><select name="payment_method">${Object.entries(PAYMENT).map(([k, l]) => `<option value="${k}" ${x.payment_method === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="field"><label>TVA récupérable %</label><input name="vat_recovery" type="number" min="0" max="100" value="${x.vat_recovery ?? ""}" placeholder="selon catégorie"></div>
        <div class="field"><label>Charge déductible %</label><input name="deductible" type="number" min="0" max="100" value="${x.deductible ?? ""}" placeholder="selon catégorie"></div></div>
      <div class="grid2"><div class="field"><label>Bénéficiaire (cadeaux)</label><input name="beneficiary" value="${esc(x.beneficiary || "")}"></div>
        <div class="field"><label>Justificatif ${x.document_id ? "(remplacer)" : ""}</label>${fileField("file", x.document_id ? "Remplacer le justificatif" : "Ajouter un justificatif")}</div></div>
      <div class="field"><label>Commentaire</label><textarea name="comment" rows="2">${esc(x.comment || "")}</textarea></div>
      ${edit && x.status === "valide" ? `<div class="field"><label>Motif de la correction (dépense validée : la modification sera tracée par contrepassation)</label><input name="reason" required></div>` : ""}
      <button class="primary" type="submit">Enregistrer</button>
    </form>`;
  openDrawer(html);
  $("#xf").onsubmit = async (e) => {
    e.preventDefault(); const f = formData(e.target);
    let document_id = x.document_id || null; const file = e.target.querySelector("[name=file]").files[0];
    if (file) { const fd = new FormData(); fd.append("file", file); fd.append("process", "false"); document_id = (await api("/api/documents", { method: "POST", body: fd })).document_id; }
    const body = { date: f.date, supplier_name: f.supplier_name, label: f.label, invoice_number: f.invoice_number, vat_rate: f.vat_rate, vat_regime: f.vat_regime,
      nature: f.nature, payment_method: f.payment_method, category_id: f.category_id ? Number(f.category_id) : null, beneficiary: f.beneficiary, comment: f.comment, document_id };
    const ht = toCents(f.ht), vat = toCents(f.vat), ttc = toCents(f.ttc);
    if (ht !== null) body.ht_cents = ht; if (vat !== null) body.vat_cents = vat; if (ttc !== null) body.ttc_cents = ttc;
    if (edit && ht === null && vat === null && ttc === null) { /* montants inchangés */ }
    if (f.vat_recovery !== "") body.vat_recovery = Number(f.vat_recovery);
    if (f.deductible !== "") body.deductible = Number(f.deductible);
    if (f.reason) body.reason = f.reason;
    const r = edit ? await run(() => put(`/api/expenses/${x.id}`, body), "Dépense mise à jour") : await run(() => post("/api/expenses", body), "Dépense enregistrée");
    (r.warnings || []).forEach((w) => toast(w, true));
    openExpense(r.id || x.id); refreshView();
  };
}
async function openExpense(id) {
  const x = await api(`/api/expenses/${id}`);
  openDrawer(`<h2>${esc(x.supplier_name || "")} · ${esc(x.label)}</h2>
    <div style="margin-bottom:10px">${badge(x.status)} <span class="badge">${esc(x.source)}</span></div>
    ${x.warnings.length ? `<div class="alert warn"><ul style="margin:0 0 0 18px;padding:0">${x.warnings.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div>` : ""}
    <dl class="kv"><dt>Date</dt><dd>${d(x.date)}</dd><dt>Montants</dt><dd>HT ${expAmt(x, x.ht_cents)} · TVA ${expAmt(x, x.vat_cents)} (${x.vat_rate === "multi" ? "plusieurs taux" : esc(x.vat_rate || "") + " %"}) · TTC <b>${expAmt(x, x.ttc_cents)}</b>${x.ttc_cents < 0 ? `<div class="small" style="margin-top:4px"><span class="badge b-ok">Remboursement reçu</span> Vient en déduction de vos charges : il n'augmente pas vos dépenses.</div>` : ""}</dd>
      <dt>Régime de TVA</dt><dd>${REGIMES[x.vat_regime]} · récupérable ${x.vat_recovery} %</dd><dt>Catégorie</dt><dd>${esc(x.category || "Non catégorisée")}</dd>
      <dt>Traitement fiscal</dt><dd>${esc(x.rule_explanation || "")} Charge déductible ${x.deductible} %.</dd>
      <dt>Paiement</dt><dd>${PAYMENT[x.payment_method]} · payé ${eur(x.paid_cents)}</dd><dt>Justificatif</dt><dd>${x.document ? docLink(x.document)
        : x.doc_status === "perdu" ? `<span class="badge plain">Déclaré perdu</span> <span class="small muted">${esc(x.doc_note || "")}</span><div style="margin-top:6px">${attachButton("exp", x.id)} <button class="sm ghost" onclick="unlost(${x.id})">Annuler la déclaration</button></div>`
        : !x.needs_document ? `<span class="muted">Non requis${x.code === "banque" ? " (le relevé Qonto justifie ce frais sans TVA)" : ""}</span>`
        : `${attachButton("exp", x.id)} <button class="sm ghost" onclick="lostForm(${x.id})">J'ai perdu le justificatif</button>`}</dd>
      ${x.comment ? `<dt>Commentaire</dt><dd>${esc(x.comment)}</dd>` : ""}</dl>
    <div class="toolbar" style="margin-top:14px"><button onclick="expenseForm(${ref(x)})">Modifier</button>
      ${x.status !== "valide" ? `<button class="primary" onclick="validateExpense(${x.id})">Valider</button><button class="danger" onclick="deleteExpense(${x.id})">Supprimer</button>` : ""}</div>
    <h3>Écritures comptables</h3>${entriesHtml(x.entries)}
    <h3>Historique</h3>${x.history.map((h) => `<div class="small muted">${new Date(h.ts).toLocaleString("fr-FR")} · ${esc(h.action)} ${h.reason ? "· " + esc(h.reason) : ""}</div>`).join("")}`);
}
async function validateExpense(id) { await run(() => post(`/api/expenses/${id}/validate`), "Dépense validée"); openExpense(id); refreshView(); }
async function deleteExpense(id) { if (!confirm("Supprimer cette dépense ?")) return; await run(() => del(`/api/expenses/${id}`), "Dépense supprimée"); closeDrawer(); route(); }


// ------------------------------------------------------------------ échéances et DES
const CAL_STATE = { en_retard: ["En retard", "b-bad"], bientot: ["Dans les 15 jours", "b-warn"], a_venir: ["À venir", "plain"], faite: ["Faite", "b-ok"] };
const calLink = (it) => it.link ? (it.link.startsWith("#") ? `<a href="${esc(it.link)}">Ouvrir</a>` : `<a href="${esc(it.link)}" target="_blank" rel="noopener">Site officiel</a>`) : "";
const calRow = (it) => `<li class="cal-item ${it.state}">
  <div class="cal-date"><b>${new Date(it.due + "T12:00:00").toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}</b><small>${it.due.slice(0, 4)}</small></div>
  <div class="cal-body"><div><b>${esc(it.title)}</b> <span class="badge plain">${esc(it.category || "")}</span> ${it.state !== "a_venir" ? `<span class="badge ${CAL_STATE[it.state][1]}">${CAL_STATE[it.state][0]}${it.state === "en_retard" ? ` (${-it.days} j)` : it.state === "bientot" ? ` (${it.days === 0 ? "aujourd'hui" : "J-" + it.days})` : ""}</span>` : ""}</div>
    <div class="small muted">${esc(it.note)}</div><div class="small" style="margin-top:4px">${calLink(it)}</div></div>
  <div class="cal-act">${it.auto_done ? `<span class="small muted">Déposée</span>` : `<button class="sm ${it.done ? "ghost" : ""}" onclick="calDone(${ref(it.key)}, ${!it.done})">${it.done ? "Annuler" : ic("check") + "Fait"}</button>`}</div></li>`;
async function calDoneMany(keys) {
  if (!confirm(`Marquer ${keys.length} déclaration(s) de TVA comme déjà déposée(s) ?`)) return;
  await run(() => post("/api/calendar/done", { keys, done: true }), "Échéances mises à jour"); refreshView();
}
async function calDone(key, done) { await run(() => post("/api/calendar/done", { key, done })); Socle.undoable(done ? "Échéance marquée comme faite" : "Échéance de nouveau à faire", () => post("/api/calendar/done", { key, done: !done }).then(refreshView)); refreshView(); }
ROUTES.echeances = async (p) => {
  setActions(`<button onclick="calSettings()">${ic("sliders")}Rappels par e-mail</button>`);
  const [c, des, clients] = await Promise.all([api("/api/calendar"), api("/api/des"), api("/api/des-clients")]);
  const groups = { en_retard: [], bientot: [], a_venir: [], faite: [] };
  c.items.forEach((it) => groups[it.state].push(it));
  const upcoming = groups.a_venir.filter((it) => it.days <= 200);
  const later = groups.a_venir.length - upcoming.length;
  const r = c.reminders;
  $("#view").innerHTML = `
    <div class="alert ${r.enabled ? "info" : "warn"}">${ic(r.enabled ? "info" : "alert")}<span>${r.enabled ? `Rappels par e-mail actifs : ${r.days_before} jours avant puis le jour même, à <b>${esc(r.email || c.admin_email)}</b>.` : "Rappels par e-mail désactivés."} <a href="#" onclick="calSettings();return false">Modifier</a></span></div>
    ${groups.en_retard.length ? `<div class="toolbar" style="margin-top:22px"><h2 style="margin:0">En retard</h2><span class="spacer"></span>
      ${groups.en_retard.some((it) => it.category === "TVA") ? `<button class="sm" onclick="calDoneMany(${ref(groups.en_retard.filter((it) => it.category === "TVA").map((it) => it.key))})">${ic("check")}Déclarations de TVA déjà déposées (Dougs)</button>` : ""}</div>
      <ul class="cal-list" style="margin-top:10px">${groups.en_retard.map(calRow).join("")}</ul>` : ""}
    <h2>Dans les 15 jours</h2>${groups.bientot.length ? `<ul class="cal-list">${groups.bientot.map(calRow).join("")}</ul>` : `<p class="muted small">Rien dans les 15 prochains jours.</p>`}
    <h2>À venir</h2><ul class="cal-list">${upcoming.map(calRow).join("")}</ul>${later ? `<p class="small muted">${later} échéance(s) plus lointaine(s).</p>` : ""}
    ${groups.faite.length ? `<details style="margin-top:14px"><summary><b>Faites</b> (${groups.faite.length})</summary><ul class="cal-list">${groups.faite.slice().reverse().map(calRow).join("")}</ul></details>` : ""}
    <h2 id="des">Déclaration européenne de services (DES)</h2>
    <p class="small muted" style="margin-top:0">Chaque mois où vous facturez une prestation à un <b>client professionnel d'un autre pays de l'UE</b>, déclarez son numéro de TVA et le montant HT (en euros, sans centimes) sur douane.gouv.fr avant le 10e jour ouvré du mois suivant. La facture se fait sans TVA, avec la mention « Autoliquidation ». Un client hors UE n'entre pas dans la DES.</p>
    ${des.length ? `<div class="table-wrap"><table><thead><tr><th>Mois</th><th>Clients (numéro de TVA)</th><th class="right">Montant HT</th><th>Échéance</th><th></th></tr></thead><tbody>
      ${des.map((m) => `<tr><td>${esc(new Date(m.month + "-15").toLocaleDateString("fr-FR", { month: "long", year: "numeric" }))}</td>
        <td>${m.lines.map((l) => `${esc(l.client)} <span class="mono small">${esc(l.vat_number || "numéro manquant")}</span>`).join("<br>")}${m.issues.length ? `<div class="small neg">${m.issues.map(esc).join("<br>")}</div>` : ""}</td>
        <td class="num">${m.total_euros} €</td><td>${d(m.due)} ${m.done ? badge("valide") : ""}</td>
        <td class="right"><a class="btn sm" href="/api/des/${m.month}/csv">${ic("download")}CSV</a> <button class="sm" onclick="calDone('des:${m.month}', ${!m.done})">${m.done ? "Annuler" : "Déclarée"}</button></td></tr>`).join("")}
      </tbody></table></div>` : `<p class="small">Aucune prestation à un client professionnel de l'UE pour l'instant. Renseignez le pays de vos clients facturés sans TVA ci-dessous.</p>`}
    <h3>Clients facturés sans TVA</h3>
    <p class="small muted" style="margin-top:0">Indiquez le pays et le numéro de TVA de chaque client. Client de l'UE avec numéro de TVA : DES et mention « Autoliquidation ». Client hors UE : mention « TVA non applicable, article 259-1 du CGI ». Client en France : la TVA à 20 % est due.</p>
    <div class="table-wrap"><table><thead><tr><th>Client</th><th class="right">Factures</th><th>Pays</th><th>N° de TVA intracommunautaire</th><th></th></tr></thead><tbody>
      ${clients.map((x) => `<tr><td>${esc(x.name)}<div class="small muted">dernière facture ${d(x.last_date)}</div></td><td class="num">${x.invoices} · ${eur(x.ht_cents)}</td>
        <td><select id="cc-${x.id}" style="width:auto"><option value="">À préciser</option>${Object.entries(COUNTRIES).map(([k, l]) => `<option value="${k}" ${x.country === k ? "selected" : ""}>${l}</option>`).join("")}</select></td>
        <td><input id="vat-${x.id}" value="${esc(x.vat_number || "")}" placeholder="ex. BG123456789" style="max-width:190px"></td>
        <td class="right" style="white-space:nowrap"><button class="sm ghost" onclick="checkVies(${x.id})">Vérifier (VIES)</button> <button class="sm primary" onclick="saveClient(${x.id})">Enregistrer</button></td></tr>`).join("")}
    </tbody></table>${clients.length ? "" : emptyState("Aucun client facturé sans TVA.", "user")}</div>`;
  const nav = $("#c-echeances"); if (nav) nav.textContent = groups.en_retard.length + groups.bientot.length || "";
  if (p.des) $("#des").scrollIntoView();
};
const COUNTRIES = { FR: "France", DE: "Allemagne", AT: "Autriche", BE: "Belgique", BG: "Bulgarie", CY: "Chypre", HR: "Croatie", DK: "Danemark", ES: "Espagne", EE: "Estonie", FI: "Finlande", GR: "Grèce", HU: "Hongrie", IE: "Irlande", IT: "Italie", LV: "Lettonie", LT: "Lituanie", LU: "Luxembourg", MT: "Malte", NL: "Pays-Bas", PL: "Pologne", PT: "Portugal", CZ: "Tchéquie", RO: "Roumanie", SK: "Slovaquie", SI: "Slovénie", SE: "Suède", CH: "Suisse (hors UE)", GB: "Royaume-Uni (hors UE)", US: "États-Unis (hors UE)", CA: "Canada (hors UE)", MA: "Maroc (hors UE)", TN: "Tunisie (hors UE)", DZ: "Algérie (hors UE)", AE: "Émirats arabes unis (hors UE)", XX: "Autre pays hors UE" };
async function saveClient(id) {
  await run(() => put(`/api/parties/${id}`, { country: $(`#cc-${id}`).value, vat_number: $(`#vat-${id}`).value }), "Client enregistré");
  refreshView();
}
async function checkVies(id) {
  const v = $(`#vat-${id}`).value;
  if (!v) { toast("Saisissez d'abord le numéro de TVA.", true); return; }
  const r = await run(() => post("/api/vies", { vat_number: v }));
  toast(r.valid ? `Numéro valide${r.name && r.name !== "---" ? " : " + r.name : ""}` : "Numéro invalide sur VIES : vérifiez-le auprès du client.", !r.valid);
}
async function calSettings() {
  const c = await api("/api/calendar"); const s = c.reminders;
  openModal(`<h2 style="margin-top:0">Rappels par e-mail</h2><form id="remf">
    <label class="check"><input type="checkbox" name="enabled" ${s.enabled ? "checked" : ""}> Recevoir un e-mail avant chaque échéance</label>
    <label class="check"><input type="checkbox" name="backup_email" ${s.backup_email ? "checked" : ""}> Recevoir chaque semaine une sauvegarde de mes données par e-mail (copie hors de l'hébergement)</label>
    <div class="grid2" style="margin-top:10px"><div class="field"><label>Adresse e-mail</label><input type="email" name="email" value="${esc(s.email || "")}" placeholder="${esc(c.admin_email)}"></div>
      <div class="field"><label>Premier rappel (jours avant)</label><input type="number" min="1" max="30" name="days_before" value="${Number(s.days_before) || 7}"></div></div>
    <p class="small muted">Un second rappel est envoyé le jour même si l'échéance n'est pas marquée comme faite. Les e-mails partent de votre WordPress : vérifiez vos indésirables lors du premier envoi.</p>
    <div class="toolbar"><button class="primary" type="submit">Enregistrer</button><button type="button" onclick="testReminder()">Envoyer un e-mail de test</button><button type="button" class="ghost" onclick="closeModal()">Fermer</button></div></form>`);
  $("#remf").onsubmit = async (e) => { e.preventDefault(); const f = formData(e.target);
    await run(() => put("/api/settings/reminders", { enabled: !!f.enabled, email: f.email, days_before: Number(f.days_before) || 7, backup_email: !!f.backup_email }), "Rappels enregistrés");
    closeModal(); refreshView(); };
}
async function testReminder() { const r = await run(() => post("/api/calendar/test-email")); toast(r.ok ? `E-mail de test envoyé à ${r.to}` : "L'envoi a échoué : votre hébergement n'envoie peut-être pas d'e-mails (extension SMTP conseillée).", !r.ok); }

// ------------------------------------------------------------------ associé
ROUTES.associe = async () => {
  setActions(`<button class="primary" onclick="movementForm('apport')">${ic("plus")}Enregistrer un apport</button><button onclick="movementForm('remboursement')">Enregistrer un remboursement</button>
    <button onclick="expenseForm(null,'perso')">Dépense payée personnellement</button>`);
  const a = await api("/api/associate");
  $("#view").innerHTML = `
    <div class="cards">
      <div class="card"><div class="label">Total injecté</div><div class="value">${eur(a.total_injecte_cents)}</div><div class="sub">${eur(a.apports_cents)} d'apports + ${eur(a.avances_frais_cents)} de frais avancés</div></div>
      <div class="card"><div class="label">Remboursé par la société</div><div class="value">${eur(a.remboursements_cents)}</div></div>
      <div class="card"><div class="label">Restant dû par la société</div><div class="value">${eur(a.du_par_la_societe_cents)}</div><div class="sub">Compte courant ${esc(a.sens.split(":")[0])}</div></div>
      <div class="card"><div class="label">Capital social</div><div class="value">${eur(a.capital_social_cents)}</div><div class="sub">Libéré comptabilisé ${eur(a.capital_libere_comptabilise_cents)}</div></div>
    </div>
    ${a.solde_cents < 0 ? `<div class="alert bad">${esc(a.sens)}</div>` : ""}
    <div class="alert info" style="margin-top:14px">Un apport en compte courant n'est ni un chiffre d'affaires ni une augmentation de capital : c'est une dette de la société envers vous (compte 455), remboursable à tout moment. Une augmentation de capital passe par une décision et des formalités spécifiques.</div>
    ${a.en_attente_de_virement.length ? `<h2>En attente de rapprochement avec Qonto</h2><div class="table-wrap"><table class="list">${a.en_attente_de_virement.map((m) => `<tr><td>${d(m.date)}</td><td class="m">${esc(m.type[0].toUpperCase() + m.type.slice(1))}<div class="small muted show-sm">${d(m.date)}</div></td><td class="num v">${eur(m.amount_cents)}</td><td>${esc(m.comment || "")}</td><td class="right x"><button class="sm" onclick="linkMovement(${m.id}, ${m.type === "remboursement" ? -m.amount_cents : m.amount_cents}, '${m.date}')">Rapprocher</button> <button class="sm ghost" onclick="delMovement(${m.id})">Supprimer</button></td></tr>`).join("")}</table></div>` : ""}
    <h2>Mouvements du compte courant (455)</h2>
    <div class="table-wrap"><table class="list"><thead><tr><th>Date</th><th>Opération</th><th class="right">Apport / avance</th><th class="right">Remboursement</th></tr></thead>
    <tbody>${a.mouvements.map((m) => `<tr><td>${d(m.date)}</td><td class="m">${esc(m.line_label || m.label)} <span class="muted small">${esc(m.journal)}</span><div class="small muted show-sm">${d(m.date)}</div></td><td class="num v">${m.credit_cents ? eur(m.credit_cents) : ""}</td><td class="num v">${m.debit_cents ? `<span class="show-sm">-</span>${eur(m.debit_cents)}` : ""}</td></tr>`).join("")}</tbody>
    <tfoot><tr><td colspan="2" class="m">Solde (positif : la société vous doit)</td><td colspan="2" class="num v">${eur(a.solde_cents)}</td></tr></tfoot></table>
    ${a.mouvements.length ? "" : emptyState("Aucun mouvement.", "user")}</div>
    ${a.perso_expenses.length ? `<h2>Dépenses payées personnellement</h2><div class="table-wrap"><table class="list">${a.perso_expenses.map((x) => `<tr class="click" tabindex="0" onclick="location.hash='#/depenses?id=${x.id}'"><td>${d(x.date)}</td><td class="m">${esc(x.supplier_name || "")} ${esc(x.label)}<div class="small muted show-sm">${d(x.date)} · ${esc(x.category || "")}</div></td><td>${esc(x.category || "")}</td><td class="num v">${eur(x.ttc_cents)}</td></tr>`).join("")}</table></div>` : ""}`;
};
function movementForm(type) {
  openModal(`<h2 style="margin-top:0">${type === "apport" ? "Apport personnel" : "Remboursement de compte courant"}</h2><form id="mvf">
    <div class="grid2"><div class="field"><label>Date</label><input type="date" name="date" value="${today()}"></div><div class="field"><label>Montant</label><input name="amount" required></div></div>
    <div class="field"><label>Commentaire</label><input name="comment"></div>
    <p class="hint">Le virement Qonto correspondant sera recherché pour le rapprocher. Si le virement est déjà importé, vous pouvez aussi le catégoriser directement dans Banque.</p>
    <button class="primary" type="submit">Enregistrer</button></form>`);
  $("#mvf").onsubmit = async (e) => {
    e.preventDefault(); const f = formData(e.target);
    const r = await run(() => post("/api/associate/movements", { type, date: f.date, amount_cents: toCents(f.amount), comment: f.comment }), "Mouvement enregistré");
    closeModal();
    if (r.candidates && r.candidates.length) { linkMovement(r.id, null, null, r.candidates); } else route();
  };
}
async function linkMovement(id, amount, date, cands) {
  if (!cands) { const all = await api(`/api/transactions?status=a_verifier`); cands = all.filter((t) => t.amount_cents === amount); }
  openModal(`<h2 style="margin-top:0">Rapprocher d'un virement Qonto</h2>${cands.length ? cands.map((t) => `<div class="toolbar"><span>${d(t.date)} · ${esc(t.counterparty || t.label)} · ${eur(t.amount_cents)}</span><span class="spacer"></span><button class="sm primary" onclick="doLink(${id},${t.id})">Rapprocher</button></div>`).join("") : `<p class="muted">Aucun virement du même montant à rapprocher pour l'instant.</p>`}<button class="ghost" onclick="closeModal();route()">Plus tard</button>`);
}
async function doLink(mv, tx) { await run(() => post(`/api/associate/movements/${mv}/link`, { transaction_id: tx }), "Rapproché"); closeModal(); route(); }
async function delMovement(id) { if (!confirm("Supprimer ce mouvement ?")) return; await run(() => del(`/api/associate/movements/${id}`), "Mouvement supprimé"); route(); }

// ------------------------------------------------------------------ TVA
ROUTES.tva = async (p) => {
  const year = Number(p.year || new Date().getFullYear());
  const periods = await api(`/api/vat/periods?year=${year}`);
  const cur = periods.find((x) => x.start === p.start) || periods.find((x) => x.start <= today() && today() <= x.end && !p.start) || periods.filter((x) => x.end < today()).pop() || periods[0];
  setActions(`<select style="width:auto" onchange="location.hash='#/tva?year='+this.value">${[year - 1, year, year + 1].map((y) => `<option ${y === year ? "selected" : ""}>${y}</option>`).join("")}</select>`);
  const [data, ex, taxp] = await Promise.all([api(`/api/vat/compute?start=${cur.start}&end=${cur.end}`), api(`/api/vat/exercise?date=${cur.start}`).catch(() => null), api("/api/vat/tax-payments").catch(() => [])]);
  window._taxp = taxp;
  const L = data.lignes;
  const MOIS = (m) => new Date(m + "-15").toLocaleDateString("fr-FR", { month: "short", year: "2-digit" });
  const exHtml = ex ? `
    <h2 style="margin-top:0">Sur l'exercice <span class="muted small" style="font-weight:400">du ${d(ex.exercice.start_date)} au ${d(ex.exercice.end_date)}</span></h2>
    <div class="cards">
      <div class="card"><div class="label">TVA récupérable (déductible)</div><div class="value">${eur(ex.deductible_cents)}</div><div class="sub">Cumul de l'exercice</div></div>
      <div class="card"><div class="label">TVA collectée</div><div class="value">${eur(ex.collectee_cents)}</div><div class="sub">${ex.en_attente_cents ? `+ ${eur(ex.en_attente_cents)} en attente d'encaissement` : "Sur les encaissements"}</div></div>
      <div class="card hero"><div class="label">${ex.position_cents < 0 ? "Crédit de TVA cumulé" : "TVA restant à payer"}</div><div class="value">${eur(Math.abs(ex.position_cents))}</div><div class="sub">À ce jour${ex.fin_mois_precedent ? ` · au ${d(ex.fin_mois_precedent.date)} (dernier mois clos) : <b>${eur(Math.abs(ex.fin_mois_precedent.position_cents))}</b>${ex.fin_mois_precedent.position_cents > 0 ? " à payer" : ""}` : ""}<br>TVA déjà payée sur l'exercice : ${eur(ex.payee_cents)}${ex.ouverture_cents ? `<br>Dont repris de l'exercice précédent : ${eur(Math.abs(ex.ouverture_cents))} ${ex.ouverture_cents < 0 ? "de crédit" : "à payer"}` : ""}</div></div>
      <div class="card"><div class="label">TVA non récupérable</div><div class="value">${eur(ex.non_recuperable_cents)}</div><div class="sub">Incluse dans les charges</div></div>
    </div>
    <details style="margin-top:10px"><summary class="small"><b>Détail mois par mois</b></summary>
    <div class="table-wrap" style="margin-top:8px"><table><thead><tr><th>Mois</th><th class="right">Collectée</th><th class="right">Récupérable</th><th class="right">Solde</th></tr></thead>
    <tbody>${ex.mois.map((m) => `<tr><td>${esc(MOIS(m.month))}</td><td class="num">${eur(m.collectee_cents)}</td><td class="num">${eur(m.deductible_cents)}</td><td class="num">${eurSigned(m.solde_cents)}</td></tr>`).join("")}
    <tr class="total"><td>Total</td><td class="num">${eur(ex.collectee_cents)}</td><td class="num">${eur(ex.deductible_cents)}</td><td class="num">${eurSigned(ex.solde_cents)}</td></tr></tbody></table></div></details>
    ${taxp.length ? `<h2>Paiements aux impôts de l'exercice</h2>
      <p class="small muted" style="margin-top:0">La TVA payée n'est pas une charge : elle compte dans la TVA déjà payée. La CFE est une charge, sans TVA. En cas de doute, la référence du prélèvement indique l'impôt : « TVA » et « 3310CA3 » désignent une déclaration de TVA.</p>
      <div class="table-wrap"><table class="list"><thead><tr><th>Date</th><th>Opération</th><th class="right">Montant</th><th>Classement actuel</th><th></th></tr></thead><tbody>
      ${taxp.map((t) => `<tr><td>${d(t.date)}</td><td class="m">${esc(t.label)}<div class="small muted"><span class="show-sm">${d(t.date)} · </span>${esc([t.detail, t.reference].filter(Boolean).join(" · "))}</div></td><td class="num v">${eurSigned(t.amount_cents)}</td>
        <td class="x">${(t.is_vat || t.is_tax) && t.is_office ? `<span class="badge b-ok">${esc(t.classement)}</span>` : `<span class="badge b-warn">${esc(t.classement)}</span>`}</td>
        <td class="right x">${t.amount_cents > 0 ? "" : !t.is_office && t.similar ? `<button class="sm primary" onclick="fixTaxPayment(${t.id},'similar')">Reclasser en « ${esc(t.similar.name)} »</button>`
          : `<select class="taxsel" aria-label="Nature du paiement du ${d(t.date)}" onchange="fixTaxPayment(${t.id},this.value,this)"><option value="">${t.is_vat || t.is_tax ? "Modifier…" : "Préciser…"}</option>${t.is_vat ? "" : `<option value="tva">C'est de la TVA</option>`}<option value="cfe">C'est la CFE</option><option value="is">C'est l'impôt sur les sociétés</option><option value="autre">Autre dépense…</option></select>`}</td></tr>`).join("")}
      </tbody></table></div>` : ""}
    <h2>Période de déclaration</h2>` : "";
  const show = ca3Sort(Object.values(L).filter((l) => (l.base_cents || l.taxe_cents) || ["16", "20", "22", "23", "25", "TD", "27", "28", "32"].includes(l.code)));
  $("#view").innerHTML = exHtml + `
    <div class="toolbar">${periods.map((x) => `<button class="sm ${x.start === cur.start ? "primary" : ""}" onclick="location.hash='#/tva?year=${year}&start=${x.start}'">${esc(x.label)} ${x.status ? badge(x.status) : ""}</button>`).join("")}</div>
    <div class="cards">
      <div class="card"><div class="label">TVA collectée (brute)</div><div class="value">${eur(data.tva_brute_cents)}</div></div>
      <div class="card"><div class="label">TVA déductible</div><div class="value">${eur(data.tva_deductible_cents)}</div></div>
      <div class="card"><div class="label">${data.credit_cents ? "Crédit de TVA" : "TVA nette à payer"}</div><div class="value">${eur(data.credit_cents || data.a_payer_cents)}</div></div>
      <div class="card"><div class="label">TVA non récupérable</div><div class="value">${eur(data.non_recuperable_cents)}</div><div class="sub">Incluse dans les charges</div></div>
    </div>
    <p class="muted small" style="margin-top:12px">Période du ${d(cur.start)} au ${d(cur.end)} · formulaire ${cur.form}. La TVA sur prestations de services est retenue à l'encaissement (TVA collectée en attente : ${eur(data.tva_collectee_en_attente_cents)}). ${data.lignes_provisoires ? `<span class="badge b-warn">${data.lignes_provisoires} écriture(s) provisoire(s)</span>` : ""}</p>
    <div class="toolbar"><button class="primary" onclick="prepareVat('${cur.start}','${cur.end}')">Préparer ma déclaration</button>
      <a class="btn" href="/api/vat/export?start=${cur.start}&end=${cur.end}">${ic("download")}Exporter le dossier (PDF, Excel, justificatifs)</a></div>
    <div class="toolbar" style="margin-top:22px"><h2 style="margin:0">Rubriques de la déclaration ${cur.form}</h2><span class="spacer"></span>
      ${cur.status === "deposee" && cur.external ? `<span class="badge b-ok">Déposée hors du logiciel</span> <button class="sm ghost" onclick="delExternalVat(${cur.return_id})">Retirer</button>` : ""}
      ${!cur.status || cur.status === "preparee" ? `<button class="sm" onclick="externalVat('${cur.start}','${cur.end}')">Déjà déposée ailleurs (Dougs…)</button>` : ""}</div>
    ${lateVat(data)}
    <h3 style="margin-bottom:6px">Étape 1 sur impots.gouv : cases à cocher</h3>${vatTicks(L)}
    <h3 style="margin-bottom:6px">Étape 2 : montants à saisir</h3>
    <p class="small muted">Sur impots.gouv, les montants se saisissent <b>en euros, sans centimes</b> : reportez la colonne « À saisir ». La ligne 22 reprend automatiquement la ligne 27 de la déclaration précédente (enregistrée ici ou saisie comme « déposée ailleurs »).</p>
    <div class="table-wrap"><table><thead><tr><th>Ligne</th><th>Libellé</th><th class="right">Base HT</th><th class="right">Taxe</th><th class="right">À saisir (€)</th><th></th></tr></thead>
    <tbody>${show.map((l) => `<tr class="${l.detail.length ? "click" : ""}" ${l.detail.length ? `onclick="vatDetail('${l.code}')"` : ""}><td class="mono">${esc(l.code)}</td><td>${esc(l.libelle)}</td><td class="num">${l.base_cents !== null ? eur(l.base_cents) : ""}</td><td class="num">${l.taxe_cents !== null ? eur(l.taxe_cents) : ""}</td><td class="num"><b>${vatEuros(l)}</b></td><td class="small muted">${l.detail.length ? l.detail.length + " pièce(s)" : ""}</td></tr>`).join("")}</tbody></table></div>
    <p class="hint">Cliquez sur une ligne pour retrouver les factures qui la composent. Vérifiez la notice du formulaire de l'année avant report sur impots.gouv.fr. Aucune déclaration ni aucun paiement n'est transmis automatiquement.</p>`;
  window._vat = data;
};
async function fixTaxPayment(id, kind, el) {
  if (el) el.value = "";
  if (!kind) return;
  if (kind === "autre") return openTx(id);
  const s = kind === "similar" ? window._taxp.find((t) => t.id === id).similar : null;
  const what = s ? `catégorie « ${s.name} », comme vos autres prélèvements identiques` : { tva: "paiement de TVA", cfe: "CFE (charge, sans TVA)", is: "impôt sur les sociétés" }[kind];
  if (!confirm(`Classer ce paiement : ${what} ? L'ancien classement est annulé par contre passation (rien n'est effacé).`)) return;
  const body = s ? { type: "depense_nouvelle", category_id: Number(s.category_id), vat_regime: s.vat_regime, vat_rate: s.vat_rate, supplier_name: s.supplier_name, label: s.label, compute_vat: true, validate: true } : { type: kind, ...(kind === "cfe" ? { validate: true } : {}) };
  await run(() => post(`/api/transactions/${id}/classify`, body), "Paiement reclassé");
  refreshView();
}
// Ordre des lignes du formulaire CA3 (les clés numériques sont sinon triées par le navigateur)
const CA3_ORDER = ["A1", "A3", "B4", "E1", "E2", "08", "09", "9B", "10", "11", "13", "14", "15", "16", "17", "19", "20", "21", "22", "23", "25", "TD", "26", "27", "28", "32"];
const ca3Sort = (lines) => lines.slice().sort((a, b) => { const ia = CA3_ORDER.indexOf(a.code), ib = CA3_ORDER.indexOf(b.code);
  return (ia < 0 ? CA3_ORDER.indexOf("16") - 0.5 : ia) - (ib < 0 ? CA3_ORDER.indexOf("16") - 0.5 : ib); });
// Étape 1 sur impots.gouv : rubriques à cocher (les totaux 16, 23, 25, TD, 27, 28 et 32 sont calculés par le formulaire)
const CA3_TICK = {
  A1: "Cadre A : ventes et prestations de services imposables (votre chiffre d'affaires encaissé, HT)",
  A3: "Cadre A : achats de prestations de services intracommunautaires (autoliquidation)",
  B4: "Cadre A : achats auprès d'un assujetti non établi en France (hors UE)",
  E1: "Cadre A : exportations hors UE",
  E2: "Cadre A : autres opérations non imposables (clients étrangers sans TVA, prestations UE B2B)",
  "08": "Cadre B : TVA brute au taux normal de 20 % (base et taxe)",
  "9B": "Cadre B : TVA brute au taux de 10 % (base et taxe)",
  "09": "Cadre B : TVA brute au taux de 5,5 % (base et taxe)",
  P2: "Cadre B : TVA brute au taux de 2,1 % (base et taxe)",
  15: "Cadre B : TVA antérieurement déduite à reverser",
  19: "Cadre B : TVA déductible sur immobilisations",
  20: "Cadre B : TVA déductible sur autres biens et services",
  21: "Cadre B : autre TVA à déduire (régularisations)",
  22: "Cadre B : report du crédit de la déclaration précédente",
};
// Écritures ajoutées sur un mois déjà déclaré : reprises automatiquement dans la déclaration affichée
function lateVat(data) {
  const g = data.regularisation; if (!g || (!g.collectee_cents && !g.deductible_cents && !g.base_sans_tva_cents)) return "";
  const parts = [g.deductible_cents > 0 ? `${eur(g.deductible_cents)} de TVA à récupérer (ligne 21)` : "", g.deductible_cents < 0 ? `${eur(-g.deductible_cents)} de TVA déduite à reverser (ligne 15)` : "",
    g.collectee_cents ? `${eur(g.collectee_cents)} de TVA collectée (incluse dans la ligne du taux)` : "",
    g.base_sans_tva_cents ? `${eur(g.base_sans_tva_cents)} de ventes sans TVA (ligne E1 ou E2)` : ""].filter(Boolean);
  return `<div class="alert ${g.rectificative ? "warn" : "info"}">${ic(g.rectificative ? "alert" : "info")}<span>Des opérations ont été enregistrées ou corrigées sur un mois déjà déclaré. Cette déclaration les régularise : ${parts.join(", ")}.${g.rectificative ? " <b>Le montant dépasse 4 000 € : déposez plutôt une déclaration rectificative du mois concerné.</b>" : ""}
    ${(g.operations || []).length ? `<ul class="late-list">${g.operations.map((o) => `<li><span>${d(o.date)} · ${esc(o.libelle)} : <b>${eur(o.deductible_cents || o.collectee_cents)}</b></span><button class="sm" onclick="alreadyDeclared('${data.start || data.period_start}',[${o.ids.map(Number).join(",")}])">Déjà déclaré</button></li>`).join("")}</ul><span class="small">« Déjà déclaré » : à utiliser seulement si cette TVA figurait dans une déclaration déposée, par exemple par Dougs.</span>` : ""}</span></div>`;
}
async function alreadyDeclared(start, ids) {
  if (!confirm("Cette TVA figurait déjà dans une déclaration déposée ? Elle ne sera pas reprise dans celle ci.")) return;
  await run(() => post("/api/vat/already-declared", { start, ids }), "Noté : TVA déjà déclarée");
  refreshView();
}
function vatTicks(lines) {
  const L = Object.values(lines);
  const ticks = ca3Sort(L.filter((l) => CA3_TICK[l.code] && Math.round((l.taxe_cents || l.base_cents || 0) / 100) !== 0));
  if (!ticks.length) return `<div class="alert info">${ic("info")}<span>Aucune opération et aucun crédit à reporter : cochez <b>« Déclaration néant »</b> sur impots.gouv.</span></div>`;
  return `<ul class="tick-list">${ticks.map((l) => `<li><span class="tick-box" aria-hidden="true">${ic("check")}</span><span><b class="mono">${esc(l.code)}</b> · ${esc(CA3_TICK[l.code])}<span class="muted"> : ${l.base_cents !== null && l.base_cents ? `base ${Math.round(l.base_cents / 100).toLocaleString("fr-FR")} €` : ""}${l.base_cents && l.taxe_cents !== null ? ", " : ""}${l.taxe_cents ? `taxe ${Math.round(l.taxe_cents / 100).toLocaleString("fr-FR")} €` : ""}</span></span></li>`).join("")}</ul>
    <p class="small muted">Ne cochez rien d'autre. Ne cochez pas « Déclaration néant » : vous avez des montants à déclarer${L.some((l) => l.code === "22" && l.taxe_cents) ? ", ne serait ce que le report de crédit" : ""}. Les lignes 16, 23, 25, TD, 27, 28 et 32 sont calculées par le formulaire : comparez les avec le tableau.</p>`;
}
// Montant à saisir sur le formulaire : euros entiers (base si la ligne n'a qu'une base, sinon taxe)
function vatEuros(l) {
  const v = l.taxe_cents !== null ? l.taxe_cents : l.base_cents;
  return v === null ? "" : Math.round(v / 100).toLocaleString("fr-FR");
}
function externalVat(start, end) {
  const L = (window._vat || {}).lignes || {};
  const pre = (k) => L[k] && L[k].taxe_cents !== null ? String(Math.round(L[k].taxe_cents / 100)) : "";
  openModal(`<h2 style="margin-top:0">Déclaration déjà déposée</h2>
    <p class="small">Période du ${d(start)} au ${d(end)}. Recopiez les montants de la déclaration déposée (par exemple par Dougs), en euros. Le logiciel s'en sert pour reporter le crédit sur la déclaration suivante (ligne 22) et pour vos échéances. Aucune écriture n'est créée.</p>
    <form id="extf"><div class="grid4">
      ${[["16", "16 · TVA brute due"], ["20", "20 · TVA déductible"], ["22", "22 · Report du crédit précédent"], ["23", "23 · Total TVA déductible"], ["25", "25 · Crédit de TVA"], ["27", "27 · Crédit à reporter"], ["28", "28 · TVA nette due"], ["32", "32 · Total à payer"]]
        .map(([k, l]) => `<div class="field"><label>${l}</label><input name="l${k}" inputmode="decimal" value="${pre(k)}"></div>`).join("")}</div>
      <p class="hint">Le plus important est la ligne 27 (crédit à reporter) ou la ligne 32 (montant payé).</p>
      <div class="toolbar"><button class="primary" type="submit">Enregistrer comme déposée</button><button type="button" class="ghost" onclick="closeModal()">Annuler</button></div></form>`);
  $("#extf").onsubmit = async (e) => { e.preventDefault(); const f = formData(e.target); const lignes = {};
    ["16", "20", "22", "23", "25", "27", "28", "32"].forEach((k) => { lignes[k] = f["l" + k]; });
    await run(() => post("/api/vat/external", { start, end, lignes, note: "Déposée par le précédent cabinet" }), "Déclaration enregistrée comme déposée");
    closeModal(); refreshView(); };
}
async function delExternalVat(id) { if (!confirm("Retirer cette déclaration saisie comme déposée ailleurs ?")) return; await run(() => del(`/api/vat/external/${id}`), "Déclaration retirée"); refreshView(); }
function vatDetail(code) {
  const l = window._vat.lignes[code];
  openDrawer(`<h2>Ligne ${esc(code)} · ${esc(l.libelle)}</h2><div class="table-wrap"><table><thead><tr><th>Date</th><th>Pièce</th><th>Libellé</th><th class="right">Base</th><th class="right">Taxe</th></tr></thead>
    <tbody>${l.detail.map((x) => `<tr><td>${d(x.date)}</td><td class="mono">${esc(x.piece || "")}</td><td>${esc(x.libelle)} ${x.provisoire ? badge("brouillon") : ""} ${x.document_id ? `<a href="/api/documents/${x.document_id}/file" target="_blank">pièce</a>` : ""}</td><td class="num">${eur(x.base_cents)}</td><td class="num">${eur(x.taxe_cents)}</td></tr>`).join("")}</tbody></table></div>`);
}
async function prepareVat(start, end) {
  const r = await run(() => post("/api/vat/prepare", { start, end }));
  const ret = r.return; const blocking = r.issues.filter((i) => i.niveau === "bloquant").length;
  openDrawer(`<h2>Déclaration de TVA ${esc(r.form)}</h2>
    <p>Période du ${d(start)} au ${d(end)} · ${badge(ret.status)} ${r.locked ? "" : `<span class="badge ${blocking ? "b-warn" : "b-ok"}">${esc(r.statut || "")}</span>`}</p>
    <div class="cards"><div class="card"><div class="label">${r.data.credit_cents ? "Crédit de TVA" : "Total à payer (ligne 32)"}</div><div class="value">${eur(r.data.credit_cents || r.data.a_payer_cents)}</div></div></div>
    <h3>Contrôles avant déclaration</h3>${issuesHtml(r.issues)}
    ${lateVat(r.data)}
    <h3>Étape 1 sur impots.gouv : cases à cocher</h3>${vatTicks(r.data.lignes)}
    <h3>Étape 2 : montants à reporter (en euros, sans centimes)</h3><div class="table-wrap"><table><thead><tr><th>Ligne</th><th>Libellé</th><th class="right">À saisir</th></tr></thead>${ca3Sort(Object.values(r.data.lignes).filter((l) => l.base_cents || l.taxe_cents || ["16", "20", "22", "23", "25", "TD", "27", "28", "32"].includes(l.code))).map((l) => `<tr><td class="mono">${esc(l.code)}</td><td>${esc(l.libelle)}</td><td class="num"><b>${vatEuros(l)}</b></td></tr>`).join("")}</table></div>
    <div class="toolbar" style="margin-top:16px"><a class="btn" href="/api/vat/export?start=${start}&end=${end}">Télécharger le récapitulatif (ZIP)</a>
      ${ret.status === "preparee" ? `<button class="primary" onclick="validateVat(${ret.id}, ${blocking > 0})">Valider la déclaration</button>` : ""}
      ${ret.status === "validee" ? `<button class="accent" onclick="filedVat(${ret.id})">J'ai déposé la déclaration sur impots.gouv.fr</button>` : ""}</div>
    <p class="hint">La validation fige les écritures de la période et solde les comptes de TVA vers « TVA à décaisser » ou « Crédit de TVA à reporter ». Le paiement se rapproche ensuite dans Banque.</p>`);
}
async function validateVat(id, hasBlocking) {
  let force = false;
  if (hasBlocking) { if (!confirm("Des anomalies bloquantes subsistent. La déclaration restera signalée comme validée malgré les anomalies. Continuer ?")) return; force = true; }
  await run(() => post(`/api/vat/returns/${id}/validate${force ? "?force=true" : ""}`), "Déclaration validée"); closeDrawer(); route();
}
async function filedVat(id) { await run(() => post(`/api/vat/returns/${id}/filed`), "Déclaration marquée comme déposée"); closeDrawer(); route(); }

// ------------------------------------------------------------------ comptabilité
ROUTES.comptabilite = async (p) => {
  const tab = p.tab || "journal";
  const tabs = { journal: "Livre journal", balance: "Balance", grandlivre: "Grand livre", resultat: "Compte de résultat", bilan: "Bilan", immos: "Immobilisations", mois: "Vérifier le mois", saisie: "Écriture manuelle", historique: "Historique" };
  $("#view").innerHTML = `<div class="tabs">${Object.entries(tabs).map(([k, l]) => `<button class="${k === tab ? "active" : ""}" onclick="location.hash='#/comptabilite?tab=${k}'">${l}</button>`).join("")}</div><div id="tab"></div>`;
  const T = $("#tab");
  if (tab === "journal") {
    const start = p.start || "", end = p.end || "";
    const rows = await api(`/api/entries?start=${start}&end=${end}&journal=${p.journal || ""}`);
    T.innerHTML = `<div class="toolbar"><select style="width:auto" onchange="location.hash='#/comptabilite?tab=journal&journal='+this.value"><option value="">Tous les journaux</option>${["AC", "VT", "BQ", "OD", "AN"].map((j) => `<option ${p.journal === j ? "selected" : ""}>${j}</option>`).join("")}</select>
      <span class="muted small">${rows.length} écriture(s) · ${rows.filter((r) => r.status === "brouillon").length} provisoire(s)</span><span class="spacer"></span>
      <button onclick="validatePeriod()">Valider les écritures d'une période</button></div>${entriesHtml(rows.slice().reverse().slice(0, 300))}`;
  } else if (tab === "balance") {
    const b = await api("/api/reports/balance");
    T.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Compte</th><th>Libellé</th><th class="right">Débit</th><th class="right">Crédit</th><th class="right">Solde débiteur</th><th class="right">Solde créditeur</th></tr></thead>
      <tbody>${b.rows.map((r) => `<tr class="click" tabindex="0" onclick="location.hash='#/comptabilite?tab=grandlivre&account=${r.account}'"><td class="mono">${r.account}</td><td>${esc(r.label || "")}</td><td class="num">${eur(r.debit)}</td><td class="num">${eur(r.credit)}</td><td class="num">${r.solde_debiteur ? eur(r.solde_debiteur) : ""}</td><td class="num">${r.solde_crediteur ? eur(r.solde_crediteur) : ""}</td></tr>`).join("")}</tbody>
      <tfoot><tr><td colspan="2">Total ${b.totals.equilibre ? badge("valide") : `<span class="badge b-bad">Déséquilibre</span>`}</td><td class="num">${eur(b.totals.debit)}</td><td class="num">${eur(b.totals.credit)}</td><td colspan="2"></td></tr></tfoot></table></div>`;
  } else if (tab === "grandlivre") {
    const g = await api(`/api/reports/grand-livre?account=${p.account || ""}`);
    T.innerHTML = `<div class="toolbar"><input placeholder="Compte (ex. 455, 6)" value="${esc(p.account || "")}" style="width:200px" onkeydown="if(event.key==='Enter')location.hash='#/comptabilite?tab=grandlivre&account='+this.value"></div>
      ${g.map((a) => `<h3>${a.account} · ${esc(a.label || "")}</h3><div class="table-wrap"><table><tbody>${a.lines.map((l) => `<tr><td>${d(l.date)}</td><td class="mono small">${esc(l.journal)} ${esc(l.number || "")}</td><td>${esc(l.label)}</td><td class="num">${l.debit_cents ? eur(l.debit_cents) : ""}</td><td class="num">${l.credit_cents ? eur(l.credit_cents) : ""}</td><td class="num muted">${eur(l.cumul)}</td></tr>`).join("")}</tbody>
      <tfoot><tr><td colspan="3">Solde</td><td class="num">${eur(a.debit)}</td><td class="num">${eur(a.credit)}</td><td class="num">${eur(a.solde)}</td></tr></tfoot></table></div>`).join("") || emptyState("Aucune écriture.", "book")}`;
  } else if (tab === "resultat") {
    const r = await api("/api/reports/resultat");
    T.innerHTML = statementHtml(r);
  } else if (tab === "bilan") {
    const b = await api("/api/reports/bilan");
    T.innerHTML = bilanHtml(b);
  } else if (tab === "immos") {
    const a = await api("/api/assets");
    T.innerHTML = `<div class="toolbar"><button class="primary" onclick="assetForm(${ref(a.types)})">Ajouter une immobilisation</button><span class="muted small">Les achats catégorisés « Immobilisations » sont ajoutés automatiquement. Amortissement linéaire au prorata temporis.</span></div>
      <div class="table-wrap"><table><thead><tr><th>Bien</th><th>Compte</th><th>Mise en service</th><th>Durée</th><th class="right">Valeur brute</th><th class="right">Dotation ${a.exercice.end_date.slice(0, 4)}</th><th class="right">Amortissements cumulés</th><th class="right">VNC</th><th></th></tr></thead>
      <tbody>${a.assets.map((x) => `<tr><td>${esc(x.label)} ${x.disposal_date ? `<span class="badge">Sorti le ${d(x.disposal_date)}</span>` : ""}</td><td class="mono">${x.account}</td><td>${d(x.in_service_date)}</td><td>${x.duration_years} ans</td><td class="num">${eur(x.cost_cents)}</td><td class="num">${eur(x.dotation_cents)}</td><td class="num">${eur(x.cumul_fin_cents)}</td><td class="num">${eur(x.vnc_fin_cents)}</td>
        <td>${x.disposal_date ? "" : `<button class="sm ghost" onclick="disposeAsset(${x.id})">Sortie</button>`}</td></tr>`).join("")}</tbody></table>${a.assets.length ? "" : emptyState("Aucune immobilisation.", "archive")}</div>`;
  } else if (tab === "mois") {
    const month = p.month || thisMonth();
    const r = await api(`/api/month/${month}/check`);
    T.innerHTML = `<div class="toolbar"><input type="month" value="${month}" style="width:auto" onchange="location.hash='#/comptabilite?tab=mois&month='+this.value">
      ${r.closed ? `<span class="badge b-ok">Mois clôturé le ${new Date(r.closed.closed_at).toLocaleDateString("fr-FR")}</span>` : ""}<span class="spacer"></span>
      <a class="btn" href="/api/month/${month}/export">Générer le dossier mensuel</a>
      <button class="primary" onclick="closeMonth('${month}', ${r.blocking})">Clôturer le mois</button></div>
      <p class="muted small">Contrôle des opérations bancaires, justificatifs, factures, écritures provisoires, doublons, rapprochement bancaire et TVA. Seuls les problèmes sont affichés. Une régularisation reste possible après clôture et sera tracée.</p>
      ${issuesHtml(r.issues, "Mois vérifié : aucun problème.")}`;
  } else if (tab === "saisie") {
    T.innerHTML = manualEntryHtml();
    accountsList().then((a) => { $("#acc-dl").innerHTML = a.map((x) => `<option value="${x.number}">${esc(x.label)}</option>`).join(""); });
  } else if (tab === "historique") {
    const h = await api("/api/audit");
    T.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Action</th><th>Objet</th><th>Motif</th></tr></thead><tbody>${h.map((x) => `<tr class="click" tabindex="0" onclick="showAudit(${ref(x)})"><td class="small">${new Date(x.ts).toLocaleString("fr-FR")}</td><td>${esc(x.action)}</td><td>${esc(x.object_type)} ${x.object_id || ""}</td><td class="muted">${esc(x.reason || "")}</td></tr>`).join("")}</tbody></table></div>`;
  }
};
function showAudit(x) { openDrawer(`<h2>${esc(x.action)} · ${esc(x.object_type)} ${x.object_id || ""}</h2><p class="muted">${new Date(x.ts).toLocaleString("fr-FR")} ${esc(x.reason || "")}</p><h3>Avant</h3><pre class="mono small panel panel-pad" style="white-space:pre-wrap">${esc(JSON.stringify(JSON.parse(x.before || "null"), null, 2))}</pre><h3>Après</h3><pre class="mono small panel panel-pad" style="white-space:pre-wrap">${esc(JSON.stringify(JSON.parse(x.after || "null"), null, 2))}</pre>`); }
function statementHtml(r) {
  return `<div class="split">${Object.values(r.sections).filter((s) => s.lines.length).map((s) => `<div><h3>${esc(s.label)}</h3><div class="table-wrap"><table class="statement">${s.lines.map((l) => `<tr><td><span class="mono small muted">${l.account}</span> ${esc(l.label || "")}</td><td class="num">${eur(l.amount)}</td></tr>`).join("")}<tr class="total"><td>Total</td><td class="num">${eur(s.total)}</td></tr></table></div></div>`).join("")}</div>
    <h2>Synthèse</h2><div class="table-wrap"><table class="statement"><tr><td>Chiffre d'affaires</td><td class="num">${eur(r.chiffre_affaires)}</td></tr><tr><td>Résultat d'exploitation</td><td class="num">${eur(r.resultat_exploitation)}</td></tr><tr><td>Résultat financier</td><td class="num">${eur(r.resultat_financier)}</td></tr><tr><td>Résultat exceptionnel</td><td class="num">${eur(r.resultat_exceptionnel)}</td></tr><tr><td>Impôt sur les bénéfices</td><td class="num">${eur(r.impot)}</td></tr><tr class="total"><td>Résultat net</td><td class="num">${eur(r.resultat_net)}</td></tr></table></div>`;
}
function bilanHtml(b) {
  const side = (rows, total, title) => `<div><h3>${title}</h3><div class="table-wrap"><table class="statement">${rows.map((r) => `<tr><td>${esc(r.rubrique)}<div class="small muted">${r.accounts.map((a) => `${a.account} ${esc(a.label || "")} ${eur(a.amount)}`).join(" · ")}</div></td><td class="num">${eur(r.total)}</td></tr>`).join("")}<tr class="total"><td>Total</td><td class="num">${eur(total)}</td></tr></table></div></div>`;
  return `${b.equilibre ? "" : `<div class="alert bad">Bilan déséquilibré : vérifiez les écritures.</div>`}<div class="split">${side(b.actif, b.total_actif, "Actif")}${side(b.passif, b.total_passif, "Passif")}</div>`;
}
function manualEntryHtml() {
  setTimeout(() => { addEntryLine(); addEntryLine(); $("#mef").onsubmit = submitEntry; }, 0);
  return `<div class="alert info">Écritures d'inventaire ou corrections (charges constatées d'avance, factures non parvenues, produits à recevoir…). Les opérations courantes sont générées automatiquement depuis la banque, les factures et les dépenses.</div>
    <form id="mef" class="panel panel-pad"><datalist id="acc-dl"></datalist>
      <div class="grid3"><div class="field"><label>Date</label><input type="date" name="date" value="${today()}"></div><div class="field"><label>Libellé</label><input name="label" required></div><div class="field"><label>Pièce</label><input name="piece_ref"></div></div>
      <table class="lines-table"><thead><tr><th>Compte</th><th>Libellé</th><th>Débit</th><th>Crédit</th></tr></thead><tbody id="elines"></tbody></table>
      <div class="toolbar" style="margin-top:8px"><button type="button" class="sm" onclick="addEntryLine()">Ajouter une ligne</button><span id="etot" class="muted small"></span></div>
      <button class="primary" type="submit">Enregistrer (provisoire)</button></form>`;
}
function addEntryLine() { const tr = document.createElement("tr"); tr.innerHTML = `<td><input list="acc-dl" data-k="account"></td><td><input data-k="label"></td><td><input data-k="debit"></td><td><input data-k="credit"></td>`; $("#elines").appendChild(tr); tr.oninput = () => { let dd = 0, cc = 0; $$("#elines tr").forEach((r) => { dd += toCents($("[data-k=debit]", r).value) || 0; cc += toCents($("[data-k=credit]", r).value) || 0; }); $("#etot").innerHTML = `Débit ${eur(dd)} · Crédit ${eur(cc)} ${dd === cc ? badge("valide") : `<span class="badge b-bad">écart ${eur(dd - cc)}</span>`}`; }; }
async function submitEntry(e) {
  e.preventDefault(); const f = formData(e.target);
  const lines = $$("#elines tr").map((r) => ({ account: $("[data-k=account]", r).value, label: $("[data-k=label]", r).value, debit_cents: toCents($("[data-k=debit]", r).value) || 0, credit_cents: toCents($("[data-k=credit]", r).value) || 0 })).filter((l) => l.account);
  await run(() => post("/api/entries", { date: f.date, label: f.label, piece_ref: f.piece_ref, lines }), "Écriture enregistrée");
  location.hash = "#/comptabilite?tab=journal";
}
function validatePeriod() {
  openModal(`<h2 style="margin-top:0">Valider les écritures</h2><p class="muted">Les écritures validées sont numérotées et ne peuvent plus être modifiées : toute correction passera par une contrepassation tracée.</p><form id="vpf"><div class="grid2"><div class="field"><label>Du</label><input type="date" name="start"></div><div class="field"><label>Au</label><input type="date" name="end"></div></div><button class="primary">Valider</button></form>`);
  $("#vpf").onsubmit = async (e) => { e.preventDefault(); const r = await run(() => post("/api/entries/validate", formData(e.target))); toast(`${r.validated} écriture(s) validée(s)`); closeModal(); route(); };
}
async function closeMonth(month, blocking) {
  let force = false;
  if (blocking) { if (!confirm(`${blocking} anomalie(s) bloquante(s). Clôturer quand même ? (la clôture sera tracée comme forcée)`)) return; force = true; }
  await run(() => post(`/api/month/${month}/close${force ? "?force=true" : ""}`), "Mois clôturé"); route();
}
function assetForm(types) {
  openModal(`<h2 style="margin-top:0">Nouvelle immobilisation</h2><form id="af"><div class="field"><label>Bien</label><input name="label" required></div>
    <div class="grid2"><div class="field"><label>Type</label><select name="account">${Object.entries(types).map(([k, t]) => `<option value="${k}">${t.label} (${t.years} ans)</option>`).join("")}</select></div><div class="field"><label>Valeur HT</label><input name="cost" required></div></div>
    <div class="grid3"><div class="field"><label>Date d'achat</label><input type="date" name="acquisition_date" value="${today()}"></div><div class="field"><label>Mise en service</label><input type="date" name="in_service_date" value="${today()}"></div><div class="field"><label>Durée (ans)</label><input type="number" name="duration_years" placeholder="usuelle"></div></div>
    <p class="hint">Pour un achat payé par Qonto, catégorisez plutôt l'opération en « Immobilisations » : la fiche est créée automatiquement avec son écriture.</p><button class="primary">Enregistrer</button></form>`);
  $("#af").onsubmit = async (e) => { e.preventDefault(); const f = formData(e.target); await run(() => post("/api/assets", { ...f, cost_cents: toCents(f.cost), duration_years: f.duration_years || null }), "Immobilisation ajoutée"); closeModal(); route(); };
}
function disposeAsset(id) {
  openModal(`<h2 style="margin-top:0">Sortie d'immobilisation</h2><form id="df"><div class="grid2"><div class="field"><label>Date</label><input type="date" name="date" value="${today()}"></div><div class="field"><label>Prix de cession (0 si mise au rebut)</label><input name="price" value="0"></div></div><button class="primary">Enregistrer la sortie</button></form>`);
  $("#df").onsubmit = async (e) => { e.preventDefault(); const f = formData(e.target); const r = await run(() => post(`/api/assets/${id}/dispose`, { date: f.date, price_cents: toCents(f.price) })); toast(r.note); closeModal(); route(); };
}

// ------------------------------------------------------------------ clôture : parcours guidé
const CLOSE_TABS = { parcours: "Parcours guidé", impot: "Impôt et bilan", sauvegardes: "Exports" };
const ETAT = { fait: ["check", "Fait"], sans_objet: ["check", "Sans objet"], a_faire: ["", "À faire"], a_verifier: ["alert", "À vérifier"], a_corriger: ["alert", "À corriger"], a_revoir: ["sync", "À revoir"], attente: ["", "Plus tard"] };
const STEP_DONE = (s) => s.etat === "fait" || s.etat === "sans_objet";
let PATH = null, PATH_OPEN = null;
ROUTES.cloture = async (p) => {
  const tab = p.voir ? "impot" : CLOSE_TABS[p.tab] ? p.tab : "parcours";
  const [fys, path] = await Promise.all([api("/api/fiscal-years"), api(`/api/closing/path${p.fy ? `?fy_id=${p.fy}` : ""}`)]);
  const fy = fys.find((f) => f.id == path.exercice.id), link = (t, id) => `#/cloture?tab=${t}&fy=${id}`;
  setActions(fys.length > 1 ? `<select style="width:auto" aria-label="Exercice" onchange="location.hash='#/cloture?tab=${tab}&fy='+this.value">${fys.map((f) => `<option value="${f.id}" ${f.id === fy.id ? "selected" : ""}>Exercice ${f.end_date.slice(0, 4)}${f.status === "closed" ? " (clôturé)" : ""}</option>`).join("")}</select>` : "");
  const tabs = `<div class="tabs">${Object.entries(CLOSE_TABS).map(([k, l]) => `<button class="${k === tab ? "active" : ""}" onclick="location.hash='${link(k, fy.id)}'">${l}</button>`).join("")}</div>`;
  $("#view").innerHTML = tabs + `<div id="close-tab"></div>`;
  if (tab === "sauvegardes") return closeBackups(fy);
  if (tab === "impot") { await closeTax(fy); if (p.voir === "liasse") await liasseGuide(fy.id); return; }
  if (!PATH || PATH.exercice.id !== path.exercice.id) PATH_OPEN = null;
  PATH = path;
  if (path.etapes.some((s) => s.id === p.etape)) PATH_OPEN = p.etape;
  else if (!PATH_OPEN) PATH_OPEN = path.suivante ? path.suivante.id : "";
  drawPath();
  if (p.etape) stepScroll(p.etape);
};
/** Dessine le parcours : l'avancement, l'étape suivante, puis les étapes par phase. */
function drawPath() {
  const r = PATH, x = r.exercice, nx = r.suivante, Y = x.annee, days = (n) => n > 1 ? `${n} jours` : "1 jour";
  const lead = !nx ? (x.cloture ? `Tout est terminé pour ${Y}. Rien d'autre à faire.` : x.termine ? "Tout est prêt." : `Vous êtes à jour. La suite s'ouvrira après le ${d(x.fin)}.`)
    : `Prochaine étape : <b>${esc(nx.titre)}</b>`;
  const parts = Object.keys(r.phases).map((k) => { const l = r.etapes.filter((s) => s.phase === k); return `<i style="flex:${l.length}"><b style="width:${l.filter(STEP_DONE).length / l.length * 100}%"></b></i>`; }).join("");
  $("#close-tab").innerHTML = `
    <section class="hero-panel path-hero"><div class="hero-label">Clôture de l'exercice ${Y}</div>
      <div class="path-count">${r.faites}<small> étape${r.faites > 1 ? "s" : ""} sur ${r.total}</small></div>
      <div class="path-bar" role="img" aria-label="${r.faites} étapes sur ${r.total} terminées">${parts}</div>
      <p class="path-lead">${lead}</p>
      ${nx ? `<button class="primary" onclick="openStep('${nx.id}')">Continuer</button>` : ""}
      ${x.termine || x.cloture ? "" : `<p class="hint">L'exercice se termine dans ${days(x.jours_restants)}. Vous pouvez déjà avancer sur la préparation : la clôture elle même sera possible après le ${d(x.fin)}.</p>`}</section>
    ${Object.entries(r.phases).map(([k, label]) => { const l = r.etapes.filter((s) => s.phase === k), n = l.filter(STEP_DONE).length;
      return `<h2 class="path-phase">${esc(label)}<span>${n} sur ${l.length}</span></h2><div class="panel path">${l.map(stepHtml).join("")}</div>`; }).join("")}
    <p class="muted small" style="margin-top:18px">L'application prépare et contrôle. C'est toujours vous qui clôturez, déclarez et payez : rien ne part tout seul.</p>`;
  const cur = PATH_OPEN && r.etapes.find((s) => s.id === PATH_OPEN); if (cur) stepLoad(cur);
}
function stepHtml(s) {
  const i = PATH.etapes.indexOf(s) + 1, [icon, label] = ETAT[s.etat], done = STEP_DONE(s), open = PATH_OPEN === s.id;
  const due = !done && s.echeance ? `<span class="badge plain ${s.etat !== "attente" && s.jours < 0 ? "b-bad" : s.etat !== "attente" && s.jours <= 30 ? "b-warn" : ""}">Avant le ${d(s.echeance)}</span>` : "";
  return `<details class="step ${s.etat}" id="step-${s.id}" ${open ? "open" : ""} ontoggle="stepToggle('${s.id}', this.open)"><summary>
      <span class="step-n" aria-hidden="true">${icon ? ic(icon) : i}</span>
      <span class="t"><b>${esc(s.titre)}</b><small>${done ? "" : `<span class="sr-only">${label}. </span>`}${esc(s.resume)}${s.fait_le ? ` ${esc("Le " + d(s.fait_le) + ".")}` : ""}</small></span>${due}<svg class="icon go" aria-hidden="true"><use href="#i-chevron"/></svg></summary>
    <div class="step-body" id="body-${s.id}">${open ? stepBody(s) : ""}</div></details>`;
}
function stepToggle(id, open) {
  if (!open) { if (PATH_OPEN === id) PATH_OPEN = ""; return; }
  if (PATH_OPEN === id && $(`#body-${id}`).innerHTML.trim()) return;
  PATH_OPEN = id; const s = PATH.etapes.find((x) => x.id === id);
  $$(".step[open]").forEach((x) => { if (x.id !== "step-" + id) x.open = false; });
  $(`#body-${id}`).innerHTML = stepBody(s); stepLoad(s);
}
function openStep(id) { PATH_OPEN = id; drawPath(); stepScroll(id); }
function stepScroll(id) { const e = $("#step-" + id); if (e) { e.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); $("summary", e).focus({ preventScroll: true }); } }
/** Après une action : nouvel état, et passage à l'étape suivante si celle ci est finie. */
function pathTo(r, id) {
  const was = PATH.etapes.find((s) => s.id === id), now = r.etapes.find((s) => s.id === id), move = !STEP_DONE(was) && STEP_DONE(now);
  PATH = r; PATH_OPEN = move ? (r.suivante ? r.suivante.id : "") : id; drawPath();
  if (move && PATH_OPEN) stepScroll(PATH_OPEN); else if (move) window.scrollTo({ top: 0 });
}
const fyId = () => PATH.exercice.id;
async function stepConfirm(id, fait = true, date = null) { const r = await run(() => post(`/api/closing/${fyId()}/step`, { etape: id, fait, date }), fait ? "Étape terminée" : "Étape rouverte"); pathTo(r, id); }
const stepOk = (s, label) => PATH.exercice.cloture && ["preparer", "cloturer"].includes(s.phase) ? "" : s.fait_le && STEP_DONE(s) ? `<div class="toolbar step-foot"><button class="ghost" onclick="stepConfirm('${s.id}', false)">Rouvrir cette étape</button></div>`
  : s.confirmable && !STEP_DONE(s) ? `<div class="toolbar step-foot"><button class="primary" onclick="stepConfirm('${s.id}')">${label}</button></div>` : "";
/** Démarche faite à l'extérieur : la date est notée ici et dans les échéances. */
const stepDate = (s, label) => STEP_DONE(s) ? stepOk({ ...s, fait_le: s.fait_le || " " }) : s.confirmable ? `<form class="toolbar step-foot" onsubmit="event.preventDefault();stepConfirm('${s.id}', true, this.date.value)">
    <label class="step-date">Fait le <input type="date" name="date" value="${today()}" max="${today()}" required></label><button class="primary">${label}</button></form>` : "";
const facts = (l) => `<dl class="facts">${l.filter(Boolean).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const howto = (l) => `<ol class="howto">${l.filter(Boolean).map((x) => `<li>${x}</li>`).join("")}</ol>`;
const docBtn = (name, label) => `<a class="btn sm" target="_blank" href="/api/closing/${fyId()}/statements/${name}">${ic("file")}${label}</a>`;
const stepPoints = (s) => { const l = s.detail.points, main = l.filter((i) => i.niveau !== "info"), info = l.filter((i) => i.niveau === "info");
  return `${main.length ? issuesHtml(main) : ""}${info.length ? `<details><summary>${info.length} remarque${info.length > 1 ? "s" : ""} pour information</summary>${issuesHtml(info)}</details>` : ""}`; };
const VAT_REGIME = { reel_normal: "Réel normal", reel_simplifie: "Réel simplifié", franchise: "Franchise en base" };

const STEP_BODY = {
  societe: (s) => { const x = s.detail; return `${x.manques.length ? `<div class="alert warn">${ic("alert")}<span>${x.manques.map(esc).join("<br>")}</span></div>` : ""}
    <p>Ces informations apparaissent sur la liasse et décident du taux d'impôt. Vérifiez qu'elles sont toujours justes.</p>
    ${facts([["Société", esc(x.nom)], ["SIREN", esc(x.siren || "à renseigner")], ["Capital", `${eur(x.capital_cents)}, ${x.capital_libere ? "entièrement libéré" : "pas entièrement libéré"}`], ["Détenu à 75 % par des personnes physiques", x.personnes_physiques ? "Oui" : "Non"],
      ["TVA", `${VAT_REGIME[x.regime_tva] || esc(x.regime_tva)}${x.regime_tva === "reel_normal" ? `, ${esc(x.periodicite)}` : ""}`], ["Impôt sur les sociétés", x.regime_is === "reel_simplifie" ? "Réel simplifié" : "Réel normal"], ["Impôt de l'exercice précédent", eur(x.is_precedent_cents)], ["Déficits à reporter", eur(x.deficit_cents)]])}
    <div class="toolbar"><a class="btn" href="#/parametres">Modifier la société</a><a class="btn" href="#/parametres?tab=fiscal">Modifier la fiscalité</a></div>`; },
  operations: (s) => { const n = s.detail.points.filter((i) => i.type === "operation_non_rapprochee").length; return `<p>Chaque mouvement du compte doit avoir une catégorie, et chaque dépense doit être validée.</p>
    ${n ? `<div class="toolbar"><a class="btn primary" href="#/operations?tri=1">${n > 1 ? `Trier les ${n} opérations à la chaîne` : "Ranger l'opération"}</a></div>` : ""}${stepPoints(s)}${stepOk(s, "J'ai vérifié, tout est normal")}`; },
  justificatifs: (s) => `<p>Sans facture, la TVA n'est pas récupérable et la dépense peut être refusée en cas de contrôle. Ajoutez la pièce, ou déclarez la perdue si elle est introuvable.</p>${stepPoints(s)}${stepOk(s, "J'ai vérifié, continuer")}`,
  banque: (s) => { const x = s.detail.rapprochement; return `<p>Le solde calculé par la comptabilité doit être exactement celui de votre banque.</p>
    ${x.solde_banque_cents === null ? facts([["Solde de la comptabilité", eur(x.solde_comptable_cents)]]) + `<p class="hint">Comparez avec le solde de votre relevé Qonto au ${d(PATH.exercice.fin)}.</p>`
      : facts([["Date du dernier mouvement", d(x.date_reference)], ["Solde de la banque", eur(x.solde_banque_cents)], ["Solde de la comptabilité", eur(x.solde_comptable_cents)], ["Écart", x.ecart_cents ? `<span class="neg">${eur(x.ecart_cents)}</span>` : "Aucun"]])}
    ${x.ecart_cents ? `<p>Un écart vient presque toujours d'une opération manquante ou importée deux fois. Synchronisez Qonto, puis comparez mois par mois.</p><div class="toolbar"><button onclick="syncQonto()">${ic("sync")}Synchroniser Qonto</button></div>` : ""}${stepPoints(s)}${stepOk(s, "Le solde est identique")}`; },
  tva: (s) => { const x = s.detail; if (!x.suivi) return `<p>${esc(s.resume)}</p>`; const late = x.periodes.filter((m) => !m.fait && m.fini);
    return `<p>Les montants de TVA de la liasse doivent correspondre à vos déclarations CA3.</p><ul class="months">${x.periodes.map((m) => `<li class="${m.fait ? "ok" : m.fini ? "late" : ""}">${m.fait ? ic("check") : ""}<b>${esc(monthName(m.mois, { month: "short" }))}</b><small>${m.fait ? "Déposée" : m.fini ? "À déposer" : "À venir"}</small></li>`).join("")}</ul>
    ${late.length ? `<div class="toolbar"><a class="btn primary" href="#/tva">Préparer la TVA</a>${PATH.exercice.cloture ? "" : `<button onclick="vatDone(${ref(late.map((m) => m.cle))})">${late.length > 1 ? `Ces ${late.length} déclarations sont` : "Cette déclaration est"} déjà déposée${late.length > 1 ? "s" : ""}</button>`}</div>` : ""}`; },
  kilometres: (s) => { const x = s.detail; return `<p>Après la clôture, il ne sera plus possible d'ajouter un trajet ou un ticket sur ${PATH.exercice.annee}.</p>
    ${facts([["Trajets", `${x.trajets} pour ${x.km} km, soit ${eur(x.km_cents)}`], ["Dernier trajet", x.dernier ? d(x.dernier) : "Aucun"], ["Achats payés personnellement", `${x.achats} pour ${eur(x.achats_cents)}`]])}
    ${x.mois_vides.length ? `<div class="alert info">${ic("info")}<span>Aucun trajet en ${x.mois_vides.map((m) => monthName(m, { month: "long" }).toLowerCase()).join(", ")}. C'est peut être normal, vérifiez votre agenda.</span></div>` : ""}
    ${PATH.exercice.cloture ? "" : `<div class="toolbar"><a class="btn" href="#/operations?tab=km">${ic("scooter")}Ajouter un trajet</a><a class="btn" href="#/operations?tab=depenses">${ic("card")}Ajouter un achat</a></div>`}${stepOk(s, "Tout est saisi")}`; },
  inventaire: (s) => `<p>Sept questions pour rattacher chaque montant à la bonne année. Répondez « Non » si vous n'êtes pas concerné.</p>${s.detail.questions.map((q) => question(q, s)).join("")}${stepOk(s, "Mes réponses sont toujours justes")}`,
  immobilisations: (s) => { const l = s.detail.biens; return `<p>Le matériel de 500 € hors taxes ou plus n'est pas une dépense de l'année : il est réparti sur sa durée d'utilisation.</p>
    ${l.length ? `<div class="table-wrap"><table><thead><tr><th>Bien</th><th class="right">Valeur</th><th class="right">Part de ${PATH.exercice.annee}</th></tr></thead><tbody>${l.map((a) => `<tr><td>${esc(a.nom)}<div class="small muted">Depuis le ${d(a.service)}${a.sorti ? `, sorti le ${d(a.sorti)}` : `, reste ${eur(a.vnc_cents)} à répartir`}</div></td><td class="num">${eur(a.cout_cents)}</td><td class="num">${eur(a.dotation_cents)}</td></tr>`).join("")}</tbody></table></div>` : ""}
    <p class="hint">Un bien vendu, perdu ou hors service doit être sorti avant la clôture.</p><div class="toolbar"><a class="btn" href="#/comptabilite?tab=immos">Ouvrir les immobilisations</a></div>${stepOk(s, l.length ? "Tout est encore utilisé" : "Aucun matériel concerné")}`; },
  comptes: (s) => s.etat === "attente" ? `<p>${esc(s.resume)} Vous pourrez relire les comptes définitifs une fois l'année terminée.</p><div class="toolbar"><a class="btn" href="#/cloture?tab=impot&fy=${fyId()}">Voir les chiffres provisoires</a></div>` : `<div id="step-async"><p class="muted">Calcul des comptes…</p></div>`,
  cloture: (s) => { const x = s.detail, Y = PATH.exercice.annee;
    if (PATH.exercice.cloture) return `<p>L'exercice ${Y} est clôturé. Ses écritures sont numérotées, ses soldes ouvrent l'exercice suivant.</p>${facts([["Résultat net", eur(x.resultat_cents)], ["Impôt sur les sociétés", eur(x.is_cents)]])}`;
    return `<p>La clôture valide toutes les écritures de ${Y}, les verrouille et reporte les soldes sur l'année suivante. <b>Elle est définitive.</b> Une sauvegarde est faite juste avant.</p>
    ${x.restent.length ? `<div class="alert ${x.possible ? "warn" : "info"}">${ic("info")}<span>${x.possible ? "Il reste :" : "Avant de clôturer :"}<br>${x.restent.map((l) => `<a href="#" onclick="event.preventDefault();openStep('${l.id}')">${esc(l.titre)}</a>`).join("<br>")}</span></div>` : ""}
    ${!x.possible ? `<p class="hint">${esc(s.resume)}</p>` : `<label class="check"><input type="checkbox" id="close-ok" onchange="$('#close-go').disabled=!this.checked"> Je comprends que l'exercice ${Y} ne pourra plus être modifié</label>
      <div class="toolbar step-foot"><button class="${x.restent.length ? "" : "primary"}" id="close-go" disabled onclick="closeYear(${fyId()}, ${x.restent.length})">${x.restent.length ? "Clôturer malgré tout" : `Clôturer l'exercice ${Y}`}</button></div>`}`; },
  liasse: (s) => `<p>C'est la déclaration de résultat de la société. Le guide donne chaque montant avec sa case.</p>
    ${howto([`Ouvrez le guide de liasse à côté de votre espace professionnel.`, `Sur impots.gouv.fr : espace professionnel, puis « Déclarer », puis « Résultat ».`, `Recopiez les montants dans les formulaires 2065 et 2033, puis envoyez.`, `Gardez l'accusé de réception.`])}
    <div class="toolbar"><a class="btn ${STEP_DONE(s) ? "" : "primary"}" href="#/cloture?voir=liasse&fy=${fyId()}">${ic("book")}Ouvrir le guide de liasse</a>${docBtn("guide-liasse", "Guide en PDF")}<a class="btn" target="_blank" rel="noopener" href="https://www.impots.gouv.fr/professionnel">${ic("external")}impots.gouv.fr</a></div>
    <p class="hint">Pour un exercice clos le 31 décembre, la limite est le 2e jour ouvré après le 1er mai. L'administration accorde 15 jours de plus pour l'envoi en ligne : mieux vaut ne pas compter dessus.</p>${s.etat === "attente" ? "" : stepDate(s, "Liasse envoyée")}`,
  is: (s) => s.etat === "attente" ? `<p>${esc(s.resume)}</p>` : `<div id="step-async"><p class="muted">Calcul du solde…</p></div>`,
  affectation: (s) => s.etat === "attente" ? `<p>${esc(s.resume)} Vous déciderez de ce que devient le résultat : réserve, report ou dividendes.</p>` : `<div id="step-async"><p class="muted">Préparation de la décision…</p></div>`,
  greffe: (s) => `<p>Les comptes approuvés se déposent en ligne, dans les deux mois qui suivent l'approbation.</p>
    ${howto([`Téléchargez les documents ci dessous, signez les et enregistrez les en PDF.`, `Sur le guichet unique : « Déposer des comptes annuels », puis indiquez le SIREN et les dates de l'exercice.`, `Ajoutez le bilan, le compte de résultat et la décision de l'associé unique.`, `Cochez la confidentialité si vous ne voulez pas que vos comptes soient publics : elle est ouverte aux petites sociétés sous les seuils micro.`])}
    <div class="toolbar">${s.etat === "attente" ? "" : docBtn("bilan", "Bilan") + docBtn("compte-de-resultat", "Compte de résultat") + docBtn("projet-decision-associe-unique", "Décision")}<a class="btn" target="_blank" rel="noopener" href="https://procedures.inpi.fr">${ic("external")}Guichet unique</a></div>
    <p class="hint">Le dépôt est payant, le tarif est affiché avant de valider.</p>${s.etat === "attente" ? "" : stepDate(s, "Comptes déposés")}`,
  archive: (s) => { if (s.etat === "attente") return `<p>Le dossier annuel complet et les réglages de l'exercice suivant.</p>`; const r = s.detail.reports, Y = +PATH.exercice.annee;
    return `<p>Les pièces et les livres se conservent dix ans. Téléchargez le dossier et rangez le sur votre ordinateur ou un disque externe.</p>
    <div class="toolbar"><a class="btn primary" href="/api/closing/${fyId()}/export">${ic("download")}Dossier annuel ${Y}</a><a class="btn" href="/api/backup/export">${ic("download")}Archive complète avec justificatifs</a><a class="btn" href="/api/closing/${fyId()}/fec">${ic("download")}Fichier FEC</a></div>
    ${r ? `<h3>Réglages pour ${Y + 1}</h3>${facts([["Impôt de l'exercice, base des acomptes", eur(r.is_cents)], ["Déficit restant à reporter", eur(r.deficit_cents)]])}${r.fait ? `<p class="hint">${ic("check")} Ces montants sont déjà dans vos réglages.</p>` : `<div class="toolbar"><button onclick="stepCarry()">Mettre à jour mes réglages</button></div>`}` : `<p class="hint">Pensez à mettre à jour l'impôt de l'exercice précédent et les déficits dans <a href="#/parametres?tab=fiscal">Paramètres, Fiscalité</a>.</p>`}
    ${stepOk(s, "Dossier archivé")}`; },
};
const stepBody = (s) => STEP_BODY[s.id](s);

/** Étapes qui demandent un calcul complet : chargées à l'ouverture seulement. */
async function stepLoad(s) {
  const box = $("#step-async"); if (!box || !["comptes", "is", "affectation"].includes(s.id) || s.etat === "attente") return;
  let r; try { r = await api(`/api/closing/prepare?fy_id=${fyId()}`); } catch (e) { box.innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; return; }
  if (!document.contains(box)) return;
  const inc = r.compte_de_resultat, t = r.impot, b = r.bilan, aff = r.affectation_proposee;
  if (s.id === "comptes") box.innerHTML = `<p>Prenez deux minutes : ces chiffres vous semblent ils cohérents avec votre année ?</p>
    ${facts([["Chiffre d'affaires", eur(inc.chiffre_affaires)], ["Résultat avant impôt", eur(inc.resultat_avant_impot)], ["Impôt sur les sociétés", eur(t.is_estime_cents)], ["Résultat net", `<b>${eur(inc.resultat_net)}</b>`], ["Total du bilan", eur(b.total_actif)]])}
    <div class="alert ${b.equilibre ? "ok" : "bad"}">${ic(b.equilibre ? "check" : "alert")}<span>${b.equilibre ? "Le bilan est équilibré : actif et passif sont égaux." : "Le bilan n'est pas équilibré : ne clôturez pas et vérifiez les écritures."}</span></div>
    ${t.reintegrations.length ? `<p class="hint">Résultat imposable : ${eur(t.resultat_fiscal_cents)}, après ${t.reintegrations.length} dépense${t.reintegrations.length > 1 ? "s" : ""} non déductible${t.reintegrations.length > 1 ? "s" : ""}.</p>` : ""}
    <div class="toolbar">${docBtn("bilan", "Bilan")}${docBtn("compte-de-resultat", "Compte de résultat")}${docBtn("impot-societes", "Calcul de l'impôt")}<a class="btn sm" href="#/cloture?tab=impot&fy=${fyId()}">Tout le détail</a></div>${b.equilibre ? stepOk(s, "J'ai relu les comptes") : ""}`;
  else if (s.id === "is") box.innerHTML = `<p>Le relevé 2572 se dépose et se paie dans l'espace professionnel, même quand rien n'est dû.</p>
    ${facts([["Impôt de l'exercice", eur(t.is_estime_cents)], ["Acomptes déjà versés", eur(t.acomptes_payes_cents)], [t.solde_estime_cents < 0 ? "Trop versé, à vous faire rembourser" : "Solde à payer", `<b>${eur(Math.abs(t.solde_estime_cents))}</b>`]])}
    <p class="hint">Quand le prélèvement arrivera sur Qonto, classez l'opération en « Impôt sur les sociétés » : elle soldera la dette automatiquement.</p>
    <div class="toolbar">${docBtn("impot-societes", "Calcul de l'impôt")}<a class="btn" target="_blank" rel="noopener" href="https://www.impots.gouv.fr/professionnel">${ic("external")}impots.gouv.fr</a></div>${stepDate(s, "Relevé déposé")}`;
  else box.innerHTML = `<p>Comme associé unique, vous approuvez les comptes et décidez de l'usage du résultat, dans les six mois qui suivent la clôture.</p>
    ${facts([["Résultat à affecter", `<b>${eur(aff.resultat_cents)}</b>`], aff.resultat_cents > 0 ? ["Réserve légale minimum", eur(aff.reserve_legale_cents)] : null])}
    <div class="toolbar">${docBtn("projet-decision-associe-unique", "Projet de décision à signer")}</div>
    ${STEP_DONE(s) ? stepOk({ ...s, fait_le: s.fait_le || " " }) : `<form id="aff-form">${aff.resultat_cents > 0 ? `<div class="grid2"><div class="field"><label for="aff-res">Réserve légale</label><input id="aff-res" name="reserve" inputmode="decimal" value="${centsToInput(aff.reserve_legale_cents)}"><div class="hint">5 % du bénéfice, jusqu'à 10 % du capital.</div></div>
      <div class="field"><label for="aff-date">Date de la décision</label><input id="aff-date" type="date" name="date" value="${today()}" max="${today()}" required></div></div><p class="hint">Le reste va en report à nouveau : il demeure dans la société.</p>` : `<div class="field"><label for="aff-date">Date de la décision</label><input id="aff-date" type="date" name="date" value="${today()}" max="${today()}" required></div><p class="hint">La perte est reportée sur les exercices suivants.</p>`}
      <div class="toolbar step-foot"><button class="primary">Enregistrer la décision</button></div></form>`}`;
  const f = $("#aff-form"); if (f) f.onsubmit = async (e) => { e.preventDefault(); const v = formData(f);
    const r = await run(async () => { await post(`/api/closing/${fyId()}/allocate`, { legal_reserve_cents: v.reserve === undefined ? 0 : toCents(v.reserve) || 0, date: v.date }); return post(`/api/closing/${fyId()}/step`, { etape: "affectation", fait: true, date: v.date }); }, "Décision enregistrée"); pathTo(r, "affectation"); };
}

/** Une question d'inventaire : Non, ou Oui avec l'aide pour enregistrer l'écriture. */
const INV_FORM = { fnp: ["Facture reçue ou à recevoir", "Fournisseur", 1, 1], fae: ["Prestation à facturer", "Client", 0, 1], cca: ["Dépense payée d'avance", "Fournisseur", 1, 0], pca: ["Vente facturée d'avance", "Client", 0, 0] };
function question(q, s) {
  const v = s.detail.reponses[q.id], mine = s.detail.ecritures.filter((e) => e.type === q.id), leads = (s.detail.pistes[q.id] || []), lock = PATH.exercice.cloture, form = INV_FORM[q.id];
  const btn = (k, l) => `<button class="btn" ${(k === "non" ? v === "non" : v && v !== "non") ? 'aria-current="true"' : ""} ${lock ? "disabled" : ""} onclick="invAnswer('${q.id}','${k}')">${l}</button>`;
  const lead = (x) => `<li><span class="t"><b>${esc(x.nom)}</b><small>${d(x.date)}, ${eur(x.total_cents)}${q.id === "cca" ? `. Sur un an, ${eur(x.part_cents)} concernent ${+PATH.exercice.annee + 1}` : ""}</small></span><button class="sm" onclick="invForm('${q.id}', ${ref(x)})">${q.id === "cca" ? "Répartir" : "Rattacher"}</button></li>`;
  return `<div class="question ${v ? "" : "todo-q"}"><div class="q-top"><p>${esc(q.question)}</p><div class="seg" role="group" aria-label="Réponse">${btn("non", "Non")}${btn("oui", "Oui")}</div></div>
    ${!v && leads.length ? `<p class="hint">${q.id === "cca" ? `${leads.length > 1 ? `${leads.length} dépenses payées` : "Une dépense payée"} une seule fois cette année ${leads.length > 1 ? "peuvent" : "peut"} être concernée${leads.length > 1 ? "s" : ""} : ${leads.slice(0, 3).map((x) => esc(x.nom)).join(", ")}${leads.length > 3 ? "…" : ""}.` : `${leads.length} ${q.id === "fnp" ? "dépense" : "facture"}${leads.length > 1 ? "s" : ""} dans les 60 jours après la clôture, à regarder.`}</p>` : ""}
    ${v && v !== "non" ? `<div class="q-more"><p class="hint">${esc(q.aide)}</p>
      ${mine.length ? `<ul class="q-list">${mine.map((e) => `<li>${ic("check")}<span class="t"><b>${esc(e.label.replace(/^[^:]+ : /, ""))}</b><small>${eur(e.cents)}</small></span>${lock ? "" : `<button class="sm ghost" onclick="invRemove(${e.id})">Retirer</button>`}</li>`).join("")}</ul>` : ""}
      ${form && !lock ? `${leads.length ? `<h4>À regarder</h4><ul class="q-list">${leads.map(lead).join("")}</ul>` : ""}<div class="toolbar"><button onclick="invForm('${q.id}', {})">${ic("plus")}${form[0]}</button>${v === "oui" ? `<button class="ghost" onclick="invAnswer('${q.id}','fait')">C'est déjà dans les comptes</button>` : ""}</div>`
      : lock ? "" : `<div class="toolbar"><a class="btn" href="#/comptabilite?tab=saisie">Saisir une écriture</a>${v === "oui" ? `<button onclick="invAnswer('${q.id}','fait')">C'est fait</button>` : `<span class="badge b-ok">Fait</span>`}</div>`}</div>` : ""}</div>`;
}
async function invAnswer(question, reponse) { const r = await run(() => post(`/api/closing/${fyId()}/answer`, { question, reponse })); const y = scrollY; pathTo(r, "inventaire"); if (PATH_OPEN === "inventaire") scrollTo(0, y); }
async function invRemove(id) { if (!confirm("Retirer cette écriture d'inventaire ?")) return; const r = await run(() => del(`/api/closing/${fyId()}/inventory/${id}`), "Écriture retirée"), y = scrollY; pathTo(r, "inventaire"); scrollTo(0, y); }
async function invForm(type, x) {
  const [title, who, charge, vat] = INV_FORM[type], cats = charge ? (await categories()).filter((c) => /^6/.test(c.account) && c.rule !== "personnel") : [], end = PATH.exercice.fin, Y = +PATH.exercice.annee;
  const accounts = [...new Map(cats.map((c) => [c.account, c.name])).entries()], known = accounts.some(([a]) => a === x.compte);
  openModal(`<h2 style="margin-top:0">${title}</h2><form id="inv-form">
    <div class="field"><label for="inv-nom">${who}</label><input id="inv-nom" name="nom" value="${esc(x.nom || "")}" required maxlength="120"></div>
    ${charge ? `<div class="field"><label for="inv-compte">Nature de la dépense</label><select id="inv-compte" name="compte" required><option value="">Choisir</option>${x.compte && !known ? `<option value="${esc(x.compte)}" selected>Compte ${esc(x.compte)}</option>` : ""}${accounts.map(([a, n]) => `<option value="${esc(a)}" ${a === x.compte ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></div>` : ""}
    ${type === "cca" || type === "pca" ? `<div class="field"><label for="inv-total">Montant total hors taxes</label><input id="inv-total" name="total" inputmode="decimal" value="${x.total_cents ? centsToInput(x.total_cents) : ""}" required></div>
      <div class="grid2"><div class="field"><label for="inv-du">Période du</label><input id="inv-du" type="date" name="du" value="${x.du || ""}" required></div><div class="field"><label for="inv-au">au</label><input id="inv-au" type="date" name="au" value="${x.au || ""}" required></div></div>
      <div class="alert info" id="inv-part"></div>` : `<div class="grid2"><div class="field"><label for="inv-total">Montant hors taxes pour ${Y}</label><input id="inv-total" name="total" inputmode="decimal" value="${x.total_cents ? centsToInput(x.total_cents) : ""}" required></div><div class="field"><label for="inv-taux">TVA</label><select id="inv-taux" name="taux"><option value="0">Sans TVA</option><option value="20" ${x.taux === "20" ? "selected" : ""}>20 %</option></select></div></div>`}
    <p class="hint">L'écriture est datée du ${d(end)}. Elle sera inversée automatiquement au début de ${Y + 1}${vat ? ". La TVA déjà déclarée ne change pas" : ""}.</p>
    <div class="toolbar"><button class="primary">Enregistrer</button><button type="button" class="ghost" onclick="closeModal()">Annuler</button></div></form>`);
  const f = $("#inv-form"), day = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const part = () => { const v = formData(f); if (!v.du) return toCents(v.total); if (!v.au || v.au < v.du || !v.total) return 0; const t = day(v.du, v.au) + 1; return Math.round(toCents(v.total) * Math.max(0, Math.min(t, day(end, v.au))) / t); };
  const show = () => { const b = $("#inv-part"); if (!b) return; let c = 0; try { c = part(); } catch (e) { /* saisie en cours */ } b.innerHTML = `${ic("info")}<span>${c > 0 ? `<b>${eur(c)}</b> passent sur ${Y + 1}, au prorata des jours.` : `Indiquez la période couverte : la part après le ${d(end)} sera calculée ici.`}</span>`; };
  f.oninput = show; show();
  f.onsubmit = async (e) => { e.preventDefault(); const v = formData(f); let r;
    try { r = await run(() => { const cents = part(); if (!(cents > 0)) throw new Error(v.du ? `Rien à répartir : cette période se termine avant le ${d(end)}.` : "Indiquez un montant supérieur à zéro."); return post(`/api/closing/${fyId()}/inventory`, { type, nom: v.nom, cents, compte: v.compte, taux: v.taux || "0", expense_id: x.expense_id || 0 }); }, "Écriture enregistrée"); } catch (er) { return; }
    const y = scrollY; closeModal(); pathTo(r, "inventaire"); if (PATH_OPEN === "inventaire") scrollTo(0, y); };
}
async function vatDone(keys) { if (!confirm(`Marquer ${keys.length > 1 ? `ces ${keys.length} déclarations` : "cette déclaration"} de TVA comme déposée${keys.length > 1 ? "s" : ""} ?`)) return; await run(() => post("/api/calendar/done", { keys, done: true }), "TVA mise à jour"); pathTo(await api(`/api/closing/path?fy_id=${fyId()}`), "tva"); }
async function stepCarry() { pathTo(await run(() => post(`/api/closing/${fyId()}/carry`), "Réglages mis à jour"), "archive"); }
/** Rappel de l'accueil, seulement quand la fin d'année approche ou qu'une démarche attend. */
async function homeClosing() {
  const box = $("#todo .todo"); if (!box) return;
  const r = await api("/api/closing/path?brief=1").catch(() => null), x = r && r.exercice;
  if (!r || !r.suivante || !document.contains(box) || !(x.termine || x.cloture || x.jours_restants <= 31)) return;
  box.insertAdjacentHTML("beforeend", `<a href="#/cloture?etape=${r.suivante.id}">${UI.av(ic("book"), "--gold")}<span class="t">Clôture ${x.annee}, étape ${r.faites} sur ${r.total}<small>${esc(r.suivante.titre)}</small></span><svg class="icon go" aria-hidden="true"><use href="#i-chevron"/></svg></a>`);
}

async function closeTax(fy) {
  const est = await api(`/api/tax/estimate?fy_id=${fy.id}`);
  $("#close-tab").innerHTML = `
    <div class="cards"><div class="card"><div class="label">Résultat comptable avant impôt</div><div class="value">${eur(est.resultat_comptable_cents)}</div></div>
      <div class="card"><div class="label">Résultat fiscal estimé</div><div class="value">${eur(est.resultat_fiscal_cents)}</div></div>
      <div class="card"><div class="label">Impôt sur les sociétés estimé</div><div class="value">${eur(est.is_estime_cents)}</div><div class="sub">${est.taux_reduit_eligible ? "Taux réduit de 15 % applicable" : "Taux normal : " + esc(est.taux_reduit_motifs_exclusion.join(", "))}</div></div>
      <div class="card"><div class="label">Solde d'IS estimé</div><div class="value">${eur(est.solde_estime_cents)}</div><div class="sub">Acomptes versés ${eur(est.acomptes_payes_cents)}</div></div></div>
    <details class="panel panel-pad" style="margin-top:12px"><summary>Détail du calcul de l'impôt</summary>
      <table class="statement" style="margin-top:8px"><tr><td>Résultat comptable</td><td class="num">${eur(est.resultat_comptable_cents)}</td></tr>
      ${est.reintegrations.map((r) => `<tr><td>+ ${esc(r.libelle)}</td><td class="num">${eur(r.montant_cents)}</td></tr>`).join("")}
      ${est.deficits_imputes_cents ? `<tr><td>− Déficits antérieurs imputés</td><td class="num">${eur(est.deficits_imputes_cents)}</td></tr>` : ""}
      <tr class="total"><td>Résultat fiscal</td><td class="num">${eur(est.resultat_fiscal_cents)}</td></tr>
      ${est.tranches.map((t) => `<tr><td>${esc(t.libelle)} sur ${eur(t.base_cents)}</td><td class="num">${eur(t.impot_cents)}</td></tr>`).join("")}
      <tr class="total"><td>IS estimé</td><td class="num">${eur(est.is_estime_cents)}</td></tr></table>
      <p class="hint">${est.remarques.map(esc).join("<br>")}<br>Échéance du solde : ${esc(est.echeance_solde)}</p></details>
    <div class="toolbar" style="margin-top:18px"><button class="primary" onclick="prepareYear(${fy.id})">Préparer mon bilan annuel</button>
      <a class="btn" href="/api/closing/${fy.id}/export">${ic("download")}Exporter mon dossier annuel</a><a class="btn" href="/api/closing/${fy.id}/fec">${ic("download")}Télécharger le FEC</a></div>
    <div id="yearprep"></div>`;
}
function closeBackups(fy) {
  $("#close-tab").innerHTML = `
    <h2 style="margin-top:0">Dossier annuel</h2>
    <div class="panel panel-pad"><p class="muted small" style="margin-top:0">États financiers, livres, TVA, FEC et justificatifs de l'exercice ${fy.end_date.slice(0, 4)}, dans un seul fichier.</p>
      <div class="toolbar"><a class="btn" href="/api/closing/${fy.id}/export">${ic("download")}Exporter mon dossier annuel</a><a class="btn" href="/api/closing/${fy.id}/fec">${ic("download")}Télécharger le FEC</a></div></div>
    <h2>Sauvegarde des données</h2>
    <div class="panel panel-pad"><p class="muted small" style="margin-top:0">Sauvegarde automatique quotidienne (30 dernières conservées, dans un dossier privé de votre hébergement). L'export complet contient toutes les données et tous les justificatifs ; les clés API n'y figurent jamais. Pensez aussi aux sauvegardes Ionos ou à UpdraftPlus.</p>
      <div class="toolbar"><a class="btn" href="/api/backup/export">Exporter toutes les données</a><button onclick="backupNow()">Sauvegarder maintenant</button>
      <button onclick="$('#restore').click()">Restaurer une archive</button><input type="file" id="restore" accept=".zip,.gz" hidden onchange="restoreArchive(this)"></div><div id="bklist" class="small muted"></div></div>
    <h2>Reprise d'un autre logiciel</h2>
    <div class="panel panel-pad"><p class="muted small" style="margin-top:0">Chargez le fichier de reprise (.json) préparé depuis Dougs : chaque opération Qonto reçoit la catégorie et la TVA de l'ancien outil, les trajets deviennent des frais kilométriques. Un contrôle à blanc est affiché avant toute écriture, et les opérations déjà traitées ne sont jamais modifiées.</p>
      <div class="toolbar"><button onclick="$('#reprise-input2').click()">${ic("upload")}Charger un fichier de reprise</button><input type="file" id="reprise-input2" accept=".json,application/json" hidden onchange="repriseFile(this)"></div></div>`;
  api("/api/backups").then((b) => { $("#bklist").innerHTML = b.slice(0, 5).map((x) => `<a href="/api/backups/file?name=${encodeURIComponent(x.name)}">${esc(x.name)}</a> · ${Math.round(x.size / 1024)} ko`).join("<br>"); });
}
async function prepareYear(id) {
  toast("Préparation du bilan…");
  const r = await run(() => api(`/api/closing/prepare?fy_id=${id}`));
  const ob = r.obligations;
  $("#yearprep").innerHTML = `
    <h2>Préparation de la clôture ${badge(r.definitif ? "valide" : "a_verifier")} <span class="muted small">${esc(r.statut)}</span></h2>
    ${r.informations_manquantes.length ? `<div class="alert warn"><b>Informations à renseigner</b><ul style="margin:4px 0 0 18px;padding:0">${r.informations_manquantes.map((m) => `<li>${esc(m)}</li>`).join("")}</ul></div>` : ""}
    <h3>Contrôles de l'exercice</h3>${issuesHtml(r.anomalies, "Toutes les vérifications sont satisfaites.")}
    <h3>Questions d'inventaire</h3><div class="panel"><ul class="issues">${r.questions.map((q) => `<li><span style="flex:1">${esc(q.question)}<div class="hint">${esc(q.aide)}</div></span></li>`).join("")}</ul></div>
    <p class="hint">Écritures d'inventaire : <a href="#/comptabilite?tab=saisie">saisir une écriture</a>. Les amortissements et l'IS sont calculés automatiquement à chaque préparation.</p>
    <h3>Compte de résultat</h3>${statementHtml(r.compte_de_resultat)}
    <h3>Bilan</h3>${bilanHtml(r.bilan)}
    <h3>Liasse fiscale</h3><div class="toolbar"><button class="primary" onclick="liasseGuide(${id})">${ic("book")}Ouvrir le guide de liasse, case par case</button></div>
    <h3>Documents</h3><div class="toolbar">${["guide-liasse.pdf", "bilan.pdf", "compte-de-resultat.pdf", "immobilisations-amortissements.pdf", "creances-dettes.pdf", "impot-societes.pdf", "elements-liasse-fiscale.pdf", "obligations-annuelles.pdf", "projet-decision-associe-unique.pdf"].map((n) => `<a class="btn sm" target="_blank" href="/api/closing/${id}/statements/${n.replace(".pdf", "")}">${n.replace(".pdf", "").replace(/-/g, " ")}</a>`).join("")}</div>
    <h3>Obligations applicables</h3><p class="muted small">Régime ${esc(ob.regime_is)} · liasse ${esc(ob.liasse)} · petite société sous les seuils micro (sens comptable) : ${ob.micro_entreprise ? "oui" : "non"}</p>
    <div class="table-wrap"><table>${ob.liste.map((o) => `<tr><td>${esc(o.obligation)}<div class="hint">${esc(o.note || "")}</div></td><td class="small">${esc(o.echeance)}</td></tr>`).join("")}</table></div>
    <h3>Affectation du résultat proposée</h3><p>Résultat ${eur(r.affectation_proposee.resultat_cents)} : réserve légale ${eur(r.affectation_proposee.reserve_legale_cents)}, report à nouveau ${eur(r.affectation_proposee.report_a_nouveau_cents)}. <span class="hint">${esc(r.affectation_proposee.note)}</span></p>
    <div class="toolbar">${r.exercice.status === "closed"
      ? `<button onclick="allocate(${id}, ${r.affectation_proposee.reserve_legale_cents})">Enregistrer l'affectation décidée</button>`
      : `<a class="btn" href="#/cloture?etape=cloture&fy=${id}">Clôturer depuis le parcours guidé</a>`}</div>`;
}

// ------------------------------------------------------------------ guide de liasse
const LIASSE_KEY = (fy) => `ac-liasse-${fy}`;
function liasseDone(fy) { try { return JSON.parse(localStorage.getItem(LIASSE_KEY(fy)) || "{}"); } catch (e) { return {}; } }
function liasseToggle(fy, id, v) { const d = liasseDone(fy); d[id] = v; try { localStorage.setItem(LIASSE_KEY(fy), JSON.stringify(d)); } catch (e) { /* stockage indisponible */ } }
async function liasseGuide(id) {
  const g = await run(() => api(`/api/closing/${id}/liasse`));
  const done = liasseDone(id);
  const fmt = (v) => v === null ? "" : v.toLocaleString("fr-FR");
  $("#yearprep").innerHTML = `
    <div class="toolbar"><h2 style="margin:0">Guide de liasse, case par case</h2><span class="spacer"></span>
      <a class="btn sm" target="_blank" href="/api/closing/${id}/statements/guide-liasse">${ic("download")}Version PDF</a>
      <a class="btn sm ghost" href="#/cloture?etape=liasse&fy=${id}">Retour au parcours</a></div>
    <p class="small muted">${esc(g.avertissement)} Sur impots.gouv : espace professionnel, Déclarer, Déclarer le résultat. Recopiez chaque montant dans la case indiquée ; les cases non listées restent vides.</p>
    <h3>Contrôles avant saisie</h3><div class="panel"><ul class="issues">${g.controles.map((c) => `<li>${badge(c.ok ? "valide" : "bloquant")}<span style="flex:1">${esc(c.label)} <span class="small muted">${esc(c.detail)}</span></span></li>`).join("")}</ul></div>
    ${g.forms.map((f) => `<details class="liasse-form" ${done[f.id] ? "" : "open"}><summary><label class="check" onclick="event.stopPropagation()"><input type="checkbox" ${done[f.id] ? "checked" : ""} onchange="liasseToggle(${id}, '${f.id}', this.checked)"></label><b>${esc(f.title)}</b>${done[f.id] ? ` <span class="badge b-ok">Saisi</span>` : ""}</summary>
      <p class="small muted">${esc(f.intro)}</p>
      ${f.lines.length ? `<div class="table-wrap"><table><thead><tr><th>Case</th><th>Libellé</th><th class="right">À saisir</th><th></th></tr></thead><tbody>
        ${f.lines.map((l) => `<tr><td>${l.code ? `<span class="case-code">${esc(l.code)}</span>` : ""}</td><td>${esc(l.label)}${l.note ? `<div class="small muted">${esc(l.note)}</div>` : ""}</td>
          <td class="num"><b>${fmt(l.value)}</b></td><td class="right">${l.value !== null ? `<button class="sm ghost" onclick="navigator.clipboard.writeText('${l.value}').then(() => toast('${l.value} copié'))">Copier</button>` : ""}</td></tr>`).join("")}
      </tbody></table></div>` : ""}</details>`).join("")}`;
  $("#yearprep").scrollIntoView();
}
async function closeYear(id, left) {
  if (!confirm(left ? `${left > 1 ? `${left} étapes restent` : "Une étape reste"} à terminer. Clôturer définitivement quand même ? Ce choix sera noté dans l'historique.` : "Clôturer définitivement cet exercice ?")) return;
  const btn = $("#close-go"); if (btn) btn.disabled = true;
  try { await run(() => post(`/api/closing/${id}/close${left ? "?force=true" : ""}`), "Exercice clôturé"); } catch (e) { if (btn) btn.disabled = false; return; }
  const o = $(`#top-actions option[value="${id}"]`); if (o) o.textContent += " (clôturé)";
  pathTo(await api(`/api/closing/path?fy_id=${id}`), "cloture");
}
async function allocate(id, reserve) { await run(() => post(`/api/closing/${id}/allocate`, { legal_reserve_cents: reserve }), "Affectation enregistrée"); }
async function backupNow() { const r = await run(() => post("/api/backups")); toast("Sauvegarde " + r.file); route(); }
async function restoreArchive(input) {
  if (!confirm("Restaurer cette archive ? Les données actuelles seront sauvegardées puis remplacées.")) return;
  const f = new FormData(); f.append("file", input.files[0]);
  await run(() => api("/api/backup/restore", { method: "POST", body: f }), "Données restaurées"); location.reload();
}

// ------------------------------------------------------------------ paramètres
ROUTES.parametres = async (p) => {
  const s = await api("/api/settings");
  const tab = p.tab || "societe";
  const tabs = { societe: "Société", appareils: "Face ID et alertes", telephone: "Téléphone", fiscal: "Fiscalité", qonto: "Qonto", ia: "IA", facturation: "Facturation", exercices: "Exercices", categories: "Catégories", comptes: "Plan comptable" };
  $("#view").innerHTML = `<div class="tabs">${Object.entries(tabs).map(([k, l]) => `<button class="${k === tab ? "active" : ""}" onclick="location.hash='#/parametres?tab=${k}'">${l}</button>`).join("")}</div><div id="tab" style="max-width:760px"></div>`;
  const T = $("#tab"); const c = s.company, t = s.tax, q = s.qonto, ai = s.ai;
  if (tab === "appareils") { T.style.maxWidth = "none"; T.innerHTML = Socle.box(); Socle.mount(); }
  else if (tab === "societe") {
    T.innerHTML = `${s.confirmed.company ? "" : `<div class="alert warn">Valeurs provisoires : vérifiez et enregistrez.</div>`}<form id="sf" class="panel panel-pad">
      <div class="grid2"><div class="field"><label>Dénomination</label><input name="name" value="${esc(c.name)}"></div><div class="field"><label>Forme</label><input name="legal_form" value="${esc(c.legal_form)}"></div></div>
      <div class="grid3"><div class="field"><label>SIREN</label><input name="siren" value="${esc(c.siren)}"></div><div class="field"><label>SIRET</label><input name="siret" value="${esc(c.siret)}"></div><div class="field"><label>N° TVA intracommunautaire</label><input name="vat_number" value="${esc(c.vat_number)}"></div></div>
      <div class="field"><label>Adresse</label><input name="address" value="${esc(c.address)}"></div>
      <div class="grid3"><div class="field"><label>Code NAF</label><input name="naf" value="${esc(c.naf)}"></div><div class="field"><label>Date de création</label><input type="date" name="creation_date" value="${esc(c.creation_date)}"></div><div class="field"><label>Capital social</label><input name="capital" value="${centsToInput(c.capital_cents)}"></div></div>
      <div class="grid2"><div class="field"><label>Associé unique (nom tel qu'il apparaît sur vos virements)</label><input name="associate_name" value="${esc(c.associate_name)}"></div>
        <div class="field"><label>Autres libellés de vos virements (séparés par des virgules)</label><input name="aliases" value="${esc((c.associate_aliases || []).join(", "))}"></div></div>
      <label class="check"><input type="checkbox" name="capital_fully_paid" ${c.capital_fully_paid ? "checked" : ""}> Capital entièrement libéré</label>
      <label class="check"><input type="checkbox" name="held_by_natural_persons_75" ${c.held_by_natural_persons_75 ? "checked" : ""}> Capital détenu à 75 % au moins par des personnes physiques</label>
      <div style="margin-top:14px"><button class="primary">Enregistrer</button></div></form>`;
    $("#sf").onsubmit = async (e) => { e.preventDefault(); const f = formData(e.target);
      const v = { ...c, ...f, capital_cents: toCents(f.capital), associate_aliases: f.aliases.split(",").map((x) => x.trim()).filter(Boolean) }; delete v.capital; delete v.aliases;
      await run(() => put("/api/settings/company", v), "Société enregistrée"); route(); };
  } else if (tab === "telephone") {
    T.innerHTML = `<div class="alert info">Aurea Compta est hébergée sur votre site WordPress : elle s'ouvre partout, sur ordinateur comme sur téléphone, avec votre compte administrateur.</div>
      <div class="panel panel-pad"><p style="margin-top:0">Adresse courte : <a class="mono" href="${esc(s.app_url)}">${esc(s.app_url)}</a></p><ol style="margin:0;padding-left:18px">
        <li>Sur le téléphone, ouvrez cette adresse et connectez vous avec votre compte WordPress.</li>
        <li><b>iPhone</b> : bouton Partager, puis « Sur l'écran d'accueil ». <b>Android</b> : menu ⋮, puis « Ajouter à l'écran d'accueil ».</li>
        <li>Pour photographier un ticket : Dépenses, puis « Déposer des justificatifs ».</li></ol>
        <p class="hint">Sécurité : activez la double authentification sur votre compte administrateur (par exemple l'extension gratuite « Two Factor ») et utilisez un mot de passe fort. Taille maximale d'un fichier envoyé sur votre hébergement : ${esc(s.upload_max)}.</p></div>`;
  } else if (tab === "fiscal") {
    T.innerHTML = `${s.confirmed.tax ? "" : `<div class="alert warn">Régimes non confirmés : les valeurs affichées sont provisoires. Renseignez votre situation réelle (voir votre attestation d'immatriculation ou votre espace professionnel impots.gouv.fr).</div>`}<form id="tf" class="panel panel-pad">
      <div class="grid2"><div class="field"><label>Régime de TVA</label><select name="vat_regime"><option value="reel_normal">Réel normal (CA3)</option><option value="reel_simplifie">Réel simplifié (CA12 annuelle + acomptes)</option><option value="franchise">Franchise en base</option></select></div>
        <div class="field"><label>Périodicité des déclarations</label><select name="vat_periodicity"><option value="mensuelle">Mensuelle</option><option value="trimestrielle">Trimestrielle (TVA annuelle &lt; 4 000 €)</option><option value="annuelle">Annuelle</option></select></div></div>
      <div class="grid2"><div class="field"><label>Date de début d'assujettissement à la TVA</label><input type="date" name="vat_start_date" value="${esc(t.vat_start_date)}"></div>
        <div class="field"><label>Activité principale</label><select name="main_activity"><option value="services">Prestations de services</option><option value="biens">Ventes de biens</option><option value="mixte">Mixte</option></select></div></div>
      <label class="check"><input type="checkbox" name="vat_on_debits" ${t.vat_on_debits ? "checked" : ""}> Option pour le paiement de la TVA d'après les débits (prestations de services)</label>
      <div class="grid2" style="margin-top:12px"><div class="field"><label>Régime d'imposition des bénéfices</label><select name="is_regime"><option value="reel_simplifie">IS · réel simplifié</option><option value="reel_normal">IS · réel normal</option></select></div>
        <div class="field"><label>Nombre de salariés</label><input type="number" name="salaried_count" value="${t.salaried_count || 0}"></div></div>
      <div class="grid2"><div class="field"><label>IS de l'exercice précédent (acomptes)</label><input name="previous_is" value="${centsToInput(t.previous_is_cents)}"></div>
        <div class="field"><label>Déficits fiscaux reportables</label><input name="loss" value="${centsToInput(t.loss_carryforward_cents)}"></div></div>
      <div style="margin-top:14px"><button class="primary">Enregistrer et confirmer</button></div></form>`;
    ["vat_regime", "vat_periodicity", "main_activity", "is_regime"].forEach((k) => { $(`[name=${k}]`).value = t[k]; });
    $("#tf").onsubmit = async (e) => { e.preventDefault(); const f = formData(e.target);
      const v = { ...t, ...f, salaried_count: Number(f.salaried_count || 0), previous_is_cents: toCents(f.previous_is) || 0, loss_carryforward_cents: toCents(f.loss) || 0 }; delete v.previous_is; delete v.loss;
      await run(() => put("/api/settings/tax", v), "Fiscalité enregistrée"); route(); };
  } else if (tab === "qonto") {
    T.innerHTML = `<div class="alert info">Connexion par l'API officielle Qonto (lecture seule). Créez une clé dans Qonto : Paramètres, Intégrations et partenariats, Clé API. L'identifiant et la clé sont chiffrés avec les clés secrètes de votre WordPress et ne sont jamais exportés.</div>
      <form id="qf" class="panel panel-pad"><div class="grid2"><div class="field"><label>Identifiant (login)</label><input name="qonto_login" placeholder="${esc(s.secrets.qonto_login || "")}"></div><div class="field"><label>Clé secrète</label><input type="password" name="qonto_secret_key" placeholder="${esc(s.secrets.qonto_secret_key || "")}"></div></div>
      <div class="grid3"><div class="field"><label>Environnement</label><select name="environment"><option value="production">Production</option><option value="sandbox">Sandbox (test)</option></select></div>
        <div class="field"><label>Synchronisation automatique (minutes)</label><input type="number" name="auto_sync_minutes" value="${q.auto_sync_minutes}"></div><div class="field"><label>Compte (vide = principal)</label><input name="bank_account_id" value="${esc(q.bank_account_id)}"></div></div>
      <label class="check"><input type="checkbox" name="enabled" ${q.enabled ? "checked" : ""}> Activer la synchronisation automatique (toutes les heures et à l'ouverture de l'application)</label>
      <div class="toolbar" style="margin-top:14px"><button class="primary">Enregistrer</button><button type="button" onclick="testQonto()">Tester la connexion</button><button type="button" onclick="syncQonto(true)">Importer tout l'historique</button></div>
      <div id="qres" class="small"></div></form>
      <p class="hint">Dernière synchronisation : ${q.last_sync ? new Date(q.last_sync).toLocaleString("fr-FR") : "jamais"}. Sans connexion API, importez l'export CSV de Qonto depuis la page Banque. Le serveur MCP officiel de Qonto peut par ailleurs être branché à un assistant IA externe ; l'application n'en a pas besoin.</p>`;
    $("[name=environment]").value = q.environment;
    $("#qf").onsubmit = async (e) => { e.preventDefault(); const f = formData(e.target);
      if (f.qonto_login || f.qonto_secret_key) await put("/api/secrets", { qonto_login: f.qonto_login || null, qonto_secret_key: f.qonto_secret_key || null });
      await run(() => put("/api/settings/qonto", { ...q, environment: f.environment, auto_sync_minutes: Number(f.auto_sync_minutes), bank_account_id: f.bank_account_id, enabled: f.enabled }), "Qonto enregistré"); route(); };
  } else if (tab === "ia") {
    T.innerHTML = `${s.ia_extension ? "" : `<div class="alert warn">Pour activer l'IA, installez aussi l'extension complémentaire « Aurea Compta IA » (fichier aurea-compta-ia.zip). Sans elle, l'application fonctionne entièrement : saisie manuelle et lecture des factures électroniques Factur-X.</div>`}<div class="alert info">L'IA (Claude, d'Anthropic) lit les justificatifs et répond aux questions. Elle n'est pas nécessaire au fonctionnement : tous les calculs sont faits par l'application. Les documents envoyés à l'IA transitent par l'API Anthropic. Les factures électroniques Factur-X sont lues sans IA.</div>
      <form id="iaf" class="panel panel-pad"><div class="field"><label>Clé API Anthropic</label><input type="password" name="key" placeholder="${esc(s.secrets.anthropic_api_key || "sk-ant-…")}"></div>
      <div class="grid2"><div class="field"><label>Modèle</label><input name="model" value="${esc(ai.model)}"></div><div class="field"><label>Seuil de rapprochement automatique</label><input name="th" value="${ai.auto_link_threshold}"></div></div>
      <label class="check"><input type="checkbox" name="enabled" ${ai.enabled ? "checked" : ""}> Activer la lecture automatique et l'assistant IA</label>
      <div style="margin-top:14px"><button class="primary">Enregistrer</button></div></form>`;
    $("#iaf").onsubmit = async (e) => { e.preventDefault(); const f = formData(e.target);
      if (f.key) await put("/api/secrets", { anthropic_api_key: f.key });
      await run(() => put("/api/settings/ai", { ...ai, model: f.model, auto_link_threshold: Number(f.th), enabled: f.enabled }), "IA enregistrée"); route(); };
  } else if (tab === "facturation") {
    const iv = s.invoicing;
    T.innerHTML = `<form id="ff" class="panel panel-pad"><div class="grid3"><div class="field"><label>Préfixe factures</label><input name="prefix" value="${esc(iv.prefix)}"></div><div class="field"><label>Préfixe avoirs</label><input name="credit_prefix" value="${esc(iv.credit_prefix)}"></div><div class="field"><label>Délai de paiement (jours)</label><input name="payment_terms_days" value="${iv.payment_terms_days}"></div></div>
      <div class="field"><label>Format</label><input name="pattern" value="${esc(iv.pattern)}"><div class="hint">Numérotation unique et continue par année, sans trou (CGI ann. II art. 242 nonies A).</div></div>
      <button class="primary">Enregistrer</button></form>
      <p class="hint">Facturation électronique : réception obligatoire depuis le 1er septembre 2026 via une plateforme agréée, émission obligatoire pour les PME et micro entreprises au 1er septembre 2027. Les factures Factur-X reçues sont déjà lues automatiquement ; l'émission via votre plateforme agréée pourra être branchée ultérieurement.</p>`;
    $("#ff").onsubmit = async (e) => { e.preventDefault(); await run(() => put("/api/settings/invoicing", { ...iv, ...formData(e.target) }), "Enregistré"); };
  } else if (tab === "exercices") {
    const fys = await api("/api/fiscal-years");
    T.innerHTML = `<div class="table-wrap"><table>${fys.map((f) => `<tr><td>Du ${d(f.start_date)} au ${d(f.end_date)}</td><td>${f.status === "closed" ? badge("valide") + " clôturé" : "ouvert"}</td><td>${f.status === "closed" ? "" : `<button class="sm ghost" onclick="editFy(${f.id},'${f.start_date}','${f.end_date}')">Modifier</button>`}</td></tr>`).join("")}</table></div>
      <div class="toolbar" style="margin-top:12px"><button onclick="editFy()">Ajouter un exercice</button></div><p class="hint">Le premier exercice d'une société peut durer jusqu'à 24 mois environ selon les statuts. Les dates figurent dans vos statuts.</p>`;
  } else if (tab === "categories") {
    const cats = await categories();
    T.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Catégorie</th><th>Compte</th><th>TVA récup. %</th><th>Déductible %</th><th>Active</th><th></th></tr></thead><tbody>${cats.map((c) => `<tr data-id="${c.id}"><td><input data-k="name" value="${esc(c.name)}"></td><td><input data-k="account" value="${c.account}" style="width:90px"></td><td><input data-k="vat_recovery" value="${c.vat_recovery}" style="width:70px"></td><td><input data-k="deductible" value="${c.deductible}" style="width:70px"></td><td><input type="checkbox" data-k="active" ${c.active ? "checked" : ""}></td><td><button class="sm" onclick="saveCat(this)">OK</button></td></tr>`).join("")}</tbody></table></div>
      <div class="toolbar" style="margin-top:12px"><button onclick="newCat()">Nouvelle catégorie</button></div>`;
  } else if (tab === "comptes") {
    const a = await accountsList();
    T.innerHTML = `<div class="toolbar"><input id="na" placeholder="Numéro" style="width:120px"><input id="nl" placeholder="Libellé" style="width:300px"><button onclick="addAccount()">Ajouter</button></div><div class="table-wrap"><table>${a.map((x) => `<tr><td class="mono">${x.number}</td><td>${esc(x.label)}</td></tr>`).join("")}</table></div>`;
  }
};
async function testQonto() { const r = await run(() => post("/api/qonto/test")); $("#qres").innerHTML = `<div class="alert ok">Connecté à ${esc(r.name)} : ${r.accounts.map((a) => `${esc(a.name || a.iban)} (${eur(a.balance_cents)})${a.main ? " principal" : ""} · id ${esc(a.id)}`).join(", ")}</div>`; }
function editFy(id, s, e) {
  openModal(`<h2 style="margin-top:0">Exercice comptable</h2><form id="fyf"><div class="grid2"><div class="field"><label>Début</label><input type="date" name="start_date" value="${s || ""}"></div><div class="field"><label>Fin</label><input type="date" name="end_date" value="${e || ""}"></div></div><button class="primary">Enregistrer</button></form>`);
  $("#fyf").onsubmit = async (ev) => { ev.preventDefault(); await run(() => post("/api/fiscal-years", { ...formData(ev.target), replace_id: id || null }), "Exercice enregistré"); closeModal(); route(); };
}
async function saveCat(btn) { const tr = btn.closest("tr"); const v = { id: Number(tr.dataset.id) }; $$("[data-k]", tr).forEach((i) => { v[i.dataset.k] = i.type === "checkbox" ? (i.checked ? 1 : 0) : i.value; }); await run(() => post("/api/categories", v), "Catégorie enregistrée"); CACHE.categories = null; }
async function newCat() { const name = prompt("Nom de la catégorie"); if (!name) return; const account = prompt("Compte de charge (ex. 618100)", "618100"); await run(() => post("/api/categories", { name, account }), "Catégorie ajoutée"); CACHE.categories = null; route(); }
async function addAccount() { await run(() => post("/api/accounts", { number: $("#na").value, label: $("#nl").value }), "Compte ajouté"); CACHE.accounts = null; route(); }

// ------------------------------------------------------------------ assistant et recherche
function openAssistant() {
  openDrawer(`<h2>Assistant</h2><p class="muted small">Répond à partir de vos données réelles et explique ses calculs. Il ne modifie rien.</p>
    <div class="sugg">${["Combien ai-je dépensé ce mois-ci ?", "Combien ai-je injecté personnellement dans ma société ?", "Combien la société me doit-elle ?", "Quelle TVA dois-je déclarer ?", "Quelles factures sont manquantes ?", "Quel est mon résultat comptable actuel ?", "Mon compte courant d'associé est-il créditeur ou débiteur ?"].map((q) => `<button onclick="ask(this.textContent)">${esc(q)}</button>`).join("")}</div>
    <div class="chat" id="chat"></div><form id="askf" class="toolbar"><input name="q" placeholder="Votre question" autocomplete="off"><button class="primary">Envoyer</button></form>`);
  $("#askf").onsubmit = (e) => { e.preventDefault(); const q = e.target.q.value.trim(); if (q) { ask(q); e.target.q.value = ""; } };
}
async function ask(q) {
  const chat = $("#chat"); chat.insertAdjacentHTML("beforeend", `<div class="msg me">${esc(q)}</div><div class="msg bot muted" id="pending">…</div>`);
  try { const r = await post("/api/assistant", { question: q }); $("#pending").outerHTML = `<div class="msg bot">${esc(r.answer)}${r.mode === "local" ? `<div class="hint">Réponse calculée sans IA.</div>` : ""}</div>`; }
  catch (e) { $("#pending").outerHTML = `<div class="msg bot neg">${esc(e.message)}</div>`; }
}
function openSearch() {
  openModal(`<input id="sq" placeholder="Nom, date (2026-03), montant (120,00), fournisseur…" autofocus><div id="sr" style="margin-top:12px"></div>`);
  const input = $("#sq"); input.focus();
  let timer; input.oninput = () => { clearTimeout(timer); timer = setTimeout(async () => {
    if (input.value.length < 2) return; const r = await api(`/api/search?q=${encodeURIComponent(input.value)}`);
    const sec = (title, items, fn) => items.length ? `<h3>${title}</h3><ul class="rows">${items.map(fn).join("")}</ul>` : "";
    const row = (href, name, sub, amt, blank) => `<li>${UI.mono(name, UI.hue(name))}<a class="name" href="${href}" ${blank ? 'target="_blank"' : 'onclick="closeModal()"'}>${esc(name)}<small>${esc(sub)}</small></a><span class="num">${amt}</span></li>`;
    $("#sr").innerHTML = sec("Opérations", r.transactions, (t) => row(`#/banque?tx=${t.id}`, t.counterparty || t.label, d(t.date), eur(t.amount_cents))) +
      sec("Dépenses", r.depenses, (x) => row(`#/depenses?id=${x.id}`, x.supplier_name || x.label, `${d(x.date)} · ${x.label}`, eur(x.ttc_cents))) +
      sec("Factures", r.factures, (x) => row(`#/recettes?id=${x.id}`, x.client, x.number, eur(x.ttc_cents))) +
      sec("Pièces", r.pieces, (x) => row(`/api/documents/${x.id}/file`, x.original_name, "Justificatif", x.amount_cents ? eur(x.amount_cents) : "", true)) || `<p class="muted">Aucun résultat.</p>`;
  }, 200); };
}

themeIcon();
Socle.init({ cfg: AC, ic, toast, settings: "#/parametres?tab=appareils", count: () => BADGE, today, film: yearFilm }); Socle.awake(refreshView);
route();
// Synchronisation Qonto à l'ouverture si l'intervalle est écoulé (sans bloquer l'affichage).
api("/api/qonto/auto", { method: "POST", body: {}, quiet: true }).then((r) => { if (r && r.result && r.result.imported) { toast(`${r.result.imported} nouvelle(s) opération(s) Qonto.`); refreshView(); } }).catch(() => {});
