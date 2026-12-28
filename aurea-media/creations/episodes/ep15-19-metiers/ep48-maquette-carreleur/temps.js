// Ligne de temps de l'épisode 48 : six plans, minutage demandé par Alexandre (0, 4, 10, 16, 22, 28 et 34 s), repères lus dans la voix (timing.js).
const mot = (id, re, n = 0) => { const k = VT[id].w.map((w, i) => [w, i]).filter(([w]) => re.test(w))[n]; if (!k) throw new Error(id + ' ' + re); return VT[id].m[k[1]][0]; };
const T = (() => {
  const o = { s1: 0, s2: 4, s3: 10, s4: 16, s5: 22, s6: 28, END: 34 };
  o.google = mot('l00', /^Google/); o.pose = 0.42; o.racle0 = 1.15; o.racle1 = 2.45;   // les mêmes que dans blender/scene1.py
  o.c1 = mot('l01', /^cherche/); o.c2 = mot('l01', /^voit/); o.c3 = mot('l01', /^quelqu/);
  o.photo = mot('l02', /^chantiers/); o.ouv = mot('l02', /^ouverture|^l.ouverture/);
  o.ville = mot('l03', /^ville/); o.metier = mot('l03', /^métier/); o.ecrits = mot('l03', /^écrits/); o.pin = mot('l03', /^Google/);
  o.bouton = mot('l04', /^bouton/); o.coupe = mot('l04', /^Et/) - 0.10; o.sonne = mot('l04', /^c.est/) - 0.05;
  o.commente = mot('l05', /^Commente/); o.maquette = mot('l05', /^MAQUETTE/); o.maquetteF = VT.l05.m[1][1]; o.dessine = mot('l05', /^dessine/); o.gratuit = mot('l05', /^gratuitement/);
  return o;
})();
// repères attendus par la musique et le mixage de la série (moteur/son)
const TL = { tr0: T.s2, tr1: T.s2, un: T.s3 + 0.35, tr2: T.s3 + 0.35, trois: T.s4, tr3: T.s4, premier: T.photo, chat: T.photo + 1, deux: T.s4 + 0.3, voici: T.pose, metier: 0.1, prendrais: T.google, clients: T.google, clientsF: VT.l00.f,
  c1: T.c1, c2: T.c2, tape: T.c3, p3a: T.pin, claude: T.coupe + 1.2, tr6: T.coupe,   // la solution : ton téléphone sonne
  silence0: T.s2 + 0.1, silence1: T.s3 - 0.15,   // plan 2 : téléphone muet, la musique s'éteint presque
  tr7: T.s6, FIN: T.s6, commente: T.commente, motcle: T.maquette, motcleF: T.maquetteF, END: T.END, T };
if (typeof module !== 'undefined') module.exports = { T, TL };
