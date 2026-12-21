// غزالي خزانه - service worker (offline shell). Bump VERSION when shell files change.
const VERSION = 'gk-shell-v126-history-v3';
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
  'website-assets/taj-mufradat-banner-v4.webp',
  'website-assets/ibn-al-baytar-banner-v2.webp',
  'data/book-shell.js',
  'data/afghan-embed.js',
  'css/base.css?v=25',
  'css/theme-palette.css?v=1',
  'css/brand-motion.css?v=2',
  'js/brand-motion.js?v=2',
  'css/mint-lens.css',
  'css/afghan-plants.css?v=4',
  'css/account-v2.css?v=3',
  'css/settings.css?v=3',
  'css/book-design.css?v=26',
  'css/taj-chem-sheet.css?v=2',
  'js/mint-lens-init.js',
  'js/core.js?v=58',
  'js/account-v2.js?v=7',
  'js/professional-account.js?v=2',
  'js/improvements-v2.js?v=15',
  'js/plantnet-id.js?v=3',
  'js/entry-names.js',
  'js/firebase-dashboard.js?v=27',
  'js/settings-modern.js?v=7',
  'js/hardware-back.js?v=2',
  'js/afghan-plants.js?v=6',
  'data/molecules.js?v=2',
  'js/book-design.js?v=38',
  'js/taj-chem-sheet.js?v=1',
  // Cache this independent section for direct home-screen navigation.
  'mufrad-aza/index.html',
  'mufrad-aza/styles.css?v=9',
  'mufrad-aza/theme-init.js?v=1',
  'mufrad-aza/gate.js?v=2',
  'mufrad-aza/data.js',
  'mufrad-aza/sabir-data.js',
  'mufrad-aza/app.js?v=30'
];

const local = path => new URL(path, self.registration.scope);
const APP_DOCUMENT = local('app.html').href;
const APP_NAVIGATION = new Set([local('app').pathname, local('app.html').pathname]);
if (self.location.hostname === 'app.ghazalikhazana.com') APP_NAVIGATION.add(local('./').pathname);
const SHELL_URLS = new Set(SHELL.map(path => local(path).href));
const BOOK_DOCUMENT = local('mufrad-aza/index.html').href;
const BOOK_NAVIGATION = new Set([
  local('mufrad-aza').pathname, local('mufrad-aza/').pathname, local('mufrad-aza/index.html').pathname
]);
const CRITICAL = new Set([
  'app.html','css/base.css?v=25','css/brand-motion.css?v=2','js/brand-motion.js?v=2',
  'js/core.js?v=58','data/images.js','data/book-shell.js','js/entry-names.js',
  'js/improvements-v2.js?v=15','js/firebase-dashboard.js?v=27','js/mint-lens-init.js',
  'ghazali-logo-256-v1.webp'
]);

// Cloudflare redirects .html to the clean URL. A followed response cannot be
// returned for a navigation whose redirect mode is manual (Chrome ERR_FAILED).
function offlineNavigation(response) {
  if (!response.redirected) return response;
  const headers = new Headers(response.headers);
  for (const name of ['Content-Encoding', 'Content-Length', 'Transfer-Encoding']) headers.delete(name);
  return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
}

async function prefetch(cache, path) {
  const url = local(path);
  const response = await fetch(url.href, {cache: 'reload', credentials: 'omit'});
  if (!response.ok || new URL(response.url || url.href).origin !== url.origin) throw Error(path);
  const type = response.headers.get('Content-Type') || '';
  if (/\.(?:m?js)(?:\?|$)/i.test(path) && !/(?:java|ecma)script/i.test(type)) throw Error(path);
  if (/\.css(?:\?|$)/i.test(path) && !/text\/css/i.test(type)) throw Error(path);
  if (path === 'app.html' && !/text\/html/i.test(response.headers.get('Content-Type') || '')) throw Error(path);
  await cache.put(url.href, path.endsWith('.html') ? offlineNavigation(response) : response);
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.all([...CRITICAL].map(path => prefetch(cache, path)));
    const optional = SHELL.filter(path => !CRITICAL.has(path) && !SCENE_PHOTOS.includes(path));
    await Promise.allSettled(optional.map(path => prefetch(cache, path)));
    await self.skipWaiting();
  })());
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

  if (request.mode === 'navigate' && ((APP_NAVIGATION.has(url.pathname) || (self.location.hostname==="app.ghazalikhazana.com" && /^\/(?:(?:ps|fa|ur|en)\/)?unani-history(?:\/[a-z0-9-]{1,64})?\/?$/i.test(url.pathname))) || BOOK_NAVIGATION.has(url.pathname))) {
    const cacheKey = (APP_NAVIGATION.has(url.pathname) || (self.location.hostname==="app.ghazalikhazana.com" && /^\/(?:(?:ps|fa|ur|en)\/)?unani-history(?:\/[a-z0-9-]{1,64})?\/?$/i.test(url.pathname))) ? APP_DOCUMENT : BOOK_DOCUMENT;
    event.respondWith((async () => {
      const cache = await caches.open(VERSION);
      const saved = await cache.match(cacheKey);
      if (saved) return offlineNavigation(saved);
      try {
        return await fetch(request, {cache: 'no-cache'});
      } catch {
        const previous = await caches.match(cacheKey);
        if (previous) return offlineNavigation(previous);
        return new Response('انټرنېټ بند دی. یو ځل اپ له انټرنېټ سره خلاص کړئ.', {
          status: 503,
          headers: {'Content-Type': 'text/plain; charset=utf-8'}
        });
      }
    })());
    return;
  }

  // A release's bundled files are cached as one version; do not revalidate
  // them on every launch. Install the next version before replacing this one.
  if (SCENE_URLS.has(url.href) || SHELL_URLS.has(url.href)) {
    const cachePromise = caches.open(VERSION);
    const cached = cachePromise.then(cache => cache.match(request));
    const network = cached.then(saved => saved ? null : fetch(request));
    event.waitUntil(network.then(async response => {
      if (response?.ok && !response.redirected) { const copy=response.clone(); await (await cachePromise).put(request,copy); }
    }).catch(() => {}));
    event.respondWith(cached.then(async saved => saved || await network).catch(async () =>
      await caches.match(request) || Response.error()
    ));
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
        cached ? (request.mode === 'navigate' ? offlineNavigation(cached) : cached) : Response.error()
      )
    )
  );
});

self.addEventListener('message',event=>{
 if(event.data?.type==='gk-app-release'&&event.ports?.length===1)event.ports[0].postMessage({release:VERSION});
});
