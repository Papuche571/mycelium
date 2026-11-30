// Point d'entrée : charge la partie, branche l'interface et lance la boucle de jeu.
import "./style.css";
import { reparer, avancer } from "./moteur.js";
import { charger, sauver } from "./sauvegarde.js";
import { jeu, rendre, brancherInterface, accueillirRetour } from "./interface.js";

function demarrer(donnees) {
  jeu.etat = charger() ?? jeu.etat;
  // État gardé lors d'une mise à jour en direct de la page publiée.
  if (donnees && donnees.etat) jeu.etat = reparer(donnees.etat);
  brancherInterface();
  if (jeu.etat.derniereVisite) accueillirRetour((Date.now() - jeu.etat.derniereVisite) / 1000);
  rendre();

  let avant = performance.now();
  setInterval(() => {
    const maintenant = performance.now();
    avancer(jeu.etat, Math.min(60, (maintenant - avant) / 1000));
    avant = maintenant;
    rendre();
  }, 100);

  const sauverOuPrevenir = () => {
    jeu.etat.derniereVisite = Date.now();
    if (!sauver(jeu.etat)) document.getElementById("etatSauvegarde").textContent = "Sauvegarde indisponible dans ce navigateur.";
  };
  setInterval(sauverOuPrevenir, 5000);
  addEventListener("visibilitychange", () => {
    if (document.hidden) sauverOuPrevenir();
    else if (jeu.etat.derniereVisite) accueillirRetour((Date.now() - jeu.etat.derniereVisite) / 1000);
  });
  addEventListener("pagehide", sauverOuPrevenir);
}

window.claude?.hot?.snapshot?.(() => ({ etat: jeu.etat }));
window.claude?.hot?.ready ? window.claude.hot.ready(demarrer) : demarrer(window.claude?.hot?.data ?? {});

// Version installée (GitHub Pages) : un service worker garde le jeu pour jouer hors ligne.
// Pas sur claude.ai ni en ouvrant le fichier en local (file://), où ça n'a pas de sens.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost") && !/claude/.test(location.hostname) && window.top === window) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
