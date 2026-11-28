# Mycélium — jeu incrémental

Petit jeu « clicker » : on clique sur un champignon pour récolter des spores,
puis on achète des colonies qui produisent toutes seules.
Projet d'apprentissage de Claude Code : on avance par petites étapes.

## Structure
- `index.html` : tout le jeu (HTML + CSS + JS), sans dépendance ni build.
- Les données du jeu sont en haut du `<script>` : `BATIMENTS` et `AMELIORATIONS`.
  Pour ajouter du contenu, on ajoute une entrée dans ces tableaux, pas de nouvelle logique.

## Règles de code
- Un seul fichier, JavaScript « vanilla », pas de framework.
- Noms de variables et textes du jeu en français.
- Couleurs uniquement via les variables CSS de `:root` (thème clair et sombre).
- Toute lecture/écriture de `localStorage` reste dans un `try/catch`.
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

## Tester
- Ouvrir `index.html` dans un navigateur. Pas de tests automatisés pour l'instant.

## Façon de travailler
- Une demande = une fonctionnalité. Montrer le diff avant de committer.
- Messages de commit en français, à l'impératif (« Ajoute le bonus doré »).
