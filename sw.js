// Service worker: pre-caches the whole site on install and serves it cache-first, so the app works offline.
// Paths are relative to this file so the site can be hosted under a sub-path.
//
// MAINTENANCE: every file the site loads must be listed in PRECACHE, and CACHE_VERSION must be
// bumped whenever any listed file changes. Otherwise returning visitors keep the old copy.
const CACHE_VERSION = 'physic-v12';

// The WebLLM library (about 6.5 MiB) is NOT precached: it is cached the first time the learner turns the
// assistant on. Its cache name must not start with "physic-" (activate deletes old "physic-*" caches), and it
// must match LIB_CACHE_PREFIX and WEBLLM_VERSION in core/assistant/config.js.
const LIB_CACHE_PREFIX = 'assistant-web-llm-';
const LIB_CACHE = `${LIB_CACHE_PREFIX}0.2.89`;
const LIB_PATH = '/vendor/web-llm/';

const PRECACHE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'core/boot.js',
  'core/color.js',
  'core/assistant/config.js',
  'core/assistant/engine.js',
  'core/assistant/engine.worker.js',
  'core/assistant/knowledge.js',
  'core/assistant/phys-assistant.js',
  'core/assistant/prompt.js',
  'core/assistant/support.js',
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
  'core/physics/electric.js',
  'core/physics/energy.js',
  'core/physics/flow.js',
  'core/physics/fluid.js',
  'core/physics/gravity.js',
  'core/physics/magnetism.js',
  'core/physics/newton.js',
  'core/physics/projectile.js',
  'core/physics/quantum.js',
  'core/physics/sound.js',
  'core/physics/waves.js',
  'core/svg.js',
  'core/styles/base.css',
  'core/styles/tokens.css',
  'vendor/gsap/NOTICE.md',
  'vendor/gsap/gsap.min.js',
  'vendor/web-llm/LICENSE',
  'vendor/web-llm/NOTICE.md',
  'modules/electrostatics/',
  'modules/electrostatics/index.html',
  'modules/electrostatics/manifest.js',
  'modules/electrostatics/scenes/beam.js',
  'modules/electrostatics/scenes/coulomb.js',
  'modules/electrostatics/scenes/field.js',
  'modules/electrostatics/scenes/view.js',
  'modules/energy/',
  'modules/energy/index.html',
  'modules/energy/manifest.js',
  'modules/energy/scenes/slide.js',
  'modules/energy/scenes/spring.js',
  'modules/energy/scenes/view.js',
  'modules/energy/scenes/work.js',
  'modules/fluid-dynamics/',
  'modules/fluid-dynamics/index.html',
  'modules/fluid-dynamics/manifest.js',
  'modules/fluid-dynamics/scenes/bernoulli.js',
  'modules/fluid-dynamics/scenes/continuity.js',
  'modules/fluid-dynamics/scenes/jet.js',
  'modules/fluid-dynamics/scenes/pipe.js',
  'modules/fluid-dynamics/scenes/view.js',
  'modules/fluid-statics/',
  'modules/fluid-statics/index.html',
  'modules/fluid-statics/manifest.js',
  'modules/fluid-statics/scenes/cube-forces.js',
  'modules/fluid-statics/scenes/float.js',
  'modules/fluid-statics/scenes/pressure.js',
  'modules/fluid-statics/scenes/view.js',
  'modules/gravity/',
  'modules/gravity/index.html',
  'modules/gravity/manifest.js',
  'modules/gravity/scenes/force-pair.js',
  'modules/gravity/scenes/free-fall.js',
  'modules/gravity/scenes/orbit.js',
  'modules/waves/',
  'modules/waves/index.html',
  'modules/waves/manifest.js',
  'modules/waves/scenes/double-slit.js',
  'modules/waves/scenes/superposition.js',
  'modules/waves/scenes/travelling.js',
  'modules/waves/scenes/view.js',
  'modules/magnetism/',
  'modules/magnetism/index.html',
  'modules/magnetism/manifest.js',
  'modules/magnetism/scenes/generator.js',
  'modules/magnetism/scenes/lorentz.js',
  'modules/magnetism/scenes/rod.js',
  'modules/magnetism/scenes/view.js',
  'modules/newton/',
  'modules/newton/index.html',
  'modules/newton/manifest.js',
  'modules/newton/scenes/atwood.js',
  'modules/newton/scenes/friction.js',
  'modules/newton/scenes/push.js',
  'modules/newton/scenes/view.js',
  'modules/quantum/',
  'modules/quantum/index.html',
  'modules/quantum/manifest.js',
  'modules/quantum/scenes/hydrogen.js',
  'modules/quantum/scenes/matter-wave.js',
  'modules/quantum/scenes/photoelectric.js',
  'modules/quantum/scenes/view.js',
  'modules/sound/',
  'modules/sound/index.html',
  'modules/sound/manifest.js',
  'modules/sound/scenes/longitudinal.js',
  'modules/sound/scenes/pipe.js',
  'modules/sound/scenes/string.js',
  'modules/sound/scenes/view.js',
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
