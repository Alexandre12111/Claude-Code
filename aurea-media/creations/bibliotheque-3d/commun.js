// Bibliothèque 3D Aurea Media : outils communs (formes arrondies, matériaux PBR, textures procédurales sur canevas).
// Toutes les dimensions de la bibliothèque sont en mètres réels ; chaque objet se met à l'échelle de la scène avec group.scale.
import * as THREE from 'three';

// rectangle à coins arrondis centré (Shape 2D)
export function rrShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s;
}
// plaque arrondie dans le plan XY (normale +z), uv sur la boîte (w, h) ou sur une boîte de référence (W, H)
export function plaque(w, h, r, W = w, H = h, seg = 32) {
  const g = new THREE.ShapeGeometry(rrShape(w, h, r), seg), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + W / 2) / W, (p.getY(i) + H / 2) / H);
  return g;
}
// bloc arrondi extrudé selon z, tranche biseautée arrondie, centré en z
export function bloc(w, h, e, r, biseau = Math.min(e * .45, r * .9), seg = 10, courbes = 24) {
  const g = new THREE.ExtrudeGeometry(rrShape(w - 2 * biseau, h - 2 * biseau, Math.max(.0001, r - biseau)), { depth: Math.max(1e-5, e - 2 * biseau), bevelEnabled: true, bevelThickness: biseau, bevelSize: biseau, bevelSegments: seg, curveSegments: courbes });
  g.translate(0, 0, -(e - 2 * biseau) / 2); g.computeVertexNormals(); return g;
}

// matériaux
export const MAT = {
  alu: (couleur = '#c9cbcf', rugo = .32) => new THREE.MeshPhysicalMaterial({ color: couleur, metalness: 1, roughness: rugo, envMapIntensity: 1.6 }),
  aluBrosse: (couleur = '#bfc2c7') => new THREE.MeshPhysicalMaterial({ color: couleur, metalness: 1, roughness: .42, anisotropy: .6, envMapIntensity: 1.5 }),
  titane: (couleur = '#b9a888') => new THREE.MeshPhysicalMaterial({ color: couleur, metalness: .95, roughness: .26, clearcoat: .3, clearcoatRoughness: .3, envMapIntensity: 1.8 }),
  verreNoir: () => new THREE.MeshPhysicalMaterial({ color: '#050608', metalness: 0, roughness: .06, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.2 }),
  verreDepoli: (couleur = '#d9d3c7') => new THREE.MeshPhysicalMaterial({ color: couleur, metalness: 0, roughness: .45, clearcoat: .6, clearcoatRoughness: .4 }),
  plastique: (couleur = '#222', rugo = .55) => new THREE.MeshStandardMaterial({ color: couleur, roughness: rugo, metalness: 0 }),
  ceramique: (couleur = '#f3efe7') => new THREE.MeshPhysicalMaterial({ color: couleur, roughness: .28, clearcoat: .8, clearcoatRoughness: .12, sheen: 0 }),
  // écran : non éclairé (il émet sa propre lumière), légèrement atténué pour rester dans la plage du tone mapping
  ecran: (tex, lum = .92) => new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(lum, lum, lum), toneMapped: true }),
  // voile de verre au-dessus d'un écran : ne montre que les reflets de la pièce
  reflet: (force = .09) => new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: force, roughness: .03, metalness: 0, clearcoat: 1, depthWrite: false, envMapIntensity: 3 }),
};

export function canevas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
export function texture(c, renderer, repeat = null) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (renderer) t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t;
}
// pseudo-hasard déterministe
export const hasard = s => { let x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// bois : planche à fil long (essence : chene, noyer), 1 tuile = 1 planche
export function bois(px = 2048, essence = 'chene') {
  const [c, x] = canevas(px, px / 4), H = px / 4;
  const base = essence === 'noyer' ? [92, 62, 42] : [205, 172, 130], fil = essence === 'noyer' ? 'rgba(40,24,14,' : 'rgba(120,80,45,';
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgb(${base.map(v => v + 6)})`); g.addColorStop(.5, `rgb(${base})`); g.addColorStop(1, `rgb(${base.map(v => v - 8)})`);
  x.fillStyle = g; x.fillRect(0, 0, px, H);
  for (let k = 0; k < 140; k++) {   // fil : longues ondulations, quelques nœuds de cathédrale
    const y0 = hasard(k) * H, a = .03 + hasard(k + 9) * .09, amp = 2 + hasard(k + 3) * 9, f = 1 + Math.floor(hasard(k + 5) * 3), ph = hasard(k + 7) * 6.28;
    x.strokeStyle = fil + a + ')'; x.lineWidth = .6 + hasard(k + 11) * 1.8; x.beginPath();
    for (let i = 0; i <= px; i += 16) x.lineTo(i, y0 + Math.sin(i / px * 6.28 * f + ph) * amp + Math.sin(i / 53 + k) * .7);
    x.stroke();
  }
  for (let n = 0; n < 3; n++) { const cx = hasard(n + 40) * px, cy = hasard(n + 50) * H;   // flammes
    for (let r = 4; r < 60; r += 5) { x.strokeStyle = fil + (.05 + .04 * hasard(r + n)) + ')'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(cx, cy, r * 5, r * .9, 0, 0, 6.28); x.stroke(); } }
  for (let i = 0; i < 60000; i++) { x.fillStyle = hasard(i * 1.3) < .5 ? 'rgba(60,35,15,.05)' : 'rgba(255,240,220,.06)'; x.fillRect(hasard(i * 2.1) * px, hasard(i * 3.7) * H, 1 + hasard(i) * 2.5, 1); }
  return c;
}
// cuir ou feutre (sous-main) : grain fin, couture le long du bord
export function cuir(px = 1024, couleur = [58, 52, 48]) {
  const [c, x] = canevas(px, px); x.fillStyle = `rgb(${couleur})`; x.fillRect(0, 0, px, px);
  for (let i = 0; i < 120000; i++) { const v = hasard(i * 1.7); x.fillStyle = v < .5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.035)'; x.fillRect(hasard(i * 2.3) * px, hasard(i * 3.1) * px, 1 + hasard(i * 5) * 2, 1 + hasard(i * 7) * 2); }
  return c;
}
// enduit mural chaud, légèrement nuageux
export function enduit(px = 1024, couleur = [226, 220, 210]) {
  const [c, x] = canevas(px, px); x.fillStyle = `rgb(${couleur})`; x.fillRect(0, 0, px, px);
  for (let i = 0; i < 260; i++) { const r = 30 + hasard(i) * 160, g = x.createRadialGradient(0, 0, 0, 0, 0, r); const d = hasard(i + 1) < .5 ? '0,0,0' : '255,255,255';
    g.addColorStop(0, `rgba(${d},${.018 + hasard(i + 2) * .02})`); g.addColorStop(1, `rgba(${d},0)`); x.save(); x.translate(hasard(i + 3) * px, hasard(i + 4) * px); x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore(); }
  for (let i = 0; i < 50000; i++) { x.fillStyle = hasard(i * 1.9) < .5 ? 'rgba(0,0,0,.03)' : 'rgba(255,255,255,.05)'; x.fillRect(hasard(i * 2.7) * px, hasard(i * 3.3) * px, 1, 1); }
  return c;
}
// contour « cartoon » (coque inversée gonflée) pour les personnages
export function contourCartoon(couleur, ep) {
  const m = new THREE.MeshBasicMaterial({ color: couleur, side: THREE.BackSide });
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${ep.toFixed(5)};`); };
  return m;
}

// voile brillant d'un verre d'écran : reflet diagonal doux (bande de studio), en mélange additif. À poser juste devant l'écran.
export function voileBrillant(w, h, r, { force = .5, renderer = null, angle = .55 } = {}) {
  const [c, x] = canevas(512, 1024); x.save(); x.translate(256, 512); x.rotate(angle); x.translate(-256, -512);
  const g = x.createLinearGradient(0, -200, 0, 1224);
  g.addColorStop(0, 'rgba(255,255,255,.0)'); g.addColorStop(.16, 'rgba(255,255,255,.55)'); g.addColorStop(.26, 'rgba(255,255,255,.12)'); g.addColorStop(.33, 'rgba(255,255,255,0)');
  g.addColorStop(.68, 'rgba(255,255,255,0)'); g.addColorStop(.74, 'rgba(255,255,255,.16)'); g.addColorStop(.78, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(-600, -600, 1712, 2224); x.restore();
  const m = new THREE.Mesh(plaque(w, h, r), new THREE.MeshBasicMaterial({ map: texture(c, renderer), transparent: true, opacity: force, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  m.renderOrder = 3; m.name = 'voile-brillant'; return m;
}
