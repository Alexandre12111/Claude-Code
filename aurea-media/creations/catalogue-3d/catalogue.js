// Banc de prise de vue du catalogue : un modèle (?m=nom) posé dans un studio à fond courbe, cadré automatiquement.
// render(i) : angle de vue i (0 trois quarts gauche, 1 face, 2 trois quarts droit plongée, 3 arrière). render(i + .5) : même angle, instant d'animation différent.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { REGISTRE } from './registre.js';

const Q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight;
await document.fonts.load('700 20px IS');
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H); document.body.prepend(R.domElement);
R.toneMapping = THREE.NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.localClippingEnabled = true;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#e4e0da'); scene.fog = new THREE.Fog('#e4e0da', 6, 14);
scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
// fond courbe (cyclo) : sol + gorge + mur, très grand pour tout cadrer
const sol = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#e4e0da', roughness: .9 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
scene.add(new THREE.HemisphereLight('#fff7ec', '#b8ada0', .6));
const cle = new THREE.DirectionalLight('#fff1de', 2.6); cle.position.set(-2.2, 3.4, 2.6); cle.castShadow = true; cle.shadow.mapSize.set(2048, 2048); cle.shadow.radius = 6; cle.shadow.bias = -.0002; cle.shadow.normalBias = .01;
Object.assign(cle.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: .1, far: 12 }); scene.add(cle);
const contre = new THREE.DirectionalLight('#d8e6ff', 1.2); contre.position.set(2.5, 2.2, -3); scene.add(contre);
const rempl = new THREE.DirectionalLight('#ffffff', .5); rempl.position.set(3, 1, 2); scene.add(rempl);

const nom = Q.get("m") || Object.keys(REGISTRE)[0], fiche = REGISTRE[nom];
const obj = await fiche.creer(R, scene);
const g = obj.groupe; const pivot = new THREE.Group(); pivot.add(g); scene.add(pivot);
if (fiche.decor) { sol.visible = false; for (const l of [cle, contre, rempl]) l.intensity *= fiche.studio ?? 0; scene.fog = null; scene.children.filter(o => o.isHemisphereLight)[0].intensity *= fiche.studio ?? 0; if (obj.preparer) obj.preparer(scene); }
// mise à l'échelle : rayon englobant ramené à 1, posé sur le sol
g.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(g, true), sph = bb.getBoundingSphere(new THREE.Sphere()), k = 1 / sph.radius;
if (!fiche.decor) pivot.scale.setScalar(k); if (!fiche.decor) pivot.position.set(-sph.center.x * k, -bb.min.y * k + (fiche.flotte || 0), -sph.center.z * k);
const ctr = new THREE.Vector3(0, (sph.center.y - bb.min.y) * k + (fiche.flotte || 0), 0);
const cam = new THREE.PerspectiveCamera(28, W / H, .01, 100);
const VUES = fiche.cadre ? [[0, 0], [0, 0], [0, 0], [0, 0]] : fiche.vues || [[-.62, .3], [0, .1], [.75, .55], [2.75, .3]], NOMS = fiche.noms || ['trois quarts', 'face', 'plongée', 'dos'];
document.getElementById('lab').innerHTML = `${fiche.titre}<small>${(fiche.fichier || '')}</small>`;
window.render = t => {
  const i = Math.floor(t) % VUES.length, [az, el] = VUES[i], d = 1.12 / Math.sin(cam.fov * Math.PI / 360) * (fiche.recul || 1);
  if (obj.anime) obj.anime(1 + (t - Math.floor(t)) * 4 + i * .7);
  if (fiche.cadre) fiche.cadre(cam, i); else { cam.position.set(Math.sin(az) * Math.cos(el) * d, ctr.y + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); cam.lookAt(ctr); }
  if (obj.avant) obj.avant(cam, t);
  document.getElementById('lab').querySelector('small').textContent = `${fiche.fichier || ''} · ${NOMS[i] || ''}`;
  R.render(scene, cam);
};
window.render(0); window.READY = true;
