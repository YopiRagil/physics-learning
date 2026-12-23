// Shared by the modulation scenes: a scene that runs with the clock and can be turned, and signals drawn as ribbons.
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

/** Points of a signal f(u), u from 0 to 1, across the stage at depth z. */
export function signal(x0: number, x1: number, y: number, z: number, amplitude: number, f: (u: number) => number, samples = 240): Vec3[] {
  return Array.from({ length: samples + 1 }, (_, i): Vec3 => [x0 + ((x1 - x0) * i) / samples, y + amplitude * f(i / samples), z]);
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
