import { describe, it, expect } from "vitest";
import Decimal from "break_eternity.js";
import { BATIMENTS, AMELIORATIONS } from "../src/donnees.js";
import {
  nouvelEtat, reparer, prixDe, parSeconde, parClic, ereActuelle, ancestralesAGagner,
  acheterBatiment, acheterAmelioration, sporuler, gagner,
} from "../src/moteur.js";
import { joli } from "../src/format.js";

const mousse = BATIMENTS.find(b => b.id === "mousse");
const souche = BATIMENTS.find(b => b.id === "souche");

describe("prix et production", () => {
  it("le prix monte de 15 % à chaque achat", () => {
    const etat = nouvelEtat();
    expect(prixDe(etat, mousse).toNumber()).toBe(15);
    etat.possedes.mousse = 1;
    expect(prixDe(etat, mousse).toNumber()).toBe(Math.ceil(15 * 1.15));
  });

  it("le palier 25 multiplie la production par 4", () => {
    const etat = nouvelEtat();
    etat.possedes.mousse = 24;
    expect(parSeconde(etat).toNumber()).toBeCloseTo(2.4);
    etat.possedes.mousse = 25;
    expect(parSeconde(etat).toNumber()).toBeCloseTo(10);
  });

  it("un clic rapporte 1 au départ, 4 avec deux améliorations de clic", () => {
    const etat = nouvelEtat();
    expect(parClic(etat).toNumber()).toBe(1);
    etat.achetees.push("chapeau", "lamelles");
    expect(parClic(etat).toNumber()).toBe(4);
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
    gagner(etat, 200);
    expect(acheterBatiment(etat, souche)).toBe(true);
    expect(etat.possedes.souche).toBe(1);
    expect(etat.spores.toNumber()).toBe(100);
  });

  it("une amélioration ne s'achète qu'une fois", () => {
    const etat = nouvelEtat();
    gagner(etat, 1e6);
    const chapeau = AMELIORATIONS.find(a => a.id === "chapeau");
    expect(acheterAmelioration(etat, chapeau)).toBe(true);
    expect(acheterAmelioration(etat, chapeau)).toBe(false);
  });
});

describe("ères et sporulation", () => {
  it("les ères se débloquent avec le total récolté", () => {
    const etat = nouvelEtat();
    expect(ereActuelle(etat)).toBe(0);
    gagner(etat, 1e4);
    expect(ereActuelle(etat)).toBe(1);
  });

  it("la sporulation garde les ancestrales et remet le reste à zéro", () => {
    const etat = nouvelEtat();
    gagner(etat, 1e12); etat.possedes.mousse = 100;
    expect(ancestralesAGagner(etat)).toBe(100);
    const suivant = sporuler(etat);
    expect(suivant.ancestrales).toBe(100);
    expect(suivant.sporulations).toBe(1);
    expect(suivant.spores.toNumber()).toBe(0);
    expect(suivant.possedes).toEqual({});
  });

  it("pas de sporulation avant 1 Md", () => {
    const etat = nouvelEtat();
    gagner(etat, 9e8);
    expect(sporuler(etat)).toBeNull();
  });
});

describe("réparation des sauvegardes", () => {
  it("complète une ancienne sauvegarde sans ancestrales (bug du « undefined »)", () => {
    const etat = reparer({ spores: 5000, total: 2e4, possedes: { mousse: 30 }, achetees: [] });
    expect(etat.ancestrales).toBe(0);
    expect(etat.spores.toNumber()).toBe(5000);
    expect(parSeconde(etat).isFinite()).toBe(true);
  });

  it("remplace les nombres invalides par 0", () => {
    const etat = reparer({ spores: null, total: NaN, possedes: { mousse: "x" }, achetees: "?" });
    expect(etat.spores.toNumber()).toBe(0);
    expect(etat.total.toNumber()).toBe(0);
    expect(etat.possedes.mousse).toBe(0);
    expect(etat.achetees).toEqual([]);
  });
});

describe("affichage des nombres", () => {
  it("formate en français avec les unités", () => {
    expect(joli(12)).toBe("12");
    expect(joli(1500)).toBe("1,5 k");
    expect(joli(2.5e9)).toBe("2,5 Md");
    expect(joli(3.2e21)).toBe("3,2e21");
    expect(joli(NaN)).toBe("0");
  });

  it("affiche les nombres au-delà de 1e308", () => {
    expect(joli(new Decimal("4.56e1234"))).toBe("4,5e1234");
  });
});

describe("grands nombres", () => {
  it("le prix de la 6 000e mousse dépasse 1e308 sans devenir Infinity", () => {
    const etat = nouvelEtat();
    etat.possedes.mousse = 6000;
    const p = prixDe(etat, mousse);
    expect(p.isFinite()).toBe(true);
    expect(p.gt("1e308")).toBe(true);
  });

  it("une sauvegarde avec 1e400 spores se recharge à l'identique", () => {
    const etat = nouvelEtat();
    gagner(etat, new Decimal("1e400"));
    const recharge = reparer(JSON.parse(JSON.stringify(etat)));
    expect(recharge.spores.eq("1e400")).toBe(true);
  });
});
