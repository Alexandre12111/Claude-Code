# -*- coding: utf-8 -*-
"""Page Location : parc filtrable et formulaire de devis. Rubrique prévue pour 2028.

Elle reste ici en attente : tant que sa route figure dans EN_PAUSE (build.py), elle est absente du site,
des menus, du pied de page et du plan. Les tuiles et les textes qui la citaient sont dans la version 15 (commit b5969ac).
"""
from composants import *
from pages_services import lie

ROUTE = "/location-compresseur"

UNITS = [
    ("LOC-02", "simple", "gamme-pistons", 1400, 900, "Compresseurs à piston ABAC sur réservoir", "ABAC", "Pro B6000 270 L", "Piston sur réservoir", "2,2", "15", "10", "1,6 × 0,6 × 1,2 m", "Chantiers, outillage, gonflage"),
    ("LOC-11", "simple", "outdoor", 900, 822, "Compresseur Gardner Denver à vis sur réservoir, en extérieur", "Gardner Denver", "Série E, 11 kW", "Vis sur réservoir", "11", "100", "10", "1,9 × 0,8 × 1,6 m", "Remplacement d’un compresseur d’atelier"),
    ("LOC-15", "simple", "tech-vis-variable", 1000, 700, "Compresseur à vis à vitesse variable", "Kaishan", "Vitesse variable, 15 kW", "Vis, vitesse variable", "15", "140", "13", "1,1 × 0,8 × 1,3 m", "Consommation variable, pic d’activité"),
    ("LOC-30", "simple", "gamme-vis", 1400, 900, "Compresseur à vis Kaishan KRSL 30", "Kaishan", "KRSL 30", "Vis lubrifiée", "30", "290", "8", "1,5 × 1,0 × 1,4 m", "Ligne de production, secours"),
    ("LOC-22S", "skid", "skid", 1100, 663, "Centrale d’air comprimé sur skid avec sécheur et réservoir", "Gardner Denver", "Skid 22 kW, sécheur et réservoir", "Centrale sur skid", "22", "210", "10", "3,2 × 1,2 × 2,0 m", "Travaux, arrêt de salle des machines"),
    ("LOC-45C", "conteneur", "conteneur", 1000, 748, "Centrale d’air comprimé installée dans un conteneur", "Gardner Denver", "Conteneur 45 kW tout équipé", "Centrale en conteneur", "45", "450", "8", "Conteneur 20 pieds", "Site sans local, longue durée"),
]


def unit_card(u):
    ref, cat, img, w, h, alt, brand, model, typ, kw, m3, bar, dim, apps = u
    specs = "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in [("Puissance", f"{kw} kW"), ("Débit", f"{m3} m³/h"), ("Pression", f"{bar} bar"), ("Dimensions", dim)])
    cover = " cover" if img in ("outdoor", "skid", "conteneur") else ""
    return f'''<li class="unit" data-cat="{cat}">
  <div class="unit-img{cover}"><img src="{{{{img:{img}}}}}" alt="{alt}" width="{w}" height="{h}" loading="lazy"></div>
  <div class="unit-body">
    <p class="unit-ref"><span>{ref}</span><span class="ok">Disponible</span></p>
    <h3>{brand}<span>{model}, {typ[0].lower() + typ[1:]}</span></h3>
    <dl class="unit-specs">{specs}</dl>
    <p class="unit-apps">{apps}</p>
    <div class="unit-foot"><a class="btn btn-primary btn-sm" href="#loc-demande" data-unit="{ref}">Demander ce matériel</a><a class="btn btn-ghost btn-sm" href="#" data-toast="Maquette&nbsp;: la fiche technique sera fournie par AFI.">{ico("file")}Fiche</a></div>
  </div>
</li>'''


def location_form():
    opts = "".join(f'<option value="{u[0]}">{u[0]} · {u[6]} {u[7]}</option>' for u in UNITS)

    def sel(name, label, options, req=True, err="Choisissez une option."):
        o = "".join(f'<option value="{v}">{t}</option>' for v, t in options)
        r = ' required aria-describedby="l-e-' + name + '"' if req else ""
        e = f'<span class="err" id="l-e-{name}">{ico("alert")}{err}</span>' if req else ""
        rq = '<span class="req">*</span>' if req else '<span class="opt">(facultatif)</span>'
        return f'<div class="field"><label for="l-{name}">{label} {rq}</label><select id="l-{name}" name="{name}"{r}><option value="">Choisir…</option>{o}</select>{e}</div>'
    chips = "".join(f'<label class="chip"><input type="radio" name="transport" value="{v}"{" checked" if i == 0 else ""}><span>{ico("check", "i ck")}{t}</span></label>'
                    for i, (v, t) in enumerate([("livraison-installation", "Livraison et raccordement"), ("livraison", "Livraison seule"), ("retrait", "Retrait au dépôt")]))
    return f'''<section class="sec devis on-dark" id="loc-demande" aria-labelledby="loc-form-titre">
  {flux("nuit", n=12, a=1.08, b=.2, e0=.46, e1=.08, force=.7)}
  <div class="wrap devis-grid">
    <div class="devis-txt rv">
      <p class="eyebrow">Devis de location</p>
      <h2 id="loc-form-titre">Demandez votre compresseur de location</h2>
      <p>Indiquez le matériel souhaité, la durée et le lieu : nous vous confirmons la disponibilité et le prix rapidement. Pour une urgence, appelez directement.</p>
      <div class="contact-list">
        <a class="contact-item" href="tel:{TEL}"><span class="ci-ico urgent">{ico("phone")}</span><span><strong class="nowrap">{TEL_TXT}</strong><span>Location urgente&nbsp;? Appelez directement.</span></span></a>
        <div class="contact-item"><span class="ci-ico">{ico("truck")}</span><span><strong>Livré sous 8 h</strong><span>Depuis le dépôt des Yvelines (78)</span></span></div>
      </div>
      <h3 class="next-title">Comment se passe une location&nbsp;?</h3>
      <ol class="next-steps">
        <li><b>1</b><span><strong>Votre demande</strong>Par téléphone ou avec le formulaire&nbsp;: besoin, durée et lieu.</span></li>
        <li><b>2</b><span><strong>Le bon matériel</strong>Nous vous confirmons la machine, le prix et le délai.</span></li>
        <li><b>3</b><span><strong>Livraison et raccordement</strong>Livrée et raccordée sous 8 h, prête à produire.</span></li>
        <li><b>4</b><span><strong>Reprise</strong>Nous venons rechercher la machine à la fin de la location.</span></li>
      </ol>
    </div>
    <div class="form-card rv">
      <form class="js-form" id="form-location" novalidate>
        <h3>Demande de devis de location</h3>
        <p class="hint">Les champs marqués <span class="req">*</span> sont obligatoires.</p>
        <fieldset>
          <legend>Votre matériel</legend>
          <div class="fields">
            <div class="field full"><label for="l-materiel">Matériel souhaité <span class="req">*</span></label><select id="l-materiel" name="materiel" required aria-describedby="l-e-materiel"><option value="">Choisir…</option>{opts}<option value="conseil">Je ne sais pas, conseillez-moi</option></select><span class="err" id="l-e-materiel">{ico("alert")}Choisissez un matériel ou demandez conseil.</span></div>
            {sel("besoin", "Votre besoin", [("panne", "Panne de mon compresseur"), ("pic", "Pic d’activité"), ("travaux", "Travaux ou chantier"), ("autre", "Autre")])}
            {sel("duree", "Durée", [("jour", "Moins d’une semaine"), ("semaines", "1 à 4 semaines"), ("mois", "1 à 6 mois"), ("long", "Plus de 6 mois")])}
            <div class="field"><label for="l-date">Date de début <span class="req">*</span></label><input id="l-date" name="date" type="date" required aria-describedby="l-e-date"><span class="err" id="l-e-date">{ico("alert")}Indiquez une date.</span></div>
            {field("l", "cp", "Code postal du site", err="Code postal à 5 chiffres.")}
          </div>
        </fieldset>
        <fieldset>
          <legend>Transport et installation</legend>
          <div class="chips">{chips}</div>
        </fieldset>
        <fieldset>
          <legend>Vos coordonnées</legend>
          <div class="fields">
            {field("l", "societe", "Société", full=True, err="Indiquez le nom de votre société.")}
            {field("l", "nom", "Nom et prénom", err="Indiquez votre nom.")}
            {field("l", "tel", "Téléphone", "tel", err="Numéro à 10 chiffres attendu.")}
            {field("l", "email", "E-mail", "email", full=True, err="Adresse e-mail invalide.")}
            <div class="field full"><label for="l-message">Message <span class="opt">(facultatif)</span></label><textarea id="l-message" name="message" placeholder="Pression nécessaire, accès au site, horaires de livraison…"></textarea></div>
            {file_field("l", "Plan d’accès, photo du site ou de la plaque signalétique")}
          </div>
        </fieldset>
        {consent("l")}
        <div class="form-foot">
          <button class="btn btn-primary btn-lg" type="submit">{ico("send")}Envoyer ma demande</button>
          {form_note()}
        </div>
      </form>
      {form_success()}
    </div>
  </div>
</section>'''


def location():
    out = [phero("location", [("Services", "/services"), ("Location", None)], 'Location de compresseur <span class="grad">industriel, livré sous 8 h</span>',
                 "Panne, pic d’activité, travaux : la location de compresseur AFI vous dépanne de 2 à 45 kW, livrée et raccordée sous 8 h depuis notre dépôt des Yvelines, pour quelques jours comme pour plusieurs mois.",
                 f'<a class="btn btn-primary btn-lg" href="#loc-demande">Demander un devis{GO}</a>' + btn_urgence("Urgence&nbsp;:", cls="btn btn-line-white btn-lg"),
                 photo=("photo-location", "Compresseur mobile de location installé sur un chantier", 1000, 800), chiffres=[("2 à 45", "kW", "puissance disponible"), ("8", "h", "délai de livraison"), ("3", "versions", "seul, sur skid, en conteneur")]),
           subnav("Location", [("loc-cas", "Quand louer"), ("loc-parc-titre", "Le parc"), ("loc-demande", "Demande"), ("loc-faq", "Questions")],
                  cta='<a class="btn btn-primary btn-sm" href="#loc-demande">Demander un devis' + GO + "</a>")]
    out.append(presentation("loc-cas", "Quand louer un compresseur&nbsp;?",
                            ["La location prend le relais de votre installation, le temps qu’il faut, sans investissement. Nous livrons, raccordons et mettons en service la machine, puis nous venons la rechercher.",
                             "Chaque compresseur peut être complété par un sécheur, des filtres et des flexibles. Sur un site sans local, la version skid ou conteneur arrive avec tout son équipement."],
                            [("En cas de panne", "Une machine de secours fait repartir la production pendant la réparation."), ("Pour un pic d’activité", "Un complément d’air le temps d’une commande ou d’une saison chargée."),
                             ("Pendant des travaux", "De l’air provisoire quand la salle des machines est en rénovation."), ("Pour la durée voulue", "Une journée, une semaine ou plusieurs mois, prolongeable à tout moment.")]))
    out.append(f'''<section class="sec sec-soft" aria-labelledby="loc-parc-titre">
  <div class="wrap">
    {sec_head("loc-parc-titre", "Le parc disponible au dépôt", "Exemples de matériels. Choisissez une version pour affiner la liste, puis demandez directement la machine qui vous convient.")}
    <div class="filters rv" data-for="loc-parc" role="group" aria-label="Filtrer le parc par version">
      <button class="fbtn" type="button" data-cat="tout" aria-pressed="true">Tout le parc <em>6</em></button>
      <button class="fbtn" type="button" data-cat="simple" aria-pressed="false">Compresseur seul <em>4</em></button>
      <button class="fbtn" type="button" data-cat="skid" aria-pressed="false">Sur skid <em>1</em></button>
      <button class="fbtn" type="button" data-cat="conteneur" aria-pressed="false">En conteneur <em>1</em></button>
      <span class="sr-only" aria-live="polite"></span>
    </div>
    <ul class="fleet rv" id="loc-parc">{"".join(unit_card(u) for u in UNITS)}</ul>
  </div>
</section>''')
    out.append(location_form())
    out.append(faq("loc-faq", [("Quel délai pour être livré&nbsp;?", "Les compresseurs disponibles au dépôt sont livrés et raccordés sous 8 h en Île-de-France. Pour l’Eure, l’Eure-et-Loir et le Loiret, nous vous confirmons le délai à la demande."),
                               ("Faut-il un électricien pour raccorder la machine&nbsp;?", "Nous raccordons le compresseur à votre réseau d’air. Pour l’alimentation électrique, nous vérifions avec vous la puissance disponible et le type de prise avant la livraison."),
                               ("Peut-on prolonger la location&nbsp;?", "Oui, à tout moment, sur simple appel. Si la location dure, nous pouvons aussi vous proposer l’achat de la machine ou d’un modèle neuf.")],
                   "Questions fréquentes", "Un doute sur la puissance à louer&nbsp;? Appelez, nous la choisissons avec vous."))
    out.append(section("loc-rel", sec_head("loc-rel", "Et pour la suite&nbsp;?", "La location vous laisse le temps de décider : réparer, moderniser ou remplacer.") +
                       f'<div class="rel rv" style="--c:4">{"".join(lie(r) for r in ("depannage-compresseur", "maintenance-compresseurs", "modernisation-compresseur", "P:compresseurs-a-vis"))}</div>', "sec sec-soft"))
    out.append(cta_band("loc-cta", "Besoin d’air comprimé, vite&nbsp;?", "Un compresseur de location livré et raccordé sous 8 h depuis les Yvelines.", "location",
                        "Demander une location").replace('href="#/contact" data-besoin="location"', 'href="#loc-demande"', 1))
    return "\n".join(out)


def views():
    return [dict(route=ROUTE, nav="location", label="Location de compresseurs", parent="/services",
                 title="Location de compresseur industriel | Livré sous 8 h – AFI",
                 desc="Location de compresseur industriel de 2 à 45 kW, seul, sur skid ou en conteneur, livré et raccordé sous 8 h en Île-de-France. Panne, pic d’activité, travaux.",
                 focus="location de compresseur", schema="Service + OfferCatalog + FAQPage", html=location())]
