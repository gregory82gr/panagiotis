// Service worker: η εφαρμογή λειτουργεί και χωρίς internet.
// Σελίδα: πρώτα από το δίκτυο (για να έρχονται αμέσως οι ενημερώσεις), αλλιώς από την προσωρινή μνήμη.
// Υπόλοιπα αρχεία: από την προσωρινή μνήμη, με ανανέωση στο παρασκήνιο.
const CACHE = 'grammata-v3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'lib/pptxgen.bundle.js', 'lib/qrcode.min.js', 'fonts/comic-relief-greek-400.woff2', 'fonts/comic-relief-greek-700.woff2', 'fonts/comic-relief-latin-400.woff2', 'fonts/comic-relief-latin-700.woff2', 'panagiotis.jpg?v=2', 'favicon.ico', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./', copy)); return res; })
      .catch(() => caches.match('./').then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
