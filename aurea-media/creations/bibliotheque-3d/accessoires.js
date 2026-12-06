// Accessoires de bureau (mètres réels, posés sur y = 0) : support de téléphone en noyer, tasse de café, plante en pot,
// carnet et stylo, boîtier d'écouteurs, bulle d'appel 3D, chevalet de table.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bloc, plaque, rrShape, MAT, texture, bois, hasard, canevas } from './commun.js';

const ombres = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

// support en noyer : bloc arrondi avec une fente inclinée ; le téléphone s'y appuie à `inclinaison` degrés
export function creerSupport({ renderer = null, inclinaison = 14 } = {}) {
  const g = new THREE.Group(); g.name = 'support';
  const tb = texture(bois(1024, 'noyer'), renderer); tb.wrapS = tb.wrapT = THREE.RepeatWrapping; tb.repeat.set(.6, 1);
  const noyer = new THREE.MeshPhysicalMaterial({ map: tb, roughness: .42, clearcoat: .35, clearcoatRoughness: .4 });
  const corps = new THREE.Mesh(new RoundedBoxGeometry(.085, .024, .07, 4, .008), noyer); corps.position.y = .012; g.add(corps);
  const dossier = new THREE.Mesh(new RoundedBoxGeometry(.085, .05, .016, 4, .006), noyer); dossier.position.set(0, .03, -.022); dossier.rotation.x = -THREE.MathUtils.degToRad(inclinaison); g.add(dossier);
  const feutre = new THREE.Mesh(new THREE.BoxGeometry(.08, .0015, .066), MAT.plastique('#2a2622', .9)); feutre.position.y = .0007; g.add(feutre);
  // où poser le téléphone : bas de l'appareil dans la fente, dos contre le dossier
  const a = THREE.MathUtils.degToRad(inclinaison);
  const pose = (tel, h = .1496, e = .00825) => { tel.rotation.set(-a, 0, 0); tel.position.set(0, .019 + Math.cos(a) * h / 2, -.0115 - Math.sin(a) * h / 2 + e / 2); };
  return { groupe: ombres(g), pose };
}

// tasse en céramique avec café et un léger reflet de crème
export function creerTasse({ couleur = '#efe9df' } = {}) {
  const g = new THREE.Group(); g.name = 'tasse';
  const prof = []; for (let i = 0; i <= 20; i++) { const t = i / 20; prof.push(new THREE.Vector2(.036 + .006 * t + (t < .08 ? -.006 * (1 - t / .08) : 0), t * .085)); }
  for (let i = 20; i >= 0; i--) { const t = i / 20; prof.push(new THREE.Vector2(.0325 + .006 * t, .004 + t * .079)); }
  const corps = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), MAT.ceramique(couleur)); g.add(corps);
  const anse = new THREE.Mesh(new THREE.TorusGeometry(.019, .0055, 16, 40, Math.PI * 1.25), MAT.ceramique(couleur)); anse.position.set(.041, .045, 0); anse.rotation.z = -Math.PI * .62; g.add(anse);
  const cafe = new THREE.Mesh(new THREE.CircleGeometry(.0375, 48), new THREE.MeshPhysicalMaterial({ color: '#3b2314', roughness: .15, clearcoat: 1 })); cafe.rotation.x = -Math.PI / 2; cafe.position.y = .072; g.add(cafe);
  const creme = new THREE.Mesh(new THREE.RingGeometry(.012, .03, 48), new THREE.MeshStandardMaterial({ color: '#b88a5a', roughness: .5, transparent: true, opacity: .55 })); creme.rotation.x = -Math.PI / 2; creme.position.y = .0722; g.add(creme);
  return { groupe: ombres(g) };
}

// plante d'intérieur : pot en terre cuite mate, terreau, une trentaine de feuilles cireuses en éventail
export function creerPlante({ hauteur = .38, graine = 3 } = {}) {
  const g = new THREE.Group(); g.name = 'plante';
  const prof = [new THREE.Vector2(0, 0), new THREE.Vector2(.052, 0), new THREE.Vector2(.062, .1), new THREE.Vector2(.068, .105), new THREE.Vector2(.068, .118), new THREE.Vector2(.061, .118), new THREE.Vector2(.058, .11)];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), new THREE.MeshStandardMaterial({ color: '#c98f6a', roughness: .85 })); g.add(pot);
  const terre = new THREE.Mesh(new THREE.CircleGeometry(.058, 32), new THREE.MeshStandardMaterial({ color: '#3a2a20', roughness: 1 })); terre.rotation.x = -Math.PI / 2; terre.position.y = .108; g.add(terre);
  // feuille : forme lancéolée, nervure centrale pliée, courbée vers l'extérieur
  const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.bezierCurveTo(.03, .03, .028, .1, 0, .14); fs.bezierCurveTo(-.028, .1, -.03, .03, 0, 0);
  const fg = new THREE.ShapeGeometry(fs, 12), pp = fg.attributes.position;
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i); pp.setZ(i, -Math.abs(x) * .35 + (y / .14) ** 2 * .03); }
  fg.computeVertexNormals();
  const feuilleM = new THREE.MeshPhysicalMaterial({ color: '#3f6b3a', roughness: .38, clearcoat: .5, clearcoatRoughness: .3, side: THREE.DoubleSide });
  const n = 34, feuilles = new THREE.InstancedMesh(fg, feuilleM, n), tige = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0018, .0022, 1, 6), new THREE.MeshStandardMaterial({ color: '#4d6b35', roughness: .7 }), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const az = i * 2.39996 + hasard(graine + i) * .4, lev = .25 + hasard(graine + i * 3) * .9, haut = .11 + (hauteur - .22) * (.35 + .65 * hasard(i * 7 + graine)), s = .75 + hasard(i * 5 + graine) * .5;
    const base = new THREE.Vector3(Math.cos(az) * .01, haut, Math.sin(az) * .01);
    e.set(-(Math.PI / 2 - lev) * .9, -az + Math.PI / 2, 0, 'YXZ'); q.setFromEuler(e);
    feuilles.setMatrixAt(i, m.compose(base, q, new THREE.Vector3(s, s, s)));
    feuilles.setColorAt(i, c.set('#3f6b3a').offsetHSL((hasard(i + 99) - .5) * .04, 0, (hasard(i + 77) - .5) * .12));
    tige.setMatrixAt(i, m.compose(new THREE.Vector3(base.x * .5, (haut + .105) / 2, base.z * .5), new THREE.Quaternion().setFromEuler(new THREE.Euler((hasard(i) - .5) * .25, 0, (hasard(i + 1) - .5) * .25)), new THREE.Vector3(1, haut - .105, 1)));
  }
  g.add(feuilles, tige);
  return { groupe: ombres(g) };
}

// carnet à couverture rigide (élastique, tranche crème) et stylo en laiton
export function creerCarnet({ couleur = '#2f3a4a' } = {}) {
  const g = new THREE.Group(); g.name = 'carnet';
  const couv = new THREE.MeshStandardMaterial({ color: couleur, roughness: .75 });
  const bas = new THREE.Mesh(new RoundedBoxGeometry(.13, .0028, .21, 2, .0012), couv); bas.position.y = .0014; g.add(bas);
  const pages = new THREE.Mesh(new THREE.BoxGeometry(.124, .011, .204), new THREE.MeshStandardMaterial({ color: '#efe7d6', roughness: .9 })); pages.position.set(.002, .0083, 0); g.add(pages);
  const haut = bas.clone(); haut.position.y = .0153; g.add(haut);
  const elastique = new THREE.Mesh(new THREE.BoxGeometry(.004, .0175, .2125), MAT.plastique('#151515', .6)); elastique.position.set(.048, .0083, 0); g.add(elastique);
  const stylo = new THREE.Group(); const laiton = new THREE.MeshPhysicalMaterial({ color: '#c8a45a', metalness: 1, roughness: .25 });
  const fut = new THREE.Mesh(new THREE.CylinderGeometry(.0048, .0048, .118, 24), MAT.plastique('#141414', .3)); fut.rotation.z = Math.PI / 2; stylo.add(fut);
  const pointe = new THREE.Mesh(new THREE.ConeGeometry(.0048, .016, 24), laiton); pointe.rotation.z = -Math.PI / 2; pointe.position.x = .067; stylo.add(pointe);
  const bague = new THREE.Mesh(new THREE.CylinderGeometry(.0051, .0051, .006, 24), laiton); bague.rotation.z = Math.PI / 2; bague.position.x = .02; stylo.add(bague);
  stylo.position.set(-.005, .0215, .02); stylo.rotation.y = .55; g.add(stylo);
  return { groupe: ombres(g) };
}

// boîtier d'écouteurs (blanc brillant)
export function creerEcouteurs() {
  const g = new THREE.Group(); const m = MAT.ceramique('#fbfbfa');
  const b = new THREE.Mesh(new RoundedBoxGeometry(.0465, .0215, .0606, 6, .0105), m); b.position.y = .0108; g.add(b);
  const joint = new THREE.Mesh(new THREE.BoxGeometry(.0468, .0004, .0608), MAT.plastique('#d9d9d6', .5)); joint.position.y = .0155; g.add(joint);
  const led = new THREE.Mesh(new THREE.CircleGeometry(.0009, 12), new THREE.MeshBasicMaterial({ color: '#59d36b' })); led.position.set(0, .0105, .0304); g.add(led);
  return { groupe: ombres(g) };
}

// bulle d'appel : bulle arrondie verte laquée, extrudée, avec combiné blanc en relief
export function creerBulleAppel({ couleur = '#34c759' } = {}) {
  const g = new THREE.Group(); g.name = 'bulle-appel';
  const s = rrShape(.1, .08, .03); const queue = new THREE.Shape(); queue.moveTo(-.03, -.03); queue.lineTo(-.045, -.058); queue.lineTo(-.005, -.04); queue.closePath();
  const geo = new THREE.ExtrudeGeometry([s, queue], { depth: .014, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 8, curveSegments: 24 }); geo.translate(0, 0, -.007);
  g.add(new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: couleur, roughness: .18, clearcoat: 1, clearcoatRoughness: .05 })));
  // combiné : arc épais
  const c = new THREE.Shape(); c.absarc(0, 0, .026, Math.PI * .15, Math.PI * .85, false); c.absarc(0, 0, .015, Math.PI * .85, Math.PI * .15, true);
  const ecouteur = (a) => { const p = new THREE.Shape(); p.absarc(Math.cos(a) * .0205, Math.sin(a) * .0205, .0085, 0, Math.PI * 2, false); return p; };
  const gc = new THREE.ExtrudeGeometry([c, ecouteur(Math.PI * .17), ecouteur(Math.PI * .83)], { depth: .004, bevelEnabled: true, bevelThickness: .0015, bevelSize: .0012, bevelSegments: 4 });
  const comb = new THREE.Mesh(gc, new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .3, clearcoat: .6 })); comb.rotation.z = Math.PI * 1.25 + Math.PI; comb.position.set(.002, -.012, .0135); comb.scale.setScalar(.95); g.add(comb);
  return { groupe: ombres(g) };
}

// chevalet de table en carton épais : texte imprimé (canevas) sur la face avant, filet doré sur le bord
export function creerChevalet({ canevasFace, largeur = .2, hauteur = .07, renderer = null, inclinaison = .22 } = {}) {
  const g = new THREE.Group(); g.name = 'chevalet';
  const carton = new THREE.MeshStandardMaterial({ color: '#f7f4ee', roughness: .85 });
  const face = new THREE.MeshStandardMaterial({ map: texture(canevasFace, renderer), roughness: .8 });
  const mk = (mat, sens) => { const m = new THREE.Mesh(new THREE.BoxGeometry(largeur, hauteur, .0012), [carton, carton, carton, carton, mat, carton]); const dz = Math.sin(inclinaison) * hauteur / 2, hy = Math.cos(inclinaison) * hauteur / 2;
    m.position.set(0, hy, sens * dz); m.rotation.x = -sens * inclinaison; m.rotation.y = sens > 0 ? 0 : Math.PI; g.add(m); return m; };
  mk(face, 1); mk(carton, -1);
  return { groupe: ombres(g), face };
}

// support en aluminium plié d'une seule pièce (profil en A) : lèvre avant, assise, dossier incliné, pied arrière qui revient au sol.
// Une seule tôle de 3 mm aux plis arrondis, sablée, chants légèrement polis ; patins et bande de caoutchouc où le téléphone s'appuie.
// pose(tel, h, e) : le bas du téléphone sur l'assise, le dos contre le dossier (même API que creerSupport).
export function creerSupportAlu({ inclinaison = 16, couleur = '#c9cbcf', largeur = .072, ep = .003 } = {}) {
  const g = new THREE.Group(); g.name = 'support-alu'; const a = THREE.MathUtils.degToRad(inclinaison), ca = Math.cos(a), sa = Math.sin(a);
  const alu = MAT.alu(couleur, .42), caou = MAT.plastique('#1b1b1c', .85);
  // ligne moyenne du profil (z, y), assise à l'origine
  const L = .105, P = [[.015, .0095], [.016, ep / 2], [-.004, ep / 2]];
  const haut = [P[2][0] - L * sa, ep / 2 + L * ca]; P.push(haut); P.push([haut[0] - .052, ep / 2]); P.push([haut[0] - .072, ep / 2]);
  // congés : on arrondit chaque sommet intérieur
  const pts = []; const V2 = (x, y) => new THREE.Vector2(x, y);
  const R = [0, .004, .004, .006, .006, 0];
  pts.push(V2(...P[0]));
  for (let i = 1; i < P.length - 1; i++) {
    const p = V2(...P[i]), d0 = V2(...P[i - 1]).sub(p).normalize(), d1 = V2(...P[i + 1]).sub(p).normalize(), ang = Math.acos(Math.max(-1, Math.min(1, d0.dot(d1))));
    const r = R[i], t = r / Math.tan(ang / 2), A = p.clone().addScaledVector(d0, t), B = p.clone().addScaledVector(d1, t);
    for (let k = 0; k <= 10; k++) { const u = k / 10, q = A.clone().multiplyScalar((1 - u) ** 2).addScaledVector(p, 2 * u * (1 - u)).addScaledVector(B, u * u); pts.push(q); }
  }
  pts.push(V2(...P[P.length - 1]));
  // épaisseur : décalage de ±ep/2 selon la normale
  const nrm = i => { const a0 = pts[Math.max(0, i - 1)], a1 = pts[Math.min(pts.length - 1, i + 1)], d = a1.clone().sub(a0).normalize(); return V2(-d.y, d.x); };
  const ext = pts.map((p, i) => p.clone().addScaledVector(nrm(i), ep / 2)), int = pts.map((p, i) => p.clone().addScaledVector(nrm(i), -ep / 2));
  const forme = new THREE.Shape([...ext, ...int.reverse()]);
  const b = .0006, geo = new THREE.ExtrudeGeometry(forme, { depth: largeur - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * .8, bevelSegments: 3, curveSegments: 8 });
  // repère de la forme (x = z du monde, y = y, profondeur = -x du monde)
  geo.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0))); geo.translate(largeur / 2 - b, 0, 0); geo.computeVertexNormals();
  const tole = new THREE.Mesh(geo, alu); g.add(tole);
  // caoutchouc : bande sur l'assise, bande sur le dossier, patins sous l'assise et sous le pied
  const bande = (lz, ly, x, y, z, rx) => { const m = new THREE.Mesh(new RoundedBoxGeometry(largeur * .86, ly, lz, 2, Math.min(ly, lz) * .45), caou); m.position.set(x, y, z); m.rotation.x = rx; g.add(m); return m; };
  bande(.013, .0012, 0, ep + .0006, .006, 0);
  const mi = .062, dn = ep / 2 + .0006; bande(.0012, .05, 0, ep / 2 + mi * ca + dn * sa, -.004 - mi * sa + dn * ca, -a);
  for (const z of [.006, haut[0] - .062]) bande(.012, .001, 0, -.0005, z, 0);
  // appui du téléphone : face avant du dossier (ligne moyenne + ep/2 + caoutchouc), assise au-dessus de la bande
  const yAssise = ep + .0012, dd = ep / 2 + .0012, zDos = -.004 + (dd - (yAssise - ep / 2) * sa) / ca;
  const pose = (tel, h = .1496, e = .00825) => { tel.rotation.set(-a, 0, 0);
    // coin arrière bas du téléphone posé en (zDos, yAssise) ; centre = coin + R·(0, h/2, e/2)
    tel.position.set(0, yAssise + (h / 2) * ca + (e / 2) * sa, zDos - (h / 2) * sa + (e / 2) * ca); };
  return { groupe: ombres(g), pose };
}
