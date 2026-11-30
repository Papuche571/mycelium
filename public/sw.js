// Service worker : garde le jeu en cache pour qu'il marche hors ligne une fois installé.
// Le jeu (index.html) : on essaie le réseau d'abord (pour avoir la dernière version), sinon le cache.
// Polices, icônes, manifeste : le cache d'abord.
const CACHE = "mycelium-v2";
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
  // Seulement nos propres fichiers : les polices Google passent sans nous (réponses « opaques », lourdes en cache sur iPhone).
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const garder = rep => {
    if (rep.ok && !rep.redirected) { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(req, copie)).catch(() => {}); }
    return rep;
  };
  if (req.mode === "navigate") {
    // Safari refuse d'afficher une page servie par le service worker si elle vient d'une redirection.
    ev.respondWith(fetch(req)
      .then(rep => rep.redirected ? Response.redirect(rep.url, 302) : garder(rep))
      .catch(() => caches.match(req).then(r => r ?? caches.match("./"))));
    return;
  }
  ev.respondWith(caches.match(req).then(r => r ?? fetch(req).then(garder)));
});
