// Cross-section from the open sea to the coast: crust with the fault, sea, moving surface, beach and a house.
import { positionAt, SECTION, seaDepthAt, travelTime, type Simulation } from '../../../core/physics/tsunami';
import { formatNumber } from '../../../core/format';
import type { Vec3, View3d } from '../../../core/view3d';
import { mix } from './mix';
import { COLORS, frameAt } from './shared';

const WIDE = 314;
const START = -172;
const DEPTH = 30; // half width of the strip
const TALL = 3; // px per metre of water or sea floor movement
const HIGHEST = 60; // px
const DEEP = 42; // px for 7000 m

export interface SectionOptions {
  /** px for the crust below the sea floor. */
  crust: number;
}

export function createSection(view: View3d, { crust }: SectionOptions) {
  let lifts: number[] = [];

  return {
    /** Call when the simulation changes. */
    prepare(sim: Simulation): void {
      lifts = Array.from({ length: SECTION }, (_, i) => sim.source.profile(sim.left + ((sim.end - sim.left) * i) / (SECTION - 1)));
    },
    draw(sim: Simulation, grow: number, time: number): void {
      const { sea, source, quake } = sim;
      const { fault } = source;
      const px = WIDE / (sea.distance - sim.left);
      const X = (x: number) => START + (x - sim.left) * px;
      const tall = (m: number) => Math.max(-HIGHEST, Math.min(HIGHEST, m * TALL));
      const deep = (m: number) => -Math.max(m > 0 ? 1 : 0, 7 + (m / 7000) * (DEEP - 7));
      const base = deep(sea.ocean);
      const floor = base - crust;
      const right = START + WIDE;
      const at = (i: number) => sim.left + ((sim.end - sim.left) * i) / (SECTION - 1);
      const frame = frameAt(sim.section, time, sim.duration);
      const water = (i: number) => tall(frame(i) * grow);
      const bed = (i: number) => {
        const depth = seaDepthAt(at(i), sea);
        return (depth / sea.ocean) * base + tall(lifts[i] * grow) * Math.min(1, (depth / sea.ocean) * 4);
      };
      const all = Array.from({ length: SECTION }, (_, i) => i);
      const front = (f: (i: number) => number): Vec3[] => all.map((i) => [X(at(i)), f(i), DEPTH]);

      view.face([...front(bed), [right, 0, DEPTH], [right, floor, DEPTH], [START, floor, DEPTH]], COLORS.bed, { bias: 40 });
      view.face([...front((i) => Math.max(water(i), bed(i))), [right, 0, DEPTH], ...front(bed).reverse()], COLORS.water, { bias: 41, opacity: 0.8 });
      for (let i = 0; i < SECTION - 1; i += 1) {
        const [a, b] = [Math.max(water(i), bed(i)), Math.max(water(i + 1), bed(i + 1))];
        const slope = Math.max(-1, Math.min(1, (b - a) / 0.8));
        const fill = mix(COLORS.surface, slope > 0 ? '#0284c7' : '#bae6fd', Math.abs(slope));
        view.face([[X(at(i)), a, -DEPTH], [X(at(i + 1)), b, -DEPTH], [X(at(i + 1)), b, DEPTH], [X(at(i)), a, DEPTH]], fill, { opacity: 0.85 });
      }
      // land with a house
      view.face([[right, 0, -DEPTH], [right + 30, 10, -DEPTH], [right + 30, 10, DEPTH], [right, 0, DEPTH]], COLORS.sand, { bias: 42 });
      view.face([[right, 0, DEPTH], [right + 30, 10, DEPTH], [right + 30, floor, DEPTH], [right, floor, DEPTH]], COLORS.bed, { bias: 43 });
      // water on the beach, only a sketch: run-up on land is not part of the model
      const wet = Math.min(4.6, Math.max(0, water(SECTION - 1)));
      if (wet > 0.3) view.face([[right - 1, wet, -DEPTH], [right + 3 * wet, wet, -DEPTH], [right + 3 * wet, wet, DEPTH], [right - 1, wet, DEPTH]], '#7dd3fc', { bias: 55, opacity: 0.9 });
      view.box([right + 21, 13, 0], [9, 9, 12], '#e2e8f0', { bias: 60 });
      view.prism([[right + 15, 17.5], [right + 27, 17.5], [right + 21, 23]], 0, 14, '#b91c1c', { bias: 61 });

      // fault: from its upper to its lower edge, cut off at the edge of the picture
      const downPx = (km: number) => base - (km / Math.max(60, fault.bottom.depth + 8)) * crust;
      const vertical = Math.abs(fault.bottom.x - fault.top.x) < 1e-6;
      const share = vertical ? 1 : Math.min(1, (sea.distance - fault.top.x) / (fault.bottom.x - fault.top.x));
      const from: Vec3 = [X(fault.top.x), downPx(fault.top.depth), DEPTH];
      const full: Vec3 = [X(fault.bottom.x), downPx(fault.bottom.depth), DEPTH];
      const to: Vec3 = [from[0] + (full[0] - from[0]) * share, from[1] + (full[1] - from[1]) * share, DEPTH];
      view.line([from, to], COLORS.fault, 3, { bias: 80 });
      const focus: Vec3 = [X(0), downPx(quake.focus), DEPTH];
      view.ball(focus, grow < 1 ? 5 + 2 * Math.sin(grow * 20) : 4, COLORS.focus, { bias: 90 });
      view.label(focus, 'k-text', `${formatNumber(quake.focus, 0)} km`, { dx: -9, dy: 4, anchor: 'end', fill: COLORS.focus });
      view.line([[X(0), base, DEPTH], focus], COLORS.focus, 1, { dash: '2 3', bias: 79 });

      // slip on both sides of the fault
      const sideways = Math.cos((quake.rake * Math.PI) / 180);
      const rise = Math.sin((quake.rake * Math.PI) / 180);
      const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
      const up: [number, number] = [(from[0] - to[0]) / long, (from[1] - to[1]) / long];
      const normal: [number, number] = [-up[1], up[0]]; // to one side of the fault
      const side = normal[0] >= 0 ? 1 : -1; // the hanging wall lies on the coast side
      const mid: [number, number] = [from[0] + (to[0] - from[0]) * 0.72, from[1] + (to[1] - from[1]) * 0.72];
      // keep the signs of a sideways slip clear of the number beside the focus
      if (Math.abs(rise) < Math.abs(sideways) && Math.abs(mid[1] - focus[1]) < 16) mid[1] = focus[1] + (focus[1] < base - 20 ? 16 : -16);
      for (const wall of [1, -1]) {
        const c: [number, number] = [mid[0] + normal[0] * side * wall * 8, mid[1] + normal[1] * side * wall * 8];
        if (Math.abs(rise) >= Math.abs(sideways)) {
          const reach = 13 * wall * Math.sign(rise) * Math.max(0.35, grow);
          view.arrow([c[0] - up[0] * reach, c[1] - up[1] * reach, DEPTH], [c[0] + up[0] * reach, c[1] + up[1] * reach, DEPTH], COLORS.warn, 3, { bias: 95 });
        } else {
          view.label([c[0], c[1], DEPTH], 'k-strong', wall * sideways > 0 ? '⊙' : '⊗', { dx: 5 * wall, dy: 4, fill: COLORS.warn });
        }
      }

      // the wave that started where the sea floor moved most
      const x = positionAt(travelTime(source.at, sea) + time, sea);
      if (grow >= 1 && x < sea.distance - 0.5) {
        const i = Math.min(SECTION - 1, Math.max(0, Math.round(((x - sim.left) / (sim.end - sim.left)) * (SECTION - 1))));
        view.label([X(x), Math.max(0, water(i)), 0], 'k-strong', '▼', { dy: -8, fill: COLORS.focus });
      }
    },
  };
}

/** Where that wave is now: distance left (km), depth (m) and speed (m/s). */
export function crestNow(sim: Simulation, time: number): { x: number; left: number; depth: number } {
  const x = positionAt(travelTime(sim.source.at, sim.sea) + time, sim.sea);
  return { x, left: Math.max(0, sim.sea.distance - x), depth: seaDepthAt(x, sim.sea) };
}
