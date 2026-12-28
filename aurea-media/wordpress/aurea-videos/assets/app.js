/* Aurea Vidéos : interface. Les dernières données sont gardées sur l'appareil pour s'afficher tout de suite, puis actualisées. */
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const NB = "\u00a0", BASE = document.documentElement.dataset.base, { chip, chart, draw, legend, tipRow, donut } = UI;
const fmt = (n, d = 0) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: d }).format(n);
const short = (n) => n >= 1e6 ? fmt(n / 1e6, 1) + NB + "M" : n >= 1e4 ? fmt(n / 1e3, n < 1e5 ? 1 : 0) + NB + "k" : fmt(n);
const pl = (n, s, p) => `${fmt(n)}${NB}${n > 1 ? p || s + "s" : s}`;
const sec = (s) => s >= 3600 ? `${fmt(Math.floor(s / 3600))}${NB}h${NB}${String(Math.round(s % 3600 / 60)).padStart(2, "0")}` : s >= 60 ? `${Math.floor(s / 60)}${NB}min${NB}${String(Math.round(s % 60)).padStart(2, "0")}` : fmt(s, 1) + NB + "s";
const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* stockage plein ou bloqué */ } } };

const P = { home: "M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6", film: "M6 3h12v18H6zM10.5 9v6l4.5-3z", calendar: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4", chat: "M4 5h16v11H9l-5 4z", trend: "M3 17l6-6 4 4 8-9M15 6h6v6", fall: "M3 7l6 6 4-4 8 9M15 18h6v-6", target: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8z", flask: "M9 3h6M10 3v6L4.5 19a1.4 1.4 0 001.3 2h12.4a1.4 1.4 0 001.3-2L14 9V3M7.5 15h9", star: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z", sliders: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4", refresh: "M20 11a8 8 0 00-14.5-3.5L4 9M4 4v5h5M4 13a8 8 0 0014.5 3.5L20 15M20 20v-5h-5",
  sun: "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4", moon: "M20 14A8 8 0 1110 4a6.5 6.5 0 0010 10z", menu: "M4 7h16M4 12h16M4 17h16", external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6", left: "M15 5l-7 7 7 7", check: "M5 12l5 5 9-10", alert: "M12 3l10 18H2zM12 10v5M12 18v.5", reply: "M10 8V4l-7 7 7 7v-4c5 0 8 1.5 10 5 0-6-3-11-10-11z", face: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 9v1.5M15 9v1.5M12 9v4h-1M9 15.5c1.8 1.5 4.2 1.5 6 0", bell: "M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4", edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4", eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 100 6 3 3 0 000-6z", spark: "M12 3l2.2 6.3L20.5 12l-6.3 2.7L12 21l-2.2-6.3L3.5 12l6.3-2.7z", clock: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3.5 2", bulb: "M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z", copy: "M8 8h12v12H8zM16 8V4H4v12h4" };
const ic = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const NET = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube", google: "Fiche Google" }, NETS = Object.keys(NET), col = (n) => "--n-" + n;

// ------------------------------------------------------------ dates (les heures arrivent en temps universel)
const dt = (s) => new Date(s.replace(" ", "T") + "Z"), day = (d) => d.toLocaleDateString("sv-SE");
const fday = (d, o = { weekday: "long", day: "numeric", month: "long" }) => { const s = d.toLocaleDateString("fr-FR", o); return s[0].toUpperCase() + s.slice(1); };
const hour = (d) => d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", " h ");
const dm = (d) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
const ago = (s) => { const m = Math.max(0, Math.round((Date.now() - dt(s)) / 6e4)); return m < 2 ? "à l'instant" : m < 60 ? `il y a ${m}${NB}min` : m < 1440 ? `il y a ${Math.round(m / 60)}${NB}h` : m < 1440 * 7 ? `il y a ${Math.round(m / 1440)}${NB}j` : dm(dt(s)); };
const rel = (d) => { const n = Math.round((new Date(day(d) + "T12:00") - new Date(day(new Date()) + "T12:00")) / 864e5); return n === 0 ? "Aujourd'hui" : n === 1 ? "Demain" : n === -1 ? "Hier" : fday(d); };

// ------------------------------------------------------------ données
let D = null, X = {}, offline = false, busy = false;
class Auth extends Error {}
async function api(path, body, keepalive) {
  let r; try { r = await fetch(`${BASE}/api/${path}`, body === undefined ? { credentials: "same-origin", cache: "no-store" } : { method: "POST", credentials: "same-origin", keepalive: !!keepalive, headers: { "Content-Type": "application/json", "X-Aurea": "1" }, body: JSON.stringify(body) }); }
  catch (e) { throw Object.assign(new Error("Pas de connexion pour le moment."), { net: true }); }
  let j = null; const t = await r.text().catch(() => ""); try { j = JSON.parse(t); } catch (e) { /* une extension du site a pu ajouter une ligne après nos données */ try { j = JSON.parse(t.slice(0, t.lastIndexOf("<!--"))); } catch (x) { /* réponse vide ou illisible */ } }
  if (r.status === 401) throw new Auth("Connexion nécessaire.");
  if (!r.ok || !j || j.echec) throw Object.assign(new Error(j?.message || (r.ok ? "La réponse du site est illisible. Réessayez dans un instant." : `Le site répond avec une erreur (${r.status}).`)), { code: j?.code || 0, cut: !j && (r.ok || r.status > 501) });
  return j;
}
/** Regroupe les publications par vidéo et prépare les totaux. */
function build() {
  X = { v: {}, p: {} }; D.videos.forEach((v) => { X.v[v.id] = { ...v, posts: [], pub: [], views: 0, likes: 0, comments: 0, shares: 0, saves: 0 }; });
  D.posts.forEach((p) => { X.p[p.id] = p; const v = X.v[p.video_id]; if (!v) return; v.posts.push(p); if (p.status === "published") { v.pub.push(p); ["views", "likes", "comments", "shares", "saves"].forEach((k) => { v[k] += p[k]; }); } });
  const all = Object.values(X.v).filter((v) => v.posts.length); all.forEach((v) => { v.posts.sort((a, b) => NETS.indexOf(a.net) - NETS.indexOf(b.net)); v.at = (v.pub.length ? v.pub : v.posts).map((p) => p.at).sort()[0]; const t = ["instagram", "facebook", "tiktok", "youtube", "google"]; v.cap = [...v.posts].sort((a, b) => t.indexOf(a.net) - t.indexOf(b.net))[0].caption; });
  X.pub = all.filter((v) => v.pub.length && !v.hidden).sort((a, b) => b.at.localeCompare(a.at)); X.hidden = all.filter((v) => v.pub.length && v.hidden);
  X.next = all.filter((v) => v.posts.some((p) => p.status === "scheduled")).map((v) => ({ ...v, at: v.posts.filter((p) => p.status === "scheduled").map((p) => p.at).sort()[0] })).sort((a, b) => a.at.localeCompare(b.at));
  X.err = D.posts.filter((p) => p.status === "error" && Date.now() - dt(p.at) < 7 * 864e5); X.nets = NETS.filter((n) => D.posts.some((p) => p.net === n));
  X.todo = D.comments.filter((c) => c.state === "todo" && !c.mine);
}
function accept(d) { D = d; QUEUE.forEach((q) => q.apply()); build(); offline = false; badge(); store.set("av-data", JSON.stringify(d)); }
function badge() {
  const n = X.todo.length; $$("[data-todo]").forEach((e) => { e.textContent = n ? (n > 99 ? "99+" : n) : ""; });
  try { if (navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } catch (e) { /* non pris en charge */ }
  $("#apps").innerHTML = D.apps?.length ? `<div class="apps">${D.apps.map((a) => `<a href="${esc(a[0])}">${esc(a[1])}</a>`).join("")}<a href="#/" aria-current="true">Vidéos</a></div>` : ""; fresh();
}
function fresh() { $("#fresh").textContent = offline ? "Hors connexion" : D?.state.last ? "Chiffres lus " + ago(D.state.last) : ""; }
async function refresh() { try { accept(await api("data")); render(true); } catch (e) { if (e instanceof Auth) return lock(); if (e.net) { offline = true; fresh(); if (!D) blank(e.message); } else toast(e.message, true); } }
async function sync(quiet) {
  if (busy) return; busy = true; $$("[data-act=sync]").forEach((b) => b.classList.add("spin"));
  try { for (let i = 0; i < 4; i++) { const r = await api("sync", {}); if (r.state?.busy) await new Promise((ok) => setTimeout(ok, 4000)); await refresh(); if (!D || !D.posts.some((p) => p.status === "published" && !p.fresh)) break; } const bad = D && ["instagram", "facebook", "buffer", "youtube"].filter((k) => D.state[k]?.error).map((k) => NET[k] || "Buffer"); if (!quiet && D) toast(bad.length ? `Lecture impossible pour ${bad.join(" et ")}. Les autres chiffres sont à jour.` : "Chiffres à jour", bad.length > 0); } catch (e) { if (e instanceof Auth) lock(); else if (!quiet) toast(e.message, true); }
  busy = false; $$("[data-act=sync]").forEach((b) => b.classList.remove("spin"));
}

// ------------------------------------------------------------ messages et annulation
function toast(t, err) { const e = document.createElement("div"); e.className = "toast" + (err ? " err" : ""); e.innerHTML = ic(err ? "alert" : "check") + `<span>${esc(t)}</span>`; $("#toasts").append(e); setTimeout(() => e.remove(), err ? 7000 : 3000); return e; }
/** Chaque action s'affiche tout de suite et part six secondes plus tard : d'ici là, « Annuler » la retire sans rien envoyer. */
let QUEUE = [];
function later(text, { path, body, apply, done }) {
  const before = JSON.stringify(D), e = document.createElement("div"), q = { path, body, apply }; e.className = "toast"; e.innerHTML = `${ic("check")}<span>${esc(text)}</span><button class="undo">Annuler</button><i class="bar"></i>`; $("#toasts").append(e);
  apply(); QUEUE.push(q); build(); badge(); render(true);
  const out = () => { clearTimeout(q.t); e.remove(); QUEUE = QUEUE.filter((x) => x !== q); };
  q.send = async (quit) => { out(); if (quit) QUEUE.push(q); try { await api(path, body, quit); if (done) done(); await refresh(); } catch (x) { if (x instanceof Auth) return lock(); D = JSON.parse(before); build(); badge(); render(true); toast(`Rien n'a été envoyé. ${x.message}${path === "comments/reply" ? " Votre texte est gardé, touchez Répondre pour le retrouver." : ""}`, true); refresh(); } finally { QUEUE = QUEUE.filter((y) => y !== q); } };
  $(".undo", e).onclick = () => { out(); D = JSON.parse(before); QUEUE.forEach((x) => x.apply()); build(); badge(); render(true); toast("Annulé"); }; q.t = setTimeout(() => q.send(), 6000);
}
/** L'application passe en arrière-plan : les actions en attente partent sans attendre la fin du délai. */
const flush = () => { [...QUEUE].forEach((q) => { if (!q.gone) { q.gone = true; q.send(true); } }); };
document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); else if (D && $("#lock").hidden) refresh(); }); addEventListener("pagehide", flush);

let modalOff = null;
function openModal(html) { modalOff = document.activeElement; $("#modal-body").innerHTML = html; $("#modal").classList.add("open"); $("#modal-body [autofocus]")?.focus(); }
function closeModal() { $("#modal").classList.remove("open"); $("#modal-body").innerHTML = ""; if (modalOff?.isConnected) modalOff.focus(); }

// ------------------------------------------------------------ éléments communs
const net = (n, label, cls = "", href) => `<${href ? `a href="${esc(href)}" target="_blank" rel="noopener"` : "span"} class="net ${cls}" style="--c:var(${col(n)})">${esc(label || NET[n])}</${href ? "a" : "span"}>`;
const dots = (all, l = [...new Set(all)]) => `<span class="dots" aria-label="${esc(l.map((n) => NET[n]).join(", "))}">${l.map((n) => `<i style="--c:var(${col(n)})"></i>`).join("")}</span>`;
const thumb = (v, cls = "") => { const i = D.thumbs?.[v.id]; return i ? `<img class="thumb ${cls}" src="${esc(i)}" alt="" loading="lazy" decoding="async">` : `<div class="thumb ${cls}">${ic("film")}</div>`; };
const card = (l, v, s = "") => `<div class="card"><div class="label">${l}</div><div class="value">${v}</div><div class="sub">${s}</div></div>`;
const panel = (t, b, x = "") => `<div class="chart-panel"><div class="chart-head"><h2>${t}</h2>${x}</div>${b}</div>`;
const seg = (l, cur, href) => `<div class="seg">${l.map(([k, t]) => `<a class="btn sm" href="${href(k)}" ${k === cur ? 'aria-current="true"' : ""}>${esc(t)}</a>`).join("")}</div>`;
const empty = (i, b, t, x = "") => `<div class="panel empty">${ic(i)}<b>${b}</b><span>${t}</span>${x}</div>`;
const go = (id) => `#/video?id=${id}`, big = (n, u) => `${fmt(n)}<small>${u}</small>`;
const inter = (o) => o.likes + o.comments + o.shares + o.saves;
const pct = (a, b) => { const d = b ? (a - b) / b * 100 : 0; return `${d > 0 ? "▲ +" : d < 0 ? "▼ " : ""}${fmt(d)}${NB}%`; };
const alerts = () => { const s = D.state, l = [];
  if (!D.keys.meta || !D.keys.buffer) l.push(["warn", `${!D.keys.meta && !D.keys.buffer ? "Vos réseaux ne sont pas encore connectés." : D.keys.meta ? "Buffer n'est pas connecté : TikTok, YouTube et la fiche Google manquent." : "Meta n'est pas connecté : Instagram et Facebook manquent."}`, `<a class="btn sm" href="#/reglages">Connecter</a>`]);
  ["instagram", "facebook", "buffer", "youtube"].forEach((k) => { if (s[k]?.error) l.push(["bad", `${k === "buffer" ? "Buffer" : NET[k]} : ${s[k].error}`, `<a class="btn sm" href="#/reglages">Voir</a>`]); });
  X.err.forEach((p) => l.push(["bad", `${X.v[p.video_id].title} n'est pas partie sur ${NET[p.net]}. ${p.error}`, `<a class="btn sm" href="${go(p.video_id)}">Voir</a>`]));
  return l.map((a) => `<div class="alert ${a[0]}">${ic("alert")}<span class="grow">${esc(a[1])}</span>${a[2]}</div>`).join(""); };
const vrow = (v, extra = "") => `<li><a class="vrow" href="${go(v.id)}">${thumb(v)}<div><b>${esc(v.title)}</b><span class="small muted">${dm(dt(v.at))}</span>${dots(v.pub.map((p) => p.net))}</div><div class="r"><b>${fmt(v.views)}</b><span class="small muted">${extra || "vues"}</span></div></a></li>`;
function nextRow(v) {
  const d = dt(v.at), have = v.posts.map((p) => p.net), miss = X.nets.filter((n) => !have.includes(n) && n !== "instagram");
  return `<li><a class="vrow" href="${go(v.id)}">${thumb(v)}<div><b>${esc(v.title)}</b><span class="small muted">${rel(d)}, ${hour(d)}</span><div class="nets" style="margin-top:8px">${v.posts.map((p) => net(p.net, p.status === "published" ? NET[p.net] + " ✓" : "", p.status === "error" ? "err" : "")).join("")}${have.includes("instagram") ? "" : net("instagram", "Instagram à part", "off")}</div>${miss.length ? `<div class="small muted" style="margin-top:7px">Reste à programmer : ${miss.map((n) => NET[n]).join(", ")}</div>` : ""}</div></a></li>`;
}
function comment(c, where = true) {
  const p = X.p[c.post_id], v = p && X.v[p.video_id], thread = D.comments.filter((r) => r.mine && r.net === c.net && r.parent && (r.parent === c.ext || r.parent === c.parent) && r.at >= c.at).sort((a, b) => a.at.localeCompare(b.at));
  return `<article class="cm"><div class="h"><b>${esc(c.author)}</b>${net(c.net)}<span>${ago(c.at)}</span></div><p>${esc(c.body || "(sans texte)")}</p>${where && v ? `<a class="on" href="${go(v.id)}">Sous « ${esc(v.title)} »</a>` : ""}${thread.map((r) => `<div class="me"><span>Votre réponse, ${ago(r.at)}</span><br>${esc(r.body)}</div>`).join("")}
    <div class="bt">${c.state === "todo" ? `<button class="sm primary" data-act="reply" data-id="${c.id}">${ic("reply")}Répondre</button><button class="sm" data-act="state" data-id="${c.id}" data-to="done">Traité</button>` : `<button class="sm" data-act="reply" data-id="${c.id}">${ic("reply")}Répondre</button><button class="sm ghost" data-act="state" data-id="${c.id}" data-to="todo">À traiter</button>`}${c.url ? `<a class="btn sm ghost" href="${esc(c.url)}" target="_blank" rel="noopener">${ic("external")}Voir</a>` : ""}</div></article>`;
}
/** Vues par réseau : deux publications du même réseau (vidéos réunies) sont additionnées. */
const perNet = (v) => NETS.filter((n) => v.pub.some((p) => p.net === n)).map((n) => [n, v.pub.filter((p) => p.net === n).reduce((a, p) => a + p.views, 0)]);
const tipV = (v) => `<b>${esc(v.title)}</b>${perNet(v).map((p) => tipRow(col(p[0]), NET[p[0]], fmt(p[1]))).join("")}${tipRow("", "Total", fmt(v.views))}`;
const axis = (n) => short(n);
/** Vues gagnées chaque jour, calculées par le site à partir des relevés quotidiens. */
function daily(n) {
  const by = {}; (D.gains || []).forEach((r) => { (by[r.day] ||= {})[r.net] = r.views; });
  return Object.keys(by).sort().slice(-n).map((d) => ({ day: d, parts: NETS.filter((k) => by[d][k] !== undefined).map((k) => [k, by[d][k]]) }));
}

// ------------------------------------------------------------ vues
/** Accueil : la prochaine idée et le prochain jour libre, en une ligne. */
function homeIdea() {
  if (X.pub.length < 5) return ""; const M = mread(), f = free(M), k = ideas(M), j = k.keep.find((n) => { const x = MARCHE.find(n)?.key || MARCHE.norm(n); return !k.all.some((v) => MARCHE.job(v)?.key === x); }) || k.list[0]?.name; if (!j) return "";
  return `<a class="linkcard" href="#/marche?v=idees">${ic("bulb")}<div><b>Prochaine idée : ${esc(j)}</b><span class="small muted">${f.next ? `Jour libre : ${fday(f.next).toLowerCase()}, vers ${f.h} h` : "Voir toutes les idées"}</span></div></a>`;
}
/** Accueil : ce que l'analyse a de plus frais à dire. */
function homeAnalyse() {
  if (X.pub.length < 5) return ""; const A = xread(), hot = A.young.find((x) => x.hot), fresh = !A.few && A.top.find((r) => Date.now() - dt(r.v.at) < 14 * 864e5), l = !A.few && ANALYSE.lessons(A)[0];
  const c = (href, i, b, s, cls = "") => `<a class="linkcard ${cls}" href="${href}">${ic(i)}<div><b>${esc(b)}</b><span class="small muted">${esc(s)}</span></div></a>`;
  return hot ? c(go(hot.v.id), "trend", `${hot.v.title} décolle`, `${ANALYSE.fx(hot.x)} les vues de vos autres vidéos au même âge`, "hot") : fresh ? c(go(fresh.v.id), "star", `${fresh.v.title} perce`, `${ANALYSE.fx(fresh.x)} vos vues habituelles. Voir pourquoi`, "hot") : l ? c("#/marche", l[0] === "down" ? "fall" : "trend", l[1], l[2]) : "";
}
const V = {};
V.accueil = (q) => {
  if (!X.pub.length && !X.next.length) return ["Vue d'ensemble", alerts() + empty("film", "Vos vidéos apparaîtront ici", D.keys.meta || D.keys.buffer ? "La première lecture est en cours. Touchez Actualiser si rien ne vient." : "Connectez Meta et Buffer pour lire vos statistiques.", `<div class="toolbar">${D.keys.meta || D.keys.buffer ? `<button class="primary" data-act="sync">${ic("refresh")}Actualiser</button>` : `<a class="btn primary" href="#/reglages">Connecter mes réseaux</a>`}</div>`)];
  const pr = ["7", "30"].includes(q.p) ? q.p : "tout", lim = pr === "tout" ? 0 : Date.now() - pr * 864e5, L = X.pub.filter((v) => dt(v.at) >= lim), n = L.length, tot = L.reduce((a, v) => a + v.views, 0), it = L.reduce((a, v) => a + inter(v), 0);
  const last = L.slice(0, 14).reverse(), gain = daily(1)[0], g = gain?.day === day(new Date()) ? gain.parts.reduce((a, p) => a + p[1], 0) : 0, by = NETS.map((k) => ({ name: NET[k], color: col(k), v: L.reduce((a, v) => a + v.pub.filter((p) => p.net === k).reduce((b, p) => b + p.views, 0), 0) })), nx = X.next[0], best = [...L].sort((a, b) => b.views - a.views).slice(0, 5);
  return ["Vue d'ensemble", `${alerts()}<section class="hero-panel"><div class="hero-top"><div><div class="hero-label">${pr === "tout" ? "Vues, toutes vidéos" : `Vues des vidéos publiées depuis ${pr} jours`}</div><div class="hero-value" data-hv>${big(tot, "vues")}</div><div class="hero-sub" data-hs>${g ? `${chip(g, "▲ +" + fmt(g))}<span>aujourd'hui</span>` : ""}<span>${pl(n, "vidéo publiée", "vidéos publiées")}</span></div></div></div>
      ${last.length ? chart("c1", { lead: true, axis, wide: 58, label: "Vues des dernières vidéos, par réseau", stack: last.map((v) => ({ l: dm(dt(v.at)), href: go(v.id), parts: perNet(v).map((p) => [col(p[0]), p[1]]), tip: tipV(v) })), hero: last.map((v) => ({ v: big(v.views, "vues"), s: `<b>${esc(v.title)}</b><span>${dm(dt(v.at))}</span>` })) }) : `<p class="muted">Aucune vidéo publiée sur cette période.</p>`}
      <div class="hero-foot">${legend(X.nets.map((k) => [col(k), NET[k], "sq"]))}<span class="small muted">Touchez une barre pour ouvrir la vidéo</span></div></section>
    <div class="cards">${card("Vues par vidéo", n ? fmt(tot / n) : "0", "En moyenne, tous réseaux")}${card("Interactions", fmt(it), tot ? `${fmt(it / tot * 100, 1)}${NB}% des vues` : "J'aime, commentaires, partages, enregistrements")}${card("Commentaires à traiter", fmt(X.todo.length), X.todo.length ? `<a href="#/commentaires">Répondre</a>` : "Tout est traité")}${card("Prochaine vidéo", nx ? `<span style="font-size:.72em">${esc(nx.title)}</span>` : "Aucune", nx ? `${rel(dt(nx.at))}, ${hour(dt(nx.at))}` : "Rien de programmé")}</div>
    ${X.todo.length ? `<div class="when"><h2>À traiter</h2><a class="small" href="#/commentaires">Tous les commentaires</a></div><div class="clist">${X.todo.slice(0, 2).map((c) => comment(c)).join("")}</div>` : ""}
    ${X.next.length ? `<div class="when"><h2>À venir</h2><a class="small" href="#/avenir">${pl(X.next.length, "vidéo prévue", "vidéos prévues")}</a></div><ul class="vlist">${X.next.slice(0, 2).map(nextRow).join("")}</ul>` : ""}
    ${(() => { const h = homeAnalyse() + homeIdea(); return h ? `<div class="when"><h2>Analyse</h2><a class="small" href="#/marche">Tout voir</a></div>${h}` : ""; })()}
    ${n ? `<div class="split">${panel("D'où viennent les vues", donut(by, { label: "vues", fmt: short }))}${panel("Les plus vues", `<ul class="vlist">${best.map((v) => vrow(v)).join("")}</ul>`, `<a class="small" href="#/videos?tri=views">Toutes</a>`)}</div>` : ""}`,
  seg([["7", "7 j"], ["30", "30 j"], ["tout", "Tout"]], pr, (k) => `#/?p=${k}`)];
};
const SORT = { date: ["Plus récentes", (v) => v.at, (v) => "vues"], views: ["Plus vues", (v) => v.views, () => "vues"], inter: ["Plus d'interactions", inter, (v) => pl(inter(v), "interaction")], taux: ["Meilleur taux d'interaction", (v) => v.views ? inter(v) / v.views : 0, (v) => fmt(v.views ? inter(v) / v.views * 100 : 0, 1) + NB + "% d'interactions"], comments: ["Plus commentées", (v) => v.comments, (v) => pl(v.comments, "commentaire")], perf: ["Au dessus de d'habitude", (v) => xrow(v.id)?.s ?? -99, (v) => { const x = xrow(v.id); return x ? xchip(x) : "trop récente"; }] };
let SEARCH = "";
const vlist = (tri, all) => { const [, f, x] = SORT[tri], s = SEARCH.toLowerCase(), l = [...X.pub, ...(all ? X.hidden : [])].filter((v) => !s || (v.title + " " + v.cap).toLowerCase().includes(s)).sort((a, b) => f(b) > f(a) ? 1 : f(b) < f(a) ? -1 : 0); return l.length ? `<ul class="vlist">${l.map((v) => vrow(v, x(v))).join("")}</ul>` : empty("film", "Aucune vidéo", s ? "Aucun titre ne correspond à votre recherche." : "Les vidéos publiées apparaîtront ici."); };
V.videos = (q) => { const t = SORT[q.tri] ? q.tri : "date"; return ["Mes vidéos", `<div class="toolbar"><input id="find" type="search" placeholder="Chercher" aria-label="Chercher une vidéo" value="${esc(SEARCH)}" style="flex:1;min-width:170px"><select id="sort" style="width:auto" aria-label="Trier">${Object.entries(SORT).map(([k, s]) => `<option value="${k}" ${k === t ? "selected" : ""}>${s[0]}</option>`).join("")}</select></div><div id="vl" data-tri="${t}">${vlist(t, q.tout)}</div>${X.hidden.length && !q.tout ? `<p class="hint"><a href="#/videos?tri=${t}&tout=1">Voir aussi ${pl(X.hidden.length, "vidéo masquée", "vidéos masquées")}</a></p>` : ""}`]; };

let H = {};
V.video = (q) => {
  const id = q.id ? +q.id : X.p[+q.p]?.video_id, v = X.v[id]; if (!v || !v.posts.length) return ["Vidéo", empty("film", "Vidéo introuvable", "Elle a peut-être été réunie avec une autre.", `<a class="btn" href="#/videos">Mes vidéos</a>`)];
  const pub = v.pub, avg = {}, C = D.comments.filter((c) => !c.mine && X.p[c.post_id]?.video_id === id), h = H[id];
  NETS.forEach((n) => { const l = X.pub.filter((o) => o.id !== id).flatMap((o) => o.pub.filter((p) => p.net === n)); if (l.length > 2) avg[n] = l.reduce((a, p) => a + p.views, 0) / l.length; });
  const moy = X.pub.length > 3 ? X.pub.filter((o) => o.id !== id).reduce((a, o) => a + o.views, 0) / (X.pub.length - (v.hidden ? 0 : 1)) : 0;
  const it = inter(v), tw = pub.reduce((a, p) => a + (+p.extra.total || 0), 0), ret = pub.find((p) => p.extra.retention?.length > 3);
  if (pub.length && !h) { H[id] = { days: [] }; api("history?video=" + id).then((r) => { H[id] = r; if (r.days.length > 1 && location.hash.includes("video")) render(true); }).catch(() => { delete H[id]; }); }
  const ds = h ? [...new Set(h.days.map((d) => d.day))].sort() : [], evo = X.nets.filter((n) => h?.days.some((d) => d.net === n)).map((n) => ({ n, values: ds.map((d) => h.days.find((x) => x.day === d && x.net === n)?.views ?? null) }));
  const line = (t, x) => x === undefined || x === null ? "" : `<div><dt>${t}</dt><dd>${x}</dd></div>`, E = (p, k, f) => p.extra[k] === undefined || p.extra[k] === null ? undefined : f(p.extra[k]);
  const nc = (p) => `<div class="ncard"><div class="top">${net(p.net)}${p.url ? `<a class="btn sm ghost" href="${esc(p.url)}" target="_blank" rel="noopener">${ic("external")}Ouvrir</a>` : ""}</div>${p.status === "published" ? `<div class="v">${fmt(p.views)}<small>vues</small></div><div class="small">${avg[p.net] && p.fresh ? `${chip(p.views - avg[p.net], pct(p.views, avg[p.net]))} <span class="muted">par rapport à vos autres vidéos</span>` : `<span class="muted">${p.fresh ? "Publiée " + ago(p.at) : "Chiffres pas encore lus"}</span>`}</div>
      <dl>${p.net === "google" ? line("Clics", E(p, "clicks", fmt)) : `${line("J'aime", fmt(p.likes))}${line("Commentaires", fmt(p.comments))}${p.net === "youtube" ? "" : line("Partages", fmt(p.shares))}${p.net === "instagram" ? line("Enregistrés", fmt(p.saves)) : ""}${p.reach ? line("Personnes", fmt(p.reach)) : ""}${line("Durée vue", E(p, "avg", sec))}${line("Total regardé", E(p, "total", sec))}${line("Passée vite", E(p, "skip", (x) => fmt(x > 1 ? x : x * 100) + NB + "%"))}${line("Revues", E(p, "replays", fmt))}${line("Abonnés gagnés", E(p, "followers", fmt))}`}</dl>`
    : p.status === "error" ? `<p class="small" style="color:var(--bad)">Publication refusée. ${esc(p.error)}</p>` : `<div class="v" style="font-size:20px">${rel(dt(p.at))}, ${hour(dt(p.at))}</div><div class="small muted">Programmée</div>`}</div>`;
  const others = v.posts.map((p) => p.net), miss = X.nets.filter((n) => !others.includes(n));
  return ["Vidéo", `<section class="hero-panel"><div class="hero-top"><div class="vhead">${thumb(v, "xl")}<div><div class="hero-label">${esc(v.title)}</div><div class="hero-value" data-hv>${pub.length ? big(v.views, "vues") : `<span style="font-size:.6em">${rel(dt(v.at))}</span>`}</div><div class="hero-sub" data-hs>${pub.length ? `${moy ? chip(v.views - moy, pct(v.views, moy)) : ""}<span>${moy ? "par rapport à votre moyenne, " : ""}publiée ${ago(v.at)}</span>` : `<span>Prévue à ${hour(dt(v.at))}</span>`}</div></div></div></div>
      ${ds.length > 1 ? chart("v1", { lead: true, axis, label: "Vues cumulées, jour par jour", labels: ds.map((d) => dm(new Date(d + "T12:00"))), series: evo.map((e, i) => ({ color: col(e.n), area: evo.length === 1, values: e.values })), tips: ds.map((d, i) => `<b>${fday(new Date(d + "T12:00"), { day: "numeric", month: "long" })}</b>${evo.map((e) => e.values[i] === null ? "" : tipRow(col(e.n), NET[e.n], fmt(e.values[i]))).join("")}`) }) + `<div class="hero-foot">${legend(evo.map((e) => [col(e.n), NET[e.n], "sq"]))}<span class="small muted">Vues cumulées, un relevé par jour</span></div>` : ""}</section>
    ${pub.length ? `<div class="cards">${card("Interactions", fmt(it), v.views ? `${fmt(it / v.views * 100, 1)}${NB}% des vues` : "")}${card("J'aime", fmt(v.likes))}${card("Commentaires", fmt(v.comments), C.filter((c) => c.state === "todo").length ? "Dont certains à traiter" : "")}${card(tw ? "Temps regardé" : "Partages", tw ? sec(tw) : fmt(v.shares), tw ? "Cumulé, réseaux qui le donnent" : "")}</div>` : ""}
    ${pub.length && !v.hidden ? diag(id) : ""}
    <h2>Réseau par réseau</h2><div class="ncards">${v.posts.map(nc).join("")}</div>${miss.length ? `<p class="hint">${miss.map((n) => NET[n]).join(", ")} : aucune publication trouvée${miss.includes("instagram") && !pub.length ? ". Les vidéos Instagram à venir ne sont pas visibles à l'avance" : ""}.</p>` : ""}
    ${ret ? panel("Qui reste jusqu'au bout", chart("v2", { axis: (n) => fmt(n) + NB + "%", wide: 40, label: "Part des spectateurs encore présents", labels: ret.extra.retention.map((x, i) => ret.extra.length ? fmt(i / (ret.extra.retention.length - 1) * ret.extra.length) + " s" : ""), series: [{ color: col(ret.net), area: true, values: ret.extra.retention.map((x) => Math.min(100, x * 100)) }], tips: ret.extra.retention.map((x, i) => `<b>${ret.extra.length ? sec(i / (ret.extra.retention.length - 1) * ret.extra.length) : ""}</b>${tipRow(col(ret.net), "Encore là", fmt(Math.min(100, x * 100)) + NB + "%")}`) }), `<span class="small muted">Mesure ${NET[ret.net]}</span>`) : ""}
    ${pub.length ? `<h2>Commentaires</h2>${C.length ? `<div class="clist">${C.map((c) => comment(c, false)).join("")}</div>` : `<p class="muted">Aucun commentaire pour le moment.</p>`}` : ""}
    <h2>Texte publié</h2><div class="panel panel-pad"><div class="cap">${esc(v.cap)}</div></div>`,
  `<a class="btn sm" href="${pub.length ? "#/videos" : "#/avenir"}">${ic("left")}${pub.length ? "Mes vidéos" : "À venir"}</a><button class="sm" data-act="editv" data-id="${id}">${ic("edit")}Modifier</button>`];
};
V.avenir = () => {
  if (!X.next.length) return ["À venir", empty("calendar", "Rien de programmé", "Les publications programmées sur Facebook, TikTok, YouTube et votre fiche Google apparaîtront ici.")];
  const last = dt(X.next[X.next.length - 1].at), g = {}; X.next.forEach((v) => { const d = dt(v.at), m = new Date(d); m.setDate(d.getDate() - (d.getDay() + 6) % 7); (g[day(m)] ||= []).push(v); });
  const days = X.next.map((v) => day(dt(v.at))), hole = []; for (let d = new Date(dt(X.next[0].at)); day(d) < day(last); d.setDate(d.getDate() + 1)) if (!days.includes(day(d))) hole.push(new Date(d));
  return ["À venir", `<div class="cards">${card("Vidéos prévues", fmt(X.next.length), `Jusqu'au ${fday(last, { day: "numeric", month: "long" })}`)}${card("Prochaine", `<span style="font-size:.72em">${esc(X.next[0].title)}</span>`, `${rel(dt(X.next[0].at))}, ${hour(dt(X.next[0].at))}`)}${card("Jours sans vidéo", fmt(hole.length), hole.length ? hole.slice(0, 3).map(dm).join(", ") + (hole.length > 3 ? "…" : "") : "Une vidéo chaque jour")}</div>
    ${Object.entries(g).map(([k, l]) => `<div class="when"><h2>Semaine du ${new Date(k + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</h2><span class="small muted">${pl(l.length, "vidéo")}</span></div><ul class="vlist">${l.map(nextRow).join("")}</ul>`).join("")}
    <p class="hint">Les vidéos Instagram à venir sont publiées à part : elles n'apparaissent qu'une fois en ligne. Si une vidéo tarde sur Instagram alors qu'elle est en ligne ailleurs, vous êtes prévenu.</p>`];
};
V.commentaires = (q) => {
  const t = ["traites", "tous"].includes(q.v) ? q.v : "todo", l = D.comments.filter((c) => !c.mine && (t === "tous" || (t === "todo") === (c.state === "todo")) && (!q.r || c.net === q.r)), nets = NETS.filter((n) => D.comments.some((c) => !c.mine && c.net === n));
  return ["Commentaires", `${alerts()}<div class="toolbar">${seg([["todo", `À traiter${X.todo.length ? ` (${X.todo.length})` : ""}`], ["traites", "Traités"], ["tous", "Tous"]], t, (k) => `#/commentaires?v=${k}${q.r ? "&r=" + q.r : ""}`)}<span class="spacer"></span>${nets.length > 1 ? `<select id="cnet" data-v="${t}" style="width:auto" aria-label="Réseau"><option value="">Tous les réseaux</option>${nets.map((n) => `<option value="${n}" ${q.r === n ? "selected" : ""}>${NET[n]}</option>`).join("")}</select>` : ""}${t === "todo" && l.length > 1 ? `<button data-act="alldone" data-ids="${l.map((c) => c.id)}">Tout marquer traité</button>` : ""}</div>
    ${l.length ? `<div class="clist">${l.slice(0, 200).map((c) => comment(c)).join("")}</div>` : empty("chat", t === "todo" ? "Tout est traité" : "Aucun commentaire", t === "todo" ? "Les nouveaux commentaires de tous vos réseaux arriveront ici." : "Rien à afficher pour ce choix.")}`];
};
V.evolution = (q) => {
  const n = ["7", "90"].includes(q.p) ? +q.p : 30, l = daily(n), tot = l.reduce((a, d) => a + d.parts.reduce((b, p) => b + p[1], 0), 0), sum = (d) => d.parts.reduce((a, p) => a + p[1], 0), best = [...l].sort((a, b) => sum(b) - sum(a))[0], D2 = (s) => new Date(s + "T12:00");
  return ["Évolution", `${l.length ? `<section class="hero-panel"><div class="hero-top"><div><div class="hero-label">Vues gagnées sur ${pl(l.length, "jour")}</div><div class="hero-value" data-hv>${big(tot, "vues")}</div><div class="hero-sub" data-hs><span>${fmt(tot / l.length)} par jour en moyenne</span></div></div></div>${chart("e1", { lead: true, axis, wide: 54, label: "Vues gagnées chaque jour", stack: l.map((d) => ({ l: dm(D2(d.day)), parts: d.parts.map((p) => [col(p[0]), p[1]]), tip: `<b>${fday(D2(d.day))}</b>${d.parts.map((p) => tipRow(col(p[0]), NET[p[0]], "+" + fmt(p[1]))).join("")}` })), hero: l.map((d) => ({ v: big(sum(d), "vues"), s: `<b>${fday(D2(d.day))}</b>` })) })}<div class="hero-foot">${legend(X.nets.map((k) => [col(k), NET[k], "sq"]))}</div></section><div class="cards">${card("Meilleure journée", "+" + fmt(sum(best)), fday(D2(best.day)))}${card("Vues par jour", fmt(tot / l.length), "En moyenne")}</div>` : empty("trend", "La courbe démarre demain", "L'application relève vos chiffres chaque jour. Il faut deux relevés pour mesurer une progression.")}
    ${X.pub.length ? `<a class="linkcard" href="#/marche?v=horaires">${ic("spark")}<div><b>Quel jour et à quelle heure publier ?</b><span class="small muted">Le classement est dans Analyse.</span></div></a>` : ""}`,
  seg([["7", "7 j"], ["30", "30 j"], ["90", "90 j"]], String(n), (k) => `#/evolution?p=${k}`)];
};
// ------------------------------------------------------------ analyse automatique
const xread = (r = "") => (X.a ||= {})[r] ||= ANALYSE.run(X.pub, { net: r, now: Date.now(), date: dt });
const xrow = (id) => { const A = xread(); return A.few ? null : (A.map ||= new Map(A.rows.map((x) => [x.v.id, x]))).get(id); };
/** « × 3,2 » au delà du double, sinon un pourcentage. */
const xtxt = (x) => x >= 1.95 ? `×${NB}${fmt(x, x < 10 ? 1 : 0)}` : sign((x - 1) * 100), xchip = (r) => `<span class="chip ${["perce", "explose"].includes(r.level) ? "gold" : r.s > .05 ? "up" : r.s < -.05 ? "down" : ""}">${xtxt(r.x)}</span>`;
const point = (l, i) => `<li class="${l.cls || ""}">${ic(i)}<div><b>${esc(l.t)}</b>${l.d ? `<span class="small muted">${esc(l.d)}</span>` : ""}</div>${l.x || ""}</li>`;
const say2 = (x) => `<div class="say"><span>${esc(x)}</span><button class="icon-btn" data-act="copy" data-t="${esc(x)}" aria-label="Copier l'accroche">${ic("copy")}</button></div>`;
/** Diagnostic sur la page d'une vidéo : pourquoi elle a marché ou non, et quoi faire ensuite. */
function diag(id) {
  const A = xread(), y = A.young.find((x) => x.v.id === id); if (y) return `<h2>Diagnostic</h2><div class="panel panel-pad diag"><div class="dg-h"><span class="badge ${y.hot ? "b-gold" : "b-info"}">${y.hot ? "Décolle" : "Démarrage"}</span><b>${y.x >= 1.95 ? `${fmt(y.x, 1)} fois` : sign((y.x - 1) * 100) + " de"} ${y.x >= 1.95 ? "les vues de" : "vues par rapport à"} vos autres vidéos au même âge</b></div><p class="muted small">${y.l.map((x) => `${NET[x.net]} : ${fmt(x.views)} contre ${fmt(x.ref)}`).join(", ")}. Le diagnostic complet arrive trois jours après la publication.</p></div>`;
  const r = xrow(id); if (!r) return ""; const d = ANALYSE.diagnose(r, A), top = ["perce", "explose"].includes(r.level);
  return `<h2>Diagnostic</h2><div class="panel panel-pad diag"><div class="dg-h"><span class="badge ${{ gold: "b-gold", ok: "b-ok", warn: "b-warn", bad: "b-bad" }[d.tone] || "plain"}">${d.label}</span><b>${r.x >= 1.95 ? `${fmt(r.x, 1)} fois vos vues habituelles` : `${sign((r.x - 1) * 100)} de vues par rapport à d'habitude`}</b><span class="muted small">${d.rank === 1 ? "Votre meilleure vidéo" : `${d.rank}e sur ${d.n} vidéos`}</span></div>
    ${d.plus.length || d.minus.length ? `<div class="dg-2">${d.plus.length ? `<div><h3>Ce qui a aidé</h3><ul class="points ok">${d.plus.map((x) => point(x, "trend")).join("")}</ul></div>` : ""}${d.minus.length ? `<div><h3>Ce qui a freiné</h3><ul class="points bad">${d.minus.map((x) => point(x, "fall")).join("")}</ul></div>` : ""}</div>` : `<p class="muted">Aucune mesure ne sort de l'ordinaire.</p>`}
    <h3>${top ? "Pour en profiter" : "Pour la prochaine"}</h3><ol class="next">${d.next.map((x) => `<li>${esc(x.t)}${x.hook ? say2(x.hook) : ""}</li>`).join("")}</ol>
    ${d.measures.length ? `<details class="more"><summary>Toutes les mesures, comparées à d'habitude</summary><dl class="mes">${d.measures.map((m) => `<div><dt>${esc(m.t)}<small>${NET[m.net]}</small></dt><dd><b>${esc(m.v)}</b><small>${esc(m.ref)} d'habitude</small></dd></div>`).join("")}</dl></details>` : ""}
    <p class="hint">Ces raisons sont probables, pas certaines : elles viennent de la comparaison avec vos propres vidéos.</p></div>`;
}
/** Prochaine vidéo conseillée : le sujet, la phrase et le moment qui ont le plus de chances. */
function recipe(A) {
  const M = mread(), I = ideas(M), f = free(M), j = I.list[0]; if (!j) return ""; const b = A.best.find((x) => x.open && x.s > 0 && x.score > .05), text = b ? MARCHE.fill(b.label, j.name) : hooks(M)[0] ? MARCHE.fill(hooks(M)[0].label, j.name) : "", when = f.best || f.next, good = A.good.filter((x) => ["phrase", "texte", "durée", "rythme"].includes(x.kind)).slice(0, 2), kept = I.keep.length;
  return `<div class="panel panel-pad recipe"><div class="chart-head"><h2>Votre prochaine vidéo</h2><a class="small" href="#/marche?v=idees">${kept ? `Mes ${pl(kept, "idée gardée", "idées gardées")}` : "D'autres idées"}</a></div>
    <dl><div><dt>Sujet</dt><dd><b>${esc(j.name)}</b><span class="small muted">${esc(j.why[0]?.[1] || j.fam)}</span></dd></div>${text ? `<div><dt>Accroche</dt><dd>${say2(text)}<span class="small muted">${b ? `${b.n > 1 ? `Utilisée ${b.n} fois` : "Utilisée une fois"}, ${b.x >= 1.95 ? `${fmt(b.x, 1)} fois vos vues habituelles` : `${sign(b.up)} de vues`}` : "Votre accroche habituelle"}</span></dd></div>` : ""}${when ? `<div><dt>Quand</dt><dd><b>${fday(when)}, vers ${f.h} h</b><span class="small muted">${f.best ? "Votre meilleur jour encore libre" : "Prochain jour libre"}${f.hour ? ", à votre meilleure heure" : ""}</span></dd></div>` : ""}${good.length ? `<div><dt>Et aussi</dt><dd>${good.map((x) => `<span>${esc(x.text)}</span>`).join("")}</dd></div>` : ""}</dl>
    <div class="bt"><button class="sm primary" data-act="idea" data-n="${esc(j.name)}" data-to="keep">Garder cette idée</button><button class="sm ghost" data-act="idea" data-n="${esc(j.name)}" data-to="drop">Une autre</button></div></div>`;
}
function synthese(A, r) {
  const L = A.rows.slice(innerWidth < 700 ? -22 : -45), T = A.top, isTop = (x) => T.includes(x), hot = A.young.filter((x) => x.hot), le = ANALYSE.lessons(A), tr = A.trend, eff = (l) => `<ul class="points">${l.map((x) => point({ t: x.text, d: `${pl(x.n, "vidéo")}, ${x.level === "net" ? "écart net" : "à confirmer"}`, x: chip(x.up, sign(x.up)) }, x.up > 0 ? "trend" : "fall")).join("")}</ul>`;
  const v = (x, s) => `<li><a class="vrow" href="${go(x.v.id)}">${thumb(x.v)}<div><b>${esc(x.v.title)}</b><span class="small muted">${s}</span></div><div class="r">${xchip(x)}<span class="small muted">${short(x.views)} vues</span></div></a></li>`, why = (x) => { const d = ANALYSE.diagnose(x, A).plus[0]; return d ? esc(d.t) : dm(dt(x.v.at)); };
  const sure = A.links.filter((x) => x.rho > 0), W = { skip: "Retenir dans les premières secondes", avg: "Être regardée longtemps", like: "Recevoir des j'aime", comment: "Faire réagir en commentaire", share: "Être partagée", save: "Être enregistrée" };
  return `<section class="hero-panel"><div class="hero-top"><div><div class="hero-label">${T.length ? "Vidéos qui percent" : "Votre meilleure vidéo"}</div><div class="hero-value" data-hv>${T.length ? big(T.length, `sur ${A.n}`) : `${xtxt(A.order[0].x)}`}</div><div class="hero-sub" data-hs>${T.length ? `<span>Au moins deux fois vos vues habituelles. Elles font ${fmt(A.share * 100)}${NB}% de vos vues.</span>` : `<span>${esc(A.order[0].v.title)}. Aucune ne double encore vos vues habituelles.</span>`}</div></div></div>
      ${chart("a1", { lead: true, axis: (n) => (n > 0 ? "+" : "") + fmt(n) + NB + "%", wide: 58, label: "Chaque vidéo comparée à vos vues habituelles", stack: L.map((x) => ({ l: dm(dt(x.v.at)), href: go(x.v.id), parts: [[isTop(x) ? "--gold" : "--neutral", (x.x - 1) * 100]], tip: `<b>${esc(x.v.title)}</b>${tipRow(isTop(x) ? "--gold" : "--neutral", "Par rapport à d'habitude", xtxt(x.x))}${tipRow("", "Vues", fmt(x.views))}` })), hero: L.map((x) => ({ v: xtxt(x.x), s: `<b>${esc(x.v.title)}</b><span>${fmt(x.views)} vues, ${dm(dt(x.v.at))}</span>` })) })}
      <div class="hero-foot">${legend([["--gold", "Perce", "sq"], ["--neutral", "Les autres", "sq"]])}<span class="small muted">Zéro correspond à vos vues habituelles</span></div></section>
    ${hot.map((x) => `<a class="linkcard hot" href="${go(x.v.id)}">${ic("trend")}<div><b>${esc(x.v.title)} décolle en ce moment</b><span class="small muted">${ANALYSE.fx(x.x)} les vues de vos autres vidéos au même âge. Répondez vite aux commentaires.</span></div></a>`).join("")}
    ${le.length ? `<h2>À retenir</h2><ul class="lessons">${le.map((x) => `<li class="${x[0]}">${ic({ up: "trend", down: "fall", link: "target" }[x[0]])}<b>${esc(x[1])}</b><span class="small muted">${esc(x[2])}</span></li>`).join("")}</ul>` : `<p class="says" style="margin-top:20px">${ic("clock")}<span>Aucun choix ne se détache encore nettement. L'analyse se précise à chaque vidéo publiée.</span></p>`}
    ${r ? "" : recipe(A)}
    ${T.length ? `<div class="when"><h2>Vos vidéos qui percent</h2><a class="small" href="#/videos?tri=perf">Tout le classement</a></div><ul class="vlist">${T.slice(0, 5).map((x) => v(x, why(x))).join("")}</ul>` : ""}
    ${A.solo.length ? `<div class="when"><h2>Percée sur un seul réseau</h2></div><ul class="vlist">${A.solo.slice(0, 3).map((x) => v(x, `${fmt(x.nets[0].x, 1)} fois d'habitude sur ${NET[x.nets[0].net]}. À republier ailleurs`)).join("")}</ul>` : ""}
    ${A.common.length ? panel("Ce que vos percées ont en commun", `<div class="commons">${A.common.map((x) => `<div><b>${esc(x.text)}</b><span class="small muted">${x.a} sur ${x.n} percées, contre ${fmt(x.base * 100)}${NB}% des autres</span><div class="duo" aria-hidden="true"><i style="width:${x.share * 100}%"></i><i style="width:${Math.max(1, x.base * 100)}%"></i></div></div>`).join("")}</div>`, legend([["--gold", "Percées", "sq"], ["--neutral", "Autres", "sq"]])) : ""}
    ${A.good.length || A.bad.length ? `<div class="${A.good.length && A.bad.length ? "split" : ""}">${A.good.length ? panel("Ce qui fait monter vos vues", eff(A.good)) : ""}${A.bad.length ? panel("Ce qui les fait baisser", eff(A.bad)) : ""}</div>` : ""}
    ${A.best.length > 1 ? panel("Vos meilleures accroches", `<ol class="hooks">${A.best.slice(0, 5).map((x) => `<li><div><b>${esc(x.label)}</b><span class="small muted">${pl(x.n, "vidéo")}${x.n < 3 ? ", à confirmer" : ""}${x.skip !== null ? `, ${fmt(x.skip)}${NB}% passent vite` : ""}</span></div>${chip(x.up, xtxt(x.x))}<button class="icon-btn" data-act="copy" data-t="${esc(x.label)}" aria-label="Copier l'accroche">${ic("copy")}</button></li>`).join("")}</ol>`, `<a class="small" href="#/marche?v=accroches${r ? "&r=" + r : ""}">Le détail</a>`) : ""}
    <div class="${sure.length && tr ? "split" : ""}">${sure.length ? panel("Ce qui accompagne vos succès", `<div class="rank marche">${sure.map((x) => `<div class="row"><span class="name">${W[x.key]}</span><span class="num small muted">${x.sure && x.rho > .5 ? "Lien fort" : x.sure ? "Lien réel" : "Lien faible"}</span><div class="track"><div style="width:${Math.max(3, x.rho * 100)}%"></div></div></div>`).join("")}</div><p class="hint">Plus la barre est longue, plus cette mesure monte en même temps que vos vues.</p>`) : ""}
      ${tr ? panel("Votre progression", `<p class="says ${tr.up > 15 ? "sure" : ""}">${ic(Math.abs(tr.up) < 8 ? "clock" : tr.up < 0 ? "fall" : "trend")}<span>${Math.abs(tr.up) < 8 ? "Vos vues par vidéo sont stables." : `Vos dernières vidéos font <b>${sign(tr.up)}</b> de vues par rapport aux précédentes.`}</span></p><ul class="points">${tr.nets.map((x) => `<li>${net(x.net)}<div><span class="small muted">${fmt(x.was)} vues par vidéo, puis ${fmt(x.now)}</span></div>${upChip(x.up)}</li>`).join("")}</ul><p class="hint">Vos ${tr.n} dernières vidéos sur chaque réseau, comparées aux ${tr.n} d'avant.</p>`) : ""}</div>
    ${A.tests.length ? panel("À tester pour en savoir plus", `<ul class="points">${A.tests.map((x) => point({ t: x.text, d: `${x.why}. ${x.todo}` }, "flask")).join("")}</ul>`) : ""}
    ${A.flop.length ? `<details class="more flop"><summary>${pl(A.flop.length, "vidéo bien en dessous", "vidéos bien en dessous")} de d'habitude</summary><ul class="vlist">${A.flop.slice(0, 5).map((x) => { const d = ANALYSE.diagnose(x, A).minus[0]; return v(x, d ? esc(d.t) : dm(dt(x.v.at))); }).join("")}</ul></details>` : ""}${HOW}`;
}
// ------------------------------------------------------------ ce qui marche
const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"], wd = (d) => (d.getDay() + 6) % 7;
const sign = (n) => (n >= .5 ? "+" : "") + fmt(n) + NB + "%", upChip = (n) => chip(Math.abs(n) < 5.5 ? 0 : n, sign(n));
const mread = (r = "") => (X.m ||= {})[r] ||= MARCHE.read(X.pub, { net: r, now: Date.now(), date: dt });
/** Heure la plus proche, en heures pleines : 17 h 45 et 18 h 10 vont ensemble. */
const hr = (d) => Math.round(d.getHours() + d.getMinutes() / 60) % 24;
const slots = (M) => ({ days: MARCHE.group(M.posts, (x) => wd(dt(x.p.at)), (k) => JOURS[k]), hours: MARCHE.group(M.posts, (x) => hr(dt(x.p.at)), (k) => `Vers ${k} h`) });
/** Prochains jours sans vidéo prévue, le jour et l'heure qui marchent le mieux d'abord s'ils se détachent. */
function free(M) {
  const s = slots(M), vd = MARCHE.verdict(s.days), vh = MARCHE.verdict(s.hours), firm = (v) => ["net", "tendance"].includes(v.level), usual = [...s.hours].sort((a, b) => b.n - a.n)[0], h = (firm(vh) ? vh.best : usual)?.key ?? 18, busy = new Set(X.next.map((v) => day(dt(v.at)))), l = [];
  X.pub.slice(0, 5).forEach((v) => busy.add(day(dt(v.at))));
  for (let i = 0; i < 45 && l.length < 14; i++) { const d = new Date(); d.setDate(d.getDate() + i); d.setHours(h, 0, 0, 0); if (d > new Date() && !busy.has(day(d))) l.push(d); }
  const best = firm(vd) ? l.find((d) => wd(d) === vd.best.key) : null; return { next: l[0], best: best && +best !== +l[0] ? best : null, day: firm(vd) ? vd.best : null, hour: firm(vh) ? vh.best : null, h };
}
const rankRow = (g, mx, sub, x = "") => `<div class="row"><span class="name ${x}">${esc(g.label)}</span><span class="num">${upChip(g.up)}</span><span class="small muted sub">${sub}</span><div class="track"><div style="width:${Math.max(2, Math.exp(g.s) / mx * 100)}%"></div></div></div>`;
const nv = (g) => pl(g.n, "vidéo") + (g.sure ? "" : ", à confirmer");
const rank = (l, sub = nv, x) => { const mx = Math.max(1, ...l.map((g) => Math.exp(g.s))); return `<div class="rank marche">${l.map((g) => rankRow(g, mx, sub(g), x)).join("")}</div>`; };
/** Phrase de conclusion, qui dit franchement quand l'écart peut être du hasard. */
const says = (v, one, what) => v.level === "net" ? `<b>${esc(one(v.best))}</b> se détache nettement : ${sign(v.best.up)} de vues par rapport à d'habitude.` : v.level === "tendance" ? `<b>${esc(one(v.best))}</b> semble devant, ${sign(v.best.up)}, mais l'écart est encore fragile.` : v.level === "proche" ? `Pas de différence nette entre ${what} pour le moment. Inutile de vous forcer.` : `Pas encore assez de vidéos pour comparer ${what}. Il en faut au moins trois de chaque côté.`;
const verdict = (v, one, what) => `<p class="says ${v.level === "net" ? "sure" : ""}">${ic(v.level === "net" ? "check" : v.level === "tendance" ? "trend" : "clock")}<span>${says(v, one, what)}</span></p>`;
const HOW = `<p class="hint">Chaque vidéo est comparée à vos autres vidéos du même réseau publiées à la même période. +100${NB}% veut dire deux fois plus de vues que d'habitude. Les vidéos de moins de trois jours attendent d'avoir fait leurs vues.</p>`;
const MT = [["synthese", "Synthèse"], ["metiers", "Métiers"], ["accroches", "Accroches"], ["horaires", "Horaires"], ["idees", "Idées"]];
/** Meilleurs modèles d'accroche à remplir avec un métier : les plus sûrs d'abord, sinon le plus utilisé. */
const hooks = (M) => { const g = MARCHE.group(M.rows, (r) => r.hook?.open ? r.hook.key : null, (k, l) => [...l].sort((a, b) => b.v.at.localeCompare(a.v.at))[0].hook.text); return g.filter((x) => x.sure && x.s > -.05).concat(g.filter((x) => !x.sure && x.s > 0).sort((a, b) => b.s - a.s)).slice(0, 3); };
function ideas(M) {
  const all = Object.values(X.v).filter((v) => v.posts.length), o = { all, comments: D.comments, drop: D.ideas?.drop || [], date: dt }, k = D.ideas?.keep || [];
  return { list: MARCHE.ideas({ ...o, rows: M.rows, keep: k, month: new Date().getMonth() + 1 }), again: MARCHE.again(M.rows, all, { ...o, drop: [...o.drop, ...k] }), keep: k, all };
}
let MORE = 6, ALLMET = false;
const INSP = `<a class="linkcard" href="#/inspiration">${ic("eye")}<div><b>Se comparer à un compte qui vous inspire</b><span class="small muted">Accroche, visuels, trame et phrase de fin, face à vos vidéos</span></div></a>`;
V.marche = (q) => {
  const t = MT.some((x) => x[0] === q.v) ? q.v : "synthese", nets = X.nets.filter((n) => n !== "google"), r = nets.includes(q.r) ? q.r : "", M = mread(t === "idees" ? "" : r), few = M.rows.length < 5;
  const bar = `<div class="toolbar">${seg(MT, t, (k) => `#/marche?v=${k}${r ? "&r=" + r : ""}`)}${t !== "idees" && nets.length > 1 ? `<span class="spacer"></span><select id="mnet" data-v="${t}" style="width:auto" aria-label="Réseau"><option value="">Tous les réseaux</option>${nets.map((n) => `<option value="${n}" ${r === n ? "selected" : ""}>${NET[n]}</option>`).join("")}</select>` : ""}</div>`;
  if (few && t !== "idees") return ["Analyse", bar + empty("spark", "Encore un peu de patience", `Il faut au moins cinq vidéos de plus de trois jours${r ? " sur " + NET[r] : ""} pour comparer. ${M.rows.length || M.young ? `Vous en avez ${fmt(M.rows.length)}${M.young ? `, et ${pl(M.young, "vidéo récente", "vidéos récentes")} en attente` : ""}.` : ""}`)];
  return ["Analyse", bar + MV[t](M, r) + (["synthese", "accroches", "idees"].includes(t) ? INSP : "")];
};
const MV = {
  synthese: (M, r) => synthese(xread(r), r),
  metiers: (M) => {
    const j = M.rows.filter((x) => x.job), fam = MARCHE.group(j, (x) => x.job.fam === "Autres métiers" ? null : x.job.fam), jobs = MARCHE.group(j, (x) => x.job.key, (k, l) => l[0].job.name).sort((a, b) => b.s - a.s), ask = MARCHE.asked(D.comments), n = jobs.length, cut = n > 12 && !ALLMET;
    if (!j.length) return empty("film", "Aucun métier reconnu", "L'application lit le métier dans « Si j'étais... » ou dans le nom de la vidéo. Vous pouvez renommer une vidéo depuis sa page.");
    const li = (g) => { const v = [...g.list].sort((a, b) => b.v.at.localeCompare(a.v.at))[0].v, w = g.list.reduce((a, x) => a + x.views, 0), c = ask[g.key]; return `<li><a class="vrow" href="${go(v.id)}">${thumb(v)}<div><b>${esc(g.label)}</b><span class="small muted">${fmt(w)}${NB}vues${g.n > 1 ? `, ${g.n}${NB}vidéos` : ""}${c ? `, cité par ${pl(c, "personne")}` : ""}</span></div><div class="r">${upChip(g.up)}</div></a></li>`; };
    return `${panel("Les familles de métiers", verdict(MARCHE.verdict(fam), (g) => g.label, "les familles de métiers") + rank(fam))}
      <div class="when"><h2>Métier par métier</h2><span class="small muted">${pl(n, "métier")}</span></div><ul class="vlist">${(cut ? [...jobs.slice(0, 7), ...jobs.slice(-3)] : jobs).map((g, i) => (cut && i === 7 ? `<li class="gap"><button class="sm ghost" data-act="allmet">Voir les ${n - 10} autres métiers</button></li>` : "") + li(g)).join("")}</ul>${HOW}`;
  },
  accroches: (M) => {
    const g = MARCHE.group(M.rows, (x) => x.hook?.key, (k, l) => [...l].sort((a, b) => b.v.at.localeCompare(a.v.at))[0].hook.text), rep = g.filter((x) => x.n > 1), solo = g.filter((x) => x.n === 1).sort((a, b) => b.s - a.s), tr = MARCHE.traits(M.rows), sub = (x) => [nv(x), x.skip !== null ? `${fmt(x.skip)}${NB}% passent vite` : "", x.avg !== null ? `${sec(x.avg)} regardées` : ""].filter(Boolean).join(", ");
    const sk = M.rows.filter((x) => x.skip !== null), top = [...sk].sort((a, b) => a.skip - b.skip).slice(0, 3);
    if (!g.length) return empty("chat", "Aucun texte à comparer", "L'application lit la première phrase du texte de vos vidéos.");
    return `${panel("Vos phrases d'accroche", `${rep.length ? verdict(MARCHE.verdict(g), () => "Votre première accroche", "vos accroches") : `<p class="says">${ic("clock")}<span>Chaque vidéo a sa propre phrase. Réutilisez une même accroche sur trois métiers pour savoir si elle marche.</span></p>`}${rep.length === 1 && !solo.length ? `<p class="says">${ic("bulb")}<span>Toutes vos vidéos commencent par la même phrase. Essayez en une deuxième sur trois métiers pour comparer.</span></p>` : ""}${rank([...rep, ...solo].slice(0, 8), sub, "wrap")}`)}
      ${tr.length ? panel("Ce que contient la phrase", `<div class="traits">${tr.map((x) => `<div><b>${x.label}</b><span class="small muted">${pl(x.n, "vidéo")} avec${x.level === "net" ? ", écart net" : x.level === "tendance" ? ", à confirmer" : ", trop proche pour trancher"}</span>${chip(x.level === "proche" ? 0 : x.diff, sign(x.diff))}</div>`).join("")}</div>`) : ""}
      ${top.length === 3 ? `<div class="when"><h2>Celles qui retiennent le mieux</h2></div><ul class="vlist">${top.map((x) => `<li><a class="vrow" href="${go(x.v.id)}">${thumb(x.v)}<div><b>${esc(x.v.title)}</b><span class="small muted">Dans les premières secondes sur Instagram</span></div><div class="r"><b>${fmt(x.skip)}${NB}%</b><span class="small muted">passent vite</span></div></a></li>`).join("")}</ul>` : ""}
      <p class="hint">L'application lit la première phrase du texte publié. Elle n'entend pas ce que vous dites à l'image.</p>${HOW}`;
  },
  horaires: (M) => {
    const s = slots(M), days = JOURS.map((w, i) => s.days.find((g) => g.key === i) || { label: w, n: 0 }), mx = Math.max(1, ...s.days.map((g) => Math.exp(g.s))), vh = MARCHE.verdict(s.hours), one = s.hours.length === 1;
    const row = (g) => g.n ? rankRow(g, mx, nv(g)) : `<div class="row none"><span class="name">${g.label}</span><span class="num small muted">Jamais essayé</span></div>`;
    return `<div class="split">${panel("Le jour", verdict(MARCHE.verdict(s.days), (g) => g.label, "les jours") + `<div class="rank marche">${days.map(row).join("")}</div>`)}
      ${panel("L'heure", (one ? `<p class="says">${ic("bulb")}<span>Vous publiez toujours ${esc(s.hours[0].label.toLowerCase())}. Essayez une autre heure sur trois vidéos, par exemple vers ${s.hours[0].key >= 15 ? "12" : "18"} h, pour savoir si elle marche mieux.</span></p>` : verdict(vh, (g) => g.label, "les heures")) + rank([...s.hours].sort((a, b) => a.key - b.key)))}</div>${HOW}`;
  },
  idees: (M) => {
    const I = ideas(M), f = free(M), h = hooks(M), st = (name) => { const k = MARCHE.find(name)?.key || MARCHE.norm(name), v = I.all.find((x) => MARCHE.job(x)?.key === k && x.posts.some((p) => p.status !== "error")); return v ? (v.pub.length ? ["b-ok", "En ligne", v.id] : ["b-info", "Programmée", v.id]) : null; };
    const why = (l) => l.length ? `<ul class="why">${l.map((w) => `<li>${ic(w[0])}<span>${esc(w[1])}</span></li>`).join("")}</ul>` : "", phrase = (n, i = 0) => h.length ? MARCHE.fill(h[i % h.length].label, n) : `Si j'étais ${n[0].toLowerCase() + n.slice(1)}, voici`;
    const say = (n, i) => { const x = phrase(n, i); return `<div class="say"><span>${esc(x)}</span><button class="icon-btn" data-act="copy" data-t="${esc(x)}" aria-label="Copier l'accroche pour ${esc(n)}">${ic("copy")}</button></div>`; };
    return `<section class="hero-panel slot"><div class="hero-label">Prochain jour libre</div><div class="hero-value">${f.next ? fday(f.next) : "Aucun"}</div><div class="hero-sub"><span>${f.next ? `Vers ${f.h} h, ${f.hour ? "votre meilleure heure" : "votre heure habituelle"}.${f.best ? ` Votre meilleur jour libre : ${fday(f.best).toLowerCase()}.` : ""}` : "Tout est programmé pour les prochaines semaines."}</span></div></section>
      ${I.keep.length ? `<div class="when"><h2>Mes idées gardées</h2><span class="small muted">${pl(I.keep.length, "idée")}</span></div><ul class="ideas">${I.keep.map((n, i) => { const s = st(n); return `<li class="idea kept"><div class="top"><b>${esc(n)}</b>${s ? `<a class="badge ${s[0]}" href="${go(s[2])}">${s[1]}</a>` : ""}</div>${s ? "" : say(n, i)}<div class="bt"><button class="sm ghost" data-act="idea" data-n="${esc(n)}" data-to="">${s ? "Retirer, c'est fait" : "Retirer"}</button></div></li>`; }).join("")}</ul>` : ""}
      <div class="when"><h2>À tourner ensuite</h2></div><ul class="ideas">${I.list.slice(0, MORE).map((j, i) => `<li class="idea"><div class="top"><b>${esc(j.name)}</b><span class="small muted">${esc(j.fam)}</span></div>${why(j.why)}${say(j.name, i)}<div class="bt"><button class="sm primary" data-act="idea" data-n="${esc(j.name)}" data-to="keep">Garder</button><button class="sm ghost" data-act="idea" data-n="${esc(j.name)}" data-to="drop">Pas pour moi</button></div></li>`).join("")}</ul>${I.list.length > MORE ? `<div class="gap"><button data-act="moreideas">Voir d'autres idées</button></div>` : ""}
      ${I.again.length ? `<div class="when"><h2>À refaire avec une autre accroche</h2></div><ul class="vlist">${I.again.map((x) => `<li><a class="vrow" href="${go(x.v.id)}">${thumb(x.v)}<div><b>${esc(x.job.name)}</b><span class="small muted">Publiée ${ago(x.v.at)}</span></div><div class="r">${upChip(MARCHE.up(x.s))}</div></a></li>`).join("")}</ul>` : ""}
      <h2>Ajouter mon idée</h2><form id="if" class="inline"><input name="name" required maxlength="80" placeholder="Un métier ou un sujet" aria-label="Mon idée"><button class="primary">Garder</button></form>
      <p class="hint">Les idées viennent d'une liste de ${MARCHE.JOBS.length} métiers, classée avec vos propres résultats, vos commentaires et la saison. Une vidéo déjà faite ou programmée n'est plus proposée. Relisez l'accroche avant de la dire : elle vient de vos textes, à adapter au métier.${D.ideas?.drop?.length ? ` <button class="link" data-act="undrop">Revoir les ${pl(D.ideas.drop.length, "idée refusée", "idées refusées")}</button>` : ""}</p>`;
  },
};
const setIdea = (name, to) => ({ path: "idea", body: { name, to }, apply: () => { const i = D.ideas ||= { keep: [], drop: [] }, n = name.toLowerCase(); ["keep", "drop"].forEach((k) => { i[k] = i[k].filter((x) => x.toLowerCase() !== n); }); if (i[to]) i[to].unshift(name); } });
let R = null; const DRAFT = {}; // réponses annulées ou refusées par le réseau : le texte n'est pas perdu
const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true, canPush = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const row = (b, s, x) => `<div class="setrow"><div><b>${b}</b><div class="small muted">${s}</div></div>${x}</div>`;
const conn = (k, name, nets, ks) => { const e = ks.map((x) => D.state[x]).find((x) => x?.error), ok = D.keys[k]; return row(`${name} ${ok ? `<span class="badge ${e ? "b-bad" : "b-ok"}">${e ? "À vérifier" : "Connecté"}</span>` : `<span class="badge b-warn">À connecter</span>`}`, e ? esc(e.error) : nets, `<button class="sm ${ok ? "" : "primary"}" data-act="key" data-k="${k}">${ok ? "Changer la clé" : "Connecter"}</button>`); };
V.reglages = () => {
  if (!R) { api("reglages").then((r) => { R = r; if (location.hash.startsWith("#/reglages")) render(true); }).catch((e) => { if (e instanceof Auth) lock(); }); }
  const s = D.settings, sw = (k, t) => `<label class="check"><input type="checkbox" data-set="${k}" ${s[k] ? "checked" : ""}>${t}</label>`, on = store.get("av-push") === "1" && canPush() && Notification.permission === "granted", face = store.get("av-face") === "1";
  return ["Réglages", `<h2 style="margin-top:0">Mes réseaux</h2><div class="panel panel-pad">${conn("meta", "Meta", "Instagram et Facebook", ["instagram", "facebook"])}${conn("buffer", "Buffer", "TikTok, YouTube et fiche Google", ["buffer"])}${row(`Chaîne YouTube ${D.state.youtube ? `<span class="badge ${D.state.youtube.error ? "b-bad" : "b-ok"}">${D.state.youtube.error ? "À vérifier" : "Connectée"}</span>` : ""}`, D.state.youtube?.error ? esc(D.state.youtube.error) : "Les vues des 15 dernières vidéos sont lues directement sur YouTube.", `<button class="sm" data-act="ytc">Modifier</button>`)}${row(`Claude ${COMPTES.lien().vu ? `<span class="badge b-ok">Relié</span>` : `<span class="badge b-warn">À relier</span>`}`, "Le Claude de votre abonnement, pour analyser les comptes qui vous inspirent", `<button class="sm ${COMPTES.lien().vu ? "" : "primary"}" data-act="lien">${COMPTES.lien().vu ? "Gérer" : "Relier"}</button>`)}<p class="hint">Les clés sont chiffrées sur votre site et ne sont plus jamais affichées.</p></div>
    <h2>Notifications</h2><div class="panel panel-pad">${!canPush() ? `<p class="muted">${/iPhone|iPad/.test(navigator.userAgent) && !standalone() ? "Sur iPhone, ajoutez d'abord l'application à l'écran d'accueil : dans Safari, touchez Partager puis « Sur l'écran d'accueil ». Ouvrez la ensuite depuis sa nouvelle icône." : "Ce navigateur ne permet pas les notifications."}</p>` : row(on ? "Activées sur cet appareil" : "Recevoir les notifications", on ? "La pastille de l'icône compte les commentaires à traiter." : "Et voir la pastille sur l'icône.", on ? `<button class="sm" data-act="pushtest">Essayer</button><button class="sm ghost" data-act="pushoff">Désactiver</button>` : `<button class="sm primary" data-act="pushon">${ic("bell")}Activer</button>`)}
      ${sw("n_comment", "Un nouveau commentaire")}${sw("n_published", "Une vidéo mise en ligne")}${sw("n_problem", "Une publication refusée, en retard, ou une connexion perdue")}${sw("n_hot", "Une vidéo qui décolle, comparée aux autres au même âge")}${sw("n_milestone", "Un palier de vues dépassé (500, 1 000, 2 500...)")}</div>
    <h2>Connexion</h2><div class="panel panel-pad">${window.PublicKeyCredential ? row("Face ID", face ? "Activé sur cet appareil." : "Ouvre l'application sans mot de passe WordPress. Fonctionne aussi avec Touch ID ou Windows Hello.", `<button class="sm ${face ? "" : "primary"}" data-act="faceon">${ic("face")}${face ? "Refaire" : "Activer"}</button>`) : ""}
      ${row("Rester connecté", "Ensuite, Face ID ou WordPress est demandé.", `<select data-set="days" style="width:auto" aria-label="Rester connecté">${[[1, "1 jour"], [7, "7 jours"], [30, "30 jours"]].map(([k, t]) => `<option value="${k}" ${s.days === k ? "selected" : ""}>${t}</option>`).join("")}</select>`)}
      ${R ? R.passkeys.map((k) => row(`Clé Face ID, ${esc(k.name)}`, `Ajoutée le ${dm(dt(k.since))}`, `<button class="sm ghost" data-act="dropkey" data-id="${esc(k.id)}">Retirer</button>`)).join("") + R.devices.map((d) => row(`${esc(d.name)}${d.me ? ` <span class="badge b-ok">Cet appareil</span>` : ""}`, `Vu ${ago(d.seen)}, ouvert avec ${esc(d.how)}`, d.me ? "" : `<button class="sm ghost" data-act="dropdev" data-id="${esc(d.id)}">Déconnecter</button>`)).join("") : `<div class="skeleton" style="height:52px"></div>`}
      <div class="setrow"><button data-act="logout">Se déconnecter</button></div></div>
    <h2>Ma réponse type</h2><form class="panel panel-pad" id="repf"><textarea name="reply" aria-label="Réponse type">${esc(s.reply)}</textarea><p class="hint">Proposée d'un geste quand vous répondez à un commentaire. Rien ne part sans vous.</p><button class="primary">Enregistrer</button></form>
    <h2>Actualisation automatique</h2><div class="panel panel-pad"><p style="margin-top:0">${D.state.last ? "Dernière lecture " + ago(D.state.last) + "." : "Aucune lecture pour le moment."} WordPress relit vos réseaux environ toutes les quinze minutes, quand le site reçoit des visites.</p><p class="hint">Pour une lecture régulière même sans visite, créez chez votre hébergeur une tâche planifiée (cron) toutes les 10 minutes vers cette adresse privée :</p>${R ? `<div class="inline"><input readonly value="${esc(R.cron)}" id="cron" aria-label="Adresse privée d'actualisation"><button data-act="copycron">${ic("copy")}Copier</button></div>` : ""}</div>`];
};

// ------------------------------------------------------------ connexion et Face ID
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), un = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
let asking = false;
async function faceLogin(auto) {
  if (asking) return; asking = true;
  try {
    const o = await api("login/options", {}), c = await navigator.credentials.get({ publicKey: { challenge: un(o.challenge), rpId: o.rpId, userVerification: "required", allowCredentials: [], timeout: 60000 } });
    await api("login", { id: b64(c.rawId), client: b64(c.response.clientDataJSON), auth: b64(c.response.authenticatorData), sig: b64(c.response.signature) }); store.set("av-face", "1"); $("#lock").hidden = true; await start();
  } catch (e) { if (!auto && e.name !== "NotAllowedError" && e.name !== "AbortError") toast(e.message, true); }
  asking = false;
}
async function faceOn() {
  const o = await api("passkey/options", {}), c = await navigator.credentials.create({ publicKey: { challenge: un(o.challenge), rp: o.rp, user: { ...o.user, id: un(o.user.id) }, pubKeyCredParams: [{ type: "public-key", alg: -7 }], excludeCredentials: [], authenticatorSelection: { authenticatorAttachment: "platform", residentKey: "required", userVerification: "required" }, attestation: "none", timeout: 60000 } }), r = c.response;
  R = await api("passkey", { id: b64(c.rawId), client: b64(r.clientDataJSON), auth: b64(r.getAuthenticatorData()), key: b64(r.getPublicKey()) }); store.set("av-face", "1"); render(true); toast("Face ID est activé");
}
async function lock() {
  store.set("av-data", null); COMPTES.clear(); D = null; H = {}; R = null; QUEUE = []; closeModal(); $("#layout").hidden = $("#bottom").hidden = true; $("#view").innerHTML = ""; const l = $("#lock"); let s = {}; try { s = await api("session"); } catch (e) { s = { net: e.message }; } if (s.ok) return start();
  const face = s.face && window.PublicKeyCredential; l.innerHTML = `<div><img src="${$("link[rel=apple-touch-icon]").href}" alt=""><h1>Aurea Vidéos</h1>${s.net ? `<p>${esc(s.net)}</p><button class="primary" data-act="retry">Réessayer</button>` : `<p>${face ? "Déverrouillez pour voir vos statistiques." : "Connectez vous une première fois avec WordPress. Vous pourrez ensuite activer Face ID."}</p>${face ? `<button class="primary" data-act="face">${ic("face")}Ouvrir avec Face ID</button>` : ""}<a class="btn ${face ? "ghost" : "primary"}" href="${esc(s.login)}">Se connecter avec WordPress</a>`}</div>`; l.hidden = false;
  if (face && store.get("av-face") === "1") faceLogin(true);
}

// ------------------------------------------------------------ notifications
async function pushOn() {
  if (await Notification.requestPermission() !== "granted") throw new Error("Notifications refusées. Autorisez les dans les réglages de votre téléphone, rubrique Notifications.");
  const g = await navigator.serviceWorker.ready, k = (R ||= await api("reglages")).vapid, old = await g.pushManager.getSubscription(); if (old) await old.unsubscribe();
  const s = (await g.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: un(k) })).toJSON(); await api("push/subscribe", { endpoint: s.endpoint, p256dh: s.keys.p256dh, auth: s.keys.auth }); store.set("av-push", "1"); render(true); toast("Notifications activées");
}
async function pushOff() { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s) { await api("push/unsubscribe", { endpoint: s.endpoint }); await s.unsubscribe(); } store.set("av-push", null); render(true); toast("Notifications désactivées"); }

// ------------------------------------------------------------ actions
const setState = (ids, st) => () => { D.comments.forEach((c) => { if (ids.includes(c.id)) c.state = st; }); };
Object.assign(V, COMPTES.V);
const HELP = { meta: `<ol class="steps-list"><li>Ouvrez <a href="https://business.facebook.com/settings/system-users" target="_blank" rel="noopener">vos utilisateurs système Meta</a>.</li><li>Choisissez l'utilisateur système, puis « Générer un nouveau jeton » avec votre application.</li><li>Expiration : « Jamais ». Cochez : pages_show_list, pages_read_engagement, pages_read_user_content, pages_manage_engagement, read_insights, instagram_basic, instagram_manage_insights, instagram_manage_comments, business_management.</li><li>Collez le jeton ici.</li></ol>`, buffer: `<ol class="steps-list"><li>Ouvrez <a href="https://publish.buffer.com/settings/api" target="_blank" rel="noopener">les réglages API de Buffer</a>.</li><li>Créez une clé, copiez la et collez la ici.</li></ol>`, claude: `<p>Facultatif. Cette clé lance les analyses sans passer par votre conversation Claude, mais chaque analyse est payée en plus.</p><ol class="steps-list"><li>Ouvrez <a href="https://platform.claude.com/settings/billing" target="_blank" rel="noopener">la page Facturation de Claude pour les développeurs</a> et ajoutez un petit crédit, 5 dollars par exemple. Ce compte est distinct de l'abonnement Claude.</li><li>Créez une clé sur <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">la page des clés</a>, copiez la et collez la ici.</li></ol>` };
const A = {
  theme: UI.theme, close: closeModal, sync: () => sync(), retry: () => lock(), face: () => faceLogin(false),
  menu: () => { const s = $("#sidebar"); s.classList.toggle("open"); if (s.classList.contains("open")) { const c = document.createElement("div"); c.className = "scrim"; c.dataset.act = "menu"; s.after(c); } else $(".scrim")?.remove(); },
  state: (d) => { const ids = [+d.id]; later(d.to === "done" ? "Commentaire traité" : "Remis à traiter", { path: "comments/state", body: { ids, state: d.to }, apply: setState(ids, d.to) }); },
  alldone: (d) => { const ids = d.ids.split(",").map(Number); later(`${pl(ids.length, "commentaire traité", "commentaires traités")}`, { path: "comments/state", body: { ids, state: "done" }, apply: setState(ids, "done") }); },
  ytc: () => openModal(`<h2>Chaîne YouTube</h2><form id="ytf"><div class="field"><label for="yc">Identifiant de la chaîne</label><input id="yc" name="youtube" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="UC..." maxlength="200" value="${esc(D.settings.youtube)}"></div><p class="hint">Laissez vide : la chaîne reliée à Buffer est reconnue toute seule. Sinon, ouvrez <a href="https://www.youtube.com/account_advanced" target="_blank" rel="noopener">les paramètres avancés de YouTube</a> et copiez « ID de la chaîne ».</p><div class="actions"><button type="button" data-act="close">Fermer</button><button class="primary">Enregistrer</button></div></form>`),
  reply: (d) => { const c = D.comments.find((x) => x.id === +d.id); openModal(`<h2>Répondre à ${esc(c.author)}</h2><p class="muted">« ${esc(c.body)} »</p><form id="rf" data-id="${c.id}"><div class="field"><label for="rt">Votre réponse, visible de tous sur ${NET[c.net]}</label><textarea id="rt" name="text" required maxlength="1000" autofocus>${esc(DRAFT[c.id] || "")}</textarea></div>${D.settings.reply ? `<button type="button" class="sm" data-act="fill">Insérer ma réponse type</button>` : ""}<div class="actions"><button type="button" data-act="close">Fermer</button><button class="primary">Répondre</button></div></form>`); },
  fill: () => { const t = $("#rt"); t.value = D.settings.reply; t.focus(); },
  editv: (d) => { const v = X.v[+d.id], o = Object.values(X.v).filter((x) => x.id !== v.id && x.posts.length).sort((a, b) => Math.abs(dt(a.at) - dt(v.at)) - Math.abs(dt(b.at) - dt(v.at))); openModal(`<h2>Modifier</h2><form id="vf" data-id="${v.id}"><div class="field"><label for="vt">Nom de la vidéo dans l'application</label><input id="vt" name="title" required maxlength="120" value="${esc(v.title)}"></div><label class="check"><input type="checkbox" name="hidden" ${v.hidden ? "checked" : ""}> Masquer cette vidéo des statistiques</label><div class="field" style="margin-top:14px"><label for="vm">C'est la même vidéo que</label><select id="vm" name="into"><option value="">Ne pas réunir</option>${o.map((x) => `<option value="${x.id}">${esc(x.title)} (${dm(dt(x.at))})</option>`).join("")}</select></div><div class="actions"><button type="button" data-act="close">Fermer</button><button class="primary">Enregistrer</button></div></form>${v.posts.length > 1 ? `<h3>Retirer une publication rangée ici par erreur</h3><div class="nets">${v.posts.map((p) => `<button class="sm" data-act="split" data-id="${p.id}">${NET[p.net]}</button>`).join("")}</div>` : ""}`); },
  split: (d) => { const id = +d.id; closeModal(); later("Publication séparée", { path: "post/split", body: { id }, apply: () => { const p = D.posts.find((x) => x.id === id), v = D.videos.find((x) => x.id === p.video_id); if (!D.videos.some((x) => x.id === -id)) D.videos.push({ id: -id, title: v.title + " (2)", hidden: false }); p.video_id = -id; } }); },
  key: (d) => openModal(`<h2>${{ meta: "Connecter Instagram et Facebook", buffer: "Connecter Buffer", claude: "Clé payée à l'usage" }[d.k]}</h2>${d.k === "claude" && D.ia?.compta && !D.keys.claude ? `<div class="says sure">${ic("check")}<span>Une clé Claude est déjà enregistrée dans Aurea Compta.</span></div><button class="primary" data-act="cleia">Utiliser la clé de Compta</button><h3>Ou une autre clé</h3>` : ""}${HELP[d.k]}<form id="kf" data-k="${d.k}" style="margin-top:16px"><div class="field"><label for="kv">Clé d'accès</label><input id="kv" name="value" type="password" autocomplete="off" required spellcheck="false"></div><p class="hint">Elle est essayée, chiffrée, puis n'est plus jamais affichée.</p><div class="actions">${D.keys[d.k] ? `<button type="button" class="danger" data-act="dropk" data-k="${d.k}">Déconnecter</button>` : ""}<button type="button" data-act="close">Fermer</button><button class="primary">Connecter</button></div></form>`),
  dropk: (d) => { closeModal(); later(d.k === "claude" ? "Clé retirée" : "Réseau déconnecté", { path: "key", body: { net: d.k, value: "" }, apply: () => { D.keys[d.k] = false; } }); },
  pushon: () => run(pushOn), pushoff: () => run(pushOff), pushtest: () => run(async () => { await api("push/test", {}); }), faceon: () => run(faceOn),
  dropkey: (d) => later("Clé Face ID retirée", { path: "passkey/drop", body: { id: d.id }, apply: () => { if (R) R.passkeys = R.passkeys.filter((k) => k.id !== d.id); }, done: () => { R = null; } }),
  dropdev: (d) => later("Appareil déconnecté", { path: "device/drop", body: { id: d.id }, apply: () => { if (R) R.devices = R.devices.filter((k) => k.id !== d.id); }, done: () => { R = null; } }),
  copycron: async () => { try { await navigator.clipboard.writeText($("#cron").value); toast("Adresse copiée"); } catch (e) { $("#cron").select(); } },
  idea: (d) => later(d.to === "keep" ? "Idée gardée" : d.to === "drop" ? "Elle ne sera plus proposée" : "Idée retirée", setIdea(d.n, d.to)),
  copy: async (d) => { try { await navigator.clipboard.writeText(d.t); toast("Copié"); } catch (e) { openModal(`<h2>Texte à copier</h2><textarea readonly>${esc(d.t)}</textarea>`); $("#modal-body textarea").select(); } },
  moreideas: () => { MORE += 6; render(true); }, allmet: () => { ALLMET = true; render(true); },
  undrop: () => { const l = [...D.ideas.drop]; openModal(`<h2>Idées refusées</h2><div class="nets">${l.map((n) => `<button class="sm" data-act="redo" data-n="${esc(n)}">${esc(n)}</button>`).join("")}</div><p class="hint">Touchez une idée pour qu'elle soit de nouveau proposée.</p>`); },
  redo: (d) => { closeModal(); later("Idée de nouveau proposée", setIdea(d.n, "")); },
  logout: () => run(async () => { await Promise.all(QUEUE.filter((q) => !q.gone).map((q) => { q.gone = true; return q.send(true); })); await api("logout", {}); await lock(); }),
};
Object.assign(A, COMPTES.A);
async function run(f) { try { await f(); } catch (e) { if (e instanceof Auth) lock(); else if (e.name === "InvalidStateError") toast("Face ID est déjà activé ici."); else if (e.name !== "NotAllowedError") toast(e.message, true); } }
document.addEventListener("click", (e) => { if (e.target.id === "modal") return closeModal(); const t = e.target.closest("[data-act]"); if (t) { e.preventDefault(); return A[t.dataset.act](t.dataset); } const g = e.target.closest("[data-go]"); if (g) location.hash = g.dataset.go; });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); if (e.key === "Enter" && e.target.matches(".hit")) location.hash = e.target.dataset.go; });
document.addEventListener("input", (e) => { if (e.target.id === "find") { SEARCH = e.target.value; const l = $("#vl"); l.innerHTML = vlist(l.dataset.tri, location.hash.includes("tout=1")); } });
document.addEventListener("change", (e) => { const t = e.target, k = t.dataset.set; if (t.id === "sort") location.hash = "#/videos?tri=" + t.value; if (t.id === "mnet") location.hash = `#/marche?v=${t.dataset.v}${t.value ? "&r=" + t.value : ""}`; if (t.id === "cnet") location.hash = `#/commentaires?v=${t.dataset.v}${t.value ? "&r=" + t.value : ""}`;
  if (k) { const val = t.type === "checkbox" ? t.checked : +t.value; later("Réglage enregistré", { path: "settings", body: { [k]: val }, apply: () => { D.settings[k] = val; } }); } });
document.addEventListener("submit", (e) => {
  e.preventDefault(); const f = e.target, v = Object.fromEntries(new FormData(f)), id = +f.dataset.id;
  ({ rf: () => { const text = v.text.trim(), c = D.comments.find((x) => x.id === id); if (!text) return; DRAFT[id] = text; closeModal(); later("Réponse envoyée dans un instant", { path: "comments/reply", body: { id, text }, apply: () => { const x = D.comments.find((y) => y.id === id); if (!x) return; x.state = "done"; D.comments = D.comments.filter((y) => y.id !== -id); D.comments.push({ id: -id, post_id: c.post_id, net: c.net, ext: "", parent: c.parent || c.ext, author: "", body: text, url: "", at: new Date().toISOString().slice(0, 19).replace("T", " "), mine: true, state: "done" }); }, done: () => { delete DRAFT[id]; } }); },
    vf: () => { closeModal(); if (v.into) { const into = +v.into; location.hash = go(into); return later("Vidéos réunies", { path: "video/merge", body: { id, into }, apply: () => { D.posts.forEach((p) => { if (p.video_id === id) p.video_id = into; }); } }); } later("Vidéo modifiée", { path: "video", body: { id, title: v.title, hidden: !!v.hidden }, apply: () => { const x = D.videos.find((y) => y.id === id); if (x) { x.title = v.title; x.hidden = !!v.hidden; } } }); },
    if: () => { const n = v.name.trim(); if (!n) return; f.reset(); document.activeElement?.blur(); later("Idée gardée", setIdea(n[0].toUpperCase() + n.slice(1), "keep")); },
    ytf: () => { const y = v.youtube.trim(); if (y && !/(^|\/channel\/)UC[\w-]{22}($|[/?#])/.test(y)) return toast("Cet identifiant commence par UC et compte 24 caractères", "bad"); closeModal(); later("Chaîne enregistrée", { path: "settings", body: { youtube: y }, apply: () => { D.settings.youtube = y; }, done: () => setTimeout(() => sync(true), 0) }); },
    repf: () => later("Réponse type enregistrée", { path: "settings", body: { reply: v.reply }, apply: () => { D.settings.reply = v.reply; } }),
    kf: async () => { const b = $("button.primary", f); b.disabled = true; try { const r = await api("key", { net: f.dataset.k, value: v.value }); closeModal(); if (f.dataset.k === "claude") { await refresh(); render(true); toast("Claude est connecté"); } else { toast(`Connecté : ${r.name}. Lecture en cours.`); await refresh(); sync(true); } } catch (x) { if (x instanceof Auth) lock(); else toast(x.message, true); } b.disabled = false; } })[f.id]?.();
});
addEventListener("hashchange", () => { closeModal(); render(); scrollTo(0, 0); });

function blank(t) { $("#layout").hidden = false; $("#view").innerHTML = empty("alert", "Le site ne répond pas", esc(t), `<button class="primary" data-act="retry">Réessayer</button>`); }
/** quiet : simple mise à jour des chiffres, la page ne bouge pas et la saisie en cours est gardée. */
function render(quiet) {
  if (!D) return; if (quiet && $("#view").contains(document.activeElement) && document.activeElement.matches("input:not([type=checkbox]), textarea")) return;
  const [path, qs] = location.hash.replace(/^#\/?/, "").split("?"), r = V[path] ? path : "accueil", y = scrollY; UI.reset(); if (!quiet && $("#sidebar").classList.contains("open")) A.menu();
  const [title, html, actions] = V[r](Object.fromEntries(new URLSearchParams(qs || ""))); document.title = title; $("#title").textContent = title; $("#view").innerHTML = html; $("#actions").innerHTML = actions || ""; $("#actions").hidden = !actions;
  $$("[data-route]").forEach((a) => { if (a.dataset.route === (r === "video" ? "videos" : r === "compte" ? "inspiration" : r)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  $("#layout").hidden = $("#bottom").hidden = false; UI.enter($("#view"), location.hash || "#/"); draw(); if (quiet) scrollTo(0, y);
}
async function start() {
  if (!D) { const c = store.get("av-data"); if (c) { try { D = JSON.parse(c); build(); badge(); render(); } catch (e) { D = null; store.set("av-data", null); } } }
  const first = !D; if (first) { $("#layout").hidden = $("#bottom").hidden = false; $("#view").innerHTML = `<div class="skeleton" style="height:320px;border-radius:26px"></div>`; }
  try { accept(await api("data")); render(!first); } catch (e) { if (e instanceof Auth) return lock(); offline = !!e.net; if (!D) return blank(e.message); fresh(); if (!e.net) toast(e.message, true); return; }
  if ((D.keys.meta || D.keys.buffer) && (!D.state.last || Date.now() - dt(D.state.last) > 6e5)) sync(true);
}
$$("i[data-i]").forEach((e) => { e.outerHTML = ic(e.dataset.i); }); UI.sheet($("#modal-body"), closeModal); setInterval(() => { if (!document.hidden && D && !busy) refresh(); }, 3e5);
if ("serviceWorker" in navigator) { navigator.serviceWorker.register(BASE + "/sw.js").catch(() => {}); navigator.serviceWorker.addEventListener("message", (e) => { if (e.data.go) location.hash = e.data.go; if (e.data.refresh && D) refresh(); }); }
start();
