# Témoins AT05 (brouillons hors catalogue)
Les dossiers sont des préfigurations, pas des TP validés. tp.template.json contient une version de module null : aucune distribution V30 exacte disponible. À sa livraison, fixer la version officielle exacte et produire tp.json ; aucune substitution silencieuse. Les scénarios ne contiennent aucun chemin physique vers le module.
Provenance des définitions : R2D3/527e934142b379ccbf8578fdf258b527676b2cf3/tests/fixtures/hosted-v27.json (blob 15e41a124d4900b139b2db50771a6f96f0a337be). Registre natif copié sans modifier ses identités ; enveloppe de scénario de type r2d3-assembly-scenario d'après general-profiles-v27.js ; identifiant de scénario distinct. JSON analysable mais création native V30 non testée. Deux serveurs DHCP/DNS fictifs. d3-initialisation.json, en dehors du paquet, reprend la forme native initialUsers et d3.initialTickets observée en V29 ; sa sérialisation en parc autonome doit être réalisée avec l'adaptateur officiel, pas par un moteur local.

| ID | Parcours | Oracle de recette (pas de barème) |
| --- | --- | --- |
| R2-01 | Résoudre la version | Refuser une version absente ; aucune substitution |
| R2-02 | Ouvrir le parc initial | Moteur natif ; registre et identifiants préservés |
| R2-03 | Consulter et manipuler | Action native, évolution observable, zéro champ C² possible |
| R2-04 | Ouvrir le second paquet | Distribution commune, instances et états indépendants |
| D3-01 | Démarrer avec acteurs et ticket | Ticket rattaché à un vrai N1, pas à l'administrateur |
| D3-02 | Prendre en charge, intervenir, documenter | Chronologie native, provenance et rattachement au ticket |
| D3-03 | Escalader et reprendre sous N2 | Conservation de l'historique et contrôle des droits |
| D3-04 | Vérifier les interdictions | Export administratif/restauration indisponibles pour N1/N2 |
| D3-05 | Remettre via 1A lorsque disponible | Dépôt interne acquitté puis submitWork ; sinon refus |
| D3-06 | Interrompre, rejouer, refuser une remise | Pas de faux succès ni doublon ; preuve absente signalée |
| COMM-01 | PC clair/sombre et smartphone | Navigation, affichage, fenêtres détachables si applicable |
| COMM-02 | Contrôle HTTP | Aucune dépendance Lab ni origine externe obligatoire |
| COMM-03 | Transfert à C² | Même paquet/scénario ; résolution locale sans Internet |

Tous les parcours métier sont NON EXÉCUTÉS, en attente du raccordement réel.
