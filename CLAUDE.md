# Mycélium — jeu incrémental

Petit jeu « clicker » : on clique sur un champignon pour récolter des spores,
puis on achète des colonies qui produisent toutes seules.
Projet d'apprentissage de Claude Code : on avance par petites étapes.

## Structure
- Projet Vite, JavaScript « vanilla » en modules, sans framework.
- `index.html` : la page (balises seulement). `src/style.css` : les styles (un seul thème « sous-bois de nuit »,
  pensé téléphone d'abord : onglets en bas ; sur grand écran, scène à gauche et onglets à droite).
- `src/donnees.js` : ères, colonies, lignées, améliorations, mutations et réglages. Pour ajouter du contenu,
  on ajoute une entrée dans ces tableaux, pas de nouvelle logique.
- `src/moteur.js` : les règles du jeu, en fonctions pures qui reçoivent `etat`. Pas de DOM ici.
- `src/format.js` : affichage des nombres. `src/sauvegarde.js` : localStorage.
- `src/scene.js` : le dessin SVG. `src/interface.js` : onglets, cartes, toasts, luciole.
- `src/icones.js` : pastilles des colonies. `src/sons.js` : sons synthétisés (Web Audio, aucun fichier).
  `src/particules.js` : spores lumineuses au clic (canvas). `src/main.js` : démarrage.
- `tests/` : tests Vitest du moteur. `outils/verifier-page.mjs` : vérification dans un navigateur.
- `outils/simulateur.mjs` : un joueur automatique (1 h par jour + hors-ligne) pour vérifier l'équilibrage :
  `node outils/simulateur.mjs 30` affiche le jour de chaque étape. À relancer après tout changement de chiffres.
- Plan de conception : https://claude.ai/artifact/FHrFrP77DwdYpKR1UtMG7f (feuille de route, décisions).

## Commandes
- `npm install` une fois, puis `npm run dev` pour jouer en local avec rechargement automatique.
- `npm test` : lance les tests. À faire passer avant chaque commit.
- `npm run build` : produit `dist/index.html`, un fichier unique qu'on peut ouvrir d'un double-clic
  (copié en `jouer.html` à côté du projet sur l'ordinateur de Valentin).

## Règles de code
- Noms de variables et textes du jeu en français.
- Toute nouvelle règle de calcul va dans `moteur.js`, avec un test dans `tests/`.
- Les quantités de spores (`spores`, `total`, prix, production) sont des `Decimal`
  (break_eternity.js) : jamais `+`, `<`, `*` dessus, mais `.add()`, `.lt()`, `.mul()`.
  Les nombres d'exemplaires et les multiplicateurs restent des nombres normaux.
- Couleurs uniquement via les variables CSS de `:root` (thème clair et sombre).
- Toute lecture/écriture de `localStorage` reste dans un `try/catch` (`sauvegarde.js`).
- Si on change la forme de la sauvegarde, incrémenter la clé `CLE` (`-v2`, …).
- Tout état chargé (localStorage ou mise à jour en direct) passe par `reparer()`.
  Un nouveau champ dans `etat` doit avoir une valeur par défaut dans `nouvelEtat()`,
  sinon les anciennes parties obtiennent `undefined` → NaN → « undefined » à l'écran.

## Scène qui évolue
- `dessinerScene()` redessine l'image cliquable (SVG) après chaque achat, pas à chaque tick.
- Une fonction `couche…()` par colonie (y compris celles des lignées). Jusqu'au niveau 500 : plus d'éléments
  (`MOTIFS`), plus grands (`croissance`), et une couleur par palier (`PALIERS` + `COULEURS`).
- Nouvelle colonie = ajouter son entrée dans `COULEURS`, `MOTIFS`, une fonction `couche…()` appelée dans
  `dessinerScene()`, et une icône dans `icones.js`.

## Luciole et frénésie
- `LUCIOLE` : délai d'apparition, durée, gain (secondes de production, minimum en clics).
- `FRENESIE` : une luciole sur ~12 déclenche ×7 production et clic pendant 30 s.

## Ères (progression longue)
- `ERES` : 6 ères (Sol humide → Cosmos). Une ère se débloque quand `etat.total`
  (spores récoltées depuis la dernière Sporulation) atteint son `seuil`.
- Chaque colonie et amélioration a un champ `ere` : elle n'apparaît qu'une fois l'ère débloquée.
- Prix et production des colonies viennent de `PROGRESSION` (via leur `rang`), la hausse de prix
  par achat de `CROISSANCE_ERE` (plus forte dans les ères tardives).

## Prestiges
- Sporulation (`SPORULATION`) : dès 1 Md récoltées, gain `floor((total / 1e9)^(1/3))` spores ancestrales.
  Chaque ancestrale **gagnée** donne +1 % de production (même dépensée) ; elles se dépensent en mutations.
- Mutations (`MUTATIONS`, 3 branches de 8) : gardées pour toujours, chacune demande la précédente de sa branche.
- Lignées (`LIGNEES`) : après N sporulations, une nouvelle colonie apparaît juste après une colonie existante.
- Grande Fructification (`FRUCTIFICATION`) : après 50 sporulations en Cosmos ; remet aussi à zéro
  ancestrales et mutations, donne des spores primordiales (+25 % de tout chacune).
- Hors-ligne (`HORS_LIGNE`) : 50 % de la production, 8 h max (les mutations améliorent les deux).

## Paliers
- À chaque niveau de `PALIERS_BONUS` (25, 50, 100, 150, 200, 300, 400, 500), la production de chaque
  exemplaire de cette colonie est multipliée par `BONUS_PALIER` (×4), définitivement.
  Ex. : 25 mousses passent de 0,1 à 0,4/s chacune, soit 10/s au total.

## Équilibrage
- Objectif actuel (simulateur) : 1re Sporulation ~jour 3, Cosmos ~jour 11, 1re Fructification ~jour 25.
- Sauvegarde actuelle : clé `mycelium-sauvegarde-v2` (les parties v1 ne sont pas reprises).

## Façon de travailler
- Une demande = une fonctionnalité. Montrer le diff avant de committer.
- Messages de commit en français, à l'impératif (« Ajoute le bonus doré »).
