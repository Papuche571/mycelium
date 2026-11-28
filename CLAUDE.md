# Mycélium — jeu incrémental

Petit jeu « clicker » : on clique sur un champignon pour récolter des spores,
puis on achète des colonies qui produisent toutes seules.
Projet d'apprentissage de Claude Code : on avance par petites étapes.

## Structure
- Projet Vite, JavaScript « vanilla » en modules, sans framework.
- `index.html` : la page (balises seulement). `src/style.css` : les styles.
- `src/donnees.js` : ères, colonies, améliorations et réglages. Pour ajouter du contenu,
  on ajoute une entrée dans ces tableaux, pas de nouvelle logique.
- `src/moteur.js` : les règles du jeu, en fonctions pures qui reçoivent `etat`. Pas de DOM ici.
- `src/format.js` : affichage des nombres. `src/sauvegarde.js` : localStorage.
- `src/scene.js` : le dessin SVG. `src/interface.js` : listes, boutons, luciole. `src/main.js` : démarrage.
- `tests/` : tests Vitest du moteur. `outils/verifier-page.mjs` : vérification dans un navigateur.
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
- Une fonction `couche…()` par colonie. Jusqu'au niveau 500 : plus d'éléments (`MOTIFS`),
  plus grands (`croissance`), et une couleur par palier (`PALIERS` + `COULEURS`).
- Chaque amélioration a aussi son effet visuel (chapeau, lamelles, pluie, symbiose, brume).
- Nouvelle colonie = ajouter son entrée dans `COULEURS`, `MOTIFS` et une fonction `couche…()`.

## Luciole bonus
- Réglages dans l'objet `LUCIOLE` : délai d'apparition (30–90 s), durée (10 s), bonus (20 secondes
  de production, minimum 20 clics). On ajuste l'équilibrage ici, sans toucher à la logique.

## Ères (progression longue)
- `ERES` : 6 ères (Sol humide → Cosmos). Une ère se débloque quand `etat.total`
  (spores récoltées depuis la dernière Sporulation) atteint son `seuil`.
- Chaque colonie et amélioration a un champ `ere` : elle n'apparaît qu'une fois l'ère débloquée.
- Le décor de la scène change avec l'ère (`coucheCiel`).
- Nouvelle colonie : ~11× le prix et ~6× la production de la précédente.

## Sporulation (prestige)
- Réglages dans `SPORULATION`. Possible dès 1 Md de spores récoltées.
- Gain : `floor(sqrt(total / 1e8))` spores ancestrales, +5 % de production et de clic chacune.
- Tout repart de zéro sauf `etat.ancestrales` (et le compteur `etat.sporulations`).

## Paliers
- À 25, 100, 200, 350 et 500 exemplaires (`PALIERS_BONUS`), la production de chaque exemplaire
  de cette colonie est multipliée par `BONUS_PALIER` (×4), définitivement.
  Ex. : 25 mousses passent de 0,1 à 0,4/s chacune, soit 10/s au total.
- Les mêmes niveaux changent aussi la couleur de la colonie dans la scène.

## Équilibrage
- Le prix d'une colonie est multiplié par `CROISSANCE` (1,15) à chaque achat.
- Une nouvelle colonie coûte environ 10× la précédente et produit environ 6× plus.

## Façon de travailler
- Une demande = une fonctionnalité. Montrer le diff avant de committer.
- Messages de commit en français, à l'impératif (« Ajoute le bonus doré »).
