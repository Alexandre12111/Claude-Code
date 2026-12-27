# Aurea Prospection

Extension WordPress privée : suivi d'une campagne de mails de prospection, un par un. Adresse : `/prospection`, réservée à l'administrateur connecté. Indépendante des autres applications Aurea, mais présente dans leur menu.

- L'application n'envoie jamais de mail : les textes sont copiés puis programmés dans Gmail. Les boîtes sont lues en lecture seule (IMAP).
- Ma journée : une carte à la fois (rendez-vous, réponses, relances, appels, envois à confirmer, maquettes).
- Programmer à la chaîne : destinataire, objet et texte prêts pour Gmail, avec l'heure prévue.
- Agenda : décaler ou répartir les envois sur les jours ouvrés français.
- Réponses, rebonds, relances, délivrabilité (SPF, DKIM, DMARC), essais de placement, visites des maquettes, analyse.
- Effacement d'une personne : fiche et messages supprimés, seule une empreinte de l'adresse reste pour ne plus jamais la contacter.
- Import JSON : les corrections à la main et le suivi ne sont jamais écrasés.
- Mots de passe des boîtes chiffrés, absents des sauvegardes.
- Tests : `node tests/calc.test.js`, `node tests/textes.test.js` et `WP_LOAD=/chemin/wp-load.php php tests/run.php`, puis `tests/boite.php` pour la lecture d'une boîte fictive (données fictives, tables séparées).
