// Horizontal pipe that narrows and widens again, with water dots flowing through it (Dasar and Menengah).
// A dot at position x moves at v = Q / A(x), the real speed, so dots speed up in the narrow part.
// The pipe is not to scale: 8 m long, diameters drawn enlarged.
import { circleArea } from '../../../core/physics/flow';
import { svgEl } from '../../../core/svg';

/** What setGeometry() needs: narrow-part diameter (cm), flow rate (m^3/s) and the fill color (default sky blue). */
export interface PipeGeometry {
  narrow: number;
  flow: number;
  color?: string;
}

/** Small controller returned by createPipe. */
export interface Pipe {
  setGeometry(next: PipeGeometry): void;
  tick(dt: number): void;
  reset(): void;
}

export const PIPE = { x0: 30, x1: 370, length: 8, wideDiameter: 10 };
export const PX_PER_M = (PIPE.x1 - PIPE.x0) / PIPE.length;
/** Measuring sections (m along the pipe): one in the wide part, one in the narrow part. */
export const SECTION_X = { wide: 1, narrow: 4 };
const RADIUS_PX_PER_CM = 1.2; // drawn radius per cm of diameter
const TAPER = { wideEnd: 2, narrowStart: 3, narrowEnd: 5, wideStart: 6 }; // m along the pipe
const WALL_STEP = 0.1; // m between points of the drawn outline

export const xPx = (meters: number): number => PIPE.x0 + meters * PX_PER_M;

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Pipe diameter (cm) at position x (m), given the narrow-part diameter (cm). */
export function diameterAt(x: number, narrow: number, wide = PIPE.wideDiameter): number {
  if (x <= TAPER.wideEnd) return wide;
  if (x < TAPER.narrowStart) return wide + (narrow - wide) * smooth((x - TAPER.wideEnd) / (TAPER.narrowStart - TAPER.wideEnd));
  if (x <= TAPER.narrowEnd) return narrow;
  if (x < TAPER.wideStart) return narrow + (wide - narrow) * smooth((x - TAPER.narrowEnd) / (TAPER.wideStart - TAPER.narrowEnd));
  return wide;
}

/** Drawn radius (px) at x (m). */
export const radiusPx = (x: number, narrow: number): number => diameterAt(x, narrow) * RADIUS_PX_PER_CM;

/** Cross-section area (m^2) at x (m). */
export const areaAt = (x: number, narrow: number): number => circleArea(diameterAt(x, narrow) / 100);

/**
 * Draws the pipe into `svg` with its axis at height `cy` and returns a small controller:
 * setGeometry({ narrow, flow, color }), tick(dt), reset().
 */
export function createPipe(svg: SVGSVGElement, { cy, count = 36 }: { cy: number; count?: number }): Pipe {
  const body = svgEl('path', { 'fill-opacity': 0.28 });
  const walls = svgEl('path', { class: 'fd-wall' });
  svg.append(body, walls);
  const dots: SVGCircleElement[] = [];
  const lanes: number[] = [];
  for (let i = 0; i < count; i += 1) {
    dots.push(svgEl('circle', { class: 'fd-dot', r: 2.4 }));
    lanes.push((((i * 0.618034) % 1) * 1.6) - 0.8); // fixed sideways position as a fraction of the radius
  }
  svg.append(...dots);

  let narrow = PIPE.wideDiameter;
  let flow = 0;
  const positions: number[] = new Array<number>(count).fill(0);

  function drawOutline() {
    const top: string[] = [];
    const bottom: string[] = [];
    for (let x = 0; x <= PIPE.length + 1e-9; x += WALL_STEP) {
      const r = radiusPx(x, narrow);
      top.push(`${xPx(x).toFixed(1)},${(cy - r).toFixed(1)}`);
      bottom.push(`${xPx(x).toFixed(1)},${(cy + r).toFixed(1)}`);
    }
    body.setAttribute('d', `M${top.join(' L')} L${bottom.slice().reverse().join(' L')} Z`);
    walls.setAttribute('d', `M${top.join(' L')} M${bottom.join(' L')}`);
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

  function render() {
    for (let i = 0; i < count; i += 1) {
      const x = positions[i];
      dots[i].setAttribute('cx', xPx(x).toFixed(1));
      dots[i].setAttribute('cy', (cy + lanes[i] * radiusPx(x, narrow)).toFixed(1));
    }
  }

  return {
    setGeometry(next) {
      narrow = next.narrow;
      flow = next.flow;
      const color = next.color ?? '#38bdf8';
      body.setAttribute('fill', color);
      drawOutline();
      seed();
      render();
    },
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
      render();
    },
    reset() {
      seed();
      render();
    },
  };
}
