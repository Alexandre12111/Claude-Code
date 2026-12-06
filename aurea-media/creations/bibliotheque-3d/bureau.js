// Objets de bureau détaillés (mètres réels, posés sur y = 0) : boîtier d'écouteurs (ouvrable), écouteur seul, tasse et soucoupe,
// carnet à spirale, stylo, souris, clavier sans fil, tablette (écran canevas, même API que le téléphone).
//
//   const e = creerBoitierEcouteurs(); e.ouvrir(deg)        // 0 fermé … 105 ouvert
//   const tab = creerTablette({ ecran: canevas }); tab.majEcran(); tab.pointEcran(u, v)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bloc, plaque, MAT, texture, canevas, hasard, voileBrillant } from './commun.js';
import { creerTasse } from './accessoires.js';
import { POLICE } from './interface3d.js';

const ombres = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const blanc = () => new THREE.MeshPhysicalMaterial({ color: '#fbfbf9', roughness: .16, clearcoat: 1, clearcoatRoughness: .06 });
// boîte arrondie dont on écrase la partie au-dessus (ou au-dessous) d'un plan : coupe nette d'un volume arrondi
function boiteCoupee(w, h, d, r, coupe, garder = 'bas') {
  const g = new RoundedBoxGeometry(w, h, d, 6, r), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (garder === 'bas' && y > coupe) p.setY(i, coupe); if (garder === 'haut' && y < coupe) p.setY(i, coupe); }
  g.computeVertexNormals(); return g;
}

// ─── Écouteurs ────────────────────────────────────────────────────────────────────────────────────────────────
// écouteur seul : coque ronde, tige, grille noire, embout en silicone
export function creerEcouteur() {
  const g = new THREE.Group(); g.name = 'ecouteur'; const m = blanc();
  const tete = new THREE.Mesh(new THREE.SphereGeometry(.0082, 32, 24), m); tete.scale.set(1, 1.05, .9); g.add(tete);
  const tige = new THREE.Mesh(new THREE.CapsuleGeometry(.0033, .026, 8, 24), m); tige.position.set(0, -.016, -.002); tige.rotation.x = .12; g.add(tige);
  const bout = new THREE.Mesh(new THREE.CylinderGeometry(.0028, .0028, .0006, 24), MAT.alu('#c7c9cc', .3)); bout.position.set(0, -.0318, -.004); bout.rotation.x = .12; g.add(bout);
  const grille = new THREE.Mesh(new THREE.CircleGeometry(.0024, 24), new THREE.MeshStandardMaterial({ color: '#202124', roughness: .9 })); grille.position.set(.0055, .002, .0045); grille.lookAt(.02, .008, .016); g.add(grille);
  const embout = new THREE.Mesh(new THREE.SphereGeometry(.0052, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#f2f2ef', roughness: .6, sheen: .5 })); embout.position.set(-.0065, .0015, .0035); embout.scale.set(.7, 1, 1); g.add(embout);
  return { groupe: ombres(g) };
}
// boîtier debout : base et couvercle à charnière arrière, deux écouteurs dans leurs logements, voyant, bouton au dos
export function creerBoitierEcouteurs({ ouverture = 0 } = {}) {
  const g = new THREE.Group(); g.name = 'boitier-ecouteurs'; const m = blanc();
  const W = .0465, H = .0545, D = .0215, R = .0104, coupe = .0105;   // coupe : hauteur du joint par rapport au centre
  const base = new THREE.Mesh(boiteCoupee(W, H, D, R, coupe, 'bas'), m); base.position.y = H / 2; g.add(base);
  const dessus = new THREE.Mesh(plaque(W - .0026, D - .0026, R - .0013), new THREE.MeshStandardMaterial({ color: '#f1f1ee', roughness: .5 })); dessus.rotation.x = -Math.PI / 2; dessus.position.y = H / 2 + coupe + .00005; g.add(dessus);
  for (const s of [-1, 1]) { const puits = new THREE.Mesh(new THREE.CircleGeometry(.0068, 32), new THREE.MeshStandardMaterial({ color: '#d9d9d5', roughness: .7 })); puits.rotation.x = -Math.PI / 2; puits.position.set(s * .0115, H / 2 + coupe + .00012, 0); g.add(puits);
    const e = creerEcouteur(); e.groupe.scale.setScalar(.95); e.groupe.position.set(s * .0115, H / 2 + coupe + .0035, .0005); e.groupe.rotation.set(-.1, s > 0 ? Math.PI : 0, -s * .12); g.add(e.groupe); }
  const led = new THREE.Mesh(new THREE.CircleGeometry(.0009, 16), new THREE.MeshBasicMaterial({ color: '#59d36b' })); led.position.set(0, H * .52, D / 2 + .00005); g.add(led);
  const bouton = new THREE.Mesh(new THREE.CircleGeometry(.0021, 24), new THREE.MeshStandardMaterial({ color: '#e6e6e2', roughness: .35, metalness: .2 })); bouton.position.set(0, H * .28, -D / 2 - .00005); bouton.rotation.y = Math.PI; g.add(bouton);
  const port = new THREE.Mesh(new THREE.CapsuleGeometry(.0011, .0062, 4, 12), new THREE.MeshBasicMaterial({ color: '#0d0d0d' })); port.rotation.z = Math.PI / 2; port.position.y = .00005; port.scale.z = .5; g.add(port);
  // couvercle : pivote autour de la charnière arrière
  const pivot = new THREE.Group(); pivot.position.set(0, H / 2 + coupe, -D / 2 + .0015); g.add(pivot);
  const couv = new THREE.Mesh(boiteCoupee(W, H, D, R, coupe + .0003, 'haut'), m); couv.position.set(0, -coupe, D / 2 - .0015); pivot.add(couv);
  const aimant = new THREE.Mesh(plaque(W - .0026, D - .0026, R - .0013), new THREE.MeshStandardMaterial({ color: '#efefec', roughness: .5 })); aimant.rotation.x = Math.PI / 2; aimant.position.set(0, .0002, D / 2 - .0015); pivot.add(aimant);
  const charniere = new THREE.Mesh(new THREE.CylinderGeometry(.0009, .0009, .012, 16), MAT.alu('#cfd1d4', .25)); charniere.rotation.z = Math.PI / 2; charniere.position.z = -.0004; pivot.add(charniere);
  const ouvrir = deg => { pivot.rotation.x = -THREE.MathUtils.degToRad(deg); };
  ouvrir(ouverture);
  return { groupe: ombres(g), ouvrir };
}

// ─── Tasse et soucoupe ───────────────────────────────────────────────────────────────────────────────────────
export function creerTasseSoucoupe({ couleur = '#efe9df', filet = '#c9a24e' } = {}) {
  const g = new THREE.Group(); g.name = 'tasse-soucoupe'; const mat = MAT.ceramique(couleur);
  const prof = [[0, 0], [.045, 0], [.047, .002], [.05, .006], [.068, .011], [.074, .015], [.0745, .0165], [.072, .0168], [.064, .0125], [.04, .0085], [.03, .008], [0, .0082]].map(([r, y]) => new THREE.Vector2(r, y));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 96), mat));
  const liseré = new THREE.Mesh(new THREE.TorusGeometry(.0742, .0006, 8, 128), new THREE.MeshPhysicalMaterial({ color: filet, metalness: 1, roughness: .25 })); liseré.rotation.x = Math.PI / 2; liseré.position.y = .0166; g.add(liseré);
  const tasse = creerTasse({ couleur }); tasse.groupe.position.y = .0083; tasse.groupe.rotation.y = -.6; g.add(tasse.groupe);
  // petite cuillère en inox
  const cu = new THREE.Group(), inox = new THREE.MeshPhysicalMaterial({ color: '#dfe2e6', metalness: 1, roughness: .2 });
  const manche = new THREE.Mesh(new THREE.CapsuleGeometry(.0018, .075, 4, 12), inox); manche.rotation.z = Math.PI / 2; manche.scale.set(1, 1, .45); cu.add(manche);
  const cuil = new THREE.Mesh(new THREE.SphereGeometry(.0085, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), inox); cuil.scale.set(1.45, .45, 1); cuil.position.x = .048; cuil.rotation.x = Math.PI; cu.add(cuil);
  cu.position.set(.004, .0148, .046); cu.rotation.set(0, -.35, .03); g.add(cu);
  return { groupe: ombres(g) };
}

// ─── Carnet à spirale et stylo ───────────────────────────────────────────────────────────────────────────────
export function creerStylo({ couleur = '#14161a', metal = '#c9a24e' } = {}) {
  const g = new THREE.Group(); g.name = 'stylo'; const laq = new THREE.MeshPhysicalMaterial({ color: couleur, roughness: .2, clearcoat: 1 }), met = new THREE.MeshPhysicalMaterial({ color: metal, metalness: 1, roughness: .22 });
  const prof = [[0, 0], [.0011, .0003], [.0028, .012], [.0046, .018], [.0049, .02], [.0049, .072], [.0052, .074], [.0052, .136], [.0045, .14], [0, .1405]];
  const fut = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 48), laq); g.add(fut);
  const pointe = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.0011, .0003], [.0028, .012], [.0029, .0135], [0, .0135]].map(([r, y]) => new THREE.Vector2(r, y)), 32), met); pointe.position.y = -.0002; g.add(pointe);
  const bague = new THREE.Mesh(new THREE.CylinderGeometry(.0054, .0054, .003, 40), met); bague.position.y = .073; g.add(bague);
  const agrafe = new THREE.Mesh(new RoundedBoxGeometry(.0028, .046, .0012, 2, .0005), met); agrafe.position.set(0, .112, .0062); g.add(agrafe);
  const boule = new THREE.Mesh(new THREE.SphereGeometry(.0016, 16, 12), met); boule.position.set(0, .09, .0062); g.add(boule);
  const poussoir = new THREE.Mesh(new THREE.CylinderGeometry(.0028, .003, .006, 24), met); poussoir.position.y = .1435; g.add(poussoir);
  const r = new THREE.Group(); g.rotation.z = -Math.PI / 2; g.position.set(-.07, .0052, 0); r.add(g);
  return { groupe: ombres(r) };
}
export function creerCarnetSpirale({ couleur = '#2f4858', largeur = .148, hauteur = .21, renderer = null } = {}) {
  const g = new THREE.Group(); g.name = 'carnet-spirale';
  const [c, x] = canevas(740, 1050); x.fillStyle = couleur; x.fillRect(0, 0, 740, 1050);
  for (let i = 0; i < 40000; i++) { x.fillStyle = hasard(i) < .5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.04)'; x.fillRect(hasard(i * 2.1) * 740, hasard(i * 3.3) * 1050, 2, 2); }
  x.fillStyle = '#f7f4ee'; x.beginPath(); x.roundRect(90, 640, 560, 150, 10); x.fill(); x.fillStyle = '#1d1b16'; x.font = `800 54px ${POLICE}`; x.fillText('CHANTIERS', 120, 715); x.fillStyle = '#c9a24e'; x.font = `700 30px ${POLICE}`; x.fillText('2026 · NOTES & DEVIS', 120, 762);
  const couv = new THREE.MeshStandardMaterial({ map: texture(c, renderer), roughness: .78 }), carton = new THREE.MeshStandardMaterial({ color: '#8a7a64', roughness: .9 });
  const dos = new THREE.Mesh(new RoundedBoxGeometry(largeur, .0016, hauteur, 2, .0006), carton); dos.position.y = .0008; g.add(dos);
  const pages = new THREE.Mesh(new RoundedBoxGeometry(largeur - .004, .009, hauteur - .003, 2, .0006), new THREE.MeshStandardMaterial({ color: '#f1ebdc', roughness: .95 })); pages.position.set(.001, .0062, .0005); g.add(pages);
  const dessus = new THREE.Mesh(new THREE.BoxGeometry(largeur, .0012, hauteur), [carton, carton, couv, carton, carton, carton]); dessus.position.y = .0113; g.add(dessus);
  // spirale : anneaux en fil d'acier le long du bord gauche, trous dans la couverture
  const fil = new THREE.MeshPhysicalMaterial({ color: '#d4d6da', metalness: 1, roughness: .25 }), n = Math.floor(hauteur / .0085);
  const anneau = new THREE.TorusGeometry(.0068, .0006, 8, 24, Math.PI * 1.55), trou = new THREE.CircleGeometry(.0013, 12), noir = new THREE.MeshBasicMaterial({ color: '#141414' });
  const im = new THREE.InstancedMesh(anneau, fil, n), it = new THREE.InstancedMesh(trou, noir, n), M = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const z = -hauteur / 2 + .006 + i * (hauteur - .012) / (n - 1);
    q.setFromEuler(new THREE.Euler(0, Math.PI / 2, -Math.PI * .27)); im.setMatrixAt(i, M.compose(new THREE.Vector3(-largeur / 2 + .0035, .0062, z), q, new THREE.Vector3(1, 1, 1)));
    q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); it.setMatrixAt(i, M.compose(new THREE.Vector3(-largeur / 2 + .0068, .01195, z), q, new THREE.Vector3(1, 1, 1))); }
  g.add(im, it);
  const stylo = creerStylo(); stylo.groupe.position.set(.02, .0125, .02); stylo.groupe.rotation.y = .5; g.add(stylo.groupe);
  ombres(g); it.castShadow = false; return { groupe: g };
}

// ─── Souris ──────────────────────────────────────────────────────────────────────────────────────────────────
export function creerSouris({ couleur = '#f4f3f0' } = {}) {
  const g = new THREE.Group(); g.name = 'souris'; const L = .112, Wd = .062, Ht = .036;
  const geo = new THREE.SphereGeometry(.5, 64, 40), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); y = Math.max(y, -.08); const avant = z > 0 ? 1 - .18 * z : 1;   // plus étroite à l'avant
    p.setXYZ(i, x * Wd * avant, (y + .08) * Ht / .58 * (1 - .25 * Math.max(0, z) ** 2), z * L); }
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: couleur, roughness: .3, clearcoat: .8, clearcoatRoughness: .2 })));
  const haut = z => { const zu = z / L, yu = Math.sqrt(Math.max(0, .25 - zu * zu)); return (yu + .08) * Ht / .58 * (1 - .25 * Math.max(0, zu) ** 2); };
  const ligne = []; for (let i = 0; i <= 20; i++) { const z = .004 + i * .05 / 20; ligne.push(new THREE.Vector3(0, haut(z) + .0001, z)); }
  const sillon = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ligne), 40, .00045, 6), new THREE.MeshBasicMaterial({ color: '#a9a7a2' })); g.add(sillon);
  const roulette = new THREE.Mesh(new THREE.CylinderGeometry(.0052, .0052, .0058, 32), new THREE.MeshStandardMaterial({ color: '#3a3b3e', roughness: .7 })); roulette.rotation.z = Math.PI / 2; roulette.position.set(0, haut(.028) - .0028, .028); g.add(roulette);
  const pied = new THREE.Mesh(new THREE.CylinderGeometry(Wd * .45, Wd * .45, .0016, 48), MAT.plastique('#2a2b2e', .8)); pied.scale.z = 1.7; pied.position.y = .0008; g.add(pied);
  return { groupe: ombres(g) };
}

// ─── Clavier sans fil ────────────────────────────────────────────────────────────────────────────────────────
// châssis en aluminium en pente, 5 rangées de touches arrondies (instanciées), légendes sur une seule texture
export function creerClavier({ couleur = '#c9cbcf', touches = '#f6f6f4', encre = '#2a2b2e', renderer = null } = {}) {
  const g = new THREE.Group(); g.name = 'clavier'; const Lc = .279, Pc = .115;
  const ch = new RoundedBoxGeometry(Lc, .006, Pc, 3, .0028), p = ch.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); if (y > 0) p.setY(i, y + (-z / Pc + .5) * .0045); }   // pente vers l'arrière
  ch.computeVertexNormals(); const chassis = new THREE.Mesh(ch, MAT.aluBrosse(couleur)); chassis.position.y = .004; g.add(chassis);
  const rangs = [
    ['Échap', 'A', 'Z', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '^', '⌫'], ['⇥', 'Q', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'ù', '⏎'],
    ['⇧', '<', 'W', 'X', 'C', 'V', 'B', 'N', ',', ';', ':', '⇧'], ['fn', '⌃', '⌥', '⌘', ' ', '⌘', '⌥', '◂', '▸']];
  const lrg = { 'Échap': 1.5, '⌫': 1.5, '⇥': 1.5, '⏎': 1.5, '⇧': 2.05, ' ': 5.2, '⌘': 1.25 }, pas = .0189, tk = .0168, z0 = -Pc / 2 + .021;
  const cases = []; rangs.forEach((r, j) => { const tot = r.reduce((s, k) => s + (lrg[k] || 1), 0) * pas; let x = -tot / 2; for (const k of r) { const w = (lrg[k] || 1) * pas; cases.push([x + w / 2, z0 + j * pas * 1.05, w - (pas - tk), k]); x += w; } });
  const im = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, .18), MAT.plastique(touches, .5), cases.length), M = new THREE.Matrix4();
  const hauteurA = z => .004 + .003 + (-z / Pc + .5) * .0045;
  cases.forEach(([x, z, w], i) => im.setMatrixAt(i, M.compose(new THREE.Vector3(x, hauteurA(z) + .0014, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(.039, 0, 0)), new THREE.Vector3(w, .0034, tk)))); g.add(im);
  const S = 3000, [c, x] = canevas(Lc * S, Pc * S); x.fillStyle = encre; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const [cx, cz, w, k] of cases) { x.font = `600 ${k.length > 2 ? 15 : 22}px ${POLICE}`; x.fillText(k, (cx + Lc / 2) * S, (cz + Pc / 2) * S); }
  const leg = new THREE.Mesh(new THREE.PlaneGeometry(Lc, Pc), new THREE.MeshBasicMaterial({ map: texture(c, renderer), transparent: true, depthWrite: false })); leg.rotation.x = -Math.PI / 2 + .039; leg.position.y = hauteurA(0) + .0032; g.add(leg);
  ombres(g); leg.castShadow = false; return { groupe: g };
}

// ─── Tablette 11 pouces ──────────────────────────────────────────────────────────────────────────────────────
// coque aluminium à tranches plates, bordure noire fine, écran canevas, caméra frontale, objectif au dos. API d'écran du téléphone.
// Repère : écran vers +z, haut vers +y (mode portrait), centrée. Avec support: true, posée sur un étui-chevalet (paysage).
export function creerTablette({ ecran = null, couleur = '#c9cbcf', renderer = null, support = false } = {}) {
  const l = .1785, h = .2475, e = .0059, rayon = .012, bord = .0055;
  const tab = new THREE.Group(); tab.name = 'tablette';
  const corps = new THREE.Mesh(bloc(l, h, e, rayon, e * .2, 4, 48), MAT.aluBrosse(couleur)); tab.add(corps);
  const zAv = e / 2 + .00005;
  const vitre = new THREE.Mesh(plaque(l - .0012, h - .0012, rayon - .0006), MAT.verreNoir()); vitre.position.z = zAv; tab.add(vitre);
  const lE = l - .0012 - 2 * bord, hE = h - .0012 - 2 * bord, tex = ecran ? texture(ecran, renderer) : null;
  if (tex && support) { tex.center.set(.5, .5); tex.rotation = -Math.PI / 2; }   // paysage : le canevas est dessiné en largeur
  const affichage = new THREE.Mesh(plaque(lE, hE, rayon - bord * .7, lE, hE, 48), tex ? MAT.ecran(tex) : new THREE.MeshBasicMaterial({ color: '#000' })); affichage.position.z = zAv + .00015; tab.add(affichage);
  const voile = voileBrillant(l - .0012, h - .0012, rayon - .0006, { force: .2, renderer }); voile.position.z = zAv + .0003; tab.add(voile);
  const cam = new THREE.Mesh(new THREE.CircleGeometry(.0011, 16), new THREE.MeshPhysicalMaterial({ color: '#10131a', roughness: .1, clearcoat: 1 })); cam.position.set(-l / 2 + .0028, 0, zAv + .0001); tab.add(cam);
  const obj = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0045, .0012, 32), MAT.verreNoir()); obj.rotation.x = Math.PI / 2; obj.position.set(-l / 2 + .012, h / 2 - .012, -e / 2 - .0005); tab.add(obj);
  const groupe = new THREE.Group(); groupe.add(tab);
  if (support) {   // étui-chevalet : rabat replié en triangle derrière, tablette en paysage inclinée de 20°
    tab.rotation.z = Math.PI / 2; const a = THREE.MathUtils.degToRad(20); tab.rotation.x = -a;
    const feutre = MAT.plastique('#3b3f46', .75); tab.position.set(0, l / 2 * Math.cos(a) + .002, -l / 2 * Math.sin(a));
    const dosE = new THREE.Mesh(new RoundedBoxGeometry(h + .002, l + .002, .0018, 2, .0008), feutre); dosE.position.z = -e / 2 - .001; dosE.rotation.z = Math.PI / 2; tab.add(dosE);
    const rabat = new THREE.Mesh(new RoundedBoxGeometry(h, .0018, .07, 2, .0008), feutre); rabat.position.set(0, .0009, -l * Math.sin(a) - .03); groupe.add(rabat);
    const pli = new THREE.Mesh(new RoundedBoxGeometry(h, .0018, .062, 2, .0008), feutre); const haut = new THREE.Vector3(0, l * Math.cos(a) * .55, -l * Math.sin(a) * .55 - .004);
    pli.position.set(0, haut.y / 2, (haut.z + (-l * Math.sin(a) - .065)) / 2); pli.rotation.x = Math.atan2(haut.y, -(haut.z - (-l * Math.sin(a) - .065))); groupe.add(pli);
  }
  const V = new THREE.Vector3();
  return {
    groupe: ombres(groupe), affichage, tex, dims: { l, h, e, lE, hE },
    majEcran: () => { if (tex) tex.needsUpdate = true; },
    pointEcran: (u, v, decal = 0) => { tab.updateWorldMatrix(true, false); return V.set((u - .5) * lE, (.5 - v) * hE, zAv + .00015 + decal).applyMatrix4(tab.matrixWorld).clone(); },
    normaleEcran: () => { tab.updateWorldMatrix(true, false); return new THREE.Vector3(0, 0, 1).transformDirection(tab.matrixWorld); },
  };
}
