/* Charles Culioli-Paoli · Univers D « Signature » · interactions
   GSAP 3 + ScrollTrigger + Lenis (chargés depuis un CDN). Le script est idempotent :
   il peut être relancé après un changement de page (version fichier unique). */
(function () {
  "use strict";
  if (window.__siteDestroy) { try { window.__siteDestroy(); } catch (e) {} }

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  var off = [];          /* fonctions de nettoyage */
  var on = function (el, ev, fn, opt) { el.addEventListener(ev, fn, opt); off.push(function () { el.removeEventListener(ev, fn, opt); }); };
  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  if (G && ST) G.registerPlugin(ST);
  var motion = !!(G && ST) && !reduce;

  /* ---------- Découpage typographique ---------- */
  function split(el) {
    if (el.__split) return el.__split;
    var words = [];
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            var w = document.createElement("span"); w.className = "w";
            var i = document.createElement("span"); i.className = "wi"; i.textContent = t;
            w.appendChild(i); frag.appendChild(w); words.push(i);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains("w")) { walk(n); }
      });
    };
    walk(el);
    el.__split = words;
    return words;
  }

  /* ---------- Défilement fluide ---------- */
  var lenis = null;
  if (motion && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ST.update);
    var raf = function (t) { lenis.raf(t * 1000); };
    G.ticker.add(raf); G.ticker.lagSmoothing(0);
    off.push(function () { G.ticker.remove(raf); lenis.destroy(); });
  }
  var scrollTo = function (target) {
    if (lenis) lenis.scrollTo(target, { offset: -90, duration: 1.4 });
    else if (target.scrollIntoView) target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };
  $$('a[href^="#"]').forEach(function (a) {
    on(a, "click", function (e) {
      var id = a.getAttribute("href").slice(1), t = id && document.getElementById(id);
      if (t) { e.preventDefault(); scrollTo(t); }
    });
  });

  /* ---------- Curseur personnalisé ---------- */
  var cur = $(".cursor"), ring = $(".cursor-ring");
  if (fine && cur && ring && !reduce) {
    root.classList.add("has-cursor");
    var mx = -100, my = -100, rx = -100, ry = -100, label = $("b", ring);
    on(window, "pointermove", function (e) { mx = e.clientX; my = e.clientY; cur.style.transform = "translate3d(" + mx + "px," + my + "px,0)"; });
    var loop = function () {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      loopId = requestAnimationFrame(loop);
    };
    var loopId = requestAnimationFrame(loop);
    off.push(function () { cancelAnimationFrame(loopId); root.classList.remove("has-cursor"); });
    on(document, "pointerover", function (e) {
      var t = e.target.closest ? e.target.closest("[data-cursor], a, button, summary, input, select, textarea, label") : null;
      ring.classList.remove("is-link", "is-label");
      if (!t) return;
      var txt = t.getAttribute("data-cursor");
      if (txt) { label.textContent = txt; ring.classList.add("is-label"); }
      else ring.classList.add("is-link");
    });
    on(document, "pointerleave", function () { cur.classList.add("is-hidden"); ring.classList.add("is-hidden"); });
    on(document, "pointerenter", function () { cur.classList.remove("is-hidden"); ring.classList.remove("is-hidden"); });
  }

  /* ---------- Effet magnétique ---------- */
  if (fine && motion) $$("[data-magnetic]").forEach(function (el) {
    var s = parseFloat(el.getAttribute("data-magnetic")) || 0.35;
    on(el, "pointermove", function (e) {
      var r = el.getBoundingClientRect();
      G.to(el, { x: (e.clientX - r.left - r.width / 2) * s, y: (e.clientY - r.top - r.height / 2) * s, duration: 0.6, ease: "power3.out" });
    });
    on(el, "pointerleave", function () { G.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1,.45)" }); });
  });

  /* ---------- Navigation entre pages (rideau) ---------- */
  var curtain = $(".curtain");
  var go = function (href) { if (window.__SPA) window.__SPA(href); else window.location.href = href; };
  $$("a[href]").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!/^[a-z0-9\-]+\.html(#[a-z0-9\-]+)?$/i.test(href) || a.target) return;
    on(a, "click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      if (menuOpen) closeMenu(true);
      if (!motion || !curtain) { go(href); return; }
      G.set(curtain, { y: 0, yPercent: 100, display: "grid" });
      G.to(curtain, { yPercent: 0, duration: 0.75, ease: "expo.inOut", onComplete: function () { store.set("ccp-curtain", "1"); go(href); } });
    });
  });
  on(window, "pageshow", function (e) { if (e.persisted && curtain && G) G.set(curtain, { y: 0, yPercent: 100 }); });

  /* ---------- Menu plein écran ---------- */
  var menu = $(".menu"), menuBtn = $(".menu-btn"), menuOpen = false, menuTl = null;
  if (menu && menuBtn) {
    var links = $$(".menu-list a", menu), prev = $$(".menu-preview img", menu);
    var openMenu = function () {
      menuOpen = true; root.classList.add("menu-open"); menuBtn.setAttribute("aria-expanded", "true");
      menu.removeAttribute("aria-hidden"); menu.style.visibility = "visible";
      if (lenis) lenis.stop();
      if (motion) {
        var r = menuBtn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        menuTl = G.timeline();
        menuTl.fromTo(menu, { clipPath: "circle(0% at " + cx + "px " + cy + "px)" }, { clipPath: "circle(150% at " + cx + "px " + cy + "px)", duration: 1, ease: "expo.inOut" })
          .from(links, { yPercent: 110, duration: 0.9, stagger: 0.06, ease: "expo.out" }, 0.35)
          .from(".menu-side", { opacity: 0, y: 30, duration: 0.8, ease: "expo.out" }, 0.6);
      } else menu.style.clipPath = "none";
      setTimeout(function () { if (links[0]) links[0].focus(); }, reduce ? 0 : 500);
    };
    var closeMenu = function (instant) {
      menuOpen = false; root.classList.remove("menu-open"); menuBtn.setAttribute("aria-expanded", "false");
      menu.setAttribute("aria-hidden", "true");
      if (lenis) lenis.start();
      var done = function () { menu.style.visibility = "hidden"; G && G.set(links, { clearProps: "transform" }); };
      if (motion && !instant) { G.to(menu, { clipPath: "circle(0% at calc(100% - 60px) 44px)", duration: 0.8, ease: "expo.inOut", onComplete: done }); }
      else { menu.style.clipPath = ""; done(); }
      menuBtn.focus();
    };
    window.__closeMenu = closeMenu;
    on(menuBtn, "click", function () { menuOpen ? closeMenu() : openMenu(); });
    on(document, "keydown", function (e) { if (e.key === "Escape" && menuOpen) closeMenu(); });
    links.forEach(function (a, i) {
      on(a, "pointerenter", function () { prev.forEach(function (p, j) { p.classList.toggle("on", j === i); }); });
    });
  }

  /* ---------- Urgence pénale ---------- */
  var dlg = $("#urgence");
  if (dlg) {
    $$("[data-urgence]").forEach(function (b) {
      on(b, "click", function () { if (menuOpen) closeMenu(true); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); if (lenis) lenis.stop(); });
    });
    on(dlg, "close", function () { if (lenis) lenis.start(); });
    $$("[data-urg-close]").forEach(function (b) { on(b, "click", function () { dlg.close(); }); });
    on(dlg, "click", function (e) { if (e.target === dlg) dlg.close(); });
    var reveal = $("#urg-reveal"), num = $("#urg-number");
    on(reveal, "click", function () {
      var tel = $("a.tel", num); tel.href = "tel:" + reveal.getAttribute("data-n"); tel.textContent = reveal.getAttribute("data-d");
      num.hidden = false; reveal.hidden = true; tel.focus();
    });
    var copy = $("#urg-copy");
    if (copy) on(copy, "click", function () {
      var t = $("a.tel", num).textContent;
      var sel = function () { var r = document.createRange(); r.selectNodeContents($("a.tel", num)); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); };
      try { navigator.clipboard.writeText(t).then(function () { copy.textContent = "Numéro copié"; }, sel); } catch (e) { sel(); }
    });
  }

  /* ---------- Formulaire de contact (maquette) ---------- */
  var form = $("#contact-form");
  if (form) {
    var rules = {
      nom: function (v) { return v.trim().length > 1 || "Indiquez votre nom et votre prénom."; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "Saisissez une adresse email valide, par exemple nom@domaine.fr."; },
      tel: function (v) { return v.replace(/\D/g, "").length >= 9 || "Saisissez un numéro de téléphone joignable."; },
      objet: function (v) { return !!v || "Choisissez l'objet de votre demande."; },
      domaine: function (v) { return !!v || "Choisissez le domaine concerné."; },
      message: function (v) { return v.trim().length >= 20 || "Décrivez votre situation en quelques lignes (20 caractères minimum)."; }
    };
    var check = function (n) {
      var el = form.elements[n], f = el.closest(".field"), r = rules[n](el.value);
      $(".err", f).textContent = r === true ? "" : r; f.classList.toggle("invalid", r !== true); el.setAttribute("aria-invalid", r !== true); return r === true;
    };
    Object.keys(rules).forEach(function (n) { on(form.elements[n], "blur", function () { check(n); }); });
    on(form, "submit", function (e) {
      e.preventDefault();
      var first = null;
      Object.keys(rules).forEach(function (n) { if (!check(n) && !first) first = form.elements[n]; });
      var rg = form.elements.rgpd; $("#rgpd-err").textContent = rg.checked ? "" : "Cochez la case pour que le cabinet puisse vous répondre.";
      if (!rg.checked && !first) first = rg;
      if (first) { first.focus(); return; }
      form.hidden = true; $("#form-success").hidden = false; $("#form-success").focus();
    });
  }

  /* ---------- Blog : recherche et catégories ---------- */
  var q = $("#blog-q"), cats = $$("[data-cat]"), arts = $$(".blog-grid [data-k]"), empty = $(".blog-empty");
  if (arts.length) {
    var cat = "all";
    var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };
    var apply = function () {
      var v = q ? norm(q.value.trim()) : "", n = 0;
      arts.forEach(function (a) {
        var ok = (cat === "all" || a.getAttribute("data-c") === cat) && (!v || norm(a.getAttribute("data-k")).indexOf(v) > -1);
        a.hidden = !ok; if (ok) n++;
      });
      if (empty) empty.hidden = n > 0;
      if (ST) ST.refresh();
    };
    if (q) on(q, "input", apply);
    cats.forEach(function (b) { on(b, "click", function () { cat = b.getAttribute("data-cat"); cats.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); apply(); }); });
  }
  /* Filtres des établissements */
  var fb = $$("[data-f]");
  fb.forEach(function (b) { on(b, "click", function () {
    fb.forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
    var f = b.getAttribute("data-f");
    $$("[data-region]").forEach(function (r) { r.hidden = f !== "all" && r.getAttribute("data-region") !== f; });
  }); });

  /* ---------- Sommaire actif ---------- */
  var toc = $$(".toc a[href^='#']");
  if (toc.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) toc.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id); }); });
    }, { rootMargin: "-25% 0px -65% 0px" });
    toc.forEach(function (a) { var t = document.getElementById(a.getAttribute("href").slice(1)); if (t) io.observe(t); });
    off.push(function () { io.disconnect(); });
  }

  /* ---------- Liste d'expertises : image qui suit le curseur ---------- */
  var xl = $(".xl"), pv = $(".xl-preview");
  if (xl && pv && fine && motion) {
    var imgs = $$("img", pv), px = 0, py = 0, qx = G.quickTo(pv, "x", { duration: 0.7, ease: "power3" }), qy = G.quickTo(pv, "y", { duration: 0.7, ease: "power3" });
    on(xl, "pointermove", function (e) { qx(e.clientX); qy(e.clientY); });
    on(xl, "pointerenter", function (e) { G.set(pv, { x: e.clientX, y: e.clientY }); G.to(pv, { opacity: 1, scale: 1, duration: 0.6, ease: "expo.out" }); });
    on(xl, "pointerleave", function () { G.to(pv, { opacity: 0, scale: 0.85, duration: 0.5, ease: "expo.out" }); });
    $$("a", xl).forEach(function (a, i) {
      on(a, "pointerenter", function () {
        imgs.forEach(function (im, j) { im.classList.toggle("on", j === i); });
        G.fromTo(pv, { rotate: i % 2 ? 3 : -3 }, { rotate: 0, duration: 0.8, ease: "expo.out" });
      });
    });
  }

  /* ---------- Animations au défilement ---------- */
  var intro = function () {};
  if (motion) {
    /* Titres découpés mot par mot */
    $$("[data-split]").forEach(function (el) {
      if (el.closest(".hero")) return;
      var w = split(el);
      G.from(w, { yPercent: 115, rotate: 3, duration: 1.15, stagger: 0.05, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } });
    });
    /* Manifeste : les mots s'allument au fil du défilement */
    $$("[data-scrub]").forEach(function (el) {
      var w = split(el);
      G.fromTo(w, { opacity: 0.14 }, { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 50%", scrub: true } });
    });
    /* Images révélées par masque */
    $$("[data-mask]").forEach(function (el) {
      var img = $("img", el);
      var tl = G.timeline({ scrollTrigger: { trigger: el, start: "top 85%" } });
      tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" });
      if (img) tl.fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.8, ease: "expo.out" }, 0.1);
    });
    /* Parallaxe */
    $$("[data-speed]").forEach(function (el) {
      var s = parseFloat(el.getAttribute("data-speed"));
      G.fromTo(el, { yPercent: -s * 10 }, { yPercent: s * 10, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });
    /* Lignes et éléments qui montent */
    $$("[data-rise]").forEach(function (el) {
      G.from(el.children.length && el.hasAttribute("data-stagger") ? el.children : el, { y: 40, opacity: 0, duration: 1.1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%" } });
    });
    /* Filets qui se dessinent */
    $$(".xl li, .ix li, .pts li").forEach(function (li) {
      G.fromTo(li, { "--l": 0 }, { "--l": 1, duration: 1, scrollTrigger: { trigger: li, start: "top 92%" } });
    });
    /* Grand mot du pied de page */
    var fw = $(".foot-word");
    if (fw) G.from(split(fw), { yPercent: 100, duration: 1.4, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: fw, start: "top 95%" } });

    /* Défilement horizontal des territoires */
    var hz = $(".hz");
    if (hz) {
      var mm = G.matchMedia();
      mm.add("(min-width: 901px)", function () {
        hz.classList.remove("static");
        var track = $(".hz-track", hz), bar = $(".hz-bar i", hz);
        var dist = function () { return Math.max(track.scrollWidth - window.innerWidth, 0); };
        G.to(track, { x: function () { return -dist(); }, ease: "none",
          scrollTrigger: { trigger: hz, pin: $(".hz-pin", hz), start: "top top", end: function () { return "+=" + dist(); }, scrub: 0.6, invalidateOnRefresh: true,
            onUpdate: function (s) { if (bar) bar.style.width = (s.progress * 100) + "%"; } } });
        $$(".hz-panel figure img", hz).forEach(function (img) {
          G.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: { trigger: hz, start: "top top", end: function () { return "+=" + dist(); }, scrub: true } });
        });
      });
      mm.add("(max-width: 900px)", function () { hz.classList.add("static"); });
      off.push(function () { mm.revert(); });
    }

    /* Intro du héros (après le préchargement) */
    var hero = $(".hero, .ph");
    if (hero) {
      var name = $("[data-hero-split]", hero), heroImg = $(".hero-portrait img, .ph-img img", hero);
      var letters = [];
      if (name) {
        $$(".line", name).forEach(function (line) {
          var txt = line.textContent; line.textContent = "";
          txt.split("").forEach(function (ch) { var s = document.createElement("span"); s.className = "wi"; s.textContent = ch; s.style.display = "inline-block"; if (ch === " ") s.innerHTML = "&nbsp;"; line.appendChild(s); letters.push(s); });
          line.style.display = "inline-block"; line.style.overflow = "hidden"; line.style.verticalAlign = "top";
        });
      }
      var subs = $$("[data-hero-rise]", hero);
      G.set(letters, { yPercent: 105 });
      G.set(subs, { y: 30, opacity: 0 });
      if (heroImg) G.set(heroImg, { scale: 1.25, opacity: 0 });
      intro = function () {
        var tl = G.timeline();
        if (heroImg) tl.to(heroImg, { scale: 1, opacity: 1, duration: 2.2, ease: "expo.out" }, 0);
        tl.to(letters, { yPercent: 0, duration: 1.3, stagger: 0.035, ease: "expo.out" }, 0.15)
          .to(subs, { y: 0, opacity: 1, duration: 1.1, stagger: 0.08, ease: "expo.out" }, 0.6);
      };
      if ($(".hero-portrait img")) G.to(".hero-portrait img", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    }
  }

  /* ---------- Préchargement et rideau d'arrivée ---------- */
  var pre = $(".preloader");
  var firstVisit = !store.get("ccp-visited") && !window.__visited;
  if (pre && firstVisit && motion) {
    window.__visited = true; store.set("ccp-visited", "1");
    var count = $(".pl-count", pre), bar = $(".pl-bar i", pre), marks = $$(".pl-mark span", pre);
    var pics = $$("img").filter(function (i) { return !i.loading || i.loading !== "lazy"; }).slice(0, 6);
    var loaded = 0, target = { v: 0 }, shown = { v: 0 };
    var settle = function () { loaded++; };
    pics.forEach(function (i) { if (i.complete) settle(); else { i.addEventListener("load", settle, { once: true }); i.addEventListener("error", settle, { once: true }); } });
    G.set(marks, { yPercent: 110 });
    var tl = G.timeline();
    tl.to(marks, { yPercent: 0, duration: 1, stagger: 0.08, ease: "expo.out" }, 0.1);
    var start = performance.now();
    var tick = function () {
      var t = Math.min((performance.now() - start) / 1500, 1), ratio = pics.length ? loaded / pics.length : 1;
      target.v = Math.min(t, ratio * 0.6 + t * 0.4) * 100;
      if (performance.now() - start > 2600) target.v = 100;
      shown.v += (target.v - shown.v) * 0.12;
      if (target.v >= 100 && shown.v > 99.4) shown.v = 100;
      count.textContent = String(Math.round(shown.v)).padStart(3, "0");
      bar.style.transform = "scaleX(" + shown.v / 100 + ")";
      if (shown.v < 100) requestAnimationFrame(tick); else leave();
    };
    var leave = function () {
      G.timeline()
        .to(marks, { yPercent: -110, duration: 0.8, stagger: 0.05, ease: "expo.in" })
        .to(".pl-foot", { opacity: 0, duration: 0.4 }, 0)
        .to(pre, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: "expo.inOut" }, 0.55)
        .add(function () { intro(); }, 0.9)
        .add(function () { pre.style.display = "none"; ST.refresh(); });
    };
    requestAnimationFrame(tick);
  } else {
    if (pre) pre.style.display = "none";
    if (curtain && motion && (store.get("ccp-curtain") || window.__fromSPA)) {
      store.set("ccp-curtain", "");
      G.set(curtain, { y: 0, yPercent: 0, display: "grid" });
      G.to(curtain, { yPercent: -100, duration: 0.9, ease: "expo.inOut", delay: 0.05 });
      G.delayedCall(0.35, intro);
    } else { intro(); }
  }
  root.classList.remove("curtain-in");

  window.__siteDestroy = function () {
    off.forEach(function (f) { try { f(); } catch (e) {} });
    off = [];
    if (ST) ST.getAll().forEach(function (t) { t.kill(); });
    if (G) G.killTweensOf("*");
  };
})();
