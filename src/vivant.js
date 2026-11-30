// La forêt qui respire : un canvas qui couvre le tableau de la scène, sous les champignons.
// Taches de lumière floues (bokeh), pollen qui flotte, lucioles qui clignotent, pétales qui tombent,
// pluie. La quantité et les couleurs suivent les colonies achetées (voir reglerVivant).
const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
let canvas, ctx, l = 0, h = 0, dpr = 1;
let bokeh = [], pollen = [], lucioles = [], petales = [], gouttes = [];
let reglage = { lucioles: 6, pollen: 40, couleurs: ["255,226,150"], petales: false, pluie: false, nuit: 0 };
let enCours = false, dernier = 0;

const hasard = (a, b) => a + Math.random() * (b - a);
const choisir = t => t[Math.floor(Math.random() * t.length)];

export function initVivant(el) {
  canvas = el; ctx = canvas.getContext("2d");
  const ajuster = () => {
    // Le canvas remplit le tableau de la scène : on suit sa taille, pas celle de la fenêtre.
    dpr = Math.min(1.5, devicePixelRatio || 1); l = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(l * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduit) dessinerFixe();
  };
  new ResizeObserver(ajuster).observe(canvas); ajuster();
  bokeh = Array.from({ length: 14 }, nouveauBokeh);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) demarrer(); });
  demarrer();
}

// Appelé après chaque achat : nombre de lucioles, couleurs du pollen (une par colonie possédée)…
export function reglerVivant(r) {
  reglage = { ...reglage, ...r };
  if (reduit) dessinerFixe();
}

function nouveauBokeh() {
  return { x: hasard(0, l), y: hasard(0, h), r: hasard(20, 90), vx: hasard(-6, 6), vy: hasard(-4, 2),
    a: hasard(0.03, 0.09), phase: hasard(0, 6.3), c: choisir(["255,236,190", "255,214,160", "214,240,200", "255,200,220"]) };
}
function nouveauPollen(partout) {
  return { x: hasard(0, l), y: partout ? hasard(0, h) : h + 10, r: hasard(0.6, 2.4), vy: hasard(-14, -5), vx: hasard(-4, 4),
    oscille: hasard(0.4, 1.4), phase: hasard(0, 6.3), a: hasard(0.35, 0.9), c: choisir(reglage.couleurs) };
}
function nouvelleLuciole() {
  return { x: hasard(0, l), y: hasard(h * 0.25, h * 0.95), vx: 0, vy: 0, cap: hasard(0, 6.3), vitesse: hasard(10, 26),
    phase: hasard(0, 6.3), rythme: hasard(0.6, 1.6), r: hasard(1.6, 3) };
}
function nouveauPetale() {
  return { x: hasard(-50, l), y: -20, vx: hasard(8, 26), vy: hasard(16, 34), rot: hasard(0, 6.3), vr: hasard(-1.5, 1.5),
    t: hasard(4, 8), c: choisir(["246,190,206", "250,222,232", "255,240,220"]) };
}

function demarrer() {
  if (reduit || enCours || !canvas) return;
  enCours = true; dernier = performance.now();
  requestAnimationFrame(image);
}

function image(t) {
  if (document.hidden) { enCours = false; return; }
  const dt = Math.min(0.05, (t - dernier) / 1000); dernier = t;
  ctx.clearRect(0, 0, l, h);
  const s = t / 1000;

  // 1. Bokeh : grandes taches de lumière floues, très lentes.
  ctx.globalCompositeOperation = "screen";
  for (const b of bokeh) {
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < -100) b.x = l + 100; if (b.x > l + 100) b.x = -100;
    if (b.y < -100) b.y = h + 100; if (b.y > h + 100) b.y = -100;
    const a = b.a * (0.6 + 0.4 * Math.sin(s * 0.5 + b.phase));
    const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    g.addColorStop(0, `rgba(${b.c},${a})`); g.addColorStop(0.7, `rgba(${b.c},${a * 0.6})`); g.addColorStop(1, `rgba(${b.c},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
  }

  // 2. Pollen et spores qui montent doucement en ondulant.
  const voulu = Math.round(reglage.pollen * Math.min(1.6, Math.max(0.5, l / 1100)));
  while (pollen.length < voulu) pollen.push(nouveauPollen(pollen.length < voulu / 2));
  if (pollen.length > voulu) pollen.length = voulu;
  for (const p of pollen) {
    p.y += p.vy * dt; p.x += (p.vx + Math.sin(s * p.oscille + p.phase) * 8) * dt;
    if (p.y < -10) Object.assign(p, nouveauPollen(false));
    ctx.fillStyle = `rgba(${p.c},${p.a})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }

  // 3. Lucioles : elles errent et clignotent, avec un halo.
  while (lucioles.length < reglage.lucioles) lucioles.push(nouvelleLuciole());
  if (lucioles.length > reglage.lucioles) lucioles.length = reglage.lucioles;
  for (const f of lucioles) {
    f.cap += hasard(-1.2, 1.2) * dt;
    f.x += Math.cos(f.cap) * f.vitesse * dt; f.y += Math.sin(f.cap) * f.vitesse * 0.6 * dt;
    if (f.x < -20) f.x = l + 20; if (f.x > l + 20) f.x = -20;
    if (f.y < h * 0.15) f.cap = Math.abs(f.cap); if (f.y > h) f.cap = -Math.abs(f.cap);
    const lum = Math.max(0, Math.sin(s * f.rythme * 2 + f.phase)) ** 2;
    if (lum < 0.02) continue;
    const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 9);
    g.addColorStop(0, `rgba(255,250,200,${0.95 * lum})`);
    g.addColorStop(0.15, `rgba(230,240,120,${0.6 * lum})`);
    g.addColorStop(1, "rgba(200,230,90,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 9, 0, 7); ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";

  // 4. Pétales qui tombent en tournoyant (amélioration « Brume du matin » et ères du sous-bois).
  if (reglage.petales && Math.random() < dt * 0.8 && petales.length < 14) petales.push(nouveauPetale());
  petales = petales.filter(p => p.y < h + 30);
  for (const p of petales) {
    p.x += (p.vx + Math.sin(s * 1.3 + p.t) * 14) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.abs(Math.sin(s * 2 + p.t)) * 0.7 + 0.3);
    ctx.fillStyle = `rgba(${p.c},0.85)`;
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.4, 0, 0, 7); ctx.fill(); ctx.restore();
  }

  // 5. Pluie fine (amélioration « Pluie d'automne »).
  if (reglage.pluie) {
    while (gouttes.length < 70) gouttes.push({ x: hasard(0, l), y: hasard(-h, h), v: hasard(500, 800), long: hasard(8, 18) });
    ctx.strokeStyle = "rgba(210,230,255,0.22)"; ctx.lineWidth = 1;
    ctx.beginPath();
    for (const g of gouttes) {
      g.y += g.v * dt; g.x -= g.v * 0.08 * dt;
      if (g.y > h) { g.y = hasard(-60, 0); g.x = hasard(0, l + 60); }
      ctx.moveTo(g.x, g.y); ctx.lineTo(g.x + g.long * 0.08, g.y - g.long);
    }
    ctx.stroke();
  } else gouttes.length = 0;

  requestAnimationFrame(image);
}

// Sans animation (préférence « réduire les animations ») : une image fixe de lucioles et de pollen.
function dessinerFixe() {
  if (!ctx) return;
  ctx.clearRect(0, 0, l, h);
  for (let i = 0; i < reglage.lucioles; i++) {
    const x = hasard(0, l), y = hasard(h * 0.3, h);
    const g = ctx.createRadialGradient(x, y, 0, x, y, 18);
    g.addColorStop(0, "rgba(255,250,200,.9)"); g.addColorStop(1, "rgba(200,230,90,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.fill();
  }
}
