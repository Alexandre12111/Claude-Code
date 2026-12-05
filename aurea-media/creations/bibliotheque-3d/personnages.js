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
const PAL = { peau: 0xf2c6a0, peauOmbre: 0xd9a47c, casquette: 0x2f6fb0, salopette: 0x2c5a94, tshirt: 0xf0b13c, chaussure: 0x3a2a20,
  moustache: 0x6b4226, oeil: 0xffffff, pupille: 0x1a120d, trait: 0x3a2615, bouton: 0xf2c94c, joue: 0xff8a6b, bouche: 0x5a1e14 };

export function makeMarc(scale = .021) {
  const rampe = new THREE.DataTexture(new Uint8Array([95, 178, 255]), 3, 1, THREE.RedFormat); rampe.needsUpdate = true; rampe.minFilter = rampe.magFilter = THREE.NearestFilter;
  const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: rampe });
  const contour = new THREE.MeshBasicMaterial({ color: PAL.trait, side: THREE.BackSide });
  contour.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(normal) * 0.035;'); };
  const mesh = (geo, col, parent, cont = true) => { const m = new THREE.Mesh(geo, typeof col === 'number' ? toon(col) : col); if (cont) { const c = new THREE.Mesh(geo, contour); c.userData.contour = true; m.add(c); } parent.add(m); return m; };
  const sph = (r, w = 32, h = 24) => new THREE.SphereGeometry(r, w, h);
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 20);
  const body = new THREE.Group();

  // jambes et chaussures
  for (const s of [-1, 1]) {
    const leg = mesh(cap(.34, .42), PAL.salopette, body); leg.position.set(.48 * s, .62, 0);
    const shoe = mesh(sph(.38), PAL.chaussure, body); shoe.scale.set(1, .55, 1.35); shoe.position.set(.5 * s, .2, .14);
  }
  // corps en haricot : t-shirt moutarde, salopette bleue par-dessus (bas du corps et plastron), bretelles et boutons
  const prof = [];
  for (let i = 0; i <= 24; i++) { const t = i / 24, y = .75 + t * 2.65; const r = 1.28 * Math.sin(Math.PI * (.12 + .82 * t)) ** .55 * (1 - .12 * t); prof.push(new THREE.Vector2(Math.max(.05, r), y)); }
  const torse = mesh(new THREE.LatheGeometry(prof, 40), PAL.tshirt, body); torse.scale.z = .86;
  const profB = prof.filter(p => p.y <= 2.15).map(p => new THREE.Vector2(p.x * 1.035, p.y));
  const bas = mesh(new THREE.LatheGeometry(profB, 40), PAL.salopette, body); bas.scale.z = .86 * 1.035;
  const plastron = mesh(new THREE.BoxGeometry(1.15, .95, .14), PAL.salopette, body); plastron.position.set(0, 2.45, 1.0); plastron.rotation.x = -.12;
  for (const s of [-1, 1]) {
    const bret = mesh(new THREE.BoxGeometry(.2, 1.15, .1), PAL.salopette, body, false); bret.position.set(.47 * s, 2.95, .78); bret.rotation.set(-.55, 0, .12 * s);
    const bt = mesh(sph(.09, 12, 8), PAL.bouton, body, false); bt.position.set(.42 * s, 2.8, 1.08);
  }
  const poche = mesh(new THREE.BoxGeometry(.5, .32, .05), PAL.salopette, body); poche.position.set(0, 2.42, 1.09); poche.rotation.x = -.12;
  const cle = mesh(new THREE.BoxGeometry(.08, .5, .05), new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: .8, roughness: .35 }), body, false); cle.position.set(.12, 2.62, 1.13); cle.rotation.z = -.25;

  // tête
  const tete = new THREE.Group(); tete.position.set(0, 4.25, .05); body.add(tete);
  const RX = 1.12, RY = 1.08, RZ = 1.0, zf = (x, y) => RZ * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2 - (y / RY) ** 2));
  const crane = mesh(sph(1), PAL.peau, tete); crane.scale.set(RX, RY, RZ);
  for (const s of [-1, 1]) { const o = mesh(sph(.26, 16, 12), PAL.peau, tete); o.scale.set(.6, 1, .8); o.position.set(1.08 * s, -.05, 0); }
  const nez = mesh(sph(.27, 20, 16), PAL.peauOmbre, tete); nez.position.set(0, -.18, zf(0, -.18) + .12);
  for (const s of [-1, 1]) { const j = new THREE.Mesh(new THREE.CircleGeometry(.2, 20), new THREE.MeshBasicMaterial({ color: PAL.joue, transparent: true, opacity: .35, depthWrite: false })); j.position.set(.62 * s, -.3, zf(.62, -.3) + .01); j.lookAt(j.position.clone().multiplyScalar(2)); tete.add(j); }
  // moustache : deux virgules brunes
  for (const s of [-1, 1]) { const m = mesh(sph(.3, 20, 14), PAL.moustache, tete); m.scale.set(1.15, .5, .6); m.position.set(.27 * s, -.42, zf(.27, -.42) + .05); m.rotation.z = -.32 * s; }
  // bouche : arc (sourire ou moue)
  const bouche = new THREE.Mesh(new THREE.TorusGeometry(.2, .045, 8, 24, Math.PI * .75), new THREE.MeshBasicMaterial({ color: PAL.bouche })); bouche.position.set(0, -.68, zf(0, -.68) + .02); tete.add(bouche);
  // yeux comme Gaspard : blanc ovale, pupille, reflet, paupière ; sourcils bruns
  const yeux = [-1, 1].map(s => {
    const piv = new THREE.Group(); piv.position.set(.36 * s, .22, zf(.36, .22) - .08); tete.add(piv);
    const bl = mesh(sph(.27, 24, 18), PAL.oeil, piv); bl.scale.set(.85, 1.05, .55);
    const pu = new THREE.Mesh(sph(.13, 16, 12), new THREE.MeshBasicMaterial({ color: PAL.pupille })); pu.position.set(.03 * s, -.02, .12); pu.scale.z = .5; piv.add(pu);
    const re = new THREE.Mesh(sph(.045, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); re.position.set(.07 + .03 * s, .06, .18); piv.add(re);
    const lid = mesh(sph(.285, 24, 18, 0), PAL.peau, piv, false); lid.scale.set(.86, 1.06, .6); lid.visible = false;
    const sc = mesh(cap(.05, .26), PAL.moustache, tete, false); sc.rotation.z = Math.PI / 2; sc.position.set(.36 * s, .6, zf(.36, .6) + .03);
    return { piv, lid, sc, s };
  });
  // casquette : calotte, visière, bouton, lettre
  const casq = new THREE.Group(); casq.position.set(0, .42, 0); tete.add(casq);
  const dome = mesh(new THREE.SphereGeometry(1.16, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), PAL.casquette, casq); dome.scale.set(1, .78, 1.02);
  const bord = mesh(new THREE.CylinderGeometry(1.17, 1.17, .14, 36), PAL.casquette, casq); bord.position.y = .03;
  const visiere = mesh(new THREE.CylinderGeometry(.85, .85, .07, 36, 1, false, -Math.PI / 2 - 1.1, 2.2), PAL.casquette, casq); visiere.position.set(0, .02, .78); visiere.scale.set(1, 1, .8); visiere.rotation.x = .12;
  const bt = mesh(sph(.12, 12, 8), PAL.casquette, casq); bt.position.y = .92;
  { const [cv, c] = [document.createElement('canvas'), null]; cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill();
    x.fillStyle = '#2f6fb0'; x.font = '800 92px IS, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M', 64, 70);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const lg = new THREE.Mesh(new THREE.CircleGeometry(.27, 24), new THREE.MeshBasicMaterial({ map: t }));
    lg.position.set(0, .45, .98); lg.rotation.x = -.42; casq.add(lg); }

  // bras : épaule → avant-bras → main ronde ; le téléphone dans la main droite (visible pendant l'appel)
  const bras = [-1, 1].map(s => {
    const ep = new THREE.Group(); ep.position.set(1.12 * s, 3.05, .05); body.add(ep);
    const haut = mesh(cap(.25, .55), PAL.tshirt, ep); haut.position.y = -.4;
    const coude = new THREE.Group(); coude.position.y = -.82; ep.add(coude);
    const av = mesh(cap(.21, .5), PAL.peau, coude); av.position.y = -.35;
    const main = mesh(sph(.29, 20, 16), PAL.peau, coude); main.position.y = -.78;
    return { ep, coude, main, s };
  });
  const tel = mesh(new THREE.BoxGeometry(.42, .78, .09), new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: .3, metalness: .4 }), bras[1].main); tel.position.set(-.05, .2, .18); tel.visible = false;

  const M = wrap(body, scale);
  let etat = { humeur: 'triste', bras: 'bas', tel: false }, cl = false;
  const apply = () => {
    const triste = etat.humeur === 'triste';
    bouche.rotation.z = triste ? Math.PI * .125 : Math.PI + Math.PI * .125; bouche.position.y = triste ? -.74 : -.66;
    for (const y of yeux) { y.sc.rotation.z = Math.PI / 2 + (triste ? .35 : -.12) * y.s; y.sc.position.y = triste ? .58 : .66; y.lid.visible = cl; y.piv.scale.y = cl ? .25 : 1; }
    tete.rotation.x = triste ? .18 : -.08;
    const [g, d] = bras;
    if (etat.bras === 'haut') { g.ep.rotation.set(0, 0, -2.55); d.ep.rotation.set(0, 0, 2.55); g.coude.rotation.z = -.35; d.coude.rotation.z = .35; }
    else if (etat.bras === 'tel') { g.ep.rotation.set(0, 0, -.25); g.coude.rotation.z = 0; d.ep.rotation.set(-.4, 0, 2.2); d.coude.rotation.set(0, 0, 2.2); }
    else { g.ep.rotation.set(0, 0, -.22); d.ep.rotation.set(0, 0, .22); g.coude.rotation.z = -.1; d.coude.rotation.z = .1; }
    tel.visible = etat.tel;
  };
  M.pose = p => { etat = { ...etat, ...p }; apply(); };
  M.blink = on => { if (on !== cl) { cl = on; apply(); } };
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
