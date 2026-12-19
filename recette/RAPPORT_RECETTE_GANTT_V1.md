# Recette technique : Gantt mutualisé V1.0.0

**Date :** 19 décembre 2026  
**Référence :** C² V1.2, arbitrage `b76d9a1c`.  
**Branche :** `feat/gantt-1.0.0`.  
**Statut :** candidat technique, non fusionné, non livré dans D1-01.

## Périmètre

Composant autonome dans `commun/composants/gantt/1.0.0/`, dépendance P2 exacte `gantt` version `1.0.0`, sérialisation JSON text canonique, sélection/désélection souris/tactile/clavier, restauration stricte et silencieuse, thèmes clair/sombre, absence et sélection vide distinctes.

Aucun changement des six interfaces H1, des paquets publiés, du catalogue, de C², de R2D3 ou du NAS. Démonstrateur fictif isolé sous `recette/gantt/` utilisant le connecteur P2 et le transport IndexedDB existants.

## Preuves techniques réalisées

1. `node --test tests/gantt.test.js` : **16/16 réussis** (codec, ordre, déduplication sur sérialisation, sélection vide, validation stricte, identifiants, porteur P2 `input[type=text][hidden]`, restauration silencieuse et effacement).
2. Chromium headless, test de la bibliothèque monté en DOM local : **PASS** clic, deuxième clic pour désélectionner, balayage souris sur trois cases, balayage de désélection, clavier Entrée/Espace, restauration sans événement de sauvegarde, rejet sans effacement d'une valeur invalide, absence, lecture seule.
3. Chromium headless en émulation mobile : **PASS** toucher et balayage continu (CDP touchStart/touchMove/touchEnd), désélection tactile, largeur 375 px, sélection inchangée hors interaction, thèmes clair/sombre par comparaison des styles calculés.
4. Anomalie trouvée et corrigée : le navigateur mobile produisait un clic synthétique de détail zéro après `pointerup`, causant une deuxième bascule. Le gestionnaire de clic ignore désormais tout clic marqué par `PointerEvent.pointerType` ; le clic clavier reste actif. Recette ciblée répétée : PASS.

Ces contrôles de navigateur utilisent le code du composant chargé directement dans un DOM de test. Ils ne constituent pas une recette du démonstrateur complet en HTTP/HTTPS, du serveur NAS ou d'un TP D1-01 réel.

## Critères restant à valider avant intégration D1-01

- Ouvrir le banc `recette/gantt/` sur une URL de recette déployée et vérifier le raccordement réel démonstrateur/hôte P2 : réponse absente, choix, sauvegarde acquittée, relecture après actualisation, sélection vide, suppression de la réponse, remise en lecture seule.
- Deux onglets sur la même génération : conflit explicite et absence d'écrasement silencieux.
- Vérification visuelle et tactile humaine sur PC Firefox clair/sombre et smartphone Firefox sombre, y compris défilement horizontal en dehors des cellules.
- Vérifier sur l'hôte C² réel la résolution locale de la dépendance et le fonctionnement hors Internet. Ce dernier contrôle relève de l'intégration C², pas de la recette générique Atelier-TP.

**Décision demandée :** revue technique du candidat sur branche, puis autorisation de publication de recette. Ne pas considérer V1.0.0 ni D1-01 comme définitivement validés avant les tests manquants.

## Correction des confirmations du banc

Les trois confirmations natives (changement de génération avec modifications, relecture avec modifications, remise fictive) utilisent désormais `confirmC2` et la feuille de style officielle de la distribution R2D3 30.1.0, comme AT05. Aucun dialogue natif de secours : une indisponibilité du module interrompt l'opération et affiche une erreur. La dépendance concerne uniquement le banc de recette, pas la bibliothèque Gantt. Contrôle statique effectué ; validation navigateur des boutons Annuler/Confirmer et des thèmes encore à réaliser.

## Résultats complémentaires du 19 décembre 2026

Candidat technique `8a0009dc4460efa62ddf765e2a839fa7ea76fc3c` : [CI 50479290200](https://github.com/chaoli22000bzh/Atelier-TP/actions/runs/50479290200) terminée success ; étapes Node (Gantt, P2, AT04, AT05) et Chromium banc complet success, vérifiées via API GitHub. Publication temporaire isolée sur main au commit `4b240f78e0355073aafcdbb013c33dd68071a6f5` : répertoire recette-gantt-8a0009dc, chemins relatifs adaptés pour ce banc uniquement.

Recette humaine : H01 balayage souris sélection/désélection PASS ; H02 sauvegarde et actualisation PC PASS ; H03 annulation modale C² PASS ; H04 remise fictive et lecture seule PASS ; H05 thème clair PC PASS ; H06 balayage tactile smartphone sombre PASS ; H07 sauvegarde et actualisation smartphone PASS. Les sept résultats ont été explicitement validés par l'enseignant.

Recette Atelier-TP terminée, candidat soumis au coordinateur pour validation formelle. Aucune fusion du composant dans main ni intégration D1-01 autorisée à ce stade. Résolution locale de la dépendance et fonctionnement hors Internet sur C² réel restent du ressort de l'intégration C². Nettoyage du répertoire temporaire après arbitrage.
