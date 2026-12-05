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
  if (logo && motion) on(logo, "pointerenter", function () { logoPulse($(".logo-ccp", logo)); });
  var fm = $(".foot-mono .mono");
  if (fm && motion) { G.set($$("path", fm), { strokeDasharray: 1, strokeDashoffset: 1 }); ST.create({ trigger: fm, start: "top 92%", once: true, onEnter: function () { drawMono(fm, 0, 1.3); } }); }

  /* ---------- Navigation entre pages (rideau) ---------- */
  var curtain = $(".curtain"), ctT = curtain && $(".ct-t", curtain), ctK = curtain && $(".ct-k", curtain);
  var ctTitles = {};
  try { ctTitles = JSON.parse(curtain.getAttribute("data-titles") || "{}"); } catch (e) {}
  var ctTitle = function (href) { return ctTitles[href.replace(/\.html.*$/, "")] || "Culioli-Paoli"; };
  var go = function (href) { if (window.__SPA) window.__SPA(href); else window.location.href = href; };
  var navTo = function (href, a) {
      if (menuOpen) closeMenu(true);
      if (motion && xlZoom && a && a.closest(".xl")) { xlZoom(a, href); return; }
      if (!motion || !curtain) { go(href); return; }
      var title = ctTitle(href);
      ctT.textContent = title; store.set("ccp-ct", title);
      G.set(curtain, { y: 0, yPercent: 100, display: "flex", opacity: 1 });
      G.timeline()
        .to(curtain, { yPercent: 0, duration: 0.7, ease: EZI })
        .fromTo(ctT, { xPercent: 18, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.9, ease: EZ }, 0.3)
        .fromTo(ctK, { opacity: 0 }, { opacity: 1, duration: D.s, ease: EZ }, 0.4)
        .add(function () { store.set("ccp-curtain", "1"); go(href); }, 0.95);
  };
  $$("a[href]").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!/^[a-z0-9\-]+\.html(#[a-z0-9\-]+)?$/i.test(href) || a.target || a.closest(".search-dlg")) return;
    on(a, "click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault(); navTo(href, a);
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

  /* ---------- Recherche globale : ⌘K / Ctrl+K, index généré par build.py ---------- */
  var SEARCH = /*@SEARCH*/[{"g":"Pages","t":"Accueil","d":"Me Charles Culioli-Paoli, avocat pénaliste à Paris, diplômé de Harvard Law School et de Sciences Po. Garde à vue, instruction, audience. Prendre conta","u":"index.html","k":"avocat pénaliste Paris"},{"g":"Dans les pages","t":"Le droit pénal, sous tous ses angles","d":"Accueil","u":"index.html#wheel-t","k":""},{"g":"Dans les pages","t":"Paris et l'Essonne","d":"Accueil · Tribunaux, commissariats, cour d'appel et établissements pénitentiaires : le cabinet intervient au plus près des juridictions.","u":"index.html#map3d-t","k":""},{"g":"Dans les pages","t":"Un avocat, un dossier, une voix.","d":"Accueil · Avocat pénaliste indépendant, Charles Culioli-Paoli suit personnellement chaque dossier, du premier échange jusqu'à la décision.","u":"index.html#un-avocat-un-dossier-une-voix","k":""},{"g":"Pages","t":"Le cabinet","d":"Le parcours de Me Charles Culioli-Paoli, avocat pénaliste à Paris : LL.M. de Harvard Law School, Master de Sciences Po, et sa vision de la défense pén","u":"charles-culioli-paoli-avocat.html","k":"Charles Culioli-Paoli avocat"},{"g":"Dans les pages","t":"Défendre, c'est d'abord comprendre","d":"Le cabinet · Charles Culioli-Paoli exerce en droit pénal, aux côtés des personnes mises en cause comme des victimes.","u":"charles-culioli-paoli-avocat.html#defendre-c-est-d-abord-comprendre","k":""},{"g":"Dans les pages","t":"Paris, Cambridge, le Parquet","d":"Le cabinet","u":"charles-culioli-paoli-avocat.html#paris-cambridge-le-parquet","k":""},{"g":"Dans les pages","t":"Écouter, lire, décider, défendre","d":"Le cabinet","u":"charles-culioli-paoli-avocat.html#ecouter-lire-decider-defendre","k":""},{"g":"Dans les pages","t":"Ce que la défense exige","d":"Le cabinet · La défense pénale demande de connaître le dossier mieux que quiconque, d'être présent quand tout se décide, et de dire la vérité à la per","u":"charles-culioli-paoli-avocat.html#ce-que-la-defense-exige","k":""},{"g":"Dans les pages","t":"Déontologie","d":"Le cabinet · Honoraires fixés par une convention écrite, secret professionnel, information régulière sur l'avancement du dossier. Les domaines présent","u":"charles-culioli-paoli-avocat.html#deontologie","k":""},{"g":"Pages","t":"Expertises","d":"Droit pénal général, pénal des affaires, extradition, droit pénal international, aménagement de peine, cybercriminalité et plaidoirie : les expertises","u":"expertises.html","k":"avocat droit pénal Paris"},{"g":"Dans les pages","t":"Le droit pénal, sous tous ses angles","d":"Expertises","u":"expertises.html#wheel-t","k":""},{"g":"Lieux","t":"Droit pénal général","d":"Avocat pénaliste à Paris, Me Charles Culioli-Paoli défend les personnes mises en cause et les victimes, de la garde à vue à l'audience. Échange rapide","u":"avocat-penaliste-paris.html","k":"avocat pénaliste Paris"},{"g":"Dans les pages","t":"Le cabinet à Paris","d":"Droit pénal général · Le cabinet est installé dans le 8e arrondissement, à proximité du tribunal judiciaire des Batignolles et du Palais de justice de","u":"avocat-penaliste-paris.html#map3d-t","k":""},{"g":"Dans les pages","t":"Le rôle de l'avocat pénaliste","d":"Droit pénal général · Le droit pénal sanctionne les comportements que la loi qualifie d'infractions : contraventions, délits et crimes. Face à une pro","u":"avocat-penaliste-paris.html#le-role-de-l-avocat-penaliste","k":""},{"g":"Dans les pages","t":"Les situations dans lesquelles le cabinet intervient","d":"Droit pénal général","u":"avocat-penaliste-paris.html#les-situations-dans-lesquelles-le-cabinet-interv","k":""},{"g":"Dans les pages","t":"Une méthode de défense","d":"Droit pénal général","u":"avocat-penaliste-paris.html#une-methode-de-defense","k":""},{"g":"Questions","t":"Quand faut-il contacter un avocat pénaliste ?","d":"Le plus tôt possible : dès la réception d'une convocation, avant une audition libre, ou dès le placement en garde à vue d'un proche. Les premiers acte","u":"avocat-penaliste-paris.html#q-quand-faut-il-contacter-un-avocat-penaliste","k":"Droit pénal général"},{"g":"Questions","t":"L'avocat peut-il intervenir en dehors de Paris ?","d":"Oui. Un avocat inscrit au Barreau de Paris peut plaider devant toutes les juridictions pénales de France. Le cabinet intervient notamment en Essonne e","u":"avocat-penaliste-paris.html#q-l-avocat-peut-il-intervenir-en-dehors-de-paris","k":"Droit pénal général"},{"g":"Questions","t":"Comment sont fixés les honoraires ?","d":"Les honoraires font l'objet d'une convention écrite, conformément à la loi. Ils dépendent de la complexité du dossier, du temps consacré et des dilige","u":"avocat-penaliste-paris.html#q-comment-sont-fixes-les-honoraires","k":"Droit pénal général"},{"g":"Expertises","t":"Droit pénal des affaires","d":"Avocat en droit pénal des affaires à Paris : abus de biens sociaux, blanchiment, fraude fiscale, corruption. Défense des dirigeants, enquête et audien","u":"avocat-droit-penal-des-affaires.html","k":"avocat droit pénal des affaires Paris"},{"g":"Dans les pages","t":"Les infractions concernées","d":"Droit pénal des affaires","u":"avocat-droit-penal-des-affaires.html#les-infractions-concernees","k":""},{"g":"Dans les pages","t":"Perquisition, audition, garde à vue : les premiers actes","d":"Droit pénal des affaires · Les procédures économiques et financières commencent souvent par une perquisition au siège de l'entreprise ou au domicile d","u":"avocat-droit-penal-des-affaires.html#perquisition-audition-garde-a-vue-les-premiers-a","k":""},{"g":"Dans les pages","t":"Les issues possibles de la procédure","d":"Droit pénal des affaires · Selon le dossier, l'avocat peut discuter d'une issue négociée ou préparer la défense au fond :","u":"avocat-droit-penal-des-affaires.html#les-issues-possibles-de-la-procedure","k":""},{"g":"Dans les pages","t":"La méthode du cabinet","d":"Droit pénal des affaires","u":"avocat-droit-penal-des-affaires.html#la-methode-du-cabinet","k":""},{"g":"Questions","t":"Un dirigeant peut-il être poursuivi en même temps que sa société ?","d":"Oui. La responsabilité pénale de la personne morale n'exclut pas celle des personnes physiques auteurs ou complices des mêmes faits (article 121-2 du ","u":"avocat-droit-penal-des-affaires.html#q-un-dirigeant-peut-il-etre-poursuivi-en-meme-temp","k":"Droit pénal des affaires"},{"g":"Questions","t":"Une procédure fiscale peut-elle mener à des poursuites pénales ?","d":"Oui. Certains redressements peuvent donner lieu à une plainte pour fraude fiscale ou à une transmission au parquet. L'articulation entre la procédure ","u":"avocat-droit-penal-des-affaires.html#q-une-procedure-fiscale-peut-elle-mener-a-des-pour","k":"Droit pénal des affaires"},{"g":"Expertises","t":"Extradition","d":"Avocat en extradition à Paris : mandat d'arrêt européen, demande d'extradition, audience devant la chambre de l'instruction. Intervention rapide, en a","u":"avocat-extradition.html","k":"avocat extradition"},{"g":"Dans les pages","t":"Le mandat d'arrêt européen","d":"Extradition · Entre États membres de l'Union européenne, la remise d'une personne recherchée repose sur le mandat d'arrêt européen. La procédure est j","u":"avocat-extradition.html#le-mandat-d-arret-europeen","k":""},{"g":"Dans les pages","t":"L'extradition hors Union européenne","d":"Extradition · Lorsque l'État requérant n'est pas membre de l'Union européenne, la procédure d'extradition comporte une phase judiciaire, devant la cha","u":"avocat-extradition.html#l-extradition-hors-union-europeenne","k":""},{"g":"Dans les pages","t":"Les axes de défense","d":"Extradition","u":"avocat-extradition.html#les-axes-de-defense","k":""},{"g":"Dans les pages","t":"Une intervention coordonnée","d":"Extradition","u":"avocat-extradition.html#une-intervention-coordonnee","k":""},{"g":"Questions","t":"Faut-il consentir à sa remise ?","d":"Cela dépend du dossier. Le consentement accélère la procédure mais a des effets sur certaines garanties. Cette décision doit être prise après un échan","u":"avocat-extradition.html#q-faut-il-consentir-a-sa-remise","k":"Extradition"},{"g":"Questions","t":"Peut-on rester libre pendant la procédure ?","d":"La chambre de l'instruction peut ordonner un placement sous contrôle judiciaire ou une assignation à résidence sous surveillance électronique, à la pl","u":"avocat-extradition.html#q-peut-on-rester-libre-pendant-la-procedure","k":"Extradition"},{"g":"Expertises","t":"Droit pénal international","d":"Avocat en droit pénal international à Paris : notice rouge Interpol, entraide pénale, procédures transfrontières. Un avocat formé à Harvard Law School","u":"avocat-droit-penal-international.html","k":"avocat droit pénal international"},{"g":"Dans les pages","t":"Notice rouge Interpol","d":"Droit pénal international · Une notice rouge est une demande de localisation et d'arrestation provisoire diffusée par Interpol à la demande d'un État ","u":"avocat-droit-penal-international.html#notice-rouge-interpol","k":""},{"g":"Dans les pages","t":"Entraide pénale et enquêtes transfrontières","d":"Droit pénal international · Les enquêtes modernes mobilisent l'entraide pénale : demandes d'entraide, décisions d'enquête européennes, équipes commune","u":"avocat-droit-penal-international.html#entraide-penale-et-enquetes-transfrontieres","k":""},{"g":"Dans les pages","t":"Défense des personnes de nationalité étrangère","d":"Droit pénal international · Le cabinet accompagne aussi les personnes étrangères poursuivies en France, ainsi que les Français poursuivis à l'étranger","u":"avocat-droit-penal-international.html#defense-des-personnes-de-nationalite-etrangere","k":""},{"g":"Questions","t":"Peut-on contester une notice rouge Interpol ?","d":"Oui. Une demande peut être adressée à la Commission de contrôle des fichiers d'Interpol pour accéder aux données, les faire rectifier ou les faire sup","u":"avocat-droit-penal-international.html#q-peut-on-contester-une-notice-rouge-interpol","k":"Droit pénal international"},{"g":"Expertises","t":"Aménagement de peine","d":"Avocat en aménagement de peine : bracelet électronique, semi-liberté, libération conditionnelle. Défense devant le juge de l'application des peines.","u":"avocat-amenagement-de-peine.html","k":"avocat aménagement de peine"},{"g":"Dans les pages","t":"Les mesures d'aménagement","d":"Aménagement de peine · Le détail des conditions est présenté dans notre guide de l'aménagement de peine.","u":"avocat-amenagement-de-peine.html#les-mesures-d-amenagement","k":""},{"g":"Dans les pages","t":"Construire un projet crédible","d":"Aménagement de peine · Le juge de l'application des peines apprécie le projet de réinsertion : emploi ou formation, hébergement, suivi médical, indemn","u":"avocat-amenagement-de-peine.html#construire-un-projet-credible","k":""},{"g":"Dans les pages","t":"Les étapes de l'accompagnement","d":"Aménagement de peine","u":"avocat-amenagement-de-peine.html#les-etapes-de-l-accompagnement","k":""},{"g":"Questions","t":"Quel juge est compétent pour un détenu ?","d":"Pour une personne détenue, le juge de l'application des peines compétent est celui de la juridiction dans le ressort de laquelle se trouve l'établisse","u":"avocat-amenagement-de-peine.html#q-quel-juge-est-competent-pour-un-detenu","k":"Aménagement de peine"},{"g":"Questions","t":"Les proches peuvent-ils contacter l'avocat ?","d":"Oui. Les proches d'une personne détenue peuvent prendre contact avec le cabinet pour organiser la défense. L'avocat échange ensuite directement avec l","u":"avocat-amenagement-de-peine.html#q-les-proches-peuvent-ils-contacter-l-avocat","k":"Aménagement de peine"},{"g":"Expertises","t":"Cybercriminalité","d":"Avocat en cybercriminalité à Paris : fraude informatique, cyberattaque, escroquerie en ligne, cyberharcèlement. Défense des victimes et des mis en cau","u":"avocat-cybercriminalite.html","k":"avocat cybercriminalité"},{"g":"Dans les pages","t":"Les infractions numériques","d":"Cybercriminalité","u":"avocat-cybercriminalite.html#les-infractions-numeriques","k":""},{"g":"Dans les pages","t":"Entreprise victime d'une cyberattaque","d":"Cybercriminalité · Après une attaque, les premières heures comptent : préservation des preuves, déclaration aux autorités compétentes, plainte, et art","u":"avocat-cybercriminalite.html#entreprise-victime-d-une-cyberattaque","k":""},{"g":"Dans les pages","t":"Défense des personnes mises en cause","d":"Cybercriminalité · Les dossiers numériques reposent sur des preuves techniques : adresses IP, réquisitions aux opérateurs, analyses de supports saisis","u":"avocat-cybercriminalite.html#defense-des-personnes-mises-en-cause","k":""},{"g":"Questions","t":"Faut-il porter plainte après une cyberattaque ?","d":"Oui, dans la plupart des cas. La plainte permet l'ouverture d'une enquête et peut être exigée par l'assureur. Elle doit être accompagnée d'éléments te","u":"avocat-cybercriminalite.html#q-faut-il-porter-plainte-apres-une-cyberattaque","k":"Cybercriminalité"},{"g":"Expertises","t":"Plaidoirie","d":"Avocat en défense criminelle : cour d'assises, cour criminelle départementale, tribunal correctionnel. Une plaidoirie préparée à partir du dossier.","u":"avocat-plaidoirie-penale.html","k":"avocat cour d'assises"},{"g":"Dans les pages","t":"Les juridictions de jugement","d":"Plaidoirie · Les délits sont jugés par le tribunal correctionnel. Les crimes relèvent de la cour d'assises, composée de magistrats et de jurés, ou, po","u":"avocat-plaidoirie-penale.html#les-juridictions-de-jugement","k":""},{"g":"Dans les pages","t":"Préparer une audience criminelle","d":"Plaidoirie","u":"avocat-plaidoirie-penale.html#preparer-une-audience-criminelle","k":""},{"g":"Dans les pages","t":"Une conception de la plaidoirie","d":"Plaidoirie","u":"avocat-plaidoirie-penale.html#une-conception-de-la-plaidoirie","k":""},{"g":"Questions","t":"Peut-on faire appel d'un arrêt de cour d'assises ?","d":"Oui. L'appel est examiné par une autre cour d'assises, désignée par la chambre criminelle de la Cour de cassation. Le délai d'appel est de dix jours à","u":"avocat-plaidoirie-penale.html#q-peut-on-faire-appel-d-un-arret-de-cour-d-assises","k":"Plaidoirie"},{"g":"Expertises","t":"Garde à vue","d":"Avocat en garde à vue à Paris et en Essonne : entretien confidentiel, assistance aux auditions, droits du gardé à vue. Le cabinet intervient en urgenc","u":"avocat-garde-a-vue-paris.html","k":"avocat garde à vue Paris"},{"g":"Dans les pages","t":"Les heures qui comptent","d":"Garde à vue · 0 h","u":"avocat-garde-a-vue-paris.html#hours-t","k":""},{"g":"Dans les pages","t":"Les droits de la personne gardée à vue","d":"Garde à vue","u":"avocat-garde-a-vue-paris.html#les-droits-de-la-personne-gardee-a-vue","k":""},{"g":"Dans les pages","t":"Ce que fait l'avocat","d":"Garde à vue","u":"avocat-garde-a-vue-paris.html#ce-que-fait-l-avocat","k":""},{"g":"Dans les pages","t":"Conseils aux proches","d":"Garde à vue · Les proches n'ont pas accès au dossier. Ils peuvent toutefois désigner un avocat : celui-ci se présente alors au service d'enquête, et l","u":"avocat-garde-a-vue-paris.html#conseils-aux-proches","k":""},{"g":"Questions","t":"Un proche peut-il choisir l'avocat ?","d":"Oui. Un proche peut désigner un avocat, dont la désignation doit ensuite être confirmée par la personne gardée à vue.","u":"avocat-garde-a-vue-paris.html#q-un-proche-peut-il-choisir-l-avocat","k":"Garde à vue"},{"g":"Questions","t":"La personne doit-elle répondre aux questions ?","d":"Non. Elle a le droit de se taire. L'avocat l'aide à choisir l'attitude la plus adaptée à son dossier.","u":"avocat-garde-a-vue-paris.html#q-la-personne-doit-elle-repondre-aux-questions","k":"Garde à vue"},{"g":"Lieux","t":"Lieux d'intervention","d":"Paris et villes de l'Essonne : tribunaux, cour d'appel, commissariats et Fleury-Mérogis. Les lieux où intervient Me Charles Culioli-Paoli, avocat péna","u":"interventions.html","k":"avocat pénaliste Paris Essonne"},{"g":"Dans les pages","t":"Les juridictions compétentes","d":"Lieux d'intervention · Les établissements pénitentiaires","u":"interventions.html#les-juridictions-competentes","k":""},{"g":"Lieux","t":"Essonne","d":"Avocat pénaliste en Essonne : garde à vue, tribunal judiciaire d'Évry-Courcouronnes, détenus de Fleury-Mérogis. Me Culioli-Paoli intervient dans tout ","u":"avocat-penaliste-essonne.html","k":"avocat pénaliste Essonne"},{"g":"Dans les pages","t":"Le cabinet en Essonne","d":"Essonne · Le tribunal judiciaire d'Évry-Courcouronnes juge les affaires pénales du département. Le cabinet intervient dans les commissariats de l'Esso","u":"avocat-penaliste-essonne.html#map3d-t","k":""},{"g":"Dans les pages","t":"Le tribunal judiciaire d'Évry-Courcouronnes","d":"Essonne · Le tribunal judiciaire d'Évry-Courcouronnes est la juridiction pénale de l'Essonne : tribunal correctionnel, juges d'instruction, juge des l","u":"avocat-penaliste-essonne.html#le-tribunal-judiciaire-d-evry-courcouronnes","k":""},{"g":"Dans les pages","t":"Les villes où le cabinet intervient","d":"Essonne · Liste des services d'enquête à vérifier avant publication.","u":"avocat-penaliste-essonne.html#les-villes-ou-le-cabinet-intervient","k":""},{"g":"Dans les pages","t":"Les situations les plus fréquentes","d":"Essonne","u":"avocat-penaliste-essonne.html#les-situations-les-plus-frequentes","k":""},{"g":"Questions","t":"Un avocat parisien peut-il plaider à Évry-Courcouronnes ?","d":"Oui. En matière pénale, un avocat inscrit à un barreau français peut plaider devant toutes les juridictions pénales, y compris le tribunal judiciaire ","u":"avocat-penaliste-essonne.html#q-un-avocat-parisien-peut-il-plaider-a-evry-courco","k":"Essonne"},{"g":"Lieux","t":"Établissements pénitentiaires","d":"Avocat pour une personne détenue : détention provisoire, mise en liberté, discipline et aménagement de peine. Fleury-Mérogis, La Santé, Fresnes.","u":"etablissements-penitentiaires.html","k":"avocat prison"},{"g":"Dans les pages","t":"Ce que l'avocat peut faire","d":"Établissements pénitentiaires · Avocat en aménagement de peine","u":"etablissements-penitentiaires.html#ce-que-l-avocat-peut-faire","k":""},{"g":"Dans les pages","t":"Où le cabinet se rend","d":"Établissements pénitentiaires","u":"etablissements-penitentiaires.html#ou-le-cabinet-se-rend","k":""},{"g":"Lieux","t":"Fleury-Mérogis","d":"Avocat pour un détenu du centre pénitentiaire de Fleury-Mérogis : mise en liberté, discipline, aménagement de peine devant le juge d'Évry-Courcouronne","u":"avocat-centre-penitentiaire-fleury-merogis.html","k":"avocat Fleury-Mérogis"},{"g":"Dans les pages","t":"L'établissement","d":"Fleury-Mérogis · Ouvert à la fin des années 1960, le centre pénitentiaire de Fleury-Mérogis, en Essonne, est souvent présenté comme le plus grand étab","u":"avocat-centre-penitentiaire-fleury-merogis.html#l-etablissement","k":""},{"g":"Dans les pages","t":"Rencontrer une personne détenue","d":"Fleury-Mérogis · L'avocat obtient un permis de communiquer délivré par le magistrat en charge du dossier, généralement le juge d'instruction. Il peut ","u":"avocat-centre-penitentiaire-fleury-merogis.html#rencontrer-une-personne-detenue","k":""},{"g":"Dans les pages","t":"Les démarches que l'avocat peut engager","d":"Fleury-Mérogis","u":"avocat-centre-penitentiaire-fleury-merogis.html#les-demarches-que-l-avocat-peut-engager","k":""},{"g":"Dans les pages","t":"Informations pour les proches","d":"Fleury-Mérogis · Les proches peuvent contacter le cabinet pour organiser la défense. Le permis de visite familial relève d'une procédure distincte : i","u":"avocat-centre-penitentiaire-fleury-merogis.html#informations-pour-les-proches","k":""},{"g":"Questions","t":"Quel juge est compétent pour un aménagement de peine à Fleury-Mérogis ?","d":"Pour une personne détenue à Fleury-Mérogis, le juge de l'application des peines compétent est celui du tribunal judiciaire d'Évry-Courcouronnes, jurid","u":"avocat-centre-penitentiaire-fleury-merogis.html#q-quel-juge-est-competent-pour-un-amenagement-de-p","k":"Fleury-Mérogis"},{"g":"Questions","t":"L'avocat peut-il rendre visite à un détenu sans limite ?","d":"L'avocat peut communiquer librement avec la personne qu'il défend. Pour une personne en détention provisoire, il doit disposer d'un permis de communiq","u":"avocat-centre-penitentiaire-fleury-merogis.html#q-l-avocat-peut-il-rendre-visite-a-un-detenu-sans","k":"Fleury-Mérogis"},{"g":"Pages","t":"Publications","d":"Guides pratiques et analyses en droit pénal : garde à vue, aménagement de peine, extradition, pénal des affaires et cybercriminalité, classés par thèm","u":"ressources.html","k":"guide procédure pénale"},{"g":"Dans les pages","t":"Les publications du cabinet","d":"Publications · Bracelet électronique, semi-liberté, libération conditionnelle : ce que prévoit le Code de procédure pénale, qui décide et comment prép","u":"ressources.html#shelf-t","k":""},{"g":"Publications","t":"Aménagement de peine : conditions, procédure et délais","d":"Exécution des peines · Bracelet électronique, semi-liberté, libération conditionnelle : ce que prévoit le Code de procédure pénale, qui décide et comm","u":"guide-amenagement-de-peine.html","k":""},{"g":"Publications","t":"Garde à vue : vos droits et le rôle de l'avocat","d":"Procédure pénale · Durée, entretien confidentiel, droit au silence : l'essentiel à connaître dans les premières heures.","u":"avocat-garde-a-vue-paris.html","k":""},{"g":"Publications","t":"Mandat d'arrêt européen : les premières heures","d":"International · Arrestation, présentation au parquet général, consentement à la remise : comment se défendre.","u":"avocat-extradition.html","k":""},{"g":"Publications","t":"Aménagement de peine, le guide","d":"Bracelet électronique, semi-liberté, libération conditionnelle : conditions de l'aménagement de peine, procédure devant le juge et conseils pour la de","u":"guide-amenagement-de-peine.html","k":"aménagement de peine"},{"g":"Dans les pages","t":"Le principe","d":"Aménagement de peine, le guide · L'aménagement de peine permet d'exécuter une peine d'emprisonnement autrement qu'en détention, ou de sortir de détent","u":"guide-amenagement-de-peine.html#principe","k":""},{"g":"Dans les pages","t":"À quel moment le demander","d":"Aménagement de peine, le guide · Depuis la réforme entrée en vigueur en mars 2020, la juridiction de jugement peut aménager elle-même les peines d'emp","u":"guide-amenagement-de-peine.html#quand","k":""},{"g":"Dans les pages","t":"Les mesures possibles","d":"Aménagement de peine, le guide","u":"guide-amenagement-de-peine.html#mesures","k":""},{"g":"Dans les pages","t":"Préparer le dossier","d":"Aménagement de peine, le guide","u":"guide-amenagement-de-peine.html#dossier","k":""},{"g":"Dans les pages","t":"Les recours","d":"Aménagement de peine, le guide · Les décisions du juge de l'application des peines peuvent faire l'objet d'un appel devant la chambre de l'application","u":"guide-amenagement-de-peine.html#recours","k":""},{"g":"Questions","t":"Combien de temps dure la procédure ?","d":"Les délais varient selon les juridictions et la situation de la personne. Il faut compter plusieurs semaines, parfois plusieurs mois, entre le dépôt d","u":"guide-amenagement-de-peine.html#q-combien-de-temps-dure-la-procedure","k":"Aménagement de peine, le guide"},{"g":"Questions","t":"Peut-on demander un aménagement sans avocat ?","d":"Oui, mais l'assistance d'un avocat permet de construire un dossier complet et de défendre le projet lors du débat devant le juge.","u":"guide-amenagement-de-peine.html#q-peut-on-demander-un-amenagement-sans-avocat","k":"Aménagement de peine, le guide"},{"g":"Pages","t":"Honoraires","d":"Comment sont fixés les honoraires de Me Charles Culioli-Paoli, avocat pénaliste à Paris : convention écrite, forfait ou temps passé, transparence.","u":"honoraires.html","k":"honoraires avocat pénaliste Paris"},{"g":"Dans les pages","t":"Comment sont fixés les honoraires","d":"Honoraires · Les honoraires tiennent compte de la complexité du dossier, du temps consacré, de l'urgence et des diligences nécessaires. Ils sont prése","u":"honoraires.html#comment-sont-fixes-les-honoraires","k":""},{"g":"Dans les pages","t":"Obtenir une estimation","d":"Honoraires","u":"honoraires.html#obtenir-une-estimation","k":""},{"g":"Pages","t":"Contact","d":"Prendre rendez-vous avec Me Charles Culioli-Paoli, avocat pénaliste à Paris 8e : formulaire, WhatsApp ou ligne d'urgence pénale pour une garde à vue.","u":"contact.html","k":"contacter avocat pénaliste Paris"},{"g":"Dans les pages","t":"Exposer votre situation","d":"Contact","u":"contact.html#exposer-votre-situation","k":""},{"g":"Dans les pages","t":"Demande prête à être envoyée","d":"Contact · Dans la maquette, aucune donnée n'est transmise. Sur le site final, le cabinet confirmera la réception par email.","u":"contact.html#demande-prete-a-etre-envoyee","k":""},{"g":"Dans les pages","t":"Où nous trouver","d":"Contact","u":"contact.html#ou-nous-trouver","k":""}]/*@*/;
  var sDlg = $("#search"), sQ = sDlg && $("#search-q", sDlg), sRes = sDlg && $("#search-res", sDlg), sN = sDlg && $(".sd-n", sDlg);
  if (sDlg && sQ && SEARCH.length) {
    var fold = function (t) { return (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
    SEARCH.forEach(function (e) { e._t = fold(e.t); e._a = fold(e.t + " " + e.k + " " + e.d); });
    var ORDER = ["Expertises", "Lieux", "Questions", "Publications", "Dans les pages", "Pages"];
    var SUGG = ["avocat-garde-a-vue-paris.html", "avocat-penaliste-paris.html", "avocat-penaliste-essonne.html", "guide-amenagement-de-peine.html", "contact.html", "honoraires.html"];
    var sItems = [], sAct = 0, sOpener = null, sT = null;
    var esc = function (t) { return t.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var mark = function (t, ws) {
      if (!ws.length) return esc(t);
      var f = fold(t), hit = new Array(t.length + 1).join("0").split("");
      ws.forEach(function (w) { var i = f.indexOf(w); while (i >= 0 && w) { for (var j = i; j < i + w.length; j++) hit[j] = "1"; i = f.indexOf(w, i + w.length); } });
      var o = "", inM = false;
      for (var i = 0; i < t.length; i++) { var h = hit[i] === "1"; if (h !== inM) { o += h ? "<mark>" : "</mark>"; inM = h; } o += esc(t[i]); }
      return o + (inM ? "</mark>" : "");
    };
    var score = function (e, ws) {
      var s = 0;
      for (var i = 0; i < ws.length; i++) {
        var w = ws[i], p = e._t.indexOf(w);
        if (p >= 0) s += p === 0 || e._t.charAt(p - 1) === " " ? 12 : 7;
        else if (e._a.indexOf(w) >= 0) s += 3;
        else if (w.length > 4 && e._a.indexOf(w.replace(/(es|e|s|x)$/, "")) >= 0) s += 2;
        else if (ws.length > 2) s -= 4;
        else return 0;
      }
      if (s <= 0) return 0;
      return s + (e.g === "Expertises" || e.g === "Lieux" ? 2 : 0) + (e.g === "Pages" ? 1 : 0);
    };
    var render = function () {
      var q = fold(sQ.value.trim()), ws = q.split(/[\s'’,.;:()-]+/).filter(function (w) { return w.length > 1 || /\d/.test(w); });
      var list;
      if (!ws.length) {
        list = SUGG.map(function (u) { for (var i = 0; i < SEARCH.length; i++) if (SEARCH[i].u === u) return SEARCH[i]; return null; }).filter(Boolean)
          .map(function (e) { return { e: e, g: "Suggestions" }; });
      } else {
        list = SEARCH.map(function (e) { return { e: e, s: score(e, ws), g: e.g }; }).filter(function (r) { return r.s > 0; })
          .sort(function (a, b) { return b.s - a.s; }).slice(0, 24);
        var cap = {}; list = list.filter(function (r) { cap[r.g] = (cap[r.g] || 0) + 1; return cap[r.g] <= 6; });
        list.sort(function (a, b) { return ORDER.indexOf(a.g) - ORDER.indexOf(b.g) || b.s - a.s; });
      }
      var html = "", g = null, n = 0;
      list.forEach(function (r) {
        if (r.g !== g) { if (g !== null) html += "</div>"; g = r.g; html += '<div class="sd-g" role="group" aria-label="' + esc(g) + '"><p class="sd-gl" aria-hidden="true">' + esc(g) + "</p>"; }
        html += '<a class="sd-it" role="option" id="sd-o' + n + '" href="' + esc(r.e.u) + '" aria-selected="false"><b>' + mark(r.e.t, ws) + "</b><span>" + mark(r.e.d, ws) + '</span><i aria-hidden="true">→</i></a>';
        n++;
      });
      if (g !== null) html += "</div>";
      if (!n) html = '<p class="sd-empty">Aucun résultat pour « ' + esc(sQ.value.trim()) + ' ». Essayez « garde à vue », « Évry » ou « appel », ou <a href="contact.html">écrivez au cabinet</a>.</p>';
      sRes.innerHTML = html;
      sItems = $$(".sd-it", sRes); sAct = 0; setAct(0, true);
      sN.textContent = ws.length ? (n ? n + (n > 1 ? " résultats" : " résultat") : "Aucun résultat") : "Suggestions";
      if (motion && n) G.fromTo(sItems.slice(0, 8), { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: D.s, stagger: 0.025, ease: EZ, overwrite: true });
    };
    var setAct = function (i, quiet) {
      if (!sItems.length) { sQ.removeAttribute("aria-activedescendant"); return; }
      sAct = (i + sItems.length) % sItems.length;
      sItems.forEach(function (a, k) { a.classList.toggle("is-act", k === sAct); a.setAttribute("aria-selected", k === sAct ? "true" : "false"); });
      sQ.setAttribute("aria-activedescendant", sItems[sAct].id);
      if (!quiet) sItems[sAct].scrollIntoView({ block: "nearest" });
    };
    var curSlug = ($("main") && $("main").getAttribute("data-slug")) || "index";
    var pendA = store.get("ccp-anchor");
    if (pendA) {
      store.set("ccp-anchor", "");
      var tA = document.getElementById(pendA);
      if (tA) {
        if (tA.tagName === "DETAILS") tA.open = true;
        setTimeout(function () { if (lenis) lenis.scrollTo(tA, { offset: -110, immediate: true }); else window.scrollTo(0, tA.getBoundingClientRect().top + window.scrollY - 110); if (ST) ST.refresh(); }, 120);
        tA.classList.add("is-found");
      }
    }
    var openSearch = function (opener) {
      if (sDlg.open) return;
      sOpener = opener || document.activeElement;
      if (menuOpen && closeMenu) closeMenu(true);
      if (lenis) lenis.stop();
      root.classList.add("search-open");
      if (sDlg.showModal) sDlg.showModal(); else sDlg.setAttribute("open", "");
      sQ.value = ""; render(); sQ.focus();
      if (motion) G.fromTo($(".sd-in", sDlg), { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: D.m, ease: EZ });
    };
    var closeSearch = function () { if (sDlg.open) sDlg.close(); };
    var follow = function (a) {
      var href = a.getAttribute("href"), m = href.match(/^([a-z0-9\-]+)\.html(?:#([a-z0-9\-]+))?$/);
      closeSearch();
      if (!m) return;
      if (m[1] === curSlug && m[2]) {
        var t = document.getElementById(m[2]);
        if (t) { if (t.tagName === "DETAILS") t.open = true; if (lenis) lenis.scrollTo(t, { offset: -110, duration: 1.2 }); else t.scrollIntoView({ behavior: "smooth" }); }
        return;
      }
      if (m[2]) store.set("ccp-anchor", m[2]);
      navTo(href);
    };
    on(sDlg, "close", function () {
      root.classList.remove("search-open"); if (lenis) lenis.start();
      if (sOpener && sOpener.focus && document.contains(sOpener)) sOpener.focus();
    });
    on(sDlg, "click", function (e) { if (e.target === sDlg) closeSearch(); });
    on(sDlg, "cancel", function (e) { e.preventDefault(); closeSearch(); });
    on(sRes, "click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); follow(a);
    });
    on(sRes, "pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var a = e.target.closest && e.target.closest(".sd-it"), k = sItems.indexOf(a);
      if (k >= 0 && k !== sAct) setAct(k, true);
    });
    on(sQ, "input", function () { clearTimeout(sT); sT = setTimeout(function () { sT = null; render(); }, 60); });
    on(sQ, "keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); closeSearch(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); setAct(sAct + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setAct(sAct - 1); }
      else if (e.key === "Enter") { e.preventDefault(); if (sT) { clearTimeout(sT); sT = null; render(); } if (sItems[sAct]) follow(sItems[sAct]); }
    });
    var sClose = $("[data-search-close]", sDlg); if (sClose) on(sClose, "click", closeSearch);
    $$("[data-search]").forEach(function (b) { on(b, "click", function () { openSearch(b); }); });
    on(document, "keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); if (sDlg.open) closeSearch(); else openSearch(); }
      else if (e.key === "/" && !sDlg.open && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || "")) && !e.target.isContentEditable) { e.preventDefault(); openSearch(); }
    });
    var hk = $(".hs-k"); if (hk && !/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) hk.textContent = "Ctrl K";
    off.push(function () { if (sDlg.open) { try { sDlg.close(); } catch (e) {} } root.classList.remove("search-open"); });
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
    atlas.__hot = hot; atlas.__tabs = tabs;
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
        Promise.all([document.fonts.load('400 120px "EB Garamond"'), document.fonts.load('italic 400 120px "EB Garamond"'), document.fonts.load('500 40px "Hanken Grotesk"')]).then(cb, cb);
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
      var c = sideCv.getContext("2d"); c.fillStyle = "#151515"; c.fillRect(0, 0, 4096, 64);
      c.fillStyle = "#8d8a83"; c.font = "500 25px Hanken Grotesk, Arial, sans-serif"; c.textBaseline = "middle";
      var s = (txt + "     ").toUpperCase(), x = 10;
      while (x < 4080) for (var i = 0; i < s.length && x < 4080; i++) { c.fillText(s[i], x, 34); x += c.measureText(s[i]).width + 7; }
      sideTex.needsUpdate = true;
    };
    var SIDE = { p: "Paris · 75 · Vingt arrondissements", e: "Essonne · 91 · Communes du département" };
    paintSide(SIDE[(opts && opts.zone) || "p"]);
    var topM = new T3.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.5, metalness: 0.2, envMapIntensity: 0.3 });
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
      x.fillStyle = main ? "#c2412b" : "#121212";
      x.beginPath(); if (x.roundRect) x.roundRect(20, 22, 216, 84, 42); else x.rect(20, 22, 216, 84); x.fill();
      x.fillStyle = "#f1ede4"; x.font = "600 54px Hanken Grotesk, Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 128, 66);
      return canvasTex(c);
    };
    var numTex = function (txt, light) {
      var c = document.createElement("canvas"); c.width = 128; c.height = 128; var x = c.getContext("2d");
      x.fillStyle = light ? "rgba(241,237,228,.9)" : "rgba(18,18,18,.5)"; x.font = 'italic 400 84px "EB Garamond", Georgia, serif';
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

  /* ---------- Classeur des expertises : un tiroir de chemises à onglets ----------
     On feuillette au défilement : les chemises passées basculent vers soi,
     la chemise courante se lève et s'entrouvre sur sa fiche. */
  function foldersGL(sec, stage, items, stepDeg, pick) {
    var dark = sec.classList.contains("dark"), n = items.length;
    var host = document.createElement("div"); host.className = "gl-wheel gl-folders"; stage.appendChild(host);
    var S = GLScene(host, { fov: 26, near: 0.5, far: 60, shadows: true, exposure: dark ? 1.05 : 1 });
    sec.classList.add("is-gl");
    var scene = S.scene, cam = S.cam;
    scene.environment = studioEnv(S.r);
    scene.add(new T3.HemisphereLight(0xffffff, dark ? 0x1a1a1a : 0x8f877b, dark ? 0.45 : 0.7));
    var key = new T3.DirectionalLight(0xfff1e4, dark ? 1.45 : 1.2); key.position.set(-4, 8, 5); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.radius = 5;
    var kc = key.shadow.camera; kc.left = kc.bottom = -5; kc.right = kc.top = 5; kc.near = 1; kc.far = 30;
    scene.add(key);
    var rimL = new T3.DirectionalLight(0xffd3c4, dark ? 1 : 0.55); rimL.position.set(5, 3, -5); scene.add(rimL);
    if (dark) { var warm = new T3.PointLight(PAL.cin, 0.35, 7); warm.position.set(0, -0.2, 2.8); scene.add(warm); }

    var W = 3.2, H = 2.25, GAP = 0.36, TW = 1.3, TH = 0.42, CH = H - 0.16;
    var rig = new T3.Group(); scene.add(rig);

    /* le tiroir : caisson en métal sombre, rails, poignée et porte-étiquette */
    var dW = W + 0.34, dD = n * GAP + 0.75, wallH = 0.95, wT = 0.05, z0 = 0.42;
    var metal = new T3.MeshStandardMaterial({ color: 0x151515, metalness: 0.75, roughness: 0.38, envMapIntensity: 0.8 });
    var steel = new T3.MeshStandardMaterial({ color: 0xa8a8a8, metalness: 1, roughness: 0.25 });
    var cmetal = new T3.MeshStandardMaterial({ color: PAL.cin, metalness: 0.7, roughness: 0.3 });
    var box = function (w, h, d, x, y, z, m) { var b = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; rig.add(b); return b; };
    var zc = z0 - dD / 2 + 0.2;
    box(dW, wT, dD, 0, -wT / 2, zc, metal);
    box(wT, wallH, dD, -dW / 2, wallH / 2, zc, metal); box(wT, wallH, dD, dW / 2, wallH / 2, zc, metal);
    box(dW, wallH * 1.05, wT, 0, wallH * 0.52, zc - dD / 2, metal);
    var front = box(dW + 0.1, wallH * 0.82, 0.09, 0, wallH * 0.41, z0 + 0.2, metal);
    [-1, 1].forEach(function (sd) { box(0.03, 0.03, dD, sd * (dW / 2 - 0.08), wallH * 0.92, zc, steel); });
    var plateC = document.createElement("canvas"); plateC.width = 512; plateC.height = 160;
    var paintPlate = function () {
      var x = plateC.getContext("2d");
      x.fillStyle = "#f1ede4"; x.fillRect(0, 0, 512, 160); grainFill(x, 512, 160, false, 400);
      x.fillStyle = "#121212"; x.textAlign = "center"; x.textBaseline = "middle";
      x.font = 'italic 400 64px "EB Garamond", Georgia, serif'; x.fillText("Expertises", 256, 72);
      x.fillStyle = "#c2412b"; x.font = "500 18px Hanken Grotesk, Arial, sans-serif"; x.fillText("C U L I O L I - P A O L I", 256, 124);
    };
    paintPlate();
    var plateTex = canvasTex(plateC);
    var holder = box(1.05, 0.38, 0.03, 0, wallH * 0.52, z0 + 0.26, steel);
    var plate = new T3.Mesh(new T3.PlaneGeometry(0.92, 0.29), new T3.MeshStandardMaterial({ map: plateTex, roughness: 0.7 }));
    plate.position.set(0, wallH * 0.52, z0 + 0.278); rig.add(plate);
    var handle = new T3.Mesh(new T3.TorusGeometry(0.28, 0.025, 12, 48, Math.PI), cmetal);
    handle.position.set(0, wallH * 0.2, z0 + 0.25); handle.rotation.set(Math.PI / 2, 0, Math.PI); rig.add(handle);
    var ground = new T3.Mesh(new T3.PlaneGeometry(40, 40), new T3.ShadowMaterial({ opacity: dark ? 0.5 : 0.16 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -wT - 0.001; ground.receiveShadow = true; rig.add(ground);

    /* gabarit d'une chemise : dos avec onglet, rabat avant, fiche intérieure */
    var backShape = function (tx) {
      var s = new T3.Shape(), l = tx - TW / 2, r = tx + TW / 2;
      s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H);
      s.lineTo(r + 0.1, H); s.quadraticCurveTo(r + 0.02, H, r, H + 0.08); s.lineTo(r, H + TH - 0.05); s.quadraticCurveTo(r, H + TH, r - 0.05, H + TH);
      s.lineTo(l + 0.05, H + TH); s.quadraticCurveTo(l, H + TH, l, H + TH - 0.05); s.lineTo(l, H + 0.08); s.quadraticCurveTo(l - 0.02, H, l - 0.1, H);
      s.lineTo(-W / 2, H); s.lineTo(-W / 2, 0);
      return s;
    };
    var ext = { depth: 0.01, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.004, bevelSegments: 1, curveSegments: 6 };
    var coverGeo = new T3.ExtrudeGeometry(rrShape(W, CH, 0.03), ext); coverGeo.translate(0, CH / 2, 0);
    var coverFace = faceGeo(W - 0.01, CH - 0.01, 0.03);
    var tabFace = new T3.PlaneGeometry(TW - 0.08, TH - 0.07);
    var sheetGeo = new T3.PlaneGeometry(W - 0.2, H - 0.3);
    var tones = dark ? [0xe9e2d3, 0xd9cfbd] : [0xe4dccb, 0xd3c7b1];
    var CVW = 1024, CVH = Math.round(1024 * CH / W), SHW = 1024, SHH = Math.round(1024 * (H - 0.3) / (W - 0.2));
    var paintCover = function (c, k, title, tone) {
      var x = c.getContext("2d"), w = CVW, h = CVH;
      x.fillStyle = "#" + tone.toString(16).padStart(6, "0"); x.fillRect(0, 0, w, h); grainFill(x, w, h, false, 3000);
      x.fillStyle = "rgba(18,18,18,.08)"; x.fillRect(0, 26, w, 3);
      x.fillStyle = "#8d8a83"; x.font = "500 20px Hanken Grotesk, Arial, sans-serif"; x.textBaseline = "alphabetic";
      x.fillText("C A B I N E T   C U L I O L I - P A O L I", 64, 92);
      x.fillStyle = "#c2412b"; x.font = '400 120px "EB Garamond", Georgia, serif'; x.fillText(String(k + 1).padStart(2, "0"), 60, 230);
      x.fillStyle = "#121212"; fitFont(x, title, w - 420, 76, 40, '400 %px "EB Garamond", Georgia, serif'); x.fillText(title, 64, 320);
      x.fillStyle = "#c2412b"; x.fillRect(64, 352, 60, 3);
      x.strokeStyle = "rgba(18,18,18,.22)"; x.lineWidth = 2;
      x.strokeRect(w - 360, 140, 296, 120);
      x.fillStyle = "#8d8a83"; x.font = "500 16px Hanken Grotesk, Arial, sans-serif"; x.fillText("D O S S I E R", w - 340, 172);
      x.fillStyle = "#121212"; x.font = 'italic 400 64px "EB Garamond", Georgia, serif'; x.fillText("n° " + String(k + 1).padStart(2, "0"), w - 340, 240);
      x.fillStyle = "rgba(18,18,18,.1)"; for (var li = 0; li < 6; li++) x.fillRect(64, 440 + li * 56, w - 128, 2);
    };
    var paintSheet = function (c, k, title, intro) {
      var x = c.getContext("2d"), w = SHW, h = SHH;
      x.fillStyle = "#f6f3ec"; x.fillRect(0, 0, w, h); grainFill(x, w, h, false, 2500);
      x.fillStyle = "#c2412b"; x.font = "500 20px Hanken Grotesk, Arial, sans-serif"; x.textBaseline = "alphabetic";
      x.fillText(("E X P E R T I S E   " + String(k + 1).padStart(2, "0").split("").join(" ")), 70, 90);
      x.fillStyle = "#121212"; var fs = fitFont(x, title, w - 140, 76, 40, '400 %px "EB Garamond", Georgia, serif'); x.fillText(title, 70, 90 + fs + 20);
      x.fillStyle = "#4a4844"; x.font = "400 34px Hanken Grotesk, Arial, sans-serif";
      wrapLines(x, intro, w - 140).slice(0, 4).forEach(function (l, i) { x.fillText(l, 70, 90 + fs + 95 + i * 50); });
      x.fillStyle = "#c2412b"; x.font = "500 20px Hanken Grotesk, Arial, sans-serif"; x.fillText("O U V R I R   L E   D O S S I E R   →", 70, h - 60);
    };
    var paintTab = function (c, k, title, onT) {
      var x = c.getContext("2d"), w = 640, h = 184; x.clearRect(0, 0, w, h);
      x.fillStyle = onT ? "#c2412b" : "#f8f5ef"; x.fillRect(0, 0, w, h);
      x.fillStyle = onT ? "rgba(241,237,228,.85)" : "#c2412b"; x.font = "600 30px Hanken Grotesk, Arial, sans-serif"; x.textBaseline = "middle"; x.fillText(String(k + 1).padStart(2, "0"), 24, 96);
      x.fillStyle = onT ? "#f1ede4" : "#121212"; fitFont(x, title, w - 112, 90, 30, '400 %px "EB Garamond", Georgia, serif'); x.fillText(title, 86, 100);
    };
    var tabX = [-0.85, 0.05, 0.85];
    var folders = items.map(function (it, k) {
      var title = ($(".t", it) || it).textContent.trim(), a = $("a", it), intro = a ? a.getAttribute("data-intro") || "" : "";
      var tone = tones[k % 2], tx = tabX[k % 3];
      var root = new T3.Group(); root.position.z = -k * GAP; rig.add(root);
      var tilt = new T3.Group(); root.add(tilt);
      var bodyM = new T3.MeshStandardMaterial({ color: tone, roughness: 0.88, envMapIntensity: 0.35 });
      var back = new T3.Mesh(new T3.ExtrudeGeometry(backShape(tx), ext), bodyM); back.castShadow = back.receiveShadow = true; tilt.add(back);
      var tc = document.createElement("canvas"); tc.width = 640; tc.height = 184; paintTab(tc, k, title);
      var tTex = canvasTex(tc), tabM = new T3.MeshStandardMaterial({ map: tTex, roughness: 0.7, emissive: PAL.cin, emissiveIntensity: 0 });
      var tab = new T3.Mesh(tabFace, tabM); tab.position.set(tx, H + TH / 2 - 0.01, 0.018); tilt.add(tab);
      var sc = document.createElement("canvas"); sc.width = SHW; sc.height = SHH; paintSheet(sc, k, title, intro);
      var sTex = canvasTex(sc), sheet = new T3.Mesh(sheetGeo, new T3.MeshStandardMaterial({ map: sTex, roughness: 0.85 }));
      sheet.position.set(0, (H - 0.3) / 2 + 0.1, 0.03); sheet.receiveShadow = true; tilt.add(sheet);
      var hinge = new T3.Group(); hinge.position.z = 0.06; tilt.add(hinge);
      var cover = new T3.Mesh(coverGeo, bodyM); cover.castShadow = cover.receiveShadow = true; hinge.add(cover);
      var cc = document.createElement("canvas"); cc.width = CVW; cc.height = CVH; paintCover(cc, k, title, tone);
      var cTex = canvasTex(cc), cf = new T3.Mesh(coverFace, new T3.MeshStandardMaterial({ map: cTex, roughness: 0.86, envMapIntensity: 0.35 }));
      cf.position.set(0, CH / 2, 0.0145); cf.receiveShadow = true; hinge.add(cf);
      root.userData = { k: k, tilt: tilt, sheet: sheet, hinge: hinge, tabM: tabM, title: title, intro: intro, tone: tone, cvs: [cc, sc, tc], texs: [cTex, sTex, tTex], tx: tx, hov: 0, drop: 0 };
      return root;
    });
    whenFonts(function () {
      if (S.dead) return;
      folders.forEach(function (f) {
        var u = f.userData;
        paintCover(u.cvs[0], u.k, u.title, u.tone); paintSheet(u.cvs[1], u.k, u.title, u.intro); paintTab(u.cvs[2], u.k, u.title, u.k === lastTab);
        u.texs.forEach(function (t) { t.needsUpdate = true; });
      });
      paintPlate(); plateTex.needsUpdate = true;
    });

    /* cadrage : vue plongeante sur le tiroir ouvert */
    var look = new T3.Vector3(0, 1.7, -0.9);
    S.onResize = function (w, h) {
      var t = Math.tan(cam.fov * DEG / 2), a = w / h, d = Math.max(5.1 / (2 * t), (W + (a < 1.1 ? 1.9 : 1.2)) / (2 * t * a));
      cam.position.set(0, look.y + d * 0.55, look.z + d * 0.84); cam.lookAt(look);
    };
    S.onResize(S.w, S.h);

    var p = 0, idx = 0, tl = 0, hov = -1, intro = { v: 0 }, lastTab = -1;
    var cl = function (v) { return Math.max(0, Math.min(1, v)); };
    S.onFrame = function (t) {
      rig.rotation.y = -0.22 + tl * DEG * 0.9 + Math.sin(t * 0.3) * 0.01;
      if (idx !== lastTab) {
        var prevT = lastTab; lastTab = idx;
        [prevT, idx].forEach(function (k) { var f = folders[k]; if (!f) return; var u = f.userData; paintTab(u.cvs[2], u.k, u.title, u.k === idx); u.texs[2].needsUpdate = true; });
      }
      folders.forEach(function (f) {
        var u = f.userData, d = u.k - p, near = cl(1 - Math.abs(d) * 1.6);
        u.hov += ((u.k === hov ? 1 : 0) - u.hov) * 0.12;
        var fall = cl(-d), back = Math.min(Math.max(d, 0), 3);
        u.tilt.rotation.x = fall * 0.6 - back * 0.035;
        var drop = (1 - cl(intro.v * 1.6 - u.k * 0.08)) * 3.2;
        u.tilt.position.y = near * 0.3 + u.hov * 0.1 + drop;
        var lift = near * near * (3 - 2 * near);
        u.hinge.rotation.x = near * 0.5 + lift * 0.4;
        u.sheet.position.y = (H - 0.3) / 2 + 0.1 + lift * 1.3;
        u.sheet.position.z = 0.03 + lift * 0.12;
        u.sheet.rotation.x = -lift * 0.34;
        u.tabM.emissiveIntensity = u.hov * 0.12;
      });
    };
    var ray = new T3.Raycaster();
    var hitK = function (e) {
      ray.setFromCamera(S.ndc(e), cam);
      var h = ray.intersectObjects(folders, true);
      for (var i = 0; i < h.length; i++) { var o = h[i].object; while (o && !(o.userData && o.userData.tilt)) o = o.parent; if (o) return o.userData.k; }
      return -1;
    };
    on(S.cv, "pointermove", function (e) { if (e.pointerType !== "mouse") return; hov = hitK(e); S.cv.style.cursor = hov >= 0 ? "pointer" : ""; });
    on(S.cv, "pointerleave", function () { hov = -1; });
    on(S.cv, "click", function (e) { var k = hitK(e); if (k >= 0) pick(k); });
    ST.create({ trigger: sec, start: "top 75%", once: true, onEnter: function () { G.to(intro, { v: 1, duration: 2.4, ease: EZ }); } });
    return { set: function (a, i, tlt) { p = a / stepDeg; idx = i; tl = tlt; } };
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

  /* ---------- Outils de modelage partagés ---------- */
  function rrShape(w, h, r) {
    var s = new T3.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function faceGeo(w, h, r) {
    var g = new T3.ShapeGeometry(rrShape(w, h, r), 8), uv = g.attributes.uv;
    for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + 0.5, uv.getY(i) / h + 0.5);
    return g;
  }
  /* image chargée en CORS : si le navigateur refuse (fichier local), on garde la version typographique */
  function loadImg(src, cb, fail) {
    if (!src) { if (fail) fail(); return; }
    var im = new Image(); im.crossOrigin = "anonymous";
    im.onload = function () { cb(im); }; im.onerror = function () { if (fail) fail(); };
    im.src = src;
  }
  function drawCover(x, im, dx, dy, dw, dh, py) {
    var r = Math.max(dw / im.width, dh / im.height), sw = dw / r, sh = dh / r;
    x.drawImage(im, (im.width - sw) / 2, (im.height - sh) * (py == null ? 0.5 : py), sw, sh, dx, dy, dw, dh);
  }
  function grainFill(x, w, h, dark, n) {
    x.fillStyle = dark ? "#ffffff" : "#000000";
    for (var i = 0; i < (n || 1800); i++) { x.globalAlpha = Math.random() * (dark ? 0.035 : 0.05); x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1); }
    x.globalAlpha = 1;
  }
  function fitFont(x, txt, maxW, size, min, fam) {
    var fs = size; x.font = fam.replace("%", fs);
    while (x.measureText(txt).width > maxW && fs > min) { fs -= 2; x.font = fam.replace("%", fs); }
    return fs;
  }
  function wrapLines(x, txt, maxW) {
    var words = txt.split(/\s+/), lines = [], cur = "";
    words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur);
    return lines;
  }
  function softShadowTex() {
    var c = document.createElement("canvas"); c.width = c.height = 256; var x = c.getContext("2d");
    var g = x.createRadialGradient(128, 128, 4, 128, 128, 126);
    g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(0.45, "rgba(0,0,0,.22)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    return canvasTex(c, false);
  }
  function stdLights(scene, dark) {
    scene.add(new T3.HemisphereLight(0xffffff, dark ? 0x1a1a1a : 0x8f877b, dark ? 0.4 : 0.65));
    var k = new T3.DirectionalLight(0xfff1e4, dark ? 1.5 : 1.25); k.position.set(-3, 5, 6); scene.add(k);
    var r = new T3.DirectionalLight(0xffd5c6, dark ? 1.1 : 0.6); r.position.set(5, 2, -4); scene.add(r);
    return k;
  }

  /* ---------- Le carnet de parcours : un livre relié dont les pages tournent au défilement ---------- */
  function bookGL(sec, stage, cards) {
    var host = document.createElement("div"); host.className = "gl-book"; stage.appendChild(host);
    var S = GLScene(host, { fov: 24, near: 0.5, far: 60, shadows: true, exposure: 1.05 });
    sec.classList.add("is-gl");
    var scene = S.scene, cam = S.cam;
    scene.environment = studioEnv(S.r);
    scene.add(new T3.HemisphereLight(0xffffff, 0x1a1a1a, 0.5));
    var key = new T3.DirectionalLight(0xfff1e4, 1.35); key.position.set(-3, 4, 7); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.radius = 5;
    var kc = key.shadow.camera; kc.left = kc.bottom = -4; kc.right = kc.top = 4; kc.near = 1; kc.far = 25;
    scene.add(key);
    var rimL = new T3.DirectionalLight(0xffd3c4, 0.8); rimL.position.set(4, 2, -3); scene.add(rimL);
    var warm = new T3.PointLight(PAL.cin, 0.45, 8); warm.position.set(0, -2.2, 2.4); scene.add(warm);

    var PW = 2.1, PH = 2.9, N = cards.length, SEG = 30, TX = 1024, TY = Math.round(1024 * PH / PW);
    var book = new T3.Group(), rig = new T3.Group(); rig.add(book); scene.add(rig);
    rig.rotation.x = -0.32;

    var data = cards.map(function (el) {
      var im = $("img", el);
      return { lab: ($(".dk-lab", el) || {}).textContent || "", big: ($(".dk-big", el) || {}).textContent || "",
        cap: ($(".dk-cap", el) || {}).textContent || "", src: im ? (im.currentSrc || im.src) : null, im: null,
        txt: el.getAttribute("data-txt") || "", facts: (el.getAttribute("data-facts") || "").split("|").filter(Boolean), tc: el.hasAttribute("data-tc") };
    });

    /* ----- peintures ----- */
    var leather = function (x, w, h) {
      x.fillStyle = "#141414"; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 9000; i++) { x.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.25)"; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      var g = x.createRadialGradient(w * 0.4, h * 0.35, 50, w / 2, h / 2, h * 0.75); g.addColorStop(0, "rgba(255,255,255,.05)"); g.addColorStop(1, "rgba(0,0,0,.35)");
      x.fillStyle = g; x.fillRect(0, 0, w, h);
    };
    var deboss = function (x, txt, X, Y) { x.fillStyle = "rgba(255,255,255,.09)"; x.fillText(txt, X + 2, Y + 2); x.fillStyle = "rgba(0,0,0,.55)"; x.fillText(txt, X, Y); };
    var paintCover = function (c) {
      var x = c.getContext("2d"), w = TX, h = TY; leather(x, w, h);
      x.strokeStyle = "rgba(0,0,0,.6)"; x.lineWidth = 3; x.strokeRect(60, 60, w - 120, h - 120);
      x.strokeStyle = "rgba(255,255,255,.08)"; x.strokeRect(63, 63, w - 120, h - 120);
      x.textAlign = "center"; x.textBaseline = "middle";
      x.font = 'italic 400 230px "EB Garamond", Georgia, serif'; deboss(x, "C·C—P", w / 2, h * 0.44);
      x.fillStyle = "#c2412b"; x.font = "500 30px Hanken Grotesk, Arial, sans-serif"; x.fillText("P A R C O U R S", w / 2, h * 0.44 + 170);
      x.fillStyle = "rgba(241,237,228,.55)"; x.font = '400 44px "EB Garamond", Georgia, serif'; x.fillText("Charles Culioli-Paoli", w / 2, h - 170);
    };
    var paintEnd = function (c) {
      var x = c.getContext("2d"), w = TX, h = TY;
      x.fillStyle = "#b23a25"; x.fillRect(0, 0, w, h);
      x.fillStyle = "rgba(241,237,228,.13)"; x.font = 'italic 400 54px "EB Garamond", Georgia, serif'; x.textAlign = "center"; x.textBaseline = "middle";
      for (var r = 0; r < 16; r++) for (var q = 0; q < 6; q++) x.fillText("C·C—P", (q + (r % 2 ? 0.5 : 0)) * 200, 40 + r * 92);
      x.fillStyle = "rgba(0,0,0,.12)"; x.fillRect(0, 0, w, h);
    };
    var paper = function (x, w, h) {
      var g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#efe9de"); g.addColorStop(0.08, "#f6f2ea"); g.addColorStop(1, "#f3eee5");
      x.fillStyle = g; x.fillRect(0, 0, w, h); grainFill(x, w, h, false, 3500);
    };
    var CIN = "#c2412b", INK = "#121212", MIN = "#8d8a83";
    var spaced = function (t) { return t.toUpperCase().split("").join(" "); };
    var runHead = function (x, w, left, right) {
      x.textBaseline = "alphabetic"; x.fillStyle = MIN; x.font = "500 22px Hanken Grotesk, Arial, sans-serif";
      x.textAlign = "left"; x.fillText(left, 90, 110); x.textAlign = "right"; x.fillText(right, w - 90, 110); x.textAlign = "left";
      x.fillStyle = "rgba(18,18,18,.15)"; x.fillRect(90, 135, w - 180, 2);
    };
    var folio = function (x, w, h, n) { x.fillStyle = MIN; x.font = "500 22px Hanken Grotesk, Arial, sans-serif"; x.textAlign = "center"; x.fillText(String(n), w / 2, h - 70); x.textAlign = "left"; };
    var stamp = function (x, X, Y) {
      x.save(); x.translate(X, Y); x.rotate(-0.07); x.strokeStyle = CIN; x.setLineDash([9, 7]); x.lineWidth = 3;
      x.strokeRect(-160, -36, 320, 66); x.fillStyle = CIN; x.font = "600 24px Hanken Grotesk, Arial, sans-serif"; x.textAlign = "center"; x.fillText("À  C O N F I R M E R", 0, 8); x.restore();
    };
    /* page de droite : le détail du chapitre */
    var paintRecto = function (c, k) {
      var d = data[k], x = c.getContext("2d"), w = TX, h = TY; paper(x, w, h);
      runHead(x, w, spaced("Parcours"), String(k + 1).padStart(2, "0") + " / " + String(N).padStart(2, "0"));
      x.fillStyle = CIN; x.font = "600 26px Hanken Grotesk, Arial, sans-serif"; x.fillText(spaced(d.lab), 90, 205);
      var y;
      if (d.src) {
        var ih = Math.round(h * 0.31);
        if (d.im) drawCover(x, d.im, 90, 240, w - 180, ih, 0.25); else { x.fillStyle = "#e3dccf"; x.fillRect(90, 240, w - 180, ih); }
        y = 240 + ih + 100;
      } else y = 330;
      x.fillStyle = INK; var fs = fitFont(x, d.cap, w - 180, 84, 50, '400 %px "EB Garamond", Georgia, serif'); x.fillText(d.cap, 90, y);
      x.fillStyle = CIN; x.fillRect(90, y + 34, 70, 4);
      y += 110;
      x.fillStyle = "#3d3b37"; x.font = "400 38px Hanken Grotesk, Arial, sans-serif";
      var ls = wrapLines(x, d.txt, w - 180).slice(0, 5);
      ls.forEach(function (l, i) { x.fillText(l, 90, y + i * 54); });
      y += ls.length * 54 + 50;
      var rowH = d.facts.length > 4 ? 62 : 76;
      d.facts.forEach(function (f, i) {
        var ry = y + i * rowH;
        x.fillStyle = "rgba(18,18,18,.14)"; x.fillRect(90, ry - rowH + 22, w - 180, 2);
        x.fillStyle = CIN; x.font = "600 22px Hanken Grotesk, Arial, sans-serif"; x.fillText(String(i + 1).padStart(2, "0"), 90, ry);
        x.fillStyle = INK; fitFont(x, f, w - 330, d.facts.length > 4 ? 44 : 50, 30, '400 %px "EB Garamond", Georgia, serif'); x.fillText(f, 160, ry + 4);
      });
      if (d.tc) stamp(x, w - 270, h - 150);
      folio(x, w, h, k * 2 + 2);
    };
    /* page de gauche (dos du feuillet précédent) : sommaire, ouverture de chapitre ou page de fin */
    var paintLeft = function (c, i) {
      var x = c.getContext("2d"), w = TX, h = TY; paper(x, w, h);
      x.save(); x.scale(-1, 1); x.translate(-w, 0); x.textBaseline = "alphabetic"; x.textAlign = "left";
      if (i === 0) {
        runHead(x, w, spaced("Carnet de parcours"), "C·C—P");
        x.fillStyle = INK; x.font = '400 92px "EB Garamond", Georgia, serif'; x.fillText("Charles", 90, 270); x.fillText("Culioli-Paoli", 90, 360);
        x.fillStyle = MIN; x.font = "500 26px Hanken Grotesk, Arial, sans-serif"; x.fillText(spaced("Avocat pénaliste · Paris"), 90, 425);
        x.fillStyle = CIN; x.font = "600 24px Hanken Grotesk, Arial, sans-serif"; x.fillText(spaced("Sommaire"), 90, 560);
        data.forEach(function (d, k) {
          var ry = 650 + k * 80;
          x.fillStyle = "rgba(18,18,18,.14)"; x.fillRect(90, ry + 26, w - 180, 2);
          x.fillStyle = CIN; x.font = "600 22px Hanken Grotesk, Arial, sans-serif"; x.fillText(String(k + 1).padStart(2, "0"), 90, ry);
          x.fillStyle = INK; fitFont(x, d.cap, w - 380, 46, 28, '400 %px "EB Garamond", Georgia, serif'); x.fillText(d.cap, 160, ry + 4);
          x.fillStyle = MIN; x.font = "500 22px Hanken Grotesk, Arial, sans-serif"; x.textAlign = "right"; x.fillText(spaced(d.lab), w - 90, ry); x.textAlign = "left";
        });
        folio(x, w, h, 1);
      } else if (i < N) {
        var d = data[i];
        runHead(x, w, spaced("Chapitre " + String(i + 1).padStart(2, "0")), spaced(d.lab));
        x.strokeStyle = "rgba(18,18,18,.12)"; x.lineWidth = 3; x.font = '400 560px "EB Garamond", Georgia, serif';
        x.strokeText(String(i + 1).padStart(2, "0"), 60, h * 0.5);
        x.fillStyle = CIN; x.font = "600 26px Hanken Grotesk, Arial, sans-serif"; x.fillText(spaced(d.lab), 90, h * 0.62);
        x.fillStyle = INK; var fs = fitFont(x, d.big || d.cap, w - 180, 230, 70, '400 %px "EB Garamond", Georgia, serif');
        x.fillText(d.big || d.cap, 90, h * 0.62 + fs * 0.95);
        x.fillStyle = MIN; x.font = 'italic 400 54px "EB Garamond", Georgia, serif'; x.fillText(d.cap, 90, h * 0.62 + fs * 0.95 + 90);
        folio(x, w, h, i * 2 + 1);
      } else {
        runHead(x, w, spaced("Carnet de parcours"), "");
        x.fillStyle = INK; x.font = '400 96px "EB Garamond", Georgia, serif'; x.fillText("Parlons de", 90, h * 0.42);
        x.font = 'italic 400 96px "EB Garamond", Georgia, serif'; x.fillStyle = CIN; x.fillText("votre dossier", 90, h * 0.42 + 100);
        x.fillStyle = "#3d3b37"; x.font = "400 36px Hanken Grotesk, Arial, sans-serif"; x.fillText("Premier échange confidentiel.", 90, h * 0.42 + 200);
        x.fillStyle = INK; x.font = 'italic 400 70px "EB Garamond", Georgia, serif'; x.fillText("C·C—P", 90, h - 150);
      }
      x.restore();
    };

    /* ----- feuillets : couverture puis pages ----- */
    var mkLeaf = function (w, h, frontPaint, backPaint, rough) {
      var geo = new T3.PlaneGeometry(1, 1, SEG, 1), fc = document.createElement("canvas"), bc = document.createElement("canvas");
      fc.width = bc.width = TX; fc.height = bc.height = TY;
      frontPaint(fc); backPaint(bc);
      var ft = canvasTex(fc), bt = canvasTex(bc);
      var g = new T3.Group();
      var fm = new T3.Mesh(geo, new T3.MeshStandardMaterial({ map: ft, color: rough > 0.7 ? 0xffffff : 0x8c8c8c, roughness: rough, side: T3.FrontSide, envMapIntensity: rough > 0.7 ? 0.4 : 0.1 }));
      var bm = new T3.Mesh(geo, new T3.MeshStandardMaterial({ map: bt, roughness: rough, side: T3.BackSide, envMapIntensity: 0.4 }));
      fm.castShadow = bm.castShadow = true; fm.receiveShadow = bm.receiveShadow = true;
      g.add(fm, bm); book.add(g);
      return { g: g, geo: geo, w: w, h: h, fc: fc, bc: bc, ft: ft, bt: bt, fp: frontPaint, bp: backPaint, last: -1 };
    };
    var leaves = [mkLeaf(PW + 0.06, PH + 0.1, paintCover, function (c) { paintLeft(c, 0); }, 0.55)];
    for (var k = 0; k < N; k++) (function (k) {
      leaves.push(mkLeaf(PW, PH, function (c) { paintRecto(c, k); }, function (c) { paintLeft(c, k + 1); }, 0.85));
    })(k);
    var repaint = function () {
      leaves.forEach(function (L) { L.fp(L.fc); L.bp(L.bc); L.ft.needsUpdate = L.bt.needsUpdate = true; });
    };
    whenFonts(function () { if (!S.dead) repaint(); });
    data.forEach(function (d, k) {
      if (d.src) loadImg(d.src, function (I) { if (S.dead) return; d.im = I; var L = leaves[k + 1]; L.fp(L.fc); L.ft.needsUpdate = true; });
    });

    /* ----- reliure : plat arrière, bloc de pages, dos ----- */
    var leatherM = new T3.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.72, metalness: 0.05, envMapIntensity: 0.2 });
    var back = new T3.Mesh(new T3.BoxGeometry(PW + 0.06, PH + 0.1, 0.035), leatherM);
    back.position.set((PW + 0.06) / 2, 0, -0.04); back.castShadow = back.receiveShadow = true; book.add(back);
    var backL = back.clone(); backL.position.x = -(PW + 0.06) / 2; book.add(backL);
    var edgeC = document.createElement("canvas"); edgeC.width = 64; edgeC.height = 256; var ex = edgeC.getContext("2d");
    ex.fillStyle = "#ebe5d9"; ex.fillRect(0, 0, 64, 256); ex.fillStyle = "rgba(0,0,0,.12)"; for (var li = 0; li < 64; li += 3) ex.fillRect(li, 0, 1, 256);
    var blockM = new T3.MeshStandardMaterial({ color: 0xece6da, roughness: 0.9, map: canvasTex(edgeC) });
    var pageM = new T3.MeshStandardMaterial({ color: 0xf1ece2, roughness: 0.92, envMapIntensity: 0.3 });
    var blockMs = [blockM, blockM, blockM, blockM, pageM, pageM];
    var blockR = new T3.Mesh(new T3.BoxGeometry(PW - 0.02, PH - 0.04, 0.03), blockMs); blockR.position.set(PW / 2, 0, -0.008); blockR.castShadow = blockR.receiveShadow = true; book.add(blockR);
    var blockL = blockR.clone(); blockL.position.x = -PW / 2; book.add(blockL);
    var spine = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.06, PH + 0.1, 24, 1, true, Math.PI / 2, Math.PI), leatherM); spine.position.z = -0.04; book.add(spine);
    var band = new T3.Mesh(new T3.BoxGeometry(0.06, PH + 0.14, 0.012), new T3.MeshStandardMaterial({ color: PAL.cin, roughness: 0.45, metalness: 0.15 }));
    band.position.set(PW - 0.22, 0, 0.06); book.add(band);
    var ribbon = new T3.Mesh(new T3.BoxGeometry(0.05, 0.6, 0.004), new T3.MeshStandardMaterial({ color: PAL.cin, roughness: 0.5 }));
    ribbon.position.set(0.35, -PH / 2 - 0.25, 0.02); book.add(ribbon);
    var ground = new T3.Mesh(new T3.PlaneGeometry(30, 30), new T3.ShadowMaterial({ opacity: 0.55 }));
    ground.position.z = -0.06; ground.receiveShadow = true; book.add(ground);

    /* ----- courbure d'une page qui tourne (longueur conservée) ----- */
    var deform = function (L, th, zb) {
      var key2 = Math.round(th * 1000) + "|" + Math.round(zb * 10000);
      if (key2 === L.last) return; L.last = key2;
      var pos = L.geo.attributes.position, xs = [0], zs = [0], ds = L.w / SEG, sx = 0, sz = 0, s2 = Math.sin(th);
      for (var i = 1; i <= SEG; i++) {
        var a = th - 0.85 * s2 * (i / SEG) * (th < Math.PI / 2 ? 1 : -1) * Math.min(1, s2 * 2.2);
        sx += Math.cos(a) * ds; sz += Math.sin(a) * ds; xs.push(sx); zs.push(sz);
      }
      for (var r = 0; r < 2; r++) for (var c = 0; c <= SEG; c++) {
        var vi = r * (SEG + 1) + c;
        pos.setXYZ(vi, xs[c], r === 0 ? L.h / 2 : -L.h / 2, zs[c] + zb);
      }
      pos.needsUpdate = true; L.geo.computeVertexNormals(); L.geo.computeBoundingSphere();
    };

    var P = { t: 0, v: 0 }, peek = { v: 0 }, mx = 0, my = 0, cx = 0, cy = 0;
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    S.onResize = function (w, h) {
      var t = Math.tan(cam.fov * DEG / 2), a = w / h, d = Math.max((PH + 0.9) / (2 * t), (2 * PW + 0.7) / (2 * t * a));
      cam.position.set(0, 0, d); cam.lookAt(0, 0, 0);
    };
    S.onResize(S.w, S.h);
    S.onFrame = function (time) {
      P.v += (P.t - P.v) * 0.09;
      var p = P.v, open = Math.min(1, p);
      cx += (mx - cx) * 0.05; cy += (my - cy) * 0.05;
      book.position.x = lerp(-PW / 2, 0, ease(Math.min(1, open)));
      rig.rotation.y = cx * 0.25 + Math.sin(time * 0.35) * 0.02;
      rig.rotation.x = -0.32 - cy * 0.12;
      rig.position.y = Math.sin(time * 0.7) * 0.03;
      leaves.forEach(function (L, j) {
        var t = Math.max(0, Math.min(1, p - j)); if (j === 0) t = Math.max(t, peek.v);
        var th = ease(t) * Math.PI;
        var zR = 0.012 + (leaves.length - j) * 0.0035 + (j === 0 ? 0.01 : 0), zL = 0.012 + j * 0.0035 + (j === 0 ? 0 : 0.01);
        deform(L, th, lerp(zR, zL, t));
        L.g.position.x = j === 0 ? -0.03 : 0;
        L.g.position.y = 0;
      });
      band.position.x = PW - 0.22 + ease(Math.min(1, open * 3)) * 0.6; band.material.opacity = 1;
      band.visible = open < 0.3;
      backL.visible = open > 0.02; blockL.visible = p > 1.04;
      blockL.scale.z = Math.max(0.05, Math.min(1, (p - 1) / N));
      blockR.scale.z = Math.max(0.05, 1 - p / N * 0.8);
    };

    /* ----- pilotage : défilement épinglé (bureau), boutons, clavier, toucher ----- */
    var cnt = $(".book-count b", sec), stEl = null, pinned = false, cur = -1, toc = null;
    var noteB = $(".book-note b", sec), noteS = $(".book-note span", sec);
    var setIdx = function () {
      var i = Math.round(P.t); if (i === cur) return; cur = i;
      if (cnt) cnt.textContent = String(i).padStart(2, "0");
      if (toc) toc.forEach(function (bt) { var on_ = +bt.getAttribute("data-k") === i; bt.classList.toggle("is-on", on_); bt.setAttribute("aria-current", on_ ? "true" : "false"); });
      if (noteB) {
        var d = data[i - 1];
        noteB.textContent = d ? d.cap : "Carnet de parcours";
        noteS.textContent = d ? d.txt : N + " chapitres, de la formation aux domaines d'activité.";
      }
    };
    var goTo = function (i) {
      i = Math.max(0, Math.min(N, i));
      if (pinned && stEl) { var y = stEl.start + (stEl.end - stEl.start) * (i / N); if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: "smooth" }); }
      else { P.t = i; setIdx(); }
    };
    var toc = $$(".book-toc button", sec);
    toc.forEach(function (bt) { on(bt, "click", function () { goTo(+bt.getAttribute("data-k")); }); });
    var nb = $(".book-next", sec), pb = $(".book-prev", sec);
    if (nb) on(nb, "click", function () { goTo(cur + 1); });
    if (pb) on(pb, "click", function () { goTo(cur - 1); });
    on(S.cv, "pointermove", function (e) {
      var b = S.cv.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - 0.5; my = (e.clientY - b.top) / b.height - 0.5;
      S.cv.style.cursor = "pointer";
    });
    on(S.cv, "pointerleave", function () { mx = my = 0; });
    var sx0 = null;
    on(S.cv, "pointerdown", function (e) { sx0 = e.clientX; });
    on(S.cv, "pointerup", function (e) {
      if (sx0 === null) return;
      var dx = e.clientX - sx0; sx0 = null;
      if (Math.abs(dx) > 40) { goTo(cur + (dx < 0 ? 1 : -1)); return; }
      var b = S.cv.getBoundingClientRect(), right = e.clientX > b.left + b.width / 2;
      goTo(cur + (right || cur === 0 ? 1 : -1));
    });
    stage.setAttribute("tabindex", "0");
    on(stage, "keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); goTo(cur + 1); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); goTo(cur - 1); }
    });
    setIdx();
    /* invitation : la couverture se soulève deux fois pour montrer qu'elle s'ouvre */
    ST.create({ trigger: sec, start: "top 65%", once: true, onEnter: function () {
      G.timeline({ delay: 0.5 }).to(peek, { v: 0.16, duration: 0.55, ease: "power2.out" }).to(peek, { v: 0, duration: 0.7, ease: "power2.in" })
        .to(peek, { v: 0.1, duration: 0.45, ease: "power2.out" }).to(peek, { v: 0, duration: 0.6, ease: "power2.in" });
    } });
    return true;
  }

  /* ---------- Cube de la méthode : un bloc d'encre satiné ---------- */
  function cubeGL(cw, lis) {
    var stage = $(".cube-stage", cw), faces = $$(".face", cw);
    if (!stage || faces.length < 4) return false;
    var host = document.createElement("div"); host.className = "gl-cube"; stage.appendChild(host);
    var S = GLScene(host, { fov: 24, near: 0.5, far: 40, exposure: 1.05 });
    cw.classList.add("is-gl", "is-live");
    var scene = S.scene, cam = S.cam;
    scene.environment = studioEnv(S.r);
    stdLights(scene, true);
    var SZ = 2, B = 0.13, CR = 0.1;
    var geo = new T3.ExtrudeGeometry(rrShape(SZ - 2 * B, SZ - 2 * B, CR), { depth: SZ - 2 * B, bevelEnabled: true, bevelThickness: B, bevelSize: B, bevelSegments: 6, curveSegments: 10 });
    geo.translate(0, 0, -(SZ - 2 * B) / 2);
    var bodyM = new T3.MeshStandardMaterial({ color: 0x0a0a0a, metalness: 0.3, roughness: 0.32, envMapIntensity: 0.28 });
    var cube = new T3.Group(), body = new T3.Mesh(geo, bodyM); body.rotation.x = Math.PI / 2; cube.add(body); scene.add(cube);
    var FW = SZ - 2 * (CR + B) - 0.04, FH = SZ - 2 * B - 0.04, TW = 768, TH = Math.round(768 * FH / FW);
    var paintFace = function (c, nTxt, title) {
      var x = c.getContext("2d"); x.clearRect(0, 0, TW, TH);
      x.strokeStyle = "rgba(241,237,228,.16)"; x.lineWidth = 2; x.strokeRect(10, 10, TW - 20, TH - 20);
      x.fillStyle = "#c2412b"; x.font = '400 150px "EB Garamond", Georgia, serif'; x.textBaseline = "alphabetic"; x.fillText(nTxt, 52, 180);
      x.fillStyle = "#f1ede4";
      var fs = 118; x.font = '400 ' + fs + 'px "EB Garamond", Georgia, serif';
      var lines = wrapLines(x, title, TW - 104);
      while (lines.length > 3 && fs > 48) { fs -= 4; x.font = '400 ' + fs + 'px "EB Garamond", Georgia, serif'; lines = wrapLines(x, title, TW - 104); }
      lines.forEach(function (l, i) { x.fillText(l, 52, TH - 60 - (lines.length - 1 - i) * fs * 1.05); });
      x.fillStyle = "rgba(241,237,228,.3)";
      for (var t = 0; t < 24; t++) x.fillRect(52 + t * ((TW - 104) / 23), 230, 2, t % 6 ? 8 : 18);
    };
    var fgeo = new T3.PlaneGeometry(FW, FH), fobjs = [];
    faces.forEach(function (f, k) {
      if (k > 3) return;
      var c = document.createElement("canvas"); c.width = TW; c.height = TH;
      var nTxt = ($(".n", f) || {}).textContent || String(k + 1).padStart(2, "0"), title = ($("b", f) || {}).textContent || "";
      paintFace(c, nTxt, title);
      var tex = canvasTex(c), m = new T3.Mesh(fgeo, new T3.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.4, metalness: 0.2, depthWrite: false }));
      var piv = new T3.Group(); piv.rotation.y = k * Math.PI / 2; m.position.z = SZ / 2 + 0.004; piv.add(m); cube.add(piv);
      fobjs.push({ c: c, tex: tex, n: nTxt, t: title });
    });
    var topC = document.createElement("canvas"); topC.width = topC.height = 512;
    var paintTop = function () {
      var x = topC.getContext("2d"); x.clearRect(0, 0, 512, 512);
      x.fillStyle = "rgba(194,65,43,.9)"; x.textAlign = "center"; x.textBaseline = "middle";
      x.font = 'italic 400 120px "EB Garamond", Georgia, serif'; x.fillText("C·C—P", 256, 256);
    };
    paintTop();
    var topTex = canvasTex(topC), top = new T3.Mesh(new T3.PlaneGeometry(1.4, 1.4), new T3.MeshStandardMaterial({ map: topTex, transparent: true, depthWrite: false, roughness: 0.3, metalness: 0.4 }));
    top.rotation.x = -Math.PI / 2; top.position.y = SZ / 2 + 0.004; cube.add(top);
    whenFonts(function () { if (S.dead) return; fobjs.forEach(function (o) { paintFace(o.c, o.n, o.t); o.tex.needsUpdate = true; }); paintTop(); topTex.needsUpdate = true; });
    var shadow = new T3.Mesh(new T3.PlaneGeometry(3.4, 3.4), new T3.MeshBasicMaterial({ map: softShadowTex(), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -SZ / 2 - 0.45; scene.add(shadow);
    S.onResize = function (w, h) {
      var t = Math.tan(cam.fov * DEG / 2), a = w / h, d = Math.max(3.9 / (2 * t), 3.4 / (2 * t * a));
      cam.position.set(0, 1.25, d); cam.lookAt(0, -0.1, 0);
    };
    S.onResize(S.w, S.h);
    var rot = { v: 0 }, mxy = 0, cur = 0, tilt = 0;
    var setOn = function (i) { lis.forEach(function (l, j) { l.classList.toggle("is-on", j === i); }); };
    setOn(0);
    ST.create({ trigger: cw, start: "top 75%", end: "bottom 30%", scrub: 0.8, onUpdate: function (s) {
      rot.v = s.progress * 3; var i = Math.min(3, Math.round(s.progress * 3)); if (i !== cur) { cur = i; setOn(i); }
    } });
    var rv = 0;
    S.onFrame = function (t) {
      rv += (rot.v - rv) * 0.08; tilt += (mxy - tilt) * 0.06;
      cube.rotation.y = -24 * DEG - rv * Math.PI / 2;
      cube.rotation.x = tilt * 0.35;
      cube.position.y = Math.sin(t * 0.9) * 0.08;
      var s = 1 - Math.sin(t * 0.9) * 0.06; shadow.scale.set(s, s, 1); shadow.material.opacity = 0.9 * s;
    };
    if (fine) on(cw, "pointermove", function (e) { var r = cw.getBoundingClientRect(); mxy = (e.clientY - r.top) / r.height - 0.5; });
    return true;
  }

  /* ---------- En-tête des pages : la pièce du dossier, une feuille vivante et son trombone ---------- */
  function sheetGL(ph) {
    var h1 = $("h1", ph);
    if (!h1) return;
    var fig = $(".ph-img", ph), fimg = fig && $("img", fig);
    var host = document.createElement("div"); host.className = "gl-sheet" + (fig ? " has-img" : ""); ph.appendChild(host);
    var S = GLScene(host, { fov: 28, near: 0.1, far: 50, exposure: 0.8 });
    S.cv.style.opacity = "0";
    var scene = S.scene, cam = S.cam;
    scene.environment = studioEnv(S.r);
    scene.add(new T3.HemisphereLight(0xffffff, 0x101010, 0.35));
    var key = new T3.DirectionalLight(0xfff0e2, 1.7); key.position.set(-4, 5, 5); scene.add(key);
    var rimL = new T3.DirectionalLight(0xffc9b8, 0.8); rimL.position.set(5, -1, -3); scene.add(rimL);
    var title = h1.textContent.replace(/\s+/g, " ").trim(), lab = ($(".ph .label", ph) || {}).textContent || "Culioli-Paoli";
    var SW = 2.1, SH = 2.97, CWp = 1240, CHp = 1754;
    var c = document.createElement("canvas"); c.width = CWp; c.height = CHp;
    var paint = function (im) {
      var x = c.getContext("2d");
      x.fillStyle = "#f3efe7"; x.fillRect(0, 0, CWp, CHp); grainFill(x, CWp, CHp, false, 5000);
      x.fillStyle = "#121212"; x.textBaseline = "alphabetic"; x.textAlign = "left";
      x.font = 'italic 400 64px "EB Garamond", Georgia, serif'; x.fillText("C·C—P", 110, 170);
      x.font = "500 22px Hanken Grotesk, Arial, sans-serif"; x.fillStyle = "#8d8a83";
      x.fillText("CHARLES CULIOLI-PAOLI · AVOCAT PÉNALISTE", 330, 160);
      x.fillRect(110, 210, CWp - 220, 2);
      x.fillStyle = "#c2412b"; x.font = "500 26px Hanken Grotesk, Arial, sans-serif"; x.fillText(lab.toUpperCase().split("").join(" ").slice(0, 70), 110, 300);
      var y0 = 300;
      if (im) { drawCover(x, im, 110, 340, CWp - 220, 640, 0.25); y0 = 980; }
      x.fillStyle = "#121212";
      var fs = im ? 84 : 116; x.font = '400 ' + fs + 'px "EB Garamond", Georgia, serif';
      var lines = wrapLines(x, title, CWp - 220);
      while (lines.length > 4 && fs > 60) { fs -= 6; x.font = '400 ' + fs + 'px "EB Garamond", Georgia, serif'; lines = wrapLines(x, title, CWp - 220); }
      lines.forEach(function (l, i) { x.fillText(l, 110, y0 + 60 + (i + 1) * fs * 1.02); });
      var ty = y0 + 60 + lines.length * fs * 1.02 + 80;
      x.fillStyle = "#c2412b"; x.fillRect(110, ty, 90, 4);
      x.fillStyle = "rgba(18,18,18,.12)";
      for (var r = 0, yy = ty + 70; yy < CHp - 200; r++, yy += 46) x.fillRect(110, yy, (CWp - 220) * (r % 5 === 4 ? 0.55 : 0.82 + ((r * 37) % 17) / 100), 12);
      x.fillStyle = "#8d8a83"; x.font = "500 22px Hanken Grotesk, Arial, sans-serif"; x.fillText("PARIS · ESSONNE", 110, CHp - 110);
      x.textAlign = "right"; x.fillText("1 / 1", CWp - 110, CHp - 110);
      x.strokeStyle = "rgba(194,65,43,.55)"; x.lineWidth = 4; x.beginPath(); x.arc(CWp - 230, CHp - 290, 92, 0, Math.PI * 2); x.stroke();
      x.beginPath(); x.arc(CWp - 230, CHp - 290, 78, 0, Math.PI * 2); x.lineWidth = 1.5; x.stroke();
      x.fillStyle = "rgba(194,65,43,.7)"; x.textAlign = "center"; x.font = 'italic 400 46px "EB Garamond", Georgia, serif'; x.fillText("C·C—P", CWp - 230, CHp - 276);
      x.textAlign = "left";
    };
    paint(null);
    var tex = canvasTex(c);
    var stack = new T3.Group(); scene.add(stack);
    var geo = new T3.PlaneGeometry(SW, SH, 36, 50), base = geo.attributes.position.array.slice();
    var frontM = new T3.MeshStandardMaterial({ map: tex, roughness: 0.82, envMapIntensity: 0.35, side: T3.FrontSide });
    var backM = new T3.MeshStandardMaterial({ color: 0xe6e0d4, roughness: 0.9, envMapIntensity: 0.3, side: T3.BackSide });
    var topSheet = new T3.Group(); topSheet.add(new T3.Mesh(geo, frontM), new T3.Mesh(geo, backM)); stack.add(topSheet);
    var plainM = new T3.MeshStandardMaterial({ color: 0xe9e4d9, roughness: 0.9, envMapIntensity: 0.3, side: T3.DoubleSide });
    [[0.09, -0.07, -0.035, 0.045], [-0.06, -0.12, -0.07, -0.04]].forEach(function (o) {
      var g2 = new T3.PlaneGeometry(SW, SH, 8, 10), p2 = g2.attributes.position;
      for (var i = 0; i < p2.count; i++) p2.setZ(i, Math.pow((SH / 2 - p2.getY(i)) / SH, 2) * 0.05);
      g2.computeVertexNormals();
      var m = new T3.Mesh(g2, plainM); m.position.set(o[0], o[1], o[2]); m.rotation.z = o[3]; stack.add(m);
    });
    /* trombone cinabre, modelé comme un fil continu */
    var pts = [], arcP = function (cx, cy, r, a0, a1) { for (var i = 0; i <= 14; i++) { var a = a0 + (a1 - a0) * i / 14; pts.push(new T3.Vector3(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0)); } };
    pts.push(new T3.Vector3(0, -0.28, 0)); arcP(0.15, 0.62, 0.15, Math.PI, 0); arcP(0.15, -0.42, 0.15, 0, -Math.PI);
    pts.push(new T3.Vector3(0, 0.02, 0)); pts.push(new T3.Vector3(0.0, 0.18, 0)); pts.push(new T3.Vector3(0.0, 0.48, 0));
    arcP(0.11, 0.48, 0.11, Math.PI, 0); pts.push(new T3.Vector3(0.22, -0.12, 0));
    var clipCurve = new T3.CatmullRomCurve3(pts, false, "centripetal");
    var clip = new T3.Mesh(new T3.TubeGeometry(clipCurve, 360, 0.016, 10, false), new T3.MeshStandardMaterial({ color: PAL.cin, metalness: 0.8, roughness: 0.25 }));
    clip.position.set(-SW / 2 + 0.3, SH / 2 - 0.3, 0.02); clip.scale.setScalar(0.62); stack.add(clip);
    var shadowM = new T3.MeshBasicMaterial({ map: softShadowTex(), transparent: true, depthWrite: false, opacity: 0.9 });
    var shadow = new T3.Mesh(new T3.PlaneGeometry(SW * 1.9, SH * 1.6), shadowM); shadow.position.set(0.2, -0.25, -0.35); stack.add(shadow);

    S.onResize = function (w, h) {
      var t = Math.tan(cam.fov * DEG / 2), a = w / h, d = Math.max(4.7 / (2 * t), 3.6 / (2 * t * a));
      cam.position.set(0, 0, d); cam.lookAt(0, 0, 0);
    };
    S.onResize(S.w, S.h);
    var mx = 0, my = 0, cx = 0, cy = 0, hv = 0, hvT = 0, scr = { v: 0 }, enter = { v: 0 }, local = new T3.Vector2(9, 9);
    var hitPlane = new T3.Mesh(new T3.PlaneGeometry(SW, SH), new T3.MeshBasicMaterial({ visible: false })); topSheet.add(hitPlane);
    var ray = new T3.Raycaster();
    on(ph, "pointermove", function (e) {
      var b = host.getBoundingClientRect();
      mx = (e.clientX - b.left) / b.width - 0.5; my = (e.clientY - b.top) / b.height - 0.5;
      ray.setFromCamera(new T3.Vector2(mx * 2, -my * 2), cam);
      var h = ray.intersectObject(hitPlane, false);
      if (h.length) { var p = topSheet.worldToLocal(h[0].point.clone()); local.set(p.x, p.y); hvT = 1; } else hvT = 0;
    });
    on(ph, "pointerleave", function () { mx = my = 0; hvT = 0; });
    var pos = geo.attributes.position;
    S.onFrame = function (t) {
      cx += (mx - cx) * 0.05; cy += (my - cy) * 0.05; hv += (hvT - hv) * 0.06;
      var curl = 0.18 + Math.sin(t * 0.5) * 0.06 + scr.v * 1.4;
      for (var i = 0; i < pos.count; i++) {
        var x = base[i * 3], y = base[i * 3 + 1], fromTop = (SH / 2 - y) / SH;
        var z = Math.sin(x * 1.7 + t * 0.9) * 0.03 * fromTop + Math.sin(y * 2.1 - t * 0.7) * 0.02 * fromTop;
        var u = (x / SW + 0.5) + (0.5 - y / SH) - 1.15; if (u > 0) z += curl * u * u * 1.8;
        var dx = x - local.x, dy = y - local.y; z -= 0.09 * hv * Math.exp(-(dx * dx + dy * dy) * 6);
        pos.setZ(i, z);
      }
      pos.needsUpdate = true; geo.computeVertexNormals();
      var e = enter.v;
      stack.rotation.set(-0.32 + cy * 0.18 + scr.v * 0.5, -0.5 + cx * 0.3 + (1 - e) * 0.6, 0.12 + (1 - e) * 0.2);
      stack.position.set(0.1, (1 - e) * -2.4 + Math.sin(t * 0.7) * 0.05 + scr.v * 1.2, 0);
    };
    var curIm = null;
    var reveal = function () { S.cv.style.opacity = "1"; G.to(enter, { v: 1, duration: 2.2, ease: EZ, delay: 0.2 }); };
    if (ST) ST.create({ trigger: ph, start: "top top", end: "bottom top", scrub: true, onUpdate: function (s) { scr.v = s.progress; } });
    if (fimg) {
      loadImg(fimg.currentSrc || fimg.src, function (I) { if (S.dead) return; curIm = I; paint(I); tex.needsUpdate = true; ph.classList.add("is-gl-img"); },
        function () { S.kill(); host.parentNode && host.parentNode.removeChild(host); });
    }
    whenFonts(function () { if (S.dead) return; paint(curIm); tex.needsUpdate = true; reveal(); });
    ph.classList.add("is-gl");
  }

  /* ==================== Blocs 3D ==================== */

  /* ---------- Pièces du dossier : des fiches bristol que l'on tire une à une au défilement ----------
     Le texte reste dans la liste HTML (référencement, lecteurs d'écran) ; la scène n'en est qu'une mise en volume. */
  function fichesGL(chap) {
    var ol = $("ol.pts", chap), head = $(".chap-head", chap);
    if (!ol || !head) return null;
    var lis = $$("li", ol).filter(function (li) { return li.parentNode === ol; }), n = lis.length;
    if (n < 2) return null;
    var host = document.createElement("div"); host.className = "gl-fiches"; host.setAttribute("aria-hidden", "true"); head.appendChild(host);
    var S = GLScene(host, { fov: 24, near: 0.5, far: 40, shadows: true, exposure: 1.02 });
    chap.classList.add("has-fiches");
    var dark = !!chap.closest(".dark"), scene = S.scene, cam = S.cam;
    scene.environment = studioEnv(S.r);
    scene.add(new T3.HemisphereLight(0xffffff, dark ? 0x1a1a1a : 0x8f877b, dark ? 0.45 : 0.7));
    var key = new T3.DirectionalLight(0xfff1e4, 1.15); key.position.set(-3, 4, 7); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 6;
    var kc = key.shadow.camera; kc.left = kc.bottom = -3.5; kc.right = kc.top = 3.5; kc.near = 1; kc.far = 20; scene.add(key);
    var rim = new T3.DirectionalLight(0xffd5c6, 0.5); rim.position.set(4, 2, -3); scene.add(rim);

    var CW = 2.3, CH = 1.5, TX = 1024, TY = Math.round(1024 * CH / CW);
    var rig = new T3.Group(); scene.add(rig); rig.rotation.x = -0.5;
    var ground = new T3.Mesh(new T3.PlaneGeometry(20, 20), new T3.ShadowMaterial({ opacity: dark ? 0.45 : 0.14 }));
    ground.position.z = -n * 0.012 - 0.05; ground.receiveShadow = true; rig.add(ground);
    var lab = (($(".label", head) || {}).textContent || "Pièces").trim();
    var cardGeo = new T3.ExtrudeGeometry(rrShape(CW, CH, 0.05), { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.003, bevelSegments: 1, curveSegments: 6 });
    var face = faceGeo(CW - 0.006, CH - 0.006, 0.05);
    var bodyM = new T3.MeshStandardMaterial({ color: 0xece6da, roughness: 0.9, envMapIntensity: 0.3 });

    var data = lis.map(function (li) {
      var c = li.cloneNode(true); $$(".todo", c).forEach(function (e) { e.parentNode.removeChild(e); });
      var b = $("b", c), title = b ? b.textContent.replace(/\s+/g, " ").trim() : "";
      if (b) b.parentNode.removeChild(b);
      return { title: title, desc: c.textContent.replace(/\s+/g, " ").trim(), tc: !!$(".todo", li) };
    });
    var paint = function (cv, k) {
      var d = data[k], x = cv.getContext("2d"), w = TX, h = TY;
      x.fillStyle = "#f7f4ee"; x.fillRect(0, 0, w, h); grainFill(x, w, h, false, 2600);
      x.fillStyle = "rgba(18,18,18,.07)"; for (var r = 0; r < 7; r++) x.fillRect(70, 250 + r * 62, w - 140, 2);
      x.fillStyle = "#c2412b"; x.fillRect(70, 150, w - 140, 3);
      x.textBaseline = "alphabetic"; x.textAlign = "left";
      x.font = "600 24px Hanken Grotesk, Arial, sans-serif"; x.fillText(("PIÈCE " + String(k + 1).padStart(2, "0")).split("").join(" "), 70, 112);
      x.textAlign = "right"; x.fillStyle = "#8d8a83"; x.font = "500 22px Hanken Grotesk, Arial, sans-serif";
      x.fillText(lab.toUpperCase().split("").join(" "), w - 70, 112); x.textAlign = "left";
      x.fillStyle = "#121212";
      var y = 240;
      if (d.title) {
        var fs = fitFont(x, d.title, w - 140, 74, 44, '400 %px "EB Garamond", Georgia, serif'); x.fillText(d.title, 70, y + fs * 0.4); y += fs + 40;
        x.fillStyle = "#4a4844"; x.font = "400 34px Hanken Grotesk, Arial, sans-serif";
        wrapLines(x, d.desc, w - 140).slice(0, 4).forEach(function (l, i) { x.fillText(l, 70, y + i * 50); });
      } else {
        var sz = 64, lines;
        do { x.font = '400 ' + sz + 'px "EB Garamond", Georgia, serif'; lines = wrapLines(x, d.desc, w - 140); sz -= 4; } while (lines.length > 5 && sz > 34);
        lines.slice(0, 6).forEach(function (l, i) { x.fillText(l, 70, y + 30 + i * (sz + 14)); });
      }
      if (d.tc) {
        x.save(); x.translate(w - 230, h - 90); x.rotate(-0.08); x.strokeStyle = "#c2412b"; x.setLineDash([8, 6]); x.lineWidth = 3;
        x.strokeRect(-150, -34, 300, 62); x.fillStyle = "#c2412b"; x.font = "600 22px Hanken Grotesk, Arial, sans-serif"; x.textAlign = "center"; x.fillText("À  C O N F I R M E R", 0, 6); x.restore();
      }
      x.fillStyle = "#8d8a83"; x.font = 'italic 400 40px "EB Garamond", Georgia, serif'; x.fillText("C·C—P", 70, h - 60);
    };
    var hash = function (k) { var s = Math.sin(k * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
    var cards = data.map(function (d, k) {
      var g = new T3.Group(); rig.add(g);
      var body = new T3.Mesh(cardGeo, bodyM); body.castShadow = body.receiveShadow = true; g.add(body);
      var cv = document.createElement("canvas"); cv.width = TX; cv.height = TY; paint(cv, k);
      var tex = canvasTex(cv), f = new T3.Mesh(face, new T3.MeshStandardMaterial({ map: tex, roughness: 0.86, envMapIntensity: 0.3 }));
      f.position.z = 0.0085; f.receiveShadow = true; g.add(f);
      g.userData = { cv: cv, tex: tex, k: k, rz: (hash(k) - 0.5) * 0.07, ox: (hash(k + 7) - 0.5) * 0.08 };
      return g;
    });
    whenFonts(function () { if (S.dead) return; cards.forEach(function (g) { paint(g.userData.cv, g.userData.k); g.userData.tex.needsUpdate = true; }); });

    S.onResize = function (w, h) {
      var t = Math.tan(cam.fov * DEG / 2), a = w / h, d = Math.max(2.5 / (2 * t), (CW + 0.7) / (2 * t * a));
      cam.position.set(0, -0.15, d); cam.lookAt(0, 0.15, 0);
    };
    S.onResize(S.w, S.h);
    var P = { t: 0, v: 0 }, intro = { v: 0 }, mx = 0, cx = 0, cur = -1;
    var sm = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    S.onFrame = function (time) {
      P.v += (P.t - P.v) * 0.08; cx += (mx - cx) * 0.05;
      rig.rotation.y = -0.12 + cx * 0.2 + Math.sin(time * 0.4) * 0.015;
      var p = P.v;
      cards.forEach(function (g) {
        var u = g.userData, k = u.k, dd = k - p, x, y, z, rz, rx = 0;
        if (dd >= 0) {                      /* en attente : la pile */
          x = u.ox + dd * 0.03; y = -dd * 0.035; z = -dd * 0.012; rz = u.rz * Math.min(1, dd);
        } else {
          var t = Math.min(1, -dd), zDone = -n * 0.012 - (p - k) * 0.002;
          var up = sm(t / 0.55), down = sm((t - 0.55) / 0.45);
          x = u.ox - 0.1 * up; y = lerp(lerp(0, 1.75, up), 0.46 + (n - k) * 0.012, down);
          z = lerp(lerp(0, 0.45, up), zDone, down); rz = lerp(0, -0.05 + u.rz, t); rx = -Math.sin(t * Math.PI) * 0.35;
        }
        var drop = (1 - sm(intro.v * 1.5 - k * 0.12)) * 2.4;
        g.position.set(x, y - drop * 0.4, z + drop);
        g.rotation.set(rx, 0, rz);
      });
      var c = Math.round(clamp(P.t, 0, n - 1));
      if (c !== cur) { cur = c; lis.forEach(function (li, i) { li.classList.toggle("is-on", i === c); }); }
    };
    on(S.cv, "pointermove", function (e) { var b = S.cv.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - 0.5; });
    on(S.cv, "pointerleave", function () { mx = 0; });
    var st = ST.create({ trigger: ol, start: "top 72%", end: "bottom 55%", onUpdate: function (s) { P.t = s.progress * (n - 1); } });
    lis.forEach(function (li, i) { on(li, "pointerenter", function () { P.t = i; }); });
    on(ol, "pointerleave", function () { P.t = st.progress * (n - 1); });
    ST.create({ trigger: chap, start: "top 80%", once: true, onEnter: function () { G.to(intro, { v: 1, duration: 2, ease: EZ }); } });
    return S;
  }

  /* ---------- Cachet de cire : le monogramme imprimé dans la cire, sur chaque bandeau de contact ---------- */
  function sealGL(band) {
    var wrap = $(".wrap", band) || band;
    var host = document.createElement("div"); host.className = "gl-seal"; host.setAttribute("aria-hidden", "true"); wrap.appendChild(host);
    var S = GLScene(host, { fov: 22, near: 0.5, far: 40, shadows: true, exposure: 1.05 });
    band.classList.add("has-seal");
    var scene = S.scene, cam = S.cam;
    scene.environment = studioEnv(S.r);
    scene.add(new T3.HemisphereLight(0xffffff, 0x1a1a1a, 0.2));
    var key = new T3.DirectionalLight(0xfff1e4, 1.15); key.position.set(-4, 5, 4); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0008; key.shadow.radius = 8;
    var kc = key.shadow.camera; kc.left = kc.bottom = -3; kc.right = kc.top = 3; kc.near = 1; kc.far = 20; scene.add(key);
    var rimL = new T3.DirectionalLight(0xffe2d6, 0.45); rimL.position.set(4, -1, 2); scene.add(rimL);

    var rig = new T3.Group(), seal = new T3.Group(); rig.add(seal); scene.add(rig);
    /* galette de cire : contour irrégulier, bord arrondi */
    var sh = new T3.Shape(), M = 96;
    for (var i = 0; i <= M; i++) {
      var a = i / M * Math.PI * 2, r = 1 + 0.035 * Math.sin(a * 7 + 1.3) + 0.022 * Math.sin(a * 13 + 0.4) + 0.018 * Math.sin(a * 3 + 0.5);
      if (i === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    var MP = T3.MeshPhysicalMaterial || T3.MeshStandardMaterial;
    var wax = new MP({ color: 0x2c0502, roughness: 0.45, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.25 });
    var blob = new T3.Mesh(new T3.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 6, curveSegments: 96 }), wax);
    blob.castShadow = blob.receiveShadow = true; seal.add(blob);
    var zTop = 0.1 + 0.1 + 0.002;
    var ring = new T3.Mesh(new T3.TorusGeometry(0.8, 0.032, 16, 120), wax); ring.position.z = zTop; seal.add(ring);
    /* empreinte : relief (bump) et couleur tirés du logo vectoriel de la page */
    var CS = 1024, colC = document.createElement("canvas"), bumpC = document.createElement("canvas");
    colC.width = colC.height = bumpC.width = bumpC.height = CS;
    var paintImprint = function () {
      var mono = document.getElementById("lg-m"), nameP = document.getElementById("lg-n"), ct = document.getElementById("lg-ct"), cb = document.getElementById("lg-cb");
      var cx2 = colC.getContext("2d"), bx = bumpC.getContext("2d");
      var g = cx2.createRadialGradient(CS * 0.4, CS * 0.35, 40, CS / 2, CS / 2, CS * 0.55);
      g.addColorStop(0, "#8f2a17"); g.addColorStop(1, "#5e190c"); cx2.fillStyle = g; cx2.fillRect(0, 0, CS, CS);
      bx.fillStyle = "#000"; bx.fillRect(0, 0, CS, CS);
      var draw = function (x, fill, blur) {
        x.save(); if (blur) x.filter = "blur(" + blur + "px)";
        x.fillStyle = fill; x.strokeStyle = fill; x.textAlign = "center"; x.textBaseline = "middle";
        /* inscription circulaire */
        x.font = "600 30px Hanken Grotesk, Arial, sans-serif";
        var txt = "AVOCAT PÉNALISTE · BARREAU DE PARIS · PARIS ET ESSONNE · ", R = CS * 0.4;
        for (var q = 0; q < txt.length; q++) {
          var an = q / txt.length * Math.PI * 2 - Math.PI / 2;
          x.save(); x.translate(CS / 2 + Math.cos(an) * R, CS / 2 + Math.sin(an) * R); x.rotate(an + Math.PI / 2); x.fillText(txt[q], 0, 0); x.restore();
        }
        x.lineWidth = 4; x.beginPath(); x.arc(CS / 2, CS / 2, CS * 0.355, 0, Math.PI * 2); x.stroke();
        if (mono && window.Path2D) {
          var bb = { x: 0, y: -380, width: 1400, height: 380 }, rr = ct && ct.firstChild;
          if (rr) { var ry = +rr.getAttribute("y") + 60; bb = { x: +rr.getAttribute("x") + 40, y: ry, width: +rr.getAttribute("width") - 80, height: -ry }; }
          var s = CS * 0.5 / bb.width;
          x.translate(CS / 2 - (bb.x + bb.width / 2) * s, CS / 2 - (bb.y + bb.height / 2) * s); x.scale(s, s);
          var clipR = function (el) { var r = el && el.firstChild; if (!r) return false; x.beginPath(); x.rect(+r.getAttribute("x"), +r.getAttribute("y"), +r.getAttribute("width"), +r.getAttribute("height")); return true; };
          var mp = new Path2D(mono.getAttribute("d"));
          [ct, cb].forEach(function (c) { x.save(); if (clipR(c)) x.clip(); x.fill(mp); x.restore(); });
          if (nameP) x.fill(new Path2D(nameP.getAttribute("d")));
        }
        x.restore();
      };
      draw(cx2, "rgba(255,190,170,.12)", 0);
      draw(bx, "#fff", 2.5);
    };
    paintImprint();
    var colT = canvasTex(colC), bumpT = canvasTex(bumpC, false);
    var imprint = new T3.Mesh(new T3.CircleGeometry(0.78, 96), new MP({ map: colT, bumpMap: bumpT, bumpScale: 0.018, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.35, envMapIntensity: 0.45 }));
    imprint.position.z = zTop - 0.001; imprint.receiveShadow = true; seal.add(imprint);
    whenFonts(function () { if (S.dead) return; paintImprint(); colT.needsUpdate = bumpT.needsUpdate = true; });
    /* rubans de satin noir sous le cachet */
    var satin = new T3.MeshStandardMaterial({ color: 0x020202, roughness: 0.7, metalness: 0, envMapIntensity: 0.06 });
    [-0.42, 0.36].forEach(function (rz, j) {
      var rb = new T3.Mesh(new T3.BoxGeometry(0.36, 3.4, 0.012), satin); rb.position.set(j ? 0.25 : -0.25, -1.1, -0.03); rb.rotation.z = rz;
      rb.castShadow = rb.receiveShadow = true; rig.add(rb);
    });
    var ground = new T3.Mesh(new T3.PlaneGeometry(20, 20), new T3.ShadowMaterial({ opacity: 0.5 }));
    ground.position.z = -0.05; ground.receiveShadow = true; rig.add(ground);

    S.onResize = function (w, h) {
      var t = Math.tan(cam.fov * DEG / 2), a = w / h, d = Math.max(3.2 / (2 * t), 3 / (2 * t * a));
      cam.position.set(0, -0.2, d); cam.lookAt(0, -0.2, 0);
    };
    S.onResize(S.w, S.h);
    var intro = { v: 0 }, mx = 0, my = 0, cx = 0, cy = 0;
    S.onFrame = function (time) {
      cx += (mx - cx) * 0.05; cy += (my - cy) * 0.05;
      rig.rotation.x = -0.32 - cy * 0.3; rig.rotation.y = cx * 0.45 + Math.sin(time * 0.4) * 0.05;
      var e = intro.v;
      seal.position.z = (1 - e) * 2.2; seal.rotation.z = (1 - e) * -0.9 + Math.sin(time * 0.3) * 0.02;
      var squash = Math.max(0, Math.sin(clamp((e - 0.82) / 0.18, 0, 1) * Math.PI)) * 0.08;
      seal.scale.set(1 + squash, 1 + squash, 1 - squash * 2);
    };
    on(window, "pointermove", function (e) { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; });
    G.set(intro, { v: 0 });
    ST.create({ trigger: band, start: "top 70%", once: true, onEnter: function () { G.to(intro, { v: 1, duration: 1.3, ease: "power3.in" }); } });
    return S;
  }

  /* ---------- Cadran de la garde à vue : une aiguille qui avance avec les heures ---------- */
  function clockGL(sec) {
    var left = $(".hours-left", sec), lis = $$(".hours-list li", sec), note = $(".hours-note", sec);
    if (!left || !lis.length) return null;
    var host = document.createElement("div"); host.className = "gl-clock"; host.setAttribute("aria-hidden", "true");
    left.insertBefore(host, note || null);
    var S = GLScene(host, { fov: 22, near: 0.5, far: 40, shadows: true, exposure: 1.05 });
    sec.classList.add("is-gl");
    var scene = S.scene, cam = S.cam;
    scene.environment = studioEnv(S.r);
    scene.add(new T3.HemisphereLight(0xffffff, 0x8f877b, 0.6));
    var key = new T3.DirectionalLight(0xfff1e4, 1.3); key.position.set(-3, 4, 6); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.radius = 6;
    var kc = key.shadow.camera; kc.left = kc.bottom = -3; kc.right = kc.top = 3; kc.near = 1; kc.far = 20; scene.add(key);
    var rim = new T3.DirectionalLight(0xffd5c6, 0.6); rim.position.set(4, 2, -3); scene.add(rim);
    var rig = new T3.Group(); scene.add(rig);

    var HV = [], prev = 0;
    lis.forEach(function (li, i) {
      var k = (li.getAttribute("data-k") || "").toLowerCase(), m = k.match(/([\d.,]+)\s*(h|min)/), v;
      if (m) v = parseFloat(m[1].replace(",", ".")) / (m[2] === "min" ? 60 : 1); else v = i === lis.length - 1 ? 48 : prev + 1.5;
      HV.push(v); prev = v;
    });
    var body = new T3.Mesh(new T3.CylinderGeometry(1.2, 1.24, 0.16, 128), new T3.MeshStandardMaterial({ color: 0x0d0d0d, metalness: 0.35, roughness: 0.28, envMapIntensity: 0.6 }));
    body.rotation.x = Math.PI / 2; body.position.z = -0.08; body.castShadow = true; rig.add(body);
    var bezel = new T3.Mesh(new T3.TorusGeometry(1.2, 0.055, 20, 128), new T3.MeshStandardMaterial({ color: 0xbdbdbd, metalness: 1, roughness: 0.22 }));
    bezel.position.z = 0.01; rig.add(bezel);
    var DC = 1024, dc = document.createElement("canvas"); dc.width = dc.height = DC;
    var paintDial = function () {
      var x = dc.getContext("2d"), c = DC / 2;
      x.fillStyle = "#121212"; x.fillRect(0, 0, DC, DC); grainFill(x, DC, DC, true, 1500);
      for (var hh = 0; hh < 48; hh++) {
        var a = hh / 48 * Math.PI * 2 - Math.PI / 2, major = hh % 6 === 0, r1 = c * 0.93, r2 = c * (major ? 0.8 : 0.86);
        x.strokeStyle = major ? "#f1ede4" : "rgba(241,237,228,.45)"; x.lineWidth = major ? 6 : 3;
        x.beginPath(); x.moveTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); x.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2); x.stroke();
        if (major) {
          x.fillStyle = hh === 24 || hh === 0 ? "#c2412b" : "#f1ede4"; x.font = '400 64px "EB Garamond", Georgia, serif'; x.textAlign = "center"; x.textBaseline = "middle";
          x.fillText(hh === 0 ? "48" : String(hh), c + Math.cos(a) * c * 0.67, c + Math.sin(a) * c * 0.67);
        }
      }
      x.fillStyle = "rgba(241,237,228,.55)"; x.font = "500 22px Hanken Grotesk, Arial, sans-serif"; x.textAlign = "center";
      x.fillText("G A R D E   À   V U E", c, c - 150);
    };
    paintDial();
    var dialT = canvasTex(dc);
    var dial = new T3.Mesh(new T3.CircleGeometry(1.15, 128), new T3.MeshStandardMaterial({ map: dialT, color: 0x8a8a8a, roughness: 0.4, metalness: 0.1, envMapIntensity: 0.15 }));
    dial.position.z = 0.002; dial.receiveShadow = true; rig.add(dial);
    /* lecture au centre : l'étape en cours */
    var LC = document.createElement("canvas"); LC.width = 512; LC.height = 160;
    var paintLabel = function (t) {
      var x = LC.getContext("2d"); x.clearRect(0, 0, 512, 160);
      x.fillStyle = "#f1ede4"; x.textAlign = "center"; x.textBaseline = "middle";
      fitFont(x, t, 470, 96, 40, '400 %px "EB Garamond", Georgia, serif'); x.fillText(t, 256, 84);
    };
    var labT = canvasTex(LC), labM = new T3.MeshBasicMaterial({ map: labT, transparent: true, toneMapped: false });
    var label = new T3.Mesh(new T3.PlaneGeometry(0.9, 0.28), labM); label.position.set(0, -0.42, 0.012); rig.add(label);
    /* secteur écoulé */
    var arcM = new T3.MeshBasicMaterial({ color: PAL.cin, transparent: true, opacity: 0.9, toneMapped: false }), arc = null, arcV = -1;
    var setArc = function (v) {
      if (Math.abs(v - arcV) < 0.02) return; arcV = v;
      if (arc) { rig.remove(arc); arc.geometry.dispose(); }
      var len = Math.max(0.001, v / 48 * Math.PI * 2);
      arc = new T3.Mesh(new T3.RingGeometry(1.0, 1.06, 160, 1, Math.PI / 2 - len, len), arcM); arc.position.z = 0.006; rig.add(arc);
    };
    var hand = new T3.Group(); hand.position.z = 0.05; rig.add(hand);
    var handM = new T3.MeshStandardMaterial({ color: PAL.cin, metalness: 0.5, roughness: 0.3 });
    var hb = new T3.Mesh(new T3.BoxGeometry(0.045, 0.98, 0.02), handM); hb.position.y = 0.38; hb.castShadow = true; hand.add(hb);
    var tail = new T3.Mesh(new T3.BoxGeometry(0.06, 0.22, 0.02), handM); tail.position.y = -0.12; hand.add(tail);
    var cap = new T3.Mesh(new T3.CylinderGeometry(0.07, 0.07, 0.05, 32), new T3.MeshStandardMaterial({ color: 0xc9c9c9, metalness: 1, roughness: 0.2 }));
    cap.rotation.x = Math.PI / 2; cap.position.z = 0.07; rig.add(cap);
    var glass = new T3.Mesh(new T3.SphereGeometry(3, 64, 16, 0, Math.PI * 2, 0, 0.41), new (T3.MeshPhysicalMaterial || T3.MeshStandardMaterial)({ color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.12, envMapIntensity: 1.6, depthWrite: false }));
    glass.rotation.x = Math.PI / 2; glass.position.z = -2.68; rig.add(glass);
    var ground = new T3.Mesh(new T3.PlaneGeometry(20, 20), new T3.ShadowMaterial({ opacity: 0.16 }));
    ground.position.z = -0.17; ground.receiveShadow = true; rig.add(ground);
    whenFonts(function () { if (S.dead) return; paintDial(); dialT.needsUpdate = true; paintLabel(curL); labT.needsUpdate = true; });

    S.onResize = function (w, h) {
      var t = Math.tan(cam.fov * DEG / 2), a = w / h, d = Math.max(2.9 / (2 * t), 2.9 / (2 * t * a));
      cam.position.set(0, 0, d); cam.lookAt(0, 0, 0);
    };
    S.onResize(S.w, S.h);
    var P = { t: 0, v: 0 }, mx = 0, my = 0, cx = 0, cy = 0, curI = -1, curL = lis[0].getAttribute("data-k") || "";
    paintLabel(curL);
    var sm = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    S.onFrame = function (time) {
      P.v += (P.t - P.v) * 0.08; cx += (mx - cx) * 0.05; cy += (my - cy) * 0.05;
      rig.rotation.y = -0.28 + cx * 0.3; rig.rotation.x = -0.18 - cy * 0.2 + Math.sin(time * 0.5) * 0.01;
      var f = clamp(P.v, 0, lis.length - 1), i = Math.floor(f), fr = f - i, j = Math.min(i + 1, lis.length - 1);
      var v = HV[i] + (HV[j] - HV[i]) * sm((fr - 0.5) / 0.5);
      hand.rotation.z = -v / 48 * Math.PI * 2; setArc(v);
      var ci = Math.round(f);
      if (ci !== curI) { curI = ci; curL = lis[ci].getAttribute("data-k") || ""; paintLabel(curL); labT.needsUpdate = true; }
    };
    on(window, "pointermove", function (e) { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; });
    sec.__clock = function (progress) { P.t = progress * (lis.length - 1); };
    var cm = G.matchMedia();
    cm.add("(max-width: 900px)", function () {
      ST.create({ trigger: $(".hours-list", sec), start: "top 70%", end: "bottom 50%", onUpdate: function (s) { P.t = s.progress * (lis.length - 1); } });
    });
    off.push(function () { cm.revert(); });
    return S;
  }

  /* ---------- Logo de l'en-tête : le monogramme s'entrouvre au survol ---------- */
  function logoPulse(svg) {
    if (!svg || !motion) return;
    var top = $(".lg-top", svg), bot = $(".lg-bot", svg), nm = $(".lg-n, .lg-r", svg);
    G.killTweensOf([top, bot, nm]);
    G.timeline()
      .to(top, { y: -70, duration: 0.35, ease: "power3.out" }, 0)
      .to(bot, { y: 70, duration: 0.35, ease: "power3.out" }, 0)
      .to(nm, { scaleX: 1.15, transformOrigin: "50% 50%", duration: 0.35, ease: "power3.out" }, 0)
      .to([top, bot], { y: 0, duration: 0.7, ease: EZ }, 0.4)
      .to(nm, { scaleX: 1, duration: 0.7, ease: EZ }, 0.4);
  }

  /* ---------- Bibliothèque des publications : des ouvrages reliés que l'on tire du rayon ----------
     Les fiches HTML restent la source (titres, liens) ; le rayon n'en est qu'une mise en volume. */
  function shelfGL(sec) {
    var stage = $(".shelf-stage", sec), cards = $$(".blog-grid .art");
    if (!stage || !cards.length) return null;
    var host = document.createElement("div"); host.className = "gl-shelf"; host.setAttribute("aria-hidden", "true"); stage.appendChild(host);
    var S = GLScene(host, { fov: 22, near: 0.5, far: 60, shadows: true, exposure: 1.05 });
    sec.classList.add("is-gl");
    var scene = S.scene, cam = S.cam;
    scene.environment = studioEnv(S.r);
    scene.add(new T3.HemisphereLight(0xffffff, 0x1a1a1a, 0.4));
    var key = new T3.DirectionalLight(0xfff1e4, 1.25); key.position.set(-4, 6, 6); key.castShadow = true;
    key.shadow.mapSize.set(2048, 1024); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
    var kc = key.shadow.camera; kc.left = -6; kc.right = 6; kc.bottom = -3; kc.top = 4; kc.near = 1; kc.far = 25; scene.add(key);
    var rim = new T3.DirectionalLight(0xffd5c6, 0.7); rim.position.set(5, 3, -4); scene.add(rim);

    var data = cards.map(function (el) {
      return { title: (($("h3", el) || {}).textContent || "").trim(), theme: (($(".meta .label", el) || {}).textContent || "").trim(),
        mins: (($(".mono-num", el) || {}).textContent || "").trim(), href: el.getAttribute("href"), c: el.getAttribute("data-c") || "", soon: el.classList.contains("is-soon") };
    });
    /* teintes en espace linéaire : encre, papier, cinabre, minéral */
    var TONES = { procedure: [0x020202, "#f1ede4"], peines: [0xd8cdbb, "#121212"], international: [0x7a0c05, "#f1ede4"], affaires: [0x100e0c, "#f1ede4"], cyber: [0x030303, "#c2412b"] };
    var hash = function (k) { var s = Math.sin(k * 57.3 + 1.7) * 43758.5; return s - Math.floor(s); };
    var pageM = new T3.MeshStandardMaterial({ color: 0xe6ddcc, roughness: 0.95, envMapIntensity: 0.2 });
    var rig = new T3.Group(); scene.add(rig);
    var SW = 192, SH = 1024, x0 = 0, books = [];
    var paintSpine = function (cv, d, k, tone) {
      var x = cv.getContext("2d"), w = SW, h = SH, ink = tone[1];
      x.fillStyle = "#" + ("000000" + (d.bg || "141414")).slice(-6); x.fillRect(0, 0, w, h);
      grainFill(x, w, h, ink !== "#121212", 900);
      x.fillStyle = ink; x.globalAlpha = 0.7; x.fillRect(18, 70, w - 36, 3); x.fillRect(18, 82, w - 36, 1); x.fillRect(18, h - 86, w - 36, 1); x.fillRect(18, h - 74, w - 36, 3); x.globalAlpha = 1;
      x.save(); x.translate(w / 2 + 6, h - 170); x.rotate(-Math.PI / 2);
      x.textAlign = "left"; x.textBaseline = "middle"; x.fillStyle = ink;
      var fs = fitFont(x, d.title, h - 330, 58, 30, '400 %px "EB Garamond", Georgia, serif');
      if (x.measureText(d.title).width > h - 330) {
        var ws = d.title.split(" "), half = Math.ceil(ws.length / 2);
        fitFont(x, ws.slice(0, half).join(" "), h - 330, 44, 24, '400 %px "EB Garamond", Georgia, serif');
        x.fillText(ws.slice(0, half).join(" "), 0, -26); x.fillText(ws.slice(half).join(" "), 0, 26);
      } else x.fillText(d.title, 0, 0);
      x.restore();
      x.fillStyle = ink; x.globalAlpha = 0.75; x.textAlign = "center"; x.font = "600 18px \"Hanken Grotesk\", Arial, sans-serif";
      x.fillText(String(k + 1).padStart(2, "0"), w / 2, 130);
      x.font = 'italic 400 34px "EB Garamond", Georgia, serif'; x.fillText("C·C—P", w / 2, h - 120); x.globalAlpha = 1;
    };
    data.forEach(function (d, k) {
      var tone = TONES[d.c] || TONES.procedure;
      var th = 0.24 + hash(k) * 0.12, hg = 1.6 + hash(k + 3) * 0.42, dp = 1.1;
      var c = new T3.Color(tone[0]); d.bg = Math.round(Math.pow(c.r, 1 / 2.2) * 255).toString(16).padStart(2, "0") + Math.round(Math.pow(c.g, 1 / 2.2) * 255).toString(16).padStart(2, "0") + Math.round(Math.pow(c.b, 1 / 2.2) * 255).toString(16).padStart(2, "0");
      var cv = document.createElement("canvas"); cv.width = SW; cv.height = SH; paintSpine(cv, d, k, tone);
      var tex = canvasTex(cv);
      var coverM = new T3.MeshStandardMaterial({ color: tone[0], roughness: 0.6, metalness: 0.02, envMapIntensity: 0.15 });
      var spineM = new T3.MeshStandardMaterial({ map: tex, roughness: 0.55, envMapIntensity: 0.15 });
      var mesh = new T3.Mesh(new T3.BoxGeometry(th, hg, dp), [coverM, coverM, pageM, pageM, spineM, pageM]);
      mesh.position.y = hg / 2; mesh.castShadow = mesh.receiveShadow = true;
      var g = new T3.Group(); g.add(mesh); rig.add(g);
      g.position.x = x0 + th / 2; x0 += th + 0.012;
      g.userData = { k: k, out: 0, cv: cv, tex: tex, tone: tone, base: g.position.x, lean: 0 };
      books.push(g);
    });
    var totalW = x0;
    rig.position.x = -totalW / 2;
    /* serre-livres en métal cinabre et rayon laqué */
    var endM = new T3.MeshStandardMaterial({ color: 0x6b0b04, metalness: 0.7, roughness: 0.3 });
    [-0.09, totalW + 0.09].forEach(function (bx, j) {
      var v = new T3.Mesh(new T3.BoxGeometry(0.04, 1.1, 0.9), endM); v.position.set(bx + (j ? 0.02 : -0.02), 0.55, 0); v.castShadow = true; rig.add(v);
      var hz = new T3.Mesh(new T3.BoxGeometry(0.4, 0.03, 0.9), endM); hz.position.set(bx + (j ? -0.2 : 0.2), 0.015, 0); rig.add(hz);
    });
    var plank = new T3.Mesh(new T3.BoxGeometry(totalW + 2.2, 0.14, 1.7), new T3.MeshStandardMaterial({ color: 0x020202, roughness: 0.4, metalness: 0.1, envMapIntensity: 0.15 }));
    plank.position.set(totalW / 2, -0.07, 0.05); plank.receiveShadow = true; rig.add(plank);
    whenFonts(function () { if (S.dead) return; books.forEach(function (g, k) { paintSpine(g.userData.cv, data[k], k, g.userData.tone); g.userData.tex.needsUpdate = true; }); });

    S.onResize = function (w, h) {
      var t = Math.tan(cam.fov * DEG / 2), a = w / h, d = Math.max(2.9 / (2 * t), (totalW + 1.4) / (2 * t * a));
      cam.position.set(0, 1.5, d); cam.lookAt(0, 0.8, 0);
    };
    S.onResize(S.w, S.h);

    var card = $(".shelf-card", sec), cLab = card && $(".label", card), cB = card && $("b", card), cA = card && $("a", card);
    var setCard = function (k) {
      if (!card) return; var d = data[k];
      cLab.textContent = d.theme + (d.mins ? " · " + d.mins : ""); cB.textContent = d.title;
      if (d.href && !d.soon) { cA.setAttribute("href", d.href); cA.firstChild.nodeValue = "Lire "; cA.removeAttribute("aria-disabled"); }
      else { cA.setAttribute("href", "#publications"); cA.firstChild.nodeValue = "À paraître "; cA.setAttribute("aria-disabled", "true"); }
      if (motion) G.fromTo(card.children, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: D.s, stagger: 0.04, ease: EZ, overwrite: true });
    };
    var hov = -1, sel = 0, intro = { v: 0 }, mx = 0, cx = 0;
    setCard(0);
    S.onFrame = function (time) {
      cx += (mx - cx) * 0.05;
      rig.rotation.y = cx * 0.12 + Math.sin(time * 0.3) * 0.01;
      books.forEach(function (g) {
        var u = g.userData, target = u.k === hov ? 1 : 0;
        u.out += (target - u.out) * 0.12;
        var drop = (1 - clamp(intro.v * 1.8 - u.k * 0.06, 0, 1));
        g.position.z = u.out * 0.5;
        g.position.y = u.out * 0.06 + drop * 2.4;
        g.rotation.x = u.out * 0.12;
      });
    };
    var ray = new T3.Raycaster();
    var hitK = function (e) {
      ray.setFromCamera(S.ndc(e), cam);
      var h = ray.intersectObjects(books, true);
      for (var i = 0; i < h.length; i++) { var o = h[i].object; while (o && !(o.userData && o.userData.base !== undefined)) o = o.parent; if (o) return o.userData.k; }
      return -1;
    };
    on(S.cv, "pointermove", function (e) {
      var b = S.cv.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - 0.5;
      if (e.pointerType !== "mouse") return;
      var k = hitK(e); S.cv.style.cursor = k >= 0 ? "pointer" : "";
      if (k !== hov) { hov = k; if (k >= 0) { sel = k; setCard(k); } }
    });
    on(S.cv, "pointerleave", function () { hov = -1; mx = 0; });
    on(S.cv, "click", function (e) {
      var k = hitK(e); if (k < 0) return;
      if (e.pointerType !== "mouse" && k !== sel) { sel = k; hov = k; setCard(k); return; }
      var d = data[k]; if (d.href && !d.soon && cA) cA.click();
    });
    ST.create({ trigger: sec, start: "top 75%", once: true, onEnter: function () { G.to(intro, { v: 1, duration: 2.2, ease: EZ }); } });
    return S;
  }

  /* ---------- Roue des expertises ---------- */
  $$(".wheel-sec").forEach(function (sec) {
    if (!motion) return;
    var wheel = $(".wheel", sec), items = $$(".wheel-item", sec), stage = $(".wheel-stage", sec), n = items.length, step = glOK ? 360 / n : Math.min(360 / n, 24);
    var cnt = $(".wheel-count b", sec), wdN = $(".wd-n", sec), wdT = $(".wd-t", sec), wdP = $(".wd-p", sec), wdA = $(".wd-a", sec);
    var idxBtns = $$(".wheel-index button", sec), hovT = null;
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
      idxBtns.forEach(function (b, k) { b.classList.toggle("is-on", k === i); b.setAttribute("aria-current", k === i ? "true" : "false"); });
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
    idxBtns.forEach(function (b, k) {
      on(b, "click", function () {
        clearTimeout(hovT); goTo(k);
        if (window.innerWidth < 901) { if (lenis) lenis.scrollTo(stage, { offset: -90, duration: 1 }); else stage.scrollIntoView({ behavior: "smooth", block: "center" }); }
      });
      on(b, "pointerenter", function (e) { if (e.pointerType !== "mouse") return; clearTimeout(hovT); hovT = setTimeout(function () { goTo(k); }, 140); });
      on(b, "pointerleave", function () { clearTimeout(hovT); });
    });
    off.push(function () { mmw.revert(); });
    if (glOK) drum = foldersGL(sec, stage, items, step, function (k) {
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
    var mg = glOK ? mapGL(m3, { pick: function (z, j) { var nd = $$('.plate[data-zone="' + z + '"] .needle', m3)[j]; if (nd) setCard(nd); } }, { zone: m3.getAttribute("data-zone") || "p" }) : null;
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

  /* ---------- Cartes du cabinet ---------- */
  var deckEl = $(".deck");
  var dg = (deckEl && glOK) ? bookGL($(".deck-sec"), $(".deck-stage"), $$(".dk-card", deckEl)) : null;
  if (deckEl && !dg) {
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
    if (glOK && cubeGL(cw, lis)) return;
    cw.classList.add("is-live");
    var setOn = function (i) { lis.forEach(function (l, j) { l.classList.toggle("is-on", j === i); }); };
    setOn(0);
    G.set(cube, { rotationX: -14, rotationY: -24 });
    G.to(cube, { rotationY: -24 - 270, ease: "none", scrollTrigger: { trigger: cw, start: "top 75%", end: "bottom 30%", scrub: 0.8,
      onUpdate: function (s) { setOn(Math.min(3, Math.round(s.progress * 3))); } } });
    if (fine) on(cw, "pointermove", function (e) { var r = cw.getBoundingClientRect(); G.to(cube, { rotationX: -14 + ((e.clientY - r.top) / r.height - 0.5) * -20, duration: D.m, ease: EZ, overwrite: "auto" }); });
  });

  if (glOK && $(".hero")) heroGL($(".hero"));
  var atl = $("[data-atlas]");
  if (glOK && atl && atl.__hot && $(".geo3d-data", atl)) {
    var amg = mapGL(atl, { pick: function (z, j) { var li = $$('.atlas-list[data-zone="' + z + '"] li', atl)[j]; if (li) atl.__hot(li.getAttribute("data-pin")); } }, { stage: $(".atlas-stage", atl) });
    if (amg) {
      ST.create({ trigger: atl, start: "top 75%", once: true, onEnter: amg.intro });
      $$(".atlas-list", atl).forEach(function (l) { $$("li", l).forEach(function (li, j) { on(li, "pointerenter", function () { amg.hot(j); }); on(li, "focus", function () { amg.hot(j); }); }); });
      atl.__tabs.forEach(function (t) { on(t, "click", function () { amg.zone(t.getAttribute("data-zone")); }); });
    }
  }
  if (glOK) $$(".ph").forEach(sheetGL);
  if (glOK) {
    $$(".chap").forEach(function (c) { if ($("ol.pts", c)) fichesGL(c); });
    $$(".cta-band").forEach(sealGL);
    var hs = $(".hours"); if (hs) clockGL(hs);
    var shs = $(".shelf-sec"); if (shs) shelfGL(shs);
  }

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
          onUpdate: function (st) { setHour(Math.min(hl.length - 1, Math.floor(st.progress * hl.length))); hbar.style.width = (st.progress * 100) + "%"; if (hours.__clock) hours.__clock(Math.min(1, st.progress * hl.length / (hl.length - 1) - 0.5 / (hl.length - 1))); } });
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
        logoIn($(".site-header .logo-ccp"), 0.2);
        var tl = G.timeline();
        if (heroImg) tl.to(heroImg, { scale: 1, opacity: 1, duration: 2.2, ease: EZ }, 0);
        tl.to(letters, { yPercent: 0, rotationX: 0, opacity: 1, duration: 1.3, stagger: 0.035, ease: EZ }, 0.15)
          .to(subs, { y: 0, opacity: 1, duration: 1.1, stagger: 0.08, ease: EZ }, 0.6);
      };
      if ($(".hero-portrait img")) G.to(".hero-portrait img", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    }
  }

  /* ---------- Logo CCP : le monogramme se fend pour laisser passer le nom ---------- */
  function logoIn(svg, delay) {
    if (!svg || !motion) return null;
    var top = $(".lg-top", svg), bot = $(".lg-bot", svg), nm = $(".lg-n, .lg-r", svg), sb = $(".lg-s", svg);
    var half = 30;
    try { var r = $("#lg-cb").firstChild, t = $("#lg-ct").firstChild; half = (+r.getAttribute("y") - (+t.getAttribute("y") + +t.getAttribute("height"))) / 2; } catch (e) {}
    G.set([top, bot], { opacity: 0 });
    G.set(top, { y: half + 40 }); G.set(bot, { y: -half + 40 });
    G.set(nm, { opacity: 0, scaleX: 0.86, transformOrigin: "50% 50%" });
    if (sb) G.set(sb, { opacity: 0, y: 14 });
    return G.timeline({ delay: delay || 0 })
      .to([top, bot], { opacity: 1, duration: 0.7, ease: EZ }, 0)
      .to(top, { y: half, duration: 0.8, ease: EZX }, 0)
      .to(bot, { y: -half, duration: 0.8, ease: EZX }, 0)
      .to([top, bot], { y: 0, duration: 0.9, ease: EZI }, 0.85)
      .to(nm, { opacity: 1, scaleX: 1, duration: 0.9, ease: EZX }, 1.05)
      .to(sb || {}, { opacity: 1, y: 0, duration: 0.7, ease: EZX }, 1.35);
  }

  var footLogo = $(".foot-logo .logo-ccp");
  if (footLogo && motion && window.ScrollTrigger) {
    var flt = logoIn(footLogo, 0);
    if (flt) { flt.pause(); ST.create({ trigger: footLogo, start: "top 92%", once: true, onEnter: function () { flt.play(); } }); off.push(function () { flt.kill(); }); }
  }

  /* ---------- Préchargement et rideau d'arrivée ---------- */
  var pre = $(".preloader");
  var firstVisit = !store.get("ccp-visited") && !window.__visited;
  if (pre && firstVisit && motion) {
    window.__visited = true; store.set("ccp-visited", "1");
    var count = $(".pl-count", pre), bar = $(".pl-bar i", pre);
    var pics = $$("img").filter(function (i) { return !i.loading || i.loading !== "lazy"; }).slice(0, 6);
    var loaded = 0, target = { v: 0 }, shown = { v: 0 };
    var settle = function () { loaded++; };
    pics.forEach(function (i) { if (i.complete) settle(); else { i.addEventListener("load", settle, { once: true }); i.addEventListener("error", settle, { once: true }); } });
    var plTl = logoIn($(".logo-ccp", pre), 0.15);
    var start = performance.now();
    var tick = function () {
      var t = Math.min((performance.now() - start) / 2300, 1), ratio = pics.length ? loaded / pics.length : 1;
      target.v = Math.min(t, ratio * 0.6 + t * 0.4) * 100;
      if (performance.now() - start > 3200) target.v = 100;
      shown.v += (target.v - shown.v) * 0.12;
      if (target.v >= 100 && shown.v > 99.4) shown.v = 100;
      count.textContent = String(Math.round(shown.v)).padStart(3, "0");
      bar.style.transform = "scaleX(" + shown.v / 100 + ")";
      if (shown.v < 100 || (plTl && plTl.progress() < 1)) requestAnimationFrame(tick); else leave();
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

  /* en-tête : état « défilé » (fond papier au-delà de l'ouverture) */
  (function () {
    var f = function () { root.classList.toggle("is-scrolled", (window.scrollY || 0) > 60); };
    if (window.__dScrollOff) window.__dScrollOff();
    window.addEventListener("scroll", f, { passive: true }); f();
    window.__dScrollOff = function () { window.removeEventListener("scroll", f); };
  })();

  window.__siteDestroy = function () {
    off.forEach(function (f) { try { f(); } catch (e) {} });
    off = [];
    if (ST) ST.getAll().forEach(function (t) { t.kill(); });
    if (G) G.killTweensOf("*");
  };
})();
