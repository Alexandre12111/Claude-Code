// Canapé du salon modélisé en 3D (three.js), avec Sophie assise dedans : coussins épais qui s'enfoncent sous elle,
// dossier qui se creuse dans son dos, accoudoirs, coussins déco, pieds en bois, ombres portées et ombres de contact.
// Le bas du corps de Sophie (bassin, cuisses, genoux, tibias, baskets) est modélisé dans la même scène : les cuisses
// reposent vraiment dans le creux de l'assise et la perspective les raccourcit d'elle-même. Le haut du corps (gilet,
// tête, bras) reste dessiné en 2D par persos-ref.js et vient se poser exactement sur ce bassin.
// Caméra en perspective à un point de fuite, sans bascule, calée sur le décor 2D du salon : le pied du mur tombe sur la
// plinthe (y = 1330) et les verticales restent verticales. Unités : celles du personnage (1 u = 1 px à l'échelle 1).
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

THREE.ColorManagement.enabled = false;   // les couleurs du dessin sont mélangées telles quelles, comme en peinture
const OL = '#4a2f25', TRAIT = '#1e0f0d';
const PAL = { canape: ['#a3b7b6', '#86a09f', '#6a8384', '#506465'], bois: ['#b98060', '#9c6548', '#7c4b37'],
  moutarde: ['#eab25a', '#d6973e', '#b77b2e'], orange: ['#e59a64', '#cf7e4a', '#ad6337'], plaid: ['#d99485', '#c9776a', '#a85c52'] };
const SOPHIE = { bas: ['#55638a', '#3e4a68', '#2b3348'], chaussure: ['#f5f1ea', '#ddd6c9'], semelle: '#ffffff', lacets: '#8c7f6c' };

// ---------- caméra ----------
const CAM = { f: 1500, Hc: 1000, Zc: 1700, plinthe: 1330 };
CAM.H0 = CAM.plinthe - CAM.f * CAM.Hc / CAM.Zc;
const projeter = (X, Y, Z) => ({ x: 540 + CAM.f * X / (CAM.Zc - Z), y: CAM.H0 + CAM.f * (CAM.Hc - Y) / (CAM.Zc - Z), s: CAM.f / (CAM.Zc - Z) });

// ---------- matériaux : ombrage peint en quelques paliers doux, contour par coque inversée ----------
const rampe = new THREE.DataTexture(new Uint8Array([0, 0, 0, 70, 150, 215, 255, 255]), 8, 1, THREE.RedFormat);
rampe.minFilter = rampe.magFilter = THREE.LinearFilter; rampe.needsUpdate = true;
const toon = (c, extra = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: rampe, ...extra });
const coque = (couleur, ep) => {
  const m = new THREE.MeshBasicMaterial({ color: couleur, side: THREE.BackSide });
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${ep.toFixed(2)};`); };
  return m;
};
function maille(geo, mat, ep = 3.2, couleur = OL) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true;
  if (ep > 0) { const c = new THREE.Mesh(geo, coque(couleur, ep)); c.castShadow = false; m.add(c); }
  return m;
}

// bloc moelleux : boîte arrondie maillée finement, gonflée au centre de chaque face, déformable (creux, capitons)
function bloc(w, h, d, { r = 20, gonfle = 0, n = 28, deformer = null } = {}) {
  let g = new THREE.BoxGeometry(w, h, d, n, Math.max(6, Math.round(n * h / w)), Math.max(6, Math.round(n * d / w)));
  g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
  const P = g.attributes.position, hx = w / 2, hy = h / 2, hz = d / 2, v = new THREE.Vector3(), q = new THREE.Vector3(), nn = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    q.set(THREE.MathUtils.clamp(v.x, -hx + r, hx - r), THREE.MathUtils.clamp(v.y, -hy + r, hy - r), THREE.MathUtils.clamp(v.z, -hz + r, hz - r));
    nn.subVectors(v, q); if (nn.lengthSq() < 1e-6) nn.set(0, 1, 0); nn.normalize();
    v.copy(q).addScaledVector(nn, r);
    if (gonfle) {
      const f = (a, hA, nA) => 1 - Math.pow(Math.min(1, Math.abs(a) / hA), 2) * (1 - Math.abs(nA));
      v.addScaledVector(nn, gonfle * Math.pow(f(v.x, hx, nn.x) * f(v.y, hy, nn.y) * f(v.z, hz, nn.z), 1.3));
    }
    if (deformer) deformer(v, nn);
    P.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
const gauss = (a, b, ra, rb) => Math.exp(-(a * a) / (ra * ra) - (b * b) / (rb * rb));

// capsule effilée (cuisses, tibias) orientée de A vers B
function capsule(A, B, r1, r2, mat, ep) {
  const L = A.distanceTo(B), pts = [];
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r1, Math.sin(a) * r1)); }
  for (let i = 1; i < 8; i++) { const k = i / 8; pts.push(new THREE.Vector2(r1 + (r2 - r1) * k, L * k)); }
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r2, L + Math.sin(a) * r2)); }
  pts[0].x = pts[pts.length - 1].x = 0;
  const m = maille(new THREE.LatheGeometry(pts, 40), mat, ep, TRAIT);
  m.position.copy(A); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}

// texture du coussin moutarde : zigzags tissés, comme sur le canapé dessiné
function texZigzag(fond, trait) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = fond; x.fillRect(0, 0, 256, 256); x.strokeStyle = trait; x.lineWidth = 9; x.lineJoin = 'round';
  for (let j = 0; j < 4; j++) { x.beginPath(); for (let i = 0; i <= 10; i++) x.lineTo(20 + i * 21.6, 62 + j * 44 + (i % 2 ? -14 : 0)); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
// coordonnées de texture planes (face avant) pour un bloc déjà construit
function uvFace(g, w, h) {
  const P = g.attributes.position, uv = new Float32Array(P.count * 2);
  for (let i = 0; i < P.count; i++) { uv[2 * i] = P.getX(i) / w + .5; uv[2 * i + 1] = P.getY(i) / h + .5; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}

// ---------- la pose assise (repère monde : sol y = 0, mur z = 0, x vers la droite, z vers nous) ----------
// Sophie au fond du coussin du milieu, le dos calé dans le dossier, genoux juste au-delà du bord de l'assise,
// tibias presque verticaux et baskets à plat au sol, légèrement tournées vers l'extérieur.
const POSE = {
  hancheG: new THREE.Vector3(-60, 204, 206), hancheD: new THREE.Vector3(60, 204, 206),
  genouG: new THREE.Vector3(-128, 214, 372), genouD: new THREE.Vector3(122, 211, 368),
  chevilleG: new THREE.Vector3(-112, 112, 392), chevilleD: new THREE.Vector3(108, 112, 382),
  piedG: { rot: .26 }, piedD: { rot: -.2 },
};
// le coussin d'assise épouse le bassin et les cuisses
function creuxAssise(cx, cz, ytop) {
  return (v, n) => {
    if (n.y < -.2) return;
    const wx = v.x + cx, wz = v.z + cz, k = Math.max(0, n.y) * .85 + .15;
    let d = 30 * gauss(wx, wz - 214, 125, 105);                                   // le bassin
    for (const [hx, kx] of [[POSE.hancheG.x, POSE.genouG.x], [POSE.hancheD.x, POSE.genouD.x]]) {   // les cuisses jusqu'au bord
      const u = THREE.MathUtils.clamp((wz - 206) / 172, 0, 1), xx = hx + (kx - hx) * u;
      d = Math.max(d, 22 * gauss(wx - xx, 0, 62, 1) * (wz > 150 ? 1 : gauss(wz - 150, 0, 40, 1)));
    }
    v.y -= d * k;
    if (n.z > .3 && Math.abs(wx) < 200) v.z -= d * .25 * n.z;   // le bord avant s'arrondit sous les genoux
  };
}
// le dossier se creuse dans le dos, les capitons pincent le tissu
function creuxDossier(cx, avecDos) {
  return (v, n) => {
    if (n.z < -.2) return;
    const wx = v.x + cx, k = Math.max(0, n.z) * .9 + .1;
    if (avecDos) v.z -= 34 * gauss(wx, v.y + 30, 118, 150) * k;
    for (const bx of [-.27, .27]) v.z -= 9 * gauss(v.x - bx * 276, v.y - 18, 12, 12) * k;
  };
}

function construire() {
  const scene = new THREE.Scene(), C = PAL.canape;
  const ciel = new THREE.HemisphereLight(0xffffff, 0xd9d4ce, .64 * Math.PI); scene.add(ciel);
  const cle = new THREE.DirectionalLight(0xfff4e6, .36 * Math.PI); cle.position.set(520, 2100, 1050); cle.target.position.set(0, 220, 220);
  cle.castShadow = true; cle.shadow.mapSize.set(2048, 2048); cle.shadow.radius = 6; cle.shadow.bias = -.0005; cle.shadow.normalBias = 1.5;
  Object.assign(cle.shadow.camera, { left: -760, right: 760, top: 760, bottom: -760, near: 600, far: 3600 });
  scene.add(cle, cle.target);
  const mats = { c1: toon(C[1]), c2: toon(C[2]), bois: toon(PAL.bois[1]), bouton: toon(C[3]) };

  // sol et mur : ils ne montrent que les ombres (le décor 2D est derrière)
  const ombreMat = new THREE.ShadowMaterial({ color: 0x2a1a22, opacity: .34 });
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(4000, 3000), ombreMat); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
  const mur = new THREE.Mesh(new THREE.PlaneGeometry(4000, 3000), ombreMat); mur.position.z = 0; mur.receiveShadow = true; scene.add(mur);
  // ombre de contact douce sous le canapé et sous les baskets
  const tache = (w, d, x, z, o) => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, `rgba(30,16,20,${o})`); gr.addColorStop(.55, `rgba(30,16,20,${o * .55})`); gr.addColorStop(1, 'rgba(30,16,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, .6, z); scene.add(m);
  };
  tache(1240, 520, 0, 200, .55); tache(190, 260, POSE.chevilleG.x, POSE.chevilleG.z + 40, .5); tache(190, 260, POSE.chevilleD.x, POSE.chevilleD.z + 40, .5);

  const canape = new THREE.Group(); scene.add(canape);
  const W = 1040, place = 276;
  // pieds en bois fuselés
  for (const x of [-488, 488]) for (const z of [52, 344]) {
    const p = maille(new THREE.CylinderGeometry(11, 7, 38, 16), mats.bois, 2.4); p.position.set(x, 19, z); canape.add(p);
  }
  // socle, dossier et accoudoirs
  const socle = maille(bloc(W - 40, 86, 334, { r: 18, gonfle: 2 }), mats.c2); socle.position.set(0, 80, 200); canape.add(socle);
  const dos = maille(bloc(W, 446, 70, { r: 32, gonfle: 5 }), mats.c2); dos.position.set(0, 258, 66); canape.add(dos);
  for (const s of [-1, 1]) {
    const a = maille(bloc(106, 300, 356, { r: 46, gonfle: 9 }), mats.c1); a.position.set(s * 467, 186, 206); canape.add(a);
  }
  // coussins d'assise : celui du milieu se creuse sous Sophie
  [-1, 0, 1].forEach(i => {
    const cx = i * (place + 2), cz = 246;
    const g = bloc(place, 80, 252, { r: 26, gonfle: 8, n: 40, deformer: i === 0 ? creuxAssise(cx, cz) : null });
    const m = maille(g, mats.c1); m.position.set(cx, 158, cz); m.rotation.y = i * .006; canape.add(m);
  });
  // coussins de dossier, inclinés vers l'arrière, capitonnés ; celui du milieu se creuse dans son dos
  [-1, 0, 1].forEach(i => {
    const cx = i * (place + 2), pivot = new THREE.Group();
    pivot.position.set(cx, 196, 178); pivot.rotation.x = -.19 + i * .015; canape.add(pivot);
    const m = maille(bloc(place, 300, 84, { r: 38, gonfle: 15, n: 36, deformer: creuxDossier(cx, i === 0) }), mats.c1);
    m.position.set(0, 150, -42); pivot.add(m);
    for (const bx of [-.27, .27]) { const b = maille(new THREE.SphereGeometry(6.5, 12, 8), mats.bouton, 1.6); b.position.set(bx * place, 168, -1); pivot.add(b); }
  });
  // coussins déco : moutarde à zigzags contre l'accoudoir gauche, orange uni à droite
  const zig = texZigzag(PAL.moutarde[1], PAL.moutarde[0]);
  const coussinDeco = (x, rot, mat) => {
    const g = uvFace(bloc(158, 150, 50, { r: 24, gonfle: 20, n: 26 }), 158, 150);
    const m = maille(g, mat); m.position.set(x, 282, 182); m.rotation.set(rot[0], rot[1], rot[2]); canape.add(m);
  };
  coussinDeco(-336, [-.32, .34, -.2], toon(0xffffff, { map: zig }));
  coussinDeco(338, [-.3, -.36, .16], toon(PAL.orange[1]));
  // plaid rose plié sur l'accoudoir gauche
  const plaid = maille(bloc(118, 26, 250, { r: 12, gonfle: 3 }), toon(PAL.plaid[1])); plaid.position.set(-467, 344, 226); plaid.rotation.z = .04; canape.add(plaid);
  const pan = maille(bloc(18, 190, 230, { r: 8, gonfle: 2 }), toon(PAL.plaid[1])); pan.position.set(-525, 250, 226); pan.rotation.z = -.04; canape.add(pan);

  // ---------- Sophie : bassin, jambes et baskets ----------
  const B = SOPHIE.bas, jean = toon(B[1]), revers = toon(B[0]);
  const sophie = new THREE.Group(); scene.add(sophie);
  const bassin = maille(bloc(222, 124, 196, { r: 52, gonfle: 6 }), jean, 5, TRAIT); bassin.position.set(0, 214, 196); sophie.add(bassin);
  for (const c of ['G', 'D']) {
    const H = POSE['hanche' + c], K = POSE['genou' + c], A = POSE['cheville' + c], s = c === 'G' ? -1 : 1;
    // le genou (bout de la cuisse) déborde un peu du tibia : son contour dessine la pliure
    sophie.add(capsule(H, K, 57, 52, jean, 5.5), capsule(K, A, 45, 50, jean, 5.5));
    // revers du jean, plus clair, posé sur le haut de la basket
    const rv = maille(new THREE.CylinderGeometry(51, 53, 22, 36), revers, 4.5, TRAIT); rv.position.set(A.x, 76, A.z);
    sophie.add(rv);
    // basket : tige en toile, bout et semelle en caoutchouc blanc, lacets
    const pied = new THREE.Group(); pied.position.set(A.x, 0, A.z - 4); pied.rotation.y = POSE['pied' + c].rot; sophie.add(pied);
    const Ch = SOPHIE.chaussure;
    // basket vue d'au-dessus : semelle extrudée en forme de pied, tige bombée qui s'abaisse vers l'avant,
    // bout en caoutchouc blanc et lacets ; la cheville est au tiers arrière du pied, sous le revers du jean
    const empreinte = new THREE.Shape();
    empreinte.moveTo(0, -46); empreinte.bezierCurveTo(30, -48, 40, -20, 42, 20); empreinte.bezierCurveTo(46, 80, 50, 118, 30, 142);
    empreinte.bezierCurveTo(14, 158, -14, 158, -30, 142); empreinte.bezierCurveTo(-50, 118, -46, 80, -42, 20); empreinte.bezierCurveTo(-40, -20, -30, -48, 0, -46);
    const gs = new THREE.ExtrudeGeometry(empreinte, { depth: 12, bevelEnabled: true, bevelThickness: 5, bevelSize: 5, bevelSegments: 4, curveSegments: 24 });
    gs.rotateX(Math.PI / 2); gs.translate(0, 17, 0);
    const semelle = maille(gs, toon(SOPHIE.semelle), 4, TRAIT); pied.add(semelle);
    const gt = new THREE.SphereGeometry(1, 40, 28); {
      const P = gt.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i);
        let x = v.x * 43, y = v.y * 44, z = v.z * 92;
        if (y < 0) y *= .25;                                     // dessous plat, posé sur la semelle
        if (z > 0) y *= 1 - .45 * Math.pow(z / 92, 2);           // la tige s'abaisse vers le bout
        x *= 1 + .08 * Math.max(0, z / 92);                       // l'avant du pied est un peu plus large
        P.setXYZ(i, x, y + 18, z + 46);
      }
      gt.computeVertexNormals();
    }
    pied.add(maille(gt, toon(Ch[0]), 4.5, TRAIT));
    const gb = new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI * .62); gb.rotateX(Math.PI / 2); gb.scale(46, 24, 34);
    const bout = maille(gb, toon(SOPHIE.semelle), 4, TRAIT); bout.position.set(0, 20, 106); pied.add(bout);
    for (let l = 0; l < 3; l++) {
      const z = 62 + l * 15, y = 18 + 44 * Math.sqrt(Math.max(0, 1 - Math.pow((z - 46) / 92, 2))) * (1 - .45 * Math.pow((z - 46) / 92, 2)) + 2;
      const la = maille(new THREE.CapsuleGeometry(4, 34 - l * 4, 4, 8), toon(SOPHIE.lacets), 1.8, TRAIT); la.rotation.z = Math.PI / 2; la.position.set(0, y, z); pied.add(la);
    }
  }
  // haut du corps invisible : il projette seulement son ombre sur le dossier et l'assise
  const fantome = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const buste = new THREE.Mesh(new THREE.BoxGeometry(220, 360, 110), fantome); buste.position.set(0, 470, 150); buste.rotation.x = -.16; buste.castShadow = true; sophie.add(buste);
  const tete = new THREE.Mesh(new THREE.SphereGeometry(128, 24, 16), fantome); tete.position.set(0, 760, 150); tete.castShadow = true; sophie.add(tete);
  return { scene, cle };
}

// rendu d'une zone du cadre 1080 x 1920 du salon (avant la caméra 2D), suréchantillonné k fois
async function rendre({ x0 = 0, y0 = 760, x1 = 1080, y1 = 1840, k = 2 } = {}) {
  const { scene } = construire();
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize((x1 - x0) * k, (y1 - y0) * k, false); r.setClearColor(0x000000, 0);
  r.outputColorSpace = THREE.LinearSRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const cam = new THREE.PerspectiveCamera(); cam.position.set(0, CAM.Hc, CAM.Zc); cam.updateMatrixWorld(true);
  const n = 10, f = CAM.f;
  cam.projectionMatrix.makePerspective((x0 - 540) / f * n, (x1 - 540) / f * n, (CAM.H0 - y0) / f * n, (CAM.H0 - y1) / f * n, n, 6000);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  r.render(scene, cam);
  const url = r.domElement.toDataURL('image/png');
  r.dispose();
  // repères pour poser le haut du corps 2D : la ceinture (bas du tee shirt), les genoux, l'échelle à la hauteur du bassin
  const ceinture = projeter(0, 300, 262), g = projeter(POSE.genouG.x, POSE.genouG.y + 50, POSE.genouG.z), d = projeter(POSE.genouD.x, POSE.genouD.y + 50, POSE.genouD.z);
  return { url, x: x0, y: y0, w: x1 - x0, h: y1 - y0, ceinture, genouG: g, genouD: d, s: projeter(0, 300, 230).s };
}

window.Canape3D = { rendre, projeter, CAM, POSE };
window.dispatchEvent(new Event('canape3d-pret'));
