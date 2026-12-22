// Shared helpers for the black-hole scenes: a stage (scene-kit) with text that supports subscripts, dashed circles and arrows,
// and number formatting with four significant digits.
import { formatFixed, formatSci } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import { arrowPoints, svgEl } from '../../../core/svg';

export const COLORS = {
  horizon: '#f97316',
  photon: '#facc15',
  orbit: '#4ade80',
  observer: '#f472b6',
  light: '#fde047',
  rocket: '#38bdf8',
  near: '#fb923c',
  far: '#60a5fa',
  trapped: '#f87171',
  hole: '#000000',
};

const STYLE = `
.bh-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.bh-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.bh-strong { fill: var(--c-stage-text); font: 700 12px var(--font-body); }
.bh-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

type TextClass = 'bh-text' | 'bh-muted' | 'bh-strong';

export function createStage(host: HTMLElement, ariaLabel: string) {
  const kit = createKit(host, ariaLabel);
  const style = document.createElement('style');
  style.textContent = STYLE;
  // Inside the kit's own root, so kit.destroy() removes it too.
  kit.layer.ownerSVGElement?.parentElement?.prepend(style);
  return {
    ...kit,
    /** Text with subscripts written as "_{...}". */
    label(x: number, y: number, content: string, cls: TextClass = 'bh-text', anchor: 'start' | 'middle' | 'end' = 'start', fill?: string) {
      const attrs: Record<string, string | number> = { class: `${cls} bh-halo`, x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor };
      if (fill) attrs.style = `fill:${fill}`;
      const text = svgEl('text', attrs);
      let lowered = false;
      content.split(/_\{([^}]*)\}/).forEach((part, i) => {
        if (i % 2 === 1) {
          text.append(svgEl('tspan', { 'font-size': '75%', dy: 3 }, part));
          lowered = true;
        } else if (part) {
          // A leading space after a subscript may be collapsed: keep it as a no-break space.
          text.append(lowered ? svgEl('tspan', { dy: -3 }, part.replace(/^ /, '\u00a0')) : part);
          lowered = false;
        }
      });
      kit.layer.append(text);
    },
    ring(cx: number, cy: number, r: number, stroke: string, dash?: string, width = 1.5) {
      const attrs: Record<string, string | number> = { cx, cy, r: r.toFixed(2), fill: 'none', stroke, 'stroke-width': width };
      if (dash) attrs['stroke-dasharray'] = dash;
      kit.layer.append(svgEl('circle', attrs));
    },
    arrow(x0: number, y0: number, x1: number, y1: number, fill: string, thickness = 3) {
      kit.layer.append(svgEl('polygon', { points: arrowPoints(x0, y0, x1, y1, thickness), fill }));
    },
  };
}

/** Four significant digits (whole numbers from 1,000 up); scientific notation from a million up and below 0.001. */
export function sig4(value: number): string {
  const abs = Math.abs(value);
  if (abs === 0) return '0';
  if (abs >= 1e6 || abs < 1e-3) return formatSci(value, 3);
  return formatFixed(value, Math.max(0, 3 - Math.floor(Math.log10(abs))));
}

/** A length in metres shown in mm, m or km. */
export function lengthParts(metres: number): { value: string; unit: string } {
  if (metres < 1) return { value: sig4(metres * 1000), unit: 'mm' };
  if (metres < 1000) return { value: sig4(metres), unit: 'm' };
  return { value: sig4(metres / 1000), unit: 'km' };
}

export function lengthText(metres: number): string {
  const { value, unit } = lengthParts(metres);
  return `${value} ${unit}`;
}
