// Affichage des nombres, comme dans les autres jeux incrémentaux :
// 1,2 k · 3,4 M · 5,6 Md · 7,8 T · Qa · Qi · Sx · Sp · Oc · No · Dc · puis aa, ab… zz, puis 3,2e2100.
// Accepte un nombre ou un Decimal (break_eternity.js), même au-delà de 1e308.
import Decimal from "break_eternity.js";

export const fmt = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
const NOMMEES = ["", "k", "M", "Md", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
const LETTRES = "abcdefghijklmnopqrstuvwxyz";
// Suffixe du groupe de 3 chiffres n° g (1 = milliers, 2 = millions…).
export function suffixe(g) {
  if (g < NOMMEES.length) return NOMMEES[g];
  const k = g - NOMMEES.length; // aa, ab, … az, ba, … zz
  return k < 26 * 26 ? LETTRES[Math.floor(k / 26)] + LETTRES[k % 26] : null;
}
const tronque = x => Math.floor(x * 10 + 1e-9) / 10;

export function joli(valeur) {
  let d;
  try { d = new Decimal(valeur); } catch { return "0"; }
  if (d.isNan() || !d.isFinite() || d.lte(0)) return "0";
  if (d.lt(1000)) { const n = d.toNumber(); return fmt.format(n < 10 ? tronque(n) : Math.floor(n)); }
  if (d.layer > 1) return d.toString(); // nombres gigantesques : notation « ee… »
  const exposant = Math.floor(d.log10().toNumber() + 1e-9), g = Math.floor(exposant / 3), s = suffixe(g);
  if (s === null) return fmt.format(tronque(d.mantissa)) + "e" + fmt.format(d.exponent).replace(/\s/g, "");
  const m = d.div(Decimal.pow(10, g * 3)).toNumber(); // entre 1 et 999,9
  return fmt.format(m < 100 ? tronque(m) : Math.floor(m + 1e-9)) + " " + s;
}
