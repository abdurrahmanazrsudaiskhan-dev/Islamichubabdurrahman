const CACHE_NAME = 'islamic-world-ai-shell-v8';
const RUNTIME_CACHE = 'islamic-world-ai-runtime-v8';
const API_CACHE = 'islamic-world-ai-api-v8';

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/fonts/mehr-nastaliq-web.woff',
  '/fonts/mehr-nastaliq-web.ttf',
  '/fonts/MEHR-NASTALIQ-LICENSE.txt',
  '/fonts/iran-nastaliq-web.woff2',
  '/fonts/IRANNASTALIQ-LICENSE.txt',
  '/fonts/ae-al-battar.ttf',
  '/fonts/ALBATTAR-GPL-LICENSE.txt',
  '/fonts/OFL-LICENSES.txt',
  '/fonts/nafees-nastaleeq.ttf',
  '/fonts/noto-nastaliq-urdu-arabic-400-700.woff2',
  '/fonts/gulzar-arabic-400.woff2',
  '/fonts/vazirmatn-arabic-400-700.woff2',
  '/fonts/ibm-plex-sans-arabic-400.woff2',
  '/fonts/ibm-plex-sans-arabic-700.woff2',
  '/fonts/lateef-arabic-400.woff2',
  '/fonts/lateef-arabic-700.woff2',
  '/fonts/harmattan-arabic-400.woff2',
  '/fonts/harmattan-arabic-700.woff2',
  '/fonts/amiri-arabic-400.woff2',
  '/fonts/amiri-arabic-700.woff2',
  '/fonts/scheherazade-new-arabic-400.woff2',
  '/fonts/scheherazade-new-arabic-700.woff2',
  '/fonts/noto-naskh-arabic-arabic-400-700.woff2',
  '/fonts/plus-jakarta-sans-latin-400-700.woff2',
  '/fonts/inter-latin-400-700.woff2',
  '/src/assets/images/app_icon_emblem_1797826468359.jpg',
  '/src/assets/images/makkah_colonnade_dawn_1797940570014.jpg',
  '/src/assets/images/madinah_arches_dusk_1797940569403.jpg',
  '/src/assets/images/makkah_kaaba_courtyard_1797940568096.jpg',
  '/src/assets/images/madinah_umbrellas_morning_1797940571535.jpg',
  '/src/assets/images/makkah_kaaba_night_1797827578765.jpg',
  '/src/assets/images/madinah_nabawi_dome_1797827579798.jpg',
  '/src/assets/images/makkah_haram_sunrise_1797827579515.jpg',
  '/src/assets/images/madinah_nabawi_umbrellas_1797827580128.jpg',
  '/src/assets/images/quran_hero_art_1797826469002.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Cache individually so one missing path never breaks SW installation
      await Promise.allSettled(
        CORE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined),
        ),
      );
      await self.skipWaiting();
    }),
  );
});

self.addEventListener('activate', (event) => {
  const valid = new Set([CACHE_NAME, RUNTIME_CACHE, API_CACHE]);
  event.waitUntil(
    caches.keys().then(async (keys) => {
      // Purge all old caches (e.g. v1/v2/v3) to prevent stale module crashes
      await Promise.all(keys.filter((k) => !valid.has(k)).map((k) => caches.delete(k)));
      await self.clients.claim();
    }),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function isDevModuleRequest(url) {
  const p = url.pathname;
  return (
    p.startsWith('/api/') ||
    p.startsWith('/@') ||
    p.startsWith('/node_modules/') ||
    p.includes('hot-update') ||
    url.searchParams.has('t') ||
    url.searchParams.has('v') ||
    (p.startsWith('/src/') && /\.(ts|tsx|js|jsx|mjs|css)$/i.test(p))
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never cache server AI endpoints or live Vite dev modules (prevents export-mismatch white screens)
  if (url.origin === self.location.origin && isDevModuleRequest(url)) {
    return;
  }

  // SPA navigation requests: Network-first, fall back to cached /index.html offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put('/index.html', copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = (await caches.match('/index.html')) || (await caches.match('/'));
          return (
            cached ||
            new Response('Offline — please reconnect once to load Islamic World AI.', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            })
          );
        }),
    );
    return;
  }

  // Public Quran & Prayer APIs: Network-first with offline cache fallback
  if (url.hostname === 'api.alquran.cloud' || url.hostname === 'api.aladhan.com') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(API_CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request)),
    );
    return;
  }

  // Google Fonts: Cache-first for fast offline typography
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            if (res && (res.ok || res.type === 'opaque')) {
              const copy = res.clone();
              caches.open(RUNTIME_CACHE).then((c) => c.put(request, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }

  // Same-origin built assets & images: Network-first for scripts/styles, stale-while-revalidate for images/icons
  if (url.origin === self.location.origin) {
    const isMediaOrIcon = /\.(png|jpg|jpeg|svg|webp|ico|woff2?|webmanifest)$/i.test(url.pathname);
    if (isMediaOrIcon) {
      event.respondWith(
        caches.match(request).then((cached) => {
          const networkFetch = fetch(request)
            .then((res) => {
              if (res && res.ok) {
                const copy = res.clone();
                caches.open(RUNTIME_CACHE).then((c) => c.put(request, copy));
              }
              return res;
            })
            .catch(() => cached);
          return cached || networkFetch;
        }),
      );
      return;
    }

    // Production JS/CSS bundles: Network-first with offline fallback
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(RUNTIME_CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request)),
    );
  }
});
