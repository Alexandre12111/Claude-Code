// Plan-séquence de l'épisode 5 (V5) : [t, sujet, distance, azimut, élévation, fov, décalage?, {ease}?] et secousses [t, amp, amortissement].
// az 0 = caméra côté +z (face à la fenêtre) ; le téléphone regarde vers az ≈ −0,32. Cadre vertical : bande des questions en haut,
// sous-titres en bas. V5 : accroche en gros plan puis coupe sur la pièce, poussées sur les mots clés, macro sur le bouton,
// fin sur le portable qui se reconstruit (Marc au premier plan), écran partagé, carte de fin.
import { VO, DUR } from './vo.js';
import { T } from './film.js';
const R = { ease: 1 }, v = i => VO[i].t0, w = (i, k) => VO[i].w[k];
export const KEYS = [
  // 0. accroche : le vieux site en gros plan, Gaspard grimace au premier plan ; coupe sèche sur la pièce entière
  [0.0, 'hook', 3.3, .36, .1, 36],
  [1.17, 'hook', 2.95, .32, .1, 36, null, R],
  [1.2, 'ouverture', 9.6, .2, .17, 42],
  [v(0) + 2.4, 'pcGas', 5.6, .16, .2, 38, null, R],
  // 1. « son numéro ? » : l'ordinateur et son vieux site en entier, puis on s'approche du pied de page
  [v(1) - .1, 'pcGas', 5.1, .1, .2, 38],
  [T.scroll[1] + .1, 'pcBas', 2.9, .04, .2, 36],
  [v(2) - 1.1, 'pcBas', 2.8, .02, .2, 36, null, R],
  // 1 bis. Gaspard marche jusqu'au téléphone : on le suit
  [v(2) - .55, 'gasMarche', 3.2, .05, .16, 38],
  [v(2) - .05, 'gasMarche', 3.0, -.12, .15, 38],
  // 2. sur téléphone : arc vers le support ; poussée sur « Illisible »
  [v(2) + .35, 'telGas', 2.45, -.3, .14, 38],
  [w(2, 2) - .05, 'telGas', 2.35, -.32, .14, 38, null, R],
  [w(2, 2) + .3, 'tel', 1.75, -.32, .12, 36],
  [v(3) - .25, 'tel', 1.7, -.32, .12, 36, null, R],
  // 3. ses chantiers : poussée sur « pas une seule photo »
  [v(3) + .3, 'telImg', 2.15, -.28, .12, 38],
  [w(3, 3) - .05, 'telImg', 2.1, -.27, .12, 38, null, R],
  [w(3, 3) + .3, 'telGas', 1.95, -.3, .12, 36],
  [v(4) - .1, 'telGas', 1.9, -.3, .12, 36, null, R],
  // 4. on recommence : Gaspard au premier plan (net), la mise au point bascule sur l'écran quand le bloc métier arrive
  [v(4) + .45, 'telGas', 2.3, -.12, .12, 38],
  [v(5) - .2, 'telGas', 2.2, -.18, .13, 38, null, R],
  // 5. les photos tombent
  [v(5) + .25, 'telGas', 2.3, -.36, .13, 38],
  [v(6) - .2, 'telGas', 2.25, -.32, .13, 38, null, R],
  // 6. le bouton : on descend en macro au moment où Gaspard frappe
  [v(6) + .25, 'telBtn', 2.15, -.08, .09, 38],
  [T.btnSlam - .35, 'btnMacro', 1.45, -.02, .08, 32, null, R],
  [T.btnSlam + .45, 'btnMacro', 1.38, .0, .08, 32, null, R],
  // 7. résultat : la bulle d'appel part vers Marc
  [T.fly[0] - .05, 'telGas', 2.5, -.1, .14, 38, null, R],
  [T.fly[1] + .1, 'marc', 2.2, .15, .2, 38],
  [T.finale - .1, 'marc', 2.1, .2, .2, 38, null, R],
  // 8. le portable se reconstruit derrière Marc qui saute de joie
  [T.lap0 + .2, 'pcNeuf', 4.5, .05, .27, 38],
  [T.split[0] + .1, 'pcNeuf', 4.2, .02, .27, 38, null, R],
  // 9. (derrière l'écran partagé) on rejoint la carte de fin qui tombe
  [T.endCard - .35, 'fin', 2.7, .02, .4, 38],
  [DUR, 'fin', 2.55, .05, .42, 38],
];
export const SHAKES = [[.02, .004, 9], [T.numX, .003, 10], [T.btnSlam, .007, 8], [T.ring, .003, 9], [T.endCard + .3, .004, 9]];
