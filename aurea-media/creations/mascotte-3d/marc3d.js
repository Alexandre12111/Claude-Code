// Marc, plombier fictif de la série : modèle 3D articulé, même famille que Gaspard (ombrage en paliers, contour brun, liseré de lumière).
// Ce fichier est la partie « corps » ; marc3d.js est assemblé par construire-marc.py à partir de ce fichier et de la mécanique de
// gaspard3d.js (mains à quatre doigts, prise des objets, cinématique inverse des bras et des jambes), pour qu'il n'existe qu'une seule mécanique.
// Repère : pieds au sol en (0, 0, 0), y vers le haut, z vers la caméra. 1 unité = 100 px du dessin 2D. Hauteur : environ 8,1 (casquette comprise).
// FICHIER GÉNÉRÉ par construire-marc.py : modifier marc3d-corps.js (corps) ou gaspard3d.js (mécanique), puis relancer le script.
export const COULEURS_MARC = {
  peau: 0xf0b48f, peauOmbre: 0xd9966f, peauClair: 0xf8cfae, joue: 0xff8a6b, cheveux: 0x6b4128, cheveuxClair: 0x8a5a3a, moustache: 0x5e3822,
  tshirt: 0xf2c14e, tshirtOmbre: 0xdba532, salopette: 0x3a6db5, salopetteOmbre: 0x2c5594, couture: 0xf2c14e, metal: 0xd9dde3,
  casquette: 0x2f5fa8, casquetteOmbre: 0x234a86, visiere: 0x264f8f, bande: 0x1c3a6b,
  chaussure: 0x6b4128, chaussureClair: 0x8a5a3a, semelle: 0x2a1d14, lacet: 0xf3e6cf, trait: 0x3a2315, iris: 0x4a6f96, pupille: 0x140d09,
  tel: 0x434a5a, ecran: 0x3b5c8f, crayon: 0xffd23f, cle: 0xb9c2cc,
};
export const DIM_MARC = {
  torse: { bas: 2.5, haut: 5.35, profondeur: .8 }, epaule: { x: 1.02, y: 4.95 }, bras: { haut: 1.22, avant: 1.14 },
  hanche: { x: .5, y: 2.95 }, jambe: { haut: 1.33, bas: 1.3 }, tete: { y: 6.5, rx: 1.16, ry: 1.2, rz: 1.04 },
};
const YT = 3.4;   // hauteur de l'os du torse (pli du corps)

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

  // ---------------- torse : profil (bassin rond, ventre de bon vivant, épaules tombantes) ----------------
  const H = DIM.torse.haut, PZ = DIM.torse.profondeur;
  const PROF = [[2.5, .98], [2.75, 1.1], [3.1, 1.2], [3.55, 1.26], [3.95, 1.24], [4.35, 1.18], [4.7, 1.14], [4.95, 1.04], [5.15, .82], [5.3, .5], [5.35, .02]];
  const rayon = y => { if (y <= PROF[0][0]) return PROF[0][1]; if (y >= H) return 0;
    for (let i = 1; i < PROF.length; i++) if (PROF[i][0] >= y) { const a = PROF[i - 1], b = PROF[i], t = (y - a[0]) / (b[0] - a[0]); const u = t * t * (3 - 2 * t); return a[1] + (b[1] - a[1]) * u; }
    return 0; };
  const ventre = y => .14 * Math.exp(-(((y - 3.55) / .45) ** 2));   // le ventre avance un peu
  const surface = (x, y, decal = 0) => {
    const r = rayon(y), xx = Math.min(Math.abs(x), r * .999), z = PZ * Math.sqrt(Math.max(0, r * r - xx * xx)) + ventre(y) * (1 - (xx / r) ** 2);
    const n = new THREE.Vector3(x / (r * r || 1), 0, z / (PZ * PZ * r * r || 1)).normalize();
    const dy = (rayon(y + .02) - rayon(y - .02)) / .04; n.y = -dy * .35; n.normalize();
    return { p: new THREE.Vector3(x, y, z).addScaledVector(n, decal), n };
  };
  const tour = (y0, y1, ecart = 0, n = 48, phi0 = 0, phiL = Math.PI * 2) => {   // lathe du torse entre y0 et y1, gonflé de « ecart »
    const pts = []; for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; pts.push(new THREE.Vector2(Math.max(.0001, rayon(y) + ecart), y)); }
    const g = new THREE.LatheGeometry(pts, 72, phi0, phiL); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = rayon(y) + ecart || 1; p.setZ(i, z * PZ + (z > 0 ? ventre(y) * (1 - (x / r) ** 2) : 0)); }
    g.computeVertexNormals(); return g; };

  // ---------------- squelette ----------------
  const racine = new THREE.Group(); racine.name = 'Marc';
  const bRacine = os_('racine', null); racine.add(bRacine);
  const bBassin = os_('bassin', bRacine, 0, 2.95, 0);
  const bTorse = os_('torse', bBassin, 0, YT - 2.95, 0);
  const bCou = os_('cou', bTorse, 0, 5.3 - YT, 0);
  const bTete = os_('tete', bCou, 0, DIM.tete.y - 5.3, .04);
  const peau = (geo, poids) => { const pos = geo.attributes.position, si = [], sw = [];
    for (let i = 0; i < pos.count; i++) { const w = poids(pos.getY(i)); si.push(0, 1, 0, 0); sw.push(w, 1 - w, 0, 0); }
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); };
  const poidsTorse = y => 1 - lisse(3.15, 3.75, y);
  const skinnes = [];
  const habille = (geo, mat, nom, ep = 1) => { peau(geo, poidsTorse); const m = new THREE.SkinnedMesh(geo, mat); m.name = nom; avecContour(m, ep); racine.add(m); if (m.userData.contourSkin) racine.add(m.userData.contourSkin); skinnes.push(m); return m; };
  // tee-shirt (tout le torse) puis salopette : ceinture haute et plastron
  habille(tour(2.5, 5.35), mats.tshirt, 'tshirt');
  habille(tour(2.5, 3.72, .035), mats.salopette, 'salopette_taille');
  const surTorse = (obj, x, y, z) => { obj.position.set(x, y - YT, z); bTorse.add(obj); return obj; };
  const plastron = maillage(tour(3.6, 4.72, .045, 24, -.62, 1.24), mats.salopette, 'plastron'); plastron.material = mats.salopette; surTorse(plastron, 0, YT, 0); plastron.position.y = -YT;
  // surpiqûres dorées : bord du plastron et de la taille (petites capsules en pointillé)
  const pointilles = (f, n, nom) => { const g = new THREE.Group(); g.name = nom;
    for (let i = 0; i < n; i++) { const a = f(i / n), b = f((i + .5) / n); const d = b.clone().sub(a); const c = new THREE.Mesh(new THREE.CapsuleGeometry(.014, d.length() * .9, 2, 6), mats.couture);
      c.position.copy(a.clone().add(b).multiplyScalar(.5)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(c); } return g; };
  const bord = (y, phi, dec = .06) => { const r = rayon(y) + dec, x = Math.sin(phi) * r, z0 = Math.cos(phi) * r; return new THREE.Vector3(x, y, z0 * PZ + (z0 > 0 ? ventre(y) * (1 - (x / r) ** 2) : 0)); };
  surTorse(pointilles(u => bord(4.64, -.55 + 1.1 * u), 14, 'couture_plastron_haut'), 0, YT, 0).position.y = -YT;
  for (const s of [-1, 1]) surTorse(pointilles(u => bord(3.7 + .92 * u, s * .55), 12, 'couture_plastron_cote'), 0, YT, 0).position.y = -YT;
  { const g = pointilles(u => bord(3.62, u * Math.PI * 2, .05), 60, 'couture_taille'); g.position.y = -YT; bTorse.add(g); }
  // poche du plastron, crayon et clé à molette
  { const ps = surface(0, 4.08, .07); const poche = maillage(new THREE.BoxGeometry(.66, .44, .05, 4, 4, 1), mats.salopetteOmbre, 'poche'); poche.position.set(0, 4.08 - YT, ps.p.z + .01); poche.rotation.x = -.18; bTorse.add(poche);
    const rab = maillage(new THREE.BoxGeometry(.68, .12, .06), mats.salopetteOmbre, 'poche_rabat', true, .7); rab.position.set(0, .2, .015); poche.add(rab);
    const cr = maillage(new THREE.CylinderGeometry(.04, .04, .5, 6), mats.crayon, 'crayon', true, .6); cr.position.set(-.18, .3, -.01); cr.rotation.z = .12; poche.add(cr);
    const pt = new THREE.Mesh(new THREE.ConeGeometry(.04, .1, 6), mats.peauClair); pt.position.y = .3; cr.add(pt); }
  // bretelles : sur les épaules jusqu'au dos, boucles métalliques
  for (const s of [-1, 1]) {
    const P = [bord(4.68, s * .5, .055), bord(5.0, s * .62, .05), [s * .72, 5.24, .1], [s * .66, 5.12, -.5], bord(4.4, s * (Math.PI - .4), .05)].map(v => v.toArray ? v.toArray() : v);
    const b = maillage(tubeEffile(P, () => .07, 40, 10), mats.salopette, 'bretelle'); b.scale.set(1, 1, 1); b.position.y = -YT; bTorse.add(b);
    const q = bord(4.66, s * .5, .1); const boucle = maillage(new THREE.BoxGeometry(.26, .22, .06), mats.metal, 'boucle', true, .7); boucle.position.set(q.x, q.y - YT, q.z); boucle.rotation.set(-.3, s * .45, 0); bTorse.add(boucle);
    const tr = new THREE.Mesh(new THREE.BoxGeometry(.12, .1, .07), mats.salopetteOmbre); boucle.add(tr);
    const b2 = bord(3.5, s * 1.45, .07); const bouton = maillage(new THREE.CylinderGeometry(.08, .08, .04, 16), mats.metal, 'bouton_cote', true, .6); bouton.rotation.x = Math.PI / 2; bouton.position.set(b2.x, b2.y - YT, b2.z); bouton.lookAt(bouton.position.clone().add(new THREE.Vector3(b2.x, 0, b2.z))); bTorse.add(bouton);
  }
  // col du tee-shirt et cou
  { const col = maillage(new THREE.TorusGeometry(.5, .07, 10, 40), mats.tshirtOmbre, 'col', true, .7); col.rotation.x = Math.PI / 2 - .12; col.scale.set(1, .85, 1); col.position.set(0, 5.28 - YT, .04); bTorse.add(col);
    const cou = maillage(new THREE.CylinderGeometry(.42, .46, .62, 24), mats.peau, 'cou'); cou.position.y = .2; bCou.add(cou); }

  // ---------------- tête : crâne à mâchoire large, oreilles, cheveux, yeux, sourcils, nez patate, moustache en guidon ----------------
  const T = DIM.tete, TY = T.y;
  const ecartMachoire = y => 1 + .1 * Math.max(0, -y / T.ry);   // la mâchoire s'élargit vers le bas
  const zTete = (x, y) => { const rx = T.rx * ecartMachoire(y); return T.rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - (y / T.ry) ** 2)); };
  const nTete = (x, y) => { const rx = T.rx * ecartMachoire(y); return new THREE.Vector3(x / (rx * rx), y / (T.ry * T.ry), zTete(x, y) / (T.rz * T.rz)).normalize(); };
  const teteG = new THREE.Group(); teteG.name = 'tete_geo'; teteG.position.y = TY - DIM.tete.y; bTete.add(teteG);   // repère : centre du crâne
  { const g = new THREE.SphereGeometry(1, 64, 48), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) * T.ry; p.setXYZ(i, p.getX(i) * T.rx * ecartMachoire(y), y - (y < -.6 ? (y + .6) * .08 : 0), p.getZ(i) * T.rz); }
    g.computeVertexNormals(); teteG.add(maillage(g, mats.peau, 'crane')); }
  const surTete = (o, x, y, dz = 0) => { const n = nTete(x, y); o.position.set(x, y, zTete(x, y)).addScaledVector(n, dz); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); teteG.add(o); return o; };
  for (const s of [-1, 1]) { const o = maillage(new THREE.SphereGeometry(.26, 24, 16), mats.peau, 'oreille'); o.scale.set(.55, 1, .85); o.position.set(s * 1.1, -.05, -.05); teteG.add(o);
    const cr = new THREE.Mesh(new THREE.SphereGeometry(.14, 16, 10), mats.peauOmbre); cr.scale.set(.5, 1, .5); cr.position.set(s * .05, 0, .02); o.add(cr); }
  // cheveux : pattes et nuque sous la casquette
  for (const s of [-1, 1]) { const p = maillage(new THREE.SphereGeometry(.24, 20, 14), mats.cheveux, 'patte'); p.scale.set(.5, 1.4, .8); p.position.set(s * 1.1, .2, .1); teteG.add(p); }
  { const g = new THREE.SphereGeometry(1.04, 48, 24, Math.PI * 1.08, Math.PI * .84, Math.PI * .3, Math.PI * .36), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, -z), dent = y < -.05 ? .06 * Math.abs(Math.sin(a * 9)) : 0;
      const yy = y * T.ry + dent; p.setXYZ(i, x * T.rx * ecartMachoire(yy) * 1.02, yy, z * T.rz * 1.02); }
    g.computeVertexNormals(); const m = maillage(g, mats.cheveux, 'cheveux_nuque'); m.material = mats.cheveux; teteG.add(m);
    const g2 = g.clone(); const fond = new THREE.Mesh(g2, mats.cheveux.clone()); fond.material.side = THREE.BackSide; teteG.add(fond); }
  // yeux (repris de Gaspard : ellipsoïde où pupille et paupières glissent sans traverser)
  const yeux = {};
  for (const [cote, s] of [['G', -1], ['D', 1]]) {
    const x = s * .42, y = -.02, pivot = os_('oeil' + cote, teteG); surTete(pivot, x, y, -.08);
    const etire = new THREE.Group(); etire.scale.set(.32, .38, .17); pivot.add(etire);
    const blanc = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), mats.oeil); avecContour(blanc, .7); etire.add(blanc);
    const cap = (r, ang, mat) => { const g = new THREE.SphereGeometry(r, 40, 12, 0, Math.PI * 2, 0, ang); g.rotateX(Math.PI / 2); return new THREE.Mesh(g, mat); };
    const pupille = new THREE.Group(); etire.add(pupille);
    pupille.add(cap(1.012, .66, mats.irisB)); pupille.add(cap(1.024, .36, mats.pupille));
    const r1 = new THREE.Group(); r1.rotation.set(-.26, .2, 0); r1.add(cap(1.036, .15, mats.reflet)); pupille.add(r1);
    const r2 = new THREE.Group(); r2.rotation.set(.22, -.18, 0); r2.add(cap(1.036, .06, mats.reflet)); pupille.add(r2);
    const calotte = haut => { const g = new THREE.SphereGeometry(1.05, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2); g.rotateX(haut ? Math.PI / 2 : -Math.PI / 2);
      const m = new THREE.Mesh(g, mats.peau.clone()); m.material.side = THREE.DoubleSide; const piv = new THREE.Group(); piv.add(m); etire.add(piv); return piv; };
    const paupH = calotte(true), paupB = calotte(false);
    // sourcil broussailleux : tube effilé épais
    const sourcil = maillage(tubeEffile([[-.24, -.04, 0], [-.05, .07, .04], [.16, .05, .03], [.27, -.03, 0]].map(([a, b, c]) => [a * s * -1, b, c]), t => .075 * Math.sin(Math.PI * (.15 + .85 * t)) ** .6 + .018, 30, 10), mats.cheveux, 'sourcil' + cote, true, .7);
    const pivS = new THREE.Group(); pivS.add(sourcil); surTete(pivS, s * .44, .33, .13);
    yeux[cote] = { pivot, pupille, paupH, paupB, sourcil: pivS, sy: pivS.position.y };
  }
  // nez patate
  { const n = maillage(new THREE.SphereGeometry(1, 36, 24), mats.peauOmbre, 'nez'); n.scale.set(.32, .28, .28); surTete(n, 0, -.28, .12);
    for (const s of [-1, 1]) { const a = maillage(new THREE.SphereGeometry(1, 20, 14), mats.peauOmbre, 'narine'); a.scale.set(.15, .13, .13); surTete(a, s * .21, -.38, .02); }
    const rf = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); rf.scale.set(.08, .05, .03); surTete(rf, -.09, -.17, .38); }
  // joues
  for (const s of [-1, 1]) { const j = new THREE.Mesh(new THREE.CircleGeometry(1, 28), mats.jouesB); j.scale.set(.26, .16, 1); surTete(j, s * .7, -.3, .01); }
  // bouche : décalque dessiné (mêmes formes que les personnages 2D), plaqué sur le visage ; la moustache passe devant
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
  { const g = new THREE.PlaneGeometry(1.0, .625, 20, 12), p = g.attributes.position, yb = -.7;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + yb; p.setXYZ(i, x, y, zTete(x, y) + .012); }
    g.computeVertexNormals(); const b = new THREE.Mesh(g, matBouche); b.name = 'bouche'; b.renderOrder = 2; teteG.add(b); }
  // moustache en guidon : deux mèches épaisses qui s'effilent et remontent en boucle
  for (const s of [-1, 1]) {
    const P = [[0, -.47], [s * .17, -.49], [s * .36, -.51], [s * .53, -.45], [s * .62, -.32], [s * .58, -.23], [s * .5, -.26]].map(([x, y], i) => [x, y, zTete(Math.min(Math.abs(x), .9) * Math.sign(x || 1), y) + .1 - i * .012]);
    const m = maillage(tubeEffile(P, t => .1 * Math.pow(1 - t, .8) + .022, 48, 14), mats.moustache, 'moustache', true, .8); teteG.add(m);
  }
  { const c = maillage(new THREE.SphereGeometry(1, 24, 16), mats.moustache, 'moustache_centre', true, .8); c.scale.set(.2, .1, .1); c.position.set(0, -.46, zTete(0, -.46) + .07); teteG.add(c); }

  // ---------------- casquette : six pans, coutures, bouton, visière galbée, bande arrière, badge ----------------
  const bCasq = os_('casquette', bTete, 0, 0, 0); const casq = new THREE.Group(); casq.name = 'casquette'; casq.position.set(0, .72, -.05); casq.rotation.x = -.06; bCasq.add(casq);
  const CR = { rx: 1.25, ry: .86, rz: 1.27 };
  { const g = new THREE.SphereGeometry(1, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * CR.rx, y * CR.ry * (1 + .14 * Math.max(0, z) * (1 - y)), z * CR.rz); }
    g.computeVertexNormals(); casq.add(maillage(g, mats.casquette, 'casquette_calotte')); }
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6, pts = [];
    for (let i = 0; i <= 20; i++) { const th = i / 20 * Math.PI / 2, y = Math.sin(th), r = Math.cos(th), z = Math.cos(a) * r; pts.push([Math.sin(a) * r * CR.rx * 1.004, y * CR.ry * (1 + .14 * Math.max(0, z) * (1 - y)) * 1.004, z * CR.rz * 1.004]); }
    casq.add(new THREE.Mesh(tubeEffile(pts, () => .016, 30, 6), mats.bande)); }
  { const bt = maillage(new THREE.SphereGeometry(.11, 16, 10), mats.casquetteOmbre, 'casquette_bouton', true, .6); bt.scale.y = .6; bt.position.y = CR.ry * 1.0; casq.add(bt); }
  { const bande = maillage(new THREE.TorusGeometry(1, .05, 8, 64), mats.bande, 'casquette_bande', true, .5); bande.rotation.x = Math.PI / 2; bande.scale.set(CR.rx, CR.rz, 1); bande.position.y = .03; casq.add(bande); }
  { // visière : forme en D extrudée, bombée sur les côtés et légèrement inclinée
    const f = new THREE.Shape(); f.moveTo(-1.0, 0); f.bezierCurveTo(-1.0, .75, -.5, 1.05, 0, 1.05); f.bezierCurveTo(.5, 1.05, 1.0, .75, 1.0, 0); f.bezierCurveTo(.5, .18, -.5, .18, -1.0, 0);
    const g = new THREE.ExtrudeGeometry(f, { depth: .05, bevelEnabled: true, bevelThickness: .04, bevelSize: .035, bevelSegments: 3, curveSegments: 28 });
    g.rotateX(Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, p.getY(i) - .22 * x * x - .08 * z * z); }
    g.computeVertexNormals(); const v = maillage(g, mats.visiere, 'casquette_visiere'); v.scale.set(1.12, 1.4, 1.0); v.position.set(0, .1, CR.rz * .74); v.rotation.x = .1; casq.add(v);
    const surp = new THREE.Mesh(tubeEffile(Array.from({ length: 16 }, (_, i) => { const t = i / 15, a = Math.PI * (1 - t); const x = Math.cos(a) * .86, z = .1 + Math.sin(a) * .84; return [x, .045 - .22 * x * x - .08 * z * z, z]; }), () => .012, 40, 6), mats.couture); v.add(surp); }
  { // badge Marc Plomberie : pastille blanche, goutte bleue et « M »
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(14, 50, 228, 156, 40); x.fill(); x.strokeStyle = '#16315c'; x.lineWidth = 10; x.stroke();
    x.fillStyle = '#2f5fa8'; x.beginPath(); x.moveTo(84, 82); x.bezierCurveTo(70, 104, 56, 120, 56, 140); x.bezierCurveTo(56, 160, 70, 174, 84, 174); x.bezierCurveTo(98, 174, 112, 160, 112, 140); x.bezierCurveTo(112, 120, 98, 104, 84, 82); x.fill();
    x.fillStyle = '#16315c'; x.font = '900 104px Bricolage, Geist, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M', 172, 136);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.SphereGeometry(1.012, 24, 16, Math.PI / 2 - .44, .88, Math.PI * .22, Math.PI * .24), p = g.attributes.position;   // morceau de calotte devant (u : longitude, v : latitude)
    for (let i = 0; i < p.count; i++) { const xx = p.getX(i), yy = p.getY(i), zz = p.getZ(i); p.setXYZ(i, xx * CR.rx, yy * CR.ry * (1 + .14 * Math.max(0, zz) * (1 - yy)), zz * CR.rz); }
    const badge = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); badge.name = 'casquette_badge'; casq.add(badge); }

  // ---------------- membres : tubes souples (skinning), comme Gaspard ----------------
  const tube = (l1, l2, rayonF, nom, mat) => {
    const N = 40, R = 20, L = l1 + l2, pos = [], idx = [], si = [], sw = [];
    for (let i = 0; i <= N; i++) { const t = i / N, y = -t * L, r = rayonF(t); const w2 = lisse(l1 / L - .07, l1 / L + .07, t);
      for (let j = 0; j <= R; j++) { const a = j / R * Math.PI * 2; pos.push(Math.cos(a) * r, y, Math.sin(a) * r); si.push(0, 1, 2, 0); sw.push(1 - w2, w2, 0, 0); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = a + R + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    const m = new THREE.SkinnedMesh(g, mat); m.name = nom; avecContour(m); return m;
  };
  const membres = [];
  const rBras = t => { const u = t / .52; return t < .52 ? .3 - .05 * u + .03 * Math.sin(u * Math.PI) : .25 + .035 * Math.sin((t - .52) / .48 * Math.PI) - .06 * ((t - .52) / .48) ** 2; };
  const mains = {};
  for (const [cote, s] of [['G', -1], ['D', 1]]) {
    const ep = os_('epaule' + cote, bTorse, s * DIM.epaule.x, DIM.epaule.y - YT, .02);
    const co = os_('coude' + cote, ep, 0, -DIM.bras.haut, 0), po = os_('poignet' + cote, co, 0, -DIM.bras.avant, 0);
    const m = tube(DIM.bras.haut, DIM.bras.avant, rBras, 'bras' + cote, mats.peau); membres.push({ m, os: [ep, co, po] });
    const boule = maillage(new THREE.SphereGeometry(.36, 24, 16), mats.tshirt, 'epauleBoule' + cote); ep.add(boule);
    const manche = maillage(new THREE.CylinderGeometry(.36, .33, .62, 24, 1, true), mats.tshirt, 'manche' + cote); manche.position.y = -.28; manche.material = mats.tshirt; ep.add(manche);
    const fond = new THREE.Mesh(new THREE.CircleGeometry(.33, 24), mats.tshirtOmbre); fond.rotation.x = Math.PI / 2; fond.position.y = -.31; manche.add(fond);
    const ourlet = maillage(new THREE.TorusGeometry(.33, .04, 8, 28), mats.tshirtOmbre, 'ourlet' + cote, true, .5); ourlet.rotation.x = Math.PI / 2; ourlet.position.y = -.3; manche.add(ourlet);
    mains[cote] = creerMain(cote, s, po); mains[cote].main.scale.setScalar(1.18);
  }
  for (const [cote, s] of [['G', -1], ['D', 1]]) {
    const ha = os_('hanche' + cote, bBassin, s * DIM.hanche.x, DIM.hanche.y - 2.95, 0);
    const ge = os_('genou' + cote, ha, 0, -DIM.jambe.haut, 0), ch = os_('cheville' + cote, ge, 0, -DIM.jambe.bas, 0);
    const m = tube(DIM.jambe.haut, DIM.jambe.bas, t => .47 - .09 * t + .03 * Math.sin(t * Math.PI), 'jambe' + cote, mats.salopette); membres.push({ m, os: [ha, ge, ch] });
    const pied = new THREE.Group(); pied.name = 'pied' + cote; ch.add(pied); os['pied' + cote] = pied;
    const revers = maillage(new THREE.TorusGeometry(.38, .08, 10, 28), mats.salopetteOmbre, 'revers' + cote, true, .6); revers.rotation.x = Math.PI / 2; revers.position.y = .02; pied.add(revers);
    // chaussure de chantier : tige, bout renforcé, semelle crantée, lacets
    const tige = maillage(new THREE.SphereGeometry(1, 32, 20), mats.chaussure, 'chaussure' + cote); tige.scale.set(.44, .34, .62); tige.position.set(s * .04, -.12, .24); pied.add(tige);
    const bout = maillage(new THREE.SphereGeometry(1, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), mats.chaussureClair, 'bout' + cote, true, .6); bout.scale.set(.4, .24, .3); bout.position.set(s * .04, -.2, .6); bout.rotation.x = .3; pied.add(bout);
    const sem = maillage(new THREE.BoxGeometry(.9, .14, 1.4, 2, 1, 2), mats.semelle, 'semelle' + cote, true, .6); sem.position.set(s * .04, -.34, .28); pied.add(sem);
    for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(.025, .2, 3, 6), mats.lacet); l.rotation.z = Math.PI / 2; l.position.set(s * .03, .0 - k * .05, .36 + k * .1); l.rotation.x = -.7; pied.add(l); }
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
  const REPOS = { mainG: [-1.55, 2.95, .35], mainD: [1.55, 2.95, .35] };
  function poser(p = {}) {
    racine.position.set(...(p.position || [0, 0, 0])); racine.rotation.y = p.rotationY ?? 0;
    bTorse.rotation.set((p.pencheAvant ?? 0), 0, -(p.penche ?? 0)); bTorse.scale.set(1, p.etire ?? 1, 1);
    bTete.rotation.set(p.teteX ?? 0, p.teteY ?? 0, -(p.teteZ ?? 0));
    bCasq.position.y = p.casquette ?? 0;
    ikBras('G', p.brasG?.main || REPOS.mainG, p.brasG?.coude ?? 1);
    ikBras('D', p.brasD?.main || REPOS.mainD, p.brasD?.coude ?? 1);
    ikJambe('G', p.piedG || [-.58, .42, 0]); ikJambe('D', p.piedD || [.58, .42, 0]);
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
