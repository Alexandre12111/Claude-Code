/* =====================================================================
   Ouverture « mise en pression » et passages d’une page à l’autre.
   L’air (des filets sur tout l’écran) est aspiré dans la vague du logo,
   la pression monte de 0 à 7 bar et remplit les lettres, puis le logo
   rejoint l’en-tête pendant que le voile se lève en suivant la vague.
   ===================================================================== */
(() => {
  const AFI = window.AFI = {};
  const racine = document.documentElement;
  AFI.calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Bords des trois vagues du logo, relevés sur le tracé vectoriel (repère du fichier logo-afi.svg) */
  const VAGUE = { x: 104, l: 1623,
    h: [549,551,552,551,547,540,530,518,504,486,466,443,417,389,362,336,310,286,262,240,221,203,187,173,160,149,139,130,123,117,112,108,105,103,103,104,105,109,115,125,142],
    b: [549,555,558,560,558,555,549,540,529,515,499,481,460,438,413,388,363,339,317,295,275,256,239,222,207,194,181,169,158,148,139,131,125,120,116,114,113,115,120,127,142] };
  const ONDE1 = { x: 81, l: 442, h: [366,381,391,397,399,398,394,387,378,366,351,333,310], b: [366,391,408,419,425,428,427,423,416,406,393,352,310] };
  const ONDE2 = { x: 45, l: 379, h: [416,431,441,450,455,459,460,459,457,452,446,437,425], b: [416,441,459,473,483,490,495,497,496,494,489,462,425] };
  const lerp = (a, b, t) => a + (b - a) * t;
  const born = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lisse = t => t * t * (3 - 2 * t);
  const io3 = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const bord = (r, cote, u) => {
    const a = r[cote], n = a.length - 1, i = Math.min(n - 1, Math.floor(u * n)), t = u * n - i;
    const p0 = a[Math.max(0, i - 1)], p1 = a[i], p2 = a[i + 1], p3 = a[Math.min(n, i + 2)];
    return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
  };
  AFI.outils = { lerp, born, lisse, io3 };
  AFI.courbe = u => { const m = (bord(VAGUE, 'h', born(u)) + bord(VAGUE, 'b', born(u))) / 2; return (549 - m) / 446; };  // 0 en bas à gauche, 1 au plus haut

  /* La vague à la largeur de l’écran : deux bords qui servent de découpe aux panneaux */
  const vagueEcran = () => {
    const w = racine.clientWidth, h = window.innerHeight, ep = Math.max(w, 820) * 3.1 / VAGUE.l, n = 100, haut = [], bas = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = ((bord(VAGUE, 'h', u) + bord(VAGUE, 'b', u)) / 2 - 142) / VAGUE.l * w, e = (bord(VAGUE, 'b', u) - bord(VAGUE, 'h', u)) * ep / 2;
      haut.push([w * u, m - e]); bas.push([w * u, m + e]);
    }
    const marge = 60 * ep, pente = 407 / VAGUE.l * w;
    const px = v => v.toFixed(1) + 'px';
    const dessus = (pts, y) => `polygon(-2px -4000px,${px(w + 2)} -4000px,${pts.slice().reverse().map(p => px(p[0]) + ' ' + px(p[1] + y)).join(',')},-2px ${px(pts[0][1] + y)})`;
    const dessous = (pts, y) => `polygon(-2px ${px(h + 4000)},-2px ${px(pts[0][1] + y)},${pts.map(p => px(p[0]) + ' ' + px(p[1] + y)).join(',')},${px(w + 2)} ${px(pts[n][1] + y)},${px(w + 2)} ${px(h + 4000)})`;
    return { haut, bas, dessus, dessous, y0: h + marge, y1: -(pente + marge) };
  };

  /* Passage d’une page à l’autre : la vague du logo traverse l’écran entre l’ancienne page et la nouvelle */
  AFI.passage = maj => {
    if (AFI.calme || !document.startViewTransition || document.hidden) { maj(); return Promise.resolve(); }
    const v = vagueEcran();
    const vt = document.startViewTransition(maj);
    vt.ready.then(() => {
      const o = { duration: 760, easing: 'cubic-bezier(.62,.02,.22,1)', fill: 'both' };
      racine.animate({ clipPath: [v.dessus(v.haut, v.y0), v.dessus(v.haut, v.y1)] }, { ...o, pseudoElement: '::view-transition-old(root)' });
      racine.animate({ clipPath: [v.dessous(v.bas, v.y0), v.dessous(v.bas, v.y1)] }, { ...o, pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
    return vt.finished.catch(() => {});
  };

  /* ---------- Écran d’ouverture ---------- */
  let finir;
  AFI.ouvert = new Promise(r => { finir = r; });
  let charge = false;
  AFI.pagePrete = () => { charge = true; };
  const terminer = el => {
    racine.classList.remove('ouverture-on', 'ouverture-vol');
    racine.classList.add('pret');
    if (el) el.remove();
    finir();
  };

  const jouer = el => {
    racine.classList.add('ouverture-on');
    racine.classList.remove('pret');
    const logo = el.querySelector('.ov-couleur'), blanc = el.querySelector('.ov-blanc'), fond = el.querySelector('.ov-fond'), nuit = el.querySelector('.ov-nuit');
    const jauge = el.querySelector('.ov-jauge'), val = el.querySelector('.ov-val'), barre = el.querySelector('.ov-barre i');
    const niveau = el.querySelector('.ov-niv'), vagueFond = el.querySelector('.ov-s'), txt = el.querySelector('.ov-t'), eclat = el.querySelector('.ov-ecl');

    if (AFI.calme) {                          // mouvement réduit : logo complet, simple fondu
      el.classList.add('fixe');
      const t0 = performance.now();
      const att = () => {
        if ((!charge && performance.now() - t0 < 5000) || performance.now() - t0 < 500) { setTimeout(att, 60); return; }
        el.classList.add('efface'); setTimeout(() => terminer(el), 260);
      };
      att(); return;
    }

    const cv = el.querySelector('canvas'), ctx = cv.getContext('2d');
    let W, H, dpr, r;
    const cadre = () => {
      W = el.clientWidth; H = el.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr;
      const b = logo.getBoundingClientRect(); r = { x: b.left, y: b.top, s: b.width / 1692 };
    };
    cadre();
    window.addEventListener('resize', cadre);

    // filets d’air : 20 rejoignent la grande vague, 12 les deux petites
    const filets = [];
    const ajoute = (ruban, n) => { for (let k = 0; k < n; k++) filets.push({ ruban, v: n > 1 ? k / (n - 1) : .5 }); };
    ajoute(ONDE1, 6); ajoute(VAGUE, 20); ajoute(ONDE2, 6);
    const ordre = filets.map((f, i) => i).sort((a, b) => ((a * 7) % 32) - ((b * 7) % 32));
    filets.forEach((f, i) => { f.dep = (ordre[i] + .5) / filets.length; f.ph = i * 1.7; f.vit = .55 + ((i * 37) % 17) / 26; });
    const N = 46;

    let t0 = performance.now(), avant = t0, vt = 0, presse = false, sorti = false;
    const passer = () => { presse = true; };
    const evs = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
    evs.forEach(e => window.addEventListener(e, passer, { passive: true }));

    const sortir = () => {
      if (sorti) return; sorti = true;
      evs.forEach(e => window.removeEventListener(e, passer));
      window.removeEventListener('resize', cadre);
      const cible = document.querySelector('.site-header .logo');
      const v = vagueEcran(), a = logo.getBoundingClientRect(), b = cible && cible.getBoundingClientRect();
      const o = { duration: 1000, easing: 'cubic-bezier(.68,0,.18,1)', fill: 'both' };
      racine.classList.add('ouverture-vol');
      jauge.animate({ opacity: [1, 0] }, { duration: 220, fill: 'both' });
      // le logo rejoint l’en-tête ; dans la vague bleue, sa version blanche prend le relais
      const vol = b && b.width ? { transform: ['none', `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width})`] } : { opacity: [1, 0] };
      [logo, blanc].forEach(l => l.animate(vol, { duration: 680, easing: 'cubic-bezier(.6,0,.16,1)', fill: 'both' }));
      fond.animate({ clipPath: [v.dessus(v.haut, v.y0), v.dessus(v.haut, v.y1)] }, o);
      const n = nuit.animate({ clipPath: [v.dessus(v.bas, v.y0), v.dessus(v.bas, v.y1)] }, { ...o, delay: 70 });
      setTimeout(() => { racine.classList.add('pret'); finir(); }, 430);   // la page s’anime dès que la vague la découvre
      n.onfinish = () => terminer(el);
      setTimeout(() => terminer(el), 1500);   // sécurité
    };

    const image = maintenant => {
      if (sorti) { ctx.clearRect(0, 0, cv.width, cv.height); return; }
      const dt = Math.min(maintenant - avant, 60); avant = maintenant;
      const reel = (maintenant - t0) / 1000;
      vt += dt * (presse ? 5 : 1);
      if (!charge && vt > 1150 && reel < 6) vt = 1150;      // la page se prépare : on tient la pression
      if (vt >= 1960) { ctx.clearRect(0, 0, cv.width, cv.height); sortir(); return; }

      // 1. l’air converge vers la vague
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const fin = 1 - born((vt - 980) / 300), deb = born(vt / 260);
      if (fin > 0) {
        ctx.lineCap = 'round';
        filets.forEach((f, i) => {
          const pts = [];
          for (let j = 0; j <= N; j++) {
            const u = j / N, p = io3(born((vt / 1000 - .06 - u * .24) / .74));
            const xa = lerp(-.05, 1.05, u) * W, ya = lerp(-.02, 1.02, f.dep) * H + Math.sin(u * 5.2 + f.ph + reel * 1.5) * H * .016 + Math.sin(u * 2.1 - reel + f.dep * 5) * H * .02;
            const yb = r.y + (lerp(bord(f.ruban, 'h', u), bord(f.ruban, 'b', u), f.v) - 96) * r.s, xb = r.x + (f.ruban.x + f.ruban.l * u - 40) * r.s;
            pts.push([lerp(xa, xb, p), lerp(ya, yb, p)]);
          }
          const serre = io3(born((vt / 1000 - .2) / .74));
          ctx.lineWidth = lerp(1, 1.7, serre);
          // les extrémités se fondent tant que l’air n’est pas arrivé dans la vague
          const c = i % 3 ? '10,126,214' : '11,58,128', g = ctx.createLinearGradient(pts[0][0], 0, pts[N][0], 0), fo = .3 * (1 - io3(born((vt - 700) / 380)));
          g.addColorStop(0, `rgba(${c},${fo > .01 ? 0 : 1})`); g.addColorStop(fo * .7, `rgba(${c},1)`); g.addColorStop(1 - fo, `rgba(${c},1)`); g.addColorStop(1, `rgba(${c},${fo > .01 ? 0 : 1})`);
          ctx.strokeStyle = g;
          ctx.globalAlpha = deb * fin * lerp(.13, .85, serre);
          ctx.beginPath(); pts.forEach((p, j) => (j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
          // bouffée plus claire qui remonte chaque filet
          const q = (reel * f.vit * lerp(.8, 2, serre) + f.dep * 3.1) % 1.35, L = 9, tete = Math.floor(q * N);
          ctx.strokeStyle = '#38B6F0'; ctx.lineWidth = 2;
          for (let m = 0; m < L; m++) {
            const j = tete - m; if (j < 1 || j > N) continue;
            ctx.globalAlpha = deb * fin * (1 - m / L) * .75;
            ctx.beginPath(); ctx.moveTo(pts[j - 1][0], pts[j - 1][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke();
          }
        });
        ctx.globalAlpha = 1;
      }

      // 2. les vagues du logo prennent leur matière, de gauche à droite
      const s = lisse(born((vt - 640) / 520));
      vagueFond.style.clipPath = `inset(-5% ${((1 - s) * 100).toFixed(2)}% -5% 0)`;

      // 3. la pression monte et remplit les lettres
      const n = io3(born((vt - 420) / 1130)), y = lerp(604, 118, n), amp = 15 * Math.sin(Math.PI * born(n * 1.02));
      let d = `M300 ${y.toFixed(1)}`;
      for (let k = 0; k < 8; k++) {
        const x = 300 + k * 180, o1 = Math.sin(reel * 6.5 + k * 1.15), o2 = Math.sin(reel * 6.5 + (k + 1) * 1.15), pe = -.03 * 180;
        d += `C${x + 60} ${(y + k * pe + o1 * amp - 4).toFixed(1)} ${x + 120} ${(y + (k + 1) * pe - o2 * amp).toFixed(1)} ${x + 180} ${(y + (k + 1) * pe + o2 * amp * .3).toFixed(1)}`;
      }
      niveau.setAttribute('d', d + 'V620H300Z');
      const bar = 7 * n;
      val.textContent = bar.toFixed(1).replace('.', ',');
      barre.style.transform = `scaleX(${n.toFixed(4)})`;

      // 4. la signature, puis un éclat le long des lettres
      const tx = lisse(born((vt - 1240) / 380));
      txt.style.opacity = tx; txt.style.transform = `translateY(${((1 - tx) * 22).toFixed(1)}px)`;
      eclat.setAttribute('x', lerp(-500, 1900, io3(born((vt - 1380) / 620))).toFixed(0));
      requestAnimationFrame(image);
    };
    requestAnimationFrame(image);
  };

  const ov = document.getElementById('ouverture');
  if (!ov || racine.classList.contains('sans-intro')) { if (ov) ov.remove(); terminer(null); return; }
  const modele = ov.cloneNode(true);
  AFI.revoir = () => {
    if (document.getElementById('ouverture')) return;
    const n = modele.cloneNode(true);
    document.body.prepend(n); charge = true; jouer(n);
  };
  jouer(ov);
})();
