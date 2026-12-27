"use strict";
/** Analyse des textes et préparation des mails à ouvrir dans Gmail. L'application n'envoie jamais rien elle-même. */
const Textes = (() => {
  const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'").replace(/œ/g, "oe");
  const urls = (s) => s.match(/https?:\/\/[^\s<>"]+/g) || [];
  /** Mots que les filtres et les lecteurs associent à la publicité. */
  const RISK = ["gratuit", "offre exceptionnelle", "offre speciale", "promotion", "promo", "remise", "sans engagement", "cliquez ici", "cliquer ici", "urgent", "derniere chance", "gagnez", "garanti", "100 %", "meilleur prix", "pas cher", "opportunite unique", "felicitations", "argent", "credit gratuit", "n'attendez plus", "profitez", "exclusif", "satisfait ou rembourse", "augmentez vos ventes", "boostez", "numero 1", "satisfaction garantie"];
  const split = (body, name) => { const i = name ? body.lastIndexOf("\n\n" + name) : -1; return i > 0 ? [body.slice(0, i), body.slice(i + 2)] : [body, ""]; };

  /** Points forts et points à revoir d'un mail. out : [[état, texte]], état ok, warn ou bad. */
  function check(p, name) {
    const [text, sign] = split(p.body || "", name), all = p.body || "", t = plain(text), s = p.subject || "", words = text.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length, out = [], links = urls(all), add = (k, x) => out.push([k, x]);
    words < 40 ? add("warn", `Texte court : ${words} mots`) : words > 220 ? add("warn", `Texte long : ${words} mots, visez moins de 200`) : add("ok", `${words} mots`);
    !s ? add("bad", "Objet absent") : s.length > 60 ? add("warn", `Objet long : ${s.length} caractères, coupé sur téléphone`) : add("ok", `Objet de ${s.length} caractères`);
    if (/!{2,}|\?{2,}|[A-ZÀ-Ý]{6,}.*[A-ZÀ-Ý]{6,}/.test(s) || /!/.test(s)) add("warn", "Objet trop appuyé (majuscules ou exclamation)");
    const risk = RISK.filter((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(plain(s) + " " + t)); if (risk.length) add(risk.length > 2 ? "bad" : "warn", "Mots à éviter : " + risk.join(", ")); else add("ok", "Aucun mot publicitaire");
    const ex = (text.match(/!/g) || []).length; if (ex > 1) add("warn", `${ex} points d'exclamation`);
    links.length > 4 ? add("warn", `${links.length} liens`) : add("ok", `${links.length} lien${links.length > 1 ? "s" : ""}`); if (links.some((u) => /\/\/(bit\.ly|tinyurl|t\.co|goo\.gl|cutt\.ly|ow\.ly)/i.test(u))) add("bad", "Lien raccourci, souvent bloqué");
    /«\s*stop\s*»|desinscri|ne plus recevoir/i.test(plain(all)) ? add("ok", "Moyen simple de refuser") : add("bad", "Aucun moyen de refuser les prochains mails"); if (name && !sign) add("warn", "Signature introuvable");
    /adresse sur|trouve votre|obtenu votre/.test(plain(all)) ? add("ok", "Origine de l'adresse indiquée") : add("warn", "Origine de l'adresse non indiquée");
    const n = (k) => out.filter((x) => x[0] === k).length; return { out, words, links: links.length, risk, level: n("bad") ? "bad" : n("warn") ? "warn" : "ok" };
  }
  /** Part commune entre deux textes, par suites de cinq mots. Des mails trop semblables passent pour un envoi en masse. */
  const shingles = (s) => { const w = plain(s).replace(/https?:\S+/g, " ").match(/[a-z0-9']+/g) || [], o = new Set(); for (let i = 0; i + 5 <= w.length; i++) o.add(w.slice(i, i + 5).join(" ")); return o; };
  function similar(list, name) {
    const S = list.map((p) => shingles(split(p.body, name)[0])), out = list.map((p) => ({ id: p.id, max: 0, with: 0 }));
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { let k = 0; const [a, b] = S[i].size < S[j].size ? [S[i], S[j]] : [S[j], S[i]]; a.forEach((x) => { if (b.has(x)) k++; }); const v = a.size ? k / a.size : 0; if (v > out[i].max) { out[i].max = v; out[i].with = list[j].id; } if (v > out[j].max) { out[j].max = v; out[j].with = list[i].id; } }
    return out;
  }

  // ------------------------------------------------------------ mails à ouvrir dans Gmail
  const compose = (acc, o) => "https://mail.google.com/mail/?" + new URLSearchParams({ ...(acc ? { authuser: acc } : {}), view: "cm", fs: "1", to: o.to || "", ...(o.bcc ? { bcc: o.bcc } : {}), su: o.subject || "", body: o.body || "" });
  const find = (acc, id) => `https://mail.google.com/mail/${acc ? "?authuser=" + encodeURIComponent(acc) : "u/0/"}#search/${encodeURIComponent("rfc822msgid:" + id)}`;
  /** Relance proposée : courte, dans le même fil, une seule fois. */
  const follow = (p, name) => { const sign = split(p.body || "", name)[1]; return `Bonjour,\n\nJe reviens vers vous au sujet du prototype de site que j'ai créé pour ${p.name}. Il est toujours en ligne :\n\n${p.mockup}\n\nJ'aimerais beaucoup avoir votre avis. Si le sujet n'est pas d'actualité, un simple mot suffit : je retirerai la maquette et ne vous écrirai plus.\n\n${sign || name || ""}`.trim(); };
  /** Réponses prêtes à relire. slots : créneaux écrits en toutes lettres. */
  const MODELS = { rdv: "Proposer un rendez-vous", question: "Répondre à une question", merci: "Remercier et arrêter", devis: "Relancer un devis" };
  const reply = (k, p, name, slots = []) => {
    const hi = `Bonjour${p.contact ? " " + p.contact : ""},\n\n`, end = `\n\nBien à vous,\n${name || ""}`.trimEnd(), when = slots.length ? `Voici quelques créneaux :\n\n${slots.map((s) => "• " + s).join("\n")}\n\nSi aucun ne vous convient, proposez le vôtre.` : "Quel moment vous conviendrait cette semaine ?";
    return hi + { rdv: `Merci pour votre retour, il me fait très plaisir.\n\nJe vous propose un échange de quinze minutes, par téléphone ou en visio, pour vous montrer la suite du site et répondre à vos questions. ${when}`, question: `Merci pour votre message.\n\n[Votre réponse ici]\n\nSi vous préférez en parler de vive voix, quinze minutes suffisent. ${when}`, merci: `Merci d'avoir pris le temps de me répondre. C'est bien noté : je retire la maquette et je ne vous écrirai plus.\n\nJe vous souhaite une très bonne continuation.`, devis: `Je reviens vers vous au sujet du devis envoyé pour le site de ${p.name}.\n\nAvez-vous des questions, ou un point à ajuster ? Je peux vous appeler quelques minutes. ${when}` }[k] + end;
  };
  /** Rendez vous pour l'agenda du téléphone ou de l'ordinateur (fichier .ics), heure du site. */
  const icsText = (v) => String(v || "").replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
  const fold = (l) => { let o = "", n = 0; for (const c of l) { const b = new TextEncoder().encode(c).length; if (n + b > 73) { o += "\r\n "; n = 1; } o += c; n += b; } return o; };
  const plusMin = (d, m) => { const t = new Date(d.slice(0, 16).replace(" ", "T")), z = (x) => String(x).padStart(2, "0"); t.setMinutes(t.getMinutes() + m); return `${t.getFullYear()}${z(t.getMonth() + 1)}${z(t.getDate())}T${z(t.getHours())}${z(t.getMinutes())}00`; };
  const brief = (p) => [p.contact && `Contact : ${p.contact}`, p.phone && `Téléphone : ${p.phone}`, p.email && `Mail : ${p.email}`, p.mockup && `Maquette : ${p.mockup}`, p.site && `Site actuel : ${p.site}`, p.defects && `Constats : ${p.defects}`].filter(Boolean).join("\n");
  const ics = (p, now) => ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Aurea Media//Prospection//FR", "BEGIN:VEVENT", `UID:prospect-${p.id}@aurea-prospection`, `DTSTAMP:${plusMin(now, 0)}Z`, `DTSTART:${plusMin(p.rdv_at, 0)}`, `DTEND:${plusMin(p.rdv_at, 30)}`, `SUMMARY:${icsText("Échange avec " + p.name)}`, `DESCRIPTION:${icsText(brief(p))}`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Rappel", "TRIGGER:-PT30M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
  const gcal = (p) => "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: "Échange avec " + p.name, dates: `${plusMin(p.rdv_at, 0)}/${plusMin(p.rdv_at, 30)}`, details: brief(p), ctz: "Europe/Paris" });
  /** Version mise en forme, avec l'aperçu cliquable, pour la coller dans Gmail. */
  const rich = (p, esc) => { const u = p.mockup, para = (p.body || "").split("\n\n"); return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#222222;max-width:600px">${para.map((x) => u && x.trim() === u ? `<p style="margin:0 0 8px"><a href="${esc(u)}"><img src="${esc(u.replace(/\/?$/, "/"))}apercu.jpg" width="560" alt="Aperçu du prototype de votre site" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:8px"></a></p><p style="margin:0 0 20px"><a href="${esc(u)}" style="color:#1a56b0">Voir le prototype en ligne</a></p>` : `<p style="margin:0 0 16px">${esc(x).replace(/\n/g, "<br>").replace(/https?:\/\/[^\s<]+/g, (l) => `<a href="${l}">${l}</a>`)}</p>`).join("")}</div>`; };
  /** Bout de code du compteur de visites, à placer à la fin de chaque maquette. */
  const snippet = (url) => `<script>\n(function(){try{var q=location.search,L=localStorage;if(/[?&]moi=1/.test(q))L.setItem('aurea-moi','1');if(L.getItem('aurea-moi'))return}catch(e){}\nvar t=Date.now(),g=0,p=0,n=0;function m(e){if(e.type=='pointermove'&&!e.movementX&&!e.movementY)return;g=1;var h=document.documentElement;p=Math.max(p,Math.min(100,Math.round(100*(scrollY+innerHeight)/h.scrollHeight)))}\n['scroll','pointerdown','pointermove','keydown'].forEach(function(e){addEventListener(e,m,{passive:true})});\nfunction z(){var s=Math.round((Date.now()-t)/1000);if(n||!g||s<5)return;n=1;navigator.sendBeacon('${url}',JSON.stringify({m:location.pathname.split('/')[1],s:s,p:p,e:innerWidth<760?'m':'o'}))}\naddEventListener('pagehide',z);document.addEventListener('visibilitychange',function(){if(document.hidden)z()})})();\n</script>`;
  return { plain, check, similar, split, compose, find, follow, MODELS, reply, ics, gcal, brief, rich, snippet, RISK };
})();
if (typeof module !== "undefined") module.exports = Textes;
