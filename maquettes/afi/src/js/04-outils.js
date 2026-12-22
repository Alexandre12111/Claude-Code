/* =====================================================================
   Outils interactifs. Un seul moteur : il lit les réglages, demande un
   calcul, anime les chiffres et redessine le graphique. Chaque outil se
   résume à deux fonctions : calcul(réglages) et dessin(largeur, hauteur).
   Le résultat peut partir avec la demande de contact (data-envoi).
   ===================================================================== */
(() => {
  const { lerp, born } = AFI.outils, calme = AFI.calme;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fr = (v, d = 0) => (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/[\u202f\u00a0 ]/g, '\u00a0');
  const juste = v => (v >= 100 ? 0 : v >= 10 ? 1 : 2);           // décimales utiles selon la taille du nombre
  const rond = v => fr(v, Math.round(v * 10) % 10 ? 1 : 0);          // une décimale seulement si elle est utile
  const masse = g => (g >= 1000 ? fr(g / 1000, 1) + '\u00a0kg' : g >= 10 ? fr(g) + '\u00a0g' : g > 0 ? fr(g, 1) + '\u00a0g' : '0\u00a0g');

  /* ---------- Moteur ---------- */
  const chiffre = (el, val, dec, anime) => {
    if (typeof val === 'string') { el.textContent = val; el._v = undefined; return; }
    const de = el._v; el._v = val;
    if (!anime || calme || de === undefined || de === val) { el._t = 0; el.textContent = fr(val, dec); return; }
    const t0 = performance.now(); el._t = t0;
    const pas = t => {
      if (el._t !== t0) return;
      const k = born((t - t0) / 300); el.textContent = fr(lerp(de, val, 1 - Math.pow(1 - k, 3)), dec);
      if (k < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  };
  const monte = (nom, def) => $$(`[data-outil="${nom}"]`).forEach(box => {
    const dessins = $$('[data-g]', box), verdict = $('[data-verdict]', box);
    let v, r, vu = null, anim = 0;
    const lire = () => {
      const o = {};
      $$('input', box).forEach(i => {
        const n = i.dataset.nom || i.name;
        if (i.type === 'range') o[n] = +i.value; else if (i.type === 'checkbox') o[n] = i.checked; else if (i.checked) o[n] = i.value;
      });
      return o;
    };
    const teinte = i => {
      const p = (i.value - i.min) / (i.max - i.min), dec = (i.step.split('.')[1] || '').length;
      i.style.setProperty('--p', (p * 100).toFixed(1) + '%');
      const b = i.parentNode.querySelector('output b'); b.textContent = fr(+i.value, dec);
      i.setAttribute('aria-valuetext', b.textContent + ' ' + i.dataset.u);
    };
    const dessine = () => dessins.forEach(s => {
      const w = Math.round(s.clientWidth); if (!w) return;
      const ajuste = def.haut && def.haut[s.dataset.g], h = ajuste ? Math.min(+s.dataset.h, Math.round(ajuste(w))) : +s.dataset.h;      // un dessin à l’échelle se tasse sur petit écran
      const [corps, dit] = def.dessin[s.dataset.g](w, h, v, r, vu);
      s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.innerHTML = corps; if (dit) s.setAttribute('aria-label', dit);
    });
    const maj = anime => {
      $$('input[type=range]', box).forEach(teinte);
      v = lire(); r = def.calcul(v, box);
      for (const k in r.m) $$(`[data-v="${k}"]`, box).forEach(el => chiffre(el, ...[].concat(r.m[k]), anime));
      if (verdict && r.dit && verdict._html !== r.dit) verdict.innerHTML = verdict._html = r.dit;
      // les grandeurs dessinées (r.d) glissent de l’ancienne valeur à la nouvelle
      const de = vu, vers = r.d || {}, moi = ++anim;
      if (!anime || calme || !de) { vu = { ...vers }; dessine(); return; }
      const t0 = performance.now(), depart = { ...de };
      const pas = t => {
        if (moi !== anim) return;
        const k = born((t - t0) / 320), e = 1 - Math.pow(1 - k, 3);
        vu = {}; for (const n in vers) vu[n] = depart[n] === undefined ? vers[n] : lerp(depart[n], vers[n], e);
        dessine(); if (k < 1) requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    };
    box.addEventListener('input', () => maj(true));
    if (def.prepare) def.prepare(box, maj);
    // glisser directement sur le graphique
    if (def.glisse) {
      const s = $(`[data-g="${def.glisse.sur}"]`, box); let tient = false;
      const pose = e => {
        const b = s.getBoundingClientRect(), o = def.glisse.lit((e.clientX - b.left), (e.clientY - b.top), b.width, b.height, v);
        let change = false;
        for (const n in o) { const i = $(`input[name="${n}"]`, box), a = i.value; i.value = o[n]; if (i.value !== a) change = true; }
        if (change) maj(false);
      };
      s.addEventListener('pointerdown', e => { tient = true; pose(e); });
      window.addEventListener('pointermove', e => { if (tient) pose(e); });
      ['pointerup', 'pointercancel'].forEach(n => window.addEventListener(n, () => { tient = false; }));
    }
    maj(false);
    if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => { if (v) dessine(); }); dessins.forEach(s => ro.observe(s)); }
    const envoi = $('[data-envoi]', box);
    if (envoi) envoi.addEventListener('click', () => AFI.versContact(r.phrase, envoi.dataset.envoi));
  });

  /* ---------- Petites briques de dessin ---------- */
  const txt = (x, y, t, a = 'start', c = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" class="${c}">${t}</text>`;
  const trait = (x1, y1, x2, y2) => `<path class="gr" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
  const barre = (x, y, w, h, c, r = 4) => (w <= 0 ? '' : `<path fill="${c}" d="M${x} ${y}h${Math.max(0, w - r).toFixed(1)}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-Math.max(0, w - r).toFixed(1)}z"/>`);
  const AC = '#2AA0E8', REF = '#8FA3BD', PERTE = '#F0796B', FOND = 'rgba(255,255,255,.1)';
  const nice = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); return [1, 1.5, 2, 3, 4, 5, 7.5, 10].map(k => k * p).find(k => k >= v); };

  /* ---------- Compresseurs à vis : vitesse fixe ou variable ---------- */
  const pFixe = l => .28 + .72 * Math.pow(l, .72), pVar = l => .05 + .98 * l;
  monte('vis', {
    calcul(v) {
      const l = v.charge / 100, e = v.kw * v.heures * (pFixe(l) - pVar(l)), pct = (1 - pVar(l) / pFixe(l)) * 100, mieux = e > 0 && pct > 5;
      return {
        m: { euros: [Math.round(e * v.prix / 10) * 10, 0], kwh: [Math.round(e / 100) * 100, 0], pct: [Math.round(pct), 0] }, d: { l, kw: v.kw },
        dit: mieux ? `<span><strong>La vitesse variable est à étudier.</strong> À ${v.charge}&nbsp;% de charge, elle absorbe environ ${fr(v.kw * pVar(l), 1)}&nbsp;kW, contre ${fr(v.kw * pFixe(l), 1)}&nbsp;kW en vitesse fixe.</span>`
          : `<span><strong>La vitesse fixe suffit.</strong> À ${v.charge}&nbsp;% de charge, la machine tourne presque à plein régime : le variateur n’apporte pas d’économie.</span>`,
        phrase: `Bonjour, je souhaite comparer vitesse fixe et vitesse variable. Compresseur de ${v.kw} kW, ${v.heures} h par an, taux de charge moyen de ${v.charge} %. Le simulateur indique environ ${fr(e * v.prix)} € par an d’écart.`
      };
    },
    glisse: { sur: 'courbe', lit: (x, y, w) => ({ charge: Math.round((20 + (x - 46) / (w - 62) * 80) / 5) * 5 }) },
    dessin: {
      courbe(w, h, v, r, d) {
        const L = 46, R = 16, T = 14, B = 34, X = l => L + (l - .2) / .8 * (w - L - R), Y = p => h - B - p / 1.06 * (h - T - B), charge = x => .2 + (x - L) / (w - L - R) * .8;
        let s = '';
        [0, .25, .5, .75, 1].forEach(p => { s += trait(L, Y(p), w - R, Y(p)) + txt(L - 10, Y(p) + 4, fr(p * d.kw, d.kw < 40 && p % .5 ? 1 : 0), 'end', 'n'); });
        (w < 620 ? [.2, .6, 1] : [.2, .4, .6, .8, 1]).forEach((l, i, t) => { s += txt(X(l), h - 10, fr(l * 100) + '&nbsp;%' + (i === t.length - 1 && w > 380 ? ' de charge' : ''), i ? (i === t.length - 1 ? 'end' : 'middle') : 'start', 'n'); });
        s += txt(L - 10, 9, 'kW', 'end', 'n');
        const pts = f => Array.from({ length: 41 }, (_, i) => { const l = .2 + i * .02; return `${X(l).toFixed(1)} ${Y(f(l)).toFixed(1)}`; });
        const a = pts(pFixe), b = pts(pVar);
        s += `<path class="aire" d="M${a.join('L')}L${b.slice().reverse().join('L')}Z"/><path class="ref" d="M${a.join('L')}"/><path class="ac" d="M${b.join('L')}"/>`;
        const x = X(d.l), y1 = Y(pFixe(d.l)), y2 = Y(pVar(d.l)), g = x > w * .72, dx = g ? -13 : 13, an = g ? 'end' : 'start';
        // les libellés suivent la pente : au-dessus de la courbe grise, sous la courbe bleue, sans jamais les couper
        const xf = L + 12, xv = X(.24) + (w < 460 ? 26 : 40);
        s += txt(xf, Y(pFixe(charge(xf + 78))) - 9, 'Vitesse fixe', 'start', 'f') + txt(xv, Y(pVar(charge(xv))) + 24, 'Vitesse variable', 'start', 'f');
        s += `<path class="gr" style="stroke:rgba(255,255,255,.5)" d="M${x.toFixed(1)} ${T}V${h - B}"/><circle class="pt" cx="${x.toFixed(1)}" cy="${y1.toFixed(1)}" r="7" fill="${REF}"/><circle class="pt" cx="${x.toFixed(1)}" cy="${y2.toFixed(1)}" r="7" fill="${AC}"/>`;
        if (d.l > .33) s += txt(x + dx, g ? y1 - 11 : Math.min(y1 - 20, Y(pFixe(Math.min(1, charge(x + 68)))) - 6), fr(d.kw * pFixe(d.l), 1) + '&nbsp;kW', an, 'n f') + txt(x + dx, y2 + (g ? 40 : 20), fr(d.kw * pVar(d.l), 1) + '&nbsp;kW', an, 'n f');
        return [s, `Puissance absorbée à ${v.charge} % de charge : ${fr(v.kw * pFixe(v.charge / 100), 1)} kW en vitesse fixe, ${fr(v.kw * pVar(v.charge / 100), 1)} kW en vitesse variable.`];
      }
    }
  });

  /* ---------- Sans huile : l’huile entraînée en un an ---------- */
  monte('huile', {
    calcul(v, box) {
      const t = [3, .6, .01, .003, 0], ici = { outil: 1, peinture: 2, emballage: 3, contact: 4 }[v.usage], g = t.map(c => c * v.debit * v.heures / 1000);
      const r0 = 26 + 16 * born(Math.log10(Math.max(1, g[0])) / 4.75), gouttes = $$('.goutte', box);
      gouttes.forEach((p, i) => {
        const r = i === 4 ? 20 : Math.max(1.3, r0 * Math.sqrt(t[i] / t[0]));
        p.setAttribute('d', `M0 ${-1.7 * r}C${.35 * r} ${-1.05 * r} ${r} ${-.55 * r} ${r} ${.1 * r}A${r} ${r} 0 1 1 ${-r} ${.1 * r}C${-r} ${-.55 * r} ${-.35 * r} ${-1.05 * r} 0 ${-1.7 * r}Z`);
        p.classList.toggle('vide', i === 4);
      });
      $$('[data-col]', box).forEach((li, i) => li.classList.toggle('ici', i === ici));
      const conseil = ['', 'Un filtre général protège vos outils et vos machines.', 'Un filtre fin évite les défauts d’aspect dus à l’huile.', 'Le charbon actif retient aussi les vapeurs et les odeurs.', 'Quand l’air touche le produit, le compresseur sans huile supprime le risque à la source.'][ici];
      return {
        m: { g0: masse(g[0]), g1: masse(g[1]), g2: masse(g[2]), g3: masse(g[3]), g4: 'aucune' },
        dit: `<span><strong>${conseil}</strong> Sans filtre, ${masse(g[0])} d’huile partiraient dans votre réseau chaque année.</span>`,
        phrase: `Bonjour, je souhaite un avis sur la qualité d’air de mon installation. Usage : ${{ outil: 'outillage et machines', peinture: 'peinture', emballage: 'emballage, contact indirect', contact: 'contact direct avec le produit' }[v.usage]}. Débit : ${v.debit} m³/h, ${v.heures} h par an.`
      };
    }
  });

  /* ---------- Pistons, palettes ou vis : la carte des usages ---------- */
  const FAM = {
    mono: ['Piston monoétagé', 'simple, mobile, idéal pour un usage ponctuel', 'M', 1.5, 0, 3, 5], bi: ['Piston biétagé', 'plus de débit et un meilleur rendement pour un atelier qui tourne quelques heures par jour'],
    pal: ['Palettes', 'silencieux et régulier, il accepte de tourner longtemps à petite puissance'], vis: ['Compresseur à vis', 'la solution la plus économique dès que la machine tourne longtemps'], hp: ['Piston haute pression', 'la seule famille adaptée jusqu’à 40 bar']
  };
  monte('zone', {
    calcul(v) {
      const f = v.bar === '40' ? 'hp' : v.heures > 5 ? (v.kw <= 7.5 ? 'pal' : 'vis') : v.kw > 11 ? 'vis' : v.kw <= 3 ? 'mono' : 'bi';
      return {
        f, d: { kw: v.kw, h: v.heures },
        dit: `<span><strong>${FAM[f][0]} :</strong> ${FAM[f][1]}.${f === 'vis' ? ' <a href="#/produits/compresseurs-a-vis">Voir les compresseurs à vis</a>' : ''}</span>`,
        phrase: `Bonjour, je cherche un compresseur d’environ ${fr(v.kw, 1)} kW, ${fr(v.heures, 1)} h de marche par jour, ${v.bar === '40' ? 'jusqu’à 40 bar' : 'jusqu’à 10 bar'}. L’outil oriente vers : ${FAM[f][0].toLowerCase()}.`
      };
    },
    glisse: { sur: 'carte', lit: (x, y, w, h) => ({ kw: 1.5 + (x - 44) / (w - 52) * 20.5, heures: (1 - (y - 8) / (h - 44)) * 24 }) },
    dessin: {
      carte(w, h, v, r, d) {
        const L = 44, R = 8, T = 8, B = 36, X = k => L + (k - 1.5) / 20.5 * (w - L - R), Y = t => h - B - t / 24 * (h - T - B), o = 1.5;
        const px = X(d.kw), py = Y(d.h), nomme = (x, y, l, t, cl) => { const cache = px > x - 6 && px < x + t.length * 7.4 + 34 && py > y - 6 && py < y + 48; return cache ? txt(x + l - 14, y + 26, t, 'end', cl) : txt(x + 14, y + 26, t, 'start', cl); };
        const boite = (k, a, b, c, e, nom) => {
          const x = X(a) + o, y = Y(e) + o, l = X(c) - X(a) - 2 * o, m = Y(b) - Y(e) - 2 * o, on = r.f === k;
          return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${l.toFixed(1)}" height="${m.toFixed(1)}" rx="8" fill="${on ? 'rgba(42,160,232,.42)' : 'rgba(255,255,255,.07)'}"/>` + (nom ? nomme(x, y, l, nom, on ? 'f' : '') : '');
        };
        let s = '';
        if (v.bar === '40') s = boite('hp', 1.5, 0, 22, 24, 'Piston haute pression');
        else {
          const on = r.f === 'vis';
          s = boite('pal', 1.5, 5, 7.5, 24, 'Palettes') + boite('mono', 1.5, 0, 3, 5, '') + boite('bi', 3, 0, 11, 5, w < 480 ? 'Piston' : 'Piston biétagé')
            + `<path fill="${on ? 'rgba(42,160,232,.42)' : 'rgba(255,255,255,.07)'}" stroke-linejoin="round" d="M${X(7.5) + o} ${Y(24) + o}H${X(22) - o}V${Y(0) - o}H${X(11) + o}V${Y(5) - o}H${X(7.5) + o}Z"/>` + nomme(X(7.5) + o, Y(24) + o, X(22) - X(7.5) - 2 * o, 'Vis', on ? 'f' : '');
          if (w >= 480) s += txt(X(1.5) + 9, Y(0) - 10, 'Mono', 'start', r.f === 'mono' ? 'f' : '');
        }
        [0, 6, 12, 18, 24].forEach(t => { s += txt(L - 10, Y(t) + (t === 24 ? 10 : t ? 4 : 0), t + '&nbsp;h', 'end', 'n'); });
        [1.5, 7.5, 11, 15, 22].forEach((k, i) => { s += txt(X(k), h - 10, fr(k, k % 1 ? 1 : 0) + (i === 4 ? '&nbsp;kW' : ''), i ? (i === 4 ? 'end' : 'middle') : 'start', 'n'); });
        const x = px, y = py;
        s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17" fill="rgba(255,255,255,.2)"/><circle class="pt" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="#fff"/>`;
        return [s, `Votre besoin : ${fr(v.kw, 1)} kW, ${fr(v.heures, 1)} h par jour. Famille conseillée : ${FAM[r.f][0]}.`];
      }
    }
  });

  /* ---------- Sécheurs : l’eau contenue dans l’air ---------- */
  const eauSat = t => 216.7 * 6.112 * Math.exp((t < 0 ? 22.46 : 17.62) * t / ((t < 0 ? 272.62 : 243.12) + t)) / (273.15 + t);   // g/m³ à saturation
  monte('eau', {
    calcul(v) {
      const T = v.temp, q = v.debit * v.heures, aspi = eauSat(T) * v.hr / 100 * q / 1000;
      const a8 = t => eauSat(t) * q / 8 * (273 + t) / (273 + T) / 1000, sans = Math.min(aspi, a8(T + 10));
      const td = { aucun: T + 10, frigo: 3, membrane: -20, ads: -40 }[v.sec], reste = v.sec === 'aucun' ? sans : Math.min(sans, a8(td));
      const cl = v.sec === 'aucun' ? 'hors classe' : { frigo: '4', membrane: '3', ads: '2' }[v.sec];
      return {
        m: { reste: [reste, reste < 1 ? 2 : 1], rosee: v.sec === 'aucun' ? '+' + (T + 10) : (td > 0 ? '+' : '−') + Math.abs(td), classe: cl }, d: { aspi, reste }, max: nice(aspi * 1.02),
        dit: v.sec === 'aucun' ? `<span><strong>${fr(reste, 1)} litres d’eau par jour</strong> se déposent dans vos tuyaux et vos machines. ${v.temp < 5 ? 'En hiver, elle peut geler.' : 'Rouille, bouchons et pannes suivent.'}</span>`
          : `<span><strong>${v.sec === 'frigo' ? 'Le sécheur frigorifique suffit à la plupart des ateliers.' : v.sec === 'membrane' ? 'La membrane protège un poste isolé, sans électricité.' : 'L’adsorption convient aux réseaux exposés au gel et aux procédés sensibles.'}</strong> Il retire ${fr(born((1 - reste / sans) * 100, 0, 99.9), reste / sans < .02 ? 1 : 0)}&nbsp;% de l’eau restante.</span>`,
        phrase: `Bonjour, je souhaite un conseil pour sécher mon air comprimé. Débit : ${v.debit} m³/h, ${v.heures} h par jour, air aspiré à ${v.temp} °C et ${v.hr} % d’humidité.`
      };
    },
    dessin: {
      cuves(w, h, v, r, d) {
        const T = 34, B = 44, l = Math.min(150, (w - 58) / 2), g = Math.max(14, (w - 40 - 2 * l) / 3), H = h - T - B, x0 = 40 + g * .5, x1 = x0 + l + g;
        const cuve = (x, val, nom, id, c) => {
          const n = born(val / r.max) * H, y = T + H - n, vag = n > 3 ? 3.5 : 0;
          return `<clipPath id="cv-${id}"><rect x="${x}" y="${T}" width="${l}" height="${H}" rx="14"/></clipPath><rect x="${x}" y="${T}" width="${l}" height="${H}" rx="14" fill="${FOND}"/>`
            + `<g clip-path="url(#cv-${id})"><path fill="${c}" d="M${x} ${y.toFixed(1)}q${l / 4} ${-2 * vag} ${l / 2} 0t${l / 2} 0V${T + H}H${x}Z"/></g>`
            + txt(x + l / 2, T - 13, fr(val, val < 1 ? 2 : 1) + '&nbsp;L', 'middle', 'n f') + txt(x + l / 2, h - 20, nom[0], 'middle', 'f') + txt(x + l / 2, h - 3, nom[1], 'middle');
        };
        let s = '';
        [0, .5, 1].forEach(k => { const y = T + H * (1 - k); s += trait(36, y, w, y) + txt(30, y + 4, fr(r.max * k, r.max * k % 1 ? 1 : 0), 'end', 'n'); });
        s += cuve(x0, d.aspi, ['Aspirée', 'chaque jour'], 'a', REF) + cuve(x1, d.reste, ['Dans le réseau', v.sec === 'aucun' ? 'sans sécheur' : 'après sécheur'], 'r', AC);
        return [s, `Eau aspirée par jour : ${fr(d.aspi, 1)} litres. Eau qui entre dans le réseau : ${fr(d.reste, 2)} litres.`];
      }
    }
  });

  /* ---------- Filtration : la cascade ---------- */
  monte('cascade', {
    calcul(v, box) {
      box._etages = [v.sep, v.gen, v.fin, v.char];
      const h = v.char && v.fin ? .003 : v.fin ? .01 : v.gen ? .6 : 3, p = v.fin ? .01 : v.gen ? 1 : 0, dp = (v.sep ? .05 : 0) + (v.gen ? .08 : 0) + (v.fin ? .1 : 0) + (v.char ? .07 : 0);
      const cl = h <= .01 ? 1 : h <= .1 ? 2 : h <= 1 ? 3 : 4;
      return {
        m: { huile: [h, h < .01 ? 3 : h < .1 ? 2 : 1], part: p ? [p, p < 1 ? 2 : 0] : '> 10', dp: [dp, 2] },
        dit: v.char && !v.fin ? '<span><strong>Ajoutez le filtre fin.</strong> Sans lui, le charbon actif reçoit des aérosols d’huile et se sature en quelques jours.</span>'
          : v.fin && !v.gen ? '<span><strong>Ajoutez le filtre général.</strong> Il protège le filtre fin, qui se colmaterait trop vite.</span>'
            : `<span><strong>Classe d’huile ${cl} selon l’ISO 8573-1.</strong> ${['', v.char ? 'Pour l’agroalimentaire, la pharmacie et l’air sans odeur.' : 'Pour la peinture, l’instrumentation et les machines sensibles.', '', 'Pour l’outillage et les automatismes courants.', 'Réservé aux usages les moins sensibles.'][cl]} Ces filtres coûtent environ ${fr(dp * 7, 1)}&nbsp;% d’énergie en plus.</span>`,
        phrase: `Bonjour, je souhaite valider ma filtration. Étages envisagés : ${[v.sep && 'séparateur', v.gen && 'filtre 1 µm', v.fin && 'filtre 0,01 µm', v.char && 'charbon actif'].filter(Boolean).join(', ') || 'aucun'}.`
      };
    },
    prepare(box) {
      const c = $('[data-cascade]', box), x = c.getContext('2d'); let w = 0, h = 0, grains = [], actif = false, der = 0;
      const T = [{ c: '#2AA0E8', r: 3.6, stop: 0, q: .34 }, { c: '#A9B6C6', r: 2.8, stop: 1, q: .24, k: 1 }, { c: '#A9B6C6', r: 1.4, stop: 2, q: .18, k: 1 }, { c: '#D9942B', r: 2.6, stop: 1, q: .1 }, { c: '#D9942B', r: 1.5, stop: 2, q: .08 }, { c: '#D9942B', r: .9, stop: 3, q: .06 }];
      const tire = () => { let a = Math.random(); return T.find(t => (a -= t.q) < 0) || T[0]; };
      const neuf = x0 => ({ t: tire(), x: x0, y: .1 + Math.random() * .8, v: .13 + Math.random() * .09, ph: Math.random() * 6, m: 1 });
      const XF = [.2, .4, .6, .8];
      const taille = () => { const b = c.getBoundingClientRect(); if (!b.width) return false; const d = Math.min(2, devicePixelRatio || 1); w = b.width; h = b.height; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); return true; };
      const lim = (i, y) => XF[i] + (18 - y * (h - 50) * .218) / w;
      const avance = (dt, e) => {
        while (grains.length < Math.min(170, w / 4.4)) grains.push(neuf(-Math.random() * .25));
        grains = grains.filter(g => {
          const mur = XF.findIndex((_, i) => e[i] && (i === g.t.stop || (i > g.t.stop && i < 3 && g.t.stop < 3 && i > 0))), stop = mur >= 0 ? lim(mur, g.y) : 9;
          if (g.colle) { g.y += dt * .22; g.m -= dt * .75; } else { const avant = g.x; g.x += dt * g.v; if (avant < stop && g.x >= stop) { g.x = stop; g.colle = 1; } }
          return !(g.x > 1.03 || g.m <= 0 || g.y > .98);
        });
      };
      const dessine = e => {
        x.clearRect(0, 0, w, h); const Y0 = 34, Y1 = h - 16;
        x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(0, Y0, w, Y1 - Y0);
        XF.forEach((f, i) => {
          const px = f * w, on = e[i]; x.save(); x.beginPath(); x.moveTo(px + 9, Y0); x.lineTo(px + 27, Y0); x.lineTo(px + 27 - (Y1 - Y0) * .218, Y1); x.lineTo(px + 9 - (Y1 - Y0) * .218, Y1); x.closePath();
          x.fillStyle = on ? 'rgba(42,160,232,.34)' : 'rgba(255,255,255,.05)'; x.fill(); x.restore();
          x.fillStyle = on ? '#fff' : 'rgba(255,255,255,.62)'; x.font = '500 12px "JetBrains Mono",monospace'; x.textAlign = 'center'; x.fillText(w < 420 ? ['Eau', '1', '0,01', 'C'][i] : ['Eau', '1 µm', '0,01 µm', 'Charbon'][i], px + 18, 21);
        });
        for (const g of grains) {
          x.globalAlpha = Math.max(0, g.m); x.fillStyle = g.t.c; const px = g.x * w, py = Y0 + g.y * (Y1 - Y0) + Math.sin(g.ph + g.x * 22) * 2.5;
          if (g.t.k) x.fillRect(px - g.t.r, py - g.t.r, g.t.r * 2, g.t.r * 2); else { x.beginPath(); x.arc(px, py, g.t.r, 0, 7); x.fill(); }
        }
        x.globalAlpha = 1;
      };
      const pas = t => { if (!actif) return; const dt = Math.min(.05, (t - der) / 1000), e = box._etages || []; der = t; avance(dt, e); dessine(e); requestAnimationFrame(pas); };
      const etabli = () => { const e = box._etages || []; grains = []; for (let i = 0; i < 220; i++) avance(.05, e); dessine(e); };
      const lance = () => {
        if (!taille()) return;
        if (!grains.length || calme) etabli();
        if (!calme && !actif) { actif = true; der = performance.now(); requestAnimationFrame(pas); }
      };
      if ('IntersectionObserver' in window) new IntersectionObserver(es => { if (es[0].isIntersecting) lance(); else actif = false; }).observe(c); else lance();
      window.addEventListener('resize', () => { if (w) taille(); });
      if (calme) box.addEventListener('input', () => setTimeout(lance, 0));
    }
  });

  /* ---------- Réservoirs : le volume, dessiné à l’échelle ---------- */
  const TAILLES = [50, 100, 150, 200, 270, 500, 720, 900, 1000, 1500, 2000, 3000, 4000, 5000, 6000, 8000, 10000];
  const dims = V => { const d = Math.cbrt(4 * V / 1000 / (Math.PI * 2.5)); return [d, 2.5 * d]; };
  monte('cuve', {
    calcul(v) {
      const q = v.debit / 3.6, V1 = .25 * q * 30 / v.ecart, V2 = v.pointe / v.ecart, V = TAILLES.find(t => t >= Math.max(V1, V2) * .97) || 10000, cycle = Math.round(V * v.ecart / (.25 * q)), psv = V * 11, [d, h] = dims(V);
      return {
        m: { vol: [V, 0], cycle: [Math.min(cycle, 3600), 0], psv: [psv, 0] }, d: { V }, dia: d, haut: h,
        dit: `<span><strong>${V2 > V1 ? 'La pointe dimensionne votre cuve.' : 'Le débit du compresseur dimensionne votre cuve.'}</strong> ${psv > 10000 ? 'À partir de 10&nbsp;000 bar·L, une déclaration de mise en service s’ajoute au suivi périodique : nous nous en occupons.' : psv > 200 ? 'Cette cuve fait l’objet d’un suivi périodique : nous planifions les contrôles avec vous.' : 'Une petite cuve, simple à installer au plus près du poste.'}</span>`,
        phrase: `Bonjour, je souhaite une offre pour un réservoir d’environ ${fr(V)} litres. Compresseur de ${v.debit} m³/h, écart de pression accepté de ${fr(v.ecart, 1)} bar, pointe de ${v.pointe} litres.`
      };
    },
    dessin: {
      cuve(w, h, v, r, d) {
        const [D, H] = dims(d.V), pied = .22, tot = Math.max(2.15, H + pied + .12), e = (h - 46) / tot, sol = h - 26, L = D * e, B = H * e, P = pied * e;
        const large = L + .95 * e, x = Math.max(6, (w - large) / 2 - 6), cx = x + L / 2, y = sol - P - B, b = Math.min(L * .24, B * .3);
        const px = x + L + .55 * e + 8, m = k => (k * e).toFixed(1);
        let s = `<defs><linearGradient id="acier" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#5E7086"/><stop offset=".22" stop-color="#DCE4EC"/><stop offset=".4" stop-color="#AEBBC9"/><stop offset=".72" stop-color="#7C8DA1"/><stop offset="1" stop-color="#41526A"/></linearGradient></defs>`;
        s += `<path class="gr" style="stroke:rgba(255,255,255,.4)" d="M4 ${sol + .5}H${w - 4}"/>`;
        [.16, .84].forEach(k => { s += `<path stroke="#8FA3BD" stroke-width="${Math.max(3, .05 * e).toFixed(1)}" stroke-linecap="round" d="M${(x + L * k).toFixed(1)} ${(y + B - b * .5).toFixed(1)}L${(x + L * (k < .5 ? k - .05 : k + .05)).toFixed(1)} ${sol - 2}"/>`; });
        s += `<path fill="url(#acier)" d="M${x.toFixed(1)} ${(y + b).toFixed(1)}C${x.toFixed(1)} ${y.toFixed(1)} ${(x + L).toFixed(1)} ${y.toFixed(1)} ${(x + L).toFixed(1)} ${(y + b).toFixed(1)}V${(y + B - b).toFixed(1)}C${(x + L).toFixed(1)} ${(y + B).toFixed(1)} ${x.toFixed(1)} ${(y + B).toFixed(1)} ${x.toFixed(1)} ${(y + B - b).toFixed(1)}Z"/>`;
        [.13, .87].forEach(k => { const yy = y + B * k + (k < .5 ? b * .5 : -b * .5); s += `<path fill="none" stroke="rgba(11,31,58,.28)" d="M${x.toFixed(1)} ${yy.toFixed(1)}Q${cx.toFixed(1)} ${(yy + b * .22).toFixed(1)} ${(x + L).toFixed(1)} ${yy.toFixed(1)}"/>`; });
        s += `<text x="${cx.toFixed(1)}" y="${(y + B / 2 + 5).toFixed(1)}" text-anchor="middle" class="n" style="fill:#0B1F3A;font-weight:600;font-size:${Math.max(11, Math.min(19, L * .2)).toFixed(0)}px">${fr(Math.round(d.V))}&nbsp;L</text>`;
        // personne de 1,75 m
        const yy = k => (sol - k * e).toFixed(1), g = (dx, hw, a, z, rr) => `<rect x="${(px + (dx - hw / 2) * e).toFixed(1)}" y="${yy(z)}" width="${m(hw)}" height="${m(z - a)}" rx="${m(rr)}"/>`;
        s += `<g fill="${AC}"><circle cx="${px.toFixed(1)}" cy="${yy(1.635)}" r="${m(.115)}"/>${g(0, .31, .8, 1.48, .08)}${g(-.205, .085, .78, 1.45, .04)}${g(.205, .085, .78, 1.45, .04)}${g(-.083, .135, 0, .95, .05)}${g(.083, .135, 0, .95, .05)}</g>`;
        s += txt(px, sol + 19, '1,75 m', 'middle', 'n') + txt(cx, sol + 19, `Ø ${fr(D, 2)} × ${fr(H, 1)} m`, 'middle', 'n');
        return [s, `Réservoir vertical de ${fr(d.V)} litres, environ ${fr(r.dia, 2)} m de diamètre et ${fr(r.haut, 1)} m de haut, à côté d’une personne de 1,75 m.`];
      }
    }
  });

  /* ---------- Azote : bouteilles ou production sur site ---------- */
  monte('azote', {
    calcul(v) {
      const ratio = { 95: 2, 99: 2.8, 99.9: 3.8, 99.999: 6.7 }[v.purete], n = Math.ceil(v.conso / 10), achat = v.conso * 12 * v.prix, site = v.conso * 12 * ratio * .115 * v.elec;
      return {
        m: { bout: [n, 0], achat: [Math.round(achat / 10) * 10, 0], site: [Math.round(site / 10) * 10, 0] }, d: { n },
        dit: `<span><strong>${fr(Math.round((achat - site) / 100) * 100)}&nbsp;€ par an</strong> séparent les deux solutions, avant l’achat et l’entretien du générateur. À ${v.purete.replace('.', ',')}&nbsp;%, il faut environ ${fr(ratio, 1)}&nbsp;m³ d’air pour 1&nbsp;m³ d’azote.</span>`,
        phrase: `Bonjour, je souhaite étudier une production d’azote sur site. Consommation : ${v.conso} m³ par mois, pureté ${v.purete.replace('.', ',')} %, prix actuel de ${fr(v.prix, 1)} € par m³ en bouteilles.`
      };
    },
    dessin: {
      bouteilles(w, h, v, r, d) {
        const n = Math.max(1, Math.round(d.n)), k = .30; let c = Math.ceil(Math.sqrt(n * w / h / k)), l = Math.ceil(n / c), lw = w / c;
        while (lw / k * l > h) { c++; l = Math.ceil(n / c); lw = w / c; }
        lw = Math.min(lw, 30); const lh = lw / k, a = lw * .7; let p = '';
        for (let i = 0; i < n; i++) {
          const x = (i % c) * lw + (lw - a) / 2, y = h - (Math.floor(i / c) + 1) * lh + lh * .06, H = lh * .9, e = a * .5;
          p += `M${x.toFixed(1)} ${(y + H).toFixed(1)}V${(y + H * .24).toFixed(1)}q0 ${(-H * .12).toFixed(1)} ${(a * .32).toFixed(1)} ${(-H * .14).toFixed(1)}v${(-H * .1).toFixed(1)}h${(a * .36).toFixed(1)}v${(H * .1).toFixed(1)}q${(a * .32).toFixed(1)} ${(H * .02).toFixed(1)} ${(a * .32).toFixed(1)} ${(H * .14).toFixed(1)}V${(y + H).toFixed(1)}z`;
        }
        return [`<path fill="${REF}" d="${p}"/>`, `${n} bouteilles de 10 m³ par mois.`];
      }
    }
  });

  /* ---------- Réseaux : diamètre et perte de charge ---------- */
  const TUBES = [[20, 16.5], [25, 21], [32, 28], [40, 36], [50, 46], [63, 59], [80, 75], [110, 104], [168, 161]];
  const SOMME = TUBES.reduce((s, t) => s + t[0], 0), ecart = w => w < 520 ? 5 : 14;
  const chute = (q, L, d, p) => 450 * Math.pow(q / 3.6, 1.85) * L / (Math.pow(d, 5) * (p + 1));
  monte('tube', {
    calcul(v) {
      const dp = TUBES.map(t => chute(v.debit, v.long, t[1], v.bar)), i = Math.max(0, dp.findIndex(x => x <= .1)) || (dp[0] <= .1 ? 0 : dp[8] <= .1 ? dp.findIndex(x => x <= .1) : 8), d = TUBES[i];
      const vit = v.debit / 3600 / (v.bar + 1) / (Math.PI * d[1] * d[1] / 4e6), av = i ? dp[i - 1] : 0;
      return {
        i, dp, m: { diam: [d[0], 0], dp: [dp[i], dp[i] < .01 ? 3 : 2], vit: [vit, 1] }, d: {},
        dit: `<span>${i ? `<strong>En ${TUBES[i - 1][0]}&nbsp;mm, vous perdriez ${fr(Math.min(av, v.bar), juste(av))}&nbsp;bar.</strong> ` + (av >= v.bar * .5 ? 'Le réseau ne pourrait pas alimenter vos machines.' : `Le compresseur consommerait environ ${fr(av * 7, 1)}&nbsp;% d’énergie en plus pour compenser.`) : '<strong>Le plus petit tube suffit pour ce débit.</strong> Prévoyez tout de même une marge pour vos futures extensions.'}</span>`,
        phrase: `Bonjour, je souhaite un réseau d’air comprimé. Débit : ${v.debit} m³/h, longueur : ${v.long} m, pression : ${fr(v.bar, 1)} bar. Diamètre estimé : ${d[0]} mm.`
      };
    },
    haut: { tubes: w => (w - ecart(w) * 8) / SOMME * 168 + 78 },
    dessin: {
      tubes(w, h, v, r) {
        const B = 48, T = 26, g = ecart(w), e = Math.min((w - g * 8) / SOMME, (h - T - B) / 168); let x = (w - SOMME * e - g * 8) / 2, s = '';
        TUBES.forEach(([de, di], i) => {
          const R = de * e / 2, ri = di * e / 2, cx = x + R, cy = h - B - R, ici = i === r.i, trop = i < r.i; x += 2 * R + g;
          s += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R.toFixed(1)}" fill="${ici ? AC : trop ? 'rgba(143,163,189,.35)' : 'rgba(42,160,232,.4)'}"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(ri * .96).toFixed(1)}" fill="#071A34"/>`;
          if (ici || w >= 620 || i > 4) s += txt(cx, h - B + 20, de, 'middle', ici ? 'n f' : 'n');
          if (ici) s += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(R + 5).toFixed(1)}" fill="none" stroke="#fff" stroke-width="2"/>`;
          if (w >= 620 && i > 1 || ici) s += txt(cx, cy - R - 13, r.dp[i] > 9.9 ? '&gt; 10' : r.dp[i] < .0005 ? '&lt; 0,001' : fr(r.dp[i], r.dp[i] < .01 ? 3 : 2), 'middle', ici ? 'n f' : 'n');
        });
        s += txt(0, h - 6, 'Diamètre extérieur en mm') + (w >= 520 ? txt(w, h - 6, 'Au-dessus : perte de charge en bar', 'end') : '');
        return [s, `Diamètre conseillé : ${TUBES[r.i][0]} mm, perte de charge de ${fr(r.dp[r.i], 3)} bar.`];
      }
    }
  });

  /* ---------- Catalogue : une première configuration ---------- */
  monte('guide', {
    calcul(v, box) {
      const P = '#/produits/', sh = v.contact === 'oui', petit = v.taille === 'petit', long = v.duree !== 'court';
      const varie = v.varie === 'oui', nuit = v.duree === 'continu';
      const comp = sh ? ['Compresseur sans huile', petit ? (long ? 'Piston sec ou scroll, air classe 0' : 'Piston sec sur roues, air classe 0') : `Vis sèche ou à eau, vitesse ${varie ? 'variable' : 'fixe'}`, 'compresseurs-sans-huile', petit ? 'tech-piston-sec' : varie ? 'gamme-sans-huile' : 'tech-vis-seche']
        : petit ? (nuit ? ['Compresseur à palettes', 'Silencieux, il accepte un service prolongé', 'compresseurs-pistons-palettes', 'gamme-pistons'] : ['Compresseur à piston', long ? 'Biétagé, sur réservoir' : 'Monoétagé, mobile ou fixe', 'compresseurs-pistons-palettes', long ? 'tech-bietage' : 'tech-monoetage'])
          : varie ? ['Compresseur à vis, vitesse variable', nuit ? 'Avec une machine de secours en service continu' : 'Il suit votre consommation au plus près', 'compresseurs-a-vis', 'gamme-vis'] : ['Compresseur à vis, vitesse fixe', nuit ? 'Avec une machine de secours en service continu' : 'Simple et économique à charge stable', 'compresseurs-a-vis', 'tech-vis-fixe'];
      const res = petit ? (varie ? ['Réservoir de 500 litres', 'Il absorbe vos pointes de consommation', 'tech-cuve-h'] : ['Réservoir de 200 à 500 litres', 'Souvent intégré sous le compresseur', 'tech-cuve-h'])
        : v.taille === 'moyen' ? (long ? ['Réservoir de 500 à 1 000 litres', 'Vertical, pour gagner de la place', 'tech-cuve-v'] : ['Réservoir de 1 000 litres', 'Il couvre vos besoins courts sans relancer', 'tech-cuve-v'])
          : ['Réservoir de 2 000 litres et plus', long ? 'Complété par un tampon près des pointes' : 'Il couvre vos besoins courts sans relancer', 'tech-cuve-v'];
      const sec = v.contact === 'non' ? ['Sécheur frigorifique', 'Point de rosée à +3 °C', 'tech-frigo'] : ['Sécheur par adsorption', 'Point de rosée à −40 °C', 'tech-adsorption'];
      const fil = v.contact === 'non' ? ['Filtres 1 µm et 0,01 µm', 'Pour l’outillage et les automatismes', 'tech-filtres'] : sh ? ['Filtration finale', 'Particules et stérilisation au point d’utilisation', 'gamme-filtration'] : ['Filtres fins et charbon actif', 'Huile résiduelle jusqu’à 0,003 mg/m³', 'gamme-filtration'];
      const liste = [comp, [res[0], res[1], 'reservoirs-air-comprime', res[2]], [sec[0], sec[1], 'secheurs-air-comprime', sec[2]], [fil[0], fil[1], 'filtration-air-comprime', fil[2]]];
      $$('[data-config]', box).forEach((a, i) => {
        const [t, d, r, im] = liste[i], img = $('img', a); a.href = P + r; $('strong', a).textContent = t; $('.cf-t>span', a).textContent = d;
        if (a._im !== im) { a._im = im; img.src = AFI.image(im); if (img.animate && !calme) img.animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
      });
      return { m: {}, phrase: 'Bonjour, je souhaite un devis pour cette configuration : ' + liste.map(l => l[0].toLowerCase()).join(', ') + '.' };
    }
  });

  /* ---------- Fuites : la part perdue, en mois de l’année ---------- */
  monte('fuites', {
    calcul(v) {
      const kwh = v.kw * v.heures * v.taux / 100, q = v.kw * 9.7 / 3.6 * v.taux / 100, trou = Math.sqrt(q / 1.17);
      return {
        m: { euros: [Math.round(kwh * v.prix / 10) * 10, 0], kwh: [Math.round(kwh / 100) * 100, 0], trou: [trou, 1] }, d: { part: v.taux / 100 },
        dit: `<span><strong>Votre compresseur travaille ${rond(12 * v.taux / 100)} mois par an pour rien.</strong> Réparer les fuites se rembourse souvent en quelques mois.</span>`,
        phrase: `Bonjour, je souhaite un audit de mes fuites d’air comprimé. Compresseur de ${v.kw} kW, ${v.heures} h par an, fuites estimées à ${v.taux} %, soit environ ${fr(kwh * v.prix)} € par an.`
      };
    },
    dessin: {
      part(w, h, v, r, d) {
        const M = w < 460 ? 'J F M A M J J A S O N D'.split(' ') : ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'], g = w < 460 ? 3 : 6, l = (w - 11 * g) / 12, y = 34, H = 62, n = 12 * d.part; let s = txt(0, 16, 'Énergie de l’année qui part dans les fuites', 'start');
        M.forEach((m, i) => {
          const x = i * (l + g), p = born(n - i);
          s += `<rect x="${x.toFixed(1)}" y="${y}" width="${l.toFixed(1)}" height="${H}" rx="6" fill="rgba(42,160,232,.3)"/>`;
          if (p > 0) s += `<rect x="${x.toFixed(1)}" y="${y}" width="${Math.max(3, l * p).toFixed(1)}" height="${H}" rx="${Math.min(6, l * p / 2).toFixed(1)}" fill="${PERTE}"/>`;
          s += txt(x + l / 2, y + H + 21, m, 'middle', i < Math.ceil(n) ? 'f' : '');
        });
        return [s, `${rond(n)} mois sur 12 d’énergie perdue dans les fuites.`];
      }
    }
  });

  /* ---------- Conseil : l’addition des équipements ---------- */
  const MOTEURS = [2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55, 75, 90, 110, 132, 160, 200, 250];
  monte('besoin', {
    prepare(box, maj) {
      box.addEventListener('click', e => {
        const b = e.target.closest('[data-pas]'); if (!b) return;
        const o = $('output', b.parentNode), n = born(+o.textContent + +b.dataset.pas, 0, 99); o.textContent = n; maj(true);
      });
    },
    calcul(v, box) {
      let tot = 0; const l = [];
      $$('.pas', box).forEach(p => { const n = +$('output', p).textContent; tot += n * p.dataset.q; $('[data-pas="-1"]', p).disabled = !n; if (n) l.push(`${n} × ${$('strong', p).textContent.toLowerCase()}`); });
      const net = tot * v.simul / 100, fuite = net * .1, res = net * .2, q = net + fuite + res, kw = q / 9.7, mot = MOTEURS.find(m => m >= kw) || 250, vol = TAILLES.find(t => t >= .25 * q / 3.6 * 30 * .97) || 10000;
      return {
        m: { kw: q ? [mot, mot % 1 ? 1 : 0] : '0', debit: [Math.round(q), 0], res: q ? [vol, 0] : '0' }, d: { tot, net, fuite, res },
        dit: !q ? '<span><strong>Ajoutez au moins un équipement</strong> pour obtenir une estimation.</span>' : `<span><strong>${mot >= 7.5 ? 'Un compresseur à vis' : 'Un compresseur à piston ou une petite vis'}</strong> de ${fr(mot, mot % 1 ? 1 : 0)}&nbsp;kW fournit environ ${fr(mot * 9.7)}&nbsp;m³/h à 7 bar. Tout faire tourner en même temps demanderait ${fr(tot)}&nbsp;m³/h.</span>`,
        phrase: `Bonjour, je souhaite dimensionner mon installation. Équipements : ${l.join(', ') || 'à préciser'}. Simultanéité : ${v.simul} %. Estimation : ${fr(q)} m³/h, environ ${fr(mot, mot % 1 ? 1 : 0)} kW.`
      };
    },
    dessin: {
      somme(w, h, v, r, d) {
        const max = Math.max(d.tot, d.net + d.fuite + d.res, 10), X = q => q / max * (w - 2), q = d.net + d.fuite + d.res; let s = txt(0, 16, 'Tout en même temps') + txt(w, 16, fr(d.tot) + '&nbsp;m³/h', 'end', 'n f') + barre(0, 26, X(d.tot), 22, REF);
        s += txt(0, 88, 'Débit à fournir') + txt(w, 88, fr(q) + '&nbsp;m³/h', 'end', 'n f');
        const a = X(d.net), b = X(d.fuite), c = X(d.res);
        if (q > 0) s += `<rect x="0" y="98" width="${Math.max(0, a - 1).toFixed(1)}" height="22" fill="${AC}"/><rect x="${(a + 1).toFixed(1)}" y="98" width="${Math.max(0, b - 2).toFixed(1)}" height="22" fill="${PERTE}"/>` + `<g transform="translate(${(a + b + 1).toFixed(1)} 0)">${barre(0, 98, c - 1, 22, '#A8DEFF')}</g>`;
        const lg = [[AC, 'Consommation'], [PERTE, 'Fuites'], ['#A8DEFF', 'Réserve']]; let x = 0;
        lg.forEach(([k, t]) => { s += `<rect x="${x}" y="142" width="11" height="11" rx="3" fill="${k}"/>` + txt(x + 18, 152, t); x += t.length * 7.2 + 44; });
        return [s, `Somme des équipements : ${fr(d.tot)} m³/h. Débit à fournir : ${fr(q)} m³/h.`];
      }
    }
  });

  /* ---------- Maintenance : les révisions des douze prochains mois ---------- */
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const COURTS = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  monte('revision', {
    calcul(v) {
      const pas = +v.pas, reste = pas - v.compteur, parSem = v.semaine, sem = Math.max(0, reste) / parSem, now = new Date(), prem = Math.min(sem, 52), dates = [], ecart = Math.min(pas / parSem, 52);
      for (let s = prem; s <= 52.2; s += ecart) dates.push(s);
      const j = new Date(now.getTime() + prem * 7 * 864e5), retard = reste <= 0;
      return {
        m: { date: retard ? 'À faire' : `${MOIS[j.getMonth()][0].toUpperCase()}${MOIS[j.getMonth()].slice(1)} ${j.getFullYear()}`, reste: [Math.max(0, reste), 0], an: [Math.max(1, Math.round(52 / ecart)), 0] }, d: { prem }, dates, now,
        dit: retard ? '<span><strong>L’intervalle est dépassé.</strong> Une huile fatiguée use l’étage de compression : prenez rendez-vous rapidement.</span>'
          : `<span><strong>${reste / parSem > 52 ? 'Votre machine tourne peu : une révision annuelle suffit.' : `Il reste environ ${fr(sem)} semaine${sem >= 2 ? 's' : ''}.`}</strong> Au programme : vidange, filtres à air et à huile, contrôle du séparateur et des sécurités.</span>`,
        phrase: `Bonjour, je souhaite planifier une révision. Machine à ${v.compteur} h depuis la dernière, ${v.semaine} h de marche par semaine, intervalle de ${fr(pas)} h.`
      };
    },
    dessin: {
      frise(w, h, v, r) {
        const y = 82, X = s => 12 + s / 52 * (w - 24), n = r.now, petits = w < 520; let s = `<rect x="12" y="${y - 3}" width="${w - 24}" height="6" rx="3" fill="${FOND}"/><rect x="12" y="${y - 3}" width="${Math.max(6, X(r.dates[0]) - 12).toFixed(1)}" height="6" rx="3" fill="${AC}"/>`;
        const sem = d => (d - n) / 6048e5;
        for (let i = 0; i <= 12; i++) {
          const deb = new Date(n.getFullYear(), n.getMonth() + i, 1), fin = new Date(n.getFullYear(), n.getMonth() + i + 1, 1), x1 = X(born(sem(deb), 0, 52)), x2 = X(born(sem(fin), 0, 52));
          if (i && sem(deb) <= 52) s += trait(x1, y + 24, x1, y + 34);
          if (x2 - x1 > (petits ? 17 : 30)) s += txt((x1 + x2) / 2, y + 34, petits ? MOIS[deb.getMonth()][0].toUpperCase() : COURTS[deb.getMonth()], 'middle');
        }
        s += `<circle class="pt" cx="12" cy="${y}" r="6" fill="${REF}"/>` + txt(6, y - 20, 'Aujourd’hui');
        r.dates.forEach((sem, i) => { const x = X(sem); s += `<path fill="${i ? 'rgba(42,160,232,.55)' : '#fff'}" d="M${(x - 4).toFixed(1)} ${y - 17}h16l-7.4 34h-16z"/>`; if (!i && x > 120) s += txt(born(x, 60, w - 50), y - 32, 'Prochaine révision', 'middle', 'f'); });
        return [s, `${r.dates.length} révision${r.dates.length > 1 ? 's' : ''} sur les douze prochains mois, la première dans ${fr(r.dates[0])} semaines.`];
      }
    }
  });

  /* ---------- Dépannage : les bons réflexes ---------- */
  monte('panne', {
    calcul(v, box) {
      $$('[data-diag]', box).forEach(d => { d.hidden = d.dataset.diag !== v.panne; });
      return { m: {}, phrase: `Bonjour, mon compresseur est en panne. Symptôme : ${$(`[data-diag="${v.panne}"] h3`, box).textContent.toLowerCase()}. Marque et modèle : ` };
    }
  });

  /* ---------- Installation : chantier classique ou prémonté ---------- */
  monte('chantier', {
    calcul(v) {
      const afi = Math.max(.5, Math.round(v.jours * .15 * 2) / 2), h = (v.jours - afi) * v.arret;
      return {
        m: { jours: [afi, afi % 1 ? 1 : 0], jourU: afi < 2 ? 'jour' : 'jours', heures: [h, h % 1 ? 1 : 0], euros: [Math.round(h * v.cout / 100) * 100, 0] }, d: { a: v.jours, b: afi },
        dit: `<span><strong>${fr(v.jours - afi, (v.jours - afi) % 1 ? 1 : 0)} jour${v.jours - afi < 2 ? '' : 's'} de moins sur votre site.</strong> La centrale arrive testée : il reste à la poser, à la raccorder et à la mettre en service.</span>`,
        phrase: `Bonjour, je souhaite étudier une centrale prémontée. Chantier estimé à ${v.jours} jours en montage classique, ${fr(v.arret, 1)} h d’arrêt d’air par jour.`
      };
    },
    dessin: {
      barres(w, h, v, r, d) {
        const X = j => j / 20 * (w - 64); let s = '';
        [['Montage sur place', d.a, REF, v.jours], ['Centrale prémontée par AFI', d.b, AC, r.d.b]].forEach(([t, j, c, n], i) => { const y = 14 + i * 78; s += txt(0, y, t, 'start', i ? 'f' : '') + barre(0, y + 11, Math.max(5, X(j)), 22, c) + txt(X(j) + 12, y + 27, `${fr(n, n % 1 ? 1 : 0)} jour${n >= 2 ? 's' : ''}`, 'start', 'n f'); });
        return [s, `Montage sur place : ${v.jours} jours. Centrale prémontée : ${fr(r.d.b, 1)} jours.`];
      }
    }
  });

  /* ---------- Modernisation : autodiagnostic ---------- */
  monte('etat', {
    calcul(v, box) {
      const n = $$('[data-poids]:checked', box).reduce((s, i) => s + +i.dataset.poids, 0), oui = $$('[data-poids]:checked', box).map(i => i.parentNode.querySelector('strong').textContent.toLowerCase());
      const [t, d] = n < 25 ? ['Rien ne presse', 'Votre installation se comporte bien. Un entretien régulier suffit, et un relevé de consommation tous les deux ans permet de suivre la dérive.']
        : n < 60 ? ['Une étude vaut la peine', 'Quelques réglages ou un changement ciblé, régulation, sécheur ou réservoir, peuvent déjà réduire la facture.'] : ['À traiter en priorité', 'Les signes s’additionnent. Un audit chiffré vous dira s’il faut moderniser la machine ou la remplacer, avec reprise de l’ancienne.'];
      $('[data-avis]', box).textContent = t; $('[data-avis-txt]', box).textContent = d;
      return { m: {}, d: { n }, phrase: `Bonjour, je souhaite un diagnostic de mon installation. J’observe : ${oui.join(', ') || 'rien de particulier'}.` };
    },
    dessin: {
      jauge(w, h, v, r, d) {
        const cx = w / 2, R = Math.min(w / 2 - 14, h - 62), cy = R + 18, P = (a, q) => [cx - Math.cos(a) * q, cy - Math.sin(a) * q], arc = (a, b, c) => { const p = P(a, R), q = P(b, R); return `<path fill="none" stroke="${c}" stroke-width="15" d="M${p.map(k => k.toFixed(1)).join(' ')}A${R} ${R} 0 0 1 ${q.map(k => k.toFixed(1)).join(' ')}"/>`; };
        const A = k => k * Math.PI, e = .012; let s = arc(A(0), A(.25 - e), 'rgba(42,160,232,.4)') + arc(A(.25 + e), A(.6 - e), '#2AA0E8') + arc(A(.6 + e), A(1), PERTE);
        for (let i = 0; i <= 10; i++) { const p = P(A(i / 10), R - 16), q = P(A(i / 10), R - (i % 5 ? 23 : 28)); s += `<path stroke="rgba(255,255,255,.5)" stroke-width="1.5" d="M${p.join(' ')}L${q.join(' ')}"/>`; }
        s += `<g transform="translate(${cx.toFixed(1)} ${cy}) rotate(${(d.n * 1.8 - 90).toFixed(1)})"><path fill="#fff" d="M-4 8L-1.2 ${-(R - 36)}h2.4L4 8z"/></g><circle cx="${cx.toFixed(1)}" cy="${cy}" r="12" fill="#071A34" stroke="#fff" stroke-width="3"/>`;
        s += txt(cx, cy + 40, `${Math.round(d.n)}&nbsp;/&nbsp;100`, 'middle', 'n f');
        return [s, `Intérêt d’une modernisation : ${r.d.n} sur 100.`];
      }
    }
  });

  /* ---------- Pièces : la plaque signalétique ---------- */
  monte('plaque', {
    prepare(box) {
      $$('[data-champ]', box).forEach(b => b.addEventListener('click', () => {
        $$('[data-champ]', box).forEach(a => { const on = a === b; a.classList.toggle('on', on); a.setAttribute('aria-pressed', String(on)); });
        $$('[data-champ-txt]', box).forEach(t => { t.hidden = t.dataset.champTxt !== b.dataset.champ; });
      }));
    },
    calcul: () => ({ m: {}, phrase: 'Bonjour, je cherche une pièce détachée. Marque : \nModèle : \nNuméro de série : \nAnnée : \nHeures de marche : \nPièce recherchée : ' })
  });

  /* ---------- Location : la plus petite machine qui couvre le besoin ---------- */
  monte('parc', {
    calcul(v, box) {
      const u = $('[data-unites]', box).dataset.unites.split(';').map(l => { const [ref, nom, kw, q, ver] = l.split('|'); return { ref, nom, kw: +kw, q: +q, ver }; });
      const ok = u.filter(m => m.ver === v.version).sort((a, b) => a.q - b.q), ch = ok.find(m => m.q >= v.debit) || null, seul = ch || ok[ok.length - 1];
      return {
        u, ch, m: { ref: ch ? ch.nom : 'À étudier', kw: ch ? [ch.kw, ch.kw % 1 ? 1 : 0] : '…', marge: ch ? [Math.round((ch.q / v.debit - 1) * 100), 0] : '…' }, d: { debit: v.debit },
        dit: ch ? `<span><strong>${ch.ref}, disponible au dépôt.</strong> Livraison sous 8 h en Île-de-France pour ${v.jours} jour${v.jours > 1 ? 's' : ''} de location. <a href="#loc-demande" data-louer="${ch.ref}">Demander ce matériel</a></span>`
          : `<span><strong>Aucune machine seule ne couvre ce débit dans cette version.</strong> Nous pouvons en coupler plusieurs ou vous proposer une autre version : <a href="tel:+33782374830">appelez-nous</a>.</span>`,
        phrase: '', seul
      };
    },
    prepare(box) { box.addEventListener('click', e => { const a = e.target.closest('[data-louer]'), s = $('#l-materiel'); if (a && s) s.value = a.dataset.louer; }); },
    dessin: {
      parc(w, h, v, r, d) {
        const l = r.u.slice().sort((a, b) => a.q - b.q), L = w < 460 ? 72 : 92, R = w - 48, X = q => L + q / 460 * (R - L), H = 30, pas = (h - H - 4) / l.length, x = X(d.debit); let s = '';
        l.forEach((m, i) => { const y = H + 6 + i * pas, on = r.ch === m, dispo = m.ver === v.version; s += txt(0, y + 13, m.ref, 'start', on ? 'n f' : 'n') + `<g opacity="${dispo ? 1 : .32}">${barre(L, y, X(m.q) - L, 17, on ? AC : REF)}</g>` + txt(w, y + 13, fr(m.q), 'end', on ? 'n f' : 'n'); });
        const dit = `Besoin ${fr(d.debit)}&nbsp;m³/h`, fin = x > w * .56;
        s += `<path stroke="#fff" stroke-width="1.5" stroke-dasharray="6 4" d="M${x.toFixed(1)} ${H - 6}V${h - 2}"/><circle cx="${x.toFixed(1)}" cy="${H - 8}" r="3.5" fill="#fff"/>` + txt(fin ? x - 9 : x + 9, H - 4, dit, fin ? 'end' : 'start', 'f') + (x < w - 170 || w > 560 ? txt(w, H - 4, 'm³/h', 'end') : '');
        return [s, `Besoin de ${v.debit} m³/h. ${r.ch ? 'Matériel conseillé : ' + r.ch.ref + ', ' + r.ch.q + ' m³/h.' : 'Aucune machine seule ne couvre ce besoin.'}`];
      }
    }
  });
})();
