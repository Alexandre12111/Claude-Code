// Plan-séquence de l'épisode 5 (V4, pièce complète) : [t, sujet, distance, azimut, élévation, fov, décalage?, {ease}?] et secousses [t, amp, amortissement].
// az 0 = caméra côté +z (face à la fenêtre) ; le téléphone regarde vers az ≈ −0,32. Cadre vertical : bande des questions en haut,
// sous-titres en bas ; l'écran entier et Gaspard tiennent entre les deux.
import { VO, DUR } from './vo.js';
import { T } from './film.js';
const R = { ease: 1 }, v = i => VO[i].t0;
export const KEYS = [
  // 1. ouverture : la pièce entière (fenêtre sur la rue, étagères), on descend vers le bureau où Gaspard salue à côté de l'ordinateur
  [0.0, 'ouverture', 10.5, .22, .16, 42],
  [v(0) + 1.6, 'pcGas', 5.6, .16, .2, 38, null, R],
  // 2. « son numéro ? » : l'ordinateur et son vieux site en entier, puis on s'approche du pied de page
  [v(1) - .1, 'pcGas', 5.1, .1, .2, 38],
  [T.scroll[1] + .1, 'pcBas', 2.9, .04, .2, 36],
  [v(2) - .45, 'pcBas', 2.8, .02, .2, 36, null, R],
  // 3. sur téléphone : arc vers le support ; le téléphone entier et Gaspard à sa droite
  [v(2) + .35, 'telGas', 2.45, -.3, .14, 38],
  [v(3) - .2, 'telGas', 2.35, -.33, .14, 38, null, R],
  // 4. ses chantiers : un peu plus près
  [v(3) + .3, 'telImg', 2.15, -.28, .12, 38],
  [v(4) - .1, 'telImg', 2.1, -.26, .12, 38, null, R],
  // 5. on recommence : Gaspard au premier plan qui reconstruit le site
  [v(4) + .45, 'telGas', 2.3, -.12, .12, 38],
  [v(5) - .2, 'telGas', 2.25, -.2, .13, 38, null, R],
  // 6. les photos tombent
  [v(5) + .25, 'telGas', 2.3, -.36, .13, 38],
  [v(6) - .2, 'telGas', 2.25, -.32, .13, 38, null, R],
  // 7. le bouton : plan plus bas, Gaspard frappe
  [v(6) + .25, 'telBtn', 2.15, -.08, .09, 38],
  [T.btnSlam + .45, 'telBtn', 2.1, -.04, .09, 38, null, R],
  // 8. résultat : la bulle d'appel part vers Marc
  [T.fly[0] - .05, 'telGas', 2.5, -.1, .14, 38, null, R],
  [T.fly[1] + .1, 'marc', 2.2, .15, .2, 38],
  [T.finale - .1, 'marc', 2.1, .2, .2, 38, null, R],
  // 9. recul : toute la pièce, l'ordinateur et le téléphone affichent le nouveau site ; la carte de fin tombe au premier plan
  [T.finale + .8, 'large', 6.8, .1, .2, 40],
  [T.endCard + .35, 'large', 6.4, .08, .2, 40, null, R],
  [T.endCard + 1.4, 'fin', 2.7, .02, .4, 38],
  [DUR, 'fin', 2.55, .05, .42, 38],
];
export const SHAKES = [[T.numX, .003, 10], [T.btnSlam, .006, 8], [T.ring, .003, 9], [T.endCard + .3, .004, 9]];
