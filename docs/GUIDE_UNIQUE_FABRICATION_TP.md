# Guide unique de fabrication des TP C²

Version 1.0.6 — responsabilité de l’approbation confiée au chat fabricant. V1.0.5 : intégration de la règle A06 du référentiel C² V1.5 (§3.3 et §8). V1.0.4 : clarification obligatoire de l'approbation des ZIP après l'importation réussie de D1-02 V1.0.0. Outlook R2D3 30.1.3 (V1.0.3) reste la version de référence validée sur NAS. Les règles A02, A04 et A05 validées en V1.0.2 sont conservées. Complète le référentiel C² V1.5 sans le remplacer.

## 1. Responsabilités
Atelier-TP produit le scénario, les champs P2, les associations pédagogiques, les dépendances et le corrigé. Le chat fabricant assure également la vérification finale du ZIP et prépare son approbation dans C² conformément au §8. Integration-02 assure l'importation générique, la résolution locale, la préparation professeur, la persistance, la notation et les historiques. Aucun traitement spécifique à D1-01.

### TP R2 et D3 utilisant le parc R2D3

Pour concevoir une mission sur C² de développement en V29.8, consulter la [matrice technique commune V1.7](https://github.com/chaoli22000bzh/C2/blob/main/docs/MATRICE_TECHNIQUE_R2_D3_V1.7.md). Pour chaque geste évalué, indiquer le code du critère, le rôle, la cible, le champ de preuve et un contre-exemple. Tester à l’écran les gestes marqués « Moteur ». Une preuve absente ou incohérente nécessite une revue manuelle.

**Pour simuler des échanges dans un ticket**, suivre la [matrice V1.8, section Dialogues dans les tickets](https://github.com/chaoli22000bzh/C2/blob/main/docs/MATRICE_TECHNIQUE_R2_D3_V1.8.md#dialogues-dans-les-tickets). Vérifier que le moteur et l'intégration C² prennent en charge la V29.9 avant de proposer cette activité en séance. Préparer une copie du parc avec `d3.dialogues`, les messages successifs, les actions attendues et les preuves de chaque envoi. Réserver les réponses simulées au scénario. Évaluer uniquement les actions et les écrits de l'élève. Un TP sans dialogue conserve son parc actuel.

La V29.8 est installée. La notation reste à valider en séance réelle sur une copie d’essai avec reprise, remise, export pseudonymisé et retour des notes. La V1.3 concerne les anciennes copies V29.4.2. La [V1.6](https://github.com/chaoli22000bzh/C2/blob/main/docs/MATRICE_TECHNIQUE_R2_D3_V1.6.md) reste disponible pour les copies V29.7.

Avec CyberNet 1.0.3, vérifier le rôle et l’état initial du parc embarqué dans chaque TP. Pour P17, utiliser uniquement les fiches ordinaires du service `TP-P17`. Pour N13c et I17, prévoir respectivement les champs texte P2 `n13c` et `i17` si une interprétation ou un diagnostic est demandé. Vérifier le sens de la réponse même si `ecrit_a_verifier` est présent. I23 couvre les rôles administrateur machine ou domaine. Les GPO et délégations avancées restent hors barème.

## 2. Livrables
```text
D1-02-1.0.0.zip
└── D1-02/
    ├── tp.json
    ├── evaluation.json
    ├── index.html
    ├── css/tp.css
    ├── js/tp.js
    ├── images/accueil.webp
    └── annexes/
D1-02-1.0.0.zip.sha256 (séparé, obligatoire)
D1-02-1.0.0-approbation.ps1 (séparé, obligatoire)
D1-02-1.0.0-corrige.md (séparé, privé professeur)
```
Obligatoires : tp.json, evaluation.json, index.html et image d'accueil. CSS, JS et annexes selon besoin. Un seul dossier racine portant le code du TP. Aucun PHP, corrigé ou composant mutualisé dupliqué dans le ZIP élève. Toutes les ressources locales sont déclarées selon P2. Toute modification d'un paquet publié impose une nouvelle version ; ne jamais écraser une ancienne version.


## 3. Manifeste tp.json
Exemple structurel à compléter avec les fichiers référencés. Les identifiants et codes pédagogiques des exemples sont à adapter et vérifier dans C².

```json
{
  "format": "c2-tp",
  "schemaVersion": 1,
  "id": "D1-02",
  "version": "1.0.0",
  "title": "Intitulé du TP",
  "family": "D1",
  "entry": "index.html",
  "missions": [{
    "id": "besoins",
    "title": "Analyser les besoins",
    "activities": [{
      "id": "projet",
      "title": "Présentation du projet",
      "fields": [{"id": "objectif", "label": "Quel est l'objectif ?", "type": "textarea"}],
      "resourceIds": []
    }]
  }],
  "resources": [{"id": "accueil", "path": "images/accueil.webp"}],
  "modules": [],
  "host": {
    "apiVersion": "1",
    "requiredCapabilities": ["getContext", "loadWork", "saveAnswer", "submitWork"]
  },
  "dependencies": []
}
```

Aucune nouvelle clé P2. Références DOM `data-tp-field="besoins/projet/objectif"`, 80 caractères maximum à l'importation. Types admis text, textarea, boolean, singleChoice. Déclarer toutes les ressources hors fichiers structurels.

Les fichiers structurels tp.json, index.html et evaluation.json sont exclus de la liste des ressources. Déclarer exhaustivement les autres fichiers.

## 4. Champs P2
Référence stable mission/activité/champ, unique, limitée à 80 caractères. Types : text, textarea, boolean, singleChoice. Correspondance exacte entre manifeste et DOM ; aucun champ évalué non déclaré. Préserver la distinction entre absence, chaîne vide et false.
```html
<textarea data-tp-field="besoins/projet/objectif"></textarea>
```

Les questions sont numérotées de manière continue sur tout le TP, sans remise à zéro entre les missions. Cette numérotation est uniquement visuelle : les identifiants P2 et les références associées restent inchangés.

Conserver intégralement les possibilités de réponse du document pédagogique original, y compris les choix incorrects. Un élève doit pouvoir se tromper.

## 5. Présentation
Bandeau et image WebP locale. La largeur de l’image d’accueil est alignée sur celle des accordéons, sans déformation et avec conservation des proportions originales. Contexte ouvert au premier accès (contexte commun puis spécifique). Message de Camille si prévu, puis missions. Un titre par accordéon, largeur uniforme, fermeture du précédent à l'ouverture du suivant. Reprise de la dernière mission par copie via M02, sans stockage concurrent. Thèmes clair et sombre, PC, durée cible 2 h. Nombre de missions adapté au scénario ; pour D1, maquette de référence avec trois missions techniques puis Mail à Josh.

**A06 — Repositionnement des accordéons.** À chaque changement de mission ou de section, par clic direct ou bouton de progression, repositionner automatiquement la page en haut de l’accordéon nouvellement ouvert. Cette règle concerne toutes les familles, dans l’atelier et dans C², en thèmes clair et sombre. Préserver les réponses enregistrées et la reprise de navigation par copie. Ce comportement relève de la navigation commune, sans modification de P2/H1.

## 6. Composants communs
Versions exactes, résolution locale, aucun alias latest ni duplication ou modification des composants officiels.

```json
[
  {"id":"gantt","type":"component","version":"1.1.0"},
  {"id":"outlook-r2d3","type":"component","version":"30.1.3"},
  {"id":"document-viewer","type":"component","version":"1.0.0"}
]
```

Déclarer uniquement les dépendances utilisées. Les modules non vides suivent la structure `{ "id": "identifiant", "type": "type-enregistre", "version": "1.0.0" }`. Chaque triplet doit correspondre au catalogue local composants.json. Identifiants de modules uniques. Éviter tout doublon type/id entre modules et dépendances. Aucun module technique futur n'est déclaré validé par cette vérification statique.

### Outlook R2D3
Pour tout nouveau TP comportant Mail à Josh, utiliser exclusivement Outlook R2D3 30.1.3 et son contrat officiel. Anglais B1 : 8 à 10 phrases, une par ligne, un mot attendu par phrase, boîte de 8 à 13 mots non ordonnés, vocabulaire technique du TP, intrus possibles. Aucune messagerie spécifique. Outlook lit l’adresse dans `data-mail-from` sur le conteneur `.c2-outlook-exercise`. Les champs restent P2. Envoyer simule le courriel ; seul Remettre mon travail termine la copie.

La dépendance exacte `outlook-r2d3` 30.1.3 est résolue localement par C² RC4 ; ne pas embarquer de copie du composant dans le ZIP pédagogique. Son adaptateur mutualisé `outlook-p2.mjs` et ses ressources sont servis par le portail C² sous `/r2d3/30.1.3/`. Les versions 30.1.0, 30.1.1 et 30.1.2 restent disponibles pour les TP historiques : aucune substitution ni modification rétroactive des paquets validés. Voir le [catalogue C² RC4](https://github.com/chaoli22000bzh/C2/blob/9f0029434bb339c02fbf94c2eedcc9fc0e4a7519/composants.json) et la [notice d'importation RC4](https://github.com/chaoli22000bzh/C2/blob/main/docs/IMPORTATEUR_C2_RC4.md).
### Gantt
V1.1.0, champ P2 text portant une chaîne JSON canonique. Mode coches V1, mode tâches V2 (ligne, colonne, tâche). Exemple de porteur DOM (déclarer la mission et l'activité correspondantes dans le manifeste) :
```html
<div id="planning"></div>
<input type="text" hidden data-tp-field="organisation/planning/planning">
```
Utiliser exclusivement le codec et l'API officiels ; aucune reconstruction supposée du format JSON. Restauration silencieuse, aucun barème ou corrigé dans le composant. Documentation : https://github.com/chaoli22000bzh/Atelier-TP/blob/main/commun/composants/gantt/1.1.0/README.md
### Visualiseur M01
V1.0.0, annexes locales déclarées, vignettes cliquables et fenêtre détachable. Convertir les documents sources dans les formats acceptés (par exemple pages WebP). Aucun visualiseur spécifique.

## 7. evaluation.json
Une entrée de parts par activité P2 contenant des champs. L’identifiant est la concaténation mission/activité. Employer les codes actifs de la base C². La liste activites comprend la famille. Les codes de subCompetencies proviennent de competences. Les listes sont non vides et sans doublon. Le professeur peut modifier les associations par partie.

```json
{
  "format": "c2-tp-evaluation",
  "schemaVersion": 1,
  "tpId": "D1-02",
  "tpVersion": "1.0.0",
  "activites": ["D1"],
  "competences": ["C04.1"],
  "corrige": "obligatoire",
  "parts": [{"id": "besoins/projet", "subCompetencies": ["C04.1"]}]
}
```

Les deux identités doivent correspondre exactement. Le mode de corrigé vaut `obligatoire` pour D1 et R1, `absent` pour D3 et R2. Les autres familles acceptent également `facultatif`. Le serveur contrôle cette déclaration. Le mode absent masque l’import et désactive la saisie des réponses dans la préparation. La préparation des critères reste disponible. L’importateur retire evaluation.json des ressources servies.

## 8. Approbation par C²
**Étape obligatoire avant toute tentative d'importation, pour tous les TP et toutes les versions.**

1. Le chat auteur fige le ZIP final après les contrôles acquis, calcule son SHA-256 en minuscules et livre le ZIP et le fichier `<nom-du-zip>.sha256` (une ligne : empreinte, deux espaces, nom exact du ZIP). Le corrigé éventuel est livré séparément et en privé. Ne jamais recompresser le ZIP après calcul.
2. Après validation pédagogique et technique, le chat fabricant fournit lui-même un script PowerShell d'approbation prêt à exécuter par Charles, adapté au nom exact du ZIP et à son SHA-256 attendu. Le script recalcule le SHA-256 du ZIP téléchargé, refuse toute divergence, vérifie le registre existant du NAS de développement C² (`\\srvweb\web\C2\approbations.json`), sauvegarde ce registre avant toute écriture, ajoute uniquement l'entrée exacte manquante avec `{"approved":true}`, préserve toutes les entrées existantes et relit le registre pour confirmer l'approbation. En cas d'entrée incompatible ou d'erreur, arrêter sans écraser les approbations existantes. Aucune modification du ZIP, de la base SQL ou du NAS de production.
3. Le chat fabricant accompagne Charles jusqu'à la confirmation de l'approbation effective sur le NAS cible, avant TP → Importer. Il fournit le ZIP, son fichier SHA-256, le script d'approbation et le corrigé éventuel dans la même livraison, avec les commandes d'exécution. Il ne délègue pas cette étape à Integration-02. Sans confirmation effective, distinguer explicitement « paquet livré, approbation en attente » de « paquet approuvé ». Aucun accès direct au NAS sans autorisation.
4. C² vérifie le SHA-256 avant la lecture du manifeste. En cas de « Paquet non approuvé ou métadonnées manquantes. », contrôler d'abord cette entrée. Ne modifier ni le ZIP ni l'importateur pour lever le refus. Un registre présent uniquement sur GitHub ne suffit pas : celui du NAS cible est lu.

Le chat fabricant adapte la procédure PowerShell à chaque ZIP exact : [notice RC4](https://github.com/chaoli22000bzh/C2/blob/main/docs/IMPORTATEUR_C2_RC4.md). Le registre reste hors du ZIP. Exemple historique ; ne pas réutiliser cette empreinte pour un autre paquet.

```json
{
  "2d755aefda3b5876b84233c7d6f866c9b7866cec7011f66b22611734c5599059": {
    "approved": true
  }
}
```

La clé représente le SHA-256 du ZIP exact, en minuscules. Réserver cette entrée aux paquets vérifiés. Conserver les entrées historiques portant activites et competences. Pour les nouvelles versions, seul le fichier evaluation.json fournit ces métadonnées. Tout changement du paquet exige une version supérieure et une nouvelle empreinte.

## 9. Corrigé privé
Fournir au professeur un fichier UTF-8 séparé, nommé par convention `D1-02-1.0.0-corrige.md`. Depuis TP puis Préparer, choisir Importer le corrigé. Le navigateur lit le Markdown, vérifie les valeurs, enregistre les attendus et recharge la préparation. Le fichier reste sur le poste professeur.

```markdown
---
tpId: D1-02
tpVersion: 1.0.0
---

# Corrigé D1-02

## Mission : besoins
### Activité : projet
#### Champ : besoins/projet/objectif

Réponse attendue :

Identifier l'objectif principal du projet.

Critères :

Objectif correctement identifié. Reformulations pertinentes acceptées.
```

Respecter l’ordre de l’en-tête et les intitulés exacts. Le titre et les intertitres de mission et d’activité sont indicatifs. Chaque référence complète P2 apparaît exactement une fois sous `#### Champ : `. Le texte suit la ligne `Réponse attendue :`. La ligne facultative `Critères :` ouvre une note regroupée avec sa référence dans les critères de la partie. Réserver les lignes de titres Markdown à la structure. Les références inconnues, dupliquées, manquantes, les valeurs vides et les divergences de version provoquent un refus.

Pour text et textarea ordinaires, saisir du texte UTF-8. Pour toute valeur structurée (y compris Gantt, malgré son type P2 text) ou non textuelle encadrer le JSON avec trois accents graves, le mot json en minuscules et une fermeture sur sa propre ligne. Exemples indépendants de valeurs après la ligne de réponse.

Boolean

```json
false
```

SingleChoice utilise la valeur stable de options[].value.

```json
"workstation"
```

Gantt utilise le type P2 text. Encoder la chaîne canonique renvoyée par encodePlanning comme une chaîne JSON. Le composant monté fournit les lignes, les colonnes, les tâches et les verrouillages. Le codec officiel contrôle le décodage et le réencodage à l’identique.

```json
"{\"format\":\"c2-gantt-cells\",\"version\":2,\"cells\":[]}"
```

Pour tout autre composant structuré, utiliser son format officiel compatible avec le type P2. La prise en charge d’un futur codec nécessite une vérification dédiée. Outlook lit l’adresse dans data-mail-from sur le conteneur .c2-outlook-exercise. Les exercices conservent leurs champs P2. Le bouton Envoyer simule le courriel. Seul Remettre mon travail termine la copie élève.

Le corrigé et les métadonnées privées ne doivent jamais être accessibles aux élèves, y compris par téléchargement HTTP direct. Aucun attendu dans les scripts ou ressources élève.

## 10. H1 et parcours historique
`apiVersion` est la chaîne `"1"`. Les capacités reconnues sont `getContext`, `loadWork`, `saveAnswer`, `saveModuleState`, `getModuleState`, `submitWork`. Déclarer les capacités nécessaires. Les modules persistants nécessitent les services d'état correspondants.

Aucun accès direct à la base ni persistance concurrente. Remettre mon travail utilise H1 ; confirmation après acquittement C².

C² crée la préparation initiale lors de l’import. Pour les familles à corrigé obligatoire, fournir le Markdown et vérifier les attendus dans Préparer avant affectation. Cette obligation pédagogique ne bloque pas techniquement le démarrage. Aucun corrigé ne se saisit lors de la création de séance. Chaque affectation fige la préparation. Une modification ultérieure produit une nouvelle version de préparation. Les exports destinés à la notation reprennent les données figées. Si les préparations du lot diffèrent, utiliser les exports individuels. L’import des notes conserve le format historique C².

Parcours : importation, prévisualisation, préparation, création de séance, affectation, démarrage, remise, export du travail avec corrigé et sous-compétences figés, notation ChatGPT, import JSON des évaluations.

## 11. Limites techniques
32 Mo compressés, 48 Mo décompressés, 12 Mo par fichier, 400 entrées. Extensions élève : HTML, CSS, JS, MJS, JSON, WebP. UTF-8, chemins relatifs sans sortie du dossier racine, aucun accès Internet requis.

## 12. Checklist avant livraison
- [ ] Arborescence et identifiant conformes.
- [ ] Manifeste conforme au contrat officiel.
- [ ] Champs P2 et DOM concordants.
- [ ] Associations complètes et codes officiels.
- [ ] Accordéons et reprise conformes.
- [ ] A06 : repositionnement en haut de l’accordéon nouvellement ouvert, par clic direct et bouton de progression, en clair et sombre ; conservation des réponses et de la reprise par copie. Contrôles ciblés dans l’atelier et C², selon le périmètre livré.
- [ ] Image d’accueil alignée sur la largeur des accordéons, proportions conservées.
- [ ] Numérotation continue des questions sur tout le TP, identifiants P2 inchangés.
- [ ] Tous les choix du document original conservés, y compris les réponses incorrectes.
- [ ] Dépendances exactes.
- [ ] Aucun composant dupliqué.
- [ ] Thèmes clair et sombre.
- [ ] Ressources locales et fonctionnement hors Internet.
- [ ] Corrigé séparé selon famille.
- [ ] Aucun mécanisme concurrent de H1.
- [ ] Limites ZIP respectées ; ZIP final figé et fichier `.zip.sha256` séparé livré avec le nom exact.
- [ ] evaluation.json : identités concordantes, listes non vides et sans doublon, une partie par activité P2 contenant des champs.
- [ ] Corrigé : toutes les références présentes une seule fois, valeurs non vides, syntaxe et types conformes.
- [ ] Script d'approbation spécifique au ZIP livré, commandes prêtes à exécuter et approbation effective confirmée sur le NAS cible avant importation (responsabilité du chat fabricant).
- [ ] Confidentialité : aucun accès élève aux données privées, même par URL directe.

## 13. Statut et réserves
Source technique : C2-RC3-Contrat-Atelier-TP(2).md, transmis par Integration-02. Les structures précédemment proposées sont remplacées par celles de ce contrat. Les associations du paquet de référence 2.0.3 restent à valider pédagogiquement. Les contrôles locaux ne valent pas recette NAS. Le texte intégral V1.4 n’a pas été réaudité. Le superviseur a validé la V1.0.1 puis les trois évolutions V1.0.2 pour toutes les familles et autorisé leur publication après contrôle documentaire ciblé. Aucune modification du référentiel V1.4 nécessaire. La V1.0.3 actualise les références à Outlook 30.1.3. La V1.0.4 explicite la procédure d'approbation existante, sans évolution de l'importateur, des composants ou des contrats P2/H1 ; aucun rejeu.

La V1.0.5 intègre exclusivement A06 du [référentiel C² V1.5, §3.3 et §8](https://github.com/chaoli22000bzh/C2/blob/main/docs/REFERENTIEL_UNIQUE_TP_C2.md). Évolution documentaire uniquement : aucun développement, aucune modification P2/H1, aucun rejeu de recette. La conformité opérationnelle A06 reste à démontrer lors d’une recette ciblée ultérieure ; conserver les preuves acquises.

La V1.0.6 transfère au chat fabricant la préparation et le suivi de l’approbation du ZIP exact. Évolution documentaire uniquement ; importateur, composants, contrats P2/H1 et versions historiques inchangés. Aucun rejeu de recette.
