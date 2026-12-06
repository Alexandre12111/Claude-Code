// Décors V3 (style cartoon enrichi, décembre 2026) : fonctions qui renvoient du SVG, à poser dans les scènes des épisodes.
// Règles du style : lumière d'en haut à gauche, contours colorés (teinte foncée de la matière, jamais noir pur),
// ombres portées franches en violet transparent, petits détails vrais (refends, balcons filants, mitrons, plaques émaillées).
// Repère : coordonnées du cadre 1080 x 1920. Chaque fonction est déterministe (graine) : même image à chaque rendu.

const OMBRE = '#3b2a5a';            // ombres portées (violet chaud, posé en transparence)
const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const Tr = (c, e = 5) => `stroke="${c}" stroke-width="${e}" stroke-linejoin="round"`;

// ---------- définitions communes (à poser une fois dans <defs>) ----------
function defsDecor() {
  return `
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .55 0"/></filter>
  <radialGradient id="vignette" cx=".5" cy=".46" r=".75"><stop offset=".55" stop-color="#1a1020" stop-opacity="0"/><stop offset="1" stop-color="#1a1020" stop-opacity=".38"/></radialGradient>
  <linearGradient id="vitreJour" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#bfe3f5"/><stop offset=".55" stop-color="#8cc4e6"/><stop offset="1" stop-color="#6aa6d0"/></linearGradient>
  <linearGradient id="vitreNuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a8"/><stop offset="1" stop-color="#ffb85c"/></linearGradient>
  <linearGradient id="vitreSombre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3558"/><stop offset="1" stop-color="#1c2240"/></linearGradient>
  <linearGradient id="zinc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa7b8"/><stop offset="1" stop-color="#7a8698"/></linearGradient>
  <pattern id="ferronnerie" width="48" height="52" patternUnits="userSpaceOnUse">
    <path d="M0,0 V52 M24,0 V52 M0,12 H48 M0,44 H48" stroke="#262a33" stroke-width="2.6" fill="none"/>
    <circle cx="12" cy="6" r="4" stroke="#262a33" stroke-width="2.2" fill="none"/><circle cx="36" cy="6" r="4" stroke="#262a33" stroke-width="2.2" fill="none"/>
    <path d="M12,44 C2,40 2,26 12,24 C20,22 22,32 15,33 M36,44 C46,40 46,26 36,24 C28,22 26,32 33,33" stroke="#262a33" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M12,12 C10,18 14,20 12,24 M36,12 C38,18 34,20 36,24" stroke="#262a33" stroke-width="2" fill="none"/></pattern>
  <pattern id="paves" width="70" height="36" patternUnits="userSpaceOnUse"><rect width="70" height="36" fill="#8d8a93"/>
    <path d="M0,0 h70 M0,18 h70 M20,0 v18 M55,18 v18" stroke="#77737e" stroke-width="3"/><path d="M3,3 h14 M23,21 h28" stroke="#a5a2ab" stroke-width="3" opacity=".6"/></pattern>
  <pattern id="parquet" width="240" height="60" patternUnits="userSpaceOnUse"><rect width="240" height="60" fill="#c99a66"/>
    <rect y="30" width="240" height="30" fill="#bf8f5c"/><path d="M0,0 h240 M0,30 h240 M80,0 v30 M200,30 v30" stroke="#a87a48" stroke-width="3"/>
    <path d="M10,12 c30,-4 50,4 60,0 M100,44 c30,-4 60,4 80,0" stroke="#b5875a" stroke-width="2" fill="none"/></pattern>`;
}
// grain papier et vignettage, à poser par dessus toute la scène
function finitionCadre(o = .5) {
  return `<rect width="1080" height="1920" filter="url(#grain)" opacity="${o * .16}" style="mix-blend-mode:overlay"/><rect width="1080" height="1920" fill="url(#vignette)" opacity="${o * 1.4}"/>`;
}

// ---------- ciel ----------
const CIELS = { jour: ['#8fd0f2', '#d6f0fb'], soir: ['#f6a46b', '#ffe2b0'], nuit: ['#141a3c', '#2e3770'], gris: ['#a9b4c4', '#d5dbe3'] };
function ciel(moment = 'jour', y0 = 0, y1 = 1920) {
  const [a, b] = CIELS[moment];
  let s = `<defs><linearGradient id="ciel-${moment}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <rect x="-200" y="${y0}" width="1480" height="${y1 - y0}" fill="url(#ciel-${moment})"/>`;
  if (moment === 'nuit') {
    s += Array.from({ length: 40 }, (_, i) => `<circle cx="${rnd(i, 1) * 1080}" cy="${y0 + rnd(i, 2) * (y1 - y0) * .6}" r="${1.5 + rnd(i, 3) * 2.5}" fill="#fff" opacity="${.4 + rnd(i, 4) * .6}"/>`).join('');
    s += `<g transform="translate(860,${y0 + 220})"><circle r="70" fill="#fff6d8"/><circle cx="-26" cy="-18" r="58" fill="${a}" opacity=".0"/><circle cx="20" cy="14" r="12" fill="#efe2b8"/><circle cx="-22" cy="22" r="8" fill="#efe2b8"/><circle r="110" fill="#fff6d8" opacity=".12"/></g>`;
  } else if (moment !== 'gris') s += nuage(180, y0 + 260, 1) + nuage(820, y0 + 160, .8) + nuage(640, y0 + 420, .55);
  return s;
}
function nuage(x, y, s = 1, coul = '#ffffff') {
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-150,40 C-170,0 -120,-30 -90,-14 C-80,-60 -10,-70 10,-30 C30,-70 110,-60 110,-10 C150,-14 170,30 140,40 Z" fill="${coul}"/>
    <path d="M-150,40 C-120,26 100,26 140,40 Z" fill="#dbe9f3"/></g>`;
}

// ---------- immeuble haussmannien ----------
// x : bord gauche, sol : y du trottoir, l : largeur ; options : etages (4 ou 5), pierre, nuit, boutique {nom, couleur, store}, graine
function immeuble(x, sol, l = 640, o = {}) {
  const g = o.graine ?? 1, nuit = !!o.nuit, pierre = o.pierre || '#ecdcbf', pierreO = o.pierreOmbre || '#d6c19d', trait = '#9c8462';
  const H_RDC = 250, H_E = [200, 180, 175, 160], H_TOIT = 170, n = o.etages ?? 4;
  const cols = o.colonnes ?? Math.max(2, Math.round(l / 200)), pas = l / cols;
  let y = sol, s = '';
  const haut = sol - H_RDC - H_E.slice(0, n).reduce((a, b) => a + b, 0) - 40;
  // façade et refends du rez de chaussée
  s += `<rect x="${x}" y="${haut}" width="${l}" height="${sol - haut}" fill="${pierre}" ${Tr(trait, 5)}/>`;
  s += `<rect x="${x + l - 26}" y="${haut}" width="26" height="${sol - haut}" fill="${pierreO}"/>`;
  for (let k = 1; k < 6; k++) s += `<path d="M${x},${sol - k * H_RDC / 6} h${l}" stroke="${trait}" stroke-width="3" opacity=".55"/>`;
  // boutique ou porte cochère par travée
  for (let c = 0; c < cols; c++) {
    const cx = x + pas * c + pas / 2, w = pas * .74;
    if (o.boutique && c === (o.boutique.travee ?? 0)) s += vitrine(cx, sol, w, o.boutique, nuit);
    else if (c === cols - 1 && cols > 2) s += porteCochere(cx, sol, w * .8);
    else s += vitrine(cx, sol, w, { nom: '', couleur: ['#2f5d50', '#7a2e2e', '#2d4373'][Math.floor(rnd(g, c) * 3)], store: false, rideau: true }, nuit);
  }
  y = sol - H_RDC;
  s += `<rect x="${x - 10}" y="${y - 18}" width="${l + 20}" height="22" fill="${pierre}" ${Tr(trait, 4)}/><rect x="${x - 10}" y="${y + 4}" width="${l + 20}" height="12" fill="${OMBRE}" opacity=".22"/>`;
  // étages
  for (let e = 0; e < n; e++) {
    const h = H_E[e], yb = y - 18, yt = yb - h, filant = e === 0 || e === n - 1;
    for (let c = 0; c < cols; c++) {
      const cx = x + pas * c + pas / 2, fw = Math.min(110, pas * .48), fh = h * .7, fy = yb - h * .12 - fh;
      const allume = nuit && rnd(g * 7 + e, c) > .45, ouvert = !nuit && rnd(g * 3 + e, c) > .82;
      s += fenetre(cx, fy, fw, fh, { nuit, allume, ouvert, rideau: ['#e8d7c2', '#f3e2b5', '#d9e4ee', '#e8c9c2'][Math.floor(rnd(g + e, c + 9) * 4)], fronton: e === 0 });
      if (!filant) s += `<rect x="${cx - fw / 2 - 6}" y="${fy + fh - 52}" width="${fw + 12}" height="52" fill="url(#ferronnerie)"/><rect x="${cx - fw / 2 - 8}" y="${fy + fh - 56}" width="${fw + 16}" height="7" rx="3" fill="#262a33"/>`;
    }
    if (filant) s += balconFilant(x, yb - h * .12, l, g + e, nuit);
    y = yt;
    s += `<path d="M${x},${y} h${l}" stroke="${trait}" stroke-width="3" opacity=".5"/>`;
  }
  // corniche
  s += `<rect x="${x - 16}" y="${y - 26}" width="${l + 32}" height="30" fill="${pierre}" ${Tr(trait, 4)}/><rect x="${x - 16}" y="${y - 26}" width="${l + 32}" height="9" fill="#fff6e4" opacity=".6"/>`;
  s += `<rect x="${x}" y="${y + 4}" width="${l}" height="14" fill="${OMBRE}" opacity=".22"/>`;
  for (let k = 0; k < l / 30; k++) s += `<rect x="${x - 6 + k * 30}" y="${y - 2}" width="14" height="9" fill="${pierreO}"/>`;
  // toit mansardé en zinc, lucarnes, cheminées et mitrons
  const yt = y - 26;
  s += `<path d="M${x - 6},${yt} L${x + 30},${yt - H_TOIT} L${x + l - 30},${yt - H_TOIT} L${x + l + 6},${yt} Z" fill="url(#zinc)" ${Tr('#5d6879', 5)}/>`;
  for (let k = 1; k < l / 34; k++) s += `<path d="M${x + k * 34},${yt - 4} L${x + 30 + (k * 34 - 30) * (l - 60) / l},${yt - H_TOIT + 4}" stroke="#6e7a8c" stroke-width="2.5" opacity=".6"/>`;
  s += `<path d="M${x + 30},${yt - H_TOIT} H${x + l - 30}" stroke="#c9d2de" stroke-width="5" stroke-linecap="round"/>`;
  for (let c = 0; c < cols; c++) { const cx = x + pas * c + pas / 2; s += lucarne(cx, yt - 20, nuit && rnd(g, c + 20) > .5); }
  for (let k = 0; k < 2; k++) {
    const cx = x + l * (.22 + k * .56) + (rnd(g, k + 30) - .5) * 40, cy = yt - H_TOIT;
    s += `<rect x="${cx - 46}" y="${cy - 70}" width="92" height="74" fill="#c56a4a" ${Tr('#8a3f27', 4)}/><path d="M${cx - 46},${cy - 50} h92 M${cx - 46},${cy - 28} h92 M${cx - 14},${cy - 70} v20 M${cx + 18},${cy - 50} v22 M${cx - 30},${cy - 28} v28" stroke="#a5523a" stroke-width="2.5"/>
      <rect x="${cx - 52}" y="${cy - 82}" width="104" height="14" fill="#d9d1c6" ${Tr('#9c9384', 3)}/>
      ${[-28, -6, 16, 34].slice(0, 3 + (k + g) % 2).map((dx, i) => `<path d="M${cx + dx - 7},${cy - 82} l2,-${22 + (i % 2) * 6} h10 l2,${22 + (i % 2) * 6} Z" fill="#e07a4a" ${Tr('#9a4a24', 2.5)}/>`).join('')}`;
  }
  // ombre portée sur le côté droit (l'immeuble voisin est plus en retrait)
  if (o.ombreDroite !== false) s += `<path d="M${x + l},${yt} L${x + l + 60},${yt + 40} V${sol} H${x + l} Z" fill="${OMBRE}" opacity=".16"/>`;
  return `<g class="immeuble">${s}</g>`;
}
function fenetre(cx, y, w, h, o = {}) {
  const vitre = o.nuit ? (o.allume ? 'url(#vitreNuit)' : 'url(#vitreSombre)') : 'url(#vitreJour)';
  let s = '';
  if (o.fronton) s += `<path d="M${cx - w / 2 - 16},${y - 10} L${cx},${y - 44} L${cx + w / 2 + 16},${y - 10} Z" fill="#e3d0ae" ${Tr('#9c8462', 4)}/>`;
  else s += `<rect x="${cx - w / 2 - 14}" y="${y - 22}" width="${w + 28}" height="16" fill="#e3d0ae" ${Tr('#9c8462', 3.5)}/>`;
  s += `<rect x="${cx - w / 2 - 8}" y="${y - 6}" width="${w + 16}" height="${h + 12}" fill="#c8b08a"/>`;
  s += `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" fill="${vitre}" ${Tr('#f7f1e6', 7)}/>`;
  if (o.rideau && (!o.nuit || o.allume)) s += `<path d="M${cx - w / 2 + 4},${y + 4} h${w * .22} C${cx - w / 2 + w * .2},${y + h * .5} ${cx - w / 2 + w * .1},${y + h * .8} ${cx - w / 2 + 4},${y + h - 4} Z M${cx + w / 2 - 4},${y + 4} h${-w * .22} C${cx + w / 2 - w * .2},${y + h * .5} ${cx + w / 2 - w * .1},${y + h * .8} ${cx + w / 2 - 4},${y + h - 4} Z" fill="${o.rideau}" opacity="${o.nuit ? .55 : .9}"/>`;
  if (!o.nuit) s += `<path d="M${cx - w / 2 + 6},${y + h * .55} L${cx + w / 2 - 6},${y + h * .1} V${y + h * .28} L${cx - w / 2 + 6},${y + h * .73} Z" fill="#fff" opacity=".35"/>`;
  if (o.nuit && o.allume) s += `<rect x="${cx - w / 2 - 30}" y="${y - 20}" width="${w + 60}" height="${h + 50}" fill="#ffcf73" opacity=".12" rx="30"/>`;
  s += `<path d="M${cx},${y} V${y + h} M${cx - w / 2},${y + h * .34} H${cx + w / 2}" stroke="#f7f1e6" stroke-width="5"/>`;
  s += `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="10" fill="${OMBRE}" opacity=".25"/>`;
  return s;
}
function balconFilant(x, y, l, g, nuit) {
  let s = `<rect x="${x - 14}" y="${y}" width="${l + 28}" height="16" fill="#e3d0ae" stroke="#9c8462" stroke-width="4"/><path d="M${x - 10},${y + 16} h${l + 20} l-20,16 h${-(l - 20)} Z" fill="${OMBRE}" opacity=".25"/>`;
  s += `<rect x="${x - 6}" y="${y - 52}" width="${l + 12}" height="52" fill="url(#ferronnerie)"/><rect x="${x - 10}" y="${y - 58}" width="${l + 20}" height="8" rx="4" fill="#262a33"/>`;
  // jardinières : géraniums rouges et lierre, sur certaines travées
  for (let k = 0; k < 3; k++) if (rnd(g, k + 40) > .4) {
    const px = x + l * (.15 + k * .33) + rnd(g, k) * 30;
    s += `<rect x="${px - 40}" y="${y - 30}" width="80" height="26" rx="5" fill="#c56a4a" ${Tr('#8a3f27', 3)}/>`;
    for (let f = 0; f < 6; f++) { const fx = px - 34 + f * 14, fy = y - 36 - rnd(g + f, k) * 14;
      s += `<circle cx="${fx}" cy="${fy + 6}" r="11" fill="#4f9a55"/><circle cx="${fx}" cy="${fy}" r="${5 + rnd(f, k) * 3}" fill="${nuit ? '#a03a4a' : ['#e5484d', '#ff7aa0', '#e5484d'][f % 3]}"/>`; }
    if (rnd(g, k + 50) > .5) s += `<path d="M${px + 30},${y - 6} C${px + 36},${y + 30} ${px + 26},${y + 50} ${px + 34},${y + 76}" stroke="#3f8f5c" stroke-width="6" fill="none" stroke-linecap="round"/>${[20, 40, 60].map(d => `<ellipse cx="${px + 31 + (d % 40 ? 6 : -4)}" cy="${y + d}" rx="8" ry="5" fill="#4f9a55"/>`).join('')}`;
  }
  return s;
}
function lucarne(cx, yb, allume) {
  return `<g><path d="M${cx - 44},${yb} V${yb - 90} C${cx - 44},${yb - 130} ${cx + 44},${yb - 130} ${cx + 44},${yb - 90} V${yb} Z" fill="#e8dcc6" ${Tr('#8a7a62', 4)}/>
    <path d="M${cx - 28},${yb - 6} V${yb - 84} C${cx - 28},${yb - 108} ${cx + 28},${yb - 108} ${cx + 28},${yb - 84} V${yb - 6} Z" fill="${allume ? 'url(#vitreNuit)' : 'url(#vitreSombre)'}" ${Tr('#f7f1e6', 5)}/>
    <path d="M${cx},${yb - 106} V${yb - 6}" stroke="#f7f1e6" stroke-width="4"/><path d="M${cx - 54},${yb - 92} C${cx - 50},${yb - 150} ${cx + 50},${yb - 150} ${cx + 54},${yb - 92}" stroke="#7a8698" stroke-width="10" fill="none" stroke-linecap="round"/></g>`;
}
function vitrine(cx, sol, w, b, nuit) {
  const hh = 200, y = sol - hh, coul = b.couleur || '#2f5d50', fonce = b.fonce || '#1c3a32';
  let s = `<rect x="${cx - w / 2 - 10}" y="${y - 10}" width="${w + 20}" height="${hh + 10}" fill="${coul}" ${Tr(fonce, 5)}/>`;
  s += `<rect x="${cx - w / 2 + 10}" y="${y + 58}" width="${w - 20}" height="${hh - 70}" fill="${nuit ? '#ffd890' : 'url(#vitreJour)'}" ${Tr(fonce, 4)}/>`;
  if (!nuit) s += `<path d="M${cx - w / 2 + 16},${sol - 30} L${cx + w / 2 - 70},${y + 64} H${cx + w / 2 - 30} L${cx - w / 2 + 50},${sol - 14} Z" fill="#fff" opacity=".3"/>`;
  if (b.rideau) s += `<rect x="${cx - w / 2 + 10}" y="${y + 58}" width="${w - 20}" height="${(hh - 70) * .55}" fill="#9aa0a8"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${cx - w / 2 + 10},${y + 66 + i * 12} h${w - 20}" stroke="#7d838c" stroke-width="3"/>`).join('')}`;
  if (b.interieur) s += b.interieur(cx, y + 58, w - 20, hh - 70);
  s += `<rect x="${cx - w / 2 - 10}" y="${y - 10}" width="${w + 20}" height="58" fill="${fonce}"/>`;
  if (b.nom) s += `<text x="${cx}" y="${y + 30}" text-anchor="middle" font-family="${b.police || 'Bricolage'}" font-weight="800" font-size="${b.taille || 34}" fill="${b.encre || '#f4e3b2'}" letter-spacing="1">${b.nom}</text>`;
  if (b.store) { const sy = y + 48, n = 8, sw = (w + 40) / n;
    s += `<path d="M${cx - w / 2 - 20},${sy} H${cx + w / 2 + 20} L${cx + w / 2 + 44},${sy + 70} H${cx - w / 2 - 44} Z" fill="#fff" ${Tr('#8a2e2e', 4)}/>`;
    for (let i = 0; i < n; i += 2) s += `<path d="M${cx - w / 2 - 20 + i * sw},${sy} h${sw} L${cx - w / 2 - 44 + (i + 1) * (sw + 48 / n)},${sy + 70} h${-(sw + 48 / n)} Z" fill="${b.store === true ? '#d64545' : b.store}"/>`;
    s += `<path d="M${cx - w / 2 - 44},${sy + 70} ${Array.from({ length: n * 2 }, (_, i) => `q${(w + 88) / n / 4},16 ${(w + 88) / n / 2},0`).join(' ')}" fill="#fff" ${Tr('#8a2e2e', 3)}/><rect x="${cx - w / 2 - 40}" y="${sy + 86}" width="${w + 80}" height="30" fill="${OMBRE}" opacity=".18"/>`; }
  return s;
}
function porteCochere(cx, sol, w) {
  const hh = 230, y = sol - hh;
  return `<path d="M${cx - w / 2},${sol} V${y + w / 2} C${cx - w / 2},${y} ${cx + w / 2},${y} ${cx + w / 2},${y + w / 2} V${sol} Z" fill="#2f4f44" ${Tr('#1a2e27', 5)}/>
    <path d="M${cx},${y + 8} V${sol}" stroke="#1a2e27" stroke-width="4"/>${[-1, 1].map(s => `<rect x="${cx + s * w * .25 - 26}" y="${y + 90}" width="52" height="${hh - 120}" rx="6" fill="none" stroke="#1a2e27" stroke-width="3.5"/>`).join('')}
    <circle cx="${cx - 16}" cy="${y + 140}" r="7" fill="#e7b955"/><circle cx="${cx + 16}" cy="${y + 140}" r="7" fill="#e7b955"/>
    <rect x="${cx - 20}" y="${y - 30}" width="40" height="24" rx="4" fill="#1f4e8c" stroke="#fff" stroke-width="3"/><text x="${cx}" y="${y - 12}" text-anchor="middle" font-family="Geist" font-weight="800" font-size="16" fill="#fff">12</text>`;
}

// ---------- rue : trottoir, chaussée, mobilier parisien ----------
function rue(sol, o = {}) {
  const nuit = !!o.nuit;
  let s = `<rect x="-200" y="${sol}" width="1480" height="70" fill="#cfc6ba" ${Tr('#a39a8c', 4)}/>`;
  for (let k = 0; k < 14; k++) s += `<path d="M${-40 + k * 90},${sol} l-20,70" stroke="#b5ab9c" stroke-width="3"/>`;
  s += `<rect x="-200" y="${sol + 70}" width="1480" height="22" fill="#e7e1d8" ${Tr('#a39a8c', 3)}/>`;
  s += `<rect x="-200" y="${sol + 92}" width="1480" height="${1920 - sol}" fill="url(#paves)"/><rect x="-200" y="${sol + 92}" width="1480" height="24" fill="${OMBRE}" opacity=".18"/>`;
  s += `<rect x="-200" y="${sol + 116}" width="1480" height="14" fill="#6c6874"/><path d="M-200,${sol + 123} h1480" stroke="#9e9aa6" stroke-width="2" stroke-dasharray="40 30"/>`;
  s += `<defs><linearGradient id="solFonce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1020" stop-opacity="0"/><stop offset="1" stop-color="#1a1020" stop-opacity=".35"/></linearGradient></defs><rect x="-200" y="${sol + 92}" width="1480" height="${1920 - sol}" fill="url(#solFonce)"/>`;
  s += `<g transform="translate(${o.plaqueX ?? 760},${sol + 250})"><ellipse rx="120" ry="34" fill="#55525c" ${Tr('#3d3a44', 5)}/><ellipse rx="96" ry="24" fill="none" stroke="#6e6a76" stroke-width="4"/>${[-60, -30, 0, 30, 60].map(d => `<path d="M${d},-20 v40" stroke="#6e6a76" stroke-width="4"/>`).join('')}</g>`;
  if (!nuit && o.pigeons !== false) s += pigeon(o.pigeonX ?? 180, sol + 210, 1) + pigeon((o.pigeonX ?? 180) + 120, sol + 260, -.9);
  if (nuit) s += `<rect x="-200" y="${sol}" width="1480" height="${1920 - sol}" fill="#1a1f45" opacity=".45"/>`;
  return s;
}
function pigeon(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s},${Math.abs(s)})"><ellipse cx="0" cy="8" rx="44" ry="9" fill="${OMBRE}" opacity=".25"/>
    <path d="M-40,-20 C-30,-50 20,-52 34,-30 C44,-16 30,0 0,0 C-20,0 -36,-6 -40,-20 Z" fill="#8f95a8" ${Tr('#5a6075', 4)}/>
    <path d="M-40,-20 L-62,-30 L-58,-14 Z" fill="#6a7088" ${Tr('#5a6075', 3)}/><path d="M-20,-34 C-4,-40 14,-36 18,-24 C4,-20 -10,-22 -20,-34 Z" fill="#7a8098"/>
    <path d="M26,-30 C30,-52 46,-60 56,-48 C62,-40 56,-30 44,-28 Z" fill="#7d84a0" ${Tr('#5a6075', 4)}/><path d="M28,-36 C34,-30 42,-28 48,-30" stroke="#6fb89a" stroke-width="6" fill="none"/>
    <circle cx="50" cy="-48" r="4" fill="#ffb03a"/><circle cx="51" cy="-48" r="2" fill="#1a1010"/><path d="M58,-46 l10,3 l-10,3 Z" fill="#e7a07a"/>
    <path d="M-4,0 v10 M10,0 v10" stroke="#e26a5a" stroke-width="4" stroke-linecap="round"/></g>`;
}
function reverbere(x, sol, s = 1, allume = false) {
  return `<g transform="translate(${x},${sol}) scale(${s})">
    ${allume ? `<path d="M-180,${-560 + 600} L-40,-560 H40 L180,${-560 + 600} Z" fill="#ffd27a" opacity=".16"/><circle cx="0" cy="-600" r="90" fill="#ffd27a" opacity=".2"/>` : ''}
    <path d="M-30,0 L-22,-60 H22 L30,0 Z" fill="#2c3a35" ${Tr('#16201d', 4)}/><rect x="-9" y="-520" width="18" height="470" fill="#2c3a35" ${Tr('#16201d', 3)}/>
    <circle cx="0" cy="-240" r="16" fill="#2c3a35" ${Tr('#16201d', 3)}/><path d="M-26,-520 h52 l-10,-18 h-32 Z" fill="#2c3a35"/>
    <path d="M-30,-540 L-40,-620 H40 L30,-540 Z" fill="${allume ? '#ffe3a0' : '#cfe1ea'}" ${Tr('#16201d', 5)}/><path d="M0,-620 V-540 M-36,-580 H36" stroke="#16201d" stroke-width="3"/>
    <path d="M-50,-620 L0,-660 L50,-620 Z" fill="#2c3a35" ${Tr('#16201d', 4)}/><circle cx="0" cy="-668" r="9" fill="#2c3a35"/></g>`;
}
function arbre(x, sol, s = 1, saison = 'ete') {
  const f = saison === 'automne' ? ['#d9933a', '#c9752a', '#e7b955'] : ['#5aa45c', '#4a8f50', '#77bb6c'];
  return `<g transform="translate(${x},${sol}) scale(${s})">
    <rect x="-90" y="-6" width="180" height="14" rx="4" fill="#3a3f47"/>${[-60, -30, 0, 30, 60].map(d => `<rect x="${d - 3}" y="-6" width="6" height="14" fill="#565c66"/>`).join('')}
    <path d="M-24,0 C-20,-120 -30,-260 -10,-380 L14,-380 C24,-260 22,-120 28,0 Z" fill="#b9a789" ${Tr('#7d6a4e', 4)}/>
    <path d="M-16,-80 q14,-8 22,6 q-10,10 -22,-6 M2,-200 q16,-10 20,8 q-12,8 -20,-8 M-14,-300 q12,-4 18,8" fill="#8c7a5c"/>
    <path d="M-6,-300 C-40,-360 -90,-380 -120,-420 M8,-320 C40,-380 80,-400 110,-450" stroke="#9c8a6c" stroke-width="18" fill="none" stroke-linecap="round"/>
    <circle cx="-120" cy="-470" r="110" fill="${f[1]}"/><circle cx="110" cy="-500" r="120" fill="${f[1]}"/><circle cx="0" cy="-580" r="140" fill="${f[0]}"/>
    <circle cx="-150" cy="-560" r="80" fill="${f[0]}"/><circle cx="150" cy="-600" r="76" fill="${f[0]}"/><circle cx="-40" cy="-640" r="70" fill="${f[2]}" opacity=".7"/><circle cx="-180" cy="-500" r="40" fill="${f[2]}" opacity=".5"/>
    <path d="M-220,-450 C-200,-380 -60,-360 0,-420 C60,-380 200,-390 230,-470" stroke="${OMBRE}" stroke-width="30" fill="none" opacity=".14" stroke-linecap="round"/>
    ${Array.from({ length: 26 }, (_, i) => { const a = rnd(i, 61) * 6.28, r = rnd(i, 62) * 190, cx = Math.cos(a) * r * 1.2, cy = -540 + Math.sin(a) * r * .7;
      return `<path d="M${cx},${cy} c8,-14 24,-14 28,0 c-6,10 -20,12 -28,0 Z" fill="${cy < -560 ? f[2] : f[1]}" opacity=".9"/>`; }).join('')}
    <circle cx="-60" cy="-660" r="34" fill="#fff" opacity=".12"/></g>`;
}
function potelet(x, sol) { return `<g transform="translate(${x},${sol})"><rect x="-10" y="-90" width="20" height="90" rx="6" fill="#6b4a33" ${Tr('#3e2a1c', 3)}/><path d="M-12,-90 h24 l-4,-14 h-16 Z" fill="#6b4a33" ${Tr('#3e2a1c', 3)}/><rect x="-10" y="-66" width="20" height="6" fill="#e7b955"/></g>`; }
function plaqueRue(x, y, l1 = 'RUE DES', l2 = 'ARTISANS', arr = '') {
  return `<g transform="translate(${x},${y})"><rect x="-120" y="-50" width="240" height="100" rx="10" fill="#1f4e8c" stroke="#1a3a66" stroke-width="4"/><rect x="-110" y="-40" width="220" height="80" rx="6" fill="none" stroke="#fff" stroke-width="4"/>
    ${arr ? `<text x="0" y="-18" text-anchor="middle" font-family="Geist" font-weight="700" font-size="14" fill="#fff">${arr}</text>` : ''}
    <text x="0" y="${arr ? 4 : -2}" text-anchor="middle" font-family="Geist" font-weight="800" font-size="20" fill="#fff">${l1}</text><text x="0" y="${arr ? 28 : 24}" text-anchor="middle" font-family="Geist" font-weight="900" font-size="26" fill="#fff">${l2}</text></g>`;
}
// camionnette d'artisan, de profil (vers la droite), logo sur le flanc
function camionnette(x, sol, s = 1, o = {}) {
  const c = o.couleur || '#f4f1ea', t = o.trait || '#8a8478', acc = o.accent || '#2f5fa8';
  return `<g transform="translate(${x},${sol}) scale(${s})">
    <ellipse cx="0" cy="6" rx="330" ry="22" fill="${OMBRE}" opacity=".25"/>
    <path d="M-300,-40 V-300 C-300,-318 -288,-330 -270,-330 H120 C150,-330 168,-320 182,-300 L270,-180 C290,-170 300,-150 300,-120 V-40 Z" fill="${c}" ${Tr(t, 6)}/>
    <path d="M130,-310 H170 L250,-190 H130 Z" fill="url(#vitreJour)" ${Tr(t, 5)}/><path d="M150,-300 L240,-196 H226 L144,-294 Z" fill="#fff" opacity=".4"/>
    <path d="M110,-320 V-60" stroke="${t}" stroke-width="4"/><rect x="80" y="-180" width="22" height="8" rx="4" fill="${t}"/>
    <rect x="-300" y="-110" width="600" height="34" fill="${acc}"/><path d="M-300,-118 h600" stroke="${acc}" stroke-width="5" opacity=".5"/>
    <text x="-90" y="-210" text-anchor="middle" font-family="Bricolage" font-weight="800" font-size="52" fill="${acc}">${o.nom || ''}</text>
    <text x="-90" y="-160" text-anchor="middle" font-family="Geist" font-weight="700" font-size="26" fill="#55504a">${o.sous || ''}</text>
    <rect x="270" y="-140" width="34" height="22" rx="6" fill="#ffd86b" ${Tr(t, 3)}/><rect x="-306" y="-90" width="20" height="40" rx="4" fill="#e5484d"/>
    ${[-180, 190].map(wx => `<g transform="translate(${wx},-30)"><circle r="62" fill="#2a2d33"/><circle r="36" fill="#c9ced6" stroke="#6e7480" stroke-width="5"/><circle r="10" fill="#6e7480"/><path d="M-70,-24 C-60,-80 60,-80 70,-24" stroke="${t}" stroke-width="6" fill="none"/></g>`).join('')}
    <path d="M-290,-300 H90" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/></g>`;
}

// ---------- intérieurs ----------
// cuisine claire (jour) : fenêtre sur la ville, crédence en zellige, placards vert sauge, plan de travail en bois, parquet
function cuisine(o = {}) {
  let s = `<rect x="-200" y="-200" width="1480" height="1700" fill="#f2dcbc"/><rect x="-200" y="-200" width="1480" height="60" fill="${OMBRE}" opacity=".08"/>`;
  // fenêtre avec vue sur des toits de Paris
  s += `<g transform="translate(90,170)"><rect x="-20" y="-20" width="420" height="500" rx="16" fill="#fbf6ee" ${Tr('#c9b99c', 5)}/>
    <svg x="0" y="0" width="380" height="460" viewBox="0 0 380 460">${ciel('jour', 0, 460).replace(/ciel-jour/g, 'ciel-cuis')}
      <g transform="translate(0,120) scale(.42)">${immeuble(-40, 900, 520, { graine: 4, etages: 3, ombreDroite: false })}${immeuble(500, 960, 460, { graine: 8, etages: 3, pierre: '#e6d2b0', ombreDroite: false })}</g></svg>
    <path d="M190,0 V460 M0,220 H380" stroke="#fbf6ee" stroke-width="14"/><rect x="-30" y="470" width="440" height="26" rx="6" fill="#fbf6ee" ${Tr('#c9b99c', 4)}/>
    <path d="M10,10 L120,10 L10,200 Z" fill="#fff" opacity=".25"/></g>`;
  // crédence zellige
  for (let i = 0; i < 4; i++) for (let j = 0; j < 14; j++) { const v = rnd(i * 13 + j, 3);
    s += `<rect x="${-260 + j * 110}" y="${780 + i * 62}" width="104" height="56" rx="5" fill="${v > .66 ? '#7fb7b0' : v > .33 ? '#8fc4bc' : '#73aba4'}"/><rect x="${-256 + j * 110}" y="${783 + i * 62}" width="${40 + v * 40}" height="8" rx="4" fill="#fff" opacity=".35"/>`; }
  // placards hauts
  s += `<g transform="translate(560,170)">${[0, 1, 2].map(i => `<rect x="${i * 160}" y="0" width="150" height="310" rx="12" fill="#8fae8a" ${Tr('#5f7d5b', 5)}/><rect x="${i * 160 + 18}" y="18" width="114" height="274" rx="8" fill="none" stroke="#7a9a75" stroke-width="4"/><rect x="${i * 160 + 64}" y="262" width="22" height="34" rx="7" fill="#e8c46a" ${Tr('#a8862a', 3)}/>`).join('')}
    <rect x="-10" y="310" width="490" height="22" fill="${OMBRE}" opacity=".15"/></g>`;
  // étagère : bocaux et plante
  s += `<g transform="translate(560,600)"><rect x="0" y="0" width="460" height="16" rx="4" fill="#c08a52" ${Tr('#8a5a2c', 4)}/>
    ${[[40, '#e7b955', 70], [110, '#d97c5a', 90], [190, '#f4efe6', 60]].map(([bx, cc, hh]) => `<rect x="${bx}" y="${-hh}" width="56" height="${hh}" rx="10" fill="${cc}" ${Tr('#8a6a4a', 3.5)}/><rect x="${bx + 4}" y="${-hh - 12}" width="48" height="14" rx="4" fill="#a8764a"/><rect x="${bx + 10}" y="${-hh + 10}" width="8" height="${hh - 20}" rx="4" fill="#fff" opacity=".4"/>`).join('')}
    <path d="M330,0 L340,-60 H400 L410,0 Z" fill="#d97c5a" ${Tr('#9a4a2a', 3.5)}/>${[[-30, -120], [0, -150], [30, -125], [-50, -90], [55, -95]].map(([dx, dy]) => `<path d="M370,-60 Q${370 + dx * .4},${-60 + dy * .5} ${370 + dx},${dy}" stroke="#3f8f5c" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="${370 + dx}" cy="${dy}" rx="18" ry="10" fill="#4f9a55" transform="rotate(${dx} ${370 + dx} ${dy})"/>`).join('')}</g>`;
  // plan de travail et meubles bas
  s += `<rect x="-200" y="1030" width="1480" height="40" fill="#c99a66" ${Tr('#8a5a2c', 5)}/><rect x="-200" y="1030" width="1480" height="10" fill="#e3b987"/><rect x="-200" y="1070" width="1480" height="16" fill="${OMBRE}" opacity=".2"/>`;
  s += `<g transform="translate(-60,1086)">${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${i * 190}" y="0" width="180" height="390" rx="12" fill="#8fae8a" ${Tr('#5f7d5b', 5)}/><rect x="${i * 190 + 20}" y="26" width="140" height="330" rx="8" fill="none" stroke="#7a9a75" stroke-width="4"/><rect x="${i * 190 + 66}" y="40" width="48" height="12" rx="6" fill="#e8c46a" ${Tr('#a8862a', 2.5)}/>`).join('')}</g>`;
  // évier et robinet laiton
  s += `<g transform="translate(700,1032)"><rect x="-140" y="-6" width="280" height="14" rx="6" fill="#b9c2cc" ${Tr('#7d8794', 3)}/><path d="M60,-8 V-110 C60,-150 0,-150 0,-118 V-96" stroke="#c9a961" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M60,-8 V-110 C60,-150 0,-150 0,-118 V-96" stroke="#e8cf8f" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="40" y="-30" width="40" height="22" rx="6" fill="#c9a961"/></g>`;
  // planche à découper, tasse, corbeille de fruits
  s += `<g transform="translate(220,1030)"><rect x="-70" y="-14" width="140" height="14" rx="6" fill="#d9a66a" ${Tr('#8a5a2c', 3)}/><circle cx="-20" cy="-30" r="18" fill="#e5484d" ${Tr('#9a2a2e', 3)}/><circle cx="14" cy="-28" r="16" fill="#f2a516" ${Tr('#a86d12', 3)}/><circle cx="-2" cy="-50" r="15" fill="#77bb6c" ${Tr('#3f7a46', 3)}/></g>`;
  // parquet
  s += `<rect x="-200" y="1476" width="1480" height="700" fill="url(#parquet)"/><rect x="-200" y="1476" width="1480" height="30" fill="${OMBRE}" opacity=".18"/>`;
  // rayon de soleil depuis la fenêtre
  s += `<path d="M110,190 L470,190 L980,1500 L360,1500 Z" fill="#fff6d8" opacity=".14"/>`;
  return s;
}
// bureau d'artisan la nuit : lampe, mur bleu nuit, fenêtre sur la ville, tableau de liège, factures
function bureauNuit() {
  let s = `<rect x="-200" y="-200" width="1480" height="2400" fill="#2a3160"/>`;
  s += `<g transform="translate(560,160)"><rect x="-20" y="-20" width="440" height="560" rx="14" fill="#3b4478" ${Tr('#1c2147', 5)}/>
    <svg x="0" y="0" width="400" height="520" viewBox="0 0 400 520">${ciel('nuit', 0, 520).replace(/ciel-nuit/g, 'ciel-bur')}<g transform="translate(-20,140) scale(.45)">${immeuble(0, 900, 520, { graine: 3, etages: 3, nuit: true, ombreDroite: false })}${immeuble(540, 960, 420, { graine: 6, etages: 3, nuit: true, pierre: '#cdbd9f', ombreDroite: false })}</g></svg>
    <path d="M200,0 V520 M0,250 H400" stroke="#3b4478" stroke-width="14"/></g>`;
  s += `<g transform="translate(130,260)"><rect x="0" y="0" width="300" height="220" rx="10" fill="#b98a5a" ${Tr('#7a5530', 6)}/>
    ${[[30, 30, '#fff6c8', -4], [130, 50, '#ffd0d8', 5], [200, 120, '#cfe8ff', -6], [50, 130, '#fff6c8', 3]].map(([px, py, cc, r]) => `<rect x="${px}" y="${py}" width="80" height="70" fill="${cc}" transform="rotate(${r} ${px + 40} ${py + 35})"/><circle cx="${px + 40}" cy="${py + 6}" r="6" fill="#e5484d"/>`).join('')}</g>`;
  // halo de la lampe
  s += `<path d="M420,860 L120,1420 H1000 L700,860 Z" fill="#ffd27a" opacity=".14"/><ellipse cx="560" cy="1380" rx="520" ry="90" fill="#ffd27a" opacity=".12"/>`;
  s += `<rect x="-200" y="1300" width="1480" height="60" fill="#7a5530" ${Tr('#4a3018', 5)}/><rect x="-200" y="1300" width="1480" height="14" fill="#a8764a"/><rect x="-200" y="1360" width="1480" height="900" fill="#1e2448"/>`;
  s += `<g transform="translate(820,1300)"><ellipse cx="0" cy="0" rx="70" ry="12" fill="#1c2147"/><path d="M0,0 L-30,-180 L40,-260" stroke="#2c3a35" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M10,-300 L110,-240 L60,-180 Z" fill="#e7b955" ${Tr('#a8862a', 5)}/><circle cx="72" cy="-210" r="16" fill="#fff6d8"/></g>`;
  s += `<g transform="translate(240,1300)">${[0, 1, 2, 3].map(i => `<rect x="${-80 + i * 8}" y="${-14 - i * 12}" width="200" height="12" rx="2" fill="${['#f4efe6', '#e9e2d4', '#fff', '#f4efe6'][i]}" ${Tr('#b8ad9a', 2)} transform="rotate(${(i % 2 ? 3 : -2)} 20 ${-8 - i * 12})"/>`).join('')}</g>`;
  return s;
}
