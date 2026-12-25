/* Aurea Vidéos : ce qui marche. Calculs seuls, sans affichage : métiers, accroches, horaires et idées de prochaines vidéos. */
"use strict";
const MARCHE = (() => {
  // Famille : métiers, avec leurs autres noms après « / » et leurs mois forts entre crochets.
  const LIST = {
    "Bouche et artisans": "Boulanger/boulangère/boulangerie, Pâtissier/pâtissière/pâtisserie, Boucher/bouchère/boucherie, Charcutier/charcuterie, Fromager/fromagère/fromagerie, Chocolatier/chocolaterie [3 10 11 12], Glacier [4 5 6 7], Poissonnier/poissonnerie, Caviste/cave à vin [10 11 12], Traiteur [4 5 11 12], Primeur, Torréfacteur/torréfaction, Brasseur/brasserie artisanale, Apiculteur/apicultrice, Épicier/épicerie fine",
    "Restauration": "Restaurateur/restauratrice/restaurant, Pizzaiolo/pizzeria/pizza, Gérant de food truck/food truck/foodtruck, Crêpier/crêperie, Barista/coffee shop/café, Barman/bar à cocktails, Chef à domicile/chef privé, Gérant de salon de thé/salon de thé, Chef sushi/sushi/restaurant japonais, Gérant de fast food/fast food/burger/snack, Gérant de kebab/kebab",
    "Beauté et bien être": "Coiffeur/coiffeuse/salon de coiffure, Barbier/barber, Esthéticien/esthéticienne/institut de beauté, Prothésiste ongulaire/onglerie/nail artist/ongles, Maquilleur/maquilleuse [4 5 6], Tatoueur/tatoueuse/tattoo, Pierceur/piercing, Masseur/masseuse/massage, Gérant de spa/spa, Technicienne de cils/extension de cils/cils, Parfumeur/parfumerie [11 12], Réflexologue",
    "Santé": "Ostéopathe/ostéo, Kinésithérapeute/kiné, Dentiste, Orthodontiste, Opticien/opticienne, Psychologue/psy, Diététicien/diététicienne/nutritionniste [1 5 9], Infirmier/infirmière, Podologue, Sophrologue, Hypnothérapeute/hypnose, Naturopathe, Pharmacien/pharmacie, Audioprothésiste, Orthophoniste, Sage femme",
    "Bâtiment et dépannage": "Plombier/plomberie, Électricien/électricité, Chauffagiste/chauffage [9 10 11 12], Peintre en bâtiment/peintre, Maçon/maçonnerie, Couvreur/toiture [9 10 11], Menuisier/menuiserie, Charpentier, Carreleur/carrelage, Serrurier/serrurerie, Climaticien/climatisation [4 5 6 7], Plaquiste, Façadier/ravalement [3 4 5], Ramoneur/ramonage [9 10 11], Pisciniste/piscine [3 4 5 6], Vitrier, Cuisiniste, Installateur solaire/panneaux solaires [3 4 5]",
    "Maison et jardin": "Paysagiste [2 3 4 5], Jardinier/jardinière [3 4 5 6], Architecte d'intérieur/décorateur/décoratrice, Architecte, Agent immobilier/agence immobilière/immobilier, Déménageur/déménagement [5 6 7 8], Femme de ménage/aide ménagère/entreprise de nettoyage/nettoyage, Tapissier, Ébéniste, Gérant de conciergerie/conciergerie/airbnb [4 5 6], Home stager/home staging, Pépiniériste [2 3 4]",
    "Auto et moto": "Garagiste/garage/mécanicien, Carrossier/carrosserie, Laveur auto/lavage auto/detailing [3 4 5], Moniteur d'auto école/auto école [5 6 9], Vendeur de voitures/concessionnaire, Taxi/chauffeur VTC/VTC, Loueur de voitures/location de voitures [5 6 7], Dépanneur auto/dépanneuse, Réparateur de vélos/vélos [3 4 5], Mécanicien moto [3 4], Poseur de covering/covering",
    "Commerce et mode": "Fleuriste [1 2 5], Bijoutier/bijouterie/joaillier [11 12 1 2], Libraire/librairie [8 9 11 12], Couturier/couturière/retouche, Cordonnier/cordonnerie, Vendeur de vêtements/boutique de vêtements/prêt à porter, Créateur de mode/styliste, Horloger/horlogerie, Papetier/papeterie [8 9], Vendeur de cigarettes électroniques/cigarette électronique/vape, Réparateur de téléphones/téléphonie, Gérant de friperie/friperie/seconde main, Vendeur de jouets/magasin de jouets/jouets [10 11 12], Créateur de bougies/bougies [10 11 12], Gérant de pressing/pressing",
    "Sport et loisirs": "Coach sportif/coach sportive/coach [1 5 8 9], Gérant de salle de sport/salle de sport/fitness [1 9], Professeur de yoga/prof de yoga/yoga [1 9], Professeur de pilates/pilates [1 9], Professeur de danse/école de danse [8 9], Professeur de boxe/club de boxe/boxe [1 9], Professeur de tennis, Moniteur de surf/surf [5 6 7], Moniteur de ski [10 11 12], Gérant d'escape game/escape game, Gérant de karting/karting, Guide touristique [3 4 5 6], Gérant de camping/camping [2 3 4 5], Agent de voyage/agence de voyage [1 2 3]",
    "Animaux": "Vétérinaire, Toiletteur/toilettage/toiletteuse, Éducateur canin/dresseur, Pet sitter/pension canine/pension pour chiens [5 6 7], Gérant d'animalerie/animalerie, Éleveur/élevage, Moniteur d'équitation/centre équestre/équitation [8 9]",
    "Mariage et événements": "Photographe/photographie [2 3 4], Vidéaste, DJ [2 3 4], Wedding planner/organisatrice de mariage [1 2 3], Créateur de robes de mariée/robe de mariée [1 2 3], Loueur de salles/location de salle/salle de réception [1 2 3], Animateur/animatrice, Magicien, Décorateur de mariage/ballons [2 3 4], Imprimeur/imprimerie",
    "Conseil et services": "Avocat/avocate, Notaire, Expert comptable/comptable [1 2 3 4], Courtier/courtière, Assureur/assurance, Conseiller en gestion de patrimoine/gestion de patrimoine [10 11 12], Consultant/consultante, Traducteur, Développeur web/développeur, Graphiste, Communicant/agence de communication, Recruteur/recrutement, Coach de vie, Formateur/formatrice [8 9], Professeur particulier/soutien scolaire [8 9], Assistante maternelle/nounou/garde d'enfants [5 6 8], Aide à domicile, Détective privé",
  };
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, " ").trim();
  const JOBS = Object.entries(LIST).flatMap(([fam, l]) => l.split(", ").map((x) => {
    const [, names, m] = /^(.*?)(?: \[([\d ]+)\])?$/.exec(x), all = names.split("/"); return { name: all[0], key: norm(all[0]), fam, forms: all.map(norm), months: m ? m.split(" ").map(Number) : [] };
  }));
  // Trop courants dans une phrase pour être lus comme un métier dans un commentaire.
  const VAGUE = new Set(["cafe", "coach", "bar", "chauffage", "assurance", "garage", "piscine", "cils", "ongles", "jouets", "velos", "ballons", "surf", "boxe", "yoga", "pilates", "pizza", "burger", "snack", "restaurant", "nettoyage", "massage", "retouche", "immobilier", "electricite", "decorateur", "consultant", "psy", "airbnb", "bougies", "glacier", "animateur", "elevage", "hypnose", "recrutement", "electricien auto", "developpeur"]);
  const FORMS = JOBS.flatMap((j) => j.forms.map((f) => ({ f, j, re: new RegExp(`(?:^| )${f.split(" ").map((w) => w + "s?").join(" ")}(?: |$)`) }))).sort((a, b) => b.f.length - a.f.length);
  /** Métier connu le plus précis dans un texte. */
  const find = (text, strict) => { const n = norm(text); return n ? FORMS.find((x) => (!strict || !VAGUE.has(x.f) || n === x.f) && x.re.test(n))?.j || null : null; };

  const SI = /si j['’]étais\s+(?:une?\s+)?([^,.\n!?:;]{2,40})/iu;
  const cap1 = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;
  /** Métier d'une vidéo : celui de « Si j'étais X », sinon un métier reconnu dans le titre ou la première phrase. */
  function job(v) {
    const m = SI.exec(v.cap || ""), known = (m && find(m[1])) || find(v.title) || (m ? null : find(first(v.cap)));
    if (known) return { name: known.name, key: known.key, fam: known.fam };
    return m ? { name: cap1(m[1].trim()), key: norm(m[1]), fam: "Autres métiers" } : null;
  }
  /** Première phrase du texte, sans mots dièse ni pictogrammes. */
  function first(cap) {
    const l = String(cap || "").replace(/#[^\s#]+/g, "").replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, "").split("\n").map((x) => x.trim()).find((x) => /\p{L}/u.test(x)) || "";
    const m = /^.{12,}?[.!?…](?=\s|$)/u.exec(l); return (m ? m[0] : l).trim().slice(0, 160);
  }
  /** Modèle d'accroche : la première phrase où le métier est remplacé par « … ». */
  function hook(v) {
    const f = first(v.cap); if (!f) return null;
    const m = SI.exec(f); let text = f;
    if (m) { const i = m.index + m[0].lastIndexOf(m[1]); text = f.slice(0, i) + "…" + f.slice(i + m[1].length); }
    else {
      const j = find(f); if (j) { const w = f.split(/(\s+)/); for (let n = 5; n > 0; n -= 2) { let done = false; for (let i = 0; i + n <= w.length; i += 2) { const s = w.slice(i, i + n).join(""), k = norm(s); if (j.forms.some((x) => k === x || k === x + "s")) { const p = /^([^\p{L}]*)(.*?)([^\p{L}]*)$/su.exec(s); w.splice(i, n, p[1] + "…" + p[3]); done = true; break; } } if (done) break; } text = w.join(""); }
    }
    return { text, key: norm(text.replace("…", " xx ")).split(" ").slice(0, 9).join(" "), open: text.includes("…") };
  }
  const fill = (text, name) => text.replace("…", () => name === name.toUpperCase() ? name : name[0].toLowerCase() + name.slice(1));

  const median = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const mean = (l) => l.reduce((a, x) => a + x, 0) / l.length;
  const WAIT = 3, NEAR = 16, MIN = 5;
  /** Chaque publication est comparée à celles du même réseau sorties à la même période : ni l'âge, ni la croissance du compte, ni le réseau ne faussent le résultat. */
  function read(videos, { net = "", now = Date.now(), date }) {
    const by = {}, young = new Set();
    videos.forEach((v) => v.pub.forEach((p) => { if (p.net === "google" || !p.fresh || (net && p.net !== net)) return; const t = +date(p.at); if (now - t < WAIT * 864e5) { young.add(v.id); return; } (by[p.net] ||= []).push({ p, v, t }); }));
    const posts = [];
    Object.values(by).forEach((l) => { if (l.length < MIN) return; l.forEach((x) => { const near = l.filter((y) => y !== x).sort((a, b) => Math.abs(a.t - x.t) - Math.abs(b.t - x.t)).slice(0, NEAR), ref = median(near.map((y) => y.p.views)); posts.push({ ...x, s: Math.log((x.p.views + 5) / (ref + 5)), ref }); }); });
    const map = new Map(); posts.forEach((x) => { if (!map.has(x.v.id)) map.set(x.v.id, { v: x.v, l: [] }); map.get(x.v.id).l.push(x); });
    const rows = [...map.values()].map(({ v, l }) => { const e = (k) => { const a = l.map((x) => +x.p.extra?.[k]).filter((n) => n > 0); return a.length ? mean(a) : null; }; let skip = e("skip"); if (skip !== null && skip <= 1) skip *= 100; return { v, posts: l, s: mean(l.map((x) => x.s)), views: l.reduce((a, x) => a + x.p.views, 0), comments: l.reduce((a, x) => a + x.p.comments, 0), avg: e("avg"), skip, job: job(v), hook: hook(v) }; });
    return { rows, posts, young: young.size, nets: Object.keys(by) };
  }
  const up = (s) => (Math.exp(s) - 1) * 100;
  /** Regroupe : les groupes d'au moins trois vidéos passent devant, les autres restent à confirmer. */
  function group(items, keyOf, label) {
    const m = new Map(); items.forEach((x) => { const k = keyOf(x); if (k === null || k === undefined || k === "") return; if (!m.has(k)) m.set(k, []); m.get(k).push(x); });
    return [...m].map(([k, l]) => { const ids = new Map(); l.forEach((x) => { if (!ids.has(x.v.id)) ids.set(x.v.id, []); ids.get(x.v.id).push(x.s); }); const s = [...ids.values()].map(mean), a = (f) => { const q = l.map((x) => x[f]).filter((n) => n); return q.length ? mean(q) : null; };
      return { key: k, label: label ? label(k, l) : k, list: l, n: s.length, vals: s, s: mean(s), up: up(mean(s)), sure: s.length >= 3, skip: a("skip"), avg: a("avg") }; }).sort((a, b) => b.sure - a.sure || b.s - a.s);
  }
  /** L'écart entre le premier groupe et le reste est il plus grand que le hasard ? net, tendance, proche ou peu. */
  function verdict(groups) {
    const g = groups.filter((x) => x.sure); if (g.length < 2) return { level: "peu", best: g[0] || null };
    const best = g[0], rest = g.slice(1).flatMap((x) => x.vals), vr = (l) => l.reduce((a, x) => a + (x - mean(l)) ** 2, 0) / Math.max(1, l.length - 1);
    const sd = Math.sqrt(((best.n - 1) * vr(best.vals) + (rest.length - 1) * vr(rest)) / (best.n + rest.length - 2)), t = (best.s - mean(rest)) / (Math.max(sd, .05) * Math.sqrt(1 / best.n + 1 / rest.length));
    // Plus il y a de groupes comparés, plus le premier peut l'être par chance : la barre monte avec leur nombre.
    const bar = 1.7 + .2 * (g.length - 2); return { level: t > bar ? "net" : t > bar * .6 ? "tendance" : "proche", best };
  }

  const TRAITS = [["question", "Une question", (h) => /\?/.test(h)], ["chiffre", "Un chiffre", (h) => /\d/.test(h)], ["clients", "Le mot « clients »", (h) => /\bclients?\b/i.test(h)], ["alerte", "Une mise en garde (erreur, arrête, jamais)", (h) => /\b(erreurs?|arr[êe]te[sz]?|jamais|stop|perds?|perdez|ne fais pas)(?![\p{L}])/iu.test(h)], ["court", "Une phrase courte, huit mots ou moins", (h) => norm(h).split(" ").length <= 8]];
  /** Avec ou sans : seulement quand il y a au moins trois vidéos de chaque côté. */
  const traits = (rows) => TRAITS.map(([k, label, f]) => { const w = rows.filter((r) => r.hook), a = w.filter((r) => f(r.hook.text)), b = w.filter((r) => !f(r.hook.text)); if (a.length < 3 || b.length < 3) return null; const g = group(w, (r) => f(r.hook.text) ? "avec" : "sans"), A = g.find((x) => x.key === "avec"), B = g.find((x) => x.key === "sans"); return { key: k, label, n: A.n, diff: (Math.exp(A.s - B.s) - 1) * 100, level: verdict(g).level }; }).filter(Boolean).sort((a, b) => b.diff - a.diff);

  /** Métiers nommés dans les commentaires reçus. */
  function asked(comments) {
    const m = {}; comments.forEach((c) => { if (c.mine) return; const j = find(c.body, true); if (j) (m[j.key] ||= new Set()).add(norm(c.author) || c.id); });
    return Object.fromEntries(Object.entries(m).map(([k, s]) => [k, s.size]));
  }
  /** Prochaines vidéos : métiers jamais faits, dans les familles qui marchent, demandés en commentaire ou de saison. */
  function ideas({ rows, all, comments, drop = [], keep = [], month }) {
    const done = new Set(all.map(job).filter(Boolean).map((j) => j.key)), out = new Set([...drop, ...keep].map((n) => find(n)?.key || norm(n))), ask = asked(comments), fam = {}, made = {};
    group(rows.filter((r) => r.job), (r) => r.job.fam).forEach((g) => { fam[g.key] = { ...g, score: g.vals.reduce((a, x) => a + x, 0) / (g.n + 2) }; }); all.map(job).filter(Boolean).forEach((j) => { made[j.fam] = (made[j.fam] || 0) + 1; });
    const next = month % 12 + 1, size = {}; JOBS.forEach((j) => { size[j.fam] = (size[j.fam] || 0) + 1; });
    const l = JOBS.filter((j) => !done.has(j.key) && !out.has(j.key)).map((j, i) => {
      const f = fam[j.fam], n = ask[j.key] || 0, now = j.months.includes(month) || j.months.includes(next), why = [];
      if (n) why.push(["chat", n > 1 ? `Demandé par ${n} personnes en commentaire` : "Demandé en commentaire"]);
      if (f && f.score > .06) why.push(["trend", `${j.fam} : ${f.up >= 1 ? "+" : ""}${Math.round(f.up)}\u00a0% de vues sur ${f.n > 1 ? f.n + "\u00a0vidéos" : "une vidéo"}`]);
      if (now) why.push(["calendar", "C'est la bonne période"]);
      if (!made[j.fam]) why.push(["film", `Une famille que vous n'avez pas encore essayée : ${j.fam}`]);
      return { ...j, why, score: Math.min(.8, f ? f.score : .05) + (n ? .9 + Math.min(4, n) * .2 : 0) + (now ? .18 : 0) - i * 1e-5 };
    }).sort((a, b) => b.score - a.score);
    const seen = {}; return l.filter((j) => (seen[j.fam] = (seen[j.fam] || 0) + 1) <= 2);
  }
  /** Bonnes vidéos d'il y a plus de deux mois, à refaire avec une autre accroche. */
  const again = (rows, all, { now = Date.now(), date, drop = [] }) => { const last = {}; all.forEach((v) => { const j = job(v); if (j) last[j.key] = Math.max(last[j.key] || 0, +date(v.at)); }); const out = new Set(drop.map((n) => find(n)?.key || norm(n))); return rows.filter((r) => r.job && r.s > .4 && !out.has(r.job.key) && now - last[r.job.key] > 60 * 864e5).sort((a, b) => b.s - a.s).slice(0, 2); };
  return { JOBS, norm, find, job, first, hook, fill, read, group, verdict, traits, asked, ideas, again, up, WAIT, MIN };
})();
if (typeof module !== "undefined") module.exports = MARCHE;
