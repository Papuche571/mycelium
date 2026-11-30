// Les photos du jeu. Toutes viennent de Wikimedia Commons et sont dans le domaine public
// (CC0 ou œuvres de la NASA) : libres d'utilisation, même commerciale, sans obligation de citer.
// On les cite quand même dans Options › Crédits photo. Pour en changer : outils/preparer-images.py.
import champignon from "./images/champignon.webp";
import mousse from "./images/mousse.webp";
import souche from "./images/souche.webp";
import soucheVieille from "./images/souche-vieille.webp";
import ere0 from "./images/ere0.webp";
import ere1 from "./images/ere1.webp";
import ere2 from "./images/ere2.webp";
import ere3 from "./images/ere3.webp";
import ere4 from "./images/ere4.webp";
import ere5 from "./images/ere5.webp";

export const IMAGES = { champignon, mousse, souche, soucheVieille, eres: [ere0, ere1, ere2, ere3, ere4, ere5] };

const COMMONS = "https://commons.wikimedia.org/wiki/File:";
export const CREDITS = [
  { role: "Champignon", titre: "Amanita muscaria (Fly Agaric)", auteur: "Bernard Spragg", licence: "CC0", page: COMMONS + "Amanita_muscaria._(Fly_Agaric)_(32830552834).jpg" },
  { role: "Mousse", titre: "Tree shadows on moss", auteur: "Sven Schlager (Unsplash)", licence: "CC0", page: COMMONS + "Tree_shadows_on_moss_(Unsplash).jpg" },
  { role: "Souche", titre: "Big tree stump in Anderson Park", auteur: "Simplificationalizer", licence: "CC0", page: COMMONS + "Big_tree_stump_in_Anderson_Park.jpg" },
  { role: "Souche pourrie", titre: "Mushrooms on tree stump with green moss, Ehrenbach", auteur: "Gerda Arendt", licence: "CC0", page: COMMONS + "Mushrooms_on_tree_stump_with_green_moss,_Ehrenbach.jpg" },
  { role: "Sol humide", titre: "Mossy cloud forest", auteur: "Javith Dulnita", licence: "CC0", page: COMMONS + "Mossy_cloud_forest.jpg" },
  { role: "Sous-bois", titre: "Magic light", auteur: "Ricardo Gomez Angel (Unsplash)", licence: "CC0", page: COMMONS + "Magic_light_(Unsplash).jpg" },
  { role: "Symbioses", titre: "Path to a sunny patch in Gullmarsskogen ravine", auteur: "W.carter", licence: "CC0", page: COMMONS + "Path_to_a_sunny_patch_in_Gullmarsskogen_ravine_1.jpg" },
  { role: "Géants", titre: "Forest ray of sunshine", auteur: "Pixel.la", licence: "CC0", page: COMMONS + "Forest-ray-of-sunshine-sunbeams_(23957956609).jpg" },
  { role: "Planète", titre: "The Blue Marble", auteur: "NASA, équipage d'Apollo 17", licence: "domaine public", page: COMMONS + "The_Blue_Marble_(remastered).jpg" },
  { role: "Cosmos", titre: "Pillars of Creation", auteur: "NASA, ESA, Hubble Heritage Team", licence: "domaine public", page: COMMONS + "Pillars_of_creation_2014_HST_WFC3-UVIS_full-res_denoised.jpg" },
];
