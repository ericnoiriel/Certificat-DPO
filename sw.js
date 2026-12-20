// Cache hors connexion de l'appli Prépa DPO (généré par « Préparer la version iPhone.ps1 »)
const CACHE = "prepa-dpo-20261220-175109";
const FICHIERS = ["./", "index.html", "manifest.webmanifest", "apple-touch-icon.png", "icone-192.png", "icone-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // polices Google : servies depuis le cache, téléchargées une seule fois
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(r => r || fetch(e.request).then(rep => { c.put(e.request, rep.clone()); return rep; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  // la page : réseau d'abord (pour recevoir les mises à jour), cache si pas de connexion
  e.respondWith(fetch(e.request).then(rep => {
    if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); }
    return rep;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
});