// Projectile motion scene: a football kick seen from three points of view.
// One scene file serves all three levels; ctx.level selects what is shown.
import { BODIES } from '../../../core/physics/constants.js';
import { surfaceGravity } from '../../../core/physics/gravity.js';
import { flightTime, launchComponents, maxHeight, stateAt } from '../../../core/physics/projectile.js';
import { niceInterval, playbackPlan } from '../timing.js';
import { createKickView } from './kick-view.js';
import { buildReadout, playbackLabel } from './kick-readout.js';

function buildModel(values, level) {
  const body = BODIES[values.body ?? 'bumi'];
  if (!body) throw new RangeError(`Unknown body: ${values.body}`);
  const g = surfaceGravity(body.mass, body.radius);
  const h0 = values.h0 ?? 0;
  const { vx, vy } = launchComponents(values.speed, values.angle);
  const T = flightTime(vy, g, h0);
  return {
    v0: values.speed,
    angle: values.angle,
    g,
    h0,
    bodyName: body.name,
    vx,
    vy,
    T,
    H: maxHeight(vy, g, h0),
    R: vx * T,
    interval: niceInterval(T),
    stateAt: (t) => stateAt(values.speed, values.angle, g, h0, t),
    showVectors: level !== 'dasar',
  };
}

export function createScene(host, ctx = {}) {
  const level = ctx.level ?? 'dasar';
  const view = createKickView(host, level);

  let model = null;
  let plan = null;
  let p = 0; // playback seconds, 0..plan.duration

  function physicsTime() {
    return Math.min(model.T, p * plan.factor);
  }

  function render() {
    view.renderAt(physicsTime());
    view.setPlaybackNote(playbackLabel(plan));
  }

  function readout() {
    return buildReadout(level, model, plan, {
      t: physicsTime(),
      p,
      duration: plan.duration,
      done: p >= plan.duration,
    });
  }

  function goTo(playbackSeconds) {
    p = Math.min(plan.duration, Math.max(0, playbackSeconds));
    render();
    return readout();
  }

  return {
    update(values) {
      model = buildModel(values, level);
      plan = playbackPlan(model.T);
      view.fit(model);
      return goTo(0);
    },
    tick(dt) {
      if (p >= plan.duration) return readout();
      return goTo(p + dt);
    },
    seek(fraction) {
      return goTo(fraction * plan.duration);
    },
    reset() {
      if (model) goTo(0);
    },
    destroy() {
      view.destroy();
    },
  };
}
