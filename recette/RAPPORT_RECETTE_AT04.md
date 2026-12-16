# AT04 : rapport de recette H1 Atelier-TP
**Destinataire : ChatGPT R2D3-TP-V01**  
16 décembre 2026. Base c124a8fedf5628c00240fefb23ef9f0f03da5486. Référentiel V1.1 (blob 5c3142478ffa4a87f656c9ac2a8018c65770f79c), [livraison H1](https://github.com/chaoli22000bzh/C2/blob/feat/c2-host-h1/docs/LIVRAISON_TECHNIQUE_H1.md).

## Livraison
- Façade H1 officielle non modifiée ; six signatures. Transport fictif avec IndexedDB transactionnel, stockage séparé par TP, version, copie, génération et mode de simulation. Acquittement après commit. Pas de compte réel, NAS, note ou évaluation.
- Quatre types de réponses, null suppression, distinction absence/chaîne vide/false, travaux partiels, révisions et conflits, registre de requêtes durable, refus typés, rejeu après perte d'acquittement. Les états et preuves de module sont explicitement fictifs. D3 : dépôt interne fictif préalable distinct de saveModuleState ; aucune septième méthode publique.
- Banc distinct [GitHub Pages](https://chaoli22000bzh.github.io/Atelier-TP/recette/at04/) : champs HTML du paquet original R1-TEMOIN dans un iframe de recette, liaison générique par data-tp-field et manifeste, annexe originale, brouillons R2/D3 réutilisés pour la simulation. Les paquets et la consultation historique sont inchangés. L'adaptateur commun est injecté uniquement dans le document chargé par le banc (écouteurs, restauration, boutons d'effacement), sans modifier le paquet.
- Guide actualisé. Choix de recette : enregistrement explicite des réponses modifiées, remise fictive verrouillant la génération, nouvelle génération pour recommencer, stockage limité au navigateur. Les limites de taille et nombre de requêtes sont propres au banc. Aucune donnée réelle ne doit être saisie. 

## Contrôles effectivement réalisés
- 01 contexte et capacités réelles : réussi
- 02 copie initiale vide : réussi
- 03 quatre types et false explicite : réussi
- 04 chaîne vide distincte de l'absence : réussi
- 05 suppression null : réussi
- 06 valeur booléenne invalide : réussi
- 07 choix et référence inconnus : réussi
- 08 texte numérique et UUID invalides : réussi
- 09 required ne bloque pas la copie : réussi
- 10 reprise sur nouvelle façade, même stockage : réussi
- 11 isolation TP, version, génération et copie : réussi
- 12 conflit concurrent sans écrasement : réussi
- 13 doublon après révision avancée : réussi
- 14 UUID réutilisé avec contenu ou opération différente : réussi
- 15 conflit rejoué, identifiant non réutilisable : réussi
- 16 panne avant commit conserve le dernier travail : réussi
- 17 acquittement perdu puis rejeu exact : réussi
- 18 taille excessive sans mutation : réussi
- 19 module réel indisponible : réussi
- 20 état fictif et preuve non inventée avant action : réussi
- 21 module inconnu et deux TP techniques isolés : réussi
- 22 remise fictive simple et rejeu : réussi
- 23 D3 dépôt interne requis, distinct de 1B : réussi
- 24 dépôt conservé si finalisation échoue : réussi
- 25 contexte fictif obligatoire : réussi

**25/25 réussis** dans l'environnement JavaScript de cette session, via la façade officielle et le même transport avec stockage mémoire transactionnel simulé. Les tests sont reproductibles par npm test (suite Node non exécutée sur checkout) ou bouton du banc. Le stockage IndexedDB réel, sa persistance après fermeture, la concurrence inter-onglets, le rendu et la liaison DOM du paquet ne sont pas prouvés par ces tests mémoire. La liaison DOM contrôle les références, types et groupes radio avant de poser les écouteurs ; elle préserve les valeurs saisies lors de la navigation vers l'annexe et retour. Ce dernier parcours reste à vérifier par Charles.

## Recette humaine via Pages (à réaliser)
1. Ouvrir le banc R1, génération 1 (ou nouvelle génération si déjà utilisée). Renseigner les quatre champs, choisir Non, enregistrer ; vérifier révision et JSON fictif. Laisser un champ vide ou non renseigné pour vérifier la distinction. Effacer explicitement un champ puis enregistrer.
2. Fermer puis rouvrir le navigateur (même profil, non privé), ouvrir même TP/génération ; constater reprise exacte. Tester R2/D3 puis retour R1 : isolation.
3. Deux onglets sur même TP/génération : ouvrir tous deux à la même révision, modifier/enregistrer dans le premier, tenter une modification dans le second ; constater CONFLICT, relire explicitement, dernière copie conservée.
4. R2 : enregistrer action fictive, consulter preuves et état. D3 : enregistrer action, puis remettre ; constater dépôt interne et remise fictifs, aucune transmission. Vérifier conservation après réouverture et verrouillage de la génération. Tester bouton des contrôles automatisés.
5. PC clair/sombre et smartphone Firefox sombre : vérifier lisibilité, boutons, champs, retour accueil. Contrôler que l'accueil historique et R1-TEMOIN restent consultables.
Les tests de panne de stockage, perte d'acquittement et rejeu sont automatisés en mémoire ; injection de panne réelle IndexedDB non réalisée. Le banc n'est pas un système de persistance garanti : effacement des données navigateur, navigation privée ou changement d'appareil peuvent empêcher la reprise.

## Dépendances et avis
AT05 : résolution officielle, lancement et liaison du module R2D3, scénario natif, véritables rôles N1/N2, preuves natives, snapshot pédagogique 1A. C² : authentification, dépôt et acquittement NAS réels, sécurité, transactions serveur. Aucune de ces fonctions n'est annoncée opérationnelle.
AT04 : développements du banc et du transport terminés, clôture soumise au coordinateur après recette humaine et vérification IndexedDB réelle ; liaison générique du DOM original livrée mais reste à recetter dans le navigateur. Aucun Codex, aucun autre dépôt modifié.

## Correctif ergonomique AT04-ERG-01 (16 décembre 2026)
Charles confirme les tests humains 1 (enregistrement R1), 2 (reprise après fermeture Firefox), 3 (isolation R1/R2), 4 (preuves fictives R2). Test 5 : confirmation native observée et refusée par Charles ; remplacement autorisé. Le résultat de remise après acceptation reste à vérifier avec la nouvelle modale.
Les trois appels confirm() de la recette sont remplacés par une modale HTML intégrée commune : remise, ouverture/reprise et relecture avec saisie non enregistrée. Le retour accueil utilise également cette modale. Annulation et Échap n'effectuent aucune opération. Aucun changement de transport H1, persistance, paquet pédagogique ou version des témoins.
La fermeture/actualisation du navigateur ne peut pas afficher une modale HTML : l'ancienne alerte beforeunload est supprimée pour respecter l'interdiction des fenêtres natives, remplacée par un avertissement visible dès qu'une saisie reste non acquittée. Seules les écritures acquittées sont garanties après fermeture ; ce choix doit être vérifié par Charles.
Contrôles structurels du correctif et syntaxe JavaScript réalisés ; rendu et interaction réels à vérifier via Pages, en particulier annulation puis confirmation de remise sur PC et smartphone. AT04 reste ouvert.
