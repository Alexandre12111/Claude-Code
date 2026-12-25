// node --test marche.test.js : calculs de « Ce qui marche », sur des vidéos inventées
const test = require("node:test"), A = require("node:assert"), M = require("../aurea-videos/assets/marche.js");
const T0 = Date.UTC(2026, 5, 1, 16), D = 864e5, date = (s) => new Date(s), NOW = T0 + 400 * D;
let id = 0;
const vid = (cap, dayN, views, o = {}) => ({ id: ++id, title: o.title || "", cap, at: new Date(T0 + dayN * D).toISOString(), pub: Object.entries(typeof views === "object" ? views : { instagram: views }).map(([net, v]) => ({ net, views: v, comments: 0, fresh: true, at: new Date(T0 + dayN * D + (o.h || 0) * 36e5).toISOString(), extra: o.extra || {} })) });
const read = (l, o = {}) => M.read(l, { now: NOW, date, ...o });

test("métiers reconnus, avec leurs variantes", () => {
  for (const [t, n] of [["Si j'étais boulangère, voici", "Boulanger"], ["BARBIERS", "Barbier"], ["si j’étais un agent immobilier", "Agent immobilier"], ["Prothésiste ongulaire", "Prothésiste ongulaire"], ["un architecte d'intérieur", "Architecte d'intérieur"], ["coach sportif", "Coach sportif"], ["wedding planner", "Wedding planner"]]) A.equal(M.find(t)?.name, n, t);
  A.equal(M.find("Bonjour, super vidéo"), null); A.equal(M.find("on se prend un café ?", true), null); A.equal(M.find("FLEURISTE", true).name, "Fleuriste"); A.equal(M.find("Coach", true).name, "Coach sportif"); A.equal(M.find("belle barbe"), null);
});
test("chaque métier de la liste est unique et se retrouve", () => {
  A.equal(new Set(M.JOBS.map((j) => j.key)).size, M.JOBS.length); const forms = M.JOBS.flatMap((j) => j.forms); A.deepEqual(forms.filter((f, i) => forms.indexOf(f) !== i), []);
  for (const j of M.JOBS) { A.equal(M.find(j.name)?.key, j.key, j.name); A.ok(j.months.every((m) => m > 0 && m < 13)); }
  A.ok(!M.JOBS.some((j) => /\w-\w/.test(j.name + j.fam)));
});
test("métier d'une vidéo : connu, inconnu, absent", () => {
  A.equal(M.job(vid("Si j'étais luthier, voici tout", 0, 1)).name, "Luthier"); A.equal(M.job(vid("Si j'étais luthier, voici tout", 0, 1)).fam, "Autres métiers");
  A.equal(M.job(vid("Trois astuces pour ton site", 0, 1)), null); A.equal(M.job(vid("Voici le site d'un plombier", 0, 1)).name, "Plombier"); A.equal(M.job(vid("Si j'étais toi", 0, 1, { title: "Fleuriste" })).name, "Fleuriste");
});
test("première phrase et modèle d'accroche", () => {
  A.equal(M.first("🔥 #demo\n🔥 Voici pourquoi tu perds des clients. Et la suite."), "Voici pourquoi tu perds des clients."); A.equal(M.first(""), ""); A.equal(M.first("#a #b"), "");
  const a = M.hook(vid("Si j'étais fleuriste, voici pourquoi je te prendrais beaucoup de clients.\nSuite", 0, 1)), b = M.hook(vid("Si j'étais un agent immobilier, voici pourquoi je te prendrais beaucoup de clients !", 0, 1));
  A.equal(a.text, "Si j'étais …, voici pourquoi je te prendrais beaucoup de clients."); A.equal(b.text, "Si j'étais un …, voici pourquoi je te prendrais beaucoup de clients !");
  A.equal(M.fill(a.text, "Bijoutier"), "Si j'étais bijoutier, voici pourquoi je te prendrais beaucoup de clients."); A.equal(M.hook(vid("Le site d'un agent immobilier, en vrai", 0, 1)).text, "Le site d'un …, en vrai"); A.equal(M.hook(vid("", 0, 1)), null);
  A.equal(M.fill("Voici … pour toi", "A$&b"), "Voici a$&b pour toi");
});
test("la croissance du compte et l'âge ne faussent pas la comparaison", () => {
  const l = Array.from({ length: 60 }, (_, i) => vid("Texte " + i, i, Math.round(100 * 1.08 ** i))), r = read(l).rows; // chaque vidéo suit seulement la croissance
  const mid = r.filter((x) => x.v.id > l[10].id && x.v.id < l[50].id); A.ok(Math.abs(mid.reduce((a, x) => a + x.s, 0) / mid.length) < .12); A.ok(mid.every((x) => Math.abs(x.s) < .35));
});
test("deux réseaux de tailles différentes pèsent autant", () => {
  const l = Array.from({ length: 12 }, (_, i) => vid("T" + i, i, { instagram: i === 3 ? 20000 : 10000, tiktok: i === 3 ? 200 : 100 })), r = read(l).rows.find((x) => x.v === l[3]);
  A.ok(Math.abs(M.up(r.s) - 97) < 5, String(M.up(r.s))); A.equal(read(l, { net: "tiktok" }).posts.length, 12);
});
test("vidéos trop récentes, réseaux trop vides et fiche Google mis de côté", () => {
  const l = Array.from({ length: 6 }, (_, i) => vid("T" + i, i, { instagram: 100, google: 5, youtube: i < 3 ? 10 : 0 })); l.push(vid("Récente", 399, 3));
  const r = read(l); A.equal(r.rows.length, 6); A.equal(r.young, 1); A.ok(!r.posts.some((p) => p.p.net === "google")); A.deepEqual(read([]).rows, []); A.equal(read(l.slice(0, 4)).rows.length, 0);
});
test("zéro vue partout : pas d'erreur ni d'infini", () => { const r = read(Array.from({ length: 8 }, (_, i) => vid("T" + i, i, 0))); A.ok(r.rows.every((x) => x.s === 0)); });
test("groupes : trois vidéos au moins pour passer devant", () => {
  const l = [["a", 100], ["a", 100], ["a", 110], ["b", 900], ["c", 90], ["c", 95], ["c", 80], ["d", 100]].map(([k, n], i) => vid(k, i, n)), g = M.group(read(l).rows, (r) => r.v.cap);
  A.deepEqual(g.map((x) => [x.key, x.sure]), [["a", true], ["c", true], ["b", false], ["d", false]]);
});
test("une vidéo sur quatre réseaux compte pour une seule", () => {
  const l = Array.from({ length: 6 }, (_, i) => vid("T" + i, i, { instagram: 100, facebook: 100, tiktok: 100, youtube: 100 })), g = M.group(read(l).posts, () => "x"); A.equal(g[0].n, 6); A.equal(g[0].list.length, 24);
});
test("verdict : net quand l'écart est grand, prudent quand c'est du hasard", () => {
  const mk = (f) => { const l = Array.from({ length: 24 }, (_, i) => vid(i % 2 ? "x" : "y", i, f(i))); return M.verdict(M.group(read(l).rows, (r) => r.v.cap)).level; };
  A.equal(mk((i) => (i % 2 ? 300 : 100) + i % 5 * 8), "net"); A.equal(mk((i) => [100, 104, 380, 372, 60, 66][i % 6]), "proche"); A.equal(M.verdict(M.group(read(Array.from({ length: 8 }, (_, i) => vid("x", i, 100))).rows, (r) => r.v.cap)).level, "peu");
  let seed = 7, faux = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; // tirages au hasard sur sept jours : « net » doit rester rare
  for (let k = 0; k < 150; k++) { const l = Array.from({ length: 42 }, (_, i) => vid("d" + i % 7, i, Math.round(200 * Math.exp((rnd() + rnd() + rnd() - 1.5) * 1.6)))); if (M.verdict(M.group(read(l).rows, (r) => r.v.cap)).level === "net") faux++; } A.ok(faux < 24, `${faux} fausses alertes sur 150`);
});
test("traits d'accroche comparés avec et sans", () => {
  const l = Array.from({ length: 12 }, (_, i) => vid(i % 2 ? `Tu veux plus de ventes numéro${"abcdef"[i >> 1]} ?` : "Voici comment je refais un site de zéro pour toi cette semaine", i, i % 2 ? 300 : 100)), t = M.traits(read(l).rows); A.equal(t[0].diff > 100, true); A.ok(t.some((x) => x.key === "question" && x.level === "net")); A.ok(!t.some((x) => x.key === "chiffre"));
});
test("commentaires : une personne compte une fois, mes réponses jamais", () => {
  A.deepEqual(M.asked([{ author: "Léa", body: "Fais plombier !" }, { author: "Léa", body: "PLOMBIER" }, { author: "Tom", body: "plombier stp" }, { mine: true, author: "moi", body: "coiffeur" }, { author: "Z", body: "génial" }]), { plombier: 2 });
});
test("idées : jamais une vidéo déjà faite, gardée ou refusée, deux par famille au plus", () => {
  const caps = ["boulanger", "pâtissier", "boucher", "fromager", "avocat", "notaire", "opticien", "dentiste"], l = caps.map((c, i) => vid(`Si j'étais ${c}, voici`, i, i < 4 ? 900 : 100)), rows = read(l).rows;
  const o = { rows, all: l, comments: [{ author: "Tom", body: "Fais plombier" }], month: 6 }, r = M.ideas(o), k = r.map((x) => x.key);
  A.ok(!k.some((x) => ["boulanger", "avocat"].includes(x))); A.equal(r[0].key, "plombier"); A.match(r[0].why[0][1], /commentaire/); A.equal(r[1].fam, "Bouche et artisans"); A.ok(r.every((x) => r.filter((y) => y.fam === x.fam).length <= 2)); A.ok(r.every((x) => x.why.every((w) => !/undefined|NaN|\w-\w/.test(w[1]))));
  const s = M.ideas({ ...o, drop: ["Plombier"], keep: [r[1].name] }).map((x) => x.key); A.ok(!s.includes("plombier") && !s.includes(r[1].key)); A.ok(M.ideas({ rows: [], all: [], comments: [], month: 12 }).length > 5);
});
test("à refaire : les bonnes vidéos anciennes, pas celles refaites depuis", () => {
  const caps = ["boulanger", "avocat", "notaire", "opticien", "dentiste", "taxi", "plombier"], l = caps.map((c, i) => vid(`Si j'étais ${c}, voici`, i, i < 2 ? 900 : 100)); l.push(vid("Si j'étais avocat, bis", 390, 100));
  A.deepEqual(M.again(read(l).rows, l, { now: NOW, date }).map((r) => r.job.name), ["Boulanger"]); A.deepEqual(M.again(read(l).rows, l, { now: NOW, date, drop: ["Boulanger"] }), []);
});
