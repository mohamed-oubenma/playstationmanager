/**
 * LYAZIDI GAMES - Service Worker for Offline-First PWA
 */
'use strict';

const CACHE_VERSION = 'ps-workshop-v1';
const SHELL_CACHE = CACHE_VERSION + '-shell';
const ARTWORK_CACHE = 'ps-workshop-artwork-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './styles.css',
  './data/games.js',
  './data/recommendations.js',
  './data/game-artwork.js',
  './js/storage.js',
  './js/orders.js',
  './js/app.js',
  './assets/brand/favicon-32.png',
  './assets/brand/favicon-48.png',
  './assets/brand/apple-touch-icon.png',
  './assets/brand/icon-192.png',
  './assets/brand/icon-512.png',
  './assets/brand/icon-maskable-192.png',
  './assets/brand/icon-maskable-512.png',
  './assets/games/placeholder.svg'
];

function resolveAssetUrl(relativePath) {
  return new URL(relativePath, self.registration.scope).href;
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      return Promise.all(
        CORE_ASSETS.map(function (asset) {
          return cache.add(new Request(resolveAssetUrl(asset), { cache: 'reload' }));
        })
      );
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys.map(function (key) {
            if (key !== SHELL_CACHE && key !== ARTWORK_CACHE) {
              return caches.delete(key);
            }
            return null;
          })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

async function cacheArtworkUrls(urls) {
  if (!Array.isArray(urls) || urls.length === 0) {
    return { cached: 0, total: 0 };
  }
  const cache = await caches.open(ARTWORK_CACHE);
  const missing = [];
  for (let i = 0; i < urls.length; i += 1) {
    const absUrl = resolveAssetUrl(urls[i]);
    const hit = await cache.match(absUrl);
    if (!hit) missing.push(absUrl);
  }

  const batchSize = 8;
  for (let i = 0; i < missing.length; i += batchSize) {
    const batch = missing.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async function (absUrl) {
        try {
          const resp = await fetch(absUrl);
          if (resp && resp.ok) {
            await cache.put(absUrl, resp);
          }
        } catch (err) {
          // Ignore individual fetch errors so offline/partial warmup never aborts.
        }
      })
    );
  }

  const keys = await cache.keys();
  return { cached: keys.length, total: urls.length };
}

async function getCacheStats() {
  const shellCache = await caches.open(SHELL_CACHE);
  const artworkCache = await caches.open(ARTWORK_CACHE);
  const shellKeys = await shellCache.keys();
  const artworkKeys = await artworkCache.keys();
  return {
    version: CACHE_VERSION,
    shellCount: shellKeys.length,
    artworkCount: artworkKeys.length
  };
}

async function refreshShellCache() {
  const cache = await caches.open(SHELL_CACHE);
  await Promise.all(
    CORE_ASSETS.map(async function (asset) {
      const absUrl = resolveAssetUrl(asset);
      const resp = await fetch(new Request(absUrl, { cache: 'reload' }));
      if (resp && resp.ok) {
        await cache.put(absUrl, resp);
      }
    })
  );
}

self.addEventListener('message', function (event) {
  const data = event.data || {};
  const reply = function (payload) {
    if (event.source && typeof event.source.postMessage === 'function') {
      event.source.postMessage(payload);
    }
  };

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'CACHE_ARTWORK') {
    event.waitUntil(
      cacheArtworkUrls(data.urls).then(function (result) {
        reply({ type: 'ARTWORK_CACHED', cached: result.cached, total: result.total });
      })
    );
    return;
  }

  if (data.type === 'GET_CACHE_STATUS') {
    event.waitUntil(
      getCacheStats().then(function (stats) {
        reply(Object.assign({ type: 'CACHE_STATUS' }, stats));
      })
    );
    return;
  }

  if (data.type === 'REFRESH_CACHE') {
    event.waitUntil(
      refreshShellCache()
        .then(function () {
          return cacheArtworkUrls(data.urls || []);
        })
        .then(function () {
          return getCacheStats();
        })
        .then(function (stats) {
          reply(Object.assign({ type: 'CACHE_REFRESHED' }, stats));
        })
        .catch(function (err) {
          reply({ type: 'CACHE_ERROR', message: err && err.message ? err.message : 'Refresh failed' });
        })
    );
  }
});

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const scopeUrl = new URL('./', self.registration.scope);
  if (!url.pathname.startsWith(scopeUrl.pathname)) return;

  // App navigation: serve cached index.html cleanly (including ?view= shortcuts) and fall back to network.
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async function (cache) {
        const indexUrl = resolveAssetUrl('./index.html');
        const cached = (await cache.match(request)) || (await cache.match(indexUrl));
        if (cached) return cached;
        try {
          const networkResp = await fetch(request);
          if (networkResp && networkResp.ok) {
            cache.put(indexUrl, networkResp.clone());
          }
          return networkResp;
        } catch (err) {
          return cache.match(indexUrl);
        }
      })
    );
    return;
  }

  const isArtwork = url.pathname.indexOf('/assets/games/') !== -1 && !url.pathname.endsWith('/placeholder.svg');

  event.respondWith(
    caches.match(request).then(async function (cached) {
      if (cached) return cached;

      const networkResp = await fetch(request);
      if (networkResp && networkResp.ok) {
        const targetCache = isArtwork ? ARTWORK_CACHE : SHELL_CACHE;
        const cache = await caches.open(targetCache);
        cache.put(request, networkResp.clone());
      }
      return networkResp;
    })
  );
});
