// Règles du jeu : uniquement des fonctions pures qui reçoivent l'état en paramètre.
// Aucune lecture du DOM ni de localStorage ici, pour pouvoir tout tester.
import {
  ERES, BATIMENTS, AMELIORATIONS, CROISSANCE, SPORULATION, BONUS_PALIER, PALIERS_BONUS,
} from "./donnees.js";

export function nouvelEtat(ancestrales = 0) {
  return { spores: 0, total: 0, possedes: {}, achetees: [], ancestrales, sporulations: 0 };
}

// Complète une sauvegarde d'une ancienne version et remplace tout nombre invalide
// (NaN, null, undefined) par 0, pour qu'une erreur ne casse jamais la partie.
export function reparer(brut) {
  const e = Object.assign(nouvelEtat(), brut);
  for (const cle of ["spores", "total", "ancestrales", "sporulations"]) {
    if (!Number.isFinite(e[cle])) e[cle] = 0;
  }
  if (!e.possedes || typeof e.possedes !== "object") e.possedes = {};
  for (const id in e.possedes) if (!Number.isFinite(e.possedes[id])) e.possedes[id] = 0;
  if (!Array.isArray(e.achetees)) e.achetees = [];
  return e;
}

export const nombre = (etat, id) => etat.possedes[id] || 0;
export const aAchete = (etat, id) => etat.achetees.includes(id);

export function ereActuelle(etat) {
  let i = 0;
  ERES.forEach((e, k) => { if (etat.total >= e.seuil) i = k; });
  return i;
}

export function effets(etat) {
  const e = { multClic: 1, multProd: 1, clicBonus: 0, multEre: ERES.map(() => 1), lucioleSec: null };
  for (const a of AMELIORATIONS) if (aAchete(etat, a.id)) a.effet(e);
  e.multAncestral = 1 + etat.ancestrales * SPORULATION.bonusParAncestrale;
  return e;
}

export const prixDe = (etat, b) => Math.ceil(b.prix * Math.pow(CROISSANCE, nombre(etat, b.id)));
export const multPalier = (etat, id) =>
  Math.pow(BONUS_PALIER, PALIERS_BONUS.filter(s => nombre(etat, id) >= s).length);
export const prochainPalier = (etat, id) => PALIERS_BONUS.find(s => s > nombre(etat, id));

export function prodUnitaire(etat, b, e = effets(etat)) {
  return b.prod * multPalier(etat, b.id) * e.multProd * e.multEre[b.ere] * e.multAncestral;
}
export function parSeconde(etat) {
  const e = effets(etat);
  return BATIMENTS.reduce((s, b) => s + prodUnitaire(etat, b, e) * nombre(etat, b.id), 0);
}
export function parClic(etat) {
  const e = effets(etat);
  return (1 * e.multClic + parSeconde(etat) * e.clicBonus) * e.multAncestral;
}
export function ancestralesAGagner(etat) {
  if (etat.total < SPORULATION.seuil) return 0;
  return Math.floor(Math.sqrt(etat.total / SPORULATION.diviseur));
}

// ---- Actions : elles modifient l'état et disent si l'action a eu lieu ----
export function gagner(etat, n) { etat.spores += n; etat.total += n; }

export function acheterBatiment(etat, b) {
  const p = prixDe(etat, b);
  if (etat.spores < p) return false;
  etat.spores -= p;
  etat.possedes[b.id] = nombre(etat, b.id) + 1;
  return true;
}

export function acheterAmelioration(etat, a) {
  if (etat.spores < a.prix || aAchete(etat, a.id)) return false;
  etat.spores -= a.prix;
  etat.achetees.push(a.id);
  return true;
}

// Renvoie le nouvel état après Sporulation (ou null si pas encore possible).
export function sporuler(etat) {
  const gain = ancestralesAGagner(etat);
  if (gain < 1) return null;
  const suivant = nouvelEtat(etat.ancestrales + gain);
  suivant.sporulations = (etat.sporulations || 0) + 1;
  return suivant;
}
