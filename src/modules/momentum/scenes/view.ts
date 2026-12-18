// Scene root and shared styles for the three momentum scenes (SVG, viewBox 0 0 400 300).
// Colors: body 1 blue, body 2 orange, impulse and force yellow.
import { formatFixed } from '../../../core/format';
import { arrowPoints, mountSvgRoot, svgEl } from '../../../core/svg';

export const COLORS = { body1: '#38bdf8', body2: '#fb923c', impulse: '#facc15', guide: '#94a3b8' };

const STYLE = `
.mo-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.mo-muted { fill: var(--c-stage-muted); font: 10.5px var(--font-body); }
.mo-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.mo-cart-text { fill: #0b1220; font: 700 10.5px var(--font-body); }
.mo-floor { stroke: var(--c-ground); stroke-width: 3; }
.mo-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.mo-dim { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.mo-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.mo-table { fill: none; stroke: var(--c-stage-muted); stroke-width: 1.5; }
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

/**
 * Circular arc of radius r around (cx, cy) from the +x direction to `angleDeg` (math convention: positive counterclockwise on
 * screen, so a positive angle bends upward). Returns '' for an angle too small to draw.
 */
export function arcPath(cx: number, cy: number, r: number, angleDeg: number): string {
  if (Math.abs(angleDeg) < 0.5 || Math.abs(angleDeg) > 179.5) return '';
  const a = angleDeg;
  const rad = (a * Math.PI) / 180;
  const x = cx + r * Math.cos(rad);
  const y = cy - r * Math.sin(rad);
  return `M ${(cx + r).toFixed(1)} ${cy.toFixed(1)} A ${r} ${r} 0 0 ${a > 0 ? 0 : 1} ${x.toFixed(1)} ${y.toFixed(1)}`;
}

/** Point at distance r from (cx, cy) in the direction of `angleDeg` (math convention, screen y grows downward). */
export function polarPoint(cx: number, cy: number, r: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) };
}

/** An arrow whose tip is pulled back (same direction) so that the arrow, wings included, stays inside the 400x300 stage. */
export function arrowInStage(x0: number, y0: number, x1: number, y1: number, thickness = 5): string {
  const pad = 8;
  const dx = x1 - x0;
  const dy = y1 - y0;
  let f = 1;
  if (dx > 0) f = Math.min(f, (400 - pad - x0) / dx);
  if (dx < 0) f = Math.min(f, (pad - x0) / dx);
  if (dy > 0) f = Math.min(f, (300 - pad - y0) / dy);
  if (dy < 0) f = Math.min(f, (pad - y0) / dy);
  f = Math.max(0, f);
  return arrowPoints(x0, y0, x0 + dx * f, y0 + dy * f, thickness);
}

/** A small expanding ring drawn at (cx, cy) while a collision just happened; `u` runs 0..1 over the flash, outside that it hides. */
export function createFlash(): { el: SVGCircleElement; set(cx: number, cy: number, u: number): void } {
  const el = svgEl('circle', { fill: 'none', stroke: COLORS.impulse, 'stroke-width': 3, opacity: 0 });
  return {
    el,
    set(cx, cy, u) {
      if (u <= 0 || u >= 1) {
        el.setAttribute('opacity', '0');
        return;
      }
      el.setAttribute('cx', cx.toFixed(1));
      el.setAttribute('cy', cy.toFixed(1));
      el.setAttribute('r', (6 + 22 * u).toFixed(1));
      el.setAttribute('opacity', (1 - u).toFixed(2));
    },
  };
}
