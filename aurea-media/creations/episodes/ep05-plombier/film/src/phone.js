// Smartphone modélisé, posé à plat écran vers le haut (le haut de l'écran vers −z).
// Cadre en aluminium arrondi (extrusion biseautée), verre noir, écran incrusté qui affiche le canevas du site,
// Dynamic Island, boutons latéraux, reflet du verre. Le canevas (w × h en mm × 1000) couvre toute la face avant :
// l'écran n'en montre que la partie intérieure, la marge sert de bordure.
import * as THREE from 'three';

const rrShape = (w, h, r) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
};
// plaque plate horizontale (normale +y) ; uv calculés sur le rectangle (W, H) de référence pour lire le bon morceau du canevas
const flat = (w, h, r, W, H, seg = 24) => {
  const g = new THREE.ShapeGeometry(rrShape(w, h, r), seg), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + W / 2) / W, (p.getY(i) + H / 2) / H);
  g.rotateX(-Math.PI / 2); return g;
};

export const PHONE = { th: .019 };

export function makePhone(world, cv, w, h, { frame = '#8f9196', bezel = .011, radius = .052 } = {}) {
  const g = new THREE.Group(), tex = world.tex(cv), th = PHONE.th, bev = .0055;
  // coque : extrusion biseautée (tranche arrondie comme un vrai téléphone)
  const body = new THREE.ExtrudeGeometry(rrShape(w - 2 * bev, h - 2 * bev, radius - bev), { depth: th - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 8, curveSegments: 28 });
  body.rotateX(-Math.PI / 2); body.translate(0, bev, 0);
  const metal = new THREE.MeshPhysicalMaterial({ color: frame, metalness: .92, roughness: .3, clearcoat: .4, clearcoatRoughness: .25, envMapIntensity: 2.2 });
  const shell = new THREE.Mesh(body, metal); shell.castShadow = shell.receiveShadow = true; g.add(shell);
  // verre noir sur toute la face avant (léger retrait du bord métallique)
  const top = th + .0003;
  const glass = new THREE.Mesh(flat(w - .006, h - .006, radius - .003, w, h), new THREE.MeshPhysicalMaterial({ color: '#07080a', roughness: .12, metalness: 0, clearcoat: 1, clearcoatRoughness: .05 }));
  glass.position.y = top; g.add(glass);
  // écran : la partie intérieure du canevas, légèrement lumineuse (le texte reste lisible à l'ombre)
  const screen = new THREE.Mesh(flat(w - 2 * bezel, h - 2 * bezel, radius - bezel, w, h, 32),
    new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: .38, roughness: .35, metalness: 0 }));
  screen.position.y = top + .0002; screen.receiveShadow = true; g.add(screen);
  // Dynamic Island
  const isl = new THREE.Mesh(flat(.07, .019, .0095, 1, 1, 12), new THREE.MeshPhysicalMaterial({ color: '#020203', roughness: .2, clearcoat: 1 }));
  isl.position.set(0, top + .0004, -h / 2 + bezel + .02); g.add(isl);
  // reflet du verre : voile très léger qui accroche la lumière de la pièce
  const sheen = new THREE.Mesh(flat(w - .006, h - .006, radius - .003, w, h), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .07, roughness: .04, metalness: 0, clearcoat: 1, depthWrite: false, envMapIntensity: 3 }));
  sheen.position.y = top + .0006; sheen.renderOrder = 1; g.add(sheen);
  // boutons : volume et action à gauche, alimentation à droite
  const btn = (x, z, len) => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.0028, len, 4, 10), metal); b.rotation.x = Math.PI / 2; b.position.set(x, th / 2, z); b.castShadow = true; g.add(b); };
  btn(-w / 2 - .0006, -h / 2 + .13, .022); btn(-w / 2 - .0006, -h / 2 + .175, .042); btn(-w / 2 - .0006, -h / 2 + .23, .042); btn(w / 2 + .0006, -h / 2 + .2, .07);
  g.userData = { tex, top: top + .0002, redraw: () => { tex.needsUpdate = true; } };
  return g;
}
