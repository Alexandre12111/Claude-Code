// Plan-séquence de l'épisode 5 (V3, studio) : [t, sujet, distance, azimut, élévation, fov, décalage?, {ease}?] et secousses [t, amp, amortissement].
// az 0 = caméra côté +z (face aux écrans) ; le téléphone regarde vers az ≈ −0,32. Cadre vertical : un écran entier tient dans la hauteur.
import { VO, DUR } from './vo.js';
import { T } from './film.js';
const R = { ease: 1 }, v = i => VO[i].t0;
export const KEYS = [
  // 1. ouverture : tout le bureau, puis on avance vers l'ordinateur et son vieux site
  [0.0, 'large0', 5.6, .32, .42, 40],
  [v(1) - .25, 'pc', 4.1, .1, .26, 38, null, R],
  // 2. « caché tout en bas » : la page défile, on s'approche du pied de page
  [T.scroll[1] + .1, 'pcBas', 2.9, .04, .22, 36],
  [v(2) - .3, 'pcBas', 2.75, .02, .22, 36, null, R],
  // 3. sur téléphone : arc vers le support, le téléphone entier dans le cadre
  [v(2) + .3, 'tel', 2.1, -.3, .16, 38],
  [v(3) - .2, 'tel', 2.0, -.34, .16, 38, null, R],
  // 4. ses chantiers : un peu plus près des images cassées
  [v(3) + .3, 'telImg', 1.6, -.3, .14, 38],
  [v(4) - .1, 'telImg', 1.55, -.28, .14, 38, null, R],
  // 5. on recommence : recul, Gaspard arrive à côté du téléphone
  [v(4) + .4, 'telGas', 2.85, -.1, .16, 40],
  [T.hdr + .1, 'tel', 2.1, -.25, .16, 38],
  [v(5) - .2, 'tel', 2.05, -.3, .16, 38, null, R],
  // 6. les photos tombent
  [v(5) + .25, 'tel', 2.05, -.4, .14, 38],
  [v(6) - .2, 'tel', 2.0, -.34, .14, 38, null, R],
  // 7. le bouton : on descend vers le bas de l'écran et Gaspard
  [v(6) + .25, 'telBtn', 2.1, -.1, .12, 38],
  [T.btnSlam + .45, 'telBtn', 2.0, -.06, .12, 38, null, R],
  // 8. résultat : on suit la bulle d'appel jusqu'à Marc
  [T.fly[0] - .05, 'tel', 2.3, -.1, .16, 38, null, R],
  [T.fly[1] + .1, 'marc', 2.2, .15, .2, 38],
  [T.finale - .1, 'marc', 2.1, .2, .2, 38, null, R],
  // 9. recul : l'ordinateur et le téléphone affichent le nouveau site ; la carte de fin tombe au premier plan
  [T.finale + .8, 'large', 4.9, .08, .3, 40],
  [T.endCard + .35, 'large', 4.6, .06, .3, 40, null, R],
  [T.endCard + 1.4, 'fin', 2.4, .02, .34, 38],
  [DUR, 'fin', 2.3, .05, .36, 38],
];
export const SHAKES = [[T.numX, .003, 10], [T.btnSlam, .006, 8], [T.ring, .003, 9], [T.endCard + .3, .004, 9]];
