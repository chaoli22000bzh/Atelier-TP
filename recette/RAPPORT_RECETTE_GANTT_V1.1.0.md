# Rapport définitif de recette - Gantt V1.1.0

Date : 20 décembre 2026
Statut : validé et publié
Référentiel : C² V1.4
Dépôt : chaoli22000bzh/Atelier-TP

## Traçabilité

- Branche candidate : feat/gantt-1.1.0
- SHA technique : fc163e2efda80552699f6be5064482942d6d23e6
- SHA de recette Chromium : ee313eb
- SHA de fusion : 6a34c9da008f91ef66cde7bd5f5bfc3fc9b405bc
- SHA après nettoyage : 720b8872f41a7b5c06bc1705e4f2d4078564a3a7

## Périmètre fonctionnel

- Conservation du mode coches et du JSON V1.
- Mode tâches et JSON V2.
- Placement, remplacement et effacement.
- Balayage bidirectionnel et rétroplanning.
- Colonnes verrouillées.
- Restauration silencieuse et lecture seule.
- Contrats P2/H1 inchangés.

## Résultats

| Recette | Résultat |
|---|---|
| Node | 12/12 PASS |
| Chromium clair et sombre | 24/24 PASS |
| Contrôles humains | 8/8 PASS |
| Total | 44/44 PASS |

Résultats confirmés par Charles.
Le décompte Chromium a été vérifié dans le journal
GitHub Actions existant par Charles.

## Contrôles Chromium

C01 Placement
C02 Remplacement
C03 Effacement
C04 Balayage chronologique
C05 Balayage inverse
C06 Verrouillage
C07 JSON V2 et événements P2
C08 Restauration silencieuse
C09 Lecture seule
C10 Compatibilité V1
C11 Annulation de geste simulée
C12 Clavier

Chaque contrôle est exécuté en thème clair et sombre.

## Contrôles humains

H01 Placement : PASS
H02 Remplacement : PASS
H03 Effacement : PASS
H04 Balayage chronologique : PASS
H05 Balayage inverse : PASS
H06 Verrouillage : PASS
H07 Thème clair : PASS
H08 Thème sombre : PASS

## Décision normative

C² normalisation TP valide la conformité V1.4.
La réserve documentaire Chromium est levée.
Fusion, publication et intégration D1-01 autorisées.
Publication définitive vérifiée par Charles.
Publication temporaire supprimée.

## Distribution

Dépendance exacte : gantt 1.1.0
Emplacement : commun/composants/gantt/1.1.0/
Archive : dist/gantt-1.1.0.zip
Empreinte : dist/gantt-1.1.0.zip.sha256

URL de recette définitive :
https://chaoli22000bzh.github.io/Atelier-TP/commun/composants/gantt/1.1.0/recette.html

## Réserve

La recette sur NAS réel reste à effectuer.
Le banc autonome ne constitue pas une preuve
d'intégration effective de l'hôte C² et de H1.

Aucun rejeu ni changement fonctionnel lors de l'archivage.