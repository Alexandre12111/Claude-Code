// ================== ligne de temps commune aux épisodes 15 à 26 « si j'étais … » ==================
// Dépend de VT (../<épisode>/timing.js) et de FICHES. Lu par bd.html et par node (dump_tl.js → tl.json pour le son).
const FI = FICHES[EP];
const iw = (id, re, apres = -1) => { const k = VT[id].w.findIndex((w, i) => i > apres && re.test(w)); if (k < 0) throw new Error(EP + ' ' + id + ' ' + re); return k; };
const w0 = (id, k) => VT[id].m[Math.min(k, VT[id].m.length - 1)][0], w1 = (id, k) => VT[id].m[Math.min(k, VT[id].m.length - 1)][1];
const TL = (() => {
  const L = VT, o = {}, W = (id, re, a) => w0(id, iw(id, re, a));
  o.metier = w0('l00', 2); o.voici = W('l00', /^voici/); o.prendrais = W('l00', /^prendrais/); o.clients = W('l00', /^clients/);
  o.tr0 = L.l00.f + 0.10;                                    // A (toi et moi) → B (la situation)
  const it = iw('l01', /^tape/); o.sit = w0('l01', 0); o.c1 = W('l01', FI.c1); o.c2 = W('l01', FI.c2); o.tape = w0('l01', it); o.mot = w0('l01', it + 1); o.motF = w1('l01', iw('l01', /^sur/, it) - 1);   // le mot tapé peut compter plusieurs mots (« coach sportif »)
  o.tr1 = Math.max(L.l01.m[it - 2][1] - 0.02, w0('l01', it - 1) - 0.32);   // B → C (Google)
  o.un = w0('l02', 0); o.trouve = W('l02', /^trouve/); o.premier = W('l02', /^premier/); o.chat = W('l02', /^Chat/);
  o.tr2 = W('l02', /^et/) - 0.20;                             // C → D (ChatGPT)
  o.tr3 = L.l02.f + 0.12;                                     // D → E (point 2)
  o.deux = w0('l03', 0); o.p2a = W('l03', FI.p2a); o.p2b = W('l03', FI.p2b);
  o.tr4 = L.l03.f + 0.12;                                     // E → F (point 3)
  o.trois = w0('l04', 0); o.p3a = W('l04', FI.p3a); o.p3b = W('l04', FI.p3b); o.p3f = L.l04.f;
  o.donc = w0('l05', 0); o.act = W('l05', FI.act); const ito = iw('l05', /^toi/); o.toi = w0('l05', ito); o.jamais = W('l05', /^jamais/); o.cherchait = W('l05', /^cherchait/);
  o.tr5 = w0('l05', ito - 1) - 0.12;                          // F → G (toi, dans le noir)
  o.tr6 = L.l05.f + 0.20;                                     // G → H (la solution)
  o.solution = w0('l06', 1); o.site2 = W('l06', /^site/); o.perf = W('l06', /^performant/); o.pense = W('l06', /^pensé/); o.google3 = W('l06', /^Google/); o.chat2 = W('l06', /^Chat/); o.claude = W('l06', /^Claude/); o.donne = W('l06', /^donne/); o.envie = W('l06', /^envie/); o.contacter = W('l06', /^contacter/);
  o.tr7 = L.l06.f + 0.05;                                     // recul sur toute la planche
  o.FIN = Math.max(o.tr7 + 0.45, L.l07.d - 0.12);
  const ic = iw('l07', /^Commente/); o.tas = w0('l07', 0); o.simi = W('l07', /^site/); o.commente = w0('l07', ic); o.motcle = w0('l07', ic + 1); o.motcleF = w1('l07', iw('l07', /^et/, ic) - 1); o.clientsF = L.l00.f; o.maquette = W('l07', /^maquette/);
  o.END = L.l07.f + 0.95;                                     // fin courte, sans fondu au noir : la vidéo reboucle bien
  return o;
})();
if (typeof module !== 'undefined') module.exports = { TL };
