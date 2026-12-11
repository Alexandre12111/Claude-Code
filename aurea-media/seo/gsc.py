"""Lecture de la Google Search Console d'aurea-media.fr (lecture seule), par compte de service.

Identifiants lus dans l'environnement (jamais dans le dépôt) :
  GSC_CLIENT_EMAIL  adresse du compte de service (ajouté en « Restreint » dans la Search Console)
  GSC_PRIVATE_KEY   clé privée du fichier JSON, sur une ligne (les « \\n » écrits sont convertis en retours à la ligne)

Usage :
  python3 aurea-media/seo/gsc.py sites                      → propriétés accessibles
  python3 aurea-media/seo/gsc.py requetes [jours] [lignes]  → requêtes (clics, impressions, CTR, position)
  python3 aurea-media/seo/gsc.py pages [jours] [lignes]     → pages
  python3 aurea-media/seo/gsc.py couples [jours] [lignes]   → couples page × requête (opportunités)
  python3 aurea-media/seo/gsc.py regex "<expr>" [jours] [lignes] → requêtes filtrées par expression régulière (RE2)
  python3 aurea-media/seo/gsc.py sauf "<expr>" [jours] [lignes]  → requêtes qui ne correspondent pas (ex. hors marque : sauf "aur[eé]a|coury")
  python3 aurea-media/seo/gsc.py sitemaps                   → sitemaps envoyés et erreurs
  python3 aurea-media/seo/gsc.py inspecter <url>            → état d'indexation d'une URL
"""
import base64, datetime, json, os, sys, time, urllib.parse, urllib.request
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding

PROPRIETES = ["sc-domain:aurea-media.fr", "https://aurea-media.fr/"]
PORTEE = "https://www.googleapis.com/auth/webmasters.readonly"


def jeton():
    email = os.environ.get("GSC_CLIENT_EMAIL", "").strip().strip('"')
    cle = os.environ.get("GSC_PRIVATE_KEY", "").strip().strip('"').replace("\\n", "\n")
    if not email or "PRIVATE KEY" not in cle:
        sys.exit("Variables GSC_CLIENT_EMAIL et GSC_PRIVATE_KEY absentes : elles se lisent au démarrage d'une session.")
    b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=")
    maintenant = int(time.time())
    entete = b64(json.dumps({"alg": "RS256", "typ": "JWT"}).encode())
    corps = b64(json.dumps({"iss": email, "scope": PORTEE, "aud": "https://oauth2.googleapis.com/token", "iat": maintenant, "exp": maintenant + 3600}).encode())
    signe = serialization.load_pem_private_key(cle.encode(), password=None).sign(entete + b"." + corps, padding.PKCS1v15(), hashes.SHA256())
    jwt = (entete + b"." + corps + b"." + b64(signe)).decode()
    donnees = urllib.parse.urlencode({"grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer", "assertion": jwt}).encode()
    return json.load(urllib.request.urlopen("https://oauth2.googleapis.com/token", donnees))["access_token"]


def appel(jt, url, corps=None):
    req = urllib.request.Request(url, data=json.dumps(corps).encode() if corps is not None else None,
                                 headers={"Authorization": f"Bearer {jt}", "Content-Type": "application/json"})
    try:
        return json.load(urllib.request.urlopen(req))
    except urllib.error.HTTPError as e:
        sys.exit(f"Erreur {e.code} : {e.read().decode()[:400]}")


def propriete(jt):
    dispo = [s["siteUrl"] for s in appel(jt, "https://www.googleapis.com/webmasters/v3/sites").get("siteEntry", [])]
    for p in PROPRIETES:
        if p in dispo:
            return p
    sys.exit(f"Aucune propriété aurea-media.fr accessible (vues : {dispo}). Ajoutez le compte de service dans la Search Console.")


def analytique(jt, prop, dims, jours, lignes, filtres=None):
    fin = datetime.date.today() - datetime.timedelta(days=2)          # données consolidées à J-2
    debut = fin - datetime.timedelta(days=jours - 1)
    url = f"https://www.googleapis.com/webmasters/v3/sites/{urllib.parse.quote(prop, safe='')}/searchAnalytics/query"
    corps = {"startDate": str(debut), "endDate": str(fin), "dimensions": dims, "rowLimit": lignes, "dataState": "all"}
    if filtres:                                                        # expressions régulières RE2 sur la requête
        corps["dimensionFilterGroups"] = [{"filters": filtres}]
    r = appel(jt, url, corps)
    print(f"{prop} · {debut} → {fin} · {', '.join(dims)}")
    for l in r.get("rows", []):
        print(f"{' | '.join(l['keys'])[:110]:110s}  clics {l['clicks']:4.0f}  impr {l['impressions']:6.0f}  CTR {l['ctr'] * 100:5.1f} %  pos {l['position']:5.1f}")
    if not r.get("rows"):
        print("(aucune donnée sur la période)")


if __name__ == "__main__":
    action = sys.argv[1] if len(sys.argv) > 1 else "requetes"
    jt = jeton()
    if action == "sites":
        print(json.dumps(appel(jt, "https://www.googleapis.com/webmasters/v3/sites"), indent=1))
        sys.exit()
    prop = propriete(jt)
    jours = int(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[2].isdigit() else 90
    lignes = int(sys.argv[3]) if len(sys.argv) > 3 else 50
    if action in ("requetes", "pages", "couples"):
        analytique(jt, prop, {"requetes": ["query"], "pages": ["page"], "couples": ["page", "query"]}[action], jours, lignes)
    elif action in ("regex", "sauf"):
        # regex "<expression>" [jours] [lignes] : requêtes qui correspondent (sauf : qui ne correspondent pas)
        # ex. python3 gsc.py regex '^(\S+\s+){7,}\S+$' 480 200   (requêtes de 8 mots et plus)
        expr = sys.argv[2]
        jours = int(sys.argv[3]) if len(sys.argv) > 3 else 90
        lignes = int(sys.argv[4]) if len(sys.argv) > 4 else 200
        op = "includingRegex" if action == "regex" else "excludingRegex"
        analytique(jt, prop, ["query"], jours, lignes, [{"dimension": "query", "operator": op, "expression": expr}])
    elif action == "sitemaps":
        print(json.dumps(appel(jt, f"https://www.googleapis.com/webmasters/v3/sites/{urllib.parse.quote(prop, safe='')}/sitemaps"), indent=1, ensure_ascii=False))
    elif action == "inspecter":
        r = appel(jt, "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {"inspectionUrl": sys.argv[2], "siteUrl": prop})
        print(json.dumps(r.get("inspectionResult", r).get("indexStatusResult", r), indent=1, ensure_ascii=False))
