// Pièce complète autour du bureau (mètres réels, dessus du bureau à y = 0, mur du fond à z = murZ) :
// mur en enduit percé d'une grande fenêtre à petits bois, vue sur une rue d'immeubles en pierre au soleil couchant,
// appui de fenêtre en chêne, étagères murales garnies (livres, plantes, objets), horloge, affiche encadrée,
// lampe de bureau articulée, pieds du bureau, parquet en chevrons et grande plante au sol.
//
//   const p = creerPiece({ renderer });  scene.add(p.groupe)              // tout, déjà placé
//   p.lampe.ampoule                                                       // position de l'ampoule (pour une PointLight)
//   p.fenetre                                                             // { x, y0, y1, l } : ouverture, pour placer le soleil
// Chaque élément est aussi exporté seul (creerFenetre, creerVueRue, creerEtagere, creerLivres, creerLampeBureau, creerHorloge,
// creerCadre, creerPlanteSol, creerParquet) pour d'autres décors.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MAT, texture, bois, enduit, canevas, hasard } from './commun.js';

const ombres = (g, recoit = true) => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = recoit; } }); return g; };
const posa = (m, [x, y, z]) => { m.position.set(x, y, z); return m; };
const boite = (w, h, d, mat, r = 0) => new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), mat);
const peint = (couleur = '#f4f1ea') => new THREE.MeshPhysicalMaterial({ color: couleur, roughness: .45, clearcoat: .25, clearcoatRoughness: .5 });
const metalNoir = () => new THREE.MeshPhysicalMaterial({ color: '#1d1d1f', metalness: .6, roughness: .38, clearcoat: .4 });
export const CUIVRE = () => new THREE.MeshPhysicalMaterial({ color: '#c27a4e', metalness: 1, roughness: .28, envMapIntensity: 1.6 });
export const LAITON = () => new THREE.MeshPhysicalMaterial({ color: '#c9a24e', metalness: 1, roughness: .25, envMapIntensity: 1.6 });

// ── vue sur la rue : façades en pierre, balcons en fer forgé, toits en zinc, ciel doré (canevas 2048 × 1280) ──
// ambiance : 'jour' (couchant doré), 'nuit' (ciel bleu nuit, fenêtres allumées, lune) ou 'pluie' (ciel gris, façades mouillées, averse)
export function creerVueRue({ renderer = null, largeur = 7, hauteur = 4.4, graine = 7, ambiance = 'jour' } = {}) {
  const W = 2048, H = 1280, [c, x] = canevas(W, H), allumees = [], pAllume = ambiance === 'nuit' ? .6 : ambiance === 'pluie' ? .38 : .22;
  const CIELS = { jour: ['#8fb3d9', '#e9d3b8', '#f6c38e'], nuit: ['#0b1630', '#26305a', '#4b4468'], pluie: ['#7d8791', '#a4abb2', '#bcc0c2'] };
  const ciel = x.createLinearGradient(0, 0, 0, H * .55); CIELS[ambiance].forEach((col, i) => ciel.addColorStop(i / 2, col));
  x.fillStyle = ciel; x.fillRect(0, 0, W, H);
  // quelques nuages étirés
  for (let i = 0; i < 9; i++) { const cx = hasard(graine + i) * W, cy = 60 + hasard(i + 3) * 220, r = 120 + hasard(i + 5) * 220; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, 'rgba(255,240,225,.45)'); g.addColorStop(1, 'rgba(255,240,225,0)'); x.save(); x.translate(cx, cy); x.scale(2.6, .35); x.translate(-cx, -cy); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); x.restore(); }
  // immeubles : 5 façades de largeurs différentes
  let bx = -40; const pierre = ['#ead9bd', '#e3cfb0', '#efe0c6', '#dcc6a6', '#e8d5b6'];
  for (let b = 0; b < 6 && bx < W; b++) {
    const bw = 360 + hasard(graine + b * 7) * 160, toit = 300 + hasard(b * 3 + graine) * 90, etages = 6;
    const fh = (H - toit) / (etages + .4);
    x.fillStyle = pierre[b % 5]; x.fillRect(bx, toit, bw, H - toit);
    // lumière rasante du couchant : dégradé chaud de gauche à droite
    const lr = x.createLinearGradient(bx, 0, bx + bw, 0); lr.addColorStop(0, 'rgba(255,190,120,.22)'); lr.addColorStop(1, 'rgba(120,90,70,.12)'); x.fillStyle = lr; x.fillRect(bx, toit, bw, H - toit);
    // toit en zinc (mansarde) et cheminées
    x.fillStyle = '#7c8794'; x.beginPath(); x.moveTo(bx - 8, toit + 6); x.lineTo(bx + 26, toit - 120); x.lineTo(bx + bw - 26, toit - 120); x.lineTo(bx + bw + 8, toit + 6); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,.08)'; for (let k = 0; k < bw; k += 22) x.fillRect(bx + k, toit - 118, 2, 122);
    for (let k = 0; k < 2; k++) { const cx = bx + bw * (.25 + .5 * k) - 24; x.fillStyle = '#c4826a'; x.fillRect(cx, toit - 190, 48, 76); x.fillStyle = '#a86a55'; for (let p = 0; p < 3; p++) x.fillRect(cx + 4 + p * 15, toit - 206, 11, 18); }
    // lucarnes
    const nf = Math.max(3, Math.round(bw / 105)), pas = bw / nf;
    for (let k = 0; k < nf; k++) { const wx = bx + pas * (k + .5) - 20; x.fillStyle = '#efe5d3'; x.fillRect(wx - 6, toit - 96, 52, 78); x.fillStyle = '#3c4a5a'; x.fillRect(wx, toit - 86, 40, 62); }
    // étages : bandeaux, hautes fenêtres à volets intérieurs, balcons filants aux 2e et 5e
    for (let e = 0; e < etages; e++) {
      const y0 = toit + 14 + e * fh;
      x.fillStyle = 'rgba(120,95,70,.18)'; x.fillRect(bx, y0 + fh - 10, bw, 5);
      for (let k = 0; k < nf; k++) {
        const wx = bx + pas * (k + .5) - 24, wy = y0 + fh * .16, ww = 48, wh = fh * .66;
        x.fillStyle = '#f3ead8'; x.fillRect(wx - 7, wy - 9, ww + 14, wh + 12);
        const lumiere = hasard(graine + b * 31 + e * 7 + k) < pAllume; if (lumiere) allumees.push([wx, wy, ww, wh]);
        const vg = x.createLinearGradient(0, wy, 0, wy + wh); vg.addColorStop(0, lumiere ? '#f7c886' : '#4c5d70'); vg.addColorStop(1, lumiere ? '#d99a5c' : '#2c3746'); x.fillStyle = vg; x.fillRect(wx, wy, ww, wh);
        x.fillStyle = 'rgba(243,234,216,.9)'; x.fillRect(wx + ww / 2 - 2, wy, 4, wh); x.fillRect(wx, wy + wh * .38, ww, 3); x.fillRect(wx, wy + wh * .7, ww, 3);
        x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(wx + 3, wy + 3, ww * .3, wh * .3);
        if (e === 1 || e === 4) continue;
        x.strokeStyle = '#1c1c1c'; x.lineWidth = 2; x.strokeRect(wx - 6, wy + wh - 22, ww + 12, 22); for (let r = 0; r <= ww + 12; r += 6) { x.beginPath(); x.moveTo(wx - 6 + r, wy + wh - 22); x.lineTo(wx - 6 + r, wy + wh); x.stroke(); }
      }
      if (e === 1 || e === 4) { const yb = y0 + fh * .82; x.fillStyle = '#e9dcc4'; x.fillRect(bx, yb, bw, 10); x.strokeStyle = '#151515'; x.lineWidth = 2.4;
        x.beginPath(); x.moveTo(bx, yb - 30); x.lineTo(bx + bw, yb - 30); x.stroke(); for (let r = 0; r < bw; r += 9) { x.beginPath(); x.moveTo(bx + r, yb - 30); x.lineTo(bx + r, yb); x.stroke(); }
        for (let r = 0; r < bw; r += 45) { x.beginPath(); x.arc(bx + r + 22, yb - 15, 8, 0, 6.28); x.stroke(); } }
    }
    // rez-de-chaussée : boutiques et stores rayés
    const rz = H - fh * .9; x.fillStyle = '#3a3330'; x.fillRect(bx, rz, bw, H - rz);
    const store = ['#b8463a', '#2f6b4f', '#c9a24e', '#33506e'][b % 4];
    for (let k = 0; k < bw; k += 28) { x.fillStyle = (k / 28) % 2 ? store : '#f4efe4'; x.beginPath(); x.moveTo(bx + k, rz - 6); x.lineTo(bx + k + 28, rz - 6); x.lineTo(bx + k + 34, rz + 60); x.lineTo(bx + k + 6, rz + 60); x.fill(); }
    x.fillStyle = 'rgba(255,214,150,.55)'; x.fillRect(bx + 20, rz + 80, bw - 40, H - rz - 90);
    x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(bx + bw - 3, toit - 120, 3, H);
    bx += bw;
  }
  // platane au premier plan à droite : masses de feuillage
  for (let i = 0; i < 70; i++) { const cx = W * .78 + (hasard(i + graine) - .5) * 620, cy = H * .35 + (hasard(i + 40) - .5) * 520, r = 50 + hasard(i + 80) * 90;
    const g = x.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r); const v = hasard(i * 3);
    g.addColorStop(0, v < .5 ? '#9cae5c' : '#86a24f'); g.addColorStop(.7, v < .5 ? '#5f7d3a' : '#4f6c33'); g.addColorStop(1, 'rgba(60,85,40,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 6.28); x.fill(); }
  x.strokeStyle = '#6b5b4a'; x.lineWidth = 26; x.beginPath(); x.moveTo(W * .8, H); x.bezierCurveTo(W * .79, H * .8, W * .82, H * .7, W * .78, H * .5); x.stroke();
  // brume dorée en bas
  if (ambiance === 'jour') { const br = x.createLinearGradient(0, H * .55, 0, H); br.addColorStop(0, 'rgba(255,214,170,0)'); br.addColorStop(1, 'rgba(255,214,170,.18)'); x.fillStyle = br; x.fillRect(0, 0, W, H); }
  if (ambiance === 'nuit') {   // tout s'assombrit, puis les fenêtres allumées rayonnent ; lune et étoiles
    x.fillStyle = 'rgba(8,14,34,.74)'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(255,255,240,${.3 + hasard(i * 9) * .6})`; x.fillRect(hasard(i * 5.1) * W, hasard(i * 7.3) * H * .25, 2, 2); }
    const lx = W * .18, ly = H * .12, lg = x.createRadialGradient(lx, ly, 10, lx, ly, 140); lg.addColorStop(0, 'rgba(255,250,230,.5)'); lg.addColorStop(1, 'rgba(255,250,230,0)'); x.fillStyle = lg; x.fillRect(lx - 140, ly - 140, 280, 280);
    x.fillStyle = '#fbf6e4'; x.beginPath(); x.arc(lx, ly, 34, 0, 6.28); x.fill();
    x.globalCompositeOperation = 'lighter';
    for (const [wx, wy, ww, wh] of allumees) { const g2 = x.createRadialGradient(wx + ww / 2, wy + wh / 2, 4, wx + ww / 2, wy + wh / 2, wh); g2.addColorStop(0, 'rgba(255,170,80,.5)'); g2.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = g2; x.fillRect(wx - wh, wy - wh * .5, ww + 2 * wh, wh * 2);
      x.fillStyle = 'rgba(255,196,120,.85)'; x.fillRect(wx, wy, ww, wh); }
    x.globalCompositeOperation = 'source-over';
    for (const [wx, wy, ww, wh] of allumees) { x.fillStyle = 'rgba(60,40,30,.5)'; x.fillRect(wx + ww / 2 - 2, wy, 4, wh); x.fillRect(wx, wy + wh * .38, ww, 3); }
  }
  if (ambiance === 'pluie') {   // voile gris, nuages bas, chaussée luisante, averse en traits obliques
    x.fillStyle = 'rgba(112,122,132,.42)'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) { const cx = hasard(i * 3.3) * W, cy = hasard(i * 1.7) * 260, r = 160 + hasard(i) * 260, g2 = x.createRadialGradient(cx, cy, 0, cx, cy, r); g2.addColorStop(0, 'rgba(90,98,108,.55)'); g2.addColorStop(1, 'rgba(90,98,108,0)'); x.save(); x.translate(cx, cy); x.scale(2.4, .5); x.translate(-cx, -cy); x.fillStyle = g2; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); x.restore(); }
    for (const [wx, wy, ww, wh] of allumees) { x.fillStyle = 'rgba(255,200,130,.35)'; x.fillRect(wx, wy, ww, wh); }
    x.strokeStyle = 'rgba(225,232,240,.22)'; x.lineWidth = 1.4; for (let i = 0; i < 1400; i++) { const px = hasard(i * 1.13) * W, py = hasard(i * 2.71) * H, l = 18 + hasard(i * 4.1) * 30; x.beginPath(); x.moveTo(px, py); x.lineTo(px - l * .18, py + l); x.stroke(); }
    const sol = x.createLinearGradient(0, H * .9, 0, H); sol.addColorStop(0, 'rgba(200,210,220,0)'); sol.addColorStop(1, 'rgba(200,210,220,.35)'); x.fillStyle = sol; x.fillRect(0, H * .9, W, H * .1);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(largeur, hauteur), new THREE.MeshBasicMaterial({ map: texture(c, renderer), fog: false, toneMapped: true }));
  m.name = 'vue-rue'; return m;
}

// ── fenêtre à la française : dormant, deux vantaux à petits bois (2 × 3 carreaux), poignée en laiton, vitrage ──
export function creerFenetre({ largeur = 1.0, hauteur = .95, couleur = '#f2efe8' } = {}) {
  const g = new THREE.Group(); g.name = 'fenetre'; const m = peint(couleur), b = .055, p = .07;
  // dormant
  g.add(posa(boite(largeur, b, p, m), [0, hauteur - b / 2, 0]));
  g.add(posa(boite(largeur, b, p, m), [0, b / 2, 0]));
  for (const s of [-1, 1]) g.add(posa(boite(b, hauteur, p, m), [s * (largeur / 2 - b / 2), hauteur / 2, 0]));
  // vantaux
  const vl = (largeur - 2 * b) / 2, vh = hauteur - 2 * b, c = .042, pb = .018;
  const verre = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: .04, transparent: true, opacity: .1, clearcoat: 1, depthWrite: false, envMapIntensity: 2 });
  for (const s of [-1, 1]) {
    const v = new THREE.Group(); v.position.set(s * vl / 2, b + vh / 2, .005);
    v.add(posa(boite(vl, c, .05, m), [0, vh / 2 - c / 2, 0]), posa(boite(vl, c * 1.5, .05, m), [0, -vh / 2 + c * .75, 0]));
    v.add(posa(boite(c, vh, .05, m), [-vl / 2 + c / 2, 0, 0]), posa(boite(c, vh, .05, m), [vl / 2 - c / 2, 0, 0]));
    for (const k of [1, 2]) v.add(posa(boite(vl - 2 * c, pb, .03, m), [0, -vh / 2 + c * 1.5 + (vh - c * 2.5) * k / 3, 0]));
    v.add(posa(boite(pb, vh - 2 * c, .03, m), [0, 0, 0]));
    const vitre = new THREE.Mesh(new THREE.PlaneGeometry(vl - 2 * c, vh - 2.5 * c), verre); vitre.position.z = -.004; vitre.renderOrder = 1; vitre.castShadow = false; v.add(vitre);
    g.add(v);
  }
  // espagnolette et poignée en laiton
  const l = LAITON(); const tige = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, vh * .9, 12), m); tige.position.set(.022, b + vh / 2, .035); g.add(tige);
  const poignee = new THREE.Mesh(new THREE.CapsuleGeometry(.007, .07, 4, 12), l); poignee.position.set(.022, b + vh * .5, .05); poignee.rotation.z = .15; g.add(poignee);
  ombres(g); g.children.forEach(o => { if (o.isMesh && o.material === verre) o.castShadow = false; });
  g.traverse(o => { if (o.isMesh && o.material === verre) { o.castShadow = false; o.receiveShadow = false; } });
  return { groupe: g };
}

// ── étagère murale flottante en chêne ──
export function creerEtagere({ renderer = null, largeur = .8, profondeur = .2, ep = .03 } = {}) {
  const tb = texture(bois(1024, 'chene'), renderer); tb.wrapS = tb.wrapT = THREE.RepeatWrapping; tb.repeat.set(largeur / .9, 1);
  const m = new THREE.Mesh(new RoundedBoxGeometry(largeur, ep, profondeur, 3, .004), new THREE.MeshPhysicalMaterial({ map: tb, roughness: .5, clearcoat: .2 }));
  m.castShadow = m.receiveShadow = true; m.position.y = ep / 2; const g = new THREE.Group(); g.name = 'etagere'; g.add(m); return { groupe: g, dessus: ep };
}

// ── rangée de livres debout (InstancedMesh), couleurs sourdes, un livre penché en bout de rangée ──
export function creerLivres({ largeur = .42, graine = 2, palette = ['#2f4858', '#8c5a3c', '#c9b79c', '#5d6b4f', '#b5523b', '#e3d5b8', '#3d3a4b', '#9a7b4f', '#6f8a91'] } = {}) {
  const g = new THREE.Group(); g.name = 'livres'; const geo = new RoundedBoxGeometry(1, 1, 1, 2, .06); const rangs = [];
  let x = 0; while (x < largeur) { const ep = .017 + hasard(graine + x * 91) * .022, h = .15 + hasard(graine + x * 53) * .085, p = .13 + hasard(graine + x * 17) * .045; rangs.push([x + ep / 2, ep, h, p]); x += ep + .0015; }
  const n = rangs.length + 1, inst = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ roughness: .62, clearcoat: .15 }), n), m4 = new THREE.Matrix4(), c = new THREE.Color();
  rangs.forEach(([cx, ep, h, p], i) => { inst.setMatrixAt(i, m4.compose(new THREE.Vector3(cx - largeur / 2, h / 2, 0), new THREE.Quaternion(), new THREE.Vector3(ep, h, p))); inst.setColorAt(i, c.set(palette[Math.floor(hasard(graine + i * 7) * palette.length)])); });
  // livre penché
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -.32)); inst.setMatrixAt(n - 1, m4.compose(new THREE.Vector3(largeur / 2 + .045, .095, 0), q, new THREE.Vector3(.024, .2, .15))); inst.setColorAt(n - 1, c.set('#b5523b'));
  inst.castShadow = inst.receiveShadow = true; g.add(inst);
  // titres : fines bandes dorées sur certains dos
  const bandes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), LAITON(), rangs.length); rangs.forEach(([cx, ep, h, p], i) => bandes.setMatrixAt(i, m4.compose(new THREE.Vector3(cx - largeur / 2, h * (.72 + hasard(i) * .1), p / 2 + .0006), new THREE.Quaternion(), new THREE.Vector3(ep * .7, .006, .001)))); g.add(bandes);
  return { groupe: g };
}

// ── pile de livres couchés ──
export function creerPileLivres({ n = 3, graine = 5 } = {}) {
  const g = new THREE.Group(); let y = 0; const col = ['#e3d5b8', '#2f4858', '#b5523b', '#5d6b4f'];
  for (let i = 0; i < n; i++) { const h = .025 + hasard(graine + i) * .015, w = .2 - i * .015, p = .15 - i * .008; const m = boite(w, h, p, new THREE.MeshPhysicalMaterial({ color: col[i % 4], roughness: .6 }), .003); m.position.set((hasard(i + graine) - .5) * .015, y + h / 2, 0); m.rotation.y = (hasard(i * 3 + graine) - .5) * .25; g.add(m); y += h; }
  return { groupe: ombres(g), dessus: y };
}

// ── lampe de bureau articulée : socle rond, deux bras, abat-jour conique ; ampoule émissive ──
export function creerLampeBureau({ couleur = '#1d1d1f', bras1 = .34, bras2 = .3, a1 = .35, a2 = -1.25, tete = -.9 } = {}) {
  const g = new THREE.Group(); g.name = 'lampe'; const m = metalNoir(); m.color.set(couleur); const l = LAITON();
  const socle = new THREE.Mesh(new THREE.CylinderGeometry(.075, .08, .02, 48), m); socle.position.y = .01; g.add(socle);
  const art = (r) => new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), l);
  const j0 = new THREE.Group(); j0.position.y = .03; g.add(j0); j0.add(art(.014)); j0.rotation.z = a1;
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, bras1, 14), m); b1.position.y = bras1 / 2; j0.add(b1);
  const j1 = new THREE.Group(); j1.position.y = bras1; j0.add(j1); j1.add(art(.013)); j1.rotation.z = a2;
  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, bras2, 14), m); b2.position.y = bras2 / 2; j1.add(b2);
  const j2 = new THREE.Group(); j2.position.y = bras2; j1.add(j2); j2.add(art(.012)); j2.rotation.z = tete;
  const prof = [new THREE.Vector2(.018, 0), new THREE.Vector2(.022, .02), new THREE.Vector2(.065, .11), new THREE.Vector2(.068, .115)];
  const abat = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), m); abat.position.y = .0; abat.rotation.x = Math.PI; j2.add(abat);
  const interieur = new THREE.Mesh(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p.x * .97, p.y)), 48), new THREE.MeshStandardMaterial({ color: '#f1d9a8', side: THREE.BackSide, emissive: '#ffcc80', emissiveIntensity: .4 })); interieur.rotation.x = Math.PI; j2.add(interieur);
  const ampoule = new THREE.Mesh(new THREE.SphereGeometry(.024, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff4dc' })); ampoule.position.y = -.07; j2.add(ampoule);
  ombres(g); ampoule.castShadow = false; interieur.castShadow = false;
  return { groupe: g, ampoule };
}

// ── horloge murale : boîtier en chêne fin, cadran crème, index, aiguilles noires ──
export function creerHorloge({ renderer = null, rayon = .12, heure = 10, minute = 10 } = {}) {
  const g = new THREE.Group(); g.name = 'horloge';
  const [c, x] = canevas(512, 512); x.fillStyle = '#f6f1e7'; x.beginPath(); x.arc(256, 256, 256, 0, 6.28); x.fill();
  for (let i = 0; i < 60; i++) { const a = i / 60 * 6.28, l = i % 5 ? 14 : 34, w = i % 5 ? 3 : 9; x.save(); x.translate(256, 256); x.rotate(a); x.fillStyle = '#222'; x.fillRect(-w / 2, -236, w, l); x.restore(); }
  x.fillStyle = '#7a7a7a'; x.font = '600 26px sans-serif'; x.textAlign = 'center'; x.fillText('AUREA', 256, 340);
  const cadran = new THREE.Mesh(new THREE.CircleGeometry(rayon * .92, 64), new THREE.MeshStandardMaterial({ map: texture(c, renderer), roughness: .6 })); cadran.position.z = .012; g.add(cadran);
  const boitier = new THREE.Mesh(new THREE.TorusGeometry(rayon * .96, rayon * .06, 16, 80), new THREE.MeshPhysicalMaterial({ color: '#b98d5f', roughness: .45, clearcoat: .4 })); boitier.position.z = .014; g.add(boitier);
  const fond = new THREE.Mesh(new THREE.CylinderGeometry(rayon * .95, rayon * .95, .012, 64), new THREE.MeshStandardMaterial({ color: '#efe8da' })); fond.rotation.x = Math.PI / 2; fond.position.z = .006; g.add(fond);
  const aiguille = (l, w, z, col = '#141414', queue = .012) => { const m = boite(w, l, .002, new THREE.MeshStandardMaterial({ color: col })); m.geometry.translate(0, l / 2 - queue, 0); m.position.z = z; g.add(m); return m; };
  const aH = aiguille(rayon * .55, .009, .016), aM = aiguille(rayon * .8, .006, .018), aS = aiguille(rayon * .86, .0025, .02, '#c0392b', .03);
  const axe = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .006, 16), new THREE.MeshStandardMaterial({ color: '#c0392b' })); axe.rotation.x = Math.PI / 2; axe.position.z = .021; g.add(axe);
  // regler(h, m, s) : la trotteuse avance par petits sauts, comme une vraie horloge à quartz
  const regler = (hh, mm, sec = 0) => {
    aS.rotation.z = -(Math.floor(sec) + Math.min(1, (sec % 1) / .12)) / 60 * Math.PI * 2; aM.rotation.z = -(mm + sec / 60) / 60 * Math.PI * 2; aH.rotation.z = -((hh % 12) + (mm + sec / 60) / 60) / 12 * Math.PI * 2; };
  regler(heure, minute, 0);
  const verre = new THREE.Mesh(new THREE.CircleGeometry(rayon * .92, 64), MAT.reflet(.06)); verre.position.z = .022; g.add(verre);
  ombres(g); verre.castShadow = false; return { groupe: g, regler };
}

// ── cadre mural (affiche ou photo) : baguette noire, passe-partout, canevas ──
export function creerCadre({ renderer = null, canevasImage, largeur = .3, hauteur = .4, baguette = '#1d1d1f', passe = .03 } = {}) {
  const g = new THREE.Group(); g.name = 'cadre'; const m = new THREE.MeshPhysicalMaterial({ color: baguette, roughness: .5, clearcoat: .3 }), b = .018, e = .022;
  g.add(posa(boite(largeur, b, e, m), [0, hauteur / 2 - b / 2, 0]), posa(boite(largeur, b, e, m), [0, -hauteur / 2 + b / 2, 0]));
  g.add(posa(boite(b, hauteur, e, m), [-largeur / 2 + b / 2, 0, 0]), posa(boite(b, hauteur, e, m), [largeur / 2 - b / 2, 0, 0]));
  const pp = new THREE.Mesh(new THREE.PlaneGeometry(largeur - 2 * b, hauteur - 2 * b), new THREE.MeshStandardMaterial({ color: '#f7f4ee', roughness: .9 })); pp.position.z = -.004; g.add(pp);
  const img = new THREE.Mesh(new THREE.PlaneGeometry(largeur - 2 * b - 2 * passe, hauteur - 2 * b - 2 * passe), new THREE.MeshStandardMaterial({ map: texture(canevasImage, renderer), roughness: .7 })); img.position.z = -.003; g.add(img);
  const verre = new THREE.Mesh(new THREE.PlaneGeometry(largeur - 2 * b, hauteur - 2 * b), MAT.reflet(.05)); verre.position.z = .006; g.add(verre);
  ombres(g); verre.castShadow = false; return { groupe: g };
}

// ── grande plante au sol (type ficus lyrata) : pot en céramique cannelé, tige, grandes feuilles ovales ──
export function creerPlanteSol({ hauteur = 1.45, graine = 11 } = {}) {
  const g = new THREE.Group(); g.name = 'plante-sol';
  const prof = []; for (let i = 0; i <= 24; i++) { const t = i / 24; prof.push(new THREE.Vector2(.13 + .05 * Math.sin(t * Math.PI * .9), t * .36)); } prof.push(new THREE.Vector2(.16, .36)); prof.push(new THREE.Vector2(.15, .34));
  const pot = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), MAT.ceramique('#ece6dc')); g.add(pot);
  const terre = new THREE.Mesh(new THREE.CircleGeometry(.15, 32), new THREE.MeshStandardMaterial({ color: '#3a2a20', roughness: 1 })); terre.rotation.x = -Math.PI / 2; terre.position.y = .34; g.add(terre);
  const tige = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, .34, 0), new THREE.Vector3(.03, .8, .02), new THREE.Vector3(-.02, hauteur, 0)]), 20, .012, 8), new THREE.MeshStandardMaterial({ color: '#6b5a44', roughness: .9 })); g.add(tige);
  const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.bezierCurveTo(.12, .04, .14, .24, .02, .3); fs.bezierCurveTo(-.06, .32, -.14, .22, -.11, .1); fs.bezierCurveTo(-.09, .04, -.04, .01, 0, 0);
  const fg = new THREE.ShapeGeometry(fs, 16), pp = fg.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i); pp.setZ(i, -Math.abs(x) * .3 + Math.sin(y * 20) * .006); } fg.computeVertexNormals();
  const n = 26, f = new THREE.InstancedMesh(fg, new THREE.MeshPhysicalMaterial({ color: '#3d6334', roughness: .35, clearcoat: .6, clearcoatRoughness: .25, side: THREE.DoubleSide }), n), m4 = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const t = .2 + .8 * i / n, y = .5 + (hauteur - .5) * t, az = i * 2.4 + hasard(i + graine), s = .55 + .5 * hasard(i * 3 + graine);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.9 + hasard(i + 7) * .5, az, 0, 'YXZ')); f.setMatrixAt(i, m4.compose(new THREE.Vector3(Math.cos(az) * .03, y, Math.sin(az) * .03), q, new THREE.Vector3(s, s, s)));
    f.setColorAt(i, c.set('#3d6334').offsetHSL((hasard(i + 5) - .5) * .03, 0, (hasard(i + 9) - .5) * .1)); }
  g.add(f);
  // balance(t) : les feuilles ondulent doucement (courant d'air de la fenêtre)
  const balance = t => { f.rotation.y = .025 * Math.sin(t * .9 + graine); f.rotation.z = .012 * Math.sin(t * 1.3 + graine * 2); f.rotation.x = .01 * Math.sin(t * 1.1); };
  return { groupe: ombres(g), balance };
}

// ── parquet en chevrons (canevas répété) ──
export function creerParquet({ renderer = null, taille = 10 } = {}) {
  const P = 1024, [c, x] = canevas(P, P), lame = [P / 2, P / 8];
  const tons = [[176, 132, 92], [166, 122, 84], [186, 142, 100], [158, 116, 80]];
  x.fillStyle = 'rgb(172,128,88)'; x.fillRect(0, 0, P, P);   // fond bois : pas de trou entre les lames
  for (let r = -2; r < 10; r++) for (let k = -2; k < 10; k++) {
    const t = tons[Math.floor(hasard(r * 13 + k * 7) * 4)], gauche = (r + k) % 2 === 0;
    x.save(); x.translate(k * lame[1] * 2 + (gauche ? 0 : lame[1]), r * lame[1] * 2 + k * lame[1] * 0); x.rotate(gauche ? Math.PI / 4 : -Math.PI / 4);
    x.fillStyle = `rgb(${t})`; x.fillRect(0, 0, lame[0] * .7, lame[1]); x.strokeStyle = 'rgba(60,40,20,.35)'; x.lineWidth = 2; x.strokeRect(0, 0, lame[0] * .7, lame[1]);
    for (let f = 0; f < 6; f++) { x.strokeStyle = 'rgba(90,60,30,.12)'; x.beginPath(); x.moveTo(0, f * lame[1] / 6 + 4); x.lineTo(lame[0] * .7, f * lame[1] / 6 + 4 + hasard(f + r) * 4); x.stroke(); }
    x.restore();
  }
  const t = texture(c, renderer); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(taille / 1.2, taille / 1.2);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(taille, taille), new THREE.MeshPhysicalMaterial({ map: t, roughness: .55, clearcoat: .3, clearcoatRoughness: .4 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
  return m;
}

// ── affiche de l'atelier (canevas) : robinet au trait et nom de l'entreprise ──
export function affichePlomberie(nom = 'PLOMBERIE', sous = 'MARC · DEPUIS 1987') {
  const [c, x] = canevas(600, 800); x.fillStyle = '#1f3a4d'; x.fillRect(0, 0, 600, 800);
  x.strokeStyle = '#e9c98a'; x.lineWidth = 10; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(170, 300); x.lineTo(170, 250); x.quadraticCurveTo(170, 200, 230, 200); x.lineTo(380, 200); x.quadraticCurveTo(440, 200, 440, 260); x.lineTo(440, 330); x.stroke();
  x.beginPath(); x.moveTo(300, 200); x.lineTo(300, 150); x.stroke(); x.beginPath(); x.moveTo(250, 150); x.lineTo(350, 150); x.stroke();
  x.beginPath(); x.moveTo(110, 300); x.lineTo(230, 300); x.stroke();
  x.fillStyle = '#e9c98a'; x.beginPath(); x.moveTo(440, 370); x.quadraticCurveTo(420, 400, 440, 415); x.quadraticCurveTo(460, 400, 440, 370); x.fill();
  x.textAlign = 'center'; x.fillStyle = '#f4ead6'; x.font = '800 74px sans-serif'; x.fillText(nom, 300, 560); x.font = '600 30px sans-serif'; x.fillStyle = '#e9c98a'; x.fillText(sous, 300, 620);
  x.fillRect(220, 660, 160, 4);
  return c;
}

// ── la pièce entière autour d'un bureau (largeur × profondeur, dessus à y = 0, collé au mur) ──
export function creerPiece({ renderer = null, murZ = -.62, bureau = [2.2, .85], hauteurBureau = .74, fenetre = { x: -.28, y0: .1, y1: 1.08, l: 1.04 }, nom = 'PLOMBERIE', sous = 'MARC · DEPUIS 1987', ambiance = 'jour' } = {}) {
  const g = new THREE.Group(); g.name = 'piece'; const ep = .16, sol = -hauteurBureau;
  // mur percé : quatre pans autour de l'ouverture, avec l'épaisseur visible dans l'embrasure
  const tex = (w, h) => { const t = texture(enduit(1024, [229, 222, 211]), renderer); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.6, h / 1.6); return t; };
  const pan = (x0, x1, y0, y1) => { const w = x1 - x0, h = y1 - y0; const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, ep), new THREE.MeshStandardMaterial({ map: tex(w, h), roughness: .95 })); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, murZ - ep / 2); m.name = 'mur'; m.userData.dims = [w, h]; m.castShadow = m.receiveShadow = true; g.add(m); };
  const { x: fx, y0: fy0, y1: fy1, l: fl } = fenetre, X0 = fx - fl / 2, X1 = fx + fl / 2, L = 4.5, HT = 2.6;
  pan(-L, X0, sol, HT); pan(X1, L, sol, HT); pan(X0, X1, sol, fy0); pan(X0, X1, fy1, HT);
  // plinthe
  const plinthe = boite(2 * L, .09, .015, peint('#efebe3')); plinthe.position.set(0, sol + .045, murZ + .0075); g.add(plinthe);
  // fenêtre posée dans l'embrasure, appui de fenêtre en chêne
  const fen = creerFenetre({ largeur: fl, hauteur: fy1 - fy0 }); fen.groupe.position.set(fx, fy0, murZ - ep + .05); g.add(fen.groupe);
  const tb = texture(bois(1024, 'chene'), renderer); tb.wrapS = tb.wrapT = THREE.RepeatWrapping; tb.repeat.set(1.2, 1);
  const appui = new THREE.Mesh(new RoundedBoxGeometry(fl + .12, .03, ep + .06, 3, .006), new THREE.MeshPhysicalMaterial({ map: tb, roughness: .5, clearcoat: .25 })); appui.position.set(fx, fy0 - .015, murZ - ep / 2 + .03); appui.castShadow = appui.receiveShadow = true; g.add(appui);
  // vue : rue en face (loin) ; l'ouverture cadre un morceau de façades et de ciel
  const vue = creerVueRue({ renderer, ambiance }); vue.position.set(fx + .3, .55, murZ - 2.6); g.add(vue);
  // étagères à droite de la fenêtre
  const e1 = creerEtagere({ renderer, largeur: .78 }), e2 = creerEtagere({ renderer, largeur: .78 });
  e1.groupe.position.set(.72, .24, murZ + .1); e2.groupe.position.set(.72, .52, murZ + .1); g.add(e1.groupe, e2.groupe);
  const liv = creerLivres({ largeur: .4, graine: 3 }); liv.groupe.position.set(.56, .24 + .03, murZ + .1); g.add(liv.groupe);
  const pile = creerPileLivres(); pile.groupe.position.set(.95, .27, murZ + .1); g.add(pile.groupe);
  const liv2 = creerLivres({ largeur: .22, graine: 8 }); liv2.groupe.position.set(.98, .52 + .03, murZ + .1); g.add(liv2.groupe);
  // horloge au-dessus des étagères, affiche à gauche de la fenêtre
  const h = creerHorloge({ renderer }); h.groupe.position.set(.72, .86, murZ); g.add(h.groupe);
  const af = creerCadre({ renderer, canevasImage: affichePlomberie(nom, sous), largeur: .3, hauteur: .4 }); af.groupe.position.set(-1.12, .5, murZ + .011); g.add(af.groupe);
  // pieds du bureau (chêne, légèrement fuselés) et parquet
  const tp = texture(bois(1024, 'chene'), renderer); const chene = new THREE.MeshPhysicalMaterial({ map: tp, roughness: .5, clearcoat: .2 });
  const [bl, bp] = bureau; for (const sx of [-1, 1]) for (const sz of [0, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.028, .02, hauteurBureau - .03, 20), chene); p.position.set(sx * (bl / 2 - .07), sol + (hauteurBureau - .03) / 2, murZ + .07 + sz * (bp - .14)); p.castShadow = p.receiveShadow = true; g.add(p); }
  const ceinture = new THREE.Mesh(new THREE.BoxGeometry(bl - .1, .07, bp - .1), chene); ceinture.position.set(0, -.065, murZ + bp / 2); ceinture.castShadow = true; g.add(ceinture);
  const parquet = creerParquet({ renderer }); parquet.position.y = sol; g.add(parquet);
  const ps = creerPlanteSol(); ps.groupe.position.set(1.48, sol, murZ + .3); g.add(ps.groupe);
  // lampe de bureau, côté fenêtre
  const lampe = creerLampeBureau(); lampe.groupe.position.set(-.98, 0, murZ + .2); lampe.groupe.rotation.y = -.5; g.add(lampe.groupe);
  // pluie : gouttes et coulures sur les vitres (plan transparent dans l'ouverture)
  let gouttes = null;
  if (ambiance === 'pluie') { gouttes = new THREE.Mesh(new THREE.PlaneGeometry(fl - .1, fy1 - fy0 - .1), new THREE.MeshPhysicalMaterial({ map: texture(goutteCanevas(), renderer), transparent: true, roughness: .05, clearcoat: 1, depthWrite: false }));
    gouttes.position.set(fx, (fy0 + fy1) / 2, murZ - ep + .05 + .003); g.add(gouttes); }
  if (ambiance === 'nuit') { lampe.ampoule.material.color.set('#fff1d0'); }
  return { groupe: g, lampe, horloge: h, plante: ps, fenetre: { x: fx, y0: fy0, y1: fy1, l: fl }, murZ, etageres: [e1, e2], vue, gouttes, ambiance };
}
// gouttes sur une vitre : perles rondes avec reflet et quelques coulures
export function goutteCanevas(px = 1024, n = 420) {
  const [c, x] = canevas(px, px);
  for (let i = 0; i < n; i++) { const cx = hasard(i * 3.7) * px, cy = hasard(i * 5.3) * px, r = 2 + hasard(i * 1.9) ** 3 * 14;
    if (hasard(i * 8.1) < .12) { const l = 40 + hasard(i) * 160; const g = x.createLinearGradient(cx, cy - l, cx, cy); g.addColorStop(0, 'rgba(220,230,240,0)'); g.addColorStop(1, 'rgba(220,230,240,.35)'); x.fillStyle = g; x.fillRect(cx - r * .35, cy - l, r * .7, l); }
    const g = x.createRadialGradient(cx - r * .3, cy - r * .35, r * .1, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(200,214,228,.28)'); g.addColorStop(1, 'rgba(70,84,100,.42)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 6.28); x.fill(); }
  return c;
}
// éclairage prêt à l'emploi pour la pièce selon son ambiance : soleil derrière la fenêtre (SpotLight), ciel, lampe allumée la nuit.
// Renvoie les lumières pour les animer (par ex. le soleil qui perce après la pluie).
export function eclairerPiece(scene, piece, { ambiance = piece.ambiance || 'jour', echelle = 1 } = {}) {
  const A = { jour: { ciel: ['#fff1dc', '#4a3a2c', .55], soleil: ['#ffd9a8', 7.5], lampe: 0, fond: '#e6dfd4', env: .3 }, nuit: { ciel: ['#5a6a9a', '#1c1814', .16], soleil: ['#9fb4e8', .9], lampe: 2.6, fond: '#141826', env: .04 },
    pluie: { ciel: ['#c6cfda', '#3a3632', .45], soleil: ['#d4dce6', 1.6], lampe: .6, fond: '#9aa2aa', env: .2 } }[ambiance];
  const ciel = new THREE.HemisphereLight(A.ciel[0], A.ciel[1], A.ciel[2]); scene.add(ciel); scene.environmentIntensity = A.env;
  const { x: fx, y0, y1 } = piece.fenetre, mz = piece.murZ;
  const soleil = new THREE.SpotLight(A.soleil[0], A.soleil[1], 0, .5, .4, 0); soleil.position.set((fx - 1.4) * echelle, (y1 + 1.2) * echelle, (mz - 2.2) * echelle);
  soleil.target.position.set(fx * echelle, 0, (mz + .5) * echelle); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -.0001; scene.add(soleil, soleil.target);
  const lampe = new THREE.PointLight('#ffc98a', A.lampe, 2.2 * echelle, 1.6); piece.lampe.ampoule.getWorldPosition(lampe.position); scene.add(lampe);
  piece.lampe.ampoule.visible = A.lampe > 0;
  return { ciel, soleil, lampe, fond: A.fond };
}
