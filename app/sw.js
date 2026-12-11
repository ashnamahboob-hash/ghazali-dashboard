// غزالي خزانه - service worker (offline shell). Bump VERSION when shell files change.
const VERSION = 'gk-shell-v108-photo-back';
const SCENE_PHOTOS = [
  'hero-scenes/paryan.webp', 'hero-scenes/bamyan.webp', 'hero-scenes/parun.webp',
  'hero-scenes/arghandab.webp', 'hero-scenes/wakhan.webp'
];
const SCENE_URLS = new Set(SCENE_PHOTOS.map(path => new URL(path, self.registration.scope).href));
const SHELL = [
  './',
  'index.html',
  'app.html',
  'accounts.js?v=11',
  'account-utils.mjs',
  'ghazali-gemini.js?v=10',
  'ghazali_all_100_plants_final.json',
  'manifest.webmanifest',
  'ghazali-logo.png',
  'ghazali-logo-128-v1.webp',
  'ghazali-logo-256-v1.webp',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  // Split app shell: styles, data chunks, and JavaScript modules.
  'data/images.js',
  ...SCENE_PHOTOS,
  'hero-scenes/credits.html',
  'data/book-shell.js',
  'data/afghan-embed.js',
  'css/base.css?v=20',
  'css/theme-palette.css?v=1',
  'css/brand-motion.css?v=2',
  'js/brand-motion.js?v=1',
  'css/mint-lens.css',
  'css/afghan-plants.css?v=4',
  'css/account-v2.css?v=3',
  'css/settings.css?v=3',
  'css/book-design.css?v=26',
  'js/mint-lens-init.js',
  'js/core.js?v=48',
  'js/account-v2.js?v=7',
  'js/professional-account.js?v=2',
  'js/improvements-v2.js?v=10',
  'js/plantnet-id.js?v=3',
  'js/entry-names.js',
  'js/firebase-dashboard.js?v=23',
  'js/settings-modern.js?v=7',
  'js/hardware-back.js?v=2',
  'js/afghan-plants.js?v=6',
  'data/molecules.js?v=2',
  'js/book-design.js?v=37',
  // Cache this independent section for direct home-screen navigation.
  'mufrad-aza/index.html',
  'mufrad-aza/styles.css?v=9',
  'mufrad-aza/theme-init.js?v=1',
  'mufrad-aza/gate.js?v=2',
  'mufrad-aza/data.js',
  'mufrad-aza/sabir-data.js',
  'mufrad-aza/app.js?v=30'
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
  if (self.location.hostname === 'ashnamahboob-hash.github.io' && request.mode === 'navigate') {
    const old = new URL(request.url);
    if (old.origin === self.location.origin && ['/ghazali-dashboard/app/', '/ghazali-dashboard/app/index.html', '/ghazali-dashboard/app/app.html'].includes(old.pathname)) {
      const target = new URL(old.pathname.endsWith('/app.html') ? 'https://app.ghazalikhazana.com/app' : 'https://ghazalikhazana.com/');
      target.search = old.search; target.hash = old.hash;
      event.respondWith(Response.redirect(target.href, 302)); return;
    }
  }

  const url = new URL(request.url);
  // Leave authenticated API and external requests to the network.
  if (url.origin !== self.location.origin || url.pathname.startsWith('/v1/')) return;

  // Fixed local landscape files are cache-first, so a slideshow tick never revalidates them.
  if (SCENE_URLS.has(url.href)) {
    event.respondWith((async () => {
      try {
        const cache = await caches.open(VERSION);
        const saved = await cache.match(request);
        if (saved) return saved;
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone()).catch(() => {});
        return response;
      } catch {
        return fetch(request);
      }
    })());
    return;
  }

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
        cached || (request.mode === 'navigate' ? caches.match('app.html') : undefined)
      )
    )
  );
});
