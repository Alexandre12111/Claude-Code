// Plan-séquence de l'épisode 5 (V6, « Le téléphone de Marc ne sonne plus ») : [t, sujet, distance, azimut, élévation, fov, décalage?, {ease}?]
// et secousses [t, amp, amortissement]. az 0 = caméra côté +z (face à la fenêtre) ; le téléphone regarde vers az ≈ −0,32.
import { VO, DUR } from './vo.js';
import { T } from './film.js';
const R = { ease: 1 }, v = i => VO[i].t0, e = i => VO[i].t1, w = (i, k) => VO[i].w[k];
export const KEYS = [
  // 0. Marc, la pluie derrière lui, fixe son téléphone muet
  [0.0, 'marcTel', 2.9, .32, .1, 40],
  [v(1) - .3, 'marcTel', 2.5, .26, .1, 38, null, R],
  // 1. « le problème ? son site » : la caméra file vers l'ordinateur, Gaspard surgit et grimace
  [v(1) + .15, 'hook', 3.3, .36, .1, 36],
  [v(2) - .2, 'hook', 2.95, .32, .1, 36, null, R],
  // 2. le numéro caché : l'ordinateur entier, puis le pied de page
  [v(2) + .3, 'pcGas', 5.1, .1, .2, 38],
  [T.scroll[1] + .1, 'pcBas', 2.9, .04, .2, 36],
  [v(3) - 1.35, 'pcBas', 2.8, .02, .2, 36, null, R],
  // 2 bis. Gaspard marche jusqu'au téléphone
  [v(3) - .8, 'gasMarche', 3.3, .02, .17, 38],
  [v(3) - .05, 'gasMarche', 3.0, -.12, .15, 38],
  // 3. illisible (poussée), pas une seule photo
  [v(3) + .35, 'telGas', 2.45, -.3, .14, 38],
  [w(3, 2) - .05, 'telGas', 2.35, -.32, .14, 38, null, R],
  [w(3, 2) + .3, 'tel', 1.75, -.32, .12, 36],
  [w(3, 4) - .1, 'tel', 1.72, -.32, .12, 36, null, R],
  [w(3, 5) + .1, 'telGas', 1.95, -.3, .12, 36, null, R],
  // silence : on recule, la fenêtre s'ouvre sur le soleil
  [T.soleil[0] + .1, 'meteo', 5.4, -.12, .14, 40],
  [v(4) + .55, 'meteo', 5.0, -.16, .13, 40, null, R],
  // 4-5. on recommence : Gaspard au premier plan, mise au point qui bascule sur l'écran, les photos tombent
  [v(5) - .05, 'telGas', 2.3, -.12, .12, 38],
  [w(5, 4) - .1, 'telGas', 2.25, -.2, .13, 38, null, R],
  [w(5, 6) - .05, 'telGas', 2.3, -.34, .13, 38],
  [v(6) - .15, 'telGas', 2.25, -.32, .13, 38, null, R],
  // 6. le bouton en macro
  [v(6) + .25, 'telBtn', 2.15, -.08, .09, 38],
  [T.btnSlam - .35, 'btnMacro', 1.45, -.02, .08, 32, null, R],
  [T.btnSlam + .4, 'btnMacro', 1.38, .0, .08, 32, null, R],
  // 7. la bulle part vers le téléphone de Marc, qui sonne ; Marc décroche
  [T.fly[0] - .05, 'telGas', 2.5, -.1, .14, 38, null, R],
  [T.fly[1] + .05, 'marcTel', 2.3, .2, .3, 38],
  [T.split[0] - .05, 'marcTel', 2.15, .24, .26, 38, null, R],
  // 8. (derrière l'avant / après) on rejoint Gaspard et la carte de fin
  [T.split[1] - .3, 'fin', 3.1, .1, .34, 38],
  [DUR, 'fin', 2.9, .12, .36, 38],
];
export const SHAKES = [[T.gasPop + .3, .004, 9], [T.numX, .003, 10], [T.btnSlam, .007, 8], [T.ring, .003, 9], [T.endCard + .3, .004, 9]];
