// Registre du catalogue : chaque fiche crée un modèle de la bibliothèque (creer(R) → { groupe, anime?, avant? }).
import * as THREE from 'three';
import { canevas } from './bibliotheque-3d/commun.js';
import { creerTelephone } from './bibliotheque-3d/telephone.js';
import { creerSupportAlu } from './bibliotheque-3d/accessoires.js';
import { blocsEcran, creerBouton3D, creerBulle, creerIcone, picto, POLICE } from './bibliotheque-3d/interface3d.js';

// site de démonstration pour les écrans (canevas 340 × 736, à l'échelle de l'écran du téléphone)
export function siteDemo() {
  const S = 3, [c, x] = canevas(340 * S, 736 * S); x.scale(S, S);
  x.fillStyle = '#f7f4ee'; x.fillRect(0, 0, 340, 736);
  x.fillStyle = '#1d1b16'; x.font = `800 15px ${POLICE}`; x.fillText('9:41', 26, 30);
  const g = x.createLinearGradient(0, 94, 0, 326); g.addColorStop(0, '#2f5d8a'); g.addColorStop(1, '#173450'); x.fillStyle = g; x.beginPath(); x.roundRect(12, 94, 316, 232, 16); x.fill();
  x.fillStyle = '#fff'; x.font = `800 30px ${POLICE}`; x.fillText('Plombier', 30, 250); x.fillText('à Clamart', 30, 284); x.font = `600 14px ${POLICE}`; x.fillStyle = '#f2c14e'; x.fillText('Dépannage en 1 h · 7j/7', 30, 308);
  ['#c98f6a', '#8fb3c9', '#9bbf86'].forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.roundRect(12 + i * 108, 396, 100, 118, 12); x.fill(); });
  x.fillStyle = '#1d1b16'; x.font = `800 20px ${POLICE}`; x.fillText('Nos chantiers', 14, 380);
  x.fillStyle = '#f2c14e'; x.beginPath(); x.roundRect(12, 646, 316, 64, 32); x.fill(); picto(x, 'appel', 110, 678, 30, '#1d1b16'); x.fillStyle = '#1d1b16'; x.font = `800 24px ${POLICE}`; x.fillText('Appeler', 136, 687);
  return c;
}
const tel = R => { const c = siteDemo(), t = creerTelephone({ ecran: c, renderer: R }); t.majEcran(); return [t, c]; };

export const REGISTRE = {
  'support-alu': { titre: 'Support de téléphone en aluminium plié', fichier: 'accessoires.js · creerSupportAlu', creer: R => { const g = new THREE.Group(), s = creerSupportAlu(), [t] = tel(R); s.pose(t.groupe); g.add(s.groupe, t.groupe); return { groupe: g }; } },
  'support-alu-nu': { titre: 'Support aluminium (seul)', fichier: 'accessoires.js · creerSupportAlu', creer: () => creerSupportAlu() },
  'blocs-ecran': { titre: 'Blocs d\'écran en relief', fichier: 'interface3d.js · blocsEcran', vues: [[-.55, .2], [0, .05], [.7, .35], [-1.2, .1]], flotte: .2,
    creer: R => { const [t, c] = tel(R), b = blocsEcran(t, c, { hero: [12, 94, 316, 232], p0: [12, 396, 100, 118], p1: [120, 396, 100, 118], p2: [228, 396, 100, 118], btn: { rect: [12, 646, 316, 64], ep: .004, rayon: .006 } }, { largeurCanevas: 340, hauteurCanevas: 736 });
      b.hero.regler({ sortie: .9, bascule: .12 }); b.p0.regler({ sortie: .5, roule: .1 }); b.p1.regler({ sortie: .35 }); b.p2.regler({ sortie: .6, roule: -.08 }); b.btn.regler({ sortie: .3 }); t.groupe.rotation.x = -.15; return t; } },
  'bouton-3d': { titre: 'Bouton premium « Appeler »', fichier: 'interface3d.js · creerBouton3D', vues: [[-.5, .25], [0, .05], [.6, .6], [-1.25, .15]], flotte: .25,
    creer: () => { const b = creerBouton3D(); b.lueur(.5); return { groupe: b.groupe, anime: t => b.appuyer(Math.max(0, Math.sin(t * 2))) }; } },
  'bulle-dialogue': { titre: 'Bulle de dialogue 3D', fichier: 'interface3d.js · creerBulle', vues: [[-.45, .15], [0, .05], [.5, .4], [-1.2, .1]], flotte: .3, creer: () => creerBulle({ texte: '« Allô, Marc Plomberie ? »' }) },
  'bulle-notification': { titre: 'Notification 3D', fichier: 'interface3d.js · creerBulle', vues: [[-.45, .15], [0, .05], [.5, .4], [-1.2, .1]], flotte: .3, creer: () => creerBulle({ style: 'notification', titre: 'Nouveau client', texte: 'Appel entrant · Clamart' }) },
  'icones': { titre: 'Icônes 3D de la série', fichier: 'interface3d.js · creerIcone', vues: [[-.4, .15], [0, .05], [.5, .45], [-1.1, .1]], flotte: .2,
    creer: () => { const g = new THREE.Group(), noms = ['appel', 'message', 'etoile', 'epingle', 'coeur', 'euro', 'coche', 'croix'], ic = [];
      noms.forEach((n, i) => { const a = creerIcone(n, { taille: .05 }), b = creerIcone(n, { taille: .05, pastille: true }); a.groupe.position.set((i % 4 - 1.5) * .07, i < 4 ? .2 : .13, 0); b.groupe.position.set((i % 4 - 1.5) * .07, i < 4 ? .06 : -.01, 0); g.add(a.groupe, b.groupe); });
      return { groupe: g }; } },
};
import { creerCleMolette, creerTournevis, creerMetreRuban, creerBoiteOutils } from './bibliotheque-3d/outils.js';
Object.assign(REGISTRE, {
  'cle-molette': { titre: 'Clé à molette 250 mm', fichier: 'outils.js · creerCleMolette', vues: [[-.5, .55], [0, 1.1], [.8, .35], [2.6, .45]], creer: () => creerCleMolette() },
  'tournevis': { titre: 'Tournevis bi-matière', fichier: 'outils.js · creerTournevis', vues: [[-.5, .4], [0, .25], [.9, .7], [2.6, .35]], creer: () => { const g = new THREE.Group(), a = creerTournevis(), b = creerTournevis({ couleur: '#d8462f', pointe: 'cruciforme', longueurTige: .075 }); b.groupe.position.z = -.045; b.groupe.rotation.y = .12; g.add(a.groupe, b.groupe); return { groupe: g }; } },
  'metre-ruban': { titre: 'Mètre ruban 5 m', fichier: 'outils.js · creerMetreRuban', creer: () => creerMetreRuban({ sortie: .14 }) },
  'boite-outils': { titre: 'Boîte à outils en acier', fichier: 'outils.js · creerBoiteOutils', creer: () => { const b = creerBoiteOutils(); b.ouvrir(0); return b; } },
  'boite-outils-ouverte': { titre: 'Boîte à outils ouverte', fichier: 'outils.js · creerBoiteOutils', creer: () => { const b = creerBoiteOutils(); b.ouvrir(105); return b; } },
});
import { creerBoitierEcouteurs, creerTasseSoucoupe, creerCarnetSpirale, creerSouris, creerClavier, creerTablette } from './bibliotheque-3d/bureau.js';
import { creerLampeBureau, creerPlanteSol } from './bibliotheque-3d/piece.js';
import { creerPlante } from './bibliotheque-3d/accessoires.js';
const tabDemo = () => { const [c, x] = canevas(1840, 1280); const g = x.createLinearGradient(0, 0, 0, 1280); g.addColorStop(0, '#f7f4ee'); g.addColorStop(1, '#e9e2d6'); x.fillStyle = g; x.fillRect(0, 0, 1840, 1280);
  x.fillStyle = '#1d1b16'; x.font = `800 90px ${POLICE}`; x.fillText('Devis du jour', 90, 220); [['Fuite cuisine', '180 €'], ['Chauffe-eau', '890 €'], ['Robinet SDB', '120 €']].forEach(([a, b], i) => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(90, 320 + i * 220, 1660, 180, 30); x.fill(); x.fillStyle = '#1d1b16'; x.font = `700 56px ${POLICE}`; x.fillText(a, 140, 430 + i * 220); x.fillStyle = '#2fb36b'; x.fillText(b, 1500, 430 + i * 220); }); return c; };
Object.assign(REGISTRE, {
  'ecouteurs': { titre: 'Boîtier d\'écouteurs (fermé et ouvert)', fichier: 'bureau.js · creerBoitierEcouteurs', creer: () => { const g = new THREE.Group(), a = creerBoitierEcouteurs(), b = creerBoitierEcouteurs({ ouverture: 100 }); a.groupe.position.x = -.035; b.groupe.position.x = .035; g.add(a.groupe, b.groupe); return { groupe: g }; } },
  'tasse-soucoupe': { titre: 'Tasse et soucoupe', fichier: 'bureau.js · creerTasseSoucoupe', creer: () => creerTasseSoucoupe() },
  'carnet-spirale': { titre: 'Carnet à spirale et stylo', fichier: 'bureau.js · creerCarnetSpirale, creerStylo', vues: [[-.5, .6], [0, 1.2], [.8, .4], [2.6, .5]], creer: R => creerCarnetSpirale({ renderer: R }) },
  'souris': { titre: 'Souris', fichier: 'bureau.js · creerSouris', creer: () => creerSouris() },
  'clavier': { titre: 'Clavier sans fil', fichier: 'bureau.js · creerClavier', vues: [[-.4, .6], [0, 1.0], [.7, .35], [2.7, .5]], creer: R => creerClavier({ renderer: R }) },
  'tablette': { titre: 'Tablette sur étui-chevalet', fichier: 'bureau.js · creerTablette', creer: R => { const t = creerTablette({ ecran: tabDemo(), renderer: R, support: true }); t.majEcran(); return t; } },
  'lampe': { titre: 'Lampe de bureau articulée', fichier: 'piece.js · creerLampeBureau', creer: () => creerLampeBureau() },
  'plante': { titre: 'Plante de bureau', fichier: 'accessoires.js · creerPlante', creer: () => creerPlante() },
  'plante-sol': { titre: 'Grande plante', fichier: 'piece.js · creerPlanteSol', creer: () => creerPlanteSol() },
});
import { creerPiece, eclairerPiece } from './bibliotheque-3d/piece.js';
import { creerVitrine, creerCamionnette, creerComptoir } from './bibliotheque-3d/decors.js';
const piece = amb => ({ titre: `La pièce de l'artisan · ${amb}`, fichier: `piece.js · creerPiece({ ambiance: '${amb}' }), eclairerPiece`, decor: true, noms: ['bureau', 'fenêtre', 'large', 'étagères'],
  creer: R => { const p = creerPiece({ renderer: R, ambiance: amb }); return { groupe: p.groupe, preparer: sc => { sc.add(p.groupe); p.groupe.updateMatrixWorld(true); const e = eclairerPiece(sc, p); sc.background = new THREE.Color(e.fond); } }; },
  cadre: (cam, i) => { const P = [[[.2, .35, 1.9], [-.1, .2, -.3]], [[.1, .5, .9], [-.3, .55, -1.2]], [[1.2, .9, 3.2], [0, .2, -.4]], [[-.2, .5, .9], [.7, .5, -.6]]][i]; cam.position.set(...P[0]); cam.lookAt(...P[1]); } });
Object.assign(REGISTRE, {
  'piece-jour': piece('jour'), 'piece-nuit': piece('nuit'), 'piece-pluie': piece('pluie'),
  'vitrine': { titre: 'Vitrine de commerce vue de la rue', fichier: 'decors.js · creerVitrine', vues: [[-.45, .12], [0, .05], [.6, .3], [-1.1, .1]], creer: R => creerVitrine({ renderer: R }) },
  'camionnette': { titre: 'Camionnette d\'artisan', fichier: 'decors.js · creerCamionnette', vues: [[1.0, .18], [1.5708, .06], [.4, .5], [-2.3, .25]], creer: R => creerCamionnette({ renderer: R }) },
  'comptoir': { titre: 'Comptoir de boutique', fichier: 'decors.js · creerComptoir', vues: [[-.5, .3], [0, .15], [.6, .7], [2.6, .35]], creer: R => creerComptoir({ renderer: R }) },
});
import { makeMarc, makeClient } from './bibliotheque-3d/personnages.js';
const perso = (fab, poses) => R => { const g = new THREE.Group(), L = poses.map((p, i) => { const m = fab(); m.set({ pos: new THREE.Vector3((i - (poses.length - 1) / 2) * .17, 0, 0) }); m.pose(p); g.add(m.root); return m; });
  return { groupe: g, anime: t => L.forEach((m, i) => m.anime(t + i)) }; };
const VP = [[-.3, .12], [0, .1], [.4, .3], [2.9, .1]];
Object.assign(REGISTRE, {
  'marc-humeurs': { titre: 'Marc · humeurs', fichier: 'personnages.js · makeMarc · pose({ humeur })', vues: VP, flotte: 0,
    creer: perso(() => makeMarc(), ['neutre', 'content', 'joie', 'triste', 'surpris', 'inquiet', 'fier', 'colere'].map(h => ({ humeur: h }))) },
  'marc-gestes': { titre: 'Marc · gestes et téléphone', fichier: 'personnages.js · makeMarc · pose({ bras, tel })', vues: VP,
    creer: perso(() => makeMarc(), [{ humeur: 'surpris', bras: 'tel', tel: true }, { humeur: 'content', bras: 'telVoir', tel: true }, { humeur: 'fier', bras: 'pouce' }, { humeur: 'joie', bras: 'haut' }, { humeur: 'content', bras: 'pointe' }, { humeur: 'colere', bras: 'hanches' }, { humeur: 'joie', bras: 'salut' }, { humeur: 'content', bras: 'montre' }]) },
  'clients': { titre: 'Clients génériques : Claire, Paul, Léa', fichier: 'personnages.js · makeClient', vues: VP,
    creer: perso(i => null, []) },
});
REGISTRE.clients.creer = R => { const g = new THREE.Group(), L = [['claire', { humeur: 'content', bras: 'telVoir', tel: true }], ['paul', { humeur: 'inquiet', bras: 'bas' }], ['lea', { humeur: 'joie', bras: 'salut' }], ['claire', { humeur: 'surpris', bras: 'tel', tel: true }], ['paul', { humeur: 'fier', bras: 'pouce' }], ['lea', { humeur: 'neutre', bras: 'hanches' }]].map(([t, p], i) => { const m = makeClient(t); m.set({ pos: new THREE.Vector3((i - 2.5) * .17, 0, 0) }); m.pose(p); g.add(m.root); return m; }); return { groupe: g, anime: t => L.forEach((m, i) => m.anime(t + i)) }; };
// un personnage seul, réglé par l'adresse : ?m=perso&qui=marc|claire|paul|lea&humeur=…&bras=…&tel=1
REGISTRE.perso = { titre: 'Personnage', fichier: 'personnages.js', vues: [[0, .06], [-.45, .1], [.55, .2], [2.9, .1]], noms: ['face', 'trois quarts', 'trois quarts droit', 'dos'],
  creer: () => { const Q = new URLSearchParams(location.search), qui = Q.get('qui') || 'marc', m = qui === 'marc' ? makeMarc() : makeClient(qui);
    const p = { humeur: Q.get('humeur') || 'content', bras: Q.get('bras') || 'bas', tel: Q.get('tel') === '1' }; m.pose(p); m.set({});
    REGISTRE.perso.titre = `${qui[0].toUpperCase() + qui.slice(1)} · ${p.humeur} · ${p.bras}`; return { groupe: m.root, anime: t => m.anime(t) }; } };
