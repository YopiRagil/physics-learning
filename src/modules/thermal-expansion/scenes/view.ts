// Shared drawing helpers for the thermal expansion scenes (SVG, viewBox 0 0 400 300): text with subscripts and a halo, and number
// formatting (Indonesian decimals, real minus sign, explicit plus sign for changes, a chosen number of significant digits).
import { formatFixed } from '../../../core/format';
import { arc } from '../../../core/picture3d';
import { mountSvgRoot, setSvgText, svgEl } from '../../../core/svg';
import { shade, type Camera, type PaintOptions, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = {
  before: '#94a3b8',
  hot: '#fb923c',
  cold: '#38bdf8',
  same: '#4ade80',
  curve: '#facc15',
  point: '#f472b6',
  glass: '#cbd5e1',
  container: '#4ade80',
};

const STYLE = `
.te-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.te-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.te-strong { fill: var(--c-stage-text); font: 700 11px var(--font-body); }
.te-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.te-axis { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.8; fill: none; }
.te-tick { stroke: var(--c-stage-muted); stroke-width: 1; opacity: 0.25; }
.te-guide { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.te-curve { fill: none; stroke-width: 2.2; stroke-linejoin: round; stroke-linecap: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** SVG number attribute with two decimals. */
export const px = (value: number): string => value.toFixed(2);

/** Colour of the "after" state: warm when heated, cool when cooled, green when nothing changes. */
export function changeColor(deltaT: number): string {
  return deltaT > 0 ? COLORS.hot : deltaT < 0 ? COLORS.cold : COLORS.same;
}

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
  const attrs: Record<string, string | number> = { class: `${cls} te-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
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

/**
 * Solid (or, with an opacity, see-through) body of revolution about an axis through `center`. The profile lists the place along
 * the axis and the radius there, px. Long strips keep the number of shapes small.
 */
export function revolve(view: View3d, center: Vec3, axis: 'x' | 'y', profile: [along: number, radius: number][], color: string, options: PaintOptions = {}): void {
  const strips = 16;
  const point = ([along, radius]: [number, number], angle: number): Vec3 => {
    const [c, s] = [radius * Math.cos(angle), radius * Math.sin(angle)];
    return axis === 'y' ? [center[0] + c, center[1] + along, center[2] + s] : [center[0] + along, center[1] + s, center[2] + c];
  };
  for (let i = 0; i < strips; i += 1) {
    const [a0, a1] = [(2 * Math.PI * i) / strips, (2 * Math.PI * (i + 1)) / strips];
    // light from above and the left
    const light = axis === 'y' ? 0.8 - 0.3 * Math.cos((a0 + a1) / 2) : 0.8 + 0.35 * Math.sin((a0 + a1) / 2);
    view.face([...profile.map((p) => point(p, a0)), ...profile.map((p) => point(p, a1)).reverse()], shade(color, light), options);
  }
}

/** SVG path data through the points. */
export function pathOf(points: [number, number][]): string {
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${px(x)} ${px(y)}`).join(' ');
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** A change with an explicit sign, e.g. "+0,480" or "−0,920"; exactly "0" when nothing changes. */
export function signed(value: number, digits: number): string {
  if (value === 0) return '0';
  return value > 0 ? `+${fixed(value, digits)}` : fixed(value, digits);
}

/** A number for use as a factor in a formula: negative values get parentheses, with the unit inside. */
export function factor(text: string, unit: string): string {
  return text.startsWith('−') ? `(${text} ${unit})` : `${text} ${unit}`;
}

/** Decimals that give `n` significant digits for a positive value (judged again after rounding, so 9.9996 -> "10,00"). */
function sigDigits(value: number, n: number): number {
  const digitsFor = (v: number) => Math.max(0, n - 1 - Math.floor(Math.log10(v)));
  const d = digitsFor(value);
  return digitsFor(Math.round(value * 10 ** d) / 10 ** d);
}

/** `n` significant digits (default 4) with a real minus sign. */
export function sig(value: number, n = 4): string {
  if (value === 0 || !Number.isFinite(value)) return formatFixed(value, 0);
  return fixed(value, sigDigits(Math.abs(value), n));
}

/** Expansion coefficient of a solid as shown, e.g. 12e-6 -> "12 × 10⁻⁶". */
export function alphaText(alpha: number): string {
  return `${fixed(alpha * 1e6, 0)} × 10⁻⁶`;
}
