# Fluid Statics Module Implementation Plan

> Executed inline in one session. No automated tests (Yopi's decision, 2026-11-25): every task is verified manually in the browser against the reference table in `docs/release-checklist.md`.

**Goal:** Add the third module, "Fluida Statis" (float or sink, hydrostatic pressure and Pascal, origin of buoyancy), three levels, offline.

**Architecture:** Pure physics in `core/physics/fluid.js`; three static SVG scenes under `modules/fluid-statics/scenes/` sharing drawing helpers in `view.js`; manifest with `lesson`; one registry entry; precache and cache version bump.

**Spec:** `docs/specs/2026-11-26-fluid-statics-design.md`

## Global Constraints
- SI units with the unit shown next to every number; learner text in Indonesian, code and comments in English; no new dependency, no CDN; GSAP not used.
- Scenes follow the contract in `core/sim-controller.js` (`update`, `tick`, `reset`, `destroy`, readout with `done: true` for static scenes) and the manifest schema in `core/manifest.js`.
- Constants cite sources by name only (no URLs in code).

## Tasks
1. **Physics and constants** — `core/physics/constants.js` (add `STANDARD_GRAVITY`, `STANDARD_ATMOSPHERE`, `LIQUIDS`), `core/physics/fluid.js`: `hydrostaticPressure(rho, h, p0)`, `gaugePressure(rho, h)`, `pistonPressure(force, area)`, `weight(rho, volume)`, `buoyantForce(rhoFluid, submergedVolume)`, `floatState(rhoObject, rhoFluid)`, `submergedFraction(rhoObject, rhoFluid)`, `releaseAcceleration(rhoObject, rhoFluid)`. Invalid input throws `RangeError`. Verify values in the console.
2. **Scenes** — `view.js` (svgEl, arrow polygon, liquid colors), `float.js`, `pressure.js`, `cube-forces.js`, each exporting a pure `compute…` function plus `createScene(host, ctx)`.
3. **Manifest and page** — `modules/fluid-statics/manifest.js` (three levels, detailed `lesson`, `tryThis`), `index.html`.
4. **Wiring** — `core/registry.js` entry; `sw.js` PRECACHE plus `CACHE_VERSION = 'physic-v4'`; README, CLAUDE.md status, release checklist section 4c.
5. **Verify and review** — browser checks at 1280 px and 375 px, both color schemes, console errors, assistant retrieval finds the new material, URL and precache greps; independent review; local commit.
