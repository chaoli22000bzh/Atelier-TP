# AT05 : préparation du raccordement R2D3
**Destinataire : ChatGPT R2D3-TP-V01**  
16 décembre 2026. Lot préparatoire ; aucune mise en œuvre provisoire V29.

## 1. Références et étude
- [Référentiel unique](https://github.com/chaoli22000bzh/C2/blob/main/docs/REFERENTIEL_UNIQUE_TP_C2.md), blob 5c3142478ffa4a87f656c9ac2a8018c65770f79c : H1 désormais intégré, versions de distribution exactes, pas de plages ni de latest, six services.
- [Contrat V30](https://github.com/chaoli22000bzh/C2/blob/main/docs/CONTRAT_TECHNIQUE_AUTONOMIE_R2D3_V30.md), blob 608bf1ce344da4b2cfdb961dfccccca0c59fcd2c : source canonique R2D3, distribution générée immuable et manifeste officiel, aucun graphe Lab obligatoire. Chemin/version définitifs à confirmer.
- [Livraison H1](https://github.com/chaoli22000bzh/C2/blob/cf7179e1dad76c532874831345a200ed76d1865b/docs/LIVRAISON_TECHNIQUE_H1.md), façade source au blob 4004dae5460bb701a841eddf5fa890866dd3dc90.
- V29 : [SHA de base](https://github.com/chaoli22000bzh/R2D3/tree/527e934142b379ccbf8578fdf258b527676b2cf3), lecture de index.html, src/general-app-v28.js, src/general-park-v28.js, src/functional-host-v26.js, src/general-profiles-v27.js, scénario de convergence et fixture hosted-v27.

V29 lance son application autonome via index.html et general-app-v28.js ; importmap et ressources relatives src/vendor. start(mode,raw) est interne et le démarrage hors démonstration est empty. Le paramètre parc appartient au mode démo, pas à une API de lancement de scénario arbitraire. preparePark et autonomousDefinition traitent les états assembly/functional natifs ; createFunctionalHost accepte scenario, scope, getContext, clock, initialUsers et d3.initialTickets, mais n'est pas un montage public de toute l'interface générale. Export et restauration fonctionnels contrôlent save.export et save.restore. Ne pas contourner le rôle technicien.

## 2. Développements réalisés
- Registre local autorisé vide ; résolution exacte, refus de doublon, version absente, chemin illicite et entrée non approuvée.
- Préparation du scénario JSON du paquet, chemin de l'entrée commune, mutualisation de l'import ESM par version/provenance si ce type d'entrée est fourni ; copie JSON par appel. Adaptation navigateur distincte, non raccordée. Aucun moteur embarqué ni appel V29/V30. Registre interne non normatif, non substitué au manifeste officiel.
- Façade H1 exacte et transport fictif lecture seule ; six signatures, capacités annoncées uniquement getContext/loadWork, refus des quatre opérations restantes. Aucun faux dépôt ni résultat de preuve.
- Deux brouillons R2/D3, scénarios assembly natifs préparés à partir d'une fixture existante, initialisation D3 séparée et parcours de recette. Pas de version officielle inventée ni inscription au catalogue. Voir [témoins](at05/README.md).
- Aucun changement de l'accueil, de la consultation, du catalogue pédagogique, du paquet R1 ni des fichiers d'autres dépôts.

## 3. Contrôles effectués
- version exacte : réussi
- registre réel vide : réussi
- aucune substitution : réussi
- doublon registre : réussi
- distribution non approuvée : réussi
- chemin hors distribution : réussi
- origine externe refusée : réussi
- scénario hors paquet : réussi
- instance inconnue : réussi
- résolution et chemins : réussi
- JSON non objet : réussi
- mutualisation sans partage du JSON : réussi
- entrée HTML non assimilée à ESM : réussi
- H1 surface exacte : réussi
- H1 contexte fictif et capacités : réussi
- H1 quatre opérations indisponibles : réussi
- H1 contexte non fictif refusé : réussi
- brouillon R2-TEMOIN : réussi
- brouillon D3-TEMOIN : réussi

Bilan : 19/19 contrôles JavaScript réalisés en environnement d'exécution de la session sur les fonctions écrites et la façade H1 récupérée. Les limites structuredClone et URL de cet environnement ont conduit à séparer les fonctions pures de la couche navigateur ; pas de prétention à un test navigateur. Le namespace ESM de test est un double, pas R2D3. Les scénarios sont contrôlés structurellement uniquement ; aucun moteur ni navigateur exécuté. Une suite Node complémentaire est publiée (npm test), non exécutée sur checkout GitHub. Les tests existants P2 et le catalogue ne sont pas modifiés ; le verrou historique reste en place. Le résolveur exige les versions H1 exactes indépendamment du contrôle P2 historique.

## 4. Proposition transitoire V29 : décision demandée
Utiliser uniquement, si le coordinateur l'autorise, l'application autonome V29 officielle déjà publiée, en dehors du mécanisme de distribution de l'atelier : préparer/importer manuellement les fichiers de parc natifs en contexte de conception administrateur, puis tester sous rôle N1/N2 réel. Ne pas promettre un chargement automatique de scénario, une remise H1 ou une URL immuable de V29. Vérifier la provenance du site au SHA V29 et les dépendances résiduelles Lab avant chaque session ; si le site suit main ou si la dépendance Lab rend la recette non fiable, limiter l'essai à une exploration et ne pas qualifier le TP pour intégration. L'adresse actuelle doit être confirmée par le coordinateur R2D3. Une distribution V29 figée ne peut être fournie que par R2D3 ; aucune copie concurrente dans Atelier-TP.

Cette voie ne modifie aucun paquet, ne crée aucune dépendance d'exécution permanente et n'empêche pas la poursuite de V30. Si une version V29 était déclarée dans un paquet publié, le remplacement par V30 exigerait une nouvelle version de paquet selon H1 ; pas de substitution silencieuse. Préférer garder les deux témoins en brouillon jusqu'au pin V30 officiel. **Aucune activation V29 dans ce lot.**

## 5. Conditions de clôture
1. Obtenir version exacte, SHA, artefact et manifeste officiels V30, empreintes et graphe fermé, point d'entrée de lancement et API d'initialisation du scénario (ou procédure native autorisée).
2. Vérifier les octets et le graphe, enregistrer une seule distribution locale autorisée, raccorder l'entrée réelle sans réécriture métier. Le cache d'import seul ne prouve pas l'isolement des instances ; le recetter avec les deux parcs.
3. Aligner la forme des données H1 et le transport avec l'intégrateur, notamment remise 1A, obtention du snapshot N1/N2, dépôt interne et acquittement. Pas de saveModuleState obligatoire pour 1A.
4. Finaliser les manifestes des témoins avec version exacte, valider scénario et préparation D3 dans le moteur, raccorder au catalogue et à la consultation ; aucun lancement par code TP spécial.
5. Exécuter parcours R2/D3, refus, isolation, provenance, chronologie, ergonomie et absence de Lab ; prouver transfert C² avec même paquet. Exécuter npm test et recette navigateur. La recette intégrée C² appartient à l'intégrateur.

**Avis :** préparation logicielle/documentaire réalisée, AT05 non clôturé ; aucun lancement réel ni remise pédagogique démontrée. AT04 non déclaré terminé. Aucun Codex, aucune modification R2D3/C2-Lab/C².
