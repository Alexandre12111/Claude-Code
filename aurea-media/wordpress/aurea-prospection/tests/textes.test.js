/* node tests/textes.test.js (données fictives) */
const assert = require("assert"), T = require("../assets/textes.js");
const p = { id: 1, code: "01", name: "Atelier Fictif", contact: "", email: "contact@fictif.fr", phone: "04 00 00 00 00", site: "https://fictif.fr", mockup: "https://maquettes-exemple.fr/1/", subject: "Un prototype", body: "Bonjour", rdv_at: "2027-03-12 14:00:00", sent_at: "2027-03-01 09:00:00", note: "" };
for (const k of Object.keys(T.MODELS)) { const t = T.reply(k, p, "Camille Test", k === "merci" ? [] : ["mardi 16 mars à 10 h 00"]); assert(t.startsWith("Bonjour") && t.includes("Camille Test") && !/undefined|null/.test(t), k); }
assert(!T.reply("merci", p, "Camille Test", []).includes("créneau"), "aucune relance après un refus");
const i = T.ics(p, "2027-03-10 12:00:00"); assert(/BEGIN:VCALENDAR\r\n/.test(i) && i.includes("20270312T140000") && i.split("\r\n").every((l) => Buffer.byteLength(l) <= 75), "calendrier lisible par iPhone et Google");
assert(new URL(T.gcal(p)).hostname === "calendar.google.com");
const u = new URL(T.compose("moi@exemple.fr", { to: p.email, subject: "Été & co", body: "" })); assert(u.hostname === "mail.google.com" && u.searchParams.get("to") === p.email && u.searchParams.get("su") === "Été & co", "Gmail prérempli");
assert(T.check({ subject: "GRATUIT !!!", body: "Cliquez ici" }, "Camille Test").level !== "ok", "texte risqué signalé");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); assert(!T.rich({ ...p, body: "<script>x</script>" }, esc).includes("<script>"), "copie enrichie sans code");
console.log("textes : tous les tests passent");
