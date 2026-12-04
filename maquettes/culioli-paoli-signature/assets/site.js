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

  /* ==================== WebGL : objets modélisés (Three.js r128) ====================
     Trois scènes temps réel : la table cartographique (contours réels extrudés),
     le tambour des expertises et le portrait du héros (shader). Chaque scène se met
     en pause hors écran et se détruit proprement au changement de page.
     Sans WebGL ou avec « réduire les animations », les versions DOM restent en place. */
  var T3 = window.THREE, DEG = Math.PI / 180;
  var glOK = !!T3 && motion && !!window.IntersectionObserver && (function () {
    try { var c = document.createElement("canvas"); return !!(c.getContext("webgl") || c.getContext("experimental-webgl")); } catch (e) { return false; }
  })();
  var PAL = { black: 0x0b0b0b, ink: 0x121212, paper: 0xf1ede4, mineral: 0x8d8a83, cin: 0xc2412b };
  var whenFonts = function (cb) {
    try {
      if (document.fonts && document.fonts.load) {
        Promise.all([document.fonts.load('400 120px "Instrument Serif"'), document.fonts.load('italic 400 120px "Instrument Serif"'), document.fonts.load("500 40px Geist")]).then(cb, cb);
        return;
      }
    } catch (e) {}
    cb();
  };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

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
    box(10, 1.2, 0, -7, 2, 0xc2412b, 0.9); box(4, 4, 0, 2, -9, 0xffffff, 1.2);
    var tex = pm.fromScene(es, 0.035).texture; pm.dispose();
    es.traverse(function (ob) { if (ob.geometry) { ob.geometry.dispose(); ob.material.dispose(); } });
    return tex;
  }
  function canvasTex(cv, srgb) { var t = new T3.CanvasTexture(cv); if (srgb !== false) t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; }

  /* ---------- Table cartographique : Paris et l'Essonne extrudés ---------- */
  function mapGL(m3, cb) {
    var dataEl = $(".geo3d-data", m3), DATA;
    if (!dataEl) return null;
    try { DATA = JSON.parse(dataEl.textContent); } catch (e) { return null; }
    var stg = $(".map3d-stage", m3);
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
      var c = sideCv.getContext("2d"); c.fillStyle = "#e4ded2"; c.fillRect(0, 0, 4096, 64);
      c.fillStyle = "#8d8a83"; c.font = "500 25px Geist, Arial, sans-serif"; c.textBaseline = "middle";
      var s = (txt + "     ").toUpperCase(), x = 10;
      while (x < 4080) for (var i = 0; i < s.length && x < 4080; i++) { c.fillText(s[i], x, 34); x += c.measureText(s[i]).width + 7; }
      sideTex.needsUpdate = true;
    };
    var SIDE = { p: "Paris · 75 · Vingt arrondissements", e: "Essonne · 91 · Communes du département" };
    paintSide(SIDE.p);
    var topM = new T3.MeshStandardMaterial({ color: 0xe8e2d6, roughness: 0.96, envMapIntensity: 0.35 });
    var plinth = new T3.Mesh(new T3.CylinderGeometry(RAD, RAD + 1.4, PH, 160, 1),
      [new T3.MeshStandardMaterial({ map: sideTex, roughness: 0.9, envMapIntensity: 0.3 }), topM, topM]);
    plinth.position.y = -PH / 2; plinth.receiveShadow = true; plinth.castShadow = true; table.add(plinth);
    var inkLine = function (o) { return new T3.MeshBasicMaterial({ color: PAL.ink, transparent: true, opacity: o, depthWrite: false }); };
    var ring1 = new T3.Mesh(new T3.RingGeometry(RAD - 3.3, RAD - 3.05, 192), inkLine(0.28)); ring1.rotation.x = -Math.PI / 2; ring1.position.y = 0.03; table.add(ring1);
    var ring2 = new T3.Mesh(new T3.RingGeometry(RAD - 0.9, RAD - 0.75, 192), inkLine(0.18)); ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.03; table.add(ring2);
    var tickG = new T3.BoxGeometry(0.2, 0.06, 1), tickM = new T3.MeshStandardMaterial({ color: 0x6f6b64, roughness: 0.7 });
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
      x.fillStyle = main ? "#c2412b" : "#121212";
      x.beginPath(); if (x.roundRect) x.roundRect(20, 22, 216, 84, 42); else x.rect(20, 22, 216, 84); x.fill();
      x.fillStyle = "#f1ede4"; x.font = "600 54px Geist, Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 128, 66);
      return canvasTex(c);
    };
    var numTex = function (txt, light) {
      var c = document.createElement("canvas"); c.width = 128; c.height = 128; var x = c.getContext("2d");
      x.fillStyle = light ? "rgba(241,237,228,.9)" : "rgba(18,18,18,.5)"; x.font = 'italic 400 84px "Instrument Serif", Georgia, serif';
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
        var capC = main ? PAL.cin : here.length ? 0xe3d5c2 : 0xf4f0e8, sideC = main ? 0x963020 : here.length ? 0xc9b8a1 : 0xd8d1c3;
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
      Z.hits = Z.pins.map(function (o) { return o.userData.hit; });
      table.add(Z.g); table.add(Z.pg);
      Z.show = function (delay) {
        Z.g.visible = Z.pg.visible = true;
        Z.meshes.forEach(function (m) {
          var dd = Math.hypot(m.userData.cx, m.userData.cy) / Z.maxR;
          G.fromTo(m.scale, { z: 0.001 }, { z: 1, duration: 1.4, ease: EZ, delay: delay + dd * 0.75, overwrite: true });
        });
        Z.pins.forEach(function (o, j) { G.fromTo(o.scale, { y: 0.001 }, { y: 1, duration: 1.2, ease: EZ, delay: delay + 0.75 + j * 0.07, overwrite: true }); });
      };
      Z.hide = function (done) {
        Z.pins.forEach(function (o) { G.to(o.scale, { y: 0.001, duration: 0.35, ease: EZX, overwrite: true }); });
        var last = 0;
        Z.meshes.forEach(function (m) {
          var dd = 1 - Math.hypot(m.userData.cx, m.userData.cy) / Z.maxR; last = Math.max(last, dd * 0.35);
          G.to(m.scale, { z: 0.001, duration: 0.55, ease: EZX, delay: dd * 0.35, overwrite: true });
        });
        G.delayedCall(last + 0.6, function () { Z.g.visible = Z.pg.visible = false; if (done) done(); });
      };
      return Z;
    };
    var zones = { p: mkZone("p"), e: mkZone("e") }, cur = "p";
    zones.e.g.visible = zones.e.pg.visible = false;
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

  /* ---------- Tambour des expertises : un instrument usiné ---------- */
  function wheelGL(sec, stage, items, stepDeg, pick) {
    var dark = sec.classList.contains("dark"), n = items.length, st = stepDeg * DEG;
    var host = document.createElement("div"); host.className = "gl-wheel"; stage.appendChild(host);
    var S = GLScene(host, { fov: 22, near: 0.5, far: 60, exposure: dark ? 1.08 : 1 });
    sec.classList.add("is-gl");
    var scene = S.scene, cam = S.cam;
    scene.environment = studioEnv(S.r);
    var bg = dark ? PAL.black : PAL.paper;
    scene.fog = new T3.Fog(bg, 8, 12);
    var R = 1.3, W = 3.7, arc = R * st * 0.955;
    var rig = new T3.Group(), drum = new T3.Group(); scene.add(rig); rig.add(drum);

    /* lumière de studio */
    scene.add(new T3.HemisphereLight(0xffffff, dark ? 0x1a1a1a : 0x9c9488, dark ? 0.35 : 0.7));
    var key = new T3.DirectionalLight(0xfff2e6, dark ? 1.5 : 1.25); key.position.set(-3, 4, 6); scene.add(key);
    var rimL = new T3.DirectionalLight(0xffd6c8, dark ? 1.3 : 0.7); rimL.position.set(5, 1.5, -3); scene.add(rimL);
    if (dark) { var warm = new T3.PointLight(PAL.cin, 0.9, 7); warm.position.set(0, -2.4, 2.6); scene.add(warm); }

    /* panneaux cintrés : une texture dessinée par expertise */
    var CW = 1600, CH = Math.round(CW * arc / W), panels = [];
    var pGeo = new T3.PlaneGeometry(W, arc, 1, 24), pp = pGeo.attributes.position;
    for (var vi = 0; vi < pp.count; vi++) { var va = pp.getY(vi) / R; pp.setY(vi, Math.sin(va) * R); pp.setZ(vi, Math.cos(va) * R); }
    pGeo.computeVertexNormals();
    var grain = [];
    for (var gi = 0; gi < 240; gi++) grain.push([Math.random(), Math.random() * 0.6 + 0.4]);
    var paint = function (c, k, title) {
      var x = c.getContext("2d"), w = CW, h = CH;
      var gr = x.createLinearGradient(0, 0, 0, h);
      if (dark) { gr.addColorStop(0, "#1d1d1d"); gr.addColorStop(0.5, "#161616"); gr.addColorStop(1, "#101010"); }
      else { gr.addColorStop(0, "#f8f5ef"); gr.addColorStop(0.5, "#f1ede4"); gr.addColorStop(1, "#e6dfd2"); }
      x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = dark ? "#ffffff" : "#000000";
      grain.forEach(function (g) { x.globalAlpha = 0.035 * g[1]; x.fillRect(0, g[0] * h, w, 1); });
      x.globalAlpha = 1;
      var line = dark ? "rgba(241,237,228," : "rgba(18,18,18,";
      x.strokeStyle = line + ".16)"; x.lineWidth = 2; x.strokeRect(26, 20, w - 52, h - 40);
      x.fillStyle = line + ".26)";
      for (var t = 0; t <= 80; t++) { var tx = 26 + t * (w - 52) / 80, big = t % 10 === 0, tl = big ? 20 : t % 5 === 0 ? 13 : 7; x.fillRect(tx - 1, h - 20 - tl, 2, tl); }
      x.textBaseline = "middle";
      x.fillStyle = "#c2412b"; x.font = "500 34px Geist, Arial, sans-serif";
      x.fillText(String(k + 1).padStart(2, "0"), 84, h * 0.44);
      x.fillRect(84, h * 0.44 + 30, 40, 3);
      var fs = Math.round(h * 0.42), maxW = w - 430;
      var setF = function () { x.font = "400 " + fs + 'px "Instrument Serif", Georgia, serif'; };
      setF(); while (x.measureText(title).width > maxW && fs > 40) { fs -= 3; setF(); }
      x.fillStyle = dark ? "#f1ede4" : "#121212"; x.fillText(title, 180, h * 0.46);
      var ax = w - 140, ay = h * 0.44;
      x.strokeStyle = "#c2412b"; x.lineWidth = 3;
      x.beginPath(); x.arc(ax, ay, 44, 0, Math.PI * 2); x.stroke();
      x.beginPath(); x.moveTo(ax - 16, ay); x.lineTo(ax + 16, ay); x.moveTo(ax + 4, ay - 12); x.lineTo(ax + 16, ay); x.lineTo(ax + 4, ay + 12); x.stroke();
    };
    items.forEach(function (it, k) {
      var c = document.createElement("canvas"); c.width = CW; c.height = CH;
      var title = ($(".t", it) || it).textContent.trim();
      paint(c, k, title);
      var tex = canvasTex(c);
      var mat = new T3.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.48, metalness: 0.12, envMapIntensity: dark ? 0.55 : 0.45 });
      var m = new T3.Mesh(pGeo, mat); m.rotation.x = k * st;
      m.userData = { k: k, c: c, title: title, tex: tex, e: 0 };
      drum.add(m); panels.push(m);
    });
    whenFonts(function () { if (S.dead) return; panels.forEach(function (m) { paint(m.userData.c, m.userData.k, m.userData.title); m.userData.tex.needsUpdate = true; }); });

    /* structure : âme, nervures, flasques, jantes, crans, moyeux, axe et fourche */
    var steel = new T3.MeshStandardMaterial({ color: 0x9a9a9a, metalness: 1, roughness: 0.26 });
    var dmetal = new T3.MeshStandardMaterial({ color: 0x161616, metalness: 0.9, roughness: 0.34 });
    var cmetal = new T3.MeshStandardMaterial({ color: PAL.cin, metalness: 0.72, roughness: 0.27 });
    var core = new T3.Mesh(new T3.CylinderGeometry(R * 0.972, R * 0.972, W, 96, 1, true), dmetal); core.rotation.z = Math.PI / 2; drum.add(core);
    var ribG = new T3.CylinderGeometry(0.016, 0.016, W + 0.02, 10);
    for (var k2 = 0; k2 < n; k2++) {
      var ra = (k2 + 0.5) * st, rib = new T3.Mesh(ribG, steel);
      rib.rotation.z = Math.PI / 2; rib.position.set(0, -Math.sin(ra) * R * 1.004, Math.cos(ra) * R * 1.004); drum.add(rib);
    }
    var flG = new T3.CylinderGeometry(R * 1.08, R * 1.08, 0.07, 160), rimG = new T3.TorusGeometry(R * 1.08, 0.024, 14, 180);
    var hubG = new T3.CylinderGeometry(0.24, 0.3, 0.14, 48), capG = new T3.CylinderGeometry(0.1, 0.1, 0.2, 32);
    var notchG = new T3.BoxGeometry(0.014, 0.16, 0.035), notches = new T3.InstancedMesh(notchG, steel, n * 2), od = new T3.Object3D(), ni = 0;
    [-1, 1].forEach(function (sd) {
      var xx = sd * (W / 2 + 0.045);
      var fl = new T3.Mesh(flG, dmetal); fl.rotation.z = Math.PI / 2; fl.position.x = xx; drum.add(fl);
      var rim = new T3.Mesh(rimG, cmetal); rim.rotation.y = Math.PI / 2; rim.position.x = sd * (W / 2 + 0.082); drum.add(rim);
      var hub = new T3.Mesh(hubG, steel); hub.rotation.z = -sd * Math.PI / 2; hub.position.x = sd * (W / 2 + 0.15); drum.add(hub);
      var cap = new T3.Mesh(capG, cmetal); cap.rotation.z = Math.PI / 2; cap.position.x = sd * (W / 2 + 0.27); drum.add(cap);
      for (var k3 = 0; k3 < n; k3++) {
        var na = k3 * st;
        od.position.set(sd * (W / 2 + 0.084), -Math.sin(na) * R * 0.97, Math.cos(na) * R * 0.97); od.rotation.set(na, 0, 0); od.updateMatrix();
        notches.setMatrixAt(ni++, od.matrix);
      }
      var arm = new T3.Mesh(new T3.BoxGeometry(0.07, 4.2, 0.26), dmetal); arm.position.set(sd * (W / 2 + 0.42), -2.1, 0); rig.add(arm);
      var boss = new T3.Mesh(new T3.CylinderGeometry(0.2, 0.2, 0.12, 40), steel); boss.rotation.z = Math.PI / 2; boss.position.x = sd * (W / 2 + 0.42); rig.add(boss);
      var ptr = new T3.Mesh(new T3.ConeGeometry(0.06, 0.2, 24), cmetal); ptr.rotation.x = -Math.PI / 2; ptr.position.set(sd * (W / 2 + 0.42), 0, R * 1.16); rig.add(ptr);
    });
    drum.add(notches);
    var axle = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.06, W + 0.95, 24), steel); axle.rotation.z = Math.PI / 2; rig.add(axle);
    /* fenêtre de lecture : deux filets fixes devant la ligne active */
    var winM = new T3.MeshStandardMaterial({ color: PAL.cin, metalness: 0.6, roughness: 0.3 });
    [-1, 1].forEach(function (sd) {
      var bar = new T3.Mesh(new T3.BoxGeometry(W + 0.3, 0.012, 0.012), winM);
      bar.position.set(0, sd * (Math.sin(st / 2) * R * 1.06), Math.cos(st / 2) * R * 1.06 + 0.04); rig.add(bar);
    });

    /* cadrage */
    var dist = 10;
    S.onResize = function (w, h) {
      var t = Math.tan(cam.fov * DEG / 2), a = w / h;
      dist = Math.max(3.2 / (2 * t), (W + (a < 1.1 ? 2 : 1.3)) / (2 * t * a));
      cam.position.set(0, 0, dist); cam.lookAt(0, 0, 0);
      scene.fog.near = dist - R * 0.55; scene.fog.far = dist + R * 1.25;
    };
    S.onResize(S.w, S.h);

    var spin = { v: 0 }, ang = 0, idx = 0, tilt = 0, hov = -1;
    S.onFrame = function (t) {
      drum.rotation.x = -(ang + spin.v) * DEG;
      rig.rotation.y = -0.34 + tilt * DEG * 0.7 + Math.sin(t * 0.35) * 0.012;
      rig.rotation.x = 0.05 + Math.sin(t * 0.28) * 0.01;
      panels.forEach(function (m) {
        var u = m.userData, tg = (u.k === idx ? (dark ? 0.32 : 0.1) : 0) + (u.k === hov ? 0.08 : 0);
        u.e += (tg - u.e) * 0.1; m.material.emissiveIntensity = u.e;
      });
    };
    var ray = new T3.Raycaster();
    var hitK = function (e) { ray.setFromCamera(S.ndc(e), cam); var h = ray.intersectObjects(panels, false); return h.length ? h[0].object.userData.k : -1; };
    on(S.cv, "pointermove", function (e) { if (e.pointerType !== "mouse") return; hov = hitK(e); S.cv.style.cursor = hov >= 0 ? "pointer" : ""; });
    on(S.cv, "pointerleave", function () { hov = -1; });
    on(S.cv, "click", function (e) { var k = hitK(e); if (k >= 0) pick(k); });
    ST.create({ trigger: sec, start: "top 70%", once: true, onEnter: function () { G.fromTo(spin, { v: -360 }, { v: 0, duration: 2.6, ease: EZ }); } });
    return { set: function (a, i, tl) { ang = a; idx = i; tilt = tl; } };
  }

  /* ---------- Portrait du héros : matière liquide au passage de la souris ---------- */
  function heroGL(heroEl) {
    var pf = $(".hero-portrait", heroEl), img = pf && $("img", pf);
    if (!img) return;
    var url = img.currentSrc || img.src;
    if (!url) return;
    var S = GLScene(pf, { ortho: true, dpr: 1.5 });
    S.cv.style.opacity = "0";
    var U = {
      uTex: { value: null }, uRes: { value: new T3.Vector2(1, 1) }, uImg: { value: new T3.Vector2(1, 1) }, uMouse: { value: new T3.Vector2(0.5, 0.6) },
      uTime: { value: 0 }, uVel: { value: 0 }, uHover: { value: 0 }, uReveal: { value: 0 }, uScroll: { value: 0 },
      uOp: { value: window.innerWidth < 901 ? 0.7 : 0.9 }
    };
    var mat = new T3.ShaderMaterial({
      uniforms: U, depthTest: false, depthWrite: false,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: [
        "precision highp float;",
        "uniform sampler2D uTex; uniform vec2 uRes, uImg, uMouse; uniform float uTime, uVel, uHover, uReveal, uScroll, uOp;",
        "varying vec2 vUv;",
        "float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }",
        "vec2 cover(vec2 uv){",
        "  float rs = uRes.x / uRes.y, ri = uImg.x / uImg.y;",
        "  vec2 s = rs < ri ? vec2(rs / ri, 1.0) : vec2(1.0, ri / rs);",
        "  s *= 0.9 - 0.08 * (1.0 - uReveal);",
        "  vec2 o = (1.0 - s) * vec2(0.5, 0.62);",
        "  uv.y += uScroll * 0.07;",
        "  return clamp(uv * s + o, 0.001, 0.999);",
        "}",
        "void main(){",
        "  vec2 uv = vUv, asp = vec2(uRes.x / uRes.y, 1.0);",
        "  vec2 d = (uv - uMouse) * asp; float l = length(d);",
        "  float f = smoothstep(0.46, 0.0, l) * uHover;",
        "  uv -= d / asp * f * (0.07 + uVel * 0.3);",
        "  uv += normalize(d + 1e-5) / asp * sin(l * 28.0 - uTime * 3.2) * 0.005 * f * (0.4 + uVel * 2.5);",
        "  vec2 st = cover(uv);",
        "  float sh = 0.0012 + (0.002 + uVel * 0.028) * f;",
        "  vec3 c = vec3(texture2D(uTex, st + vec2(sh, 0.0)).r, texture2D(uTex, st).g, texture2D(uTex, st - vec2(sh, 0.0)).b);",
        "  float lum = dot(c, vec3(0.299, 0.587, 0.114));",
        "  c = mix(c, vec3(lum) * vec3(1.03, 0.99, 0.93), 0.28);",
        "  c = (c - 0.5) * 1.06 + 0.5;",
        "  c += vec3(0.76, 0.25, 0.17) * f * min(uVel, 1.0) * 0.22;",
        "  c += (hash(vUv * uRes + fract(uTime * 7.0) * 100.0) - 0.5) * 0.075;",
        "  vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.55;",
        "  float m = smoothstep(0.0, 0.14, uReveal * 1.16 - (1.0 - vUv.y));",
        "  gl_FragColor = vec4(max(c, 0.0) * m * uOp, 1.0);",
        "}"
      ].join("\n")
    });
    S.scene.add(new T3.Mesh(new T3.PlaneGeometry(2, 2), mat));
    S.onResize = function (w, h) { U.uRes.value.set(w, h); };
    S.onResize(S.w, S.h);
    var mx = 0.5, my = 0.6, px = null, py = null, vel = 0, inside = 0;
    on(heroEl, "pointermove", function (e) {
      var b = pf.getBoundingClientRect();
      mx = (e.clientX - b.left) / b.width; my = 1 - (e.clientY - b.top) / b.height;
      inside = mx > -0.15 && mx < 1.15 && my > -0.1 && my < 1.1 ? 1 : 0;
      if (px !== null) vel = Math.min(1.6, vel + Math.hypot(e.clientX - px, e.clientY - py) / 140);
      px = e.clientX; py = e.clientY;
    });
    on(heroEl, "pointerleave", function () { inside = 0; px = null; });
    S.onFrame = function (t) {
      U.uTime.value = t;
      U.uMouse.value.x += (mx - U.uMouse.value.x) * 0.09; U.uMouse.value.y += (my - U.uMouse.value.y) * 0.09;
      U.uHover.value += (inside - U.uHover.value) * 0.06;
      vel *= 0.92; U.uVel.value += (vel - U.uVel.value) * 0.2;
    };
    new T3.TextureLoader().load(url, function (tex) {
      if (S.dead) { tex.dispose(); return; }
      tex.minFilter = T3.LinearFilter; tex.generateMipmaps = false;
      U.uTex.value = tex; U.uImg.value.set(tex.image.width || 1, tex.image.height || 1);
      pf.classList.add("is-gl"); S.cv.style.opacity = "1";
      G.to(U.uReveal, { value: 1, duration: 2.4, ease: EZ, delay: 0.35 });
      if (ST) ST.create({ trigger: heroEl, start: "top top", end: "bottom top", scrub: true, onUpdate: function (s) { U.uScroll.value = s.progress; } });
    }, undefined, function () { S.kill(); });
  }

  /* ==================== Blocs 3D ==================== */

  /* ---------- Roue des expertises ---------- */
  $$(".wheel-sec").forEach(function (sec) {
    if (!motion) return;
    var wheel = $(".wheel", sec), items = $$(".wheel-item", sec), stage = $(".wheel-stage", sec), n = items.length, step = glOK ? 360 / n : Math.min(360 / n, 24);
    var cnt = $(".wheel-count b", sec), wdN = $(".wd-n", sec), wdT = $(".wd-t", sec), wdP = $(".wd-p", sec), wdA = $(".wd-a", sec);
    sec.classList.add("is-3d");
    var R = 0, h = 0;
    var measure = function () {
      h = Math.max(64, Math.min(window.innerWidth < 901 ? 68 : 104, window.innerWidth * 0.075));
      R = h / (2 * Math.tan(step * DEG / 2)) * 1.05;
      sec.style.setProperty("--wh", h + "px"); wheel.style.setProperty("--r", R + "px"); wheel.style.setProperty("--step", step);
    };
    measure(); on(window, "resize", measure);
    var ang = { v: 0 }, idx = -1, tilt = 0, tiltT = 0, st = null, drum = null;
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
      if (drum) drum.set(ang.v, idx, tilt);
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
    if (glOK) drum = wheelGL(sec, stage, items, step, function (k) {
      if (k === idx) { var a = $("a", items[k]); if (a) a.click(); } else goTo(k);
    });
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
    var mg = glOK ? mapGL(m3, { pick: function (z, j) { var nd = $$('.plate[data-zone="' + z + '"] .needle', m3)[j]; if (nd) setCard(nd); } }) : null;
    if (mg) {
      $$(".plate", m3).forEach(function (pl) { $$(".needle", pl).forEach(function (nd, j) { on(nd, "focus", function () { mg.hot(j); }); }); });
      var hint = $(".map3d-hint", m3); if (hint) hint.textContent = fine ? "Glissez pour tourner la table · survolez un repère" : "Touchez un repère";
      ST.create({ trigger: m3, start: "top 72%", once: true, onEnter: mg.intro });
    }
    var grow = function (pl) { if (motion) G.fromTo($$(".nd-stick", pl), { height: 0 }, { height: function (i, el) { return getComputedStyle(el).getPropertyValue("--hgt"); }, duration: D.l, stagger: 0.06, ease: EZ, delay: 0.2 }); };
    var zone3 = "p";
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

  if (glOK && $(".hero")) heroGL($(".hero"));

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
