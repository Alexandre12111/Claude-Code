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

  /* ---------- Péristyle : colonnade de pierre, soleil qui tourne lentement ---------- */
  function peristyle(sec) {
    var host = $(".hx-gl", sec);
    var r = makeRenderer(host, false);
    var scene = new T3.Scene(), BG = lin("#ECE6DB");
    scene.background = BG; scene.fog = new T3.Fog(BG, 16, 74);
    var cam = new T3.PerspectiveCamera(30, 1, 0.1, 200);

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
    /* mur du fond et sa porte haute */
    var wz = 6 - N * SP - 2.5, wall = new T3.MeshStandardMaterial({ color: lin("#EDE7DD"), roughness: 0.95 });
    add(new T3.BoxGeometry(14, 12, 0.8), wall, -8.2, 6, wz); add(new T3.BoxGeometry(14, 12, 0.8), wall, 8.2, 6, wz);
    add(new T3.BoxGeometry(2.4, 5.6, 0.8), wall, 0, 9.2, wz);

    /* lumière */
    scene.add(new T3.HemisphereLight(lin("#FFFFFF"), lin("#D9D0C0"), 0.78));
    var sun = new T3.DirectionalLight(lin("#FFF6EA"), 0.62);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    var sc = sun.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 140;
    scene.add(sun); scene.add(sun.target);

    var resize = function () {
      var w = host.clientWidth || window.innerWidth, h = host.clientHeight || window.innerHeight;
      r.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1 ? 44 : 30; cam.updateProjectionMatrix();
    };
    resize(); on(window, "resize", resize);

    var S = { p: 0, intro: 0 }, mx = 0, my = 0, cx = 0, cy = 0;
    if (fine) on(window, "pointermove", function (e) { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; });
    if (motion) {
      G.to(S, { intro: 1, duration: 3.2, ease: "power2.out" });
      ST.create({ trigger: sec, start: "top top", end: "bottom bottom", scrub: 0.8, onUpdate: function (s) { S.p = s.progress; } });
    } else S.intro = 1;
    sec.classList.add("is-gl");
    var look = new T3.Vector3();
    var frame = function (t) {
      cx += (mx - cx) * 0.035; cy += (my - cy) * 0.035;
      var z = 14 + (1 - S.intro) * 6 - S.p * 17;
      cam.position.set(cx * 0.7, 1.65 + cy * -0.2 + S.p * 0.25, z);
      look.set(cx * 0.4, 2.4 + S.p * 0.5, z - 30); cam.lookAt(look);
      /* le soleil glisse lentement : les ombres des colonnes balaient les dalles */
      var az = 0.95 + Math.sin(t * 0.045) * 0.22 + S.p * 0.25, el = 0.62;
      sun.position.set(Math.cos(az) * 40 * Math.cos(el), Math.sin(el) * 40, z - 12 - Math.sin(az) * 30);
      sun.target.position.set(0, 0, z - 12);
      r.render(scene, cam);
    };
    loop(sec, frame);
    off.push(function () { r.dispose(); r.forceContextLoss && r.forceContextLoss(); });

    /* textes : arrivée puis sortie douce au défilement */
    if (motion) {
      G.to($$("[data-hx]", sec), { opacity: 1, duration: 1.6, stagger: 0.12, ease: "power2.out", delay: 0.6 });
      G.to($(".hx-copy", sec), { opacity: 0, y: -30, ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: "45% top", scrub: true } });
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

  var hx = $(".hx"); if (hx && glOK) { try { peristyle(hx); } catch (e) { hx.classList.remove("is-gl"); } }
  if (hx && !glOK && motion) G.to($$("[data-hx]", hx), { opacity: 1, duration: 1.4, stagger: 0.1, delay: 0.3 });
  var pq = $(".plq"); if (pq && glOK) { try { plaque(pq); } catch (e) { pq.classList.remove("is-gl"); } }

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
