// Règles du jeu : uniquement des fonctions pures qui reçoivent l'état en paramètre.
// Aucune lecture du DOM ni de localStorage ici, pour pouvoir tout tester et simuler.
// Les quantités de spores sont des Decimal (break_eternity.js) : elles peuvent dépasser 1e308.
import Decimal from "break_eternity.js";
import {
  ERES, BATIMENTS, AMELIORATIONS, CROISSANCE_ERE, SPORULATION, BONUS_PALIER, PALIERS_BONUS, CLIC_BASE,
  LUCIOLE, FRENESIE, HORS_LIGNE, MUTATIONS, LIGNEES, FRUCTIFICATION,
} from "./donnees.js";

const D = x => new Decimal(x);

export function nouvelEtat() {
  return {
    spores: D(0), total: D(0), totalHistorique: D(0),
    possedes: {}, achetees: [], ere: 0,
    // Sporulation
    ancestrales: 0, ancestralesGagnees: 0, mutations: [], sporulations: 0, recordSporulations: 0,
    // Grande Fructification
    primordiales: 0, fructifications: 0,
    // Temps
    frenesie: 0, derniereVisite: 0,
    stats: { clics: 0, lucioles: 0, critiques: 0 },
    reglages: { son: true, musique: true, nature: true, volume: 0.6, achat: 1, ecranAllume: true },
  };
}

// Complète une sauvegarde d'une ancienne version et remplace toute valeur invalide,
// pour qu'une erreur ne casse jamais la partie.
export function reparer(brut) {
  const base = nouvelEtat();
  const e = Object.assign(nouvelEtat(), brut);
  for (const cle of ["spores", "total", "totalHistorique"]) { // sauvegardés en texte, ex. "1.5e400"
    let d;
    try { d = D(e[cle] ?? 0); } catch { d = D(0); }
    e[cle] = d.isNan() || !d.isFinite() || d.lt(0) ? D(0) : d;
  }
  for (const cle of ["ancestrales", "ancestralesGagnees", "sporulations", "recordSporulations",
    "primordiales", "fructifications", "frenesie", "derniereVisite"]) {
    if (!Number.isFinite(e[cle]) || e[cle] < 0) e[cle] = 0;
  }
  // Ère : achetée depuis la v4 ; avant, elle venait du total récolté (on la retrouve à partir du coût).
  if (!Number.isInteger(brut?.ere)) e.ere = ereDepuisTotal(e.total);
  e.ere = Math.max(0, Math.min(ERES.length - 1, e.ere));
  if (!e.possedes || typeof e.possedes !== "object") e.possedes = {};
  for (const id in e.possedes) if (!Number.isFinite(e.possedes[id])) e.possedes[id] = 0;
  if (!Array.isArray(e.achetees)) e.achetees = [];
  if (!Array.isArray(e.mutations)) e.mutations = [];
  e.stats = Object.assign(base.stats, e.stats);
  e.reglages = Object.assign(base.reglages, e.reglages);
  return e;
}

// Les parties de la version 2 avaient des chiffres 10 fois plus petits.
export function convertirV2(etat) {
  for (const cle of ["spores", "total", "totalHistorique"]) etat[cle] = etat[cle].mul(10);
  return etat;
}

export const nombre = (etat, id) => etat.possedes[id] || 0;
export const aAchete = (etat, id) => etat.achetees.includes(id);
export const aMute = (etat, id) => etat.mutations.includes(id);

// ---- Ères et lignées -----------------------------------------------------
export const ereActuelle = etat => etat.ere;
// Pour les anciennes sauvegardes : la dernière ère dont le total récolté dépasse la moitié du coût.
function ereDepuisTotal(total) {
  let i = 0;
  ERES.forEach((e, k) => { if (total.gte(e.cout / 2)) i = k; });
  return i;
}
export const prochaineEre = etat => ERES[etat.ere + 1] ?? null;
// Passer à l'ère suivante : on paie son coût en spores.
export function passerEre(etat) {
  const suivante = prochaineEre(etat);
  if (!suivante || etat.spores.lt(suivante.cout)) return false;
  etat.spores = etat.spores.sub(suivante.cout);
  etat.ere++;
  return true;
}
export const ligneeDebloquee = (etat, l) => etat.recordSporulations >= l.sporulations;
const LIGNEE_PAR_ID = Object.fromEntries(LIGNEES.map(l => [l.id, l]));
// Une colonie est visible si son ère est atteinte et, pour une colonie de lignée, si la lignée est débloquée.
export function colonieVisible(etat, b) {
  if (b.ere > ereActuelle(etat)) return false;
  return !b.lignee || ligneeDebloquee(etat, LIGNEE_PAR_ID[b.lignee]);
}

// ---- Effets cumulés (améliorations, mutations, lignées, prestiges) ----------
export function effets(etat) {
  const e = {
    multClic: 1, multProd: 1, clicBonus: 0, multEre: ERES.map(() => 1), multColonie: {},
    critChance: 0, critMult: 10, clicsAuto: 0,
    lucioleFrequence: 1, lucioleDuree: LUCIOLE.duree, lucioleMult: 1, essaim: 0, lucioleDoree: false,
    reducPrix: 1, bonusPalier: BONUS_PALIER,
    horsLigneTaux: HORS_LIGNE.taux, horsLigneMaxH: HORS_LIGNE.maxHeures,
    depart: false, garderAmeliorations: false, multAncestralesGain: 1,
  };
  for (const a of AMELIORATIONS) if (aAchete(etat, a.id)) a.effet(e);
  for (const m of MUTATIONS) if (aMute(etat, m.id)) m.effet(e);
  for (const l of LIGNEES) {
    if (ligneeDebloquee(etat, l) && nombre(etat, l.colonie.id) > 0) l.effet(e);
  }
  e.multPrestige = (1 + etat.ancestralesGagnees * SPORULATION.bonusParAncestrale)
    * (1 + etat.primordiales * FRUCTIFICATION.bonusParPrimordiale);
  e.multFrenesie = etat.frenesie > 0 ? FRENESIE.mult : 1;
  return e;
}

// ---- Prix ------------------------------------------------------------------
const croissanceDe = b => b.croissance ?? CROISSANCE_ERE[b.ere];
export function prixDe(etat, b, e = effets(etat)) {
  return D(croissanceDe(b)).pow(nombre(etat, b.id)).mul(b.prix * e.reducPrix).ceil();
}
// Prix de k exemplaires d'un coup (somme géométrique).
export function coutMultiple(etat, b, k, e = effets(etat)) {
  const r = croissanceDe(b);
  return prixDe(etat, b, e).mul(D(r).pow(k).sub(1)).div(r - 1).ceil();
}
// Combien d'exemplaires on peut acheter avec les spores actuelles.
export function maxAchetable(etat, b, e = effets(etat)) {
  const r = croissanceDe(b), p = prixDe(etat, b, e);
  if (etat.spores.lt(p)) return 0;
  const k = etat.spores.mul(r - 1).div(p).add(1).log10().div(Math.log10(r)).floor().toNumber();
  return Math.max(1, Math.min(k, 1e6));
}

// ---- Souches (décor) --------------------------------------------------------------
// Une souche dure 25 exemplaires : elle pourrit un peu à chaque achat et porte un champignon de plus tous les 5.
// À 25, une nouvelle souche pousse à côté et l'ancienne devient un tas de terre, puis un tas moussu 25 plus tard.
// 4 emplacements ; après la 4e souche, la 1re repousse et le cycle recommence.
export const SOUCHE = { duree: 25, places: 4, champiTous: 5 };
export function etatsSouches(n) {
  const { duree, places, champiTous } = SOUCHE;
  const active = Math.floor(n / duree) % places, m = n % duree, premierCycle = n < duree * places;
  return Array.from({ length: places }, (_, j) => {
    if (n === 0) return { etat: "vide" };
    if (j === active) return { etat: "souche", progres: m / (duree - 1), champis: Math.floor(m / champiTous) };
    if (premierCycle && j > active) return { etat: "vide" };
    const age = (active - j + places) % places; // 1 = vient d'être finie
    return { etat: age === 1 ? "tas" : "tas-mousse" };
  });
}

// ---- Production ---------------------------------------------------------------
export const multPalier = (etat, id, e = effets(etat)) =>
  Math.pow(e.bonusPalier, PALIERS_BONUS.filter(s => nombre(etat, id) >= s).length);
export const prochainPalier = (etat, id) => PALIERS_BONUS.find(s => s > nombre(etat, id));

export function prodUnitaire(etat, b, e = effets(etat)) {
  return D(b.prod).mul(multPalier(etat, b.id, e) * e.multProd * e.multEre[b.ere] * (e.multColonie[b.id] ?? 1))
    .mul(e.multPrestige).mul(e.multFrenesie);
}
export function parSeconde(etat, e = effets(etat)) {
  let s = D(0);
  for (const b of BATIMENTS) {
    const n = nombre(etat, b.id);
    if (n) s = s.add(prodUnitaire(etat, b, e).mul(n));
  }
  return s;
}
// Spores ajoutées à chaque clic par un exemplaire d'une colonie de clic (avant les multiplicateurs de clic).
export const clicUnitaire = (etat, b, e = effets(etat)) =>
  (b.clic ?? 0) * multPalier(etat, b.id, e) * (e.multColonie[b.id] ?? 1);
// Clic de base : 1 spore, plus les colonies de clic.
export function clicDeBase(etat, e = effets(etat)) {
  let c = CLIC_BASE;
  for (const b of BATIMENTS) if (b.clic) c += clicUnitaire(etat, b, e) * nombre(etat, b.id);
  return c;
}
// Gain d'un clic normal (sans critique).
export function parClic(etat, e = effets(etat)) {
  return parSeconde(etat, e).mul(e.clicBonus).add(clicDeBase(etat, e) * e.multClic).mul(e.multPrestige).mul(e.multFrenesie);
}
// Production totale par seconde, clics automatiques compris (moyenne des critiques incluse).
export function parSecondeTotale(etat, e = effets(etat)) {
  const moyenneCrit = 1 + e.critChance * (e.critMult - 1);
  return parSeconde(etat, e).add(parClic(etat, e).mul(e.clicsAuto * moyenneCrit));
}

// ---- Actions : elles modifient l'état ------------------------------------------
export function gagner(etat, n) {
  etat.spores = etat.spores.add(n);
  etat.total = etat.total.add(n);
  etat.totalHistorique = etat.totalHistorique.add(n);
}

// Un clic du joueur. `alea` est un nombre entre 0 et 1 (Math.random par défaut).
export function cliquer(etat, alea = Math.random()) {
  const e = effets(etat);
  const critique = alea < e.critChance;
  const gain = parClic(etat, e).mul(critique ? e.critMult : 1);
  gagner(etat, gain);
  etat.stats.clics++;
  if (critique) etat.stats.critiques++;
  return { gain, critique };
}

// Fait avancer le temps de `dt` secondes : production, clics automatiques, frénésie.
export function avancer(etat, dt) {
  const e = effets(etat);
  gagner(etat, parSecondeTotale(etat, e).mul(dt));
  if (etat.frenesie > 0) etat.frenesie = Math.max(0, etat.frenesie - dt);
}

export function acheterBatiment(etat, b, k = 1) {
  if (!colonieVisible(etat, b) || k < 1) return false;
  const p = coutMultiple(etat, b, k);
  if (etat.spores.lt(p)) return false;
  etat.spores = etat.spores.sub(p);
  etat.possedes[b.id] = nombre(etat, b.id) + k;
  return true;
}

// Une amélioration est proposée quand son ère est atteinte et, pour une amélioration de colonie,
// quand on possède assez d'exemplaires de cette colonie.
export function ameliorationDisponible(etat, a) {
  if (aAchete(etat, a.id) || a.ere > ereActuelle(etat)) return false;
  return !a.colonie || nombre(etat, a.colonie) >= a.requis;
}
export function acheterAmelioration(etat, a) {
  if (etat.spores.lt(a.prix) || !ameliorationDisponible(etat, a)) return false;
  etat.spores = etat.spores.sub(a.prix);
  etat.achetees.push(a.id);
  return true;
}

// ---- Luciole ---------------------------------------------------------------------
export function delaiLuciole(etat, alea = Math.random()) {
  const e = effets(etat);
  return (LUCIOLE.delaiMin + alea * (LUCIOLE.delaiMax - LUCIOLE.delaiMin)) / e.lucioleFrequence;
}
export function gainLuciole(etat, e = effets(etat)) {
  return Decimal.max(
    parSecondeTotale(etat, e).mul(LUCIOLE.secondesDeProduction),
    parClic(etat, e).mul(LUCIOLE.minimumEnClics),
  ).mul(e.lucioleMult);
}
// Attrape une luciole. Avec « Luciole dorée », elle peut lancer une frénésie à la place.
export function attraperLuciole(etat, alea = Math.random()) {
  const e = effets(etat);
  etat.stats.lucioles++;
  if (e.lucioleDoree && alea < FRENESIE.chance) {
    etat.frenesie = FRENESIE.duree;
    return { frenesie: true, gain: D(0) };
  }
  const gain = gainLuciole(etat, e);
  gagner(etat, gain);
  return { frenesie: false, gain };
}

// ---- Hors-ligne ------------------------------------------------------------------
export function gainHorsLigne(etat, secondesAbsent) {
  const e = effets(etat);
  const secondes = Math.max(0, Math.min(secondesAbsent, e.horsLigneMaxH * 3600));
  const sansFrenesie = { ...e, multFrenesie: 1 };
  return { secondes, gain: parSecondeTotale(etat, sansFrenesie).mul(secondes * e.horsLigneTaux) };
}

// ---- Sporulation (prestige 1) --------------------------------------------------------
export function ancestralesAGagner(etat) {
  if (etat.total.lt(SPORULATION.seuil)) return 0;
  const brut = etat.total.div(SPORULATION.diviseur).pow(SPORULATION.exposant).mul(effets(etat).multAncestralesGain);
  return Math.floor(brut.toNumber());
}

// Renvoie le nouvel état après Sporulation (ou null si pas encore possible).
export function sporuler(etat) {
  const gain = ancestralesAGagner(etat);
  if (gain < 1) return null;
  const e = effets(etat);
  const suivant = garderEntrePrestiges(etat);
  suivant.ancestrales = etat.ancestrales + gain;
  suivant.ancestralesGagnees = etat.ancestralesGagnees + gain;
  suivant.mutations = [...etat.mutations];
  suivant.sporulations = etat.sporulations + 1;
  suivant.recordSporulations = Math.max(etat.recordSporulations, suivant.sporulations);
  if (e.garderAmeliorations) suivant.achetees = [...etat.achetees];
  if (e.depart) suivant.possedes = { mousse: 10, souche: 5 };
  return suivant;
}

// Ce qui survit à tous les prestiges.
function garderEntrePrestiges(etat) {
  const s = nouvelEtat();
  s.totalHistorique = etat.totalHistorique;
  s.recordSporulations = etat.recordSporulations;
  s.primordiales = etat.primordiales;
  s.fructifications = etat.fructifications;
  s.stats = { ...etat.stats };
  s.reglages = { ...etat.reglages };
  s.derniereVisite = etat.derniereVisite;
  return s;
}

// ---- Mutations ------------------------------------------------------------------------
export function mutationPrecedente(m) {
  const branche = MUTATIONS.filter(x => x.branche === m.branche);
  const i = branche.indexOf(m);
  return i > 0 ? branche[i - 1] : null;
}
export function mutationDisponible(etat, m) {
  const avant = mutationPrecedente(m);
  return !aMute(etat, m.id) && (!avant || aMute(etat, avant.id));
}
export function acheterMutation(etat, m) {
  if (!mutationDisponible(etat, m) || etat.ancestrales < m.cout) return false;
  etat.ancestrales -= m.cout;
  etat.mutations.push(m.id);
  return true;
}

// ---- Grande Fructification (prestige 2) ------------------------------------------------
export function fructificationPossible(etat) {
  return etat.sporulations >= FRUCTIFICATION.sporulationsMin && ereActuelle(etat) >= FRUCTIFICATION.ereMin;
}
export function primordialesAGagner(etat) {
  if (!fructificationPossible(etat)) return 0;
  return Math.floor(Math.pow(etat.ancestralesGagnees / FRUCTIFICATION.diviseur, FRUCTIFICATION.exposant));
}
export function fructifier(etat) {
  const gain = primordialesAGagner(etat);
  if (gain < 1) return null;
  const suivant = garderEntrePrestiges(etat);
  suivant.primordiales = etat.primordiales + gain;
  suivant.fructifications = etat.fructifications + 1;
  return suivant;
}
