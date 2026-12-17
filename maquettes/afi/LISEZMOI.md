# Maquette AFI · page d'accueil

Maquette de la page d'accueil du futur site d'AFI (Air Fluides Industrie), distributeur, installateur et mainteneur d'équipements d'air comprimé industriel.

## Fichiers

| Fichier | Rôle |
|---|---|
| `maquette-accueil-afi.html` | Maquette autonome (images intégrées) : s'ouvre d'un double clic, sans connexion sauf pour les polices |
| `src/template.html` | Source : structure, styles et scripts de la page |
| `src/assets/` | Images WebP (logo, produits, photos, marques) et carte SVG de la zone d'intervention |
| `build.py` | Génère la maquette autonome à partir de la source |

## Régénérer la maquette

```bash
python3 build.py
```

Le script ajoute les espaces insécables de la typographie française et intègre les images en base64. Il affiche ensuite un contrôle SEO rapide : longueur du title et de la meta description, nombre de H1 et de H2, images sans ALT, identifiants en double et ancres sans cible.

## Ordre des sections

Bandeau haut, en-tête, hero, « Que recherchez-vous ? », produits, qui sommes-nous, méthode atelier, services, marques et financement, zone d'intervention, demande de devis, questions fréquentes, pied de page.

## Parti pris

* Fond clair, bleus du logo, typographies Lexend (titres) et Source Sans 3 (texte).
* Accès immédiat aux deux besoins exprimés par le client. Les six tuiles « Que recherchez-vous ? » sont visibles dès l'arrivée sur un écran 1440 × 900 et cochent le bon besoin dans le formulaire de devis. Les huit familles de produits arrivent juste après.
* « Espace client » et « Demander un devis » restent visibles dans l'en-tête fixe, comme le demande le cahier des charges.
* Le numéro d'urgence apparaît dans le hero, dans le méga-menu Services et dans une barre fixe sur mobile.
* Une page d'accueil allégée : Location, Pièces détachées, Réalisations et Actualités ont leur page dédiée, accessible par le menu (en-tête, méga-menu Services, menu mobile et pied de page). Sur la maquette, ces liens affichent un message en attendant la création des pages.
* Les questions fréquentes arrivent après le formulaire de demande de devis.
* SEO : mot-clé principal « air comprimé industriel Île-de-France », un seul H1, FAQ et LocalBusiness en JSON-LD.
* La balise `noindex` est volontaire sur la maquette : elle sera retirée sur le site final.

## Points à confirmer avec le client

1. Liste définitive des départements (le cahier des charges cite aussi l'Oise, 60).
2. Logo en version vectorielle (SVG ou PDF) et photos en haute définition.
3. Droit d'utiliser les logos et visuels des marques (Gardner Denver, Kaishan, ABAC, ATS, Pauchard, AIRpipe).
4. Adresse du dépôt, horaires, nom de domaine et adresse e-mail de contact.
5. Coquilles de la présentation à ne pas reprendre : « ATI » au lieu de « AFI », et le nom de l'ERP (« 2M OS »).
