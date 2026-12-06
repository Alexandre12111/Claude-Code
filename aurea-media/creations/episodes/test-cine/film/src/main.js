// Plan test « cinéma réaliste » (piste A) : 6 s, 1080 × 1920. Le téléphone de Marc, muet, sur un vrai bureau en bois ; il pleut derrière la vitre.
// Le soleil perce, la poussière danse dans le rayon, le téléphone s'allume : appel entrant. Gaspard, en matière réaliste, se tourne vers nous.
// Ressources Poly Haven (CC0) : python3 ../telecharger_assets.py. Unités : mètres, échelle réelle (le téléphone mesure 15 cm).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { makePost } from './post.js';
import { creerTelephone } from '../bibliotheque-3d/telephone.js';
import { creerTasseSoucoupe } from '../bibliotheque-3d/bureau.js';
import { creerPoussiere, creerVapeur } from '../bibliotheque-3d/vivant.js';
import { creerGaspard, POSES } from '../mascotte-3d/gaspard3d.js';

const W = 1080, H = 1920, FPS = 30, Q = new URLSearchParams(location.search);
const DUR = 6; window.DUR = DUR; window.EV = []; window.TEXTS = () => [];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), ss = x => x * x * (3 - 2 * x);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const T = { soleil: [2.0, 3.4], appel: 3.7, regard: 4.5 };
await document.fonts.load('800 40px IS'); await document.fonts.load('600 40px IS');

// ── moteur ──
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); document.body.prepend(renderer.domElement);
renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const ANISO = renderer.capabilities.getMaxAnisotropy();
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, W / H, .01, 60);
const pmrem = new THREE.PMREMGenerator(renderer);

// ── ressources ──
const A = 'assets/', tl = new THREE.TextureLoader(), gl = new GLTFLoader(), rl = new RGBELoader();
const tex = (u, srgb, rep = 1) => { const t = tl.load(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = ANISO; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const pbr = (nom, rep, extra = {}) => new THREE.MeshStandardMaterial({ map: tex(`${A}textures/${nom}/diff.jpg`, true, rep), normalMap: tex(`${A}textures/${nom}/nor.jpg`, false, rep),
  roughnessMap: tex(`${A}textures/${nom}/rough.jpg`, false, rep), aoMap: tex(`${A}textures/${nom}/ao.jpg`, false, rep), ...extra });
const [hdrGris, hdrSoleil] = await Promise.all(['cobblestone_parish_road', 'palermo_sidewalk'].map(n => rl.loadAsync(`${A}hdri/${n}_2k.hdr`)));
const envGris = pmrem.fromEquirectangular(hdrGris).texture, envSoleil = pmrem.fromEquirectangular(hdrSoleil).texture;
const modele = async (nom, echelle = 1) => { const g = (await gl.loadAsync(`${A}modeles/${nom}/${nom}.gltf`)).scene; g.scale.setScalar(echelle);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = ANISO; } }); return g; };

// ── décor : bureau en chêne, mur en plâtre percé d'une fenêtre, la rue derrière (HDRI) ──
const bureau = new THREE.Mesh(new THREE.BoxGeometry(2.4, .04, 1.4), pbr('oak_veneer_01', 2.2, { roughness: 1 }));
bureau.position.set(0, -.02, -.2); bureau.receiveShadow = true; bureau.geometry.setAttribute('uv2', bureau.geometry.attributes.uv); scene.add(bureau);
const ZM = -.75, platre = pbr('white_plaster_02', 2.5), mur = new THREE.Group(); scene.add(mur);
const pan = (x, y, w, h) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .12), platre); m.position.set(x, y, ZM - .06); m.castShadow = m.receiveShadow = true; mur.add(m); };
const FX = [-.55, .55], FY = [.12, 1.5];   // ouverture de la fenêtre
pan(-1.6, .9, 2.1, 2.6); pan(1.6, .9, 2.1, 2.6); pan(0, -.2, 1.1, .64); pan(0, 1.85, 1.1, .7);
const bois = new THREE.MeshStandardMaterial({ color: '#efece6', roughness: .45 });
const barre = (x, y, w, h, z = ZM - .06, d = .07) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bois); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; mur.add(m); };
barre(0, FY[0] + .03, 1.1, .06); barre(0, FY[1] - .03, 1.1, .06); barre(FX[0] + .03, .81, .06, 1.38); barre(FX[1] - .03, .81, .06, 1.38); barre(0, .81, .045, 1.38); barre(0, .95, 1.1, .045);
const appui = new THREE.Mesh(new THREE.BoxGeometry(1.2, .03, .2), bois); appui.position.set(0, FY[0] - .015, ZM + .03); appui.receiveShadow = appui.castShadow = true; mur.add(appui);
// la rue : sphère qui fond la rue grise et la rue au soleil
const ciel = new THREE.Mesh(new THREE.SphereGeometry(30, 64, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
  uniforms: { a: { value: hdrGris }, b: { value: hdrSoleil }, k: { value: 0 }, ea: { value: .55 }, eb: { value: .9 }, rotA: { value: .13 }, rotB: { value: .35 } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec3 vD; uniform sampler2D a, b; uniform float k, ea, eb, rotA, rotB;
    vec2 eq(vec3 d, float rot){ float u = fract(atan(d.z, d.x) / 6.2831853 + .5 + rot); float v = asin(clamp(d.y, -1., 1.)) / 3.14159265 + .5; return vec2(u, v); }
    void main(){ vec3 n = normalize(vD); vec3 c = mix(texture2D(a, eq(n, rotA)).rgb * ea, texture2D(b, eq(n, rotB)).rgb * eb, k); gl_FragColor = vec4(c, 1.); }` }));
if (Q.has('fond')) { ciel.visible = false; hdrGris.mapping = THREE.EquirectangularReflectionMapping; scene.background = hdrGris; }
ciel.material.uniforms.a.value.colorSpace = ciel.material.uniforms.b.value.colorSpace = THREE.LinearSRGBColorSpace; scene.add(ciel);
// vitre : gouttes qui ruissellent (canevas animé), pluie qui tombe dehors
const [gW, gH] = [1024, 1280], cvG = document.createElement('canvas'); cvG.width = gW; cvG.height = gH; const xG = cvG.getContext('2d');
const rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const gouttes = Array.from({ length: 700 }, (_, i) => ({ x: rnd(i, 1) * gW, y: rnd(i, 2) * gH, r: 1.2 + rnd(i, 3) ** 3 * 6, v: rnd(i, 4) < .12 ? 40 + rnd(i, 5) * 160 : 0 }));
const texG = new THREE.CanvasTexture(cvG); texG.colorSpace = THREE.SRGBColorSpace;
const dessineGouttes = (t, k) => { xG.clearRect(0, 0, gW, gH); if (k <= 0) return; xG.globalAlpha = k;
  for (const g of gouttes) { const y = (g.y + g.v * t) % gH, r = g.r;
    if (g.v) { const tr = xG.createLinearGradient(0, y - 90, 0, y); tr.addColorStop(0, 'rgba(230,238,245,0)'); tr.addColorStop(1, 'rgba(230,238,245,.28)'); xG.fillStyle = tr; xG.fillRect(g.x - r * .35, y - 90, r * .7, 90); }
    const gr = xG.createRadialGradient(g.x - r * .3, y - r * .35, r * .1, g.x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(.45, 'rgba(170,182,195,.35)'); gr.addColorStop(1, 'rgba(40,48,58,.5)');
    xG.fillStyle = gr; xG.beginPath(); xG.ellipse(g.x, y, r * .85, r, 0, 0, 7); xG.fill(); }
  xG.globalAlpha = 1; texG.needsUpdate = true; };
const vitre = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.3), new THREE.MeshBasicMaterial({ map: texG, transparent: true, depthWrite: false, toneMapped: false }));
vitre.position.set(0, .81, ZM - .05); scene.add(vitre);
const NP = 900, pluieP = new Float32Array(NP * 6), pluieG = new THREE.BufferGeometry(); pluieG.setAttribute('position', new THREE.BufferAttribute(pluieP, 3));
const pluie = new THREE.LineSegments(pluieG, new THREE.LineBasicMaterial({ color: '#dfe7ee', transparent: true, opacity: .55, depthWrite: false })); pluie.frustumCulled = false; scene.add(pluie);

// ── objets ──
const [cle, metre, plante, classeur, pince] = await Promise.all([modele('adjustable_wrench'), modele('measuring_tape_01'), modele('potted_plant_01', .7), modele('binder_notebook'), modele('pliers')]);
const pose = (o, x, z, ry = 0, y = 0) => { const b = new THREE.Box3().setFromObject(o); console.warn('BOITE', o.name || '?', b.getSize(V()).toArray().map(v => v.toFixed(3)).join(' ')); o.position.set(x, y - b.min.y, z); o.rotation.y = ry; scene.add(o); return o; };
pose(cle, -.15, .08, 2.2); pose(metre, .17, -.13, .6); pose(plante, .42, -.62, 0); pose(classeur, -.34, -.36, .35); 
const tasse = creerTasseSoucoupe().groupe; pose(tasse, -.03, -.085, .4); const vapeur = creerVapeur({ rayon: .012, hauteur: .09, nombre: 4 }); vapeur.groupe.position.y = .085; tasse.add(vapeur.groupe);
tasse.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

// téléphone de Marc, à plat : écran verrouillé « Aucun appel », puis l'appel entrant
const TW = 340, TH = 736, S = 3, cvT = document.createElement('canvas'); cvT.width = TW * S; cvT.height = TH * S; const xT = cvT.getContext('2d'); xT.scale(S, S);
const txt = (s, x, y, taille, poids, col, al = 'center') => { xT.font = `${poids} ${taille}px IS, sans-serif`; xT.fillStyle = col; xT.textAlign = al; xT.fillText(s, x, y); };
const ecran = (appel, lum) => { xT.clearRect(0, 0, TW, TH);
  const g = xT.createLinearGradient(0, 0, 0, TH); g.addColorStop(0, appel ? '#1d3a2a' : '#232a36'); g.addColorStop(1, appel ? '#08130d' : '#0b0d12'); xT.fillStyle = g; xT.fillRect(0, 0, TW, TH);
  txt('9:41', TW / 2, 150, 84, 700, '#fff'); txt('mardi 8 décembre', TW / 2, 192, 18, 600, 'rgba(255,255,255,.8)');
  if (!appel) { xT.fillStyle = 'rgba(255,255,255,.14)'; xT.beginPath(); xT.roundRect(18, 250, TW - 36, 70, 18); xT.fill(); txt('Téléphone', 40, 278, 14, 700, 'rgba(255,255,255,.7)', 'left'); txt('Aucun appel aujourd\'hui', 40, 304, 17, 600, '#fff', 'left'); }
  else { txt('Appel entrant', TW / 2, 300, 20, 600, 'rgba(255,255,255,.8)'); txt('Nouveau client', TW / 2, 345, 34, 800, '#fff');
    for (const [x, c] of [[90, '#e5483f'], [250, '#34c759']]) { xT.fillStyle = c; xT.beginPath(); xT.arc(x, 620, 34, 0, 7); xT.fill(); } }
  xT.fillStyle = `rgba(0,0,0,${1 - lum})`; xT.fillRect(0, 0, TW, TH); };
ecran(false, .32);
const tel = creerTelephone({ ecran: cvT, renderer, couleur: 'titane-noir' }); tel.majEcran();
tel.groupe.rotation.set(-.42, .18, 0); const TEL0 = V(-.025, .1496 / 2 * Math.cos(.42) - .002, .035); tel.groupe.position.copy(TEL0); scene.add(tel.groupe);
tel.groupe.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
const lueur = new THREE.PointLight('#bff5d0', 0, .35, 2); lueur.position.set(-.02, .08, .07); scene.add(lueur);

// Gaspard en matière réaliste : velours doux (fourrure courte), yeux vernis, sans contour
const G = creerGaspard(THREE, { contour: false }), gas = new THREE.Group(); gas.add(G.racine); G.racine.scale.setScalar(.12 / 6); scene.add(gas);
const vu = new Map();
G.racine.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true;
  const conv = m => { if (vu.has(m)) return vu.get(m); const c = m.color ? m.color.clone() : new THREE.Color('#fff'), l = c.getHSL({}).l;
    const brillant = l < .12 || l > .92;   // yeux, nez, dents
    const n = new THREE.MeshPhysicalMaterial({ color: c, map: m.map || null, roughness: brillant ? .18 : .78, clearcoat: brillant ? 1 : 0, clearcoatRoughness: .08,
      sheen: brillant ? 0 : 1, sheenRoughness: .55, sheenColor: c.clone().lerp(new THREE.Color('#fff4e0'), .45), side: m.side });
    vu.set(m, n); return n; };
  o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); });
gas.position.set(.078, 0, .04);

// ── lumière : ciel (HDRI), soleil qui perce derrière la fenêtre, poussière dans le rayon ──
scene.environment = envGris;
const soleil = new THREE.DirectionalLight('#ffd7a8', 0); soleil.castShadow = true; soleil.shadow.mapSize.set(4096, 4096); soleil.shadow.bias = -.0002; soleil.shadow.normalBias = .002;
Object.assign(soleil.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: .1, far: 8 }); scene.add(soleil, soleil.target);
const remplissage = new THREE.DirectionalLight('#c9d6e6', .5); remplissage.position.set(-1, 2, 3); scene.add(remplissage);
const poussiere = creerPoussiere({ depart: [.25, 1.2, -.85], arrivee: [-.05, .02, .05], r: .2, nombre: 700, taille: .0016, opacite: .8 }); scene.add(poussiere.groupe);
// rayons de lumière (faux volume) : quelques lames additives le long du soleil
const [cvR, xR] = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; return [c, c.getContext('2d')]; })();
{ const g = xR.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); xR.fillStyle = g; xR.fillRect(0, 0, 64, 256);
  const f = xR.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(.2, 'rgba(0,0,0,1)'); f.addColorStop(1, 'rgba(0,0,0,.2)'); xR.globalCompositeOperation = 'destination-in'; xR.fillStyle = f; xR.fillRect(0, 0, 64, 256); }
const texR = new THREE.CanvasTexture(cvR), rayons = new THREE.Group(); scene.add(rayons);
for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.18 + i * .05, 1.9), new THREE.MeshBasicMaterial({ map: texR, color: '#ffcf96', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.position.set(-.32 + i * .17, 0, 0); m.rotation.y = (i - 2) * .25; rayons.add(m); }
const DIRS = V(-.25, .62, -1).normalize();   // vers le soleil (derrière la fenêtre, en hauteur)

// ── caméra : très bas, au ras du bureau, lente avancée ; la mise au point glisse du téléphone à Gaspard ──
const camAt = t => { const k = eio(seg(t, 0, DUR));
  const pos = V(.05 - .02 * k, .125 - .01 * k, .56 - .06 * k), cible = V(.012 + .018 * ss(seg(t, T.regard - .4, T.regard + .5)), .072, -.02);
  return { pos, cible, focus: V(.078, .1, .04).lerp(V(-.025, .07, .03), 1 - ss(seg(t, T.regard - .3, T.regard + .3))) }; };

// ── animation ──
let derAppel = null;
function update(t) {
  const k = ss(seg(t, ...T.soleil)), a = t >= T.appel;
  // météo : la rue grise devient ensoleillée, la pluie s'arrête, le soleil entre et balaie le bureau
  ciel.material.uniforms.k.value = k; scene.environment = k < .5 ? envGris : envSoleil; scene.environmentIntensity = .55 + .25 * k;
  dessineGouttes(t, 1 - .85 * k); pluie.material.opacity = .55 * (1 - k); pluie.visible = k < .98;
  if (pluie.visible) for (let i = 0; i < NP; i++) { const x = -.6 + 1.2 * rnd(i, 7), z = ZM - .3 - 1.6 * rnd(i, 8), y = 2.4 - ((rnd(i, 9) * 2.6 + t * 6) % 2.6); pluieP.set([x, y, z, x - .01, y - .09, z], i * 6); }
  pluieG.attributes.position.needsUpdate = true;
  const balaye = (1 - k) * .25; soleil.position.copy(DIRS.clone().applyAxisAngle(V(0, 1, 0), balaye).multiplyScalar(4)).add(V(0, 0, -.1)); soleil.target.position.set(0, 0, -.1);
  soleil.intensity = 7.5 * k; remplissage.intensity = .55 - .25 * k; remplissage.color.set('#c9d6e6').lerp(new THREE.Color('#ffe6c8'), k);
  rayons.position.copy(soleil.position.clone().multiplyScalar(.12).add(V(0, .55, -.45))); rayons.lookAt(soleil.position); rayons.rotateX(Math.PI / 2);
  rayons.children.forEach((m, i) => m.material.opacity = k * (.05 + .03 * Math.sin(t * .7 + i * 1.9)));
  poussiere.groupe.material.opacity = .8 * k; poussiere.anime(t); vapeur.anime(t, camera.position);
  // téléphone : s'allume, vibre par salves
  if (a !== derAppel) { derAppel = a; } ecran(a, a ? Math.min(1, .3 + (t - T.appel) * 4) : .32); tel.majEcran();
  const vib = a && ((t - T.appel) % .9) < .5 ? 1 : 0;
  tel.groupe.position.copy(TEL0).add(V(.0009 * Math.sin(t * 190) * vib, 0, .0007 * Math.cos(t * 170) * vib)); tel.groupe.rotation.z = .012 * Math.sin(t * 150) * vib;
  lueur.intensity = a ? .06 * Math.min(1, (t - T.appel) * 4) : 0;
  // Gaspard : tristounet sous la pluie, se redresse au soleil, sursaute à l'appel puis nous regarde, ravi
  const pr = t < T.soleil[1] ? POSES.epuise : t < T.appel ? POSES.content : t < T.regard ? (POSES.surpris || POSES.content) : POSES.joie;
  G.poser({ ...pr, visage: { ...(pr.visage || {}), regardX: t < T.regard ? -.7 : 0, regardY: t < T.regard ? -.5 : 0, cligne: (t + .7) % 2.6 < .12 ? 1 : 0 } });
  const saut = t > T.appel && t < T.appel + .35 ? .012 * Math.sin(Math.PI * (t - T.appel) / .35) : 0;
  gas.position.y = saut; gas.rotation.y = t < T.regard ? -1.1 : -1.1 + .75 * ss(seg(t, T.regard, T.regard + .5));
  const c = camAt(t); camera.position.copy(c.pos); camera.lookAt(c.cible); return c;
}

// ── rendu : flou de mouvement réel (sous-images), profondeur de champ, pellicule ──
const post = makePost(renderer, scene, camera, W, H);
post.grade.uniforms.amt.value = .38; post.grade.uniforms.warm.value = 0; post.grade.uniforms.contrast.value = .16; post.grade.uniforms.sat.value = .95; post.grade.uniforms.lift.value.set(.004, .006, .01);
post.bloom.strength = .22; post.bloom.threshold = .92; post.bloom.radius = .7;
post.accum.N = +(Q.get('n') || 12);
let TC = 0; const SH = .5;   // obturateur à 180° : le mouvement filé du cinéma
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const applyAt = (t, jx, jy) => { const c = update(t); camera.setViewOffset(W, H, jx, jy, W, H); camera.updateMatrixWorld();
  const fp = c.focus.clone().applyMatrix4(camera.matrixWorldInverse); post.dof.focus = Math.max(.02, -fp.z); post.dof.aper = Q.has('net') ? 0 : 14; post.dof.maxCoc = 28;
  const k = ss(seg(t, ...T.soleil)); post.grade.uniforms.warm.value = -.08 + .2 * k; post.grade.uniforms.sat.value = .82 + .2 * k; renderer.toneMappingExposure = .95 + .2 * k;
  post.film.uniforms.t.value = t; };
post.accum.setSub = (i, n) => applyAt(TC + ((i + .5) / n - .5) * SH / FPS, halton(i + 1, 2) - .5, halton(i + 1, 3) - .5);
window.render = t => { TC = t; post.composer.render(); };
applyAt(0, 0, 0); renderer.compile(scene, camera);
console.warn('CAM', camera.position.toArray().map(v => v.toFixed(3)).join(' '), camera.fov, camera.aspect, 'TEL', new THREE.Box3().setFromObject(tel.groupe).getSize(V()).toArray().map(v => v.toFixed(3)).join(' '), 'GAS', new THREE.Box3().setFromObject(gas).getSize(V()).toArray().map(v => v.toFixed(3)).join(' '));
window.READY = true;
