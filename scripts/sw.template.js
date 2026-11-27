// Service worker (template): pre-caches the whole exported site on install and serves it cache-first, so the app works offline.
// scripts/generate-sw.mjs fills in CACHE_VERSION and PRECACHE after `next build`, from the files that are really in out/.
// Nothing here needs maintenance: a new module or file is picked up by the next build, and the version changes with the content.
const CACHE_VERSION = '__CACHE_VERSION__';

// The WebLLM library (about 6.5 MiB) is NOT precached: it is cached the first time the learner turns the
// assistant on. Its cache name must not start with "physic-" (activate deletes old "physic-*" caches), and it
// must match LIB_CACHE_PREFIX and WEBLLM_VERSION in src/core/assistant/config.ts.
const LIB_CACHE_PREFIX = 'assistant-web-llm-';
const LIB_CACHE = `${LIB_CACHE_PREFIX}0.2.89`;
const LIB_PATH = '/vendor/web-llm/';

const PRECACHE = __PRECACHE__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      // cache: 'reload' bypasses the browser HTTP cache so a new version never re-stores stale copies.
      .then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' }))))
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
              (key) =>
                (key.startsWith('physic-') && key !== CACHE_VERSION) ||
                (key.startsWith(LIB_CACHE_PREFIX) && key !== LIB_CACHE),
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    // ignoreSearch: Next.js adds ?_rsc=... to its page data requests; the cached copy of the same path serves them.
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      const network = fetch(request);
      if (!url.pathname.includes(LIB_PATH)) return network;
      // First use of the assistant library: keep it so the assistant also loads offline later.
      return network.then((response) => {
        if (response.ok) {
          const copy = response.clone();
          // waitUntil keeps the worker alive until the 6.5 MiB write finishes; a failed write must not throw.
          event.waitUntil(
            caches
              .open(LIB_CACHE)
              .then((cache) => cache.put(request, copy))
              .catch(() => {}),
          );
        }
        return response;
      });
    }),
  );
});
