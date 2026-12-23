"""APPLIQUÉ le 23 décembre 2026, après validation : ne pas relancer.
Ajouts sur des contenus publiés. Sans option : fabrique seulement les versions proposées, en local.
Usage : python3 ajouts-2026-12-23.py <dossier_sortie>              → écrit <slug>.avant.html et <slug>.apres.html
        python3 ajouts-2026-12-23.py <dossier_sortie> --appliquer  → envoie sur le site (UNIQUEMENT après validation d'Alexandre)"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blocs import *
API = "https://aurea-media.fr/wp-json/wp/v2/"
BO = "https://www.boamp.fr/telechargements/FILES/PDF/"
ext = lambda u, t: f'<a href="{u}" target="_blank" rel="noopener">{t}</a>'

MARCHES = assembler(
    h2("Cinq marchés publics réels pour situer votre budget"),
    p("Les marchés publics sont consultables par tous. Voici cinq exemples relevés au Bulletin officiel des annonces des marchés publics (BOAMP) entre janvier 2025 et octobre 2026. Ils n’ont pas été réalisés par Aurea Media : ils servent à situer un budget."),
    tableau(["Ville", "Ce que couvre le marché", "Montant HT publié"], [
        ["Mantes la Ville (78)", "Refonte, hébergement et maintenance du site", ext(BO + "2025/01/25-6751.pdf", "22 815 €")],
        ["Pontoise (95)", "Refonte du site seule (lot 1)", ext(BO + "2026/06/26-54948.pdf", "33 096 €")],
        ["Poitiers (86)", "Refonte, hébergement et maintenance au forfait, évolutions à la commande, sur 6 ans", ext(BO + "2026/08/26-82331.pdf", "71 456 € au forfait, plus 70 000 € de commandes au maximum")],
        ["Asnières sur Seine (92)", "Maintenance et développement du site existant (lot 1)", ext(BO + "2026/10/26-95227.pdf", "69 725 € au maximum")],
        ["Neuilly sur Seine (92)", "Maintenance du site de la ville et de ses sites annexes", ext(BO + "2025/07/25-75660.pdf", "232 400 € au maximum")],
    ], "Montants issus des avis d’attribution publiés au BOAMP, arrondis à l’euro"),
    p("Deux précautions pour lire ces chiffres. Un « maximum » est un plafond de commandes, pas une dépense certaine. Et le BOAMP montre surtout les gros marchés : une petite commune qui achète son site sous le seuil de publicité n’y apparaît généralement pas, et son budget peut être bien plus bas."),
    p("Ces exemples montrent surtout une chose : la refonte n’est qu’une partie de la dépense. À Asnières et à Neuilly, le marché porte uniquement sur la vie du site après sa mise en ligne."),
)
MAINT = assembler(
    h2("La maintenance d’un site internet de mairie : que prévoir ?"),
    p("Un site de commune évolue toute l’année : nouvelles démarches, élus, équipements, documents. La maintenance recouvre en réalité trois besoins différents, qu’il vaut mieux séparer dans le contrat."),
    tableau(["Besoin", "Ce qu’il comprend", "Fréquence conseillée"], [
        ["Sécurité", "Mises à jour du site et des extensions, sauvegardes, surveillance", "Chaque mois, sans attendre pour une faille critique"],
        ["Assistance", "Réponse aux agents, petites corrections, aide à la publication", "À la demande, avec un délai de réponse écrit"],
        ["Évolution", "Nouvelle rubrique, nouveau formulaire, amélioration de l’accessibilité", "Au devis ou avec un forfait d’heures"],
    ], "Les trois volets de la maintenance d’un site de mairie"),
    p("Avant de signer, vérifiez quatre points : le délai d’intervention en cas de panne, l’endroit où sont stockées les sauvegardes, le sort des heures non utilisées et les conditions de sortie du contrat. Ce dernier point n’a rien de théorique : à Asnières sur Seine, l’" + ext(BO + "2026/10/26-95227.pdf", "avis de marché") + " explique que le prestataire du site a été placé en liquidation judiciaire en 2025, et que la ville a dû lancer une consultation en urgence. Pour le détail des prestations, consultez notre guide sur le " + lien("/prix-maintenance-site-wordpress/", "prix de la maintenance d’un site WordPress") + "."),
)

L = 'style="color:var(--gold);text-decoration:underline;text-underline-offset:3px"'
ico = lambda i, t, x: f'<article class="rv"><div class="ico"><svg><use href="#i-{i}"/></svg></div><div><h3>{t}</h3><p>{x}</p></div></article>'
def bloc_resto(sur, h, lead, arts, fond):
    return (f'<!-- wp:html -->\n<section class="sec{fond}">\n  <div class="wrap">\n<div class="split">\n    <div class="sticky">\n      <span class="eyebrow rv">{sur}</span>\n'
            f'      <h2 class="split-words" style="margin:20px 0 24px">{h}</h2>\n      <p class="lead rv">{lead}</p>\n    </div>\n    <div class="feat">{"".join(arts)}</div>\n  </div>\n  </div>\n</section>\n<!-- /wp:html -->')
RESA = bloc_resto("Réservation en ligne", 'Quelle <span class="gold">réservation en ligne</span> pour votre site de restaurant ?',
    "Trois solutions existent. La bonne dépend de votre nombre de couverts et de la place que vous voulez laisser aux plateformes.", [
    ico("check", "Un formulaire sur votre site", "Le client choisit la date, l'heure et le nombre de personnes, puis vous confirmez. Aucun intermédiaire : idéal pour une petite salle ou un service par jour."),
    ico("calendar", "Votre outil intégré à la page", "TheFork, Zenchef ou l'outil que vous utilisez déjà s'affiche dans votre site. Les disponibilités sont à jour et le client ne quitte pas votre page."),
    ico("clock", "Le téléphone, en un geste", "Un bouton d'appel fixe sur mobile reste utile pour les groupes, les allergies et les demandes de dernière minute."),
    ico("shield", "Avant de choisir", "Comparez l'abonnement, l'éventuelle commission par couvert et la propriété du fichier client. Une réservation prise sur votre site doit rester la vôtre."),
    ], " paper")
HOTEL = bloc_resto("Hôtels restaurants", 'Un site internet pour votre <span class="gold">hôtel restaurant</span>.',
    f'Deux activités, un seul site : le voyageur réserve sa chambre, le voisin réserve sa table, et chacun trouve son chemin dès l\'accueil. Voir aussi <a {L} href="https://aurea-media.fr/realisations/domaine-duchentyls/">le site du Domaine Duchentyls</a>, pensé pour la réservation en direct.', [
    ico("pin", "Deux entrées claires", "« Réserver une chambre » et « Réserver une table » sont visibles dès le premier écran, sans menu à déplier."),
    ico("calendar", "Votre moteur de réservation", "Le lien vers votre moteur de chambres est repris sur chaque page, avec les avantages de la réservation en direct."),
    ico("slides", "Une page pour la table", "Le restaurant garde sa propre page, avec sa carte et ses horaires, pour attirer aussi les clients qui ne dorment pas sur place."),
    ico("star", "Séminaires et mariages", "Une page par type d'événement, avec les capacités, les photos des salles et un formulaire dédié."),
    ], " paper")

R = "https://aurea-media.fr/realisations/"
a = lambda s, t: f'<a href="{R}{s}/">{t}</a>'
def apres(ancre, ajout): return lambda c: une(c, ancre, ancre + ajout)
def avant(ancre, ajout): return lambda c: une(c, ancre, ajout + "\n\n" + ancre)
def une(c, vieux, neuf):
    assert c.count(vieux) == 1, (c.count(vieux), vieux[:80])
    return c.replace(vieux, neuf)
FIN = "</p>\n<!-- /wp:paragraph -->"
T = lambda x: "<!-- wp:heading -->\n<h2 class=\"wp-block-heading\">" + x

MODIFS = {
    ("posts", "prix-site-internet-mairie"): [
        avant(T("Ce qui fait varier le prix d’un site de mairie"), MARCHES),
        avant(T("Le coût de l’accessibilité RGAA"), MAINT),
        lambda c: une(c, "et nos " + lien("/tarifs/", "tarifs") + ".", "et nos " + lien("/tarifs/", "tarifs") + ". Pour un exemple de site institutionnel riche en publications et en événements, lisez l’étude de cas de " + a("inas", "l’INAS") + "."),
    ],
    ("pages", "site-internet-restaurant"): [
        avant('<!-- wp:html -->\n<section class="sec">\n  <div class="wrap">\n<div class="sec-hd"><div><span class="eyebrow rv">Références</span>', RESA + "\n\n" + HOTEL),
        lambda c: une(c, '<time datetime="2026-10-25">25 octobre 2026</time>', '<time datetime="2026-12-23">23 décembre 2026</time>'),
    ],
    ("posts", "referencement-local-google"): [
        apres("n’apportent rien et peuvent pénaliser le site." + FIN, "\n\n" + p("Pour un commerce avec une seule adresse, c’est l’accueil qui joue ce rôle : le site du salon " + a("barber-korner", "Barber Korner") + ", barbier à Montpellier, réunit les services, les horaires et une prise de rendez vous visible en permanence.")),
    ],
    ("posts", "pages-indispensables-site-vitrine"): [
        apres("c’est l’action la plus importante de votre site." + FIN, "\n\n" + p("Un menu court suffit souvent. Celui du photographe de mariage " + a("eddy-bilou", "Eddy Bilou") + " tient en quatre entrées. Celui du cabinet de conseil et de formation " + a("enzym", "Enzym") + " range chaque accompagnement dans un sous menu, pour que dirigeants, managers et particuliers trouvent le leur.")),
    ],
    ("posts", "choisir-agence-web"): [
        apres("présentent chacune une étude de cas détaillée." + FIN, "\n\n" + p("Regardez surtout celles qui ressemblent à votre activité : " + a("maitre-laurence-paoli", "une avocate en droit de la famille") + ", " + a("portugal-expert-properties", "un constructeur de résidences de luxe") + ", " + a("sultan-conseil-leviers", "un cabinet de conseil") + ", " + a("groupe-verisol", "un groupe industriel") + " ou " + a("sunrock", "un catalogue d’équipements pour professionnels") + " n’ont pas les mêmes besoins, et cela doit se voir.")),
    ],
    ("posts", "prix-refonte-site-internet"): [
        apres("chaque fonctionnalité ajoute du développement et des tests." + FIN, "\n\n" + p("Deux exemples concrets : le site du " + a("cercle-la-raison", "Cercle La Raison") + " repose sur un espace membres sécurisé, et celui du " + a("centre-franco-iranien", "Centre Franco Iranien") + " existe en français et en persan. Dans les deux cas, c’est la fonctionnalité qui fait le projet, bien plus que le nombre de pages.")),
    ],
}

def api(url, corps=None):
    cmd = ["curl", "-s", "--max-time", "60", url] + (["-X", "POST", "-H", "Content-Type: application/json; charset=utf-8", "--data-binary", "@-"] if corps else [])
    return json.loads(subprocess.run(cmd, input=json.dumps(corps, ensure_ascii=False) if corps else None, capture_output=True, text=True).stdout)

if __name__ == "__main__":
    d = sys.argv[1]; os.makedirs(d, exist_ok=True)
    for (t, s), fs in MODIFS.items():
        x = api(f"{API}{t}?slug={s}&context=edit&_fields=id,content")[0]; c = x["content"]["raw"]
        open(f"{d}/{s}.avant.html", "w").write(c)
        for f in fs: c = f(c)
        open(f"{d}/{s}.apres.html", "w").write(c); print(s, x["id"], len(c) - len(open(f"{d}/{s}.avant.html").read()), "caractères ajoutés")
        if "--appliquer" in sys.argv:
            print(api(f"{API}{t}/{x['id']}?_fields=id,status,modified", {"content": c}))
