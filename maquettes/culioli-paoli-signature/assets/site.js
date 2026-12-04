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

  /* ---------- Curseur personnalisé : étirement, forme aimantée, libellés, orbite ---------- */
  var cur = $(".cursor"), ring = $(".cursor-ring");
  if (fine && cur && ring && !reduce) {
    root.classList.add("has-cursor");
    var mx = -100, my = -100, rx = -100, ry = -100, label = $("b", ring), stick = null, orbit = null;
    var STICK = ".btn-fill, .btn-line, .head-link, .menu-btn, .urg, .cats button, .atlas-tabs button, .chip span, .logo, .conv-nav button, .urg-close";
    on(window, "pointermove", function (e) { mx = e.clientX; my = e.clientY; cur.style.transform = "translate3d(" + mx + "px," + my + "px,0)"; });
    var resetShape = function () {
      stick = null; orbit = null;
      ring.classList.remove("is-stick", "is-orbit");
      ring.style.width = ring.style.height = ring.style.margin = ring.style.borderRadius = "";
      cur.style.opacity = "";
    };
    var loop = function () {
      var tx = mx, ty = my, extra = "";
      if (stick && document.contains(stick)) {
        var r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        tx = cx + (mx - cx) * 0.14; ty = cy + (my - cy) * 0.14;
        var w = r.width + 22, hh = Math.max(r.height + 14, 40);
        ring.style.width = w + "px"; ring.style.height = hh + "px";
        ring.style.margin = (-hh / 2) + "px 0 0 " + (-w / 2) + "px"; ring.style.borderRadius = (hh / 2) + "px";
      } else if (orbit && document.contains(orbit)) {
        var o = orbit.getBoundingClientRect(), ox = o.left + o.width / 2, oy = o.top + o.height / 2;
        tx = ox + (mx - ox) * 0.3; ty = oy + (my - oy) * 0.3;
      }
      var dx = tx - rx, dy = ty - ry;
      rx += dx * 0.16; ry += dy * 0.16;
      if (!stick && !orbit && !ring.classList.contains("is-label") && !ring.classList.contains("is-link")) {
        /* étirement selon la vitesse, comme une goutte d'encre */
        var v = Math.min(Math.sqrt(dx * dx + dy * dy) / 140, 0.55);
        if (v > 0.02) extra = " rotate(" + Math.atan2(dy, dx) * 57.2958 + "deg) scale(" + (1 + v) + "," + (1 - v * 0.55) + ")";
      }
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)" + extra;
      loopId = requestAnimationFrame(loop);
    };
    var loopId = requestAnimationFrame(loop);
    off.push(function () { cancelAnimationFrame(loopId); root.classList.remove("has-cursor"); });
    var setLabel = function (txt) {
      label.textContent = txt; ring.classList.add("is-label");
      var w = Math.max(96, label.scrollWidth + 36);
      ring.style.width = ring.style.height = w + "px"; ring.style.margin = (-w / 2) + "px 0 0 " + (-w / 2) + "px";
    };
    on(document, "pointerover", function (e) {
      var el = e.target.closest ? e.target : null;
      if (!el) return;
      ring.classList.remove("is-link", "is-label"); resetShape();
      var lab = el.closest("[data-cursor]"), orb = el.closest("[data-orbit]"), st = el.closest(STICK), any = el.closest("a, button, summary, input, select, textarea, label, [data-pin]");
      if (orb) { orbit = orb; ring.classList.add("is-orbit"); cur.style.opacity = "0"; return; }
      var stickWins = st && (!lab || (lab !== st && lab.contains(st)));
      if (lab && !stickWins) { setLabel(lab.getAttribute("data-cursor")); return; }
      if (st) { stick = st; ring.classList.add("is-stick"); return; }
      if (any) ring.classList.add("is-link");
    });
    on(document, "pointerleave", function () { cur.classList.add("is-hidden"); ring.classList.add("is-hidden"); });
    on(document, "pointerenter", function () { cur.classList.remove("is-hidden"); ring.classList.remove("is-hidden"); });
    /* libellés automatiques */
    $$("[data-urgence]").forEach(function (b) { if (!b.hasAttribute("data-cursor")) b.setAttribute("data-cursor", "Appeler"); });
    $$(".faq summary").forEach(function (s) { s.setAttribute("data-cursor", "Ouvrir"); });
    $$("#urg-copy").forEach(function (s) { s.setAttribute("data-cursor", "Copier"); });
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
      if (motion && xlZoom && a.closest(".xl")) { xlZoom(a, href); return; }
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
        G.fromTo(dlg, { clipPath: "circle(0px at " + cx + "px " + cy + "px)" }, { clipPath: "circle(150% at " + cx + "px " + cy + "px)", duration: 1.05, ease: "expo.inOut" });
        G.from($$(".urg-in > *:not(.urg-close)", dlg), { y: 40, opacity: 0, duration: 1, stagger: 0.06, ease: "expo.out", delay: 0.45 });
        G.fromTo(".urg-word", { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.6, ease: "expo.out", delay: 0.3 });
      }
    };
    var closeUrg = function () {
      var done = function () { if (dlg.open) dlg.close(); root.classList.remove("urg-open"); G && G.set(dlg, { clearProps: "clipPath" }); if (lenis) lenis.start(); };
      if (motion && dlg.open) {
        var r = urgFrom ? urgFrom.getBoundingClientRect() : { left: window.innerWidth - 60, top: 40, width: 0, height: 0 };
        G.to(dlg, { clipPath: "circle(0px at " + (r.left + r.width / 2) + "px " + (r.top + r.height / 2) + "px)", duration: 0.8, ease: "expo.inOut", onComplete: done });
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
        G.from(tel.children, { yPercent: 100, opacity: 0, duration: 0.9, stagger: 0.03, ease: "expo.out" }); G.from(".urg-number .row", { opacity: 0, y: 20, duration: 0.8, delay: 0.4 }); }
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
        G.fromTo(steps[i].querySelector("legend"), { yPercent: 60 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: "expo.out" });
        G.fromTo($$(".chip, .field, .confid, .check, .conv-send", steps[i]), { y: 24 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.035, ease: "expo.out", delay: 0.08 });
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
        G.to(from, { scale: zoomIn ? 0.55 : 1.6, opacity: 0, duration: 0.8, ease: "expo.inOut", onComplete: function () { from.classList.remove("is-on"); G.set(from, { clearProps: "all" }); } });
        to.classList.add("is-on");
        G.fromTo(to, { scale: zoomIn ? 1.6 : 0.55, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: "expo.inOut" });
        G.from($$(".atlas-list.is-on li", atlas), { x: 30, opacity: 0, duration: 0.8, stagger: 0.04, ease: "expo.out", delay: 0.3 });
        G.from($$(".atlas-map.is-on .mp", atlas), { scale: 0, transformOrigin: "50% 50%", duration: 0.7, stagger: 0.05, ease: "back.out(2)", delay: 0.5 });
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
  if (xl && pv && motion) {
    /* Ouverture cinématographique : l'aperçu s'agrandit jusqu'au plein écran */
    xlZoom = function (a, href) {
      var list = $$("a", xl), i = list.indexOf(a), im = $$("img", pv)[i], thumb = $(".thumb", a);
      var pr = pv.getBoundingClientRect(), visible = parseFloat(getComputedStyle(pv).opacity) > 0.5;
      var r = visible ? pr : (thumb && thumb.offsetWidth ? thumb.getBoundingClientRect() : a.getBoundingClientRect());
      var z = document.createElement("div"); z.className = "xl-zoom";
      z.innerHTML = '<img alt="" src="' + (im ? (im.currentSrc || im.src) : "") + '"><b></b>';
      $("b", z).textContent = $("h2, h3", a).textContent;
      z.style.left = r.left + "px"; z.style.top = r.top + "px"; z.style.width = r.width + "px"; z.style.height = r.height + "px";
      document.body.appendChild(z); G.set(pv, { opacity: 0 });
      G.timeline()
        .to(z, { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, duration: 1.05, ease: "expo.inOut" })
        .fromTo($("img", z), { scale: 1.25 }, { scale: 1, duration: 1.4, ease: "expo.out" }, 0)
        .from($("b", z), { yPercent: 110, opacity: 0, duration: 0.9, ease: "expo.out" }, 0.55)
        .add(function () {
          if (curtain) { G.set(curtain, { y: 0, yPercent: 0, display: "grid", opacity: 0 }); G.to(curtain, { opacity: 1, duration: 0.4, onComplete: function () { store.set("ccp-curtain", "1"); z.remove(); go(href); } }); }
          else go(href);
        }, 1.45);
    };
  }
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

    /* Les heures qui comptent : frise épinglée */
    var hours = $(".hours");
    if (hours) {
      var hl = $$(".hours-list li", hours), big = $(".hours-big span", hours), hbar = $(".hours-bar i", hours), idx = -1;
      var setHour = function (i) {
        if (i === idx) return; var dir = i > idx ? 1 : -1; idx = i;
        hl.forEach(function (li, j) { li.classList.toggle("is-on", j <= i); });
        G.to(big, { yPercent: -100 * dir, opacity: 0, duration: 0.25, ease: "power2.in", onComplete: function () {
          big.textContent = hl[i].getAttribute("data-k");
          G.fromTo(big, { yPercent: 100 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: "expo.out" });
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
        .to(heroName, { scale: 0.42, yPercent: -55, letterSpacing: "-0.07em", opacity: 0, transformOrigin: "0% 100%", ease: "power2.in" }, 0)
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
      G.set(curtain, { y: 0, yPercent: 0, display: "grid", opacity: 1 });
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
