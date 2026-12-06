/* Culioli-Paoli · Univers F « Institution » · interactions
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
  var ROMAN_JS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var EZ = "expo.out", EZL = "power2.inOut", DUR = { s: 0.45, m: 0.8, l: 1.2 };
  if (G && ST) G.registerPlugin(ST);
  root.classList.add("js");
  if (!motion) root.classList.remove("js");
  var monoLen = (function () { var pth = document.querySelector("#ccp-L path"); try { return pth ? Math.ceil(pth.getTotalLength()) : 8000; } catch (e) { return 8000; } })();
  var vtIn = !!window.__vt; window.__vt = false;
  if (vtIn) { var vth = $(".ph h1"); if (vth) { vth.style.viewTransitionName = "vt-title"; vth.removeAttribute("data-lines"); } }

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
  var hd = $(".hd"), lastY = 0, solidAt = 30;
  var onScroll = function () {
    var y = window.scrollY || 0;
    if (hd) {
      hd.classList.toggle("is-solid", y > solidAt);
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
    if (open) { mn.hidden = false; if (lenis) lenis.stop(); if (motion) G.fromTo($$(".mnav-k, li, .mnav-f, .mnav-cta", mn), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: DUR.m, stagger: 0.05, ease: EZ }); }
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
      if (motion && dlg.animate) dlg.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,.7,.2,1)" });
    }); });
    on(dlg, "close", function () { if (lenis) lenis.start(); });
    on(dlg, "click", function (e) { if (e.target === dlg) dlg.close(); });
    $$("[data-urg-close]").forEach(function (b) { on(b, "click", function () { dlg.close(); }); });
    off.push(function () { try { if (dlg.open) dlg.close(); } catch (e) {} });
  }

  /* ---------- Navigation : rideau marine et monogramme ---------- */
  var go = function (href) { if (window.__SPA) { window.__SPA(href); } else window.location.href = href; };
  var veil = $(".veil"), vlogo = veil && $(".veil-logo", veil);
  var mainEl = $("main[data-lang]");
  if (mainEl) root.lang = mainEl.getAttribute("data-lang");
  (function () {
    var vin = !!window.__ccpVeil;
    try { vin = vin || sessionStorage.getItem("ccp-v") === "1"; sessionStorage.removeItem("ccp-v"); } catch (e) {}
    window.__ccpVeil = false;
    if (veil) veil.classList.toggle("veil--stone", window.__ccpVc === "stone");
    var pgEls = [$("main"), $(".ft")].filter(Boolean);
    if (vin && motion && pgEls.length) {
      /* fondu d'entrée : le contenu remonte doucement, le titre glisse ligne à ligne */
      G.set(pgEls, { opacity: 0, y: 18 });
      root.classList.remove("veil-in", "pg-in");
      G.to(pgEls, { opacity: 1, y: 0, duration: 0.55, ease: EZ, delay: 0.04, stagger: 0.06, clearProps: "transform,opacity" });
    } else root.classList.remove("veil-in", "pg-in");
  })();
  var leave = function (href, a) {
    var ai = a && a.closest && a.closest(".acc-i");
    if (ai && motion && document.startViewTransition && window.__SPA) {
      var at = $(".acc-t", ai), oh = $(".ph h1");
      if (oh) oh.style.viewTransitionName = "none";
      if (at) at.style.viewTransitionName = "vt-title";
      var hv = document.querySelector(".hov"); if (hv) hv.classList.remove("is-on");
      window.__vt = true;
      document.startViewTransition(function () { go(href); });
      return;
    }
    var outEls = [$("main"), $(".ft")].filter(Boolean);
    if (!motion || !outEls.length) { go(href); return; }
    try { sessionStorage.setItem("ccp-v", "1"); } catch (e) {}
    window.__ccpVeil = true;
    if (lenis) lenis.stop();
    /* fondu de sortie bref : la page s'efface en remontant, l'en-tête reste en place */
    G.to(outEls, { opacity: 0, y: -14, duration: 0.28, ease: "power2.in", overwrite: true, onComplete: function () { go(href); } });
  };
  $$("a[href]").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!/^[a-z0-9\-]+\.html(#[a-z0-9\-]+)?$/i.test(href) || a.target) return;
    on(a, "click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault(); setMenu(false);
      var d = a.closest("dialog"); if (d && d.open) d.close();
      leave(href, a);
    });
  });
  on(window, "pageshow", function (e) { if (e.persisted && veil) { G && G.set(veil, { clipPath: "inset(100% 0% 0% 0%)" }); root.classList.remove("veil-in"); } });

  /* ---------- Progression du défilement ---------- */
  var spb = $(".sp i");
  if (spb) {
    var spu = function () { var m = document.documentElement.scrollHeight - window.innerHeight; spb.style.transform = "scaleX(" + (m > 0 ? clamp((window.scrollY || 0) / m, 0, 1) : 0) + ")"; };
    on(window, "scroll", spu, { passive: true }); on(window, "resize", spu); spu();
  }

  /* ---------- Curseur personnalisé : retiré, le pointeur du système suffit ---------- */
  var cur = null;
  if (cur && fine && motion && G.quickTo) {
    var qx = G.quickTo(cur, "x", { duration: 0.35, ease: "power3" }), qy = G.quickTo(cur, "y", { duration: 0.35, ease: "power3" });
    on(window, "pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      cur.classList.add("is-on"); qx(e.clientX); qy(e.clientY);
      var t = e.target && e.target.closest && e.target.closest("a, button, summary, label, [role=tab], [role=radio], select");
      cur.classList.toggle("is-link", !!t);
    }, { passive: true });
    on(root, "mouseleave", function () { cur.classList.remove("is-on"); });
    on(window, "pointerdown", function () { cur.classList.add("is-down"); });
    on(window, "pointerup", function () { cur.classList.remove("is-down"); });
  }

  /* ---------- Titres révélés ligne par ligne ---------- */
  var splitLines = function (el) {
    if (el.__lines) return el.__lines;
    var html = el.innerHTML, tmp = document.createElement("div"), words = [];
    /* découpe en mots en gardant les balises inline (em, br, strong) */
    var walk = function (node, wrap) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          n.textContent.split(/([ \t\n\r]+)/).forEach(function (w) {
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
        G.fromTo(ls, { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, duration: DUR.l, stagger: 0.09, ease: EZ,
          scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
      $$("[data-rv]").forEach(function (el) {
        G.to(el, { opacity: 1, y: 0, duration: DUR.l, ease: EZ, scrollTrigger: { trigger: el, start: "top 92%", once: true } });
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

  /* ---------- Table cartographique de Paris et de l'Essonne (reprise de l'univers D) ---------- */
  (function () {
    if (!$(".map3d")) return;
    var DEG = Math.PI / 180, EZ = "expo.out", EZI = "expo.inOut", EZX = "expo.in", D = { s: 0.45, m: 0.8, l: 1.2 };
    var PAL = { black: 0x0e1520, ink: 0x0e1520, paper: 0xf7f5f0, mineral: 0x5d6470, cin: 0x8a6a2e };
    var lerp = function (a, b, t) { return a + (b - a) * t; };
    var whenFonts = function (cb) { try { if (document.fonts && document.fonts.load) { Promise.all([document.fonts.load('400 120px "Fraunces"'), document.fonts.load('500 40px "Manrope"')]).then(cb, cb); return; } } catch (e) {} cb(); };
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
    box(10, 1.2, 0, -7, 2, 0x8a6a2e, 0.9); box(4, 4, 0, 2, -9, 0xffffff, 1.2);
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
    var hemi = new T3.HemisphereLight(0xfffaf2, 0x4a5568, 0.7); scene.add(hemi);
    var sun = new T3.DirectionalLight(0xfff0de, 1.3); sun.position.set(-70, 150, 55); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
    var sc = sun.shadow.camera; sc.left = -85; sc.right = 85; sc.top = 85; sc.bottom = -85; sc.near = 30; sc.far = 420;
    scene.add(sun);
    var fill = new T3.DirectionalLight(0xffe2d4, 0.32); fill.position.set(90, 45, -80); scene.add(fill);
    var ground = new T3.Mesh(new T3.PlaneGeometry(900, 900), new T3.ShadowMaterial({ opacity: 0.3 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -3.4; ground.receiveShadow = true; scene.add(ground);

    /* le socle : un plateau tourné, cadran gravé et tranche lettrée */
    var table = new T3.Group(); scene.add(table);
    var RAD = 66, PH = 3.2;
    var sideCv = document.createElement("canvas"); sideCv.width = 4096; sideCv.height = 64;
    var sideTex = canvasTex(sideCv); sideTex.wrapS = T3.RepeatWrapping;
    var paintSide = function (txt) {
      var c = sideCv.getContext("2d"); c.fillStyle = "#17222F"; c.fillRect(0, 0, 4096, 64);
      c.fillStyle = "#C9A86A"; c.font = "500 25px Manrope, Arial, sans-serif"; c.textBaseline = "middle";
      var s = (txt + "     ").toUpperCase(), x = 10;
      while (x < 4080) for (var i = 0; i < s.length && x < 4080; i++) { c.fillText(s[i], x, 34); x += c.measureText(s[i]).width + 7; }
      sideTex.needsUpdate = true;
    };
    var SIDE = { p: "Paris · 75 · Vingt arrondissements", e: "Essonne · 91 · Communes du département" };
    paintSide(SIDE[(opts && opts.zone) || "p"]);
    var topM = new T3.MeshStandardMaterial({ color: 0x020509, roughness: 0.75, metalness: 0.1, envMapIntensity: 0.08 });
    var plinth = new T3.Mesh(new T3.CylinderGeometry(RAD, RAD + 1.4, PH, 160, 1),
      [new T3.MeshStandardMaterial({ map: sideTex, roughness: 0.5, metalness: 0.2, envMapIntensity: 0.6 }), topM, topM]);
    plinth.position.y = -PH / 2; plinth.receiveShadow = true; plinth.castShadow = true; table.add(plinth);
    var inkLine = function (o) { return new T3.MeshBasicMaterial({ color: PAL.paper, transparent: true, opacity: o, depthWrite: false }); };
    var ring1 = new T3.Mesh(new T3.RingGeometry(RAD - 3.3, RAD - 3.05, 192), inkLine(0.28)); ring1.rotation.x = -Math.PI / 2; ring1.position.y = 0.03; table.add(ring1);
    var ring2 = new T3.Mesh(new T3.RingGeometry(RAD - 0.9, RAD - 0.75, 192), inkLine(0.18)); ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.03; table.add(ring2);
    var tickG = new T3.BoxGeometry(0.2, 0.06, 1), tickM = new T3.MeshStandardMaterial({ color: 0xc9a86a, roughness: 0.4, metalness: 0.55 });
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
      x.fillStyle = main ? "#A9843F" : "#0E1520";
      x.beginPath(); if (x.roundRect) x.roundRect(20, 22, 216, 84, 42); else x.rect(20, 22, 216, 84); x.fill();
      if (!main) { x.lineWidth = 5; x.strokeStyle = "rgba(201,168,106,.85)"; x.stroke(); }
      x.fillStyle = "#f1ede4"; x.font = "600 54px Manrope, Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 128, 66);
      return canvasTex(c);
    };
    var numTex = function (txt, light) {
      var c = document.createElement("canvas"); c.width = 128; c.height = 128; var x = c.getContext("2d");
      x.fillStyle = light ? "rgba(241,237,228,.9)" : "rgba(18,18,18,.5)"; x.font = 'italic 300 78px "Fraunces", Georgia, serif';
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
        m.userData = { pts: pts, name: sh.n, cap: new T3.Color(capC), capM: capM, side: new T3.Color(sideC), sideM: sideM, lift: 0, lt: 0, cx: cx * scl, cy: cy * scl, d: depth, here: here, main: main };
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
        o.userData.arc = mat; o.userData.arcP = [A.clone(), M.clone(), B.clone()];
      });
      Z.hits = Z.pins.map(function (o) { return o.userData.hit; });
      table.add(Z.g); table.add(Z.pg);
      Z.show = function (delay) {
        Z.g.visible = Z.pg.visible = true;
        Z.meshes.forEach(function (m) {
          var dd = Math.hypot(m.userData.cx, m.userData.cy) / Z.maxR;
          G.fromTo(m.scale, { z: 0.001 }, { z: 1, duration: DUR.l, ease: EZ, delay: delay + dd * 0.75, overwrite: true });
        });
        Z.pins.forEach(function (o, j) { G.fromTo(o.scale, { y: 0.001 }, { y: 1, duration: DUR.l, ease: EZ, delay: delay + 0.75 + j * 0.07, overwrite: true }); });
        Z.ag.visible = true;
        Z.arcMats.forEach(function (m, i) { G.fromTo(m.uniforms.uP, { value: 0 }, { value: 1, duration: DUR.l, ease: EZI, delay: delay + 1.4 + i * 0.09, overwrite: true }); });
      };
      Z.hide = function (done) {
        Z.pins.forEach(function (o) { G.to(o.scale, { y: 0.001, duration: DUR.s, ease: EZX, overwrite: true }); });
        Z.arcMats.forEach(function (m) { G.to(m.uniforms.uP, { value: 0, duration: DUR.s, ease: EZX, overwrite: true }); });
        var last = 0;
        Z.meshes.forEach(function (m) {
          var dd = 1 - Math.hypot(m.userData.cx, m.userData.cy) / Z.maxR; last = Math.max(last, dd * 0.35);
          G.to(m.scale, { z: 0.001, duration: DUR.s, ease: EZX, delay: dd * 0.35, overwrite: true });
        });
        G.delayedCall(last + 0.6, function () { Z.g.visible = Z.pg.visible = Z.ag.visible = false; if (done) done(); });
      };
      return Z;
    };
    var zones = { p: mkZone("p"), e: mkZone("e") }, cur = (opts && opts.zone) || "p";
    zones.e.g.visible = zones.e.pg.visible = zones.e.ag.visible = false;
    whenFonts(function () { if (S.dead) return; paintSide(SIDE[cur]); });

    /* caméra en orbite : intro au défilement, glisser pour tourner, léger balancement */
    var orb = { az: 32, pol: 52, r: 300, azO: 0, polO: 0 }, intro = { v: 0 }, target = new V3(0, 3, 0), zm = { k: 1 };
    S.onResize = function (w, h) {
      var t = Math.tan(cam.fov * DEG / 2), a = w / h;
      orb.r = Math.max(112 / t, 150 / (t * a)) / 2 * 1.04;
    };
    S.onResize(S.w, S.h);
    var hovM = null, hovP = null, sel = -1, drag = null, moved = 0, foc = null, det = null, fa = { v: 0 }, vo = { x: 0, y: 0 }, DIM = new T3.Color(0x121a26), tmpC = new T3.Color();

    /* zoom sur un lieu : le secteur reste en relief, la ville pousse autour, le bâtiment est maquetté */
    var paperM = new T3.MeshStandardMaterial({ color: 0xf3eee5, roughness: 0.88, envMapIntensity: 0.35 });
    var paper2M = new T3.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.9, envMapIntensity: 0.3 });
    var goldM = new T3.MeshStandardMaterial({ color: 0xc9a86a, roughness: 0.35, metalness: 0.7, envMapIntensity: 0.9 });
    var slateM = new T3.MeshStandardMaterial({ color: 0x3a4656, roughness: 0.55, metalness: 0.2 });
    var glassM = new T3.MeshStandardMaterial({ color: 0x9fb2c4, roughness: 0.15, metalness: 0.6, envMapIntensity: 1 });
    var boxG = new T3.BoxGeometry(1, 1, 1);
    /* fenêtres allumées pour la vue de nuit */
    var winTex = (function () {
      var c = document.createElement("canvas"); c.width = c.height = 64; var x = c.getContext("2d"), r = 0.37;
      x.fillStyle = "#000"; x.fillRect(0, 0, 64, 64);
      for (var i = 0; i < 4; i++) for (var j = 0; j < 6; j++) { r = (r * 9301 + 49297) % 233280 / 233280; if (r < 0.46) { x.fillStyle = "rgba(255,212,150," + (0.5 + (r * 7 % 1) * 0.5).toFixed(2) + ")"; x.fillRect(6 + i * 14, 5 + j * 10, 8, 5); } }
      var t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t;
    })();
    var cityM = new T3.MeshStandardMaterial({ color: 0xf3eee5, roughness: 0.88, envMapIntensity: 0.35, emissive: 0xffcf8a, emissiveMap: winTex, emissiveIntensity: 0 });
    var NCITY = new T3.Color(0x2a3240), nt = { v: 0 }, NIGHT = new T3.Color(0x1a2330), MOON = new T3.Color(0x9fb4d8), SUNC = new T3.Color(0xfff0de);
    var seeded = function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    var part = function (g, geo, mat, x, y, z, sx, sy, sz, ry) {
      var m = new T3.Mesh(geo, mat); m.position.set(x, y, z); if (sx) m.scale.set(sx, sy, sz); if (ry) m.rotation.y = ry;
      m.castShadow = m.receiveShadow = true; g.add(m); return m;
    };
    var LM = { "Tribunal judiciaire de Paris": "tj", "Cour d'appel de Paris": "palais", "Prison de Paris-La Santé": "sante", "Le cabinet": "haus", "Évry-Courcouronnes": "tje", "Fleury-Mérogis": "fleury" };
    var landmark = function (name) {
      var g = new T3.Group(), k = LM[name] || "comm";
      if (k === "tj") {
        /* tour en gradins : quatre volumes empilés, terrasses plantées */
        [[5.6, 3, 4.2], [4.6, 2.6, 3.4], [3.6, 2.3, 2.7], [2.6, 2, 2]].reduce(function (y, d, i) {
          part(g, boxG, i % 2 ? glassM : paperM, 0, y + d[1] / 2, 0, d[0], d[1], d[2]);
          part(g, boxG, goldM, 0, y + d[1] + 0.06, 0, d[0] + 0.25, 0.12, d[2] + 0.25);
          return y + d[1] + 0.12;
        }, 0);
      } else if (k === "palais") {
        /* palais de justice : corps de bâtiment, toiture, colonnade et flèche */
        part(g, boxG, paperM, 0, 1.1, 0, 7, 2.2, 3.6);
        var roof = part(g, new T3.CylinderGeometry(1.9, 1.9, 7, 3), slateM, 0, 2.2 + 0.95, 0); roof.rotation.z = Math.PI / 2; roof.scale.set(1, 1, 0.95);
        for (var c = -3; c <= 3; c++) part(g, new T3.CylinderGeometry(0.13, 0.13, 1.9, 10), paper2M, c * 0.95, 0.95, 1.95);
        part(g, boxG, paper2M, 0, 2.3, 2.0, 7.2, 0.25, 0.5);
        part(g, new T3.ConeGeometry(0.42, 4, 12), goldM, 2.6, 5.2, 0);
      } else if (k === "sante") {
        /* enceinte trapézoïdale, bâtiments rayonnants, chemin de ronde */
        var W = 7, H = 5.6, h = 1.3, t = 0.28;
        part(g, boxG, paper2M, 0, h / 2, -H / 2, W, h, t); part(g, boxG, paper2M, 0, h / 2, H / 2, W * 0.8, h, t);
        part(g, boxG, paper2M, -W / 2 + 0.35, h / 2, 0, t, h, H, 0.12); part(g, boxG, paper2M, W / 2 - 0.35, h / 2, 0, t, h, H, -0.12);
        part(g, boxG, paperM, 0, 1, 0, 4.6, 2, 0.95); part(g, boxG, paperM, 0, 1, 0, 0.95, 2, 4.2);
        part(g, boxG, paperM, 0, 1, 0, 3.6, 2, 0.95, Math.PI / 4); part(g, boxG, paperM, 0, 1, 0, 3.6, 2, 0.95, -Math.PI / 4);
        part(g, new T3.CylinderGeometry(0.9, 0.9, 2.5, 20), goldM, 0, 1.25, 0);
      } else if (k === "haus") {
        /* immeuble haussmannien : façade, balcons dorés, toit en zinc */
        part(g, boxG, paperM, 0, 1.6, 0, 5, 3.2, 3.2);
        part(g, boxG, goldM, 0, 1.25, 1.66, 5.05, 0.1, 0.18); part(g, boxG, goldM, 0, 2.55, 1.66, 5.05, 0.1, 0.18);
        var mans = part(g, new T3.CylinderGeometry(1.75, 2.55, 1.3, 4), slateM, 0, 3.85, 0, 1, 1, 0.66); mans.rotation.y = Math.PI / 4;
        mans.scale.set(1.38, 1, 0.9);
        part(g, boxG, paper2M, 1.3, 4.7, 0, 0.35, 0.6, 0.35); part(g, boxG, paper2M, -1.3, 4.7, 0, 0.35, 0.6, 0.35);
      } else if (k === "tje") {
        /* palais de justice contemporain : socle, volume vitré, auvent */
        part(g, boxG, paperM, 0, 0.9, 0, 6.4, 1.8, 4);
        part(g, boxG, glassM, -0.6, 2.6, 0, 4.4, 1.6, 3.2);
        part(g, boxG, goldM, 0.2, 3.5, 0, 6.8, 0.16, 4.4);
      } else if (k === "fleury") {
        /* plan en étoile : bâtiments en branches autour d'un noyau, mur d'enceinte */
        part(g, new T3.CylinderGeometry(1.3, 1.3, 2, 6), goldM, 0, 1, 0);
        for (var b = 0; b < 5; b++) {
          var a = b / 5 * Math.PI * 2, r = 2.6;
          part(g, boxG, paperM, Math.sin(a) * r, 0.85, Math.cos(a) * r, 0.95, 1.7, 3.2, a);
          var a2 = a + 0.5, r2 = 4.6; part(g, boxG, paper2M, Math.sin(a2) * r2, 0.6, Math.cos(a2) * r2, 0.8, 1.2, 1.9, a2 + 0.5);
        }
        var wall = new T3.Mesh(new T3.CylinderGeometry(6.4, 6.4, 1, 56, 1, true), new T3.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.9, side: T3.DoubleSide }));
        wall.position.y = 0.5; wall.castShadow = true; g.add(wall);
      } else {
        /* commissariat : bâtiment, porche, mât et drapeau */
        part(g, boxG, paperM, 0, 0.9, 0, 3.6, 1.8, 2.4);
        part(g, boxG, slateM, 0, 0.45, 1.3, 1.2, 0.9, 0.3);
        part(g, new T3.CylinderGeometry(0.06, 0.06, 3.4, 8), goldM, 1.4, 1.7, 1.2);
        var fc = document.createElement("canvas"); fc.width = 96; fc.height = 64; var fx = fc.getContext("2d");
        ["#24407a", "#f3eee5", "#c8432e"].forEach(function (col, i) { fx.fillStyle = col; fx.fillRect(i * 32, 0, 32, 64); });
        var fl = new T3.Mesh(new T3.PlaneGeometry(1.2, 0.8), new T3.MeshStandardMaterial({ map: canvasTex(fc), side: T3.DoubleSide, roughness: 0.8 }));
        fl.position.set(2.05, 3, 1.2); g.add(fl);
      }
      return g;
    };
    var dropDetail = function (fast) {
      if (!det) return;
      var g = det; det = null;
      G.to(g.scale, { y: 0.001, duration: fast ? 0.2 : 0.55, ease: EZX, onComplete: function () { table.remove(g); } });
    };
    var buildDetail = function (Z, hm, o) {
      var g = new T3.Group(), p = o.userData.p, scl = Z.scl, isP = Z.key === "p", s = isP ? 1 : 0.6;
      g.position.y = hm ? hm.userData.d + 0.48 : 0.1;
      if (hm) {
        var pts = hm.userData.pts, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, A = 0;
        pts.forEach(function (q, i) { var r = pts[(i + 1) % pts.length]; A += q[0] * r[1] - r[0] * q[1]; x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
        var area = Math.abs(A / 2) * scl * scl, n = Math.round(clamp(area / (isP ? 2.4 : 1.5), 16, 170));
        var im = new T3.InstancedMesh(boxG, cityM, n), dm2 = new T3.Object3D(), k = 0, tries = 0, rnd = seeded(p.n * 97 + (isP ? 1 : 7)), mg = (isP ? 0.9 : 0.5) / scl;
        var clear = (isP ? 4.6 : 3.2) / scl;
        while (k < n && tries < n * 60) {
          tries++;
          var x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
          if (!pinIn(pts, x, y) || !pinIn(pts, x + mg, y) || !pinIn(pts, x - mg, y) || !pinIn(pts, x, y + mg) || !pinIn(pts, x, y - mg)) continue;
          if (Math.hypot(x - p.x, y - p.y) < clear) continue;
          var w = (isP ? 0.7 : 0.45) + rnd() * (isP ? 1.1 : 0.6), dp = (isP ? 0.7 : 0.45) + rnd() * (isP ? 1.1 : 0.6), hh = (isP ? 0.7 : 0.3) + rnd() * rnd() * (isP ? 3 : 1.2);
          dm2.position.set(x * scl, hh / 2, -y * scl); dm2.rotation.set(0, (rnd() < 0.5 ? 0 : Math.PI / 2) + (rnd() - 0.5) * 0.35, 0);
          dm2.scale.set(w, hh, dp); dm2.updateMatrix(); im.setMatrixAt(k++, dm2.matrix);
        }
        im.count = k; im.castShadow = im.receiveShadow = true; g.add(im);
      }
      var lm = landmark(p.t); lm.scale.setScalar(s); lm.position.set(o.position.x + 3.4 * s, 0, o.position.z + 1.4 * s); lm.rotation.y = -0.35; g.add(lm);
      g.scale.y = 0.001; table.add(g);
      G.to(g.scale, { y: 1, duration: motion ? 1.4 : 0, ease: EZ, delay: motion ? 0.55 : 0 });
      return g;
    };
    S.onFrame = function (t, fd) {
      var iv = intro.v;
      var sw = 1 - fa.v;
      var az = (lerp(-10, orb.az, iv) + orb.azO + Math.sin(t * 0.22) * 2.2 * sw) * DEG;
      var pol = clamp(lerp(16, orb.pol, iv) + orb.polO + Math.sin(t * 0.17) * 0.8 * sw, 12, 70) * DEG;
      if (Math.abs(vo.x) > 0.5 || Math.abs(vo.y) > 0.5) cam.setViewOffset(S.w, S.h, -vo.x, -vo.y, S.w, S.h); else if (cam.view && cam.view.enabled) cam.clearViewOffset();
      var rr = orb.r * zm.k;
      cam.position.set(target.x + rr * Math.sin(pol) * Math.sin(az), target.y + rr * Math.cos(pol), target.z + rr * Math.sin(pol) * Math.cos(az));
      cam.lookAt(target);
      var Z = zones[cur];
      Z.arcMats.forEach(function (m) { m.uniforms.uT.value = t; });
      Z.meshes.forEach(function (m) {
        var u = m.userData; u.lt = m === hovM ? 1 : 0;
        u.dv = u.dv || 0; u.dt = u.dt || 0;
        if (Math.abs(u.lt - u.lift) > 0.001 || Math.abs(u.dt - u.dv) > 0.001 || u.nv !== nt.v) {
          u.nv = nt.v;
          u.lift += (u.lt - u.lift) * 0.14; m.position.y = u.lift * 1.8; u.dv += (u.dt - u.dv) * (1 - Math.exp(-(fd || 0.016) * 4)); if (Math.abs(u.dt - u.dv) < 0.002) u.dv = u.dt;
          tmpC.copy(u.cap); if (!u.main) tmpC.lerp(HL, u.lift * 0.75);
          tmpC.lerp(NIGHT, nt.v * 0.62 * (1 - u.dv * 0.4));
          u.capM.color.copy(tmpC.lerp(DIM, u.dv * 0.86)); u.sideM.color.copy(u.side).lerp(NIGHT, nt.v * 0.7).lerp(DIM, u.dv * 0.9);
        }
      });
      Z.pins.forEach(function (o) {
        var u = o.userData; u.ht = (o === hovP || u.j === sel) ? 1 : 0;
        u.hot += (u.ht - u.hot) * 0.12;
        u.head.scale.setScalar(u.base * (1 + u.hot * 0.35) * (o === foc ? 0.55 : 1));
        u.beam.material.uniforms.uA.value = u.hot;
        var ph = (t * 0.7 + u.j * 0.13) % 1, pulse = u.p.m || u.hot > 0.05;
        u.ring.scale.setScalar(pulse ? 1 + ph * 2.4 : 1);
        u.ring.material.opacity = pulse ? 0.55 * (1 - ph) * Math.max(u.hot, u.p.m ? 1 : 0) : 0.35;
        u.lab.material.opacity = clamp(o.scale.y * 1.2 - 0.2, 0, 1);
        o.visible = o.scale.y > 0.03;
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
      hovP = r.pin || null; hovM = r.pin || foc ? null : (r.mesh || null);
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
      if (!r.pin && cb.blank) cb.blank();
    });

    /* cadrage mesuré : la caméra est simulée dans sa pose finale, les points sont projetés, puis zoom et décalage sont corrigés */
    var solve = function (pts3, t, R, padL, kMin, fill) {
      var pad = Math.max(0, padL || 0), fw = Math.max(1, S.w - pad), tn = Math.tan(cam.fov * DEG / 2);
      var K = clamp(Math.max(R * 1.4 / tn, R * 1.55 / (tn * fw / S.h)) / orb.r, 0.12, 0.85);
      var sp = cam.position.clone(), sq = cam.quaternion.clone(), sv = cam.view && cam.view.enabled ? Object.assign({}, cam.view) : null;
      var vx = pad / 2, vy = 0, M = S.w < 700 ? 18 : 34, paz = orb.az * DEG, ppol = clamp(orb.pol - 6, 12, 70) * DEG;
      for (var it = 0; it < 5; it++) {
        var rr = orb.r * K;
        cam.position.set(t.x + rr * Math.sin(ppol) * Math.sin(paz), t.y + rr * Math.cos(ppol), t.z + rr * Math.sin(ppol) * Math.cos(paz));
        cam.lookAt(t); cam.setViewOffset(S.w, S.h, -vx, -vy, S.w, S.h); cam.updateMatrixWorld();
        var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        pts3.forEach(function (v) { var s = S.toScreen(v); x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y); });
        K = clamp(K * Math.max((x1 - x0) / (fw - 2 * M), (y1 - y0) / (S.h - 2 * M)) / fill, kMin, 0.95);
        vx += (pad + fw / 2) - (x0 + x1) / 2; vy += S.h / 2 - (y0 + y1) / 2;
      }
      cam.position.copy(sp); cam.quaternion.copy(sq);
      if (sv) cam.setViewOffset(sv.fullWidth, sv.fullHeight, sv.offsetX, sv.offsetY, sv.width, sv.height); else cam.clearViewOffset();
      cam.updateMatrixWorld();
      return { K: K, vx: vx, vy: vy, pad: pad, fw: fw };
    };
    var hmOf = function (Z, q) { var r = null; if (q) Z.meshes.forEach(function (m) { if (m.userData.here.indexOf(q.userData.p) >= 0) r = m; }); return r; };
    var API = {
      S: S,
      hasRoute: function (j) { var o = zones[cur].pins[j]; return !!(o && o.userData.arc); },
      /* trajet : le cabinet et le lieu restent en relief, l'arc se trace de l'un à l'autre */
      route: function (j, padL) {
        var Z = zones[cur], o = Z.pins[j]; if (!o || !o.userData.arc) return false;
        sel = j; foc = o; hovM = null; showTip(null, null);
        var mp = Z.pins.filter(function (q) { return q.userData.p.m; })[0], h1 = hmOf(Z, o), h0 = hmOf(Z, mp), dd = motion ? 1.1 : 0;
        Z.meshes.forEach(function (m) { var k = m === h1 || m === h0; G.to(m.scale, { z: k ? 1 : 0.22, duration: dd, ease: EZ, overwrite: true }); m.position.y = 0; m.userData.dt = k ? 0 : 1; });
        Z.pins.forEach(function (q) { G.to(q.scale, { y: q === o || q === mp ? 0.6 : 0.001, duration: dd * 0.6, ease: EZ, overwrite: true }); });
        Z.arcMats.forEach(function (m) { if (m !== o.userData.arc) G.to(m.uniforms.uP, { value: 0, duration: 0.4, overwrite: true }); });
        G.fromTo(o.userData.arc.uniforms.uP, { value: 0 }, { value: 1, duration: motion ? 1.8 : 0, ease: EZI, delay: motion ? 0.6 : 0, overwrite: true });
        dropDetail(true);
        var ap = o.userData.arcP.map(function (v) { return table.localToWorld(v.clone()); });
        var pts3 = [ap[0], ap[2], ap[0].clone().setY(ap[0].y + 7), ap[2].clone().setY(ap[2].y + 7)];
        for (var s = 0; s <= 1.001; s += 0.25) { var a = 1 - s; pts3.push(new V3(a * a * ap[0].x + 2 * a * s * ap[1].x + s * s * ap[2].x, a * a * ap[0].y + 2 * a * s * ap[1].y + s * s * ap[2].y, a * a * ap[0].z + 2 * a * s * ap[1].z + s * s * ap[2].z)); }
        var t = ap[0].clone().add(ap[2]).multiplyScalar(0.5); t.y = 4;
        var fr = solve(pts3, t, ap[0].distanceTo(ap[2]) / 2 + 6, padL, 0.18, 0.8), du = motion ? 1.6 : 0;
        G.to(target, { x: t.x, y: t.y, z: t.z, duration: du, ease: EZ, overwrite: true });
        G.to(zm, { k: fr.K, duration: du, ease: EZ, overwrite: true });
        G.to(vo, { x: fr.vx, y: fr.vy, duration: du, ease: EZ, overwrite: true });
        G.to(fa, { v: 1, duration: du * 0.6, ease: EZ, overwrite: true });
        G.to(orb, { polO: -6, azO: 0, duration: du, ease: EZ, overwrite: true });
        return true;
      },
      /* vue de nuit : lune froide, quartiers dans l'ombre, fenêtres allumées */
      night: function (on_) {
        G.to(nt, { v: on_ ? 1 : 0, duration: motion ? 1.3 : 0, ease: "sine.inOut", overwrite: true, onUpdate: function () {
          var v = nt.v;
          hemi.intensity = lerp(0.7, 0.2, v); sun.intensity = lerp(1.3, 0.38, v); sun.color.copy(SUNC).lerp(MOON, v);
          fill.intensity = lerp(0.32, 0.1, v); cityM.emissiveIntensity = v * 2.2; S.r.toneMappingExposure = lerp(1.02, 0.96, v);
          cityM.color.setHex(0xf3eee5).lerp(NCITY, v * 0.95); paperM.color.setHex(0xf3eee5).lerp(NCITY, v * 0.55);
          scene.traverse(function (ob) { [].concat(ob.material || []).forEach(function (m) { if (m.envMapIntensity === undefined) return; if (m.userData.e0 === undefined) m.userData.e0 = m.envMapIntensity; m.envMapIntensity = m.userData.e0 * (1 - 0.8 * v); }); });
        } });
      },
      intro: function () { G.to(intro, { v: 1, duration: DUR.l, ease: EZ }); zones[cur].show(0.15); },
      zone: function (z) {
        if (z === cur) return;
        var from = zones[cur]; cur = z; sel = 0; hovM = hovP = null;
        from.hide();
        G.to(table.rotation, { y: "+=" + Math.PI * 2, duration: DUR.l, ease: EZI });
        G.delayedCall(0.7, function () { paintSide(SIDE[z]); zones[z].show(0.15); });
      },
      hot: function (j) { sel = j; },
      bb: function () { var hm = API.__hm, Z = API.__Z; if (!hm) return null; var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        hm.userData.pts.forEach(function (q) { var v = table.localToWorld(new V3(q[0] * Z.scl, hm.userData.d, -q[1] * Z.scl)), sc = S.toScreen(v); x0 = Math.min(x0, sc.x); x1 = Math.max(x1, sc.x); y0 = Math.min(y0, sc.y); y1 = Math.max(y1, sc.y); });
        return [Math.round(x0), Math.round(x1), Math.round(y0), Math.round(y1), hm.userData.name]; },
      dbg: function () { var Z = zones[cur]; return { night: [nt.v, +hemi.intensity.toFixed(2), +sun.intensity.toFixed(2), cityM.emissiveIntensity, det ? det.children.length : -1], cur: cur, pins: Z.pins.map(function (o) { return +o.scale.y.toFixed(2); }), arcs: Z.arcMats.map(function (m) { return +m.uniforms.uP.value.toFixed(2); }), foc: !!foc, k: +zm.k.toFixed(2), last: API.__l, dim: Z.meshes.map(function (m) { return +(m.userData.dv || 0).toFixed(2); }).slice(0, 6), col: Z.meshes[0].userData.capM.color.getHexString(), r: Math.round(orb.r), tg: [target.x, target.z].map(Math.round), w: S.w, h: S.h }; },
      focus: function (j, padL) {
        var Z = zones[cur], o = Z.pins[j]; if (!o) return "";
        var was = !!foc; sel = j; foc = o; hovM = null; showTip(null, null);
        var hm = null; Z.meshes.forEach(function (m) { if (m.userData.here.indexOf(o.userData.p) >= 0) hm = m; });
        var dd = motion ? 1.1 : 0;
        Z.meshes.forEach(function (m) { G.to(m.scale, { z: m === hm ? 1 : 0.22, duration: dd, ease: EZ, overwrite: true }); m.position.y = 0; m.userData.dt = m === hm ? 0 : 1; });
        Z.pins.forEach(function (q) { G.to(q.scale, { y: q === o ? 0.42 : 0.001, duration: dd * 0.6, ease: EZ, overwrite: true }); });
        Z.arcMats.forEach(function (m) { G.to(m.uniforms.uP, { value: 0, duration: dd * 0.5, overwrite: true }); });
        dropDetail(true); det = buildDetail(Z, hm, o);
        var p = o.getWorldPosition(new V3()), t = p.clone(), R = 9;
        if (hm) {
          var u = hm.userData, sc = Z.scl, c = table.localToWorld(new V3(u.cx, 0, -u.cy));
          R = 0; u.pts.forEach(function (q) { R = Math.max(R, Math.hypot(q[0] * sc - u.cx, q[1] * sc - u.cy)); });
          t = c.clone().lerp(p, 0.25); R = Math.max(R * 0.9, t.distanceTo(p) + 5);
        }
        t.y = hm ? hm.userData.d * 0.6 : 2;
        var pts3 = [p.clone(), p.clone().setY(p.y + 7)];
        if (hm) hm.userData.pts.forEach(function (q) { pts3.push(table.localToWorld(new V3(q[0] * Z.scl, hm.userData.d, -q[1] * Z.scl))); pts3.push(table.localToWorld(new V3(q[0] * Z.scl, 0, -q[1] * Z.scl))); });
        var fr = solve(pts3, t, R, padL, Z.key === "e" ? 0.3 : 0.2, 0.76), K = fr.K, vx = fr.vx, vy = fr.vy, pad = fr.pad, fw = fr.fw;
        var du = motion ? 1.5 : 0;
        API.__hm = hm; API.__Z = Z;
        API.__l = { R: +R.toFixed(1), pad: pad, fw: fw, K: +K.toFixed(2), orb: Math.round(orb.r) };
        G.to(target, { x: t.x, y: t.y, z: t.z, duration: du, ease: EZ, overwrite: true });
        if (was && motion) G.to(zm, { keyframes: [{ k: Math.max(zm.k, K) * 1.35, duration: du * 0.45, ease: "sine.inOut" }, { k: K, duration: du * 0.55, ease: EZ }], overwrite: true });
        else G.to(zm, { k: K, duration: du, ease: EZ, overwrite: true });
        G.to(vo, { x: vx, y: vy, duration: du, ease: EZ, overwrite: true });
        G.to(fa, { v: 1, duration: du * 0.6, ease: EZ, overwrite: true });
        G.to(orb, { polO: -6, azO: 0, duration: du, ease: EZ, overwrite: true });
        return hm ? hm.userData.name : "";
      },
      reset: function () {
        if (foc) {
          var Z = zones[cur], dd = motion ? 0.9 : 0;
          Z.meshes.forEach(function (m) { G.to(m.scale, { z: 1, duration: dd, ease: EZ, overwrite: true }); m.userData.dt = 0; });
          Z.pins.forEach(function (q) { G.to(q.scale, { y: 1, duration: dd, ease: EZ, overwrite: true }); });
          Z.arcMats.forEach(function (m) { G.to(m.uniforms.uP, { value: 1, duration: dd, ease: EZI, delay: 0.4, overwrite: true }); });
          foc = null;
        }
        dropDetail(false);
        G.to(target, { x: 0, y: 3, z: 0, duration: motion ? 1.1 : 0, ease: EZ, overwrite: true });
        G.to(zm, { k: 1, duration: motion ? 1.1 : 0, ease: EZ, overwrite: true });
        G.to(orb, { polO: 0, duration: motion ? 1.1 : 0, ease: EZ, overwrite: true });
        G.to(vo, { x: 0, y: 0, duration: motion ? 1.1 : 0, ease: EZ, overwrite: true });
        G.to(fa, { v: 0, duration: motion ? 1.6 : 0, ease: "sine.inOut", overwrite: true });
      }
    };
    sel = 0;
    return API;
  }

  /* ---------- Table cartographique 3D ---------- */
  var m3 = $(".map3d");
  if (m3) {
    var zone3, tiltEl = $(".map3d-tilt", m3), stg = $(".map3d-stage", m3), plates = $$(".plate", m3), card = $(".map3d-card", m3), tabs3 = $$(".map3d-tabs button", m3);
    var sp = { v: motion ? 0 : 1 }, mx = 0, my = 0, cx = 0, cy = 0;
    var setCard = function (nd) {
      $$(".needle", m3).forEach(function (x) { x.classList.toggle("is-hot", x === nd); });
      if (!nd) return;
      $("b", card).textContent = nd.getAttribute("data-name"); $("span", card).textContent = nd.getAttribute("data-info");
      if (motion) G.fromTo(card.children, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: D.s, stagger: 0.04, ease: EZ, overwrite: true });
    };
    /* fiche d'un lieu : la carte zoome sur le repère et affiche ses informations */
    var mf = $(".mf", m3), mfNd = null, mg = null;
    var mfFill = function (sel, val, todo) {
      var row = $(sel, mf); if (!row) return;
      row.hidden = !val;
      var dd = $("dd", row); dd.textContent = val || "";
      if (todo === "1") { var t = document.createElement("span"); t.className = "todo"; t.textContent = "à confirmer"; dd.appendChild(t); }
    };
    var mfPad = function () {
      if (window.innerWidth < 900) return 0;
      var cr = $(".map3d-stage", m3).getBoundingClientRect(), fr = mf.getBoundingClientRect(); return fr.right - cr.left + 16;
    };
    var mfOpen = function (nd, z, j) {
      if (!mf || !nd || !nd.getAttribute("data-kind")) return;
      mfNd = nd;
      $(".mf-z", mf).textContent = z === "e" ? "Essonne · 91" : "Paris · 75";
      $(".mf-kind", mf).textContent = nd.getAttribute("data-kind");
      $(".mf-t", mf).textContent = nd.getAttribute("data-name");
      var addr = nd.getAttribute("data-addr");
      mfFill(".mf-a", addr === "Adresse" ? " " : addr, nd.getAttribute("data-at"));
      mfFill(".mf-c", nd.getAttribute("data-acc"), nd.getAttribute("data-ct"));
      mfFill(".mf-r", nd.getAttribute("data-role"), "0");
      var a = $(".mf-in", mf); a.href = nd.getAttribute("data-link"); a.textContent = nd.getAttribute("data-ll");
      var q = nd.getAttribute("data-name") + (addr && addr !== "Adresse" ? ", " + addr : "");
      $(".mf-map", mf).href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
      var narrow = window.innerWidth < 900, stgM = $(".map3d-stage", m3);
      if (narrow && mf.parentNode === stgM) stgM.parentNode.insertBefore(mf, stgM.nextSibling);
      if (!narrow && mf.parentNode !== stgM) stgM.insertBefore(mf, stgM.firstChild);
      mf.hidden = false; m3.classList.add("is-zoom");
      if (narrow) setTimeout(function () { var r = stgM.getBoundingClientRect(); if (Math.abs(r.top - 64) > 40) { var y = window.scrollY + r.top - 64; if (lenis) lenis.scrollTo(y, { duration: 1 }); else window.scrollTo({ top: y, behavior: motion ? "smooth" : "auto" }); } }, motion ? 450 : 0);
      if (motion) G.fromTo(mf, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: D.m, ease: EZ, overwrite: true, delay: mg ? 0.35 : 0 });
      var secR = $(".mf-s", mf);
      var list = $$('.plate[data-zone="' + z + '"] .needle', m3), nn = $(".mf-n", mf);
      if (nn) nn.textContent = String(j + 1).padStart(2, "0") + " / " + String(list.length).padStart(2, "0");
      mf.setAttribute("data-z", z); mf.setAttribute("data-j", j);
      var padL = mfPad();
      var rt = $(".mf-rt", mf); if (rt) { rt.hidden = !(mg && mg.hasRoute(j)); rt.setAttribute("aria-pressed", "false"); }
      if (mg) { var sec = mg.focus(j, padL); if (secR) { secR.hidden = !sec; $("dd", secR).textContent = sec || ""; } }
      else {
        if (secR) secR.hidden = true;
        var tb = $(".map3d-table", m3);
        tb.style.transformOrigin = nd.style.left + " " + nd.style.top; tb.classList.add("is-zoom");
      }
      setTimeout(function () { var h = $(".mf-t", mf); if (h) h.focus({ preventScroll: true }); }, motion ? 400 : 0);
    };
    var mfClose = function (back) {
      if (!mf || mf.hidden) return;
      mf.hidden = true; m3.classList.toggle("is-zoom", false);
      if (mg) mg.reset();
      var tb = $(".map3d-table", m3); if (tb) tb.classList.toggle("is-zoom", false);
      if (back && mfNd) { var jb = $(".jl-b.is-hot"); try { (mg ? (jb || $(".map3d-tabs button[aria-selected=true]", m3)) : mfNd).focus({ preventScroll: true }); } catch (e) {} }
    };
    if (mf) {
      on($(".mf-x", mf), "click", function () { mfClose(true); });
      var mfStep = function (d) {
        var z = mf.getAttribute("data-z"), list = $$('.plate[data-zone="' + z + '"] .needle', m3);
        var j = ((+mf.getAttribute("data-j") + d) % list.length + list.length) % list.length, nd = list[j];
        if (!nd) return; setCard(nd); jlHot(z, j, false); mfOpen(nd, z, j); if (mg) mg.hot(j);
      };
      on($(".mf-pv", mf), "click", function () { mfStep(-1); });
      on($(".mf-rt", mf), "click", function () {
        if (!mg) return;
        var b = $(".mf-rt", mf), on_ = b.getAttribute("aria-pressed") !== "true", j = +mf.getAttribute("data-j");
        b.setAttribute("aria-pressed", on_ ? "true" : "false");
        if (on_) mg.route(j, mfPad()); else mg.focus(j, mfPad());
      });
      on($(".mf-nx", mf), "click", function () { mfStep(1); });
      on(mf, "keydown", function (e) { if (e.key === "ArrowRight" && e.target.closest(".mf-nav")) mfStep(1); if (e.key === "ArrowLeft" && e.target.closest(".mf-nav")) mfStep(-1); });
      on(document, "keydown", function (e) { if (e.key === "Escape" && !mf.hidden) mfClose(true); });
    }
    var ndIndex = function (nd) { var pl = nd.closest(".plate"); return [pl.getAttribute("data-zone"), $$(".needle", pl).indexOf(nd)]; };

    /* répertoire des lieux : un repère choisi sur la carte s'allume dans la liste, et inversement */
    var jlBtns = $$(".jl-b");
    var jlHot = function (z, j, scroll) {
      var hit = null;
      jlBtns.forEach(function (b) { var on_ = b.getAttribute("data-z") === z && +b.getAttribute("data-j") === j; b.classList.toggle("is-hot", on_); if (on_) hit = b; });
      if (hit && scroll) {
        var y = hit.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35;
        if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: motion ? "smooth" : "auto" });
      }
    };
    jlBtns.forEach(function (b) {
      on(b, "click", function () {
        var z = b.getAttribute("data-z"), j = +b.getAttribute("data-j");
        var sw = z !== zone3;
        if (sw) { var tb = $('.map3d-tabs button[data-zone="' + z + '"]', m3); if (tb) tb.click(); }
        var y = m3.getBoundingClientRect().top + window.scrollY - (window.innerWidth < 900 ? 40 : 80);
        if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: motion ? "smooth" : "auto" });
        jlHot(z, j, false);
        G.delayedCall(sw ? (mg && motion ? 2.6 : 1.1) : 0.2, function () {
          var nd = $$('.plate[data-zone="' + z + '"] .needle', m3)[j]; if (nd) { setCard(nd); mfOpen(nd, z, j); }
          if (mg) mg.hot(j);
        });
      });
    });
    $$(".needle", m3).forEach(function (nd) {
      on(nd, "pointerenter", function () { setCard(nd); });
      on(nd, "focus", function () { setCard(nd); });
      on(nd, "click", function () { setCard(nd); var ix = ndIndex(nd); jlHot(ix[0], ix[1], false); mfOpen(nd, ix[0], ix[1]); });
    });
    var tick3 = null;
    var initGL = function () {
      if (mg || !glOK2) return;
      mg = mapGL(m3, { pick: function (z, j) { var nd = $$('.plate[data-zone="' + z + '"] .needle', m3)[j]; if (nd) { setCard(nd); mfOpen(nd, z, j); } jlHot(z, j, false); }, blank: function () { mfClose(false); } }, { zone: zone3 });
      if (!mg) return;
      window.__ccpMap = mg;
      if (!$(".map3d-night", m3)) {
        var nb = document.createElement("button"); nb.type = "button"; nb.className = "map3d-night"; nb.setAttribute("aria-pressed", "false");
        nb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/></svg><span>Vue de nuit</span>';
        $(".map3d-stage", m3).appendChild(nb);
        on(nb, "click", function () { var o = nb.getAttribute("aria-pressed") !== "true"; nb.setAttribute("aria-pressed", o ? "true" : "false"); m3.classList.toggle("is-night", o); mg.night(o); });
      }
      if (tick3) G.ticker.remove(tick3);
      $$(".plate", m3).forEach(function (pl) { $$(".needle", pl).forEach(function (nd, j) { on(nd, "focus", function () { if (mg) mg.hot(j); }); }); });
      var hint = $(".map3d-hint", m3); if (hint) hint.textContent = fine ? "Cliquez sur un repère pour zoomer et ouvrir sa fiche" : "Touchez un repère pour ouvrir sa fiche";
      ST.create({ trigger: m3, start: "top 72%", once: true, onEnter: mg.intro });
    };
    if (glOK2) {
      /* Three.js n'est initialisé qu'à l'approche de la carte : rien n'est calculé au chargement */
      var io3 = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io3.disconnect(); initGL(); } }, { rootMargin: "700px 0px" });
      io3.observe(m3); off.push(function () { io3.disconnect(); });
    }
    var grow = function (pl) { if (motion) G.fromTo($$(".nd-stick", pl), { height: 0 }, { height: function (i, el) { return getComputedStyle(el).getPropertyValue("--hgt"); }, duration: D.l, stagger: 0.06, ease: EZ, delay: 0.2 }); };
    zone3 = m3.getAttribute("data-zone") || "p";
    tabs3.forEach(function (t) { on(t, "click", function () {
      var z = t.getAttribute("data-zone"); if (z === zone3) return;
      mfClose(false);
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
      tick3 = function () {
        cx += (mx - cx) * 0.07; cy += (my - cy) * 0.07;
        tiltEl.style.transform = "rotateX(" + ((1 - sp.v) * -44 + cy * -8).toFixed(2) + "deg) rotateZ(" + (cx * 12 + (1 - sp.v) * 14).toFixed(2) + "deg) translateY(" + ((1 - sp.v) * 40).toFixed(1) + "px)";
      };
      if (!mg) { G.ticker.add(tick3); off.push(function () { G.ticker.remove(tick3); }); }
    }
  }
  })();

  /* ---------- Écran de chargement : monogramme, nom en bande, compteur, rideau ----------
     Joué une seule fois par session ; les pages suivantes s'ouvrent directement. */
  var heroQueue = [];
  var whenOpen = function (fn) { if (heroQueue) heroQueue.push(fn); else fn(); };
  var openSite = function () { var q = heroQueue || []; heroQueue = null; q.forEach(function (f) { f(); }); };
  (function () {
    var ld = $(".ld");
    if (!ld) { openSite(); return; }
    var seen = !!window.__ccpLd;
    try { seen = seen || sessionStorage.getItem("ccp-ld") === "1"; sessionStorage.setItem("ccp-ld", "1"); } catch (e) {}
    window.__ccpLd = true;
    var done = function () { root.classList.add("ld-done"); if (ld.parentNode) ld.parentNode.removeChild(ld); if (lenis) lenis.start(); };
    if (seen) { done(); openSite(); return; }
    ld.style.animation = "none";
    if (!motion) {
      ld.style.transition = "opacity .5s"; setTimeout(function () { ld.style.opacity = "0"; openSite(); }, 700); setTimeout(done, 1300);
      return;
    }
    if (lenis) lenis.stop();
    var chs = $$(".ld-t b", ld), dot = $(".ld-d", ld), inn = $(".ld-in", ld), curs = $$(".ld-cur i", ld);
    var ready = Promise.race([
      document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
      new Promise(function (r) { setTimeout(r, 1200); })
    ]);
    /* « Culioli » monte lettre à lettre, puis le point doré tombe et marque le nom */
    G.set(chs, { yPercent: 115 }); G.set(dot, { opacity: 0, scale: 0, y: -36 });
    var tl = G.timeline({ paused: true });
    tl.to(chs, { yPercent: 0, duration: 0.95, stagger: 0.055, ease: EZ }, 0)
      .to(dot, { opacity: 1, scale: 1, y: 0, duration: 0.75, ease: "back.out(2.4)" }, 0.6)
      .to(dot, { scale: 1.4, duration: 0.16, yoyo: true, repeat: 1, ease: "power1.inOut" }, 1.3)
      .to({}, { duration: 0.3 });
    var minTime = new Promise(function (r) { tl.eventCallback("onComplete", r); });
    /* la séquence ne démarre qu'une fois la page prête, pour ne pas sauter d'images pendant le décodage */
    ready.then(function () { requestAnimationFrame(function () { requestAnimationFrame(function () { tl.play(0); }); }); });
    minTime.then(function () {
      if (!ld.parentNode) return;
      G.to(inn, { y: -28, opacity: 0, duration: DUR.m, ease: "power2.in" });
      G.to(curs, { yPercent: -100, duration: DUR.l, ease: "expo.inOut", stagger: 0.09, delay: 0.3, onComplete: done });
      G.delayedCall(0.75, openSite);
    });
    off.push(function () { if (ld.parentNode) done(); });
  })();

  /* ---------- Accueil : ouverture ---------- */
  var hb = $(".hb");
  if (hb && motion) {
    var him = $(".hb-img img", hb), h1 = $(".hb-h1", hb), chars = [];
    if (h1) {
      h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim());
      var split = function (node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(function (w) {
              if (!w) return;
              if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(" ")); return; }
              var ws = document.createElement("span"); ws.className = "hw"; ws.setAttribute("aria-hidden", "true");
              Array.prototype.forEach.call(w, function (c) { var cs = document.createElement("span"); cs.className = "hc"; cs.textContent = c; ws.appendChild(cs); chars.push(cs); });
              frag.appendChild(ws);
            });
            node.replaceChild(frag, n);
          } else if (n.nodeType === 1 && n.tagName !== "BR") split(n);
        });
      };
      split(h1);
      G.set(h1, { opacity: 1, y: 0 });
      G.set(chars, { yPercent: 118, rotate: 4 });
    }
    var h1Done = false;
    var playH1 = function () { if (h1Done || !chars.length) return; h1Done = true; G.to(chars, { yPercent: 0, rotate: 0, duration: 1.15, stagger: 0.026, ease: EZ }); };
    window.__ccpH1 = playH1;
    var covWait = false;
    try { covWait = !!$(".hb-cover") && sessionStorage.getItem("ccp-cv") !== "1"; } catch (e) {}
    G.set(him, { scale: 1.12 });
    whenOpen(function () {
      if (!covWait) G.delayedCall(0.15, playH1);
      G.to($$("[data-hb]", hb).filter(function (x) { return x !== h1; }), { opacity: 1, y: 0, duration: DUR.l, stagger: 0.12, ease: EZ, delay: 0.1 });
      G.to(him, { scale: 1, duration: 2.6, ease: EZ });
    });
    G.to($(".hb-img", hb), { yPercent: 18, ease: "none", scrollTrigger: { trigger: hb, start: "top top", end: "bottom top", scrub: true } });
    G.to($(".hb-in", hb), { yPercent: -12, opacity: 0.2, ease: "none", scrollTrigger: { trigger: hb, start: "40% top", end: "bottom top", scrub: true } });
  }
  /* ---------- Portrait : léger parallaxe ---------- */
  if (motion) $$("[data-par] img").forEach(function (img) {
    G.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: img.parentNode, start: "top bottom", end: "bottom top", scrub: true } });
  });
  /* ---------- Accordéon : ouverture animée, une seule à la fois ---------- */
  $$(".acc").forEach(function (acc) {
    var items = $$(".acc-i", acc);
    var shut = function (o) {
      var b = $(".acc-b", o);
      G.to(b, { height: 0, duration: DUR.s, ease: EZL, onComplete: function () { o.open = false; G.set(b, { clearProps: "height" }); ST.refresh(); } });
    };
    items.forEach(function (d) {
      var sm = $("summary", d), body = $(".acc-b", d);
      on(sm, "click", function (e) {
        if (!motion) return;
        e.preventDefault();
        if (!d.open) {
          items.forEach(function (o) { if (o !== d && o.open) shut(o); });
          d.open = true;
          G.fromTo(body, { height: 0 }, { height: "auto", duration: DUR.m, ease: EZL, onComplete: function () { G.set(body, { clearProps: "height" }); ST.refresh(); } });
          G.fromTo(body.firstElementChild.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: DUR.m, stagger: 0.05, ease: EZ, delay: 0.15 });
        } else shut(d);
      });
    });
  });
  /* ---------- Fenêtre parcours ---------- */
  var bio = $("#bio");
  if (bio) {
    $$("[data-bio]").forEach(function (b) { on(b, "click", function () {
      if (bio.showModal) bio.showModal(); else bio.setAttribute("open", "");
      if (lenis) lenis.stop();
      if (motion && bio.animate) bio.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 560, easing: "cubic-bezier(.2,.7,.2,1)" });
    }); });
    on(bio, "close", function () { if (lenis) lenis.start(); });
    on(bio, "click", function (e) { if (e.target === bio) bio.close(); });
    $$("[data-bio-close]").forEach(function (b) { on(b, "click", function () { bio.close(); }); });
    off.push(function () { try { if (bio.open) bio.close(); } catch (e) {} });
  }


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
    if (!ok) { var er = $("#rgpd-err"); if (er) er.textContent = form.getAttribute("data-err") || "Merci de compléter les champs requis et d'accepter la politique de confidentialité."; return; }
    form.hidden = true; var s = $("#form-success"); if (s) { s.hidden = false; s.focus(); }
  });
  /* article : progression de lecture */
  var rp = $(".read-progress i");
  if (rp && motion) G.to(rp, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".article", start: "top 20%", end: "bottom bottom", scrub: true } });

  /* ---------- Procédure en sept étapes : l'étape active s'allume ---------- */
  var prI = $$(".pr-i");
  if (prI.length) {
    var ROMAN_N = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
    var prCur = $(".pr-cur"), prBar = $(".pr-bar i"), prA = -1;
    var prSet = function (i) {
      if (i === prA) return; prA = i;
      prI.forEach(function (li, k) { li.classList.toggle("is-on", k === i); });
      if (prBar) prBar.style.transform = "scaleX(" + ((i + 1) / prI.length) + ")";
      if (prCur) {
        prCur.textContent = ROMAN_N[i];
        if (motion) G.fromTo(prCur, { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: DUR.m, ease: EZ });
      }
    };
    prSet(0);
    if (motion) prI.forEach(function (li, i) {
      ST.create({ trigger: li, start: "top 60%", end: "bottom 60%", onToggle: function (s) { if (s.isActive) prSet(i); } });
    });
  }

  /* ---------- Frise du parcours : défilement horizontal épinglé (ordinateur) ---------- */
  var fr = $(".fr"), frList = $(".fr-list"), frLine = $(".fr-line i");
  /* la mise en page horizontale n'existe que si l'épinglage tourne ; sinon la frise reste verticale, à toutes les largeurs */
  if (fr && frList && motion && G.matchMedia) {
    var frMM = G.matchMedia();
    frMM.add("(min-width: 900px)", function () {
      fr.classList.add("is-h");
      var frDist = function () { return Math.max(0, frList.scrollWidth - window.innerWidth); };
      G.to(frList, {
        x: function () { return -frDist(); }, ease: "none",
        scrollTrigger: { trigger: fr, start: "top top", end: function () { return "+=" + frDist(); }, pin: true, scrub: 0.8, invalidateOnRefresh: true,
          onUpdate: function (s) { if (frLine) frLine.style.transform = "scaleX(" + s.progress + ")"; } }
      });
      return function () { fr.classList.remove("is-h"); if (frLine) frLine.style.transform = ""; };
    });
    off.push(function () { frMM.revert(); });
  }

  /* ---------- Citation : les mots s'éclairent au défilement ---------- */
  var qw = $$(".qt .w");
  if (qw.length && motion) {
    G.fromTo(qw, { opacity: 0.14 }, { opacity: 1, ease: "none", stagger: 0.12,
      scrollTrigger: { trigger: ".qt", start: "top 70%", end: "center 45%", scrub: true } });
  }

  /* ---------- Pages intérieures : mot-clé qui glisse, bande photo révélée ---------- */
  var kw = $(".ph-kw");
  if (kw && motion) G.fromTo(kw, { xPercent: 0 }, { xPercent: -12, ease: "none", scrollTrigger: { trigger: kw.parentNode, start: "top top", end: "bottom top", scrub: true } });
  var phph = $(".ph-ph-in");
  if (phph && motion) {
    G.fromTo(phph, { clipPath: "inset(10% 9% 10% 9%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: phph, start: "top 95%", end: "center 55%", scrub: true } });
    G.fromTo($("img", phph), { yPercent: -6, scale: 1.18 }, { yPercent: 6, scale: 1.02, ease: "none", scrollTrigger: { trigger: phph, start: "top bottom", end: "bottom top", scrub: true } });
  }

  /* ---------- Ouverture : la couverture du dossier s'ouvre au défilement ---------- */
  var cov = $(".hb-cover");
  if (cov) {
    var seenCv = false;
    try { seenCv = sessionStorage.getItem("ccp-cv") === "1"; } catch (e) {}
    if (!motion || seenCv) { if (cov.parentNode) cov.parentNode.removeChild(cov); }
    else {
      var flap = $(".hb-flap", cov), cvm = $(".cv-m", cov);
      G.set(cvm, { strokeDasharray: monoLen, strokeDashoffset: monoLen });
      whenOpen(function () {
        G.to(cvm, { strokeDashoffset: 0, duration: DUR.l, ease: "power2.inOut" });
        G.to(cvm, { fillOpacity: 1, strokeOpacity: 0, duration: DUR.m, delay: 1.8, ease: EZ });
      });
      G.timeline({ scrollTrigger: { trigger: ".hb", start: "top top", end: "+=80%", pin: true, scrub: 0.7, refreshPriority: 10,
          onLeave: function () { try { sessionStorage.setItem("ccp-cv", "1"); } catch (e) {} } } })
        .to(flap, { rotateY: -118, ease: "power1.inOut", duration: 1 })
        .add(function () { if (window.__ccpH1) window.__ccpH1(); }, 0.45)
        .to($(".hb-flap-f", cov), { boxShadow: "inset 0 0 0 1px rgba(201,168,106,.22), inset 0 0 0 14px #0E1520, inset 0 0 0 15px rgba(201,168,106,.35), inset 0 0 160px rgba(0,0,0,.55)", duration: 0.6 }, 0)
        .to(cov, { opacity: 0, duration: 0.15 }, 0.88);
      solidAt = window.innerHeight * 0.8 + 30;
    }
  }

  /* ---------- Ouverture : la lumière suit le curseur sur la photographie ---------- */
  var lamp = $(".hb-lamp"), hbS = $(".hb");
  if (lamp && hbS && fine && motion) {
    var lp = { x: 68, y: 42 };
    var lq = function () { lamp.style.setProperty("--mx", lp.x + "%"); lamp.style.setProperty("--my", lp.y + "%"); };
    on(hbS, "pointermove", function (e) {
      var r = hbS.getBoundingClientRect();
      G.to(lp, { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100, duration: DUR.l, ease: EZ, overwrite: true, onUpdate: lq });
    });
    lq();
  }

  /* ---------- Monogramme tracé dans les filets ---------- */
  $$(".bd-m").forEach(function (m) {
    if (!motion) { m.parentNode.classList.add("is-drawn"); m.style.strokeOpacity = "0"; return; }
    G.set(m, { strokeDasharray: monoLen, strokeDashoffset: monoLen });
    ST.create({ trigger: m, start: "top 94%", once: true, onEnter: function () {
      G.to(m, { strokeDashoffset: 0, duration: DUR.l, ease: "power2.inOut" });
      G.to(m, { strokeOpacity: 0, duration: DUR.m, delay: 1.6 });
      m.parentNode.classList.add("is-drawn");
    } });
  });

  /* ---------- Expertises : aperçu photographique qui suit le curseur ---------- */
  var hov = $(".hov");
  if (hov && fine && motion) {
    document.body.appendChild(hov);
    off.push(function () { if (hov.parentNode) hov.parentNode.removeChild(hov); });
    G.set(hov, { xPercent: -50, yPercent: -50 });
    var hx = G.quickTo(hov, "x", { duration: 0.65, ease: "power3" }), hy = G.quickTo(hov, "y", { duration: 0.65, ease: "power3" });
    var hrot = G.quickTo(hov, "rotation", { duration: 0.9, ease: "power3" }), hlx = 0, hside = 1;
    var himgs = $$("[data-k]", hov);
    $$("[data-hk]").forEach(function (s) {
      on(s, "mouseenter", function () {
        var k = s.getAttribute("data-hk"); hside = s.tagName === "TR" ? -1 : 1;
        himgs.forEach(function (im) { im.classList.toggle("is-on", im.getAttribute("data-k") === k); });
        hov.classList.add("is-on");
      });
      on(s, "mouseleave", function () { hov.classList.remove("is-on"); });
    });
    on(window, "pointermove", function (e) {
      hx(e.clientX - hside * Math.min(window.innerWidth * 0.12, 200)); hy(e.clientY);
      hrot(clamp((e.clientX - hlx) * 0.35, -7, 7)); hlx = e.clientX;
    }, { passive: true });
    on(window, "scroll", function () { hov.classList.remove("is-on"); }, { passive: true });
  }

  /* ---------- Pied de page : le nom en très grand, ajusté à la largeur ---------- */
  var gi = $(".ft-giant");
  if (gi) {
    gi.innerHTML = gi.textContent.split("").map(function (c) { return "<span>" + c + "</span>"; }).join("");
    var gfit = function () {
      gi.style.fontSize = "100px";
      var cs = getComputedStyle(gi), avail = gi.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), w = 0;
      $$("span", gi).forEach(function (s) { w += s.getBoundingClientRect().width; });
      if (w) gi.style.fontSize = (100 * avail / w * 0.99) + "px";
    };
    gfit(); on(window, "resize", gfit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { gfit(); if (ST) ST.refresh(); });
    if (motion) G.from($$("span", gi), { yPercent: 105, duration: DUR.l, ease: "expo.out", stagger: 0.035, scrollTrigger: { trigger: gi, start: "top 99%" } });
  }

  /* ---------- Urgence pénale : onglets accessibles ---------- */
  var ugt = $$(".ug-tab");
  if (ugt.length) {
    var ugs = $(".ug-tabs").parentNode; ugs.classList.add("js-tabs");
    var ugSel = function (b, focus) {
      ugt.forEach(function (x) {
        var s = x === b, p = document.getElementById(x.getAttribute("aria-controls"));
        x.setAttribute("aria-selected", s ? "true" : "false"); x.tabIndex = s ? 0 : -1;
        if (p) { if (s) p.removeAttribute("data-hidden"); else p.setAttribute("data-hidden", ""); }
      });
      if (focus) b.focus();
      var pp = document.getElementById(b.getAttribute("aria-controls"));
      if (motion && pp) G.fromTo($$(".ug-ph, .ug-steps li", pp), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: DUR.m, stagger: 0.06, ease: EZ });
      if (ST) ST.refresh();
    };
    ugt.forEach(function (b, i) {
      on(b, "click", function () { ugSel(b); });
      on(b, "keydown", function (e) {
        var k = e.key, j = k === "ArrowRight" ? i + 1 : k === "ArrowLeft" ? i - 1 : k === "Home" ? 0 : k === "End" ? ugt.length - 1 : null;
        if (j === null) return; e.preventDefault(); ugSel(ugt[(j + ugt.length) % ugt.length], true);
      });
    });
  }

  /* ---------- Rendez-vous : parcours en cinq étapes ---------- */
  var bk = $("#bk");
  if (bk) {
    bk.classList.add("bk-js");
    var bsteps = $$(".bk-s", bk), bprog = $$(".bk-prog li", bk), blive = $(".bk-live", bk), bcur = 0, bsel = { day: null, slot: null };
    var NAMES = ["Objet", "Format", "Date", "Coordonnées", "Récapitulatif"];
    var days = $(".bk-days", bk), slots = $(".bk-slots", bk);
    var fmtD = function (d, long) { try { return d.toLocaleDateString("fr-FR", long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short" }); } catch (e) { return d.toDateString(); } };
    var MN = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
    var HRS = ["09:30", "11:00", "14:30", "16:00", "18:00"];
    var radios = function (box, sel, pick) {
      on(box, "keydown", function (e) {
        var items = $$(sel, box).filter(function (x) { return !x.disabled; }), i = items.indexOf(document.activeElement);
        if (i < 0) return;
        var j = (e.key === "ArrowRight" || e.key === "ArrowDown") ? i + 1 : (e.key === "ArrowLeft" || e.key === "ArrowUp") ? i - 1 : null;
        if (j === null) return; e.preventDefault();
        var n = items[(j + items.length) % items.length]; n.focus(); pick(n);
      });
    };
    var setChecked = function (box, sel, b) {
      $$(sel, box).forEach(function (x) { var s = x === b; x.setAttribute("aria-checked", s ? "true" : "false"); x.tabIndex = s ? 0 : -1; });
    };
    var pickSlot = function (b) { setChecked(slots, ".bk-slot", b); bsel.slot = b.getAttribute("data-h"); };
    var renderSlots = function (d) {
      slots.innerHTML = ""; bsel.slot = null;
      var seed = d.getDate() * 3 + d.getMonth(), first = null;
      HRS.forEach(function (hh, k) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "bk-slot"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
        b.setAttribute("data-h", hh); b.textContent = hh.replace(":", " h ");
        b.disabled = (seed + k * 2) % 5 === 0 || (seed + k) % 7 === 0;
        if (b.disabled) b.setAttribute("aria-label", hh.replace(":", " h ") + ", indisponible");
        b.tabIndex = -1; if (!b.disabled && !first) first = b;
        slots.appendChild(b);
      });
      if (first) first.tabIndex = 0;
      if (motion) G.fromTo(slots.children, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: DUR.s, stagger: 0.04, ease: EZ });
    };
    var pickDay = function (b) { setChecked(days, ".bk-day", b); bsel.day = b.__d; renderSlots(b.__d); };
    var d0 = new Date(); d0.setHours(0, 0, 0, 0); var dl = [];
    while (dl.length < 10) { d0.setDate(d0.getDate() + 1); if (d0.getDay() % 6 !== 0) dl.push(new Date(d0)); }
    dl.forEach(function (dt, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "bk-day"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
      b.setAttribute("aria-label", fmtD(dt, true)); b.tabIndex = i === 0 ? 0 : -1; b.__d = dt;
      b.innerHTML = "<small>" + fmtD(dt).replace(".", "") + "</small><b>" + dt.getDate() + "</b><small>" + MN[dt.getMonth()] + "</small>";
      days.appendChild(b);
    });
    on(days, "click", function (e) { var b = e.target.closest(".bk-day"); if (b) pickDay(b); });
    on(slots, "click", function (e) { var b = e.target.closest(".bk-slot"); if (b && !b.disabled) pickSlot(b); });
    radios(days, ".bk-day", pickDay); radios(slots, ".bk-slot", pickSlot);

    var val = function (n) { var x = bk.querySelector('[name="' + n + '"]:checked'); return x ? x.value : ""; };
    var lbl = function (n) { var x = bk.querySelector('[name="' + n + '"]:checked'); if (!x) return ""; var l = x.closest("label"); var b = l && l.querySelector("b"); return (b || l).textContent.trim(); };
    var valid = function (i) {
      if (i === 0) return !!val("objet");
      if (i === 1) return !!val("format");
      if (i === 2) return !!(bsel.day && bsel.slot);
      if (i === 3) return ["nom", "email", "tel"].every(function (n) { return bk.querySelector('[name="' + n + '"]').checkValidity(); }) && bk.querySelector('[name="rgpd"]').checked;
      return true;
    };
    var show = function (i, focus) {
      bcur = i;
      bsteps.forEach(function (s, k) { s.classList.toggle("is-on", k === i); });
      bprog.forEach(function (p, k) { p.classList.toggle("is-done", k < i); if (k === i) p.setAttribute("aria-current", "step"); else p.removeAttribute("aria-current"); });
      if (blive) blive.textContent = "Étape " + (i + 1) + " sur 5 : " + NAMES[i];
      if (i === 4) {
        var nm = bk.querySelector('[name="nom"]').value.trim(), em = bk.querySelector('[name="email"]').value.trim();
        var set = function (k, v) { var dd = $('[data-sum="' + k + '"]', bk); if (dd) dd.textContent = v || "À préciser"; };
        set("objet", val("objet")); set("format", lbl("format"));
        set("slot", bsel.day ? fmtD(bsel.day, true) + " à " + bsel.slot.replace(":", " h ") : "");
        set("who", nm + (em ? ", " + em : ""));
      }
      var st = bsteps[i];
      if (motion) G.fromTo(st, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: DUR.m, ease: EZ });
      if (focus) {
        var lg = $("legend", st); lg.tabIndex = -1; lg.focus({ preventScroll: true });
        var y = bk.getBoundingClientRect().top + (window.scrollY || 0) - 120;
        if (lenis) lenis.scrollTo(y, { duration: 0.9 }); else window.scrollTo(0, y);
      }
      if (ST) ST.refresh();
    };
    var next = function () {
      var er = $(".err", bsteps[bcur]);
      if (!valid(bcur)) { if (er) er.textContent = bk.getAttribute("data-err"); return; }
      if (er) er.textContent = "";
      if (bcur < 4) show(bcur + 1, true);
    };
    $$("[data-bk-next]", bk).forEach(function (b) { on(b, "click", next); });
    $$("[data-bk-prev]", bk).forEach(function (b) { on(b, "click", function () { if (bcur > 0) show(bcur - 1, true); }); });
    on(bk, "submit", function (e) {
      e.preventDefault();
      if (bcur < 4) { next(); return; }
      var done = $("#bk-done"); bk.hidden = true;
      if (done) {
        $(".bk-done-r", done).textContent = lbl("format") + ", " + fmtD(bsel.day, true) + " à " + bsel.slot.replace(":", " h ") + ".";
        done.hidden = false; done.focus();
        if (motion) G.fromTo($$(":scope > :not(svg)", done), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: DUR.m, stagger: 0.07, ease: EZ });
      }
      if (ST) ST.refresh();
    });
    show(0, false);
  }

  /* ---------- Carrousels mobiles : frise du parcours et expertises, avec compteur ---------- */
  var swipe = function (list, count, bar, fmt) {
    if (!list || !count) return;
    var items = list.children, n = items.length;
    var upd = function () {
      var max = list.scrollWidth - list.clientWidth, p = max > 0 ? list.scrollLeft / max : 0;
      var k = Math.round(p * (n - 1));
      count.textContent = fmt(k);
      if (bar) bar.style.transform = "scaleX(" + ((k + 1) / n) + ")";
    };
    on(list, "scroll", upd, { passive: true }); upd();
  };
  var frl = $(".fr-list");
  if (frl) {
    swipe(frl, $(".fr-c b"), $(".fr-c em"), function (k) { return ROMAN_JS[k] || ""; });
    var frMQ = window.matchMedia("(max-width: 899px)");
    var frTab = function () { if (frMQ.matches) frl.setAttribute("tabindex", "0"); else frl.removeAttribute("tabindex"); };
    frTab(); if (frMQ.addEventListener) { frMQ.addEventListener("change", frTab); off.push(function () { frMQ.removeEventListener("change", frTab); }); }
  }
  swipe($(".exc-l"), $(".exc-c b"), $(".exc-c em"), function (k) { return String(k + 1).padStart(2, "0"); });

  /* ---------- Signature : tracée lorsqu'elle entre à l'écran ---------- */
  $$("[data-sig]").forEach(function (sg) {
    if (!motion || !window.IntersectionObserver) return;
    sg.classList.add("is-pre");
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      var go2 = function () { sg.classList.add("is-in"); };
      if (document.fonts && document.fonts.load) document.fonts.load('88px "Mrs Saint Delafield"').then(go2, go2); else go2();
    }, { threshold: 0.6 });
    io.observe(sg); off.push(function () { io.disconnect(); });
  });

  /* ---------- Barre basse mobile : page courante signalée ---------- */
  var mpg = (document.body.className.match(/pg-([a-z\-]+)/) || [])[1];
  $$(".mbar a").forEach(function (a) { if (a.getAttribute("href") === mpg + ".html") a.setAttribute("aria-current", "page"); });

  /* ---------- Gravures : tracé au trait à l'entrée ---------- */
  /* Guides : le sommaire suit la lecture */
  (function () {
    var toc = $(".article .toc"); if (!toc || !("IntersectionObserver" in window)) return;
    var links = $$("a[href^='#']", toc), map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute("aria-current"); });
        var a = map[e.target.id]; if (a) a.setAttribute("aria-current", "location");
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    $$(".article .prose > h2[id]").forEach(function (h2) { io.observe(h2); });
    off.push(function () { io.disconnect(); });
  })();
  /* Mega menu : Échap referme le panneau */
  $$(".has-mega").forEach(function (li) {
    on(li, "keydown", function (e) { if (e.key === "Escape") { var a = li.querySelector("a"); li.classList.toggle("mega-off", true); if (a) a.focus(); } });
    on(li, "mouseleave", function () { li.classList.toggle("mega-off", false); });
    on(li, "focusout", function (e) { if (!li.contains(e.relatedTarget)) li.classList.toggle("mega-off", false); });
  });
  $$(".grv-f").forEach(function (f) {
    if (!window.IntersectionObserver) { f.classList.add("is-in"); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); f.classList.add("is-in"); } }, { threshold: 0.35 });
    io.observe(f); off.push(function () { io.disconnect(); });
  });

  /* ---------- Pages longues : barre de lecture (chapitre courant et progression) ---------- */
  var tocEl = $(".doc .toc"), chs = $$(".doc .chap-head h2[id]");
  if (tocEl && !tocEl.closest(".article") && chs.length > 2 && hd) {
    var rb = document.createElement("div");
    rb.className = "rbar"; rb.setAttribute("aria-hidden", "true");
    rb.innerHTML = '<div class="rbar-in"><span class="rbar-n"></span><span class="rbar-t"></span><span class="rbar-c"></span></div><i><em></em></i>';
    hd.parentNode.insertBefore(rb, hd.nextSibling);
    off.push(function () { if (rb.parentNode) rb.parentNode.removeChild(rb); });
    var rbN = $(".rbar-n", rb), rbT = $(".rbar-t", rb), rbC = $(".rbar-c", rb), rbE = $("em", rb), rbCur = -1;
    var docEl = $(".doc"), ctaEl = $(".nx") || $(".cta");
    var rbUp = function () {
      var y = window.scrollY || 0, vh = window.innerHeight;
      var t0 = tocEl.getBoundingClientRect().bottom + y, t1 = (ctaEl ? ctaEl.getBoundingClientRect().top + y : docEl.getBoundingClientRect().bottom + y) - vh * 0.6;
      rb.classList.toggle("is-on", y > t0 && y < t1);
      var k = 0;
      chs.forEach(function (c, i) { if (c.getBoundingClientRect().top < vh * 0.4) k = i; });
      if (k !== rbCur) {
        rbCur = k;
        rbN.textContent = ROMAN_JS[k] || ""; rbT.textContent = chs[k].textContent.replace(/\s+/g, " ").trim();
        rbC.textContent = (k + 1) + " / " + chs.length;
      }
      rbE.style.transform = "scaleX(" + clamp((y - t0) / Math.max(1, t1 - t0), 0, 1) + ")";
    };
    on(window, "scroll", rbUp, { passive: true }); rbUp();
  }

  if (ST && motion) {
    ST.sort(); ST.refresh();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.sort(); ST.refresh(); });
  }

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

/* bandeau maquette : pastille repliable sur mobile */
(function () {
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".mf-b");
    if (!b) return;
    var f = b.parentNode, on = !f.classList.contains("is-open");
    f.classList.toggle("is-open", on);
    b.setAttribute("aria-expanded", on ? "true" : "false");
  });
})();

/* thème : clair ou sombre selon le système, ou selon le choix fait dans le pied de page */
(function () {
  var root = document.documentElement, mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null, pref = null;
  try { pref = localStorage.getItem("ccp-theme"); } catch (e) {}
  var label = function () {
    var dark = root.getAttribute("data-theme") === "dark";
    Array.prototype.forEach.call(document.querySelectorAll("[data-theme-t]"), function (b) {
      var l = (b.getAttribute("data-l") || "Thème sombre|Thème clair").split("|"); b.textContent = dark ? l[1] : l[0]; b.setAttribute("aria-pressed", dark ? "true" : "false");
    });
  };
  var apply = function () { root.setAttribute("data-theme", pref || (mq && mq.matches ? "dark" : "light")); label(); };
  apply();
  if (mq && mq.addEventListener) mq.addEventListener("change", function () { if (!pref) apply(); });
  if (window.__ccpTheme) return;
  window.__ccpTheme = true;
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-theme-t]");
    if (!b) return;
    pref = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    try { localStorage.setItem("ccp-theme", pref); } catch (err) {}
    apply();
  });
  new MutationObserver(label).observe(document.body, { childList: true, subtree: false });
})();

/* bibliothèque : recherche, formats et thèmes */
(function () {
  var init = function () {
    var q = document.getElementById("bib-q");
    if (!q || q.__bib) return;
    q.__bib = true;
    try { var pre = sessionStorage.getItem("ccp-q"); if (pre) { q.value = pre; sessionStorage.setItem("ccp-q", ""); setTimeout(function () { q.dispatchEvent(new Event("input")); var y = q.getBoundingClientRect().top + window.scrollY - 140; window.scrollTo(0, y); }, 60); } } catch (err) {}
    var items = Array.prototype.slice.call(document.querySelectorAll(".bib-f,.bib-r"));
    var cnt = document.querySelector(".bib-c b"), none = document.querySelector(".bib-0"), fmt = "all", cat = "all";
    var norm = function (s) { return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };
    var apply = function () {
      var t = norm(q.value.trim()), n = 0;
      items.forEach(function (it) {
        var ok = (fmt === "all" || it.getAttribute("data-f") === fmt) && (cat === "all" || it.getAttribute("data-c") === cat) && (!t || norm(it.getAttribute("data-k")).indexOf(t) > -1);
        it.classList.toggle("is-out", !ok); if (ok) n++;
      });
      if (cnt) cnt.textContent = n;
      if (none) none.hidden = n > 0;
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    };
    q.addEventListener("input", apply);
    var chips = function (attr, set) {
      var bs = Array.prototype.slice.call(document.querySelectorAll("[" + attr + "]"));
      bs.forEach(function (b) { b.addEventListener("click", function () { bs.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); set(b.getAttribute(attr)); apply(); }); });
    };
    chips("data-bf", function (v) { fmt = v; });
    chips("data-bc", function (v) { cat = v; });
  };
  init();
  new MutationObserver(init).observe(document.body, { childList: true, subtree: true });
})();

/* recherche vers la bibliothèque (menu mobile, page 404), impression, copie du lien */
(function () {
  if (window.__ccpTools) return;
  window.__ccpTools = true;
  document.addEventListener("submit", function (e) {
    var f = e.target.closest && e.target.closest("[data-bib-go]");
    if (!f) return;
    e.preventDefault();
    var v = (f.querySelector("input") || {}).value || "";
    try { sessionStorage.setItem("ccp-q", v.trim()); } catch (err) {}
    var a = document.createElement("a"); a.href = "bibliotheque.html"; a.hidden = true;
    document.body.appendChild(a); a.click();
  }, true);
  document.addEventListener("click", function (e) {
    var p = e.target.closest && e.target.closest("[data-print]");
    if (p) { window.print(); return; }
    var c = e.target.closest && e.target.closest("[data-copy]");
    if (c) {
      var done = function () { var t = c.textContent; c.textContent = c.getAttribute("data-ok") || "OK"; setTimeout(function () { c.textContent = t; }, 1800); };
      try { navigator.clipboard.writeText(location.href).then(done, done); } catch (err) { done(); }
    }
  });
})();

/* pages expertise : rail des chapitres et références repliables */
(function () {
  var boot = function () {
    var rail = document.querySelector(".rail");
    if (rail && !rail.__r) {
      rail.__r = true;
      var links = Array.prototype.slice.call(rail.querySelectorAll("[data-rail]"));
      var secs = links.map(function (a) { return document.getElementById(a.getAttribute("data-rail")); }).filter(Boolean);
      var first = secs[0], last = document.getElementById("faq") || secs[secs.length - 1];
      var upd = function () {
        var vh = window.innerHeight, act = null;
        secs.forEach(function (s) { if (s.getBoundingClientRect().top < vh * 0.42) act = s; });
        var on_ = first && first.getBoundingClientRect().top < vh * 0.6 && last && last.getBoundingClientRect().bottom > vh * 0.3;
        rail.classList.toggle("is-on", !!on_);
        links.forEach(function (a) { a.classList.toggle("is-act", !!act && a.getAttribute("data-rail") === act.id); });
      };
      window.addEventListener("scroll", upd, { passive: true });
      upd();
    }
  };
  if (window.__ccpLref) { boot(); return; }
  window.__ccpLref = true;
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".lref");
    if (!b) return;
    var t = document.getElementById(b.getAttribute("aria-controls"));
    var open = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", open ? "true" : "false");
    if (t) t.hidden = !open;
  });
  boot();
  new MutationObserver(boot).observe(document.body, { childList: true, subtree: true });
})();

/* micro-interactions : boutons magnétiques */
(function () {
  if (window.__ccpMicro) return; window.__ccpMicro = true;
  var mm = window.matchMedia, fine = mm && mm("(hover: hover) and (pointer: fine)").matches, still = mm && mm("(prefers-reduced-motion: reduce)").matches;
  if (!fine || still) return;
  /* boutons magnétiques : ils s'approchent du pointeur de quelques pixels */
  var MAG = ".btn,.hd-rdv,.mf-nav button,.map3d-night";
  var cur = null;
  document.addEventListener("pointermove", function (e) {
    var b = e.target.closest && e.target.closest(MAG);
    if (cur && cur !== b) { cur.style.transform = ""; cur.classList.remove("is-mag"); cur = null; }
    if (!b) return;
    var r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    cur = b; b.classList.add("is-mag");
    b.style.transform = "translate(" + (dx * 0.18).toFixed(1) + "px," + (dy * 0.28).toFixed(1) + "px)";
  }, { passive: true });
})();

/* pages expertise : les cartes de la méthode s'empilent, la précédente recule sous la suivante */
(function () {
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var boot = function () {
    var st = document.querySelector(".stk");
    if (!st || st.__s || still) return;
    st.__s = true;
    var items = Array.prototype.slice.call(st.querySelectorAll(".stk-i")), ticking = false;
    var upd = function () {
      ticking = false;
      if (!st.isConnected) return;
      items.forEach(function (li, i) {
        var nx = items[i + 1], c = li.firstElementChild, p = 0;
        if (nx) {
          var top = parseFloat(getComputedStyle(li).top) || 0, r = nx.getBoundingClientRect();
          p = Math.min(1, Math.max(0, 1 - (r.top - top) / Math.max(1, li.offsetHeight)));
        }
        c.style.setProperty("--p", p.toFixed(3));
      });
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener("resize", upd);
    upd();
  };
  boot();
  new MutationObserver(boot).observe(document.body, { childList: true, subtree: true });
})();

/* points clés : colonnes qui glissent doucement ; étapes : trait de frise qui se dessine */
(function () {
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var kvs = [], tls = [], raf = 0;
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var frame = function () {
    raf = 0;
    var vh = window.innerHeight, again = false;
    kvs = kvs.filter(function (l) { return l.isConnected; });
    tls = tls.filter(function (l) { return l.isConnected; });
    kvs.forEach(function (l) {
      var r = l.getBoundingClientRect(), wide = window.innerWidth > 760;
      var p = clamp((vh - r.top) / (vh + r.height)); /* 0 quand la liste entre, 1 quand elle sort */
      Array.prototype.forEach.call(l.children, function (li, i) {
        var target = wide ? (0.5 - p) * (40 + i * 26) : 0;
        li.__y = li.__y == null ? target : li.__y + (target - li.__y) * 0.12;
        if (Math.abs(target - li.__y) > 0.2) again = true;
        li.style.transform = "translate3d(0," + li.__y.toFixed(2) + "px,0)";
      });
    });
    tls.forEach(function (l) {
      var r = l.getBoundingClientRect();
      var target = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35));
      l.__p = l.__p == null ? target : l.__p + (target - l.__p) * 0.14;
      if (Math.abs(target - l.__p) > 0.002) again = true;
      l.style.setProperty("--tp", l.__p.toFixed(4));
      var n = l.children.length;
      Array.prototype.forEach.call(l.children, function (li, i) { li.classList.toggle("on", l.__p >= (i + 0.15) / n || l.__p > 0.98); });
    });
    if (again) raf = requestAnimationFrame(frame);
  };
  var req = function () { if (!raf) raf = requestAnimationFrame(frame); };
  var boot = function () {
    var found = false;
    Array.prototype.forEach.call(document.querySelectorAll("ol.kv"), function (l) { if (!l.__s) { l.__s = true; kvs.push(l); found = true; } });
    Array.prototype.forEach.call(document.querySelectorAll("ol.tl"), function (l) {
      if (l.__s) return; l.__s = true; found = true;
      if (still) { l.style.setProperty("--tp", "1"); Array.prototype.forEach.call(l.children, function (li) { li.classList.add("on"); }); }
      else tls.push(l);
    });
    if (still) kvs = [];
    if (found) req();
  };
  if (window.__ccpScr) { window.removeEventListener("scroll", window.__ccpScr); window.removeEventListener("resize", window.__ccpScr); }
  window.__ccpScr = req;
  window.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", req);
  boot();
  new MutationObserver(boot).observe(document.body, { childList: true, subtree: true });
})();

/* Passe 29 : cartes qui s'ouvrent en fenêtre (transition morphée), FAQ fluide, déroulé tracé au défilement */
(function () {
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EZ = "cubic-bezier(.22,.8,.2,1)", IO = "cubic-bezier(.76,0,.18,1)";
  var flip = function (r, q) {
    return "translate(" + (r.left + r.width / 2 - (q.left + q.width / 2)) + "px," + (r.top + r.height / 2 - (q.top + q.height / 2)) + "px) scale(" + (r.width / q.width) + "," + (r.height / q.height) + ")";
  };
  var stop = function (el) { if (el && el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); }); };
  var open = function (b, d) {
    if (d.open) return;
    d.__from = b; d.__closing = false; d.classList.remove("xd--out");
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
    d.scrollTop = 0; b.classList.add("is-on");
    if (still || !d.animate) return;
    var inn = d.querySelector(".xd-in");
    var r = b.getBoundingClientRect(), q = d.getBoundingClientRect();
    d.animate([{ transform: flip(r, q), opacity: .9 }, { transform: "none", opacity: 1 }], { duration: 640, easing: IO });
    if (inn) inn.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 0, transform: "translateY(18px)", offset: .62 }, { opacity: 1, transform: "none" }], { duration: 1020, easing: EZ });
  };
  var close = function (d) {
    if (!d.open || d.__closing) return;
    var b = d.__from;
    var done = function () {
      d.__closing = false;
      if (d.open) d.close();
      stop(d); stop(d.querySelector(".xd-in")); d.classList.remove("xd--out");
    };
    if (still || !d.animate) { done(); return; }
    d.__closing = true; d.classList.add("xd--out");
    var inn = d.querySelector(".xd-in");
    if (inn) inn.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(10px)" }], { duration: 220, easing: "ease-in", fill: "forwards" });
    var r = b && b.getBoundingClientRect(), q = d.getBoundingClientRect();
    var vis = r && r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
    var to = vis ? flip(r, q) : "translateY(30px) scale(.96)";
    var a = d.animate([{ transform: "none", opacity: 1 }, { transform: to, opacity: 1, offset: .82 }, { transform: to, opacity: 0 }], { duration: 600, delay: 140, easing: IO, fill: "forwards" });
    a.onfinish = done;
  };
  var bind = function () {
    Array.prototype.forEach.call(document.querySelectorAll("[data-xd]"), function (b) {
      if (b.__x) return; b.__x = true;
      b.addEventListener("click", function () { var d = document.getElementById(b.getAttribute("data-xd")); if (d) open(b, d); });
    });
    Array.prototype.forEach.call(document.querySelectorAll("dialog.xd"), function (d) {
      if (d.__x) return; d.__x = true;
      d.addEventListener("click", function (e) { if (e.target === d) close(d); });
      d.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.preventDefault(); close(d); } });
      d.addEventListener("cancel", function (e) { e.preventDefault(); close(d); });
      var x = d.querySelector(".xd-x"); if (x) x.addEventListener("click", function () { close(d); });
      d.addEventListener("close", function () {
        d.__closing = false; stop(d); stop(d.querySelector(".xd-in")); d.classList.remove("xd--out");
        var b = d.__from; if (!b) return;
        b.classList.remove("is-on");
        if (b.focus) b.focus({ preventScroll: true });
        if (!still && b.animate) b.animate([{ boxShadow: "0 0 0 0 rgba(201,168,106,.55)" }, { boxShadow: "0 0 0 14px rgba(201,168,106,0)" }], { duration: 900, easing: "ease-out" });
      });
    });
    /* FAQ : ouverture et fermeture fluides, dégradé laiton sur la question ouverte */
    Array.prototype.forEach.call(document.querySelectorAll(".faq details"), function (d) {
      if (d.__f) return; d.__f = true;
      var s = d.querySelector("summary"), body = s && s.nextElementSibling;
      if (!s || !body) return;
      if (d.open) d.classList.add("is-open");
      s.addEventListener("click", function (e) {
        e.preventDefault();
        var opening = !d.classList.contains("is-open");
        if (d.__a) { d.__a.onfinish = null; d.__a.cancel(); d.__a = null; }
        d.classList.toggle("is-open", opening);
        if (opening) d.open = true;
        if (still || !body.animate) { d.open = opening; return; }
        var cs = getComputedStyle(body), h = body.offsetHeight;
        var full = { height: h + "px", paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1 };
        var none = { height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: 0 };
        body.style.overflow = "hidden";
        d.__a = body.animate(opening ? [none, full] : [full, none], { duration: opening ? 620 : 460, easing: opening ? EZ : IO });
        if (opening && body.children.length) Array.prototype.forEach.call(body.children, function (c, i) {
          c.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 620, delay: 120 + i * 60, easing: EZ, fill: "backwards" });
        });
        d.__a.onfinish = function () { d.__a = null; body.style.overflow = ""; if (!opening) d.open = false; };
      });
    });
  };
  bind();
  new MutationObserver(bind).observe(document.body, { childList: true, subtree: true });
  /* déroulé : le trait se dessine, chaque étape s'allume quand on l'atteint */
  var tick = false;
  var draw = function () {
    tick = false;
    var vh = window.innerHeight;
    Array.prototype.forEach.call(document.querySelectorAll(".xp-flow .fl"), function (ol) {
      var r = ol.getBoundingClientRect();
      var p = still ? 1 : Math.max(0, Math.min(1, (vh * .82 - r.top) / (r.height + vh * .35)));
      ol.style.setProperty("--fp", p.toFixed(3));
      var li = ol.children, n = li.length;
      for (var i = 0; i < n; i++) li[i].classList.toggle("on", p >= (n > 1 ? i / (n - 1) : 0) * .96);
    });
  };
  var req = function () { if (!tick) { tick = true; requestAnimationFrame(draw); } };
  if (window.__ccpFl) { window.removeEventListener("scroll", window.__ccpFl); window.removeEventListener("resize", window.__ccpFl); }
  window.__ccpFl = req;
  window.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", req);
  draw();
  new MutationObserver(req).observe(document.body, { childList: true, subtree: true });
})();

/* Passe 32 : numéro affiché au clic, cartes empilées des possibilités */
(function () {
  if (!window.__ccpTel) {
    window.__ccpTel = true;
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".tel-rev");
      if (!b) return;
      var a = document.createElement("a");
      a.href = "tel:" + b.getAttribute("data-tel");
      a.className = b.className.replace("tel-rev", "tel-on");
      a.textContent = b.getAttribute("data-d");
      b.parentNode.replaceChild(a, b);
      a.focus();
      if (a.animate) a.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.7,.2,1)" });
    });
  }
  var tick = false;
  var run = function () {
    tick = false;
    Array.prototype.forEach.call(document.querySelectorAll(".xp-poss .prose ul"), function (ul) {
      var li = ul.children;
      for (var i = 0; i < li.length; i++) {
        var nx = li[i + 1];
        var under = nx && nx.getBoundingClientRect().top - li[i].getBoundingClientRect().top < 60;
        li[i].classList.toggle("is-under", !!under);
      }
    });
  };
  var req = function () { if (!tick) { tick = true; requestAnimationFrame(run); } };
  if (window.__ccpStk) window.removeEventListener("scroll", window.__ccpStk);
  window.__ccpStk = req;
  window.addEventListener("scroll", req, { passive: true });
  run();
})();
