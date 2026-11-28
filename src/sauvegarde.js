// Sauvegarde dans le navigateur. Tout accès à localStorage reste dans un try/catch.
import { CLE } from "./donnees.js";
import { reparer } from "./moteur.js";

export function sauver(etat) {
  try { localStorage.setItem(CLE, JSON.stringify(etat)); return true; }
  catch { return false; }
}

export function charger() {
  try {
    const brut = localStorage.getItem(CLE);
    return brut ? reparer(JSON.parse(brut)) : null;
  } catch { return null; }
}
