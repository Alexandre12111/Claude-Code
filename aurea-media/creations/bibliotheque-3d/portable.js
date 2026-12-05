// Ordinateur portable (gabarit 14 pouces) : coque en aluminium arrondie, clavier rétroéclairé (touches arrondies),
// pavé tactile, grilles de haut-parleurs, charnière, écran avec encoche et bordure fine, logo Aurea au dos (option).
// Repère : posé sur y = 0, bord avant vers +z, centré en x et z. L'écran s'ouvre autour de la charnière (bord arrière).
//
//   const pc = creerPortable({ ecran: canevas, ouverture: 112 });
//   pc.ouvrir(deg)                // 0 fermé … 135
//   pc.majEcran(); pc.pointEcran(u, v, decal); pc.normaleEcran()
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bloc, plaque, MAT, texture, canevas, voileBrillant } from './commun.js';

export const DIM_PC = { l: .3126, p: .2212, base: .0105, capot: .0048, rayon: .0115, ecranL: .3022, ecranH: .1963 };

export function creerPortable({ ecran = null, couleur = '#b8bbc0', ouverture = 112, renderer = null } = {}) {
  const { l, p, base, capot, rayon, ecranL, ecranH } = DIM_PC;
  const groupe = new THREE.Group(); groupe.name = 'portable';
  const alu = MAT.aluBrosse(couleur);
  // base : bloc arrondi couché (extrusion selon y)
  const gBase = bloc(l, p, base, rayon, .0028, 8, 32); gBase.rotateX(-Math.PI / 2);
  const coque = new THREE.Mesh(gBase, alu); coque.position.y = base / 2; coque.castShadow = coque.receiveShadow = true; groupe.add(coque);
  // pieds
  for (const [x, z] of [[-.13, -.085], [.13, -.085], [-.13, .085], [.13, .085]]) { const pied = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .0012, 20), MAT.plastique('#1a1a1a')); pied.position.set(x, .0002, z); groupe.add(pied); }
  const dessus = base + .00002;
  // cuvette du clavier
  const cuvette = new THREE.Mesh(plaque(.2795, .1135, .004), new THREE.MeshStandardMaterial({ color: '#16171a', roughness: .7 })); cuvette.rotation.x = -Math.PI / 2; cuvette.position.set(0, dessus, -.0335); cuvette.receiveShadow = true; groupe.add(cuvette);
  // touches : 6 rangées (rangée de fonctions plus basse), barre d'espace, flèches en T inversé
  const touche = new RoundedBoxGeometry(1, 1, 1, 2, .2), rangs = [];
  const pas = .0187, tk = .0165;
  const ajout = (x, z, w, d) => rangs.push([x, z, w, d]);
  const z0 = -.0335 - .1135 / 2 + .0085;
  for (let i = 0; i < 14; i++) ajout(-.1325 + i * (.265 / 13), z0, i === 0 || i === 13 ? .0175 : .0165, .0095);   // fonctions
  const ligne = (z, n, gauche = 0, droite = 0) => { const dispo = .2735 - gauche - droite, w = (dispo - (n - 1) * .0022) / n; if (gauche) ajout(-.2735 / 2 + gauche / 2 - .0011, z, gauche - .0022, tk); if (droite) ajout(.2735 / 2 - droite / 2 + .0011, z, droite - .0022, tk);
    for (let i = 0; i < n; i++) ajout(-.2735 / 2 + gauche + w / 2 + i * (w + .0022), z, w, tk); };
  ligne(z0 + .0145, 13, 0, .0265); ligne(z0 + .0145 + pas, 12, .0265, .0265); ligne(z0 + .0145 + 2 * pas, 11, .0335, .0385); ligne(z0 + .0145 + 3 * pas, 10, .0445, .0465);
  { const z = z0 + .0145 + 4 * pas; for (let i = 0; i < 4; i++) ajout(-.128 + i * .0187, z, .0165, tk); ajout(-.128 + 4 * .0187 + .0418 + .0011, z, .1, tk); ajout(.059, z, .0165, tk); ajout(.0777, z, .0165, tk);
    ajout(.0965, z + .0042, .0165, .0076); ajout(.1152, z - .0042, .0165, .0076); ajout(.1152, z + .0042, .0165, .0076); ajout(.1339, z + .0042, .0165, .0076); }
  const touches = new THREE.InstancedMesh(touche, new THREE.MeshPhysicalMaterial({ color: '#0e0f11', roughness: .55, clearcoat: .2 }), rangs.length);
  const m4 = new THREE.Matrix4();
  rangs.forEach(([x, z, w, d], i) => touches.setMatrixAt(i, m4.compose(new THREE.Vector3(x, dessus + .0004, z), new THREE.Quaternion(), new THREE.Vector3(w, .0011, d))));
  touches.castShadow = true; touches.receiveShadow = true; groupe.add(touches);
  // pavé tactile en verre
  const pave = new THREE.Mesh(plaque(.1225, .0785, .0045), new THREE.MeshPhysicalMaterial({ color: couleur, metalness: .6, roughness: .22, clearcoat: .5 })); pave.rotation.x = -Math.PI / 2; pave.position.set(0, dessus + .00003, .0615); groupe.add(pave);
  // grilles de haut-parleurs (micro-perforations)
  { const [c, x] = canevas(64, 512); x.fillStyle = '#000'; for (let j = 0; j < 128; j++) for (let i = 0; i < 16; i++) { x.globalAlpha = .55; x.beginPath(); x.arc(4 + i * 4, 2 + j * 4, 1.05, 0, 7); x.fill(); }
    const t = texture(c, renderer); for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(.0165, .1135), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .8, depthWrite: false })); g.rotation.x = -Math.PI / 2; g.position.set(s * (.2795 / 2 + .0135), dessus + .00002, -.0335); groupe.add(g); } }
  // charnière
  const charniere = new THREE.Mesh(new THREE.CylinderGeometry(.0042, .0042, .27, 24), MAT.plastique('#202124', .4)); charniere.rotation.z = Math.PI / 2; charniere.position.set(0, base - .001, -p / 2 + .004); groupe.add(charniere);

  // capot : pivot à la charnière ; construit debout (écran vers +z), bas du capot sur le pivot
  const pivot = new THREE.Group(); pivot.position.set(0, base, -p / 2 + .0035); groupe.add(pivot);
  const hC = p - .006;
  const gCapot = bloc(l, hC, capot, rayon, .0019, 6, 32); const plaqueC = new THREE.Mesh(gCapot, alu); plaqueC.position.set(0, hC / 2, -capot / 2); plaqueC.castShadow = plaqueC.receiveShadow = true; pivot.add(plaqueC);
  const zF = .00004;
  const vitre = new THREE.Mesh(plaque(l - .003, hC - .002, rayon - .0015), MAT.verreNoir()); vitre.position.set(0, hC / 2, zF); pivot.add(vitre);
  const tex = ecran ? texture(ecran, renderer) : null;
  const yE = hC / 2 + .0035;   // l'écran est un peu plus haut que le milieu (menton en bas)
  const affichage = new THREE.Mesh(plaque(ecranL, ecranH, .0095, ecranL, ecranH, 40), tex ? MAT.ecran(tex) : new THREE.MeshBasicMaterial({ color: '#000' })); affichage.position.set(0, yE, zF + .0002); pivot.add(affichage);
  const encoche = new THREE.Mesh(plaque(.0315, .0062, .0019), new THREE.MeshBasicMaterial({ color: '#020203' })); encoche.position.set(0, yE + ecranH / 2 - .0031 + .0019, zF + .00028); pivot.add(encoche);
  const reflet = new THREE.Mesh(plaque(l - .003, hC - .002, rayon - .0015), MAT.reflet(.07)); reflet.position.set(0, hC / 2, zF + .0004); reflet.renderOrder = 2; pivot.add(reflet);
  const voile = voileBrillant(l - .003, hC - .002, rayon - .0015, { force: .14, renderer, angle: .9 }); voile.position.set(0, hC / 2, zF + .00046); pivot.add(voile);
  // logo au dos du capot : le monogramme d'Aurea en aluminium poli
  { const s = new THREE.Shape(); s.moveTo(0, .016); s.lineTo(.0135, -.012); s.lineTo(.0055, -.012); s.lineTo(0, -.0005); s.lineTo(-.0055, -.012); s.lineTo(-.0135, -.012); s.closePath();
    const logo = new THREE.Mesh(new THREE.ShapeGeometry(s), MAT.alu('#e8e9ec', .12)); logo.position.set(0, hC / 2, -capot - .00005); logo.rotation.y = Math.PI; pivot.add(logo); }

  const ouvrir = deg => { pivot.rotation.x = -THREE.MathUtils.degToRad(deg - 90); };   // 90° : capot vertical ; au-delà, il bascule vers l'arrière
  ouvrir(ouverture);
  const V = new THREE.Vector3();
  return {
    groupe, affichage, tex, pivot, dims: { l, p, base, ecranL, ecranH },
    ouvrir, majEcran: () => { if (tex) tex.needsUpdate = true; },
    pointEcran: (u, v, decal = 0) => { groupe.updateWorldMatrix(true, true); return V.set((u - .5) * ecranL, yE + (.5 - v) * ecranH, zF + decal).applyMatrix4(pivot.matrixWorld).clone(); },
    normaleEcran: () => new THREE.Vector3(0, 0, 1).transformDirection(pivot.matrixWorld),
  };
}
