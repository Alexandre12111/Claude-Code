// Exporte vers Blender (piste B) les objets maison du plan test : téléphone, tasse, Gaspard dans ses deux poses. Résultat dans window.EXPORT (base64).
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { creerTelephone } from '../bibliotheque-3d/telephone.js';
import { creerTasseSoucoupe } from '../bibliotheque-3d/bureau.js';
import { creerGaspard, POSES } from '../mascotte-3d/gaspard3d.js';
window.DUR = 1; window.render = () => {};
await document.fonts.load('800 40px IS'); await document.fonts.load('600 40px IS');
const TW = 340, TH = 736, S = 3;
const ecran = appel => { const c = document.createElement('canvas'); c.width = TW * S; c.height = TH * S; const x = c.getContext('2d'); x.scale(S, S);
  const txt = (s, X, Y, t, p, col, al = 'center') => { x.font = `${p} ${t}px IS, sans-serif`; x.fillStyle = col; x.textAlign = al; x.fillText(s, X, Y); };
  const g = x.createLinearGradient(0, 0, 0, TH); g.addColorStop(0, appel ? '#1d3a2a' : '#232a36'); g.addColorStop(1, appel ? '#08130d' : '#0b0d12'); x.fillStyle = g; x.fillRect(0, 0, TW, TH);
  txt('9:41', TW / 2, 150, 84, 700, '#fff'); txt('mardi 8 décembre', TW / 2, 192, 18, 600, 'rgba(255,255,255,.8)');
  if (!appel) { x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.roundRect(18, 250, TW - 36, 70, 18); x.fill(); txt('Téléphone', 40, 278, 14, 700, 'rgba(255,255,255,.7)', 'left'); txt('Aucun appel aujourd\'hui', 40, 304, 17, 600, '#fff', 'left'); }
  else { txt('Appel entrant', TW / 2, 300, 20, 600, 'rgba(255,255,255,.8)'); txt('Nouveau client', TW / 2, 345, 34, 800, '#fff');
    for (const [X, c2] of [[90, '#e5483f'], [250, '#34c759']]) { x.fillStyle = c2; x.beginPath(); x.arc(X, 620, 34, 0, 7); x.fill(); } }
  return c; };
const ex = new GLTFExporter(), glb = o => new Promise((r, j) => ex.parse(o, b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); r(btoa(s)); }, j, { binary: true }));
const gaspard = pose => { const G = creerGaspard(THREE, { contour: false }); G.poser(pose); G.racine.scale.setScalar(.12 / 6); const g = new THREE.Group(); g.add(G.racine); g.updateMatrixWorld(true);
  // fige la pose : chaque maillage articulé devient un maillage simple dans sa position courante
  const out = new THREE.Group();
  g.traverse(o => { if (!o.isMesh) return; let geo = o.geometry.clone();
    if (o.isSkinnedMesh) { const p = geo.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { o.getVertexPosition(i, v); p.setXYZ(i, v.x, v.y, v.z); } geo.deleteAttribute('skinIndex'); geo.deleteAttribute('skinWeight'); geo.applyMatrix4(o.matrixWorld); }
    else geo.applyMatrix4(o.matrixWorld);
    geo.computeVertexNormals(); const m = Array.isArray(o.material) ? o.material[0] : o.material;
    const mat = new THREE.MeshStandardMaterial({ color: m.color ? m.color.clone() : new THREE.Color('#fff'), map: m.map || null, roughness: .7 }); mat.name = 'gaspard';
    const n = new THREE.Mesh(geo, mat); n.name = o.name || 'piece'; out.add(n); });
  return out; };
const tel = creerTelephone({ ecran: ecran(false), couleur: 'titane-noir' }); tel.majEcran(); tel.affichage.name = 'ECRAN';
window.EXPORT = {
  telephone: await glb(tel.groupe), tasse: await glb(creerTasseSoucoupe().groupe),
  gaspard_epuise: await glb(gaspard(POSES.epuise)), gaspard_joie: await glb(gaspard({ ...POSES.joie, visage: { ...(POSES.joie.visage || {}), regardX: 0 } })),
  ecran_muet: ecran(false).toDataURL('image/png').split(',')[1], ecran_appel: ecran(true).toDataURL('image/png').split(',')[1] };
window.READY = true;
