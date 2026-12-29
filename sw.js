const CACHE_NAME = "test-ninja-v8";
const ASSETS = ["./", "./index.html", "./styles.css", "./app.js", "./manifest.webmanifest", "./test-ninja-logo.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE_NAME).then(c => Promise.allSettled(ASSETS.map(u => c.add(u))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(c => c || fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE_NAME).then(cache => cache.put(e.request, cp)); return r; }).catch(() => caches.match("./index.html"))));
});