// Vérification rapide de la page construite (dist/index.html) dans un vrai navigateur.
// Usage : node outils/verifier-page.mjs
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const page_url = new URL("../dist/index.html", import.meta.url).href;
const b = await chromium.launch();
const ouvrir = async (init) => {
  const p = await b.newPage({ viewport: { width: 1000, height: 900 } });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript(init.fn, init.arg);
  await p.goto(page_url); await p.waitForTimeout(300);
  return { p, errs };
};
const cle = "mycelium-sauvegarde-v1";
// 1. Palier 25 depuis une sauvegarde
let { p, errs } = await ouvrir({ fn: ([k]) => localStorage.setItem(k, JSON.stringify({ spores: 1e6, total: 0, possedes: { mousse: 24 }, achetees: [] })), arg: [cle] });
await p.click("#b-mousse");
console.log("palier :", await p.textContent("#annonce"), "|", await p.textContent("#parSeconde"), "/s", errs);
await p.click("#cible"); console.log("clic ok, compteur :", await p.textContent("#compteur"));
await p.screenshot({ path: process.argv[2] ?? "/tmp/verif.png" });
// 2. Mise à jour en direct avec un état d'ancienne version
({ p, errs } = await ouvrir({ fn: () => { window.claude = { hot: { data: { etat: { spores: 5000, total: 2e4, possedes: { mousse: 30 }, achetees: [] } } } }; }, arg: null }));
console.log("ancien état :", await p.textContent("#compteur"), errs);
// 2b. Très grands nombres
({ p, errs } = await ouvrir({ fn: ([k]) => localStorage.setItem(k, JSON.stringify({ spores: "1e400", total: "1e400", possedes: { mousse: 6000 }, achetees: [] })), arg: [cle] }));
console.log("1e400 :", await p.textContent("#compteur"), "| prix mousse :", await p.textContent("#b-mousse .prix"), errs);
// 3. Sporulation
({ p, errs } = await ouvrir({ fn: ([k]) => localStorage.setItem(k, JSON.stringify({ spores: 1e12, total: 1e12, possedes: { mousse: 100 }, achetees: [] })), arg: [cle] }));
await p.click("#sporuler"); await p.click("#sporuler");
console.log("sporulation :", await p.textContent("#annonce"), "|", await p.textContent("#sporulationTexte"), errs);
await b.close();
