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
  /* Une seule famille de courbes pour tout le site : expo.
     Arrivée = décélération (expo.out), départ = accélération (expo.in), déplacement = expo.inOut.
     Les sorties sont toujours plus courtes que les entrées. */
  var EZ = "expo.out", EZI = "expo.inOut", EZX = "expo.in", D = { s: 0.45, m: 0.8, l: 1.2 };
  /* Tracé d'un monogramme C·C—P trait par trait */
  var drawMono = function (svg, delay, dur) {
    if (!svg || !G) return null;
    var ps = $$("path", svg), dot = $(".m-dot", svg);
    G.set(ps, { strokeDasharray: 1, strokeDashoffset: 1 });
    if (dot) G.set(dot, { scale: 0, transformOrigin: "50% 50%" });
    var tl = G.timeline({ delay: delay || 0 });
    tl.to(ps, { strokeDashoffset: 0, duration: dur || D.l, stagger: (dur || D.l) * 0.18, ease: EZI });
    if (dot) tl.to(dot, { scale: 1, duration: D.m, ease: EZ }, (dur || D.l) * 0.45);
    return tl;
  };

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

  /* ---------- Effet magnétique ---------- */
  if (fine && motion) $$("[data-magnetic]").forEach(function (el) {
    var s = parseFloat(el.getAttribute("data-magnetic")) || 0.35;
    on(el, "pointermove", function (e) {
      var r = el.getBoundingClientRect();
      G.to(el, { x: (e.clientX - r.left - r.width / 2) * s, y: (e.clientY - r.top - r.height / 2) * s, duration: 0.6, ease: EZ });
    });
    on(el, "pointerleave", function () { G.to(el, { x: 0, y: 0, duration: 0.9, ease: EZ }); });
  });

  /* ---------- Monogramme : retracé au survol du logo, tracé dans le pied de page ---------- */
  var logo = $(".site-header .logo");
  if (logo && motion) on(logo, "pointerenter", function () { drawMono($(".logo-mark .mono", logo), 0, 0.9); });
  var fm = $(".foot-mono .mono");
  if (fm && motion) { G.set($$("path", fm), { strokeDasharray: 1, strokeDashoffset: 1 }); ST.create({ trigger: fm, start: "top 92%", once: true, onEnter: function () { drawMono(fm, 0, 1.3); } }); }

  /* ---------- Navigation entre pages (rideau) ---------- */
  var curtain = $(".curtain"), ctT = curtain && $(".ct-t", curtain), ctK = curtain && $(".ct-k", curtain);
  var ctTitles = {};
  try { ctTitles = JSON.parse(curtain.getAttribute("data-titles") || "{}"); } catch (e) {}
  var ctTitle = function (href) { return ctTitles[href.replace(/\.html.*$/, "")] || "Culioli-Paoli"; };
  var go = function (href) { if (window.__SPA) window.__SPA(href); else window.location.href = href; };
  $$("a[href]").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!/^[a-z0-9\-]+\.html(#[a-z0-9\-]+)?$/i.test(href) || a.target) return;
    on(a, "click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      if (menuOpen) closeMenu(true);
      if (motion && xlZoom && a.closest(".xl")) { xlZoom(a, href); return; }
      if (!motion || !curtain) { go(href); return; }
      var title = ctTitle(href);
      ctT.textContent = title; store.set("ccp-ct", title);
      G.set(curtain, { y: 0, yPercent: 100, display: "flex", opacity: 1 });
      G.timeline()
        .to(curtain, { yPercent: 0, duration: 0.7, ease: EZI })
        .fromTo(ctT, { xPercent: 18, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.9, ease: EZ }, 0.3)
        .fromTo(ctK, { opacity: 0 }, { opacity: 1, duration: D.s, ease: EZ }, 0.4)
        .add(function () { store.set("ccp-curtain", "1"); go(href); }, 0.95);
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
        menuTl.fromTo(menu, { clipPath: "circle(0% at " + cx + "px " + cy + "px)" }, { clipPath: "circle(150% at " + cx + "px " + cy + "px)", duration: 1, ease: EZI })
          .from(links, { yPercent: 110, duration: 0.9, stagger: 0.06, ease: EZ }, 0.35)
          .from(".menu-side", { opacity: 0, y: 30, duration: 0.8, ease: EZ }, 0.6);
      } else menu.style.clipPath = "none";
      setTimeout(function () { if (links[0]) links[0].focus(); }, reduce ? 0 : 500);
    };
    var closeMenu = function (instant) {
      menuOpen = false; root.classList.remove("menu-open"); menuBtn.setAttribute("aria-expanded", "false");
      menu.setAttribute("aria-hidden", "true");
      if (lenis) lenis.start();
      var done = function () { menu.style.visibility = "hidden"; G && G.set(links, { clearProps: "transform" }); };
      if (motion && !instant) { G.to(menu, { clipPath: "circle(0% at calc(100% - 60px) 44px)", duration: 0.8, ease: EZI, onComplete: done }); }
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

  /* ---------- Urgence pénale : mode plein écran ---------- */
  var dlg = $("#urgence");
  if (dlg) {
    var urgFrom = null;
    var openUrg = function (b) {
      if (menuOpen) closeMenu(true);
      urgFrom = b;
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
      root.classList.add("urg-open");
      if (lenis) lenis.stop();
      if (motion) {
        var r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        G.fromTo(dlg, { clipPath: "circle(0px at " + cx + "px " + cy + "px)" }, { clipPath: "circle(150% at " + cx + "px " + cy + "px)", duration: 1.05, ease: EZI });
        G.from($$(".urg-in > *:not(.urg-close)", dlg), { y: 40, opacity: 0, duration: 1, stagger: 0.06, ease: EZ, delay: 0.45 });
        G.fromTo(".urg-word", { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.6, ease: EZ, delay: 0.3 });
      }
    };
    var closeUrg = function () {
      var done = function () { if (dlg.open) dlg.close(); root.classList.remove("urg-open"); G && G.set(dlg, { clearProps: "clipPath" }); if (lenis) lenis.start(); };
      if (motion && dlg.open) {
        var r = urgFrom ? urgFrom.getBoundingClientRect() : { left: window.innerWidth - 60, top: 40, width: 0, height: 0 };
        G.to(dlg, { clipPath: "circle(0px at " + (r.left + r.width / 2) + "px " + (r.top + r.height / 2) + "px)", duration: 0.8, ease: EZI, onComplete: done });
      } else done();
    };
    $$("[data-urgence]").forEach(function (b) { on(b, "click", function () { openUrg(b); }); });
    on(dlg, "cancel", function (e) { e.preventDefault(); closeUrg(); });
    on(dlg, "close", function () { root.classList.remove("urg-open"); if (lenis) lenis.start(); });
    $$("[data-urg-close]").forEach(function (b) { on(b, "click", closeUrg); });
    var reveal = $("#urg-reveal"), num = $("#urg-number");
    on(reveal, "click", function () {
      var tel = $("a.tel", num); tel.href = "tel:" + reveal.getAttribute("data-n"); tel.textContent = reveal.getAttribute("data-d");
      num.hidden = false; reveal.hidden = true; tel.focus();
      if (motion) { var ch = tel.textContent.split(""); tel.innerHTML = ""; ch.forEach(function (c) { var s = document.createElement("span"); s.style.display = "inline-block"; s.textContent = c === " " ? " " : c; tel.appendChild(s); });
        G.from(tel.children, { yPercent: 100, opacity: 0, duration: 0.9, stagger: 0.03, ease: EZ }); G.from(".urg-number .row", { opacity: 0, y: 20, duration: 0.8, delay: 0.4 }); }
    });
    var copy = $("#urg-copy");
    if (copy) on(copy, "click", function () {
      var t = $("a.tel", num).textContent;
      var sel = function () { var r = document.createRange(); r.selectNodeContents($("a.tel", num)); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); };
      try { navigator.clipboard.writeText(t).then(function () { copy.textContent = "Numéro copié"; }, sel); } catch (e) { sel(); }
    });
  }

  /* ---------- Formulaire conversationnel ---------- */
  var form = $("#contact-form");
  if (form) {
    var steps = $$(".step", form), cur_ = 0;
    var val = function (n) { var el = form.elements[n]; return el ? (el.value || "") : ""; };
    var rules = {
      profil: function () { return !!val("profil") || "Choisissez la situation qui vous correspond."; },
      objet: function () { return !!val("objet") || "Choisissez l'objet de votre demande."; },
      domaine: function () { return !!val("domaine") || "Choisissez un domaine, ou « Je ne sais pas »."; },
      message: function () { return val("message").trim().length >= 20 || "Décrivez votre situation en quelques lignes (20 caractères minimum)."; },
      nom: function () { return val("nom").trim().length > 1 || "Indiquez votre nom et votre prénom."; },
      email: function () { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val("email")) || "Saisissez une adresse email valide, par exemple nom@domaine.fr."; },
      tel: function () { return val("tel").replace(/\D/g, "").length >= 9 || "Saisissez un numéro de téléphone joignable."; }
    };
    var byStep = { profil: ["profil"], objet: ["objet"], domaine: ["domaine"], message: ["message"], coord: ["nom", "email", "tel"] };
    var errBox = function (n) {
      var el = form.elements[n], node = el && (el.nodeType ? el : el[0]);
      var f = node.closest(".field") || node.closest(".step");
      return $(".err", f);
    };
    var check = function (n) {
      var r = rules[n](), e = errBox(n), node = form.elements[n];
      e.textContent = r === true ? "" : r;
      if (node && node.nodeType) { node.setAttribute("aria-invalid", r !== true); node.closest(".field") && node.closest(".field").classList.toggle("invalid", r !== true); }
      return r === true;
    };
    var checkStep = function (i) {
      var first = null;
      byStep[steps[i].getAttribute("data-step")].forEach(function (n) { if (!check(n) && !first) first = form.elements[n]; });
      return first;
    };
    var top = $(".conv-count b", form), bar = $(".conv-bar i", form), prevB = $(".conv-prev", form), nextB = $(".conv-next", form);
    var show = function (i, dir) {
      var old = steps[cur_]; cur_ = i;
      steps.forEach(function (s, j) { s.classList.toggle("is-on", j === i); });
      top.textContent = String(i + 1).padStart(2, "0"); bar.style.width = ((i + 1) / steps.length * 100) + "%";
      prevB.hidden = i === 0; form.classList.toggle("is-last", i === steps.length - 1);
      if (motion && dir) {
        G.fromTo(steps[i].querySelector("legend"), { yPercent: 60 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: EZ });
        G.fromTo($$(".chip, .field, .confid, .check, .conv-send", steps[i]), { y: 24 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.035, ease: EZ, delay: 0.08 });
      }
      var f = steps[i].querySelector("input:not([type=radio]), textarea");
      if (dir) setTimeout(function () { (f || steps[i].querySelector("input")).focus({ preventScroll: true }); }, 60);
    };
    form.classList.add("is-js");
    show(0, 0);
    var next = function () { var bad = checkStep(cur_); if (bad) { (bad.nodeType ? bad : bad[0]).focus(); return; } if (cur_ < steps.length - 1) show(cur_ + 1, 1); };
    on(nextB, "click", next);
    on(prevB, "click", function () { if (cur_ > 0) show(cur_ - 1, -1); });
    $$("input[type=radio]", form).forEach(function (r) { on(r, "change", function () { check(r.name); setTimeout(next, 280); }); });
    on(form, "keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox" && cur_ < steps.length - 1) { e.preventDefault(); next(); } });
    on(form, "submit", function (e) {
      e.preventDefault();
      for (var i = 0; i < steps.length; i++) { var bad = checkStep(i); if (bad) { show(i, 0); (bad.nodeType ? bad : bad[0]).focus(); return; } }
      var rg = form.elements.rgpd; $("#rgpd-err").textContent = rg.checked ? "" : "Cochez la case pour que le cabinet puisse vous répondre.";
      if (!rg.checked) { rg.focus(); return; }
      form.hidden = true; $("#form-success").hidden = false; $("#form-success").focus();
    });
  }

  /* ---------- Atlas interactif Paris et Essonne ---------- */
  var atlas = $("[data-atlas]");
  if (atlas) {
    var card = $(".atlas-card", atlas), tabs = $$(".atlas-tabs button", atlas), zone = "p";
    var hot = function (id) {
      $$("[data-pin]", atlas).forEach(function (x) { x.classList.toggle("is-hot", x.getAttribute("data-pin") === id); });
      atlas.classList.toggle("has-hot", !!id);
      if (!id) { card.classList.remove("on"); return; }
      var li = $('li[data-pin="' + id + '"]', atlas);
      $(".k", card).textContent = $(".k", li).textContent;
      $("b", card).textContent = $("b", li).textContent;
      $(".i", card).innerHTML = $("span span", li).innerHTML;
      card.classList.add("on");
    };
    $$("[data-pin]", atlas).forEach(function (x) {
      var id = x.getAttribute("data-pin");
      on(x, "pointerenter", function () { hot(id); });
      on(x, "pointerleave", function () { hot(null); });
      on(x, "focus", function () { hot(id); });
      on(x, "blur", function () { hot(null); });
    });
    var setZone = function (z) {
      if (z === zone) return;
      var from = $('.atlas-map[data-zone="' + zone + '"]', atlas), to = $('.atlas-map[data-zone="' + z + '"]', atlas);
      var zoomIn = z === "e"; zone = z; hot(null);
      tabs.forEach(function (t) { t.setAttribute("aria-selected", t.getAttribute("data-zone") === z); });
      $$(".atlas-list", atlas).forEach(function (l) { l.classList.toggle("is-on", l.getAttribute("data-zone") === z); });
      if (motion) {
        G.to(from, { scale: zoomIn ? 0.55 : 1.6, opacity: 0, duration: 0.8, ease: EZI, onComplete: function () { from.classList.remove("is-on"); G.set(from, { clearProps: "all" }); } });
        to.classList.add("is-on");
        G.fromTo(to, { scale: zoomIn ? 1.6 : 0.55, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: EZI });
        G.from($$(".atlas-list.is-on li", atlas), { x: 30, opacity: 0, duration: 0.8, stagger: 0.04, ease: EZ, delay: 0.3 });
        G.from($$(".atlas-map.is-on .mp", atlas), { scale: 0, transformOrigin: "50% 50%", duration: 0.7, stagger: 0.05, ease: EZ, delay: 0.5 });
      } else { from.classList.remove("is-on"); to.classList.add("is-on"); }
      if (ST) ST.refresh();
    };
    tabs.forEach(function (t) { on(t, "click", function () { setZone(t.getAttribute("data-zone")); }); });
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
  var xl = $(".xl"), pv = $(".xl-preview"), xlZoom = null;
  if (xl && motion) {
    /* Ouverture cinématographique : la ligne s'ouvre en plein écran sur le nom de l'expertise */
    xlZoom = function (a, href) {
      var r = a.getBoundingClientRect();
      var z = document.createElement("div"); z.className = "xl-zoom";
      z.innerHTML = '<span class="n"></span><b></b>';
      $(".n", z).textContent = $(".n", a).textContent;
      $("b", z).textContent = $("h2, h3", a).textContent;
      z.style.left = r.left + "px"; z.style.top = r.top + "px"; z.style.width = r.width + "px"; z.style.height = r.height + "px";
      document.body.appendChild(z);
      G.timeline()
        .to(z, { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, duration: 1, ease: EZI })
        .from($("b", z), { yPercent: 110, opacity: 0, duration: 0.9, ease: EZ }, 0.45)
        .from($(".n", z), { opacity: 0, duration: 0.6 }, 0.6)
        .add(function () {
          store.set("ccp-curtain", "1");
          if (!curtain) { go(href); return; }
          var t = $("h2, h3", a).textContent; ctT.textContent = t; store.set("ccp-ct", t);
          G.set(curtain, { y: 0, yPercent: 0, display: "flex", opacity: 0 }); G.set(ctT, { xPercent: 0, opacity: 1 });
          G.to(curtain, { opacity: 1, duration: 0.35, onComplete: function () { z.remove(); go(href); } });
        }, 1.35);
    };
  }
  if (xl && pv && fine && motion) {
    var imgs = $$("img", pv), px = 0, py = 0, qx = G.quickTo(pv, "x", { duration: 0.7, ease: EZ }), qy = G.quickTo(pv, "y", { duration: 0.7, ease: EZ });
    on(xl, "pointermove", function (e) { qx(e.clientX); qy(e.clientY); });
    on(xl, "pointerenter", function (e) { G.set(pv, { x: e.clientX, y: e.clientY }); G.to(pv, { opacity: 1, scale: 1, duration: 0.6, ease: EZ }); });
    on(xl, "pointerleave", function () { G.to(pv, { opacity: 0, scale: 0.85, duration: 0.5, ease: EZ }); });
    $$("a", xl).forEach(function (a, i) {
      on(a, "pointerenter", function () {
        imgs.forEach(function (im, j) { im.classList.toggle("on", j === i); });
        G.fromTo(pv, { rotate: i % 2 ? 3 : -3 }, { rotate: 0, duration: 0.8, ease: EZ });
      });
    });
  }

  /* ==================== Blocs 3D ==================== */
  var DEG = Math.PI / 180;

  /* ---------- Roue des expertises ---------- */
  $$(".wheel-sec").forEach(function (sec) {
    if (!motion) return;
    var wheel = $(".wheel", sec), items = $$(".wheel-item", sec), stage = $(".wheel-stage", sec), n = items.length, step = Math.min(360 / n, 24);
    var cnt = $(".wheel-count b", sec), wdN = $(".wd-n", sec), wdT = $(".wd-t", sec), wdP = $(".wd-p", sec), wdA = $(".wd-a", sec);
    sec.classList.add("is-3d");
    var R = 0, h = 0;
    var measure = function () {
      h = Math.max(64, Math.min(window.innerWidth < 901 ? 68 : 104, window.innerWidth * 0.075));
      R = h / (2 * Math.tan(step * DEG / 2)) * 1.05;
      sec.style.setProperty("--wh", h + "px"); wheel.style.setProperty("--r", R + "px"); wheel.style.setProperty("--step", step);
    };
    measure(); on(window, "resize", measure);
    var ang = { v: 0 }, idx = -1, tilt = 0, tiltT = 0, st = null;
    var update = function (i) {
      cnt.textContent = String(i + 1).padStart(2, "0");
      var a = $("a", items[i]);
      wdN.textContent = String(i + 1).padStart(2, "0");
      wdT.textContent = $(".t", items[i]).textContent;
      wdP.textContent = a.getAttribute("data-intro");
      wdA.setAttribute("href", a.getAttribute("href"));
      G.fromTo([wdN, wdT, wdP, wdA], { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: D.m, stagger: 0.05, ease: EZ, overwrite: true });
    };
    var render = function () {
      tilt += (tiltT - tilt) * 0.08;
      wheel.style.transform = "translateZ(" + (-R) + "px) rotateY(" + tilt.toFixed(2) + "deg) rotateX(" + ang.v.toFixed(2) + "deg)";
      items.forEach(function (it, k) {
        var rel = ((k * step - ang.v) % 360 + 540) % 360 - 180, c = Math.cos(rel * DEG);
        it.style.opacity = c <= 0.05 ? 0 : Math.pow(c, 3).toFixed(3);
        it.style.visibility = c <= 0.05 ? "hidden" : "visible";
        it.classList.toggle("is-active", Math.abs(rel) < step / 2);
      });
      var i = ((Math.round(ang.v / step) % n) + n) % n;
      if (i !== idx) { idx = i; update(i); }
    };
    G.ticker.add(render); off.push(function () { G.ticker.remove(render); });
    var pinned = false;
    var goTo = function (i) {
      i = Math.max(0, Math.min(n - 1, i));
      if (pinned && st) {
        var y = st.start + (st.end - st.start) * (i / (n - 1));
        if (lenis) lenis.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: "smooth" });
      } else G.to(ang, { v: i * step, duration: D.l, ease: EZ, overwrite: true });
    };
    var mmw = G.matchMedia();
    mmw.add("(min-width: 901px)", function () {
      pinned = true;
      st = ST.create({ trigger: sec, pin: $(".wheel-pin", sec), start: "top top", end: "+=" + (n * 38) + "%",
        snap: { snapTo: 1 / (n - 1), duration: { min: 0.3, max: 0.8 }, ease: "expo.out", delay: 0.05 },
        onUpdate: function (s) { if (!dragging) G.to(ang, { v: s.progress * (n - 1) * step, duration: 0.7, ease: EZ, overwrite: true }); } });
      return function () { pinned = false; st = null; };
    });
    off.push(function () { mmw.revert(); });
    /* boutons et clavier */
    $$(".wheel-btn", sec).forEach(function (b) { on(b, "click", function () { goTo(idx + parseInt(b.getAttribute("data-dir"), 10)); }); });
    on(stage, "keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); goTo(idx + 1); }
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); goTo(idx - 1); }
      else if (e.key === "Enter") { var a = $(".wheel-item.is-active a", sec); if (a) a.click(); }
    });
    /* glisser */
    var dragging = false, sy = 0, sa = 0, moved = 0;
    on(stage, "pointerdown", function (e) { dragging = true; moved = 0; sy = e.clientY; sa = ang.v; stage.classList.add("is-drag"); G.killTweensOf(ang); });
    on(window, "pointermove", function (e) {
      var r = stage.getBoundingClientRect();
      if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) tiltT = ((e.clientX - r.left) / r.width - 0.5) * -22; else tiltT = 0;
      if (!dragging) return;
      var dy = e.clientY - sy; moved = Math.max(moved, Math.abs(dy));
      ang.v = Math.max(-step * 0.4, Math.min((n - 1) * step + step * 0.4, sa - dy * 0.32));
    });
    var release = function () {
      if (!dragging) return; dragging = false; stage.classList.remove("is-drag");
      goTo(Math.round(ang.v / step));
    };
    on(window, "pointerup", release); on(window, "pointercancel", release);
    /* un clic sur une ligne de côté la fait venir devant ; un clic sur la ligne active ouvre la page */
    on(stage, "click", function (e) {
      var li = e.target.closest(".wheel-item");
      if (moved > 6 || (li && !li.classList.contains("is-active"))) {
        e.preventDefault(); e.stopPropagation();
        if (li && moved <= 6) goTo(items.indexOf(li));
      }
    }, true);
  });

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
    var grow = function (pl) { if (motion) G.fromTo($$(".nd-stick", pl), { height: 0 }, { height: function (i, el) { return getComputedStyle(el).getPropertyValue("--hgt"); }, duration: D.l, stagger: 0.06, ease: EZ, delay: 0.2 }); };
    var zone3 = "p";
    tabs3.forEach(function (t) { on(t, "click", function () {
      var z = t.getAttribute("data-zone"); if (z === zone3) return;
      var from = $('.plate[data-zone="' + zone3 + '"]', m3), to = $('.plate[data-zone="' + z + '"]', m3); zone3 = z;
      tabs3.forEach(function (b) { b.setAttribute("aria-selected", b === t); });
      to.classList.add("is-on");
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
      G.ticker.add(tick3); off.push(function () { G.ticker.remove(tick3); });
    }
  }

  /* ---------- Cartes du cabinet ---------- */
  var deckEl = $(".deck");
  if (deckEl) {
    var cards = $$(".dk-card", deckEl), order = cards.slice(), busy = false;
    var layout = function (instant) {
      order.forEach(function (c, j) {
        var v = { x: j * 22, y: -j * 18, z: -j * 70, rotationZ: j * 2.4, rotationY: -10, rotationX: 4, opacity: j > 3 ? 0 : 1, zIndex: cards.length - j };
        if (instant || !motion) G.set(c, v); else G.to(c, Object.assign({ duration: D.l, ease: EZ }, v));
      });
    };
    if (G) { layout(true); }
    var next = function () {
      if (busy || !G) return; busy = true;
      var top = order.shift();
      var done = function () { order.push(top); layout(); busy = false; };
      if (motion) G.to(top, { y: -window.innerHeight * 0.55, rotationX: 40, rotationZ: -14, opacity: 0, duration: D.m * 0.75, ease: EZX, onComplete: function () { G.set(top, { y: 0, x: (order.length) * 22, z: -order.length * 70 }); done(); } });
      else done();
    };
    if (G) {
      cards.forEach(function (c) { on(c, "click", next); });
      var nb = $(".deck-next"); if (nb) on(nb, "click", next);
      var dst = $(".deck-stage");
      if (fine && motion) {
        var dq = G.quickTo(deckEl, "rotationY", { duration: 1, ease: EZ }), dq2 = G.quickTo(deckEl, "rotationX", { duration: 1, ease: EZ });
        on(dst, "pointermove", function (e) { var r = dst.getBoundingClientRect(); dq(((e.clientX - r.left) / r.width - 0.5) * 16); dq2(((e.clientY - r.top) / r.height - 0.5) * -10); });
        on(dst, "pointerleave", function () { dq(0); dq2(0); });
      }
      if (motion) G.from(cards, { y: 200, opacity: 0, rotationX: 50, duration: D.l, stagger: 0.08, ease: EZ, scrollTrigger: { trigger: deckEl, start: "top 75%" } });
    }
  }

  /* ---------- Cube de la méthode ---------- */
  $$(".cube-wrap").forEach(function (cw) {
    var cube = $(".cube", cw), lis = $$(".method--cube li", cw);
    if (!motion) return;
    cw.classList.add("is-live");
    var setOn = function (i) { lis.forEach(function (l, j) { l.classList.toggle("is-on", j === i); }); };
    setOn(0);
    G.set(cube, { rotationX: -14, rotationY: -24 });
    G.to(cube, { rotationY: -24 - 270, ease: "none", scrollTrigger: { trigger: cw, start: "top 75%", end: "bottom 30%", scrub: 0.8,
      onUpdate: function (s) { setOn(Math.min(3, Math.round(s.progress * 3))); } } });
    if (fine) on(cw, "pointermove", function (e) { var r = cw.getBoundingClientRect(); G.to(cube, { rotationX: -14 + ((e.clientY - r.top) / r.height - 0.5) * -20, duration: D.m, ease: EZ, overwrite: "auto" }); });
  });

  /* ---------- Héros : profondeur à la souris ---------- */
  var heroEl = $(".hero");
  if (heroEl && fine && motion) {
    var hImg = $(".hero-portrait img", heroEl), hName = $(".hero-name", heroEl);
    var q1 = G.quickTo(hImg, "rotationY", { duration: 1.2, ease: EZ }), q2 = G.quickTo(hImg, "rotationX", { duration: 1.2, ease: EZ });
    var q3 = G.quickTo(hName, "x", { duration: 1.2, ease: EZ }), q4 = G.quickTo(hName, "rotationY", { duration: 1.2, ease: EZ });
    on(heroEl, "pointermove", function (e) {
      var px = e.clientX / window.innerWidth - 0.5, py = e.clientY / window.innerHeight - 0.5;
      q1(px * 10); q2(py * -8); q3(px * -40); q4(px * 6);
    });
    on(heroEl, "pointerleave", function () { q1(0); q2(0); q3(0); q4(0); });
  }

  /* ---------- Animations au défilement ---------- */
  var intro = function () {};
  if (motion) {
    /* Titres découpés mot par mot */
    $$("[data-split]").forEach(function (el) {
      if (el.closest(".hero")) return;
      var w = split(el);
      G.from(w, { yPercent: 115, rotate: 3, duration: 1.15, stagger: 0.05, ease: EZ, scrollTrigger: { trigger: el, start: "top 88%" } });
    });
    /* Manifeste : les mots s'allument au fil du défilement */
    $$("[data-scrub]").forEach(function (el) {
      var w = split(el);
      G.fromTo(w, { opacity: 0.12, rotationX: -55, y: 18, transformOrigin: "50% 100%" }, { opacity: 1, rotationX: 0, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 50%", scrub: true } });
    });
    /* Images révélées par masque */
    $$("[data-mask]").forEach(function (el) {
      var img = $("img", el);
      var tl = G.timeline({ scrollTrigger: { trigger: el, start: "top 85%" } });
      tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: EZI });
      if (img) tl.fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.8, ease: EZ }, 0.1);
    });
    /* Parallaxe */
    $$("[data-speed]").forEach(function (el) {
      var s = parseFloat(el.getAttribute("data-speed"));
      G.fromTo(el, { yPercent: -s * 10 }, { yPercent: s * 10, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });
    /* Lignes et éléments qui montent */
    $$("[data-rise]").forEach(function (el) {
      G.from(el.children.length && el.hasAttribute("data-stagger") ? el.children : el, { y: 40, opacity: 0, duration: 1.1, stagger: 0.08, ease: EZ, scrollTrigger: { trigger: el, start: "top 90%" } });
    });
    /* Filets qui se dessinent */
    $$(".xl li, .ix li, .pts li").forEach(function (li) {
      G.fromTo(li, { "--l": 0 }, { "--l": 1, duration: 1, scrollTrigger: { trigger: li, start: "top 92%" } });
    });
    /* Grand mot du pied de page */
    var fw = $(".foot-word");
    if (fw) G.from(split(fw), { yPercent: 100, duration: 1.4, stagger: 0.08, ease: EZ, scrollTrigger: { trigger: fw, start: "top 95%" } });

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

    /* Les heures qui comptent : frise épinglée */
    var hours = $(".hours");
    if (hours) {
      var hl = $$(".hours-list li", hours), big = $(".hours-big span", hours), hbar = $(".hours-bar i", hours), idx = -1;
      var setHour = function (i) {
        if (i === idx) return; var dir = i > idx ? 1 : -1; idx = i;
        hl.forEach(function (li, j) { li.classList.toggle("is-on", j <= i); });
        G.to(big, { yPercent: -100 * dir, opacity: 0, duration: 0.25, ease: EZX, onComplete: function () {
          big.textContent = hl[i].getAttribute("data-k");
          G.fromTo(big, { yPercent: 100 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: EZ });
        } });
      };
      var hm = G.matchMedia();
      hm.add("(min-width: 901px)", function () {
        hl.forEach(function (li) { li.classList.remove("is-on"); }); idx = -1; setHour(0);
        ST.create({ trigger: hours, pin: $(".hours-pin", hours), start: "top top", end: "+=" + (hl.length * 42) + "%", scrub: true,
          onUpdate: function (st) { setHour(Math.min(hl.length - 1, Math.floor(st.progress * hl.length))); hbar.style.width = (st.progress * 100) + "%"; } });
      });
      hm.add("(max-width: 900px)", function () { hl.forEach(function (li) { li.classList.add("is-on"); }); });
      off.push(function () { hm.revert(); });
    }

    /* Nom du héros qui se resserre puis s'amarre dans l'en-tête */
    var heroName = $(".hero .hero-name");
    if (heroName) {
      G.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 15%", scrub: 0.4,
          onLeave: function () { root.classList.add("is-docked"); }, onEnterBack: function () { root.classList.remove("is-docked"); } } })
        .to(heroName, { scale: 0.42, yPercent: -55, letterSpacing: "-0.07em", opacity: 0, transformOrigin: "0% 100%", ease: EZX }, 0)
        .to(".hero-bottom, .hero-top", { opacity: 0, y: -40, ease: "none" }, 0);
      off.push(function () { root.classList.remove("is-docked"); });
    }

    /* Progression de lecture */
    var rp = $(".read-progress i"), art = $(".article");
    if (rp && art) G.fromTo(rp, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: art, start: "top 20%", end: "bottom bottom", scrub: true } });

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
      G.set(letters, { yPercent: 70, rotationX: -95, opacity: 0, transformOrigin: "50% 100%" });
      G.set(subs, { y: 30, opacity: 0 });
      if (heroImg) G.set(heroImg, { scale: 1.25, opacity: 0 });
      intro = function () {
        drawMono($(".site-header .logo-mark .mono"), 0.2, 1.1);
        var tl = G.timeline();
        if (heroImg) tl.to(heroImg, { scale: 1, opacity: 1, duration: 2.2, ease: EZ }, 0);
        tl.to(letters, { yPercent: 0, rotationX: 0, opacity: 1, duration: 1.3, stagger: 0.035, ease: EZ }, 0.15)
          .to(subs, { y: 0, opacity: 1, duration: 1.1, stagger: 0.08, ease: EZ }, 0.6);
      };
      if ($(".hero-portrait img")) G.to(".hero-portrait img", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    }
  }

  /* ---------- Préchargement et rideau d'arrivée ---------- */
  var pre = $(".preloader");
  var firstVisit = !store.get("ccp-visited") && !window.__visited;
  if (pre && firstVisit && motion) {
    window.__visited = true; store.set("ccp-visited", "1");
    var count = $(".pl-count", pre), bar = $(".pl-bar i", pre), plMono = $(".pl-mark .mono", pre);
    var pics = $$("img").filter(function (i) { return !i.loading || i.loading !== "lazy"; }).slice(0, 6);
    var loaded = 0, target = { v: 0 }, shown = { v: 0 };
    var settle = function () { loaded++; };
    pics.forEach(function (i) { if (i.complete) settle(); else { i.addEventListener("load", settle, { once: true }); i.addEventListener("error", settle, { once: true }); } });
    drawMono(plMono, 0.15, 1.3);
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
        .to(".pl-mark", { yPercent: -40, opacity: 0, duration: 0.7, ease: EZX })
        .to(".pl-foot", { opacity: 0, duration: 0.4 }, 0)
        .to(pre, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: EZI }, 0.55)
        .add(function () { intro(); }, 0.9)
        .add(function () { pre.style.display = "none"; ST.refresh(); });
    };
    requestAnimationFrame(tick);
  } else {
    if (pre) pre.style.display = "none";
    if (curtain && motion && (store.get("ccp-curtain") || window.__fromSPA)) {
      store.set("ccp-curtain", "");
      var main_ = $("main"), t0 = store.get("ccp-ct") || (main_ && main_.getAttribute("data-page-title")) || "";
      if (t0) ctT.textContent = t0;
      G.set(curtain, { y: 0, yPercent: 0, display: "flex", opacity: 1 });
      G.timeline()
        .to(ctT, { xPercent: -14, opacity: 0, duration: 0.55, ease: EZX }, 0.05)
        .to(ctK, { opacity: 0, duration: 0.3, ease: EZX }, 0)
        .to(curtain, { yPercent: -100, duration: 0.9, ease: EZI }, 0.25);
      G.delayedCall(0.55, intro);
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
