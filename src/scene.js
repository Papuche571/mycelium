// La scène : une photo de forêt par ère en fond, le grand champignon à cliquer (photo détourée)
// et, autour de lui, un petit jardin de champignons féeriques qui pousse avec les colonies.
// Redessinée après chaque achat, pas à chaque tick. L'animation continue est dans vivant.js.
import { BATIMENTS } from "./donnees.js";
import { ereActuelle, nombre, aAchete } from "./moteur.js";
import { IMAGES } from "./images.js";
import { reglerVivant } from "./vivant.js";

// Chaque colonie a sa teinte (rotation de couleur appliquée à la photo du champignon)
// et la couleur de sa lueur une fois les grands paliers atteints.
const ASPECT = {
  // mousse et souche ont leur propre dessin (touffes de mousse, vraie souche qui pourrit)
  mousse:       { teinte: 95,  lueur: "#b8f08a", aPart: true },
  souche:       { teinte: 25,  lueur: "#ffc46b", aPart: true },
  hyphes:       { teinte: 0,   lueur: "#fff2c2" },
  rond:         { teinte: 300, lueur: "#ff9ad5" },
  foret:        { teinte: 60,  lueur: "#d8ff8a" },
  truffiere:    { teinte: 15,  lueur: "#ffb86b", sombre: true },
  fourmis:      { teinte: 340, lueur: "#ff8a8a" },
  lichen:       { teinte: 45,  lueur: "#fff08a" },
  mycorhizes:   { teinte: 170, lueur: "#8affd8" },
  armillaire:   { teinte: 35,  lueur: "#ffe08a" },
  prototaxites: { teinte: 210, lueur: "#a8c8ff" },
  nuages:       { teinte: 190, lueur: "#c8f0ff" },
  gaia:         { teinte: 140, lueur: "#8affa8" },
  panspermie:   { teinte: 220, lueur: "#9ab8ff" },
  nebuleuse:    { teinte: 270, lueur: "#d09aff" },
  galaxie:      { teinte: 250, lueur: "#b0a0ff" },
  morilliere:   { teinte: 30,  lueur: "#ffd09a", sombre: true },
  panellus:     { teinte: 110, lueur: "#a8ff70" },
  cordyceps:    { teinte: 20,  lueur: "#ffa050" },
  penicillium:  { teinte: 180, lueur: "#90e8e0" },
  fermentation: { teinte: 50,  lueur: "#fff0b0" },
  reacteur:     { teinte: 100, lueur: "#c0ff50" },
  etoile:       { teinte: 230, lueur: "#ffffff" },
};
const NIVEAU_MAX = 500;
// Nombre de petits champignons visibles selon le nombre d'exemplaires.
const SEUILS_VISIBLES = [1, 25, 100];
const croissance = n => Math.sqrt(Math.min(n, NIVEAU_MAX) / NIVEAU_MAX); // 0 → 1

// Hasard « figé » : mêmes positions à chaque dessin, pour que rien ne saute.
function hasard(graine) {
  return () => {
    graine = graine + 0x6D2B79F5 | 0;
    let t = Math.imul(graine ^ graine >>> 15, 1 | graine);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

let ereAffichee = -1, photoActive = "A";
let touffesAffichees = -1, hyphesAffiches = -1, soucheAffichee = -1; // -1 : premier dessin, rien ne s'anime
const dejaVus = new Set(); // les petits champignons déjà affichés ne rejouent pas leur animation de pousse
export function initScene() {
  const racine = document.documentElement.style;
  racine.setProperty("--img-champi", `url("${IMAGES.champignon}")`);
  racine.setProperty("--img-mousse", `url("${IMAGES.mousse}")`);
  racine.setProperty("--img-souche", `url("${IMAGES.souche}")`);
  racine.setProperty("--img-souche-vieille", `url("${IMAGES.soucheVieille}")`);
}

// Fond : fondu enchaîné entre deux calques quand l'ère change.
function changerFond(ere) {
  if (ere === ereAffichee) return;
  const premiere = ereAffichee < 0;
  ereAffichee = ere;
  const suivante = photoActive === "A" ? "B" : "A";
  const el = document.getElementById("photo" + suivante), ancienne = document.getElementById("photo" + photoActive);
  el.style.backgroundImage = `url("${IMAGES.eres[ere]}")`;
  el.classList.add("visible"); ancienne.classList.remove("visible");
  if (premiere) ancienne.style.backgroundImage = el.style.backgroundImage;
  document.getElementById("fondFlou").style.backgroundImage = el.style.backgroundImage;
  photoActive = suivante;
  document.body.dataset.ere = ere;
}

// Le jardin : jusqu'à 3 champignons par colonie, de plus en plus grands et lumineux.
function dessinerJardin(etat) {
  const arriere = [], avant = [], presents = new Set();
  BATIMENTS.forEach((b, k) => {
    const n = nombre(etat, b.id), a = ASPECT[b.id];
    if (!n || !a || a.aPart) return;
    const visibles = SEUILS_VISIBLES.filter(s => n >= s).length, g = croissance(n);
    const r = hasard(97 + k * 31);
    for (let i = 0; i < visibles; i++) {
      const derriere = r() < 0.45;
      let x = r() * 100;
      if (!derriere && x > 32 && x < 68) x = x < 50 ? 32 - r() * 22 : 68 + r() * 22; // pas devant le grand champignon
      const taille = (derriere ? 9 : 12) * (0.75 + 0.7 * g) * (0.85 + r() * 0.3);
      const lumineux = n >= 100;
      const style = [
        `left:${x.toFixed(1)}%`, `bottom:${(derriere ? 14 + r() * 8 : 2 + r() * 6).toFixed(1)}%`,
        `width:${taille.toFixed(1)}%`, `--teinte:${a.teinte}deg`, `--lueur:${a.lueur}`,
        `--retard:${(r() * 4).toFixed(2)}s`, `--sens:${r() < 0.5 ? -1 : 1}`,
      ].join(";");
      const cle = b.id + i, neuf = !dejaVus.has(cle);
      presents.add(cle);
      const cls = ["mini", derriere ? "loin" : "", lumineux ? "lumineux" : "", a.sombre ? "sombre" : "", neuf ? "neuf" : ""].join(" ");
      (derriere ? arriere : avant).push(`<span class="${cls}" style="${style}" data-colonie="${b.id}" title="${b.nom}"></span>`);
    }
  });
  dejaVus.clear(); presents.forEach(c => dejaVus.add(c));
  document.getElementById("jardinArriere").innerHTML = arriere.join("");
  document.getElementById("jardinAvant").innerHTML = avant.join("");
}

// La mousse : une touffe de plus à chaque achat (jusqu'à 14), puis une tous les 25, et elles grossissent.
// Les premières poussent au pied du champignon, les suivantes de plus en plus loin.
function dessinerMousse(etat) {
  const n = nombre(etat, "mousse"), g = croissance(n);
  const compte = n <= 20 ? n : Math.min(34, 20 + Math.floor((n - 20) / 10));
  const r = hasard(1234); let s = "";
  for (let i = 0; i < compte; i++) {
    const cote = i % 2 ? 1 : -1, ecart = 5 + i * 2.6 + r() * 4;
    const x = Math.max(3, Math.min(97, 50 + cote * ecart));
    const l = (14 + r() * 8) * (0.85 + 0.8 * g), neuf = i >= touffesAffichees && touffesAffichees >= 0;
    s += `<span class="touffe${neuf ? " neuf" : ""}" style="left:${x.toFixed(1)}%;bottom:${(3 + r() * 6).toFixed(1)}%;` +
      `width:${l.toFixed(1)}%;--pos:${(r() * 100).toFixed(0)}% ${(r() * 100).toFixed(0)}%;--clarte:${(0.95 + r() * 0.35).toFixed(2)}"></span>`;
  }
  touffesAffichees = compte;
  document.getElementById("mousses").innerHTML = s;
}

// La souche : une vraie photo qui pourrit à chaque achat (le bois brunit et s'assombrit,
// puis une vieille souche couverte de mousse et de polypores remplace la jeune). pourriture = 0 → 1 jusqu'au niveau 200.
function dessinerSouche(etat) {
  const n = nombre(etat, "souche"), el = document.getElementById("souche");
  el.hidden = n === 0;
  if (!n) return;
  const pourriture = Math.min(1, Math.sqrt(n / 200));
  el.style.setProperty("--pourriture", pourriture.toFixed(3));
  el.style.width = (40 + 14 * croissance(n)).toFixed(1) + "%";
  // Petits champignons qui colonisent la souche (un tous les 25 exemplaires).
  const r = hasard(77); let s = "";
  // Petits champignons sur la souche : un tous les 5 jusqu'à 25, puis un tous les 25 (10 au plus).
  const champis = Math.min(10, n < 25 ? Math.floor(n / 5) : 5 + Math.floor((n - 25) / 25));
  for (let i = 0; i < champis; i++) {
    const neuf = soucheAffichee >= 0 && i >= soucheChampis(soucheAffichee);
    s += `<span class="mini sur-souche${neuf ? " neuf" : ""}" style="left:${(15 + r() * 60).toFixed(0)}%;bottom:${(25 + r() * 22).toFixed(0)}%;` +
      `width:${(9 + r() * 6).toFixed(0)}%;--teinte:25deg;--sens:${r() < 0.5 ? -1 : 1};--retard:${(r() * 3).toFixed(1)}s"></span>`;
  }
  document.getElementById("soucheDecor").innerHTML = s;
  // La mousse grimpe sur la souche, achat après achat (pleine à 60).
  el.style.setProperty("--mousse-souche", Math.min(1, n / 60).toFixed(3));
  soucheAffichee = n;
}

const soucheChampis = n => Math.min(10, n < 25 ? Math.floor(n / 5) : 5 + Math.floor((n - 25) / 25));

// Le mycélium lumineux sous le champignon : un filament de plus tous les quelques réseaux d'hyphes.
function dessinerHyphes(etat) {
  const n = nombre(etat, "hyphes"), sym = aAchete(etat, "symbiose");
  const compte = Math.min(36, n <= 20 ? n : 20 + Math.floor((n - 20) / 10));
  const r = hasard(7); let s = "";
  for (let i = 0; i < compte; i++) {
    // Les filaments partent du pied du champignon et s'étalent de plus en plus loin sur le sol.
    const cote = i % 2 ? 1 : -1, portee = 12 + Math.min(i, 24) * 1.6 + r() * 8;
    const x1 = 50 + cote * portee, y1 = 35 + r() * 60, cx = 50 + cote * portee * (0.3 + r() * 0.4), cy = 10 + r() * 70;
    const neuf = hyphesAffiches >= 0 && i >= hyphesAffiches;
    s += `<path pathLength="100" class="${neuf ? "neuf" : ""}" d="M${(50 + (r() - 0.5) * 6).toFixed(1)} 4 Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}" style="--retard:${(r() * 3).toFixed(2)}s"/>`;
  }
  hyphesAffiches = compte;
  const svg = document.getElementById("hyphes");
  svg.innerHTML = s;
  svg.classList.toggle("symbiose", sym);
}

// Juste après un achat : un petit éclat sur ce qui vient de changer dans la scène.
export function signalerAchat(id) {
  const cible = id === "mousse" ? document.getElementById("mousses")
    : id === "souche" ? document.getElementById("souche")
    : id === "hyphes" ? document.getElementById("hyphes")
    : null;
  const els = cible ? [cible] : [...document.querySelectorAll(`.mini[data-colonie="${id}"]`)];
  for (const el of els) { el.classList.remove("eclat"); void el.getBoundingClientRect(); el.classList.add("eclat"); }
}

export function dessinerScene(etat) {
  const ere = ereActuelle(etat);
  changerFond(ere);
  dessinerJardin(etat);
  dessinerMousse(etat);
  dessinerSouche(etat);
  dessinerHyphes(etat);
  const zone = document.getElementById("zone");
  zone.classList.toggle("grand-chapeau", aAchete(etat, "chapeau"));
  zone.classList.toggle("lamelles", aAchete(etat, "lamelles"));
  document.body.classList.toggle("brume", aAchete(etat, "brume"));
  // La mousse : un tapis de plus en plus épais au pied du champignon.
  const mousse = nombre(etat, "mousse");
  zone.style.setProperty("--mousse", mousse ? (0.35 + 0.65 * croissance(mousse)).toFixed(2) : "0");
  // L'ambiance vivante : plus de colonies = plus de lucioles et de pollen coloré.
  const possedees = BATIMENTS.filter(b => nombre(etat, b.id) > 0);
  const total = possedees.reduce((s, b) => s + nombre(etat, b.id), 0);
  reglerVivant({
    lucioles: Math.min(40, 4 + Math.round(Math.sqrt(total) * 1.2)),
    pollen: Math.min(110, 30 + possedees.length * 4),
    couleurs: ["255,226,150", "255,244,214", ...possedees.slice(-6).map(b => rgb(ASPECT[b.id]?.lueur ?? "#fff2c2"))],
    pluie: aAchete(etat, "pluie"),
    petales: aAchete(etat, "brume") || ere <= 1,
  });
}
const rgb = hex => hex.match(/\w\w/g).map(v => parseInt(v, 16)).join(",");
