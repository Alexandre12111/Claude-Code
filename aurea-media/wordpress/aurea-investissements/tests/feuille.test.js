/* Exécute le vrai script de la feuille avec un Google simulé. Sans serveur : node tests/feuille.test.js */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let ok = 0, ko = 0; const eq = (a, b, n) => { JSON.stringify(a) === JSON.stringify(b) ? ok++ : (ko++, console.log("KO", n, ":", JSON.stringify(a), "au lieu de", JSON.stringify(b))); };
const CODE = fs.readFileSync(path.join(__dirname, "../includes/feuille-google.js"), "utf8").replace("__ADRESSE__", "https://exemple.test/feuille").replace("__CLE__", "secret");

/** Feuille simulée : la formule d'une cellule est calculée à la lecture. market : code => cours, veille, devise, date. */
function monde({ codes, market, onglets = {}, status = 200, lent = 0, code = CODE, fetch = null }) {
  const w = { sent: [], triggers: ["ancien"], slept: 0, tabs: onglets, codes, market, status, menu: null }; let reads = 0;
  const sheet = (name) => ({
    getLastRow: () => { const c = w.tabs[name]; let n = 0; c.forEach((r, i) => { if (r && r.slice(0, 6).some((v) => v !== "" && v !== undefined)) n = i + 1; }); return n; },
    getRange: (r, c, h, l) => { if (r === "G1") return { setValue: (v) => { (w.tabs[name][0] = w.tabs[name][0] || [])[6] = v; } }; const T = w.tabs[name], cell = (i, j) => (T[r - 1 + i] || [])[c - 1 + j] ?? "";
      const grid = (f) => Array.from({ length: h }, (_, i) => Array.from({ length: l }, (_, j) => f(cell(i, j)))), Z = {
        getFormulas: () => grid((v) => String(v).startsWith("=") ? v : ""), getValues: () => { reads++; return grid((v) => { const m = /^=GOOGLEFINANCE\(A(\d+);"(\w+)"\)$/.exec(v); if (!m) { if (String(v).startsWith("=")) throw new Error("formule inconnue " + v); return v; } const q = w.market[T[m[1] - 1][0]]; return !q || reads <= lent ? "#N/A" : q[["price", "closeyest", "currency", "tradetime"].indexOf(m[2])] ?? "#N/A"; }); },
        clearContent: () => { for (let i = 0; i < h; i++) for (let j = 0; j < l; j++) if (T[r - 1 + i]) T[r - 1 + i][c - 1 + j] = ""; return Z; }, setFontWeight: () => Z,
        setValues: (v) => { if (v.length !== h || v.some((x) => x.length !== l)) throw new Error("taille de zone"); v.forEach((x, i) => { T[r - 1 + i] = T[r - 1 + i] || []; x.forEach((y, j) => { T[r - 1 + i][c - 1 + j] = y; }); }); return Z; } }; return Z; } });
  const doc = { getSheetByName: (n) => w.tabs[n] ? sheet(n) : null, insertSheet: (n) => { w.tabs[n] = []; return sheet(n); }, getSpreadsheetTimeZone: () => "Europe/Paris" };
  w.ctx = { console, SpreadsheetApp: { getActiveSpreadsheet: () => doc, flush: () => {}, getUi: () => ({ createMenu: (n) => ({ addItem: (t, f) => { w.menu = [n, t, f]; return { addToUi: () => {} }; } }) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => { w.released = true; } }) }, Utilities: { sleep: (n) => { w.slept += n; }, formatDate: (d, z, f) => { const x = new Intl.DateTimeFormat("sv-SE", { timeZone: z, dateStyle: "short", timeStyle: "short" }).format(d); return f === "yyyy-MM-dd" ? x.slice(0, 10) : x; } },
    ScriptApp: { getProjectTriggers: () => [...w.triggers], deleteTrigger: (t) => { w.triggers = w.triggers.filter((x) => x !== t); }, newTrigger: (f) => ({ timeBased: () => ({ everyMinutes: (m) => ({ create: () => w.triggers.push(f + m) }) }) }) },
    UrlFetchApp: { fetch: fetch || ((u, o) => { const b = JSON.parse(o.payload); w.sent.push(b); w.url = u; const r = w.reply ? w.reply(b) : { codes: w.codes, recus: b.cours.filter((l) => l[1] !== null).length }; return { getResponseCode: () => w.status, getContentText: () => JSON.stringify(r) }; }) } };
  vm.createContext(w.ctx); vm.runInContext(code, w.ctx); return w;
}
module.exports = { monde };
if (require.main !== module) return;

const M = { "EPA:AAA": [104.86, 104.2, "EUR", new Date("2026-12-24T16:35:00Z")], "NYSE:BBB": [50, 49, "USD", 46380.9], "EPA:CCC": [9.35, 9.3, "EUR", "#N/A"] };
let w = monde({ codes: ["EPA:AAA", "NYSE:BBB"], market: M, onglets: { "Mes comptes": [["Solde", 1234]] } }); w.ctx.installer();
eq(w.triggers, ["actualiser10"], "une seule relance automatique"); eq(w.url, "https://exemple.test/feuille", "adresse"); eq(w.sent[0], { cle: "secret", cours: [] }, "demande des codes");
eq(w.sent[1].cours, [["EPA:AAA", 104.86, 104.2, "EUR", "2026-12-24"], ["NYSE:BBB", 50, 49, "USD", "2026-12-24"]], "cours envoyés"); eq(w.tabs["Mes comptes"], [["Solde", 1234]], "autres onglets intacts"); eq(w.tabs["Cours Aurea"][1][1], '=GOOGLEFINANCE(A2;"price")', "formule"); eq(/2 cours sur 2$/.test(w.tabs["Cours Aurea"][0][6]), true, "état affiché"); eq(w.released, true, "verrou rendu");
w.codes = ["EPA:AAA", "EPA:CCC", "NYSE:BBB"]; w.sent = []; w.ctx.actualiser(); eq(w.tabs["Cours Aurea"].slice(1).map((r) => r[0]), ["EPA:AAA", "EPA:CCC", "NYSE:BBB"], "nouveau titre ajouté"); eq(w.sent[1].cours[1], ["EPA:CCC", 9.35, 9.3, "EUR", ""], "date absente"); eq(w.tabs["Cours Aurea"][3][3], '=GOOGLEFINANCE(A4;"currency")', "formules recalées");
w.codes = ["NYSE:BBB"]; w.sent = []; w.ctx.actualiser(); eq(w.tabs["Cours Aurea"].slice(1).map((r) => r[0]), ["NYSE:BBB", "", ""], "titre retiré"); eq(w.sent[1].cours.length, 1, "un seul cours envoyé");
w = monde({ codes: ["EPA:ZZZ", "EPA:AAA"], market: M }); w.ctx.actualiser(); eq(w.sent[1].cours[0], ["EPA:ZZZ", null, null, "", ""], "titre inconnu de Google"); eq(w.slept, 7500, "attente limitée");
w.tabs["Cours Aurea"][1][1] = 12.5; w.codes = ["EPA:AAA", "EPA:ZZZ"]; w.sent = []; w.ctx.actualiser(); eq(w.sent[1].cours[1], ["EPA:ZZZ", 12.5, null, "", ""], "cours écrit à la main conservé, même si la ligne bouge"); w.ctx.actualiser(); eq(w.tabs["Cours Aurea"][2][1], 12.5, "conservé aux passages suivants");
w = monde({ codes: ["EPA:AAA"], market: M, lent: 1 }); w.ctx.actualiser(); eq([w.sent[1].cours[0][1], w.slept], [104.86, 2500], "Google lent : second essai"); w.ctx.onOpen(); eq(w.menu, ["Aurea", "Actualiser maintenant", "actualiser"], "menu");
w = monde({ codes: [], market: M }); w.ctx.installer(); eq(w.sent.length, 1, "aucun titre : rien à envoyer"); w = monde({ codes: [], market: M, status: 403 }); let e = ""; try { w.ctx.actualiser(); } catch (x) { e = x.message; } eq([/403/.test(e), w.released, Object.keys(w.tabs).length], [true, true, 0], "clé refusée : feuille intacte");
console.log(`${ok} réussis, ${ko} échoués`); process.exit(ko ? 1 : 0);
