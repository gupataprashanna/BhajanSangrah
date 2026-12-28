// Offline reading for the published site. build_static.py copies this file into docs/.
// The newest copy is always fetched first; the saved copy is used only without internet.
const CACHE = "bhajansangrah-v32";
const FILES = ["./", "bhajans.json", "bani.json", "granth.json", "static/css/style.css", "static/js/app.js", "static/js/season.js", "static/js/lang.js", "static/js/festivals.js", "static/js/roman.js", "static/js/listen.js", "static/js/worship.js", "static/js/account.js",
  "static/js/firebase-config.js", "static/manifest.json",
  "static/img/logo.jpg", "static/img/krishna.jpg", "static/img/krishna-small.jpg", "static/img/shiva.jpg", "static/img/ram.jpg", "static/img/hanuman.jpg", "static/img/ganesh.jpg", "static/img/durga.jpg", "static/img/vishnu.jpg", "static/img/logo-small.jpg", "static/img/shyama-1.jpg", "static/img/shyama-2.jpg",
  "static/img/shyama-3.jpg", "static/img/shyama-4.jpg", "static/img/icon-192.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith("bhajansangrah-") && key !== CACHE)
      .map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  // Never store sign-in or account traffic: only this site's own files and its fonts.
  const {origin, pathname} = new URL(event.request.url);
  const isFont = /^https:\/\/fonts\.(googleapis|gstatic)\.com$/.test(origin);
  if (!isFont && (origin !== location.origin || pathname.startsWith("/__/") || pathname.endsWith(".mp3"))) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(event.request);
      if (response.ok) event.waitUntil(cache.put(event.request, response.clone()));
      return response;
    } catch (error) {
      const saved = await cache.match(event.request, {ignoreSearch: event.request.mode === "navigate"});
      if (saved) return saved;
      throw error;
    }
  })());
});
