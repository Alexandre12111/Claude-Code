/**
 * Aurea Investissements : les cours de vos actions et ETF, par votre feuille Google.
 * Ce script n'ouvre que cette feuille. Il envoie à votre site des codes et des cours, rien d'autre.
 * @OnlyCurrentDoc
 */

// À lancer une seule fois : met la feuille à jour, puis recommence tout seul toutes les 10 minutes.
function installer() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("actualiser").timeBased().everyMinutes(10).create();
  actualiser();
}

const ADRESSE = "__ADRESSE__";
const CLE = "__CLE__";
const ONGLET = "Cours Aurea";

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Aurea").addItem("Actualiser maintenant", "actualiser").addToUi();
}

function actualiser() {
  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(1000)) return;
  try {
    const codes = envoyer([]).codes, feuille = preparer(codes);
    let cours = [];
    for (let essai = 0; codes.length && essai < 4; essai++) { // Google met parfois quelques secondes à répondre
      if (essai) { Utilities.sleep(2500); SpreadsheetApp.flush(); }
      cours = lire(feuille, codes.length);
      if (cours.every((l) => l[1] !== null)) break;
    }
    const recus = codes.length ? envoyer(cours).recus : 0;
    feuille.getRange("G1").setValue("Dernier envoi : " + Utilities.formatDate(new Date(), "Europe/Paris", "dd/MM/yyyy HH:mm") + ", " + recus + " cours sur " + codes.length);
  } finally {
    verrou.releaseLock();
  }
}

// Une ligne par titre de l'application. Un cours écrit à la main à la place de la formule est conservé.
function preparer(codes) {
  const doc = SpreadsheetApp.getActiveSpreadsheet(), feuille = doc.getSheetByName(ONGLET) || doc.insertSheet(ONGLET), n = feuille.getLastRow() - 1, main = {};
  if (n > 0) {
    const zone = feuille.getRange(2, 1, n, 5), formules = zone.getFormulas();
    zone.getValues().forEach((l, i) => { if (!formules[i][1] && typeof l[1] === "number") main[l[0]] = l[1]; });
    zone.clearContent();
    SpreadsheetApp.flush();
  }
  feuille.getRange(1, 1, 1, 5).setValues([["Code", "Cours", "Veille", "Devise", "Date"]]).setFontWeight("bold");
  if (codes.length) {
    feuille.getRange(2, 1, codes.length, 5).setValues(codes.map((c, i) => main[c] !== undefined ? [c, main[c], "", "", ""] : [c].concat(["price", "closeyest", "currency", "tradetime"].map((k) => "=GOOGLEFINANCE(A" + (i + 2) + ";\"" + k + "\")"))));
  }
  SpreadsheetApp.flush();
  return feuille;
}

function lire(feuille, n) {
  const fuseau = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), nombre = (v) => typeof v === "number" && v > 0 ? v : null;
  const jour = (v) => Object.prototype.toString.call(v) === "[object Date]" ? Utilities.formatDate(v, fuseau, "yyyy-MM-dd") : typeof v === "number" ? new Date(Math.round((v - 25569) * 86400000)).toISOString().slice(0, 10) : "";
  return feuille.getRange(2, 1, n, 5).getValues().map((l) => [String(l[0]), nombre(l[1]), nombre(l[2]), /^[A-Za-z]{3}$/.test(l[3]) ? l[3] : "", jour(l[4])]);
}

function envoyer(cours) {
  const r = UrlFetchApp.fetch(ADRESSE, { method: "post", contentType: "application/json", payload: JSON.stringify({ cle: CLE, cours: cours }), muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error("Votre site a répondu " + r.getResponseCode() + ". Recopiez le script depuis les réglages de l'application si le problème continue.");
  return JSON.parse(r.getContentText());
}
