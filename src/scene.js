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
};
const MOTIFS = { // [éléments ajoutés un par un au début, puis un tous les « pas » achats]
  mousse: [40, 8], souche: [8, 30], hyphes: [20, 12], rond: [12, 20], foret: [6, 40],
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
    coucheCiel() +
    coucheForet() +
    `<rect y="${SOL}" width="300" height="${260 - SOL}" fill="var(--terre)"/>` +
    coucheHyphes() + coucheRond(false) + coucheSouche() +
    champignonPrincipal() + coucheMousse() + coucheRond(true) +
    couchePluie() + coucheBrume();
}

