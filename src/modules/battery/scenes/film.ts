// Frame shared by the newer battery scenes: a film of fixed length that rests on one still until it is played.
import { attachOrbit, type Camera } from '../../../core/view3d';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, stage } from './view';

export type Stage = ReturnType<typeof stage>;
export const GRAPH = { x: 268, y: 66, width: 114, height: 130 };

/** `draw` gets the film time (s) and whether the film is running. */
export function film<V>(host: HTMLElement, label: string, camera: Camera, first: V, length: number, still: number, draw: (stage: Stage, values: V, time: number, playing: boolean) => Readout): Scene<V> {
  const parts = stage(host, label, camera);
  let v = first;
  let played: number | null = null;
  const show = (): Readout => {
    parts.kit.clear();
    return { ...draw(parts, v, played ?? still, played !== null), done: played !== null && played >= length };
  };
  const orbit = attachOrbit(parts.svg, camera, () => show());
  return {
    update(values) {
      v = values;
      played = null;
      return show();
    },
    tick(dt) {
      if (played === null || played >= length) played = 0;
      played = Math.min(length, played + dt);
      return show();
    },
    reset() {
      played = null;
      orbit.reset();
      show();
    },
    destroy: parts.kit.destroy,
  };
}

/** Title, value, subtitle, status and footnote in their usual places. */
export function texts({ kit }: Stage, title: string, value: string, sub: string, status: string, foot: string, tone: 'good' | 'warn' | 'bad' = 'good'): void {
  kit.text(12, 18, title, 'k-strong', 'start', COLORS.curve);
  kit.text(388, 18, value, 'k-strong', 'end', COLORS.electron);
  kit.text(12, 34, sub, 'k-text');
  kit.text(200, 272, status, 'k-strong', 'middle', COLORS[tone]);
  kit.text(200, 288, foot, 'k-muted', 'middle');
}
