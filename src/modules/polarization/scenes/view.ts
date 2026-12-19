// Shared scene root, styles, number formats and drawing helpers for the polarization scenes (SVG, viewBox 0 0 400 300).
// Angles of polariser axes and vibration directions are measured from the vertical, turning clockwise on screen.
// Everything is positioned from plain numbers so no element can leave the stage.
import { formatFixed } from '../../../core/format';
import { mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = {
  beam: '#fde68a',
  field: '#facc15',
  polariser: '#38bdf8',
  s: '#f97316',
  p: '#60a5fa',
  bar: '#facc15',
};

const STYLE = `
.pl-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.pl-small { fill: var(--c-stage-text); font: 9.5px var(--font-body); }
.pl-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.pl-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.pl-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.pl-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.pl-dash { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.pl-curve { fill: none; stroke-width: 2; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Relative intensity (1 = incident) as a percentage with fixed decimals, e.g. 0.25 -> "25,0". */
export function pctText(fraction: number, digits = 1): string {
  return formatFixed(fraction * 100, digits);
}

/** Reflectance as a percentage with 2 decimals; a small non-zero value below 0.005 % shows as "< 0,01" (never a false 0). */
export function reflectText(fraction: number): string {
  const percent = fraction * 100;
  if (percent > 0 && percent < 0.005) return '< 0,01';
  return formatFixed(percent, 2);
}

/** Unit vector (dx, dy) on screen for a direction at `angleDeg` from the vertical, clockwise. */
function direction(angleDeg: number): [number, number] {
  const a = (angleDeg * Math.PI) / 180;
  return [Math.sin(a), -Math.cos(a)];
}

/** Double-headed arrow centred at (cx, cy) with half length `half` along `angleDeg`; empty group when `half` is tiny. */
export function doubleArrow(cx: number, cy: number, half: number, angleDeg: number, color: string = COLORS.field, width = 2): SVGGElement {
  const group = svgEl('g');
  if (half < 1) return group;
  const [dx, dy] = direction(angleDeg);
  const head = Math.min(5, half * 0.5);
  const wing = head * 0.7;
  const tipA = [cx + dx * half, cy + dy * half];
  const tipB = [cx - dx * half, cy - dy * half];
  const nx = -dy;
  const ny = dx;
  const headPoints = (tip: number[], sign: number): string =>
    [tip, [tip[0] - sign * dx * head + nx * wing, tip[1] - sign * dy * head + ny * wing], [tip[0] - sign * dx * head - nx * wing, tip[1] - sign * dy * head - ny * wing]]
      .map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`)
      .join(' ');
  group.append(
    svgEl('line', { x1: tipA[0].toFixed(1), y1: tipA[1].toFixed(1), x2: tipB[0].toFixed(1), y2: tipB[1].toFixed(1), stroke: color, 'stroke-width': width }),
    svgEl('polygon', { points: headPoints(tipA, 1), fill: color }),
    svgEl('polygon', { points: headPoints(tipB, -1), fill: color }),
  );
  return group;
}

/**
 * A polariser seen face-on: a disc of radius r with parallel lines along its transmission axis at `angleDeg` and a short
 * axis marker outside the rim. Returns a group positioned at (cx, cy).
 */
export function polariserDisc(cx: number, cy: number, r: number, angleDeg: number): SVGGElement {
  const group = svgEl('g');
  group.append(svgEl('circle', { cx, cy, r, fill: 'rgba(56,189,248,0.12)', stroke: COLORS.polariser, 'stroke-width': 1.5 }));
  const [dx, dy] = direction(angleDeg);
  const nx = -dy;
  const ny = dx;
  const spacing = Math.max(3, r / 3.5);
  for (let k = -Math.floor((r - 1) / spacing); k * spacing < r - 1; k += 1) {
    const offset = k * spacing;
    const halfChord = Math.sqrt(Math.max(0, r * r - offset * offset)) - 1.5;
    if (halfChord < 1) continue;
    const mx = cx + nx * offset;
    const my = cy + ny * offset;
    group.append(svgEl('line', {
      x1: (mx + dx * halfChord).toFixed(1), y1: (my + dy * halfChord).toFixed(1),
      x2: (mx - dx * halfChord).toFixed(1), y2: (my - dy * halfChord).toFixed(1),
      stroke: COLORS.polariser, 'stroke-width': 0.8, opacity: 0.7,
    }));
  }
  // axis marker: short ticks just outside the rim on both ends of the transmission axis
  for (const sign of [1, -1]) {
    group.append(svgEl('line', {
      x1: (cx + sign * dx * (r + 1)).toFixed(1), y1: (cy + sign * dy * (r + 1)).toFixed(1),
      x2: (cx + sign * dx * (r + 5)).toFixed(1), y2: (cy + sign * dy * (r + 5)).toFixed(1),
      stroke: COLORS.polariser, 'stroke-width': 2,
    }));
  }
  return group;
}
