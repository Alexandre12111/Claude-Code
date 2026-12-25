/* Mode hors ligne et notifications. Les constantes V, HOME, ICON et FILES sont ajoutées par le serveur. Les statistiques ne sont jamais gardées ici. */
self.addEventListener("install", (e) => e.waitUntil(caches.open(V).then((c) => Promise.all(FILES.map((f) => fetch(f, { cache: "reload" }).then((r) => { if (!r.ok) throw new Error(f); return c.put(f, r); })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith("aurea-videos-") && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.href.startsWith(HOME + "api/")) return;
  if (u.origin + u.pathname === HOME) { // la page s'ouvre depuis le téléphone, sans attendre le site
    e.respondWith(caches.match(HOME).then((r) => r || fetch(e.request))); return;
  }
  if (FILES.includes(u.href)) e.respondWith(caches.match(u.href).then((r) => r || fetch(e.request)));
});
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data.json(); } catch (x) { /* message vide */ }
  const badge = navigator.setAppBadge && typeof d.badge === "number" ? (d.badge ? navigator.setAppBadge(d.badge) : navigator.clearAppBadge()).catch(() => {}) : null;
  e.waitUntil(Promise.all([self.registration.showNotification(d.title || "Aurea Vidéos", { body: d.body || "", tag: d.tag || undefined, icon: ICON[0], badge: ICON[1], lang: "fr", data: { url: d.url || "#/" } }), badge,
    self.clients.matchAll({ type: "window" }).then((l) => l.forEach((c) => c.postMessage({ refresh: 1 })))]));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close(); const url = String(e.notification.data?.url || "#/"), h = url.startsWith("#/") ? url : "#/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((l) => { const c = l.find((x) => x.url.startsWith(HOME)); if (c) { c.postMessage({ go: h }); return c.focus(); } return self.clients.openWindow(HOME + h); }));
});
