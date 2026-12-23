// Shared helpers for the black-hole scenes: a 3D stage with text that supports subscripts, balls with circles on them, flat arrows,
// and number formatting with four significant digits.
import { formatFixed, formatSci } from '../../../core/format';
import { arc } from '../../../core/picture3d';
import { stage } from '../../../core/stage3d';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Camera, Vec3, View3d } from '../../../core/view3d';

export const COLORS = {
  horizon: '#f97316',
  photon: '#facc15',
  orbit: '#4ade80',
  observer: '#f472b6',
  light: '#fde047',
  rocket: '#38bdf8',
  near: '#fb923c',
  far: '#60a5fa',
  trapped: '#f87171',
  hole: '#000000',
};

const STYLE = `
.bh-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.bh-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.bh-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.bh-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

type TextClass = 'bh-text' | 'bh-muted' | 'bh-strong';

export function createStage(host: HTMLElement, ariaLabel: string, camera: Camera) {
  const { kit, view, svg } = stage(host, ariaLabel, camera);
  const style = document.createElement('style');
  style.textContent = STYLE;
  // Inside the kit's own root, so kit.destroy() removes it too.
  svg.before(style);
  return {
    ...kit,
    view,
    svg,
    /** Text with subscripts written as "_{...}". */
    label(x: number, y: number, content: string, cls: TextClass = 'bh-text', anchor: 'start' | 'middle' | 'end' = 'start', fill?: string) {
      const attrs: Record<string, string | number> = { class: `${cls} bh-halo`, x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor };
      if (fill) attrs.style = `fill:${fill}`;
      const text = svgEl('text', attrs);
      let lowered = false;
      content.split(/_\{([^}]*)\}/).forEach((part, i) => {
        if (i % 2 === 1) {
          text.append(svgEl('tspan', { 'font-size': '75%', dy: 3 }, part));
          lowered = true;
        } else if (part) {
          // A leading space after a subscript may be collapsed: keep it as a no-break space.
          text.append(lowered ? svgEl('tspan', { dy: -3 }, part.replace(/^ /, '\u00a0')) : part);
          lowered = false;
        }
      });
      kit.layer.append(text);
    },
    arrow(x0: number, y0: number, x1: number, y1: number, fill: string, thickness = 3) {
      kit.layer.append(svgEl('polygon', { points: arrowPoints(x0, y0, x1, y1, thickness), fill }));
    },
  };
}

/** Circle around `center` that always faces the viewer. */
export function facing(camera: Camera, center: Vec3, radius: number, parts = 40): Vec3[] {
  const [cy, sy, cp, sp] = [Math.cos(camera.yaw), Math.sin(camera.yaw), Math.cos(camera.pitch), Math.sin(camera.pitch)];
  return Array.from({ length: parts + 1 }, (_, i): Vec3 => {
    const a = (2 * Math.PI * i) / parts;
    const [right, up] = [radius * Math.cos(a), radius * Math.sin(a)];
    return [center[0] + right * cy + up * sy * sp, center[1] + up * cp, center[2] + right * sy - up * cy * sp];
  });
}

/** The black hole: nothing but black, with the coloured edge of the horizon. */
export function drawHole(view: View3d, camera: Camera, center: Vec3, radius: number, bias = 0): void {
  view.face(facing(camera, center, radius), COLORS.hole, { stroke: COLORS.horizon, bias });
  view.line(facing(camera, center, radius), COLORS.horizon, 1.8, { bias: bias + 1 });
}

/** The equator and two meridians of a ball; `side` picks the part toward the viewer (1) or behind the ball (-1). */
export function ballCircles(view: View3d, center: Vec3, r: number, color: string, side: 1 | -1, options: { dash?: string; opacity?: number; bias?: number } = {}): void {
  const [x, y, z] = center;
  const upright = (turn: number) => Array.from({ length: 41 }, (_, i): Vec3 => {
    const a = (Math.PI * i) / 20;
    return [x + r * Math.cos(a) * Math.cos(turn), y + r * Math.sin(a), z + r * Math.cos(a) * Math.sin(turn)];
  });
  const middle = view.at(center).depth;
  for (const circle of [arc(center, r, 0, 2 * Math.PI, 'level'), upright(0.4), upright(0.4 + Math.PI / 2)]) {
    let run: Vec3[] = [];
    for (const p of circle) {
      if ((view.at(p).depth - middle) * side >= 0) {
        run.push(p);
        continue;
      }
      view.line(run, color, 1, options);
      run = [];
    }
    view.line(run, color, 1, options);
  }
}

/** Level circle around `center` in short pieces, so that a ball in the middle hides only its far side. */
export function levelRing(view: View3d, center: Vec3, r: number, color: string, width: number, bias = 0): void {
  const parts = 32;
  for (let i = 0; i < parts; i += 2) view.line(arc(center, r, (2 * Math.PI * i) / parts, (2 * Math.PI * (i + 1.3)) / parts, 'level'), color, width, { bias });
}

/** Four significant digits (whole numbers from 1,000 up); scientific notation from a million up and below 0.001. */
export function sig4(value: number): string {
  const abs = Math.abs(value);
  if (abs === 0) return '0';
  if (abs >= 1e6 || abs < 1e-3) return formatSci(value, 3);
  return formatFixed(value, Math.max(0, 3 - Math.floor(Math.log10(abs))));
}

/** A length in metres shown in mm, m or km. */
export function lengthParts(metres: number): { value: string; unit: string } {
  if (metres < 1) return { value: sig4(metres * 1000), unit: 'mm' };
  if (metres < 1000) return { value: sig4(metres), unit: 'm' };
  return { value: sig4(metres / 1000), unit: 'km' };
}

export function lengthText(metres: number): string {
  const { value, unit } = lengthParts(metres);
  return `${value} ${unit}`;
}
