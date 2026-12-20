# Rapport définitif M03 — Fonctionnement hors Internet

Date : 20 décembre 2026. Statut : VALIDÉ ET CLÔTURÉ sur le périmètre local, par le coordinateur R2D-TP-V02 et Charles.

## Références auditées
- C2 : b92c8277e7dc9ee89b5689b20e836aa670f0edf7
- Atelier-TP : 15f586fd10c07867568f8b40cc5dd36a4f53a7e6
- R2D3 : b6b3ff0661690467e74919135bae925d2adced8e
- Distribution : 30.1.0 ; livraison 30d76a977fdcc6c2a80c34c214b693e53d09296a.
- Windows, Node 26.15.1, Edge 159.0.4402.72, Playwright, HTTP local et hôte simulé.

## A1/A2 — Audits statique et dynamique
Inventaire des URL et chargements dynamiques dans les trois dépôts. Aucun besoin Internet indispensable démontré sur le périmètre audité. Les URL documentaires, métadonnées et cas de tests ne constituent pas en elles-mêmes des dépendances d'exécution. Inventaire des annexes non exhaustif ; PHP et GLPI réels non exercés.

## A3 — Recette initiale
425 requêtes locales, zéro requête externe applicative, zéro erreur HTTP ou JavaScript, 27 ERR_ABORTED. Catalogue/D1-01 PASS humain (ancien paquet, sans annexe dans le parcours) ; visualiseur FAIL ; R2D3 intégré FAIL ; Outlook autonome NON TESTÉ. Le viewport du banc a été corrigé avant recette. Les résultats initiaux sont conservés sans réécriture.

## A4 — Levée des anomalies
- A01 : visualiseur PASS humain, détachement et document visible confirmés par Charles. 18 requêtes locales, aucune erreur ni interruption ; 7 connexions externes Edge refusées. Le routage Playwright était la cause probable du défaut initial ; le banc adapté utilise DNS et proxy de refus. Le tableau automatique detached est vide : preuve humaine, non assertion automatique du détachement.
- A02 : manifeste du checkout Windows CRLF : 312ab3c65c656117bfcd041769f94c877c16cffe22a77059451528184717d07f. Empreinte officielle, blob Git et réponse HTTP 200 : feb026cd28fcd7710ba185f6a8e1a01b306339a7d46b8e460a7ee975df9b391e. Lecture des blobs Git sans transformation ; contrôle d'intégrité conservé. R2-TEMOIN PASS humain, 274 requêtes locales, zéro erreur HTTP/JS/externe, 9 interruptions de sondage catalogue.
- Interruptions : les 27 URL initiales correspondent aux mêmes neuf ressources de catalogue, également observées au rejeu ciblé. Le code catalogue.js annule volontairement le corps de la réponse après contrôle (r.body.cancel()). Classification : sondages annulés, non bloquants.
- A03 : Outlook adaptateur G6 sur distribution 30.1.0, 5/5 PASS automatiques : manifeste, compte, lecture, réception injectée, envoi et autoréception. 11 requêtes locales, zéro erreur ou requête applicative externe, 5 connexions externes Edge refusées. Messagerie simulée, pas de serveur SMTP réel ni de recette intégrale de toutes les interfaces Outlook.
- A04 : responsable D1-01 informé. Ancien paquet Mairie avec email.js chargé ; nouveau scénario Archi3D en maquettage. Remplacement après validation des maquettes et mutualisation Outlook prévus par le responsable ; hors M03, aucune modification.

## Conclusion et réserve
Validation définitive locale accordée. Aucun composant, P2 ou H1 modifié. Aucun rejeu pour la clôture, aucune CI distante, aucun connecteur GitHub, aucune publication. La recette NAS réel reste obligatoire avant de conclure à l'autonomie en exploitation : PHP, services réels, droits, persistance, ressources locales et accès depuis les postes élèves restent à vérifier. Les preuves ne constituent pas une recette exhaustive de tous les TP.

## Archivage et reproductibilité
Les scripts sont conservés tels qu'utilisés, y compris A3 corrigé du viewport (historique, non candidat final). Ils supposent les clones dans %USERPROFILE%/Documents/GitHub et Playwright installé dans le dossier local de recette. Ne pas les rejouer pour archiver. Le rapport JSON A02 original n'a pas été téléversé : résultat console consigné ci-dessus et preuve HTTP complémentaire dans Rapport-M03-A4-R2.json. Les scripts lisent les clones locaux ; conserver les SHA de référence pour une éventuelle recette future.

## Directive permanente
Aucun accès au connecteur GitHub, même en lecture, sans autorisation explicite de Charles. Privilégier GitHub directement ou PowerShell, commandes regroupées prêtes à copier-coller. Recettes GitHub Actions déclenchées par Charles si autorisées. Aucun Codex ni Devin sans autorisation. Réponses courtes, analyses non redondantes. Reporter cette directive dans les passations.
