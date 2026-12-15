# Atelier-TP V1 : proposition d'architecture

**Destinataires : ChatGPT R2D3-TP-V01 et Charles**

Date : 15 décembre 2026  
Statut : proposition soumise à validation. L'autorisation de publier ce document ne vaut pas autorisation de développer.

## 1. Étude préalable

Le dépôt Atelier-TP est public, sa branche principale est main, les droits de lecture et d'écriture ont été confirmés et seul README.md était présent lors de l'étude. GitHub Pages est annoncé configuré par Charles : https://chaoli22000bzh.github.io/Atelier-TP/. Aucune recette navigateur n'a encore été effectuée.

Le [référentiel unique des TP C²](https://github.com/chaoli22000bzh/C2/blob/main/docs/REFERENTIEL_UNIQUE_TP_C2.md), V1.0 du 15 décembre 2026, a été lu intégralement (blob 012a1b90f48781eb576ab96636b41d784ec642e1). La structure P2 de tp.json est approuvée. Les précisions H1 sur versions, révisions, erreurs, acquittements et idempotence restent à valider avant implémentation.

Le [portail pédagogique](https://github.com/chaoli22000bzh/portails-pedagogiques) a été étudié : architecture, guide, modèle d'accueil, catalogue, modèles de cartes, styles et inventaire des composants.

Conclusion : ouvrir rapidement un atelier de conception indépendant, sans attendre la totalité des services intégrés.

## 2. Architecture minimale

Site statique HTML/CSS/JavaScript/JSON, sans serveur applicatif, framework supplémentaire, NAS ni compte réel.

- Accueil responsive, quatre rubriques R1, R2, D1 et D3, cartes de TP.
- Catalogue JSON référençant les manifestes des paquets et les seules informations propres à l'affichage.
- Paquets pédagogiques indépendants, versionnés et transférables sans réécriture vers C².
- Hôte commun de recette et résolution mutualisée des composants et distributions selon le contrat final de C2-R2D3-Integration.
- Aucun traitement spécifique à un code de TP dans l'hôte commun.
- Aucun appel obligatoire au portail pédagogique ou à C2-Lab.

## 3. Ergonomie

Reprendre l'identité visuelle du portail existant : bandeau bleu foncé, typographie Arial, cartes illustrées arrondies, pictogrammes, contrastes lisibles et thème automatique selon le navigateur. Trois cartes par ligne sur grand écran, deux sur écran intermédiaire, une sur smartphone (seuils du portail actuel : 1200 et 720 px). Afficher le code, le titre et la version de chaque TP. Les quatre rubriques restent accessibles même si leur catalogue est vide. Afficher discrètement la version de l'atelier. Les exemples de cartes présentés lors de l'étude ne sont pas des TP déjà créés.

## 4. Arborescence proposée

```text
Atelier-TP/
  index.html
  catalogue.json
  README.md
  GUIDE_NOUVEAUX_CHATS.md
  assets/
    css/
    js/
    images/
  commun/
    composants/
    distributions/
    hote/
  tp/
    R1/
    R2/
      R2-10/
        1.0.0/
          tp.json
          index.html
          css/
          js/
          images/
          annexes/
          scenarios/
    D1/
    D3/
  recette/
  tests/
```

Le dossier de version constitue la racine du paquet transférable. Les répertoires optionnels sont créés uniquement selon les besoins. Une paire id/version publiée désigne un contenu immuable ; toute modification impose une nouvelle version. Les fichiers de recette et le catalogue ne font pas partie du paquet.

## 5. Catalogue et conformité P2

Lire le code, le titre, la famille, la version et l'entrée directement depuis tp.json, sans duplication concurrente. Le catalogue reste interne à Atelier-TP ; il ne constitue pas un nouveau contrat de manifeste.

Respecter les douze clés P2 (format, schemaVersion, id, version, title, family, entry, missions, resources, modules, host et dependencies, les deux dernières optionnelles), les identifiants stables, les références explicites, la liaison data-tp-field et les types de champs prévus. Les paquets sans champs de réponse ou sans module sont valides. Distinguer réponse absente, chaîne vide et booléen false. required n'interdit jamais de conserver un travail incomplet.

Contrôler la structure, les références, les chemins relatifs confinés au paquet et l'existence des ressources. Les contrôles de compatibilité et de capacités dépendant de H1 ne seront activés qu'après validation du contrat technique. Ne pas déclarer un paquet intégralement prêt à intégrer tant que ces contrôles et les recettes applicables ne sont pas démontrés. Ne pas coder dans les paquets des chemins physiques vers les composants communs.

## 6. Composants identifiés

| Source du portail | Réutilisation envisagée |
| --- | --- |
| portails/commun/modele.html | Identité visuelle de l'accueil |
| portails/commun/assets/portails-cartes-commun.css | Cartes, responsive et thème sombre |
| cartes/modeles.json | Inspiration pour les cartes |
| ressources/shared/assets/cours-commun.css | Présentation pédagogique |
| ressources/shared/assets/cours-barre.css et cours-barre.js | Navigation, après contrôle |
| ressources/coursprint/v1 | Impression si nécessaire |
| ressources/qcmcore/v1 | Selon besoin et compatibilité |
| ressources/diagcore/ et ressources/_shared/diagcore/ | Selon besoin, version et compatibilité |

Sources : [architecture](https://github.com/chaoli22000bzh/portails-pedagogiques/blob/main/ARCHITECTURE.md), [guide](https://github.com/chaoli22000bzh/portails-pedagogiques/blob/main/GUIDE_NOUVEAUX_CHATS.md), [ressources](https://github.com/chaoli22000bzh/portails-pedagogiques/tree/main/ressources).

Les éléments retenus seront des copies locales identifiées, après vérification de leur provenance, droits de réutilisation et dépendances. Aucun changement dans le dépôt source. Ne pas importer de corrigé ni de logique de correction.

## 7. Travail simultané

Proposition : une branche autorisée par chat auteur, un paquet attribué par le coordinateur. Les auteurs ne modifient que leurs propres fichiers. Le responsable Atelier-TP centralise les changements du catalogue, des composants communs et les intégrations successives de candidats sur main pour recette Pages. Aucune création de branche, fusion ou publication sans autorisation correspondante. Relire le référentiel courant au démarrage de chaque mission ; signaler anomalies et besoins transversaux au coordinateur, sans modifier un moteur commun.

La livraison indique le chemin du paquet, le code, la version, le SHA, l'URL de recette, les résultats effectifs et les réserves. Après validation pédagogique, transférer le dossier versionné sans réécrire les missions, ressources ni interactions.

## 8. Périmètres immédiats et différés

| Fonctionnalité | Faisabilité |
| --- | --- |
| Accueil, rubriques, cartes, catalogue, thèmes | Immédiate après autorisation |
| Versionnement, modèle de paquet et contrôles structurels P2 | Immédiate après autorisation |
| Guide, navigation, annexes et recette Pages | Immédiate après autorisation |
| Résolution effective de dépendances et compatibilité | Contrat H1 à valider |
| Six services d'hôte et export fictif de recette | Contrat final et implémentation de l'intégrateur |
| Distribution autonome R2D3 | Chantier V30 |
| Remise pédagogique N1/N2 | Intégrateur et preuve de faisabilité |

Le [contrat d'autonomie V30](https://github.com/chaoli22000bzh/C2/blob/main/docs/CONTRAT_TECHNIQUE_AUTONOMIE_R2D3_V30.md) prévoit une distribution publique versionnée. Les [rapports M01](https://github.com/chaoli22000bzh/C2/blob/main/docs/SUIVI_AUTONOMIE_R2D3_V30_M01.md) et [M02](https://github.com/chaoli22000bzh/C2/blob/main/docs/SUIVI_AUTONOMIE_R2D3_V30_M02.md) annoncent G1 et G2 réussies sur les candidats distincts ; convergence et distribution finale non attestées. Ne pas fabriquer une distribution concurrente ni utiliser une version main mouvante déguisée en version figée. Ne pas inventer d'API ou annoncer une remise fonctionnelle non disponible.

## 9. Guide opérationnel

GUIDE_NOUVEAUX_CHATS.md couvrira :
1. Mission et périmètre autorisé.
2. Organisation des répertoires.
3. Règles GitHub et travail simultané.
4. Création d'un paquet conforme P2.
5. Composants et distributions communs.
6. Inscription au catalogue.
7. Recette, versionnement et livraison.
8. Interdictions et protection des données.

Le guide est opérationnel, non normatif, et renvoie au référentiel unique de C².

## 10. Lots proposés et recette

| Lot | Périmètre |
| --- | --- |
| AT01 | Accueil, rubriques, cartes, catalogue, thèmes, arborescence |
| AT02 | Modèle de paquet P2, contrôles structurels, guide |
| AT03 | Publication et recette GitHub Pages, ouverture aux concepteurs |
| AT04 | Raccordement au contrat définitif de l'hôte |
| AT05 | Raccordement à la distribution officielle R2D3 et recette technique |

AT01 à AT03 peuvent démarrer sans attendre AT04 et AT05. Contrôler les chemins sous /Atelier-TP/, les quatre rubriques, la lecture des manifestes, les liens, l'affichage des versions, les erreurs explicites, le responsive et les deux thèmes. Charles ne réalise que les recettes pédagogiques via les URL publiées, aucun test local. Préparer progressivement les trois témoins du référentiel (R1 ou D1 classique, R2 technique sans obligation de réponse, D3 sous rôle N1/N2), sans prétendre recetter les services non disponibles.

## 11. Restrictions et décision attendue

Aucun compte élève réel, donnée personnelle, corrigé, réponse attendue cachée, barème, note, évaluation, secret ou dépendance au NAS, y compris dans les branches et l'historique publics. Aucun changement de C², R2D3, C2-Lab ou du portail pédagogique. Aucun recours à Codex. L'atelier ne doit pas devenir un second C².

L'étude est terminée ; les choix d'arborescence, de catalogue, de branches, d'ergonomie et de lots restent des propositions. Le présent document est la seule écriture autorisée à ce stade. Aucune réalisation applicative ni recette navigateur n'a été effectuée.

**Décision demandée :** validation par ChatGPT R2D3-TP-V01 puis autorisation de Charles pour réaliser AT01 à AT03. AT04 et AT05 restent conditionnés par les décisions de l'intégrateur et la distribution officielle R2D3.
