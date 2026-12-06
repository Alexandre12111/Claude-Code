// Interface en 3D (mètres réels) : blocs qui sortent d'un écran, bouton premium, bulles de dialogue et de notification,
// icônes 3D de la série. Tout est face à +z (comme un écran) sauf mention contraire.
//
//   const blocs = blocsEcran(tel, canevasSite, { hero: [12, 94, 316, 232], btn: [12, 646, 316, 64] });
//   blocs.hero.regler({ sortie: .6, echelle: 1, bascule: .1 });   // collé à l'écran quand sortie = 0
//   const b = creerBouton3D({ texte: 'Appeler', icone: 'appel' }); b.appuyer(k); b.lueur(k);
//   const bulle = creerBulle({ texte: '« Allô, Marc Plomberie ? »' }); bulle.suivre(teteMonde, camera, { haut: .3 });
//   const ic = creerIcone('etoile');  // appel, message, etoile, epingle, coeur, euro, coche, croix
import * as THREE from 'three';
import { bloc, rrShape, canevas, MAT } from './commun.js';

const ombres = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
export const POLICE = 'IS, "Instrument Sans", "Helvetica Neue", Arial, sans-serif';
const texCanevas = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const laque = (couleur, o = {}) => new THREE.MeshPhysicalMaterial({ color: couleur, roughness: .22, clearcoat: 1, clearcoatRoughness: .08, ...o });

// uv des faces avant et arrière d'un bloc extrudé : la texture couvre exactement le rectangle (w, h)
function uvCadre(g, w, h) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; }

// couleur moyenne d'une zone du canevas (pour teinter la tranche d'un bloc comme son contenu)
function moyenne(c, [x, y, w, h], sx = 1, sy = 1) {
  const [p, px] = canevas(8, 8); px.drawImage(c, x * sx, y * sy, w * sx, h * sy, 0, 0, 8, 8); const d = px.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4;
  return new THREE.Color(`rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`);
}

// ─── Blocs d'écran ────────────────────────────────────────────────────────────────────────────────────────────
// Découpe des zones du canevas affiché par un appareil (téléphone ou portable de la bibliothèque) et en fait des blocs
// en relief, enfants de la dalle d'affichage : ils suivent l'appareil (inclinaison, ouverture du capot) et tombent
// pile sur leur zone. `zones` : { nom: [x, y, w, h] } en pixels du canevas, ou { nom: { rect, ep, rayon } }.
// Chaque bloc expose regler({ sortie, echelle, bascule, tourne, decalX, decalY, enfonce }) :
//   sortie   0 = posé sur l'écran … 1 = décollé de `hauteur` (m) vers la caméra
//   echelle  plafonnée à 1 par défaut pour ne jamais déborder du bord de l'écran (limite = false pour lever le plafond)
export function blocsEcran(appareil, source, zones, { largeurCanevas = null, hauteurCanevas = null, ep = .003, rayon = .0025, hauteur = .02, finesse = 3 } = {}) {
  const aff = appareil.affichage; aff.geometry.computeBoundingBox(); const bb = aff.geometry.boundingBox;
  const LW = bb.max.x - bb.min.x, LH = bb.max.y - bb.min.y, cx0 = (bb.max.x + bb.min.x) / 2, cy0 = (bb.max.y + bb.min.y) / 2;
  const CW = largeurCanevas || source.width, CH = hauteurCanevas || source.height, sx = source.width / CW, sy = source.height / CH;
  const res = {};
  for (const [nom, z] of Object.entries(zones)) {
    const rect = Array.isArray(z) ? z : z.rect, e = z.ep || ep, r = z.rayon || rayon, [x, y, w, h] = rect;
    const lw = w / CW * LW, lh = h / CH * LH;
    const [c, cx] = canevas(Math.round(w * sx * finesse / Math.max(1, sx)), Math.round(h * sy * finesse / Math.max(1, sy)));
    cx.drawImage(source, x * sx, y * sy, w * sx, h * sy, 0, 0, c.width, c.height);
    const tex = texCanevas(c), g = uvCadre(bloc(lw, lh, e, Math.min(r, lw / 2, lh / 2), Math.min(e * .3, .0008), 4, 16), lw, lh);
    const tranche = new THREE.MeshPhysicalMaterial({ color: moyenne(source, rect, sx, sy).multiplyScalar(.82), roughness: .35, clearcoat: .6, clearcoatRoughness: .2 });
    const face = new THREE.MeshBasicMaterial({ map: tex, toneMapped: true }); face.color.setScalar(.95);
    const m = new THREE.Mesh(g, [face, tranche]); m.castShadow = true; m.name = 'bloc-' + nom; m.visible = false;
    const base = new THREE.Vector3(cx0 + ((x + w / 2) / CW - .5) * LW, cy0 + (.5 - (y + h / 2) / CH) * LH, e / 2 + .0002);
    m.position.copy(base); aff.add(m);
    m.regler = ({ sortie = 0, echelle = 1, bascule = 0, tourne = 0, roule = 0, decalX = 0, decalY = 0, enfonce = 0, limite = true, visible = true } = {}) => {
      m.visible = visible; const s = limite ? Math.min(1, echelle) : echelle;
      m.position.set(base.x + decalX, base.y + decalY, base.z + sortie * hauteur - enfonce * e * .8);
      m.scale.set(s, s, 1 - enfonce * .35); m.rotation.set(bascule, tourne, roule);
    };
    m.cadre = { w: lw, h: lh, base };
    res[nom] = m;
  }
  return res;
}
// efface une zone du canevas (le « trou » laissé quand le bloc s'est envolé) : fond légèrement enfoncé
export function creuserZone(cx, [x, y, w, h], { fond = '#e9e5dd', rayon = 10 } = {}) {
  cx.save(); cx.fillStyle = fond; cx.beginPath(); cx.roundRect(x, y, w, h, rayon); cx.fill();
  const g = cx.createLinearGradient(0, y, 0, y + 18); g.addColorStop(0, 'rgba(0,0,0,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.fill(); cx.restore();
}

// ─── Pictogrammes 2D (pour les textures) ──────────────────────────────────────────────────────────────────────
export function picto(cx, nom, x, y, t, col = '#fff') {
  cx.save(); cx.translate(x, y); cx.scale(t / 100, t / 100); cx.fillStyle = col; cx.strokeStyle = col; cx.lineCap = cx.lineJoin = 'round';
  if (nom === 'appel') {   // combiné
    cx.beginPath(); cx.moveTo(-30, -38); cx.bezierCurveTo(-46, -30, -48, -6, -30, 18); cx.bezierCurveTo(-10, 42, 14, 50, 30, 40); cx.lineTo(38, 26);
    cx.bezierCurveTo(40, 22, 39, 18, 35, 16); cx.lineTo(20, 8); cx.bezierCurveTo(16, 6, 12, 7, 10, 11); cx.lineTo(5, 18); cx.bezierCurveTo(-8, 12, -16, 2, -20, -8);
    cx.lineTo(-13, -14); cx.bezierCurveTo(-9, -16, -8, -20, -10, -24); cx.lineTo(-18, -39); cx.bezierCurveTo(-20, -43, -26, -44, -30, -38); cx.fill();
  } else if (nom === 'message') { cx.beginPath(); cx.ellipse(0, -4, 44, 34, 0, 0, 7); cx.fill(); cx.beginPath(); cx.moveTo(-26, 18); cx.lineTo(-36, 40); cx.lineTo(-6, 26); cx.fill(); }
  else if (nom === 'etoile') { cx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 20 : 46; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r + 4); } cx.closePath(); cx.fill(); }
  else if (nom === 'coche') { cx.lineWidth = 16; cx.beginPath(); cx.moveTo(-32, 2); cx.lineTo(-10, 26); cx.lineTo(34, -24); cx.stroke(); }
  else if (nom === 'croix') { cx.lineWidth = 16; cx.beginPath(); cx.moveTo(-26, -26); cx.lineTo(26, 26); cx.moveTo(26, -26); cx.lineTo(-26, 26); cx.stroke(); }
  else if (nom === 'fleche') { cx.lineWidth = 14; cx.beginPath(); cx.moveTo(-30, 0); cx.lineTo(28, 0); cx.moveTo(8, -22); cx.lineTo(30, 0); cx.lineTo(8, 22); cx.stroke(); }
  cx.restore();
}

// ─── Bouton premium ───────────────────────────────────────────────────────────────────────────────────────────
// pilule laquée (or Aurea par défaut) dans un logement sombre, texte et pictogramme imprimés, reflet de studio sur le dessus.
// Face vers +z, dos à z = 0 : se pose directement sur un écran ou un bloc. appuyer(k) l'enfonce (0 … 1), lueur(k) l'auréole.
export function creerBouton3D({ texte = 'Appeler', icone = 'appel', largeur = .058, hauteur = .0115, couleur = '#f2c14e', encre = '#1d1b16', ep = .0032 } = {}) {
  const g = new THREE.Group(); g.name = 'bouton-3d'; const r = hauteur / 2;
  const logement = new THREE.Mesh(bloc(largeur + .0024, hauteur + .0024, .0012, r + .0012, .0004, 4, 24), new THREE.MeshPhysicalMaterial({ color: '#1c1a17', roughness: .5, clearcoat: .3 }));
  logement.position.z = .0006; g.add(logement);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(largeur * 1.35, hauteur * 2.4), new THREE.MeshBasicMaterial({ map: texCanevas(lueurCanevas()), color: couleur, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  halo.position.z = .0003; g.add(halo);
  const capot = new THREE.Group(); g.add(capot);
  const corps = new THREE.Mesh(bloc(largeur, hauteur, ep, r, ep * .42, 8, 32), laque(couleur, { roughness: .28, clearcoatRoughness: .06, sheen: .3, sheenColor: new THREE.Color('#fff2c8') }));
  corps.position.z = .0012 + ep / 2; capot.add(corps);
  // étiquette : texte et pictogramme sur la face (canevas à 1800 px de large)
  const PX = 1800, PY = Math.round(PX * hauteur / largeur), [c, cx] = canevas(PX, PY), ti = PY * .52;
  cx.font = `800 ${Math.round(PY * .46)}px ${POLICE}`; const tw = cx.measureText(texte).width, tot = (icone ? ti + PY * .22 : 0) + tw, x0 = (PX - tot) / 2;
  if (icone) picto(cx, icone, x0 + ti / 2, PY / 2, ti, encre);
  cx.fillStyle = encre; cx.textBaseline = 'middle'; cx.fillText(texte, x0 + (icone ? ti + PY * .22 : 0), PY / 2 + PY * .03);
  const etiquette = new THREE.Mesh(new THREE.PlaneGeometry(largeur - ep * .8, hauteur - ep * .8), new THREE.MeshStandardMaterial({ map: texCanevas(c), transparent: true, roughness: .4 }));
  etiquette.position.z = .0012 + ep + .00005; capot.add(etiquette);
  // reflet de studio : bande claire sur la moitié haute
  const [rc, rx] = canevas(64, 256), rg = rx.createLinearGradient(0, 0, 0, 256); rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(.12, 'rgba(255,255,255,.55)'); rg.addColorStop(.34, 'rgba(255,255,255,.06)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  rx.fillStyle = rg; rx.fillRect(0, 0, 64, 256);
  const reflet = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(largeur - ep * .5, hauteur - ep * .5, r - ep * .25), 24), new THREE.MeshBasicMaterial({ map: texCanevas(rc), transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  uvCadre(reflet.geometry, largeur - ep * .5, hauteur - ep * .5); reflet.position.z = .0012 + ep + .0001; capot.add(reflet);
  ombres(g); halo.castShadow = reflet.castShadow = etiquette.castShadow = false;
  return {
    groupe: g, capot, dims: { largeur, hauteur, ep: ep + .0012 },
    appuyer: k => { k = Math.max(0, Math.min(1, k)); capot.position.z = -k * ep * .62; capot.scale.set(1 + k * .025, 1 + k * .05, 1); },
    lueur: k => { halo.material.opacity = Math.max(0, Math.min(1, k)) * .8; },
  };
}
function lueurCanevas() { const [c, x] = canevas(256, 128), g = x.createRadialGradient(128, 64, 10, 128, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.save(); x.scale(1, 1); x.translate(0, 0); x.fillStyle = g; x.setTransform(2, 0, 0, 1, -128, 0); x.fillRect(0, 0, 256, 128); x.restore(); return c; }

// ─── Bulles ───────────────────────────────────────────────────────────────────────────────────────────────────
// bulle de dialogue (blanche, queue qui pointe vers la bouche) ou notification (bandeau de verre façon téléphone).
// Repère : face vers +z, la pointe de la queue est à l'origine pour une bulle de dialogue (on la pose sur la tête).
// suivre(teteMonde, camera, { haut, cote }) : se place au-dessus et à côté de la tête, toujours face caméra, sans jamais couvrir le visage.
function texteLignes(cx, texte, maxW) { const mots = texte.split(' '), l = []; let cur = ''; for (const m of mots) { const t = cur ? cur + ' ' + m : m; if (cx.measureText(t).width > maxW && cur) { l.push(cur); cur = m; } else cur = t; } if (cur) l.push(cur); return l; }
export function creerBulle({ texte = 'Allô ?', style = 'dialogue', couleur = '#ffffff', encre = '#1d1b16', taille = .022, largeurMax = .2, titre = 'Nouveau client', app = 'appel', couleurApp = '#34c759', queue = 'gauche' } = {}) {
  const g = new THREE.Group(); g.name = 'bulle-' + style; const corpsG = new THREE.Group(); g.add(corpsG);
  const PXM = 9000, [m0, mx] = canevas(10, 10); mx.font = `800 ${taille * PXM}px ${POLICE}`;
  if (style === 'notification') {
    const W = Math.min(largeurMax, .17), H = .052, R = .012, e = .004;
    const fond = new THREE.Mesh(uvCadre(bloc(W, H, e, R, .0012, 6, 24), W, H), [new THREE.MeshBasicMaterial({ map: texCanevas(notifCanevas(W, H, titre, texte, app, couleurApp, encre)), toneMapped: true }), new THREE.MeshPhysicalMaterial({ color: '#f4f2ee', roughness: .2, clearcoat: 1 })]);
    fond.material[0].color.setScalar(.97); corpsG.add(fond);
    const ic = creerIcone(app, { couleur: couleurApp, pastille: true, taille: .022 }); ic.groupe.position.set(-W / 2 + .018, 0, e / 2 + .001); corpsG.add(ic.groupe);
    g.userData.dims = { W, H }; corpsG.position.set(0, 0, 0);
  } else {
    const lignes = texteLignes(mx, texte, largeurMax * PXM * .86), tw = Math.max(...lignes.map(l => mx.measureText(l).width)) / PXM;
    const W = tw + taille * 1.6, H = lignes.length * taille * 1.25 + taille * 1.1, R = Math.min(H / 2, taille * 1.1), e = .006, Q = taille * .9;
    const s = rrShape(W, H, R), sq = queue === 'gauche' ? -1 : 1;
    // la queue : petite virgule qui part du bas, vers le côté de la tête
    const qs = new THREE.Shape(), bas = -H / 2 + .002, pointe = new THREE.Vector3(sq * (W * .04 - Q * .3), -H / 2 - Q * 1.1, 0);
    qs.moveTo(sq * W * .1, bas); qs.quadraticCurveTo(sq * W * .08, -H / 2 - Q * .5, pointe.x, pointe.y); qs.quadraticCurveTo(sq * W * .22, -H / 2 - Q * .35, sq * W * .3, bas); qs.closePath();
    const geo = new THREE.ExtrudeGeometry([s, qs], { depth: e * .4, bevelEnabled: true, bevelThickness: e * .3, bevelSize: Math.min(e * .3, R * .4), bevelSegments: 6, curveSegments: 28 }); geo.translate(0, 0, -e * .2);
    corpsG.add(new THREE.Mesh(geo, laque(couleur, { roughness: .35, clearcoat: .6, clearcoatRoughness: .2 })));
    const [c, cx] = canevas(Math.round(W * PXM / 2), Math.round(H * PXM / 2)); cx.scale(.5, .5); cx.font = mx.font; cx.fillStyle = encre; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    lignes.forEach((l, i) => cx.fillText(l, W * PXM / 2, H * PXM / 2 + (i - (lignes.length - 1) / 2) * taille * 1.25 * PXM + taille * .05 * PXM));
    const txt = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: texCanevas(c), transparent: true, depthWrite: false })); txt.position.z = e / 2 + .0003; corpsG.add(txt);
    // origine = pointe de la queue
    corpsG.position.copy(pointe).negate();
    g.userData.dims = { W, H, Q };
  }
  ombres(g); g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  const cible = new THREE.Vector3(), cam = new THREE.Vector3(), droite = new THREE.Vector3();
  return {
    groupe: g, dims: g.userData.dims,
    // pop(k) : apparition élastique de 0 à 1, depuis la pointe
    pop: k => { const s = k <= 0 ? 1e-4 : k >= 1 ? 1 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); g.scale.setScalar(Math.max(1e-4, s) * (g.userData.echelle || 1)); g.visible = k > 0; },
    suivre: (tete, camera, { haut = .22, cote = .1, echelle = 1 } = {}) => {
      camera.getWorldPosition(cam); droite.set(1, 0, 0).applyQuaternion(camera.quaternion);
      cible.copy(tete).addScaledVector(droite, cote * (queue === 'gauche' ? 1 : -1)); cible.y += haut;
      g.position.copy(cible); g.quaternion.copy(camera.quaternion); g.userData.echelle = echelle;
    },
  };
}
function notifCanevas(W, H, titre, texte, app, couleurApp, encre) {
  const S = 9000, [c, x] = canevas(Math.round(W * S), Math.round(H * S)), w = c.width, h = c.height;
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fbfaf8'); g.addColorStop(1, '#efece6'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const ix = .036 * S, droite = w - h * .2;
  x.textBaseline = 'alphabetic'; x.fillStyle = '#9aa0a6'; x.font = `700 ${h * .15}px ${POLICE}`; x.fillText(app === 'appel' ? 'TÉLÉPHONE' : app === 'message' ? 'MESSAGES' : 'NOTIFICATION', ix, h * .3);
  x.textAlign = 'right'; x.font = `600 ${h * .15}px ${POLICE}`; x.fillText('maintenant', droite, h * .3); x.textAlign = 'left';
  const ajuste = (txt, taille, poids) => { let f = taille; x.font = `${poids} ${f}px ${POLICE}`; while (x.measureText(txt).width > droite - ix && f > 8) { f -= 2; x.font = `${poids} ${f}px ${POLICE}`; } };
  x.fillStyle = encre; ajuste(titre, h * .23, 800); x.fillText(titre, ix, h * .58);
  x.fillStyle = '#5f646b'; ajuste(texte, h * .19, 600); x.fillText(texte, ix, h * .84);
  return c;
}

// ─── Icônes 3D de la série ───────────────────────────────────────────────────────────────────────────────────
// Volumes gonflés et laqués, lisibles de loin. pastille: true pose le symbole blanc sur un disque coloré (badge d'appli).
// Face vers +z, centrées sur l'origine, `taille` = diamètre approximatif (m). anime(t) : léger flottement.
export const COULEURS_ICONES = { appel: '#34c759', message: '#0a84ff', etoile: '#f2c14e', epingle: '#ea4335', coeur: '#ff3b5c', euro: '#2fb36b', coche: '#34c759', croix: '#e5483f' };
const gonfle = (formes, ep, b) => { const g = new THREE.ExtrudeGeometry(formes, { depth: ep, bevelEnabled: true, bevelThickness: b, bevelSize: b * .9, bevelSegments: 10, curveSegments: 36 }); g.translate(0, 0, -ep / 2); g.computeVertexNormals(); return g; };
const boudin = (pts, r, mat, fermer = false) => {   // trait épais à bouts ronds (tube + sphères aux sommets)
  const g = new THREE.Group(), c = new THREE.CatmullRomCurve3(pts, fermer, 'catmullrom', 0);
  const v = pts.length > 2 ? new THREE.CurvePath() : null;
  if (v) for (let i = 0; i < pts.length - 1; i++) v.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(v || c, 24 * pts.length, r, 24, false), mat));
  for (const p of pts) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat); s.position.copy(p); g.add(s); }
  return g;
};
function formeIcone(nom, T) {   // formes 2D unitaires (taille T)
  const s = new THREE.Shape(), k = T / 100;
  if (nom === 'etoile') { for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 21 : 48) * k; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return [s]; }
  if (nom === 'coeur') { s.moveTo(0, -40 * k); s.bezierCurveTo(-18 * k, -26 * k, -48 * k, -6 * k, -46 * k, 16 * k); s.bezierCurveTo(-44 * k, 40 * k, -12 * k, 46 * k, 0, 24 * k); s.bezierCurveTo(12 * k, 46 * k, 44 * k, 40 * k, 46 * k, 16 * k); s.bezierCurveTo(48 * k, -6 * k, 18 * k, -26 * k, 0, -40 * k); return [s]; }
  if (nom === 'epingle') { s.moveTo(0, -48 * k); s.bezierCurveTo(-10 * k, -30 * k, -36 * k, -6 * k, -36 * k, 14 * k); s.absarc(0, 14 * k, 36 * k, Math.PI, 0, true); s.bezierCurveTo(36 * k, -6 * k, 10 * k, -30 * k, 0, -48 * k);
    const h = new THREE.Path(); h.absarc(0, 14 * k, 14 * k, 0, Math.PI * 2, true); s.holes.push(h); return [s]; }
  if (nom === 'message') { const b = rrShape(88 * k, 66 * k, 30 * k); const q = new THREE.Shape(); q.moveTo(-26 * k, -24 * k); q.quadraticCurveTo(-30 * k, -44 * k, -42 * k, -50 * k); q.quadraticCurveTo(-14 * k, -46 * k, -2 * k, -30 * k); q.closePath(); return [b, q]; }
  if (nom === 'appel') { const p = new THREE.Path(); s.moveTo(-30 * k, 38 * k); s.bezierCurveTo(-46 * k, 30 * k, -48 * k, 6 * k, -30 * k, -18 * k); s.bezierCurveTo(-10 * k, -42 * k, 14 * k, -50 * k, 30 * k, -40 * k); s.lineTo(38 * k, -26 * k);
    s.bezierCurveTo(40 * k, -22 * k, 39 * k, -18 * k, 35 * k, -16 * k); s.lineTo(20 * k, -8 * k); s.bezierCurveTo(16 * k, -6 * k, 12 * k, -7 * k, 10 * k, -11 * k); s.lineTo(5 * k, -18 * k); s.bezierCurveTo(-8 * k, -12 * k, -16 * k, -2 * k, -20 * k, 8 * k);
    s.lineTo(-13 * k, 14 * k); s.bezierCurveTo(-9 * k, 16 * k, -8 * k, 20 * k, -10 * k, 24 * k); s.lineTo(-18 * k, 39 * k); s.bezierCurveTo(-20 * k, 43 * k, -26 * k, 44 * k, -30 * k, 38 * k); return [s]; }
  return null;
}
export function creerIcone(nom, { couleur = null, taille = .05, pastille = false, couleurSymbole = '#ffffff' } = {}) {
  const g = new THREE.Group(); g.name = 'icone-' + nom; const col = couleur || COULEURS_ICONES[nom] || '#f2c14e';
  const T = pastille ? taille * .62 : taille, ep = T * .1, b = T * .09, mat = laque(pastille ? couleurSymbole : col, { roughness: .25 });
  const sym = new THREE.Group(); g.add(sym);
  const formes = formeIcone(nom, T);
  if (formes) sym.add(new THREE.Mesh(gonfle(formes, ep, b), mat));
  else if (nom === 'coche') sym.add(boudin([[-.32, .0], [-.1, -.24], [.34, .24]].map(([x, y]) => new THREE.Vector3(x * T, y * T, 0)), T * .085, mat));
  else if (nom === 'croix') { sym.add(boudin([new THREE.Vector3(-.27 * T, -.27 * T, 0), new THREE.Vector3(.27 * T, .27 * T, 0)], T * .085, mat)); sym.add(boudin([new THREE.Vector3(-.27 * T, .27 * T, 0), new THREE.Vector3(.27 * T, -.27 * T, 0)], T * .085, mat)); }
  else if (nom === 'euro') {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(T * .34, T * .075, 20, 64, Math.PI * 1.55), mat); arc.rotation.z = Math.PI * .225; arc.position.x = T * .06; sym.add(arc);
    for (const a of [Math.PI * .225, Math.PI * 1.775]) { const e = new THREE.Mesh(new THREE.SphereGeometry(T * .075, 20, 14), mat); e.position.set(T * .06 + Math.cos(a) * T * .34, Math.sin(a) * T * .34, 0); sym.add(e); }
    for (const y of [.08, -.1]) sym.add(boudin([new THREE.Vector3(-.4 * T, y * T, 0), new THREE.Vector3(.12 * T, y * T, 0)], T * .06, mat));
  }
  if (pastille) {
    const disque = new THREE.Mesh(bloc(taille, taille, taille * .16, taille * .26, taille * .06, 8, 32), laque(col, { roughness: .2 })); g.add(disque);
    sym.position.z = taille * .08 + ep * .2; sym.scale.z = .45;
  }
  ombres(g);
  return { groupe: g, symbole: sym, anime: t => { sym.rotation.y = Math.sin(t * 1.7) * .12; g.position.y = (g.userData.y0 ?? (g.userData.y0 = g.position.y)) + Math.sin(t * 2.3) * taille * .04; } };
}
