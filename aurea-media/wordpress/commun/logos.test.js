// node --test logos.test.js : reconnaissance des marques et adresses
const test = require("node:test"), A = require("node:assert"), fs = require("fs"), L = require("./logos.js");
const M = eval("(" + fs.readFileSync(__dirname + "/marques.js", "utf8").replace(/^[\s\S]*?const MARQUES = /, "").replace(/;\s*$/, "") + ")"), T = [...fs.readFileSync(__dirname + "/logos.js", "utf8").match(/LIST = `([\s\S]*?)`/)[1].split(/[|\n]/)].map((x) => x.slice(x.lastIndexOf(":") + 1));
test("chaque marque mène à une icône fournie ou à une adresse valable", () => { A.deepEqual([...new Set(T.filter((x) => x.includes(".") ? !L.domain(x) : !M[x]))], []); A.deepEqual(Object.keys(M).filter((k) => !T.includes(k)), []); });
test("libellés de banque et noms propres", () => {
  for (const [n, b] of [["ANTHROPIC* CLAUDE SUB", "claude"], ["Google YouTube Music", "youtubemusic"], ["GOOGLE *YouTube Premium", "youtubemusic"], ["PAYPAL *CANVA", "canva.com"], ["Engie", "engie.com"], ["ENGIE SA", "engie.com"], ["Orange", "orange"], ["Orange SA", "orange"], ["Atelier Orange Bleue", null], ["Qonto", "qonto.com"], ["Boulanger Martin", null], ["Amundi MSCI World", "amundi.com"], ["1&1 IONOS SARL", "ionos"], ["Free", "free.fr"], ["Free Lance Studio", null], ["Makeup", null], ["Crédit Agricole", "credit-agricole.fr"], ["L'Oréal", "loreal-paris.fr"], ["", null], ["Google Ireland Limited", "google"], ["Meta Platforms Ireland", "meta"], ["Uberto", null], ["Vinted", "vinted.fr"], ["Profil Hôtesses", "profil.fr"], ["Profil Plus Pneus", "profilplus.fr"], ["Profilage", null], ["EY", "ey.com"], ["Critique", null]]) A.equal(L.brand(n), b, n);
  A.equal(L.brand("Une société", "ENGI.PA"), "engie.com"); A.equal(L.brand("Jeton", "BTC"), "bitcoin"); A.equal(L.brand("Inconnu", "ZZZZ"), null);
});
test("adresses : collées, tapées, refusées", () => {
  A.equal(L.domain("https://www.Exemple.fr/page?x=1"), "exemple.fr"); A.equal(L.domain("exemple.co.uk"), "exemple.co.uk"); for (const x of ["", "exemple", "localhost", "127.0.0.1", "10.0.0.1:80", "a b.fr", "exemple.fr@pirate", "-x.fr", "[::1]"]) A.equal(L.domain(x), null, x);
});
