// Projectile motion scene: a football kick seen from three points of view.
// One scene file serves all three levels; ctx.level selects what is shown.
// Time: the shared simulation clock steps a paused GSAP timeline (see kick-timeline.js); the ball is
// always drawn from the physics formulas at the physics time that matches the timeline position.
import { BODIES } from '../../../core/physics/constants.js';
import { surfaceGravity } from '../../../core/physics/gravity.js';
import {
  flightTime,
  impact,
  launchComponents,
  maxHeight,
  optimalAngle,
  rangeOf,
  stateAt,
} from '../../../core/physics/projectile.js';
import { niceInterval, playbackPlan } from '../timing.js';
import { loadGsap } from '../gsap-loader.js';
import { createKickView } from './kick-view.js';
import { createKickTimeline } from './kick-timeline.js';
import { buildReadout, playbackViewNote } from './kick-readout.js';

const GHOST_SAMPLES = 100;

function buildModel(values, level) {
  const body = BODIES[values.body ?? 'bumi'];
  if (!body) throw new RangeError(`Unknown body: ${values.body}`);
  const g = surfaceGravity(body.mass, body.radius);
  const h0 = values.h0 ?? 0;
  const { vx, vy } = launchComponents(values.speed, values.angle);
  const T = flightTime(vy, g, h0);
  const model = {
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
    vMax: Math.sqrt(values.speed * values.speed + 2 * g * h0), // the largest speed in the flight (at landing)
    interval: niceInterval(T),
    stateAt: (t) => stateAt(values.speed, values.angle, g, h0, t),
    showVectors: level !== 'dasar',
  };
  if (level === 'lanjut') {
    // Landing values and the longest-range angle, drawn as a faint ghost path (no marks) for comparison.
    model.landing = impact(values.speed, values.angle, g, h0);
    model.thetaOpt = optimalAngle(values.speed, g, h0);
    model.Ropt = rangeOf(values.speed, model.thetaOpt, g, h0);
    const optVy = launchComponents(values.speed, model.thetaOpt).vy;
    const optT = flightTime(optVy, g, h0);
    model.ghostPath = [];
    for (let i = 0; i <= GHOST_SAMPLES; i += 1) {
      const s = stateAt(values.speed, model.thetaOpt, g, h0, (i / GHOST_SAMPLES) * optT);
      model.ghostPath.push([s.x, s.y]);
    }
  }
  return model;
}

export async function createScene(host, ctx = {}) {
  const level = ctx.level ?? 'dasar';
  const gsap = await loadGsap();
  const view = createKickView(host, level);
  const timeline = createKickTimeline({
    gsap,
    pulse: view.pulseElement,
    reduceMotion: Boolean(ctx.reduceMotion),
  });

  let model = null;
  let plan = null;

  /** Draws the current timeline position and returns the matching readout. */
  function sync() {
    const info = timeline.describe();
    const t = Math.min(model.T, info.p * plan.factor);
    view.renderAt(t);
    view.setPlaybackNote(playbackViewNote(plan));
    view.setEmphasis(info.emphasis);
    view.setCaption(info.caption);

    let status = '';
    if (info.phase) status = info.done ? 'Cerita selesai. Tekan Mulai untuk menendang lagi.' : info.caption.join(': ');
    else if (info.done) status = 'Bola mendarat.';
    else if (timeline.time() === 0) status = 'Tekan Mulai untuk menendang bola.';

    return buildReadout(level, model, plan, {
      t,
      now: model.stateAt(t),
      status,
      progress: info.progress,
      done: info.done,
    });
  }

  function rebuild(mode) {
    timeline.configure(plan.duration, mode);
    timeline.setTime(0);
  }

  return {
    update(values) {
      model = buildModel(values, level);
      plan = playbackPlan(model.T);
      view.fit(model);
      rebuild('free');
      return sync();
    },
    tick(dt) {
      if (timeline.time() < timeline.length) timeline.setTime(timeline.time() + dt);
      return sync();
    },
    seek(fraction) {
      timeline.setTime(fraction * timeline.length);
      return sync();
    },
    startStory() {
      rebuild('story');
      const readout = sync();
      // With prefers-reduced-motion the story is prepared but waits for the learner.
      if (ctx.reduceMotion) {
        readout.autoplay = false;
        readout.note = `Cerita siap: tekan Mulai untuk memutar, atau geser waktu. ${readout.note}`;
      }
      return readout;
    },
    reset() {
      if (!model) return;
      rebuild('free');
      sync();
    },
    destroy() {
      timeline.destroy();
      view.destroy();
    },
  };
}
