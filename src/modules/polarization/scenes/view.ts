// Shared scene root, styles, number formats and drawing helpers for the polarization scenes (SVG, viewBox 0 0 400 300).
// Light runs along x. Angles of polariser axes and vibration directions are measured from the vertical in the plane across the
// beam, clockwise as seen along the beam (from the light source).
import { formatFixed } from '../../../core/format';
import { createPicture3d, type Picture3d } from '../../../core/picture3d';
import { mountSvgRoot } from '../../../core/svg';
import type { Camera, Vec3, View3d } from '../../../core/view3d';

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
.pl-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.pl-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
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

/** Point at `distance` from the beam at x, in the direction `angleDeg` from the vertical. */
function across(x: number, distance: number, angleDeg: number): Vec3 {
  const a = (angleDeg * Math.PI) / 180;
  return [x, distance * Math.cos(a), distance * Math.sin(a)];
}

/** Double-headed arrow centred on the beam at x with half length `half` along `angleDeg`; nothing when `half` is tiny. */
export function doubleArrow(view: View3d, x: number, half: number, angleDeg: number): void {
  if (half < 1) return;
  view.line([across(x, half - 1, angleDeg), across(x, 1 - half, angleDeg)], COLORS.field, 2, { bias: 30 });
  const head = Math.min(5, half * 0.5);
  for (const turn of [0, 180]) {
    const wing = (side: number): Vec3 => {
      const [, ny, nz] = across(x, side * head * 0.75, angleDeg + 90);
      const [, y, z] = across(x, half - head, angleDeg + turn);
      return [x, y + ny, z + nz];
    };
    view.face([across(x, half, angleDeg + turn), wing(1), wing(-1)], COLORS.field, { bias: 31 });
  }
}

/**
 * A polariser: a glass disc of radius r across the beam with parallel lines along its transmission axis at `angleDeg` and a
 * short axis marker outside the rim, on a post that stands on the bench at height `benchY`.
 */
export function polariser(view: View3d, x: number, r: number, angleDeg: number, benchY: number): void {
  const thick = r * 0.12;
  const rim = (dx: number) => Array.from({ length: 29 }, (_, i) => across(x + dx, r, (i * 360) / 28));
  view.line([[x, benchY, 0], [x, -r, 0]], '#94a3b8', 2.5, { bias: -50 });
  view.box([x, benchY + 1.5, 0], [8, 3, r * 0.8], '#64748b', { bias: -60 });
  view.face(rim(thick), COLORS.polariser, { opacity: 0.14, bias: -2, stroke: 'none' });
  view.face(rim(-thick), COLORS.polariser, { opacity: 0.12, bias: 2, stroke: 'none' });
  view.line(rim(thick), COLORS.polariser, 1, { opacity: 0.6, bias: -2 });
  view.line(rim(-thick), COLORS.polariser, 1.6, { bias: 3 });
  const spacing = Math.max(3, r / 3.5);
  for (let k = -Math.floor((r - 1) / spacing); k * spacing < r - 1; k += 1) {
    const offset = k * spacing;
    const halfChord = Math.sqrt(Math.max(0, r * r - offset * offset)) - 1.5;
    if (halfChord < 1) continue;
    const [, my, mz] = across(x, offset, angleDeg + 90);
    const [, dy, dz] = across(x, halfChord, angleDeg);
    view.line([[x - thick, my + dy, mz + dz], [x - thick, my - dy, mz - dz]], COLORS.polariser, 0.9, { opacity: 0.8, bias: 4 });
  }
  // axis marker: short ticks just outside the rim on both ends of the transmission axis
  for (const turn of [0, 180]) view.line([across(x, r + 1, angleDeg + turn), across(x, r + 6, angleDeg + turn)], COLORS.polariser, 2.4, { bias: 4 });
}

const FIRST_YAW = 0.6; // far enough round the beam to see the faces of the polarisers

/** World x of a place that the first view shows at stage x. */
export const beamX = (stageX: number): number => (stageX - 200) / Math.cos(FIRST_YAW);

/** Turnable picture of a bench with things on a beam at stage height `beamY`. */
export function beamPicture(svg: SVGSVGElement, beamY: number, draw: (view: View3d) => void): Picture3d {
  const camera: Camera = { cx: 200, cy: beamY, scale: 1, yaw: FIRST_YAW, pitch: 0.08 };
  return createPicture3d(svg, camera, draw, 'pl-halo', { yaw: 0.3, pitch: [0.03, 0.09] });
}

/** Rail under the beam with its top at height `benchY`. */
export function bench(view: View3d, benchY: number): void {
  view.box([0, benchY - 3, 0], [beamX(392) - beamX(8), 6, 34], '#334155', { bias: -1000 });
}
