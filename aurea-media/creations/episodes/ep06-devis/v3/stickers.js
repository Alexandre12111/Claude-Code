// Autocollants d'icônes de la référence : formes à bord blanc épais, ombre douce, couleurs franches, qui surgissent,
// flottent, tournent autour d'une tête puis disparaissent. Taille de base ≈ 120 px, centrés sur (0,0).
const SK = { blanc: '#ffffff', trait: '#2a1d18', rouge: '#e5484d', vert: '#22b35e', bleu: '#3d8bf2', jaune: '#ffc93c', gris: '#9aa3ab' };
const _txt = (x, y, s, t, c = SK.trait, w = 700, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="IS" font-weight="${w}" font-size="${s}" fill="${c}">${t}</text>`;
const badgeX = (x, y, r = 22) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="${SK.rouge}"/><path d="M${x - r * .4},${y - r * .4} L${x + r * .4},${y + r * .4} M${x + r * .4},${y - r * .4} L${x - r * .4},${y + r * .4}" stroke="#fff" stroke-width="${r * .28}" stroke-linecap="round"/>`;
const badgeOk = (x, y, r = 22) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="${SK.vert}"/><path d="M${x - r * .45},${y} L${x - r * .1},${y + r * .35} L${x + r * .5},${y - r * .35}" stroke="#fff" stroke-width="${r * .26}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const carte = (w, h, r = 22) => `<rect x="${-w / 2 - 7}" y="${-h / 2 - 7}" width="${w + 14}" height="${h + 14}" rx="${r + 7}" fill="#fff"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${r}" fill="#fff" stroke="#e7ded3" stroke-width="3"/>`;

function iconeSticker(type, o = {}) {
  switch (type) {
    case 'alerte': return `<path d="M-58,-6 C-58,-40 -32,-62 0,-62 C32,-62 58,-40 58,-6 C58,28 32,50 0,50 C-10,50 -20,48 -28,44 L-52,58 L-44,32 C-54,22 -58,8 -58,-6 Z" fill="#fff"/><circle cx="0" cy="-6" r="38" fill="${SK.rouge}"/><rect x="-7" y="-32" width="14" height="34" rx="7" fill="#fff"/><circle cx="0" cy="16" r="8" fill="#fff"/>`;
    case 'bulle': return `<path d="M-66,-44 Q-66,-58 -52,-58 L52,-58 Q66,-58 66,-44 L66,22 Q66,36 52,36 L-10,36 L-36,58 L-32,36 L-52,36 Q-66,36 -66,22 Z" fill="#fff"/><rect x="-56" y="-48" width="112" height="74" rx="12" fill="#fff" stroke="#e7ded3" stroke-width="3"/>
      ${[-26, 0, 26].map(x => `<circle cx="${x}" cy="-11" r="8" fill="${o.c || SK.gris}"/>`).join('')}${o.badge ? `<circle cx="58" cy="-52" r="16" fill="${SK.rouge}" stroke="#fff" stroke-width="5"/>${_txt(58, -45, 20, '!', '#fff', 800)}` : ''}`;
    case 'goutte': return `<path d="M0,-66 C26,-26 44,2 44,24 C44,50 24,66 0,66 C-24,66 -44,50 -44,24 C-44,2 -26,-26 0,-66 Z" fill="#fff"/><path d="M0,-52 C20,-20 34,4 34,22 C34,42 18,56 0,56 C-18,56 -34,42 -34,22 C-34,4 -20,-20 0,-52 Z" fill="#4fb2ea"/><path d="M-16,14 C-18,28 -10,40 2,42" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".85"/>`;
    case 'appel_x': return `<circle r="58" fill="#fff"/><circle r="48" fill="${SK.vert}"/><path d="M-22,-24 C-14,-30 -8,-26 -4,-18 L0,-8 C2,-2 -2,2 -6,4 C-2,14 6,22 16,26 C18,22 22,18 28,20 L38,24 C46,28 48,34 42,42 C34,52 18,52 0,40 C-18,28 -30,12 -34,-6 C-36,-14 -30,-20 -22,-24 Z" fill="#fff" transform="translate(-4,-2)"/>${badgeX(40, -40)}`;
    case 'ferme': return `${carte(250, 96)}<g transform="translate(-86,0)"><rect x="-24" y="-8" width="48" height="38" rx="8" fill="${SK.trait}"/><path d="M-14,-8 L-14,-20 C-14,-36 14,-36 14,-20 L14,-8" stroke="${SK.trait}" stroke-width="8" fill="none"/><circle cx="0" cy="10" r="6" fill="#fff"/></g>
      ${_txt(18, -4, 38, 'Fermé', SK.trait, 800)}${_txt(18, 28, 22, 'rouvre à 8 h', '#8a8580', 600)}`;
    case 'form_x': return `${carte(116, 140, 16)}${[-40, -6, 28].map(y => `<rect x="-38" y="${y}" width="20" height="20" rx="5" fill="none" stroke="${SK.gris}" stroke-width="4"/><rect x="-10" y="${y + 6}" width="${y === -6 ? 34 : 48}" height="9" rx="4" fill="#d6dade"/>`).join('')}${badgeX(48, -60)}`;
    case 'devis_x': return `${carte(116, 140, 16)}<rect x="-40" y="-52" width="80" height="22" rx="6" fill="#e8b84a"/>${_txt(0, -35, 18, 'DEVIS', '#fff', 800)}${[-14, 6, 26].map(y => `<rect x="-38" y="${y}" width="${y === 6 ? 50 : 76}" height="9" rx="4" fill="#d6dade"/>`).join('')}${_txt(26, 58, 26, '€', SK.trait, 800)}${badgeX(48, -60)}`;
    case 'site': return `${carte(250, 170, 20)}<rect x="-125" y="-85" width="250" height="42" rx="20" fill="#2b2f38"/><rect x="-125" y="-62" width="250" height="20" fill="#2b2f38"/><rect x="-108" y="-77" width="28" height="28" rx="7" fill="#e8b84a"/>${_txt(-94, -56, 20, 'M', '#fff', 800)}
      ${_txt(-70, -57, 18, 'Marc Plomberie', '#fff', 700, 'start')}<rect x="-104" y="-28" width="150" height="12" rx="6" fill="#3a3a3a"/><rect x="-104" y="-8" width="200" height="9" rx="4" fill="#d6dade"/><rect x="-104" y="8" width="170" height="9" rx="4" fill="#d6dade"/>
      <rect x="-104" y="${o.gris ? 36 : 30}" width="208" height="38" rx="19" fill="${o.gris ? '#cfd3d6' : '#e8a43a'}"/>${_txt(0, o.gris ? 61 : 55, 19, 'Appeler', o.gris ? '#8d9398' : '#fff', 800)}`;
    case 'horloge22': return `<rect x="-112" y="-56" width="224" height="112" rx="26" fill="#fff"/><rect x="-102" y="-46" width="204" height="92" rx="18" fill="#2b2f38"/>${_txt(0, 20, 60, '22:00', '#7ef0a4', 800)}<circle cx="-82" cy="-28" r="6" fill="${SK.rouge}"/>`;
    case 'check': return `<circle r="56" fill="#fff"/><circle r="46" fill="${SK.vert}"/><path d="M-22,0 L-6,16 L24,-16" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'etoile': return `<path d="M0,-58 L16,-20 L56,-18 L24,8 L36,48 L0,24 L-36,48 L-24,8 L-56,-18 L-16,-20 Z" fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round"/><path d="M0,-50 L14,-18 L48,-16 L21,6 L31,42 L0,21 L-31,42 L-21,6 L-48,-16 L-14,-18 Z" fill="${SK.jaune}" stroke="#f0a21a" stroke-width="4" stroke-linejoin="round"/><path d="M-6,-28 L-12,-12" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`;
    case 'pouce': return `<rect x="-56" y="-56" width="112" height="112" rx="28" fill="#fff"/><rect x="-46" y="-46" width="92" height="92" rx="22" fill="${SK.bleu}"/><path d="M-26,-2 L-12,-2 L-12,30 L-26,30 Z M-8,-2 L4,-30 C8,-38 20,-34 18,-24 L14,-8 L30,-8 C38,-8 40,0 36,6 C40,10 38,18 32,20 C34,26 30,32 24,32 L-8,32 Z" fill="#fff"/>`;
    case 'coeur': return `<path d="M0,52 C-40,26 -64,4 -64,-22 C-64,-46 -44,-60 -24,-60 C-12,-60 -4,-54 0,-46 C4,-54 12,-60 24,-60 C44,-60 64,-46 64,-22 C64,4 40,26 0,52 Z" fill="#fff"/><path d="M0,40 C-34,18 -54,0 -54,-20 C-54,-38 -40,-50 -24,-50 C-12,-50 -4,-42 0,-34 C4,-42 12,-50 24,-50 C40,-50 54,-38 54,-20 C54,0 34,18 0,40 Z" fill="${o.c || SK.rouge}"/>${o.brise ? `<path d="M0,-34 L-10,-10 L8,2 L-6,26 L0,40" stroke="#fff" stroke-width="8" fill="none" stroke-linejoin="round"/>` : `<path d="M-30,-30 Q-38,-14 -28,0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>`}`;
    case 'trophee': return `<path d="M-40,-50 L40,-50 L40,-30 C62,-30 64,4 34,6 C28,22 14,28 8,30 L8,42 L26,42 L26,56 L-26,56 L-26,42 L-8,42 L-8,30 C-14,28 -28,22 -34,6 C-64,4 -62,-30 -40,-30 Z" fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round"/>
      <path d="M-34,-46 L34,-46 L34,-10 C34,10 18,24 0,24 C-18,24 -34,10 -34,-10 Z" fill="${SK.jaune}" stroke="#e29a12" stroke-width="4"/><path d="M34,-28 C54,-28 54,0 32,2 M-34,-28 C-54,-28 -54,0 -32,2" stroke="#e29a12" stroke-width="6" fill="none"/><rect x="-6" y="24" width="12" height="20" fill="#e29a12"/><rect x="-22" y="42" width="44" height="12" rx="3" fill="#b9782a"/><path d="M-18,-36 L-18,-8" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`;
    case 'medaille': return `<path d="M-30,-70 L-6,-14 L6,-14 L-12,-70 Z" fill="#3d8bf2" stroke="#fff" stroke-width="5"/><path d="M30,-70 L6,-14 L-6,-14 L12,-70 Z" fill="${SK.rouge}" stroke="#fff" stroke-width="5"/>
      <circle cx="0" cy="22" r="54" fill="#fff"/><circle cx="0" cy="22" r="45" fill="${SK.jaune}" stroke="#e29a12" stroke-width="5"/><circle cx="0" cy="22" r="33" fill="none" stroke="#e29a12" stroke-width="3"/>${_txt(0, 42, 52, '1', '#a86a0e', 800)}${_txt(26, 16, 18, 'er', '#a86a0e', 800)}`;
    case 'avion': return `<path d="M-62,6 L60,-46 L24,52 L4,22 L-20,38 L-14,14 Z" fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round"/><path d="M-56,6 L54,-40 L22,44 L4,18 Z" fill="#eaf3ff" stroke="${SK.bleu}" stroke-width="4" stroke-linejoin="round"/><path d="M4,18 L-16,32 L-12,12 L54,-40" fill="#c7dcf7" stroke="${SK.bleu}" stroke-width="4" stroke-linejoin="round"/>`;
    case 'chrono': return `<circle cy="8" r="60" fill="#fff"/><circle cy="8" r="50" fill="#2b2f38"/><rect x="-12" y="-62" width="24" height="16" rx="4" fill="#fff"/><rect x="-8" y="-52" width="16" height="12" fill="#2b2f38"/>
      <circle cy="8" r="40" fill="none" stroke="#3a404b" stroke-width="6"/><path d="M0,8 L0,-32 A40,40 0 0 1 ${40 * Math.sin((o.p ?? 1) * 6.283)},${8 - 40 * Math.cos((o.p ?? 1) * 6.283)}" fill="none" stroke="${SK.vert}" stroke-width="6"/>${_txt(0, 22, 34, '30 s', '#fff', 800)}`;
    case 'ampoule': return `<circle r="62" fill="#fff4c2" opacity=".55"/><path d="M0,-50 C28,-50 44,-30 44,-6 C44,14 30,24 24,38 L-24,38 C-30,24 -44,14 -44,-6 C-44,-30 -28,-50 0,-50 Z" fill="#fff" stroke="#fff" stroke-width="12"/><path d="M0,-46 C25,-46 38,-28 38,-6 C38,12 26,22 20,34 L-20,34 C-26,22 -38,12 -38,-6 C-38,-28 -25,-46 0,-46 Z" fill="${SK.jaune}" stroke="#e29a12" stroke-width="4"/>
      <rect x="-20" y="38" width="40" height="22" rx="6" fill="#9aa3ab" stroke="#fff" stroke-width="5"/><path d="M-10,8 L-4,-10 L4,-10 L10,8" stroke="#e29a12" stroke-width="4" fill="none"/><path d="M-22,-24 Q-26,-10 -20,0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    case 'question': {
      const ic = { pb: `<path d="M0,-22 C12,-4 18,6 18,14 C18,26 10,32 0,32 C-10,32 -18,26 -18,14 C-18,6 -12,-4 0,-22 Z" fill="#4fb2ea"/>`, ou: `<path d="M0,30 C-16,10 -22,0 -22,-8 C-22,-20 -12,-30 0,-30 C12,-30 22,-20 22,-8 C22,0 16,10 0,30 Z" fill="${SK.rouge}"/><circle cy="-8" r="8" fill="#fff"/>`,
        quand: `<circle r="24" fill="#fff" stroke="${SK.trait}" stroke-width="5"/><path d="M0,0 L0,-14 M0,0 L10,6" stroke="${SK.trait}" stroke-width="5" stroke-linecap="round"/>` }[o.ic];
      const rep = o.rep ? `<rect x="-60" y="8" width="${o.repW || 170}" height="40" rx="20" fill="${o.ok ? '#fff4d9' : '#f2f2f2'}" stroke="${o.ok ? '#e8a43a' : '#d6dade'}" stroke-width="3"/>${_txt(-46, 36, 22, o.rep, SK.trait, 700, 'start')}` : `<rect x="-60" y="14" width="150" height="14" rx="7" fill="#e3e6e8"/><rect x="-60" y="36" width="100" height="14" rx="7" fill="#e3e6e8"/>`;
      return `${carte(300, 130, 26)}<g transform="translate(-102,-6)"><circle r="40" fill="#f6efe6"/>${ic}</g>${_txt(-60, -18, 28, o.titre, SK.trait, 800, 'start')}${rep}${o.ok ? badgeOk(140, -58, 22) : ''}`;
    }
    case 'photo': return `<g transform="rotate(-6)"><rect x="-92" y="-104" width="184" height="208" rx="10" fill="#fff" stroke="#e7ded3" stroke-width="3"/><rect x="-78" y="-90" width="156" height="150" fill="#3b2c27"/>
      <path d="M-30,-90 L-30,-36 Q-30,0 6,0 Q42,0 42,-36 L42,-48 L78,-48" stroke="#ded9cf" stroke-width="20" fill="none"/><path d="M6,6 C10,14 12,18 12,22 C12,28 8,30 6,30 C2,30 0,28 0,22 C0,18 2,14 6,6 Z" fill="#7fc6f0"/><ellipse cx="0" cy="54" rx="56" ry="8" fill="#7fc6f0"/>
      ${_txt(0, 90, 20, 'fuite-évier.jpg', '#6b6560', 600)}</g>`;
    case 'notif': return `${carte(600, 150, 30)}<rect x="-276" y="-48" width="96" height="96" rx="24" fill="#e8b84a"/>${_txt(-228, 20, 58, 'M', '#fff', 800)}
      ${_txt(-160, -28, 22, 'MARC PLOMBERIE · SITE', '#8a8580', 700, 'start')}${_txt(260, -28, 22, '8:01', '#8a8580', 600, 'end')}${_txt(-160, 8, 32, 'Nouvelle demande de devis', SK.trait, 800, 'start')}${_txt(-160, 44, 24, 'Sophie · Fuite d’eau · Urgent · 1 photo', '#5c5752', 600, 'start')}`;
    case 'express': return `<circle r="64" fill="#fff"/><circle r="54" fill="#f6efe6"/><g transform="translate(-4,4)"><rect x="-40" y="-22" width="56" height="36" rx="6" fill="#fff" stroke="${SK.trait}" stroke-width="4"/><path d="M16,-12 L34,-12 L44,2 L44,14 L16,14 Z" fill="#fff" stroke="${SK.trait}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="-40" y="-6" width="56" height="8" fill="#c0392b"/><circle cx="-24" cy="18" r="9" fill="${SK.trait}"/><circle cx="30" cy="18" r="9" fill="${SK.trait}"/></g>${_txt(0, -30, 16, 'EXPRESS', '#c0392b', 800)}${badgeOk(46, -46, 18)}`;
    case 'logo_x': return `<rect x="-56" y="-56" width="112" height="112" rx="28" fill="#fff"/><rect x="-46" y="-46" width="92" height="92" rx="22" fill="#e8b84a"/>${_txt(0, 22, 60, 'M', '#fff', 800)}${badgeX(44, -44, 24)}`;
    case 'cta': {
      const w = 680;
      return `<path d="M${-w / 2},-70 Q${-w / 2},-92 ${-w / 2 + 22},-92 L${w / 2 - 22},-92 Q${w / 2},-92 ${w / 2},-70 L${w / 2},70 Q${w / 2},92 ${w / 2 - 22},92 L40,92 L0,130 L-10,92 L${-w / 2 + 22},92 Q${-w / 2},92 ${-w / 2},70 Z" fill="#fff" stroke="#e7ded3" stroke-width="3"/>
        ${_txt(-36, -18, 50, 'Écris', SK.trait, 800, 'end')}<rect x="-14" y="-66" width="210" height="70" rx="22" fill="#e8b84a"/>${_txt(91, -14, 48, 'DEVIS', '#fff', 800)}${_txt(0, 58, 46, 'en commentaire 👇', SK.trait, 800)}`;
    }
    // bulle de dialogue avec texte (queue à gauche ou à droite selon o.queue)
    case 'texte': {
      const w = o.w || 360, h = o.h || 104, q = o.queue || 1, f = o.fond || '#fff';
      return `<path d="M${-w / 2},${-h / 2 + 26} Q${-w / 2},${-h / 2} ${-w / 2 + 26},${-h / 2} L${w / 2 - 26},${-h / 2} Q${w / 2},${-h / 2} ${w / 2},${-h / 2 + 26} L${w / 2},${h / 2 - 26} Q${w / 2},${h / 2} ${w / 2 - 26},${h / 2} L${q * 40 + 24},${h / 2} L${q * 40 - 16 * q},${h / 2 + 36} L${q * 40 - 18},${h / 2} L${-w / 2 + 26},${h / 2} Q${-w / 2},${h / 2} ${-w / 2},${h / 2 - 26} Z" fill="${f}" stroke="${o.bord || '#e7ded3'}" stroke-width="4"/>
        ${_txt(0, 14, o.taille || 42, o.txt || '', o.encre || SK.trait, 800)}`;
    }
    case 'envoye': return `${carte(400, 96, 48)}<circle cx="-150" cy="0" r="32" fill="${SK.vert}"/><path d="M-166,0 L-154,12 L-132,-12" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${_txt(26, 12, 36, 'Demande envoyée', SK.trait, 800)}`;
    case 'etincelle': return `<path d="M0,-40 C4,-10 10,-4 40,0 C10,4 4,10 0,40 C-4,10 -10,4 -40,0 C-10,-4 -4,-10 0,-40 Z" fill="#fff"/>`;
    case 'eclair': return `<path d="M8,-40 L-18,6 L0,6 L-8,40 L20,-8 L2,-8 Z" fill="#fff" stroke="${SK.trait}" stroke-width="4" stroke-linejoin="round"/>`;
    case 'mail': return `${carte(120, 84, 12)}<path d="M-56,-36 L0,6 L56,-36" stroke="${SK.rouge}" stroke-width="6" fill="none" stroke-linejoin="round"/>`;
  }
  return '';
}
// un autocollant animé : surgit à t0 (rebond), flotte, repart à t1 (rétrécit)
function sticker(type, x, y, t, t0, t1 = 1e9, o = {}) {
  if (t < t0 || t > t1 + .18) return '';
  const a = E.backS(clamp((t - t0) / .28)), b = 1 - E.in(clamp((t - t1) / .18)), k = (o.s || 1) * a * b;
  if (k <= .001) return '';
  const g = o.graine ?? (x * .013 + y * .007), u = t - t0;
  const bx = x + (o.flotte ?? 1) * Math.sin(u * 1.7 + g) * 5, by = y + (o.flotte ?? 1) * Math.sin(u * 2.3 + g * 2) * 7;
  const r = (o.rot || 0) + (o.flotte ?? 1) * Math.sin(u * 1.9 + g) * 3 + (1 - a) * -14;
  return `<g transform="translate(${bx.toFixed(1)},${by.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${k.toFixed(3)})">${iconeSticker(type, o)}</g>`;
}
// position sur une orbite elliptique autour d'un point (les icônes qui tournent autour de la tête)
function orbite(i, n, cx, cy, rx, ry, t, v = 1.2) { const a = i / n * 6.283 + t * v; return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, devant: Math.sin(a) > 0 }; }
// traits de vibration autour d'un téléphone (en zigzag, changent toutes les 2 images)
function vibration(x, y, t, s = 1) {
  const k = Math.floor(t * 15) % 2, d = 40 + k * 6;
  return `<g transform="translate(${x},${y}) scale(${s})" stroke="#1a1310" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M${-d - 30},-30 l-14,10 l14,10 l-14,10"/><path d="M${d + 30},-30 l14,10 l-14,10 l14,10"/><path d="M${-d - 10},-70 l-10,-16 M${d + 10},-70 l10,-16"/></g>`;
}
// arcs de mouvement (balayage rapide), comme les traînées blanches de la référence
function traineeArc(cx, cy, r, a0, a1, t, alpha = 1) {
  let o = '';
  for (let i = 0; i < 3; i++) { const rr = r + i * 16, p0 = a0 * Math.PI / 180, p1 = a1 * Math.PI / 180;
    o += `<path d="M${cx + Math.cos(p0) * rr},${cy + Math.sin(p0) * rr} A${rr},${rr} 0 0 1 ${cx + Math.cos(p1) * rr},${cy + Math.sin(p1) * rr}" stroke="${i === 1 ? '#fff' : '#d8cfc4'}" stroke-width="${i === 1 ? 10 : 5}" fill="none" stroke-linecap="round" opacity="${alpha * (1 - i * .2)}"/>`; }
  return o;
}
function etincelles(x, y, t, t0, n = 6, R = 120, d = .7) {
  if (t < t0 || t > t0 + d) return '';
  const u = (t - t0) / d; let o = '';
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .4, r = R * E.out(u), s = (1 - u) * (.35 + (i % 3) * .12);
    o += `<g transform="translate(${x + Math.cos(a) * r},${y + Math.sin(a) * r}) scale(${s})">${iconeSticker('etincelle')}</g>`; }
  return o;
}
