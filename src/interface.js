// Tout ce qui touche à la page : listes, boutons, annonces, luciole.
// Les règles du jeu sont dans moteur.js ; ici on ne fait qu'afficher et réagir aux clics.
import { ERES, BATIMENTS, AMELIORATIONS, SPORULATION, BONUS_PALIER, PALIERS_BONUS, LUCIOLE } from "./donnees.js";
import {
  nouvelEtat, nombre, aAchete, ereActuelle, effets, prixDe, prochainPalier, prodUnitaire,
  parSeconde, parClic, ancestralesAGagner, gagner, acheterBatiment, acheterAmelioration, sporuler,
} from "./moteur.js";
import Decimal from "break_eternity.js";
import { joli, fmt } from "./format.js";
import { sauver } from "./sauvegarde.js";
import { dessinerScene } from "./scene.js";

// L'état de la partie en cours. On passe par cet objet pour pouvoir le remplacer
// (Sporulation, recommencer) sans casser les références.
export const jeu = { etat: nouvelEtat() };
const $ = id => document.getElementById(id);

// ---- Annonces ------------------------------------------------------------
let minuterieAnnonce;
export function annoncer(texte) {
  $("annonce").textContent = texte;
  clearTimeout(minuterieAnnonce);
  minuterieAnnonce = setTimeout(() => $("annonce").textContent = "", 4000);
}

// ---- Actions du joueur ---------------------------------------------------
function cliquer(ev) {
  const n = parClic(jeu.etat);
  gagner(jeu.etat, n);
  const cible = $("cible");
  const r = cible.getBoundingClientRect();
  const x = ev.clientX ? ev.clientX - r.left : r.width / 2;
  const y = ev.clientY ? ev.clientY - r.top : r.height / 3;
  const f = document.createElement("span");
  f.className = "flottant";
  f.textContent = "+" + joli(n);
  f.style.left = (x - 12) + "px";
  f.style.top = (y - 20) + "px";
  cible.appendChild(f);
  setTimeout(() => f.remove(), 900);
  rendre();
}

function surAchatBatiment(b) {
  if (!acheterBatiment(jeu.etat, b)) return;
  const n = nombre(jeu.etat, b.id);
  if (PALIERS_BONUS.includes(n)) annoncer(`Palier ${n} : ${b.nom} produit ×${BONUS_PALIER} !`);
  rendre(true);
}

function surAchatAmelioration(a) {
  if (acheterAmelioration(jeu.etat, a)) rendre(true);
}

// ---- Listes --------------------------------------------------------------
function texteProchainPalier(b) {
  const p = prochainPalier(jeu.etat, b.id);
  return p ? `Prochain palier au niveau ${p} : production ×${BONUS_PALIER}.` : "Tous les paliers sont atteints.";
}

let ereAffichee = -1;
function construireListes() {
  const etat = jeu.etat;
  const ere = ereActuelle(etat);
  ereAffichee = ere;
  $("frise").innerHTML = ERES.map((e, i) =>
    `<li class="${i < ere ? "faite" : i === ere ? "actuelle" : ""}" title="${e.desc}">${i <= ere ? e.nom : "???"}</li>`).join("");

  const zoneB = $("batiments");
  zoneB.innerHTML = "";
  ERES.forEach((e, i) => {
    if (i > ere) return;
    const titre = document.createElement("p");
    titre.className = "titreEre"; titre.textContent = `Ère ${i + 1} · ${e.nom}`;
    zoneB.appendChild(titre);
    for (const b of BATIMENTS.filter(b => b.ere === i)) {
      const btn = document.createElement("button");
      btn.className = "achat"; btn.id = "b-" + b.id;
      btn.innerHTML = `<span class="nom">${b.nom}</span><span class="prix"></span>
        <span class="desc">${b.desc} +${joli(prodUnitaire(etat, b))}/s chacune. ${texteProchainPalier(b)}</span><span class="nb"></span>`;
      btn.addEventListener("click", () => surAchatBatiment(b));
      zoneB.appendChild(btn);
    }
  });
  const suivante = ERES[ere + 1];
  if (suivante) {
    const v = document.createElement("div");
    v.className = "verrou";
    v.innerHTML = `<span>Prochaine ère : <b>${suivante.nom}</b>. ${suivante.desc}</span>
      <span id="verrouTexte"></span><div class="jauge"><span id="verrouJauge"></span></div>`;
    zoneB.appendChild(v);
  }

  const zoneA = $("ameliorations");
  zoneA.innerHTML = "";
  const restantes = AMELIORATIONS.filter(a => !aAchete(etat, a.id) && a.ere <= ere)
    .sort((x, y) => x.prix - y.prix);
  if (!restantes.length) zoneA.innerHTML = '<p class="vide">Aucune amélioration disponible pour l\'instant. Passe à l\'ère suivante pour en débloquer.</p>';
  for (const a of restantes) {
    const btn = document.createElement("button");
    btn.className = "achat"; btn.id = "a-" + a.id;
    btn.innerHTML = `<span class="nom">${a.nom}</span><span class="prix">${joli(a.prix)}</span><span class="desc">${a.desc}</span>`;
    btn.addEventListener("click", () => surAchatAmelioration(a));
    zoneA.appendChild(btn);
  }
}

// ---- Rendu à chaque tick -------------------------------------------------
export function rendre(reconstruire = false) {
  const etat = jeu.etat;
  const ere = ereActuelle(etat);
  if (ere > ereAffichee && ereAffichee >= 0 && !reconstruire) {
    annoncer(`Nouvelle ère : ${ERES[ere].nom} ! De nouvelles colonies sont disponibles.`);
  }
  if (reconstruire || ere !== ereAffichee) { construireListes(); dessinerScene(etat); }
  $("compteur").textContent = joli(etat.spores);
  $("parSeconde").textContent = joli(parSeconde(etat));
  $("parClic").textContent = joli(parClic(etat));
  const suivante = ERES[ere + 1];
  if (suivante) {
    $("verrouTexte").textContent =
      `Débloquée à ${joli(suivante.seuil)} spores récoltées (${joli(etat.total)} pour l'instant).`;
    $("verrouJauge").style.width = Math.min(100, etat.total.div(suivante.seuil).toNumber() * 100) + "%";
  }
  rendreSporulation();
  for (const b of BATIMENTS) {
    const btn = $("b-" + b.id);
    if (!btn) continue;
    const p = prixDe(etat, b);
    btn.querySelector(".prix").textContent = joli(p);
    btn.querySelector(".nb").textContent = nombre(etat, b.id);
    btn.disabled = etat.spores.lt(p);
  }
  for (const a of AMELIORATIONS) {
    const btn = $("a-" + a.id);
    if (btn) btn.disabled = etat.spores.lt(a.prix);
  }
  document.title = joli(etat.spores) + " spores · Mycélium";
}

// ---- Sporulation ---------------------------------------------------------
let sporulationArmee = false;
function rendreSporulation() {
  const etat = jeu.etat;
  const gain = ancestralesAGagner(etat);
  const bonus = Math.round(etat.ancestrales * SPORULATION.bonusParAncestrale * 100);
  $("sporulationTexte").textContent = etat.ancestrales
    ? `Tu as ${joli(etat.ancestrales)} spores ancestrales : +${fmt.format(bonus)} % de production et de clic, pour toujours.`
    : `Recommence à zéro en échange de spores ancestrales. Chacune donne +${SPORULATION.bonusParAncestrale * 100} % de production et de clic, pour toujours.`;
  $("sporuler").disabled = gain < 1;
  if (!sporulationArmee) {
    $("sporulerNom").textContent = "Sporuler";
    $("sporulerDesc").textContent = gain < 1
      ? `Possible à partir de ${joli(SPORULATION.seuil)} spores récoltées depuis le début de la partie.`
      : "Spores, colonies, améliorations et ères repartent de zéro.";
  }
  $("sporulerGain").textContent = gain ? `+${joli(gain)} ancestrales` : "";
}

function surSporulation() {
  const bouton = $("sporuler");
  const gain = ancestralesAGagner(jeu.etat);
  if (gain < 1) return;
  if (!sporulationArmee) { // confirmation en deux clics (confirm() est bloqué dans un artifact)
    sporulationArmee = true;
    bouton.classList.add("danger");
    $("sporulerNom").textContent = "Cliquer encore pour sporuler";
    $("sporulerDesc").textContent = "Tout repart de zéro, sauf tes spores ancestrales.";
    setTimeout(() => { sporulationArmee = false; bouton.classList.remove("danger"); rendreSporulation(); }, 4000);
    return;
  }
  sporulationArmee = false; bouton.classList.remove("danger");
  jeu.etat = sporuler(jeu.etat);
  sauver(jeu.etat);
  ereAffichee = -1;
  rendre(true);
  annoncer(`Sporulation ! +${joli(gain)} spores ancestrales.`);
}

// ---- Recommencer (en deux temps) -----------------------------------------
let resetArme = false;
function surRecommencer() {
  const reset = $("reset");
  if (!resetArme) {
    resetArme = true; reset.textContent = "Cliquer encore pour tout effacer"; reset.classList.add("danger");
    setTimeout(() => { resetArme = false; reset.textContent = "Recommencer"; reset.classList.remove("danger"); }, 3000);
    return;
  }
  jeu.etat = nouvelEtat(); sauver(jeu.etat); resetArme = false;
  reset.textContent = "Recommencer"; reset.classList.remove("danger");
  rendre(true);
}

// ---- Luciole bonus -------------------------------------------------------
function positionAuHasard(el) {
  el.style.left = (10 + Math.random() * 80) + "%";
  el.style.top = (12 + Math.random() * 60) + "%";
}
function programmerLuciole() {
  const s = LUCIOLE.delaiMin + Math.random() * (LUCIOLE.delaiMax - LUCIOLE.delaiMin);
  setTimeout(faireApparaitreLuciole, s * 1000);
}
export function faireApparaitreLuciole() {
  const el = document.createElement("button");
  el.className = "luciole";
  el.setAttribute("aria-label", "Attraper la luciole (bonus)");
  positionAuHasard(el);
  $("zone").appendChild(el);
  const vol = setInterval(() => positionAuHasard(el), 2500);
  const fin = setTimeout(() => partir(false), LUCIOLE.duree * 1000);
  function partir(attrapee) {
    clearInterval(vol); clearTimeout(fin);
    el.classList.add("part");
    setTimeout(() => el.remove(), 600);
    if (!attrapee) annoncer("La luciole s'est envolée…");
    programmerLuciole();
  }
  el.addEventListener("click", ev => {
    ev.stopPropagation();
    const etat = jeu.etat;
    const secondes = effets(etat).lucioleSec || LUCIOLE.secondesDeProduction;
    const gain = Decimal.max(parSeconde(etat).mul(secondes), parClic(etat).mul(LUCIOLE.minimumEnClics));
    gagner(etat, gain);
    annoncer(`Luciole attrapée : +${joli(gain)} spores !`);
    partir(true);
    rendre();
  });
}

// ---- Branchement des boutons ---------------------------------------------
export function brancherInterface() {
  $("cible").addEventListener("click", cliquer);
  $("sporuler").addEventListener("click", surSporulation);
  $("reset").addEventListener("click", surRecommencer);
  programmerLuciole();
}
