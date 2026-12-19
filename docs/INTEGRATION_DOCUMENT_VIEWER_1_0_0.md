# Intégration du visualiseur C² document-viewer 1.0.0

Destinataires : responsable Atelier-TP, responsable d'intégration C² et auteurs des futurs TP.

## Livraison candidate

- Source unique logique : composant `document-viewer@1.0.0`.
- Artefacts identiques dans les branches `feat/document-viewer-1.0.0` de `Atelier-TP` et `C2` :
  `commun/composants/document-viewer/1.0.0/viewer.mjs`,
  `viewer.css`, `README.md`.
- Les fichiers ont été relus après publication : empreintes Git des blobs identiques entre dépôts.
- Base historique : visualiseur de C² R2-10, fenêtre de D3-01. Aucune dépendance vers D3-01, D3-02 ou D3-03.
- Ne pas réécrire les TP existants ; ne jamais remplacer un paquet publié à identité/version égales.

## Instructions à Atelier-TP

1. Vérifier la branche et le SHA du composant, puis le rapprocher de la branche C². Ne pas développer un second visualiseur.
2. **Réalisé (M01B)** : `document-viewer@1.0.0` est inscrit dans le registre de `assets/js/composants-p2.mjs` avec `viewer.mjs` et `viewer.css`. Le résolveur refuse toute autre version ou tout autre type (`1.0.1`, `1`, `module`…).
3. **Réalisé (M01B)** : `mountHostComponents({doc, packageBase, components})`, exporté par le même module, charge `viewer.css` dans le document du paquet, importe `viewer.mjs`, vérifie `DOCUMENT_VIEWER_VERSION === "1.0.0"` puis appelle `createDocumentViewer({root: doc, baseUrl: racineDuPaquet})`. `packageBase` est l'URL du manifeste ou de la racine du **paquet**, jamais celle de l'hôte. Il retourne `{destroy}` qui détruit le visualiseur et retire la feuille de styles. Les composants qui se chargent eux-mêmes (Gantt) ne sont pas concernés.
4. **Réalisé (M01B)** : `recette-p2.mjs` appelle `mountHostComponents` après le montage du paquet et `destroy()` à la fermeture de la page. Un paquet sans dépendance `document-viewer` (D1-01) n'est pas modifié. Ne pas faire de demande H1 pour ouvrir une annexe. Pour les iframes, utiliser le document du paquet uniquement si l'hôte a la possibilité légitime d'y accéder.
5. Pour les nouveaux TP validés, déclaration P2 : `{"id":"document-viewer","type":"component","version":"1.0.0"}` dans `dependencies`. Dans le HTML du paquet : bouton `data-c2-document="annexes/schema.webp"`. Les fichiers restent relatifs à la racine du paquet.
6. Préserver les données de l'élève : le composant ne doit ni modifier un champ `data-tp-field`, ni déclencher `saveAnswer`, ni recharger l'iframe. Il n'ajoute pas de septième méthode H1.
7. Exécuter la recette ciblée README sur PC clair/sombre et navigation clavier, tablette et smartphone ; contrôler le blocage des popups et le retour du focus. Vérifier les deux domaines d'hébergement indépendamment, puis le mode NAS hors Internet.

## Contraintes

- Image agrandie au format WebP, sur la même origine et sous la racine du paquet ; pas de PNG.
- Les PDF ne sont pas interprétés par ce composant : l'accès natif à un PDF reste un autre mode de consultation.
- La fenêtre indépendante est créée depuis un clic. Le navigateur peut la bloquer ou l'ouvrir dans un onglet ; le dialogue reste le repli.
- La copie de C² doit être une distribution **strictement identique** au composant versionné ; aucun fork fonctionnel.
- Aucune mise en production ni mise à jour de `main` n'est autorisée par cette livraison.

## Banc de recette

- Page : `recette/document-viewer/` (H01 à H05 rappelés en tête de page), avec sélecteur de thème Système/Clair/Sombre et bouton « Nouvelle copie fictive ».
- Paquet fictif hors catalogue : `recette/document-viewer/paquet/1.0.0/` (`DV-TEMOIN`), deux annexes WebP et quatre boutons de refus attendus (document absent, chemin hors paquet, URL externe, format non WebP).
- Les réponses sont enregistrées par la façade H1 et le transport fictif IndexedDB existants ; aucune donnée réelle.
- Test Node : `tests/document-viewer.test.js` (résolution exacte, fichiers présents, absence d'URL externe et de dépendance D3).
- Tests navigateur : `tests/playwright/document-viewer.m01c.mjs`, hors `npm test` (Playwright non installé dans le dépôt). Lancer depuis un dossier où `playwright` est installé, serveur local actif : `BASE_URL=http://localhost:8080/Atelier-TP/ C2_DIR=<chemin C2> node <chemin>/tests/playwright/document-viewer.m01c.mjs`.

## Corrections M01A (composant 1.0.0, non publié sur `main`)

- Document absent ou illisible : message « Ce document est indisponible ou non autorisé. » au lieu d'une image cassée sans explication.
- Fenêtre indépendante : couleurs reprises du dialogue (thème clair ou sombre de l'hôte) au lieu d'un thème sombre imposé.
- Clavier : zone du document atteignable par Tab et défilable par les flèches ; boutons − et + nommés « Réduire » et « Agrandir ».

## État de validation (19 décembre 2026)

- Contrôle de syntaxe du module publié par analyseur JavaScript : PASS.
- Inspection statique des gardes de même origine, confinement, focus, Escape, popup, repli et absence de persistance : PASS.
- Identité des 3 blobs Atelier-TP/C² : PASS.
- Tests Node (`npm test`) : PASS, dont `tests/document-viewer.test.js`.
- Tests Playwright M01C T01 à T19 (`tests/playwright/document-viewer.m01c.mjs`, Chromium et Firefox) : **37 PASS, 0 FAIL** ; détail et réserves dans le rapport C² `docs/RAPPORT_R2D_TP_V02_DOCUMENT_VIEWER.md`, section 6.
- Recette humaine H01 à H05 : **validée par Charles** le 19 décembre 2026 (fenêtre indépendante confirmée dans Firefox).
- NAS : **NON EFFECTUÉ**.
