// Keeps the hub page usable offline. The makers live on their own sites and are not cached here.
const CACHE = 'roamfolio-v1';
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'img/flights.jpg',
  'img/states.jpg',
  'img/food.jpg',
  'icons/icon-192.png',
  'icons/favicon-64.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Page: try the network first so updates show up, fall back to the saved copy.
    e.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./', copy)); return res; })
        .catch(() => caches.match('./'))
    );
    return;
  }
  // Images and icons: saved copy first.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
