// Poussière de fée : petites spores lumineuses qui s'échappent à chaque clic (canvas au-dessus de la scène).
const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
let canvas, ctx2d, parts = [], animation = null;

export function initParticules(el) {
  canvas = el; ctx2d = canvas.getContext("2d");
  const ajuster = () => {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr); ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  ajuster(); new ResizeObserver(ajuster).observe(canvas);
}

const TEINTES = ["255,228,150", "255,246,220", "255,200,215", "220,240,190"];
// Chaque couleur est dessinée une seule fois en petite image floue (« sprite »), puis copiée :
// beaucoup plus rapide que shadowBlur, qui faisait ramer le jeu quand 30 spores partaient d'un coup.
const sprites = new Map();
function sprite(couleur) {
  if (!sprites.has(couleur)) {
    const c = document.createElement("canvas"); c.width = c.height = 32;
    const g = c.getContext("2d"), d = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    d.addColorStop(0, `rgba(${couleur},1)`); d.addColorStop(0.25, `rgba(${couleur},.9)`);
    d.addColorStop(0.5, `rgba(${couleur},.3)`); d.addColorStop(1, `rgba(${couleur},0)`);
    g.fillStyle = d; g.fillRect(0, 0, 32, 32); sprites.set(couleur, c);
  }
  return sprites.get(couleur);
}
export function emettre(x, y, { nombre = 8, couleur = null, vitesse = 1 } = {}) {
  if (!ctx2d || reduit) return;
  for (let i = 0; i < nombre; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.2, v = (1 + Math.random() * 2.5) * vitesse;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 1, r: 1 + Math.random() * 2.2, couleur: couleur ?? TEINTES[i % TEINTES.length] });
  }
  if (parts.length > 400) parts.splice(0, parts.length - 400);
  if (!animation) animation = requestAnimationFrame(dessiner);
}

function dessiner() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  ctx2d.clearRect(0, 0, w, h);
  ctx2d.globalCompositeOperation = "lighter";
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.02; p.vx *= 0.99; p.vie -= 0.018;
    const t = p.r * 5;
    ctx2d.globalAlpha = Math.max(0, p.vie);
    ctx2d.drawImage(sprite(p.couleur), p.x - t / 2, p.y - t / 2, t, t);
  }
  ctx2d.globalAlpha = 1;
  parts = parts.filter(p => p.vie > 0);
  animation = parts.length ? requestAnimationFrame(dessiner) : null;
}
