// Shared drawing helpers for the air pressure scenes (SVG, viewBox 0 0 400 300): liquids with their names and colours, text with
// subscripts and a halo, a 3D space with glass tubes and dimension lines, and number formatting (Indonesian decimals, real minus sign).
import { DENSITY, type LiquidKey } from '../../../core/physics/air-pressure';
import { formatFixed } from '../../../core/format';
import { arc } from '../../../core/picture3d';
import { mountSvgRoot, setSvgText, svgEl } from '../../../core/svg';
import type { Camera, PaintOptions, Vec3, View3d } from '../../../core/view3d';

export interface LiquidInfo {
  name: string;
  /** Density, kg/m^3. */
  rho: number;
  /** Same colours as the liquids of the fluid statics module (core/physics/constants.ts). */
  color: string;
}

export const LIQUIDS: Record<LiquidKey, LiquidInfo> = {
  water: { name: 'air', rho: DENSITY.water, color: '#38bdf8' },
  oil: { name: 'minyak zaitun', rho: DENSITY.oil, color: '#eab308' },
  mercury: { name: 'raksa', rho: DENSITY.mercury, color: '#a8b3c4' },
};

export function liquidOf(value: string | number): LiquidKey {
  return value === 'water' || value === 'oil' ? value : 'mercury';
}

export const COLORS = {
  air: '#fb923c',
  gas: '#a78bfa',
  level: '#4ade80',
  mark: '#94a3b8',
};

const STYLE = `
.ap-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ap-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.ap-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.ap-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

const GLASS = '#cbd5e1';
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

  /** Vertical dimension line with end ticks (no label). */
  function dimension(view: View3d, x: number, y1: number, y2: number): void {
    mark(view, x, y1, x, y2, COLORS.mark);
    mark(view, x - 3, y1, x + 3, y1, COLORS.mark);
    mark(view, x - 3, y2, x + 3, y2, COLORS.mark);
  }

  return { camera, at, column, glass, mark, text, dimension };
}

/** SVG number attribute with one decimal. */
const px = (value: number): string => value.toFixed(1);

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
  const attrs: Record<string, string | number> = { class: `${cls} ap-halo`, x: px(x), y: px(y), 'text-anchor': anchor };
  if (fill) attrs.style = `fill:${fill}`;
  const text = svgEl('text', attrs);
  setSvgText(text, content);
  layer.append(text);
}

/** Fixed decimals with a real minus sign. */
export function fixed(value: number, digits: number): string {
  return formatFixed(value, digits).replace('-', '−');
}

/** Four significant digits of a positive value (judged again after rounding, so 9.9996 -> "10,00"). */
export function sig4(value: number): string {
  if (!(value > 0)) return fixed(value, 0);
  const digitsFor = (v: number) => Math.max(0, 3 - Math.floor(Math.log10(v)));
  const d = digitsFor(value);
  return fixed(value, digitsFor(Math.round(value * 10 ** d) / 10 ** d));
}

export const ROUNDING_NOTE = 'Semua hasil dihitung dari angka sebelum dibulatkan, jadi digit terakhir bisa sedikit berbeda bila kamu mengalikan angka di layar.';
