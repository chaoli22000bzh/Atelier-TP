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

Les styles d'accueil reprennent les principes visuels de portails-pedagogiques, sans dépendance d'exécution. Pour les composants pédagogiques, consulter le responsable Atelier-TP et attendre une version identifiée et validée ; ne pas les recopier individuellement ni modifier les moteurs. R2D3 V30.1.0 est épinglé par le registre commun. L’hôte de recette 1A utilise le pont officiel et le répertoire frère /R2D3/distribution/portails/30.1.0/ sur la même origine ; ne copier ni moteur ni pont dans les paquets. Un besoin de module ou d'hôte non disponible est signalé, pas contourné.

## 6. Catalogue

L'auteur transmet au responsable le chemin relatif du manifeste et une courte description facultative. Le responsable ajoute l'entrée dans catalogue.json. Le titre, code, famille, version et entrée proviennent de tp.json. Les erreurs sont affichées ; les modules, dépendances et capacités non résolus empêchent le lancement depuis le catalogue. Une carte visible ne constitue pas une validation pédagogique ou une autorisation d'exploitation. La visibilité ne protège pas les fichiers publics. La consultation via les cartes utilise un cadre de navigation propre à l'atelier (consulter.html), qui conserve le lien de retour à l'accueil pendant la consultation et celle des annexes. Ne pas ajouter de lien physique vers l'accueil de l'atelier dans un paquet portable. Ce cadre conserve la consultation AT01-AT03. Le banc AT04 distinct fournit les services H1 fictifs ; il ajoute une liaison générique au DOM original dans le banc, dont la recette humaine AT04 est validée (10/10).

## 7. Recette et livraison

Vérifier JSON, identifiants, champs, références, chemins, fichiers, interactions et annexes ; tester sans dépendance externe obligatoire, PC et smartphone, thèmes clair et sombre. Le contrôle structurel P2 disponible dans assets/js/p2.js ne prouve pas la conformité complète : les contrôles de compatibilité, de DOM exhaustifs, les requêtes externes et la revue humaine des contenus restent nécessaires. Exécuter npm test (Node 20+ sans installation de dépendances) pour les tests du socle lorsque disponible. Les auteurs techniques réalisent les contrôles, Charles ne teste que via URL Pages.

Remettre au responsable : code, version, chemin, branche, SHA, URL, tests effectués, résultats, réserves. Après validation pédagogique, transférer le dossier versionné sans réécriture. La préparation professeur et la recette de production se font dans C². Tant que l'hôte de production ou le module requis manque, marquer le paquet comme non recetté sur ce périmètre. AT04 utilise IndexedDB par navigateur, TP/version/copie/génération fictive ; aucune synchronisation entre appareils. Les brouillons techniques V1 restent hors catalogue ; seuls les paquets natifs V2 générés et prévalidés par le script AT05 pourront être publiés.

## 8. Interdictions

Aucun compte réel, donnée personnelle, corrigé, réponse attendue réservée, grille, barème, note, évaluation, secret ou dépendance au NAS. Aucun contournement des droits R2D3. Aucun recours à Codex pour ce chantier. Les outils de recette ne gèrent que des données fictives. Ne jamais annoncer un contrôle non exécuté comme réussi.

## 9. Candidat AT05 : conception des TP techniques 1A
Déclarer `r2d3` version exacte `30.1.0`, un scénario JSON fonctionnel V2 exporté nativement, H1 API `1` et les seules capacités nécessaires. Le paquet conserve les consignes et les champs P2, sans import de moteur ou transport ni rôle administratif. Le responsable de l'hôte fixe l'acteur N1/N2 actif prévu au lancement. Les deux témoins utilisent la fixture officielle P01-P03, dérivée en deux scopes natifs, avec N1 pour R2 et ticket escaladé vers N2 pour D3. Les brouillons V1 restent les témoins historiques AT04. La génération n'écrase aucun paquet publié.
Le bouton hôte enregistre les réponses, dépose le snapshot natif via le pont, attend l'acquittement fictif, puis finalise via submitWork. La présence d'un dépôt n'est pas une remise complète. Pas de saveModuleState 1B, de téléchargement, de restauration élève, ni de garantie sur les actions non déposées ; une génération déjà remise reste en lecture seule. Les références du dépôt et de la remise sont locales et fictives.
Recette Windows mutualisée : depuis Atelier-TP/main, avec un checkout R2D3 propre au SHA de livraison 30d76a977fdcc6c2a80c34c214b693e53d09296a et Playwright Chromium installé dans R2D3, exécuter `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/prevalidation-at05.ps1 -R2D3Path ..\\R2D3`. L'option `-Publier` ne pousse que les deux paquets générés et le catalogue après succès de toutes les étapes (aucune force). Le script vérifie les 238 fichiers Git, génère les parcs natifs, lance Node puis Chromium via un serveur local de même origine ; arrêt au premier échec. La recette humaine reste accessible à [recette AT05](recette/at05/). Ne pas déclarer un candidat recetté avant les résultats. NAS et sécurité serveur hors périmètre.
