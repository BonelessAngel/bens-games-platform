// Service Worker von Schach – gilt nur für den Ordner des Spiels (/games/schach/).
// CACHE und FILES setzt scripts/build.mjs beim Bauen ein. Fremde Caches werden nie angefasst.

const CACHE = 'schach-v1.0.0-80217e94a5';
const FILES = ["./","app.js","coach.js","engine.js","icon.svg","index.html","manifest.webmanifest","net.js","puzzles.js"];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))),
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('schach-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/')) return;
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;

  // Seite und Skripte immer aus demselben Cache-Stand, damit nie alte und neue Dateien gemischt werden.
  // Eine neue Version wird beim nächsten Start aktiv.
  if (request.mode === 'navigate') {
    const index = new URL('index.html', self.registration.scope).href;
    event.respondWith(caches.match(index, { cacheName: CACHE }).then((hit) => hit || fetch(request)));
    return;
  }
  event.respondWith(caches.match(request, { ignoreSearch: true, cacheName: CACHE }).then((hit) => hit || fetch(request)));
});
