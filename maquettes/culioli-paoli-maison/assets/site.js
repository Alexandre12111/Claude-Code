/* Culioli-Paoli · Univers E « Maison » · interactions
   GSAP + ScrollTrigger + Lenis + Three.js r128 (CDN). Idempotent : peut être relancé
   après un changement de page dans la version fichier unique. */
(function () {
  "use strict";
  if (window.__siteDestroy) { try { window.__siteDestroy(); } catch (e) {} }

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var G = window.gsap, ST = window.ScrollTrigger, T3 = window.THREE;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var motion = !!(G && ST) && !reduce;
  var off = [];
  var on = function (el, ev, fn, opt) { if (!el) return; el.addEventListener(ev, fn, opt); off.push(function () { el.removeEventListener(ev, fn, opt); }); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var EZ = "power3.out", EZL = "power2.inOut";
  if (G && ST) G.registerPlugin(ST);
  root.classList.add("js");
  if (!motion) root.classList.remove("js");

  var glOK = (function () {
    if (!T3) return false;
    try { var c = document.createElement("canvas"); return !!(c.getContext("webgl") || c.getContext("experimental-webgl")); } catch (e) { return false; }
  })();

  /* ---------- Défilement fluide ---------- */
  var lenis = null;
  if (motion && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on("scroll", ST.update);
    var raf = function (t) { lenis.raf(t * 1000); };
    G.ticker.add(raf); G.ticker.lagSmoothing(0);
    off.push(function () { G.ticker.remove(raf); lenis.destroy(); });
  }

  /* ---------- En-tête ---------- */
  var hd = $(".hd"), lastY = 0;
  var onScroll = function () {
    var y = window.scrollY || 0;
    if (hd) {
      hd.classList.toggle("is-solid", y > 30);
      hd.classList.toggle("is-hidden", y > 520 && y > lastY && !root.classList.contains("menu-open"));
    }
    lastY = y;
  };
  on(window, "scroll", onScroll, { passive: true }); onScroll();

  /* ---------- Menu mobile ---------- */
  var mb = $(".hd-menu"), mn = $("#mnav");
  var setMenu = function (open) {
    if (!mb || !mn) return;
    mb.setAttribute("aria-expanded", open ? "true" : "false");
    root.classList.toggle("menu-open", open);
    if (open) { mn.hidden = false; if (lenis) lenis.stop(); if (motion) G.fromTo($$("li, .mnav-f", mn), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.05, ease: EZ }); }
    else { mn.hidden = true; if (lenis) lenis.start(); }
  };
  on(mb, "click", function () { setMenu(mb.getAttribute("aria-expanded") !== "true"); });
  on(document, "keydown", function (e) { if (e.key === "Escape" && root.classList.contains("menu-open")) setMenu(false); });

  /* ---------- Urgence ---------- */
  var dlg = $("#urgence");
  if (dlg) {
    $$("[data-urgence]").forEach(function (b) { on(b, "click", function () {
      setMenu(false);
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
      if (lenis) lenis.stop();
      if (motion) G.fromTo(dlg, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: EZ });
    }); });
    on(dlg, "close", function () { if (lenis) lenis.start(); });
    on(dlg, "click", function (e) { if (e.target === dlg) dlg.close(); });
    $$("[data-urg-close]").forEach(function (b) { on(b, "click", function () { dlg.close(); }); });
    off.push(function () { try { if (dlg.open) dlg.close(); } catch (e) {} });
  }

  /* ---------- Navigation : fondu crème ---------- */
  var go = function (href) { if (window.__SPA) { window.__SPA(href); } else window.location.href = href; };
  $$("a[href]").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!/^[a-z0-9\-]+\.html(#[a-z0-9\-]+)?$/i.test(href) || a.target) return;
    on(a, "click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault(); setMenu(false);
      if (!motion) { go(href); return; }
      root.classList.add("is-leaving");
      setTimeout(function () { go(href); setTimeout(function () { root.classList.remove("is-leaving"); }, 60); }, 560);
    });
  });
  on(window, "pageshow", function (e) { if (e.persisted) root.classList.remove("is-leaving"); });

  /* ---------- Titres révélés ligne par ligne ---------- */
  var splitLines = function (el) {
    if (el.__lines) return el.__lines;
    var html = el.innerHTML, tmp = document.createElement("div"), words = [];
    /* découpe en mots en gardant les balises inline (em, br, strong) */
    var walk = function (node, wrap) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { words.push({ sp: true }); return; }
            words.push({ w: w, wrap: wrap });
          });
        } else if (n.nodeName === "BR") words.push({ br: true });
        else walk(n, (wrap || []).concat([n.nodeName.toLowerCase()]));
      });
    };
    tmp.innerHTML = html; walk(tmp, []);
    el.innerHTML = "";
    var spans = [];
    words.forEach(function (o) {
      if (o.sp) { el.appendChild(document.createTextNode(" ")); return; }
      if (o.br) { var b = document.createElement("br"); el.appendChild(b); spans.push(b); return; }
      var s = document.createElement("span"); s.style.display = "inline-block";
      var inner = o.w; (o.wrap || []).slice().reverse().forEach(function (t) { inner = "<" + t + ">" + inner + "</" + t + ">"; });
      s.innerHTML = inner; el.appendChild(s); spans.push(s);
    });
    var lines = [], cur = null, top = null;
    spans.forEach(function (s) {
      if (s.nodeName === "BR") { cur = null; top = null; return; }
      var t = s.offsetTop;
      if (cur === null || Math.abs(t - top) > 4) { cur = []; lines.push(cur); top = t; }
      cur.push(s);
    });
    el.innerHTML = "";
    lines.forEach(function (ln) {
      var o = document.createElement("span"); o.className = "ln";
      var i = document.createElement("span");
      ln.forEach(function (s, k) { i.innerHTML += (k ? " " : "") + s.innerHTML; });
      o.appendChild(i); el.appendChild(o);
    });
    el.__lines = $$(".ln > span", el);
    el.__html = html;
    return el.__lines;
  };

  var whenFonts = function (fn) { if (document.fonts && document.fonts.ready) document.fonts.ready.then(fn); else setTimeout(fn, 300); };

  if (motion) {
    whenFonts(function () {
      $$("[data-lines]").forEach(function (el) {
        var ls = splitLines(el);
        G.fromTo(ls, { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, duration: 1.35, stagger: 0.09, ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
      $$("[data-rv]").forEach(function (el) {
        G.to(el, { opacity: 1, y: 0, duration: 1.2, ease: EZ, scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      });
      ST.refresh();
    });
    off.push(function () { $$("[data-lines]").forEach(function (el) { if (el.__html) { el.innerHTML = el.__html; el.__lines = null; } }); });
  }

  /* ---------- Photographies : la marge s'ouvre au défilement ---------- */
  if (motion) {
    $$("[data-bleed]").forEach(function (f) {
      var inner = $(".bleed-in", f), img = $("img", inner);
      if (window.innerWidth > 900) {
        var g = getComputedStyle(document.documentElement).getPropertyValue("--gut");
        var px = parseFloat(getComputedStyle($(".wrap") || document.body).paddingLeft) || 40;
        G.fromTo(inner, { clipPath: "inset(6% " + px + "px 6% " + px + "px)" }, { clipPath: "inset(0% 0px 0% 0px)", ease: "none",
          scrollTrigger: { trigger: f, start: "top 90%", end: "top 15%", scrub: 0.6 } });
      }
      G.fromTo(img, { yPercent: -9 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true } });
    });
    $$("[data-band] img").forEach(function (img) {
      G.fromTo(img, { yPercent: -10, scale: 1.04 }, { yPercent: 0, scale: 1, ease: "none", scrollTrigger: { trigger: img.parentNode, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }

  /* ---------- Index des expertises : aperçu photographique ---------- */
  $$(".ix").forEach(function (ix) {
    var pics = $$(".ix-pv img", ix), links = $$(".ix-list a", ix);
    var show = function (k) { pics.forEach(function (p, i) { p.classList.toggle("is-on", i === k); }); };
    show(0);
    links.forEach(function (a, k) { on(a, "pointerenter", function () { show(k); }); on(a, "focus", function () { show(k); }); });
  });

  /* ---------- Outils WebGL ---------- */
  var lin = function (hex) { return new T3.Color(hex).convertSRGBToLinear(); };
  var makeRenderer = function (host, alpha) {
    var r = new T3.WebGLRenderer({ antialias: true, alpha: !!alpha, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    r.outputEncoding = T3.sRGBEncoding;
    r.shadowMap.enabled = true; r.shadowMap.type = T3.PCFSoftShadowMap;
    if (alpha) r.setClearColor(0x000000, 0);
    host.appendChild(r.domElement);
    return r;
  };
  var grain = function (ctx, w, h, amt, alpha) {
    var d = ctx.getImageData(0, 0, w, h), p = d.data;
    for (var i = 0; i < p.length; i += 4) { var n = (Math.random() - 0.5) * amt; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
    ctx.putImageData(d, 0, 0);
  };
  var loop = function (sec, fn) {
    var vis = false, id = 0, t0 = performance.now();
    var tick = function (now) { id = requestAnimationFrame(tick); if (vis) fn((now - t0) / 1000); };
    id = requestAnimationFrame(tick);
    var io = new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { rootMargin: "120px" });
    io.observe(sec);
    off.push(function () { cancelAnimationFrame(id); io.disconnect(); });
  };

  /* ---------- Péristyle puis salle d'audience : la caméra franchit la porte au fil du défilement ---------- */
  var smooth = function (a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var keyed = function (P, V, p) {
    if (p <= P[0]) return V[0];
    for (var i = 1; i < P.length; i++) if (p <= P[i]) { var t = (p - P[i - 1]) / (P[i] - P[i - 1]); t = t * t * (3 - 2 * t); return V[i - 1] + (V[i] - V[i - 1]) * t; }
    return V[V.length - 1];
  };
  /* textures dessinées : bois, lambris, parquet, caissons, médaillon */
  var cvs = function (w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  var texOf = function (c, rx, ry, r) {
    var t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx || 1, ry || 1);
    if (r) t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); return t;
  };
  var woodFill = function (x, w, h, base, lines) {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (var i = 0; i < lines; i++) {
      var yy = Math.random() * h; x.strokeStyle = "rgba(" + (Math.random() < 0.5 ? "40,24,10" : "255,230,190") + "," + (0.02 + Math.random() * 0.035) + ")";
      x.lineWidth = 1 + Math.random() * 2; x.beginPath(); x.moveTo(0, yy);
      for (var xx = 0; xx <= w; xx += 40) x.lineTo(xx, yy + Math.sin(xx * 0.004 + i) * 1.2);
      x.stroke();
    }
  };
  var panelCanvas = function (base, n) {
    var c = cvs(1024, 512), x = c.getContext("2d"); woodFill(x, 1024, 512, base, 120);
    var pw = 1024 / n;
    for (var i = 0; i < n; i++) {
      var px = i * pw + 26, py = 40, ww = pw - 52, hh = 512 - 80;
      x.strokeStyle = "rgba(30,18,6,.45)"; x.lineWidth = 5; x.strokeRect(px, py, ww, hh);
      x.strokeStyle = "rgba(255,232,196,.22)"; x.lineWidth = 3; x.strokeRect(px + 7, py + 7, ww - 14, hh - 14);
      x.fillStyle = "rgba(30,18,6,.06)"; x.fillRect(px + 18, py + 18, ww - 36, hh - 36);
    }
    x.fillStyle = "rgba(30,18,6,.35)"; x.fillRect(0, 0, 1024, 6); x.fillRect(0, 506, 1024, 6);
    return c;
  };

  function courtroom(scene, r, wz) {
    var ROOM = new T3.Group(), k; scene.add(ROOM);
    var Z0 = wz - 0.4, LEN = 27, Z1 = Z0 - LEN, W = 8, RH = 8.6, zc = Z0 - LEN / 2;
    var M = function (o) { return new T3.MeshStandardMaterial(o); };
    var oakC = cvs(512, 512); woodFill(oakC.getContext("2d"), 512, 512, "#A07C55", 160);
    var oak = M({ map: texOf(oakC, 1, 1, r), roughness: 0.5, metalness: 0 });
    var dark = M({ color: lin("#5E4430"), roughness: 0.6 });
    var leather = M({ color: lin("#6A2419"), roughness: 0.62 });
    var plaster = M({ color: lin("#EFE8DC"), roughness: 0.95 });
    var robe = M({ color: lin("#1F1D1A"), roughness: 0.85 });
    var head = M({ color: lin("#E2D9CB"), roughness: 0.9 });
    var white = M({ color: lin("#F7F3EA"), roughness: 0.8 });
    var brass = M({ color: lin("#B38C52"), roughness: 0.32, metalness: 0.85 });
    var box = function (w, h, d, m, x, y, z, cast, recv) {
      var o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x, y, z);
      o.castShadow = cast !== false; o.receiveShadow = recv !== false; ROOM.add(o); return o;
    };
    var panelMat = function (len, base, n) { var t = texOf(panelCanvas(base, n || 4), len / 3.2, 1, r); return M({ map: t, roughness: 0.55 }); };

    /* sol en parquet, tapis rouge dans l'allée */
    var pc = cvs(1024, 1024), px = pc.getContext("2d");
    for (var i = 0; i < 16; i++) for (var j = 0; j < 4; j++) {
      var tone = 120 + Math.random() * 28;
      px.fillStyle = "rgb(" + (tone + 34 | 0) + "," + (tone | 0) + "," + (tone - 38 | 0) + ")";
      var off = (i % 2) * 128; px.fillRect(j * 256 + off - 256, i * 64, 256, 64); px.fillRect(j * 256 + off, i * 64, 256, 64);
    }
    px.strokeStyle = "rgba(40,24,10,.35)"; px.lineWidth = 2;
    for (i = 0; i <= 16; i++) { px.beginPath(); px.moveTo(0, i * 64); px.lineTo(1024, i * 64); px.stroke(); }
    for (i = 0; i < 16; i++) for (j = 0; j <= 4; j++) { var xo = j * 256 + (i % 2) * 128; px.beginPath(); px.moveTo(xo, i * 64); px.lineTo(xo, i * 64 + 64); px.stroke(); }
    grain(px, 1024, 1024, 12);
    var floor = new T3.Mesh(new T3.PlaneGeometry(2 * W, LEN), M({ map: texOf(pc, 2 * W / 4, LEN / 4, r), roughness: 0.42 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.012, zc); floor.receiveShadow = true; ROOM.add(floor);
    var carpet = new T3.Mesh(new T3.PlaneGeometry(1.7, 12.2), M({ color: lin("#6A2419"), roughness: 1 }));
    carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.02, Z0 - 6.1); carpet.receiveShadow = true; ROOM.add(carpet);

    /* murs : lambris bas, enduit clair, corniche */
    [-1, 1].forEach(function (s) {
      box(0.4, RH, LEN, plaster, s * (W + 0.2), RH / 2, zc);
      box(0.12, 2.7, LEN, panelMat(LEN, "#9C7A52", 4), s * (W - 0.06), 1.35, zc, false);
      box(0.3, 0.22, LEN, dark, s * (W - 0.1), 2.78, zc, false);
      box(0.5, 0.4, LEN, plaster, s * (W - 0.2), RH - 0.2, zc, false);
      /* hautes fenêtres : vitrage lumineux et meneaux */
      for (var k = 0; k < 4; k++) {
        var wz2 = Z0 - 4.4 - k * 6.1;
        var g = new T3.Mesh(new T3.PlaneGeometry(2.2, 3.4), new T3.MeshBasicMaterial({ color: lin("#FFF9EE") }));
        g.position.set(s * (W - 0.01), 5.6, wz2); g.rotation.y = -s * Math.PI / 2; ROOM.add(g);
        box(0.08, 3.6, 0.14, dark, s * (W - 0.04), 5.6, wz2, false);
        box(0.08, 0.1, 2.3, dark, s * (W - 0.04), 5.9, wz2, false);
        box(0.3, 0.14, 2.6, plaster, s * (W - 0.12), 3.84, wz2, false);
      }
    });
    /* lambris du mur d'entrée, côté salle */
    [-1, 1].forEach(function (s) { box(6.6, 2.7, 0.12, panelMat(6.6, "#9C7A52", 2), s * 4.7, 1.35, Z0 - 0.06, false); });
    /* mur du fond : grand lambris sombre, panneau central et médaillon */
    box(2 * W, RH, 0.4, plaster, 0, RH / 2, Z1 - 0.2);
    box(2 * W, 4.6, 0.14, panelMat(2 * W, "#80603E", 5), 0, 2.3, Z1 + 0.07, false);
    box(5.4, 6.4, 0.2, panelMat(5.4, "#715234", 2), 0, 3.6, Z1 + 0.16, false);
    box(5.8, 0.36, 0.5, dark, 0, 6.95, Z1 + 0.25, false);
    [-3.4, 3.4, -6.4, 6.4].forEach(function (xx) { box(0.6, RH - 0.4, 0.3, plaster, xx, (RH - 0.4) / 2, Z1 + 0.15, false); });
    var mc = cvs(512, 512), mx = mc.getContext("2d");
    var mg = mx.createRadialGradient(220, 200, 40, 256, 256, 256); mg.addColorStop(0, "#E9CF9C"); mg.addColorStop(1, "#9C7740");
    mx.fillStyle = mg; mx.beginPath(); mx.arc(256, 256, 252, 0, Math.PI * 2); mx.fill();
    mx.strokeStyle = "rgba(50,32,10,.8)"; mx.lineWidth = 7; mx.beginPath(); mx.arc(256, 256, 226, 0, Math.PI * 2); mx.stroke();
    mx.lineWidth = 9; mx.beginPath(); mx.moveTo(256, 120); mx.lineTo(256, 400); mx.moveTo(136, 168); mx.lineTo(376, 168); mx.moveTo(196, 404); mx.lineTo(316, 404); mx.stroke();
    mx.lineWidth = 4;
    [136, 376].forEach(function (cx0) {
      mx.beginPath(); mx.moveTo(cx0, 168); mx.lineTo(cx0 - 44, 286); mx.moveTo(cx0, 168); mx.lineTo(cx0 + 44, 286); mx.stroke();
      mx.beginPath(); mx.arc(cx0, 280, 50, 0.1, Math.PI - 0.1); mx.stroke();
    });
    mx.beginPath(); mx.arc(256, 116, 12, 0, Math.PI * 2); mx.fillStyle = "rgba(50,32,10,.85)"; mx.fill();
    var med = new T3.Mesh(new T3.CylinderGeometry(1.05, 1.05, 0.08, 96), [brass, M({ map: texOf(mc), roughness: 0.38, metalness: 0.75 }), brass]);
    med.rotation.x = Math.PI / 2; med.position.set(0, 5.0, Z1 + 0.32); ROOM.add(med);

    /* plafond à caissons, qui garde la salle dans la pénombre */
    var cc = cvs(512, 512), cx2 = cc.getContext("2d"); cx2.fillStyle = "#EEE7DB"; cx2.fillRect(0, 0, 512, 512);
    cx2.fillStyle = "rgba(90,75,55,.10)"; cx2.fillRect(40, 40, 432, 432);
    cx2.strokeStyle = "rgba(90,75,55,.35)"; cx2.lineWidth = 4; cx2.strokeRect(40, 40, 432, 432); cx2.strokeRect(70, 70, 372, 372);
    var ceil = new T3.Mesh(new T3.BoxGeometry(2 * W + 0.8, 0.3, LEN + 0.4), M({ map: texOf(cc, 2 * W / 2.6, LEN / 2.6), roughness: 0.95 }));
    ceil.position.set(0, RH + 0.15, zc); ceil.castShadow = true; ceil.receiveShadow = true; ROOM.add(ceil);
    for (k = 0; k < 8; k++) box(2 * W, 0.34, 0.3, plaster, 0, RH - 0.17, Z0 - 1.6 - k * 3.4, false);

    /* lustres en globe */
    var lamps = [];
    [Z0 - 5.5, Z0 - 12.5, Z0 - 19.5].forEach(function (lz) {
      var gl = new T3.Mesh(new T3.SphereGeometry(0.34, 32, 16), new T3.MeshBasicMaterial({ color: lin("#FFF2DA") }));
      gl.position.set(0, 6.3, lz); ROOM.add(gl);
      var cab = new T3.Mesh(new T3.CylinderGeometry(0.012, 0.012, RH - 6.6, 6), dark); cab.position.set(0, 6.6 + (RH - 6.6) / 2, lz); ROOM.add(cab);
      var ring = new T3.Mesh(new T3.TorusGeometry(0.36, 0.02, 8, 48), brass); ring.rotation.x = Math.PI / 2; ring.position.set(0, 6.55, lz); ROOM.add(ring);
      var pl = new T3.PointLight(lin("#FFE2BA"), 0.42, 16, 2); pl.position.set(0, 6.1, lz); ROOM.add(pl); lamps.push(pl);
    });
    /* lumière rasante d'une fenêtre : ombres portées du mobilier */
    var spot = new T3.SpotLight(lin("#FFF0DA"), 0.75, 40, 0.95, 0.85, 1.2);
    spot.position.set(6.6, 8.1, Z0 - 9); spot.target.position.set(-3, 0, Z0 - 15);
    spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0006; spot.shadow.camera.near = 1; spot.shadow.camera.far = 40;
    ROOM.add(spot); ROOM.add(spot.target);

    /* ombres de contact */
    var bc = cvs(128, 128), bx = bc.getContext("2d"), bg = bx.createRadialGradient(64, 64, 10, 64, 64, 64);
    bg.addColorStop(0, "rgba(30,20,10,.55)"); bg.addColorStop(1, "rgba(30,20,10,0)"); bx.fillStyle = bg; bx.fillRect(0, 0, 128, 128);
    var blobM = new T3.MeshBasicMaterial({ map: new T3.CanvasTexture(bc), transparent: true, depthWrite: false });
    var blob = function (w, d, x, z, y) { var b = new T3.Mesh(new T3.PlaneGeometry(w, d), blobM); b.rotation.x = -Math.PI / 2; b.position.set(x, (y || 0) + 0.03, z); ROOM.add(b); };

    /* estrade, tribune et sièges du tribunal */
    var ez = Z1 + 2.6;
    box(13.4, 0.9, 5.2, oak, 0, 0.45, ez);
    box(13.4, 0.45, 0.6, dark, 0, 0.225, ez + 2.9);
    blob(14.5, 1.6, 0, ez + 3.1);
    var trib = box(10.8, 1.08, 0.9, panelMat(10.8, "#8E6A44", 6), 0, 0.9 + 0.54, ez + 1.7);
    box(11.2, 0.09, 1.2, dark, 0, 0.9 + 1.12, ez + 1.62);
    box(10.8, 0.12, 0.2, brass, 0, 0.9 + 0.12, ez + 2.18, false);
    var figure = function (x, y, z, tall) {
      var g = new T3.Group(); g.position.set(x, y, z); ROOM.add(g);
      var body = new T3.Mesh(new T3.LatheGeometry([new T3.Vector2(0.001, 0), new T3.Vector2(0.38, 0), new T3.Vector2(0.36, 0.45), new T3.Vector2(0.3, 0.78), new T3.Vector2(0.24, 0.86), new T3.Vector2(0.1, 0.92), new T3.Vector2(0.001, 0.93)], 40), robe);
      body.castShadow = true; g.add(body);
      var hd = new T3.Mesh(new T3.SphereGeometry(0.15, 32, 16), head); hd.position.y = 1.1; hd.scale.y = 1.15; hd.castShadow = true; g.add(hd);
      var nk = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.07, 0.14, 16), head); nk.position.y = 0.96; g.add(nk);
      var jab = new T3.Mesh(new T3.BoxGeometry(0.12, 0.2, 0.02), white); jab.position.set(0, 0.78, 0.29); jab.rotation.x = -0.25; g.add(jab);
      g.scale.setScalar(tall ? 1.3 : 1.24);
      return g;
    };
    [-2.7, 0, 2.7].forEach(function (xx) {
      var hgt = xx === 0 ? 2.7 : 2.3, cz = ez - 0.2;
      box(0.9, 0.12, 0.8, dark, xx, 0.9 + 0.55, cz);
      box(0.98, hgt, 0.16, leather, xx, 0.9 + 0.55 + hgt / 2, cz - 0.42);
      box(1.08, 0.12, 0.22, dark, xx, 0.9 + 0.55 + hgt + 0.06, cz - 0.42);
      box(0.08, 0.6, 0.7, dark, xx - 0.48, 0.9 + 0.85, cz);
      box(0.08, 0.6, 0.7, dark, xx + 0.48, 0.9 + 0.85, cz);
      figure(xx, 0.9 + 0.62, cz + 0.1, xx === 0);
    });
    /* ministère public à gauche, greffe à droite */
    [[-1, "parquet"], [1, "greffe"]].forEach(function (d) {
      var s = d[0], xx = s * 5.6, zz = Z1 + 8.6;
      box(3.6, 0.42, 2.6, oak, xx, 0.21, zz);
      blob(4.2, 3.2, xx, zz);
      box(3.2, 1.1, 0.6, panelMat(3.2, "#7A5634", 2), xx, 0.42 + 0.55, zz + 0.6);
      box(3.4, 0.07, 0.9, dark, xx, 0.42 + 1.13, zz + 0.55);
      box(0.8, 1.5, 0.12, leather, xx, 0.42 + 1.2, zz - 0.75);
      figure(xx, 0.42 + 0.5, zz - 0.35);
    });
    /* la barre : pupitre face au tribunal */
    var bz = Z1 + 12.4;
    box(2.3, 1.05, 0.08, panelMat(2.3, "#7A5634", 1), 0, 0.55, bz);
    box(2.5, 0.08, 0.42, dark, 0, 1.12, bz + 0.1);
    box(0.1, 1.1, 0.1, dark, -1.15, 0.55, bz + 0.12); box(0.1, 1.1, 0.1, dark, 1.15, 0.55, bz + 0.12);
    blob(3, 1.4, 0, bz + 0.2);
    /* tables des avocats */
    [-1, 1].forEach(function (s) {
      var xx = s * 4.4, zz = bz + 1.2;
      box(3.4, 0.08, 1.1, oak, xx, 0.78, zz);
      box(3.3, 0.7, 0.06, dark, xx, 0.4, zz - 0.5);
      blob(4, 1.8, xx, zz);
      [-0.9, 0.9].forEach(function (o) { box(0.5, 0.06, 0.5, dark, xx + o, 0.48, zz + 0.75); box(0.5, 0.7, 0.06, leather, xx + o, 0.85, zz + 1.0); });
    });
    /* balustrade entre le public et la cour */
    var balZ = Z0 - 10.4, balG = new T3.CylinderGeometry(0.045, 0.06, 0.82, 12), balN = 0, inst;
    var posts = [];
    [-1, 1].forEach(function (s) { for (var xb = 1.1; xb < W - 0.2; xb += 0.32) posts.push(s * xb); });
    inst = new T3.InstancedMesh(balG, dark, posts.length);
    var dm = new T3.Object3D();
    posts.forEach(function (xb, n) { dm.position.set(xb, 0.45, balZ); dm.updateMatrix(); inst.setMatrixAt(n, dm.matrix); });
    inst.castShadow = true; ROOM.add(inst);
    [-1, 1].forEach(function (s) { box(W - 0.9, 0.1, 0.18, oak, s * (W + 1.1) / 2, 0.9, balZ); box(W - 0.9, 0.06, 0.14, dark, s * (W + 1.1) / 2, 0.06, balZ); });
    /* bancs du public */
    for (k = 0; k < 4; k++) {
      var rz = Z0 - 2.4 - k * 1.85;
      [-1, 1].forEach(function (s) {
        var xx = s * 4.4;
        box(5.6, 0.07, 0.48, oak, xx, 0.46, rz);
        box(5.6, 0.62, 0.06, oak, xx, 0.84, rz + 0.27);
        box(0.08, 0.95, 0.6, dark, xx - 2.82, 0.48, rz + 0.04); box(0.08, 0.95, 0.6, dark, xx + 2.82, 0.48, rz + 0.04);
        blob(6, 1, xx, rz + 0.1);
      });
    }
    return { lamps: lamps, Z0: Z0, Z1: Z1 };
  }

  function peristyle(sec) {
    var host = $(".hx-gl", sec);
    var r = makeRenderer(host, false);
    var scene = new T3.Scene(), BG = lin("#ECE6DB");
    scene.background = BG; scene.fog = new T3.Fog(BG, 16, 74);
    var cam = new T3.PerspectiveCamera(30, 1, 0.1, 200);
    var tour = motion;
    if (tour) sec.classList.add("is-tour");

    var stone = new T3.MeshStandardMaterial({ color: lin("#F3EFE7"), roughness: 0.9, metalness: 0 });
    var stone2 = new T3.MeshStandardMaterial({ color: lin("#EEE9E0"), roughness: 0.93 });

    /* sol : dalles de pierre */
    var cv = document.createElement("canvas"); cv.width = cv.height = 1024;
    var x = cv.getContext("2d");
    x.fillStyle = "#EFEAE1"; x.fillRect(0, 0, 1024, 1024);
    for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { x.fillStyle = "rgba(120,105,85," + (0.015 + Math.random() * 0.03) + ")"; x.fillRect(i * 256, j * 256, 256, 256); }
    grain(x, 1024, 1024, 10);
    x.strokeStyle = "rgba(90,78,62,.16)"; x.lineWidth = 2;
    for (var k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(k * 256, 0); x.lineTo(k * 256, 1024); x.stroke(); x.beginPath(); x.moveTo(0, k * 256); x.lineTo(1024, k * 256); x.stroke(); }
    var ftex = new T3.CanvasTexture(cv); ftex.encoding = T3.sRGBEncoding; ftex.wrapS = ftex.wrapT = T3.RepeatWrapping;
    ftex.repeat.set(60 / 6.4, 140 / 6.4); ftex.anisotropy = r.capabilities.getMaxAnisotropy();
    var floor = new T3.Mesh(new T3.PlaneGeometry(60, 140), new T3.MeshStandardMaterial({ map: ftex, roughness: 0.82, color: 0xffffff }));
    floor.rotation.x = -Math.PI / 2; floor.position.z = -40; floor.receiveShadow = true; scene.add(floor);

    /* fût cannelé */
    var H = 6.4, R = 0.34;
    var shaftG = new T3.CylinderGeometry(R * 0.94, R, H, 96, 1, false);
    var pa = shaftG.attributes.position;
    for (var v = 0; v < pa.count; v++) {
      var px = pa.getX(v), pz = pa.getZ(v), a = Math.atan2(pz, px), rr = Math.sqrt(px * px + pz * pz);
      var f = 1 - 0.05 * Math.pow(Math.abs(Math.cos(a * 10)), 0.6);
      pa.setX(v, Math.cos(a) * rr * f); pa.setZ(v, Math.sin(a) * rr * f);
    }
    shaftG.computeVertexNormals();
    var baseG = new T3.BoxGeometry(1.0, 0.3, 1.0), torG = new T3.CylinderGeometry(R * 1.25, R * 1.3, 0.18, 64), capG = new T3.BoxGeometry(1.0, 0.24, 1.0), echG = new T3.CylinderGeometry(R * 1.35, R * 0.98, 0.2, 64);
    var SP = 3.2, N = 16, X = 3.1, top = 0.3 + 0.18 + H + 0.2 + 0.24;
    var add = function (g, m, px, py, pz) { var o = new T3.Mesh(g, m); o.position.set(px, py, pz); o.castShadow = true; o.receiveShadow = true; scene.add(o); return o; };
    for (var c = 0; c < N; c++) {
      var z = 6 - c * SP;
      [-X, X].forEach(function (cx) {
        add(baseG, stone2, cx, 0.15, z); add(torG, stone, cx, 0.39, z);
        add(shaftG, stone, cx, 0.48 + H / 2, z);
        add(echG, stone, cx, 0.48 + H + 0.1, z); add(capG, stone2, cx, 0.48 + H + 0.32, z);
      });
      add(new T3.BoxGeometry(2 * X, 0.42, 0.36), stone2, 0, top + 0.6, z);
    }
    var len = N * SP + 2, zc = 6 - (N - 1) * SP / 2;
    [-X, X].forEach(function (cx) { add(new T3.BoxGeometry(1.1, 0.8, len), stone2, cx, top + 0.4 + 0.04, zc); add(new T3.BoxGeometry(1.3, 0.16, len), stone, cx, top + 0.88, zc); });
    /* façade du palais : mur, encadrement et porte à deux vantaux */
    var wz = 6 - N * SP - 2.5, wall = new T3.MeshStandardMaterial({ color: lin("#EDE7DD"), roughness: 0.95 });
    add(new T3.BoxGeometry(14, 12, 0.8), wall, -8.2, 6, wz); add(new T3.BoxGeometry(14, 12, 0.8), wall, 8.2, 6, wz);
    add(new T3.BoxGeometry(2.4, 5.6, 0.8), wall, 0, 9.2, wz);
    var frame = new T3.MeshStandardMaterial({ color: lin("#E3DBCD"), roughness: 0.9 });
    add(new T3.BoxGeometry(0.36, 6.7, 1.0), frame, -1.38, 3.35, wz); add(new T3.BoxGeometry(0.36, 6.7, 1.0), frame, 1.38, 3.35, wz);
    add(new T3.BoxGeometry(3.4, 0.5, 1.1), frame, 0, 6.85, wz); add(new T3.BoxGeometry(3.9, 0.16, 1.25), frame, 0, 7.18, wz);
    var doorC = panelCanvas("#6B4A2C", 1), doorT = new T3.CanvasTexture(doorC); doorT.encoding = T3.sRGBEncoding; doorT.rotation = Math.PI / 2; doorT.center.set(0.5, 0.5);
    var doorM = new T3.MeshStandardMaterial({ map: doorT, roughness: 0.55 });
    var leaves = [-1, 1].map(function (s) {
      var piv = new T3.Group(); piv.position.set(s * 1.2, 0, wz - 0.42); scene.add(piv);
      var lf = new T3.Mesh(new T3.BoxGeometry(1.2, 6.4, 0.12), doorM); lf.position.set(-s * 0.6, 3.2, 0); lf.castShadow = true; piv.add(lf);
      var kn = new T3.Mesh(new T3.SphereGeometry(0.05, 16, 8), new T3.MeshStandardMaterial({ color: lin("#B38C52"), metalness: 0.85, roughness: 0.3 }));
      kn.position.set(-s * 1.08, 3.1, 0.1); piv.add(kn);
      return { piv: piv, s: s };
    });
    var room = courtroom(scene, r, wz);

    /* lumière */
    scene.add(new T3.HemisphereLight(lin("#FFFFFF"), lin("#D9D0C0"), 0.78));
    var sun = new T3.DirectionalLight(lin("#FFF6EA"), 0.62);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    var sc = sun.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 140;
    scene.add(sun); scene.add(sun.target);

    var narrow = false;
    var resize = function () {
      var w = host.clientWidth || window.innerWidth, h = host.clientHeight || window.innerHeight;
      r.setSize(w, h, false); cam.aspect = w / h; narrow = w / h < 1; cam.updateProjectionMatrix();
    };
    resize(); on(window, "resize", resize);

    /* cartels des expertises : accrochés aux colonnes, ils apparaissent à gauche et à droite */
    var cards = $$(".hx-card", sec).map(function (el, n) {
      var s = parseFloat(el.getAttribute("data-side")) || 1;
      return { el: el, s: s, a: new T3.Vector3(s * 2.55, 2.9, -4 - n * 6.2), o: -1 };
    });
    var end = $(".hx-end", sec), endLk = end && $("a", end), prog = $(".hx-prog b", sec), progW = $(".hx-prog", sec);

    var S = { p: 0, intro: 0 }, mx = 0, my = 0, cx = 0, cy = 0;
    if (fine) on(window, "pointermove", function (e) { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; });
    if (motion) {
      G.to(S, { intro: 1, duration: 3.2, ease: "power2.out" });
      ST.create({ trigger: sec, start: "top top", end: "bottom bottom", scrub: 0.9, onUpdate: function (s) { S.p = s.progress; } });
    } else S.intro = 1;
    sec.classList.add("is-gl");
    var look = new T3.Vector3(), ahead = new T3.Vector3(), bench = new T3.Vector3(0, 2.6, room.Z1 + 1), pv = new T3.Vector3();
    var PZ = [0, 0.55, 0.68, 0.93, 1], VZ = [14, -42, -50.5, -59.6, -59.6];
    var draw = function (t) {
      var p = tour ? S.p : 0;
      cx += (mx - cx) * 0.035; cy += (my - cy) * 0.035;
      var inside = smooth(0.6, 0.9, p), par = 1 - inside * 0.7;
      var z = keyed(PZ, VZ, p) + (1 - S.intro) * 6;
      cam.position.set(cx * 0.7 * par, 1.65 + cy * -0.2 * par + inside * 0.12, z);
      ahead.set(cx * 0.4, 2.4, z - 30);
      look.copy(ahead).lerp(bench, inside); look.x += cx * 0.5 * inside; cam.lookAt(look);
      var fov = (narrow ? 44 : 30) + inside * (narrow ? 14 : 10);
      if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
      /* les vantaux s'ouvrent à l'approche */
      var op = smooth(0.44, 0.6, p), ang = (6 + op * 78) * Math.PI / 180;
      leaves.forEach(function (l) { l.piv.rotation.y = l.s < 0 ? ang : -ang; });
      /* le soleil glisse lentement : les ombres des colonnes balaient les dalles */
      var zs = Math.max(z, -46), az = 0.95 + Math.sin(t * 0.045) * 0.22 + p * 0.25, el = 0.62;
      sun.position.set(Math.cos(az) * 40 * Math.cos(el), Math.sin(el) * 40, zs - 12 - Math.sin(az) * 30);
      sun.target.position.set(0, 0, zs - 12);
      room.lamps.forEach(function (l, n) { l.intensity = 0.42 + Math.sin(t * 0.9 + n) * 0.015; });
      r.render(scene, cam);

      /* cartels */
      var w = host.clientWidth, h = host.clientHeight, gut = w < 700 ? 16 : Math.max(24, w * 0.05);
      cards.forEach(function (c) {
        var nw = w < 700, dz = z - c.a.z, o = tour ? (nw ? smooth(15, 12, dz) * smooth(4.2, 6.6, dz) : smooth(17, 13, dz) * smooth(3.2, 6.4, dz)) : 0;
        if (Math.abs(o - c.o) < 0.002 && o === 0) return;
        c.o = o;
        if (o <= 0.001) { c.el.style.opacity = 0; c.el.style.visibility = "hidden"; return; }
        pv.copy(c.a).project(cam);
        var sx = (pv.x + 1) / 2 * w, sy = (1 - pv.y) / 2 * h, cw = c.el.offsetWidth, ch = c.el.offsetHeight;
        var lx = c.s < 0 ? sx - cw - 18 : sx + 18;
        lx = clamp(lx, gut, w - cw - gut);
        var ly = nw ? (c.s < 0 ? h * 0.17 : h * 0.47) : clamp(sy - ch / 2, h * 0.2, h * 0.66 - ch);
        c.el.style.visibility = "visible"; c.el.style.opacity = o.toFixed(3);
        c.el.style.transform = "translate3d(" + lx.toFixed(1) + "px," + (ly + (1 - o) * 14).toFixed(1) + "px,0)";
        c.el.classList.toggle("is-on", o > 0.6);
      });
      if (end) { var eo = tour ? smooth(0.9, 0.97, p) : 0; end.style.opacity = eo.toFixed(3); end.classList.toggle("is-on", eo > 0.6); if (endLk) endLk.tabIndex = eo > 0.6 ? 0 : -1; }
      if (prog) { prog.style.transform = "scaleX(" + p.toFixed(4) + ")"; progW.style.opacity = (smooth(0.02, 0.06, p) * (1 - smooth(0.95, 1, p))).toFixed(3); }
    };
    loop(sec, draw);
    off.push(function () { r.dispose(); r.forceContextLoss && r.forceContextLoss(); });

    /* textes : arrivée puis sortie douce au défilement */
    if (motion) {
      G.to($$("[data-hx]", sec), { opacity: 1, duration: 1.6, stagger: 0.12, ease: "power2.out", delay: 0.6 });
      G.to($(".hx-copy", sec), { opacity: 0, y: -30, ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: "7% top", scrub: true } });
    }
  }

  /* ---------- Plaque de laiton à l'entrée de l'immeuble ---------- */
  function plaque(sec) {
    var host = $(".plq-gl", sec);
    var r = makeRenderer(host, true);
    r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    var scene = new T3.Scene(), cam = new T3.PerspectiveCamera(26, 1, 0.1, 50);

    /* environnement pour le métal : une pièce claire et deux fenêtres */
    var pm = new T3.PMREMGenerator(r), envS = new T3.Scene();
    envS.add(new T3.Mesh(new T3.BoxGeometry(20, 12, 20), new T3.MeshBasicMaterial({ color: lin("#6f675c"), side: T3.BackSide })));
    var win = function (w, h, px, py, pz, ry, k) { var m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: new T3.Color(k, k, k * 0.95) })); m.position.set(px, py, pz); m.rotation.y = ry; envS.add(m); };
    win(6, 7, -9.9, 1, 0, Math.PI / 2, 3.2); win(10, 3, 0, 5.9, -4, 0, 1.6); win(5, 6, 9.9, 0, 3, -Math.PI / 2, 1.2);
    scene.environment = pm.fromScene(envS, 0.04).texture;

    /* mur de pierre */
    var wc = document.createElement("canvas"); wc.width = 1024; wc.height = 1024;
    var w = wc.getContext("2d"); w.fillStyle = "#E6DED0"; w.fillRect(0, 0, 1024, 1024); grain(w, 1024, 1024, 14);
    w.strokeStyle = "rgba(80,70,55,.25)"; w.lineWidth = 2;
    [0, 340, 680, 1024].forEach(function (yy) { w.beginPath(); w.moveTo(0, yy); w.lineTo(1024, yy); w.stroke(); });
    [[0, 340, 420], [340, 680, 780], [680, 1024, 260]].forEach(function (s) { w.beginPath(); w.moveTo(s[2], s[0]); w.lineTo(s[2], s[1]); w.stroke(); });
    var wt = new T3.CanvasTexture(wc); wt.encoding = T3.sRGBEncoding; wt.wrapS = wt.wrapT = T3.RepeatWrapping; wt.repeat.set(3.3, 3.3);
    var wall = new T3.Mesh(new T3.PlaneGeometry(30, 30), new T3.MeshStandardMaterial({ map: wt, roughness: 0.95, envMapIntensity: 0.25 }));
    wall.receiveShadow = true; scene.add(wall);

    /* plaque gravée */
    var PW = 3.4, PH = 2.2, cv = document.createElement("canvas"); cv.width = 1700; cv.height = 1100;
    var paint = function () {
      var x = cv.getContext("2d");
      var g = x.createLinearGradient(0, 0, 1700, 1100); g.addColorStop(0, "#E2C38E"); g.addColorStop(0.5, "#CFAE74"); g.addColorStop(1, "#DDBD86");
      x.fillStyle = g; x.fillRect(0, 0, 1700, 1100);
      for (var i = 0; i < 1100; i += 2) { x.fillStyle = "rgba(255,240,210," + (Math.random() * 0.05) + ")"; x.fillRect(0, i, 1700, 1); }
      x.strokeStyle = "rgba(60,40,15,.55)"; x.lineWidth = 4; x.strokeRect(70, 70, 1560, 960);
      x.fillStyle = "#24180A"; x.textAlign = "center"; x.textBaseline = "alphabetic";
      x.font = '400 150px "Libre Caslon Display", Georgia, serif'; x.fillText("Charles Culioli-Paoli", 850, 470);
      x.fillRect(700, 560, 300, 3);
      x.font = '500 54px "Hanken Grotesk", Arial, sans-serif';
      var t = "AVOCAT À LA COUR", sp = 18, wsum = 0; t.split("").forEach(function (ch) { wsum += x.measureText(ch).width + sp; });
      var cx0 = 850 - wsum / 2; x.textAlign = "left"; t.split("").forEach(function (ch) { x.fillText(ch, cx0, 700); cx0 += x.measureText(ch).width + sp; });
      x.textAlign = "center"; x.font = 'italic 400 52px "Libre Caslon Text", Georgia, serif'; x.fillText("Sur rendez-vous", 850, 860);
      tex.needsUpdate = true; rough.needsUpdate = true;
      /* carte de rugosité : la gravure est mate, le laiton brossé brille */
      var y = rc.getContext("2d"); y.fillStyle = "#555"; y.fillRect(0, 0, 1700, 1100); y.globalCompositeOperation = "source-over";
      var d = x.getImageData(0, 0, 1700, 1100).data, o = y.getImageData(0, 0, 1700, 1100), q = o.data;
      for (var p = 0; p < d.length; p += 4) { var l = (d[p] + d[p + 1] + d[p + 2]) / 3; var v = l < 110 ? 230 : 70 + Math.random() * 20; q[p] = q[p + 1] = q[p + 2] = v; q[p + 3] = 255; }
      y.putImageData(o, 0, 0);
    };
    var rc = document.createElement("canvas"); rc.width = 1700; rc.height = 1100;
    var tex = new T3.CanvasTexture(cv); tex.encoding = T3.sRGBEncoding; tex.anisotropy = r.capabilities.getMaxAnisotropy();
    var rough = new T3.CanvasTexture(rc);
    var brass = new T3.MeshStandardMaterial({ map: tex, roughnessMap: rough, roughness: 1, metalness: 0.82, envMapIntensity: 1.6 });
    var edge = new T3.MeshStandardMaterial({ color: lin("#B08A50"), metalness: 1, roughness: 0.35 });
    var pl = new T3.Mesh(new T3.BoxGeometry(PW, PH, 0.05), [edge, edge, edge, edge, brass, edge]);
    pl.position.z = 0.06; pl.castShadow = true; scene.add(pl);
    var screwG = new T3.CylinderGeometry(0.045, 0.045, 0.03, 32);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { var m = new T3.Mesh(screwG, edge); m.rotation.x = Math.PI / 2; m.position.set(s[0] * (PW / 2 - 0.13), s[1] * (PH / 2 - 0.13), 0.1); scene.add(m); });
    paint(); whenFonts(paint);

    scene.add(new T3.HemisphereLight(0xffffff, lin("#8c8070"), 0.35));
    var key = new T3.DirectionalLight(lin("#FFF1DE"), 2.1); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6;
    var kc = key.shadow.camera; kc.left = -3; kc.right = 3; kc.top = 3; kc.bottom = -3; kc.near = 0.5; kc.far = 20; key.shadow.bias = -0.0008;
    scene.add(key);

    var resize = function () { var ww = host.clientWidth || 600, hh = host.clientHeight || 480; r.setSize(ww, hh, false); cam.aspect = ww / hh; cam.updateProjectionMatrix(); };
    resize(); on(window, "resize", resize);
    var S = { p: 0.5 }, mx = 0, my = 0, cx = 0, cy = 0;
    if (fine) on(sec, "pointermove", function (e) { var b = host.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - 0.5; my = (e.clientY - b.top) / b.height - 0.5; });
    if (motion) ST.create({ trigger: sec, start: "top bottom", end: "bottom top", scrub: 0.8, onUpdate: function (s) { S.p = s.progress; } });
    sec.classList.add("is-gl");
    loop(sec, function (t) {
      cx += (mx - cx) * 0.05; cy += (my - cy) * 0.05;
      var a = -0.32 + cx * 0.18, d = 8.6;
      cam.position.set(Math.sin(a) * d, 0.35 - cy * 0.5, Math.cos(a) * d); cam.lookAt(0, 0, 0);
      /* la lumière rasante glisse sur la plaque au fil du défilement */
      var s = S.p;
      key.position.set(-5 + s * 10, 3.2 - s * 1.2, 3.2);
      r.render(scene, cam);
    });
    off.push(function () { r.dispose(); pm.dispose(); });
  }

  /* ---------- Table cartographique de Paris et de l'Essonne (reprise de l'univers D) ---------- */
  (function () {
    if (!$(".map3d")) return;
    var DEG = Math.PI / 180, EZ = "expo.out", EZI = "expo.inOut", EZX = "expo.in", D = { s: 0.45, m: 0.8, l: 1.2 };
    var PAL = { black: 0x1b1a17, ink: 0x1b1a17, paper: 0xf3eee5, mineral: 0x7a746a, cin: 0x7a2a1f };
    var lerp = function (a, b, t) { return a + (b - a) * t; };
    var whenFonts = function (cb) { try { if (document.fonts && document.fonts.load) { Promise.all([document.fonts.load('400 120px "Libre Caslon Text"'), document.fonts.load('500 40px "Hanken Grotesk"')]).then(cb, cb); return; } } catch (e) {} cb(); };
    var glOK2 = glOK && motion && !!window.IntersectionObserver;
  function GLScene(host, o) {
    o = o || {};
    var r = new T3.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.dpr || 2));
    r.outputEncoding = T3.sRGBEncoding;
    r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = o.exposure || 1;
    if (o.shadows) { r.shadowMap.enabled = true; r.shadowMap.type = T3.PCFSoftShadowMap; }
    r.setClearColor(0x000000, 0);
    var cv = r.domElement; cv.className = "gl-canvas"; host.appendChild(cv);
    var scene = new T3.Scene();
    var cam = o.ortho ? new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1) : new T3.PerspectiveCamera(o.fov || 30, 1, o.near || 0.1, o.far || 2000);
    var S = { r: r, scene: scene, cam: cam, cv: cv, host: host, w: 0, h: 0, visible: false, t: 0, dead: false, onFrame: null, onResize: null };
    var size = function () {
      var w = host.clientWidth || 1, h = host.clientHeight || 1;
      if (w === S.w && h === S.h) return;
      S.w = w; S.h = h; r.setSize(w, h, false);
      if (!o.ortho) { cam.aspect = w / h; cam.updateProjectionMatrix(); }
      if (S.onResize) S.onResize(w, h);
    };
    size();
    var ro = window.ResizeObserver ? new ResizeObserver(size) : null;
    if (ro) ro.observe(host); else on(window, "resize", size);
    var io = new IntersectionObserver(function (es) { S.visible = es[es.length - 1].isIntersecting; }, { rootMargin: "160px 0px" });
    io.observe(host);
    var loop = function (time, dt) {
      if (!S.visible || S.dead) return;
      var d = Math.min(dt || 16, 50) / 1000; S.t += d;
      if (S.onFrame) S.onFrame(S.t, d);
      r.render(scene, cam);
    };
    G.ticker.add(loop);
    S.ndc = function (e) { var b = cv.getBoundingClientRect(); return new T3.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); };
    S.toScreen = function (v3) { var v = v3.clone().project(cam); return { x: (v.x + 1) / 2 * S.w, y: (1 - v.y) / 2 * S.h }; };
    S.kill = function () {
      if (S.dead) return; S.dead = true;
      G.ticker.remove(loop); io.disconnect(); if (ro) ro.disconnect();
      scene.traverse(function (ob) {
        if (ob.geometry) ob.geometry.dispose();
        if (ob.material) [].concat(ob.material).forEach(function (m) {
          ["map", "emissiveMap", "alphaMap"].forEach(function (k) { if (m[k]) m[k].dispose(); });
          if (m.uniforms) Object.keys(m.uniforms).forEach(function (k) { var v = m.uniforms[k].value; if (v && v.isTexture) v.dispose(); });
          m.dispose();
        });
      });
      if (scene.environment) scene.environment.dispose();
      r.dispose(); try { r.forceContextLoss(); } catch (e) {}
      if (cv.parentNode) cv.parentNode.removeChild(cv);
    };
    off.push(S.kill);
    return S;
  }

  /* Studio virtuel : quatre boîtes à lumière, pour donner des reflets crédibles aux métaux */
  function studioEnv(r) {
    var pm = new T3.PMREMGenerator(r), es = new T3.Scene();
    es.background = new T3.Color(0x161616);
    var box = function (w, h, x, y, z, c, k) {
      var m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(k), side: T3.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m);
    };
    box(8, 2.2, 0, 7, 3, 0xffffff, 3.2); box(3, 7, -8, 1, 3, 0xfff0e4, 2.2); box(3, 6, 8, 2, -3, 0xc8d4e0, 1.4);
    box(10, 1.2, 0, -7, 2, 0x7a2a1f, 0.9); box(4, 4, 0, 2, -9, 0xffffff, 1.2);
    var tex = pm.fromScene(es, 0.035).texture; pm.dispose();
    es.traverse(function (ob) { if (ob.geometry) { ob.geometry.dispose(); ob.material.dispose(); } });
    return tex;
  }
  function canvasTex(cv, srgb) { var t = new T3.CanvasTexture(cv); if (srgb !== false) t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; }

  /* ---------- Table cartographique : Paris et l'Essonne extrudés ---------- */
  function mapGL(m3, cb, opts) {
    var dataEl = $(".geo3d-data", m3), DATA;
    if (!dataEl) return null;
    try { DATA = JSON.parse(dataEl.textContent); } catch (e) { return null; }
    var stg = (opts && opts.stage) || $(".map3d-stage", m3);
    var host = document.createElement("div"); host.className = "gl-map"; stg.appendChild(host);
    var S = GLScene(host, { fov: 24, shadows: true, near: 10, far: 1600, exposure: 1.02 });
    var tip = document.createElement("div"); tip.className = "gl-tip"; tip.setAttribute("aria-hidden", "true"); host.appendChild(tip);
    m3.classList.add("is-gl");
    var scene = S.scene, cam = S.cam, V3 = T3.Vector3;
    scene.environment = studioEnv(S.r);

    /* lumière : un soleil rasant au nord-ouest, ombres douces */
    scene.add(new T3.HemisphereLight(0xfffaf2, 0x8f8574, 0.62));
    var sun = new T3.DirectionalLight(0xfff0de, 1.3); sun.position.set(-70, 150, 55); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
    var sc = sun.shadow.camera; sc.left = -85; sc.right = 85; sc.top = 85; sc.bottom = -85; sc.near = 30; sc.far = 420;
    scene.add(sun);
    var fill = new T3.DirectionalLight(0xffe2d4, 0.32); fill.position.set(90, 45, -80); scene.add(fill);
    var ground = new T3.Mesh(new T3.PlaneGeometry(900, 900), new T3.ShadowMaterial({ opacity: 0.12 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -3.4; ground.receiveShadow = true; scene.add(ground);

    /* le socle : un plateau tourné, cadran gravé et tranche lettrée */
    var table = new T3.Group(); scene.add(table);
    var RAD = 66, PH = 3.2;
    var sideCv = document.createElement("canvas"); sideCv.width = 4096; sideCv.height = 64;
    var sideTex = canvasTex(sideCv); sideTex.wrapS = T3.RepeatWrapping;
    var paintSide = function (txt) {
      var c = sideCv.getContext("2d"); c.fillStyle = "#1B1A17"; c.fillRect(0, 0, 4096, 64);
      c.fillStyle = "#8d8a83"; c.font = "500 25px Hanken Grotesk, Arial, sans-serif"; c.textBaseline = "middle";
      var s = (txt + "     ").toUpperCase(), x = 10;
      while (x < 4080) for (var i = 0; i < s.length && x < 4080; i++) { c.fillText(s[i], x, 34); x += c.measureText(s[i]).width + 7; }
      sideTex.needsUpdate = true;
    };
    var SIDE = { p: "Paris · 75 · Vingt arrondissements", e: "Essonne · 91 · Communes du département" };
    paintSide(SIDE[(opts && opts.zone) || "p"]);
    var topM = new T3.MeshStandardMaterial({ color: 0x1b1a17, roughness: 0.5, metalness: 0.2, envMapIntensity: 0.3 });
    var plinth = new T3.Mesh(new T3.CylinderGeometry(RAD, RAD + 1.4, PH, 160, 1),
      [new T3.MeshStandardMaterial({ map: sideTex, roughness: 0.5, metalness: 0.2, envMapIntensity: 0.6 }), topM, topM]);
    plinth.position.y = -PH / 2; plinth.receiveShadow = true; plinth.castShadow = true; table.add(plinth);
    var inkLine = function (o) { return new T3.MeshBasicMaterial({ color: PAL.paper, transparent: true, opacity: o, depthWrite: false }); };
    var ring1 = new T3.Mesh(new T3.RingGeometry(RAD - 3.3, RAD - 3.05, 192), inkLine(0.28)); ring1.rotation.x = -Math.PI / 2; ring1.position.y = 0.03; table.add(ring1);
    var ring2 = new T3.Mesh(new T3.RingGeometry(RAD - 0.9, RAD - 0.75, 192), inkLine(0.18)); ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.03; table.add(ring2);
    var tickG = new T3.BoxGeometry(0.2, 0.06, 1), tickM = new T3.MeshStandardMaterial({ color: 0xc9c1b2, roughness: 0.5, metalness: 0.3 });
    var ticks = new T3.InstancedMesh(tickG, tickM, 144), dm = new T3.Object3D();
    for (var ti = 0; ti < 144; ti++) {
      var a = ti / 144 * Math.PI * 2, big = ti % 12 === 0, len = big ? 2.2 : 1.1, rr = RAD - 3.3 + 0.2 + len / 2;
      dm.position.set(Math.sin(a) * rr, 0.05, -Math.cos(a) * rr); dm.rotation.set(0, -a, 0); dm.scale.set(big ? 1.6 : 1, 1, len); dm.updateMatrix();
      ticks.setMatrixAt(ti, dm.matrix);
    }
    table.add(ticks);
    var nShape = new T3.Shape(); nShape.moveTo(0, 0); nShape.lineTo(-1.5, -3.4); nShape.lineTo(1.5, -3.4); nShape.lineTo(0, 0);
    var north = new T3.Mesh(new T3.ShapeGeometry(nShape), new T3.MeshBasicMaterial({ color: PAL.cin }));
    north.rotation.x = -Math.PI / 2; north.position.set(0, 0.06, -(RAD - 6.2)); table.add(north);

    /* matériaux partagés */
    var steel = new T3.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.9, roughness: 0.3 });
    var cinMat = new T3.MeshStandardMaterial({ color: PAL.cin, metalness: 0.35, roughness: 0.32 });
    var inkMat = new T3.MeshStandardMaterial({ color: 0x151515, metalness: 0.55, roughness: 0.28 });
    var stickGeo = new T3.CylinderGeometry(0.17, 0.17, 1, 12), headGeo = new T3.SphereGeometry(1.15, 40, 24);
    var ringGeo = new T3.RingGeometry(1.25, 1.75, 64), hitGeo = new T3.CylinderGeometry(3, 3, 1, 8);
    var hitMat = new T3.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
    var beamGeo = new T3.CylinderGeometry(1.1, 1.6, 1, 40, 1, true);
    var labelTex = function (txt, main) {
      var c = document.createElement("canvas"); c.width = 256; c.height = 128; var x = c.getContext("2d");
      x.fillStyle = main ? "#7A2A1F" : "#1B1A17";
      x.beginPath(); if (x.roundRect) x.roundRect(20, 22, 216, 84, 42); else x.rect(20, 22, 216, 84); x.fill();
      x.fillStyle = "#f1ede4"; x.font = "600 54px Hanken Grotesk, Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 128, 66);
      return canvasTex(c);
    };
    var numTex = function (txt, light) {
      var c = document.createElement("canvas"); c.width = 128; c.height = 128; var x = c.getContext("2d");
      x.fillStyle = light ? "rgba(241,237,228,.9)" : "rgba(18,18,18,.5)"; x.font = 'italic 400 84px "Libre Caslon Text", Georgia, serif';
      x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 64, 70);
      return canvasTex(c);
    };
    var pinIn = function (pts, x, y) {
      var ins = false;
      for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
      }
      return ins;
    };
    var HL = new T3.Color(0xe9c9bd);

    var mkZone = function (key) {
      var D = DATA[key], Z = { key: key, meshes: [], pins: [], g: new T3.Group(), pg: new T3.Group() };
      var conf = key === "p" ? { h: 2.6, hp: 5.4, gap: 0.3, line: 0.3 } : { h: 1.8, hp: 4.2, gap: 0.2, line: 0.2 };
      var maxR = 0; D.s.forEach(function (sh) { sh.p.forEach(function (q) { maxR = Math.max(maxR, Math.hypot(q[0], q[1])); }); });
      var scl = (RAD - 6.5) / maxR; Z.scl = scl; Z.maxR = maxR * scl;
      Z.g.scale.set(scl, 1, scl);
      var lineMat = new T3.LineBasicMaterial({ color: PAL.ink, transparent: true, opacity: conf.line });
      D.s.forEach(function (sh, i) {
        var pts = sh.p, A = 0, cx = 0, cy = 0;
        for (var a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          var f = pts[b][0] * pts[a][1] - pts[a][0] * pts[b][1]; A += f; cx += (pts[b][0] + pts[a][0]) * f; cy += (pts[b][1] + pts[a][1]) * f;
        }
        A /= 2; cx /= (6 * A); cy /= (6 * A);
        var k = Math.max(0.82, 1 - conf.gap / Math.sqrt(Math.abs(A)));
        var shape = new T3.Shape(pts.map(function (q) { return new T3.Vector2(cx + (q[0] - cx) * k, cy + (q[1] - cy) * k); }));
        var here = D.pins.filter(function (p) { return pinIn(pts, p.x, p.y); });
        var main = here.some(function (p) { return p.m; });
        var depth = here.length ? conf.hp : conf.h;
        var geo = new T3.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: 0.24, bevelSize: 0.16, bevelSegments: 2, curveSegments: 1 });
        geo.translate(0, 0, 0.24);
        var capC = main ? PAL.cin : here.length ? 0xe3d5c2 : 0xf4f0e8, sideC = main ? 0x5c2016 : here.length ? 0xc9b8a1 : 0xd8d1c3;
        var capM = new T3.MeshStandardMaterial({ color: capC, roughness: main ? 0.5 : 0.93, metalness: main ? 0.1 : 0, envMapIntensity: 0.4 });
        var sideM = new T3.MeshStandardMaterial({ color: sideC, roughness: 0.95, envMapIntensity: 0.3 });
        var m = new T3.Mesh(geo, [capM, sideM]);
        m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = true; m.scale.z = 0.001;
        m.add(new T3.LineSegments(new T3.EdgesGeometry(geo, 28), lineMat));
        if (key === "p") {
          var num = parseInt(sh.n, 10);
          var lab = new T3.Mesh(new T3.PlaneGeometry(4.6, 4.6), new T3.MeshBasicMaterial({ map: numTex(String(num), main), transparent: true, depthWrite: false }));
          lab.position.set(cx, cy, depth + 0.5); m.add(lab);
        }
        m.userData = { name: sh.n, cap: new T3.Color(capC), capM: capM, lift: 0, lt: 0, cx: cx * scl, cy: cy * scl, d: depth, here: here, main: main };
        Z.g.add(m); Z.meshes.push(m);
      });
      D.pins.forEach(function (p, j) {
        var hm = null; Z.meshes.forEach(function (m) { if (m.userData.here.indexOf(p) >= 0) hm = m; });
        var o = new T3.Group(), H = p.m ? 17 : 11.5;
        o.position.set(p.x * scl, hm ? hm.userData.d + 0.48 : 0.1, -p.y * scl);
        var stick = new T3.Mesh(stickGeo, steel); stick.scale.y = H; stick.position.y = H / 2; stick.castShadow = true;
        var head = new T3.Mesh(headGeo, p.m ? cinMat : inkMat); head.position.y = H; head.castShadow = true; if (p.m) head.scale.setScalar(1.3);
        var ring = new T3.Mesh(ringGeo, new T3.MeshBasicMaterial({ color: p.m ? PAL.cin : PAL.ink, transparent: true, opacity: 0.55, depthWrite: false }));
        ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06;
        var beam = new T3.Mesh(beamGeo, new T3.ShaderMaterial({
          transparent: true, depthWrite: false, side: T3.DoubleSide,
          uniforms: { uC: { value: new T3.Color(PAL.cin) }, uA: { value: 0 } },
          vertexShader: "varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
          fragmentShader: "uniform vec3 uC; uniform float uA; varying float vY; void main(){ gl_FragColor = vec4(uC, uA * pow(1.0 - vY, 1.8) * 0.5); }"
        }));
        beam.scale.y = 46; beam.position.y = 23; beam.renderOrder = 2;
        var lab = new T3.Sprite(new T3.SpriteMaterial({ map: labelTex(String(p.n).padStart(2, "0"), p.m), depthTest: false, transparent: true }));
        lab.position.y = H + 3.9; lab.scale.set(6.4, 3.2, 1); lab.renderOrder = 10;
        var hit = new T3.Mesh(hitGeo, hitMat); hit.scale.y = H + 5; hit.position.y = (H + 5) / 2;
        o.add(stick, head, ring, beam, lab, hit);
        o.scale.y = 0.001;
        o.userData = { p: p, j: j, head: head, ring: ring, beam: beam, lab: lab, hit: hit, hot: 0, ht: 0, base: p.m ? 1.3 : 1 };
        hit.userData.pin = o;
        Z.pg.add(o); Z.pins.push(o);
      });
      /* arcs : du cabinet vers chaque lieu, un pointillé qui circule */
      var arcMats = [], ag = new T3.Group(), org, mainPin = Z.pins.filter(function (o) { return o.userData.p.m; })[0];
      Z.ag = ag; Z.arcMats = arcMats; table.add(ag);
      if (key === "p" && mainPin) org = mainPin.position.clone();
      else {
        org = new T3.Vector3(0, 0.3, -(RAD - 9));
        var mk = new T3.Mesh(new T3.CylinderGeometry(0.9, 1.1, 0.7, 40), cinMat); mk.position.copy(org); mk.castShadow = true; ag.add(mk);
        var tg = new T3.Sprite(new T3.SpriteMaterial({ map: labelTex("Paris 8e", true), depthTest: false, transparent: true }));
        tg.position.set(org.x, 4.2, org.z); tg.scale.set(8, 4, 1); tg.renderOrder = 10; ag.add(tg);
      }
      Z.pins.forEach(function (o) {
        if (o === mainPin && key === "p") return;
        var B = o.position.clone(), A = org.clone(), M = A.clone().add(B).multiplyScalar(0.5);
        M.y += A.distanceTo(B) * 0.32 + 5;
        var mat = new T3.ShaderMaterial({
          transparent: true, depthWrite: false,
          uniforms: { uC: { value: new T3.Color(PAL.cin) }, uT: { value: 0 }, uP: { value: 0 } },
          vertexShader: "varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
          fragmentShader: "uniform vec3 uC; uniform float uT, uP; varying float vU; void main(){ if (vU > uP) discard; float d = step(0.42, fract(vU * 14.0 - uT * 0.8)); gl_FragColor = vec4(uC, mix(0.22, 0.95, d)); }"
        });
        var arc = new T3.Mesh(new T3.TubeGeometry(new T3.QuadraticBezierCurve3(A, M, B), 90, 0.17, 6, false), mat); arc.renderOrder = 3;
        ag.add(arc); arcMats.push(mat);
      });
      Z.hits = Z.pins.map(function (o) { return o.userData.hit; });
      table.add(Z.g); table.add(Z.pg);
      Z.show = function (delay) {
        Z.g.visible = Z.pg.visible = true;
        Z.meshes.forEach(function (m) {
          var dd = Math.hypot(m.userData.cx, m.userData.cy) / Z.maxR;
          G.fromTo(m.scale, { z: 0.001 }, { z: 1, duration: 1.4, ease: EZ, delay: delay + dd * 0.75, overwrite: true });
        });
        Z.pins.forEach(function (o, j) { G.fromTo(o.scale, { y: 0.001 }, { y: 1, duration: 1.2, ease: EZ, delay: delay + 0.75 + j * 0.07, overwrite: true }); });
        Z.ag.visible = true;
        Z.arcMats.forEach(function (m, i) { G.fromTo(m.uniforms.uP, { value: 0 }, { value: 1, duration: 1.5, ease: EZI, delay: delay + 1.4 + i * 0.09, overwrite: true }); });
      };
      Z.hide = function (done) {
        Z.pins.forEach(function (o) { G.to(o.scale, { y: 0.001, duration: 0.35, ease: EZX, overwrite: true }); });
        Z.arcMats.forEach(function (m) { G.to(m.uniforms.uP, { value: 0, duration: 0.3, ease: EZX, overwrite: true }); });
        var last = 0;
        Z.meshes.forEach(function (m) {
          var dd = 1 - Math.hypot(m.userData.cx, m.userData.cy) / Z.maxR; last = Math.max(last, dd * 0.35);
          G.to(m.scale, { z: 0.001, duration: 0.55, ease: EZX, delay: dd * 0.35, overwrite: true });
        });
        G.delayedCall(last + 0.6, function () { Z.g.visible = Z.pg.visible = Z.ag.visible = false; if (done) done(); });
      };
      return Z;
    };
    var zones = { p: mkZone("p"), e: mkZone("e") }, cur = (opts && opts.zone) || "p";
    zones.e.g.visible = zones.e.pg.visible = zones.e.ag.visible = false;
    whenFonts(function () { if (S.dead) return; paintSide(SIDE[cur]); });

    /* caméra en orbite : intro au défilement, glisser pour tourner, léger balancement */
    var orb = { az: 32, pol: 52, r: 300, azO: 0, polO: 0 }, intro = { v: 0 }, target = new V3(0, 3, 0);
    S.onResize = function (w, h) {
      var t = Math.tan(cam.fov * DEG / 2), a = w / h;
      orb.r = Math.max(112 / t, 150 / (t * a)) / 2 * 1.04;
    };
    S.onResize(S.w, S.h);
    var hovM = null, hovP = null, sel = -1, drag = null, moved = 0;
    S.onFrame = function (t) {
      var iv = intro.v;
      var az = (lerp(-10, orb.az, iv) + orb.azO + Math.sin(t * 0.22) * 2.2) * DEG;
      var pol = clamp(lerp(16, orb.pol, iv) + orb.polO + Math.sin(t * 0.17) * 0.8, 12, 70) * DEG;
      cam.position.set(target.x + orb.r * Math.sin(pol) * Math.sin(az), target.y + orb.r * Math.cos(pol), target.z + orb.r * Math.sin(pol) * Math.cos(az));
      cam.lookAt(target);
      var Z = zones[cur];
      Z.arcMats.forEach(function (m) { m.uniforms.uT.value = t; });
      Z.meshes.forEach(function (m) {
        var u = m.userData; u.lt = m === hovM ? 1 : 0;
        if (Math.abs(u.lt - u.lift) > 0.001) {
          u.lift += (u.lt - u.lift) * 0.14; m.position.y = u.lift * 1.8;
          if (!u.main) u.capM.color.copy(u.cap).lerp(HL, u.lift * 0.75);
        }
      });
      Z.pins.forEach(function (o) {
        var u = o.userData; u.ht = (o === hovP || u.j === sel) ? 1 : 0;
        u.hot += (u.ht - u.hot) * 0.12;
        u.head.scale.setScalar(u.base * (1 + u.hot * 0.35));
        u.beam.material.uniforms.uA.value = u.hot;
        var ph = (t * 0.7 + u.j * 0.13) % 1, pulse = u.p.m || u.hot > 0.05;
        u.ring.scale.setScalar(pulse ? 1 + ph * 2.4 : 1);
        u.ring.material.opacity = pulse ? 0.55 * (1 - ph) * Math.max(u.hot, u.p.m ? 1 : 0) : 0.35;
        u.lab.material.opacity = clamp(o.scale.y * 1.2 - 0.2, 0, 1);
      });
    };
    var ray = new T3.Raycaster();
    var pickAt = function (e) {
      ray.setFromCamera(S.ndc(e), cam);
      var Z = zones[cur], h = ray.intersectObjects(Z.hits, false);
      if (h.length) return { pin: h[0].object.userData.pin };
      h = ray.intersectObjects(Z.meshes, false);
      return h.length ? { mesh: h[0].object } : {};
    };
    var showTip = function (e, txt) {
      if (!txt) { tip.classList.remove("on"); return; }
      var b = host.getBoundingClientRect();
      tip.textContent = txt; tip.style.transform = "translate(" + (e.clientX - b.left) + "px," + (e.clientY - b.top) + "px) translate(-50%,-150%)";
      tip.classList.add("on");
    };
    on(S.cv, "pointermove", function (e) {
      if (drag) {
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
        orb.azO = clamp(drag.az - dx * 0.22, -60, 60); orb.polO = clamp(drag.pol - dy * 0.12, -24, 14);
        showTip(e, null); return;
      }
      if (e.pointerType !== "mouse") return;
      var r = pickAt(e);
      hovP = r.pin || null; hovM = r.pin ? null : (r.mesh || null);
      S.cv.style.cursor = hovP ? "pointer" : "grab";
      if (hovP) showTip(e, String(hovP.userData.p.n).padStart(2, "0") + " · " + hovP.userData.p.t);
      else if (hovM) showTip(e, hovM.userData.name);
      else showTip(e, null);
    });
    on(S.cv, "pointerleave", function () { hovP = hovM = null; showTip(null, null); });
    if (fine) {
      on(S.cv, "pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, az: orb.azO, pol: orb.polO }; moved = 0; S.cv.classList.add("is-drag"); });
      on(window, "pointerup", function () { if (drag) { drag = null; S.cv.classList.remove("is-drag"); } });
    }
    on(S.cv, "click", function (e) {
      if (moved > 6) { moved = 0; return; }
      var r = pickAt(e);
      if (r.pin) { sel = r.pin.userData.j; cb.pick(cur, sel); }
      else if (r.mesh && e.pointerType !== "mouse") showTip(e, r.mesh.userData.name);
    });

    var API = {
      S: S,
      intro: function () { G.to(intro, { v: 1, duration: 2.4, ease: EZ }); zones[cur].show(0.15); },
      zone: function (z) {
        if (z === cur) return;
        var from = zones[cur]; cur = z; sel = 0; hovM = hovP = null;
        from.hide();
        G.to(table.rotation, { y: "+=" + Math.PI * 2, duration: 1.9, ease: EZI });
        G.delayedCall(0.7, function () { paintSide(SIDE[z]); zones[z].show(0.15); });
      },
      hot: function (j) { sel = j; }
    };
    sel = 0;
    return API;
  }

  /* ---------- Table cartographique 3D ---------- */
  var m3 = $(".map3d");
  if (m3) {
    var tiltEl = $(".map3d-tilt", m3), stg = $(".map3d-stage", m3), plates = $$(".plate", m3), card = $(".map3d-card", m3), tabs3 = $$(".map3d-tabs button", m3);
    var sp = { v: motion ? 0 : 1 }, mx = 0, my = 0, cx = 0, cy = 0;
    var setCard = function (nd) {
      $$(".needle", m3).forEach(function (x) { x.classList.toggle("is-hot", x === nd); });
      if (!nd) return;
      $("b", card).textContent = nd.getAttribute("data-name"); $("span", card).textContent = nd.getAttribute("data-info");
      if (motion) G.fromTo(card.children, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: D.s, stagger: 0.04, ease: EZ, overwrite: true });
    };
    $$(".needle", m3).forEach(function (nd) {
      on(nd, "pointerenter", function () { setCard(nd); });
      on(nd, "focus", function () { setCard(nd); });
      on(nd, "click", function () { setCard(nd); });
    });
    var mg = glOK2 ? mapGL(m3, { pick: function (z, j) { var nd = $$('.plate[data-zone="' + z + '"] .needle', m3)[j]; if (nd) setCard(nd); } }, { zone: m3.getAttribute("data-zone") || "p" }) : null;
    if (mg) {
      $$(".plate", m3).forEach(function (pl) { $$(".needle", pl).forEach(function (nd, j) { on(nd, "focus", function () { mg.hot(j); }); }); });
      var hint = $(".map3d-hint", m3); if (hint) hint.textContent = fine ? "Glissez pour tourner la table · survolez un repère" : "Touchez un repère";
      ST.create({ trigger: m3, start: "top 72%", once: true, onEnter: mg.intro });
    }
    var grow = function (pl) { if (motion) G.fromTo($$(".nd-stick", pl), { height: 0 }, { height: function (i, el) { return getComputedStyle(el).getPropertyValue("--hgt"); }, duration: D.l, stagger: 0.06, ease: EZ, delay: 0.2 }); };
    var zone3 = m3.getAttribute("data-zone") || "p";
    tabs3.forEach(function (t) { on(t, "click", function () {
      var z = t.getAttribute("data-zone"); if (z === zone3) return;
      var from = $('.plate[data-zone="' + zone3 + '"]', m3), to = $('.plate[data-zone="' + z + '"]', m3); zone3 = z;
      tabs3.forEach(function (b) { b.setAttribute("aria-selected", b === t); });
      to.classList.add("is-on");
      if (mg) { from.classList.remove("is-on"); mg.zone(z); setCard($(".needle.is-main", to) || $(".needle", to)); return; }
      if (motion) {
        G.to(from, { z: -260, rotationZ: 35, opacity: 0, duration: D.m, ease: EZX, onComplete: function () { from.classList.remove("is-on"); G.set(from, { clearProps: "all" }); } });
        G.fromTo(to, { z: 300, rotationZ: -35, opacity: 0 }, { z: 0, rotationZ: 0, opacity: 1, duration: D.l, ease: EZ, delay: 0.15 });
        grow(to);
      } else from.classList.remove("is-on");
      setCard($(".needle.is-main", to) || $(".needle", to));
    }); });
    if (motion) {
      ST.create({ trigger: m3, start: "top 80%", end: "center 55%", scrub: 0.6, onUpdate: function (s) { sp.v = s.progress; } });
      ST.create({ trigger: m3, start: "top 60%", once: true, onEnter: function () { grow($(".plate.is-on", m3)); } });
      G.set($$(".plate.is-on .nd-stick", m3), { height: 0 });
      on(stg, "pointermove", function (e) { var r = stg.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5; });
      on(stg, "pointerleave", function () { mx = 0; my = 0; });
      var tick3 = function () {
        cx += (mx - cx) * 0.07; cy += (my - cy) * 0.07;
        tiltEl.style.transform = "rotateX(" + ((1 - sp.v) * -44 + cy * -8).toFixed(2) + "deg) rotateZ(" + (cx * 12 + (1 - sp.v) * 14).toFixed(2) + "deg) translateY(" + ((1 - sp.v) * 40).toFixed(1) + "px)";
      };
      if (!mg) { G.ticker.add(tick3); off.push(function () { G.ticker.remove(tick3); }); }
    }
  }
  })();

  var hx = $(".hx"); if (hx && glOK) { try { peristyle(hx); } catch (e) { console.error(e); hx.classList.remove("is-gl", "is-tour"); } }
  if (hx && !glOK && motion) G.to($$("[data-hx]", hx), { opacity: 1, duration: 1.4, stagger: 0.1, delay: 0.3 });
  var pq = $(".plq"); if (pq && glOK) { try { plaque(pq); } catch (e) { console.error(e); pq.classList.remove("is-gl"); } }

  /* ---------- Publications : filtres ---------- */
  var grid = $(".blog-grid");
  if (grid) {
    var arts = $$(".art", grid), q = $("#blog-q"), cat = "all", empty = $(".blog-empty");
    var fold = function (t) { return (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
    var apply = function () {
      var v = fold(q ? q.value : ""), n = 0;
      arts.forEach(function (a) { var ok = (cat === "all" || a.getAttribute("data-c") === cat) && fold(a.getAttribute("data-k")).indexOf(v) >= 0; a.hidden = !ok; if (ok) n++; });
      if (empty) empty.hidden = n > 0;
    };
    $$(".blog-tools .cats button").forEach(function (b) { on(b, "click", function () { cat = b.getAttribute("data-cat"); $$(".blog-tools .cats button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); apply(); }); });
    on(q, "input", apply);
  }
  /* établissements : filtre par région */
  $$(".cats [data-f]").forEach(function (b) { on(b, "click", function () {
    var f = b.getAttribute("data-f");
    $$(".cats [data-f]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    $$("tr[data-region]").forEach(function (tr) { tr.hidden = f !== "all" && tr.getAttribute("data-region") !== f; });
  }); });
  /* lieux : Paris ou Essonne */
  $$("[data-atlas]").forEach(function (at) {
    var tabs = $$(".atlas-tabs button", at);
    tabs.forEach(function (b) { on(b, "click", function () {
      var z = b.getAttribute("data-zone");
      tabs.forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
      $$(".atlas-map, .atlas-list", at).forEach(function (el) { el.classList.toggle("is-on", el.getAttribute("data-zone") === z); });
    }); });
  });
  /* contact : envoi simulé */
  var form = $("#contact-form");
  if (form) on(form, "submit", function (e) {
    e.preventDefault();
    var ok = form.checkValidity() && $("#rgpd", form).checked;
    if (!ok) { var er = $("#rgpd-err"); if (er) er.textContent = "Merci de compléter les champs requis et d'accepter la politique de confidentialité."; return; }
    form.hidden = true; var s = $("#form-success"); if (s) { s.hidden = false; s.focus(); }
  });
  /* article : progression de lecture */
  var rp = $(".read-progress i");
  if (rp && motion) G.to(rp, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".article", start: "top 20%", end: "bottom bottom", scrub: true } });

  /* ancre à l'arrivée (version fichier unique) */
  var hash = (location.hash || "").slice(1), tA = hash && document.getElementById(hash);
  if (tA && tA.tagName === "DETAILS") tA.open = true;

  window.__siteDestroy = function () {
    off.forEach(function (f) { try { f(); } catch (e) {} }); off = [];
    if (ST) ST.getAll().forEach(function (s) { s.kill(); });
    if (G) G.killTweensOf("*");
    root.classList.remove("menu-open", "is-leaving");
  };
})();
