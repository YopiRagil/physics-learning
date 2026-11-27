// GSAP timeline for the kick scene. The timeline is PAUSED and stepped by the shared simulation clock
// (one time source): the scene calls setTime(time() + dt). GSAP provides the timeline container, labels,
// exact seeking in both directions and the decorative "kick" pulse. The position of the ball is never
// tweened: the scene derives it from describe().p with the physics formulas (linear time).
//
// Two modes:
//   free  - one flight of `duration` playback seconds
//   story - four phases: kick (caption only), then vertical, horizontal and combined, each a hold with a
//           caption followed by the flight

import type { Gsap, GsapTimeline } from '../gsap-loader';

const HOLD = 1.4; // seconds a story caption is shown before its flight starts
const END_HOLD = 1.0; // seconds the final picture stays after the last flight
const PULSE_SECONDS = 0.7;

/** One phase of the guided story. emphasis dims the other views in the stage; caption is a list of lines. */
export interface StoryPhase {
  id: string;
  emphasis: 'vertical' | 'horizontal' | null;
  flight?: boolean;
  caption: string[];
}

/** What the scene should show at the current timeline position (see describe()). */
export interface TimelineInfo {
  p: number;
  phase: string | null;
  emphasis: 'vertical' | 'horizontal' | null;
  caption: string[];
  progress: number;
  done: boolean;
}

export type TimelineMode = 'free' | 'story';

// `flight: false` phases only show their caption (and the kick pulse) with the ball at the kick point.
export const STORY_PHASES: StoryPhase[] = [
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
export function createKickTimeline({ gsap, pulse, reduceMotion }: {
  gsap: Gsap;
  pulse: SVGCircleElement | null;
  reduceMotion: boolean;
}) {
  let tl: GsapTimeline | null = null;
  let mode: TimelineMode = 'free';
  let duration = 1;
  let length = 1;

  function addPulse(timeline: GsapTimeline, at: number): void {
    if (reduceMotion || !pulse) return;
    timeline.fromTo(
      pulse,
      { attr: { r: 4 }, opacity: 0.85 },
      { attr: { r: 24 }, opacity: 0, duration: PULSE_SECONDS, ease: 'power1.out', immediateRender: false },
      at,
    );
  }

  function kill(): void {
    if (tl) tl.kill();
    tl = null;
    if (pulse) gsap.set(pulse, { opacity: 0 });
  }

  /** Rebuilds the timeline for a flight of `flightSeconds` playback seconds. */
  function configure(flightSeconds: number, nextMode: TimelineMode): void {
    kill();
    mode = nextMode;
    duration = flightSeconds;
    const built = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    tl = built;
    if (mode === 'story') {
      let cursor = 0;
      for (const phase of STORY_PHASES) {
        const segment = phase.flight === false ? HOLD : HOLD + duration;
        built.addLabel(phase.id, cursor);
        built.to({}, { duration: segment }, cursor);
        addPulse(built, cursor);
        cursor += segment;
      }
      built.to({}, { duration: END_HOLD }, cursor);
    } else {
      built.addLabel('terbang', 0);
      built.to({}, { duration }, 0);
      addPulse(built, 0);
    }
    length = built.duration();
    built.time(0);
  }

  /** The current timeline; configure() must have been called first (as before, using it earlier is an error). */
  function current(): GsapTimeline {
    if (!tl) throw new TypeError('The kick timeline has not been configured yet');
    return tl;
  }

  return {
    configure,
    get mode(): TimelineMode {
      return mode;
    },
    /** Total length of the current timeline in playback seconds. */
    get length(): number {
      return length;
    },
    time(): number {
      return current().time();
    },
    /** Seeks to a time in playback seconds, clamped to the timeline. */
    setTime(seconds: number): void {
      const target = Number.isFinite(seconds) ? Math.min(length, Math.max(0, seconds)) : 0;
      current().time(target, false);
    },
    /**
     * What the scene should show right now:
     * { p, phase, emphasis, caption, progress, done } where p is the flight time in playback seconds.
     */
    describe(): TimelineInfo {
      const timeline = current();
      const time = timeline.time();
      const done = time >= length - 1e-9;
      if (mode === 'story') {
        const active = STORY_PHASES.filter((phase) => timeline.labels[phase.id] <= time + 1e-9).at(-1) ?? STORY_PHASES[0];
        const local = time - timeline.labels[active.id] - HOLD;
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
    destroy(): void {
      kill();
    },
  };
}
