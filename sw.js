// Service worker: pre-caches the whole site on install and serves it cache-first, so the app works offline.
// Paths are relative to this file so the site can be hosted under a sub-path.
//
// MAINTENANCE: every file the site loads must be listed in PRECACHE, and CACHE_VERSION must be
// bumped whenever any listed file changes. Otherwise returning visitors keep the old copy.
const CACHE_VERSION = 'physic-v2';

const PRECACHE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'core/boot.js',
  'core/format.js',
  'core/levels.js',
  'core/manifest.js',
  'core/register-sw.js',
  'core/registry.js',
  'core/sim-clock.js',
  'core/sim-controller.js',
  'core/support.js',
  'core/components/normalize-value.js',
  'core/components/phys-formula.js',
  'core/components/phys-level-switch.js',
  'core/components/phys-sim-page.js',
  'core/components/phys-slider.js',
  'core/components/phys-stage.js',
  'core/physics/constants.js',
  'core/physics/gravity.js',
  'core/physics/projectile.js',
  'core/styles/base.css',
  'core/styles/tokens.css',
  'vendor/gsap/NOTICE.md',
  'vendor/gsap/gsap.min.js',
  'modules/gravity/',
  'modules/gravity/index.html',
  'modules/gravity/manifest.js',
  'modules/gravity/scenes/force-pair.js',
  'modules/gravity/scenes/free-fall.js',
  'modules/gravity/scenes/orbit.js',
  'modules/projectile/',
  'modules/projectile/index.html',
  'modules/projectile/manifest.js',
  'modules/projectile/gsap-loader.js',
  'modules/projectile/timing.js',
  'modules/projectile/scenes/kick-readout.js',
  'modules/projectile/scenes/kick-timeline.js',
  'modules/projectile/scenes/kick-view.js',
  'modules/projectile/scenes/kick.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      // cache: 'reload' bypasses the browser HTTP cache so a version bump never re-stores stale copies.
      .then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key.startsWith('physic-') && key !== CACHE_VERSION).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => cached || fetch(request)),
  );
});
