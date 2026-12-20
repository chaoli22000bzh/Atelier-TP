# Gantt mutualisé C² 1.1.0 (candidat)

Référentiel unique C² V1.2, arbitrage du 19 décembre 2026 (`b76d9a1c`). Ce répertoire contient uniquement le composant commun et son contrat ; les TP, le transport H1 et les corrigés ne sont pas inclus.

## Déclaration P2

Dans `tp.json`, ajouter `{"id":"gantt","type":"component","version":"1.1.0"}` à `dependencies` et un champ `{"id":"planning","type":"text","label":"Planning des interventions"}` dans l'activité concernée. L'hôte résout la dépendance localement par identité/version exacte et met à disposition `gantt.mjs` et `gantt.css` ; le TP ne dépend pas d'une URL Pages ou d'un chemin NAS.

Le porteur DOM est **un seul** `<input type="text" hidden data-tp-field="mission/activite/planning">` par champ. La valeur de réponse P2 est une **chaîne JSON**, jamais un objet. Ne pas renseigner le champ tant que l'élève n'a pas effectué une interaction. Ne pas convertir une absence en sélection vide.

## API du composant

```js
import { mountGantt } from './gantt.mjs';
const instance = mountGantt({
  root: document.getElementById('planning'),
  field: document.querySelector('[data-tp-field="mission/activite/planning"]'),
  rows: [{ id:'installer-ap', label:'Installer le point d’accès' }],
  columns: [{ id:'j01', label:'Jour 1' }, { id:'j02', label:'Jour 2' }],
  label: 'Planning des interventions'
});
// APRÈS que le connecteur P2 a relu et appliqué les réponses H1 :
instance.restore(field.value, { absent: !Object.hasOwn(answers, 'mission/activite/planning') });
// Après remise, sous contrôle de l'hôte :
instance.setReadOnly(true);
// En quittant le DOM :
instance.destroy();
```

La méthode `restore` restitue sans événement `input` ou `change` ; elle retourne `false` et affiche une erreur si le JSON est invalide, contient des couples inconnus, des doublons ou une version incompatible. Elle ne modifie ni la valeur source ni la sélection déjà visible en cas d'erreur. L'option `absent:true` vide uniquement **l'affichage** sans sauvegarde : ne jamais l'utiliser si la clé est effectivement présente dans les réponses.

Sur clic ou balayage achevé, le composant sérialise la sélection dans `field.value` et émet `input` et `change` (DOM natifs). Seul l'adaptateur P2 qui observe ce champ appelle `saveAnswer`, et lui seul traite les révisions, erreurs, reprise et acquittements. Le composant ne connaît ni H1 ni C², et ne modifie aucune des six méthodes. Une gesture interrompue par `pointercancel` annule les changements non acquittés dans la vue.

## Chaîne canonique

`{"format":"c2-gantt-cells","version":1,"cells":[["installer-ap","j01"],["installer-ap","j02"],["tester-ap","j02"]]}`.

Clés exactes et ordonnées `format`, `version`, `cells` ; couples de références stables, dédupliqués et triés dans l'ordre lexicographique ASCII. La chaîne `{"format":"c2-gantt-cells","version":1,"cells":[]}` représente une sélection volontairement vide. Une réponse jamais renseignée est **absente** du dictionnaire de réponses.

## Accessibilité et ergonomie

Les boutons de grille sont utilisables au clic, balayage continu tactile/souris et clavier (Tab, Espace, Entrée). Chaque cellule annonce la tâche et la période ainsi que son état `aria-pressed`. Les couleurs prennent en compte `prefers-color-scheme`, `data-theme` ou `.theme-dark`/`.theme-light`; tous les styles sont locaux. `touch-action:none` est appliqué aux seules cellules, afin de laisser le défilement en dehors de la grille.

## Recette

Le banc séparé `recette/gantt/` exerce les six services existants via l'adaptateur générique P2 et le transport IndexedDB **fictif**. Il ne prouve pas une intégration effective de C² ou du NAS. Tests de codec via `node --test tests/gantt.test.js`, vérification humaine PC/smartphone clair/sombre et navigation clavier avant validation définitive. Les fichiers versionnés dans ce dossier ne doivent pas être modifiés après leur validation ; publier une nouvelle version pour tout changement ultérieur.

## Évolution 1.1.0 (candidat)
Déclarer la dépendance exacte 1.1.0. Les options supplémentaires de mountGantt sont `mode: 'tasks'`, `tasks: ['T1','T2']`, `lockedColumns: ['j03']`. Sans options, mode coches V1. Le mode tâches exige un choix préalable ; Effacer est un outil explicite. V2 : `{"format":"c2-gantt-cells","version":2,"cells":[["tech","j01","T1"]]}`. Les formats ne sont pas convertis. Une restauration incompatible bloque la saisie jusqu'à restauration valide ; la valeur source est préservée. Aucun changement H1. Tests : `node --test codec.test.mjs`. La recette navigateur reste à exécuter (navigation Chromium bloquée par la politique de l'environnement de développement). La page recette.html est un banc autonome sans transport H1.
