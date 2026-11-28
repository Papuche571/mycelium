// Sound design entièrement synthétisé avec la Web Audio API : aucun fichier audio à charger.
// Le navigateur n'autorise le son qu'après une action du joueur : on démarre au premier clic.
let ctx = null, maitre = null, busEffets = null, busAmbiance = null;
let reglages = { son: true, musique: true, volume: 0.6 };
let ambianceLancee = false, minuterieGouttes = null;

export function appliquerReglages(r) {
  reglages = { ...reglages, ...r };
  if (!ctx) return;
  maitre.gain.setTargetAtTime(reglages.volume, ctx.currentTime, 0.05);
  busEffets.gain.setTargetAtTime(reglages.son ? 1 : 0, ctx.currentTime, 0.05);
  busAmbiance.gain.setTargetAtTime(reglages.musique ? 0.5 : 0, ctx.currentTime, 0.4);
  if (reglages.musique) lancerAmbiance();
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

// ---- Ambiance : nappe grave qui respire + gouttes d'eau au hasard ----------
function lancerAmbiance() {
  if (!ctx || ambianceLancee) return;
  ambianceLancee = true;
  const filtre = ctx.createBiquadFilter(); filtre.type = "lowpass"; filtre.frequency.value = 600;
  const volNappe = ctx.createGain(); volNappe.gain.value = 0.05;
  filtre.connect(volNappe); volNappe.connect(busAmbiance);
  for (const [f, desaccord] of [[130.81, 0], [196, 3], [261.63, -4]]) { // do, sol, do
    const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f; o.detune.value = desaccord;
    o.connect(filtre); o.start();
  }
  const lfo = ctx.createOscillator(), profondeur = ctx.createGain(); // respiration lente
  lfo.frequency.value = 0.07; profondeur.gain.value = 250; lfo.connect(profondeur); profondeur.connect(filtre.frequency); lfo.start();
  const goutte = () => {
    if (reglages.musique) {
      const f = auHasard(GAMME) * (Math.random() < 0.5 ? 1 : 2);
      note(f, { duree: 0.5, volume: 0.03 + Math.random() * 0.03, glisse: f * 1.02, bus: busAmbiance });
    }
    minuterieGouttes = setTimeout(goutte, 1500 + Math.random() * 4000);
  };
  goutte();
}
