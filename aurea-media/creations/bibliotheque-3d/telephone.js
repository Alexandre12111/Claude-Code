// Smartphone (gabarit « Pro » 6,3 pouces) : cadre en titane à tranche arrondie, verre avant noir, écran incrusté,
// Dynamic Island, dos en verre dépoli avec bloc photo (3 objectifs, flash, LiDAR), boutons (action, volume, marche, commande photo).
// Repère : écran vers +z, haut du téléphone vers +y, centre de l'appareil à l'origine. Unités : mètres.
//
//   const tel = creerTelephone({ ecran: canevas, couleur: 'titane-naturel' });
//   scene.add(tel.groupe); tel.groupe.scale.setScalar(4.75);
//   tel.majEcran();                       // après avoir redessiné le canevas
//   tel.pointEcran(u, v, decal)           // point du monde sur l'écran (u, v de 0 à 1 depuis le coin haut gauche), décalé vers l'avant
//   tel.normaleEcran()                    // direction « hors de l'écran » dans le monde
import * as THREE from 'three';
import { bloc, plaque, MAT, texture, voileBrillant } from './commun.js';

export const COULEURS_TEL = {
  'titane-naturel': { cadre: '#bfb4a3', dos: '#cfc8bb' }, 'titane-noir': { cadre: '#3d3d3f', dos: '#2f3033' },
  'titane-blanc': { cadre: '#dcdad5', dos: '#ecebe7' }, 'titane-desert': { cadre: '#c8a98a', dos: '#d6c0a7' },
};
export const DIM_TEL = { l: .0715, h: .1496, e: .00825, rayon: .0118, bord: .0011 };

export function creerTelephone({ ecran = null, couleur = 'titane-naturel', renderer = null } = {}) {
  const { l, h, e, rayon, bord } = DIM_TEL, coul = COULEURS_TEL[couleur] || COULEURS_TEL['titane-naturel'];
  const groupe = new THREE.Group(); groupe.name = 'telephone';
  const metal = MAT.titane(coul.cadre); metal.roughness = .22; metal.envMapIntensity = 2.6; metal.anisotropy = .5;
  // corps : tranche en titane arrondie
  // tranches plates et arête polie, comme les smartphones haut de gamme actuels
  const corps = new THREE.Mesh(bloc(l, h, e, rayon, e * .14, 6, 56), metal); corps.castShadow = corps.receiveShadow = true; groupe.add(corps);
  // verre avant noir (toute la face) puis écran incrusté
  const zAv = e / 2 + .00005;
  const vitre = new THREE.Mesh(plaque(l - .0016, h - .0016, rayon - .0008), MAT.verreNoir()); vitre.position.z = zAv; groupe.add(vitre);
  const lE = l - .0016 - 2 * bord, hE = h - .0016 - 2 * bord;
  const tex = ecran ? texture(ecran, renderer) : null;
  const affichage = new THREE.Mesh(plaque(lE, hE, rayon - .0008 - bord, lE, hE, 48), tex ? MAT.ecran(tex) : new THREE.MeshBasicMaterial({ color: '#000' }));
  affichage.position.z = zAv + .00015; groupe.add(affichage);
  // Dynamic Island
  const ile = new THREE.Mesh(plaque(.0126, .0037, .00185), new THREE.MeshPhysicalMaterial({ color: '#010102', roughness: .15, clearcoat: 1 }));
  ile.position.set(0, h / 2 - .0008 - bord - .0062, zAv + .00022); groupe.add(ile);
  const reflet = new THREE.Mesh(plaque(l - .0016, h - .0016, rayon - .0008), MAT.reflet(.05)); reflet.position.z = zAv + .0003; reflet.renderOrder = 2; groupe.add(reflet);
  const voile = voileBrillant(l - .0016, h - .0016, rayon - .0008, { force: .22, renderer }); voile.position.z = zAv + .00034; groupe.add(voile);
  // lignes d'antenne : fines bandes sombres qui coupent le cadre en titane
  const antenne = new THREE.MeshStandardMaterial({ color: '#3a3836', roughness: .6 });
  for (const sy of [-1, 1]) { for (const sx of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(.0006, .0012, e * .8), antenne); a.position.set(sx * (l / 2 - .0001), sy * (h / 2 - .021), 0); groupe.add(a); }
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(.0012, .0006, e * .8), antenne); b2.position.set(.019, sy * (h / 2 - .0001), 0); groupe.add(b2); }
  // dos en verre dépoli
  const dos = new THREE.Mesh(plaque(l - .0016, h - .0016, rayon - .0008), MAT.verreDepoli(coul.dos)); dos.position.z = -zAv; dos.rotation.y = Math.PI; groupe.add(dos);
  // bloc photo : plateau en verre, trois objectifs (bague titane + lentille sombre), flash, LiDAR
  const plateau = new THREE.Mesh(bloc(.0335, .035, .0012, .0075, .0005), MAT.verreDepoli(coul.dos)); plateau.position.set(-l / 2 + .0035 + .0168, h / 2 - .0035 - .0175, -zAv - .0006); groupe.add(plateau);
  const obj = (x, y) => {
    const bague = new THREE.Mesh(new THREE.CylinderGeometry(.0068, .0068, .0022, 40), metal); bague.rotation.x = Math.PI / 2; bague.position.set(x, y, -zAv - .0017); groupe.add(bague);
    const lentille = new THREE.Mesh(new THREE.CircleGeometry(.0052, 40), new THREE.MeshPhysicalMaterial({ color: '#0b0d14', roughness: .05, clearcoat: 1, iridescence: .6, iridescenceIOR: 1.6 }));
    lentille.position.set(x, y, -zAv - .00285); lentille.rotation.y = Math.PI; groupe.add(lentille);
  };
  const px = plateau.position.x, py = plateau.position.y; obj(px - .0078, py + .0082); obj(px - .0078, py - .0082); obj(px + .0086, py);
  const flash = new THREE.Mesh(new THREE.CircleGeometry(.0024, 24), new THREE.MeshStandardMaterial({ color: '#f4efe0', roughness: .4 })); flash.position.set(px + .0098, py + .0118, -zAv - .00125); flash.rotation.y = Math.PI; groupe.add(flash);
  const lidar = new THREE.Mesh(new THREE.CircleGeometry(.0021, 24), MAT.verreNoir()); lidar.position.set(px + .0098, py - .0118, -zAv - .00125); lidar.rotation.y = Math.PI; groupe.add(lidar);
  // boutons
  const bouton = (cote, y, long) => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.0009, long, 4, 12), metal); b.position.set(cote * (l / 2 + .0002), y, 0); b.castShadow = true; groupe.add(b); };
  bouton(-1, h / 2 - .029, .0055); bouton(-1, h / 2 - .043, .0095); bouton(-1, h / 2 - .056, .0095); bouton(1, h / 2 - .045, .016);
  const cmd = new THREE.Mesh(bloc(.0016, .019, .0042, .0007, .0005), MAT.verreDepoli(coul.dos)); cmd.position.set(l / 2 + .0001, -h / 2 + .052, 0); groupe.add(cmd);
  // port USB-C
  const usb = new THREE.Mesh(new THREE.CapsuleGeometry(.0011, .0062, 4, 12), new THREE.MeshBasicMaterial({ color: '#0a0a0a' })); usb.rotation.z = Math.PI / 2; usb.position.set(0, -h / 2 - .00005, 0); usb.scale.z = .5; groupe.add(usb);

  groupe.traverse(o => { if (o.isMesh && o !== affichage) o.castShadow = true; });
  const V = new THREE.Vector3();
  return {
    groupe, affichage, tex, dims: { l, h, e, lE, hE },
    majEcran: () => { if (tex) tex.needsUpdate = true; },
    pointEcran: (u, v, decal = 0) => { groupe.updateWorldMatrix(true, false); return V.set((u - .5) * lE, (.5 - v) * hE, zAv + .00015 + decal).applyMatrix4(groupe.matrixWorld).clone(); },
    normaleEcran: () => { groupe.updateWorldMatrix(true, false); return new THREE.Vector3(0, 0, 1).transformDirection(groupe.matrixWorld); },
  };
}
