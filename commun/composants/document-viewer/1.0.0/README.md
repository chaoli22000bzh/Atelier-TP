# C² document-viewer 1.0.0

Composant commun de consultation de documents **WebP**, inspiré du zoom de C² R2-10 et de la fenêtre indépendante de D3-01. Aucune dépendance d'exécution vers un TP historique.

## Raccordement hôte

Un nouveau paquet déclare dans `tp.json.dependencies` l'objet `{"id":"document-viewer","type":"component","version":"1.0.0"}`. L'hôte C² ou Atelier-TP résout **localement** cette version exacte, charge `viewer.css` puis importe `createDocumentViewer` depuis `viewer.mjs`, sans chemin commun codé dans le TP. Ne pas modifier les paquets déjà publiés.

Balisage portable d'une annexe : `<button type="button" data-c2-document="annexes/schema.webp" data-c2-title="Schéma réseau">Agrandir le schéma</button>`. Initialisation par l'hôte après insertion du contenu : `createDocumentViewer({root:document,baseUrl:document.baseURI})`. Si le paquet est dans une iframe, utiliser son propre document et sa propre base URI. Le retour fournit `open(path,title,source)`, `close()` et `destroy()`.

## Fonctionnement

Zoom borné 50 à 600 %, ajustement, molette, fermeture par bouton, fond ou Escape, restitution du focus et tabulation contenue dans le dialogue. Fenêtre indépendante réutilisable, déplaçable et redimensionnable lorsque le navigateur le permet. Si elle est bloquée, le dialogue demeure ouvert. Affichage adaptable PC, tablette, smartphone et clair/sombre. Aucun rechargement du TP, aucune modification ou sauvegarde des réponses, aucune nouvelle méthode P2/H1. Images WebP seulement, sur la même origine et confinées à la racine du paquet. Aucun CDN obligatoire.

Limites : les documents PDF restent à ouvrir comme ressources natives par l'hôte ; le composant ne les interprète pas. Certains navigateurs transforment la fenêtre indépendante en onglet ; sa forme matérielle n'est pas garantie. Test humain et recette NAS non encore réalisés.

## Sources de réutilisation

- C2/main/tps/R2-10/index.php : visionneuse, commandes de zoom, molette et Escape.
- C2/main/tps/D3-01/js/navigation.js : fenêtre `window.open` avec `resizable=yes` et `scrollbars=yes`.
- C2/main/tps/D3-01/index.php et D3-02 : historique comparé, sans import à l'exécution.

## Recette ciblée

1. Agrandir un WebP, zoomer et ajuster ; fermer successivement par bouton, fond et Escape ; vérifier le focus.
2. Ouvrir la fenêtre indépendante PC, la déplacer/redimensionner ; interdire les popups et constater le repli.
3. Vérifier PC clair/sombre, tablette, smartphone portrait/paysage et clavier.
4. Saisir une réponse avant la consultation ; vérifier qu'elle reste identique après fermeture.
5. Contrôler absence d'accès externe, refus d'une ressource non-WebP et résolution locale hors Internet.
6. Recetter l'intégration Atelier et le NAS C² avec la même version et les mêmes empreintes.

Statut : composant candidat publié en branche, non intégré à un TP et non qualifié NAS.
