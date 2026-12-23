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
    cuts: { l01: [2, 4, 3, 3], l03: [3, 3, 4], l04: [3, 3], l05: [3, 5, 2, 4, 3] } },
  // épisodes 20 à 26
  'ep20-macon': { m: 'macon', MOT: 'MAÇON', tape: 'maçon', c1: /^agrandir/, c2: /^maison/, p2a: /^extensions/, p2b: /^pelle/, p3a: /^projet/, p3b: /^rappelle/, act: /^signe/,
    cuts: { l01: [2, 3, 3, 2], l03: [4, 5, 5], l04: [4, 2, 4, 2], l05: [3, 2, 2, 4, 3] } },
  'ep21-coiffeur': { m: 'coiffeur', MOT: 'COIFFEUR', c1: /^réveillon/, c2: /^deux/, p2a: /^coupes/, p2b: /^prix/, p3a: /^réserve/, p3b: /^onze/, act: /^fauteuil/,
    cuts: { l01: [2, 4, 3, 2], l03: [4, 3, 3], l04: [4, 3, 2], l05: [3, 3, 2, 4, 3] } },
  'ep22-restaurateur': { m: 'restaurateur', MOT: 'RESTAURATEUR', tape: 'restaurant', c1: /^table/, c2: /^huit/, p2a: /^carte/, p2b: /^télécharger/, p3a: /^réserve/, p3b: /^trente/, act: /^dînent/,
    cuts: { l01: [2, 4, 3, 2], l03: [4, 3, 4], l04: [4, 3], l05: [3, 2, 2, 4, 3] } },
  'ep23-carreleur': { m: 'carreleur', MOT: 'CARRELEUR', c1: /^douche/, c2: /^fuit/, p2a: /^salles/, p2b: /^avant/, p3a: /^combien/, p3b: /^travaux/, act: /^choisit/,
    cuts: { l01: [2, 3, 3, 2], l03: [3, 3, 3], l04: [5, 3, 4], l05: [4, 2, 4, 3] } },
  'ep24-coach': { m: 'coach', MOT: 'COACH SPORTIF', tape: 'coach sportif', c1: /^janvier/, c2: /^sport/, p2a: /^méthode/, p2b: /^dix/, p3a: /^réserve/, p3b: /^d.essai/, act: /^commence/,
    cuts: { l00: [4, 2, 3, 3], l01: [2, 2, 4, 4, 2], l03: [4, 3], l04: [5, 4], l05: [3, 2, 2, 4, 3] } },
  'ep25-demenageur': { m: 'demenageur', MOT: 'DÉMÉNAGEUR', tape: 'déménageur', c1: /^trouvé/, c2: /^appartement/, p2a: /^avis/, p2b: /^directement/, p3a: /^deux/, p3b: /^devis/, act: /^cartons/,
    cuts: { l01: [3, 2, 3, 2], l03: [4, 3, 4], l04: [5, 5, 3], l05: [3, 2, 2, 4, 3] } },
  'ep26-photographe': { m: 'photographe', MOT: 'PHOTOGRAPHE', tape: 'photographe de mariage', c1: /^marie/, c2: /^juin/, p2a: /^mariage/, p2b: /^matin/, p3a: /^date/, p3b: /^libre/, act: /^réserve/,
    cuts: { l01: [3, 2, 2, 3, 2], l03: [2, 3, 2, 4], l04: [2, 5, 4], l05: [4, 2, 4, 3] } } };
if (typeof module !== 'undefined') module.exports = { FICHES };
