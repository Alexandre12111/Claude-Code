/* Démarches accompagnées de A à Z : une étape à la fois, les valeurs prêtes à copier, le bon site au bon moment.
   Rien n'est envoyé ni payé par l'application : chaque envoi reste fait par l'utilisateur sur le site officiel. */
const Demarches = (() => {
  const IMPOTS = "https://cfspro.impots.gouv.fr/", GUICHET = "https://procedures.inpi.fr";
  const LINKS = [
    ["Impôts", "Espace professionnel impots.gouv", "TVA, CFE, impôt sur les sociétés, attestations", IMPOTS],
    ["Impôts", "Aide aux professionnels", "Questions fréquentes et formulaires", "https://www.impots.gouv.fr/professionnel"],
    ["Douane", "Déclaration européenne de services", "Clients professionnels de l'Union européenne", "https://www.douane.gouv.fr/services-en-ligne/declaration-europeenne-de-services-des"],
    ["Douane", "Calendrier officiel des DES", "Date limite de chaque mois", "https://www.douane.gouv.fr/fiche/calendrier-des-declarations-relatives-letat-recapitulatif-tva-et-aux-des"],
    ["Europe", "Vérifier un numéro de TVA (VIES)", "Avant de facturer sans TVA", "https://ec.europa.eu/taxation_customs/vies/"],
    ["Société", "Guichet des formalités (INPI)", "Dépôt des comptes, siège, statuts", GUICHET],
    ["Société", "MonIdenum", "Kbis numérique gratuit pour le dirigeant", "https://monidenum.fr"],
    ["Société", "Annuaire des entreprises", "Justificatif d'immatriculation gratuit", "https://annuaire-entreprises.data.gouv.fr"],
    ["Société", "Infogreffe", "Greffe du tribunal de commerce", "https://www.infogreffe.fr"],
    ["Aide", "Service Public Entreprendre", "Fiches officielles, tenues à jour", "https://entreprendre.service-public.gouv.fr"],
  ];
  const LIB = {
    regularite: ["file", "Obtenir une attestation de régularité fiscale", "Demandée par un client, une banque ou pour un appel d'offres", "attestation fiscale impots client banque appel offres"],
    kbis: ["book", "Obtenir un Kbis ou un justificatif d'immatriculation", "Gratuit, en quelques minutes", "kbis extrait rne immatriculation gratuit monidenum"],
    siege: ["home", "Changer l'adresse du siège", "Décision, statuts, annonce légale puis guichet des formalités", "demenagement adresse siege statuts annonce legale"],
    beneficiaire: ["user", "Mettre à jour le bénéficiaire effectif", "Si votre identité ou votre adresse personnelle change", "beneficiaire effectif adresse personnelle demenagement"],
    controle: ["archive", "Répondre à une demande des impôts", "Le FEC et le dossier complet, prêts à remettre", "controle fiscal fec verification demande impots"],
  };
  const low = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const num = (c) => String(Math.round(c / 100));
  const mois = (m) => monthName(m, { month: "long", year: "numeric" }).toLowerCase();
  let D = null, V = null, STEP = null, FILE_ID = 0;

  // ------------------------------------------------------------ briques
  const site = (url, label) => `<a class="btn primary go-site" target="_blank" rel="noopener" href="${esc(url)}">${ic("external")}${label}</a>`;
  const copy = (label, value, note = "") => value === "" || value === null || value === undefined ? "" : `<button type="button" class="copy" data-v="${esc(value)}" onclick="Demarches.copy(this)"><span class="t"><small>${esc(label)}</small><b>${esc(value)}</b>${note ? `<small>${esc(note)}</small>` : ""}</span><span class="copy-i">${ic("copy")}<i>Copier</i></span></button>`;
  const copies = (l) => { const h = l.filter(Boolean).join(""); return h ? `<div class="copies">${h}</div>` : ""; };
  const tip = (t, kind = "info") => `<div class="alert ${kind}">${ic(kind === "warn" ? "alert" : "info")}<span>${t}</span></div>`;
  const when = (it) => it.days < 0 ? `En retard de ${-it.days} j` : it.days === 0 ? "Aujourd'hui" : it.days === 1 ? "Demain" : `Dans ${it.days} j`;
  const identity = (s, keys) => copies([["siren", "SIREN"], ["siret", "SIRET"], ["vat_number", "Numéro de TVA"], ["name", "Dénomination"], ["legal_form", "Forme"], ["address", "Siège"], ["naf", "Code NAF"]].filter(([k]) => !keys || keys.includes(k)).map(([k, l]) => copy(l, k === "siren" || k === "siret" ? String(s[k] || "").replace(/\s/g, "") : s[k])));
  const missing = (s) => ["siren", "siret", "vat_number", "address"].some((k) => !s[k]) ? `<p class="hint">Il manque des informations sur votre société. <a href="#/parametres">Les compléter dans Paramètres</a></p>` : "";
  async function copyValue(btn) {
    const v = btn.dataset.v; let ok = true;
    try { await navigator.clipboard.writeText(v); } catch (e) {
      const t = document.createElement("textarea"); t.value = v; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select(); ok = document.execCommand("copy"); t.remove(); btn.focus({ preventScroll: true });
    }
    if (!ok) return toast("La copie a échoué : sélectionnez la valeur à la main.", true);
    btn.classList.add("ok"); const i = btn.querySelector(".copy-i"); i.innerHTML = `${ic("check")}<i>Copié</i>`; toast(`Copié : ${v}`);
  }

  // ------------------------------------------------------------ la page
  const line = (it, first) => { const [n, m] = new Date(it.due + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" }).split(" ");
    return `<a class="dem ${first ? "dem-first" : ""}" href="${esc(it.cible)}"><span class="av day ${it.state}" aria-hidden="true"><b>${n}</b>${m}</span><span class="t">${esc(it.title)}<small>${when(it)}${it.etape ? ", déjà commencée" : ""}</small></span><span class="btn sm ${first ? "primary" : ""}">${it.etape ? "Reprendre" : it.guide ? "Commencer" : "Ouvrir"}</span></a>`; };
  async function page() {
    const r = await api("/api/demarches"), n = r.maintenant.length, late = r.maintenant.filter((x) => x.days < 0).length;
    count(n); setActions(`<a class="btn" href="#/echeances">${ic("calendar")}<span>Calendrier</span></a>`);
    $("#view").innerHTML = `
      <section class="hero-panel dem-hero"><div class="hero-label">À faire maintenant</div><div class="path-count">${n || "Rien"}<small>${n ? `démarche${n > 1 ? "s" : ""}${late ? `, dont ${late} en retard` : ""}` : "pour le moment"}</small></div>
        <p class="path-lead">${n ? "Suivez les étapes une par une : les montants sont prêts à copier et chaque lien ouvre le bon site." : "Tout est à jour. Vous recevrez un rappel avant la prochaine échéance."}</p></section>
      ${n ? `<div class="panel dem-list">${r.maintenant.slice(0, n > 7 ? 5 : 7).map((x, i) => line(x, !i)).join("")}${n > 7 ? `<details class="dem-more"><summary>Voir les ${n - 5} autres</summary>${r.maintenant.slice(5).map((x) => line(x)).join("")}</details>` : ""}</div>` : ""}
      ${late > 1 ? `<p class="small muted dem-late">Déjà fait ailleurs ? <button type="button" class="link" onclick="Demarches.already(${ref(r.maintenant.filter((x) => x.days < 0).map((x) => x.key))})">Cocher les ${late} démarches en retard</button></p>` : ""}
      ${r.ensuite.length ? `<h2>Ensuite</h2><div class="panel dem-list soft">${r.ensuite.map((x) => `<a class="dem" href="${esc(x.cible)}"><span class="t">${esc(x.title)}<small>${x.ouvre > today() ? `Possible à partir du ${d(x.ouvre)}, ` : ""}à faire avant le ${d(x.due)}</small></span><svg class="icon go" aria-hidden="true"><use href="#i-chevron"/></svg></a>`).join("")}</div>` : ""}
      <h2>Quand vous en avez besoin</h2><input type="search" id="dem-q" placeholder="Que voulez vous faire ? Kbis, adresse, attestation" aria-label="Chercher une démarche ou un site officiel" value="">
      <div class="panel dem-list soft" id="dem-lib">${Object.entries(LIB).map(([k, [icon, t, s, w]]) => `<a class="dem" data-s="${esc(low(`${t} ${s} ${w}`))}" href="#/demarches?faire=${k}">${UI.av(ic(icon), "--gold")}<span class="t">${esc(t)}<small>${r.demande[k].etape ? "Déjà commencée" : r.demande[k].fait_le ? `Faite le ${d(r.demande[k].fait_le)}` : esc(s)}</small></span><svg class="icon go" aria-hidden="true"><use href="#i-chevron"/></svg></a>`).join("")}
        ${LINKS.map(([g, t, s, u]) => `<a class="dem" hidden data-link data-s="${esc(low(`${g} ${t} ${s}`))}" target="_blank" rel="noopener" href="${u}">${UI.av(ic("external"), "--gold")}<span class="t">${esc(t)}<small>${esc(s)}</small></span></a>`).join("")}<p class="muted small dem-none" hidden>Aucun résultat. Essayez un autre mot.</p></div>
      <h2>Mes identifiants</h2><p class="small muted" style="margin-top:0">Touchez une valeur pour la copier.</p>${identity(r.societe)}${missing(r.societe)}
      <h2>Mes sites officiels</h2><div class="site-grid">${LINKS.map(([g, t, s, u]) => `<a class="panel site" target="_blank" rel="noopener" href="${u}"><small>${esc(g)}</small><b>${esc(t)}</b><span>${esc(s)}</span></a>`).join("")}</div>
      ${r.faites.length ? `<details style="margin-top:26px"><summary><b>Terminées</b> (${r.faites.length} dernières)</summary><div class="panel dem-list soft">${r.faites.map((x) => `<div class="dem"><span class="t">${esc(x.title)}<small>${x.fait_le ? `Faite le ${d(x.fait_le)}` : "Déposée"}</small></span>${x.document_id ? `<a class="btn sm" target="_blank" href="/api/documents/${x.document_id}/file">${ic("file")}Accusé</a>` : ""}</div>`).join("")}</div></details>` : ""}`;
    const q = $("#dem-q"); q.oninput = () => { const w = low(q.value.trim()).split(/\s+/).filter(Boolean); let k = 0; $$("#dem-lib .dem").forEach((a) => { a.hidden = w.length ? !w.every((x) => a.dataset.s.includes(x)) : "link" in a.dataset; if (!a.hidden) k++; }); $(".dem-none").hidden = !!k; };
  }
  async function already(keys, back) {
    if (!confirm(keys.length > 1 ? `Marquer ces ${keys.length} démarches comme déjà faites ? À utiliser seulement si elles l'ont vraiment été.` : "Marquer cette démarche comme déjà faite ? À utiliser seulement si elle l'a vraiment été.")) return;
    const set = (done) => post("/api/calendar/done", { keys, done }); await run(() => set(true));
    Socle.undoable(keys.length > 1 ? `${keys.length} démarches cochées` : "Démarche cochée", () => set(false).then(refreshView)); if (back) location.hash = "#/demarches"; else refreshView();
  }
  const count = (n) => { const c = $("#c-demarches"); if (c) c.textContent = n || ""; };

  // ------------------------------------------------------------ étapes de chaque démarche
  const amounts = () => { const L = Object.values(V.data.lignes), auto = ["16", "17", "23", "25", "TD", "27", "28", "32"], one = (l) => {
      const b = Math.round((l.base_cents || 0) / 100), t = Math.round((l.taxe_cents || 0) / 100);
      return [b ? copy(`Ligne ${l.code}${t ? ", base" : ""}`, String(b), CA3_TICK[l.code] || l.libelle) : "", t ? copy(`Ligne ${l.code}${b ? ", taxe" : ""}`, String(t), b ? "" : CA3_TICK[l.code] || l.libelle) : ""]; };
    return { put: ca3Sort(L.filter((l) => !auto.includes(l.code))).flatMap(one).filter(Boolean), check: ca3Sort(L.filter((l) => ["16", "23", "25", "27", "28", "32"].includes(l.code))).map((l) => [`Ligne ${l.code}, ${l.libelle.split(/ \(| :/)[0].toLowerCase().replace(/\btva\b/g, "TVA")}`, `<b>${num(l.taxe_cents || 0)} €</b>`]) }; };
  const proof = (what, why = "") => ({ id: "preuve", t: "Garder la preuve", end: true, h: `<p>${what}</p>${why}
      <form id="dem-end"><div class="field"><label for="dem-date">Fait le</label><input type="date" id="dem-date" name="date" value="${today()}" max="${today()}" required></div>
      <div class="field"><label for="dem-file">Accusé de réception ou document (facultatif)</label><input type="file" id="dem-file" accept=".pdf,image/*"><p class="hint">${D.document_id ? "Un document est déjà enregistré. En choisir un autre le remplace ici." : "Une capture d'écran convient aussi. Le document est rangé avec vos pièces."}</p></div></form>` });
  const STEPS = {
    tva() {
      const o = V.remboursement, L = V.data.lignes, pay = V.data.a_payer_cents, st = V.return.status, bad = V.issues.filter((i) => i.niveau === "bloquant").length, nil = !Object.values(L).some((l) => Math.round((l.base_cents || l.taxe_cents || 0) / 100)), a = amounts(), ask = o.demande_cents > 0;
      const zip = `<a class="btn" href="/api/vat/export?start=${D.start}&end=${D.end}">${ic("download")}Télécharger le dossier du mois</a>`;
      return [
        { id: "controle", t: "Vérifier le mois", h: `<p>${st !== "preparee" ? "Cette déclaration est déjà validée dans l'application : ses montants ne bougent plus." : bad ? `Il reste <b>${bad} point${bad > 1 ? "s" : ""} à corriger</b> avant de déclarer. Revenez ici ensuite, votre avancement est gardé.` : "Vos opérations du mois sont rangées. Voici le résultat calculé."}</p>
          ${facts([["TVA de vos ventes", eur(V.data.tva_brute_cents)], ["TVA récupérable, crédit précédent compris", eur(V.data.tva_deductible_cents)], [V.data.credit_cents ? "Crédit de TVA" : "À payer", `<b>${eur(V.data.credit_cents || pay)}</b>`]])}${V.issues.length && st === "preparee" ? issuesHtml([...V.issues].sort((x, y) => (y.niveau === "bloquant") - (x.niveau === "bloquant")).slice(0, 6)) + (V.issues.length > 6 ? `<p class="small muted">Et ${V.issues.length - 6} autre${V.issues.length > 7 ? "s" : ""}, à voir dans la <a href="#/tva?year=${D.start.slice(0, 4)}&start=${D.start}">page TVA</a>.</p>` : "") : ""}${lateVat(V.data)}`, next: bad && st === "preparee" ? "Continuer malgré tout" : "" },
        { id: "valider", t: "Valider dans l'application", h: st !== "preparee" ? tip("Déjà validée. Passez à l'étape suivante.") : `<p>La validation fige les écritures du mois et reporte votre crédit sur le mois suivant. Rien n'est envoyé aux impôts.</p>
          ${o.possible ? `<label class="check dem-ask"><input type="checkbox" ${ask ? "checked" : ""} onchange="Demarches.refund(this)"><span><b>Demander le remboursement de ${eur(o.maximum_cents)}</b><small>${o.annuel ? "Possible une fois par an sur la déclaration de décembre, à partir de 150 € de crédit." : "Possible ce mois ci, car votre crédit atteint 760 €."} Sinon, le crédit est reporté sur le mois suivant.</small></span></label>` : ""}`, next: st === "preparee" ? "Valider la déclaration" : "", act: st === "preparee" ? validate : null },
        { id: "ouvrir", t: "Ouvrir la déclaration", h: `<p>Connectez vous à votre espace professionnel, puis suivez ce chemin.</p>${howto(["Dans « Mes services », choisissez <b>Déclarer</b>, puis <b>TVA</b>.", `Choisissez la période <b>${esc(mois(D.end.slice(0, 7)))}</b>, formulaire 3310 CA3.`, "Gardez cette page ouverte à côté pour recopier les montants."])}${copies([copy("SIREN, si le site le demande", String(D.societe.siren || "").replace(/\s/g, ""))])}${site(IMPOTS, "Ouvrir impots.gouv")}` },
        { id: "saisir", t: nil ? "Déclarer « néant »" : "Cocher et recopier", h: nil ? vatTicks(L) : `<h3>Cases à cocher</h3>${vatTicks(L)}<h3>Montants à recopier</h3><p class="small muted">Touchez un montant pour le copier. Il est en euros, sans centimes, comme demandé.</p>${copies(a.put)}<h3>À comparer avec les totaux du site</h3>${facts(a.check)}${tip("Un écart de 1 € vient des arrondis et n'est pas grave. Au delà, vérifiez que chaque ligne a bien été recopiée.")}` },
        ask ? { id: "rembourser", t: "Joindre la demande de remboursement", h: `<p>La ligne 26 seule ne suffit pas : la demande se fait avec le <b>formulaire 3519</b>, au même endroit.</p>${howto(["Dans <b>Déclarer</b>, puis <b>TVA</b>, cherchez en bas de l'écran la demande de remboursement de crédit de TVA.", "Recopiez le montant demandé et indiquez le compte bancaire de la société.", "Joignez les factures d'achat du crédit. Elles sont dans le dossier du mois."])}${copies([copy("Montant demandé", num(o.demande_cents))])}<div class="toolbar">${site(IMPOTS, "Ouvrir impots.gouv")}${zip}</div><p class="hint">Si le crédit vient de plusieurs mois, téléchargez aussi le dossier des mois concernés dans la page TVA. À la réception de l'argent, classez l'opération en « TVA ».</p>` } : null,
        { id: "payer", t: pay ? `Envoyer et payer ${eur(Math.round(pay / 100) * 100)}` : "Envoyer la déclaration", h: pay ? `<p>Envoyez la déclaration, puis réglez dans la foulée : le site le propose après l'envoi, ou par <b>Payer</b>, puis <b>TVA</b>.</p>${copies([copy("Montant à payer", num(pay))])}${tip("La date limite exacte, entre le 15 et le 24, est affichée dans votre espace professionnel. Le paiement est prélevé ensuite sur votre compte : classez le en « TVA » à son arrivée.")}` : `<p>Relisez puis envoyez. <b>Vous n'avez rien à payer ce mois ci.</b></p>${tip("Même sans TVA à payer, la déclaration est obligatoire.")}` },
        proof("Enregistrez l'accusé affiché après l'envoi. L'échéance est cochée et la déclaration marquée comme déposée."),
      ];
    },
    "tva-acompte": () => [
      { id: "ouvrir", t: "Ouvrir l'acompte", h: `<p>Au régime simplifié, l'acompte se règle en ligne. Son montant est déjà calculé par les impôts.</p>${howto(["Dans <b>Déclarer</b>, puis <b>TVA</b>, ouvrez l'acompte proposé.", "Vérifiez le montant, envoyez, puis réglez."])}${site(IMPOTS, "Ouvrir impots.gouv")}` },
      proof("Enregistrez la date et l'avis de paiement."),
    ],
    des() {
      const M = D.des, bad = M.lines.filter((l) => !l.vat_number).length;
      return [
        { id: "controle", t: "Vérifier vos clients européens", h: `<p>${M.lines.length} client${M.lines.length > 1 ? "s" : ""} à déclarer pour ${esc(mois(M.month))}, soit <b>${M.total_euros} €</b> hors taxes.</p>${facts(M.lines.map((l) => [l.client, l.vat_number ? `<span class="mono">${esc(l.vat_number)}</span> <button type="button" class="sm" onclick="Demarches.vies(this, ${ref(l.vat_number)})">Vérifier</button>` : `<span class="neg">Numéro de TVA manquant</span>`]))}${M.issues.length ? tip(`${M.issues.map(esc).join("<br>")}<br><a href="#/echeances?des=${esc(M.month)}">Compléter la fiche du client</a>`, "warn") : ""}`, next: bad ? "Continuer malgré tout" : "" },
        { id: "ouvrir", t: "Ouvrir le service des douanes", h: `<p>La déclaration se fait sur le site de la douane, pas sur celui des impôts.</p>${howto(["Connectez vous avec votre compte douane.gouv.fr. La première fois, créez le et demandez l'accès au service <b>DES</b>.", `Créez une déclaration pour <b>${esc(mois(M.month))}</b>.`])}${D.trop_tot ? tip(`Cette déclaration ouvre le ${d(D.ouvre)}.`, "warn") : ""}${tip("À partir du 19 janvier 2027, la connexion demande un code reçu par e-mail : vérifiez l'adresse de votre compte dans « Mes données personnelles ».")}${copies([copy("Votre numéro de TVA", D.societe.vat_number)])}${site(LINKS[2][3], "Ouvrir le service DES")}` },
        { id: "saisir", t: "Recopier une ligne par client", h: `<p>Pour chaque client, copiez le numéro de TVA puis le montant en euros, sans centimes.</p>${M.lines.map((l) => `<h3>${esc(l.client)}</h3>${copies([copy("Numéro de TVA du client", l.vat_number), copy("Montant hors taxes", String(l.montant_euros), `Facture${l.invoices.length > 1 ? "s" : ""} ${l.invoices.join(", ")}`)])}`).join("")}<p class="hint">Vous pouvez aussi garder le <a href="/api/des/${esc(M.month)}/csv">récapitulatif en CSV</a>.</p>` },
        proof("Validez la déclaration sur le site, puis enregistrez l'accusé. Rien n'est à payer : la DES est une simple information."),
      ];
    },
    "cfe-decl": () => [
      { id: "ouvrir", t: "Déposer la déclaration initiale", h: `<p>Le formulaire <b>1447 C</b> se dépose une seule fois, l'année de la création. Aucune CFE n'est due cette année là.</p>${howto(["Ouvrez votre espace professionnel. S'il n'existe pas encore, créez le avec votre SIREN.", "Cherchez la déclaration 1447 C dans les formulaires, ou envoyez la au service des impôts par la messagerie de l'espace professionnel."])}${identity(D.societe, ["siren", "siret", "address", "naf"])}${site(IMPOTS, "Ouvrir impots.gouv")}` },
      proof("Gardez une copie du formulaire envoyé."),
    ],
    cfe: () => [
      { id: "ouvrir", t: "Ouvrir votre avis de CFE", h: `<p>L'avis n'est jamais envoyé par courrier : il se trouve dans votre espace professionnel.</p>${howto(["Dans la rubrique <b>Consulter</b>, choisissez <b>Avis CFE</b>.", `Ouvrez l'avis ${esc(D.due.slice(0, 4))} et relevez le montant.`])}${site(IMPOTS, "Ouvrir impots.gouv")}` },
      { id: "payer", t: "Payer la CFE", h: `<p>Utilisez le bouton <b>Payer</b> affiché sur l'avis. Le compte bancaire de la société doit être enregistré dans l'espace professionnel.</p>${tip(`Date limite habituelle : le ${d(D.due)}. À l'arrivée du prélèvement, classez l'opération en « CFE ».`)}<p class="hint">Pour ne plus y penser, le prélèvement à l'échéance ou mensuel se choisit au même endroit.</p>` },
      proof("Enregistrez l'avis et la date du paiement."),
    ],
    "is-acompte": () => [
      { id: "ouvrir", t: "Déposer le relevé d'acompte", h: `<p>L'acompte se calcule sur l'impôt de l'exercice précédent : un quart à chaque échéance.</p>${howto(["Dans <b>Déclarer</b>, choisissez <b>Impôt sur les sociétés</b>, puis le relevé d'acompte <b>2571</b>.", "Recopiez le montant et envoyez."])}${copies([copy("Montant de l'acompte", num(D.montant_cents))])}${site(IMPOTS, "Ouvrir impots.gouv")}<p class="hint">Si le site affiche un autre montant à payer, gardez celui du site.</p>` },
      { id: "payer", t: "Payer l'acompte", h: `<p>Dans <b>Payer</b>, choisissez <b>Impôt sur les sociétés</b>, puis validez le règlement.</p>${copies([copy("Montant à payer", num(D.montant_cents))])}` },
      proof("Enregistrez l'accusé du paiement. À son arrivée sur le compte, classez l'opération en impôt sur les sociétés."),
    ],
    regularite: () => [
      { id: "ouvrir", t: "Demander l'attestation", h: `<p>Elle prouve que vos déclarations et vos paiements sont à jour. Elle est gratuite.</p>${howto(["Dans votre espace professionnel, ouvrez <b>Consulter</b>, puis le <b>compte fiscal</b>.", "Choisissez <b>Attestation fiscale</b>, puis <b>Attestation de régularité fiscale</b>.", "Téléchargez le PDF."])}${copies([copy("SIREN", String(D.societe.siren || "").replace(/\s/g, ""))])}${site(IMPOTS, "Ouvrir impots.gouv")}<p class="hint">Si le site la refuse, une déclaration ou un paiement manque : la liste « À faire maintenant » vous dit lequel. Les noms des menus peuvent varier.</p>` },
      proof("Rangez l'attestation ici pour la retrouver."),
    ],
    kbis: () => [
      { id: "ouvrir", t: "Choisir le bon document", h: `<p><b>Pour la plupart des demandes</b>, le justificatif d'immatriculation suffit : il est gratuit et sans compte.</p>${copies([copy("SIREN à chercher", String(D.societe.siren || "").replace(/\s/g, ""))])}${site("https://annuaire-entreprises.data.gouv.fr", "Justificatif d'immatriculation")}<h3>Si on vous demande un vrai Kbis</h3><p>Le dirigeant l'obtient gratuitement en version numérique avec MonIdenum.</p><a class="btn" target="_blank" rel="noopener" href="https://monidenum.fr">${ic("external")}Ouvrir MonIdenum</a><p class="hint">Un Kbis de moins de trois mois est en général demandé.</p>` },
      proof("Rangez le document ici pour le retrouver."),
    ],
    siege: () => [
      { id: "decision", t: "Décider et modifier les statuts", h: `<p>Relisez vos statuts : ils disent qui peut transférer le siège. Dans une SASU, c'est en général l'associé unique ou le président.</p>${howto(["Rédigez la décision avec l'ancienne adresse, la nouvelle et la date d'effet.", "Mettez à jour l'article « Siège social » des statuts, datez les et signez les."])}<p class="hint">Ancienne adresse connue ici :</p>${copies([copy("Siège actuel", D.societe.address)])}` },
      { id: "annonce", t: "Publier l'annonce légale", h: `<p>À faire dans le <b>mois</b> qui suit la décision, dans un support habilité du département. Gardez l'attestation de parution : elle est demandée ensuite.</p>${identity(D.societe, ["name", "legal_form", "siren", "address"])}${copies([D.societe.capital_cents ? copy("Capital", num(D.societe.capital_cents)) : ""])}` },
      { id: "guichet", t: "Déclarer sur le guichet des formalités", h: `<p>Dans le même délai d'un mois, déposez une <b>modification d'entreprise</b>.</p>${howto(["Joignez les statuts à jour, datés et signés.", "Joignez l'attestation de parution.", "À la question sur les bénéficiaires effectifs, déclarez votre nouvelle adresse personnelle si vous déménagez aussi. Sinon, cochez « La situation n'a pas changé »."])}${copies([copy("SIREN", String(D.societe.siren || "").replace(/\s/g, ""))])}${site(GUICHET, "Ouvrir le guichet")}<p class="hint"><a target="_blank" rel="noopener" href="https://entreprendre.service-public.gouv.fr/vosdroits/F36267/0_0?idFicheParent=F31479">Fiche officielle du transfert de siège</a></p>` },
      { id: "suivre", t: "Prévenir tout le monde", h: `<p>Une fois la modification acceptée, mettez à jour l'adresse partout.</p>${howto([`Dans <a href="#/parametres">les Paramètres de l'application</a>.`, "Chez Qonto, sur vos factures et dans les mentions légales de votre site.", "Auprès de vos clients, de vos fournisseurs et de votre assurance."])}` },
      proof("Rangez les statuts à jour ou l'attestation de parution."),
    ],
    beneficiaire: () => [
      { id: "guichet", t: "Déclarer le changement", h: `<p>À faire dans les <b>30 jours</b> si votre identité, votre adresse personnelle ou votre part du capital change.</p>${howto(["Ouvrez le guichet des formalités, puis <b>modification d'entreprise</b>.", "Allez à la partie <b>bénéficiaires effectifs</b> et corrigez votre fiche.", "Signez, puis réglez les frais affichés s'il y en a."])}${copies([copy("SIREN", String(D.societe.siren || "").replace(/\s/g, ""))])}${site(GUICHET, "Ouvrir le guichet")}` },
      proof("Rangez le récépissé du guichet."),
    ],
    controle: () => [
      { id: "preparer", t: "Préparer les documents", h: `<p>Lisez bien le courrier : il indique les années et la date de réponse. Voici ce qui est prêt pour chaque exercice.</p>${D.exercices.map((f) => `<h3>Exercice ${esc(f.end_date.slice(0, 4))}</h3><div class="toolbar"><a class="btn" href="/api/closing/${f.id}/fec">${ic("download")}FEC</a><a class="btn" href="/api/closing/${f.id}/export">${ic("download")}Dossier complet</a></div>`).join("")}${tip("Le FEC est le fichier des écritures demandé en cas de contrôle. Le dossier contient aussi les états, la TVA et les justificatifs.")}` },
      { id: "ouvrir", t: "Répondre", h: `<p>Pour une simple demande, répondez par la <b>messagerie</b> de votre espace professionnel : la réponse est datée et conservée. Pour un contrôle, suivez le mode de remise indiqué dans le courrier.</p>${site(IMPOTS, "Ouvrir impots.gouv")}${tip("Ne laissez pas passer le délai. Pour un contrôle ou un montant important, faites vous assister par un professionnel.", "warn")}` },
      proof("Rangez votre réponse ou l'accusé de réception."),
    ],
  };

  // ------------------------------------------------------------ mode guidé
  const list = () => STEPS[D.type]().filter(Boolean);
  async function guide(key) {
    D = await api(`/api/demarche?key=${encodeURIComponent(key)}`); V = null; FILE_ID = 0;
    if (D.type === "tva" && !D.trop_tot) V = await post("/api/vat/prepare", { start: D.start, end: D.end });
    const title = LIB[key] ? LIB[key][1] : D.title; $("#page-title").textContent = "Démarches"; setActions(`<a class="btn" href="#/demarches">${ic("route")}<span>Toutes les démarches</span></a>`);
    if (D.type === "tva" && D.trop_tot) { $("#view").innerHTML = `<div class="dem-guide"><h2 class="dem-title">${esc(title)}</h2>${tip(`Le mois n'est pas terminé : cette déclaration se prépare à partir du ${d(D.ouvre)}. Vous recevrez un rappel.`)}<a class="btn" href="#/demarches">Retour aux démarches</a></div>`; return; }
    if (D.done) { $("#view").innerHTML = `<div class="dem-guide"><h2 class="dem-title">${esc(title)}</h2><div class="alert ok">${ic("check")}<span>Terminée${D.fait_le ? ` le ${d(D.fait_le)}` : ""}.</span></div><div class="toolbar">${D.document_id ? `<a class="btn" target="_blank" href="/api/documents/${D.document_id}/file">${ic("file")}Voir l'accusé</a>` : ""}<a class="btn primary" href="#/demarches">Retour aux démarches</a></div></div>`; return; }
    const l = list(); STEP = l.some((s) => s.id === D.etape) ? D.etape : l[0].id;
    $("#view").innerHTML = `<div class="dem-guide"><h2 class="dem-title">${esc(title)}</h2><p class="dem-when">${D.due ? `<span class="badge ${D.days < 0 ? "b-bad" : D.days <= 15 ? "b-warn" : "plain"}">${when(D)}</span> À faire avant le ${d(D.due)}` : esc(LIB[key][2])}</p><div id="dem-step"></div></div>`; draw();
  }
  function draw(focus) {
    const l = list(), i = Math.max(0, l.findIndex((s) => s.id === STEP)), s = l[i], box = $("#dem-step"); if (!box) return;
    box.innerHTML = `<div class="dem-bar" role="img" aria-label="Étape ${i + 1} sur ${l.length}">${l.map((x, k) => `<i class="${k < i ? "on" : k === i ? "now" : ""}"></i>`).join("")}</div>
      <section class="panel panel-pad dem-panel"><p class="dem-n">Étape ${i + 1} sur ${l.length}</p><h2 id="dem-h" tabindex="-1">${esc(s.t)}</h2>${s.h}</section>
      <div class="dem-foot">${i ? `<button type="button" class="ghost" onclick="Demarches.go(-1)">Retour</button>` : ""}<span class="spacer"></span><button type="button" class="${s.h.includes("go-site") ? "accent" : "primary"}" id="dem-next" onclick="Demarches.${s.end ? "finish" : "go"}(${s.end ? "" : 1})">${s.end ? `${ic("check")}Terminer la démarche` : esc(s.next || (l[i + 1] && l[i + 1].id !== s.id && s.id === "controle" ? "Continuer" : "C'est fait, étape suivante"))}</button></div>
      <details class="dem-all"><summary>Voir toutes les étapes</summary>${D.due ? `<p><button type="button" class="link" onclick="Demarches.already(${ref([D.key])}, true)">Je l'ai déjà faite ailleurs</button></p>` : ""}<ol>${l.map((x, k) => `<li class="${k < i ? "on" : ""}">${k < i ? `<button type="button" class="link" onclick="Demarches.jump('${x.id}')">${esc(x.t)}</button>` : `<span ${k === i ? 'aria-current="step"' : ""}>${esc(x.t)}</span>`}</li>`).join("")}</ol></details>`;
    if (focus) { $("#dem-h").focus({ preventScroll: true }); window.scrollTo(0, 0); }
    const f = $("#dem-end"); if (f) f.onsubmit = (e) => { e.preventDefault(); finish(); }; const fi = $("#dem-file"); if (fi) fi.onchange = () => { FILE_ID = 0; };
  }
  const save = (id) => { STEP = id; post("/api/demarche/etape", { key: D.key, etape: id }).catch(() => toast("Avancement non enregistré : vérifiez votre connexion.", true)); draw(true); };
  async function go(n) {
    const l = list(), i = l.findIndex((s) => s.id === STEP), s = l[i], b = $("#dem-next");
    if (n > 0 && s.act) { b.disabled = true; try { if (!await s.act()) return; } catch (e) { return; } finally { if (b.isConnected) b.disabled = false; } }
    const to = list(), k = to.findIndex((x) => x.id === STEP) + n; if (to[k]) save(to[k].id);
  }
  async function validate() {
    const bad = V.issues.filter((i) => i.niveau === "bloquant").length;
    if (bad && !confirm(`Il reste ${bad} point${bad > 1 ? "s" : ""} à corriger. Valider quand même ? Les montants ne bougeront plus.`)) return false;
    await run(() => post(`/api/vat/returns/${V.return.id}/validate${bad ? "?force=true" : ""}`), "Déclaration validée");
    V = await post("/api/vat/prepare", { start: D.start, end: D.end }); return true;
  }
  async function refund(box) {
    const v = box.checked; box.disabled = true;
    try { await run(() => post(`/api/vat/returns/${V.return.id}/refund`, { demande: v })); V = await post("/api/vat/prepare", { start: D.start, end: D.end }); draw(); toast(v ? "Remboursement ajouté à la déclaration" : "Le crédit sera reporté sur le mois suivant"); } catch (e) { box.checked = !v; box.disabled = false; }
  }
  async function vies(btn, v) { btn.disabled = true; try { const r = await run(() => post("/api/vies", { vat_number: v })); btn.outerHTML = r.valid ? `<span class="badge b-ok">Valide</span>` : `<span class="badge b-bad">Invalide</span>`; } catch (e) { btn.disabled = false; } }
  async function finish() {
    const f = $("#dem-end"), b = $("#dem-next"); if (!f.reportValidity()) return; b.disabled = true;
    try {
      const file = $("#dem-file").files[0];
      if (file && !FILE_ID) { const fd = new FormData(); fd.append("file", file); FILE_ID = (await run(() => api("/api/documents?kind=accuse&process=false", { method: "POST", body: fd }))).document_id; }
      const r = await run(() => post("/api/demarche/fin", { key: D.key, date: f.date.value, document_id: FILE_ID })), n = r.suivante;
      $("#view").innerHTML = `<div class="dem-guide dem-ok"><span class="dem-tick">${ic("check")}</span><h2 id="dem-h" tabindex="-1">C'est terminé</h2><p>${esc(LIB[D.key] ? LIB[D.key][1] : D.title)}</p>
        ${n ? `<a class="panel dem-next" href="${esc(n.cible)}"><span class="t"><small>Démarche suivante</small>${esc(n.title)}<small>${when(n)}</small></span><span class="btn primary">Continuer</span></a>` : `<p class="muted">Vous êtes à jour.</p>`}<a class="btn" href="#/demarches">Retour aux démarches</a></div>`;
      $("#dem-h").focus({ preventScroll: true }); window.scrollTo(0, 0); refreshCounts();
    } catch (e) { b.disabled = false; }
  }
  return { route: (p) => p.faire ? guide(p.faire) : page(), copy: copyValue, go, jump: save, finish, refund, vies, already };
})();
