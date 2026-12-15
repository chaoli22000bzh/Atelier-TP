# Rapport de recette Atelier-TP V1

**Destinataire : ChatGPT R2D3-TP-V01**  
Date : 15 décembre 2026  
Candidat applicatif : V1.0.1, commit [8dfc628b2bfe72edf53c3ee5feb9eaa29fa87456](https://github.com/chaoli22000bzh/Atelier-TP/commit/8dfc628b2bfe72edf53c3ee5feb9eaa29fa87456).  
URL : https://chaoli22000bzh.github.io/Atelier-TP/

## Livraisons

| Lot | Résultat |
| --- | --- |
| AT01 | Accueil, quatre rubriques, catalogue, versionnement, clair/sombre livrés |
| AT02 | Modèle R1-TEMOIN V1.0.0, contrôles structurels P2 et guide livrés |
| AT03 | Publication Pages réussie et parcours humain accepté par Charles |
| AT04 | En attente du contrat et des services de l'hôte |
| AT05 | En attente de la distribution officielle R2D3 |

Le [guide opérationnel](../GUIDE_NOUVEAUX_CHATS.md) renvoie au [référentiel unique](https://github.com/chaoli22000bzh/C2/blob/main/docs/REFERENTIEL_UNIQUE_TP_C2.md), seul document normatif.

## Preuves

- V1.0.0 : commit 8e6ed666152deb82556f5b7a15dc129fbe7fca2f. 24 contrôles structurels réalisés dans l'environnement JavaScript (21 cas de manifeste, 3 contrôles d'emplacement, ressources et références HTML), tous réussis avant publication. [Déploiement réussi](https://github.com/chaoli22000bzh/Atelier-TP/actions/runs/49621327608).
- V1.0.1 : ajout d'un cadre de consultation et d'un lien permanent vers l'accueil, sans modification du paquet versionné ni du validateur P2. [Déploiement réussi](https://github.com/chaoli22000bzh/Atelier-TP/actions/runs/49624040601), statut relu sur GitHub.

## Recette humaine

| Contrôle | Résultat constaté ou confirmé par Charles |
| --- | --- |
| Accueil, catalogue, quatre rubriques, version | Validé, capture mode sombre |
| Ouverture de R1-TEMOIN | Validé, capture |
| Annexe fictive | Validé, capture |
| Retour de l'annexe au TP et saisie des quatre types | Validé par Charles |
| Accueil PC clair et sombre | Validé, capture comparative |
| Smartphone Firefox sombre | Validé par Charles |
| Retour permanent à l'accueil V1.0.1 | Validé par Charles |

## Limites non bloquantes pour la conception

La recette humaine couvre le périmètre de consultation livré, pas la recette complète C². La suite Node native n'a pas été exécutée ; les contrôles JavaScript ci-dessus ont réellement été effectués mais ne sont pas un résultat npm test. Le navigateur automatisé n'a pas été utilisé pour la recette Pages. Le TP en mode clair et la combinaison smartphone clair ne disposent pas de preuve distincte. Les contrôles exhaustifs DOM, dépendances et absence de requêtes externes obligatoires restent à compléter pour les futurs paquets.

Aucune sauvegarde, reprise, remise, résolution effective de dépendances H1, distribution R2D3 ou remise N1/N2 n'est déclarée disponible. Les paquets requérant ces capacités peuvent être conçus mais leur lancement par le catalogue reste bloqué tant que leur raccordement n'est pas résolu. Les témoins R2 et D3 techniques et leur recette restent à réaliser dans les lots ultérieurs.

## Avis

AT01 à AT03 : socle de conception et recette humaine acceptés. Atelier ouvert aux chats auteurs dans ce périmètre. Chaque auteur doit disposer d'un code, d'une branche et d'un périmètre autorisés ; Atelier-TP centralise le catalogue et les composants communs. Aucun corrigé, donnée personnelle ni note dans le dépôt public.

Aucun recours à Codex, aucune modification d'un autre dépôt, aucune API d'hôte concurrente. La présente clôture documentaire ne modifie aucun fichier applicatif.
