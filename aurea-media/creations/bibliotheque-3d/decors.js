// Décors d'artisan (mètres réels, posés sur y = 0) : vitrine de commerce vue de la rue, camionnette d'artisan stylisée, comptoir de boutique.
//
//   const v = creerVitrine({ nom: 'MARC PLOMBERIE', tel: '06 12 34 56 78' });   v.allumer(k)  // intérieur éclairé 0 … 1
//   const van = creerCamionnette({ nom: 'MARC PLOMBERIE' });                     van.rouler(t)  // roues qui tournent
//   const c = creerComptoir();
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bloc, rrShape, canevas, texture, hasard, enduit, bois, MAT } from './commun.js';
import { POLICE, picto } from './interface3d.js';
import { CUIVRE, LAITON } from './piece.js';

const ombres = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const peint = (c, r = .45) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: .3, clearcoatRoughness: .4 });
const boite = (w, h, d, m, r = 0) => new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), m);
const pose = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const verre = (op = .16) => new THREE.MeshPhysicalMaterial({ color: '#dfe9f0', roughness: .03, metalness: 0, transparent: true, opacity: op, clearcoat: 1, depthWrite: false, envMapIntensity: 2.4 });

// ─── Vitrine de commerce ────────────────────────────────────────────────────────────────────────────────────
// façade en pierre, devanture peinte (couleur), enseigne en lettres dorées, store banne rayé à lambrequin festonné,
// grande vitrine (intérieur chaleureux suggéré : étagères, comptoir, suspensions), porte vitrée, adhésifs sur la vitre, trottoir et bordure.
export function creerVitrine({ nom = 'MARC PLOMBERIE', sous = 'Dépannage · Chauffage · Salle de bain', tel = '06 12 34 56 78', couleur = '#1f3b57', store = '#c8372d', largeur = 3.2, renderer = null } = {}) {
  const g = new THREE.Group(); g.name = 'vitrine'; const H = 3.4, hRdc = 2.55;
  // façade : pierre de taille en enduit, joints horizontaux
  const [cp, xp] = canevas(1024, 1024); xp.drawImage(enduit(1024, [226, 212, 190]), 0, 0); xp.fillStyle = 'rgba(120,100,80,.25)'; for (let y = 0; y < 1024; y += 64) xp.fillRect(0, y, 1024, 3);
  for (let y = 0, k = 0; y < 1024; y += 64, k++) for (let xx = (k % 2) * 90; xx < 1024; xx += 180) xp.fillRect(xx, y, 3, 64);
  const tp = texture(cp, renderer); tp.wrapS = tp.wrapT = THREE.RepeatWrapping; tp.repeat.set(largeur / 1.6, H / 1.6);
  const pierreM = new THREE.MeshStandardMaterial({ map: tp, roughness: .92 }), LF = largeur + .6;
  for (const s of [-1, 1]) g.add(pose(boite(.3, H, .3, pierreM), s * (LF / 2 - .15), H / 2, -.15));
  g.add(pose(boite(LF, H - hRdc - .55, .3, pierreM), 0, (H + hRdc + .55) / 2, -.15));
  // devanture en bois peint qui encadre la vitrine et la porte
  const dv = peint(couleur, .38), lv = largeur, ep = .12;
  g.add(pose(boite(lv, .55, ep, dv, .01), 0, hRdc + .275, ep / 2));                       // bandeau d'enseigne
  for (const s of [-1, 1]) g.add(pose(boite(.16, hRdc, ep, dv, .01), s * (lv / 2 - .08), hRdc / 2, ep / 2));   // pilastres
  g.add(pose(boite(lv, .42, ep, dv, .01), 0, .21, ep / 2));                               // soubassement
  for (const x of [-lv * .3, lv * .02]) g.add(pose(boite(lv * .28, .24, .02, peint(couleur, .3), .006), x, .21, ep + .008));   // panneaux moulurés du soubassement
  // enseigne : lettres dorées peintes sur le bandeau
  const [ce, xe] = canevas(2400, 400); xe.fillStyle = '#c9a24e'; xe.font = `800 170px ${POLICE}`; xe.textAlign = 'center'; xe.textBaseline = 'middle'; xe.letterSpacing = '18px'; xe.fillText(nom, 1200, 175);
  xe.font = `600 64px ${POLICE}`; xe.letterSpacing = '4px'; xe.fillStyle = '#efe6d2'; xe.fillText(sous, 1200, 315);
  const enseigne = pose(new THREE.Mesh(new THREE.PlaneGeometry(lv - .3, .5), new THREE.MeshPhysicalMaterial({ map: texture(ce, renderer), transparent: true, metalness: .6, roughness: .3, depthWrite: false })), 0, hRdc + .275, ep + .002); g.add(enseigne);
  // vitrine et porte : châssis, vitrage, poignée
  const xPorte = lv / 2 - .16 - .45, lVit = lv - .32 - .9 - .08, xVit = -lv / 2 + .16 + lVit / 2, yb = .42, hv = hRdc - yb;
  const chassis = peint('#14171b', .4);
  g.add(pose(boite(lVit, .05, .06, chassis), xVit, yb + .025, .07), pose(boite(lVit, .05, .06, chassis), xVit, hRdc - .025, .07));
  g.add(pose(boite(.06, hv, .06, chassis), xVit + lVit / 2 + .03, yb + hv / 2, .07));
  const vitre = pose(new THREE.Mesh(new THREE.PlaneGeometry(lVit, hv - .1), verre(.14)), xVit, yb + hv / 2, .075); vitre.renderOrder = 2; g.add(vitre);
  // adhésifs sur la vitre
  const [ca, xa] = canevas(1600, 1300); xa.fillStyle = '#ffffff'; xa.textAlign = 'center'; xa.font = `800 120px ${POLICE}`; xa.fillText('DEVIS GRATUIT', 800, 900);
  xa.font = `700 86px ${POLICE}`; xa.fillText(tel, 800, 1040); picto(xa, 'appel', 800, 1160, 90, '#ffffff'); xa.strokeStyle = 'rgba(255,255,255,.9)'; xa.lineWidth = 8; xa.strokeRect(330, 790, 940, 300);
  const adh = pose(new THREE.Mesh(new THREE.PlaneGeometry(lVit * .9, (hv - .1) * .9), new THREE.MeshBasicMaterial({ map: texture(ca, renderer), transparent: true, depthWrite: false })), xVit, yb + hv / 2, .077); g.add(adh);
  // porte vitrée
  const porte = new THREE.Group(); porte.position.set(xPorte, 0, .07); g.add(porte);
  porte.add(pose(boite(.9, .1, .05, chassis), 0, .05, 0), pose(boite(.9, .08, .05, chassis), 0, hRdc - .04, 0));
  for (const s of [-1, 1]) porte.add(pose(boite(.08, hRdc, .05, chassis), s * .41, hRdc / 2, 0));
  const vp = pose(new THREE.Mesh(new THREE.PlaneGeometry(.74, hRdc - .2), verre(.16)), 0, hRdc / 2, .004); vp.renderOrder = 2; porte.add(vp);
  const poignee = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .6, 16), LAITON()); poignee.position.set(-.3, 1.05, .05); porte.add(poignee);
  for (const y of [.8, 1.3]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .05, 10), LAITON()); p.rotation.x = Math.PI / 2; p.position.set(-.3, y, .025); porte.add(p); }
  const [co, xo] = canevas(512, 256); xo.fillStyle = '#ffffff'; xo.font = `800 64px ${POLICE}`; xo.textAlign = 'center'; xo.fillText('OUVERT', 256, 120); xo.font = `600 34px ${POLICE}`; xo.fillText('Lun–Sam · 8 h – 19 h', 256, 190);
  porte.add(pose(new THREE.Mesh(new THREE.PlaneGeometry(.34, .17), new THREE.MeshBasicMaterial({ map: texture(co, renderer), transparent: true, depthWrite: false })), .05, 1.5, .006));
  // intérieur suggéré : boîte sombre et chaude derrière la vitrine (mur du fond, étagères, comptoir, suspensions)
  const fond = new THREE.Group(); fond.position.z = -.12; g.add(fond);
  const mI = new THREE.MeshStandardMaterial({ color: '#6b5343', roughness: .9, emissive: '#ffb066', emissiveIntensity: 0 });
  fond.add(pose(boite(lv - .3, hRdc - .1, .02, mI), 0, (hRdc - .1) / 2 + .05, -1.4));
  fond.add(pose(boite(lv - .3, .02, 1.4, new THREE.MeshStandardMaterial({ color: '#4a3a30', roughness: .9 })), 0, .42, -.7));
  for (const s of [-1, 1]) fond.add(pose(boite(.02, hRdc, 1.45, mI), s * (lv / 2 - .15), hRdc / 2, -.7));
  fond.add(pose(boite(lv - .3, .02, 1.45, mI), 0, hRdc + .01, -.7));
  const etag = new THREE.MeshStandardMaterial({ color: '#c9a77e', roughness: .7 });
  for (let k = 0; k < 3; k++) { fond.add(pose(boite(1.4, .03, .25, etag), xVit, 1.0 + k * .42, -1.25));
    for (let i = 0; i < 9; i++) { const h2 = .1 + hasard(i + k * 9) * .16; fond.add(pose(boite(.08 + hasard(i * 3 + k) * .05, h2, .12, new THREE.MeshStandardMaterial({ color: ['#2f6fd1', '#c8372d', '#f2c14e', '#e8e3d8', '#2fb36b'][(i + k) % 5], roughness: .6 })), xVit - .6 + i * .15, 1.015 + k * .42 + h2 / 2, -1.25)); } }
  fond.add(pose(boite(1.1, .95, .5, peint('#8a6a4e', .6), .01), xVit + .3, .42 + .475, -.55));
  const lampes = [];
  for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .5, 6), MAT.plastique('#111')); f.position.set(xVit - .55 + k * .55, hRdc - .3, -.45); fond.add(f);
    const ab = new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), peint('#1d1d1f')); ab.rotation.x = Math.PI; ab.position.set(xVit - .55 + k * .55, hRdc - .52, -.45); ab.scale.y = .7; fond.add(ab);
    const am = new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 10), new THREE.MeshBasicMaterial({ color: '#7a6a55' })); am.position.set(xVit - .55 + k * .55, hRdc - .56, -.45); fond.add(am); lampes.push(am); }
  // store banne : toile rayée inclinée, lambrequin festonné, bras chromés
  const [cs, xs] = canevas(1024, 512); for (let i = 0; i < 16; i++) { xs.fillStyle = i % 2 ? '#f4efe4' : store; xs.fillRect(i * 64, 0, 64, 512); }
  for (let i = 0; i < 6000; i++) { xs.fillStyle = 'rgba(0,0,0,.04)'; xs.fillRect(hasard(i) * 1024, hasard(i * 2) * 512, 2, 1); }
  const ts = texture(cs, renderer); const toileM = new THREE.MeshStandardMaterial({ map: ts, roughness: .85, side: THREE.DoubleSide });
  const av = .95, lS = lv - .1, aS = .38, yA = hRdc + .02;
  const toile = new THREE.Mesh(new THREE.PlaneGeometry(lS, av, 1, 12), toileM); const pt = toile.geometry.attributes.position; for (let i = 0; i < pt.count; i++) pt.setZ(i, Math.sin((pt.getY(i) / av + .5) * Math.PI) * .03); toile.geometry.computeVertexNormals();
  toile.rotation.x = -Math.PI / 2 + aS; toile.position.set(0, yA - Math.sin(aS) * av / 2, ep + Math.cos(aS) * av / 2); g.add(toile);
  const yL = yA - Math.sin(aS) * av, zL = ep + Math.cos(aS) * av;
  const lamb = new THREE.Shape(); lamb.moveTo(-lS / 2, 0); lamb.lineTo(lS / 2, 0); lamb.lineTo(lS / 2, -.16); const nF = 16; for (let i = nF; i > 0; i--) { const x0 = -lS / 2 + i * lS / nF, x1 = x0 - lS / nF; lamb.quadraticCurveTo((x0 + x1) / 2, -.26, x1, -.16); } lamb.closePath();
  const lg = new THREE.ShapeGeometry(lamb, 8), lu = lg.attributes.uv, lp = lg.attributes.position; for (let i = 0; i < lp.count; i++) lu.setXY(i, (lp.getX(i) / lS + .5), (lp.getY(i) + .26) / .26 * .4);
  g.add(pose(new THREE.Mesh(lg, toileM), 0, yL, zL));
  const [cl, xl] = canevas(2048, 160); xl.fillStyle = '#ffffff'; xl.font = `800 92px ${POLICE}`; xl.textAlign = 'center'; xl.textBaseline = 'middle'; xl.fillText(nom, 1024, 84);
  g.add(pose(new THREE.Mesh(new THREE.PlaneGeometry(lS * .7, .09), new THREE.MeshBasicMaterial({ map: texture(cl, renderer), transparent: true, depthWrite: false })), 0, yL - .075, zL + .003));
  for (const s of [-1, 1]) { const bras = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, av * 1.02, 12), MAT.alu('#cfd2d6', .3)); bras.rotation.x = Math.PI / 2 - aS; bras.position.set(s * (lS / 2 - .05), yA - Math.sin(aS) * av / 2 - .02, ep + Math.cos(aS) * av / 2); g.add(bras); }
  g.add(pose(boite(lS, .08, .12, peint('#d6d2ca', .5), .02), 0, yA + .03, ep + .02));
  // trottoir, bordure, caniveau
  const trot = pose(boite(largeur + 1.2, .14, 2.4, new THREE.MeshStandardMaterial({ color: '#b9b4ac', roughness: .9 })), 0, -.07, 1.2); g.add(trot);
  for (let i = 0; i < 12; i++) g.add(pose(boite(.004, .002, 2.4, new THREE.MeshStandardMaterial({ color: '#9f9a92' })), -largeur / 2 - .6 + i * (largeur + 1.2) / 12, .001, 1.2));
  g.add(pose(boite(largeur + 1.2, .16, .2, new THREE.MeshStandardMaterial({ color: '#d2cdc4', roughness: .85 })), 0, -.08, 2.5));
  // pot de buis près de la porte
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.2, .16, .42, 32), peint('#2b2d31', .5)); pot.position.set(lv / 2 + .02, .21, .45); g.add(pot);
  const buis = new THREE.Mesh(new THREE.IcosahedronGeometry(.26, 3), new THREE.MeshStandardMaterial({ color: '#46663a', roughness: .9, flatShading: true })); buis.position.set(lv / 2 + .02, .62, .45); g.add(buis);
  ombres(g); for (const m of [vitre, vp, adh, enseigne]) m.castShadow = false;
  const allumer = k => { mI.emissiveIntensity = .55 * k; for (const l of lampes) l.material.color.set('#7a6a55').lerp(new THREE.Color('#fff1c8'), k); };
  allumer(.6);
  return { groupe: g, allumer, porte };
}

// ─── Camionnette d'artisan stylisée ────────────────────────────────────────────────────────────────────────────
// fourgon compact aux formes arrondies (jouet haut de gamme) : carrosserie laquée, flocage latéral (nom, métier, téléphone),
// pare-brise et vitres teintées, phares, calandre, rétroviseurs, galerie de toit avec échelle, roues à jantes. Avant vers +x.
export function creerCamionnette({ nom = 'MARC PLOMBERIE', metier = 'Plomberie · Chauffage', tel = '06 12 34 56 78', couleur = '#f4f1ea', accent = '#1f3b57', renderer = null } = {}) {
  const g = new THREE.Group(); g.name = 'camionnette'; const L = 4.9, Wd = 1.95, Hc = 1.95, roue = .34, garde = .17;
  const caisse = new THREE.MeshPhysicalMaterial({ color: couleur, roughness: .25, clearcoat: 1, clearcoatRoughness: .08 });
  const noirM = MAT.plastique('#1b1c1f', .6), vitreM = new THREE.MeshPhysicalMaterial({ color: '#1c2a36', roughness: .05, metalness: .2, clearcoat: 1 });
  // profil latéral : capot court, pare-brise incliné, toit haut ; extrudé sur la largeur avec de gros arrondis
  const p = new THREE.Shape(), y0 = garde + .12, R2 = roue + .07, xR = [-L / 2 + .9, L / 2 - .85], al = Math.asin((y0 - roue) / R2);
  p.moveTo(-L / 2, y0); for (const xr of xR) { p.lineTo(xr - R2 * Math.cos(al), y0); p.absarc(xr, roue, R2, Math.PI - al, al, true); } p.lineTo(L / 2 - .2, y0); p.quadraticCurveTo(L / 2, y0, L / 2, y0 + .2); p.lineTo(L / 2, .95);
  p.quadraticCurveTo(L / 2 - .05, 1.12, L / 2 - .5, 1.18); p.lineTo(L / 2 - 1.15, Hc - .08); p.quadraticCurveTo(L / 2 - 1.3, Hc, L / 2 - 1.5, Hc); p.lineTo(-L / 2 + .15, Hc); p.quadraticCurveTo(-L / 2, Hc, -L / 2, Hc - .15); p.closePath();
  const geo = new THREE.ExtrudeGeometry(p, { depth: Wd - .24, bevelEnabled: true, bevelThickness: .12, bevelSize: .1, bevelSegments: 8, curveSegments: 20 }); geo.translate(0, 0, -(Wd - .24) / 2);
  const corps = new THREE.Mesh(geo, caisse); g.add(corps);
  // passages de roue (sombres) et roues
  const roues = [];
  for (const x of [L / 2 - .85, -L / 2 + .9]) for (const s of [-1, 1]) {
    const arc = new THREE.Mesh(new THREE.CylinderGeometry(R2 - .004, R2 - .004, Wd / 2, 32, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: '#1b1c1f', roughness: .8, side: THREE.DoubleSide })); arc.rotation.x = Math.PI / 2; arc.position.set(x, roue, s * Wd / 4); g.add(arc);
    const r = new THREE.Group(); r.position.set(x, roue, s * (Wd / 2 - .12)); g.add(r); roues.push(r);
    const pneu = new THREE.Mesh(new THREE.TorusGeometry(roue * .72, roue * .28, 20, 48), MAT.plastique('#16171a', .85)); r.add(pneu); pneu.scale.z = 1.25;
    const jante = new THREE.Mesh(new THREE.CylinderGeometry(roue * .55, roue * .55, .2, 32), MAT.alu('#c9ccd0', .3)); jante.rotation.x = Math.PI / 2; r.add(jante);
    for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .21, 10), MAT.plastique('#2a2b2e', .4)); b.rotation.x = Math.PI / 2; b.position.set(Math.cos(k * 1.2566) * roue * .3, Math.sin(k * 1.2566) * roue * .3, 0); r.add(b); }
  }
  // vitrages : pare-brise, vitres de cabine
  { const A = new THREE.Vector2(L / 2 - .5, 1.18), B = new THREE.Vector2(L / 2 - 1.15, Hc - .08), d = B.clone().sub(A), lg = d.length(); d.normalize();
    const pb = new THREE.Mesh(new THREE.PlaneGeometry(Wd - .34, lg * .92), vitreM), n = new THREE.Vector3(d.y, -d.x, 0);
    pb.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(d.x, d.y, 0), n)); pb.position.set((A.x + B.x) / 2, (A.y + B.y) / 2, 0).addScaledVector(n, .104); g.add(pb); }
  for (const s of [-1, 1]) { const vs = new THREE.Shape(); vs.moveTo(0, 0); vs.lineTo(.78, 0); vs.lineTo(.2, .62); vs.lineTo(0, .62); vs.closePath();
    const v = new THREE.Mesh(new THREE.ShapeGeometry(vs), vitreM); v.position.set(L / 2 - 1.95, 1.2, s * (Wd / 2 + .005)); if (s < 0) { v.rotation.y = Math.PI; v.position.x += .78; } g.add(v);
    const pc = new THREE.Mesh(new THREE.BoxGeometry(.015, 1.0, .01), noirM); pc.position.set(L / 2 - 1.98, .9, s * (Wd / 2 + .004)); g.add(pc); }
  // flocage latéral (les deux flancs)
  const [cf, xf] = canevas(2048, 640); xf.fillStyle = accent; xf.beginPath(); xf.moveTo(0, 520); xf.bezierCurveTo(700, 420, 1300, 640, 2048, 470); xf.lineTo(2048, 640); xf.lineTo(0, 640); xf.fill();
  xf.fillStyle = '#c9a24e'; xf.fillRect(0, 495, 2048, 10);
  xf.fillStyle = accent; xf.font = `800 150px ${POLICE}`; xf.fillText(nom, 70, 200); xf.font = `600 76px ${POLICE}`; xf.fillStyle = '#6b6f76'; xf.fillText(metier, 74, 300);
  picto(xf, 'appel', 110, 400, 70, accent); xf.fillStyle = accent; xf.font = `800 84px ${POLICE}`; xf.fillText(tel, 170, 430);
  const tf = texture(cf, renderer);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .81), new THREE.MeshPhysicalMaterial({ map: tf, transparent: true, roughness: .25, clearcoat: 1, depthWrite: false }));
    f.position.set(-.45, .78, s * (Wd / 2 + .006)); if (s < 0) f.rotation.y = Math.PI; g.add(f); }
  // face avant : calandre, phares, pare-chocs, plaque
  const cal = pose(boite(.06, .26, Wd - .7, noirM, .02), L / 2 + .09, .62, 0); g.add(cal);
  for (let k = 0; k < 3; k++) g.add(pose(boite(.065, .02, Wd - .76, MAT.alu('#c9ccd0', .3)), L / 2 + .095, .54 + k * .08, 0));
  for (const s of [-1, 1]) { const ph = new THREE.Mesh(new THREE.SphereGeometry(.13, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#fffbe8', emissive: '#fff4d0', emissiveIntensity: .4, roughness: .05, clearcoat: 1 })); ph.scale.set(.35, .75, 1); ph.position.set(L / 2 + .07, .82, s * (Wd / 2 - .3)); g.add(ph);
    const feu = new THREE.Mesh(new THREE.BoxGeometry(.04, .32, .14), new THREE.MeshPhysicalMaterial({ color: '#b3261e', emissive: '#7a0c08', emissiveIntensity: .4, roughness: .1, clearcoat: 1 })); feu.position.set(-L / 2 - .1, 1.0, s * (Wd / 2 - .12)); g.add(feu);
    const retro = new THREE.Group(); retro.position.set(L / 2 - 1.2, 1.25, s * (Wd / 2 + .08)); g.add(retro); retro.add(pose(boite(.06, .04, .14, noirM), 0, 0, -s * .05)); retro.add(pose(boite(.1, .2, .1, caisse, .03), 0, .05, s * .05)); }
  for (const x of [L / 2 + .12, -L / 2 - .1]) g.add(pose(boite(.14, .2, Wd + .04, noirM, .04), x, garde + .12, 0));
  const [cq, xq] = canevas(520, 112); xq.fillStyle = '#fff'; xq.fillRect(0, 0, 520, 112); xq.fillStyle = '#1d3f9a'; xq.fillRect(0, 0, 44, 112); xq.fillStyle = '#16181c'; xq.font = `800 70px ${POLICE}`; xq.textAlign = 'center'; xq.fillText('AM-505-PL', 285, 80);
  const plaqueA = pose(new THREE.Mesh(new THREE.PlaneGeometry(.52, .11), new THREE.MeshBasicMaterial({ map: texture(cq, renderer) })), L / 2 + .195, garde + .12, 0); plaqueA.rotation.y = Math.PI / 2; g.add(plaqueA);
  // galerie de toit et échelle
  const alu = MAT.alu('#c9ccd0', .35);
  for (const s of [-1, 1]) g.add(pose(boite(L - 1.8, .04, .04, alu), -.55, Hc + .12, s * (Wd / 2 - .2)));
  for (let k = 0; k < 5; k++) { g.add(pose(boite(.04, .04, Wd - .36, alu), -L / 2 + .5 + k * .7, Hc + .12, 0)); for (const s of [-1, 1]) g.add(pose(boite(.04, .12, .04, noirM), -L / 2 + .5 + k * .7, Hc + .06, s * (Wd / 2 - .2))); }
  const ech = new THREE.Group(); ech.position.set(-.6, Hc + .17, .25); g.add(ech);
  for (const s of [-1, 1]) ech.add(pose(boite(2.6, .03, .05, alu), 0, 0, s * .2)); for (let k = 0; k < 9; k++) ech.add(pose(new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .4, 10), alu), -1.2 + k * .3, 0, 0).rotateX(Math.PI / 2));
  ombres(g);
  return { groupe: g, rouler: t => { for (const r of roues) r.rotation.z = -t * 2.6; } };
}

// ─── Comptoir de boutique ──────────────────────────────────────────────────────────────────────────────────
// plateau en chêne massif, façade à lames verticales peintes, repose-pied en laiton, terminal de paiement, sonnette,
// présentoir de cartes de visite, petite plante. Face client vers +z.
export function creerComptoir({ longueur = 1.6, couleur = '#1f3b57', renderer = null, nom = 'MARC PLOMBERIE' } = {}) {
  const g = new THREE.Group(); g.name = 'comptoir'; const H = 1.02, P = .6;
  const tb = texture(bois(1024, 'chene'), renderer); tb.wrapS = tb.wrapT = THREE.RepeatWrapping; tb.repeat.set(longueur / 1.2, 1);
  const chene = new THREE.MeshPhysicalMaterial({ map: tb, roughness: .42, clearcoat: .4, clearcoatRoughness: .3 });
  g.add(pose(boite(longueur + .08, .05, P + .06, chene, .012), 0, H - .025, .01));
  g.add(pose(boite(longueur, H - .1, P - .04, peint('#e9e4da', .6)), 0, (H - .1) / 2 + .05, -.02));
  const lame = peint(couleur, .35), n = Math.round(longueur / .07);
  const im = new THREE.InstancedMesh(new RoundedBoxGeometry(.062, H - .16, .03, 2, .012), lame, n), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) im.setMatrixAt(i, M.makeTranslation(-longueur / 2 + .035 + i * (longueur - .07) / (n - 1), (H - .16) / 2 + .1, P / 2 - .02)); g.add(im);
  g.add(pose(boite(longueur + .02, .1, P, MAT.plastique('#1b1c1f', .7)), 0, .05, -.02));
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, longueur - .1, 24), LAITON()); rail.rotation.z = Math.PI / 2; rail.position.set(0, .22, P / 2 + .14); g.add(rail);
  for (const s of [-1, 1]) { const sup = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .14, 12), LAITON()); sup.rotation.x = Math.PI / 2; sup.position.set(s * (longueur / 2 - .15), .22, P / 2 + .07); g.add(sup); }
  // plaque gravée sur la façade
  const [cp, xp] = canevas(1200, 200); xp.fillStyle = '#c9a24e'; xp.font = `800 110px ${POLICE}`; xp.textAlign = 'center'; xp.textBaseline = 'middle'; xp.letterSpacing = '10px'; xp.fillText(nom, 600, 100);
  g.add(pose(new THREE.Mesh(new THREE.PlaneGeometry(.75, .125), new THREE.MeshPhysicalMaterial({ map: texture(cp, renderer), transparent: true, metalness: .7, roughness: .3, depthWrite: false })), 0, H * .68, P / 2 + .0002));
  // terminal de paiement
  const tpe = new THREE.Group(); tpe.position.set(longueur * .28, H, .08); tpe.rotation.set(0, -.35, 0); g.add(tpe);
  const socleT = pose(boite(.085, .02, .17, MAT.plastique('#1d1e21', .4), .008), 0, .01, 0); tpe.add(socleT);
  const tete = new THREE.Group(); tete.position.set(0, .03, -.02); tete.rotation.x = -.45; tpe.add(tete);
  tete.add(pose(boite(.08, .012, .15, MAT.plastique('#1d1e21', .35), .006), 0, 0, 0));
  const [ct, xt] = canevas(256, 160); xt.fillStyle = '#0f1a24'; xt.fillRect(0, 0, 256, 160); xt.fillStyle = '#7fe0a0'; xt.font = `800 46px ${POLICE}`; xt.textAlign = 'center'; xt.fillText('180,00 €', 128, 70); xt.fillStyle = '#c8d3dc'; xt.font = `600 24px ${POLICE}`; xt.fillText('Présentez la carte', 128, 118);
  const ecr = new THREE.Mesh(new THREE.PlaneGeometry(.062, .038), new THREE.MeshBasicMaterial({ map: texture(ct, renderer) })); ecr.rotation.x = -Math.PI / 2; ecr.position.set(0, .0062, -.045); tete.add(ecr);
  for (let i = 0; i < 12; i++) { const t = new THREE.Mesh(new RoundedBoxGeometry(.016, .004, .011, 2, .0018), MAT.plastique(i === 9 ? '#d8462f' : i === 11 ? '#2fb36b' : '#3a3c40', .5)); t.position.set(-.02 + (i % 3) * .02, .007, .0 + Math.floor(i / 3) * .015); tete.add(t); }
  // sonnette de comptoir
  const son = new THREE.Group(); son.position.set(-longueur * .3, H, .16); g.add(son);
  son.add(pose(new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .015, 32), new THREE.MeshPhysicalMaterial({ color: '#1d1d1f', roughness: .3, clearcoat: .8 })), 0, .0075, 0));
  son.add(pose(new THREE.Mesh(new THREE.SphereGeometry(.04, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#e3e6ea', metalness: 1, roughness: .12 })), 0, .015, 0));
  son.add(pose(new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .02, 12), MAT.alu('#cfd2d6', .2)), 0, .062, 0), pose(new THREE.Mesh(new THREE.SphereGeometry(.009, 16, 10), MAT.alu('#cfd2d6', .2)), 0, .074, 0));
  // présentoir de cartes de visite
  const pr = new THREE.Group(); pr.position.set(-longueur * .08, H, .17); pr.rotation.y = .25; g.add(pr);
  pr.add(pose(boite(.1, .025, .045, chene, .004), 0, .0125, 0));
  const [ck, xk] = canevas(512, 300); xk.fillStyle = '#f7f4ee'; xk.fillRect(0, 0, 512, 300); xk.fillStyle = couleur; xk.fillRect(0, 250, 512, 50); xk.fillStyle = '#1d1b16'; xk.font = `800 46px ${POLICE}`; xk.fillText('Marc', 36, 100); xk.font = `600 30px ${POLICE}`; xk.fillStyle = '#6b6f76'; xk.fillText('Plombier · 06 12 34 56 78', 36, 160);
  const carte = new THREE.Mesh(new THREE.BoxGeometry(.085, .055, .002), [0, 1, 2, 3, 4, 5].map(i => i === 4 ? new THREE.MeshStandardMaterial({ map: texture(ck, renderer), roughness: .8 }) : new THREE.MeshStandardMaterial({ color: '#f7f4ee' })));
  for (let k = 0; k < 4; k++) { const c = carte.clone(); c.position.set(0, .045, -.008 + k * .0022); c.rotation.x = -.25; pr.add(c); }
  ombres(g);
  return { groupe: g };
}
