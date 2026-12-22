/* =====================================================================
   Filets d’air : un faisceau de lignes qui suit la courbe du logo.
   Large et lent à gauche (l’air ambiant), serré et rapide à droite (l’air comprimé).
   Les filets s’effacent derrière les textes de la section : la lecture passe d’abord.
   <canvas class="flux" data-flux="clair|nuit" data-a="départ" data-b="arrivée" …>
   ===================================================================== */
(() => {
  const { lerp, born, lisse } = AFI.outils;
  const TONS = {
    clair: { l: ['10,60,130', '10,126,214'], p: '10,126,214', al: [.07, .3], ap: .9 },
    nuit: { l: ['120,184,232', '56,182,240'], p: '150,222,255', al: [.06, .3], ap: .95 }
  };
  class Flux {
    constructor(c) {
      const d = c.dataset, n = (k, v) => (d[k] !== undefined ? +d[k] : v);
      this.c = c; this.x = c.getContext('2d'); this.t = TONS[d.flux] || TONS.clair;
      this.n = n('n', 13); this.a = n('a', .92); this.b = n('b', .3); this.e0 = n('e0', .62); this.e1 = n('e1', .07);
      this.c0 = n('c0', .2); this.c1 = n('c1', .72); this.force = n('force', 1);
      this.vu = false; this.tourne = false; this.temps = 4;
      this.lignes = Array.from({ length: this.n }, (_, k) => ({ v: k / (this.n - 1), ph: k * 2.399, q: ((k * 61) % 100) / 100, q2: ((k * 61 + 53) % 100) / 100, vit: .075 + ((k * 29) % 13) / 260, ton: k % 3 ? 1 : 0 }));
      this.hote = c.parentElement; this.voile = document.createElement('canvas'); this.taille();
    }
    /* Voile des textes : un petit calque flou, soustrait du dessin à chaque image. */
    protege() {
      const k = 8, b = this.c.getBoundingClientRect(), v = this.voile, x = v.getContext('2d'); if (!b.width) return;
      v.width = Math.ceil(b.width / k); v.height = Math.ceil(b.height / k); x.fillStyle = '#000';
      const plage = document.createRange();
      const blocs = [...this.hote.querySelectorAll('h1,h2,h3,p,li,dt,dd,figcaption,label,legend,.contact-item,.btn-line-white,.link')].filter(e => e.offsetParent && !e.closest('.fc,.card,.form-card,.float-card,[hidden]') && ![...e.children].some(n => /^(P|LI|DT|DD|H3)$/.test(n.tagName)));
      const pleins = [...this.hote.querySelectorAll('.outil')];                   // les simulateurs restent entièrement lisibles
      for (const e of [...pleins, ...blocs.filter(b => !b.closest('.outil'))]) {
        plage.selectNodeContents(e); const r = (pleins.includes(e) ? e : plage).getBoundingClientRect(); if (!r.width || !r.height) continue;
        for (let i = 5; i >= 0; i--) { const m = 4 + i * 6; x.globalAlpha = .34; x.fillRect((r.left - b.left - m) / k, (r.top - b.top - m * .7) / k, (r.width + m * 2) / k, (r.height + m * 1.4) / k); }
      }
      this.garde = blocs.length + pleins.length > 0;
    }
    taille() {
      const b = this.c.getBoundingClientRect(); if (!b.width) return false;
      this.w = b.width; this.h = b.height; this.d = Math.min(window.devicePixelRatio || 1, 1.75);
      this.c.width = Math.round(this.w * this.d); this.c.height = Math.round(this.h * this.d);
      this.m = this.w < 700 ? 34 : 54; this.protege(); return true;
    }
    y(u, L) {
      const s = lisse(born((u - this.c0) / (this.c1 - this.c0))), centre = lerp(this.a, this.b, AFI.courbe(u));
      const onde = (Math.sin(u * 5 + L.ph + this.temps * .55) + .6 * Math.sin(u * 9 - L.ph + this.temps * .35)) * .016 * (1 - s * .92);
      return (centre + (L.v - .5) * lerp(this.e0, this.e1, s) + onde) * this.h;
    }
    dessine() {
      const { x, w, h, m, t } = this; if (!w) return;
      x.setTransform(this.d, 0, 0, this.d, 0, 0); x.clearRect(0, 0, w, h); x.lineCap = 'round';
      for (const L of this.lignes) {
        const pts = []; for (let j = 0; j <= m; j++) { const u = j / m; pts.push([lerp(-.02, 1.02, u) * w, this.y(u, L)]); }
        const c = t.l[L.ton], g = x.createLinearGradient(0, 0, w, 0), f = this.force;
        g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(.18, `rgba(${c},${t.al[0] * f})`); g.addColorStop(.8, `rgba(${c},${t.al[1] * f})`); g.addColorStop(1, `rgba(${c},${t.al[1] * .5 * f})`);
        x.strokeStyle = g; x.lineWidth = 1.1; x.globalAlpha = 1;
        x.beginPath(); pts.forEach((p, j) => (j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke();
        x.strokeStyle = `rgb(${t.p})`; x.lineWidth = 1.7;
        for (const q of [L.q, L.q2]) {
          const tete = q * 1.25 * m, L2 = 7;
          for (let k = 0; k < L2; k++) {
            const j = tete - k * .8, i = Math.floor(j); if (i < 0 || i >= m) continue;
            const fr = j - i, xx = lerp(pts[i][0], pts[i + 1][0], fr), yy = lerp(pts[i][1], pts[i + 1][1], fr), i2 = Math.max(0, i - 1);
            x.globalAlpha = (1 - k / L2) * t.ap * f * lerp(.12, 1, born(j / m / .75));
            x.beginPath(); x.moveTo(lerp(pts[i2][0], pts[i][0], fr), lerp(pts[i2][1], pts[i][1], fr)); x.lineTo(xx, yy); x.stroke();
          }
        }
      }
      x.globalAlpha = 1;
      if (this.garde) { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = .94; x.imageSmoothingEnabled = true; x.drawImage(this.voile, 0, 0, w, h); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
    }
    pas(maintenant) {
      if (!this.vu || document.hidden) { this.tourne = false; return; }
      const dt = Math.min((maintenant - this.der) / 1000, .05); this.der = maintenant; this.temps += dt;
      for (const L of this.lignes) for (const k of ['q', 'q2']) { L[k] += dt * L.vit * lerp(.7, 2.6, lisse(born((L[k] - this.c0) / .6))); if (L[k] > 1) L[k] -= 1; }
      this.dessine(); requestAnimationFrame(n => this.pas(n));
    }
    lance() { if (this.tourne || AFI.calme) return; this.tourne = true; this.der = performance.now(); requestAnimationFrame(n => this.pas(n)); }
  }
  const tous = [...document.querySelectorAll('canvas.flux')].map(c => new Flux(c));
  const par = new Map(tous.map(f => [f.c, f]));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const f = par.get(e.target); f.vu = e.isIntersecting;
      if (f.vu) { f.taille(); f.dessine(); f.lance(); clearTimeout(f.tp); f.tp = setTimeout(() => { f.protege(); if (AFI.calme) f.dessine(); }, 1100); }   // seconde mesure une fois les blocs posés
    }), { rootMargin: '80px' });
    tous.forEach(f => io.observe(f.c));
    // un texte qui change de hauteur (question ouverte, résultat d’outil) : la section est remesurée
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(es => es.forEach(e => { const f = tous.find(t => t.hote === e.target); if (!f || !f.vu) return; clearTimeout(f.tr); f.tr = setTimeout(() => { if (f.taille()) f.dessine(); }, 90); }));
      tous.forEach(f => ro.observe(f.hote));
    }
  } else tous.forEach(f => { f.taille(); f.dessine(); });
  let tr;
  window.addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => tous.forEach(f => { if (f.vu && f.taille()) f.dessine(); }), 120); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tous.forEach(f => f.vu && f.lance()); });
})();
