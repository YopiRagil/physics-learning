// Shared parts of the tsunami scenes: slider values to physics, the timeline, words for times and heights, and the result lines.
import { formatFixed, formatNumber } from '../../../core/format';
import { inundation, seaOf, shakingTime, simulate, type Quake, type Simulation } from '../../../core/physics/tsunami';
import type { ReadoutItem } from '../../../core/types';

export const COLORS = {
  water: '#0369a1', surface: '#38bdf8', crest: '#e0f2fe', bed: '#57412b', sand: '#a3814f', land: '#4d7c0f',
  fault: '#f87171', focus: '#facc15', good: '#4ade80', warn: '#fb923c', up: '#fb923c', down: '#60a5fa',
};

export type Direction = 'naik' | 'turun' | 'mendatar';

/** Example dip and rake for each named direction. */
export const DIRECTIONS: Record<Direction, { dip: number; rake: number; name: string }> = {
  naik: { dip: 15, rake: 90, name: 'sesar naik' },
  turun: { dip: 45, rake: -90, name: 'sesar turun' },
  mendatar: { dip: 90, rake: 0, name: 'sesar mendatar' },
};

export interface BasicValues {
  magnitude: number;
  distance: number;
  focus: number;
  ocean: number;
  direction: Direction;
  slope?: number; // km
}

export const EXAMPLE_SLOPE = 80; // km

export function simulateBasic(v: BasicValues): Simulation {
  const { dip, rake } = DIRECTIONS[v.direction];
  const quake: Quake = { magnitude: v.magnitude, focus: v.focus, dip, rake };
  return simulate(quake, seaOf(v.distance, v.ocean, v.slope ?? EXAMPLE_SLOPE));
}

export const PLAY = 14; // s on screen
const QUAKE_PART = 0.12; // share of the playback for the quake itself

/** Splits the playback (0..1) into the movement of the sea floor (grow 0..1) and the time after the quake in s. */
export function phases(progress: number, duration: number): { grow: number; time: number } {
  return { grow: Math.min(1, progress / QUAKE_PART), time: Math.max(0, (progress - QUAKE_PART) / (1 - QUAKE_PART)) * duration };
}

/** Stored picture nearest to `time`, mixed with the next one so the motion is even. */
export function frameAt(frames: Float32Array[], time: number, duration: number): (k: number) => number {
  const at = Math.min(frames.length - 1, (time / duration) * (frames.length - 1));
  const i = Math.min(frames.length - 2, Math.floor(at));
  const [a, b, f] = [frames[i], frames[i + 1], at - i];
  return (k) => a[k] + (b[k] - a[k]) * f;
}

/** "23 menit", "1 jam 32 menit". */
export function duration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (seconds < 60) return 'kurang dari 1 menit';
  if (minutes < 100) return `${minutes} menit`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} jam${rest ? ` ${rest} menit` : ''}`;
}

export const meters = (value: number): string => (Math.abs(value) >= 0.995 ? formatFixed(value, 1) : Math.abs(value) >= 0.01 ? formatFixed(value, 2) : 'kurang dari 0,01');

/** Limits of the BMKG warning levels: above 3 m, 0.5 to 3 m, below 0.5 m. */
export const warningLevel = (height: number): string => (height > 3 ? 'Awas (di atas 3 m)' : height >= 0.5 ? 'Siaga (0,5–3 m)' : 'Waspada (di bawah 0,5 m)');

/** "370 m", "1,5 km", rounded because the estimate is rough. */
export function landReach(height: number): string {
  const reach = inundation(height);
  if (reach < 10) return 'kurang dari 10 m';
  return reach < 950 ? `${formatNumber(Math.round(reach / 10) * 10, 0)} m` : `${formatNumber(reach / 1000, 1)} km`;
}

export const firstSign = (sim: Simulation): string => (sim.first.time === 0 ? 'langsung saat gempa' : duration(sim.first.time));

/** The results of the calculator, the same on every level. */
export function results(sim: Simulation): ReadoutItem[] {
  const shake = shakingTime(sim.quake, sim.sea);
  return [
    { label: 'Puncak tertinggi tiba di daratan setelah', value: duration(sim.crest.time) },
    { label: 'Tinggi puncak di pantai', value: meters(sim.crest.height), unit: 'm' },
    { label: 'Perkiraan jangkauan air ke darat', value: landReach(sim.crest.height) },
    { label: `Tanda pertama di pantai (air ${sim.first.up ? 'naik' : 'surut'})`, value: firstSign(sim) },
    { label: 'Getaran gempa terasa setelah', value: formatNumber(shake, 0), unit: 'detik' },
    { label: 'Tinggi itu menurut batas peringatan BMKG', value: warningLevel(sim.crest.height) },
  ];
}

export const LAND_NOTE =
  'Pantai dan kotanya contoh, sepanjang 900 m ke darat. Jangkauan air memakai rumus kasar untuk tanah datar berbangunan; bukit, sungai, dan bentuk teluk bisa mengubahnya jauh, jadi jangan dipakai untuk menentukan batas aman.';

export const CAUTION =
  'Ini kalkulator untuk belajar, bukan prediksi. Laut dan patahannya contoh; bentuk pantai yang sebenarnya bisa mengubah tinggi air beberapa kali lipat. Ikuti selalu BMKG, dan jika gempa di pantai terasa kuat atau lama, segera ke tempat tinggi tanpa menunggu sirene.';

/** Playback state shared by the scenes: null is the still picture before Mulai. */
export function createPlayer(still: number) {
  let played: number | null = null;
  return {
    get progress() {
      return played === null ? still : played;
    },
    get resting() {
      return played === null;
    },
    get done() {
      return played !== null && played >= 1;
    },
    rest() {
      played = null;
    },
    tick(dt: number) {
      if (played === null || played >= 1) played = 0;
      played = Math.min(1, played + dt / PLAY);
    },
    seek(fraction: number) {
      played = fraction;
    },
  };
}
