// Shared scene root, styles and drawing helpers for the optical-instruments scenes (SVG, viewBox 0 0 400 300).
// Lenses, rays and images are schematic: thin ideal lenses, paraxial rays, small-angle approximation. Rays that run off
// the picture are clipped to the stage so no element leaves the 400x300 viewBox.
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  lens: '#7dd3fc',
  ray1: '#facc15',
  ray2: '#4ade80',
  ray3: '#f472b6',
  object: '#e2e8f0',
  image: '#fb923c',
  focus: '#cbd5e1',
  moon: '#fde68a',
};

const STYLE = `
.oi-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.oi-small { fill: var(--c-stage-text); font: 9.5px var(--font-body); }
.oi-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.oi-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.oi-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.oi-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.oi-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): ReturnType<typeof mountSvgRoot> {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/**
 * Clips the segment (x0,y0)-(x1,y1) to the stage rectangle (Liang-Barsky), or returns null when nothing is left.
 */
export function clipSegment(x0: number, y0: number, x1: number, y1: number, pad = 3): [number, number, number, number] | null {
  const dx = x1 - x0;
  const dy = y1 - y0;
  let t0 = 0;
  let t1 = 1;
  const edges: [number, number][] = [[-dx, x0 - pad], [dx, 400 - pad - x0], [-dy, y0 - pad], [dy, 300 - pad - y0]];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return null;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return null;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return null;
        if (r < t1) t1 = r;
      }
    }
  }
  return [x0 + t0 * dx, y0 + t0 * dy, x0 + t1 * dx, y0 + t1 * dy];
}

/** A ray segment clipped to the stage, appended to `layer`; dashed segments are virtual (back-extensions). */
export function ray(layer: SVGGElement, color: string, x0: number, y0: number, x1: number, y1: number, dashed = false): void {
  const seg = clipSegment(x0, y0, x1, y1);
  if (!seg) return;
  const attrs: Record<string, string | number> = {
    x1: seg[0].toFixed(1), y1: seg[1].toFixed(1), x2: seg[2].toFixed(1), y2: seg[3].toFixed(1),
    stroke: color, 'stroke-width': dashed ? 1.2 : 1.6, opacity: dashed ? 0.8 : 0.95,
  };
  if (dashed) attrs['stroke-dasharray'] = '4 3';
  layer.append(svgEl('line', attrs));
}

/** A thin convex lens drawn as a lens-shaped outline centred at (x, axisY) with half-height `half`. */
export function convexLens(x: number, axisY: number, half: number, bulge = 7): SVGPathElement {
  const top = axisY - half;
  const bottom = axisY + half;
  return svgEl('path', {
    d: `M ${x} ${top} Q ${x + bulge * 2} ${axisY} ${x} ${bottom} Q ${x - bulge * 2} ${axisY} ${x} ${top} Z`,
    fill: 'rgba(125,211,252,0.18)', stroke: COLORS.lens, 'stroke-width': 1.5,
  });
}

/**
 * A vertical arrow standing on the axis at x from axisY to tipY (an image below the axis has tipY > axisY).
 * Very small arrows are still drawn as a short line so the position stays visible.
 */
export function uprightArrow(x: number, axisY: number, tipY: number, color: string, dashed = false): SVGGElement {
  const group = svgEl('g');
  const length = Math.abs(tipY - axisY);
  const dir = tipY < axisY ? -1 : 1;
  const head = Math.min(6, length * 0.45);
  const attrs: Record<string, string | number> = { x1: x, y1: axisY, x2: x, y2: tipY.toFixed(1), stroke: color, 'stroke-width': 2 };
  if (dashed) attrs['stroke-dasharray'] = '3 2';
  group.append(svgEl('line', attrs));
  if (head >= 1.5) {
    const neck = tipY - dir * head;
    group.append(svgEl('polygon', {
      points: `${x},${tipY.toFixed(1)} ${(x - head * 0.6).toFixed(1)},${neck.toFixed(1)} ${(x + head * 0.6).toFixed(1)},${neck.toFixed(1)}`,
      fill: dashed ? 'none' : color, stroke: color, 'stroke-width': 1,
    }));
  }
  return group;
}

/** Small focal-point mark (dot and label) on the axis; nothing when it falls outside the stage. */
export function focusMark(layer: SVGGElement, x: number, axisY: number, label: string, below = true): void {
  if (x < 6 || x > 394) return;
  layer.append(
    svgEl('circle', { cx: x.toFixed(1), cy: axisY, r: 2.5, fill: COLORS.focus }),
    svgEl('text', { class: 'oi-small oi-halo', x: x.toFixed(1), y: below ? axisY + 14 : axisY - 7, 'text-anchor': 'middle' }, label),
  );
}

/** A simple side-view eye (pupil facing left) centred at (x, y). */
export function eye(x: number, y: number): SVGGElement {
  const group = svgEl('g');
  group.append(
    svgEl('path', { d: `M ${x - 9} ${y} Q ${x} ${y - 11} ${x + 9} ${y - 6} L ${x + 9} ${y + 6} Q ${x} ${y + 11} ${x - 9} ${y} Z`, fill: 'none', stroke: COLORS.object, 'stroke-width': 1.3 }),
    svgEl('circle', { cx: x - 3, cy: y, r: 2.6, fill: COLORS.object }),
  );
  return group;
}

/** Sets the content of an SVG <text>, drawing every `_xx` (lowercase letters) as a subscript, e.g. 'f_ob = 100 cm'. */
export function setSubText(el: SVGTextElement, text: string): SVGTextElement {
  el.replaceChildren();
  const parts = text.split(/_([a-z]+)/);
  parts.forEach((part, i) => {
    if (i % 2 === 0) {
      if (part) el.append(svgEl('tspan', { dy: i === 0 ? 0 : -3 }, part.replace(/^ /, '\u00a0')));
    } else {
      el.append(svgEl('tspan', { 'font-size': '75%', dy: 3 }, part));
    }
  });
  return el;
}
