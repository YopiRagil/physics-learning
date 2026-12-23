// Shared drawing helpers for the temperature scale scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, a 3D
// thermometer whose column height comes from the Celsius temperature, its tick marks, and number formatting (Indonesian decimals,
// real minus sign).
import { formatFixed, formatNumber } from '../../../core/format';
import { arc } from '../../../core/picture3d';
import { mountSvgRoot, setSvgText, svgEl } from '../../../core/svg';
import type { Camera, PaintOptions, Vec3, View3d } from '../../../core/view3d';

export const COLORS = {
  liquid: '#f87171',
  glass: '#cbd5e1',
  fixedPoint: '#facc15',
  level: '#f472b6',
  custom: '#38bdf8',
  line: '#4ade80',
  other: '#94a3b8',
};

const STYLE = `
.ts-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ts-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.ts-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.ts-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.ts-axis { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.8; fill: none; }
.ts-tick { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.25; }
.ts-guide { stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.ts-curve { fill: none; stroke-width: 2.4; stroke-linecap: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** SVG number attribute with two decimals. */
export const px = (value: number): string => value.toFixed(2);

/** Text with subscripts written as "_{...}", drawn with a halo so it stays readable over lines. */
export function rich(
  layer: SVGElement,
  cls: string,
  x: number,
  y: number,
  content: string,
  anchor: 'start' | 'middle' | 'end' = 'start',
  fill?: string,
): void {
  const attrs: Record<string, string | number> = { class: `${cls} ts-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs);
  setSvgText(text, content);
  layer.append(text);
}

const GLASS = COLORS.glass;
type Anchor = 'start' | 'middle' | 'end';

/**
 * A 3D space that keeps stage positions (viewBox px) for everything in the plane z = 0 in the first view, so flat texts and
 * graphs still line up with it. (x0, y0) is the point about which the picture turns. The helpers take stage positions.
 */
export function stageSpace(x0: number, y0: number, yaw = 0, pitch = 0.2) {
  const camera: Camera = { cx: x0, cy: y0, scale: 1 / Math.cos(pitch), yaw, pitch };
  const at = (x: number, y: number, z = 0): Vec3 => [x - x0, y0 - y, z];

  /** Upright round column between two heights. */
  function column(view: View3d, x: number, bottom: number, top: number, radius: number, color: string, options: PaintOptions & { top?: string } = {}): void {
    if (bottom - top > 0.05) view.cylinder(at(x, bottom), radius, bottom - top, color, options);
  }

  /** See-through round vessel, painted over its contents. */
  function glass(view: View3d, x: number, bottom: number, top: number, radius: number, bias = 200): void {
    column(view, x, bottom, top, radius, '#e2e8f0', { opacity: 0.14, bias });
    const [dx, dz] = [radius * Math.cos(camera.yaw), radius * Math.sin(camera.yaw)];
    for (const side of [1, -1]) view.line([at(x + side * dx, bottom, side * dz), at(x + side * dx, top, side * dz)], GLASS, 1.5, { bias: bias + 1 });
    view.line(arc(at(x, top), radius, 0, 2 * Math.PI, 'level'), GLASS, 1.3, { bias: bias + 1 });
    view.line(arc(at(x, bottom), radius, Math.PI - camera.yaw, 2 * Math.PI - camera.yaw, 'level'), GLASS, 1.5, { bias: bias + 1 });
  }

  /** Straight mark (guide, ruler, dimension) in the plane z = 0, in front of the solids. */
  function mark(view: View3d, xa: number, ya: number, xb: number, yb: number, color: string, width = 1.2, dash?: string): void {
    view.line([at(xa, ya), at(xb, yb)], color, width, { bias: 400, dash });
  }

  function text(view: View3d, cls: string, x: number, y: number, content: string, anchor: Anchor = 'start', fill?: string): void {
    view.label(at(x, y), cls, content, { anchor, fill });
  }

  return { camera, at, column, glass, mark, text };
}

export type StageSpace = ReturnType<typeof stageSpace>;

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** At most `digits` decimals (no trailing zeros) with a real minus sign, e.g. 20 -> "20", 29.6 -> "29,6". */
export function short(value: number, digits = 1): string {
  return formatNumber(value, digits).replace('-', '−');
}

/** Parentheses around a negative number, for use inside a calculation. */
export function paren(text: string): string {
  return text.startsWith('−') ? `(${text})` : text;
}

/** `n` significant digits (default 4) of a positive value. */
export function sig(value: number, n = 4): string {
  const digitsFor = (v: number) => Math.max(0, n - 1 - Math.floor(Math.log10(v)));
  const d = digitsFor(value);
  return fixed(value, digitsFor(Math.round(value * 10 ** d) / 10 ** d));
}

/** Vertical position of a Celsius temperature on every thermometer of a scene. */
export interface HeightScale {
  min: number;
  max: number;
  yMin: number;
  yMax: number;
}

export function heightOf(scale: HeightScale, celsius: number): number {
  return scale.yMin + ((celsius - scale.min) / (scale.max - scale.min)) * (scale.yMax - scale.yMin);
}

/** Glass tube with bulb on a board, filled up to the Celsius temperature. */
export function thermometer(view: View3d, space: StageSpace, cx: number, scale: HeightScale, celsius: number): void {
  const { at, column } = space;
  const top = scale.yMax - 5;
  const bulbY = scale.yMin + 11;
  view.box(at(cx + 19, (top + bulbY) / 2 + 2, -15), [64, bulbY - top + 24, 8], '#1e3a5f', { bias: -2000 });
  view.line([at(cx, bulbY), at(cx, heightOf(scale, celsius))], COLORS.liquid, 5, { bias: -10 });
  view.ball(at(cx, bulbY), 10, COLORS.liquid);
  column(view, cx, bulbY - 8, top, 5, '#e2e8f0', { opacity: 0.3, bias: 10 });
}

export interface ScaleMarks {
  /** Tick step in degrees of the drawn scale. */
  step: number;
  /** Conversions between the drawn scale and Celsius. */
  toCelsius(reading: number): number;
  fromCelsius(celsius: number): number;
  /** Readings at the two fixed points with the text shown there. */
  fixedPoints: { reading: number; text: string }[];
}

/** Tick marks right of a tube at round readings; labels too close to a fixed point are left out in favour of the fixed point. */
export function scaleMarks(view: View3d, space: StageSpace, cx: number, scale: HeightScale, marks: ScaleMarks): void {
  const { mark, text } = space;
  const lo = marks.fromCelsius(scale.min);
  const hi = marks.fromCelsius(scale.max);
  const fixedY = marks.fixedPoints.map((p) => heightOf(scale, marks.toCelsius(p.reading)));
  for (let k = Math.ceil(lo / marks.step - 1e-9); k * marks.step <= hi + 1e-9; k++) {
    const y = heightOf(scale, marks.toCelsius(k * marks.step));
    mark(view, cx + 7, y, cx + 12, y, COLORS.other, 1);
    if (fixedY.every((f) => Math.abs(f - y) >= 12)) text(view, 'ts-muted', cx + 15, y + 3.7, short(k * marks.step));
  }
  marks.fixedPoints.forEach((p, i) => {
    mark(view, cx + 6, fixedY[i], cx + 13, fixedY[i], COLORS.fixedPoint, 1.8);
    text(view, 'ts-text', cx + 15, fixedY[i] + 3.7, p.text, 'start', COLORS.fixedPoint);
  });
}

/** Horizontal guide lines of the two fixed points with their names at the left edge, plus the line at the liquid level. */
export function guides(view: View3d, space: StageSpace, scale: HeightScale, x0: number, x1: number, celsius: number, ice: number, boiling: number): void {
  const { mark, text } = space;
  // the liquid level goes first, so the dashed fixed-point lines stay visible on top of it at 0 and 100 deg C
  const level = heightOf(scale, celsius);
  mark(view, x0, level, x1, level, COLORS.level);
  const names: [number, string, string][] = [
    [boiling, 'air', 'mendidih'],
    [ice, 'es', 'melebur'],
  ];
  for (const [t, first, second] of names) {
    const y = heightOf(scale, t);
    mark(view, x0, y, x1, y, COLORS.fixedPoint, 1, '3 3');
    text(view, 'ts-muted', x0 - 4, y - 2, first, 'end', COLORS.fixedPoint);
    text(view, 'ts-muted', x0 - 4, y + 9, second, 'end', COLORS.fixedPoint);
  }
}
