// Shared scene root, styles, number formats and light colors for the diffraction scenes (SVG, viewBox 0 0 400 300).
// Everything is positioned from plain numbers so no element can leave the stage.
import { lightRgb } from '../../../core/color';
import { formatNumber } from '../../../core/format';
import { visibleColor } from '../../../core/physics/em';
import { mountSvgRoot, svgEl } from '../../../core/svg';

const STYLE = `
.df-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.df-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.df-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.df-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
.df-axis { stroke: var(--c-stage-muted); stroke-width: 1; fill: none; }
.df-dash { stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
.df-wall { fill: #64748b; }
.df-curve { fill: none; stroke-width: 2; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): { root: HTMLDivElement; svg: SVGSVGElement } {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Approximate display color of visible light of wavelength nm as a CSS color (only an approximation). */
export function lightCss(nm: number, alpha = 1): string {
  const [r, g, b] = lightRgb(nm);
  return alpha === 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha})`;
}

/** Color name of light of wavelength nm (em.visibleColor), or the region name outside 380 to 750 nm. */
export function colorName(nm: number): string {
  return visibleColor(nm * 1e-9) ?? (nm < 380 ? 'ultraungu' : 'inframerah');
}

/** Wavelength in nm as shown on screen: 1 decimal below 1000 nm, none from 1000 nm, e.g. 354.67 -> "354,7", 1064 -> "1.064". */
export function nmText(nm: number): string {
  return formatNumber(nm, nm < 1000 ? 1 : 0);
}

/** Horizontal strip of the visible spectrum (380 to 750 nm) with approximate colors, from x0 to x1 at y. */
export function spectrumStrip(x0: number, x1: number, y: number, height: number, opacity: number): SVGGElement {
  const group = svgEl('g');
  const xOf = (nm: number): number => x0 + ((nm - 380) / (750 - 380)) * (x1 - x0);
  for (let nm = 380; nm < 750; nm += 5) {
    group.append(svgEl('rect', { x: xOf(nm).toFixed(1), y, width: (xOf(nm + 5) - xOf(nm) + 0.4).toFixed(1), height, fill: lightCss(nm + 2.5), opacity }));
  }
  return group;
}
