// Bibliothèque 3D Aurea Media : ce qui rend un décor vivant. Chaque élément a une méthode anime(t) à appeler à chaque image
// (temps en secondes, déterministe : la même image se rend toujours pareil). Dimensions en mètres, comme le reste de la bibliothèque.
import * as THREE from 'three';
import { canevas } from './commun.js';

const tache = (doux = .5) => { const [c, x] = canevas(128, 128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(doux, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const h = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// poussière qui flotte dans un rayon de soleil : un cylindre de `depart` vers `arrivee` (rayon `r`), grains dorés en lent mouvement
export function creerPoussiere({ depart, arrivee, r = .25, nombre = 420, taille = .0026, couleur = '#ffe2b0', opacite = .85 } = {}) {
  const A = new THREE.Vector3(...depart), B = new THREE.Vector3(...arrivee), axe = B.clone().sub(A), L = axe.length(); axe.normalize();
  const u = new THREE.Vector3(0, 1, 0).cross(axe).normalize(), v = axe.clone().cross(u).normalize();
  const pos = new Float32Array(nombre * 3), base = [];
  for (let i = 0; i < nombre; i++) { const a = h(i) * 6.283, rr = r * Math.sqrt(h(i + 999)), s = .08 + .9 * h(i + 1999);
    base.push(A.clone().addScaledVector(axe, s * L).addScaledVector(u, Math.cos(a) * rr).addScaledVector(v, Math.sin(a) * rr)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: tache(.35), color: couleur, size: taille, transparent: true, opacity: opacite, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geo, mat); points.frustumCulled = false; points.name = 'poussiere';
  const anime = t => { for (let i = 0; i < nombre; i++) { const b = base[i], f = .15 + .2 * h(i + 7), p = h(i + 3) * 6.283;
      pos[i * 3] = b.x + .02 * Math.sin(t * f + p) + .006 * Math.sin(t * 1.7 * f + 2 * p);
      pos[i * 3 + 1] = b.y + .025 * Math.sin(t * f * .8 + p * 1.3) - ((t * .004 * (1 + h(i + 5))) % .05);
      pos[i * 3 + 2] = b.z + .02 * Math.cos(t * f * .9 + p); }
    geo.attributes.position.needsUpdate = true; };
  anime(0); return { groupe: points, anime };
}

// vapeur au-dessus d'une tasse : quelques voiles translucides qui montent, ondulent et s'effacent
export function creerVapeur({ rayon = .022, hauteur = .11, nombre = 5 } = {}) {
  const g = new THREE.Group(); g.name = 'vapeur';
  const [c, x] = canevas(64, 256); const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 256); const hz = x.createLinearGradient(0, 0, 64, 0); hz.addColorStop(0, 'rgba(0,0,0,1)'); hz.addColorStop(.5, 'rgba(0,0,0,0)'); hz.addColorStop(1, 'rgba(0,0,0,1)');
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = hz; x.fillRect(0, 0, 64, 256);
  const tex = new THREE.CanvasTexture(c), voiles = [];
  for (let i = 0; i < nombre; i++) {
    const geo = new THREE.PlaneGeometry(rayon * 1.2, hauteur, 1, 12), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    m.userData.p0 = geo.attributes.position.array.slice(); g.add(m); voiles.push(m); }
  const anime = (t, cam) => voiles.forEach((m, i) => {
    const per = 2.6, ph = ((t / per + i / nombre) % 1), a = Math.sin(Math.PI * ph);
    m.material.opacity = .22 * a; m.position.set((h(i) - .5) * rayon, hauteur * (.5 + .35 * ph), (h(i + 4) - .5) * rayon);
    if (cam) { const loc = g.worldToLocal(cam.clone()); m.rotation.y = Math.atan2(loc.x - m.position.x, loc.z - m.position.z); }
    const p = m.geometry.attributes.position, p0 = m.userData.p0;
    for (let k = 0; k < p.count; k++) { const y = p0[k * 3 + 1] / hauteur + .5; p.setX(k, p0[k * 3] * (1 + y * .8) + Math.sin(t * 2.1 + y * 5 + i * 1.7) * .012 * y); }
    p.needsUpdate = true; });
  return { groupe: g, anime };
}

// oiseau stylisé (silhouette sombre) qui bat des ailes ; vol(t) le déplace le long d'une trajectoire [t0, t1, de, à]
export function creerOiseau({ envergure = .32, couleur = '#2d2a28' } = {}) {
  const g = new THREE.Group(); g.name = 'oiseau'; const mat = new THREE.MeshBasicMaterial({ color: couleur, side: THREE.DoubleSide, fog: false });
  const corps = new THREE.Mesh(new THREE.SphereGeometry(envergure * .09, 12, 8), mat); corps.scale.set(2.2, 1, 1); g.add(corps);
  const aile = s => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(envergure * .25, envergure * .12, envergure * .5, envergure * .02); sh.quadraticCurveTo(envergure * .25, -.01, 0, -envergure * .06);
    const a = new THREE.Group(), m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 8), mat); m.rotation.x = Math.PI / 2; m.scale.x = s; a.add(m); g.add(a); return a; };
  const ailes = [aile(1), aile(-1)]; ailes[0].rotation.y = Math.PI / 2; ailes[1].rotation.y = Math.PI / 2;
  const vols = [];
  const anime = t => { let actif = null; for (const v of vols) if (t >= v[0] && t <= v[1]) actif = v;
    g.visible = !!actif; if (!actif) return; const [t0, t1, a, b, haut = .15] = actif, p = (t - t0) / (t1 - t0);
    g.position.set(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p + haut * Math.sin(Math.PI * p) + .02 * Math.sin(t * 9), a[2] + (b[2] - a[2]) * p);
    g.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]) - Math.PI / 2;
    const plane = (t * 1.3) % 2 > 1.4, bat = plane ? .15 : Math.sin(t * 22) * .8;
    ailes[0].rotation.z = bat; ailes[1].rotation.z = -bat; };
  return { groupe: g, anime, vol: (t0, t1, de, a, haut) => { vols.push([t0, t1, de, a, haut]); } };
}

// ombre de contact : tache sombre et douce posée sous un objet (ancre visuelle que la carte d'ombres ne donne pas aux petites échelles)
let TEX_OMBRE = null;
export function ombreContact(largeur, profondeur = largeur, opacite = .45) {
  if (!TEX_OMBRE) { const [c, x] = canevas(128, 128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.45, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); TEX_OMBRE = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(largeur, profondeur), new THREE.MeshBasicMaterial({ map: TEX_OMBRE, color: '#1a120a', transparent: true, opacity: opacite, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 1; m.name = 'ombre-contact'; return m;
}
