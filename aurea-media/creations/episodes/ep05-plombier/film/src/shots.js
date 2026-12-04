// Le plan-séquence de l'épisode 5 : [t, cible (Vector3 | sujet), distance, azimut, élévation, fov, décalage?, {ease}?] et secousses [t, amp, amortissement].
// az 0 = caméra côté +z regardant vers −z (les cartes se lisent à l'endroit) ; él. en radians. Format vertical : fov vertical plus large.
import { VO, DUR } from './vo.js';
import { T } from './film.js';
const R = { ease: 1 }, v = i => VO[i].t0, e = i => VO[i].t1;
const w = (i, k) => (VO[i].w && VO[i].w[k] !== undefined) ? VO[i].w[k] : VO[i].t0 + k * .3;
export const KEYS = [
  // 1. chute sur le bureau, atterrissage sur le vieux site et la carte-titre
  [0.0, 'old', 1.6, .45, 1.15, 44],
  [Math.max(.9, v(0) + .4), 'oldTent', 1.05, .1, .95, 42],
  [v(1) - .35, 'oldTent', 1.0, .06, .98, 42, null, R],
  // 2. son numéro : montée pour lire le pied de page
  [v(1) + .25, 'oldNum', .58, .05, 1.05, 40],
  [v(2) - .25, 'oldNum', .55, .02, 1.08, 40, null, R],
  // 3. sur téléphone : gros plan, la page est illisible
  [v(2) + .2, 'oldMid', .42, -.05, 1.15, 38],
  [v(3) - .25, 'oldMid', .4, -.02, 1.17, 38, null, R],
  // 4. ses chantiers : recul léger sur les cadres vides
  [v(3) + .25, 'oldImg', .56, -.1, 1.05, 40],
  [v(4) - .1, 'oldImg', .56, -.08, 1.05, 40, null, R],
  // 5. fouet en arc vers la carte vierge, Gaspard surgit
  [v(4) + .2, 'mid', 1.2, .0, 1.0, 44],
  [T.gasPop + .15, 'gas', .55, -.15, .5, 40],
  [T.hdr - .05, 'neuHdr', .66, -.18, .72, 40],
  [v(5) - .2, 'neuHdr', .64, -.12, .78, 40, null, R],
  // 6. les photos tombent
  [v(5) + .2, 'neuPh', .6, -.05, 1.0, 40],
  [v(6) - .2, 'neuPh', .58, .0, 1.02, 40, null, R],
  // 7. le bouton sort, Gaspard l'écrase
  [v(6) + .2, 'neuBtn', .62, .08, .72, 40],
  [T.btnSlam + .4, 'neuBtn', .6, .12, .74, 40, null, R],
  // 8. résultat : fouet en arc au-dessus du bureau vers Marc, le téléphone sonne
  [T.fly[0] - .05, 'neuLow', .9, .05, 1.0, 42, null, R],
  [T.fly[1] + .1, 'marc', .62, .35, .62, 42],
  [T.finale - .1, 'marc', .58, .4, .58, 42, null, R],
  // 9. recul sur tout le bureau : vieux site au fond, nouveau devant, la carte de fin tombe à gauche
  [T.finale + .9, 'wide', 2.0, .12, 1.12, 44],
  [T.endCard + .3, 'wide', 1.9, .1, 1.12, 44, null, R],
  // 10. on s'approche de la carte de fin pour qu'elle se lise sur téléphone
  [T.endCard + 1.3, 'endC', 1.25, .04, 1.25, 40],
  [DUR, 'endC', 1.18, .06, 1.27, 40],
];
export const SHAKES = [[T.numX, .002, 10], [T.btnSlam, .005, 8], [T.ring, .003, 9], [T.endCard + .25, .003, 9]];
