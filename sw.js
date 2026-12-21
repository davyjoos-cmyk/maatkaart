// Maatkaart service worker: app werkt offline. Verhoog VERSIE bij een update.
const VERSIE = 'maatkaart-v2';
const APP = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './fonts/archivo-latin-500-normal.woff2', './fonts/archivo-latin-700-normal.woff2', './fonts/archivo-latin-800-normal.woff2', './fonts/source-sans-3-latin-400-normal.woff2', './fonts/source-sans-3-latin-600-normal.woff2', './fonts/source-sans-3-latin-700-normal.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSIE).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSIE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // App zelf: eerst netwerk (updates), anders cache
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSIE).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  // Lettertypes van Google: cache eerst
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => { const c = n.clone(); caches.open(VERSIE).then(x => x.put(req, c)); return n; })));
  }
});
