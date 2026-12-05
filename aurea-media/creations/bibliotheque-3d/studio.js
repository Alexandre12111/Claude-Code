// Décor « bureau en studio » (mètres réels) : plateau en chêne huilé à bord arrondi, sous-main en cuir avec couture,
// mur en enduit chaud et plinthe, et un motif de lumière de fenêtre (store à lames + feuillage) à projeter avec une SpotLight.
//
//   const st = creerStudio({ renderer });  scene.add(st.groupe)             // plateau : dessus à y = 0
//   spot.map = st.gobo                                                       // lumière de fenêtre (castShadow requis)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { plaque, MAT, texture, bois, cuir, enduit, canevas, hasard } from './commun.js';

export function creerStudio({ renderer = null, largeur = 2.2, profondeur = .85, murZ = -.62, sousMain = [.9, .42], sousMainZ = .02, mur = true } = {}) {   // mur : false quand la pièce (piece.js) fournit le mur
  const g = new THREE.Group(); g.name = 'studio';
  // plateau en chêne : 4 planches visibles, vernis satiné
  const tb = texture(bois(2048, 'chene'), renderer); tb.wrapS = tb.wrapT = THREE.RepeatWrapping; tb.repeat.set(largeur / 1.1, profondeur / .2);
  const chene = new THREE.MeshPhysicalMaterial({ map: tb, roughness: .48, clearcoat: .25, clearcoatRoughness: .35 });
  const plateau = new THREE.Mesh(new RoundedBoxGeometry(largeur, .03, profondeur, 4, .006), chene); plateau.position.set(0, -.015, murZ + profondeur / 2); plateau.receiveShadow = true; plateau.castShadow = true; g.add(plateau);
  // sous-main en cuir avec couture ton sur ton
  const [cs, cx] = canevas(1024, 512); const tc = cuir(1024, [52, 47, 44]); cx.drawImage(tc, 0, 0, 1024, 512);
  cx.strokeStyle = 'rgba(190,170,150,.55)'; cx.lineWidth = 3; cx.setLineDash([12, 9]); cx.beginPath(); cx.roundRect(22, 22, 980, 468, 26); cx.stroke();
  const sm = new THREE.Mesh(new RoundedBoxGeometry(sousMain[0], .003, sousMain[1], 3, .0013), new THREE.MeshPhysicalMaterial({ map: texture(cs, renderer), roughness: .62, sheen: .4, sheenRoughness: .6, sheenColor: '#6e625a' }));
  sm.position.set(0, .0015, sousMainZ); sm.receiveShadow = true; g.add(sm);
  // mur en enduit et plinthe
  const te = texture(enduit(1024, [228, 221, 210]), renderer); te.wrapS = te.wrapT = THREE.RepeatWrapping; te.repeat.set(3, 2);
  const opts_mur = mur; const murM = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshStandardMaterial({ map: te, roughness: .95 })); murM.position.set(0, .7, murZ - .002); murM.receiveShadow = true; if (opts_mur) g.add(murM);
  // ombre et lumière de fenêtre : motif de store à lames avec quelques feuilles, bords adoucis
  const [c, x] = canevas(1024, 1024);
  x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024);
  x.save(); x.filter = 'blur(10px)';
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(170, 150, 690, 720, 40); x.fill();
  x.fillStyle = '#000'; for (let i = 0; i < 13; i++) x.fillRect(150, 190 + i * 54, 730, 21);   // lames
  x.fillRect(500, 140, 18, 740);                                                               // montant
  for (let i = 0; i < 26; i++) { const ax = 120 + hasard(i) * 330, ay = 620 + hasard(i + 9) * 380, r = 40 + hasard(i + 3) * 60; x.save(); x.translate(ax, ay); x.rotate(hasard(i + 5) * 6.28); x.beginPath(); x.ellipse(0, 0, r, r * .32, 0, 0, 6.28); x.fill(); x.restore(); }
  x.restore();
  const gobo = texture(c, renderer); gobo.colorSpace = THREE.NoColorSpace;
  return { groupe: g, gobo, murZ, plateau };
}

// éclairage studio prêt à l'emploi (unités de la scène) : lumière de fenêtre chaude projetée (gobo), remplissage, contre-jour froid
export function eclairageStudio(scene, { gobo, echelle = 1, cible = new THREE.Vector3() } = {}) {
  const amb = new THREE.HemisphereLight('#fff1dc', '#4a3a2c', .55); scene.add(amb);
  const fenetre = new THREE.SpotLight('#ffd9a8', 0, 0, .42, .35, 0);
  fenetre.position.set(-2.6 * echelle, 1.9 * echelle, 1.4 * echelle); fenetre.target.position.copy(cible); fenetre.map = gobo;
  fenetre.castShadow = true; fenetre.shadow.mapSize.set(2048, 2048); fenetre.shadow.bias = -.00005; fenetre.shadow.normalBias = .002 * echelle; fenetre.shadow.camera.near = .5 * echelle; fenetre.shadow.camera.far = 8 * echelle;
  scene.add(fenetre, fenetre.target);
  const contre = new THREE.DirectionalLight('#cfe0ff', .9); contre.position.set(1.8 * echelle, 1.4 * echelle, -2.4 * echelle); scene.add(contre);
  return { amb, fenetre, contre };
}
