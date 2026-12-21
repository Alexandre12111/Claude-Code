// ================== ligne de temps de la planche · épisode 13 ==================
// Dépend seulement de VT (timing.js). Lu par bd.html et par node (dump_tl.js → tl.json pour le son).
const w0 = (id, k) => VT[id].m[Math.min(k, VT[id].m.length - 1)][0], w1 = (id, k) => VT[id].m[Math.min(k, VT[id].m.length - 1)][1];
const TL = (() => {
  const L = VT, o = {};
  o.tr0 = w0('l00', 3) - 0.25;      // A1 (la panne de chaudière) → A2 (mon chauffagiste)
  o.tr1 = L.l00.f + 0.06;           // A2 → B1 (le problème)
  o.tr2 = L.l01.f + 0.05;           // B1 → B2 (voilà ce que je ferais) : volet de trame
  o.tr3 = L.l02.f + 0.08;           // B2 → C1 (Julie, 23 h) : plongée
  o.tr4 = w0('l03', 10) - 0.22;      // C1 → C2 (le téléphone de Julie)
  o.tr5 = L.l06.f + 0.05;           // C2 → D1 (car…)
  o.tr6 = w0('l07', 11) - 0.18;     // D1 → D2 (numéro 1 sur Google)
  o.tr7 = L.l07.f + 0.02;           // recul sur toute la planche
  o.FIN = Math.max(o.tr7 + 0.55, L.l08.d - 0.12);   // Gaspard sort de la planche, l'appel final s'affiche
  o.END = L.l08.f + 1.35;
  o.ouvrais = w0('l00', 1); o.entreprise = w0('l00', 3); o.plomberie = w0('l00', 5); o.personne = w0('l00', 7); o.cote = w0('l00', 12);
  o.probleme = w0('l01', 1); o.fuite1 = w0('l01', 6); o.qui = w0('l01', 11); o.quand = w0('l01', 14); o.viendra = w0('l01', 16); o.combien = w0('l01', 18); o.couter = w0('l01', 21);
  o.voila = w0('l02', 0); o.ferais = w0('l02', 4);
  o.un = w0('l03', 0); o.julie = w0('l03', 1); o.fuite2 = w0('l03', 4); o.h23 = w0('l03', 8); o.tape = w0('l03', 11); o.plombier = w0('l03', 12); o.plombierF = w1('l03', 12);
  o.google1 = w0('l03', 14); o.moi = w0('l03', 17); o.premier = w0('l03', 20);
  o.deux = w0('l04', 0); o.zone = w0('l04', 7); o.delai = w0('l04', 10); o.chez = w0('l04', 11); o.heure = w0('l04', 16);
  o.trois = w0('l05', 0); o.prix = w0('l05', 4); o.recherche = w0('l05', 5); o.e89 = w0('l05', 7); o.pas = w0('l05', 9); o.surprise = w0('l05', 11);
  o.appelle = w0('l06', 1); o.recoit = w0('l06', 4); o.arrive = w0('l06', 6); o.min45 = w0('l06', 8);
  o.car = w0('l07', 0); o.grandit = w0('l07', 4); o.bouche = w0('l07', 8); o.il = w0('l07', 11); o.numero = w0('l07', 15); o.google2 = w0('l07', 18); o.confiance = w0('l07', 22);
  o.tas = w0('l08', 0); o.commente = w0('l08', 5); o.motcle = w0('l08', 6); o.maquette = w0('l08', 12);
  return o;
})();
if (typeof module !== 'undefined') module.exports = { TL };
