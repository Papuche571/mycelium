// Affichage des nombres en français : 1,2 k · 3,4 M · 5,6 Md · 7,8 Bn · 9,1 Bd · puis 3,2e21.
// Accepte un nombre ou un Decimal (break_eternity.js), même au-delà de 1e308.
import Decimal from "break_eternity.js";

export const fmt = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
const UNITES = [[1e15, " Bd"], [1e12, " Bn"], [1e9, " Md"], [1e6, " M"], [1e3, " k"]];
const tronque = x => Math.floor(x * 10) / 10;

export function joli(valeur) {
  let d;
  try { d = new Decimal(valeur); } catch { return "0"; }
  if (d.isNan() || !d.isFinite()) return "0";
  if (d.lt(1e18)) {
    const n = d.toNumber();
    if (n < 1000) return fmt.format(n < 10 ? tronque(n) : Math.floor(n));
    for (const [v, s] of UNITES) if (n >= v) return fmt.format(tronque(n / v)) + s;
  }
  if (d.layer > 1) return d.toString(); // nombres gigantesques : notation « ee… »
  return fmt.format(tronque(d.mantissa)) + "e" + fmt.format(d.exponent).replace(/\s/g, "");
}
