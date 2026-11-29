// Bump the cache version whenever a shipped asset changes.
const CACHE_NAME = 'daybook-static-v12';
const APP_FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './js/storage.js',
  './js/i18n.js',
  './js/formatting.js',
  './js/clipboard.js',
  './manifest.webmanifest',
  './locales/en.json',
  './locales/vi.json',
  './assets/daily-expenses-logo/app-icon-1024.png',
  './assets/daily-expenses-logo/icon-128.png',
  './assets/daily-expenses-logo/icon-16.png',
  './assets/daily-expenses-logo/icon-180.png',
  './assets/daily-expenses-logo/icon-32.png',
  './assets/daily-expenses-logo/icon-48.png',
  './assets/daily-expenses-logo/logo.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith('daybook-static-') && key !== CACHE_NAME,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (
    event.request.method !== 'GET' ||
    new URL(event.request.url).origin !== self.location.origin
  )
    return;
  event.respondWith(
    caches.match(event.request).then(
      (cached) =>
        cached ||
        fetch(event.request).then((response) => {
          if (response.ok)
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(event.request, response.clone()));
          return response;
        }),
    ),
  );
});
