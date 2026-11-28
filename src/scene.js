// Dessin de la scène cliquable (SVG). Redessinée après chaque achat, pas à chaque tick.
// Chaque colonie a sa couche. Jusqu'au niveau 500 : plus d'éléments (MOTIFS),
// plus grands (croissance) et une couleur par palier (PALIERS + COULEURS).
import { ereActuelle as ereDe, nombre as nombreDe, aAchete } from "./moteur.js";

let E; // état en cours de dessin
const nb = id => nombreDe(E, id);
const achete = id => aAchete(E, id);
const ereActuelle = () => ereDe(E);

// Chaque colonie dessine sa propre couche. Jusqu'au niveau 500 :
//  - le nombre d'éléments augmente (un par achat au début, puis un tous les « pas » achats),
//  - leur taille grandit un peu à chaque achat,
//  - la couleur change à chaque palier de PALIERS.
const NIVEAU_MAX = 500;
const PALIERS = [1, 25, 100, 200, 350, 500];
const COULEURS = {
  mousse: ["#9cbf6e", "#6fa552", "#3f8a4f", "#2f7a72", "#8f9a3a", "#d4e26a"],
  souche: ["#e0a45a", "#d07a3a", "#c4553b", "#9a4a8a", "#5a7fc0", "#f2d36b"],
  hyphes: ["#f4efe6", "#efe2c4", "#e9cf8f", "#e8b85a", "#f0a0c8", "#fff6a8"],
  rond:   ["#d9c3a0", "#c9483b", "#a8417a", "#6b4fb0", "#3f9fb0", "#f5e27a"],
  foret:  ["#5f8a5c", "#4c7a52", "#c2873a", "#a4523e", "#4f6f8f", "#c9d3dc"],
  truffiere:  ["#4a3a2c", "#5c4030", "#6e4a3a", "#7a5a2e", "#8a6a3a", "#e8c25a"],
  fourmis:    ["#3a2418", "#6a2a1c", "#8a3a22", "#4a3a6a", "#2a5a6a", "#e8c25a"],
  lichen:     ["#b8c48a", "#e0c25a", "#e08a3a", "#c95a4a", "#8ac0b0", "#f2f0a0"],
  mycorhizes: ["#e9d9a8", "#f0c96a", "#f2a65a", "#9ad0a0", "#7ac8e8", "#fff2a8"],
  armillaire: ["#c99a4a", "#d8a83a", "#e0b84a", "#c8d84a", "#9af07a", "#f0ffb0"],
  prototaxites: ["#8a7a62", "#9a8462", "#7a8a6a", "#6a7a8a", "#8a6a9a", "#d8d0b8"],
  nuages:     ["#e8e2d4", "#f0d8a8", "#f0c0c8", "#c8c0f0", "#a8e0f0", "#fffbe0"],
  gaia:       ["#8ad0b8", "#6ad0a0", "#a0e070", "#e0d070", "#f0a0d0", "#ffffff"],
  panspermie: ["#cfe6f2", "#a8d8f0", "#c8b8f0", "#f0b8d8", "#f0d890", "#ffffff"],
  nebuleuse:  ["#9d8df1", "#b878e0", "#e07ab0", "#5fa8d3", "#6ad0b0", "#fff0c0"],
  galaxie:    ["#c9a0e0", "#a0b0f0", "#80d0f0", "#f0c080", "#f080a0", "#ffffff"],
  morilliere: ["#8a6a48", "#9a7650", "#7a5a3a", "#a08048", "#6a5a4a", "#e0c070"],
  panellus:   ["#9af07a", "#7af0a0", "#7ae0f0", "#a0f07a", "#d0ff7a", "#ffffff"],
  cordyceps:  ["#e08a3a", "#f0a03a", "#e0703a", "#f0c040", "#e05a5a", "#fff0a0"],
  penicillium: ["#7ab0a0", "#6aa8c0", "#5aa0a0", "#8ac0e0", "#a0d0c0", "#e0fff0"],
  fermentation: ["#f0e0b0", "#f0d890", "#e8c870", "#f0b860", "#e0f0a0", "#ffffff"],
  reacteur:   ["#a0f050", "#80f070", "#60f090", "#c0f040", "#50f0c0", "#f0ffb0"],
  etoile:     ["#fff0a0", "#ffd870", "#ffb070", "#f0a0e0", "#a0d0ff", "#ffffff"],
};
const MOTIFS = { // [éléments ajoutés un par un au début, puis un tous les « pas » achats]
  mousse: [40, 8], souche: [8, 30], hyphes: [20, 12], rond: [12, 20], foret: [6, 40],
  truffiere: [6, 50], fourmis: [12, 25], lichen: [8, 40], mycorhizes: [10, 30], armillaire: [6, 50],
  prototaxites: [3, 150], nuages: [3, 150], gaia: [6, 50], panspermie: [3, 80], nebuleuse: [3, 100],
  galaxie: [3, 80], morilliere: [6, 50], panellus: [10, 30], cordyceps: [6, 50], penicillium: [8, 40],
  fermentation: [8, 40], reacteur: [3, 100], etoile: [1, 100],
};
const plafond = n => Math.min(n, NIVEAU_MAX);
function compte(id) {
  const n = plafond(nb(id)), [direct, pas] = MOTIFS[id];
  return n <= direct ? n : direct + Math.floor((n - direct) / pas);
}
const croissance = id => Math.sqrt(plafond(nb(id)) / NIVEAU_MAX); // 0 → 1
function couleur(id) {
  const n = nb(id);
  let i = 0;
  PALIERS.forEach((s, k) => { if (n >= s) i = k; });
  return COULEURS[id][i];
}
function prochainPalier(n) { return PALIERS.find(s => s > n); }

// Hasard « figé » : mêmes positions à chaque dessin, pour que rien ne saute.
function hasard(graine) {
  return () => {
    graine = graine + 0x6D2B79F5 | 0;
    let t = Math.imul(graine ^ graine >>> 15, 1 | graine);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const SOL = 205;
const aLeMax = id => nb(id) >= NIVEAU_MAX;
function eclats(id, x0, x1, y0, y1, graine) {
  if (!aLeMax(id)) return "";
  const r = hasard(graine); let s = "";
  for (let i = 0; i < 8; i++) {
    s += `<circle class="eclat" style="animation-delay:${(r() * 1.8).toFixed(2)}s" cx="${(x0 + r() * (x1 - x0)).toFixed(1)}" cy="${(y0 + r() * (y1 - y0)).toFixed(1)}" r="1.6" fill="#fffbe0"/>`;
  }
  return s;
}

function coucheForet() {
  const r = hasard(5), c = couleur("foret"), g = croissance("foret"); let s = "";
  for (let i = 0; i < compte("foret"); i++) {
    const x = 12 + r() * 276, h = (38 + r() * 34) * (0.7 + 0.5 * g), l = h * 0.32;
    s += `<path d="M${x} ${SOL - h} L${x + l} ${SOL - 4} L${x - l} ${SOL - 4} Z" fill="${c}" opacity="${(0.55 + r() * 0.3).toFixed(2)}"/>`;
  }
  return s + eclats("foret", 10, 290, 110, 190, 51);
}
function coucheHyphes() {
  const r = hasard(7), sym = achete("symbiose");
  const c = sym ? "#e8b85a" : couleur("hyphes"), g = croissance("hyphes"); let s = "";
  for (let i = 0; i < compte("hyphes"); i++) {
    const x1 = 150 + (r() - 0.5) * 290, y1 = 214 + r() * 42;
    const cx = 150 + (r() - 0.5) * 160, cy = 212 + r() * 40;
    s += `<path d="M${150 + (r() - 0.5) * 20} ${SOL + 3} Q${cx} ${cy} ${x1} ${y1}" fill="none" stroke="${c}" stroke-width="${(0.6 + g * 1.2).toFixed(2)}" stroke-linecap="round" opacity="${sym ? 0.95 : 0.7}"/>`;
  }
  return s + eclats("hyphes", 20, 280, 215, 255, 71);
}
function miniChampignon(x, y, taille, c) {
  return `<rect x="${x - taille * 0.18}" y="${y - taille}" width="${taille * 0.36}" height="${taille}" rx="1" fill="#efe9dc"/>` +
    `<path d="M${x - taille * 0.7} ${y - taille * 0.9} Q${x} ${y - taille * 2} ${x + taille * 0.7} ${y - taille * 0.9} Z" fill="${c}"/>`;
}
function coucheRond(devant) {
  const n = compte("rond"), c = couleur("rond"), g = croissance("rond"); let s = "";
  for (let i = 0; i < n; i++) {
    const a = (i / Math.max(n, 1)) * Math.PI * 2 + 0.3;
    const y = 216 + Math.sin(a) * 22;
    if ((y > 216) !== devant) continue;
    s += miniChampignon(150 + Math.cos(a) * 128, y, (6 + g * 6) * (devant ? 1.1 : 0.85), c);
  }
  return s + (devant ? eclats("rond", 20, 280, 190, 236, 91) : "");
}
function melange(a, b, t) { // mélange deux couleurs hex, t de 0 à 1
  const ca = a.match(/\w\w/g).map(v => parseInt(v, 16)), cb = b.match(/\w\w/g).map(v => parseInt(v, 16));
  return "#" + ca.map((v, i) => Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
function coucheSouche() {
  const n = nb("souche");
  if (!n) return "";
  // Plus on achète de souches, plus la souche pourrit : bois plus sombre, sommet effondré,
  // fissures, trous et mousse qui l'envahit (pourriture = croissance de 0 à 1).
  const g = croissance("souche"), l = 26 + 16 * g, h = 22 + 22 * g - 8 * g * g, x = 44, c = couleur("souche");
  const pourri = g, rs = hasard(17);
  const bois = melange("#7a5a3e", "#3e3a2a", pourri), coeur = melange("#c9a77c", "#5a4a32", pourri);
  // sommet de plus en plus déchiqueté
  const dents = 6, haut = [];
  for (let i = 0; i <= dents; i++) {
    const xx = x - l / 2 + 3 + i * (l - 6) / dents;
    haut.push(`L${xx.toFixed(1)} ${(SOL - h + rs() * pourri * 12).toFixed(1)}`);
  }
  let s = `<path d="M${x - l / 2} ${SOL + 2} ${haut.join(" ")} L${x + l / 2} ${SOL + 2} Z" fill="${bois}"/>`;
  if (pourri < 0.35) {
    s += `<ellipse cx="${x}" cy="${SOL - h}" rx="${l / 2 - 3}" ry="4" fill="${coeur}"/>` +
      `<ellipse cx="${x}" cy="${SOL - h}" rx="${l / 4}" ry="2" fill="none" stroke="#8d6a48"/>`;
  }
  for (let i = 0; i < Math.floor(pourri * 9); i++) { // fissures verticales
    const fx = x - l / 2 + 5 + rs() * (l - 10), fy = SOL - 2 - rs() * (h - 10);
    s += `<path d="M${fx.toFixed(1)} ${fy.toFixed(1)} l${(rs() * 3 - 1.5).toFixed(1)} ${(-6 - rs() * 8).toFixed(1)}" stroke="#2a241a" stroke-width="1" opacity="0.7"/>`;
  }
  for (let i = 0; i < Math.floor(pourri * 5); i++) { // trous de pourriture
    s += `<ellipse cx="${(x - l / 2 + 6 + rs() * (l - 12)).toFixed(1)}" cy="${(SOL - 6 - rs() * (h - 14)).toFixed(1)}" rx="${(1.5 + rs() * 2.5).toFixed(1)}" ry="${(2 + rs() * 3).toFixed(1)}" fill="#1e1a13" opacity="0.8"/>`;
  }
  for (let i = 0; i < Math.floor(pourri * 12); i++) { // la mousse envahit la souche
    s += `<ellipse cx="${(x - l / 2 + 3 + rs() * (l - 6)).toFixed(1)}" cy="${(SOL - h + 2 + rs() * pourri * (h - 4)).toFixed(1)}" rx="${(2 + rs() * 3).toFixed(1)}" ry="${(1.5 + rs() * 2).toFixed(1)}" fill="#5f8a4a" opacity="0.85"/>`;
  }
  const r = hasard(3);
  for (let i = 0; i < compte("souche"); i++) { // polypores en étagères sur les côtés
    const gauche = i % 2 === 0, yy = SOL - 4 - r() * (h - 8), w = 6 + r() * 5 + g * 4;
    const bx = gauche ? x - l / 2 + 2 : x + l / 2 - 2, d = gauche ? -1 : 1;
    s += `<path d="M${bx} ${yy} Q${bx + d * w} ${yy - 4} ${bx + d * w} ${yy + 2} Z" fill="${c}"/>`;
  }
  return s + eclats("souche", x - 30, x + 30, SOL - h - 20, SOL, 31);
}
function coucheMousse() {
  const n = nb("mousse");
  if (!n) return "";
  const r = hasard(11), c = couleur("mousse"), g = croissance("mousse"); let s = "";
  if (n >= 25) { // tapis continu qui s'épaissit
    const e = 3 + g * 6;
    s += `<path d="M0 ${SOL + 2} Q75 ${SOL - e} 150 ${SOL + 1} T300 ${SOL + 2} L300 ${SOL + 6} L0 ${SOL + 6} Z" fill="${c}" opacity="0.85"/>`;
  }
  for (let i = 0; i < compte("mousse"); i++) {
    const x = 6 + r() * 288, h = (2.5 + r() * 2.5) * (1 + g * 1.3), l = 4 + r() * 5;
    s += `<ellipse cx="${x.toFixed(1)}" cy="${SOL + 2}" rx="${l.toFixed(1)}" ry="${h.toFixed(1)}" fill="${c}" opacity="${(0.75 + r() * 0.25).toFixed(2)}"/>`;
  }
  return s + eclats("mousse", 5, 295, SOL - 14, SOL + 4, 111);
}
function champignonPrincipal() {
  const a = id => achete(id);
  const echelle = a("chapeau") ? 1.15 : 1;
  let lamelles = "";
  if (a("lamelles")) for (let i = 0; i <= 14; i++) {
    const x = 26 + i * (148 / 14);
    lamelles += `<line x1="100" y1="124" x2="${x.toFixed(1)}" y2="${112 + Math.sin(i / 14 * Math.PI) * 7}" stroke="#a87a28" stroke-width="1.2"/>`;
  }
  let gouttes = "";
  if (a("pluie")) gouttes = `<g transform="translate(0 0)">` + [40, 72, 96, 128, 150].map((x, i) =>
    `<circle cx="${x}" cy="60" r="3" fill="#cfe6f2" opacity="0.9"/>`).join("") + `</g>`;
  return `<g id="principal"><g transform="translate(75 73) scale(0.75)">
    <path d="M82 112 Q78 150 72 176 L128 176 Q122 150 118 112 Z" fill="#efe9dc" stroke="#6f8a6f" stroke-width="3"/>
    <g transform="translate(100 112) scale(${echelle}) translate(-100 -112)">
      <path d="M22 112 Q100 128 178 112" fill="var(--lamelle)" stroke="var(--lamelle)" stroke-width="6" stroke-linejoin="round"/>
      ${lamelles}
      <path d="M22 112 Q26 40 100 34 Q174 40 178 112 Z" fill="var(--chapeau)"/>
      <circle cx="66" cy="72" r="9" fill="#f4efe6" opacity="0.9"/>
      <circle cx="112" cy="56" r="7" fill="#f4efe6" opacity="0.9"/>
      <circle cx="142" cy="86" r="10" fill="#f4efe6" opacity="0.9"/>
      <circle cx="96" cy="90" r="5" fill="#f4efe6" opacity="0.9"/>
      ${gouttes}
    </g></g></g>`;
}
function couchePluie() {
  if (!achete("pluie")) return "";
  const r = hasard(13); let s = "";
  for (let i = 0; i < 26; i++) {
    const x = r() * 300, y = r() * 20;
    s += `<line class="goutte" style="animation-delay:${(r() * 1.4).toFixed(2)}s" x1="${x}" y1="${y}" x2="${x - 2}" y2="${y + 8}" stroke="#8fb8d0" stroke-width="1.2" opacity="0"/>`;
  }
  return s;
}
function coucheBrume() {
  if (!achete("brume")) return "";
  return `<g class="brume" opacity="0.3">
    <ellipse cx="60" cy="196" rx="90" ry="12" fill="#f4f6f2"/>
    <ellipse cx="220" cy="190" rx="110" ry="14" fill="#f4f6f2"/>
    <ellipse cx="140" cy="214" rx="120" ry="10" fill="#f4f6f2"/></g>`;
}

// ---- Colonies des ères suivantes et des lignées -----------------------------
// Toutes suivent la même recette : compte() éléments, croissance() pour la taille, couleur() par palier.
const f1 = v => v.toFixed(1);
function coucheTruffiere() { // truffes bosselées enfouies dans la terre
  const r = hasard(201), c = couleur("truffiere"), g = croissance("truffiere"); let s = "";
  for (let i = 0; i < compte("truffiere"); i++) {
    const x = 20 + r() * 260, y = 222 + r() * 30, t = (3 + r() * 2) * (1 + g);
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(t)}" fill="${c}"/><circle cx="${f1(x - t * 0.3)}" cy="${f1(y - t * 0.3)}" r="${f1(t * 0.25)}" fill="#fff" opacity="0.12"/>`;
  }
  return s + eclats("truffiere", 20, 280, 220, 255, 202);
}
function coucheFourmis() { // une fourmilière à droite et une file de fourmis sur le sol
  const n = compte("fourmis");
  if (!n) return "";
  const r = hasard(211), c = couleur("fourmis"), g = croissance("fourmis");
  const hm = 8 + g * 16;
  let s = `<path d="M${f1(262 - hm * 1.6)} ${SOL + 1} Q262 ${f1(SOL - hm * 1.4)} ${f1(262 + hm * 1.6)} ${SOL + 1} Z" fill="#7a5a3a"/>`;
  for (let i = 0; i < n; i++) {
    const x = 250 - i * (220 / Math.max(n, 12)) - r() * 4, y = SOL + 1 + Math.sin(i * 1.3) * 1.2;
    s += `<g fill="${c}"><circle cx="${f1(x)}" cy="${f1(y)}" r="1"/><circle cx="${f1(x + 1.8)}" cy="${f1(y)}" r="1.2"/><circle cx="${f1(x + 3.6)}" cy="${f1(y)}" r="0.9"/></g>`;
    if (i % 3 === 0) s += `<circle cx="${f1(x + 2)}" cy="${f1(y - 2.2)}" r="1" fill="#f0e6c8"/>`; // morceau de champignon porté
  }
  return s + eclats("fourmis", 230, 295, SOL - 30, SOL, 212);
}
function coucheLichen() { // des rochers couverts de croûtes colorées
  const n = compte("lichen");
  if (!n) return "";
  const c = couleur("lichen"), g = croissance("lichen"), r = hasard(221);
  let s = `<path d="M96 ${SOL + 2} Q98 ${SOL - 14} 112 ${SOL - 15} Q126 ${SOL - 13} 128 ${SOL + 2} Z" fill="#6f6a66"/>` +
    `<path d="M196 ${SOL + 2} Q200 ${SOL - 10} 210 ${SOL - 11} Q222 ${SOL - 9} 224 ${SOL + 2} Z" fill="#76706a"/>`;
  for (let i = 0; i < n; i++) {
    const [x0, w, h] = i % 2 ? [198, 24, 10] : [98, 28, 14];
    s += `<ellipse cx="${f1(x0 + r() * w)}" cy="${f1(SOL - 1 - r() * h * 0.85)}" rx="${f1(1.5 + r() * 2 + g * 2)}" ry="${f1(1 + r() * 1.5 + g)}" fill="${c}" opacity="0.9"/>`;
  }
  return s + eclats("lichen", 96, 226, SOL - 18, SOL, 222);
}
function coucheMycorhizes() { // des racines lumineuses reliées entre elles sous la terre
  const n = compte("mycorhizes");
  if (!n) return "";
  const r = hasard(231), c = couleur("mycorhizes"), g = croissance("mycorhizes"); let s = "";
  const points = Array.from({ length: n }, () => [15 + r() * 270, 214 + r() * 40]);
  points.forEach(([x, y], i) => {
    const [x2, y2] = points[(i + 1) % n];
    if (i < n - 1) s += `<path d="M${f1(x)} ${f1(y)} Q${f1((x + x2) / 2)} ${f1(Math.max(y, y2) + 6)} ${f1(x2)} ${f1(y2)}" stroke="${c}" stroke-width="${f1(0.5 + g)}" fill="none" opacity="0.55"/>`;
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.2 + g * 1.5)}" fill="${c}" class="pulse" style="animation-delay:${f1(r() * 3)}s"/>`;
  });
  return s;
}
function coucheArmillaire() { // touffes de petits champignons couleur miel au pied des arbres
  const r = hasard(241), c = couleur("armillaire"), g = croissance("armillaire"); let s = "";
  for (let i = 0; i < compte("armillaire"); i++) {
    const x = 70 + r() * 170;
    if (x > 120 && x < 180) continue; // laisse le champignon principal dégagé
    for (let k = 0; k < 4; k++) s += miniChampignon(x + (k - 1.5) * 4 + r() * 2, SOL + 2, (4 + r() * 2) * (1 + g * 0.8), c);
  }
  return s + eclats("armillaire", 60, 250, SOL - 20, SOL, 242);
}
function couchePrototaxites() { // troncs-champignons géants à l'arrière-plan
  const r = hasard(251), c = couleur("prototaxites"), g = croissance("prototaxites"); let s = "";
  for (let i = 0; i < compte("prototaxites"); i++) {
    const x = [30, 270, 205, 95, 245, 60][i % 6] + r() * 10, h = (70 + r() * 40) * (0.8 + g * 0.6), l = 9 + g * 5;
    s += `<rect x="${f1(x - l / 2)}" y="${f1(SOL - h)}" width="${f1(l)}" height="${f1(h)}" rx="${f1(l / 2)}" fill="${c}" opacity="0.6"/>`;
  }
  return s;
}
function coucheNuages() { // nuages de spores dorées qui dérivent
  const r = hasard(261), c = couleur("nuages"), g = croissance("nuages"); let s = "";
  for (let i = 0; i < compte("nuages"); i++) {
    const x = 20 + r() * 260, y = 20 + r() * 50, l = (18 + r() * 14) * (1 + g * 0.6);
    s += `<g class="derive" style="animation-delay:-${f1(r() * 20)}s" opacity="0.32" fill="${c}"><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(l)}" ry="${f1(l * 0.35)}"/><ellipse cx="${f1(x + l * 0.4)}" cy="${f1(y - l * 0.2)}" rx="${f1(l * 0.5)}" ry="${f1(l * 0.3)}"/></g>`;
  }
  return s;
}
function coucheGaia() { // des filaments de lumière qui parcourent l'horizon de la planète
  const n = compte("gaia");
  if (!n) return "";
  const r = hasard(271), c = couleur("gaia"), g = croissance("gaia"); let s = "";
  for (let i = 0; i < n; i++) {
    const y = 120 + i * 6 + r() * 8;
    s += `<path d="M0 ${f1(y + 40)} Q${f1(80 + r() * 40)} ${f1(y - 10)} 150 ${f1(y)} T300 ${f1(y + 40)}" fill="none" stroke="${c}" stroke-width="${f1(0.6 + g)}" opacity="${f1(0.15 + g * 0.3)}"/>`;
  }
  return s;
}
function couchePanspermie() { // des comètes chargées de spores
  const r = hasard(281), c = couleur("panspermie"), g = croissance("panspermie"); let s = "";
  for (let i = 0; i < compte("panspermie"); i++) {
    const x = 40 + r() * 220, y = 15 + r() * 70, q = 20 + g * 30;
    s += `<path d="M${f1(x)} ${f1(y)} L${f1(x - q)} ${f1(y - q * 0.45)}" stroke="${c}" stroke-width="${f1(1 + g)}" stroke-linecap="round" opacity="0.5"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.8 + g * 1.5)}" fill="${c}"/>`;
  }
  return s;
}
function coucheNebuleuse() { // de grandes taches colorées dans le ciel
  const r = hasard(291), c = couleur("nebuleuse"), g = croissance("nebuleuse"); let s = "";
  for (let i = 0; i < compte("nebuleuse"); i++) {
    const x = 30 + r() * 240, y = 30 + r() * 60, l = (30 + r() * 30) * (1 + g);
    s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(l)}" ry="${f1(l * 0.45)}" fill="${c}" opacity="0.16" transform="rotate(${f1(r() * 60 - 30)} ${f1(x)} ${f1(y)})"/>`;
  }
  return s;
}
function coucheGalaxie() { // des galaxies spirales lointaines
  const r = hasard(301), c = couleur("galaxie"), g = croissance("galaxie"); let s = "";
  for (let i = 0; i < compte("galaxie"); i++) {
    const x = 20 + r() * 180, y = 15 + r() * 80, l = (10 + r() * 8) * (1 + g);
    s += `<g transform="rotate(${f1(r() * 80 - 40)} ${f1(x)} ${f1(y)})"><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(l)}" ry="${f1(l * 0.3)}" fill="${c}" opacity="0.35"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.5 + g * 1.5)}" fill="#fff8e0"/></g>`;
  }
  return s;
}
function coucheMorilliere() { // des morilles alvéolées, à gauche
  const r = hasard(311), c = couleur("morilliere"), g = croissance("morilliere"); let s = "";
  for (let i = 0; i < compte("morilliere"); i++) {
    const x = 70 + r() * 50, t = (6 + r() * 3) * (1 + g * 0.8), y = SOL + 2;
    s += `<rect x="${f1(x - t * 0.2)}" y="${f1(y - t)}" width="${f1(t * 0.4)}" height="${f1(t)}" fill="#efe6d0"/>` +
      `<path d="M${f1(x - t * 0.45)} ${f1(y - t * 0.9)} Q${f1(x)} ${f1(y - t * 2.6)} ${f1(x + t * 0.45)} ${f1(y - t * 0.9)} Z" fill="${c}"/>` +
      `<path d="M${f1(x - t * 0.3)} ${f1(y - t * 1.3)} h${f1(t * 0.6)} M${f1(x - t * 0.2)} ${f1(y - t * 1.7)} h${f1(t * 0.4)}" stroke="#3a2a1a" stroke-width="0.8" opacity="0.6"/>`;
  }
  return s;
}
function couchePanellus() { // des petits champignons qui brillent en vert, sur la souche et au sol
  const r = hasard(321), c = couleur("panellus"), g = croissance("panellus"); let s = "";
  for (let i = 0; i < compte("panellus"); i++) {
    const x = i % 2 ? 30 + r() * 30 : 10 + r() * 280, y = i % 2 ? SOL - 4 - r() * 20 : SOL + 1, t = 2 + g * 2;
    s += `<circle cx="${f1(x)}" cy="${f1(y - t)}" r="${f1(t * 2.2)}" fill="${c}" opacity="0.18" class="pulse" style="animation-delay:${f1(r() * 3)}s"/>` +
      `<path d="M${f1(x - t)} ${f1(y - t * 0.6)} Q${f1(x)} ${f1(y - t * 2)} ${f1(x + t)} ${f1(y - t * 0.6)} Z" fill="${c}"/>`;
  }
  return s;
}
function coucheCordyceps() { // des massues orange qui sortent de terre
  const r = hasard(331), c = couleur("cordyceps"), g = croissance("cordyceps"); let s = "";
  for (let i = 0; i < compte("cordyceps"); i++) {
    const x = 180 + r() * 60, h = (8 + r() * 6) * (1 + g), cb = (r() - 0.5) * 6;
    s += `<path d="M${f1(x)} ${SOL + 1} Q${f1(x + cb)} ${f1(SOL - h / 2)} ${f1(x + cb * 0.5)} ${f1(SOL - h)}" stroke="${c}" stroke-width="${f1(1.5 + g)}" stroke-linecap="round" fill="none"/>` +
      `<ellipse cx="${f1(x + cb * 0.5)}" cy="${f1(SOL - h)}" rx="${f1(1.6 + g)}" ry="${f1(3 + g * 2)}" fill="${c}"/>`;
  }
  return s;
}
function couchePenicillium() { // des taches de moisissure duveteuse bleu-vert sur la terre
  const r = hasard(341), c = couleur("penicillium"), g = croissance("penicillium"); let s = "";
  for (let i = 0; i < compte("penicillium"); i++) {
    const x = 10 + r() * 280, y = SOL + 5 + r() * 12, t = (3 + r() * 3) * (1 + g);
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(t)}" fill="${c}" opacity="0.55"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(t * 0.5)}" fill="#f4f6f2" opacity="0.5"/>`;
  }
  return s;
}
function coucheFermentation() { // des bulles qui remontent de la terre
  const r = hasard(351), c = couleur("fermentation"), g = croissance("fermentation"); let s = "";
  for (let i = 0; i < compte("fermentation"); i++) {
    const x = 10 + r() * 280;
    s += `<circle class="bulle" style="animation-delay:-${f1(r() * 4)}s" cx="${f1(x)}" cy="${SOL + 40}" r="${f1(1 + r() * 1.5 + g)}" fill="none" stroke="${c}" stroke-width="0.8"/>`;
  }
  return s;
}
function coucheReacteur() { // un halo radioactif qui pulse sous la terre
  const n = compte("reacteur");
  if (!n) return "";
  const c = couleur("reacteur"), g = croissance("reacteur"); let s = "";
  for (let i = 0; i < n; i++) {
    s += `<ellipse class="pulse" style="animation-delay:${i * 0.6}s" cx="150" cy="240" rx="${f1(40 + i * 25 + g * 30)}" ry="${f1(10 + i * 5 + g * 6)}" fill="none" stroke="${c}" stroke-width="1.2" opacity="0.5"/>`;
  }
  return s;
}
function coucheEtoile() { // une étoile qui grossit au-dessus du champignon
  const n = compte("etoile");
  if (!n) return "";
  const c = couleur("etoile"), g = croissance("etoile"), t = 5 + n + g * 6;
  return `<circle cx="70" cy="40" r="${f1(t * 2)}" fill="${c}" opacity="0.12" class="pulse"/><circle cx="70" cy="40" r="${f1(t)}" fill="${c}"/>` +
    `<path d="M70 ${f1(40 - t * 2)} V${f1(40 + t * 2)} M${f1(70 - t * 2)} 40 H${f1(70 + t * 2)}" stroke="${c}" stroke-width="1" opacity="0.6"/>`;
}

// Le décor change avec l'ère : lumière dorée, crépuscule, puis ciel étoilé.
function coucheCiel() {
  const ere = ereActuelle();
  let s = `<rect width="300" height="260" fill="var(--ciel)"/>`;
  const voiles = [null, null, "rgba(217,164,65,.14)", "rgba(196,120,60,.22)", "rgba(80,50,120,.35)", "rgba(12,14,38,.9)"];
  if (voiles[ere]) s += `<rect width="300" height="${SOL}" fill="${voiles[ere]}"/>`;
  if (ere >= 3) { // montagnes lointaines couvertes d'armillaires
    s += `<path d="M0 ${SOL} L40 150 L80 175 L130 135 L180 170 L230 140 L300 168 L300 ${SOL} Z" fill="#6c5a7a" opacity="0.35"/>`;
  }
  if (ere >= 4) { // la courbure de la planète
    s += `<path d="M-40 ${SOL} Q150 150 340 ${SOL}" fill="none" stroke="#9fd0c0" stroke-width="2" opacity="0.5"/>`;
  }
  if (ere >= 5) { // étoiles et galaxie
    const r = hasard(99);
    for (let i = 0; i < 40; i++) {
      s += `<circle cx="${(r() * 300).toFixed(1)}" cy="${(r() * 140).toFixed(1)}" r="${(0.5 + r()).toFixed(2)}" fill="#fffbe8" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
    }
    s += `<ellipse cx="235" cy="45" rx="34" ry="10" fill="#c9a0e0" opacity="0.35" transform="rotate(-20 235 45)"/>
      <circle cx="235" cy="45" r="4" fill="#fff4d0" opacity="0.8"/>`;
  }
  return s;
}

export function dessinerScene(etat) {
  E = etat;
  document.getElementById("scene").innerHTML =
    coucheCiel() + coucheNebuleuse() + coucheGalaxie() + couchePanspermie() + coucheEtoile() + coucheGaia() + coucheNuages() +
    couchePrototaxites() + coucheForet() +
    `<rect y="${SOL}" width="300" height="${260 - SOL}" fill="var(--terre)"/>` +
    coucheReacteur() + coucheMycorhizes() + coucheHyphes() + coucheTruffiere() + couchePenicillium() + coucheFermentation() +
    coucheRond(false) + coucheSouche() + coucheLichen() + coucheFourmis() + coucheArmillaire() + coucheMorilliere() + coucheCordyceps() +
    champignonPrincipal() + coucheMousse() + couchePanellus() + coucheRond(true) +
    couchePluie() + coucheBrume();
}

