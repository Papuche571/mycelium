// Toutes les données du jeu. Pour ajouter du contenu, on ajoute une entrée ici.
// Les chiffres d'équilibrage (prix, seuils, formules) sont réglés avec outils/simulateur.mjs.

export const CLE = "mycelium-sauvegarde-v3"; // v3 : tous les chiffres ×10 (les parties v2 sont converties)
export const CLE_PRECEDENTE = "mycelium-sauvegarde-v2";

// ---- Ères ------------------------------------------------------------------
// On passe à l'ère suivante en l'achetant (bouton en haut de l'écran) : son coût est calculé plus bas
// à partir du prix de sa 1re colonie. Chaque Sporulation ramène à la première ère.
export const ERES = [
  { nom: "Sol humide", desc: "Quelques filaments dans la terre mouillée.", teinte: "#7fb069" },
  { nom: "Sous-bois",  desc: "Le champignon conquiert la forêt.", teinte: "#c9a227" },
  { nom: "Symbioses",  desc: "Fourmis, algues et arbres travaillent pour toi.", teinte: "#e07a5f" },
  { nom: "Géants",     desc: "Des organismes de plusieurs kilomètres.", teinte: "#b56576" },
  { nom: "Planète",    desc: "Tout le sol du monde est relié.", teinte: "#5fa8d3" },
  { nom: "Cosmos",     desc: "Les spores voyagent entre les étoiles.", teinte: "#9d8df1" },
];

// ---- Colonies ----------------------------------------------------------------
// Prix et production suivent une progression géométrique selon le rang de la colonie.
// La mousse produit 1/s et coûte 60, la souche ~1 000, le réseau d'hyphes ~15 000 (prix arrondis à 2 chiffres).
export const PROGRESSION = { prixBase: 60, prixRatio: 16, prodBase: 1, prodRatio: 7 };
const arrondi = x => { const p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
// Spores gagnées par clic au départ (multiplié ensuite par les améliorations).
export const CLIC_BASE = 1;
// Hausse du prix à chaque achat, selon l'ère de la colonie : plus raide en fin de partie.
export const CROISSANCE_ERE = [1.12, 1.12, 1.13, 1.14, 1.15, 1.16];

// Colonies de clic : elles ne produisent rien toutes seules, chaque exemplaire ajoute des spores à chaque clic
// (multipliées par les améliorations de clic et les paliers). Prix plus raide que les autres colonies.
const COLONIES_CLIC = [
  { ere: 0, id: "lutins", nom: "Lutins cueilleurs", desc: "Ils récoltent avec toi : +1 spore à chaque clic.",
    rang: 2.5, prix: 50, croissance: 1.25, clic: 1 },
];

const COLONIES_DE_BASE = [
  { ere: 0, id: "mousse",       nom: "Tapis de mousse",     desc: "Garde l'humidité au pied des champignons." },
  { ere: 0, id: "souche",       nom: "Souche pourrissante", desc: "Un festin de bois mort." },
  { ere: 0, id: "hyphes",       nom: "Réseau d'hyphes",     desc: "Des kilomètres de filaments sous la terre." },
  { ere: 1, id: "rond",         nom: "Rond de sorcières",   desc: "Un cercle parfait de fructifications." },
  { ere: 1, id: "foret",        nom: "Forêt ancienne",      desc: "Chaque arbre est relié au mycélium." },
  { ere: 1, id: "truffiere",    nom: "Truffière",           desc: "Des trésors cachés sous les chênes." },
  { ere: 2, id: "fourmis",      nom: "Fourmis jardinières", desc: "Elles cultivent tes champignons dans leurs galeries." },
  { ere: 2, id: "lichen",       nom: "Lichens pionniers",   desc: "Algue et champignon, inséparables, sur la roche nue." },
  { ere: 2, id: "mycorhizes",   nom: "Réseau mycorhizien",  desc: "Les arbres s'échangent du sucre par tes filaments." },
  { ere: 3, id: "armillaire",   nom: "Armillaire géant",    desc: "Un seul individu sur 900 hectares." },
  { ere: 3, id: "prototaxites", nom: "Prototaxites",        desc: "Des troncs-champignons de 8 mètres, comme il y a 400 millions d'années." },
  { ere: 4, id: "nuages",       nom: "Nuages de spores",    desc: "Tes spores ensemencent la pluie du monde entier." },
  { ere: 4, id: "gaia",         nom: "Planète mycélienne",  desc: "Un seul réseau sous tous les continents." },
  { ere: 5, id: "panspermie",   nom: "Panspermie",          desc: "Des spores qui voyagent sur les comètes." },
  { ere: 5, id: "nebuleuse",    nom: "Nébuleuse fongique",  desc: "Un nuage de spores grand comme un système solaire." },
  { ere: 5, id: "galaxie",      nom: "Mycélium galactique", desc: "Une galaxie reliée filament par filament." },
];

// ---- Lignées : débloquées par le nombre de Sporulations ------------------------
// Chaque lignée ajoute une colonie placée juste après une colonie existante (« apres »),
// un peu plus chère et plus rentable qu'elle. Son effet est actif dès 1 exemplaire.
export const LIGNEES = [
  { sporulations: 1,   id: "morilles",   nom: "Morilles",        apres: "foret",
    colonie: { id: "morilliere", nom: "Morillière", desc: "Les morilles surgissent après les feux de forêt." },
    effetDesc: "Colonies du Sous-bois ×2", effet: e => { e.multEre[1] *= 2; } },
  { sporulations: 3,   id: "lumineux",   nom: "Bioluminescents", apres: "fourmis",
    colonie: { id: "panellus", nom: "Panellus lumineux", desc: "Ils éclairent la forêt d'une lueur verte." },
    effetDesc: "Lucioles 2× plus fréquentes", effet: e => { e.lucioleFrequence *= 2; } },
  { sporulations: 5,   id: "cordyceps",  nom: "Cordyceps",       apres: "lichen",
    colonie: { id: "cordyceps", nom: "Cordyceps des insectes", desc: "Un parasite qui fait travailler les insectes pour lui." },
    effetDesc: "+5 % de chance de clic critique", effet: e => { e.critChance += 0.05; } },
  { sporulations: 8,   id: "moisissures", nom: "Moisissures",    apres: "armillaire",
    colonie: { id: "penicillium", nom: "Colonie de Penicillium", desc: "Une moisissure qui a changé la médecine." },
    effetDesc: "Colonies 5 % moins chères", effet: e => { e.reducPrix *= 0.95; } },
  { sporulations: 12,  id: "levures",    nom: "Levures",         apres: "nuages",
    colonie: { id: "fermentation", nom: "Cuve de fermentation", desc: "Des milliards de levures qui travaillent sans dormir." },
    effetDesc: "Production hors-ligne jusqu'à 24 h", effet: e => { e.horsLigneMaxH = Math.max(e.horsLigneMaxH, 24); } },
  { sporulations: 16,  id: "radiotrophes", nom: "Radiotrophes",  apres: "gaia",
    colonie: { id: "reacteur", nom: "Champignons de réacteur", desc: "Ils se nourrissent de radiations, comme à Tchernobyl." },
    effetDesc: "Colonies de la Planète ×3", effet: e => { e.multEre[4] *= 3; } },
  { sporulations: 20,  id: "stellaires", nom: "Stellaires",      apres: "galaxie",
    colonie: { id: "etoile", nom: "Spores d'étoile", desc: "Des spores nées dans le cœur d'une étoile." },
    effetDesc: "Toute la production ×5", effet: e => { e.multProd *= 5; } },
];

// Construit la liste complète des colonies avec leurs prix et productions.
function construireColonies() {
  const { prixBase, prixRatio, prodBase, prodRatio } = PROGRESSION;
  const liste = COLONIES_DE_BASE.map((c, rang) => ({
    ...c, rang, prix: arrondi(prixBase * Math.pow(prixRatio, rang)), prod: prodBase * Math.pow(prodRatio, rang),
  }));
  for (const c of COLONIES_CLIC) liste.push({ ...c, prod: 0 });
  for (const l of LIGNEES) {
    const ref = liste.find(c => c.id === l.apres);
    const rang = ref.rang + 0.5; // à mi-chemin entre deux colonies, un peu plus rentable
    liste.push({
      ...l.colonie, ere: ref.ere, rang, lignee: l.id,
      prix: prixBase * Math.pow(prixRatio, rang), prod: prodBase * Math.pow(prodRatio, rang) * 1.5,
    });
  }
  return liste.sort((a, b) => a.rang - b.rang);
}
export const BATIMENTS = construireColonies();

// Coût de chaque ère : deux fois le prix de sa première colonie. On l'achète avec ses spores.
export const COUT_ERE = 2;
ERES.forEach((ere, i) => {
  ere.cout = i === 0 ? 0 : BATIMENTS.find(b => b.ere === i && !b.lignee && !b.clic).prix * COUT_ERE;
});

// ---- Améliorations (achetées avec des spores, perdues à la Sporulation) ---------
// Leur prix suit celui des colonies de leur ère.
const P = rang => PROGRESSION.prixBase * Math.pow(PROGRESSION.prixRatio, rang);
export const AMELIORATIONS = [
  { ere: 0, id: "chapeau",   icone: "chapeau", nom: "Chapeau plus large",    desc: "Clic ×2",                      prix: 100,       effet: e => { e.multClic *= 2; } },
  { ere: 0, id: "lamelles",  icone: "lamelles", nom: "Lamelles serrées",      desc: "Clic ×2",                      prix: P(1.2),    effet: e => { e.multClic *= 2; } },
  { ere: 0, id: "doigts",    icone: "clic", nom: "Doigts de fée",         desc: "Le clic gagne 3 % de la production par seconde", prix: P(1.8), effet: e => { e.clicBonus += 0.03; } },
  { ere: 0, id: "eclatant",  icone: "eclat", nom: "Chapeau éclatant",      desc: "Clic ×3",                      prix: P(2.2),    effet: e => { e.multClic *= 3; } },
  { ere: 0, id: "pluie",     icone: "goutte", nom: "Pluie d'automne",       desc: "Toutes les colonies ×2",       prix: P(2.5),    effet: e => { e.multProd *= 2; } },
  { ere: 1, id: "symbiose",  icone: "racines", nom: "Symbiose racinaire",    desc: "Le clic gagne 3 % de la production par seconde", prix: P(3.5), effet: e => { e.clicBonus += 0.03; } },
  { ere: 1, id: "brume",     icone: "brume", nom: "Brume du matin",        desc: "Toutes les colonies ×2",       prix: P(4.5),    effet: e => { e.multProd *= 2; } },
  { ere: 1, id: "humus",     icone: "humus", nom: "Humus profond",         desc: "Colonies du Sous-bois ×3",     prix: P(5.2),    effet: e => { e.multEre[1] *= 3; } },
  { ere: 2, id: "galeries",  icone: "galerie", nom: "Galeries profondes",    desc: "Colonies des Symbioses ×3",    prix: P(6.5),    effet: e => { e.multEre[2] *= 3; } },
  { ere: 2, id: "paume",     icone: "paume", nom: "Paume mycélienne",      desc: "Le clic gagne 5 % de la production par seconde", prix: P(6.8), effet: e => { e.clicBonus += 0.05; } },
  { ere: 2, id: "sucre",     icone: "sucre", nom: "Sucre des arbres",      desc: "Toutes les colonies ×2",       prix: P(8),      effet: e => { e.multProd *= 2; } },
  { ere: 3, id: "royale",    icone: "couronne", nom: "Luciole royale",        desc: "Les lucioles rapportent ×3",   prix: P(9.3),    effet: e => { e.lucioleMult *= 3; } },
  { ere: 3, id: "geants",    icone: "geant", nom: "Main des géants",       desc: "Le clic gagne 5 % de la production par seconde", prix: P(9.8), effet: e => { e.clicBonus += 0.05; } },
  { ere: 3, id: "millenaire",icone: "sablier", nom: "Croissance millénaire", desc: "Colonies des Géants ×3",       prix: P(10.3),   effet: e => { e.multEre[3] *= 3; } },
  { ere: 4, id: "climat",    icone: "globe", nom: "Climat fongique",       desc: "Colonies de la Planète ×3",    prix: P(11.5),   effet: e => { e.multEre[4] *= 3; } },
  { ere: 4, id: "sporee",    icone: "vague", nom: "Sporée mondiale",       desc: "Le clic gagne 5 % de la production par seconde", prix: P(12.3), effet: e => { e.clicBonus += 0.05; } },
  { ere: 5, id: "vent",      icone: "vent", nom: "Vent solaire",          desc: "Colonies du Cosmos ×3",        prix: P(13.5),   effet: e => { e.multEre[5] *= 3; } },
  { ere: 5, id: "geste",     icone: "constellation", nom: "Geste cosmique",        desc: "Le clic gagne 5 % de la production par seconde", prix: P(14.2), effet: e => { e.clicBonus += 0.05; } },
  { ere: 5, id: "big",       icone: "explosion", nom: "Grande sporulation",    desc: "Toutes les colonies ×5",       prix: P(15.3),   effet: e => { e.multProd *= 5; } },
];

// Améliorations de colonie : chaque colonie en a 3, qui apparaissent quand on en possède assez.
// Prix = 20 fois le prix de l'exemplaire « requis » (elles restent abordables au bon moment).
export const NIVEAUX_COLONIE = [
  { requis: 10,  nom: "Rosée nourricière", fois: 2 },
  { requis: 50,  nom: "Sélection patiente", fois: 2 },
  { requis: 150, nom: "Âge d'or",          fois: 3 },
];
for (const b of BATIMENTS) {
  NIVEAUX_COLONIE.forEach((n, i) => AMELIORATIONS.push({
    ere: b.ere, id: `${b.id}-${i + 1}`, colonie: b.id, requis: n.requis, niveau: i + 1,
    nom: `${n.nom} · ${b.nom}`, desc: `${b.nom} ×${n.fois} (débloquée à ${n.requis})`,
    prix: b.prix * Math.pow(CROISSANCE_ERE[b.ere], n.requis) * 20,
    effet: e => { e.multColonie[b.id] = (e.multColonie[b.id] ?? 1) * n.fois; },
  }));
}

// ---- Paliers ---------------------------------------------------------------
// À ces niveaux, la production de chaque exemplaire d'une colonie est multipliée
// par le bonus de palier (×4, ×5 avec la mutation « Paliers renforcés »).
export const BONUS_PALIER = 4;
export const PALIERS_BONUS = [25, 50, 100, 150, 200, 300, 400, 500];

// ---- Luciole -----------------------------------------------------------------
// Apparaît toutes les 40 à 120 s (divisé par la fréquence), reste quelques secondes,
// donne des secondes de production (au moins 20 clics, utile au tout début).
export const LUCIOLE = { delaiMin: 40, delaiMax: 120, duree: 10, secondesDeProduction: 30, minimumEnClics: 20 };
// Luciole dorée (mutation) : frénésie, production multipliée pendant quelques secondes.
export const FRENESIE = { chance: 0.08, mult: 7, duree: 30 };

// ---- Hors-ligne --------------------------------------------------------------
// 25 % de la production pendant l'absence, 8 h au plus (les mutations améliorent les deux).
export const HORS_LIGNE = { taux: 0.25, maxHeures: 8 };

// ---- Sporulation (prestige 1) ------------------------------------------------------
// Gain = (total récolté / diviseur) ^ 0,2. Exposant volontairement bas : plus haut, la partie s'emballe. Chaque spore ancestrale gagnée
// donne aussi +1 % de production pour toujours, même dépensée.
export const SPORULATION = { seuil: 1e10, diviseur: 1e9, exposant: 0.2, bonusParAncestrale: 0.01 };

// ---- Arbre des mutations (acheté avec les spores ancestrales) --------------------
// Trois branches. Chaque mutation demande la précédente de sa branche.
export const BRANCHES = [
  { id: "recolte",    nom: "Récolte",    desc: "Le clic" },
  { id: "croissance", nom: "Croissance", desc: "La production" },
  { id: "hasard",     nom: "Hasard",     desc: "Les lucioles" },
];
export const MUTATIONS = [
  { branche: "recolte", id: "r1", nom: "Spores collantes",   cout: 1,     desc: "Clic ×3",                                   effet: e => { e.multClic *= 3; } },
  { branche: "recolte", id: "r2", nom: "Toucher mycélien",   cout: 5,     desc: "Le clic gagne 2 % de la production par seconde", effet: e => { e.clicBonus += 0.02; } },
  { branche: "recolte", id: "r3", nom: "Cordon fongique",    cout: 25,    desc: "1 clic automatique par seconde",            effet: e => { e.clicsAuto += 1; } },
  { branche: "recolte", id: "r4", nom: "Frappe sporale",     cout: 150,    desc: "+5 % de chance de clic critique (×10)",    effet: e => { e.critChance += 0.05; } },
  { branche: "recolte", id: "r5", nom: "Mains pleines",      cout: 1000,   desc: "5 clics automatiques par seconde",          effet: e => { e.clicsAuto += 4; } },
  { branche: "recolte", id: "r6", nom: "Critiques en chaîne", cout: 8000,  desc: "Les critiques font ×50 au lieu de ×10",     effet: e => { e.critMult = 50; } },
  { branche: "recolte", id: "r7", nom: "Récolte éternelle",  cout: 60000,  desc: "Le clic gagne 5 % de la production par seconde", effet: e => { e.clicBonus += 0.05; } },
  { branche: "recolte", id: "r8", nom: "Maître cueilleur",   cout: 500000, desc: "Clic ×100",                                 effet: e => { e.multClic *= 100; } },

  { branche: "croissance", id: "c1", nom: "Sol fertile",        cout: 1,     desc: "Production ×1,5",                         effet: e => { e.multProd *= 1.5; } },
  { branche: "croissance", id: "c2", nom: "Départ rapide",      cout: 5,     desc: "Chaque Sporulation commence avec 10 mousses et 5 souches", effet: e => { e.depart = true; } },
  { branche: "croissance", id: "c3", nom: "Spores résistantes", cout: 25,    desc: "Production hors-ligne à 50 % au lieu de 25 %", effet: e => { e.horsLigneTaux = 0.5; } },
  { branche: "croissance", id: "c4", nom: "Paliers renforcés",  cout: 150,    desc: "Bonus de palier ×5 au lieu de ×4",       effet: e => { e.bonusPalier = 5; } },
  { branche: "croissance", id: "c5", nom: "Mémoire génétique",  cout: 1000,   desc: "Garder les améliorations après une Sporulation", effet: e => { e.garderAmeliorations = true; } },
  { branche: "croissance", id: "c6", nom: "Prix doux",          cout: 8000,   desc: "Colonies 10 % moins chères",             effet: e => { e.reducPrix *= 0.9; } },
  { branche: "croissance", id: "c7", nom: "Sommeil profond",    cout: 60000,  desc: "Production hors-ligne jusqu'à 16 h",     effet: e => { e.horsLigneMaxH = Math.max(e.horsLigneMaxH, 16); } },
  { branche: "croissance", id: "c8", nom: "Explosion de croissance", cout: 500000, desc: "Production ×10",                   effet: e => { e.multProd *= 10; } },

  { branche: "hasard", id: "h1", nom: "Lucioles curieuses", cout: 2,     desc: "Lucioles 30 % plus fréquentes",             effet: e => { e.lucioleFrequence *= 1.3; } },
  { branche: "hasard", id: "h2", nom: "Lueur durable",      cout: 5,     desc: "Les lucioles restent 15 s",                  effet: e => { e.lucioleDuree = 15; } },
  { branche: "hasard", id: "h3", nom: "Festin lumineux",    cout: 25,    desc: "Les lucioles rapportent ×2",                 effet: e => { e.lucioleMult *= 2; } },
  { branche: "hasard", id: "h4", nom: "Essaim",             cout: 150,   desc: "10 % de chance qu'un essaim de 5 lucioles apparaisse", effet: e => { e.essaim = 0.1; } },
  { branche: "hasard", id: "h5", nom: "Héritage lumineux",  cout: 1000,   desc: "+25 % de spores ancestrales gagnées",        effet: e => { e.multAncestralesGain *= 1.25; } },
  { branche: "hasard", id: "h6", nom: "Luciole dorée",      cout: 8000,  desc: "8 % des lucioles déclenchent une frénésie : production ×7 pendant 30 s", effet: e => { e.lucioleDoree = true; } },
  { branche: "hasard", id: "h7", nom: "Nuit étoilée",       cout: 60000,  desc: "Lucioles 2× plus fréquentes",                effet: e => { e.lucioleFrequence *= 2; } },
  { branche: "hasard", id: "h8", nom: "Destin fongique",    cout: 500000, desc: "Spores ancestrales gagnées ×2",              effet: e => { e.multAncestralesGain *= 2; } },
];

// ---- Grande Fructification (prestige 2) --------------------------------------------
// Possible après assez de Sporulations dans la partie en cours, une fois le Cosmos atteint.
// Remet à zéro spores, ancestrales et mutations. Les lignées restent débloquées.
// Gain = (ancestrales gagnées / diviseur) ^ exposant. Chaque spore primordiale donne +25 % de production, pour toujours.
export const FRUCTIFICATION = { sporulationsMin: 10, ereMin: 5, diviseur: 100, exposant: 0.5, bonusParPrimordiale: 0.25 };
