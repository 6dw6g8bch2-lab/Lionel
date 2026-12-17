// Offline-Cache. Bei Änderungen CACHE hochzählen.
const CACHE = "planer2027-v1.1.0";
const FILES = ["./", "index.html", "app.css", "app.js", "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("planer2027-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Zuerst aus dem Netz (damit Updates sofort ankommen), offline aus dem Cache
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c =>
    fetch(req, {cache: "no-cache"})
      .then(res => { if (res.ok) c.put(req, res.clone()); return res; })
      .catch(() => c.match(req, {ignoreSearch: true}).then(hit => hit || c.match("index.html")))
  ));
});
