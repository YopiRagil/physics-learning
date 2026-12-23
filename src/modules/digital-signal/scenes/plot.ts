// Shared by the digital-signal scenes: a scene that runs with the clock and can be turned, and signals drawn as ribbons.
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, shade, type Camera, type OrbitLimits, type Vec3, type View3d } from '../../../core/view3d';

export type Kit = ReturnType<typeof createKit>;

/** `draw` paints the solids with `view` and the flat texts with `kit`; it runs on every tick and while the learner turns the picture. */
export function turnableScene<V>(host: HTMLElement, ariaLabel: string, camera: Camera, draw: (view: View3d, kit: Kit, values: V, time: number) => Readout, limits?: OrbitLimits): Scene<V> {
  const kit = createKit(host, ariaLabel);
  const view = createView3d(camera, (_layer, cls, x, y, content, anchor, fill) => kit.text(x, y, content, cls, anchor, fill));
  let values: V | null = null;
  let time = 0;
  const render = (now: V): Readout => {
    kit.clear();
    return draw(view, kit, now, time);
  };
  const redraw = () => {
    if (values) render(values);
  };
  const orbit = attachOrbit(kit.layer.ownerSVGElement as SVGSVGElement, camera, redraw, limits);
  return {
    update(next) {
      values = next;
      return render(next);
    },
    tick(dt) {
      time += dt;
      return render(values!);
    },
    reset() {
      time = 0;
      orbit.reset();
      redraw();
    },
    destroy: kit.destroy,
  };
}

const HALF_WIDTH = 172; // px, half of the one second shown

/** Camera for one second of a signal in the range -1..1. */
export const signalCamera = (): Camera => ({ cx: 200, cy: 134, scale: 1, yaw: 0.15, pitch: 0.28 });
export const LIMITS: OrbitLimits = { yaw: 0.35, pitch: [0.08, 0.42] };

/** World position of time t (0 to 1 s) and of a value from -1 to 1. */
export const X = (t: number): number => (2 * t - 1) * HALF_WIDTH;
export const Y = (v: number): number => v * 90;

export function curve(f: (t: number) => number, z = 0): Vec3[] {
  return Array.from({ length: 241 }, (_, i): Vec3 => [X(i / 240), Y(f(i / 240)), z]);
}

/** The level 0 as a thin clear plate, `depth` deep around z = 0. */
export function zeroPlate(view: View3d, depth: number): void {
  const z = depth / 2;
  view.face([[X(0), 0, -z], [X(1), 0, -z], [X(1), 0, z], [X(0), 0, z]], '#94a3b8', { opacity: 0.22, bias: -200 });
}

/** A curve as a ribbon `depth` deep behind its points: one face for every rising or falling part, with a bright front edge. */
export function ribbon(view: View3d, points: Vec3[], depth: number, color: string, width = 1.6): void {
  const back = ([x, y, z]: Vec3): Vec3 => [x, y, z - depth];
  let start = 0;
  for (let i = 1; i < points.length; i += 1) {
    const rises = points[i][1] >= points[i - 1][1];
    if (i < points.length - 1 && points[i + 1][1] >= points[i][1] === rises) continue;
    const part = points.slice(start, i + 1);
    view.face([...part, ...part.map(back).reverse()], shade(color, rises ? 0.62 : 0.4));
    start = i;
  }
  view.line(points, color, width, { bias: depth });
}
