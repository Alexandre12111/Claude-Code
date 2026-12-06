// Bibliothèque 3D Aurea Media : personnages « cartoon » (ombrage en paliers + contour brun), échelle libre.
// Gaspard : le modèle officiel (creations/mascotte-3d/gaspard3d.js). Hauteur du modèle : environ 6 unités (pieds à 0).
// Marc : plombier fictif construit dans le même style que Gaspard (proportions rondes, gros yeux, contour brun).
// Interface commune : root, set({pos, yaw, e, hinge, sq, vis}), blink(bool), pose(objet de pose)
import * as THREE from 'three';
import { creerGaspard } from '../mascotte-3d/gaspard3d.js';
import { kit, creerVisage, creerBras, poserBras, creerJambes, profilTorse } from './cartoon.js';
import { creerTelephone } from './telephone.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// pivot à la hauteur des pieds : e = apparition (0 → 1), hinge = couché → debout, sq = écrasement
function wrap(inner, scale) {
  const root = new THREE.Group(), hingeG = new THREE.Group(), squashG = new THREE.Group();
  root.add(hingeG); hingeG.add(squashG); squashG.add(inner); inner.scale.setScalar(scale);
  inner.traverse(o => { if (o.isMesh) { o.castShadow = !o.userData.contour; o.receiveShadow = false; o.frustumCulled = false; } });
  const M = { root };
  M.set = (st = {}) => {
    const { pos, yaw = 0, e = 1, hinge = 1, sq = 1, vis = true } = st;
    root.visible = vis && e > .001; if (!root.visible) return;
    if (pos) root.position.copy(pos);
    root.rotation.y = yaw; hingeG.rotation.x = -Math.PI / 2 * (1 - clamp(hinge));
    const sxz = 1 / Math.sqrt(Math.max(.2, sq)), k = clamp(e, 0, 1.3);
    squashG.scale.set(sxz * k, sq * k, sxz * k);
  };
  return M;
}

export function makeGaspard(scale = .021) {
  const G = creerGaspard(THREE, { epaisseurContour: .03 });
  const M = wrap(G.racine, scale);
  let pose = {}, cl = false, bouche = 0;
  const apply = () => G.poser({ ...pose, visage: { ...(pose.visage || {}), cligne: cl ? 1 : 0, ...(bouche > .04 ? { bouche: 'ouvert', ouverture: bouche } : {}) } });
  M.pose = p => { pose = p; apply(); };
  M.blink = on => { if (on !== cl) { cl = on; apply(); } };
  M.parle = o => { o = Math.round(Math.max(0, o) * 20) / 20; if (o !== bouche) { bouche = o; apply(); } };   // ouverture de la bouche (0 à 1) pour la synchro labiale
  M.G = G; apply();
  return M;
}

// ── Marc ──
// V7 : reconstruit avec le kit cartoon.js. Visage à 8 humeurs (neutre, content, joie, triste, surpris, inquiet, fier, colere), mains articulées
// à trois doigts et pouce (ouverte, poing, pointe, pouce, tient, salut), 9 poses de bras, vrai téléphone de la bibliothèque en main.
// Moustache en trois mèches, cheveux sous la casquette, salopette avec surpiqûres, bretelles et boucles dorées, chaussures de chantier.
//   const marc = makeMarc(.021, { ecranTel: canevas });
//   marc.pose({ humeur: 'surpris', bras: 'telVoir', tel: true, regardX: .3 });  marc.parle(o);  marc.blink(true);  marc.anime(t)
//   marc.telephone.majEcran()   // après avoir redessiné le canevas de l'écran
const PAL = { peau: 0xf2c4a0, peauOmbre: 0xdca07c, casquette: 0x2f6fb0, casquetteClair: 0x4a86c4, salopette: 0x2c5a94, salopetteOmbre: 0x234a7c, couture: 0xf0b13c,
  tshirt: 0xf0b13c, chaussure: 0x5a3a22, semelle: 0x2a1d14, moustache: 0x6b4226, cheveux: 0x5a361f, trait: 0x3a2615, bouton: 0xf2c94c };

function ecranAppelDefaut() {   // écran d'appel entrant par défaut (canevas 340 × 736 ×3)
  const S = 3, c = document.createElement('canvas'); c.width = 340 * S; c.height = 736 * S; const x = c.getContext('2d'); x.scale(S, S);
  const g = x.createLinearGradient(0, 0, 0, 736); g.addColorStop(0, '#24384f'); g.addColorStop(1, '#0f1822'); x.fillStyle = g; x.fillRect(0, 0, 340, 736);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '600 18px IS, sans-serif'; x.fillText('Appel entrant', 170, 150); x.font = '800 34px IS, sans-serif'; x.fillText('Nouveau client', 170, 196);
  x.fillStyle = '#e5483f'; x.beginPath(); x.arc(90, 620, 34, 0, 7); x.fill(); x.fillStyle = '#34c759'; x.beginPath(); x.arc(250, 620, 34, 0, 7); x.fill();
  return c;
}
// téléphone tenu en main : vrai modèle de la bibliothèque mis à l'échelle du personnage (mains cartoon : un peu plus grand que nature)
function telephoneEnMain(main, ecran, couleur = 'titane-noir', echelle = 5.6) {
  const tel = creerTelephone({ ecran: ecran || ecranAppelDefaut(), couleur }); tel.majEcran();
  tel.groupe.scale.setScalar(echelle); tel.groupe.position.set(0, -.2, .2); tel.groupe.rotation.set(0, 0, 0); tel.groupe.visible = false;
  tel.groupe.traverse(o => { if (o.isMesh) o.castShadow = false; }); main.poignet.add(tel.groupe); return tel;
}

export function makeMarc(scale = .021, { ecranTel = null } = {}) {
  const K = kit({ trait: PAL.trait }), { mesh, sph, cap, plat, toon } = K;
  const body = new THREE.Group(), torse = new THREE.Group(); body.add(torse);
  creerJambes(K, body, { pantalon: PAL.salopette, ombre: PAL.salopetteOmbre, chaussure: PAL.chaussure, semelle: PAL.semelle });
  const prof = profilTorse();
  const tshirt = mesh(new THREE.LatheGeometry(prof, 64), PAL.tshirt, torse); tshirt.scale.z = .86;
  const profB = prof.filter(p => p.y <= 2.15).map(p => new THREE.Vector2(p.x * 1.035, p.y));
  const bas = mesh(new THREE.LatheGeometry(profB, 64), PAL.salopette, torse); bas.scale.z = .86 * 1.035;
  const rTaille = profB[profB.length - 1].x;
  const ceinture = new THREE.Mesh(new THREE.TorusGeometry(rTaille, .025, 8, 64), plat(PAL.couture)); ceinture.rotation.x = Math.PI / 2; ceinture.scale.y = .86; ceinture.position.y = 2.08; torse.add(ceinture);
  const plastron = mesh(new THREE.CylinderGeometry(1.32, 1.32, 1.0, 40, 1, true, -.5, 1.0), toon(PAL.salopette).clone(), torse); plastron.material.side = THREE.DoubleSide; plastron.scale.z = .84; plastron.position.y = 2.55;
  const surp = new THREE.Mesh(new THREE.TorusGeometry(1.0, .02, 6, 40, 1.0), plat(PAL.couture)); surp.rotation.set(Math.PI / 2, 0, Math.PI / 2 - .5); surp.scale.set(1.34, 1.34 * .84, 1); surp.position.y = 2.98; torse.add(surp);
  const poche = mesh(new THREE.BoxGeometry(.52, .34, .06), PAL.salopetteOmbre, torse); poche.position.set(0, 2.45, 1.12); poche.rotation.x = -.1;
  const crayon = mesh(cap(.035, .32), 0xe8b23a, torse, false); crayon.position.set(-.14, 2.7, 1.13); crayon.rotation.z = .15;
  const cle = mesh(new THREE.BoxGeometry(.08, .48, .05), new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: .8, roughness: .35 }), torse, false); cle.position.set(.13, 2.66, 1.15); cle.rotation.z = -.25;
  for (const s of [-1, 1]) {
    const courbe = new THREE.CatmullRomCurve3([new THREE.Vector3(.45 * s, 3.02, 1.03), new THREE.Vector3(.6 * s, 3.45, .7), new THREE.Vector3(.62 * s, 3.62, 0), new THREE.Vector3(.55 * s, 3.3, -.8), new THREE.Vector3(.3 * s, 2.3, -1.06)]);
    torse.add(new THREE.Mesh(new THREE.TubeGeometry(courbe, 40, .085, 8), toon(PAL.salopette)));
    const boucle = mesh(new THREE.BoxGeometry(.24, .2, .06), new THREE.MeshStandardMaterial({ color: PAL.bouton, metalness: .9, roughness: .3 }), torse, false); boucle.position.set(.45 * s, 2.98, 1.08); boucle.rotation.x = -.25;
  }
  // tête, oreilles, cheveux, visage, moustache
  const tete = new THREE.Group(); tete.position.set(0, 4.25, .05); torse.add(tete);
  const crane = mesh(sph(1, 64, 48), PAL.peau, tete); crane.scale.set(1.12, 1.08, 1);
  for (const s of [-1, 1]) { const o = mesh(sph(.27, 24, 16), PAL.peau, tete); o.scale.set(.55, 1, .8); o.position.set(1.08 * s, -.05, 0); }
  for (const s of [-1, 1]) { const pt = mesh(sph(.22, 20, 14), PAL.cheveux, tete); pt.scale.set(.55, 1.1, .7); pt.position.set(1.0 * s, .3, .15); }
  for (let k = -2; k <= 2; k++) { const n = mesh(sph(.24, 20, 14), PAL.cheveux, tete); n.scale.set(1, .7, .7); n.position.set(k * .36, .15, -.82 + Math.abs(k) * .12); }
  const V = creerVisage(K, tete, { peau: PAL.peau, peauOmbre: PAL.peauOmbre, sourcils: PAL.cheveux, yeuxY: .16 });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const m = mesh(sph(.22, 24, 16), PAL.moustache, tete); m.scale.set(1.1, .55, .6); const x = (.12 + k * .17) * s, y = -.42 - k * .05; m.position.set(x, y, V.zf(x, y) + .1); m.rotation.z = -(.15 + k * .2) * s; }
  // casquette
  const casq = new THREE.Group(); casq.position.set(0, .6, -.04); tete.add(casq);
  const dome = mesh(new THREE.SphereGeometry(1.16, 56, 24, 0, Math.PI * 2, 0, Math.PI / 2), PAL.casquette, casq); dome.scale.set(1, .78, 1.02);
  for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(1.165, .012, 4, 40, Math.PI / 2), plat(0x24598f)); c.rotation.set(0, k * Math.PI / 3, Math.PI / 2); c.scale.set(.78, 1, 1.02); casq.add(c); }
  const bord = mesh(new THREE.CylinderGeometry(1.17, 1.17, .14, 56), PAL.casquetteClair, casq); bord.position.y = .03;
  const visiere = mesh(new THREE.CylinderGeometry(.85, .85, .07, 48, 1, false, -Math.PI / 2 - 1.1, 2.2), PAL.casquette, casq); visiere.position.set(0, .02, .78); visiere.scale.set(1, 1, .8); visiere.rotation.x = .12;
  const bt = mesh(sph(.12, 16, 10), PAL.casquetteClair, casq); bt.position.y = .92;
  { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill();
    x.fillStyle = '#2f6fb0'; x.font = '800 92px IS, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M', 64, 70);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const lg = new THREE.Mesh(new THREE.CircleGeometry(.27, 32), new THREE.MeshBasicMaterial({ map: t }));
    lg.position.set(0, .45, .98); lg.rotation.x = -.42; casq.add(lg); }
  // bras et mains articulées, téléphone dans la main droite
  const bras = [-1, 1].map(s => creerBras(K, torse, s, { manche: PAL.tshirt, peau: PAL.peau }));
  const telephone = telephoneEnMain(bras[1], ecranTel);

  const M = wrap(body, scale);
  let etat = { humeur: 'triste', bras: 'bas', tel: false, regardX: 0, regardY: 0 }, cl = false, ouv = 0, T = 0;
  const apply = () => {
    const h = etat.humeur;
    V.regler({ humeur: h, ouverture: ouv, cligne: cl, regardX: etat.regardX || 0, regardY: etat.regardY || 0 });
    tete.rotation.x = h === 'triste' ? .1 : h === 'surpris' ? -.14 : h === 'fier' ? -.12 : -.06;
    poserBras(bras, etat.bras, T);
    telephone.groupe.visible = !!etat.tel;
    // orientation du téléphone selon la pose : contre l'oreille (écran vers l'extérieur) ou face au visage
    if (etat.bras === 'telVoir') { telephone.groupe.position.set(0, -.22, .2); telephone.groupe.rotation.set(-.2, Math.PI, 0); }
    else { telephone.groupe.position.set(0, -.18, .2); telephone.groupe.rotation.set(0, 0, 0); }
  };
  M.pose = p => { etat = { ...etat, ...p }; apply(); };
  M.blink = on => { if (on !== cl) { cl = on; apply(); } };
  M.parle = o => { o = Math.round(Math.max(0, o) * 20) / 20; if (o !== ouv) { ouv = o; apply(); } };
  M.anime = t => { T = t; const b = Math.sin(t * Math.PI * 2 / 2.6); torse.scale.set(1 - .008 * b, 1 + .016 * b, 1 - .008 * b); tete.rotation.z = .03 * Math.sin(t * 1.1); if (etat.bras === 'salut') poserBras(bras, 'salut', t); };
  M.telephone = telephone; M.bras = bras; M.visage = V;
  apply();
  return M;
}

// ── Clients génériques ──
// Même style que Marc, trois profils prêts à l'emploi (personnages fictifs) :
//   'claire' : trentenaire, carré auburn, manteau vert sauge, écharpe moutarde, sac en bandoulière
//   'paul'   : retraité, couronne de cheveux gris, barbe courte blanche, lunettes rondes, gilet beige boutonné
//   'lea'    : étudiante, chignon brun, sweat rose à capuche, jean, baskets blanches
// API identique à Marc : set, pose({ humeur, bras, tel, regardX, regardY }), blink, parle, anime, telephone.
const CLIENTS = {
  claire: { peau: 0xf5cfb3, peauOmbre: 0xe2ac8c, cheveux: 0xa4502c, haut: 0x7f9c86, hautOmbre: 0x6a8571, pantalon: 0x3b4252, chaussure: 0x2a2423, iris: 0x4f7a5a, cils: true, levres: 0xb8484a, taille: .96, rayon: 1.16 },
  paul: { peau: 0xf0c3a2, peauOmbre: 0xd9a17e, cheveux: 0xc9c6c0, haut: 0xd9c4a0, hautOmbre: 0xbfa985, pantalon: 0x6b5443, chaussure: 0x3a2a20, iris: 0x5d7fa3, cils: false, levres: null, taille: .98, rayon: 1.3 },
  lea: { peau: 0xc98e6a, peauOmbre: 0xae7352, cheveux: 0x2e1f18, haut: 0xf2a7b8, hautOmbre: 0xdc8ea0, pantalon: 0x4c6a9a, chaussure: 0xf4f2ee, iris: 0x4a3223, cils: true, levres: 0x9a3f45, taille: .93, rayon: 1.14 },
};
export function makeClient(type = 'claire', scale = .021, { ecranTel = null } = {}) {
  const C = CLIENTS[type] || CLIENTS.claire, K = kit({ trait: PAL.trait }), { mesh, sph, cap, plat } = K;
  const body = new THREE.Group(), torse = new THREE.Group(); body.add(torse); body.scale.setScalar(C.taille);
  creerJambes(K, body, { pantalon: C.pantalon, chaussure: C.chaussure, semelle: type === 'lea' ? 0xdedbd5 : 0x1e1a18, lacets: type === 'paul' ? null : (type === 'lea' ? 0xd9d6d0 : 0x6a625c), revers: type !== 'claire', ecart: .44 });
  const prof = profilTorse({ rayon: C.rayon, pincement: type === 'claire' ? .2 : .1 });
  const haut = mesh(new THREE.LatheGeometry(prof, 64), C.haut, torse); haut.scale.z = .86;
  if (type === 'claire') {   // manteau long : jupe évasée, revers, ceinture nouée, boutons ; écharpe ; sac en bandoulière
    const jupe = mesh(new THREE.CylinderGeometry(1.05, 1.22, 1.0, 48, 1, true), C.haut, torse); jupe.material = jupe.material.clone(); jupe.material.side = THREE.DoubleSide; jupe.position.y = 1.0; jupe.scale.z = .86;
    const ceint = mesh(new THREE.TorusGeometry(1.2, .06, 8, 48), C.hautOmbre, torse); ceint.rotation.x = Math.PI / 2; ceint.scale.y = .86; ceint.position.y = 2.05;
    for (const y of [2.5, 2.0, 1.55]) { const b = mesh(sph(.06, 12, 8), 0x2e2a26, torse, false); b.position.set(.22, y, y > 2.2 ? 1.09 : 1.08); }
    const echarpe = mesh(new THREE.TorusGeometry(.62, .2, 14, 40), 0xe0a93a, torse); echarpe.rotation.x = Math.PI / 2 - .12; echarpe.position.set(0, 3.42, .05); echarpe.scale.set(1, .82, 1);
    const pan = mesh(cap(.17, .55), 0xe0a93a, torse); pan.position.set(.38, 2.95, .86); pan.rotation.set(-.3, 0, .1);
    const sangle = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(.7, 3.45, .3), new THREE.Vector3(0, 2.9, 1.0), new THREE.Vector3(-.95, 2.0, .55)]), 30, .045, 8), K.toon(0x6b3e26)); torse.add(sangle);
    const sac = mesh(new THREE.BoxGeometry(.6, .45, .2), 0x8a5236, torse); sac.position.set(-1.12, 1.75, .3); sac.rotation.set(0, -.5, .08);
  } else if (type === 'paul') {   // gilet boutonné en V sur chemise bleu ciel, poches
    const v = mesh(new THREE.ConeGeometry(.26, .55, 3, 1, false), 0x9fbbd8, torse); v.rotation.x = Math.PI; v.position.set(0, 3.12, 1.0); v.scale.set(1, 1, .2);
    for (let k = 0; k < 4; k++) { const b = mesh(sph(.05, 12, 8), 0x6b5443, torse, false); b.position.set(0, 2.62 - k * .32, 1.12 - k * .015); }
    for (const s of [-1, 1]) { const p = mesh(new THREE.BoxGeometry(.4, .3, .05), C.hautOmbre, torse); p.position.set(.5 * s, 1.75, 1.02); p.rotation.y = .4 * s; }
  } else {   // sweat à capuche : capuche roulée, poche kangourou, cordons
    const capuche = mesh(new THREE.TorusGeometry(.66, .24, 14, 40), C.hautOmbre, torse); capuche.rotation.x = Math.PI / 2 + .35; capuche.position.set(0, 3.38, -.25);
    const poche = mesh(new THREE.BoxGeometry(1.1, .5, .08), C.hautOmbre, torse); poche.position.set(0, 1.75, 1.1); poche.rotation.x = -.15;
    for (const s of [-1, 1]) { const c = mesh(cap(.025, .5), 0xffffff, torse, false); c.position.set(.2 * s, 3.0, 1.05); }
  }
  // tête
  const tete = new THREE.Group(); tete.position.set(0, 4.22, .05); torse.add(tete);
  const crane = mesh(sph(1, 64, 48), C.peau, tete); crane.scale.set(1.08, 1.1, 1);
  for (const s of [-1, 1]) { const o = mesh(sph(.25, 24, 16), C.peau, tete); o.scale.set(.55, 1, .8); o.position.set(1.04 * s, -.08, 0); }
  const V = creerVisage(K, tete, { RX: 1.08, RY: 1.1, peau: C.peau, peauOmbre: C.peauOmbre, iris: C.iris, sourcils: type === 'paul' ? 0x8f8b85 : C.cheveux, cils: C.cils, levres: C.levres, nez: type === 'paul' ? 'rond' : 'fin', boucheY: -.62 });
  if (type === 'claire') {   // carré auburn avec frange
    const masse = mesh(new THREE.SphereGeometry(1.14, 56, 40, 0, Math.PI * 2, 0, Math.PI * .5), C.cheveux, tete); masse.scale.set(1.02, 1.0, 1.02); masse.position.y = .12; masse.rotation.x = -.5;
    const nuque = mesh(sph(1.1, 48, 32), C.cheveux, tete); nuque.scale.set(1.06, .95, .72); nuque.position.set(0, -.12, -.42);
    for (const s of [-1, 1]) { const m = mesh(cap(.3, .7), C.cheveux, tete); m.position.set(1.0 * s, -.22, -.12); m.rotation.z = .1 * s; }
    const frange = mesh(new THREE.CylinderGeometry(.86, .98, .3, 40, 1, false, -1.2, 2.4), C.cheveux, tete); frange.position.set(0, .86, .02); frange.rotation.x = -.3; frange.scale.z = .95;
  } else if (type === 'paul') {   // couronne grise, crâne dégarni, barbe courte, lunettes rondes
    const couronne = mesh(new THREE.TorusGeometry(.95, .2, 12, 40, Math.PI * 1.3), C.cheveux, tete); couronne.rotation.set(Math.PI / 2, 0, -Math.PI * .15 - Math.PI / 2 + Math.PI); couronne.position.y = .05; couronne.rotation.z = Math.PI * .85;
    const barbe = mesh(new THREE.SphereGeometry(1, 48, 32, Math.PI * .1, Math.PI * .8, Math.PI * .62, Math.PI * .38), C.cheveux, tete); barbe.scale.set(1.12, 1.14, 1.1); barbe.position.y = -.02;
    const moust = mesh(cap(.1, .42), C.cheveux, tete); moust.rotation.z = Math.PI / 2; moust.position.set(0, -.42, V.zf(0, -.42) + .07);
    const monture = new THREE.MeshStandardMaterial({ color: 0x2b2420, roughness: .4 });
    for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.TorusGeometry(.27, .03, 10, 32), monture); v.position.set(.36 * s, .22, V.zf(.36, .22) + .13); tete.add(v);
      const br = new THREE.Mesh(cap(.025, .7), monture); br.rotation.x = Math.PI / 2; br.position.set(.66 * s, .25, -.05 + V.zf(.36, .22) * .4); tete.add(br); }
    const pont = new THREE.Mesh(new THREE.TorusGeometry(.1, .025, 6, 12, Math.PI), monture); pont.position.set(0, .26, V.zf(0, .26) + .14); tete.add(pont);
  } else {   // chignon brun et mèches
    const masse = mesh(new THREE.SphereGeometry(1.13, 56, 40, 0, Math.PI * 2, 0, Math.PI * .5), C.cheveux, tete); masse.scale.set(1.01, 1.0, 1.01); masse.position.y = .12; masse.rotation.x = -.55;
    const chignon = mesh(sph(.48, 32, 24), C.cheveux, tete); chignon.position.set(0, 1.18, -.25);
    const elastique = mesh(new THREE.TorusGeometry(.34, .06, 8, 24), 0xf2c14e, tete, false); elastique.rotation.x = Math.PI / 2 - .3; elastique.position.set(0, .98, -.2);
    for (const s of [-1, 1]) { const m = mesh(cap(.11, .5), C.cheveux, tete); m.position.set(.95 * s, .05, .3); m.rotation.z = .15 * s; }
  }
  const bras = [-1, 1].map(s => creerBras(K, torse, s, { epaule: [type === 'claire' ? 1.06 : 1.12, 3.05, .05], manche: C.haut, peau: C.peau, longueManche: true, avantBras: C.hautOmbre }));
  const telephone = telephoneEnMain(bras[1], ecranTel, type === 'lea' ? 'titane-blanc' : type === 'paul' ? 'titane-naturel' : 'titane-desert');
  const M = wrap(body, scale);
  let etat = { humeur: 'neutre', bras: 'bas', tel: false, regardX: 0, regardY: 0 }, cl = false, ouv = 0, T = 0;
  const apply = () => { V.regler({ humeur: etat.humeur, ouverture: ouv, cligne: cl, regardX: etat.regardX || 0, regardY: etat.regardY || 0 });
    tete.rotation.x = etat.humeur === 'triste' ? .16 : etat.humeur === 'surpris' ? -.12 : -.05; poserBras(bras, etat.bras, T); telephone.groupe.visible = !!etat.tel;
    if (etat.bras === 'telVoir') { telephone.groupe.position.set(0, -.22, .2); telephone.groupe.rotation.set(-.2, Math.PI, 0); } else { telephone.groupe.position.set(0, -.18, .2); telephone.groupe.rotation.set(0, 0, 0); } };
  M.pose = p => { etat = { ...etat, ...p }; apply(); };
  M.blink = on => { if (on !== cl) { cl = on; apply(); } };
  M.parle = o => { o = Math.round(Math.max(0, o) * 20) / 20; if (o !== ouv) { ouv = o; apply(); } };
  M.anime = t => { T = t; const b = Math.sin(t * Math.PI * 2 / 2.9 + 1); torse.scale.set(1 - .008 * b, 1 + .016 * b, 1 - .008 * b); tete.rotation.z = .03 * Math.sin(t * 1.3 + .5); if (etat.bras === 'salut') poserBras(bras, 'salut', t); };
  M.telephone = telephone; M.bras = bras; M.visage = V;
  apply();
  return M;
}

// la cloche d'appel : vraie cloche dorée (profil tourné), battant, anse ; brillance métallique
export function makeBell(scale = .03) {
  const g = new THREE.Group();
  const prof = []; for (let i = 0; i <= 30; i++) { const t = i / 30, y = t * 1.6; prof.push(new THREE.Vector2(.18 + .82 * (1 - t) ** 2.2 + .12 * Math.sin(Math.PI * t) + (t < .06 ? .08 * (1 - t / .06) : 0), y)); }
  prof.push(new THREE.Vector2(0, 1.68));
  const or = new THREE.MeshPhysicalMaterial({ color: 0xe3b23c, metalness: 1, roughness: .22, clearcoat: .6, envMapIntensity: 2.4 });
  const cl = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), or); cl.material.side = THREE.DoubleSide; g.add(cl);
  const anse = new THREE.Mesh(new THREE.TorusGeometry(.2, .06, 12, 24), or); anse.position.y = 1.82; g.add(anse);
  const bat = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0x8a6a2a, metalness: 1, roughness: .35 })); bat.position.y = -.05; g.add(bat);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return wrap(g, scale);
}
