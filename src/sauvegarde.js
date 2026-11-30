// Sauvegarde dans le navigateur. Tout accès à localStorage reste dans un try/catch.
import { CLE, CLE_PRECEDENTE } from "./donnees.js";
import { reparer, convertirV2 } from "./moteur.js";

export function sauver(etat) {
  try { localStorage.setItem(CLE, JSON.stringify(etat)); return true; }
  catch { return false; }
}

export function charger() {
  try {
    const brut = localStorage.getItem(CLE);
    if (brut) return reparer(JSON.parse(brut));
    // Partie de la version précédente : les spores étaient 10 fois plus petites.
    const ancienne = localStorage.getItem(CLE_PRECEDENTE);
    return ancienne ? convertirV2(reparer(JSON.parse(ancienne))) : null;
  } catch { return null; }
}
