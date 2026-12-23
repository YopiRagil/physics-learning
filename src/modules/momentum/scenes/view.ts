// Scene root and shared styles for the three momentum scenes (SVG, viewBox 0 0 400 300).
// Colors: body 1 blue, body 2 orange, impulse and force yellow.
import { formatFixed } from '../../../core/format';
import { mountSvgRoot } from '../../../core/svg';

export const COLORS = { body1: '#38bdf8', body2: '#fb923c', impulse: '#facc15', guide: '#94a3b8', ground: '#475569' };

const STYLE = `
.mo-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.mo-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.mo-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.mo-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.mo-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string) {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Direction in degrees from +x (positive counterclockwise, null = at rest) as words, e.g. "30,0° ke atas". */
export function directionText(angleDeg: number | null): string {
  if (angleDeg === null) return 'diam';
  const magnitude = Math.abs(angleDeg);
  if (magnitude < 0.05) return '0° (lurus ke depan)';
  if (magnitude > 179.95) return '180° (berbalik arah)';
  return `${formatFixed(magnitude, 1)}° ${angleDeg > 0 ? 'ke atas' : 'ke bawah'}`;
}

/** World x (px from the middle) of an arrow tip, pulled back so the arrow stays on the stage. */
export const insideStage = (x: number): number => Math.min(190, Math.max(-190, x));
