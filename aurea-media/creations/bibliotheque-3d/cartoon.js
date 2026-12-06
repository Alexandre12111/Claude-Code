// Kit de construction des personnages « cartoon » de la série (ombrage en paliers, contour brun, proportions rondes, unités du modèle :
// environ 6 unités de haut, pieds à y = 0, face vers +z). Utilisé par makeMarc et makeClient (personnages.js).
//
//   const K = kit();                                    // matériaux et maillages avec contour
//   const v = creerVisage(K, tete, { ... });  v.regler({ humeur, ouverture, cligne, regardX, regardY })
//   const m = creerMain(K, s, peau);           m.forme('poing')   // ouverte, poing, pointe, pouce, tient, salut
//   const b = creerBras(K, torse, s, { ... }); poserBras([g, d], 'pouce')
import * as THREE from 'three';

export const HUMEURS = ['neutre', 'content', 'joie', 'triste', 'surpris', 'inquiet', 'fier', 'colere'];
export const POSES_BRAS = ['bas', 'haut', 'tel', 'telVoir', 'pointe', 'pouce', 'hanches', 'salut', 'montre'];

export function kit({ trait = 0x3a2615, epaisseur = .03 } = {}) {
  const rampe = new THREE.DataTexture(new Uint8Array([105, 182, 255]), 3, 1, THREE.RedFormat); rampe.needsUpdate = true; rampe.minFilter = rampe.magFilter = THREE.NearestFilter;
  const cache = new Map();
  const toon = c => { if (!cache.has(c)) cache.set(c, new THREE.MeshToonMaterial({ color: c, gradientMap: rampe })); return cache.get(c); };
  const contour = new THREE.MeshBasicMaterial({ color: trait, side: THREE.BackSide });
  contour.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${epaisseur.toFixed(4)};`); };
  const mesh = (geo, col, parent, cont = true) => { const m = new THREE.Mesh(geo, typeof col === 'number' ? toon(col) : col); if (cont) { const c = new THREE.Mesh(geo, contour); c.userData.contour = true; m.add(c); } parent.add(m); return m; };
  return { toon, contour, mesh, trait,
    sph: (r, w = 40, h = 28) => new THREE.SphereGeometry(r, w, h),
    cap: (r, l) => new THREE.CapsuleGeometry(r, l, 10, 24),
    plat: c => new THREE.MeshBasicMaterial({ color: c }) };
}

// ─── Visage ─────────────────────────────────────────────────────────────────────────────────────────────────────
// tête ellipsoïde (RX, RY, RZ) déjà créée par l'appelant ; on pose les yeux (iris, pupille, deux reflets, paupière), les sourcils,
// le nez, les joues et une bouche à deux états (trait expressif ou bouche ouverte avec dents et langue).
export function creerVisage(K, tete, { RX = 1.12, RY = 1.08, RZ = 1, peau, peauOmbre, iris = 0x6b4a2a, sourcils = 0x5a361f, joue = 0xff8a6b, bouche = 0x5a1e14,
  yeuxY = .22, yeuxX = .36, tailleOeil = 1, nez = 'rond', cils = false, levres = null, boucheY = -.7 } = {}) {
  const zf = (x, y) => RZ * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2 - (y / RY) ** 2));
  const { mesh, sph, cap, plat } = K;
  if (nez === 'rond') { const n = mesh(sph(.3, 32, 24), peauOmbre, tete); n.position.set(0, -.15, zf(0, -.15) + .12); }
  else { const n = mesh(sph(.2, 28, 20), peauOmbre, tete); n.scale.set(.9, 1.1, 1); n.position.set(0, -.12, zf(0, -.12) + .07); }
  const rn = new THREE.Mesh(sph(.06, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45 })); rn.position.set(-.08, -.04, zf(0, -.12) + (nez === 'rond' ? .36 : .25)); tete.add(rn);
  for (const s of [-1, 1]) { const j = new THREE.Mesh(new THREE.CircleGeometry(.22, 24), new THREE.MeshBasicMaterial({ color: joue, transparent: true, opacity: .38, depthWrite: false })); j.position.set(.64 * s, -.28, zf(.64, -.28) + .01); j.lookAt(j.position.clone().multiplyScalar(2)); tete.add(j); }
  // bouche
  const B = new THREE.Group(); B.position.set(0, boucheY, zf(0, boucheY) + .01); tete.add(B);
  const traitM = new THREE.Mesh(new THREE.TorusGeometry(.22, .045, 10, 32, Math.PI * .75), plat(levres || bouche)); B.add(traitM);
  const droit = new THREE.Mesh(cap(.04, .26), plat(levres || bouche)); droit.rotation.z = Math.PI / 2; B.add(droit);
  const ouverte = new THREE.Group(); B.add(ouverte);
  const cav = new THREE.Mesh(sph(.28, 32, 16), plat(bouche)); cav.scale.set(1, .6, .3); ouverte.add(cav);
  const langue = new THREE.Mesh(sph(.16, 20, 12), plat(0xe0646a)); langue.scale.set(1.1, .45, .5); langue.position.set(0, -.08, .06); ouverte.add(langue);
  const dents = new THREE.Mesh(new THREE.BoxGeometry(.32, .07, .05), plat(0xfffaf0)); dents.position.set(0, .12, .07); ouverte.add(dents);
  if (levres) { const l = new THREE.Mesh(new THREE.TorusGeometry(.27, .03, 8, 32), plat(levres)); l.scale.set(1, .6, .3); ouverte.add(l); }
  // yeux
  const yeux = [-1, 1].map(s => {
    const piv = new THREE.Group(); piv.position.set(yeuxX * s, yeuxY, zf(yeuxX, yeuxY) - .08); piv.scale.setScalar(tailleOeil); tete.add(piv);
    const bl = mesh(sph(.28, 32, 24), 0xffffff, piv); bl.scale.set(.85, 1.05, .55);
    const regard = new THREE.Group(); piv.add(regard);
    const ir = new THREE.Mesh(sph(.15, 24, 16), plat(iris)); ir.position.set(.02 * s, -.02, .1); ir.scale.z = .45; regard.add(ir);
    const pu = new THREE.Mesh(sph(.085, 16, 12), plat(0x1a120d)); pu.position.set(.02 * s, -.02, .14); pu.scale.z = .4; regard.add(pu);
    const r1 = new THREE.Mesh(sph(.045, 10, 8), plat(0xffffff)); r1.position.set(.07 + .02 * s, .05, .17); regard.add(r1);
    const r2 = new THREE.Mesh(sph(.02, 8, 6), plat(0xffffff)); r2.position.set(-.02 + .02 * s, -.08, .17); regard.add(r2);
    const lid = mesh(new THREE.SphereGeometry(.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), peau, piv, false); lid.scale.set(.88, 1.08, .62);
    if (cils) { const c = new THREE.Mesh(new THREE.TorusGeometry(.3, .028, 6, 20, Math.PI * .7), plat(0x2a1a12)); c.rotation.set(Math.PI / 2, 0, Math.PI * .15); lid.add(c); }
    const sc = mesh(cap(.06, .3), sourcils, tete, false); sc.rotation.z = Math.PI / 2; sc.position.set(yeuxX * s, yeuxY + .3, zf(yeuxX, yeuxY + .3) + .06);
    return { piv, lid, sc, s, regard };
  });
  // réglages par humeur : sourcils (angle, hauteur), paupière, bouche (trait courbe, droit ou ouverte), inclinaison de tête
  const H = {
    neutre: { sa: 0, sy: .3, lid: -1.6, b: 'droit' }, content: { sa: .08, sy: .33, lid: -1.5, b: 'sourire' }, joie: { sa: .12, sy: .39, lid: -1.45, b: 'ouverte', o: .85 },
    triste: { sa: .38, sy: .28, lid: -.55, b: 'moue' }, surpris: { sa: .15, sy: .47, lid: -1.95, b: 'o', o: .7 }, inquiet: { sa: .3, sy: .37, lid: -1.25, b: 'moue', bs: .6 },
    fier: { sa: -.06, sy: .31, lid: -.85, b: 'sourire', bs: 1.2 }, colere: { sa: -.42, sy: .24, lid: -1.05, b: 'droit', bs: .8 } };
  const regler = ({ humeur = 'neutre', ouverture = 0, cligne = false, regardX = 0, regardY = 0 } = {}) => {
    const h = H[humeur] || H.neutre, parle = ouverture > .08;
    const mode = parle && h.b !== 'o' ? 'ouverte' : h.b;
    traitM.visible = mode === 'sourire' || mode === 'moue'; droit.visible = mode === 'droit'; ouverte.visible = mode === 'ouverte' || mode === 'o';
    traitM.rotation.z = mode === 'moue' ? Math.PI * .125 : Math.PI + Math.PI * .125; traitM.position.y = mode === 'moue' ? -.05 : .03; traitM.scale.setScalar(h.bs || 1);
    droit.scale.set(1, h.bs || 1, 1);
    const o = Math.max(h.o || 0, ouverture);
    if (mode === 'o') ouverte.scale.set(.55 + .2 * o, .6 + .7 * o, 1); else ouverte.scale.set(.8 + .3 * o, .35 + .9 * o, 1);
    for (const y of yeux) { y.sc.rotation.z = Math.PI / 2 - h.sa * y.s; y.sc.position.y = yeuxY + h.sy; y.lid.rotation.x = cligne ? 1.3 : h.lid; y.regard.position.set(.06 * regardX, .05 * regardY, 0); }
    return h;
  };
  return { regler, yeux, bouche: B, zf };
}

// ─── Main ───────────────────────────────────────────────────────────────────────────────────────────────────────
// paume ronde, trois doigts à deux phalanges et un pouce, articulés. Repère : doigts vers -y, paume vers +z.
export function creerMain(K, s, peau, taille = 1) {
  const { mesh, sph, cap } = K; const g = new THREE.Group(); g.scale.setScalar(taille);
  const paume = mesh(sph(.25, 28, 20), peau, g); paume.scale.set(1, 1.02, .72);
  const doigts = [0, 1, 2].map(k => {
    const b = new THREE.Group(); b.position.set((k - 1) * .125 * -s, -.17, .02); g.add(b);
    const p1 = mesh(cap(.068, .09), peau, b); p1.position.y = -.08;
    const j = new THREE.Group(); j.position.y = -.17; b.add(j); const p2 = mesh(cap(.064, .05), peau, j); p2.position.y = -.05;
    return { b, j };
  });
  const pb = new THREE.Group(); pb.position.set(.2 * s, .02, .08); g.add(pb);
  const pouce = mesh(cap(.075, .13), peau, pb); pouce.position.y = -.1;
  const F = {   // [courbure des doigts (index, majeur, annulaire), angle du pouce, rentrée du pouce]
    ouverte: [[.08, .08, .1], .75, 0], salut: [[0, 0, 0], .95, -.1], poing: [[1, 1, 1], .25, .9], pointe: [[0, 1, 1], .3, .8], pouce: [[1, 1, 1], 2.6, -.2], tient: [[.62, .66, .7], .45, .55] };
  const forme = nom => { const [c, a, r] = F[nom] || F.ouverte;
    doigts.forEach((d, k) => { d.b.rotation.x = -c[k] * 1.45; d.j.rotation.x = -c[k] * 1.35; d.b.rotation.z = nom === 'salut' ? (k - 1) * .18 * -s : 0; });
    pb.rotation.set(-r * .9, 0, a * s); };
  forme('ouverte');
  return { groupe: g, forme };
}

// ─── Bras ───────────────────────────────────────────────────────────────────────────────────────────────────────
// épaule (ep) au point donné du torse, manche, coude, avant-bras nu ou habillé, main articulée.
export function creerBras(K, torse, s, { epaule = [1.12, 3.05, .05], manche, peau, avantBras = null, longueManche = false, rManche = .27, rAvant = .2, main = 1 } = {}) {
  const { mesh, cap } = K;
  const ep = new THREE.Group(); ep.position.set(epaule[0] * s, epaule[1], epaule[2]); torse.add(ep);
  const m = mesh(cap(rManche, .42), manche, ep); m.position.y = -.32;
  const coude = new THREE.Group(); coude.position.y = -.8; ep.add(coude);
  const av = mesh(cap(rAvant, .48), longueManche ? manche : (avantBras || peau), coude); av.position.y = -.32;
  if (longueManche) { const poignet = mesh(new THREE.TorusGeometry(rAvant * .95, .05, 8, 24), avantBras || manche, coude); poignet.rotation.x = Math.PI / 2; poignet.position.y = -.62; }
  const poignetG = new THREE.Group(); poignetG.position.y = -.78; coude.add(poignetG);
  const M = creerMain(K, s, peau, main); poignetG.add(M.groupe);
  return { ep, coude, poignet: poignetG, main: M, s };
}
// poses standard des deux bras [gauche, droit] ; t (s) anime le salut. Renvoie la forme de main appliquée.
export function poserBras([g, d], nom = 'bas', t = 0) {
  const R = (b, ex, ey, ez, cx, cy, cz, px = 0, py = 0, pz = 0, f = 'ouverte') => { b.ep.rotation.set(ex, ey, ez); b.coude.rotation.set(cx, cy, cz); b.poignet.rotation.set(px, py, pz); b.main.forme(f); };
  const bas = (b, f = 'ouverte') => R(b, 0, 0, .2 * b.s, 0, 0, .08 * b.s, 0, 0, 0, f);
  switch (nom) {
    case 'haut': R(g, 0, 0, -2.55, 0, 0, -.35, 0, 0, 0, 'salut'); R(d, 0, 0, 2.55, 0, 0, .35, 0, 0, 0, 'salut'); break;
    case 'tel': bas(g); R(d, -.4, 0, 2.2, 0, 0, 2.2, 0, -.4, 0, 'tient'); break;                                     // combiné contre l'oreille
    case 'telVoir': bas(g); R(d, -.55, -.2, .32, -1.75, 0, 0, -.25, 0, 0, 'tient'); break;                              // regarde l'écran devant lui
    case 'pointe': bas(g); R(d, -1.45, 0, .32, -.08, 0, 0, 0, 0, 0, 'pointe'); break;
    case 'pouce': bas(g); R(d, -.45, 0, .38, -1.5, 0, 0, 0, -1.2, 0, 'pouce'); break;
    case 'hanches': R(g, -.2, 0, -.62, -.4, 0, 1.75, 0, 0, 0, 'poing'); R(d, -.2, 0, .62, -.4, 0, -1.75, 0, 0, 0, 'poing'); break;
    case 'salut': bas(g); R(d, 0, 0, 2.45 + .12 * Math.sin(t * 10), 0, 0, .55 + .25 * Math.sin(t * 10), 0, 0, 0, 'salut'); break;
    case 'montre': bas(g); R(d, -.7, 0, .75, -.35, 0, .2, 0, 0, 0, 'ouverte'); break;                                  // présente quelque chose à côté de lui
    default: bas(g); bas(d);
  }
}

// ─── Jambes et chaussures ───────────────────────────────────────────────────────────────────────────────────────
export function creerJambes(K, parent, { pantalon, ombre, chaussure, semelle = 0x2a1d14, lacets = 0xf3e6cf, revers = true, ecart = .48 } = {}) {
  const { mesh, sph, cap, plat } = K;
  for (const s of [-1, 1]) {
    const leg = mesh(cap(.35, .4), pantalon, parent); leg.position.set(ecart * s, .7, 0);
    if (revers) { const r = mesh(new THREE.TorusGeometry(.33, .08, 12, 32), ombre || pantalon, parent); r.rotation.x = Math.PI / 2; r.position.set(ecart * s, .42, 0); }
    const tige = mesh(sph(.36), chaussure, parent); tige.scale.set(1, .62, 1.38); tige.position.set((ecart + .02) * s, .24, .16);
    const sem = mesh(new THREE.CylinderGeometry(.37, .37, .1, 32), semelle, parent); sem.scale.set(1, 1, 1.42); sem.position.set((ecart + .02) * s, .05, .17);
    if (lacets !== null) for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(cap(.022, .2), plat(lacets)); l.rotation.z = Math.PI / 2; l.position.set((ecart + .02) * s, .37 - k * .03, .42 + k * .09); l.rotation.x = -.6; parent.add(l); }
  }
}
// torse en haricot (profil tourné) : renvoie le maillage et le profil (pour habiller par-dessus)
export function profilTorse({ bas = .75, haut = 3.4, rayon = 1.28, pincement = .12 } = {}) {
  const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40, y = bas + t * (haut - bas); p.push(new THREE.Vector2(Math.max(.05, rayon * Math.sin(Math.PI * (.12 + .82 * t)) ** .55 * (1 - pincement * t)), y)); }
  return p;
}
