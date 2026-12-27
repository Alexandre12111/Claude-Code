/* Aurea : session, Face ID, notifications, bouton Annuler et film de l'année, communs à Compta, Revenus et Investissements.
   Fichier source : wordpress/commun/socle.js, recopié dans chaque extension par commun/copier.sh. */
"use strict";
const Socle = (() => {
  const $ = (s, r = document) => r.querySelector(s), esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const un = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* stockage bloqué */ } }, load = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const IOS = /iPhone|iPad/.test(navigator.userAgent), installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const FACE = IOS ? "Face ID" : /Mac/.test(navigator.userAgent) ? "Touch ID" : /Windows/.test(navigator.userAgent) ? "Windows Hello" : "l'empreinte ou le code de l'appareil";
  let C = {}, reg = null, ST = null;

  // ------------------------------------------------------------ session
  /** Le jeton de sécurité WordPress expire au bout d'un jour : il est renouvelé sans que l'on s'en aperçoive, sinon retour à la connexion. */
  let renewing = null;
  const renew = () => renewing || (renewing = fetch(C.home + "/session", { credentials: "same-origin", cache: "no-store" }).then((r) => r.ok ? r.json() : { nonce: null }).then((j) => { if (j.nonce) { C.cfg.nonce = j.nonce; return true; } C.toast("Votre session a expiré, reconnexion…"); setTimeout(() => location.reload(), 900); return false; }).finally(() => { renewing = null; }));
  /** Appel au site : f(jeton) renvoie la réponse. Un refus de jeton est réessayé une fois avec un jeton neuf. write : l'appel modifie des données, il s'ajoute à ce que « Annuler » saura défaire. */
  let tokens = [], whole = true;
  async function call(f, write) { let r = await f(C.cfg.nonce); if ((r.status === 401 || r.status === 403) && await renew()) r = await f(C.cfg.nonce); if (write && r.ok) { const t = r.headers.get("X-Aurea-Annuler"); if (t) tokens.push(t); else whole = false; } return r; }
  /** Début d'une action. */
  const start = () => { tokens = []; whole = true; };
  /** De quoi annuler les appels faits depuis start(), ou null si l'un d'eux ne sait pas revenir en arrière. */
  const take = () => { const t = whole && tokens.length ? tokens : null; start(); return t; };
  /** Fin d'une action : message simple, ou message avec « Annuler » si le site sait revenir en arrière. after : ce qu'il faut réafficher ensuite. */
  const done = (msg, after) => { const t = take(); if (t) undoable(msg, () => api("/undo", "POST", { tokens: t }).then(after)); else C.toast(msg); };
  async function api(path, method = "GET", body) {
    const r = await call((n) => fetch(C.api + path, { method, credentials: "same-origin", headers: { "X-WP-Nonce": n, ...(body ? { "Content-Type": "application/json" } : {}) }, body: body && JSON.stringify(body) })), j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.message || "Le site n'a pas répondu, réessayez."); return j;
  }

  // ------------------------------------------------------------ Face ID
  const canKey = () => !!(window.PublicKeyCredential && navigator.credentials);
  async function addKey() {
    const o = ST.register, c = await navigator.credentials.create({ publicKey: { ...o, challenge: un(o.challenge), user: { ...o.user, id: un(o.user.id) }, excludeCredentials: o.excludeCredentials.map((k) => ({ ...k, id: un(k.id) })) } });
    await api("/passkeys", "POST", { client: b64(c.response.clientDataJSON), attestation: b64(c.response.attestationObject) }); save("aurea-cle", "1");
  }

  // ------------------------------------------------------------ notifications
  const canPush = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const mine = async () => reg ? (await reg.pushManager.getSubscription()) : null;
  async function subscribe() {
    if (await Notification.requestPermission() !== "granted") throw new Error("Notifications refusées. Vous pouvez les autoriser dans les réglages de l'appareil."); await navigator.serviceWorker.ready;
    const s = await mine() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: un(C.key) }), j = s.toJSON(); await api("/push", "POST", { endpoint: j.endpoint, ...j.keys });
  }
  const badge = (n) => { if (!navigator.setAppBadge || !("Notification" in window) || Notification.permission !== "granted") return; (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); };

  // ------------------------------------------------------------ réglages : même bloc dans toutes les applications
  const box = () => `<div class="split" id="socle"><div class="panel panel-pad" id="socle-key"><h3>Connexion avec ${esc(FACE)}</h3><p class="muted">Chargement…</p></div><div class="panel panel-pad" id="socle-push"><h3>Notifications</h3><p class="muted">Chargement…</p></div></div><div class="panel panel-pad" id="socle-logos">${Logos.panel()}</div>`;
  const day = (d) => d.split("-").reverse().join("/");
  function keyHtml() {
    const l = ST.passkeys;
    return `<h3>Connexion avec ${esc(FACE)}</h3><p class="muted">Plus de mot de passe à taper. Votre visage et votre clé restent sur l'appareil : le site ne reçoit qu'une signature. Une seule activation vaut pour toutes vos applications.</p>
      ${l.length ? `<ul class="devices">${l.map((k) => `<li>${C.ic("check")}<div><b>${esc(k.name)}</b><div class="small muted">Activé le ${day(k.created)}${k.used ? `, utilisé le ${day(k.used)}` : ""}</div></div><button class="ghost sm" data-sc="unkey" data-id="${esc(k.id)}">Retirer</button></li>`).join("")}</ul>` : ""}
      ${canKey() ? `<div class="toolbar"><button class="${l.length ? "" : "primary"}" data-sc="key">${l.length ? "Ajouter un autre appareil" : `Activer ${esc(FACE)}`}</button></div>` : `<p class="hint">Ce navigateur ne gère pas la connexion rapide.</p>`}`;
  }
  async function pushHtml() {
    const s = canPush() ? await mine() : null, on = s && ST.push.devices.some((d) => d.endpoint === s.endpoint) && Notification.permission === "granted", other = ST.push.devices.filter((d) => !s || d.endpoint !== s.endpoint).length, me = on && ST.push.devices.find((d) => d.endpoint === s.endpoint);
    const why = !ST.push.key ? "Votre hébergement ne permet pas l'envoi de notifications (OpenSSL trop ancien)." : canPush() ? Notification.permission === "denied" ? "Les notifications sont bloquées pour cette application. Autorisez les dans les réglages de l'appareil, puis revenez ici." : "" : IOS && !installed() ? "Sur iPhone, ouvrez l'application depuis son icône de l'écran d'accueil (iOS 16.4 ou plus récent) pour activer les notifications." : "Ce navigateur ne gère pas les notifications.";
    return `<h3>Notifications</h3><p class="muted">Un message seulement quand une action vous attend, en journée, et jamais de montant sur l'écran verrouillé. L'icône de l'application affiche aussi le nombre de points à traiter.</p>
      ${why ? `<div class="alert info">${C.ic("info")}<span>${why}</span></div>` : ""}
      ${on ? `${me.error ? `<div class="alert warn">${C.ic("alert")}<span>Dernier envoi manqué : ${esc(me.error)}.</span></div>` : ""}<div class="switches">${Object.entries(ST.push.types).map(([k, t]) => `<label class="switch"><span><b>${esc(t.label)}</b>${t.hint ? `<small>${esc(t.hint)}</small>` : ""}</span><input type="checkbox" role="switch" data-push="${esc(k)}" ${t.on ? "checked" : ""}></label>`).join("")}</div><div class="toolbar"><button data-sc="test">Envoyer un essai</button><button class="ghost" data-sc="unpush">Désactiver ici</button></div>` : why ? "" : `<div class="toolbar"><button class="primary" data-sc="push">Activer les notifications</button></div>`}
      ${other ? `<p class="hint">Aussi actives sur ${other} autre${other > 1 ? "s" : ""} appareil${other > 1 ? "s" : ""}.</p>` : ""}`;
  }
  async function paint() { const k = $("#socle-key"), p = $("#socle-push"); if (k) k.innerHTML = keyHtml(); if (p) p.innerHTML = await pushHtml(); }
  /** À appeler après l'affichage d'une page : remplit les réglages s'ils sont à l'écran. */
  async function mount() { if (!$("#socle")) return; try { ST = await api("/state"); await paint(); } catch (e) { const b = $("#socle"); if (b) b.innerHTML = `<div class="panel panel-pad"><p class="muted">${esc(e.message)}</p></div>`; } }
  /** Invitation discrète sur l'accueil, une seule fois par appareil. */
  const invite = () => load("aurea-invite-" + C.slug) || load("aurea-cle") && !canPush() || !(IOS ? installed() : canKey()) ? "" : `<div class="invite" id="invite">${C.ic("sparkles")}<div><b>Nouveau : ${esc(FACE)} et notifications</b><span>Ouvrez l'application d'un geste et soyez prévenu quand quelque chose vous attend.</span></div><div class="toolbar"><a class="btn primary sm" href="${C.settings}" data-sc="invited">Activer</a><button class="ghost sm" data-sc="noinvite">Plus tard</button></div></div>`;

  const DO = {
    key: async () => { await addKey(); ST = await api("/state"); C.toast("Connexion rapide activée"); },
    unkey: async (b) => { if (!confirm("Retirer cet appareil ? Il faudra le mot de passe pour s'y connecter.")) return; await api("/passkeys/" + b.dataset.id, "DELETE"); ST = await api("/state"); if (!ST.passkeys.length) save("aurea-cle", ""); C.toast("Appareil retiré"); },
    push: async () => { await subscribe(); ST = await api("/state"); C.toast("Notifications activées"); if (C.count) badge(C.count()); },
    unpush: async () => { const s = await mine(); if (s) { await api("/push/stop", "POST", { endpoint: s.endpoint }); await s.unsubscribe(); } if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {}); ST = await api("/state"); C.toast("Notifications désactivées sur cet appareil"); },
    test: async () => { const s = await mine(); await api("/push/test", "POST", { endpoint: s ? s.endpoint : "" }); C.toast("Essai envoyé"); },
    film: () => play(),
    invited: () => { save("aurea-invite-" + C.slug, "1"); }, noinvite: () => { save("aurea-invite-" + C.slug, "1"); $("#invite")?.remove(); },
  };
  document.addEventListener("click", async (e) => {
    const b = e.target.closest?.("[data-sc]"); if (!b || b.disabled) return; const k = b.dataset.sc, wait = !["invited", "noinvite", "film"].includes(k); if (!DO[k]) return; if (wait) b.disabled = true;
    try { await DO[k](b); if (wait) await paint(); } catch (x) { b.disabled = false; if (x.name === "InvalidStateError") C.toast("Cet appareil est déjà enregistré."); else if (x.name === "NotAllowedError") C.toast("Activation annulée."); else C.toast(x.message, true); if (k === "key") ST = await api("/state").catch(() => ST); }
  });
  document.addEventListener("change", async (e) => { const t = e.target.dataset?.push; if (!t) return; try { ST.push = await api("/push/types", "POST", { [t]: e.target.checked }); } catch (x) { e.target.checked = !e.target.checked; C.toast(x.message, true); } });

  // ------------------------------------------------------------ bouton Annuler
  let und = null;
  /** Message de confirmation avec « Annuler » pendant quelques secondes. fn remet tout comme avant. */
  function undoable(msg, fn, seconds = 8) {
    if (und) und(); const t = document.createElement("div"), host = $("#toasts"); let left = seconds * 1000, at = Date.now(), timer;
    t.className = "toast undo"; t.setAttribute("role", "status"); t.innerHTML = `${C.ic("check")}<span>${esc(msg)}</span><button type="button">Annuler</button><i style="animation-duration:${seconds}s"></i>`;
    const close = () => { clearTimeout(timer); t.remove(); if (und === close) und = null; }, go = () => { at = Date.now(); timer = setTimeout(close, left); }; und = close;
    t.addEventListener("pointerenter", () => { clearTimeout(timer); left -= Date.now() - at; t.classList.add("hold"); }); t.addEventListener("pointerleave", () => { t.classList.remove("hold"); left = Math.max(left, 1500); go(); });
    $("button", t).onclick = async () => { close(); try { await fn(); C.toast("Annulé, tout est comme avant"); } catch (e) { C.toast(e.message, true); } };
    host.appendChild(t); go(); return close;
  }
  addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && und && !e.target.closest?.("input, textarea, select")) { e.preventDefault(); $(".toast.undo button")?.click(); } });

  // ------------------------------------------------------------ film de l'année : pages en plein écran que l'on fait défiler du doigt
  /** slides : [{over, title, html, tint}] */
  function film(slides, label) {
    const f = document.createElement("div"), before = document.activeElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches, D = 6500; let i = 0, raf, t0 = 0, run = 0, hold = false, x0 = null, down = 0;
    f.className = "film"; f.setAttribute("role", "dialog"); f.setAttribute("aria-modal", "true"); f.setAttribute("aria-label", label); f.tabIndex = -1;
    f.innerHTML = `<div class="film-in"><div class="film-bars">${slides.map(() => "<i><b></b></i>").join("")}</div><button type="button" class="ghost icon film-x" aria-label="Fermer">${C.ic("x")}</button><div class="film-page" aria-live="polite"></div><div class="film-nav"><button type="button" class="ghost" data-f="-1">Précédent</button><button type="button" class="primary" data-f="1">Suivant</button></div></div>`;
    const page = $(".film-page", f), bars = [...f.querySelectorAll(".film-bars b")], next = $("[data-f='1']", f), prev = $("[data-f='-1']", f);
    const close = () => { cancelAnimationFrame(raf); f.remove(); document.body.classList.remove("filming"); removeEventListener("keydown", key, true); if (before && before.focus) before.focus(); };
    const show = (k) => { if (k >= slides.length) return close(); i = Math.max(0, k); run = 0; t0 = 0; const s = slides[i]; f.style.setProperty("--tint", `var(${s.tint || "--gold"})`); page.classList.remove("in"); page.innerHTML = `<p class="film-over">${esc(s.over || "")}</p><h2>${s.title}</h2>${s.html || ""}`; void page.offsetWidth; page.classList.add("in"); bars.forEach((b, n) => { b.style.transform = `scaleX(${n < i || (n === i && still) ? 1 : 0})`; }); prev.disabled = !i; next.textContent = i === slides.length - 1 ? "Terminer" : "Suivant"; };
    const tick = (t) => { raf = requestAnimationFrame(tick); if (t0 && !hold && !document.hidden) run += t - t0; t0 = t; bars[i].style.transform = `scaleX(${Math.min(1, run / D)})`; if (run >= D && i < slides.length - 1) show(i + 1); };
    const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } else if (e.key === "ArrowRight") show(i + 1); else if (e.key === "ArrowLeft") show(i - 1); else if (e.key === "Tab") { const l = [...f.querySelectorAll("button:not(:disabled)")], n = l.indexOf(document.activeElement); e.preventDefault(); l[(n + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus(); } };
    f.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; hold = true; x0 = e.clientX; down = Date.now(); }); const up = (e) => { hold = false; if (x0 === null) return; const dx = e.clientX - x0, tap = Date.now() - down < 350; x0 = null; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); else if (tap && e.type === "pointerup") { const r = f.getBoundingClientRect(); show(i + (e.clientX < r.left + r.width * .3 ? -1 : 1)); } };
    f.addEventListener("pointerup", up); f.addEventListener("pointercancel", up); f.addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (b) show(i + +b.dataset.f); if (e.target.closest(".film-x")) close(); });
    document.body.appendChild(f); document.body.classList.add("filming"); addEventListener("keydown", key, true); show(0); next.focus({ preventScroll: true }); if (!still) raf = requestAnimationFrame(tick); return close;
  }

  /** Année racontée par le film : l'année en cours à partir du 20 décembre, la précédente pendant tout janvier, sinon rien. */
  const season = (today) => today.slice(5) >= "12-20" ? +today.slice(0, 4) : today.slice(5, 7) === "01" ? +today.slice(0, 4) - 1 : null;
  /** Carte d'accueil qui ouvre le film. */
  const filmCard = (today, text) => season(today) ? `<button type="button" class="film-card" data-sc="film"><span class="film-play">${C.ic("play")}</span><span><b>Votre année ${season(today)} en images</b><small>${esc(text)}</small></span></button>` : "";
  let playing = false;
  /** Ouvre le film de l'application (C.film renvoie les pages). */
  async function play() { if (playing || $(".film")) return; playing = true; if (/[?&]film=1/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search + "#/"); try { const y = season(C.today()) || +C.today().slice(0, 4), l = await C.film(y); if (l && l.length) film(l, `Votre année ${y} en images`); else C.toast("Pas encore assez de données pour raconter cette année."); } catch (e) { C.toast(e.message, true); } playing = false; }
  /** Barres d'une page du film : la plus haute est mise en avant. l : [[étiquette, valeur]] */
  const bars = (l) => { const m = Math.max(...l.map((x) => x[1]), 1), k = l.findIndex((x) => x[1] === m); return `<div class="film-bar" aria-hidden="true">${l.map((x, i) => `<span class="${i === k ? "top" : ""}"><i style="height:${Math.max(2, Math.round(Math.max(0, x[1]) / m * 122))}px"></i>${esc(x[0])}</span>`).join("")}</div>`; };
  /** Classement d'une page du film. l : [[nom, valeur, texte]] */
  const top = (l) => { const m = Math.max(...l.map((x) => x[1]), 1); return `<ul class="film-list">${l.map((x) => `<li><b>${esc(x[0])}</b><em>${x[2]}</em><i style="width:${Math.max(2, Math.max(0, x[1]) / m * 100)}%"></i></li>`).join("")}</ul>`; };

  /** o : {cfg, ic, toast, settings, count, today, film}. cfg vient de la page (jeton et réglages du socle). */
  function init(o) {
    C = { ...o.cfg.socle, ...o }; Logos.toast = o.toast; Logos.init(C.logos, api).then(Logos.paint);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register(C.home + "/service", { scope: C.scope, updateViaCache: "none" }).then((r) => { reg = r; if (Notification?.permission === "granted") sync(); }).catch(() => { /* hors connexion ou navigation privée */ });
      navigator.serviceWorker.addEventListener("message", (e) => { if (e.data && /^#\//.test(e.data.hash || "")) location.hash = e.data.hash; });
    }
  }
  /** Application rouverte après une longue pause : fn remet les chiffres à jour, sauf si une fenêtre est ouverte. */
  function awake(fn) { let away = 0; document.addEventListener("visibilitychange", () => { if (document.hidden) { away = Date.now(); return; } if (away && Date.now() - away > 3e5 && !$(".modal.open, .drawer.open, .film, .tri")) fn(); }); }
  /** L'abonnement peut être renouvelé par le système : le site garde le bon. Une fois par semaine suffit. */
  async function sync() { const s = await mine(); if (!s || +load("aurea-abo-" + C.slug) > Date.now() - 6048e5) return; const j = s.toJSON(); await api("/push", "POST", { endpoint: j.endpoint, ...j.keys }).then(() => save("aurea-abo-" + C.slug, Date.now())).catch(() => {}); }
  return { init, call, start, take, done, awake, box, mount, invite, badge, undoable, film, play, filmCard, season, bars, top, api };
})();
