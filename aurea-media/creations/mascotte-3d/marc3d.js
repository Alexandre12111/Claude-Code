// Marc, plombier fictif de la série : modèle 3D articulé, même famille que Gaspard (ombrage en paliers, contour brun, liseré de lumière).
// Ce fichier est la partie « corps » ; marc3d.js est assemblé par construire-marc.py à partir de ce fichier et de la mécanique de
// gaspard3d.js (mains à quatre doigts, prise des objets, cinématique inverse des bras et des jambes), pour qu'il n'existe qu'une seule mécanique.
// Repère : pieds au sol en (0, 0, 0), y vers le haut, z vers la caméra. 1 unité = 100 px du dessin 2D. Hauteur : environ 8 (casquette comprise).
// V2 : remodelé de A à Z en personnage de dessin animé (silhouette en poire, tête en haricot, touffes), voir le bloc « V2 » plus bas.
// FICHIER GÉNÉRÉ par construire-marc.py : modifier marc3d-corps.js (corps) ou gaspard3d.js (mécanique), puis relancer le script.
export const COULEURS_MARC = {
  peau: 0xf0b48f, peauOmbre: 0xd9966f, peauClair: 0xf8cfae, joue: 0xff8a6b, cheveux: 0x6b4128, cheveuxClair: 0x8a5a3a, moustache: 0x5e3822,
  tshirt: 0xf2c14e, tshirtOmbre: 0xdba532, salopette: 0x3a6db5, salopetteOmbre: 0x2c5594, couture: 0xf2c14e, metal: 0xd9dde3,
  casquette: 0x2f5fa8, casquetteOmbre: 0x234a86, visiere: 0x264f8f, bande: 0x1c3a6b,
  chaussure: 0x6b4128, chaussureClair: 0x8a5a3a, semelle: 0x2a1d14, lacet: 0xf3e6cf, trait: 0x3a2315, iris: 0x4a6f96, pupille: 0x140d09,
  tel: 0x434a5a, ecran: 0x3b5c8f, crayon: 0xffd23f, cle: 0xb9c2cc,
};
export const DIM_MARC = {
  torse: { bas: 2.25, haut: 5.0, profondeur: .84 }, epaule: { x: .98, y: 4.5 }, bras: { haut: 1.05, avant: 1.0 },
  hanche: { x: .52, y: 2.6 }, jambe: { haut: .96, bas: .92 }, tete: { y: 6.12, rx: 1.22, ry: 1.28, rz: 1.08 },
};
const YT = 3.1;   // hauteur de l'os du torse (pli du corps), dans le repère de dessin du torse
const DY = .42;   // V2 : tout le haut du corps est descendu de DY (jambes courtes) ; les profils restent écrits dans le repère de dessin

export function creerMarc(THREE, options = {}) {
  const C = COULEURS_MARC, DIM = DIM_MARC, contour = options.contour !== false, epContour = options.epaisseurContour ?? .028;
  const os = {}, mats = {}, variantes = {};
  const paliers = new Uint8Array([95, 178, 255]);
  const rampe = new THREE.DataTexture(paliers, 3, 1, THREE.RedFormat); rampe.needsUpdate = true; rampe.minFilter = rampe.magFilter = THREE.NearestFilter;
  // toon + liseré de lumière (bords éclairés en haut à droite) + ombres légèrement bleutées
  const toon = (coul, extra = {}) => { const m = new THREE.MeshToonMaterial({ color: coul, gradientMap: rampe, ...extra });
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>',
      `float rimK = 1.0 - max(dot(normal, geometryViewDir), 0.0); float rimD = max(dot(normal, normalize(vec3(.75, .55, .15))), 0.0);
       outgoingLight += vec3(1.0, .95, .84) * diffuseColor.rgb * smoothstep(.5, .78, rimK) * smoothstep(.05, .45, rimD) * .5;
       outgoingLight *= mix(vec3(.93, .9, 1.04), vec3(1.0), smoothstep(.0, .35, rimD + .25));
       #include <opaque_fragment>`); };
    return m; };
  for (const [k, v] of Object.entries(C)) mats[k] = toon(v);
  // alias attendus par la mécanique des mains (reprise de Gaspard) : la peau tient le rôle du poil
  mats.poil = mats.peau; mats.poilClair = mats.peauClair; mats.poilOmbre = toon(0x5a3216); mats.pied = toon(0x8a5a2c);
  mats.oeil = new THREE.MeshBasicMaterial({ color: 0xfffdf8 }); mats.pupille = new THREE.MeshBasicMaterial({ color: C.pupille });
  mats.irisB = new THREE.MeshBasicMaterial({ color: C.iris }); mats.reflet = new THREE.MeshBasicMaterial({ color: 0xffffff });
  mats.traitB = new THREE.MeshBasicMaterial({ color: C.trait, side: THREE.DoubleSide });
  mats.jouesB = new THREE.MeshBasicMaterial({ color: C.joue, transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide });
  mats.ecran.side = THREE.DoubleSide;
  const matContour = new THREE.MeshBasicMaterial({ color: C.trait, side: THREE.BackSide });
  const gonfle = (m, ep) => { m.onBeforeCompile = sh => { sh.uniforms.ep = { value: ep }; sh.vertexShader = 'uniform float ep;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(normal) * ep;'); }; };
  gonfle(matContour, epContour);
  const avecContour = (mesh, ep = 1) => {
    if (!contour) return mesh;
    let mc = matContour; if (ep !== 1) { mc = matContour.clone(); gonfle(mc, epContour * ep); }
    const c = mesh.isSkinnedMesh ? new THREE.SkinnedMesh(mesh.geometry, mc) : new THREE.Mesh(mesh.geometry, mc);
    c.userData.contour = true; c.name = mesh.name + '_contour';
    if (mesh.isSkinnedMesh) mesh.userData.contourSkin = c; else mesh.add(c);
    return mesh;
  };
  const maillage = (geo, mat, nom, cont = true, ep = 1) => { const m = new THREE.Mesh(geo, mat); m.name = nom; if (cont) avecContour(m, ep); return m; };
  const os_ = (nom, parent, x = 0, y = 0, z = 0) => { const b = new THREE.Bone(); b.name = nom; b.position.set(x, y, z); if (parent) parent.add(b); os[nom] = b; return b; };
  const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // tube effilé le long d'une courbe (sourcils, moustache, bretelles)
  const tubeEffile = (pts, rf, n = 40, rad = 14) => {
    const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), fr = cv.computeFrenetFrames(n, false), pos = [], idx = [];
    for (let i = 0; i <= n; i++) { const P = cv.getPointAt(i / n), r = rf(i / n);
      for (let j = 0; j <= rad; j++) { const a = j / rad * Math.PI * 2; const v = P.clone().addScaledVector(fr.normals[i], Math.cos(a) * r).addScaledVector(fr.binormals[i], Math.sin(a) * r); pos.push(v.x, v.y, v.z); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };

  // ================= V2 (décembre 2026) : Marc remodelé en vrai personnage de dessin animé, même famille que Gaspard =================
  // Silhouette en poire (gros ventre, épaules tombantes, petites jambes), tête en haricot (crâne étroit, grosses bajoues), touffes de
  // cheveux, sourcils et moustache en mèches touffues, bras charnus (avant-bras de travailleur), grosses chaussures arrondies.
  // ---------------- torse : profil en poire ----------------
  const H = DIM.torse.haut, PZ = DIM.torse.profondeur;
  const PROF = [[2.25, .86], [2.45, 1.1], [2.8, 1.3], [3.2, 1.38], [3.6, 1.33], [3.95, 1.2], [4.25, 1.07], [4.5, .94], [4.72, .74], [4.9, .46], [5.0, .02]];
  const rayon = y => { if (y <= PROF[0][0]) return PROF[0][1]; if (y >= H) return 0;
    for (let i = 1; i < PROF.length; i++) if (PROF[i][0] >= y) { const a = PROF[i - 1], b = PROF[i], t = (y - a[0]) / (b[0] - a[0]); const u = t * t * (3 - 2 * t); return a[1] + (b[1] - a[1]) * u; }
    return 0; };
  const ventre = y => .32 * Math.exp(-(((y - 3.15) / .58) ** 2));        // le ventre avance franchement
  const fesses = y => .12 * Math.exp(-(((y - 2.7) / .35) ** 2));         // et le bas du dos s'arrondit
  const recul = y => -.12 * lisse(3.7, 4.9, y);                           // la poitrine recule un peu (posture de bon vivant)
  const zCorps = (x, y, z, r) => { const k = 1 - Math.min(1, (x / (r || 1)) ** 2); return z * PZ + (z > 0 ? ventre(y) * k : -fesses(y) * k) + recul(y); };
  const surface = (x, y, decal = 0) => {
    const r = rayon(y), xx = Math.min(Math.abs(x), r * .999), z0 = Math.sqrt(Math.max(0, r * r - xx * xx)), z = zCorps(xx, y, z0, r);
    const n = new THREE.Vector3(x / (r * r || 1), 0, (z - recul(y)) / (PZ * PZ * r * r || 1)).normalize();
    const dy = (rayon(y + .02) - rayon(y - .02)) / .04; n.y = -dy * .35; n.normalize();
    return { p: new THREE.Vector3(x, y, z).addScaledVector(n, decal), n };
  };
  const tour = (y0, y1, ecart = 0, n = 56, phi0 = 0, phiL = Math.PI * 2) => {
    const pts = []; for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; pts.push(new THREE.Vector2(Math.max(.0001, rayon(y) + ecart), y)); }
    const g = new THREE.LatheGeometry(pts, 80, phi0, phiL); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = rayon(y) + ecart || 1; p.setZ(i, zCorps(x, y, z, r)); }
    g.computeVertexNormals(); return g; };

  // ---------------- squelette ----------------
  const racine = new THREE.Group(); racine.name = 'Marc';
  const bRacine = os_('racine', null); racine.add(bRacine);
  const bBassin = os_('bassin', bRacine, 0, DIM.hanche.y - DY, 0);
  const bTorse = os_('torse', bBassin, 0, YT - DIM.hanche.y, 0);
  const bCou = os_('cou', bTorse, 0, 4.92 - YT, -.08);
  const bTete = os_('tete', bCou, 0, DIM.tete.y - 4.92, .1);
  const peau = (geo, poids) => { const pos = geo.attributes.position, si = [], sw = [];
    for (let i = 0; i < pos.count; i++) { const w = poids(pos.getY(i)); si.push(0, 1, 0, 0); sw.push(w, 1 - w, 0, 0); }
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); };
  const poidsTorse = y => 1 - lisse(2.85, 3.45, y);
  const skinnes = [];
  const habille = (geo, mat, nom, ep = 1) => { peau(geo, poidsTorse); geo.translate(0, -DY, 0); const m = new THREE.SkinnedMesh(geo, mat); m.name = nom; avecContour(m, ep); racine.add(m); if (m.userData.contourSkin) racine.add(m.userData.contourSkin); skinnes.push(m); return m; };
  // tee-shirt puis salopette (taille haute qui englobe le ventre, plastron)
  habille(tour(2.25, 5.0), mats.tshirt, 'tshirt');
  habille(tour(2.25, 3.62, .04), mats.salopette, 'salopette_taille');
  const bord = (y, phi, dec = .06) => { const r = rayon(y) + dec, x = Math.sin(phi) * r, z0 = Math.cos(phi) * r; return new THREE.Vector3(x, y, zCorps(x, y, z0, r)); };
  const plastron = maillage(tour(3.5, 4.4, .05, 28, -.6, 1.2), mats.salopette, 'plastron'); plastron.position.y = -YT; bTorse.add(plastron);
  const pointilles = (f, n, nom) => { const g = new THREE.Group(); g.name = nom;
    for (let i = 0; i < n; i++) { const a = f(i / n), b = f((i + .5) / n); const d = b.clone().sub(a); const c = new THREE.Mesh(new THREE.CapsuleGeometry(.015, d.length() * .9, 2, 6), mats.couture);
      c.position.copy(a.clone().add(b).multiplyScalar(.5)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(c); } return g; };
  const posTorse = o => { o.position.y = -YT; bTorse.add(o); return o; };
  posTorse(pointilles(u => bord(4.33, -.52 + 1.04 * u, .07), 14, 'couture_plastron_haut'));
  for (const s of [-1, 1]) posTorse(pointilles(u => bord(3.6 + .7 * u, s * .53, .07), 10, 'couture_plastron_cote'));
  posTorse(pointilles(u => bord(3.52, u * Math.PI * 2, .06), 64, 'couture_taille'));
  // plis de tissu : petits traits courbes sous le ventre et aux hanches (lecture « tissu », pas « plastique »)
  for (const [y, a0, a1] of [[2.62, -.5, .5], [2.5, -.35, .35]]) posTorse(new THREE.Mesh(tubeEffile(Array.from({ length: 9 }, (_, i) => bord(y + .05 * Math.sin(i / 8 * Math.PI), a0 + (a1 - a0) * i / 8, .045).toArray()), t => .022 * Math.sin(Math.PI * t) + .004, 30, 6), mats.salopetteOmbre));
  for (const s of [-1, 1]) posTorse(new THREE.Mesh(tubeEffile([bord(3.0, s * 1.2, .045), bord(2.82, s * 1.35, .045), bord(2.7, s * 1.42, .045)].map(v => v.toArray()), t => .02 * Math.sin(Math.PI * t) + .004, 20, 6), mats.salopetteOmbre));
  // poche du plastron (galbée sur le ventre), crayon
  { const g = tour(3.72, 4.1, .075, 10, -.3, .6); const poche = maillage(g, mats.salopetteOmbre, 'poche', true, .6); posTorse(poche);
    const rab = maillage(tour(4.04, 4.14, .09, 4, -.32, .64), mats.salopetteOmbre, 'poche_rabat', true, .6); posTorse(rab);
    const q = bord(4.06, -.18, .1); const cr = maillage(new THREE.CylinderGeometry(.045, .045, .46, 8), mats.crayon, 'crayon', true, .6); cr.position.set(q.x, q.y + .12 - YT, q.z - .03); cr.rotation.set(-.25, 0, .14); bTorse.add(cr);
    const pt = new THREE.Mesh(new THREE.ConeGeometry(.045, .1, 8), mats.peauClair); pt.position.y = .28; cr.add(pt); }
  // bretelles larges et souples, boucles, boutons de côté
  for (const s of [-1, 1]) {
    const P = [bord(4.32, s * .44, .065), bord(4.62, s * .56, .06), bord(4.86, s * .66, .05), [s * .62, 4.93, -.2], bord(4.5, s * (Math.PI - .5), .05), bord(3.95, s * (Math.PI - .3), .06)].map(v => v.toArray ? v.toArray() : v);
    const b = maillage(tubeEffile(P, () => .085, 48, 12), mats.salopette, 'bretelle'); b.scale.set(1, 1, 1); posTorse(b);
    const q = bord(4.32, s * .44, .11); const boucle = maillage(new THREE.TorusGeometry(.11, .035, 8, 20), mats.metal, 'boucle', true, .6); boucle.scale.set(1.15, .9, 1); boucle.position.set(q.x, q.y - YT, q.z); boucle.rotation.set(-.35, s * .4, 0); bTorse.add(boucle);
    const b2 = bord(3.3, s * 1.42, .07); const bouton = maillage(new THREE.CylinderGeometry(.085, .085, .045, 18), mats.metal, 'bouton_cote', true, .6); bouton.position.set(b2.x, b2.y - YT, b2.z); bouton.lookAt(new THREE.Vector3(b2.x * 2, b2.y - YT, b2.z * 2)); bouton.rotateX(Math.PI / 2); bTorse.add(bouton);
  }
  // col du tee-shirt et cou épais (presque caché par les bajoues)
  { const col = maillage(new THREE.TorusGeometry(.5, .08, 10, 40), mats.tshirtOmbre, 'col', true, .7); col.rotation.x = Math.PI / 2 - .2; col.scale.set(1.05, .9, 1); col.position.set(0, 4.86 - YT, -.04); bTorse.add(col);
    const cou = maillage(new THREE.CylinderGeometry(.5, .56, .6, 28), mats.peau, 'cou'); cou.position.y = .18; bCou.add(cou); }

  // ---------------- tête en haricot : crâne étroit, grosses bajoues, menton rond ----------------
  const T = DIM.tete;
  const rxF = y => { const v = y / T.ry; return T.rx * (1 + .26 * lisse(.05, -.8, v) - .16 * lisse(.1, 1, v)); };
  const rzF = y => { const v = y / T.ry; return T.rz * (1 + .08 * lisse(0, -.8, v) - .04 * lisse(.3, 1, v)); };
  const zTete = (x, y) => { const rx = rxF(y); return rzF(y) * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - (y / T.ry) ** 2)); };
  const nTete = (x, y) => { const e = .01, z = zTete(x, y); const dzx = (zTete(x + e, y) - zTete(x - e, y)) / (2 * e), dzy = (zTete(x, y + e) - zTete(x, y - e)) / (2 * e);
    if (z < .05) return new THREE.Vector3(x, y * .3, .2).normalize(); return new THREE.Vector3(-dzx, -dzy, 1).normalize(); };
  const teteG = new THREE.Group(); teteG.name = 'tete_geo'; bTete.add(teteG);   // repère : centre du crâne
  const bajoue = (x, y, z) => { let k = 0; for (const s of [-1, 1]) k += Math.exp(-(((x - s * .62) / .34) ** 2 + ((y + .52) / .3) ** 2)) * lisse(-.2, .5, z); return k; };
  { const g = new THREE.SphereGeometry(1, 72, 56), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) * T.ry, x = p.getX(i) * rxF(y), z = p.getZ(i) * rzF(y);
      const b = .1 * bajoue(x, y, p.getZ(i)), len = Math.hypot(x, y * .4, z) || 1; p.setXYZ(i, x + x / len * b, y - (y < -.9 ? (y + .9) * .12 : 0), z + z / len * b); }
    g.computeVertexNormals(); teteG.add(maillage(g, mats.peau, 'crane')); }
  const surTete = (o, x, y, dz = 0) => { const n = nTete(x, y); o.position.set(x, y, zTete(x, y)).addScaledVector(n, dz); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); teteG.add(o); return o; };
  // grandes oreilles en coquille
  for (const s of [-1, 1]) { const o = maillage(new THREE.SphereGeometry(.34, 28, 18), mats.peau, 'oreille'); o.scale.set(.42, 1, .8); o.position.set(s * (rxF(-.08) - .02), -.08, -.12); o.rotation.set(0, s * -.35, s * -.1); teteG.add(o);
    const cr = new THREE.Mesh(new THREE.SphereGeometry(.2, 18, 12), mats.peauOmbre); cr.scale.set(.5, 1, .55); cr.position.set(s * .07, 0, .07); o.add(cr); }
  // cheveux : calotte de nuque sous la casquette + mèches qui dépassent en couronne + pattes touffues
  { const g = new THREE.SphereGeometry(1, 56, 28, Math.PI * 1.02, Math.PI * .96, Math.PI * .26, Math.PI * .34), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) * T.ry, z = p.getZ(i); p.setXYZ(i, x * rxF(y) * 1.025, y, z * rzF(y) * 1.025); }
    g.computeVertexNormals(); const m = maillage(g, mats.cheveux, 'cheveux_nuque'); teteG.add(m);
    const fond = new THREE.Mesh(g, mats.cheveux.clone()); fond.material.side = THREE.BackSide; teteG.add(fond); }
  const meche = (base, dir, l, r, mat, nom = 'meche', courbe = .35) => {
    const d = dir.clone().normalize(), bas = new THREE.Vector3(0, -1, 0);
    const P = [base, base.clone().addScaledVector(d, l * .45).addScaledVector(bas, l * courbe * .2), base.clone().addScaledVector(d, l).addScaledVector(bas, l * courbe)];
    return maillage(tubeEffile(P.map(v => v.toArray()), t => r * Math.pow(1 - t, .75) + .006, 24, 10), mat, nom, true, .7);
  };
  for (let k = 0; k < 17; k++) {   // couronne de mèches à l'arrière et sur les côtés, juste sous le bord de la casquette
    const ang = Math.PI * .62 + (Math.PI * 2 - Math.PI * 1.24) * k / 16;   // de l'oreille gauche à l'oreille droite par l'arrière
    const y = .5 - .2 * Math.abs(Math.sin(ang)) + .06 * (k % 2), rx = rxF(y) * 1.02, rz = rzF(y) * 1.02, f = Math.sqrt(Math.max(0, 1 - (y / T.ry) ** 2));
    const base = new THREE.Vector3(Math.sin(ang) * rx * f, y, Math.cos(ang) * rz * f), dir = new THREE.Vector3(Math.sin(ang), -.55, Math.cos(ang));
    teteG.add(meche(base, dir, .34 + .1 * ((k * 7) % 3) / 2, .12 + .03 * (k % 2), k % 3 ? mats.cheveux : mats.cheveuxClair));
  }
  for (const s of [-1, 1]) for (const [y, l, r] of [[.42, .34, .13], [.24, .28, .11]]) {   // pattes : deux petites mèches devant l'oreille
    const x = s * (rxF(y) * .985), base = new THREE.Vector3(x, y, zTete(x * .99, y) * .25 + .02);
    teteG.add(meche(base, new THREE.Vector3(s * .5, -1, .25), l, r, mats.cheveux, 'patte', .1));
  }
  for (let k = 0; k < 11; k++) {   // deuxième rangée de mèches sur la nuque, plus bas, pointes vers le bas
    const ang = Math.PI * .7 + Math.PI * .6 * k / 10, y = -.12 - .1 * Math.cos((k / 10) * Math.PI * 2) * .3, rx = rxF(y) * 1.02, rz = rzF(y) * 1.02, f = Math.sqrt(Math.max(0, 1 - (y / T.ry) ** 2));
    const base = new THREE.Vector3(Math.sin(ang) * rx * f, y, Math.cos(ang) * rz * f);
    teteG.add(meche(base, new THREE.Vector3(Math.sin(ang) * .6, -1, Math.cos(ang) * .6), .26 + .06 * (k % 2), .11, k % 2 ? mats.cheveuxClair : mats.cheveux, 'meche_nuque', .1));
  }
  // yeux (repris de Gaspard : ellipsoïde où pupille et paupières glissent sans traverser)
  const yeux = {};
  for (const [cote, s] of [['G', -1], ['D', 1]]) {
    const x = s * .4, y = .06, pivot = os_('oeil' + cote, teteG); surTete(pivot, x, y, -.09);
    const etire = new THREE.Group(); etire.scale.set(.31, .4, .17); pivot.add(etire);
    const blanc = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), mats.oeil); avecContour(blanc, .7); etire.add(blanc);
    const cap = (r, ang, mat) => { const g = new THREE.SphereGeometry(r, 40, 12, 0, Math.PI * 2, 0, ang); g.rotateX(Math.PI / 2); return new THREE.Mesh(g, mat); };
    const pupille = new THREE.Group(); etire.add(pupille);
    pupille.add(cap(1.012, .68, mats.irisB)); pupille.add(cap(1.024, .38, mats.pupille));
    const r1 = new THREE.Group(); r1.rotation.set(-.26, .2, 0); r1.add(cap(1.036, .16, mats.reflet)); pupille.add(r1);
    const r2 = new THREE.Group(); r2.rotation.set(.22, -.18, 0); r2.add(cap(1.036, .06, mats.reflet)); pupille.add(r2);
    const calotte = haut => { const g = new THREE.SphereGeometry(1.05, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2); g.rotateX(haut ? Math.PI / 2 : -Math.PI / 2);
      const m = new THREE.Mesh(g, mats.peau.clone()); m.material.side = THREE.DoubleSide; const piv = new THREE.Group(); piv.add(m); etire.add(piv); return piv; };
    const paupH = calotte(true), paupB = calotte(false);
    // sourcil broussailleux : quatre touffes qui se chevauchent, la plus grosse vers le nez
    const pivS = new THREE.Group();
    [[-.17, -.02, .11, .085], [-.04, .04, .1, .08], [.09, .05, .09, .07], [.21, .0, .07, .055]].forEach(([u, v, rx, ry], i) => {
      const t = maillage(new THREE.SphereGeometry(1, 20, 14), i % 2 ? mats.cheveuxClair : mats.cheveux, 'sourcil' + cote, true, .7); t.scale.set(rx, ry, .07); t.position.set(-s * u, v, .02); t.rotation.z = -s * (.25 - i * .18); pivS.add(t); });
    surTete(pivS, s * .42, .52, .08);
    yeux[cote] = { pivot, pupille, paupH, paupB, sourcil: pivS, sy: pivS.position.y };
  }
  // gros nez rond qui tombe un peu sur la moustache
  { const n = maillage(new THREE.SphereGeometry(1, 40, 28), mats.peauOmbre, 'nez'); n.scale.set(.37, .33, .34); surTete(n, 0, -.2, .17);
    const pont = maillage(new THREE.SphereGeometry(1, 24, 16), mats.peau, 'nez_pont', false); pont.scale.set(.15, .26, .14); surTete(pont, 0, .02, .02);
    for (const s of [-1, 1]) { const a = maillage(new THREE.SphereGeometry(1, 20, 14), mats.peauOmbre, 'narine'); a.scale.set(.16, .14, .14); surTete(a, s * .25, -.31, .05); }
    const rf = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 })); rf.scale.set(.09, .06, .03); surTete(rf, -.1, -.07, .5); }
  // joues roses sur les bajoues
  for (const s of [-1, 1]) { const j = new THREE.Mesh(new THREE.CircleGeometry(1, 28), mats.jouesB); j.scale.set(.27, .17, 1); surTete(j, s * .74, -.3, .1); }
  // bouche : décalque dessiné (mêmes formes que les personnages 2D), plaqué sous la moustache
  const BOUCHES2D = {
    ferme: 'M-22,0 C-8,6 8,6 22,0', sourire: 'M-30,-6 C-14,16 14,16 30,-6 C14,4 -14,4 -30,-6 Z', rire: 'M-34,-8 C-30,30 30,30 34,-8 C14,-2 -14,-2 -34,-8 Z',
    o: 'M0,-13 C9,-13 13,-4 13,4 C13,14 7,21 0,21 C-7,21 -13,14 -13,4 C-13,-4 -9,-13 0,-13 Z', a: 'M-22,-4 C-20,24 20,24 22,-4 C10,-8 -10,-8 -22,-4 Z', e: 'M-26,-2 C-12,10 12,10 26,-2 C12,-6 -12,-6 -26,-2 Z',
    grimace: 'M-30,2 C-16,-12 16,-12 30,2 C16,10 -16,10 -30,2 Z', cri: 'M-26,-6 C-30,40 30,40 26,-6 C12,-12 -12,-12 -26,-6 Z', baille: 'M0,-17 C11,-17 20,-4 20,10 C20,26 11,37 0,37 C-11,37 -20,26 -20,10 C-20,-4 -11,-17 0,-17 Z',
    moue: 'M-20,6 C-8,-4 8,-4 20,6', malin: 'M-22,2 C-6,8 10,6 24,-8', plat: 'M-20,2 L20,2' };
  const DENTS = { sourire: 'M-24,-3 C-10,4 10,4 24,-3 L22,2 C10,7 -10,7 -22,2 Z', rire: 'M-30,-6 C-14,-1 14,-1 30,-6 L28,3 C14,7 -14,7 -28,3 Z', a: 'M-18,-4 C-8,-6 8,-6 18,-4 L17,1 C8,0 -8,0 -17,1 Z', e: 'M-22,-2 C-10,-3 10,-3 22,-2 L21,3 C10,3 -10,3 -21,3 Z', cri: 'M-20,-6 C-8,-9 8,-9 20,-6 L19,0 C8,-2 -8,-2 -19,0 Z' };
  const LANGUE = { rire: [0, 17, 14, 7], o: [0, 12, 8, 5], a: [0, 13, 10, 5], cri: [0, 24, 13, 7], baille: [0, 26, 12, 7] };
  const texBouche = {};
  for (const k of Object.keys(BOUCHES2D)) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const x = cv.getContext('2d'); x.translate(128, 62); x.scale(2.8, 2.8); x.lineCap = x.lineJoin = 'round';
    const d = new Path2D(BOUCHES2D[k]);
    if (/Z$/.test(BOUCHES2D[k])) { x.fillStyle = '#3b1a14'; x.fill(d); if (DENTS[k]) { x.fillStyle = '#fffaf0'; x.fill(new Path2D(DENTS[k])); }
      if (LANGUE[k]) { const [a, b, c, e] = LANGUE[k]; x.fillStyle = '#e0584f'; x.beginPath(); x.ellipse(a, b, c, e, 0, 0, 7); x.fill(); }
      x.strokeStyle = '#3b1a14'; x.lineWidth = 2; x.stroke(d); }
    else { x.strokeStyle = '#3b1a14'; x.lineWidth = 6; x.stroke(d); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; texBouche[k] = t;
  }
  const matBouche = new THREE.MeshBasicMaterial({ map: texBouche.sourire, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  { const g = new THREE.PlaneGeometry(1.0, .625, 20, 12), p = g.attributes.position, yb = -.72;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + yb; p.setXYZ(i, x, y, zTete(x, y) + .1 * bajoue(x, y, 1) + .015); }
    g.computeVertexNormals(); const b = new THREE.Mesh(g, matBouche); b.name = 'bouche'; b.renderOrder = 2; teteG.add(b); }
  // moustache touffue en guidon : des touffes qui se chevauchent et remontent en boucle aux pointes
  { const T5 = [[.07, -.44, .19, .14], [.24, -.47, .19, .14], [.41, -.47, .16, .12], [.56, -.41, .12, .1], [.64, -.29, .09, .08], [.6, -.19, .06, .06]];
    for (const s of [-1, 1]) T5.forEach(([x, y, rx, ry], i) => { const m = maillage(new THREE.SphereGeometry(1, 24, 16), i % 2 ? mats.moustache : mats.cheveux, 'moustache', true, .8);
      m.scale.set(rx, ry, .13); const xx = s * x; m.position.set(xx, y, zTete(Math.min(Math.abs(xx), 1.1) * s, y) + .1 * bajoue(xx, y, 1) + .1 - i * .015); m.rotation.z = s * (i < 3 ? -.15 : .5 + i * .2); teteG.add(m); }); }

  // ---------------- casquette souple : calotte bombée, coutures, bouton, visière courbe, badge ----------------
  const bCasq = os_('casquette', bTete, 0, 0, 0); const casq = new THREE.Group(); casq.name = 'casquette'; casq.position.set(0, .74, -.06); casq.rotation.set(-.14, 0, .06); bCasq.add(casq);
  const CR = { rx: 1.2, ry: .84, rz: 1.2 };
  const calotteF = (x, y, z) => [x * CR.rx * (1 + .05 * y), y * CR.ry * (1 + .18 * Math.max(0, z) * (1 - y)), z * CR.rz * (1 + .04 * y)];
  { const g = new THREE.SphereGeometry(1, 64, 28, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...calotteF(p.getX(i), p.getY(i), p.getZ(i)));
    g.computeVertexNormals(); casq.add(maillage(g, mats.casquette, 'casquette_calotte')); }
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6, pts = [];
    for (let i = 0; i <= 20; i++) { const th = i / 20 * Math.PI / 2; pts.push(calotteF(Math.sin(a) * Math.cos(th) * 1.004, Math.sin(th) * 1.004, Math.cos(a) * Math.cos(th) * 1.004)); }
    casq.add(new THREE.Mesh(tubeEffile(pts, () => .016, 30, 6), mats.bande)); }
  { const bt = maillage(new THREE.SphereGeometry(.12, 16, 10), mats.casquetteOmbre, 'casquette_bouton', true, .6); bt.scale.y = .6; bt.position.y = CR.ry * 1.0; casq.add(bt); }
  { const bande = maillage(new THREE.TorusGeometry(1, .06, 8, 64), mats.bande, 'casquette_bande', true, .5); bande.rotation.x = Math.PI / 2; bande.scale.set(CR.rx, CR.rz, 1); bande.position.y = .03; casq.add(bande); }
  { // visière courte et bien courbée
    const f = new THREE.Shape(); f.moveTo(-1.0, 0); f.bezierCurveTo(-1.0, .7, -.5, .95, 0, .95); f.bezierCurveTo(.5, .95, 1.0, .7, 1.0, 0); f.bezierCurveTo(.5, .16, -.5, .16, -1.0, 0);
    const g = new THREE.ExtrudeGeometry(f, { depth: .06, bevelEnabled: true, bevelThickness: .045, bevelSize: .04, bevelSegments: 4, curveSegments: 28 });
    g.rotateX(Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, p.getY(i) - .3 * x * x - .1 * z * z); }
    g.computeVertexNormals(); const v = maillage(g, mats.visiere, 'casquette_visiere'); v.scale.set(1.06, 1.3, .9); v.position.set(0, .1, CR.rz * .74); v.rotation.x = .16; casq.add(v);
    const surp = new THREE.Mesh(tubeEffile(Array.from({ length: 16 }, (_, i) => { const t = i / 15, a = Math.PI * (1 - t); const x = Math.cos(a) * .86, z = .1 + Math.sin(a) * .76; return [x, .05 - .3 * x * x - .1 * z * z, z]; }), () => .013, 40, 6), mats.couture); v.add(surp); }
  { // badge Marc Plomberie : pastille blanche, goutte bleue et « M »
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(14, 50, 228, 156, 40); x.fill(); x.strokeStyle = '#16315c'; x.lineWidth = 10; x.stroke();
    x.fillStyle = '#2f5fa8'; x.beginPath(); x.moveTo(84, 82); x.bezierCurveTo(70, 104, 56, 120, 56, 140); x.bezierCurveTo(56, 160, 70, 174, 84, 174); x.bezierCurveTo(98, 174, 112, 160, 112, 140); x.bezierCurveTo(112, 120, 98, 104, 84, 82); x.fill();
    x.fillStyle = '#16315c'; x.font = '900 104px Bricolage, Geist, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M', 172, 136);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.SphereGeometry(1.012, 24, 16, Math.PI / 2 - .44, .88, Math.PI * .22, Math.PI * .24), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...calotteF(p.getX(i), p.getY(i), p.getZ(i)));
    const badge = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); badge.name = 'casquette_badge'; casq.add(badge); }

  // ---------------- membres : tubes souples (skinning), comme Gaspard ----------------
  // t : 0 à l'épaule (ou la hanche), 1 au poignet (ou la cheville) ; t0 < 0 prolonge le tube au-dessus de l'articulation
  const tube = (l1, l2, rayonF, nom, mat, t0 = 0, t1 = 1, N = 44) => {
    const R = 22, L = l1 + l2, pos = [], idx = [], si = [], sw = [];
    for (let i = 0; i <= N; i++) { const t = t0 + (t1 - t0) * i / N, y = -t * L, r = Math.max(.0005, rayonF(t)); const w2 = lisse(l1 / L - .07, l1 / L + .07, t);
      for (let j = 0; j <= R; j++) { const a = j / R * Math.PI * 2; pos.push(Math.cos(a) * r, y, Math.sin(a) * r); si.push(0, 1, 2, 0); sw.push(1 - w2, w2, 0, 0); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = a + R + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    const m = new THREE.SkinnedMesh(g, mat); m.name = nom; avecContour(m); return m;
  };
  const membres = [];
  // bras charnu : épaule ronde, coude fin, gros avant-bras de travailleur, poignet
  const kc = DIM.bras.haut / (DIM.bras.haut + DIM.bras.avant);
  const rBras = t => { if (t < 0) return .33 * Math.sqrt(Math.max(0, 1 - (t / -.16) ** 2));
    if (t < kc) { const u = t / kc; return .33 - .09 * u + .03 * Math.sin(u * Math.PI); }
    const u = (t - kc) / (1 - kc); return .245 + .085 * Math.sin(Math.min(1, u * 1.35) * Math.PI) * (1 - u * .3) - .04 * u; };
  const rManche = t => (t < 0 ? .43 * Math.sqrt(Math.max(0, 1 - (t / -.2) ** 2)) : .43 - .04 * t / .33 + .05 * lisse(.22, .33, t));
  const mains = {};
  for (const [cote, s] of [['G', -1], ['D', 1]]) {
    const ep = os_('epaule' + cote, bTorse, s * DIM.epaule.x, DIM.epaule.y - YT, -.02);
    const co = os_('coude' + cote, ep, 0, -DIM.bras.haut, 0), po = os_('poignet' + cote, co, 0, -DIM.bras.avant, 0);
    const m = tube(DIM.bras.haut, DIM.bras.avant, rBras, 'bras' + cote, mats.peau, -.16, 1, 56); membres.push({ m, os: [ep, co, po] });
    const manche = tube(DIM.bras.haut, DIM.bras.avant, rManche, 'manche' + cote, mats.tshirt, -.2, .33, 20); membres.push({ m: manche, os: [ep, co, po] });
    const L = DIM.bras.haut + DIM.bras.avant;
    const ourlet = maillage(new THREE.TorusGeometry(.455, .05, 10, 32), mats.tshirtOmbre, 'ourlet' + cote, true, .5); ourlet.rotation.x = Math.PI / 2; ourlet.position.y = -.33 * L; ep.add(ourlet);
    mains[cote] = creerMain(cote, s, po); mains[cote].main.scale.setScalar(1.3);
  }
  // jambes courtes et coniques (cuisse large, revers), pli au genou
  const rJambe = t => (t < 0 ? .52 * Math.sqrt(Math.max(0, 1 - (t / -.22) ** 2)) : .52 - .14 * lisse(0, .7, t) + .07 * lisse(.72, 1, t));
  for (const [cote, s] of [['G', -1], ['D', 1]]) {
    const ha = os_('hanche' + cote, bBassin, s * DIM.hanche.x, 0, 0);
    const ge = os_('genou' + cote, ha, 0, -DIM.jambe.haut, 0), ch = os_('cheville' + cote, ge, 0, -DIM.jambe.bas, 0);
    const m = tube(DIM.jambe.haut, DIM.jambe.bas, rJambe, 'jambe' + cote, mats.salopette, -.2, 1, 48); membres.push({ m, os: [ha, ge, ch] });
    const pied = new THREE.Group(); pied.name = 'pied' + cote; ch.add(pied); os['pied' + cote] = pied;
    const revers = maillage(new THREE.TorusGeometry(.43, .1, 12, 32), mats.salopetteOmbre, 'revers' + cote, true, .6); revers.rotation.x = Math.PI / 2; revers.scale.set(1, 1, .8); revers.position.y = .05; pied.add(revers);
    // grosse chaussure de chantier arrondie : tige, gros bout bombé, semelle épaisse aux bords ronds, lacets
    const ch2 = new THREE.Group(); ch2.rotation.y = s * .16; pied.add(ch2);
    const tige = maillage(new THREE.SphereGeometry(1, 32, 22), mats.chaussure, 'chaussure' + cote); tige.scale.set(.44, .4, .5); tige.position.set(0, -.12, .06); ch2.add(tige);
    const bout = maillage(new THREE.SphereGeometry(1, 32, 22), mats.chaussure, 'bout' + cote); bout.scale.set(.48, .34, .5); bout.position.set(0, -.2, .5); ch2.add(bout);
    const cap = maillage(new THREE.SphereGeometry(1, 28, 18, 0, Math.PI * 2, 0, Math.PI * .45), mats.chaussureClair, 'coque' + cote, true, .5); cap.scale.set(.47, .34, .47); cap.position.set(0, -.19, .56); cap.rotation.x = .55; ch2.add(cap);
    const f = new THREE.Shape(); f.moveTo(0, -.42); f.bezierCurveTo(.36, -.42, .44, -.1, .44, .3); f.bezierCurveTo(.48, .82, .3, 1.02, 0, 1.02); f.bezierCurveTo(-.3, 1.02, -.48, .82, -.44, .3); f.bezierCurveTo(-.44, -.1, -.36, -.42, 0, -.42);
    const gs = new THREE.ExtrudeGeometry(f, { depth: .08, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 4, curveSegments: 24 }); gs.rotateX(Math.PI / 2);
    const sem = maillage(gs, mats.semelle, 'semelle' + cote, true, .6); sem.position.set(0, -.36, 0); ch2.add(sem);
    for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .22, 3, 6), mats.lacet); l.rotation.set(-.9, 0, Math.PI / 2); l.position.set(0, .04 - k * .07, .2 + k * .1); ch2.add(l); }
    const noeud = maillage(new THREE.TorusGeometry(.06, .025, 6, 12), mats.lacet, 'noeud', true, .4); noeud.position.set(0, .12, .16); noeud.rotation.x = -.5; ch2.add(noeud);
  }
  // attache des maillages souples (pose de repos)
  racine.updateMatrixWorld(true);
  const skTorse = new THREE.Skeleton([bBassin, bTorse]);
  for (const m of skinnes) { m.bind(skTorse); if (m.userData.contourSkin) m.userData.contourSkin.bind(skTorse); }
  for (const { m, os: ob } of membres) {
    const sk = new THREE.Skeleton(ob); racine.add(m);
    m.position.copy(ob[0].getWorldPosition(new THREE.Vector3())); m.quaternion.copy(ob[0].getWorldQuaternion(new THREE.Quaternion()));
    m.updateMatrixWorld(true); m.bind(sk, m.matrixWorld);
    if (m.userData.contourSkin) { const c = m.userData.contourSkin; c.position.copy(m.position); c.quaternion.copy(m.quaternion); racine.add(c); c.updateMatrixWorld(true); c.bind(sk, m.matrixWorld); }
  }
  // ===== mécanique reprise de gaspard3d.js =====
  // ---------------- mains : paume, 4 doigts à 3 phalanges, pouce opposable ----------------
  function creerMain(cote, s, poignet) {
    const main = os_('main' + cote, poignet, 0, -.04, 0);
    const paume = maillage(new THREE.SphereGeometry(1, 32, 24), mats.poil, 'paume' + cote); paume.scale.set(.27, .25, .17); paume.position.y = -.2; main.add(paume);
    const coussinet = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mats.poilClair); coussinet.scale.set(.15, .12, .05); coussinet.position.set(0, -.2, .14); main.add(coussinet);
    const doigts = [];
    const L = [[.12, .1, .08], [.14, .11, .09], [.13, .11, .085], [.1, .085, .07]], R = [.072, .075, .072, .062];
    for (let i = 0; i < 4; i++) {
      const xb = (-.165 + i * .11) * -s;    // auriculaire côté extérieur, index côté pouce
      const base = os_(`doigt${i + 1}_1${cote}`, main, xb, -.38 + Math.abs(i - 1.5) * .025, 0);
      base.rotation.z = (i - 1.5) * .12 * -s; base.userData = { L: L[i], R: R[i], ecart: base.rotation.z };
      const ph = [base]; let parent = base;
      for (let k = 0; k < 3; k++) {
        const seg = maillage(new THREE.CapsuleGeometry(R[i] * (1 - k * .08), L[i][k], 6, 12), mats.poil, `phalange${i + 1}_${k + 1}${cote}`); seg.position.y = -L[i][k] / 2; parent.add(seg);
        if (k < 2) { const b = os_(`doigt${i + 1}_${k + 2}${cote}`, parent, 0, -L[i][k], 0); ph.push(b); parent = b; }
      }
      doigts.push(ph);
    }
    const p1 = os_('pouce1' + cote, main, .2 * s, -.16, .06), p2 = os_('pouce2' + cote, p1, 0, -.12, 0), p3 = os_('pouce3' + cote, p2, 0, -.1, 0);
    const eminence = maillage(new THREE.SphereGeometry(1, 20, 14), mats.poil, 'eminence' + cote); eminence.scale.set(.12, .14, .1); eminence.position.copy(p1.position).add(new THREE.Vector3(-.03 * s, .01, -.01)); main.add(eminence);
    [[p1, .12], [p2, .1], [p3, .08]].forEach(([b, l], k) => { const seg = maillage(new THREE.CapsuleGeometry(.078 * (1 - k * .06), l, 6, 12), mats.poil, 'pouce_ph' + (k + 1) + cote); seg.position.y = -l / 2; b.add(seg); });
    const prise = new THREE.Group(); prise.name = 'prise' + cote; prise.position.set(0, -.34, .2); main.add(prise);
    return { main, doigts, pouce: [p1, p2, p3], prise, s, objets: {} };
  }
  // Objets tenus, définis dans le repère de la main (paume vers +z, doigts vers -y, pouce côté +x·s).
  // Chacun a une forme mathématique (distance signée) : les doigts se posent sur sa surface sans jamais la traverser.
  const FORMES = {   // c : centre (repère de la main), h : demi-dimensions (boîte) ou { r, hl } (cylindre d'axe x)
    tel: { type: 'boite', c: [0, -.36, .27], h: [.43, .21, .045] },
    tasse: { type: 'cylindre', c: [0, -.42, .4], r: .215, hl: .25 },
    truelle: { type: 'cylindre', c: [0, -.52, .21], r: .075, hl: .3 },
  };
  for (const cote of ['G', 'D']) {
    const M = mains[cote], s = M.s, pr = M.prise, P = pr.position;
    const place = (o, c) => { o.position.set(c[0] - P.x, c[1] - P.y, c[2] - P.z); pr.add(o); o.visible = false; };
    // téléphone : axe long selon x (vertical une fois à l'oreille), écran côté +z (vers la joue), dos contre les doigts
    const tel = maillage(new THREE.BoxGeometry(.86, .42, .09), mats.tel, 'objet_tel' + cote);
    const ec = new THREE.Mesh(new THREE.PlaneGeometry(.76, .34), mats.ecran); ec.position.z = .047; tel.add(ec); place(tel, FORMES.tel.c);
    // tasse : axe selon x de la main (vertical avec l'orientation « tasse »), anse vers l'extérieur
    const tasse = new THREE.Group(); tasse.name = 'objet_tasse' + cote; tasse.rotation.z = -s * Math.PI / 2;
    const tc = maillage(new THREE.CylinderGeometry(.22, .2, .5, 36, 1, true), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: rampe, side: THREE.DoubleSide }), 'tasse_corps'); tasse.add(tc);
    const fondC = new THREE.Mesh(new THREE.CircleGeometry(.2, 32), mats.poilOmbre); fondC.rotation.x = -Math.PI / 2; fondC.position.y = .2; tasse.add(fondC);
    const dessous = new THREE.Mesh(new THREE.CircleGeometry(.2, 32), mats.oeil); dessous.rotation.x = Math.PI / 2; dessous.position.y = -.25; tasse.add(dessous);
    const anse = maillage(new THREE.TorusGeometry(.13, .04, 10, 28), mats.oeil, 'tasse_anse'); anse.rotation.y = Math.PI / 2; anse.position.set(0, 0, .25); tasse.add(anse);
    place(tasse, FORMES.tasse.c);
    // truelle : manche dans le poing (axe x), lame au bout du manche
    const truelle = new THREE.Group(); truelle.name = 'objet_truelle' + cote; truelle.rotation.z = -s * Math.PI / 2;
    const manche = maillage(new THREE.CylinderGeometry(.075, .075, .6, 14), mats.pied, 'truelle_manche'); truelle.add(manche);
    const lame = new THREE.Shape(); lame.moveTo(-.32, 0); lame.lineTo(.32, 0); lame.lineTo(0, -.6); lame.closePath();
    const ml = maillage(new THREE.ExtrudeGeometry(lame, { depth: .025, bevelEnabled: false }), new THREE.MeshToonMaterial({ color: 0xcfd6de, gradientMap: rampe }), 'truelle_lame');
    ml.rotation.x = Math.PI / 2; ml.position.set(0, .3, -.012); ml.rotation.set(-Math.PI / 2, 0, 0); ml.position.set(0, .32, .02); truelle.add(ml);
    place(truelle, FORMES.truelle.c);
    M.objets = { tel, tasse, truelle };
  }
  // distance signée d'un point (repère de la main) à la surface d'un objet
  const sdf = (F, p) => {
    if (F.type === 'boite') { const qx = Math.abs(p.x - F.c[0]) - F.h[0], qy = Math.abs(p.y - F.c[1]) - F.h[1], qz = Math.abs(p.z - F.c[2]) - F.h[2];
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0); }
    const dx = Math.abs(p.x - F.c[0]) - F.hl, dr = Math.hypot(p.y - F.c[1], p.z - F.c[2]) - F.r;
    return Math.min(Math.max(dx, dr), 0) + Math.hypot(Math.max(dx, 0), Math.max(dr, 0));
  };
  // Solveur de prise : pour chaque doigt (et le pouce), cherche la courbure des phalanges qui touche l'objet
  // sans le pénétrer. Calculé une fois par main et par objet (l'objet est fixe dans le repère de la main).
  const PRISES = {};
  function calculerPrise(cote, objet) {
    const cle = cote + objet; if (PRISES[cle]) return PRISES[cle];
    const M = mains[cote], s = M.s, F = FORMES[objet], X = new THREE.Vector3(1, 0, 0);
    const res = { doigts: [], pouce: null };
    M.doigts.forEach((ph, i) => {
      const B = ph[0].position.clone(), sp = ph[0].userData.ecart ?? ph[0].rotation.z, L = ph[0].userData.L, R = ph[0].userData.R;
      let best = null;
      for (let a1 = 0; a1 <= 1.65; a1 += .075) for (let a2 = 0; a2 <= 1.85; a2 += .085) {
        const a3 = Math.min(1.45, a2 * .9);
        const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-a1, 0, sp)), q1 = q0.clone().multiply(new THREE.Quaternion().setFromAxisAngle(X, -a2)), q2 = q1.clone().multiply(new THREE.Quaternion().setFromAxisAngle(X, -a3));
        const E1 = B.clone().add(new THREE.Vector3(0, -L[0], 0).applyQuaternion(q0)), E2 = E1.clone().add(new THREE.Vector3(0, -L[1], 0).applyQuaternion(q1)), T = E2.clone().add(new THREE.Vector3(0, -L[2], 0).applyQuaternion(q2));
        let pen = 0; for (const [A, Bp] of [[B, E1], [E1, E2], [E2, T]]) for (let k = 1; k <= 4; k++) pen += Math.max(0, R - sdf(F, A.clone().lerp(Bp, k / 4)));
        const cout = 60 * pen + 4 * Math.max(0, sdf(F, T) - R) + 1.2 * Math.max(0, sdf(F, E2) - R) + .02 * (a1 + a2);
        if (!best || cout < best.cout) best = { cout, a: [a1, a2, a3] };
      }
      res.doigts.push(best.a);
    });
    // pouce : base dans la paume, deux rotations à la base et une courbure
    const [p1, p2, p3] = M.pouce, Bp = p1.position.clone(); let best = null;
    for (let rx = -1.8; rx <= .4; rx += .1) for (let rz = 0; rz <= 1.7; rz += .1) for (let c = 0; c <= 1.3; c += .13) {
      const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, s * rz)), q1 = q0.clone().multiply(new THREE.Quaternion().setFromAxisAngle(X, -c)), q2 = q1.clone().multiply(new THREE.Quaternion().setFromAxisAngle(X, -c * .8));
      const E1 = Bp.clone().add(new THREE.Vector3(0, -.12, 0).applyQuaternion(q0)), E2 = E1.clone().add(new THREE.Vector3(0, -.1, 0).applyQuaternion(q1)), T = E2.clone().add(new THREE.Vector3(0, -.08, 0).applyQuaternion(q2));
      let pen = 0; for (const [A, B2] of [[Bp, E1], [E1, E2], [E2, T]]) for (let k = 1; k <= 3; k++) pen += Math.max(0, .078 - sdf(F, A.clone().lerp(B2, k / 3)));
      const cout = 60 * pen + 4 * Math.max(0, sdf(F, T) - .078) + .5 * Math.max(0, sdf(F, E2) - .078) + .01 * Math.abs(rx);
      if (!best || cout < best.cout) best = { cout, r: [rx, rz, c] };
    }
    res.pouce = best.r; PRISES[cle] = res; return res;
  }

  // ---------------- contrôle : IK des bras et des jambes, mains, visage ----------------
  const v3 = (a) => new THREE.Vector3(...a);
  // résout l'IK à deux segments dans le repère du parent de l'épaule ; cible en coordonnées monde du personnage
  // IK à deux segments : le coude est placé dans le plan (épaule, cible, pôle), puis chaque os oriente son -y vers l'articulation suivante
  function ik2(o1, o2, o3, l1, l2, cible, pole, etirement = 1.06, collision = null) {
    racine.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(o1.parent.matrixWorld).invert();
    const T = v3(cible).applyMatrix4(racine.matrixWorld).applyMatrix4(inv);
    const P = pole.clone().transformDirection(racine.matrixWorld).transformDirection(inv);
    const S = o1.position.clone(), d = T.clone().sub(S), n = d.length() || 1e-6, dir = d.clone().divideScalar(n);
    const k = Math.min(etirement, Math.max(1, n / ((l1 + l2) * .985))), L1 = l1 * k, L2 = l2 * k;
    o2.position.y = -L1; if (o3) o3.position.y = -L2;
    const D = Math.min(n, L1 + L2 - 1e-4), a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    let perp = P.clone().addScaledVector(dir, -P.dot(dir)); if (perp.lengthSq() < 1e-8) perp.set(0, 0, 1); perp.normalize();
    // collision : si le coude ou les segments entrent dans le corps, on fait tourner le plan du coude autour de l'axe
    // épaule → main jusqu'à trouver l'orientation libre la plus proche de celle demandée
    if (collision) {
      let meilleur = null;
      for (const ang of [0, .26, -.26, .52, -.52, .79, -.79, 1.05, -1.05, 1.31, -1.31, 1.57, -1.57, 1.83, -1.83, 2.1, -2.1, 2.36, -2.36, 2.62, -2.62, 2.88, -2.88, Math.PI]) {
        const pr = perp.clone().applyAxisAngle(dir, ang), E2 = S.clone().addScaledVector(dir, a).addScaledVector(pr, h);
        const pen = collision(S, E2, S.clone().addScaledVector(dir, D));
        if (!meilleur || pen < meilleur.pen - 1e-4) meilleur = { pen, pr };
        if (pen <= 1e-4) break;
      }
      perp = meilleur.pr;
    }
    const E = S.clone().addScaledVector(dir, a).addScaledVector(perp, h);
    const Wp = S.clone().addScaledVector(dir, D);
    o1.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), E.clone().sub(S).normalize());
    // vrille de l'épaule : l'axe local +x reste perpendiculaire au plan du coude (le pli se fait toujours dans le bon sens)
    const yAxe = E.clone().sub(S).normalize().negate(), xVoulu = new THREE.Vector3().crossVectors(perp, yAxe.clone().negate()).normalize();
    const xAct = new THREE.Vector3(1, 0, 0).applyQuaternion(o1.quaternion);
    let ang = Math.atan2(new THREE.Vector3().crossVectors(xAct, xVoulu).dot(yAxe), xAct.dot(xVoulu));
    o1.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(yAxe, ang));
    const dLoc = Wp.clone().sub(E).normalize().applyQuaternion(o1.quaternion.clone().invert());
    o2.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dLoc);
    return collision ? collision(S, E, Wp) : 0;
  }
  // volume du corps dans le repère du torse (le torse est à y 1,6) : distance signée approchée à la surface du haricot
  const RBRAS = .16, RMAIN = .26;   // marges : rayon visible du bras (contact toléré contre le flanc) et de la main
  const horsCorps = (P, marge) => { const y = P.y + YT, r = rayon(Math.min(H - .01, Math.max(.01, y))); if (r < .05) return 1;
    const q = Math.hypot(P.x / r, P.z / (PZ * r)); return (q - 1) * r - marge; };   // > 0 : dehors
  // repousse un point (repère du torse) hors du corps, le long de la normale horizontale de l'ellipse
  const repousser = (P, marge) => { const d = horsCorps(P, marge); if (d >= 0) return P; const y = P.y + YT, r = rayon(Math.min(H - .01, Math.max(.01, y)));
    let nx = P.x / r, nz = P.z / (PZ * r); const n = Math.hypot(nx, nz) || 1; if (n < 1e-3) { nx = 1; nz = 0; }
    const k = (r + marge + .02) / r; return new THREE.Vector3(nx / n * r * k, P.y, nz / n * PZ * r * k); };
  function ikBras(cote, cible, coude = 1) {
    const s = cote === 'D' ? 1 : -1, ep = os['epaule' + cote];
    const pole = coude >= 0 ? new THREE.Vector3(s, -.35, -.35) : new THREE.Vector3(s * .35, -1, -.25);
    // la main ne peut pas être à l'intérieur du corps : la cible est repoussée à la surface (repère du torse)
    racine.updateMatrixWorld(true);
    const invT = new THREE.Matrix4().copy(bTorse.matrixWorld).invert();
    let Tt = v3(cible).applyMatrix4(racine.matrixWorld).applyMatrix4(invT);
    // la main ne traverse pas le corps : elle ne dépasse pas le milieu du ventre vers l'autre côté, et passe devant lui
    Tt.x = s > 0 ? Math.max(Tt.x, -.45) : Math.min(Tt.x, .45);
    { const r = rayon(Math.min(H - .01, Math.max(.01, Tt.y + YT))), av = PZ * Math.sqrt(Math.max(0, r * r - Math.min(Tt.x * Tt.x, r * r * .98)));
      if (Math.abs(Tt.x) < r + RMAIN && Tt.z < av + RMAIN && Tt.y + YT < H - .3) Tt.z = av + RMAIN + .06; }
    Tt = repousser(Tt, RMAIN);
    const enPerso = v => v.clone().applyMatrix4(bTorse.matrixWorld).applyMatrix4(new THREE.Matrix4().copy(racine.matrixWorld).invert()).toArray();
    // pénétration d'un bras (épaule S, coude E, poignet W) : échantillons le long des deux segments, hors racine de l'épaule
    const col = (S, E, Wp) => { let pen = 0;
      for (let i = 4; i <= 6; i++) { const P = S.clone().lerp(E, i / 6); pen += Math.max(0, -horsCorps(P, RBRAS)); }   // la racine de l épaule est ancrée dans le flanc
      for (let i = 1; i <= 6; i++) { const P = E.clone().lerp(Wp, i / 6); pen += Math.max(0, -horsCorps(P, RBRAS)); }
      return pen; };
    // si aucun plan de coude n'est libre, la cible avance pas à pas vers l'avant et l'extérieur jusqu'à libérer le bras
    let pen = 0;
    for (let essai = 0; essai < 12; essai++) {
      pen = ik2(ep, os['coude' + cote], os['poignet' + cote], DIM.bras.haut, DIM.bras.avant, enPerso(Tt), pole, 1.06, col);
      if (pen <= .01) break;
      // glisse la cible vers un point sûr sur le côté, à la même hauteur (au plus haut au niveau du casque)
      const sur = new THREE.Vector3(s * 2.9, Math.max(-.6, Math.min(Tt.y, 1.4)), .6);   // bras écarté du flanc, à portée
      Tt.lerp(sur, .25); Tt = repousser(Tt, RMAIN);
    }
  }
  function ikJambe(cote, cible) {
    const ha = os['hanche' + cote], ge = os['genou' + cote], ch = os['cheville' + cote];
    ik2(ha, ge, ch, DIM.jambe.haut, DIM.jambe.bas, cible, new THREE.Vector3(0, 0, 1), 1);
    ch.quaternion.copy(ha.quaternion.clone().multiply(ge.quaternion).invert());   // pied à plat
  }
  // fermeture : 0 main ouverte … 1 poing ; formes prédéfinies (mêmes noms que la 2D)
  function poserMain(cote, m = {}) {
    const M = mains[cote], s = M.s, forme = m.forme || 'ouverte';
    const base = { ouverte: 0, salut: 0, poing: 1, tient: .85, pointe: 1, pouce: 1 }[forme] ?? 0;
    const f = m.fermeture ?? base, ecart = (m.ecart ?? (forme === 'salut' ? 1.6 : 1));
    M.doigts.forEach((ph, i) => {
      let fi = f; if (forme === 'pointe' && i === 3) fi = 0;   // index (côté pouce) tendu
      if (m.doigts && m.doigts[i] != null) fi = m.doigts[i];
      ph[0].rotation.set(-fi * 1.45, 0, (i - 1.5) * .12 * -s * ecart * (1 - fi * .7));
      ph[1].rotation.set(-fi * 1.55, 0, 0); ph[2].rotation.set(-fi * 1.25, 0, 0);
    });
    const pf = m.pouceFermeture ?? (forme === 'pouce' ? 0 : forme === 'ouverte' || forme === 'salut' ? .1 : f);
    M.pouce[0].rotation.set(-.35 - pf * .8, 0, s * (.85 - pf * .75)); M.pouce[1].rotation.set(-pf * .5, 0, -s * pf * .35); M.pouce[2].rotation.set(-pf * .6, 0, 0);
    M.pouceHaut = forme === 'pouce';
    if (M.pouceHaut) { M.pouce[1].rotation.set(0, 0, 0); M.pouce[2].rotation.set(0, 0, 0); }
    for (const [k, o] of Object.entries(M.objets)) o.visible = m.objet === k;
    if (m.objet && FORMES[m.objet]) {   // prise réelle : chaque phalange posée sur la surface de l'objet
      const P = calculerPrise(cote, m.objet);
      M.doigts.forEach((ph, i) => { const [a1, a2, a3] = P.doigts[i]; ph[0].rotation.set(-a1, 0, ph[0].userData.ecart); ph[1].rotation.set(-a2, 0, 0); ph[2].rotation.set(-a3, 0, 0); });
      const [rx, rz, c] = P.pouce; M.pouce[0].rotation.set(rx, 0, s * rz); M.pouce[1].rotation.set(-c, 0, 0); M.pouce[2].rotation.set(-c * .8, 0, 0); M.pouceHaut = false;
    }
    M.reglage = { forme, objet: m.objet, flexion: m.flexion ?? 0, inclinaison: m.inclinaison ?? 0, torsion: m.torsion ?? 0, doigtsVers: m.doigtsVers, paumeVers: m.paumeVers };
  }
  // Orientation naturelle de la main pour chaque forme (repère du personnage, main droite ; miroir en x pour la gauche) :
  // [direction des doigts, direction de la paume]
  const ORIENT = {
    ouverte: [[0, -1, .2], [-1, 0, .25]], salut: [[.12, 1, .05], [0, .05, 1]], poing: [[0, -1, .35], [-1, 0, 0]], pointe: [[.05, 1, .15], [-.25, 0, 1]],
    pouce: [[-.15, 0, 1], [-1, 0, -.1]], tient: [[0, -1, .4], [-1, 0, 0]], tel: [[0, .2, -1], [-1, 0, .1]], tasse: [[-.25, 0, 1], [-1, 0, -.15]], truelle: [[0, -.4, 1], [-1, 0, 0]],
  };
  // Le poignet : oriente l'os « main » vers l'orientation voulue, puis applique flexion, inclinaison et torsion,
  // en limitant l'angle avec l'avant-bras (flexion 80°, inclinaison 35°) pour qu'il ne se casse jamais.
  function poserPoignet(cote) {
    const M = mains[cote], s = M.s, R = M.reglage || { forme: 'ouverte' };
    const o = ORIENT[R.objet] || ORIENT[R.forme] || ORIENT.ouverte;
    const dv = v3(R.doigtsVers || [o[0][0] * s, o[0][1], o[0][2]]).normalize(), pv = v3(R.paumeVers || [o[1][0] * s, o[1][1], o[1][2]]).normalize();
    racine.updateMatrixWorld(true);
    const qPar = M.main.parent.getWorldQuaternion(new THREE.Quaternion()), qRac = racine.getWorldQuaternion(new THREE.Quaternion());
    const versLocal = v => v.clone().applyQuaternion(qRac).applyQuaternion(qPar.clone().invert());
    let doigts = versLocal(dv), paume = versLocal(pv);
    // limite d'angle entre les doigts et l'avant-bras (axe -y du parent)
    const avant = new THREE.Vector3(0, -1, 0), ang = doigts.angleTo(avant), MAX = 1.4;
    if (ang > MAX) { const axe = new THREE.Vector3().crossVectors(avant, doigts).normalize(); if (axe.lengthSq() > 1e-6) doigts = avant.clone().applyAxisAngle(axe, MAX); }
    // base orthonormée : -y = doigts, +z = paume (orthogonalisée)
    const yL = doigts.clone().negate().normalize(), zL = paume.clone().addScaledVector(yL, -paume.dot(yL));
    if (zL.lengthSq() < 1e-6) zL.set(0, 0, 1); zL.normalize(); const xL = new THREE.Vector3().crossVectors(yL, zL).normalize();
    M.main.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xL, yL, zL));
    // réglages fins : flexion (paume vers l'avant-bras), inclinaison (côté pouce / auriculaire), torsion (autour des doigts)
    const fl = Math.max(-1.2, Math.min(1.2, R.flexion)), inc = Math.max(-.6, Math.min(.6, R.inclinaison)), tor = Math.max(-1.6, Math.min(1.6, R.torsion));
    M.main.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(fl, tor, inc * s, 'YXZ')));
  }
  // ===== fin de la mécanique reprise =====
  function poserVisage(v = {}) {
    for (const cote of ['G', 'D']) {
      const Y = yeux[cote], gx = v.regardX ?? 0, gy = v.regardY ?? 0, taille = v.oeil ?? 1;
      Y.pupille.rotation.set(-gy * .45, gx * .45, 0); Y.pivot.scale.setScalar(taille);
      const ferme = Math.max(v.paupieres ?? .1, v.cligne ?? 0);
      Y.paupH.rotation.x = -Math.PI * (1 - Math.min(1, ferme)) * .98; Y.paupB.rotation.x = -Math.max(0, (v.cligne ?? 0) - .5) * Math.PI * .5 - .05;
      const sc = cote === 'D' ? -1 : 1;
      Y.sourcil.position.y = Y.sy + (v.sourcils ?? 0) * .07 + (taille - 1) * .3;
      Y.sourcil.rotation.z = (v.froncer ?? 0) * .3 * sc;
    }
    matBouche.map = texBouche[v.bouche] || texBouche.sourire; matBouche.needsUpdate = true;
  }
  const REPOS = { mainG: [-1.5, 2.25, .7], mainD: [1.5, 2.25, .7] };
  function poser(p = {}) {
    racine.position.set(...(p.position || [0, 0, 0])); racine.rotation.y = p.rotationY ?? 0;
    bTorse.rotation.set((p.pencheAvant ?? 0), 0, -(p.penche ?? 0)); bTorse.scale.set(1, p.etire ?? 1, 1);
    bTete.rotation.set(p.teteX ?? 0, p.teteY ?? 0, -(p.teteZ ?? 0));
    bCasq.position.y = p.casquette ?? 0;
    ikBras('G', p.brasG?.main || REPOS.mainG, p.brasG?.coude ?? 1);
    ikBras('D', p.brasD?.main || REPOS.mainD, p.brasD?.coude ?? 1);
    ikJambe('G', p.piedG || [-.62, .44, .1]); ikJambe('D', p.piedD || [.62, .44, .1]);
    poserMain('G', p.mainG); poserMain('D', p.mainD); poserPoignet('G'); poserPoignet('D');
    poserVisage(p.visage);
    racine.updateMatrixWorld(true);
    for (const cote of ['G', 'D']) {
      const M = mains[cote];
      const versMonde = (obj, dirLocal, dirMonde) => {   // oriente dirLocal de obj vers dirMonde (repère du personnage)
        const qp = obj.parent.getWorldQuaternion(new THREE.Quaternion()), qr = racine.getWorldQuaternion(new THREE.Quaternion());
        const cible = dirMonde.clone().applyQuaternion(qr).applyQuaternion(qp.clone().invert());
        obj.quaternion.setFromUnitVectors(dirLocal, cible.normalize());
      };
      const [p1, p2, p3] = M.pouce;
      p1.position.copy(p1.userData.repos || (p1.userData.repos = p1.position.clone())); p2.position.y = -.12; p3.position.y = -.1;
      if (M.pouceHaut) {   // pouce levé : base remontée au-dessus du poing, phalanges un peu allongées, toujours vers le haut de l'écran
        const qp = M.main.getWorldQuaternion(new THREE.Quaternion()).invert(), haut = new THREE.Vector3(0, 1, 0).applyQuaternion(racine.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(qp);
        p2.position.y = -.14; p3.position.y = -.12;
        racine.updateMatrixWorld(true);
        versMonde(p1, new THREE.Vector3(0, -1, 0), new THREE.Vector3(.1 * M.s, 1, .2));
      }
    }
    racine.updateMatrixWorld(true);
  }
  poser({});
  return { racine, os, mats, mains, yeux, variantes, poser, poserMain, poserVisage, poserPoignet, ikBras, rayon, surface, DIM };
}
