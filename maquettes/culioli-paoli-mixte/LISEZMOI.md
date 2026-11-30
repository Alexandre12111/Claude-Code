# Maquette · Charles Culioli-Paoli, avocat · Univers C « Mixte »

Maquette HTML statique (19 pages + plan SEO) servant de base au futur site WordPress.

## Générer
```
python3 build.py
```
Les contenus sont dans `content.py`, `pages_expertises.py` et `pages_lieux.py`. Le style est dans `assets/site.css`, les interactions dans `assets/site.js`.

## Direction artistique (univers C)
Mélange des univers A et B : structure, photographies couleur et composants de l'univers B (héros pleine largeur, situations illustrées, carrousel, blocs d'expertises, cartes de Paris et de l'Essonne), typographie et finitions de l'univers A (Cormorant Garamond en titres avec l'italique bronze, papier ivoire, filets fins, angles presque droits, Inter pour le texte).

## Fonctionnalités
* Bouton « Urgence pénale » : le numéro ne s'affiche qu'après un clic, puis devient cliquable (tel:) et copiable.
* WhatsApp flottant (desktop) et barre d'actions fixe (mobile).
* Formulaire de contact avec validation, mention de confidentialité, sans pièce jointe.
* Filtres de la rubrique établissements pénitentiaires.
* JSON-LD (LegalService, Attorney, Person, Service, FAQPage, BreadcrumbList, Article), Open Graph, canonical, sitemap.xml, robots.txt.

## À valider avec Me Culioli-Paoli (repéré en rouge « à confirmer » dans la maquette)
* Inscription au Barreau de New York, date de prestation de serment.
* Adresse Paris 8e et bureau de Massy.
* Expériences (Fedida & Associés, Schapira Associés, Parquet de Paris) : dates et fonctions.
* Niveau de pratique des langues.
* Disponibilité 24h/24, numéro d'urgence, numéro WhatsApp, domaine du site.
* Affichage ou non du premier rendez-vous offert et des honoraires.
* Activité accidents du travail : à intégrer ou non.
* Textes de vision et de plaidoirie (formulations proposées).
* Territoires : Paris et villes de l'Essonne uniquement (liste des commissariats à vérifier).
* Photos : une séance professionnelle supplémentaire est recommandée (cabinet, détails, architecture).
