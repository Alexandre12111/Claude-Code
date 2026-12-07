// Sophie 3D dans les scènes SVG (copie de marc3d-scene.js adaptée à sophie3d.js) : même interface que les personnages 2D (svg(), poser(p) avec les paramètres du dessin : x, y, s, mainG,
// mainD, formeG, formeD, bouche, regardX, paup, sourcils...). Chaque appel à poser() rend le modèle (mascotte-3d/marc3d.js) dans un canevas
// transparent, puis l'image prend la place exacte du personnage dans le SVG. Échelle : 1 unité 3D = 100 px du dessin, pieds en (0, 0).
import * as THREE from 'three';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { creerSophie } from '../mascotte-3d/sophie3d.js';

const Z = { x: -480, y: -900, w: 960, h: 960 }, K = 2;
const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
rendu.setPixelRatio(1); rendu.setSize(Z.w * K, Z.h * K, false); rendu.setClearColor(0x000000, 0); rendu.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight(0xfff0d8, 0x7a6a9a, 1.15));
const soleil = new THREE.DirectionalLight(0xfff3e0, 1.6); soleil.position.set(3, 6, 6); scene.add(soleil);
const cam = new THREE.OrthographicCamera(Z.x / 100, (Z.x + Z.w) / 100, -Z.y / 100, -(Z.y + Z.h) / 100, .1, 100);
cam.position.set(0, 0, 30); cam.lookAt(0, 0, 0);
await document.fonts.load('900 40px Bricolage').catch(() => {});
const modele = (await new GLTFLoader().loadAsync(new URL('../mascotte-3d/sophie-sculpt/sophie-v1.glb', import.meta.url).href)).scene;
const M = creerSophie(THREE, { modele }); scene.add(M.racine);

const deg = Math.PI / 180;
function traduire(p) {
  const bras = (cote) => {
    const m = p['main' + cote], f = p['forme' + cote] || 'ouverte', s = cote === 'D' ? 1 : -1;
    if (!m) return { main: undefined, coude: 1 };
    let x = m.x / 100, y = -m.y / 100, z = y > 4.8 ? .9 : y > 3.6 ? .7 : .45;
    if (f === 'tel') { x = s * 1.12; y = 5.3; z = .3; }
    if (f === 'telMain') { x = s * .52; y = 3.98; z = 1.2; }
    return { main: [x, y, z], coude: p['coude' + cote] ?? 1 };
  };
  const main = cote => { const f = p['forme' + cote] || 'ouverte', sg = cote === 'D' ? 1 : -1; if (f === 'telMain') return { forme: 'tient', objet: 'tel', doigtsVers: [-sg * .35, .25, .9], paumeVers: [0, .75, -.65] };
    return f === 'tel' ? { forme: 'tient', objet: 'tel', doigtsVers: [-sg * .25, .9, -.3], paumeVers: [-sg, 0, .15] } : { forme: f }; };
  return {
    rotationY: (p.tourne ?? 0) * .55, penche: (p.pench ?? 0) * deg, teteZ: (p.tete ?? 0) * deg, teteX: (p.teteX ?? 0),
    brasG: bras('G'), brasD: bras('D'), mainG: main('G'), mainD: main('D'),
    piedG: p.piedG ? [p.piedG.x / 100, .42 - p.piedG.y / 100, 0] : undefined, piedD: p.piedD ? [p.piedD.x / 100, .42 - p.piedD.y / 100, 0] : undefined,
    visage: { bouche: p.bouche || 'ferme', paupieres: p.paup ?? .12, cligne: p.cligne ?? 0, sourcils: p.sourcils ?? 0, froncer: p.froncer ?? 0,
      regardX: p.regardX ?? 0, regardY: -(p.regardY ?? 0), oeil: p.oeil ?? 1 },
  };
}
class Sophie3D {
  constructor(id) { this.id = id; }
  g(n) { return `${this.id}-${n}`; }
  svg() {
    const g = n => this.g(n);
    return `<defs><radialGradient id="${g('og')}"><stop offset="0" stop-color="#3b2a5a" stop-opacity="1"/><stop offset=".6" stop-color="#3b2a5a" stop-opacity=".55"/><stop offset="1" stop-color="#3b2a5a" stop-opacity="0"/></radialGradient></defs>
      <g id="${g('root')}"><ellipse id="${g('ombre')}" cx="0" cy="4" rx="190" ry="30" fill="url(#${g('og')})" opacity=".32"/>
      <image id="${g('img')}" x="${Z.x}" y="${Z.y}" width="${Z.w}" height="${Z.h}" preserveAspectRatio="none"/>
      <g id="${g('sueur')}" opacity="0" transform="translate(108,-640)"><path d="M0,-30 C14,-8 18,8 0,14 C-18,8 -14,-8 0,-30 Z" fill="#8fd3ff" stroke="#2a6f99" stroke-width="3"/><path d="M-5,-8 C-6,0 -5,6 0,8" stroke="#fff" stroke-width="4" fill="none"/></g></g>`;
  }
  poser(p) {
    p = Object.assign({ x: 0, y: 0, s: 1, sx: 1, sy: 1, rot: 0, ombre: .32 }, p);
    const g = n => document.getElementById(this.g(n));
    g('root').setAttribute('transform', `translate(${p.x},${p.y}) rotate(${p.rot}) scale(${p.s * p.sx},${p.s * p.sy})`);
    g('ombre').setAttribute('opacity', p.ombre); g('sueur').setAttribute('opacity', p.sueur ?? 0);
    M.poser(traduire(p)); rendu.render(scene, cam);
    g('img').setAttribute('href', rendu.domElement.toDataURL('image/webp', .93));
  }
}
window.Sophie3D = Sophie3D;
window.S3D = { M, traduire, rendu };
window.dispatchEvent(new Event('s3d-pret'));
