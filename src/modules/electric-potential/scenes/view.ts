// Scene root, shared styles, charge colors and small drawing helpers for the three electric-potential scenes (SVG, 400x300).
// Charge colors match the electrostatics module: red for positive, blue for negative, grey for zero.
import { formatNumber } from '../../../core/format';
import { arc } from '../../../core/picture3d';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import type { Camera, Vec3, View3d } from '../../../core/view3d';

export const COLORS = {
  positive: '#ef4444',
  negative: '#3b82f6',
  neutral: '#94a3b8',
  probe: '#facc15',
  curveE: '#a78bfa',
  curveV: '#34d399',
};

/** One nanocoulomb in coulombs (the charge sliders are in nC). */
export const NANO = 1e-9;

const STYLE = `
.ep-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ep-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.ep-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.ep-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.ep-sign { fill: #ffffff; font: 700 15px var(--font-body); }
.ep-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.ep-grid { stroke: var(--c-stage-muted); stroke-width: 1; stroke-opacity: 0.3; fill: none; }
.ep-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.ep-box { fill: none; stroke: var(--c-border); stroke-opacity: 0.5; }
.ep-curve { fill: none; stroke-width: 2.4; stroke-linejoin: round; stroke-linecap: round; }
.ep-probe-ring { fill: none; stroke: #facc15; stroke-width: 1.8; stroke-dasharray: 5 3; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): ReturnType<typeof mountSvgRoot> {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Drawing color of a charge or potential by its sign (neutral grey for zero). */
export function signColor(value: number): string {
  if (value > 0) return COLORS.positive;
  if (value < 0) return COLORS.negative;
  return COLORS.neutral;
}

/** Sign drawn inside a charge: '+', '−' (a real minus sign) or '0'. */
export function chargeSign(q: number): string {
  if (q > 0) return '+';
  if (q < 0) return '−';
  return '0';
}

/** A signed charge in nC as text with its unit, e.g. '+5 nC', '−2 nC', '0 nC'. */
export function chargeText(value: number): string {
  const magnitude = Math.abs(value);
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${formatNumber(magnitude, 2)} nC`;
}

/** Number with `digits` decimals (Indonesian format) and a real minus sign. */
export function num(value: number, digits = 1): string {
  return formatNumber(value, digits).replace('-', '−');
}

/** Smallest "nice" number (1, 2, 2.5 or 5 times a power of ten) that is at least `value` (value > 0). */
export function niceCeil(value: number): number {
  const power = 10 ** Math.floor(Math.log10(value));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * power >= value * (1 - 1e-12)) return m * power;
  return 10 * power;
}

/** A text element with a halo, appended to `layer`. */
export function addText(layer: SVGElement, cls: string, x: number, y: number, content: string, anchor: 'start' | 'middle' | 'end' = 'start', fill?: string): SVGTextElement {
  const attrs: Record<string, string | number> = { class: `${cls} ep-halo`, x, y, 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs, content);
  layer.append(text);
  return text;
}

/** Polyline points attribute from pixel points. */
export function pointsAttr(points: [number, number][]): string {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

/** Point on a circle around the origin that always faces the camera (the outline of a ball), `angle` counter-clockwise from the right. */
export function rimPoint(camera: Camera, radius: number, angle: number): Vec3 {
  const [across, up] = [radius * Math.cos(angle), radius * Math.sin(angle)];
  const [cos, sin] = [Math.cos(camera.yaw), Math.sin(camera.yaw)];
  return [across * cos + up * sin * Math.sin(camera.pitch), up * Math.cos(camera.pitch), across * sin - up * cos * Math.sin(camera.pitch)];
}

export interface ShellLook {
  fill: number; // opacity of the inside
  line: number; // opacity of the outline
  width?: number;
  dash?: string;
  equator?: boolean;
  bias?: number;
}

/** See-through ball around the origin: its outline, and its equator so that it reads as a ball. */
export function shell(view: View3d, camera: Camera, radius: number, color: string, look: ShellLook): void {
  const rim = Array.from({ length: 49 }, (_, i) => rimPoint(camera, radius, (i * 2 * Math.PI) / 48));
  const { bias = 0, width = 1, dash } = look;
  if (look.fill > 0) view.face(rim, color, { opacity: look.fill, bias, stroke: 'none' });
  view.line(rim, color, width, { opacity: look.line, bias, dash });
  if (look.equator) view.line(arc([0, 0, 0], radius, 0, 2 * Math.PI, 'level'), color, width * 0.8, { opacity: look.line * 0.7, bias, dash });
}
