// Mains du gros plan du téléphone, modélisées en 3D (three.js) puis rendues au style des personnages :
// peau en aplats ombrés doucement, contour brun très foncé épais, ongles, plis des articulations.
//  - mainTenant(TEL) : la main gauche qui tient l'appareil. La paume est derrière le téléphone, le pouce longe le bord
//    gauche et se pose sur l'écran, l'index, le majeur et l'annulaire passent derrière et réapparaissent sur la tranche
//    droite (on voit leurs ongles), l'auriculaire soutient le bas de l'appareil. Un téléphone invisible occulte tout ce
//    qui passe derrière lui : on n'en voit que ce qu'on verrait vraiment. Rendu une fois, dans le repère du gros plan.
//  - mainIndex() : la main droite vue de dos, index tendu, les autres doigts repliés en poing lâche, pouce sur le côté.
//    Le bout de l'index est l'origine du repère ; l'image est déplacée et tournée à chaque image par scenes3.js.
// Repère : x vers la droite et y vers le bas comme le SVG, z vers nous (V convertit en coordonnées three.js).
import * as THREE from 'three';

THREE.ColorManagement.enabled = false;
const TRAIT = '#1e0f0d', PEAU = ['#efc39a', '#e2ad82', '#cf9870', '#b9805c'], ONGLE = '#eec2a3';
const V = (x, y, z = 0) => new THREE.Vector3(x, -y, z);

const rampe = new THREE.DataTexture(new Uint8Array([0, 0, 40, 120, 200, 240, 255, 255]), 8, 1, THREE.RedFormat);
rampe.minFilter = rampe.magFilter = THREE.LinearFilter; rampe.needsUpdate = true;
const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: rampe });
const coques = {};
const coque = (ep, c = TRAIT) => coques[ep + c] || (coques[ep + c] = (() => {
  const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide });
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${ep.toFixed(2)};`); };
  return m;
})());
function maille(geo, mat, ep, c = TRAIT) { const m = new THREE.Mesh(geo, mat); if (ep > 0) m.add(new THREE.Mesh(geo, coque(ep, c))); return m; }

// segment de doigt (ou d'avant-bras) : capsule effilée de A vers B
function capsule(A, B, r1, r2, mat, ep) {
  const L = A.distanceTo(B), pts = [];
  for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + (i / 12) * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r1, Math.sin(a) * r1)); }
  for (let i = 1; i < 6; i++) { const k = i / 6; pts.push(new THREE.Vector2(r1 + (r2 - r1) * k, L * k)); }
  for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r2, L + Math.sin(a) * r2)); }
  pts[0].x = pts[pts.length - 1].x = 0;
  const m = maille(new THREE.LatheGeometry(pts, 36), mat, ep);
  m.position.copy(A); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}
// avant-bras prolongé par la paume, en une seule surface de révolution aplatie là où la main s'élargit
function brasPaume(A, B, mat, ep) {
  const L = A.distanceTo(B), prof = [[0, 0], [.0, 86], [.3, 84], [.66, 70], [.74, 92], [.84, 140], [.93, 132], [.985, 80], [1, 0]], pts = [];
  for (let i = 0; i <= 120; i++) {
    const u = i / 120; let j = 0; while (j < prof.length - 2 && prof[j + 1][0] < u) j++;
    const [u0, r0] = prof[j], [u1, r1] = prof[j + 1], t = u1 > u0 ? (u - u0) / (u1 - u0) : 0, k = t * t * (3 - 2 * t);
    pts.push(new THREE.Vector2(Math.max(.01, r0 + (r1 - r0) * k), u * L));
  }
  pts[0].x = pts[pts.length - 1].x = 0;
  const g = new THREE.LatheGeometry(pts, 48), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const u = P.getY(i) / L, aplat = 1 - .5 * THREE.MathUtils.smoothstep(u, .62, .8); P.setZ(i, P.getZ(i) * aplat); }
  g.computeVertexNormals();
  const m = maille(g, mat, ep); m.position.copy(A);
  // l'axe local y suit le bras ; l'axe local z (l'épaisseur aplatie) regarde vers nous
  const y = B.clone().sub(A).normalize(), z = new THREE.Vector3(0, 0, 1).sub(y.clone().multiplyScalar(y.z)).normalize(), x = new THREE.Vector3().crossVectors(y, z);
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return m;
}
// volume charnu (paume, éminence du pouce, dos de la main) : ellipsoïde orientée
function bosse(C, rx, ry, rz, rotZ, mat, ep, rotX = 0, rotY = 0) {
  const g = new THREE.SphereGeometry(1, 44, 30); g.scale(rx, ry, rz);
  const m = maille(g, mat, ep); m.position.copy(C); m.rotation.set(rotX, rotY, rotZ); return m;
}
// doigt articulé : une suite de points (phalanges) et de rayons ; renvoie le groupe et la dernière direction
function doigt(pts, rayons, mat, ep) {
  const g = new THREE.Group();
  for (let i = 0; i < pts.length - 1; i++) g.add(capsule(pts[i], pts[i + 1], rayons[i], rayons[i + 1], mat, ep));
  return g;
}
// ongle posé sur la phalange : petite coque ovale à peine plus claire que la peau, cernée d'un trait de peau foncée
function ongle(C, normale, axe, w, l, matO) {
  const g = new THREE.SphereGeometry(1, 24, 14); g.scale(w, l, 4);
  const m = maille(g, matO, 2.4, PEAU[3]);
  const z = normale.clone().normalize(), y = axe.clone().sub(z.clone().multiplyScalar(axe.dot(z))).normalize(), x = new THREE.Vector3().crossVectors(y, z);
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); m.position.copy(C).addScaledVector(z, 1); return m;
}
// pli d'articulation : petit arc foncé posé sur la peau
function pli(C, normale, axe, larg, mat) {
  const z = normale.clone().normalize(), y = axe.clone().sub(z.clone().multiplyScalar(axe.dot(z))).normalize(), x = new THREE.Vector3().crossVectors(y, z);
  const courbe = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-larg / 2, 0, -3), new THREE.Vector3(0, larg * .18, 2), new THREE.Vector3(larg / 2, 0, -3));
  const m = new THREE.Mesh(new THREE.TubeGeometry(courbe, 12, 2.6, 6), mat);
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); m.position.copy(C).addScaledVector(z, 1.5); return m;
}

function lumieres(scene, dir = [-.45, .7, .75]) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe8d6c8, .74 * Math.PI));
  const l = new THREE.DirectionalLight(0xfff6ea, .34 * Math.PI); l.position.set(dir[0] * 1000, dir[1] * 1000, dir[2] * 1000); scene.add(l);
  // reflet froid de l'écran sur le dessous des doigts
  const e = new THREE.DirectionalLight(0x9fc4ff, .08 * Math.PI); e.position.set(0, -200, 1000); scene.add(e);
}
function rendreZone(scene, x0, y0, x1, y1, k) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(Math.round((x1 - x0) * k), Math.round((y1 - y0) * k), false); r.setClearColor(0, 0); r.outputColorSpace = THREE.LinearSRGBColorSpace;
  const cam = new THREE.OrthographicCamera(x0, x1, -y0, -y1, -3000, 3000); cam.position.set(0, 0, 1000); cam.lookAt(0, 0, 0);
  r.render(scene, cam); const url = r.domElement.toDataURL('image/png'); r.dispose(); return url;
}

// ---------------- main gauche qui tient le téléphone ----------------
function mainTenant(TEL, { k = 1.5 } = {}) {
  const scene = new THREE.Scene(); lumieres(scene);
  const peau = toon(PEAU[1]), matO = toon(ONGLE), matPli = new THREE.MeshBasicMaterial({ color: PEAU[3] }), EP = 7;
  // le téléphone invisible : il écrit seulement la profondeur, pour cacher ce qui passe derrière lui
  const x0 = TEL.x - 16, y0 = TEL.y - 18, w = TEL.w + 32, h = TEL.h + 36, r = TEL.w * .17, ep = 58;
  const f = new THREE.Shape(); f.moveTo(x0 + r, -y0); f.lineTo(x0 + w - r, -y0); f.quadraticCurveTo(x0 + w, -y0, x0 + w, -y0 - r); f.lineTo(x0 + w, -y0 - h + r);
  f.quadraticCurveTo(x0 + w, -y0 - h, x0 + w - r, -y0 - h); f.lineTo(x0 + r, -y0 - h); f.quadraticCurveTo(x0, -y0 - h, x0, -y0 - h + r); f.lineTo(x0, -y0 - r); f.quadraticCurveTo(x0, -y0, x0 + r, -y0);
  const tel = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: ep, bevelEnabled: false, curveSegments: 16 }), new THREE.MeshBasicMaterial({ colorWrite: false }));
  tel.position.z = -ep; tel.renderOrder = -1; scene.add(tel);
  const xd = x0 + w, xg = x0, yb = y0 + h;   // bords droit, gauche, bas

  // avant-bras et poignet, qui arrivent d'en bas à gauche
  // avant-bras, poignet et paume d'un seul tenant (pas de couture au poignet) : le volume s'affine au poignet puis
  // s'élargit et s'aplatit en paume, derrière l'appareil ; on voit le talon de la main sous le téléphone
  scene.add(brasPaume(V(-170, 2160, -96), V(590, 1150, -124), peau, EP));
  scene.add(bosse(V(266, 1258, -56), 84, 116, 60, -.42, peau, EP));
  scene.add(pli(V(330, 1330, -10), new THREE.Vector3(.2, -.4, 1), V(-.6, -1, 0), 70, matPli));
  // pouce : deux phalanges le long du bord gauche, le bout posé sur le bord de l'écran
  const P1 = V(252, 1205, -30), P2 = V(268, 1048, 8), P3 = V(296, 925, 32);
  scene.add(doigt([P1, P2, P3], [52, 47, 42], peau, EP));
  scene.add(ongle(V(299, 934, 70), new THREE.Vector3(.05, 0, 1), P3.clone().sub(P2), 19, 25, matO));
  scene.add(pli(V(272, 1032, 58), new THREE.Vector3(0, 0, 1), P3.clone().sub(P2), 46, matPli));
  scene.add(pli(V(262, 1100, 52), new THREE.Vector3(0, 0, 1), P3.clone().sub(P2), 40, matPli));
  // index, majeur, annulaire : la phalange qui passe derrière, celle qui contourne la tranche, le bout posé devant
  [[742, 47], [838, 48], [934, 45]].forEach(([y, rr], i) => {
    const A = V(560, y + 70 - i * 6, -125), B = V(xd - 8, y + 18, -112), C = V(xd + 44, y + 4, -36), D = V(xd - 22, y - 6, 26);
    scene.add(doigt([A, B, C, D], [rr + 6, rr + 2, rr - 2, rr - 5], peau, EP));
    scene.add(ongle(V(xd - 4, y - 6, 26 + rr - 10), new THREE.Vector3(.55, -.05, .85), D.clone().sub(C), rr * .36, rr * .46, matO));
    scene.add(pli(V(xd + 38, y + 4, 10), new THREE.Vector3(1, 0, .4), C.clone().sub(B), rr * 1.1, matPli));
  });
  // auriculaire replié sous le bas de l'appareil, qui le soutient
  scene.add(doigt([V(600, yb + 50, -120), V(735, yb + 46, -96), V(800, yb + 22, -40), V(772, yb - 4, 12)], [44, 41, 38, 35], peau, EP));
  scene.add(ongle(V(776, yb + 2, 40), new THREE.Vector3(.5, -.4, .8), V(-1, 0, 0), 12, 16, matO));
  const zone = { x: 0, y: 560, w: 1080, h: 1400 };
  return Object.assign(zone, { url: rendreZone(scene, zone.x, zone.y, zone.x + zone.w, zone.y + zone.h, k) });
}

// ---------------- main droite, index tendu (bout de l'index en 0,0) ----------------
function mainIndex({ k = 1.5 } = {}) {
  const scene = new THREE.Scene(); lumieres(scene, [-.35, .75, .8]);
  const peau = toon(PEAU[1]), matO = toon(ONGLE), matPli = new THREE.MeshBasicMaterial({ color: PEAU[3] }), EP = 7;
  // index : trois phalanges presque droites, très légèrement fléchies vers l'écran
  const I0 = V(0, 300, 6), I1 = V(-2, 186, 20), I2 = V(-2, 96, 22), I3 = V(0, 34, 14);
  scene.add(doigt([I0, I1, I2, I3], [43, 40, 37, 34], peau, EP));
  scene.add(ongle(V(0, 56, 44), new THREE.Vector3(0, .15, 1), I3.clone().sub(I2), 17, 24, matO));
  scene.add(pli(V(-2, 186, 58), new THREE.Vector3(0, 0, 1), I0.clone().sub(I1), 44, matPli), pli(V(-2, 172, 58), new THREE.Vector3(0, 0, 1), I0.clone().sub(I1), 34, matPli));
  scene.add(pli(V(-2, 98, 58), new THREE.Vector3(0, 0, 1), I0.clone().sub(I1), 36, matPli));
  // dos de la main, légèrement bombé, qui s'élargit vers les doigts repliés
  scene.add(bosse(V(78, 398, -20), 128, 132, 58, -.08, peau, EP));
  // majeur, annulaire, auriculaire repliés : on voit leurs premières phalanges en rangée de jointures arrondies
  [[64, 290, 41], [122, 302, 39], [174, 322, 35]].forEach(([x, y, rr]) => {
    const A = V(x, y + 40, 0), B = V(x + 2, y - 26, 38), C = V(x + 2, y + 34, 86), D = V(x, y + 86, 58);
    scene.add(doigt([A, B, C, D], [rr + 2, rr, rr - 3, rr - 6], peau, EP));
    scene.add(pli(V(x + 2, y - 24, 38 + rr), new THREE.Vector3(0, .4, 1), V(0, -1, 0), rr * .9, matPli));
  });
  // pouce, couché le long du majeur replié, sur le côté gauche
  // (sa pointe repose sur le majeur replié, l'ongle tourné vers l'index : on ne le voit que de profil)
  const T0 = V(-30, 478, 4), T1 = V(-62, 392, 40), T2 = V(-30, 340, 62);
  scene.add(doigt([T0, T1, T2], [48, 42, 37], peau, EP));
  scene.add(ongle(V(-50, 348, 84), new THREE.Vector3(-.75, .1, .65), T2.clone().sub(T1), 13, 20, matO));
  scene.add(pli(V(-60, 395, 80), new THREE.Vector3(-.3, 0, 1), T2.clone().sub(T1), 40, matPli));
  // poignet et avant-bras qui descendent hors du cadre
  scene.add(capsule(V(86, 480, -30), V(160, 1900, -60), 88, 98, peau, EP));
  const zone = { x: -190, y: -60, w: 520, h: 1980 };
  return Object.assign(zone, { url: rendreZone(scene, zone.x, zone.y, zone.x + zone.w, zone.y + zone.h, k) });
}

window.Mains3D = { mainTenant, mainIndex };
window.dispatchEvent(new Event('mains3d-pret'));
