// Bibliothèque 3D Aurea Media : passage en rendu réaliste (« piste A », validée pour l'épisode 5).
// Ressources Poly Haven (CC0) dans creations/ressources-pbr (python3 ressources-pbr/telecharger.py), lien « assets » dans chaque film.
//   const R = await chargerRessources({ textures: ['oak_veneer_01'], modeles: ['adjustable_wrench'], hdri: ['cobblestone_parish_road', 'palermo_sidewalk'] });
//   mesh.material = materiauPBR(R, 'oak_veneer_01', { repetition: 2 });
//   realiser(gaspard.root);                        // velours, yeux vernis, plus de contour noir
//   const ciel = creerCielRue(R.hdri.cobblestone_parish_road, R.hdri.palermo_sidewalk); scene.add(ciel.mesh); ciel.regler(k);
//   const vitre = creerVitrePluie(1.02, 1.3); vitre.anime(t, mouillee);
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

export async function chargerRessources({ base = 'assets/', textures = [], modeles = [], hdri = [], anisotropie = 8 } = {}) {
  const tl = new THREE.TextureLoader(), gl = new GLTFLoader(), rl = new RGBELoader(), R = { textures: {}, modeles: {}, hdri: {}, anisotropie };
  const tex = async (u, srgb) => { const t = await tl.loadAsync(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = anisotropie; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  await Promise.all([
    ...textures.map(async n => { const [diff, nor, rough] = await Promise.all([tex(`${base}textures/${n}/diff.jpg`, true), tex(`${base}textures/${n}/nor.jpg`), tex(`${base}textures/${n}/rough.jpg`)]); R.textures[n] = { diff, nor, rough }; }),
    ...modeles.map(async n => { const s = (await gl.loadAsync(`${base}modeles/${n}/${n}.gltf`)).scene; s.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = anisotropie; } }); R.modeles[n] = s; }),
    ...hdri.map(async n => { R.hdri[n] = await rl.loadAsync(`${base}hdri/${n}_2k.hdr`); }),
  ]);
  return R;
}

// matière PBR : couleur, relief et rugosité scannés ; répétition = nombre de motifs sur 1 unité de coordonnées UV
export function materiauPBR(R, nom, { repetition = 1, rx = repetition, ry = repetition, ...extra } = {}) {
  const t = R.textures[nom], c = k => { const x = t[k].clone(); x.needsUpdate = true; x.repeat.set(rx, ry); return x; };
  return new THREE.MeshStandardMaterial({ map: c('diff'), normalMap: c('nor'), roughnessMap: c('rough'), roughness: 1, ...extra });
}

// modèle Poly Haven posé au sol (y = 0 sous l'objet), à l'échelle voulue
export function instance(R, nom, echelle = 1) {
  const g = new THREE.Group(), m = R.modeles[nom].clone(true); m.scale.setScalar(echelle); g.add(m); g.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(m); m.position.y = -b.min.y; g.name = nom; return g;
}

// personnages et objets cartoon → matières réalistes : velours (fourrure courte, tissu), parties très claires ou très sombres vernies (yeux, nez, boutons),
// contours supprimés. Les matières de base (MeshBasicMaterial : reflets des yeux, traits) restent telles quelles.
export function realiser(racine, { velours = 1, rugosite = .78 } = {}) {
  const vu = new Map();
  const conv = m => {
    if (!m || !(m.isMeshToonMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return m;
    if (vu.has(m)) return vu.get(m);
    const c = m.color ? m.color.clone() : new THREE.Color('#fff'), l = c.getHSL({}).l, brillant = l < .12 || l > .9;
    const n = new THREE.MeshPhysicalMaterial({ color: c, map: m.map || null, roughness: brillant ? .2 : rugosite, clearcoat: brillant ? 1 : .05, clearcoatRoughness: .1,
      sheen: brillant ? 0 : velours, sheenRoughness: .55, sheenColor: c.clone().lerp(new THREE.Color('#fff4e0'), .45), side: m.side, transparent: m.transparent, opacity: m.opacity });
    vu.set(m, n); return n;
  };
  racine.traverse(o => {
    if (!o.isMesh) return;
    if (o.userData.contour || (o.material && o.material.side === THREE.BackSide && o.material.isMeshBasicMaterial)) { o.visible = false; o.userData.cacheReal = true; return; }
    o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
    if (!o.material.isMeshBasicMaterial) o.castShadow = o.receiveShadow = true;
  });
  return racine;
}

// la rue derrière la fenêtre : grande sphère qui fond deux HDRI (temps gris → soleil). rot : décalage horizontal (0 … 1) de chaque panorama.
export function creerCielRue(hdrA, hdrB, { rayon = 30, rotA = .13, rotB = .35, expoA = .55, expoB = .9 } = {}) {
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    uniforms: { a: { value: hdrA }, b: { value: hdrB || hdrA }, k: { value: 0 }, ea: { value: expoA }, eb: { value: expoB }, rotA: { value: rotA }, rotB: { value: rotB } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec3 vD; uniform sampler2D a, b; uniform float k, ea, eb, rotA, rotB;
      vec2 eq(vec3 d, float r){ return vec2(fract(atan(d.z, d.x) / 6.2831853 + .5 + r), asin(clamp(d.y, -1., 1.)) / 3.14159265 + .5); }
      void main(){ vec3 n = normalize(vD); gl_FragColor = vec4(mix(texture2D(a, eq(n, rotA)).rgb * ea, texture2D(b, eq(n, rotB)).rgb * eb, k), 1.); }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(rayon, 64, 32), mat); mesh.name = 'ciel-rue'; mesh.frustumCulled = false;
  return { mesh, regler: k => { mat.uniforms.k.value = k; } };
}

// environnement d'éclairage (reflets) tiré d'un HDRI
export function environnement(renderer, hdr) { return new THREE.PMREMGenerator(renderer).fromEquirectangular(hdr).texture; }

// vitre mouillée : gouttes rondes et coulures qui descendent (canevas animé), largeur et hauteur en unités de la scène
export function creerVitrePluie(largeur, hauteur, { nombre = 700, px = 1024 } = {}) {
  const W = px, H = Math.round(px * hauteur / largeur), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  const gouttes = Array.from({ length: nombre }, (_, i) => ({ x: rnd(i, 1) * W, y: rnd(i, 2) * H, r: (1.2 + rnd(i, 3) ** 3 * 6) * px / 1024, v: rnd(i, 4) < .12 ? (40 + rnd(i, 5) * 160) * px / 1024 : 0 }));
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(largeur, hauteur), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); mesh.name = 'vitre-pluie';
  let der = -1;
  return { mesh, anime: (t, k) => { const q = Math.round(k * 50) / 50; if (q <= 0 && der <= 0) return; der = q;
    x.clearRect(0, 0, W, H); if (q > 0) { x.globalAlpha = q;
      for (const g of gouttes) { const y = (g.y + g.v * t) % H, r = g.r;
        if (g.v) { const tr = x.createLinearGradient(0, y - 90, 0, y); tr.addColorStop(0, 'rgba(230,238,245,0)'); tr.addColorStop(1, 'rgba(230,238,245,.28)'); x.fillStyle = tr; x.fillRect(g.x - r * .35, y - 90, r * .7, 90); }
        const gr = x.createRadialGradient(g.x - r * .3, y - r * .35, r * .1, g.x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(.45, 'rgba(170,182,195,.35)'); gr.addColorStop(1, 'rgba(40,48,58,.5)');
        x.fillStyle = gr; x.beginPath(); x.ellipse(g.x, y, r * .85, r, 0, 0, 7); x.fill(); }
      x.globalAlpha = 1; }
    tex.needsUpdate = true; } };
}

// pellicule (passe d'effets, après OutputPass) : aberration chromatique sur les bords, virage ombres froides / hautes lumières chaudes, grain animé
export const PELLICULE = {
  uniforms: { tDiffuse: { value: null }, t: { value: 0 }, grain: { value: .04 }, ca: { value: .0005 }, ombre: { value: new THREE.Vector3(-.012, .004, .02) }, lumiere: { value: new THREE.Vector3(.03, .01, -.03) }, res: { value: new THREE.Vector2(1080, 1920) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float t, grain, ca; uniform vec3 ombre, lumiere; uniform vec2 res;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec2 d = vUv - .5; float r2 = dot(d, d);
      vec3 c = vec3(texture2D(tDiffuse, vUv + d * ca * r2 * 8.).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d * ca * r2 * 8.).b);
      float l = dot(c, vec3(.2126, .7152, .0722));
      c += ombre * (1. - smoothstep(.0, .45, l)) + lumiere * smoothstep(.45, 1., l);
      vec2 px = floor(vUv * res / 1.5); float n = (h(px + fract(t * 7.13) * 91.7) + h(px * 1.37 + fract(t * 3.71) * 53.1) - 1.);
      c += n * grain * (.35 + .65 * (1. - abs(l - .5) * 1.4));
      gl_FragColor = vec4(max(c, 0.), 1.); }`
};
