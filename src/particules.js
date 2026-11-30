// Poussière de fée : petites spores lumineuses qui s'échappent à chaque clic (canvas au-dessus de la scène).
const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
let canvas, ctx2d, parts = [], animation = null;

export function initParticules(el) {
  canvas = el; ctx2d = canvas.getContext("2d");
  const ajuster = () => {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = r.width * dpr; canvas.height = r.height * dpr; ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  ajuster(); new ResizeObserver(ajuster).observe(canvas);
}

const TEINTES = ["255,228,150", "255,246,220", "255,200,215", "220,240,190"];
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
    ctx2d.beginPath();
    ctx2d.fillStyle = `rgba(${p.couleur},${Math.max(0, p.vie)})`;
    ctx2d.shadowColor = `rgba(${p.couleur},0.8)`; ctx2d.shadowBlur = 8;
    ctx2d.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx2d.fill();
  }
  parts = parts.filter(p => p.vie > 0);
  animation = parts.length ? requestAnimationFrame(dessiner) : null;
}
