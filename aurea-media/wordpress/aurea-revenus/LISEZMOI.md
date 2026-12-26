# Aurea Revenus

Extension WordPress privée : suivi des revenus personnels par mois, par source et par heure travaillée. Adresse : `/revenus`, réservée à l'administrateur connecté. Indépendante d'Aurea Compta.

- Import d'un classeur Google Sheets (.xlsx) : un onglet par mois (« Janvier2026 »), tableau Nom / Net / Prestations / Heures. Le fichier est lu puis supprimé, jamais enregistré sur le site.
- Net par heure : seules les lignes avec des heures comptent.
- Revenus récurrents : une source cochée est proposée chaque mois, à confirmer ; rien n'est compté avant.
- Encaissement : salaire, micro entreprise (versement libératoire, hors impôt sur le revenu), SASU ou non imposable, choisi pour une source ou pour un seul revenu. Taux modifiables dans les réglages ; ils servent à estimer ce qui sera à payer.
- Export CSV pour tableur, sauvegarde et restauration JSON.
- Tests : `node tests/calc.test.js`, `node tests/prevision.test.js` et `WP_LOAD=/chemin/wp-load.php php tests/run.php` (données fictives, tables séparées).
