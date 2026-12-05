// Sous-titres karaoké (DOM, toujours nets) : une réplique à la fois dans la barre du bas, chaque mot s'allume en or à l'instant où la voix le dit.
// Les jetons de ponctuation seuls (« ? », « … ») restent collés au mot d'avant, qui garde son horaire dans VO.w.
import { seg, eo } from '/core/lib.js';

function decoupe(L) {
  const bruts = L.zh.split(/\s+/).filter(Boolean), mots = [];
  for (const b of bruts) { if (/^[?!…:;.,]+$/.test(b) && mots.length) mots[mots.length - 1].txt += ' ' + b; else mots.push({ txt: b }); }
  mots.forEach((m, k) => m.t = L.w[Math.min(k, L.w.length - 1)] ?? L.t0);
  return mots;
}

export function makeSubs(VO, END) {
  const host = document.getElementById('sub'), zh = host.querySelector('.zh'), credit = document.getElementById('credit');
  let cur = -2, spans = [], mots = [];
  const clean = new URLSearchParams(location.search).has('nosub');
  function render(t) {
    if (clean) { host.style.display = 'none'; credit.style.display = 'none'; return; }
    let i = -1; for (let k = 0; k < VO.length; k++) { const next = VO[k + 1] ? VO[k + 1].t0 - .12 : END.credit - .2; if (t >= VO[k].t0 - .12 && t < Math.min(next, VO[k].t1 + .5)) i = k; }
    if (i !== cur) {
      cur = i; zh.textContent = ''; spans = [];
      if (i >= 0) { mots = decoupe(VO[i]); mots.forEach((m, k) => { const s = document.createElement('span'); s.className = 'm'; s.textContent = m.txt; zh.appendChild(s); if (k < mots.length - 1) zh.appendChild(document.createTextNode(' ')); spans.push(s); }); }
    }
    if (i >= 0) {
      let actif = -1; mots.forEach((m, k) => { if (t >= m.t - .03) actif = k; });
      spans.forEach((s, k) => {
        const p = k === actif ? eo(seg(t, mots[k].t - .03, mots[k].t + .09)) : 0;
        s.className = k < actif ? 'm dit' : k === actif ? 'm actif' : 'm';
        s.style.transform = k === actif ? `translateY(${-4 * p * (1 - seg(t, mots[k].t + .12, mots[k].t + .3))}px)` : '';
      });
      const a = Math.min(eo(seg(t, VO[i].t0 - .12, VO[i].t0 + .05)), 1 - seg(t, VO[i].t1 + .35, VO[i].t1 + .5)); host.style.opacity = a; host.style.display = 'flex';
    } else host.style.display = 'none';
    const c = t >= END.credit; credit.style.display = c ? 'block' : 'none';
    if (c) { const p = eo(seg(t, END.credit, END.credit + .4)); credit.style.opacity = p; credit.style.transform = `translate(-50%, ${(1 - p) * 20}px)`; }
  }
  function texts(t) {
    const out = [];
    if (t >= END.credit) { const r = credit.getBoundingClientRect(); out.push({ id: 'credit', text: credit.innerText.trim(), x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }); }
    return out;
  }
  return { render, texts };
}
