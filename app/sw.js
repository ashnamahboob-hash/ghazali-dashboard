// غزالي خزانه - service worker (offline shell). Bump VERSION when shell files change.
const VERSION = 'gk-shell-v55';
const SHELL = [
  './',
  'index.html',
  'app.html',
  'accounts.js',
  'account-utils.mjs',
  'ghazali-gemini.js?v=7',
  'ghazali_all_100_plants_final.json',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  // Split app shell: styles, data chunks, and JavaScript modules.
  'data/images.js',
  'data/book-shell.js',
  'data/afghan-embed.js',
  'css/base.css?v=3',
  'css/mint-lens.css',
  'css/afghan-plants.css?v=4',
  'css/account-v2.css',
  'css/settings.css',
  'css/book-design.css?v=21',
  'css/taj-chem-sheet.css?v=2',
  'js/mint-lens-init.js',
  'js/publication-policy.js?v=1',
  'js/core.js?v=31',
  'js/account-v2.js',
  'js/improvements-v2.js?v=3',
  'js/plantnet-id.js',
  'js/entry-names.js',
  'js/firebase-dashboard.js?v=18',
  'js/settings-modern.js',
  'js/hardware-back.js',
  'js/afghan-plants.js?v=5',
  'data/molecules.js?v=2',
  'js/book-design.js?v=28',
  'js/taj-chem-sheet.js?v=1',
  // Cache this independent section for direct home-screen navigation.
  'mufrad-aza/index.html',
  'mufrad-aza/styles.css',
  'mufrad-aza/data.js',
  'mufrad-aza/sabir-data.js',
  'mufrad-aza/app.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSION)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith('gk-shell-') && key !== VERSION)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Leave Firebase, Pl@ntNet, Google, and other external requests to the network.
  if (url.origin !== self.location.origin) return;

  // Network first: use fresh files when online, cached files when offline.
  event.respondWith(
    fetch(request, {cache: 'no-cache'}).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(VERSION).then(cache => cache.put(request, copy)).catch(() => {});
      }
      return response;
    }).catch(() =>
      caches.match(request).then(cached =>
        cached || (request.mode === 'navigate' ? caches.match('app.html').then(r=>r||Response.error()) : Response.error())
      )
    )
  );
});
