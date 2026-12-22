// Shared scene root, styles and drawing helpers for the eye scenes (SVG, viewBox 0 0 400 300).
// The eye is a "reduced eye": one lens at a fixed 17 mm from the retina, drawn much larger than scale. Distances to the
// left of the eye use a logarithmic scale. Inside the eye the shift of the focal point from the retina is exaggerated
// (a fixed number of pixels per millimetre) so a shift of about 1 mm is visible; the shift itself comes from imageDistance().
import { formatFixed, formatNumber } from '../../../core/format';
import { RETINA_DISTANCE, lensPower } from '../../../core/physics/eye';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  lens: '#7dd3fc',
  glasses: '#c4b5fd',
  ray: '#facc15',
  object: '#e2e8f0',
  image: '#fb923c',
  retina: '#f472b6',
  clear: '#4ade80',
  blurred: '#f87171',
  band: 'rgba(74,222,128,0.13)',
  tooNear: 'rgba(248,113,113,0.14)',
};

const STYLE = `
.ey-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ey-small { fill: var(--c-stage-text); font: 9.5px var(--font-body); }
.ey-muted { fill: var(--c-stage-muted); font: 9.5px var(--font-body); }
.ey-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.ey-state { font: 700 12px var(--font-body); }
.ey-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.ey-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): ReturnType<typeof mountSvgRoot> {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Signed dioptre text with an explicit sign and a true minus, e.g. '+60,8', '−2,00'; a value that rounds to zero shows unsigned zero. */
export function signedDiopter(power: number, digits = 2): string {
  if (Math.round(Math.abs(power) * 10 ** digits) === 0) return formatFixed(0, digits);
  return `${power > 0 ? '+' : '−'}${formatFixed(Math.abs(power), digits)}`;
}

/** Logarithmic distance scale: maps a distance in cm to an x position between x0 (minCm) and x1 (maxCm); x0 > x1 puts near objects on the right, next to the eye. */
export function logScale(minCm: number, maxCm: number, x0: number, x1: number): (cm: number) => number {
  const span = Math.log10(maxCm / minCm);
  return (cm: number) => {
    const clamped = Math.min(maxCm, Math.max(minCm, cm));
    return x0 + ((x1 - x0) * Math.log10(clamped / minCm)) / span;
  };
}

/** Draws the tick marks and labels of a log scale on a line at y. */
export function drawScale(layer: SVGGElement, toX: (cm: number) => number, ticks: number[], y: number, x0: number, x1: number): void {
  layer.append(svgEl('line', { class: 'ey-axis', x1: x0, y1: y, x2: x1, y2: y }));
  for (const t of ticks) {
    const x = toX(t);
    layer.append(
      svgEl('line', { class: 'ey-axis', x1: x.toFixed(1), y1: y - 3, x2: x.toFixed(1), y2: y + 3 }),
      svgEl('text', { class: 'ey-muted', x: x.toFixed(1), y: y + 13, 'text-anchor': 'middle' }, String(t)),
    );
  }
  layer.append(svgEl('text', { class: 'ey-muted', x: Math.max(x0, x1) + 8, y: y + 13 }, 'cm'));
}

/** A ray segment appended to `layer`; dashed segments are back-extensions (virtual rays). */
export function ray(layer: SVGGElement, x0: number, y0: number, x1: number, y1: number, dashed = false, color = COLORS.ray): void {
  const attrs: Record<string, string | number> = {
    x1: x0.toFixed(1), y1: y0.toFixed(1), x2: x1.toFixed(1), y2: y1.toFixed(1),
    stroke: color, 'stroke-width': dashed ? 1.1 : 1.5, opacity: dashed ? 0.75 : 0.95,
  };
  if (dashed) attrs['stroke-dasharray'] = '4 3';
  layer.append(svgEl('line', attrs));
}

export interface EyeGeometry {
  /** x of the eye lens */
  lensX: number;
  /** x of the retina */
  retinaX: number;
  axisY: number;
  /** half-height of the eye lens */
  lensHalf: number;
  /** horizontal and vertical radii of the eyeball outline */
  rx: number;
  ry: number;
  /** drawn pixels per millimetre of focal shift from the retina (exaggerated) */
  pxPerMm: number;
}

/** Eyeball outline, retina line and an eye lens whose bulge grows with the eye's power (dioptre). */
export function drawEye(layer: SVGGElement, g: EyeGeometry, eyePower: number): void {
  const cx = (g.lensX + g.retinaX) / 2;
  const relaxed = lensPower(RETINA_DISTANCE);
  const bulge = Math.min(14, 5 + Math.max(0, eyePower - relaxed) * 0.9);
  const top = g.axisY - g.lensHalf;
  const bottom = g.axisY + g.lensHalf;
  layer.append(
    svgEl('ellipse', { cx: cx.toFixed(1), cy: g.axisY, rx: g.rx, ry: g.ry, fill: 'rgba(226,232,240,0.05)', stroke: COLORS.object, 'stroke-width': 1.3 }),
    svgEl('line', { x1: g.retinaX, y1: g.axisY - g.ry * 0.62, x2: g.retinaX, y2: g.axisY + g.ry * 0.62, stroke: COLORS.retina, 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
    svgEl('path', {
      d: `M ${g.lensX} ${top} Q ${(g.lensX + bulge).toFixed(1)} ${g.axisY} ${g.lensX} ${bottom} Q ${(g.lensX - bulge).toFixed(1)} ${g.axisY} ${g.lensX} ${top} Z`,
      fill: 'rgba(125,211,252,0.22)', stroke: COLORS.lens, 'stroke-width': 1.5,
    }),
  );
}

/** x of the drawn focal point inside the eye for an image distance `imageMetres` behind the eye lens (shift exaggerated, clamped). */
export function focusX(g: EyeGeometry, imageMetres: number): number {
  const shift = (imageMetres - RETINA_DISTANCE) * 1000 * g.pxPerMm;
  return Math.min(g.retinaX + 50, Math.max(g.lensX + 18, g.retinaX + shift));
}

/**
 * Rays inside the eye: from the lens at heights ±h toward the focal point at fx, ending on the retina, plus the central ray.
 * Returns the half-height of the light spot on the retina (0 when the rays meet on the retina).
 */
export function eyeRays(layer: SVGGElement, g: EyeGeometry, h: number, fx: number): number {
  const { lensX: lx, retinaX: rx, axisY: ay } = g;
  ray(layer, lx, ay, rx, ay);
  if (Math.abs(fx - rx) < 0.5) {
    for (const s of [-1, 1]) ray(layer, lx, ay + s * h, rx, ay);
    layer.append(svgEl('circle', { cx: rx, cy: ay, r: 3, fill: COLORS.clear }));
    return 0;
  }
  const spot = (h * Math.abs(rx - fx)) / (fx - lx);
  for (const s of [-1, 1]) {
    if (fx < rx) {
      // rays cross before the retina and spread again
      ray(layer, lx, ay + s * h, fx, ay);
      ray(layer, fx, ay, rx, ay - s * spot);
    } else {
      // the retina stops the rays before they meet; dashed lines show where they would meet
      ray(layer, lx, ay + s * h, rx, ay + s * spot);
      ray(layer, rx, ay + s * spot, fx, ay, true);
    }
  }
  layer.append(svgEl('line', {
    x1: rx, y1: (ay - spot).toFixed(1), x2: rx, y2: (ay + spot).toFixed(1), stroke: COLORS.blurred, 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.85,
  }));
  return spot;
}

/** Thin glasses lens at x: convex (positive power) or concave (negative power). */
export function glassesLens(x: number, axisY: number, half: number, converging: boolean): SVGPathElement {
  const top = axisY - half;
  const bottom = axisY + half;
  const d = converging
    ? `M ${x} ${top} Q ${x + 10} ${axisY} ${x} ${bottom} Q ${x - 10} ${axisY} ${x} ${top} Z`
    : `M ${x - 5} ${top} L ${x + 5} ${top} Q ${x - 1} ${axisY} ${x + 5} ${bottom} L ${x - 5} ${bottom} Q ${x + 1} ${axisY} ${x - 5} ${top} Z`;
  return svgEl('path', { d, fill: 'rgba(196,181,253,0.22)', stroke: COLORS.glasses, 'stroke-width': 1.4 });
}

/** Where the focal point inside the eye lies, as learner text. */
export function focusPlace(imageMetres: number): string {
  if (Math.abs(imageMetres - RETINA_DISTANCE) < 1e-7) return 'tepat di retina';
  return imageMetres < RETINA_DISTANCE ? 'di depan retina' : 'di belakang retina';
}

/** Image distance inside the eye in mm (2 decimals). */
export function mmText(imageMetres: number): string {
  return formatFixed(imageMetres * 1000, 2);
}

/**
 * Signed image distance of a glasses lens (from imageDistance, m) as learner text in cm: a negative value is a virtual image in
 * front of the lens, a positive one a real image behind it, Infinity an image at infinity.
 */
export function imageText(imageMetres: number): { signed: string; place: string } {
  if (!Number.isFinite(imageMetres)) return { signed: 'tak hingga', place: 'di tak hingga (benda di titik fokus)' };
  const cm = formatNumber(Math.abs(imageMetres) * 100, 1);
  return imageMetres < 0
    ? { signed: `−${cm} cm`, place: `maya, ${cm} cm di depan lensa` }
    : { signed: `${cm} cm`, place: `nyata, ${cm} cm di belakang lensa` };
}

/** Sets a 'jelas' / 'kabur' state label. */
export function setState(el: SVGTextElement, clear: boolean): void {
  el.textContent = clear ? 'jelas' : 'kabur';
  el.setAttribute('fill', clear ? COLORS.clear : COLORS.blurred);
}
