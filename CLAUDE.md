# Mycélium — jeu incrémental

Petit jeu « clicker » : on clique sur un champignon pour récolter des spores,
puis on achète des colonies qui produisent toutes seules.
Projet d'apprentissage de Claude Code : on avance par petites étapes.

## Structure
- Projet Vite, JavaScript « vanilla » en modules, sans framework.
- `index.html` : la page (balises seulement). `src/style.css` : les styles (ambiance « fairycore » : photo de forêt
  en fond, verre dépoli, tons dorés ; pensé téléphone d'abord : onglets en bas ; sur grand écran, scène à gauche).
- `src/donnees.js` : ères, colonies, lignées, améliorations, mutations et réglages. Pour ajouter du contenu,
  on ajoute une entrée dans ces tableaux, pas de nouvelle logique.
- `src/moteur.js` : les règles du jeu, en fonctions pures qui reçoivent `etat`. Pas de DOM ici.
- `src/format.js` : affichage des nombres (k, M, Md, T, Qa, Qi, Sx, Sp, Oc, No, Dc, puis aa…zz, puis 1e…). `src/sauvegarde.js` : localStorage.
- `src/scene.js` : fond de l'ère, grand champignon, jardin de petits champignons, mousse, mycélium lumineux.
  `src/vivant.js` : l'animation continue (canvas du tableau : bokeh, pollen, lucioles, pétales, pluie).
  `src/interface.js` : onglets, cartes, toasts, luciole.
- `src/images.js` + `src/images/*.webp` : les photos et leurs crédits. Uniquement des images du domaine public
  ou CC0 (vérifier la licence sur Wikimedia Commons), préparées avec `outils/preparer-images.py`.
- `src/icones.js` : pastilles des colonies. `src/sons.js` : sons synthétisés (Web Audio, aucun fichier) : effets,
  bruits de la forêt (vent, oiseaux ; grillons et chouette dans les ères 5-6) et musique mystique (ré dorien).
  `src/particules.js` : spores lumineuses au clic (canvas, sprites pré-dessinés : jamais de `shadowBlur`, trop lent). `src/main.js` : démarrage.
- `tests/` : tests Vitest du moteur. `outils/verifier-page.mjs` : vérification dans un navigateur.
- `outils/simulateur.mjs` : un joueur automatique (1 h par jour + hors-ligne) pour vérifier l'équilibrage :
  `node outils/simulateur.mjs 30` affiche le jour de chaque étape. À relancer après tout changement de chiffres.
- Plan de conception : https://claude.ai/artifact/FHrFrP77DwdYpKR1UtMG7f (feuille de route, décisions).

## Commandes
- `npm install` une fois, puis `npm run dev` pour jouer en local avec rechargement automatique.
- `npm test` : lance les tests. À faire passer avant chaque commit.
- `npm run build` : produit `dist/index.html`, un fichier unique qu'on peut ouvrir d'un double-clic
  (copié en `jouer.html` à côté du projet sur l'ordinateur de Valentin).

## Version installable (téléphone)
- `public/` (copié tel quel dans `dist/`) : `manifest.webmanifest`, icônes (`icones/`, faites depuis la photo du champignon)
  et `sw.js` (service worker : jeu en cache pour jouer hors ligne). Changer `CACHE` dans `sw.js` si on change sa logique.
- GitHub Pages (https://papuche571.github.io/mycelium/) : `npm run build:pages` (fichiers séparés, pas le fichier unique de 3 Mo
  qui laissait l'iPhone sur une page blanche), publié par `.github/workflows/pages.yml` à chaque push sur main.
- `main.js` n'enregistre le service worker qu'en https (ou localhost), jamais sur claude.ai ni en `file://`.

## Règles de code
- Noms de variables et textes du jeu en français.
- Toute nouvelle règle de calcul va dans `moteur.js`, avec un test dans `tests/`.
- Les quantités de spores (`spores`, `total`, prix, production) sont des `Decimal`
  (break_eternity.js) : jamais `+`, `<`, `*` dessus, mais `.add()`, `.lt()`, `.mul()`.
  Les nombres d'exemplaires et les multiplicateurs restent des nombres normaux.
- Couleurs de l'interface uniquement via les variables CSS de `:root`.
- Toute lecture/écriture de `localStorage` reste dans un `try/catch` (`sauvegarde.js`).
- Si on change la forme de la sauvegarde, incrémenter la clé `CLE` (`-v2`, …).
- Tout état chargé (localStorage ou mise à jour en direct) passe par `reparer()`.
  Un nouveau champ dans `etat` doit avoir une valeur par défaut dans `nouvelEtat()`,
  sinon les anciennes parties obtiennent `undefined` → NaN → « undefined » à l'écran.

## Scène qui évolue
- Intégration dans la photo : fond légèrement flou (profondeur de champ), sol de mousse aux bords fondus (`.sol`),
  objets étalonnés (moins saturés, plus chauds), rai de lumière (`.halo`) et voile `.atmosphere` par-dessus.
  Le champignon pulse doucement d'une lueur dorée pour montrer qu'on peut cliquer.
- Le tableau (`.tableau`) : photo de l'ère, rayons, canvas `vivant` et champignons dans un seul cadre. La zone des
  champignons suit la hauteur du tableau (`cqh`) ; si le tableau rétrécit, la photo se recadre (« zoom »), le grand
  champignon reste entier. Derrière l'interface, la même photo très floue (`#fondFlou`).
- Barre du haut : compteur de spores à gauche, prochaine ère à droite (`majProchaineEre()` : spores / coût, devient un
  bouton doré quand on peut payer ; cachée en Cosmos) avec les monnaies de prestige.
- Options : « Garder l'écran allumé » (Wake Lock, `garderEcranAllume()` dans interface.js, réglage `ecranAllume`).
- Grand écran : la page ne défile pas, seul le panneau de droite défile (onglets au-dessus).
- Téléphone (< 900 px) : rien ne défile. Compteur, tableau (prend la place restante), grille de tuiles, onglets.
  Colonies : une page par ère (pastilles 1, 2, 3…). Améliorations : les 8 moins chères. Mutations : la prochaine de
  chaque branche. La bulle de description se pose en haut du tableau (le champignon reste visible). `tuileDeuxTemps()` : 1er appui = description dans la bulle, 2e appui = achat, appui sur la bulle = fermer.
  Les tuiles trop chères ont la classe `.indispo` (pas `disabled`, sinon on ne pourrait pas lire leur description).
- Cartes : achetable = bord doré et fond clair, trop cher = estompé (`--verre-achetable`, `--verre-eteint`).
- `dessinerScene()` met à jour la scène après chaque achat, pas à chaque tick. Le mouvement continu
  (rayons, balancement, lucioles…) est en CSS et dans `vivant.js`, et respecte « réduire les animations ».
- Fond : une photo par ère (`IMAGES.eres`), fondu enchaîné au changement d'ère.
- Chaque achat de colonie redessine la scène (`dessinerScene`) puis `signalerAchat()` fait briller ce qui a changé ;
  la carte achetée rebondit avec un « +1 ».
- Mousse : une touffe (morceau de la photo de mousse) de plus à chaque achat jusqu'à 20, puis une tous les 10. Sol nu brun dessous.
- Souches (`etatsSouches()` dans moteur.js, `SOUCHE`) : une souche dure 25 exemplaires, pourrit un peu à chaque achat
  (photo jeune → vieille, mousse qui grimpe) avec un champignon tous les 5. À 25, une nouvelle souche pousse à côté et
  l'ancienne devient un tas de terre, puis un tas moussu 25 plus tard. 4 emplacements, puis le cycle recommence.
- Réseau d'hyphes : un filament lumineux de plus par achat jusqu'à 20 (puis tous les 10), qui se dessine en apparaissant.
- Jardin : chaque autre colonie fait pousser jusqu'à 3 petits champignons (à 1, 25 et 100 exemplaires), de plus en
  plus grands jusqu'au niveau 500, lumineux dès 100. Leur couleur vient de `ASPECT` (teinte + lueur).
- Nouvelle colonie = ajouter son entrée dans `ASPECT` (scene.js) et une icône dans `icones.js`.
- Améliorations visibles : chapeau (seul le chapeau grandit : `.heros::after`, variable `--chapeau`), lamelles (halo), pluie, brume (brouillard + pétales),
  symbiose (mycélium doré). La mousse forme un tapis qui s'épaissit.

## Améliorations
- Améliorations générales (`AMELIORATIONS`, une liste écrite à la main, chacune avec son `icone` : une clé de `G`
  dans `icones.js`, toutes différentes) et améliorations de colonie (icône de la colonie + pastille I/II/III),
  générées pour chaque colonie à partir de `NIVEAUX_COLONIE` (à 10, 50 et 150 exemplaires : ×2, ×2, ×3).
  `ameliorationDisponible()` décide si une amélioration est proposée.
- Clic : une amélioration de clic par ère au moins (×2/×3 ou « le clic gagne X % de la production par seconde »,
  `clicBonus`, ~26 % au total), pour que cliquer reste utile tout au long de la partie.

## Mode test
- 5 appuis rapides sur le compteur de spores affichent « Mode test » dans Options (+1 M, ×1000, +1 h, +100 ancestrales,
  luciole). Les spores données passent par `gagner()` (les ères, elles, s'achètent avec le bouton du haut).

## Luciole et frénésie
- `LUCIOLE` : délai d'apparition, durée, gain (secondes de production, minimum en clics).
- `FRENESIE` : une luciole sur ~12 déclenche ×7 production et clic pendant 30 s.

## Ères (progression longue)
- `ERES` : 6 ères (Sol humide → Cosmos). On passe à la suivante en la payant (`passerEre()`, bouton doré en haut quand
  on a assez de spores) : `cout` = `COUT_ERE` (×2) × prix de sa 1re colonie. L'ère est dans `etat.ere` (0 après une Sporulation).
- Chaque colonie et amélioration a un champ `ere` : elle n'apparaît qu'une fois l'ère débloquée.
- Prix et production des colonies viennent de `PROGRESSION` (via leur `rang`), la hausse de prix
  par achat de `CROISSANCE_ERE` (plus forte dans les ères tardives).

## Prestiges
- Sporulation (`SPORULATION`) : dès 10 Md récoltées, gain `floor((total / 1e9)^0,2)` spores ancestrales.
  Ne pas remonter l'exposant : au-delà de ~0,24 la boucle « ancestrales → production → ancestrales » s'emballe
  (la v3 à 1/3 donnait 1e18 ancestrales au jour 20).
  Chaque ancestrale **gagnée** donne +1 % de production (même dépensée) ; elles se dépensent en mutations.
- Mutations (`MUTATIONS`, 3 branches de 8) : gardées pour toujours, chacune demande la précédente de sa branche.
- Lignées (`LIGNEES`) : après N sporulations, une nouvelle colonie apparaît juste après une colonie existante.
- Grande Fructification (`FRUCTIFICATION`) : après 10 sporulations en Cosmos ; remet aussi à zéro
  ancestrales et mutations, donne `floor(sqrt(ancestrales gagnées / 100))` spores primordiales (+25 % de tout chacune).
- Hors-ligne (`HORS_LIGNE`) : 25 % de la production, 8 h max (les mutations améliorent les deux).

## Paliers
- À chaque niveau de `PALIERS_BONUS` (25, 50, 100, 150, 200, 300, 400, 500), la production de chaque
  exemplaire de cette colonie est multipliée par `BONUS_PALIER` (×4), définitivement.
  Ex. : 25 mousses passent de 1 à 4/s chacune, soit 100/s au total.

## Équilibrage
- Prix (v4) : mousse 60 (1/s), souche 960, hyphes 15 000 (`PROGRESSION` : ×16 par rang, arrondi à 2 chiffres),
  hausse de 12 % par achat. Clic : 1 via `CLIC_BASE`, « Chapeau plus large » à 100.
- Colonies de clic (`COLONIES_CLIC`, champ `clic`) : Lutins cueilleurs, +1 spore par clic chacun (paliers compris),
  prix ×1,25 par achat. Elles ne produisent rien par seconde (`clicDeBase()`).
- Simulateur (v4, ères payantes) : Sous-bois ~20 min, 1re Sporulation ~jour 2, Cosmos ~jour 15, pas encore de Fructification
  au jour 30 (8 sporulations sur les 10 demandées).
  `DETAIL=1 node outils/simulateur.mjs 30` affiche l'état jour par jour (pour repérer un emballement).
- Sauvegarde actuelle : clé `mycelium-sauvegarde-v3`. Une partie v2 est reprise et convertie (`convertirV2`, spores ×10).

## Façon de travailler
- Une demande = une fonctionnalité. Montrer le diff avant de committer.
- Messages de commit en français, à l'impératif (« Ajoute le bonus doré »).
