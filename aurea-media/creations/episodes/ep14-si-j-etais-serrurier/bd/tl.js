// ================== ligne de temps · épisode 14 « si j'étais serrurier » ==================
// Dépend seulement de VT (timing.js). Lu par bd.html et par node (dump_tl.js → tl.json pour le son).
const w0 = (id, k) => VT[id].m[Math.min(k, VT[id].m.length - 1)][0], w1 = (id, k) => VT[id].m[Math.min(k, VT[id].m.length - 1)][1];
const TL = (() => {
  const L = VT, o = {};
  o.serrurier = w0('l00', 2); o.voici = w0('l00', 3); o.prendrais = w0('l00', 7); o.clients = w0('l00', 10);
  o.tr0 = L.l00.f + 0.10;           // A (toi et moi) → B (Julie devant sa porte)
  o.julie = w0('l01', 0); o.bloquee = w0('l01', 2); o.h23 = w0('l01', 5); o.tape = w0('l01', 8); o.mot = w0('l01', 9); o.motF = w1('l01', 9); o.google1 = w0('l01', 11);
  o.tr1 = w0('l01', 7) - 0.32;      // B → C (Google)
  o.un = w0('l02', 0); o.trouve = w0('l02', 3); o.premier = w0('l02', 5); o.google2 = w0('l02', 7); o.chat = w0('l02', 10);
  o.tr2 = w0('l02', 8) - 0.20;      // C → D (ChatGPT)
  o.tr3 = L.l02.f + 0.12;           // D → E (le délai)
  o.deux = w0('l03', 0); o.arrive = w0('l03', 4); o.demi = w0('l03', 8);
  o.tr4 = L.l03.f + 0.12;           // E → F (les prix)
  o.trois = w0('l04', 0); o.prix = w0('l04', 4); o.site = w0('l04', 8); o.pas = w0('l04', 9); o.surprise = w0('l04', 11);
  o.donc = w0('l05', 0); o.appelle = w0('l05', 2); o.toi = w0('l05', 4); o.jamais = w0('l05', 7); o.cherchait = w0('l05', 11);
  o.tr5 = w0('l05', 3) - 0.12;      // F → G (toi, dans le noir)
  o.tr6 = L.l05.f + 0.20;           // G → H (la solution)
  o.solution = w0('l06', 1); o.site2 = w0('l06', 3); o.perf = w0('l06', 5); o.pense = w0('l06', 6); o.google3 = w0('l06', 12); o.chat2 = w0('l06', 15); o.claude = w0('l06', 17); o.envie = w0('l06', 21); o.donne = w0('l06', 18); o.contacter = w0('l06', 24);
  o.tr7 = L.l06.f + 0.05;           // recul sur toute la planche
  o.FIN = Math.max(o.tr7 + 0.45, L.l07.d - 0.12);
  o.tas = w0('l07', 0); o.simi = w0('l07', 3); o.commente = w0('l07', 5); o.motcle = w0('l07', 6); o.maquette = w0('l07', 12);
  o.END = L.l07.f + 0.95;           // fin courte et sans fondu au noir : la vidéo reboucle bien
  return o;
})();
if (typeof module !== 'undefined') module.exports = { TL };
