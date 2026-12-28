/* Aurea Vidéos : comptes qui inspirent. Calculs sans affichage, et images clés tirées d'une vidéo sur l'appareil. */
"use strict";
const INSPIRE = (() => {
  const DAY = 864e5, median = (l) => { if (!l.length) return null; const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const films = (l) => l.filter((m) => m.type === "video");
  /** Les vues quand Instagram les donne, sinon les réactions. */
  const weight = (m) => m.views ?? 20 * ((m.likes || 0) + 3 * (m.com || 0));
  /** Une vidéo de moins de trois jours n'a pas fini de faire ses vues : elle ne compte pas dans la moyenne. */
  function stats(list, now, date) {
    const all = films(list), old = all.filter((m) => now - date(m.at) > 3 * DAY), l = old.length >= 3 ? old : all, vu = l.filter((m) => m.views), sum = (k) => vu.reduce((a, m) => a + (m[k] || 0), 0), tot = sum("views");
    const ages = list.map((m) => (now - date(m.at)) / DAY), span = Math.min(60, Math.max(7, ...ages, 0));
    return { n: all.length, views: median(vu.map((m) => m.views)), best: vu.length ? Math.max(...vu.map((m) => m.views)) : null, com: tot ? sum("com") / tot * 1000 : null, likes: tot ? sum("likes") / tot * 1000 : null, react: median(l.map((m) => (m.likes || 0) + (m.com || 0))), week: ages.filter((a) => a <= span).length / span * 7 };
  }
  /** Classement, avec l'écart de chaque vidéo par rapport à la vidéo type du compte. */
  function rank(list) { const l = films(list), ref = median(l.map(weight).filter((x) => x > 0)); return [...l].sort((a, b) => weight(b) - weight(a)).map((m) => ({ m, x: ref ? weight(m) / ref : null })); }
  /** Vidéos à étudier : deux tiers parmi les plus vues, un tiers parmi les plus récentes. */
  function choose(list, n = 6) {
    const top = rank(list).map((r) => r.m).slice(0, Math.ceil(n * 2 / 3)), id = new Set(top.map((m) => m.id));
    return [...top, ...films(list).filter((m) => !id.has(m.id)).sort((a, b) => b.at.localeCompare(a.at)).slice(0, n - top.length)];
  }
  /** Ce que la légende demande de faire, avec le mot à écrire s'il y en a un. */
  function cta(cap) {
    const t = String(cap || "").replace(/#[^\s#]+/g, " "), key = /(?:comment(?:e[zr]?)?|[ée]cri(?:s|vez|re)|tape[zr]?|drop|type)(?:[ -]?moi)?\s+(?:le mot\s+|the word\s+|juste\s+|just\s+)?["«“'‘]?\s*(\p{Lu}[\p{Lu}\d]{1,19})(?![\p{Ll}])/iu.exec(t);
    if (key && key[1] === key[1].toUpperCase() && /\p{Lu}{2}/u.test(key[1]) && !(/^comment\s/i.test(key[0]) && /^(?:..|SEO|PME|TPE|LES|DES|UNE|MES|VOS)$/.test(key[1]))) return { type: "mot", label: "Commenter un mot précis", word: key[1] };
    const l = [["bio", "Lien en bio", /lien (?:en|dans (?:la|ma)) bio|link in (?:my |the )?bio/i], ["mp", "Message privé", /\bdm\b|message priv[ée]|en mp\b/i], ["suivre", "S'abonner", /abonne|\bfollow\b|suis[ -]moi|suivez/i], ["garder", "Enregistrer ou partager", /enregistre|\bsave\b|partage|\bshare\b|\btag(?:ue|uez)?\b/i], ["libre", "Commenter librement", /commente[zr]?\b|en commentaire|comment (?:below|your|down|if)\b|drop a comment/i]].find((x) => x[2].test(t));
    return l ? { type: l[0], label: l[1], word: "" } : /\?\s*$/.test(t.trim()) ? { type: "question", label: "Poser une question", word: "" } : { type: "", label: "Aucun appel dans la légende", word: "" };
  }
  /** Répartition des appels à l'action, avec les vues types de chacun. */
  function ctas(list) {
    const by = {}; films(list).forEach((m) => { const c = cta(m.cap), g = by[c.type] ||= { ...c, n: 0, l: [], words: [] }; g.n++; g.l.push(weight(m)); if (c.word && !g.words.includes(c.word)) g.words.push(c.word); });
    return Object.values(by).map((g) => ({ ...g, share: g.n / Math.max(1, films(list).length), views: median(g.l) })).sort((a, b) => b.n - a.n);
  }

  // ---------------------------------------------------------- images clés
  /** Instants à regarder : serrés au début et à la fin, là où se jouent l'accroche et l'appel à l'action. */
  function times(d) {
    if (!(d > .2) || !isFinite(d)) return [];
    const n = d <= 9 ? 12 : d <= 45 ? 24 : 36, end = Math.max(.1, d - .15), out = [];
    if (d <= 9) for (let i = 0; i < n; i++) out.push(.05 + (end - .05) * i / (n - 1));
    else { const a = [.05, .6, 1.2, 2, 3], z = [d - 3.2, d - 2.1, d - 1.1, end], m = n - a.length - z.length, from = 3, to = d - 3.2; out.push(...a); for (let i = 1; i <= m; i++) out.push(from + (to - from) * i / (m + 1)); out.push(...z); }
    return out.map((t) => Math.round(t * 100) / 100);
  }
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const on = (el, ok, ms) => new Promise((yes, no) => { const t = setTimeout(() => end(no, new Error("délai")), ms), good = () => end(yes), bad = () => end(no, new Error("lecture")); function end(f, x) { clearTimeout(t); el.removeEventListener(ok, good); el.removeEventListener("error", bad); f(x); } el.addEventListener(ok, good); el.addEventListener("error", bad); });
  const jpeg = (c, q = .8) => { const s = c.toDataURL("image/jpeg", q); if (!s.startsWith("data:image/jpeg")) throw new Error("image"); return s.slice(s.indexOf(",") + 1); };
  /** La même image, allégée jusqu'à tenir dans la limite d'une réponse de connecteur. */
  const light = (c, max, q = .8) => { let s = jpeg(c, q); while (max && s.length > max && q > .2) s = jpeg(c, q -= .1); if (max && s.length > max) throw new Error("image trop lourde"); return s; };
  /** Planches de douze images, prêtes à être envoyées. La vidéo ne quitte pas l'appareil : seules ces images partent. */
  async function sheets(blob, step = () => {}, { width = 320, max = 0 } = {}) {
    const url = URL.createObjectURL(blob), v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.className = "ghostvid"; document.body.append(v);
    try {
      const ready = on(v, "loadeddata", 30000); v.src = url; v.load(); await ready;
      if (!isFinite(v.duration)) { const s = on(v, "seeked", 15000); v.currentTime = 1e7; await s; }
      try { await Promise.race([v.play(), wait(1500)]); } catch (e) { /* lecture automatique refusée : le déplacement suffit souvent */ } v.pause();
      const dur = v.duration, T = times(dur), W = width, H = Math.round(Math.min(569, Math.max(180, W * (v.videoHeight || 16) / (v.videoWidth || 9)))), out = []; if (!T.length || !v.videoWidth) throw new Error("durée"); let lum = 0;
      for (let i = 0; i < T.length; i += 12) {
        const part = T.slice(i, i + 12), c = document.createElement("canvas"), rows = Math.ceil(part.length / 4); c.width = W * 4; c.height = H * rows; const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height);
        for (let k = 0; k < part.length; k++) {
          const s = on(v, "seeked", 12000); v.currentTime = Math.min(part[k], Math.max(0, dur - .05)); await s; if (v.requestVideoFrameCallback) await Promise.race([new Promise((ok) => v.requestVideoFrameCallback(ok)), wait(120)]);
          const x = k % 4 * W, y = Math.floor(k / 4) * H, r = Math.min(W / v.videoWidth, H / v.videoHeight), w = v.videoWidth * r, h = v.videoHeight * r; g.drawImage(v, x + (W - w) / 2, y + (H - h) / 2, w, h);
          const px = g.getImageData(x + W / 2 - 40, y + H / 2 - 40, 80, 80).data; for (let p = 0; p < px.length; p += 64) lum = Math.max(lum, px[p], px[p + 1], px[p + 2]);
          const t = part[k].toFixed(1).replace(".", ",") + " s"; g.font = "600 17px sans-serif"; g.fillStyle = "rgba(0,0,0,.78)"; g.fillRect(x + 4, y + 4, g.measureText(t).width + 12, 24); g.fillStyle = "#fff"; g.fillText(t, x + 10, y + 22); step((i + k + 1) / T.length);
        }
        out.push(light(c, max));
      }
      if (lum < 12) throw new Error("noir"); // l'appareil n'a pas décodé la vidéo
      return { sheets: out, dur: Math.round(dur * 10) / 10 };
    } finally { v.removeAttribute("src"); v.load(); v.remove(); URL.revokeObjectURL(url); }
  }
  /** Image de couverture seule, quand Instagram ne donne pas la vidéo. */
  async function cover(src, max = 0) {
    const i = new Image(); const ok = on(i, "load", 20000); i.src = src; await ok; const c = document.createElement("canvas"), r = Math.min(1, 720 / i.naturalWidth); c.width = Math.round(i.naturalWidth * r); c.height = Math.round(i.naturalHeight * r); const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); return light(c, max, .85);
  }
  return { median, weight, stats, rank, choose, cta, ctas, times, sheets, cover, films };
})();
if (typeof module !== "undefined") module.exports = INSPIRE;
