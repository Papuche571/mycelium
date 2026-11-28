// Toutes les données du jeu. Pour ajouter du contenu, on ajoute une entrée ici.

// La partie avance d'ère en ère. Une ère se débloque quand le total de spores
// récoltées depuis la dernière Sporulation atteint son « seuil ».
export const ERES = [
  { nom: "Sol humide",  seuil: 0,    desc: "Quelques filaments dans la terre mouillée." },
  { nom: "Sous-bois",   seuil: 1e4,  desc: "Le champignon conquiert la forêt." },
  { nom: "Symbioses",   seuil: 1e7,  desc: "Fourmis, algues et arbres travaillent pour toi." },
  { nom: "Géants",      seuil: 1e10, desc: "Des organismes de plusieurs kilomètres." },
  { nom: "Planète",     seuil: 1e12, desc: "Tout le sol du monde est relié." },
  { nom: "Cosmos",      seuil: 1e15, desc: "Les spores voyagent entre les étoiles." },
];
// Chaque colonie coûte environ 11× la précédente et produit environ 6× plus.
export const BATIMENTS = [
  { ere: 0, id: "mousse",      nom: "Tapis de mousse",       desc: "Garde l'humidité au pied des champignons.",     prix: 15,     prod: 0.1 },
  { ere: 0, id: "souche",      nom: "Souche pourrissante",   desc: "Un festin de bois mort.",                       prix: 100,    prod: 1 },
  { ere: 0, id: "hyphes",      nom: "Réseau d'hyphes",       desc: "Des kilomètres de filaments sous la terre.",    prix: 1100,   prod: 8 },
  { ere: 1, id: "rond",        nom: "Rond de sorcières",     desc: "Un cercle parfait de fructifications.",         prix: 12000,  prod: 47 },
  { ere: 1, id: "foret",       nom: "Forêt ancienne",        desc: "Chaque arbre est relié au mycélium.",           prix: 130000, prod: 260 },
  { ere: 1, id: "truffiere",   nom: "Truffière",             desc: "Des trésors cachés sous les chênes.",           prix: 1.4e6,  prod: 1400 },
  { ere: 2, id: "fourmis",     nom: "Fourmis jardinières",   desc: "Elles cultivent tes champignons dans leurs galeries.", prix: 2e7, prod: 7800 },
  { ere: 2, id: "lichen",      nom: "Lichens pionniers",     desc: "Algue et champignon, inséparables, sur la roche nue.", prix: 3.3e8, prod: 44000 },
  { ere: 2, id: "mycorhizes",  nom: "Réseau mycorhizien",    desc: "Les arbres s'échangent du sucre par tes filaments.",  prix: 5.1e9, prod: 2.6e5 },
  { ere: 3, id: "armillaire",  nom: "Armillaire géant",      desc: "Un seul individu sur 900 hectares.",            prix: 7.5e10, prod: 1.6e6 },
  { ere: 3, id: "prototaxites",nom: "Prototaxites",          desc: "Des troncs-champignons de 8 mètres, comme il y a 400 millions d'années.", prix: 1e12, prod: 1e7 },
  { ere: 4, id: "nuages",      nom: "Nuages de spores",      desc: "Tes spores ensemencent la pluie du monde entier.", prix: 1.4e13, prod: 6.5e7 },
  { ere: 4, id: "gaia",        nom: "Planète mycélienne",    desc: "Un seul réseau sous tous les continents.",      prix: 1.7e14, prod: 4.3e8 },
  { ere: 5, id: "panspermie",  nom: "Panspermie",            desc: "Des spores qui voyagent sur les comètes.",      prix: 2.6e16, prod: 2.1e10 },
  { ere: 5, id: "nebuleuse",   nom: "Nébuleuse fongique",    desc: "Un nuage de spores grand comme un système solaire.", prix: 3.1e17, prod: 1.5e11 },
  { ere: 5, id: "galaxie",     nom: "Mycélium galactique",   desc: "Une galaxie reliée filament par filament.",     prix: 4e18,   prod: 1.1e12 },
];
export const AMELIORATIONS = [
  { ere: 0, id: "chapeau",   nom: "Chapeau plus large",    desc: "Clic ×2",                    prix: 100,    effet: e => e.multClic *= 2 },
  { ere: 0, id: "lamelles",  nom: "Lamelles serrées",      desc: "Clic ×2",                    prix: 1000,   effet: e => e.multClic *= 2 },
  { ere: 0, id: "pluie",     nom: "Pluie d'automne",       desc: "Toutes les colonies ×2",     prix: 5000,   effet: e => e.multProd *= 2 },
  { ere: 1, id: "symbiose",  nom: "Symbiose racinaire",    desc: "Le clic gagne 1 % de la production par seconde", prix: 50000, effet: e => e.clicBonus += 0.01 },
  { ere: 1, id: "brume",     nom: "Brume du matin",        desc: "Toutes les colonies ×2",     prix: 200000, effet: e => e.multProd *= 2 },
  { ere: 2, id: "galeries",  nom: "Galeries profondes",    desc: "Colonies des Symbioses ×3",  prix: 2e8,    effet: e => e.multEre[2] *= 3 },
  { ere: 2, id: "sucre",     nom: "Sucre des arbres",      desc: "Toutes les colonies ×2",     prix: 5e9,    effet: e => e.multProd *= 2 },
  { ere: 3, id: "royale",    nom: "Luciole royale",        desc: "La luciole donne 60 s de production au lieu de 20", prix: 1e11, effet: e => e.lucioleSec = 60 },
  { ere: 3, id: "millenaire",nom: "Croissance millénaire", desc: "Colonies des Géants ×3",     prix: 5e11,   effet: e => e.multEre[3] *= 3 },
  { ere: 4, id: "climat",    nom: "Climat fongique",       desc: "Colonies de la Planète ×3",  prix: 1e14,   effet: e => e.multEre[4] *= 3 },
  { ere: 4, id: "sporee",    nom: "Sporée mondiale",       desc: "Le clic gagne 5 % de la production par seconde", prix: 1e15, effet: e => e.clicBonus += 0.05 },
  { ere: 5, id: "vent",      nom: "Vent solaire",          desc: "Colonies du Cosmos ×3",      prix: 1e17,   effet: e => e.multEre[5] *= 3 },
  { ere: 5, id: "big",       nom: "Grande sporulation",    desc: "Toutes les colonies ×5",     prix: 1e19,   effet: e => e.multProd *= 5 },
];
export const CROISSANCE = 1.15;
export const CLE = "mycelium-sauvegarde-v1";

// Sporulation : on recommence à zéro en échange de « spores ancestrales »,
// qui donnent chacune +5 % de production et de clic pour toujours.
export const SPORULATION = { seuil: 1e9, diviseur: 1e8, bonusParAncestrale: 0.05 };

// Bonus de palier : à ces niveaux, la production de chaque exemplaire d'une colonie
// est multipliée par BONUS_PALIER, définitivement.
export const BONUS_PALIER = 4;
export const PALIERS_BONUS = [25, 100, 200, 350, 500];

// Luciole : apparaît toutes les 30 à 90 s, reste 10 s, donne 20 s de production
// (au moins 20 clics, pour que ce soit utile au début).
export const LUCIOLE = { delaiMin: 30, delaiMax: 90, duree: 10, secondesDeProduction: 20, minimumEnClics: 20 };
