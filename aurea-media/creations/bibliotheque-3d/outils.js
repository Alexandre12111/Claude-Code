// Outils d'artisan détaillés (mètres réels, posés sur y = 0) : clé à molette, tournevis, mètre ruban, boîte à outils.
//
//   const cle = creerCleMolette({ ouverture: .02 });   cle.ouvrir(.012)
//   const metre = creerMetreRuban({ sortie: .12 });   metre.derouler(.3)
//   const boite = creerBoiteOutils();                  boite.ouvrir(deg)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bloc, rrShape, canevas, texture } from './commun.js';
import { POLICE } from './interface3d.js';

const ombres = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
export const CHROME = () => new THREE.MeshPhysicalMaterial({ color: '#e3e6ea', metalness: 1, roughness: .14, envMapIntensity: 2.2 });
export const SATINE = () => new THREE.MeshPhysicalMaterial({ color: '#c9cdd2', metalness: 1, roughness: .38, envMapIntensity: 1.8 });
const plastique = (c, r = .45, cc = .3) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: cc, clearcoatRoughness: .4 });
const gomme = c => new THREE.MeshStandardMaterial({ color: c, roughness: .85 });
// extrusion d'une forme 2D (plan XY, mm) couchée sur la table : épaisseur selon +y
const couche = (formes, ep, b = ep * .18) => { const k = .001, g = new THREE.ExtrudeGeometry(formes, { depth: Math.max(1e-5, ep - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b * .85, bevelSegments: 4, curveSegments: 24 });
  g.translate(0, 0, b); g.scale(k, k, k); g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g; };
// moletage : cylindre dont le rayon ondule (stries parallèles à l'axe)
function molette(r, l, n = 28, prof = .07) { const g = new THREE.CylinderGeometry(r, r, l, n * 4, 1, false), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), rr = Math.hypot(x, z); if (rr < r * .5) continue; const k = 1 - prof * (.5 + .5 * Math.sign(Math.sin(a * n))); p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals(); return g; }
const marquage = (lignes, w, h, { col = 'rgba(40,42,46,.75)', taille = .55, poids = 700, ls = 0 } = {}) => { const S = 4000, [c, x] = canevas(Math.round(w * S), Math.round(h * S));
  x.fillStyle = col; x.font = `${poids} ${h * S * taille / lignes.length}px ${POLICE}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (ls) x.letterSpacing = ls + 'px';
  lignes.forEach((l, i) => x.fillText(l, c.width / 2, c.height * (i + .5) / lignes.length)); const t = texture(c); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, metalness: .2, depthWrite: false })); };

// ─── Clé à molette 250 mm ─────────────────────────────────────────────────────────────────────────────────────
// manche en I à gorge satinée, trou de suspension, tête chromée inclinée à 15°, mâchoire fixe, mâchoire mobile à crémaillère, vis sans fin moletée en laiton.
// Couchée à plat, manche vers -x, tête vers +x. ouvrir(m) règle l'écart des mâchoires (0 … .028).
export function creerCleMolette({ ouverture = .018, longueur = .25 } = {}) {
  const g = new THREE.Group(); g.name = 'cle-molette'; const ch = CHROME(), sat = SATINE(), k = longueur / .25;
  // manche : de la tête (u = -18) au bout arrondi (u = -205), plus large côté tête, trou de suspension
  const m = new THREE.Shape(); m.moveTo(-10, 8); m.lineTo(-60, 7.5); m.bezierCurveTo(-120, 6.5, -170, 9.5, -192, 10); m.absarc(-196, 0, 10, Math.PI / 2, Math.PI * 1.5, false);
  m.bezierCurveTo(-170, -9.5, -120, -6.5, -60, -7.5); m.lineTo(-10, -9); m.closePath();
  const trou = new THREE.Path(); trou.absarc(-195, 0, 5.2, 0, Math.PI * 2, true); m.holes.push(trou);
  const manche = new THREE.Mesh(couche([m], 6.4), ch); g.add(manche);
  // gorge satinée du manche (face supérieure)
  const gs = new THREE.Shape(); gs.moveTo(-30, 3.6); gs.bezierCurveTo(-90, 3, -140, 4.4, -176, 4.6); gs.absarc(-178, 0, 4.6, Math.PI / 2, Math.PI * 1.5, false); gs.bezierCurveTo(-140, -4.4, -90, -3, -30, -3.6); gs.absarc(-30, 0, 3.6, -Math.PI / 2, Math.PI / 2, false);
  const gorge = new THREE.Mesh(couche([gs], .6, .2), sat); gorge.position.y = .0064 - .0003; g.add(gorge);
  const ecrit = marquage(['250 mm', 'CHROME VANADIUM'], .055, .0062, { col: 'rgba(55,58,64,.85)', taille: .8 }); ecrit.rotation.x = -Math.PI / 2; ecrit.position.set(-.105, .00675, 0); g.add(ecrit);
  // tête inclinée de 15° : corps, mâchoire fixe au bout ; fenêtre de la vis sans fin
  const tete = new THREE.Group(); tete.rotation.y = THREE.MathUtils.degToRad(15); g.add(tete);
  // contour de la tête : grand disque (centre (2, 8), rayon 24 mm) dont on retire l'encoche des mâchoires (u < 8, v > 4)
  const ht = new THREE.Shape(), a0 = Math.atan2(23.2, 6), a1 = Math.atan2(-9.6, -22) - Math.PI * 2;
  ht.moveTo(8, 4); ht.lineTo(8, 31.2); ht.absarc(2, 8, 24, a0, a1, true); ht.lineTo(-30, -9); ht.lineTo(-30, 4); ht.closePath();
  const fen = new THREE.Path(); fen.moveTo(-17, -9.5); fen.lineTo(-1, -9.5); fen.quadraticCurveTo(1.5, -9.5, 1.5, -7); fen.lineTo(1.5, -1.5); fen.quadraticCurveTo(1.5, 1, -1, 1); fen.lineTo(-17, 1); fen.quadraticCurveTo(-19.5, 1, -19.5, -1.5); fen.lineTo(-19.5, -7); fen.quadraticCurveTo(-19.5, -9.5, -17, -9.5); ht.holes.push(fen);
  const corps = new THREE.Mesh(couche([ht], 10.5), ch); tete.add(corps);
  const fondFen = new THREE.Mesh(new THREE.BoxGeometry(.022, .0008, .012), new THREE.MeshStandardMaterial({ color: '#2a2b2e', roughness: .6 })); fondFen.position.set(-.009, .0006, .0042); tete.add(fondFen);
  // vis sans fin en laiton, axe selon u
  const vis = new THREE.Mesh(molette(.0047, .0185, 22, .09), new THREE.MeshPhysicalMaterial({ color: '#c9a24e', metalness: 1, roughness: .3 })); vis.rotation.z = Math.PI / 2; vis.position.set(-.009, .0052, .0042); tete.add(vis);
  // mâchoire mobile : bec + crémaillère (dents) qui coulisse dans la tête
  const mob = new THREE.Group(); tete.add(mob);
  const hm = new THREE.Shape(); hm.moveTo(-12, 4); hm.lineTo(-12, 26); hm.quadraticCurveTo(-12, 32, -6, 32.4); hm.quadraticCurveTo(0, 32.6, 0, 28.5); hm.lineTo(0, 4); hm.closePath();
  mob.add(new THREE.Mesh(couche([hm], 9.6), ch));
  for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.0012, .0015, .0035), sat); d.position.set(-.0095 + i * .0016, .0099, .0022); mob.add(d); }
  const regler = e => { e = Math.max(0, Math.min(.028, e)); mob.position.x = .008 - e; };
  regler(ouverture);
  ombres(g); ecrit.castShadow = false; g.scale.setScalar(k);
  return { groupe: g, ouvrir: regler };
}

// ─── Tournevis ────────────────────────────────────────────────────────────────────────────────────────────────
// manche bi-matière (coque colorée et gomme noire), six méplats anti-roulis, tige chromée, pointe plate ou cruciforme. Couché, pointe vers +x.
export function creerTournevis({ couleur = '#f2c14e', pointe = 'plate', longueurTige = .1 } = {}) {
  const g = new THREE.Group(); g.name = 'tournevis'; const P = [];
  const prof = [[0, 0], [11, 0], [14, 4], [15.5, 14], [15, 40], [14, 62], [12, 78], [10, 92], [8.5, 98], [6, 101], [0, 101]];
  for (const [r, y] of prof) P.push(new THREE.Vector2(r / 1000, y / 1000));
  const lathe = new THREE.LatheGeometry(P, 72), p = lathe.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z); const f = 1 - .055 * Math.max(0, Math.cos(a * 6)) ** 6; p.setX(i, x * f); p.setZ(i, z * f); }
  lathe.computeVertexNormals();
  const coque = new THREE.Mesh(lathe, plastique(couleur, .32, .8)); g.add(coque);
  // bandes de gomme noire (incrustées)
  const rayonA = y => { for (let i = 1; i < prof.length; i++) if (prof[i][1] >= y * 1000) { const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]; return (r0 + (r1 - r0) * (y * 1000 - y0) / Math.max(1e-6, y1 - y0)) / 1000; } return 0; };
  for (const [y0, y1] of [[.026, .054], [.073, .079]]) { const pts = []; for (let i = 0; i <= 16; i++) { const y = y0 + (y1 - y0) * i / 16; pts.push(new THREE.Vector2(rayonA(y) * 1.012, y)); }
    const gg = new THREE.LatheGeometry(pts, 72), q = gg.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), a = Math.atan2(z, x), f = 1 - .055 * Math.max(0, Math.cos(a * 6)) ** 6; q.setX(i, x * f); q.setZ(i, z * f); }
    gg.computeVertexNormals(); g.add(new THREE.Mesh(gg, gomme('#1c1c1e'))); }
  const bout = new THREE.Mesh(new THREE.SphereGeometry(.0112, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), plastique(couleur, .32, .8)); bout.position.y = .0005; g.add(bout);
  const tige = new THREE.Mesh(new THREE.CylinderGeometry(.0031, .0031, longueurTige, 24), CHROME()); tige.position.y = .101 + longueurTige / 2; g.add(tige);
  const virole = new THREE.Mesh(new THREE.CylinderGeometry(.0052, .0062, .008, 24), CHROME()); virole.position.y = .102; g.add(virole);
  let tip;
  if (pointe === 'plate') { tip = new THREE.Mesh(new THREE.CylinderGeometry(.0031, .0031, .012, 24), CHROME()); tip.scale.set(1.5, 1, .3); }
  else { tip = new THREE.Mesh(new THREE.ConeGeometry(.0031, .01, 4), CHROME()); tip.rotation.y = Math.PI / 4; tip.rotation.x = Math.PI; }
  tip.position.y = .101 + longueurTige + .005; g.add(tip);
  const etiquette = marquage(['AUREA'], .02, .006, { col: '#1d1b16', taille: .8, poids: 800 }); etiquette.position.set(0, .05, .0153); etiquette.material.depthWrite = true; g.add(etiquette);
  // couché sur la table : axe selon x, posé sur un méplat
  const r = new THREE.Group(); r.add(g); g.rotation.z = -Math.PI / 2; g.position.y = .0155 * .945; ombres(r); etiquette.castShadow = false;
  return { groupe: r };
}

// ─── Mètre ruban 5 m ──────────────────────────────────────────────────────────────────────────────────────────
// boîtier bi-matière debout, ruban jaune bombé gradué, crochet en laiton, bouton de blocage, pince de ceinture. derouler(m).
export function creerMetreRuban({ sortie = .1, couleur = '#f2c14e', gommeC = '#222326' } = {}) {
  const g = new THREE.Group(); g.name = 'metre-ruban'; const T = .068, E = .036;
  const coque = new THREE.Mesh(bloc(T, T, E, .016, .004, 6, 32), plastique(couleur, .35, .7)); coque.position.y = T / 2; g.add(coque);
  const flanc = new THREE.Mesh(bloc(T * 1.02, T * 1.02, E * .55, .017, .003, 4, 32), gomme(gommeC)); flanc.position.y = T / 2; g.add(flanc);
  for (const s of [-1, 1]) { const pastille = new THREE.Mesh(new THREE.CylinderGeometry(.019, .019, .002, 48), gomme(gommeC)); pastille.rotation.x = Math.PI / 2; pastille.position.set(-.003, T / 2 + .002, s * (E / 2 + .0005)); g.add(pastille);
    const vis = new THREE.Mesh(new THREE.CylinderGeometry(.0025, .0025, .0012, 16), CHROME()); vis.rotation.x = Math.PI / 2; vis.position.set(-.003, T / 2 + .002, s * (E / 2 + .0017)); g.add(vis); }
  const logo = marquage(['AUREA', '5 m'], .024, .014, { col: '#f7f4ee', taille: .9, poids: 800 }); logo.position.set(-.003, T / 2 + .002, E / 2 + .0019); g.add(logo);
  const bouton = new THREE.Mesh(new RoundedBoxGeometry(.014, .006, .012, 2, .0025), gomme('#d8462f')); bouton.position.set(.012, T + .002, 0); g.add(bouton);
  const pince = new THREE.Mesh(new RoundedBoxGeometry(.012, .05, .0025, 2, .001), CHROME()); pince.position.set(-.004, T * .55, -E / 2 - .002); g.add(pince);
  // ruban : bande bombée graduée sortant à l'avant, en bas
  const [c, x] = canevas(4096, 128); x.fillStyle = '#f2c14e'; x.fillRect(0, 0, 4096, 128); x.fillStyle = '#16181c';
  for (let mm = 0; mm <= 400; mm++) { const px = mm / 400 * 4096, l = mm % 10 === 0 ? 46 : mm % 5 === 0 ? 30 : 16; x.fillRect(px, 0, mm % 10 === 0 ? 3 : 2, l); if (mm % 10 === 0 && mm) { x.font = `800 40px ${POLICE}`; x.fillStyle = mm % 100 === 0 ? '#d8462f' : '#16181c'; x.fillText(String(mm / 10), px + 6, 100); x.fillStyle = '#16181c'; } }
  const tr = texture(c); tr.wrapS = THREE.RepeatWrapping;
  const geoR = new THREE.PlaneGeometry(1, .019, 1, 8), pr = geoR.attributes.position; for (let i = 0; i < pr.count; i++) { const z = pr.getY(i); pr.setZ(i, -((z / .0095) ** 2) * .0016); }
  geoR.rotateX(-Math.PI / 2); geoR.translate(.5, 0, 0); geoR.computeVertexNormals();
  const ruban = new THREE.Mesh(geoR, new THREE.MeshPhysicalMaterial({ map: tr, roughness: .35, clearcoat: .6, side: THREE.DoubleSide })); ruban.position.set(T / 2 - .006, .004, 0); g.add(ruban);
  const crochet = new THREE.Group(); const lait = new THREE.MeshPhysicalMaterial({ color: '#c9a24e', metalness: 1, roughness: .3 });
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(.0012, .009, .02), lait); c1.position.set(0, .0035, 0); crochet.add(c1); const c2 = new THREE.Mesh(new THREE.BoxGeometry(.008, .0008, .0195), lait); c2.position.set(-.004, .0006, 0); crochet.add(c2);
  g.add(crochet);
  const derouler = s => { s = Math.max(.001, s); ruban.scale.x = s; tr.repeat.x = s / .4; crochet.position.set(T / 2 - .006 + s, .0034, 0); };
  derouler(sortie); ombres(g); logo.castShadow = false;
  return { groupe: g, derouler };
}

// ─── Boîte à outils ──────────────────────────────────────────────────────────────────────────────────────────
// boîte en acier laqué (couvercle bombé à nervures), poignée en gomme sur arceaux chromés, deux grenouillères, plateau intérieur. ouvrir(deg).
export function creerBoiteOutils({ couleur = '#c8372d', largeur = .46, profondeur = .21, hauteur = .2 } = {}) {
  const g = new THREE.Group(); g.name = 'boite-outils'; const tole = new THREE.MeshPhysicalMaterial({ color: couleur, roughness: .32, metalness: .25, clearcoat: .8, clearcoatRoughness: .2 });
  const ch = CHROME(), hb = hauteur * .72, hc = hauteur - hb;
  const coque = (h, fond) => { const f = rrShape(largeur, profondeur, .014); f.holes.push(rrShape(largeur - .01, profondeur - .01, .01));
    const geo = new THREE.ExtrudeGeometry(f, { depth: h - .004, bevelEnabled: true, bevelThickness: .002, bevelSize: .0015, bevelSegments: 3, curveSegments: 16 }); geo.translate(0, 0, .002); geo.rotateX(-Math.PI / 2);
    const gr = new THREE.Group(); gr.add(new THREE.Mesh(geo, tole)); const pl = new THREE.Mesh(new RoundedBoxGeometry(largeur - .002, .004, profondeur - .002, 3, .0018), tole); pl.position.y = fond ? .002 : h - .002; gr.add(pl); return gr; };
  g.add(coque(hb, true));
  for (let i = -2; i <= 2; i++) { const n = new THREE.Mesh(new RoundedBoxGeometry(.05, hb * .55, .004, 2, .0018), tole); n.position.set(i * .075, hb * .45, profondeur / 2 + .0005); g.add(n); }
  const interieur = new THREE.Mesh(new THREE.BoxGeometry(largeur - .012, .002, profondeur - .012), new THREE.MeshStandardMaterial({ color: '#2a2422', roughness: .8 })); interieur.position.y = .005; g.add(interieur);
  // plateau amovible posé sur deux tasseaux, garni de quelques outils
  const plateau = new THREE.Group(); plateau.position.y = hb - .045; g.add(plateau);
  const fondP = new THREE.Mesh(new RoundedBoxGeometry(largeur - .016, .004, profondeur - .016, 2, .0015), plastique('#2b2d31', .6)); plateau.add(fondP);
  for (const s of [-1, 1]) { const bord = new THREE.Mesh(new RoundedBoxGeometry(largeur - .016, .03, .004, 2, .0015), plastique('#2b2d31', .6)); bord.position.set(0, .015, s * (profondeur / 2 - .01)); plateau.add(bord); }
  const sep = new THREE.Mesh(new RoundedBoxGeometry(.004, .026, profondeur - .02, 2, .0015), plastique('#2b2d31', .6)); sep.position.set(largeur * .18, .013, 0); plateau.add(sep);
  const t1 = creerTournevis(), t2 = creerTournevis({ couleur: '#2f6fd1', pointe: 'cruciforme', longueurTige: .07 }); t1.groupe.position.set(-.09, .002, -.035); t2.groupe.position.set(-.12, .002, .03); t2.groupe.rotation.y = .06; plateau.add(t1.groupe, t2.groupe);
  const m1 = creerMetreRuban({ sortie: .001 }); m1.groupe.rotation.set(Math.PI / 2, 0, 0); m1.groupe.position.set(largeur * .3, .02, -.034); m1.groupe.scale.setScalar(.85); plateau.add(m1.groupe);
  // couvercle, charnière à l'arrière
  const pivot = new THREE.Group(); pivot.position.set(0, hb, -profondeur / 2); g.add(pivot);
  const couv = coque(hc, false); couv.position.set(0, 0, profondeur / 2); pivot.add(couv);
  const nerv = new THREE.Mesh(new RoundedBoxGeometry(largeur * .8, .006, profondeur * .5, 3, .0028), tole); nerv.position.set(0, hc + .002, profondeur / 2); pivot.add(nerv);
  // poignée : deux arceaux et une gomme
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(.016, .0035, 12, 24, Math.PI), ch); a.position.set(s * .07, hc + .005, profondeur / 2); a.rotation.y = Math.PI / 2; pivot.add(a); }
  const poignee = new THREE.Mesh(new THREE.CapsuleGeometry(.011, .12, 6, 24), gomme('#1c1c1e')); poignee.rotation.z = Math.PI / 2; poignee.position.set(0, hc + .022, profondeur / 2); pivot.add(poignee);
  // grenouillères chromées à l'avant
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new RoundedBoxGeometry(.034, .036, .008, 2, .003), ch); f.position.set(s * largeur * .32, hb, profondeur / 2 + .005); g.add(f);
    const l = new THREE.Mesh(new THREE.TorusGeometry(.009, .0018, 8, 20, Math.PI), ch); l.position.set(s * largeur * .32, hb + .012, profondeur / 2 + .008); g.add(l); }
  const plaqueN = marquage(['AUREA · OUTILLAGE'], .12, .016, { col: '#f7f4ee', taille: .7, poids: 800 }); plaqueN.position.set(0, hb * .82, profondeur / 2 + .0028); g.add(plaqueN);
  const ouvrir = deg => { pivot.rotation.x = -THREE.MathUtils.degToRad(deg); };
  ombres(g); plaqueN.castShadow = false;
  return { groupe: g, ouvrir };
}
