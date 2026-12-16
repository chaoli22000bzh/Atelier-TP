# AT05 : reprise V30.1
Destinataire : ChatGPT R2D3-TP-V01.

## Lot A : registre et contrôle d'intégrité (16 décembre 2026)
Base Atelier-TP : acaa831fc06ce21c7529989c8fac5797c5bb2579.
Version épinglée 30.1.0 ; livraison 30d76a977fdcc6c2a80c34c214b693e53d09296a ; source 9fbfed62134aad9039ed278c634ef48871eaab75. Manifeste 161511 octets, SHA-256 feb026cd28fcd7710ba185f6a8e1a01b306339a7d46b8e460a7ee975df9b391e recalculé indépendamment sur le blob Git encodé base64 (autotest SHA-256 abc conforme). Le [rapport officiel](https://github.com/chaoli22000bzh/C2/blob/main/docs/RAPPORT_RECETTE_R2D3_V30_1_INTEGRATION.md) confirme 238 fichiers contrôlés, 22/22 Node, 2/2 Chromium R2D3, HTTP 200 et empreinte publique. Ces preuves ne constituent pas une recette Atelier-TP.

Choix : consommation du répertoire frère /R2D3/distribution/portails/30.1.0 sur la même origine HTTPS Pages ; aucune copie du moteur. Pour un NAS ou un serveur local, conserver les deux arborescences sous une origine commune. Vérification du manifeste et des deux points d'entrée à l'ouverture ; vérification exhaustive des 237 fichiers référencés prévue en PowerShell. Le contrôle des points d'entrée n'est pas une garantie cryptographique continue du réseau.

Les brouillons AT05 restent des assemblages V1, incompatibles avec mountPedagogicalPark : la génération V2 doit utiliser les sérialiseurs natifs. Aucun témoin n'est publié dans le catalogue TP à ce stade. Aucune clôture.

## Lot B : raccordement transactionnel 1A
Mode AT05 séparé (une instance R2D3 par TP), snapshot natif intact, dépôt et acquittement fictifs, contexte acteur/scénario/portée contrôlé, limite locale de 4 Mio de caractères par requête de dépôt. La façade H1 reste inchangée et saveModuleState demeure indisponible en 1A. loadWork expose les références, pas le JSON natif ; inspection interne pour la recette. Finalisation distincte après acquittement, même UUID et contenu après perte d'acquittement. Six tests ciblés exécutés via environnement JavaScript de session, sans Node natif ni IndexedDB réel : 1A : deux écritures, remise incomplète, snapshot intact, six services ; 1A : réponse acquittée, remise complète ; 1A : refus du mauvais acteur, scénario et remise sans dépôt ; 1A : perte des deux acquittements après commit, puis rejeu exact ; 1A : conflit et isolation de génération ; 1A : dépôt supérieur à 64 Kio accepté, 4 Mio refusés sans écriture. Restent à raccorder le pont et les témoins, puis à exécuter la recette locale.
