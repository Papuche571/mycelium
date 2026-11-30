// Service worker : garde le jeu en cache pour qu'il marche hors ligne une fois installé.
// Le jeu (index.html) : on essaie le réseau d'abord (pour avoir la dernière version), sinon le cache.
// Polices, icônes, manifeste : le cache d'abord.
const CACHE = "mycelium-v1";
const BASE = ["./", "./manifest.webmanifest", "./icones/icone-180.png", "./icones/icone-192.png"];

self.addEventListener("install", ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", ev => {
  ev.waitUntil(caches.keys()
    .then(cles => Promise.all(cles.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", ev => {
  const req = ev.request;
  if (req.method !== "GET") return;
  const garder = rep => { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(req, copie)); return rep; };
  if (req.mode === "navigate") {
    ev.respondWith(fetch(req).then(garder).catch(() => caches.match(req).then(r => r ?? caches.match("./"))));
    return;
  }
  ev.respondWith(caches.match(req).then(r => r ?? fetch(req).then(garder)));
});
