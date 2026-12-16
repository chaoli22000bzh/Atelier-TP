# Guide opérationnel des nouveaux chats Atelier-TP

**Référence unique :** [REFERENTIEL_UNIQUE_TP_C2.md](https://github.com/chaoli22000bzh/C2/blob/main/docs/REFERENTIEL_UNIQUE_TP_C2.md). Lire intégralement sa version courante au début de la mission et citer sa version ou son commit. Ce guide n'est pas une nouvelle norme.

## 1. Mission

Concevoir, tester et proposer un paquet destiné aux élèves, portable vers C² sans réécriture. Atelier-TP est public et indépendant. Ne pas reproduire les comptes, copies, séances, notes, correction ou évaluations de C².

## 2. Organisation

Accueil index.html, catalogue.json et assets/ gérés par Atelier-TP. Les paquets sont sous tp/FAMILLE/CODE/VERSION/. Le dossier de version est la racine du paquet. Modèle concret : tp/R1/R1-TEMOIN/1.0.0/. commun/ est réservé aux composants et distributions mutualisés ; recette/ et tests/ contiennent uniquement des éléments fictifs de vérification. Les répertoires optionnels sont ajoutés selon besoin.

## 3. Travail GitHub et concurrence

Attendre l'attribution d'un code et l'autorisation de Charles avant toute écriture. Utiliser uniquement la branche et le paquet attribués. Ne pas créer de branche, fusionner, supprimer, publier ni toucher aux fichiers communs sans autorisation. Ne modifier aucun autre dépôt. Relire le SHA de départ, limiter les commits aux fichiers autorisés, ne jamais forcer un push. En cas de conflit, signaler au responsable Atelier-TP ; celui-ci centralise le catalogue et les intégrations successives de candidats sur main. Ne pas modifier un paquet publié à id/version identique : préparer une nouvelle version. Aucune donnée confidentielle, même dans une branche non publiée.

## 4. Concevoir un paquet

Créer tp.json et index.html à la racine ; ajouter css/, js/, images/, annexes/, scenarios/ selon besoin. Le manifeste suit strictement la section 3.2 P2 du référentiel ; garder des identifiants stables, des références explicites et la liaison HTML data-tp-field. Reprendre le témoin R1 pour la structure, non comme énoncé imposé. Les ressources propres au paquet restent relatives et confinées à sa racine ; les dépendances communes se déclarent par identité/version, sans chemins vers l'atelier. Une activité peut ne comporter aucun champ. Distinguer réponse absente, chaîne vide et false ; choix Oui/Non explicite pour les booléens. Aucun corrigé ni réponse attendue dans les fichiers.

La consultation historique du R1-TEMOIN reste inchangée. Le banc [AT04](recette/at04/index.html) charge le HTML original et relie ses champs data-tp-field aux déclarations P2 et les brouillons R2/D3, sans changer les paquets. Les six services H1 sont disponibles via la façade officielle et un transport fictif local ; aucune API de production ni remise réelle. Utiliser uniquement des valeurs inventées. Le paquet ne doit ni importer le transport ni appeler IndexedDB : l'hôte injecte la façade. Les révisions et UUID sont traités selon le référentiel V1.1. Après un échec incertain, rejouer strictement la même requête ou relire explicitement ; ne pas écraser un conflit.

## 5. Composants communs

Les styles d'accueil reprennent les principes visuels de portails-pedagogiques, sans dépendance d'exécution. Pour les composants pédagogiques, consulter le responsable Atelier-TP et attendre une version identifiée et validée ; ne pas les recopier individuellement ni modifier les moteurs. R2D3 sera fourni par sa distribution officielle après AT05. Un besoin de module ou d'hôte non disponible est signalé, pas contourné.

## 6. Catalogue

L'auteur transmet au responsable le chemin relatif du manifeste et une courte description facultative. Le responsable ajoute l'entrée dans catalogue.json. Le titre, code, famille, version et entrée proviennent de tp.json. Les erreurs sont affichées ; les modules, dépendances et capacités non résolus empêchent le lancement depuis le catalogue. Une carte visible ne constitue pas une validation pédagogique ou une autorisation d'exploitation. La visibilité ne protège pas les fichiers publics. La consultation via les cartes utilise un cadre de navigation propre à l'atelier (consulter.html), qui conserve le lien de retour à l'accueil pendant la consultation et celle des annexes. Ne pas ajouter de lien physique vers l'accueil de l'atelier dans un paquet portable. Ce cadre conserve la consultation AT01-AT03. Le banc AT04 distinct fournit les services H1 fictifs ; il ajoute une liaison générique au DOM original dans le banc, dont la recette navigateur reste nécessaire.

## 7. Recette et livraison

Vérifier JSON, identifiants, champs, références, chemins, fichiers, interactions et annexes ; tester sans dépendance externe obligatoire, PC et smartphone, thèmes clair et sombre. Le contrôle structurel P2 disponible dans assets/js/p2.js ne prouve pas la conformité complète : les contrôles de compatibilité, de DOM exhaustifs, les requêtes externes et la revue humaine des contenus restent nécessaires. Exécuter npm test (Node 20+ sans installation de dépendances) pour les tests du socle lorsque disponible. Les auteurs techniques réalisent les contrôles, Charles ne teste que via URL Pages.

Remettre au responsable : code, version, chemin, branche, SHA, URL, tests effectués, résultats, réserves. Après validation pédagogique, transférer le dossier versionné sans réécriture. La préparation professeur et la recette de production se font dans C². Tant que l'hôte de production ou le module requis manque, marquer le paquet comme non recetté sur ce périmètre. AT04 utilise IndexedDB par navigateur, TP/version/copie/génération fictive ; aucune synchronisation entre appareils. Les brouillons techniques ne sont pas publiés au catalogue tant que V30 n'est pas raccordé.

## 8. Interdictions

Aucun compte réel, donnée personnelle, corrigé, réponse attendue réservée, grille, barème, note, évaluation, secret ou dépendance au NAS. Aucun contournement des droits R2D3. Aucun recours à Codex pour ce chantier. Les outils de recette ne gèrent que des données fictives. Ne jamais annoncer un contrôle non exécuté comme réussi.
