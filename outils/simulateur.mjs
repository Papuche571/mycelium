// Simulateur d'équilibrage : un joueur automatique joue la partie et on mesure
// combien de jours il lui faut pour chaque étape.
//
// Modèle d'un joueur « régulier » : chaque jour, 1 h de jeu actif (4 clics/s,
// il attrape les lucioles), puis 23 h d'absence (gains hors-ligne plafonnés).
// Il achète toujours ce qui rapporte le plus par spore dépensée, sporule quand
// cela double au moins ses spores ancestrales, et achète les mutations les moins chères.
//
// Usage : node outils/simulateur.mjs [jours=60] [minutesParJour=60]
import Decimal from "break_eternity.js";
import { ERES, BATIMENTS, AMELIORATIONS, MUTATIONS, LIGNEES, PALIERS_BONUS } from "../src/donnees.js";
import {
  nouvelEtat, effets, colonieVisible, prodUnitaire, ereActuelle, prixDe, aAchete, parSecondeTotale, cliquer,
  avancer, acheterBatiment, acheterAmelioration, ameliorationDisponible, delaiLuciole, attraperLuciole, gainHorsLigne,
  ancestralesAGagner, sporuler, mutationDisponible, acheterMutation, primordialesAGagner, fructifier,
  parClic, prochaineEre, passerEre,
} from "../src/moteur.js";

const JOURS = Number(process.argv[2] ?? 60);
const MINUTES_ACTIVES = Number(process.argv[3] ?? 60);
const PAS = 10;            // secondes simulées par pas
const CLICS_PAR_SECONDE = 4;

let etat = nouvelEtat();
const jalons = [];
const IMPORTANTS = /^(Ère|Lignée|Sporulation n° (1|5|10|25|50|100|200)$|Grande Fructification n° (1|2|5|10)$|(1|10|24) mutations$)/;
const noter = (quoi, t) => {
  if (!IMPORTANTS.test(quoi) || jalons.some(j => j.quoi === quoi)) return;
  jalons.push({ quoi, t });
};

// Gain de production par spore dépensée, pour chaque achat possible.
// Calcul rapide pour les colonies (formule directe), par essai pour les améliorations.
function meilleurAchat() {
  const e = effets(etat);
  const avant = parSecondeTotale(etat, e);
  let meilleur = null;
  const proposer = (gainProd, prix, faire) => {
    const ratio = gainProd.div(prix);
    if (!meilleur || ratio.gt(meilleur.ratio)) meilleur = { ratio, prix, faire };
  };
  for (const b of BATIMENTS) {
    if (!colonieVisible(etat, b)) continue;
    const n = etat.possedes[b.id] || 0;
    if (b.clic) { // colonie de clic : on compte le gain de clic pendant le jeu actif (1 h sur 24, d'où le /24)
      const apres = parClic({ ...etat, possedes: { ...etat.possedes, [b.id]: n + 1 } });
      proposer(apres.sub(parClic(etat, e)).mul(CLICS_PAR_SECONDE / 24), prixDe(etat, b, e), () => acheterBatiment(etat, b, 1));
      continue;
    }
    const unite = prodUnitaire(etat, b, e); // palier actuel compris
    const sautPalier = PALIERS_BONUS.includes(n + 1) ? e.bonusPalier : 1;
    proposer(unite.mul((n + 1) * sautPalier - n), prixDe(etat, b, e), () => acheterBatiment(etat, b, 1));
  }
  for (const a of AMELIORATIONS) {
    if (!ameliorationDisponible(etat, a) || etat.spores.mul(20).lt(a.prix)) continue;
    const apres = parSecondeTotale({ ...etat, achetees: [...etat.achetees, a.id] });
    proposer(apres.sub(avant).max(0), new Decimal(a.prix), () => acheterAmelioration(etat, a));
  }
  return meilleur;
}

function acheterTantQuePossible() {
  // L'ère suivante passe avant tout : dès qu'on peut la payer, on la prend.
  while (prochaineEre(etat) && etat.spores.gte(prochaineEre(etat).cout)) passerEre(etat);
  for (let i = 0; i < 60; i++) {
    const m = meilleurAchat();
    if (!m || etat.spores.lt(m.prix)) return;
    m.faire();
  }
}

function prestiges(t) {
  const gain = ancestralesAGagner(etat);
  if (gain >= 1 && gain >= Math.max(3, etat.ancestralesGagnees)) {
    etat = sporuler(etat);
    noter(`Sporulation n° ${etat.sporulations}`, t);
    for (const l of LIGNEES) if (etat.recordSporulations >= l.sporulations) noter(`Lignée ${l.nom}`, t);
  }
  for (const m of [...MUTATIONS].sort((a, b) => a.cout - b.cout)) {
    if (mutationDisponible(etat, m) && acheterMutation(etat, m)) noter(`${etat.mutations.length} mutations`, t);
  }
  if (primordialesAGagner(etat) >= Math.max(1, etat.primordiales)) {
    etat = fructifier(etat);
    noter(`Grande Fructification n° ${etat.fructifications}`, t);
  }
}

let prochaineLuciole = delaiLuciole(etat, 0.5);
for (let jour = 0; jour < JOURS; jour++) {
  for (let s = 0; s < MINUTES_ACTIVES * 60; s += PAS) {
    const t = jour + s / (MINUTES_ACTIVES * 60) * (MINUTES_ACTIVES / 1440);
    avancer(etat, PAS);
    const e = effets(etat);
    // les clics manuels : on en simule un et on multiplie (moyenne des critiques comprise)
    const r = cliquer(etat, 1);
    const moyenneCrit = 1 + e.critChance * (e.critMult - 1);
    etat.spores = etat.spores.add(r.gain.mul(CLICS_PAR_SECONDE * PAS * moyenneCrit - 1));
    etat.total = etat.total.add(r.gain.mul(CLICS_PAR_SECONDE * PAS * moyenneCrit - 1));
    prochaineLuciole -= PAS;
    if (prochaineLuciole <= 0) { attraperLuciole(etat, Math.random()); prochaineLuciole = delaiLuciole(etat, 0.5); }
    acheterTantQuePossible();
    ERES.forEach((ere, i) => { if (ereActuelle(etat) >= i) noter(`Ère ${ere.nom}`, t); });
    prestiges(t);
  }
  const absent = gainHorsLigne(etat, (1440 - MINUTES_ACTIVES) * 60);
  etat.spores = etat.spores.add(absent.gain);
  etat.total = etat.total.add(absent.gain);
  acheterTantQuePossible();
  prestiges(jour + 1);
  if (process.env.DETAIL) console.log(`jour ${jour + 1} · ère ${ereActuelle(etat)} · ${etat.sporulations} sporul. · `
    + `${etat.ancestralesGagnees.toExponential(2)} anc. · ${etat.primordiales} prim. · ${etat.mutations.length} mut. · `
    + `prod ${parSecondeTotale(etat).toExponential(2)}/s · mousses ${etat.possedes.mousse ?? 0}`);
}

const jours = t => t < 1 ? `${Math.round(t * 24 * 60)} min (jour 1)` : `jour ${Math.floor(t) + 1}`;
for (const j of jalons) console.log(`${jours(j.t).padEnd(18)} ${j.quoi}`);
console.log(`\nAprès ${JOURS} jours : ère ${ERES[ereActuelle(etat)].nom}, ${etat.sporulations} sporulations,`,
  `${etat.ancestralesGagnees} ancestrales gagnées, ${etat.primordiales} primordiales,`,
  `production ${parSecondeTotale(etat).toString()}/s`);
