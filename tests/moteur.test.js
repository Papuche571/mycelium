import { describe, it, expect } from "vitest";
import Decimal from "break_eternity.js";
import { BATIMENTS, AMELIORATIONS, MUTATIONS, LIGNEES, ERES, SPORULATION, FRUCTIFICATION } from "../src/donnees.js";
import {
  nouvelEtat, reparer, prixDe, coutMultiple, maxAchetable, parSeconde, parClic, ereActuelle,
  ancestralesAGagner, acheterBatiment, acheterAmelioration, sporuler, gagner, cliquer, avancer,
  acheterMutation, mutationDisponible, colonieVisible, gainHorsLigne, attraperLuciole,
  fructificationPossible, fructifier, ameliorationDisponible, convertirV2, passerEre, etatsSouches,
} from "../src/moteur.js";
import { joli } from "../src/format.js";

const col = id => BATIMENTS.find(b => b.id === id);
const mut = id => MUTATIONS.find(m => m.id === id);
const mousse = col("mousse"), souche = col("souche");

describe("prix et production", () => {
  it("le prix monte de 12 % à chaque achat (mousse à 60, souche ~1 000, hyphes 15 000)", () => {
    const etat = nouvelEtat();
    expect(prixDe(etat, mousse).toNumber()).toBe(60);
    expect(prixDe(etat, col("souche")).toNumber()).toBe(960);
    expect(prixDe(etat, col("hyphes")).toNumber()).toBe(15000);
    etat.possedes.mousse = 1;
    expect(prixDe(etat, mousse).toNumber()).toBe(Math.ceil(60 * 1.12));
  });

  it("le palier 25 multiplie la production par 4", () => {
    const etat = nouvelEtat();
    etat.possedes.mousse = 24;
    expect(parSeconde(etat).toNumber()).toBeCloseTo(24);
    etat.possedes.mousse = 25;
    expect(parSeconde(etat).toNumber()).toBeCloseTo(100);
  });

  it("un clic rapporte 1 au départ, 4 avec deux améliorations de clic", () => {
    const etat = nouvelEtat();
    expect(parClic(etat).toNumber()).toBe(1);
    etat.achetees.push("chapeau", "lamelles");
    expect(parClic(etat).toNumber()).toBe(4);
  });

  it("les colonies sont de plus en plus chères et productives", () => {
    const debut = BATIMENTS.filter(b => !b.lignee && !b.clic);
    for (let i = 1; i < debut.length; i++) {
      expect(debut[i].prix).toBeGreaterThan(debut[i - 1].prix);
      expect(debut[i].prod).toBeGreaterThan(debut[i - 1].prod);
    }
  });
});

describe("achats", () => {
  it("refuse un achat trop cher sans rien changer", () => {
    const etat = nouvelEtat();
    gagner(etat, 10);
    expect(acheterBatiment(etat, mousse)).toBe(false);
    expect(etat.spores.toNumber()).toBe(10);
  });

  it("achète une colonie et retire son prix", () => {
    const etat = nouvelEtat();
    const prix = prixDe(etat, souche).toNumber();
    gagner(etat, prix + 50);
    expect(acheterBatiment(etat, souche)).toBe(true);
    expect(etat.possedes.souche).toBe(1);
    expect(etat.spores.toNumber()).toBe(50);
  });

  it("acheter 10 d'un coup coûte la somme des 10 prix", () => {
    const etat = nouvelEtat();
    let somme = 0;
    for (let i = 0; i < 10; i++) somme += Math.ceil(60 * Math.pow(1.12, i));
    expect(coutMultiple(etat, mousse, 10).toNumber()).toBeGreaterThanOrEqual(somme - 10);
    expect(coutMultiple(etat, mousse, 10).toNumber()).toBeLessThanOrEqual(somme + 10);
  });

  it("le maximum achetable est vraiment payable, et un de plus ne l'est pas", () => {
    const etat = nouvelEtat();
    gagner(etat, 5000);
    const k = maxAchetable(etat, mousse);
    expect(coutMultiple(etat, mousse, k).lte(etat.spores)).toBe(true);
    expect(coutMultiple(etat, mousse, k + 1).gt(etat.spores)).toBe(true);
  });

  it("une amélioration ne s'achète qu'une fois", () => {
    const etat = nouvelEtat();
    gagner(etat, 1e6);
    const chapeau = AMELIORATIONS.find(a => a.id === "chapeau");
    expect(acheterAmelioration(etat, chapeau)).toBe(true);
    expect(acheterAmelioration(etat, chapeau)).toBe(false);
  });

  it("on ne peut pas acheter une colonie d'une ère pas encore atteinte", () => {
    const etat = nouvelEtat();
    etat.spores = new Decimal("1e50");
    expect(acheterBatiment(etat, col("galaxie"))).toBe(false);
  });
});

describe("clics, temps et lucioles", () => {
  it("« Doigts de fée » ajoute 3 % de la production par seconde à chaque clic", () => {
    const etat = nouvelEtat();
    etat.possedes.mousse = 10; // 10/s
    const avant = parClic(etat);
    etat.achetees.push("doigts");
    expect(parClic(etat).sub(avant).toNumber()).toBeCloseTo(parSeconde(etat).toNumber() * 0.03, 5);
  });
  it("les Lutins cueilleurs ajoutent 1 spore par clic chacun, ×4 au palier 25", () => {
    const etat = nouvelEtat(), lutins = col("lutins");
    expect(parSeconde(etat).toNumber()).toBe(0);
    etat.possedes.lutins = 3;
    expect(parClic(etat).toNumber()).toBe(4);
    expect(parSeconde(etat).toNumber()).toBe(0); // ils ne produisent rien tout seuls
    etat.possedes.lutins = 25;
    expect(parClic(etat).toNumber()).toBe(1 + 25 * 4);
    etat.achetees.push("chapeau"); // Clic ×2
    expect(parClic(etat).toNumber()).toBe((1 + 25 * 4) * 2);
    expect(prixDe(etat, lutins).toNumber()).toBe(Math.ceil(50 * Math.pow(1.25, 25)));
  });

  it("un clic critique rapporte ×10", () => {
    const etat = nouvelEtat();
    etat.mutations.push("r4"); // 5 % de critique
    expect(cliquer(etat, 0.01).gain.toNumber()).toBe(10);
    expect(cliquer(etat, 0.99).gain.toNumber()).toBe(1);
  });

  it("avancer d'une minute ajoute une minute de production", () => {
    const etat = nouvelEtat();
    etat.possedes.souche = 1;
    avancer(etat, 60);
    expect(etat.spores.toNumber()).toBeCloseTo(60 * parSeconde(etat).toNumber());
  });

  it("une luciole dorée lance une frénésie qui multiplie la production", () => {
    const etat = nouvelEtat();
    etat.possedes.souche = 1;
    etat.mutations.push("h6");
    const avant = parSeconde(etat).toNumber();
    expect(attraperLuciole(etat, 0).frenesie).toBe(true);
    expect(parSeconde(etat).toNumber()).toBeCloseTo(avant * 7);
    avancer(etat, 60);
    expect(etat.frenesie).toBe(0);
  });

  it("le hors-ligne donne 25 % de la production, plafonné à 8 h", () => {
    const etat = nouvelEtat();
    etat.possedes.souche = 1;
    const { secondes, gain } = gainHorsLigne(etat, 24 * 3600);
    expect(secondes).toBe(8 * 3600);
    expect(gain.toNumber()).toBeCloseTo(8 * 3600 * 0.25 * parSeconde(etat).toNumber());
  });
});

describe("ères et sporulation", () => {
  it("on passe à l'ère suivante en payant son coût", () => {
    const etat = nouvelEtat();
    expect(ereActuelle(etat)).toBe(0);
    gagner(etat, ERES[1].cout - 1);
    expect(passerEre(etat)).toBe(false);
    expect(ereActuelle(etat)).toBe(0);
    gagner(etat, 1);
    expect(passerEre(etat)).toBe(true);
    expect(ereActuelle(etat)).toBe(1);
    expect(etat.spores.toNumber()).toBe(0);
    expect(etat.total.toNumber()).toBe(ERES[1].cout); // le total récolté ne baisse pas
  });

  it("la Sporulation ramène à la première ère", () => {
    const etat = nouvelEtat();
    etat.ere = 3;
    gagner(etat, SPORULATION.seuil * 10);
    expect(sporuler(etat).ere).toBe(0);
  });

  it("une ancienne sauvegarde sans ère retrouve son ère à partir du total récolté", () => {
    expect(reparer({ total: 1 }).ere).toBe(0);
    expect(reparer({ total: ERES[2].cout }).ere).toBe(2);
    expect(reparer({ total: 0, ere: 4 }).ere).toBe(4);
  });

  it("la sporulation garde les ancestrales et remet le reste à zéro", () => {
    const etat = nouvelEtat();
    gagner(etat, SPORULATION.diviseur * 1e5); // (1e5)^0,2 = 10 etat.possedes.mousse = 100;
    expect(ancestralesAGagner(etat)).toBe(10);
    const suivant = sporuler(etat);
    expect(suivant.ancestrales).toBe(10);
    expect(suivant.ancestralesGagnees).toBe(10);
    expect(suivant.sporulations).toBe(1);
    expect(suivant.spores.toNumber()).toBe(0);
    expect(suivant.possedes).toEqual({});
    expect(suivant.totalHistorique.gt(0)).toBe(true);
  });

  it("pas de sporulation avant le seuil", () => {
    const etat = nouvelEtat();
    gagner(etat, SPORULATION.seuil / 2);
    expect(sporuler(etat)).toBeNull();
  });

  it("chaque spore ancestrale gagnée donne +1 % de production", () => {
    const etat = nouvelEtat();
    etat.possedes.souche = 1;
    const base = parSeconde(etat).toNumber();
    etat.ancestralesGagnees = 50;
    expect(parSeconde(etat).toNumber()).toBeCloseTo(base * 1.5);
  });
});

describe("mutations", () => {
  it("une mutation demande la précédente de sa branche", () => {
    const etat = nouvelEtat();
    etat.ancestrales = 1000;
    expect(mutationDisponible(etat, mut("r2"))).toBe(false);
    expect(acheterMutation(etat, mut("r1"))).toBe(true);
    expect(mutationDisponible(etat, mut("r2"))).toBe(true);
    expect(etat.ancestrales).toBe(1000 - mut("r1").cout);
  });

  it("« Départ rapide » et « Mémoire génétique » s'appliquent à la Sporulation", () => {
    const etat = nouvelEtat();
    etat.mutations.push("c1", "c2", "c3", "c4", "c5");
    etat.achetees.push("chapeau");
    gagner(etat, SPORULATION.diviseur * 1000);
    const suivant = sporuler(etat);
    expect(suivant.possedes).toEqual({ mousse: 10, souche: 5 });
    expect(suivant.achetees).toContain("chapeau");
    expect(suivant.mutations).toContain("c5");
  });
});

describe("lignées et Grande Fructification", () => {
  it("la colonie de lignée n'apparaît qu'après assez de Sporulations", () => {
    const l = LIGNEES[0];
    const colonie = col(l.colonie.id);
    const etat = nouvelEtat();
    etat.ere = 5;
    expect(colonieVisible(etat, colonie)).toBe(false);
    etat.recordSporulations = l.sporulations;
    expect(colonieVisible(etat, colonie)).toBe(true);
  });

  it("la Grande Fructification garde les lignées et les primordiales", () => {
    const etat = nouvelEtat();
    etat.sporulations = FRUCTIFICATION.sporulationsMin;
    etat.recordSporulations = 60;
    etat.ere = 5;
    etat.ancestralesGagnees = FRUCTIFICATION.diviseur * 16;
    expect(fructificationPossible(etat)).toBe(true);
    const suivant = fructifier(etat);
    expect(suivant.primordiales).toBe(4); // racine de 16
    expect(suivant.recordSporulations).toBe(60);
    expect(suivant.ancestrales).toBe(0);
    expect(suivant.mutations).toEqual([]);
  });
});

describe("réparation des sauvegardes", () => {
  it("complète une sauvegarde incomplète", () => {
    const etat = reparer({ spores: 5000, total: 2e4, possedes: { mousse: 30 }, achetees: [] });
    expect(etat.ancestrales).toBe(0);
    expect(etat.mutations).toEqual([]);
    expect(etat.reglages.son).toBe(true);
    expect(etat.spores.toNumber()).toBe(5000);
    expect(parSeconde(etat).isFinite()).toBe(true);
  });

  it("remplace les valeurs invalides", () => {
    const etat = reparer({ spores: null, total: NaN, possedes: { mousse: "x" }, achetees: "?", mutations: 3 });
    expect(etat.spores.toNumber()).toBe(0);
    expect(etat.total.toNumber()).toBe(0);
    expect(etat.possedes.mousse).toBe(0);
    expect(etat.achetees).toEqual([]);
    expect(etat.mutations).toEqual([]);
  });

  it("une sauvegarde avec 1e400 spores se recharge à l'identique", () => {
    const etat = nouvelEtat();
    gagner(etat, new Decimal("1e400"));
    const recharge = reparer(JSON.parse(JSON.stringify(etat)));
    expect(recharge.spores.eq("1e400")).toBe(true);
  });
});

describe("souches du décor", () => {
  const etats = n => etatsSouches(n).map(s => s.etat).join(" ");
  it("une souche par tranche de 25, l'ancienne devient un tas de terre puis un tas moussu", () => {
    expect(etats(0)).toBe("vide vide vide vide");
    expect(etats(12)).toBe("souche vide vide vide");
    expect(etatsSouches(12)[0].champis).toBe(2);
    expect(etats(25)).toBe("tas souche vide vide");
    expect(etatsSouches(25)[1]).toEqual({ etat: "souche", progres: 0, champis: 0 });
    expect(etats(50)).toBe("tas-mousse tas souche vide");
    expect(etats(99)).toBe("tas-mousse tas-mousse tas souche");
    expect(etatsSouches(99)[3].champis).toBe(4);
  });
  it("après la 4e souche, la 1re repousse et le cycle recommence", () => {
    expect(etats(100)).toBe("souche tas-mousse tas-mousse tas");
    expect(etats(125)).toBe("tas souche tas-mousse tas-mousse");
  });
});

describe("affichage des nombres", () => {
  it("formate en français avec les unités", () => {
    expect(joli(12)).toBe("12");
    expect(joli(1500)).toBe("1,5 k");
    expect(joli(2.5e9)).toBe("2,5 Md");
    expect(joli(7.8e12)).toBe("7,8 T");
    expect(joli(1e15)).toBe("1 Qa");
    expect(joli(4.2e18)).toBe("4,2 Qi");
    expect(joli(3.2e21)).toBe("3,2 Sx");
    expect(joli(new Decimal("5e35"))).toBe("500 Dc");
    expect(joli(new Decimal("1e36"))).toBe("1 aa");
    expect(joli(new Decimal("2e39"))).toBe("2 ab");
    expect(joli(NaN)).toBe("0");
    expect(joli(new Decimal("4.56e3000"))).toBe("4,5e3000");
  });
});

describe("version 3", () => {
  it("une amélioration de colonie n'apparaît qu'avec assez d'exemplaires et double sa production", () => {
    const etat = nouvelEtat();
    const a = AMELIORATIONS.find(x => x.id === "mousse-1");
    expect(ameliorationDisponible(etat, a)).toBe(false);
    etat.possedes.mousse = 10;
    expect(ameliorationDisponible(etat, a)).toBe(true);
    const avant = parSeconde(etat);
    etat.spores = etat.spores.add(a.prix);
    expect(acheterAmelioration(etat, a)).toBe(true);
    expect(parSeconde(etat).div(avant).toNumber()).toBeCloseTo(2);
  });

  it("une partie v2 est convertie : ses spores sont multipliées par 10", () => {
    const etat = reparer({ spores: "1234", total: "5000", totalHistorique: "9000", possedes: { mousse: 3 } });
    convertirV2(etat);
    expect(etat.spores.toNumber()).toBe(12340);
    expect(etat.total.toNumber()).toBe(50000);
    expect(etat.possedes.mousse).toBe(3);
  });
});
