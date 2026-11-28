// Point d'entrée : charge la partie, branche l'interface et lance la boucle de jeu.
import "./style.css";
import { reparer, gagner, parSeconde } from "./moteur.js";
import { charger, sauver } from "./sauvegarde.js";
import { jeu, rendre, brancherInterface } from "./interface.js";

function demarrer(donnees) {
  jeu.etat = charger() ?? jeu.etat;
  // État gardé lors d'une mise à jour en direct de la page publiée.
  if (donnees && donnees.etat) jeu.etat = reparer(donnees.etat);
  brancherInterface();
  rendre(true);

  let avant = performance.now();
  setInterval(() => {
    const maintenant = performance.now();
    gagner(jeu.etat, parSeconde(jeu.etat).mul((maintenant - avant) / 1000));
    avant = maintenant;
    rendre();
  }, 100);

  const sauverOuPrevenir = () => {
    if (!sauver(jeu.etat)) document.getElementById("etatSauvegarde").textContent = "Sauvegarde indisponible dans ce navigateur.";
  };
  setInterval(sauverOuPrevenir, 5000);
  addEventListener("visibilitychange", () => { if (document.hidden) sauverOuPrevenir(); });
}

window.claude?.hot?.snapshot?.(() => ({ etat: jeu.etat }));
window.claude?.hot?.ready ? window.claude.hot.ready(demarrer) : demarrer(window.claude?.hot?.data ?? {});
