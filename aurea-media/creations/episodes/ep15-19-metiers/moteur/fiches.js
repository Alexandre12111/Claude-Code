// Fiche de chaque épisode : mot clé, mots repères de la voix (c1, c2 : la situation ; p2a, p2b : point 2 ; p3a, p3b : point 3 ; act : la bascule),
// découpage des grands sous-titres (nombre de mots, numéros exclus). Lu par le navigateur et par node.
const FICHES = {
  'ep15-couvreur': { m: 'couvreur', MOT: 'COUVREUR', c1: /^pleut/, c2: /^Karim/, p2a: /^photos/, p2b: /^avant/, p3a: /^assurance/, p3b: /^site/, act: /^m.appelle/,
    cuts: { l01: [5, 2, 3, 2], l03: [4, 3, 3], l04: [3, 2, 4], l05: [3, 2, 4, 3] } },
  'ep16-garagiste': { m: 'garagiste', MOT: 'GARAGISTE', c1: /^Dimanche/, c2: /^s.allume/, p2a: /^créneaux/, p2b: /^semaine/, p3a: /^réserve/, p3b: /^même/, act: /^lundi/,
    cuts: { l01: [2, 3, 1, 3, 2], l03: [3, 2, 3], l04: [4, 6], l05: [2, 4, 2, 4, 3] } },
  'ep17-peintre': { m: 'peintre', MOT: 'PEINTRE', c1: /^emménage/, c2: /^mois/, p2a: /^chantiers/, p2b: /^pièce/, p3a: /^trois/, p3b: /^devis/, act: /^signe/,
    cuts: { l01: [2, 3, 3, 2], l03: [4, 3], l04: [4, 5, 3], l05: [5, 2, 4, 3] } },
  'ep18-paysagiste': { m: 'paysagiste', MOT: 'PAYSAGISTE', c1: /^jardin/, c2: /^jungle/, p2a: /^travaille/, p2b: /^ville/, p3a: /^avis/, p3b: /^site/, act: /^m.appelle/,
    cuts: { l01: [4, 3, 3, 2], l03: [3, 2, 3], l04: [4, 3, 4], l05: [3, 2, 4, 3] } },
  'ep19-menuisier': { m: 'menuisier', MOT: 'MENUISIER', c1: /^veut/, c2: /^dressing/, p2a: /^s.ouvre/, p2b: /^lisible/, p3a: /^seul/, p3b: /^bouton/, act: /^dressing/,
    cuts: { l01: [2, 4, 3, 3], l03: [3, 3, 4], l04: [3, 3], l05: [3, 5, 2, 4, 3] } } };
if (typeof module !== 'undefined') module.exports = { FICHES };
