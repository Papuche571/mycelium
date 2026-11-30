// Vérification rapide de la page construite (dist/index.html) dans un vrai navigateur.
// Usage : NODE_PATH=$(npm root -g) node outils/verifier-page.mjs [dossier-captures]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const page_url = new URL("../dist/index.html", import.meta.url).href;
const dossier = process.argv[2] ?? "/tmp";
const cle = "mycelium-sauvegarde-v3";
const b = await chromium.launch();
const ouvrir = async (init, viewport = { width: 1280, height: 860 }) => {
  const p = await b.newPage({ viewport });
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => m.type() === "error" && errs.push(m.text()));
  if (init) await p.addInitScript(init.fn, init.arg);
  await p.goto(page_url); await p.waitForTimeout(400);
  return { p, errs };
};
const sauvegarde = obj => ({ fn: ([k, v]) => localStorage.setItem(k, v), arg: [cle, JSON.stringify(obj)] });
const toast = p => p.$eval("#toasts", el => el.firstElementChild?.textContent ?? "(aucun)");

// 1. Nouvelle partie : clics, achat, captures bureau
let { p, errs } = await ouvrir(null);
for (let i = 0; i < 150; i++) await p.click("#cible"); // 1 spore par clic : 150 pour la première mousse
await p.click("#b-mousse");
console.log("nouvelle partie :", await p.textContent("#compteur"), "|", await p.textContent("#parSeconde"), "/s", errs);
await p.screenshot({ path: `${dossier}/bureau-debut.png` });

// 2. Palier 25 depuis une sauvegarde avancée
({ p, errs } = await ouvrir(sauvegarde({ spores: "1e15", total: "1e15", totalHistorique: "1e15", possedes: { mousse: 24, souche: 30, hyphes: 20, rond: 12, foret: 5 }, achetees: ["chapeau", "lamelles"] })));
await p.click("#b-mousse");
console.log("palier :", await toast(p), "|", await p.textContent("#parSeconde"), "/s", errs);
await p.screenshot({ path: `${dossier}/bureau-avance.png` });
for (const o of ["ameliorations", "mutations", "evolution", "options"]) {
  await p.click(`[data-onglet=${o}]`); await p.waitForTimeout(150);
  await p.screenshot({ path: `${dossier}/onglet-${o}.png` });
}
console.log("onglets :", errs);

// 3. Mise à jour en direct avec un état d'ancienne version
({ p, errs } = await ouvrir({ fn: () => { window.claude = { hot: { data: { etat: { spores: 5000, total: 2e4, possedes: { mousse: 30 }, achetees: [] } } } }; } }));
console.log("ancien état :", await p.textContent("#compteur"), errs);

// 4. Très grands nombres
({ p, errs } = await ouvrir(sauvegarde({ spores: "1e400", total: "1e400", possedes: { mousse: 6000 }, achetees: [] })));
console.log("1e400 :", await p.textContent("#compteur"), "| prix mousse :", await p.textContent("#b-mousse .prix"), errs);

// 5. Sporulation (deux clics) puis mutation
({ p, errs } = await ouvrir(sauvegarde({ spores: "1e12", total: "1e12", possedes: { mousse: 100 }, achetees: [] })));
await p.click("[data-onglet=mutations]");
await p.click("#sporuler"); await p.click("#sporuler"); await p.waitForTimeout(200);
console.log("sporulation :", await toast(p), "| ancestrales :", await p.textContent("#soldeAncestrales"), errs);

// 6. Retour hors-ligne
({ p, errs } = await ouvrir(sauvegarde({ spores: "100", total: "1e5", possedes: { mousse: 50, souche: 10 }, achetees: [], derniereVisite: Date.now() - 3 * 3600e3 })));
console.log("hors-ligne :", await p.isVisible("#modaleHorsLigne"), await p.textContent("#gainHorsLigne"), errs);
await p.screenshot({ path: `${dossier}/hors-ligne.png` });

// 7. Téléphone
({ p, errs } = await ouvrir(sauvegarde({ spores: "5e6", total: "5e6", possedes: { mousse: 30, souche: 12, hyphes: 4 }, achetees: ["chapeau"] }), { width: 390, height: 844 }));
await p.screenshot({ path: `${dossier}/telephone.png` });
const deborde = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
console.log("téléphone : débordement horizontal =", deborde, errs);
await b.close();
