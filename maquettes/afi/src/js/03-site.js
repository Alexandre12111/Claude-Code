/* =====================================================================
   Site : en-tête, menus, pages, formulaires, carte, filtres, apparitions
   ===================================================================== */
(() => {
  const reduce = AFI.calme, racine = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const douce = 'cubic-bezier(.2,.7,.2,1)';

  /* ---------- En-tête : ombre, avancée de lecture, retrait quand la page a son propre sommaire ---------- */
  const header = $('.site-header');
  let current = null, yAvant = 0;
  const onScroll = () => {
    const y = Math.max(0, window.scrollY), d = y - yAvant;
    header.classList.toggle('scrolled', y > 8);
    if (current) {
      const sommaire = current._sub;
      if (!sommaire || y < 380 || header.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) racine.classList.remove('nav-cachee');
      else if (Math.abs(d) > 5) racine.classList.toggle('nav-cachee', d > 0 && !$('.has-mega.open'));
      if (current._lu) {
        const r = current._lu.getBoundingClientRect(), tot = r.height - window.innerHeight * .6;
        header.style.setProperty('--lu', Math.min(1, Math.max(0, -(r.top - 120) / tot)).toFixed(4));
      }
    }
    if (Math.abs(d) > 5 || y < 8) yAvant = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Méga-menus (survol en CSS, clic et clavier ici) ---------- */
  const megas = $$('.has-mega');
  const closeMegas = except => megas.forEach(m => { if (m !== except) { m.classList.remove('open'); $('.nav-link', m).setAttribute('aria-expanded', 'false'); } });
  megas.forEach(item => {
    const btn = $('.nav-link', item);
    btn.addEventListener('click', () => { const open = !item.classList.contains('open'); closeMegas(item); item.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); });
    item.addEventListener('mouseenter', () => btn.setAttribute('aria-expanded', 'true'));
    item.addEventListener('mouseleave', () => { item.classList.remove('closing'); if (!item.classList.contains('open')) btn.setAttribute('aria-expanded', 'false'); });
    $$('.mega a', item).forEach(a => a.addEventListener('click', () => { closeMegas(); item.classList.add('closing'); a.blur(); }));
  });
  document.addEventListener('click', e => { if (!e.target.closest('.has-mega')) closeMegas(); });

  /* ---------- Menu mobile ---------- */
  const drawer = $('#menu-mobile'), burger = $('.burger');
  const dehors = on => [...document.body.children].forEach(e => { if (e !== drawer && !e.matches('script,style,.toast')) e.inert = on; });
  const openDrawer = () => { drawer.classList.add('open'); dehors(true); burger.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; $('.drawer-close', drawer).focus(); };
  const closeDrawer = (refocus = true) => { if (!drawer.classList.contains('open')) return; drawer.classList.remove('open'); dehors(false); burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; if (refocus) burger.focus(); };
  burger.addEventListener('click', openDrawer);
  $('.drawer-close', drawer).addEventListener('click', () => closeDrawer());
  $$('a', drawer).forEach(a => a.addEventListener('click', () => closeDrawer(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeMegas(); closeDrawer(); } });

  /* ---------- Notification ---------- */
  const toast = $('.toast'); let tt;
  const showToast = msg => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 3800); };
  AFI.toast = showToast;
  $$('[data-toast]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); closeDrawer(false); showToast(a.dataset.toast); }));

  /* ---------- Images intégrées une seule fois : chaque <img data-img> reçoit sa source quand sa page s’affiche ---------- */
  const IMG = window.AFI_IMG || {}, imgUrls = {};
  const imgUrl = n => {
    if (imgUrls[n]) return imgUrls[n];
    let u = 'data:image/webp;base64,' + IMG[n];
    try {
      const bin = atob(IMG[n]), buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      u = URL.createObjectURL(new Blob([buf], { type: 'image/webp' }));
    } catch (e) { /* repli sur l’URL data */ }
    return (imgUrls[n] = u);
  };
  AFI.image = imgUrl;
  const hydrate = root => $$('img[data-img]:not([src])', root).forEach(i => { i.src = imgUrl(i.dataset.img); });
  $$('img[data-img]:not([src])').forEach(i => { if (!i.closest('.view')) i.src = imgUrl(i.dataset.img); });

  /* menu Produits : la gamme survolée s’affiche en grand */
  const scene = $('.mega-scene');
  if (scene) {
    const cal = $$('.ms-img img', scene), nom = $('.ms-nom', scene), val = $('.ms-val', scene), liens = $$('[data-scene]');
    let on = null, k = 0;
    const montre = a => {
      if (a === on) return; on = a; k ^= 1;
      cal[k].src = imgUrl(a.dataset.scene); cal[k].classList.add('on'); cal[k ^ 1].classList.remove('on');
      nom.textContent = $('strong', a).textContent; val.textContent = a.dataset.val;
      liens.forEach(l => l.classList.toggle('is-on', l === a));
    };
    liens.forEach(a => ['mouseenter', 'focus'].forEach(ev => a.addEventListener(ev, () => montre(a))));
    montre(liens[0]);
  }

  /* ---------- Pages : une vue par adresse, titre et description mis à jour, passage en vague ---------- */
  const views = $$('.view'), routes = new Map(views.map(v => [v.dataset.route, v]));
  const metaDesc = $('meta[name="description"]'), navItems = $$('.site-header [data-nav]');
  views.forEach(v => { v._sub = $('.subnav', v); v._lu = $('[data-lecture]', v); v._cta = !!$('.cta-band', v); });
  const show = (view, cible) => {
    if (view === current) return Promise.resolve();
    const first = !current;
    const maj = () => {
      views.forEach(v => { v.hidden = v !== view; });
      current = view;
      hydrate(view);
      document.title = view.dataset.title;
      metaDesc.setAttribute('content', view.dataset.desc);
      navItems.forEach(l => {
        const on = l.dataset.nav === view.dataset.nav;
        l.classList.toggle('is-current', on);
        if (l.tagName === 'A') { if (on) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); }
      });
      document.body.classList.toggle('a-cta', view._cta);
      header.classList.toggle('lecture', !!view._lu);
      racine.classList.remove('nav-cachee');
      closeMegas(); closeDrawer(false);
      if (!first) {
        if (cible) cible.scrollIntoView({ behavior: 'instant', block: 'start' });
        else window.scrollTo({ top: 0, behavior: 'instant' });
        yAvant = window.scrollY;
        $$('.rv,.rvi,.gauges', view).forEach(el => { if (el.getBoundingClientRect().top < window.innerHeight) reveal(el); });
      }
      onScroll();
      document.dispatchEvent(new CustomEvent('afi:page', { detail: view }));
    };
    if (first) { maj(); return Promise.resolve(); }
    const p = AFI.passage(maj);
    const h1 = !cible && $('h1', view);
    if (h1) p.then(() => { if (current === view) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); } });
    return p;
  };
  const route = () => {
    const h = location.hash;
    if (!h || h === '#' || h.startsWith('#/')) {
      const path = (h.slice(1) || '/').replace(/(.)\/$/, '$1');
      show(routes.get(path) || routes.get('/404'));
    } else {
      const el = document.getElementById(decodeURIComponent(h.slice(1))), v = el && el.closest('.view');
      if (v && v !== current) {
        const premiere = !current;
        show(v, el);
        if (premiere) requestAnimationFrame(() => el.scrollIntoView({ behavior: 'instant', block: 'start' }));
      }
    }
    if (!current) show(routes.get('/'));
  };

  /* ---------- Apparition au défilement : chaque section d’un seul bloc ; compteurs ---------- */
  const animateCounts = !reduce && 'IntersectionObserver' in window;
  const counters = $$('[data-count]');
  const count = el => {
    if (el._counted) return;
    el._counted = true;
    const to = +el.dataset.count, delay = el.closest('.gauge') ? 250 : 0, dur = 1400;
    let t0 = null;
    const tick = now => {
      if (el._final) return;
      if (t0 === null) t0 = now + delay;
      const p = Math.min(Math.max((now - t0) / dur, 0), 1);
      el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * to);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (animateCounts) counters.forEach(el => { el.style.minWidth = el.dataset.count.length + 'ch'; el.textContent = '0'; });
  const reveal = el => {
    if (el._vu) return; el._vu = true;
    el.classList.add('in');
    if (animateCounts) counters.forEach(c => { if (c.closest('.rv,.rvi') === el) count(c); });
  };
  window.addEventListener('beforeprint', () => { $$('.rv,.rvi,.gauges').forEach(g => g.classList.add('in')); counters.forEach(el => { el._counted = el._final = true; el.textContent = el.dataset.count; }); });

  window.addEventListener('hashchange', route);
  route();

  AFI.ouvert.then(() => {
    const els = $$('.rv,.rvi,.gauges');
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } }), { rootMargin: '0px 0px -7% 0px' });
    els.forEach(el => io.observe(el));
    const co = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { count(en.target); co.unobserve(en.target); } }), { rootMargin: '0px 0px -7% 0px' });
    counters.filter(c => !c.closest('.rv,.rvi')).forEach(c => co.observe(c));
  });

  /* ---------- Sommaires : rubrique en cours ---------- */
  $$('[data-suivi]').forEach(nav => {
    const liens = $$('a[href^="#"]', nav).filter(a => !a.getAttribute('href').startsWith('#/'));
    const cibles = liens.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    const piste = $('.sub-piste', nav);
    const marque = i => {
      liens.forEach((a, j) => { a.classList.toggle('on', j === i); if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      const a = liens[i];
      if (a && piste && piste.scrollWidth > piste.clientWidth) piste.scrollTo({ left: a.offsetLeft - 24, behavior: reduce ? 'auto' : 'smooth' });
      else if (i < 0 && piste && piste.scrollLeft) piste.scrollTo({ left: 0 });      // retour en haut de page : le sommaire repart du début
    };
    let dernier = -1;
    const suit = () => {
      if (nav.closest('.view').hidden) return;
      const ligne = window.innerHeight * .36; let i = -1;
      cibles.forEach((c, j) => { if (c.getBoundingClientRect().top < ligne) i = j; });
      if (i !== dernier) { dernier = i; marque(i); }
    };
    window.addEventListener('scroll', suit, { passive: true });
    document.addEventListener('afi:page', suit); suit();
  });

  /* ---------- Vitrines : une liste et sa grande image ---------- */
  $$('.vitrine').forEach(v => {
    const items = $$('.vt-item', v), pans = $$('.vt-pan', v);
    const montre = i => {
      items.forEach((it, j) => { it.classList.toggle('on', j === i); $('.vt-tab', it).setAttribute('aria-expanded', String(j === i)); });
      pans.forEach((p, j) => { p.hidden = j !== i; });
      document.dispatchEvent(new CustomEvent('afi:vitrine'));
    };
    items.forEach((it, i) => $('.vt-tab', it).addEventListener('click', () => montre(i)));
  });

  /* ---------- Formulaires ---------- */
  $$('[data-besoin]').forEach(el => el.addEventListener('click', () => {
    const inPage = el.getAttribute('href') === '#devis';
    const form = document.getElementById(inPage ? 'form-devis' : 'form-contact');
    if (!form) return;
    const cb = $(`input[name="besoin"][value="${el.dataset.besoin}"]`, form);
    if (cb) cb.checked = true;
    if (inPage) setTimeout(() => $('input[type="text"]', form).focus({ preventScroll: true }), reduce ? 0 : 750);
  }));
  // Location : « Demander ce matériel » remplit la liste du formulaire
  $$('[data-unit]').forEach(el => el.addEventListener('click', () => {
    const sel = $('#l-materiel');
    if (!sel) return;
    sel.value = el.dataset.unit;
    setTimeout(() => sel.focus({ preventScroll: true }), reduce ? 0 : 750);
  }));
  // Un résultat de calcul peut partir avec la demande de contact
  AFI.versContact = (texte, besoin) => {
    const form = $('#form-contact');
    if (form) {
      const m = $('textarea', form); m.value = texte;
      const cb = besoin && $(`input[name="besoin"][value="${besoin}"]`, form); if (cb) cb.checked = true;
    }
    location.hash = '#/contact';
  };
  $$('.file input').forEach(inp => inp.addEventListener('change', () => {
    const b = $('b', inp.closest('.file'));
    if (inp.files.length) b.textContent = [...inp.files].map(f => f.name).join(', ');
  }));
  const check = inp => {
    const v = inp.value.trim();
    if (inp.type === 'checkbox') return inp.checked;
    if (!v) return false;
    if (inp.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (inp.type === 'tel') return v.replace(/\D/g, '').length >= 10;
    if (inp.dataset.check === 'cp') return /^\d{5}$/.test(v);
    return true;
  };
  $$('form.js-form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      let first = null;
      $$('[required]', form).forEach(inp => {
        const ok = check(inp);
        inp.closest('.field,.consent').classList.toggle('invalid', !ok);
        if (ok) inp.removeAttribute('aria-invalid'); else { inp.setAttribute('aria-invalid', 'true'); first = first || inp; }
      });
      if (first) { first.focus(); return; }
      const card = form.closest('.form-card');
      card.classList.add('sent');
      $('.success', card).focus();
    });
    const clear = e => {
      const box = e.target.closest('.field,.consent');
      if (box && box.classList.contains('invalid') && check(e.target)) { box.classList.remove('invalid'); e.target.removeAttribute('aria-invalid'); }
    };
    form.addEventListener('input', clear);
    form.addEventListener('change', clear);
    // une erreur de saisie se signale en quittant le champ, sans attendre l’envoi
    form.addEventListener('focusout', e => {
      const t = e.target;
      if (!t.matches('input[type="email"],input[type="tel"],[data-check]') || !t.value.trim()) return;
      const ok = check(t); t.closest('.field').classList.toggle('invalid', !ok);
      if (ok) t.removeAttribute('aria-invalid'); else t.setAttribute('aria-invalid', 'true');
    });
  });

  /* ---------- Filtres (réalisations, actualités) : la liste change d’un seul bloc ---------- */
  $$('.filters[data-for]').forEach(bar => {
    const list = document.getElementById(bar.dataset.for), status = $('.sr-only', bar);
    bar.addEventListener('click', e => {
      const b = e.target.closest('.fbtn');
      if (!b) return;
      $$('.fbtn', bar).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const cat = b.dataset.cat, items = [...list.children];
      items.forEach(it => it.classList.toggle('is-filtered', cat !== 'tout' && !(it.dataset.cat || '').split(' ').includes(cat)));
      const n = items.filter(it => !it.classList.contains('is-filtered')).length;
      if (status) status.textContent = `${n} résultat${n > 1 ? 's' : ''}`;
      if (!reduce) list.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'linear' });
    });
  });

  /* ---------- Zone d’intervention : départements et carte liés (survol, focus, clic) ---------- */
  const NAMES = { 75: 'Paris', 77: 'Seine-et-Marne', 78: 'Yvelines', 91: 'Essonne', 92: 'Hauts-de-Seine', 93: 'Seine-Saint-Denis', 94: 'Val-de-Marne', 95: 'Val-d’Oise', 27: 'Eure', 28: 'Eure-et-Loir', 45: 'Loiret' };
  $$('.map-stage').forEach(stage => {
    const tip = $('.map-tip', stage), chips = $$('.dep-chip', stage.closest('section')), svg = $('svg', stage);
    let pinned = null;
    const tipAt = (x, y) => { tip.style.left = Math.min(86, Math.max(14, x)) + '%'; tip.style.top = y + '%'; tip.classList.add('show'); };
    const light = (code, where) => {
      $$('.dep.is-hot', stage).forEach(p => p.classList.remove('is-hot'));
      chips.forEach(c => c.classList.toggle('is-hot', c.dataset.dep === code));
      if (!code) { tip.classList.remove('show'); return; }
      $$(`.dep[data-dep="${code}"]`, stage).forEach(p => p.classList.add('is-hot'));
      tip.innerHTML = `<b>${code}</b>${NAMES[code]}`;
      if (where) tipAt(where[0], where[1]);
      else { const p = $(`.dep[data-dep="${code}"][data-x]`, stage); tipAt(+p.dataset.x, +p.dataset.y); }
    };
    const rest = () => light(pinned);
    chips.forEach(c => {
      const code = c.dataset.dep;
      ['mouseenter', 'focus'].forEach(ev => c.addEventListener(ev, () => light(code)));
      ['mouseleave', 'blur'].forEach(ev => c.addEventListener(ev, rest));
      c.addEventListener('click', () => {
        pinned = pinned === code ? null : code;
        chips.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.dep === pinned)));
        light(pinned || code);
      });
    });
    svg.addEventListener('pointermove', e => {
      const p = e.target.closest('[data-dep]');
      if (!p) { rest(); return; }
      const r = stage.getBoundingClientRect();
      light(p.dataset.dep, [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]);
    });
    svg.addEventListener('pointerleave', rest);
  });

  /* ---------- Repères cliquables sur une photo ---------- */
  $$('.skid-photo').forEach(photo => {
    const btns = $$('.hs', photo);
    const set = btn => {
      btns.forEach(b => { const on = b === btn; b.setAttribute('aria-expanded', on); document.getElementById(b.getAttribute('aria-controls')).classList.toggle('open', on); });
      photo.classList.toggle('has-open', !!btn);
      // sur petit écran la carte s’ouvre sous la photo : le bloc lui fait de la place
      const c = btn && document.getElementById(btn.getAttribute('aria-controls'));
      photo.style.marginBottom = c && c.offsetTop >= photo.clientHeight ? c.offsetTop - photo.clientHeight + c.offsetHeight + 18 + 'px' : '';
    };
    window.addEventListener('resize', () => { if (photo.classList.contains('has-open')) set($('.hs[aria-expanded="true"]', photo)); });
    const close = refocus => { const b = $('.hs[aria-expanded="true"]', photo); set(null); if (refocus && b) b.focus(); };
    btns.forEach(b => b.addEventListener('click', e => { e.stopPropagation(); set(b.getAttribute('aria-expanded') === 'true' ? null : b); }));
    $$('.hs-close', photo).forEach(c => c.addEventListener('click', e => { e.stopPropagation(); close(true); }));
    $$('.hs-card', photo).forEach((c, i) => {
      const k = (i + 1) % btns.length, b = document.createElement('button');
      b.type = 'button'; b.className = 'hs-next'; b.setAttribute('aria-label', 'Suivant, ' + btns[k].getAttribute('aria-label').toLowerCase());
      b.innerHTML = `<span>${i + 1}/${btns.length}</span><svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg>`;
      b.addEventListener('click', e => { e.stopPropagation(); set(btns[k]); $$('.hs-next', photo)[k].focus({ preventScroll: true }); });
      $('.hs-spec', c).append(b);
    });
    document.addEventListener('click', e => { if (photo.classList.contains('has-open') && !e.target.closest('.hs-card')) close(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && photo.classList.contains('has-open')) close(true); });
  });

  /* ---------- Questions fréquentes : ouverture et fermeture animées ---------- */
  $$('.faq-list details').forEach(d => {
    const ans = $('.ans', d);
    $('summary', d).addEventListener('click', e => {
      if (reduce || !ans.animate) return;
      e.preventDefault();
      if (d._anim) d._anim.cancel();
      if (d.open && !d.classList.contains('closing')) {
        d.classList.add('closing');
        d._anim = ans.animate([{ height: ans.offsetHeight + 'px', opacity: 1 }, { height: '0px', paddingBottom: '0px', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.4,0,.2,1)' });
        d._anim.onfinish = () => { d.open = false; d.classList.remove('closing'); d._anim = null; };
      } else {
        d.classList.remove('closing');
        d.open = true;
        d._anim = ans.animate([{ height: '0px', paddingBottom: '0px', opacity: 0 }, { height: ans.offsetHeight + 'px', opacity: 1 }], { duration: 380, easing: douce });
        ans.firstElementChild.animate([{ transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 420, easing: douce });
        d._anim.onfinish = () => { d._anim = null; };
      }
    });
  });

  /* ---------- Services de l’accueil : la photo de la ligne survolée glisse dans le grand cadre ---------- */
  const preview = $('.serv-preview');
  if (preview) {
    const layers = $$('img', preview), spTag = $('.sp-tag', preview), rows = $$('.srow');
    let on = null, layer = 0;
    const showRow = row => {
      if (row === on) return;
      rows.forEach(r => r.classList.toggle('is-on', r === row));
      layer ^= 1;
      const next = layers[layer], prev = layers[layer ^ 1];
      next.src = imgUrl($('.srow-ph', row).dataset.img);
      prev.classList.remove('on'); next.classList.remove('on'); void next.offsetWidth; if (on) next.classList.add('on'); next.style.zIndex = 1; prev.style.zIndex = 0;
      spTag.textContent = row.dataset.tag;
      spTag.classList.toggle('urgent', row.classList.contains('urgent'));
      on = row;
    };
    rows.forEach(r => ['mouseenter', 'focus'].forEach(ev => r.addEventListener(ev, () => showRow(r))));
    showRow(rows[0]);
  }

  /* ---------- Revoir l’ouverture (pour la présentation de la maquette) ---------- */
  const revoir = $('.revoir');
  if (revoir) revoir.addEventListener('click', () => { window.scrollTo({ top: 0, behavior: 'instant' }); if (AFI.revoir) AFI.revoir(); });

  /* polices et premières images prêtes : le voile peut se lever */
  const vite = p => Promise.race([p, new Promise(r => setTimeout(r, 1600))]);
  const visuels = $$('.hero-img,.ph-visual img,.ph-scene img', current).slice(0, 2).map(i => (i.decode ? i.decode().catch(() => {}) : 0));
  vite(Promise.all([document.fonts ? document.fonts.ready : 0, ...visuels])).then(() => AFI.pagePrete && AFI.pagePrete());
})();
