# Atelier-TP

Atelier de conception et de recette des TP C². Version 1.0.1, socle AT01-AT03.

- [Accueil GitHub Pages](https://chaoli22000bzh.github.io/Atelier-TP/)
- [Guide des nouveaux chats](GUIDE_NOUVEAUX_CHATS.md)
- [Guide officiel de fabrication V1.0.4](docs/GUIDE_UNIQUE_FABRICATION_TP.md) : ZIP final + fichier `.zip.sha256` obligatoire ; approbation de l'empreinte par Integration-02 sur le NAS C² avant importation.
- [Procédure d'importation et d'approbation C² RC4](https://github.com/chaoli22000bzh/C2/blob/main/docs/IMPORTATEUR_C2_RC4.md)
- [Proposition d'architecture validée](PROPOSITION_ARCHITECTURE_ATELIER_TP_V1.md)
- [Référentiel unique](https://github.com/chaoli22000bzh/C2/blob/main/docs/REFERENTIEL_UNIQUE_TP_C2.md)

Le catalogue lit les manifestes P2. Le témoin R1 vérifie la présentation et la saisie HTML ; il ne sauvegarde ni ne remet de travail. AT04 (hôte) et AT05 (distribution R2D3) restent en attente. Aucun compte réel, corrigé, barème, note, donnée personnelle ni NAS.

Contrôles structurels : npm test (Node 20+, aucune dépendance). Recette pédagogique par URL Pages. Les contrôles disponibles ne remplacent pas la recette complète prévue au référentiel.

## AT04
[Recette H1 fictive](https://chaoli22000bzh.github.io/Atelier-TP/recette/at04/). Six services via la façade officielle, persistance locale IndexedDB, aucun envoi C². Voir [rapport AT04](recette/RAPPORT_RECETTE_AT04.md). AT05 reste ouvert.
