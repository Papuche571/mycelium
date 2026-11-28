// Règles du jeu : uniquement des fonctions pures qui reçoivent l'état en paramètre.
// Aucune lecture du DOM ni de localStorage ici, pour pouvoir tout tester.
// Les quantités de spores sont des Decimal (break_eternity.js) : elles peuvent dépasser 1e308.
import Decimal from "break_eternity.js";
import {
  ERES, BATIMENTS, AMELIORATIONS, CROISSANCE, SPORULATION, BONUS_PALIER, PALIERS_BONUS,
} from "./donnees.js";

export function nouvelEtat(ancestrales = 0) {
  return { spores: new Decimal(0), total: new Decimal(0), possedes: {}, achetees: [], ancestrales, sporulations: 0 };
}

// Complète une sauvegarde d'une ancienne version et remplace tout nombre invalide
// (NaN, null, undefined) par 0, pour qu'une erreur ne casse jamais la partie.
export function reparer(brut) {
  const e = Object.assign(nouvelEtat(), brut);
  for (const cle of ["spores", "total"]) { // sauvegardés sous forme de texte, ex. "1.5e400"
    let d;
    try { d = new Decimal(e[cle] ?? 0); } catch { d = new Decimal(0); }
    e[cle] = d.isNan() || !d.isFinite() || d.lt(0) ? new Decimal(0) : d;
  }
  for (const cle of ["ancestrales", "sporulations"]) {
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
  ERES.forEach((e, k) => { if (etat.total.gte(e.seuil)) i = k; });
  return i;
}

export function effets(etat) {
  const e = { multClic: 1, multProd: 1, clicBonus: 0, multEre: ERES.map(() => 1), lucioleSec: null };
  for (const a of AMELIORATIONS) if (aAchete(etat, a.id)) a.effet(e);
  e.multAncestral = 1 + etat.ancestrales * SPORULATION.bonusParAncestrale;
  return e;
}

export const prixDe = (etat, b) => new Decimal(CROISSANCE).pow(nombre(etat, b.id)).mul(b.prix).ceil();
export const multPalier = (etat, id) =>
  Math.pow(BONUS_PALIER, PALIERS_BONUS.filter(s => nombre(etat, id) >= s).length);
export const prochainPalier = (etat, id) => PALIERS_BONUS.find(s => s > nombre(etat, id));

export function prodUnitaire(etat, b, e = effets(etat)) {
  return new Decimal(b.prod).mul(multPalier(etat, b.id) * e.multProd * e.multEre[b.ere] * e.multAncestral);
}
export function parSeconde(etat) {
  const e = effets(etat);
  return BATIMENTS.reduce((s, b) => s.add(prodUnitaire(etat, b, e).mul(nombre(etat, b.id))), new Decimal(0));
}
export function parClic(etat) {
  const e = effets(etat);
  return parSeconde(etat).mul(e.clicBonus).add(e.multClic).mul(e.multAncestral);
}
export function ancestralesAGagner(etat) {
  if (etat.total.lt(SPORULATION.seuil)) return 0;
  return etat.total.div(SPORULATION.diviseur).sqrt().floor().toNumber();
}

// ---- Actions : elles modifient l'état et disent si l'action a eu lieu ----
export function gagner(etat, n) { etat.spores = etat.spores.add(n); etat.total = etat.total.add(n); }

export function acheterBatiment(etat, b) {
  const p = prixDe(etat, b);
  if (etat.spores.lt(p)) return false;
  etat.spores = etat.spores.sub(p);
  etat.possedes[b.id] = nombre(etat, b.id) + 1;
  return true;
}

export function acheterAmelioration(etat, a) {
  if (etat.spores.lt(a.prix) || aAchete(etat, a.id)) return false;
  etat.spores = etat.spores.sub(a.prix);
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
