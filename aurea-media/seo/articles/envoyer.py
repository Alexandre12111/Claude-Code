"""Crée ou met à jour un article en BROUILLON sur aurea-media.fr (jamais publié par ce script).

Usage : python3 envoyer.py <fichier-article.py> [image_a_la_une_id]
Authentification : injectée par le proxy de l'environnement pour l'hôte aurea-media.fr.
"""
import json, subprocess, sys, os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ns = {}
exec(open(sys.argv[1]).read(), ns)
A = ns["ARTICLE"]
API = "https://aurea-media.fr/wp-json/wp/v2/posts"


def appel(url, corps=None):
    cmd = ["curl", "-s", "--max-time", "120", url]
    if corps is not None:
        cmd += ["-X", "POST", "-H", "Content-Type: application/json; charset=utf-8", "--data-binary", "@-"]
    r = subprocess.run(cmd, input=json.dumps(corps, ensure_ascii=False) if corps is not None else None,
                       capture_output=True, text=True)
    return json.loads(r.stdout)


existant = appel(f"{API}?slug={A['slug']}&status=draft,publish,pending,future&context=edit&_fields=id,status")
corps = {
    "title": A["title"], "slug": A["slug"], "content": A["content"], "excerpt": A["excerpt"],
    "categories": A["categories"], "author": 2,
    "meta": {k: A[k] for k in ("rank_math_title", "rank_math_description", "rank_math_focus_keyword")},
}
if len(sys.argv) > 2:
    corps["featured_media"] = int(sys.argv[2])
if existant:
    if existant[0]["status"] == "publish":
        sys.exit("Article déjà publié : mise à jour refusée par ce script.")
    r = appel(f"{API}/{existant[0]['id']}?_fields=id,status,slug,link", corps)
else:
    corps["status"] = "draft"
    r = appel(f"{API}?_fields=id,status,slug,link", corps)
print(json.dumps(r, ensure_ascii=False))
