// GSAP timeline for the kick scene. The timeline is PAUSED and stepped by the shared simulation clock
// (one time source): the scene calls setTime(time() + dt). GSAP provides the timeline container, labels,
// exact seeking in both directions and the decorative "kick" pulse. The position of the ball is never
// tweened: the scene derives it from describe().p with the physics formulas (linear time).
//
// Two modes:
//   free  - one flight of `duration` playback seconds
//   story - four phases: kick (caption only), then vertical, horizontal and combined, each a hold with a
//           caption followed by the flight

const HOLD = 1.4; // seconds a story caption is shown before its flight starts
const END_HOLD = 1.0; // seconds the final picture stays after the last flight
const PULSE_SECONDS = 0.7;

// `flight: false` phases only show their caption (and the kick pulse) with the ball at the kick point.
export const STORY_PHASES = [
  {
    id: 'tendangan',
    emphasis: null,
    flight: false,
    caption: ['1. Tendangan', 'bola ditendang dengan kecepatan dan sudut tertentu'],
  },
  {
    id: 'vertikal',
    emphasis: 'vertical',
    caption: ['2. Gerak vertikal saja', 'naik makin pelan, lalu turun makin cepat'],
  },
  {
    id: 'horizontal',
    emphasis: 'horizontal',
    caption: ['3. Gerak horizontal saja', 'kecepatan tetap, jarak antar tanda sama'],
  },
  {
    id: 'gabungan',
    emphasis: null,
    caption: ['4. Digabung: lintasan menjadi parabola', 'ke samping tetap, ke atas-bawah berubah'],
  },
];

/**
 * gsap: the GSAP core object. pulse: an SVG circle used for the kick pulse (decorative).
 * reduceMotion: skip the pulse animation.
 */
export function createKickTimeline({ gsap, pulse, reduceMotion }) {
  let tl = null;
  let mode = 'free';
  let duration = 1;
  let length = 1;

  function addPulse(at) {
    if (reduceMotion || !pulse) return;
    tl.fromTo(
      pulse,
      { attr: { r: 4 }, opacity: 0.85 },
      { attr: { r: 24 }, opacity: 0, duration: PULSE_SECONDS, ease: 'power1.out', immediateRender: false },
      at,
    );
  }

  function kill() {
    if (tl) tl.kill();
    tl = null;
    if (pulse) gsap.set(pulse, { opacity: 0 });
  }

  /** Rebuilds the timeline for a flight of `flightSeconds` playback seconds. */
  function configure(flightSeconds, nextMode) {
    kill();
    mode = nextMode;
    duration = flightSeconds;
    tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    if (mode === 'story') {
      let cursor = 0;
      for (const phase of STORY_PHASES) {
        const segment = phase.flight === false ? HOLD : HOLD + duration;
        tl.addLabel(phase.id, cursor);
        tl.to({}, { duration: segment }, cursor);
        addPulse(cursor);
        cursor += segment;
      }
      tl.to({}, { duration: END_HOLD }, cursor);
    } else {
      tl.addLabel('terbang', 0);
      tl.to({}, { duration }, 0);
      addPulse(0);
    }
    length = tl.duration();
    tl.time(0);
  }

  return {
    configure,
    get mode() {
      return mode;
    },
    /** Total length of the current timeline in playback seconds. */
    get length() {
      return length;
    },
    time() {
      return tl.time();
    },
    /** Seeks to a time in playback seconds, clamped to the timeline. */
    setTime(seconds) {
      const target = Number.isFinite(seconds) ? Math.min(length, Math.max(0, seconds)) : 0;
      tl.time(target, false);
    },
    /**
     * What the scene should show right now:
     * { p, phase, emphasis, caption, progress, done } where p is the flight time in playback seconds.
     */
    describe() {
      const time = tl.time();
      const done = time >= length - 1e-9;
      if (mode === 'story') {
        const active = STORY_PHASES.filter((phase) => tl.labels[phase.id] <= time + 1e-9).at(-1) ?? STORY_PHASES[0];
        const local = time - tl.labels[active.id] - HOLD;
        return {
          p: active.flight === false ? 0 : Math.min(duration, Math.max(0, local)),
          phase: active.id,
          emphasis: active.emphasis,
          caption: active.caption,
          progress: length > 0 ? time / length : 0,
          done,
        };
      }
      return {
        p: Math.min(duration, Math.max(0, time)),
        phase: null,
        emphasis: null,
        caption: [],
        progress: length > 0 ? time / length : 0,
        done,
      };
    },
    destroy() {
      kill();
    },
  };
}
