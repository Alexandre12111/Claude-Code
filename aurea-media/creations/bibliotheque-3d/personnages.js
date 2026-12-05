// Bibliothèque 3D Aurea Media : personnages « cartoon » (ombrage en paliers + contour brun), échelle libre.
// Gaspard : le modèle officiel (creations/mascotte-3d/gaspard3d.js). Hauteur du modèle : environ 6 unités (pieds à 0).
// Marc : plombier fictif construit dans le même style que Gaspard (proportions rondes, gros yeux, contour brun).
// Interface commune : root, set({pos, yaw, e, hinge, sq, vis}), blink(bool), pose(objet de pose)
import * as THREE from 'three';
import { creerGaspard } from '../mascotte-3d/gaspard3d.js';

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
// V5 : remodelé au niveau de Gaspard. Visage expressif (iris, double reflet, paupières, sourcils épais, bouche qui s'ouvre avec dents et langue),
// moustache en trois mèches, cheveux sous la casquette, mains à pouce, salopette avec surpiqûres, bretelles et boucles dorées, chaussures de chantier.
const PAL = { peau: 0xf2c4a0, peauOmbre: 0xdca07c, casquette: 0x2f6fb0, casquetteClair: 0x4a86c4, salopette: 0x2c5a94, salopetteOmbre: 0x234a7c, couture: 0xf0b13c,
  tshirt: 0xf0b13c, chaussure: 0x5a3a22, semelle: 0x2a1d14, moustache: 0x6b4226, cheveux: 0x5a361f, oeil: 0xffffff, iris: 0x6b4a2a, pupille: 0x1a120d,
  trait: 0x3a2615, bouton: 0xf2c94c, joue: 0xff8a6b, bouche: 0x5a1e14, langue: 0xe0646a, dents: 0xfffaf0 };

export function makeMarc(scale = .021) {
  const rampe = new THREE.DataTexture(new Uint8Array([105, 182, 255]), 3, 1, THREE.RedFormat); rampe.needsUpdate = true; rampe.minFilter = rampe.magFilter = THREE.NearestFilter;
  const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: rampe });
  const contour = new THREE.MeshBasicMaterial({ color: PAL.trait, side: THREE.BackSide });
  contour.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(normal) * 0.03;'); };
  const mesh = (geo, col, parent, cont = true) => { const m = new THREE.Mesh(geo, typeof col === 'number' ? toon(col) : col); if (cont) { const c = new THREE.Mesh(geo, contour); c.userData.contour = true; m.add(c); } parent.add(m); return m; };
  const sph = (r, w = 48, h = 32) => new THREE.SphereGeometry(r, w, h);
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 12, 28);
  const plat = c => new THREE.MeshBasicMaterial({ color: c });
  const body = new THREE.Group(), torse = new THREE.Group(); body.add(torse);

  // jambes de salopette avec revers, chaussures de chantier (tige arrondie, semelle crantée, lacets)
  for (const s of [-1, 1]) {
    const leg = mesh(cap(.35, .4), PAL.salopette, body); leg.position.set(.48 * s, .7, 0);
    const revers = mesh(new THREE.TorusGeometry(.33, .08, 12, 32), PAL.salopetteOmbre, body); revers.rotation.x = Math.PI / 2; revers.position.set(.48 * s, .42, 0);
    const tige = mesh(sph(.36), PAL.chaussure, body); tige.scale.set(1, .62, 1.38); tige.position.set(.5 * s, .24, .16);
    const sem = mesh(new THREE.CylinderGeometry(.37, .37, .1, 32), PAL.semelle, body); sem.scale.set(1, 1, 1.42); sem.position.set(.5 * s, .05, .17);
    for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(cap(.022, .2), plat(0xf3e6cf)); l.rotation.z = Math.PI / 2; l.position.set(.5 * s, .37 - k * .03, .42 + k * .09); l.rotation.x = -.6; body.add(l); }
  }
  // corps en haricot : t-shirt moutarde, salopette par-dessus (bas du corps et plastron), surpiqûres orange
  const prof = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, y = .75 + t * 2.65; const r = 1.28 * Math.sin(Math.PI * (.12 + .82 * t)) ** .55 * (1 - .12 * t); prof.push(new THREE.Vector2(Math.max(.05, r), y)); }
  const tshirt = mesh(new THREE.LatheGeometry(prof, 64), PAL.tshirt, torse); tshirt.scale.z = .86;
  const profB = prof.filter(p => p.y <= 2.15).map(p => new THREE.Vector2(p.x * 1.035, p.y));
  const bas = mesh(new THREE.LatheGeometry(profB, 64), PAL.salopette, torse); bas.scale.z = .86 * 1.035;
  const rTaille = profB[profB.length - 1].x;
  const ceinture = new THREE.Mesh(new THREE.TorusGeometry(rTaille * 1.0, .025, 8, 64), plat(PAL.couture)); ceinture.rotation.x = Math.PI / 2; ceinture.scale.y = .86; ceinture.position.y = 2.08; torse.add(ceinture);
  // plastron incurvé qui suit le ventre, avec poche, surpiqûre et crayon
  const plas = new THREE.CylinderGeometry(1.32, 1.32, 1.0, 40, 1, true, -.5, 1.0); const plastron = mesh(plas, PAL.salopette, torse); plastron.material.side = THREE.DoubleSide; plastron.scale.z = .84; plastron.position.y = 2.55;
  const surp = new THREE.Mesh(new THREE.TorusGeometry(1.0, .02, 6, 40, 1.0), plat(PAL.couture)); surp.rotation.set(Math.PI / 2, 0, Math.PI / 2 - .5); surp.scale.set(1.34, 1.34 * .84, 1); surp.position.y = 2.98; torse.add(surp);
  const poche = mesh(new THREE.BoxGeometry(.52, .34, .06), PAL.salopetteOmbre, torse); poche.position.set(0, 2.45, 1.12); poche.rotation.x = -.1;
  const crayon = mesh(cap(.035, .32), 0xe8b23a, torse, false); crayon.position.set(-.14, 2.7, 1.13); crayon.rotation.z = .15;
  const cle = mesh(new THREE.BoxGeometry(.08, .48, .05), new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: .8, roughness: .35 }), torse, false); cle.position.set(.13, 2.66, 1.15); cle.rotation.z = -.25;
  // bretelles qui passent par-dessus les épaules, boucles dorées
  for (const s of [-1, 1]) {
    const courbe = new THREE.CatmullRomCurve3([new THREE.Vector3(.45 * s, 3.02, 1.03), new THREE.Vector3(.6 * s, 3.45, .7), new THREE.Vector3(.62 * s, 3.62, 0), new THREE.Vector3(.55 * s, 3.3, -.8), new THREE.Vector3(.3 * s, 2.3, -1.06)]);
    const bret = new THREE.Mesh(new THREE.TubeGeometry(courbe, 40, .085, 8), toon(PAL.salopette)); bret.scale.set(1, 1, .98); torse.add(bret);
    const boucle = mesh(new THREE.BoxGeometry(.24, .2, .06), new THREE.MeshStandardMaterial({ color: PAL.bouton, metalness: .9, roughness: .3 }), torse, false); boucle.position.set(.45 * s, 2.98, 1.08); boucle.rotation.x = -.25;
  }
  // tête
  const tete = new THREE.Group(); tete.position.set(0, 4.25, .05); torse.add(tete);
  const RX = 1.12, RY = 1.08, RZ = 1.0, zf = (x, y) => RZ * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2 - (y / RY) ** 2));
  const crane = mesh(sph(1, 64, 48), PAL.peau, tete); crane.scale.set(RX, RY, RZ);
  for (const s of [-1, 1]) { const o = mesh(sph(.27, 24, 16), PAL.peau, tete); o.scale.set(.55, 1, .8); o.position.set(1.08 * s, -.05, 0); const oi = new THREE.Mesh(sph(.13, 16, 10), toon(PAL.peauOmbre)); oi.scale.set(.4, 1, .6); oi.position.set(.06 * s, 0, .05); o.add(oi); }
  // cheveux : pattes et nuque sous la casquette
  for (const s of [-1, 1]) { const pt = mesh(sph(.22, 20, 14), PAL.cheveux, tete); pt.scale.set(.55, 1.1, .7); pt.position.set(1.0 * s, .3, .15); }
  for (let k = -2; k <= 2; k++) { const n = mesh(sph(.24, 20, 14), PAL.cheveux, tete); n.scale.set(1, .7, .7); n.position.set(k * .36, .15, -.82 + Math.abs(k) * .12); }
  const nez = mesh(sph(.3, 32, 24), PAL.peauOmbre, tete); nez.scale.set(1, .9, 1); nez.position.set(0, -.15, zf(0, -.15) + .12);
  const refletNez = new THREE.Mesh(sph(.07, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); refletNez.position.set(-.1, -.05, zf(0, -.15) + .36); tete.add(refletNez);
  for (const s of [-1, 1]) { const j = new THREE.Mesh(new THREE.CircleGeometry(.22, 24), new THREE.MeshBasicMaterial({ color: PAL.joue, transparent: true, opacity: .4, depthWrite: false })); j.position.set(.64 * s, -.28, zf(.64, -.28) + .01); j.lookAt(j.position.clone().multiplyScalar(2)); tete.add(j); }
  // bouche : un trait (sourire ou moue) et une bouche ouverte (cavité, dents du haut, langue) pour la joie et la parole
  const bouche = new THREE.Group(); bouche.position.set(0, -.7, zf(0, -.7) + .01); tete.add(bouche);
  const trait = new THREE.Mesh(new THREE.TorusGeometry(.22, .045, 10, 32, Math.PI * .75), plat(PAL.bouche)); bouche.add(trait);
  const ouverte = new THREE.Group(); bouche.add(ouverte);
  const cav = new THREE.Mesh(sph(.28, 32, 16), plat(PAL.bouche)); cav.scale.set(1, .6, .3); ouverte.add(cav);
  const langue = new THREE.Mesh(sph(.16, 20, 12), plat(PAL.langue)); langue.scale.set(1.1, .45, .5); langue.position.set(0, -.08, .06); ouverte.add(langue);
  const dents = new THREE.Mesh(new THREE.BoxGeometry(.32, .07, .05), plat(PAL.dents)); dents.position.set(0, .12, .07); ouverte.add(dents);
  // moustache : trois mèches de chaque côté
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const m = mesh(sph(.22, 24, 16), PAL.moustache, tete); m.scale.set(1.1, .55, .6); const x = (.12 + k * .17) * s, y = -.42 - k * .05; m.position.set(x, y, zf(x, y) + .1); m.rotation.z = -(.15 + k * .2) * s; }
  // yeux : blanc, iris brun, pupille, deux reflets ; paupière supérieure qui descend ; sourcils épais
  const yeux = [-1, 1].map(s => {
    const piv = new THREE.Group(); piv.position.set(.36 * s, .22, zf(.36, .22) - .08); tete.add(piv);
    const bl = mesh(sph(.28, 32, 24), PAL.oeil, piv); bl.scale.set(.85, 1.05, .55);
    const regard = new THREE.Group(); piv.add(regard);
    const ir = new THREE.Mesh(sph(.15, 24, 16), plat(PAL.iris)); ir.position.set(.02 * s, -.02, .1); ir.scale.z = .45; regard.add(ir);
    const pu = new THREE.Mesh(sph(.085, 16, 12), plat(PAL.pupille)); pu.position.set(.02 * s, -.02, .14); pu.scale.z = .4; regard.add(pu);
    const r1 = new THREE.Mesh(sph(.045, 10, 8), plat(0xffffff)); r1.position.set(.07 + .02 * s, .05, .17); regard.add(r1);
    const r2 = new THREE.Mesh(sph(.02, 8, 6), plat(0xffffff)); r2.position.set(-.02 + .02 * s, -.08, .17); regard.add(r2);
    const lid = mesh(new THREE.SphereGeometry(.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), PAL.peau, piv, false); lid.scale.set(.88, 1.08, .62); lid.rotation.x = -1.6;
    const sc = mesh(cap(.065, .3), PAL.cheveux, tete, false); sc.rotation.z = Math.PI / 2; sc.position.set(.36 * s, .6, zf(.36, .6) + .04);
    return { piv, lid, sc, s, regard };
  });
  // casquette : calotte, bandeau, visière, bouton, logo M
  const casq = new THREE.Group(); casq.position.set(0, .42, 0); tete.add(casq);
  const dome = mesh(new THREE.SphereGeometry(1.16, 56, 24, 0, Math.PI * 2, 0, Math.PI / 2), PAL.casquette, casq); dome.scale.set(1, .78, 1.02);
  for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(1.165, .012, 4, 40, Math.PI / 2), plat(0x24598f)); c.rotation.set(0, k * Math.PI / 3, Math.PI / 2); c.scale.set(.78, 1, 1.02); casq.add(c); }
  const bord = mesh(new THREE.CylinderGeometry(1.17, 1.17, .14, 56), PAL.casquetteClair, casq); bord.position.y = .03;
  const visiere = mesh(new THREE.CylinderGeometry(.85, .85, .07, 48, 1, false, -Math.PI / 2 - 1.1, 2.2), PAL.casquette, casq); visiere.position.set(0, .02, .78); visiere.scale.set(1, 1, .8); visiere.rotation.x = .12;
  const bt = mesh(sph(.12, 16, 10), PAL.casquetteClair, casq); bt.position.y = .92;
  { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill();
    x.fillStyle = '#2f6fb0'; x.font = '800 92px IS, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M', 64, 70);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const lg = new THREE.Mesh(new THREE.CircleGeometry(.27, 32), new THREE.MeshBasicMaterial({ map: t }));
    lg.position.set(0, .45, .98); lg.rotation.x = -.42; casq.add(lg); }

  // bras : manche courte, avant-bras, main ronde avec pouce et doigts ; téléphone dans la main droite pendant l'appel
  const bras = [-1, 1].map(s => {
    const ep = new THREE.Group(); ep.position.set(1.12 * s, 3.05, .05); torse.add(ep);
    const manche = mesh(cap(.27, .42), PAL.tshirt, ep); manche.position.y = -.32;
    const coude = new THREE.Group(); coude.position.y = -.8; ep.add(coude);
    const av = mesh(cap(.2, .48), PAL.peau, coude); av.position.y = -.32;
    const main = new THREE.Group(); main.position.y = -.78; coude.add(main);
    const paume = mesh(sph(.27, 28, 20), PAL.peau, main); paume.scale.set(1, 1.05, .8);
    const pouce = mesh(cap(.085, .16), PAL.peau, main); pouce.position.set(-.2 * s, .06, .12); pouce.rotation.z = .9 * s;
    for (let k = 0; k < 3; k++) { const d = mesh(cap(.075, .1), PAL.peau, main, false); d.position.set((k - 1) * .13, -.24, .08); d.rotation.x = .3; }
    return { ep, coude, main, s };
  });
  const tel = mesh(new THREE.BoxGeometry(.42, .78, .09), new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: .3, metalness: .4 }), bras[1].main); tel.position.set(-.05, .2, .2); tel.visible = false;

  const M = wrap(body, scale);
  let etat = { humeur: 'triste', bras: 'bas', tel: false, regardX: 0 }, cl = false, ouv = 0;
  const apply = () => {
    const h = etat.humeur, triste = h === 'triste', joie = h === 'joie';
    trait.visible = !(joie || ouv > .08); ouverte.visible = !trait.visible;
    trait.rotation.z = triste ? Math.PI * .125 : Math.PI + Math.PI * .125; trait.position.y = triste ? -.05 : .03;
    const o = joie ? Math.max(.8, ouv) : ouv; ouverte.scale.set(.8 + .3 * o, .35 + .9 * o, 1);
    for (const y of yeux) { y.sc.rotation.z = Math.PI / 2 + (triste ? .38 : joie ? -.22 : -.12) * y.s; y.sc.position.y = triste ? .58 : joie ? .72 : .66;
      y.lid.rotation.x = cl ? 1.3 : triste ? -.55 : -1.6; y.regard.position.x = .06 * (etat.regardX || 0); }
    tete.rotation.x = triste ? .18 : -.08;
    const [g, d] = bras;
    if (etat.bras === 'haut') { g.ep.rotation.set(0, 0, -2.55); d.ep.rotation.set(0, 0, 2.55); g.coude.rotation.z = -.35; d.coude.rotation.z = .35; }
    else if (etat.bras === 'tel') { g.ep.rotation.set(0, 0, -.25); g.coude.rotation.z = 0; d.ep.rotation.set(-.4, 0, 2.2); d.coude.rotation.set(0, 0, 2.2); }
    else { g.ep.rotation.set(0, 0, -.22); d.ep.rotation.set(0, 0, .22); g.coude.rotation.z = -.1; d.coude.rotation.z = .1; }
    tel.visible = etat.tel;
  };
  M.pose = p => { etat = { ...etat, ...p }; apply(); };
  M.blink = on => { if (on !== cl) { cl = on; apply(); } };
  M.parle = o => { o = Math.round(Math.max(0, o) * 20) / 20; if (o !== ouv) { ouv = o; apply(); } };
  // respiration et léger balancement (à appeler à chaque image)
  M.anime = t => { const b = Math.sin(t * Math.PI * 2 / 2.6); torse.scale.set(1 - .008 * b, 1 + .016 * b, 1 - .008 * b); tete.rotation.z = .03 * Math.sin(t * 1.1); };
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
