// Sons entièrement synthétisés avec la Web Audio API : aucun fichier audio à charger, rien à créditer.
// Le navigateur n'autorise le son qu'après une action du joueur : on démarre au premier clic.
let ctx = null, maitre = null, busEffets = null, busAmbiance = null;
let reglages = { son: true, musique: true, nature: true, volume: 0.6 };
let ambianceLancee = false;

export function appliquerReglages(r) {
  reglages = { ...reglages, ...r };
  if (!ctx) return;
  maitre.gain.setTargetAtTime(reglages.volume, ctx.currentTime, 0.05);
  busEffets.gain.setTargetAtTime(reglages.son ? 1 : 0, ctx.currentTime, 0.05);
  busAmbiance.gain.setTargetAtTime(reglages.musique || reglages.nature ? 0.8 : 0, ctx.currentTime, 0.4);
  if (reglages.musique || reglages.nature) lancerAmbiance();
  appliquerCouches();
}

// À appeler dans un gestionnaire de clic (règle du navigateur).
export function reveiller() {
  if (!ctx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    ctx = new Ctx();
    maitre = ctx.createGain(); maitre.connect(ctx.destination);
    busEffets = ctx.createGain(); busEffets.connect(maitre);
    busAmbiance = ctx.createGain(); busAmbiance.gain.value = 0; busAmbiance.connect(maitre);
    appliquerReglages(reglages);
  }
  if (ctx.state === "suspended") ctx.resume();
}

// ---- Briques de base ------------------------------------------------------
function note(freq, { debut = 0, duree = 0.15, type = "sine", volume = 0.2, glisse = null, bus = busEffets } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + debut;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (glisse) o.frequency.exponentialRampToValueAtTime(glisse, t + duree);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g); g.connect(bus);
  o.start(t); o.stop(t + duree + 0.05);
}
function souffle({ duree = 0.3, volume = 0.15, freq = 1200, q = 1, debut = 0 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + debut;
  const tampon = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duree), ctx.sampleRate);
  const d = tampon.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ctx.createBufferSource(); src.buffer = tampon;
  const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain(); g.gain.value = volume;
  src.connect(f); f.connect(g); g.connect(busEffets);
  src.start(t);
}
// Gamme pentatonique (do majeur) : tout ce qui se joue ensemble sonne juste.
const GAMME = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
const auHasard = tab => tab[Math.floor(Math.random() * tab.length)];

// ---- Les sons du jeu --------------------------------------------------------
export const sons = {
  // « pop » mou de champignon, hauteur légèrement aléatoire pour ne pas lasser
  clic(critique = false) {
    const f = 180 + Math.random() * 60;
    note(f, { duree: 0.09, volume: 0.25, glisse: f * 0.5, type: "triangle" });
    souffle({ duree: 0.05, volume: 0.06, freq: 2500, q: 2 });
    if (critique) { note(1318.51, { duree: 0.25, volume: 0.12 }); note(1567.98, { debut: 0.05, duree: 0.3, volume: 0.1 }); }
  },
  achat() { note(auHasard(GAMME.slice(0, 5)), { duree: 0.18, volume: 0.14, type: "triangle" }); },
  refus() { note(160, { duree: 0.12, volume: 0.12, type: "square", glisse: 120 }); },
  palier() { [0, 2, 4, 5].forEach((k, i) => note(GAMME[k], { debut: i * 0.07, duree: 0.35, volume: 0.13, type: "triangle" })); },
  amelioration() { note(GAMME[2], { duree: 0.3, volume: 0.12 }); note(GAMME[4], { debut: 0.08, duree: 0.4, volume: 0.12 }); },
  nouvelleEre() { [0, 2, 4, 7].forEach((k, i) => note(GAMME[k] / 2, { debut: i * 0.12, duree: 0.9, volume: 0.12, type: "sine" })); },
  luciole() { for (let i = 0; i < 4; i++) note(GAMME[5 + (i % 3)] * 1.5, { debut: i * 0.06, duree: 0.2, volume: 0.05 }); },
  attraper() { [3, 5, 7].forEach((k, i) => note(GAMME[k], { debut: i * 0.05, duree: 0.25, volume: 0.12 })); souffle({ duree: 0.3, volume: 0.05, freq: 6000, q: 0.7 }); },
  frenesie() { for (let i = 0; i < 8; i++) note(GAMME[i % GAMME.length], { debut: i * 0.05, duree: 0.2, volume: 0.1, type: "triangle" }); },
  mutation() { note(GAMME[0], { duree: 0.6, volume: 0.1 }); note(GAMME[4], { debut: 0.1, duree: 0.6, volume: 0.1 }); note(GAMME[7], { debut: 0.2, duree: 0.8, volume: 0.08 }); },
  sporulation() {
    souffle({ duree: 1.6, volume: 0.18, freq: 400, q: 0.5 });
    [7, 5, 4, 2, 0].forEach((k, i) => note(GAMME[k], { debut: 0.2 + i * 0.12, duree: 1, volume: 0.1 }));
  },
};

// ---- Ambiance ---------------------------------------------------------------
// Deux couches, réglables séparément dans Options, toutes deux synthétisées ici (donc libres de droits) :
// 1. la forêt : vent dans les feuilles, oiseaux (le jour) ou grillons et chouette (ères nocturnes) ;
// 2. une musique mystique lente : nappes d'accords en ré dorien et notes de harpe/célesta au hasard.
// Tout passe par une réverbération générée (une grande forêt), pour que les sons « respirent ».
let busNature = null, busMusique = null, reverb = null, ereSon = 0, minuteries = [];

function creerReverb(duree = 4.5) {
  const n = Math.ceil(ctx.sampleRate * duree), ir = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
  }
  const conv = ctx.createConvolver(); conv.buffer = ir; return conv;
}
// Bruit « rose » en boucle (plus doux que le bruit blanc) : la matière du vent.
function bruitRose(secondes = 8) {
  const n = Math.ceil(ctx.sampleRate * secondes), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c); let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048;
      d[i] = (b0 + b1 + b2) * 0.6;
    }
  }
  const src = ctx.createBufferSource(); src.buffer = b; src.loop = true; return src;
}
function lfo(freq, ampl, cible, decalage = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = freq; g.gain.value = ampl; o.connect(g); g.connect(cible); o.start(ctx.currentTime + decalage);
}
// Un son court placé dans l'espace (gauche/droite) et envoyé en partie dans la réverbération.
function voix(bus, pan, sec = 0.5) {
  const p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
  if (p.pan) p.pan.value = pan;
  const sec1 = ctx.createGain(); sec1.gain.value = 1 - sec * 0.5;
  const mouille = ctx.createGain(); mouille.gain.value = sec;
  p.connect(sec1); sec1.connect(bus); p.connect(mouille); mouille.connect(reverb);
  return p;
}
function plusTard(f, ms) { minuteries.push(setTimeout(f, ms)); }

// Le vent : deux bandes de bruit qui ondulent lentement (souffle grave + bruissement des feuilles).
function lancerVent() {
  for (const [freq, q, vol, vitesse] of [[380, 0.6, 0.22, 0.05], [2600, 0.9, 0.05, 0.09]]) {
    const src = bruitRose(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    lfo(vitesse, vol * 0.8, g.gain); lfo(vitesse * 0.7, freq * 0.35, f.frequency, 2);
    src.connect(f); f.connect(g); g.connect(busNature); src.start();
  }
}
// Un oiseau : une phrase de 2 à 7 notes glissées, chaque espèce a sa forme.
const ESPECES = [
  { base: [3200, 4200], notes: [3, 6], duree: 0.09, ecart: 0.11, glisse: 1.35 },  // mésange : « ti-ti-ti »
  { base: [2200, 2900], notes: [2, 4], duree: 0.22, ecart: 0.26, glisse: 0.75 },  // merle : notes flûtées qui descendent
  { base: [4800, 6000], notes: [4, 7], duree: 0.05, ecart: 0.06, glisse: 1.6 },   // roitelet : trille aigu
  { base: [1500, 1800], notes: [2, 2], duree: 0.32, ecart: 0.5, glisse: 0.92 },   // coucou lointain
];
function oiseau() {
  const e = ESPECES[Math.floor(Math.random() * ESPECES.length)];
  const base = e.base[0] + Math.random() * (e.base[1] - e.base[0]);
  const nb = e.notes[0] + Math.floor(Math.random() * (e.notes[1] - e.notes[0] + 1));
  const sortie = voix(busNature, Math.random() * 1.6 - 0.8, 0.55), loin = 0.25 + Math.random() * 0.75;
  for (let i = 0; i < nb; i++) {
    const t = ctx.currentTime + i * e.ecart * (0.85 + Math.random() * 0.3);
    const f = base * (e === ESPECES[3] ? (i ? 0.8 : 1) : 1 + (Math.random() - 0.5) * 0.12);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * e.glisse, t + e.duree);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05 * loin, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + e.duree);
    o.connect(g); g.connect(sortie); o.start(t); o.stop(t + e.duree + 0.05);
  }
}
// La nuit : grillons (impulsions rapides très aiguës) et une chouette de temps en temps.
function grillon() {
  const sortie = voix(busNature, Math.random() * 1.6 - 0.8, 0.4), f = 4300 + Math.random() * 500;
  for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) {
    const t = ctx.currentTime + k * 0.42 + i * 0.045;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.012, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035); o.connect(g); g.connect(sortie); o.start(t); o.stop(t + 0.05);
  }
}
function chouette() {
  const sortie = voix(busNature, Math.random() * 1.2 - 0.6, 0.7);
  [[0, 0.5], [0.75, 0.25], [1.15, 0.9]].forEach(([d, duree]) => {
    const t = ctx.currentTime + d, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(420, t); o.frequency.linearRampToValueAtTime(380, t + duree);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g); g.connect(sortie); o.start(t); o.stop(t + duree + 0.05);
  });
}
function cycleNature() {
  if (reglages.nature) {
    const nuit = ereSon >= 4;
    if (nuit) { grillon(); if (Math.random() < 0.08) chouette(); }
    else { oiseau(); if (Math.random() < 0.3) plusTard(oiseau, 400 + Math.random() * 900); }
  }
  plusTard(cycleNature, (ereSon >= 4 ? 900 : 2200) + Math.random() * 5000);
}

// La musique : ré dorien, quatre accords qui se fondent l'un dans l'autre (une douzaine de secondes chacun).
const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);
const ACCORDS = [
  [38, 50, 57, 60, 64, 69],   // Ré m9
  [34, 46, 53, 57, 62, 65],   // Si♭ maj7
  [41, 48, 57, 60, 64, 67],   // Fa maj9
  [36, 48, 55, 59, 62, 67],   // Do (add9)
];
const MELODIE = [62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81]; // ré dorien
let accord = 0;
function nappe() {
  if (reglages.musique) {
    const t = ctx.currentTime, duree = 14;
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900; f.Q.value = 0.4;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.045, t + 4); g.gain.setValueAtTime(0.045, t + duree - 5); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    lfo(0.05, 300, f.frequency);
    const sortie = voix(busMusique, 0, 0.7); f.connect(g); g.connect(sortie);
    ACCORDS[accord].forEach((m, i) => {
      for (const desaccord of [-7, 6]) { // deux voix un peu désaccordées par note : effet de chœur
        const o = ctx.createOscillator(); o.type = i === 0 ? "sine" : "triangle";
        o.frequency.value = hz(m); o.detune.value = desaccord + (Math.random() - 0.5) * 4;
        const v = ctx.createGain(); v.gain.value = i === 0 ? 1.2 : 0.55;
        o.connect(v); v.connect(f); o.start(t); o.stop(t + duree + 0.1);
      }
    });
    accord = (accord + 1) % ACCORDS.length;
  }
  plusTard(nappe, 11000); // les nappes se chevauchent de 3 s
}
// Notes de harpe/célesta : son pur + harmonique, longue résonance, placées au hasard.
function harpe() {
  if (reglages.musique) {
    const nb = Math.random() < 0.3 ? 3 : 1, depart = Math.floor(Math.random() * (MELODIE.length - 3));
    for (let i = 0; i < nb; i++) {
      const t = ctx.currentTime + i * 0.32, m = MELODIE[depart + i * (Math.random() < 0.5 ? 1 : 2)] ?? MELODIE[depart];
      const sortie = voix(busMusique, Math.random() * 1.2 - 0.6, 0.8);
      for (const [mult, vol] of [[1, 0.05], [2, 0.015], [3.01, 0.006]]) {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz(m) * mult;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8 / mult);
        o.connect(g); g.connect(sortie); o.start(t); o.stop(t + 3);
      }
    }
  }
  plusTard(harpe, 2500 + Math.random() * 6000);
}

function lancerAmbiance() {
  if (!ctx || ambianceLancee) return;
  ambianceLancee = true;
  reverb = creerReverb(); const retour = ctx.createGain(); retour.gain.value = 0.6;
  reverb.connect(retour); retour.connect(busAmbiance);
  busNature = ctx.createGain(); busNature.connect(busAmbiance);
  busMusique = ctx.createGain(); busMusique.connect(busAmbiance);
  appliquerCouches();
  lancerVent(); cycleNature(); nappe(); plusTard(harpe, 3000);
}
function appliquerCouches() {
  if (!busNature) return;
  busNature.gain.setTargetAtTime(reglages.nature ? 1 : 0, ctx.currentTime, 0.5);
  busMusique.gain.setTargetAtTime(reglages.musique ? 1 : 0, ctx.currentTime, 0.5);
}
// Les ères 5 et 6 (Planète, Cosmos) sont nocturnes : grillons et chouette à la place des oiseaux.
export function reglerAmbiance(ere) { ereSon = ere; }
