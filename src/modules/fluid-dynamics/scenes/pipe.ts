// Horizontal pipe that narrows and widens again, with water dots flowing through it (Dasar and Menengah).
// A dot at position x moves at v = Q / A(x), the real speed, so dots speed up in the narrow part.
// The pipe is not to scale: 8 m long, diameters drawn enlarged.
import { circleArea } from '../../../core/physics/flow';
import { arc } from '../../../core/picture3d';
import { shade, type Vec3, type View3d } from '../../../core/view3d';

/** What setGeometry() needs: narrow-part diameter (cm), flow rate (m^3/s) and the fill color (default sky blue). */
export interface PipeGeometry {
  narrow: number;
  flow: number;
  color?: string;
}

/** Small controller returned by createPipe. */
export interface Pipe {
  setGeometry(next: PipeGeometry): void;
  /** Adds the see-through pipe with its water dots to a picture. */
  draw(view: View3d): void;
  /** Drawn radius, px, at x (m along the pipe). */
  radius(x: number): number;
  tick(dt: number): void;
  reset(): void;
}

export const PIPE = { x0: 30, x1: 370, length: 8, wideDiameter: 10 };
export const PX_PER_M = (PIPE.x1 - PIPE.x0) / PIPE.length;
/** Measuring sections (m along the pipe): one in the wide part, one in the narrow part. */
export const SECTION_X = { wide: 1, narrow: 4 };
const TAPER = { wideEnd: 2, narrowStart: 3, narrowEnd: 5, wideStart: 6 }; // m along the pipe
const WALL_X = [0, 2, 2.2, 2.4, 2.6, 2.8, 3, 5, 5.2, 5.4, 5.6, 5.8, 6, 8]; // m, rings that shape the drawn wall
const STRIPS = 14; // around the pipe
const RING_COLOR = '#94a3b8';

/** Place along the pipe in the picture, px from the middle of the stage. */
export const xPx = (meters: number): number => PIPE.x0 - 200 + meters * PX_PER_M;

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Pipe diameter (cm) at position x (m), given the narrow-part diameter (cm). */
export function diameterAt(x: number, narrow: number, wide = PIPE.wideDiameter): number {
  if (x <= TAPER.wideEnd) return wide;
  if (x < TAPER.narrowStart) return wide + (narrow - wide) * smooth((x - TAPER.wideEnd) / (TAPER.narrowStart - TAPER.wideEnd));
  if (x <= TAPER.narrowEnd) return narrow;
  if (x < TAPER.wideStart) return narrow + (wide - narrow) * smooth((x - TAPER.narrowEnd) / (TAPER.wideStart - TAPER.narrowEnd));
  return wide;
}

/** Cross-section area (m^2) at x (m). */
export const areaAt = (x: number, narrow: number): number => circleArea(diameterAt(x, narrow) / 100);

/** A pipe along the x axis at height `y`, drawn `pxPerCm` px of radius per cm of diameter. */
export function createPipe({ y, pxPerCm, count = 36 }: { y: number; pxPerCm: number; count?: number }): Pipe {
  // fixed place of each dot in the cross-section: part of the radius and angle
  const lanes = Array.from({ length: count }, (_, i) => ({ part: 0.85 * Math.sqrt((i * 0.754878) % 1), angle: i * 2.399963 }));
  let narrow = PIPE.wideDiameter;
  let flow = 0;
  let color = '#38bdf8';
  const positions: number[] = new Array<number>(count).fill(0);
  const radius = (x: number): number => diameterAt(x, narrow) * pxPerCm;
  const wall = (x: number, angle: number): Vec3 => [xPx(x), y + radius(x) * Math.sin(angle), radius(x) * Math.cos(angle)];

  function draw(view: View3d): void {
    for (let i = 0; i < STRIPS; i += 1) {
      const [a0, a1] = [(2 * Math.PI * i) / STRIPS, (2 * Math.PI * (i + 1)) / STRIPS];
      const middle = (a0 + a1) / 2;
      const strip = [...WALL_X.map((x) => wall(x, a0)), ...WALL_X.map((x) => wall(x, a1)).reverse()];
      const near = Math.cos(middle) > 0;
      view.face(strip, shade(color, 0.75 + 0.45 * Math.sin(middle)), { opacity: near ? 0.32 : 0.5, bias: near ? 300 : -300 });
    }
    positions.forEach((x, i) => {
      const r = lanes[i].part * radius(x);
      view.ball([xPx(x), y + r * Math.sin(lanes[i].angle), r * Math.cos(lanes[i].angle)], 2.4, '#e0f2fe');
    });
    for (const x of [0, PIPE.length]) {
      view.line(arc([0, 0, 0], radius(x)).map(([c, s]): Vec3 => [xPx(x), y + s, c]), RING_COLOR, 2, { bias: 310 });
    }
    for (const side of [1, -1]) view.line(WALL_X.map((x): Vec3 => [xPx(x), y + side * radius(x), 0]), RING_COLOR, 2, { bias: 310 });
  }

  /** Places the dots one equal volume apart, which is what a steady stream of tracer dots looks like. */
  function seed() {
    const samples = 800;
    const dx = PIPE.length / samples;
    const cumulative: number[] = [0];
    for (let k = 0; k < samples; k += 1) cumulative.push(cumulative[k] + areaAt((k + 0.5) * dx, narrow) * dx);
    const total = cumulative[samples];
    let k = 0;
    for (let i = 0; i < count; i += 1) {
      const target = ((i + 0.5) / count) * total;
      while (k < samples - 1 && cumulative[k + 1] < target) k += 1;
      const span = cumulative[k + 1] - cumulative[k];
      positions[i] = (k + (span > 0 ? (target - cumulative[k]) / span : 0)) * dx;
    }
  }

  return {
    setGeometry(next) {
      narrow = next.narrow;
      flow = next.flow;
      color = next.color ?? '#38bdf8';
      seed();
    },
    draw,
    radius,
    tick(dt) {
      const steps = Math.max(1, Math.ceil(dt * 240));
      const h = dt / steps;
      for (let i = 0; i < count; i += 1) {
        let x = positions[i];
        for (let k = 0; k < steps; k += 1) {
          x += (flow / areaAt(x, narrow)) * h;
          if (x >= PIPE.length) x -= PIPE.length;
        }
        positions[i] = x;
      }
    },
    reset: seed,
  };
}
