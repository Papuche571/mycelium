// Tout ce qui touche à la page : onglets, cartes, boutons, toasts, luciole, sons.
// Les règles du jeu sont dans moteur.js ; ici on affiche et on réagit aux clics.
import Decimal from "break_eternity.js";
import {
  ERES, BATIMENTS, AMELIORATIONS, MUTATIONS, BRANCHES, LIGNEES, SPORULATION, FRUCTIFICATION, PALIERS_BONUS,
} from "./donnees.js";
import {
  nouvelEtat, nombre, aAchete, aMute, ereActuelle, effets, colonieVisible, ligneeDebloquee,
  prixDe, coutMultiple, maxAchetable, prochainPalier, prodUnitaire, parSecondeTotale, parClic,
  clicUnitaire, prochaineEre, passerEre,
  cliquer, acheterBatiment, acheterAmelioration, ameliorationDisponible, ancestralesAGagner, sporuler,
  mutationDisponible, acheterMutation, fructificationPossible, primordialesAGagner, fructifier,
  delaiLuciole, attraperLuciole, gainHorsLigne, gagner,
} from "./moteur.js";
import { joli, fmt } from "./format.js";
import { sauver } from "./sauvegarde.js";
import { dessinerScene, initScene, signalerAchat } from "./scene.js";
import { initVivant } from "./vivant.js";
import { CREDITS } from "./images.js";
import { icone, iconeGlyphe, iconeAmeliorationColonie } from "./icones.js";
import { sons, reveiller, appliquerReglages, reglerAmbiance } from "./sons.js";
import { initParticules, emettre } from "./particules.js";

// L'état de la partie en cours, remplaçable (Sporulation, recommencer…).
export const jeu = { etat: nouvelEtat() };
const $ = id => document.getElementById(id);
let onglet = "colonies";

// ---- Écran allumé ------------------------------------------------------------
// Empêche le téléphone de mettre l'écran en veille pendant qu'on joue (Wake Lock API, si le navigateur la connaît).
let verrouEcran = null;
async function garderEcranAllume() {
  try {
    const voulu = jeu.etat.reglages.ecranAllume && document.visibilityState === "visible";
    if (!voulu) { await verrouEcran?.release(); verrouEcran = null; return; }
    if (verrouEcran && !verrouEcran.released) return;
    verrouEcran = await navigator.wakeLock?.request("screen") ?? null;
  } catch { verrouEcran = null; } // refusé (batterie faible, navigateur…) : tant pis
}

// ---- Toasts ----------------------------------------------------------------
export function annoncer(texte, ton = "") {
  const t = document.createElement("div");
  t.className = "toast " + ton; t.textContent = texte;
  $("toasts").prepend(t);
  while ($("toasts").children.length > 3) $("toasts").lastChild.remove();
  setTimeout(() => t.remove(), 3500);
}

// ---- Onglets -----------------------------------------------------------------
function choisirOnglet(nom) {
  onglet = nom; fermerBulle();
  for (const b of document.querySelectorAll(".onglets button")) b.setAttribute("aria-selected", String(b.dataset.onglet === nom));
  for (const v of document.querySelectorAll(".vue")) v.hidden = v.id !== "vue-" + nom;
  signature = "";
  rendre();
}

// ---- Clic sur la scène ------------------------------------------------------------
function surClic(ev) {
  const { gain, critique } = cliquer(jeu.etat);
  sons.clic(critique);
  const cible = $("cible"), z = $("zone").getBoundingClientRect(), r = cible.getBoundingClientRect();
  const x = (ev.clientX || r.left + r.width / 2) - z.left;
  const y = (ev.clientY || r.top + r.height / 3) - z.top;
  cible.classList.remove("touche"); void cible.offsetWidth; cible.classList.add("touche");
  const f = document.createElement("span");
  f.className = "flottant" + (critique ? " critique" : "");
  f.textContent = (critique ? "Critique ! +" : "+") + joli(gain);
  f.style.left = (x - 16) + "px"; f.style.top = (y - 24) + "px";
  $("zone").appendChild(f);
  setTimeout(() => f.remove(), 900);
  const p = $("particules").getBoundingClientRect();
  emettre(x + z.left - p.left, y + z.top - p.top, critique ? { nombre: 30, vitesse: 1.6 } : { nombre: 9 });
  rendre();
}

// Une tuile qu'on ne peut pas encore acheter reste touchable (pour lire sa description), mais estompée.
function indispo(btn, oui) { btn.classList.toggle("indispo", oui); btn.setAttribute("aria-disabled", String(oui)); }

// ---- Tuiles en deux temps (téléphone) ---------------------------------------------------
// Sur téléphone, tout tient dans l'écran : chaque colonie, amélioration ou mutation est une petite tuile.
// 1er appui : sa description s'affiche dans la bulle. 2e appui sur la même tuile : on achète.
// Appui sur la bulle : elle se ferme. Sur grand écran, un clic achète directement (tout est déjà écrit).
const mobile = matchMedia("(max-width: 899px)");
let choix = null; // { id, info } : la tuile choisie et de quoi remplir sa bulle
function tuileDeuxTemps(btn, info, acheter) {
  btn.addEventListener("click", () => {
    if (!mobile.matches) return acheter();
    if (choix?.id === btn.id) { acheter(); majBulle(); return; }
    choix = { id: btn.id, info }; marquerChoix(); majBulle();
  });
}
function fermerBulle() { choix = null; marquerChoix(); majBulle(); }
function marquerChoix() {
  for (const el of document.querySelectorAll(".choisie")) el.classList.remove("choisie");
  if (choix) $(choix.id)?.classList.add("choisie");
}
let bulleAffichee = "";
function majBulle() {
  const b = $("bulle");
  if (!choix || !mobile.matches || !$(choix.id)) { b.hidden = true; bulleAffichee = ""; return; }
  const i = choix.info();
  const html = `<span class="bulle-haut"><span class="bulle-titre">${i.titre}</span>` +
    `<span class="bulle-prix${i.peut ? "" : " cher"}">${i.prix}</span></span><span class="bulle-texte">${i.texte}</span>` +
    `<span class="bulle-aide">${i.peut ? "Touche encore la tuile pour acheter" : "Pas encore assez de spores"} · touche ici pour fermer</span>`;
  if (html !== bulleAffichee) { b.innerHTML = html; bulleAffichee = html; }
  b.hidden = false;
}

// ---- Colonies ----------------------------------------------------------------------
function quantiteVoulue(b, e) {
  const mode = jeu.etat.reglages.achat;
  return mode === "max" ? Math.max(1, maxAchetable(jeu.etat, b, e)) : Number(mode);
}
function surAchatColonie(b) {
  const e = effets(jeu.etat), k = quantiteVoulue(b, e), avant = nombre(jeu.etat, b.id);
  if (!acheterBatiment(jeu.etat, b, k)) { sons.refus(); return; }
  const apres = nombre(jeu.etat, b.id);
  const franchi = PALIERS_BONUS.filter(s => s > avant && s <= apres).pop();
  if (franchi) { sons.palier(); annoncer(`Palier ${franchi} : ${b.nom} produit ×${e.bonusPalier} !`); }
  else sons.achat();
  rendre();
  dessinerScene(jeu.etat); // la scène change à chaque achat (mousse, souche, filaments…)
  signalerAchat(b.id);
  marquerCarte(b, apres - avant);
}

// Sur la carte achetée : le nombre rebondit et « +1 » s'envole, pour voir l'achat.
function marquerCarte(b, combien) {
  const carte = $("b-" + b.id); if (!carte) return;
  carte.classList.remove("achetee"); void carte.offsetWidth; carte.classList.add("achetee");
  const f = document.createElement("span"); f.className = "plus-un"; f.textContent = "+" + combien;
  carte.querySelector(".droite")?.append(f); setTimeout(() => f.remove(), 900);
}

// Sur téléphone, une seule ère à la fois (pastilles 1, 2, 3…) pour que tout tienne sans défiler.
let ereVue = null, ereVueMax = -1;
function construireColonies() {
  const etat = jeu.etat, ere = ereActuelle(etat), e = effets(etat);
  if (ere > ereVueMax) { ereVue = ere; ereVueMax = ere; } // nouvelle ère : on y va
  if (ereVue > ere) ereVue = ere; // après une Sporulation
  const zone = $("batiments");
  zone.innerHTML = "";
  $("pagesEres").innerHTML = ERES.slice(0, ere + 1).map((er, i) =>
    `<button data-page="${i}" aria-pressed="${i === ereVue}" title="${er.nom}" style="--teinte:${er.teinte}">${i + 1}</button>`).join("");
  for (const p of $("pagesEres").children) p.addEventListener("click", () => {
    ereVue = Number(p.dataset.page); fermerBulle(); signature = ""; rendre();
  });
  ERES.forEach((er, i) => {
    if (i > ere) return;
    const t = document.createElement("p");
    t.className = "titre-ere" + (i === ereVue ? "" : " hors-page"); t.textContent = `Ère ${i + 1} · ${er.nom}`;
    zone.appendChild(t);
    for (const b of BATIMENTS.filter(b => b.ere === i && colonieVisible(etat, b))) {
      const btn = document.createElement("button");
      btn.className = "colonie" + (i === ereVue ? "" : " hors-page"); btn.id = "b-" + b.id;
      btn.innerHTML = `${icone(b.id, er.teinte)}
        <span class="nom">${b.nom}</span>
        <span class="droite"><span class="nb"></span><span class="prix"></span></span>
        <span class="prod"></span>
        <span class="desc">${b.desc}</span>
        <span class="palier"><span class="palier-texte"></span><span class="jauge"><span></span></span></span>`;
      tuileDeuxTemps(btn, () => infoColonie(b), () => surAchatColonie(b));
      zone.appendChild(btn);
    }
  });
  marquerChoix();
}
// Ce que rapporte un exemplaire : des spores par seconde, ou par clic pour une colonie de clic.
const apport = (etat, b, e) => b.clic
  ? `+${joli(clicUnitaire(etat, b, e) * e.multClic)} par clic chacun`
  : `+${joli(prodUnitaire(etat, b, e))}/s chacune`;
function infoColonie(b) {
  const etat = jeu.etat, e = effets(etat), n = nombre(etat, b.id), k = quantiteVoulue(b, e), cout = coutMultiple(etat, b, k, e);
  const p = prochainPalier(etat, b.id);
  return {
    titre: `${b.nom} · ${n}`,
    texte: `${b.desc} ${apport(etat, b, e)}.` + (p ? ` Palier ${p} : ×${e.bonusPalier}.` : ""),
    prix: (k > 1 ? `×${k} · ` : "") + joli(cout), peut: etat.spores.gte(cout),
  };
}
function majColonies(e) {
  const etat = jeu.etat;
  for (const b of BATIMENTS) {
    const btn = $("b-" + b.id);
    if (!btn) continue;
    const n = nombre(etat, b.id), k = quantiteVoulue(b, e), cout = coutMultiple(etat, b, k, e);
    btn.querySelector(".nb").textContent = n;
    btn.querySelector(".prix").textContent = (k > 1 ? `×${k} · ` : "") + joli(cout);
    btn.querySelector(".prod").textContent = apport(etat, b, e);
    indispo(btn, etat.spores.lt(cout));
    const p = prochainPalier(etat, b.id);
    const avant = [0, ...PALIERS_BONUS].filter(s => s <= n).pop();
    btn.querySelector(".palier-texte").textContent = p ? `Palier ${p} : ×${e.bonusPalier}` : "Paliers terminés";
    btn.querySelector(".palier .jauge span").style.width = p ? ((n - avant) / (p - avant) * 100) + "%" : "100%";
  }
}

// Barre du haut : la prochaine ère, avec ses spores face à son coût. Quand on peut la payer, c'est un bouton.
function majProchaineEre() {
  const etat = jeu.etat, suivante = prochaineEre(etat), bloc = $("prochaineEre");
  bloc.hidden = !suivante;
  if (!suivante) return;
  const pct = Math.min(100, etat.spores.div(suivante.cout).toNumber() * 100), prete = pct >= 100;
  bloc.classList.toggle("prete", prete);
  $("peLabel").textContent = prete ? "Passer à : " : "Prochaine ère : ";
  $("peNom").textContent = suivante.nom;
  $("pePct").textContent = prete ? "Go !" : (pct < 10 ? pct.toFixed(1).replace(".", ",") : Math.floor(pct)) + " %";
  $("peJauge").style.width = pct + "%";
  $("peDetail").textContent = `${joli(etat.spores)} / ${joli(suivante.cout)} spores`;
  bloc.title = `${suivante.nom} : ${suivante.desc} Coûte ${joli(suivante.cout)} spores.`;
  bloc.setAttribute("aria-label", prete ? `Passer à l'ère ${suivante.nom} pour ${joli(suivante.cout)} spores`
    : `Prochaine ère : ${suivante.nom}, ${Math.floor(pct)} % de ${joli(suivante.cout)} spores`);
}
function surPasserEre() {
  const suivante = prochaineEre(jeu.etat);
  if (!suivante) return;
  if (!passerEre(jeu.etat)) { sons.refus(); annoncer(`${suivante.nom} coûte ${joli(suivante.cout)} spores.`); return; }
  rendre(); // rendre() voit la nouvelle ère : son, annonce, nouvelles colonies, nouveau décor
}

// ---- Améliorations -------------------------------------------------------------------
const ameliorationsVisibles = etat => AMELIORATIONS
  .filter(a => ameliorationDisponible(etat, a)).sort((x, y) => x.prix - y.prix);
function construireAmeliorations() {
  const zone = $("ameliorations"), liste = ameliorationsVisibles(jeu.etat);
  zone.innerHTML = liste.length ? "" : '<p class="aide">Rien de nouveau pour l\'instant. La prochaine ère en débloquera d\'autres.</p>';
  for (const a of liste) {
    const btn = document.createElement("button");
    btn.className = "tuile"; btn.id = "a-" + a.id;
    const b = a.colonie && BATIMENTS.find(c => c.id === a.colonie), teinte = ERES[a.ere ?? b?.ere ?? 0].teinte;
    const pictogramme = b ? iconeAmeliorationColonie(b.id, ERES[b.ere].teinte, a.niveau) : iconeGlyphe(a.icone, teinte);
    btn.innerHTML = `${pictogramme}<span class="nom">${a.nom}</span><span class="desc">${a.desc}</span><span class="prix">${joli(a.prix)}</span>`;
    tuileDeuxTemps(btn, () => ({ titre: a.nom, texte: a.desc, prix: joli(a.prix), peut: jeu.etat.spores.gte(a.prix) }), () => {
      if (acheterAmelioration(jeu.etat, a)) { sons.amelioration(); annoncer(`${a.nom} : ${a.desc}`); fermerBulle(); rendre(); }
      else sons.refus();
    });
    zone.appendChild(btn);
  }
  marquerChoix();
}

// ---- Mutations et prestiges ------------------------------------------------------------
function construireArbre() {
  const etat = jeu.etat, zone = $("arbre");
  zone.innerHTML = "";
  for (const br of BRANCHES) {
    const col = document.createElement("div");
    col.className = "branche";
    const faites = MUTATIONS.filter(m => m.branche === br.id && aMute(etat, m.id)).length;
    col.innerHTML = `<h3>${br.nom}<small>${br.desc} · ${faites}/8</small></h3>`;
    for (const m of MUTATIONS.filter(m => m.branche === br.id)) {
      const btn = document.createElement("button");
      const acquise = aMute(etat, m.id), dispo = mutationDisponible(etat, m);
      btn.className = "mutation " + (acquise ? "acquise" : dispo ? (etat.ancestrales >= m.cout ? "dispo" : "") : "verrouillee");
      indispo(btn, !dispo || etat.ancestrales < m.cout);
      btn.innerHTML = `<span class="nom">${m.nom}</span><span class="desc">${m.desc}</span><span class="cout">${acquise ? "Acquise" : joli(m.cout) + " ancestrales"}</span>`;
      btn.id = "m-" + m.id;
      if (dispo && !acquise) btn.classList.add("prochaine"); // sur téléphone, seule la prochaine de chaque branche s'affiche
      tuileDeuxTemps(btn, () => ({ titre: m.nom, texte: m.desc, prix: joli(m.cout) + " ancestrales", peut: jeu.etat.ancestrales >= m.cout }), () => {
        if (aMute(jeu.etat, m.id) || !mutationDisponible(jeu.etat, m)) return;
        if (acheterMutation(jeu.etat, m)) { sons.mutation(); annoncer(`Mutation : ${m.nom}`, "rose"); fermerBulle(); signature = ""; rendre(); }
      });
      col.appendChild(btn);
    }
    if (faites === 8) col.insertAdjacentHTML("beforeend", '<p class="branche-finie">Branche complète</p>');
    zone.appendChild(col);
  }
  marquerChoix();
}

// Bouton en deux temps : premier clic arme, second clic confirme (confirm() est bloqué dans un artifact).
function boutonDeuxTemps(bouton, action, texteArme) {
  let arme = false, minuterie;
  bouton.addEventListener("click", () => {
    if (!arme) {
      arme = true; bouton.classList.add("arme");
      const nom = bouton.querySelector("span");
      if (nom) { nom.dataset.normal = nom.textContent; nom.textContent = texteArme; }
      minuterie = setTimeout(desarmer, 4000);
      return;
    }
    desarmer(); action();
  });
  function desarmer() {
    arme = false; clearTimeout(minuterie); bouton.classList.remove("arme");
    const nom = bouton.querySelector("span");
    if (nom?.dataset.normal) nom.textContent = nom.dataset.normal;
  }
}
function majPrestiges() {
  const etat = jeu.etat, gain = ancestralesAGagner(etat);
  $("sporulationTexte").textContent = gain < 1
    ? `Possible dès ${joli(SPORULATION.seuil)} spores récoltées. Tout repart de zéro, mais chaque spore ancestrale donne +${SPORULATION.bonusParAncestrale * 100} % de production pour toujours et se dépense en mutations.`
    : `Tout repart de zéro sauf tes mutations. Bonus actuel des ancestrales : ×${fmt.format(1 + etat.ancestralesGagnees * SPORULATION.bonusParAncestrale)}.`;
  $("sporuler").disabled = gain < 1;
  $("sporulerGain").textContent = gain ? `+${joli(gain)} ancestrales` : "";
  const fPossible = fructificationPossible(etat);
  $("carteFructification").hidden = !(fPossible || etat.fructifications > 0 || etat.recordSporulations >= FRUCTIFICATION.sporulationsMin / 2);
  const fg = primordialesAGagner(etat);
  $("fructificationTexte").textContent = fPossible
    ? `Remet aussi à zéro les ancestrales et les mutations. Les lignées restent. Chaque spore primordiale : +${FRUCTIFICATION.bonusParPrimordiale * 100} % de production pour toujours.`
    : `Demande ${FRUCTIFICATION.sporulationsMin} Sporulations depuis la dernière Fructification (${etat.sporulations} pour l'instant) et l'ère ${ERES[FRUCTIFICATION.ereMin].nom}.`;
  $("fructifier").disabled = fg < 1;
  $("fructifierGain").textContent = fg ? `+${joli(fg)} primordiales` : "";
  $("soldeAncestrales").textContent = joli(etat.ancestrales);
}

// ---- Évolution -------------------------------------------------------------------------
function construireEvolution() {
  const etat = jeu.etat, ere = ereActuelle(etat);
  $("eres").innerHTML = ERES.map((e, i) => `<li class="${i > ere ? "verrouillee" : ""}" style="--puce:${e.teinte}">
    <span>${i <= ere ? e.nom : "???"}<small>${i <= ere ? e.desc : "À découvrir"}</small></span>
    <span class="etat-ligne">${i < ere ? "Traversée" : i === ere ? "En cours" : joli(e.cout) + " spores"}</span></li>`).join("");
  $("lignees").innerHTML = LIGNEES.map(l => {
    const ok = ligneeDebloquee(etat, l);
    return `<li class="${ok ? "" : "verrouillee"}" style="--puce:${ok ? "var(--rose)" : "var(--ombre)"}">
      <span>${ok ? l.nom : "Lignée inconnue"}<small>${ok ? `${l.colonie.nom} · ${l.effetDesc}` : "Un champignon encore endormi"}</small></span>
      <span class="etat-ligne">${ok ? "Débloquée" : `${l.sporulations} Sporulation${l.sporulations > 1 ? "s" : ""}`}</span></li>`;
  }).join("");
}
function majStats() {
  const etat = jeu.etat, s = etat.stats;
  const lignes = [
    ["Spores récoltées au total", joli(etat.totalHistorique)],
    ["Clics", fmt.format(s.clics)], ["Clics critiques", fmt.format(s.critiques)], ["Lucioles attrapées", fmt.format(s.lucioles)],
    ["Sporulations (record)", fmt.format(etat.recordSporulations)], ["Grandes Fructifications", fmt.format(etat.fructifications)],
  ];
  $("stats").innerHTML = lignes.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("");
}

// ---- Rendu -------------------------------------------------------------------------------
// La « signature » résume ce qui change la structure des listes : si elle change, on reconstruit.
let signature = "", ereAffichee = -1;
export function rendre() {
  const etat = jeu.etat, e = effets(etat), ere = ereActuelle(etat);
  const sig = [onglet, ere, BATIMENTS.filter(b => colonieVisible(etat, b)).length, etat.achetees.length,
    etat.mutations.length, etat.sporulations, etat.fructifications, Math.floor(etat.ancestrales)].join("|");
  if (sig !== signature) {
    if (ere > ereAffichee && ereAffichee >= 0) { sons.nouvelleEre(); annoncer(`Nouvelle ère : ${ERES[ere].nom} !`); }
    ereAffichee = ere; signature = sig; reglerAmbiance(ere);
    if (onglet === "colonies") construireColonies();
    if (onglet === "ameliorations") construireAmeliorations();
    if (onglet === "mutations") construireArbre();
    if (onglet === "evolution") construireEvolution();
    dessinerScene(etat);
    $("ereCourante").textContent = ERES[ere].nom;
    $("ereCourante").style.setProperty("--teinte-ere", ERES[ere].teinte);
  }
  $("compteur").textContent = joli(etat.spores);
  $("parSeconde").textContent = joli(parSecondeTotale(etat, e));
  $("parClic").textContent = joli(parClic(etat, e));
  $("indice").hidden = !etat.totalHistorique.lt(100); // un petit mot pour les tout premiers clics
  $("pastilleAncestrales").hidden = !etat.ancestralesGagnees;
  $("nbAncestrales").textContent = joli(etat.ancestrales);
  $("pastillePrimordiales").hidden = !etat.primordiales;
  $("nbPrimordiales").textContent = joli(etat.primordiales);
  majProchaineEre();
  $("frenesie").hidden = !(etat.frenesie > 0);
  $("zone").classList.toggle("en-frenesie", etat.frenesie > 0);
  $("frenesieReste").textContent = Math.ceil(etat.frenesie);
  $("pointColonies").hidden = !BATIMENTS.some(b => colonieVisible(etat, b) && etat.spores.gte(prixDe(etat, b, e)));
  $("pointAmeliorations").hidden = !ameliorationsVisibles(etat).some(a => etat.spores.gte(a.prix));
  $("pointMutations").hidden = !(MUTATIONS.some(m => mutationDisponible(etat, m) && etat.ancestrales >= m.cout) || ancestralesAGagner(etat) >= Math.max(1, etat.ancestralesGagnees));
  if (onglet === "colonies") majColonies(e);
  if (onglet === "ameliorations") for (const a of AMELIORATIONS) { const b = $("a-" + a.id); if (b) indispo(b, etat.spores.lt(a.prix)); }
  if (onglet === "mutations") majPrestiges();
  if (onglet === "evolution") majStats();
  if (choix) majBulle();
  document.title = joli(etat.spores) + " spores · Mycélium";
}

// ---- Luciole -------------------------------------------------------------------------------
function positionAuHasard(el) {
  el.style.left = (10 + Math.random() * 80) + "%";
  el.style.top = (12 + Math.random() * 60) + "%";
}
function programmerLuciole() { setTimeout(apparition, delaiLuciole(jeu.etat) * 1000); }
function apparition() {
  const e = effets(jeu.etat);
  const nb = Math.random() < e.essaim ? 5 : 1;
  for (let i = 0; i < nb; i++) faireApparaitreLuciole(e.lucioleDuree);
  sons.luciole();
  programmerLuciole();
}
export function faireApparaitreLuciole(duree = effets(jeu.etat).lucioleDuree) {
  const el = document.createElement("button");
  el.className = "luciole";
  el.setAttribute("aria-label", "Attraper la luciole (bonus)");
  positionAuHasard(el);
  $("zone").appendChild(el);
  const vol = setInterval(() => positionAuHasard(el), 2500);
  const fin = setTimeout(partir, duree * 1000);
  function partir() { clearInterval(vol); clearTimeout(fin); el.classList.add("part"); setTimeout(() => el.remove(), 600); }
  el.addEventListener("click", ev => {
    ev.stopPropagation();
    const r = attraperLuciole(jeu.etat);
    const p = $("particules").getBoundingClientRect(), b = el.getBoundingClientRect();
    emettre(b.left - p.left + b.width / 2, b.top - p.top + b.height / 2, { nombre: 30, vitesse: 1.8 });
    if (r.frenesie) { sons.frenesie(); annoncer("Luciole dorée : frénésie ! Production ×7"); }
    else { sons.attraper(); annoncer(`Luciole attrapée : +${joli(r.gain)} spores`); }
    partir(); rendre();
  });
}

// ---- Hors-ligne --------------------------------------------------------------------------------
export function accueillirRetour(secondesAbsent) {
  const { secondes, gain } = gainHorsLigne(jeu.etat, secondesAbsent);
  if (secondes < 60 || gain.lte(0)) return;
  gagner(jeu.etat, gain);
  const h = Math.floor(secondes / 3600), m = Math.floor(secondes % 3600 / 60);
  const plafond = effets(jeu.etat).horsLigneMaxH;
  $("texteHorsLigne").textContent = `Ton mycélium a poussé pendant ${h ? h + " h " : ""}${m} min` +
    (secondesAbsent > secondes ? ` (maximum ${plafond} h).` : ".");
  $("gainHorsLigne").textContent = "+" + joli(gain);
  $("modaleHorsLigne").hidden = false;
  $("fermerHorsLigne").focus();
}

// ---- Branchement ---------------------------------------------------------------------------------
export function brancherInterface() {
  const etat = () => jeu.etat;
  initScene();
  initVivant($("vivant"));
  initParticules($("particules"));
  $("credits").innerHTML = CREDITS.map(c =>
    `<li>${c.role} : <a href="${c.page}" target="_blank" rel="noopener">${c.titre}</a>, ${c.auteur} (${c.licence})</li>`).join("");
  appliquerReglages(etat().reglages);
  document.addEventListener("pointerdown", reveiller, { capture: true });
  document.addEventListener("keydown", reveiller, { capture: true });
  $("cible").addEventListener("click", surClic);
  for (const b of document.querySelectorAll(".onglets button")) b.addEventListener("click", () => choisirOnglet(b.dataset.onglet));
  const boutonsQuantite = document.querySelectorAll(".quantite button");
  const majQuantite = () => boutonsQuantite.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.achat === String(etat().reglages.achat))));
  boutonsQuantite.forEach(b => b.addEventListener("click", () => {
    etat().reglages.achat = b.dataset.achat === "max" ? "max" : Number(b.dataset.achat);
    majQuantite(); rendre();
  }));
  majQuantite();

  boutonDeuxTemps($("sporuler"), () => {
    const gain = ancestralesAGagner(jeu.etat), suivant = sporuler(jeu.etat);
    if (!suivant) return;
    const nouvellesLignees = LIGNEES.filter(l => l.sporulations === suivant.recordSporulations && suivant.recordSporulations > jeu.etat.recordSporulations);
    jeu.etat = suivant; sauver(jeu.etat); sons.sporulation(); signature = "";
    annoncer(`Sporulation ! +${joli(gain)} spores ancestrales`, "rose");
    for (const l of nouvellesLignees) annoncer(`Nouvelle lignée : ${l.nom} (${l.colonie.nom})`, "rose");
    rendre();
  }, "Confirmer ?");
  boutonDeuxTemps($("fructifier"), () => {
    const gain = primordialesAGagner(jeu.etat), suivant = fructifier(jeu.etat);
    if (!suivant) return;
    jeu.etat = suivant; sauver(jeu.etat); sons.sporulation(); signature = "";
    annoncer(`Grande Fructification ! +${joli(gain)} spores primordiales`, "lilas");
    rendre();
  }, "Confirmer ?");
  boutonDeuxTemps($("reset"), () => {
    const reglages = jeu.etat.reglages;
    jeu.etat = nouvelEtat(); jeu.etat.reglages = reglages; sauver(jeu.etat); signature = ""; ereAffichee = -1;
    annoncer("Partie effacée"); rendre();
  }, "Cliquer encore pour tout effacer");
  $("reset").innerHTML = "<span>Effacer la partie</span>";

  const r = etat().reglages;
  $("optSon").checked = r.son; $("optMusique").checked = r.musique; $("optNature").checked = r.nature; $("optVolume").value = r.volume;
  const majSon = () => {
    Object.assign(etat().reglages, { son: $("optSon").checked, musique: $("optMusique").checked, nature: $("optNature").checked, volume: Number($("optVolume").value) });
    reveiller(); appliquerReglages(etat().reglages);
  };
  for (const id of ["optSon", "optNature", "optMusique", "optVolume"]) $(id).addEventListener("input", majSon);
  $("optEcran").checked = r.ecranAllume;
  $("optEcran").addEventListener("input", () => { etat().reglages.ecranAllume = $("optEcran").checked; garderEcranAllume(); });
  document.addEventListener("visibilitychange", garderEcranAllume); // le verrou saute quand l'appli passe en arrière-plan
  addEventListener("pointerdown", garderEcranAllume, { once: true }); // certains navigateurs le veulent après un geste
  garderEcranAllume();
  $("fermerHorsLigne").addEventListener("click", () => { $("modaleHorsLigne").hidden = true; sons.attraper(); });

  brancherTriche();
  $("bulle").addEventListener("click", fermerBulle);
  $("prochaineEre").addEventListener("click", surPasserEre);
  mobile.addEventListener("change", () => { fermerBulle(); signature = ""; rendre(); });
  programmerLuciole();
}

// ---- Mode test (caché) : 5 appuis rapides sur le compteur de spores l'affichent dans Options ----
function brancherTriche() {
  let appuis = [];
  $("compteur").addEventListener("click", () => {
    const t = Date.now();
    appuis = [...appuis.filter(a => t - a < 2000), t];
    if (appuis.length < 5) return;
    appuis = [];
    $("triche").hidden = !$("triche").hidden;
    annoncer($("triche").hidden ? "Mode test caché" : "Mode test activé (onglet Options)");
    if (!$("triche").hidden) choisirOnglet("options");
  });
  for (const b of document.querySelectorAll("[data-triche]")) b.addEventListener("click", () => {
    const etat = jeu.etat, quoi = b.dataset.triche;
    if (quoi === "1e6") gagner(etat, new Decimal(1e6));
    if (quoi === "x1000") gagner(etat, etat.spores.max(1000).mul(999));
    if (quoi === "heure") gagner(etat, parSecondeTotale(etat).mul(3600));
    if (quoi === "ancestrales") { etat.ancestrales += 100; etat.ancestralesGagnees += 100; signature = ""; }
    if (quoi === "luciole") faireApparaitreLuciole();
    sons.achat(); rendre();
  });
}
