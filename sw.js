const CACHE_NAME = 'ovms-app-v64';

// Apenas recursos locais no cache de instalação — CDNs externos não bloqueiam o SW se falharem
const localUrlsToCache = [
  './',
  './index.html',
  './documentacao.html',
  './style.css?v=64',
  './utils.js?v=64',
  './domUtils.js?v=64',
  './modules/storage.js?v=64',
  './modules/gps.js?v=64',
  './formHandler.js?v=64',
  './galleryManager.js?v=64',
  './reportGenerator.js?v=64',
  './script.js?v=64',
  './manifest.json',
  './sabesp-logo.png',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(localUrlsToCache)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) return caches.delete(cacheName);
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, clone);
          });
        }
        return response;
      })
      .catch(() => {
        return caches.match(event.request);
      })
  );
});
