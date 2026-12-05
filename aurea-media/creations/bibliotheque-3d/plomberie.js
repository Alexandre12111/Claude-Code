// Objets du métier de plombier (mètres réels, posés sur y = 0) : clé à molette chromée, tuyau en cuivre coudé, robinet décoratif sur socle.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MAT } from './commun.js';
import { CUIVRE, LAITON } from './piece.js';

const ombres = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const chrome = () => new THREE.MeshPhysicalMaterial({ color: '#dfe2e6', metalness: 1, roughness: .16, envMapIntensity: 2 });

// clé à molette couchée (longueur 25 cm) : manche, tête à mâchoire fixe et mâchoire mobile, molette moletée
export function creerCleMolette({ longueur = .25 } = {}) {
  const g = new THREE.Group(); g.name = 'cle-molette'; const m = chrome();
  const manche = new THREE.Mesh(new RoundedBoxGeometry(longueur * .68, .009, .024, 3, .004), m); manche.position.set(-longueur * .12, .0045, 0); g.add(manche);
  const trou = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .0095, 24), new THREE.MeshStandardMaterial({ color: '#2a2a2a' })); trou.position.set(-longueur * .42, .0046, 0); g.add(trou);
  const s = new THREE.Shape(); s.moveTo(-.02, -.018); s.lineTo(.025, -.026); s.quadraticCurveTo(.045, -.022, .046, -.006); s.lineTo(.02, -.004); s.lineTo(.02, .01); s.lineTo(.046, .012); s.quadraticCurveTo(.044, .03, .02, .03); s.lineTo(-.02, .018); s.closePath();
  const tete = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .009, bevelEnabled: true, bevelThickness: .0012, bevelSize: .0012, bevelSegments: 3 }), m); tete.rotation.x = -Math.PI / 2; tete.position.set(longueur * .24, .0003, 0); g.add(tete);
  const molette = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .016, 20), LAITON()); molette.rotation.x = Math.PI / 2; molette.position.set(longueur * .22, .0055, .0); g.add(molette);
  g.rotation.y = .2; return { groupe: ombres(g) };
}

// tuyau en cuivre : deux coudes à 90° et un raccord en laiton, posé à plat
export function creerTuyauCuivre({ rayon = .009 } = {}) {
  const g = new THREE.Group(); g.name = 'tuyau-cuivre';
  const c = new THREE.CurvePath(); const p = (x, z) => new THREE.Vector3(x, rayon, z);
  c.add(new THREE.LineCurve3(p(-.12, 0), p(-.04, 0))); c.add(new THREE.QuadraticBezierCurve3(p(-.04, 0), p(0, 0), p(0, -.04))); c.add(new THREE.LineCurve3(p(0, -.04), p(0, -.08))); c.add(new THREE.QuadraticBezierCurve3(p(0, -.08), p(0, -.12), p(.04, -.12))); c.add(new THREE.LineCurve3(p(.04, -.12), p(.1, -.12)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 120, rayon, 20, false), CUIVRE()));
  for (const [x, z, ry] of [[-.07, 0, 0], [.07, -.12, 0]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(rayon * 1.35, rayon * 1.35, .02, 6), LAITON()); r.rotation.z = Math.PI / 2; r.rotation.y = ry; r.position.set(x, rayon, z); g.add(r); }
  return { groupe: ombres(g) };
}

// robinet décoratif en laiton sur socle en noyer : corps, bec col de cygne, croisillon, pastilles bleu et rouge
export function creerRobinetDeco() {
  const g = new THREE.Group(); g.name = 'robinet'; const l = LAITON();
  const socle = new THREE.Mesh(new RoundedBoxGeometry(.08, .016, .06, 3, .004), new THREE.MeshPhysicalMaterial({ color: '#5c3d28', roughness: .45, clearcoat: .4 })); socle.position.y = .008; g.add(socle);
  const fut = new THREE.Mesh(new THREE.CylinderGeometry(.011, .014, .09, 32), l); fut.position.y = .061; g.add(fut);
  const bec = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, .1, 0), new THREE.Vector3(0, .135, .01), new THREE.Vector3(0, .14, .04), new THREE.Vector3(0, .115, .062)]), 40, .0065, 16), l); g.add(bec);
  const croix = new THREE.Group(); croix.position.set(0, .11, -.004);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .036, 12), l); b.rotation.z = Math.PI / 2; b.rotation.y = i * Math.PI / 4; croix.add(b); }
  const centre = new THREE.Mesh(new THREE.SphereGeometry(.007, 16, 12), l); croix.add(centre); g.add(croix);
  const bleu = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .002, 16), new THREE.MeshPhysicalMaterial({ color: '#2f6fd1', clearcoat: 1 })); bleu.position.set(0, .118, -.004); g.add(bleu);
  return { groupe: ombres(g) };
}
