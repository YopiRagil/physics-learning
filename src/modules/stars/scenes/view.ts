// Shared helpers for the star scenes: number formatting, approximate star colours, spectral classes and the peak region.
// The colours are rounded screen approximations of black-body colours, for drawing only.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import { svgEl } from '../../../core/svg';

const STYLE = `
.st-region { fill: var(--c-stage-muted); fill-opacity: 0.16; stroke: var(--c-stage-muted); stroke-opacity: 0.5; stroke-dasharray: 3 3; }
.st-glow { opacity: 0.22; }
.st-marker { fill: none; stroke: #f472b6; stroke-width: 2; }
`;

export const COLORS = {
  line: '#60a5fa',
  marker: '#f472b6',
  earth: '#38bdf8',
  sun: '#fff0e4',
  limit: '#4ade80',
};

export type StarKit = ReturnType<typeof createStarKit>;

/** The common drawing kit plus the star-specific shapes; draw order follows call order. */
export function createStarKit(host: HTMLElement, ariaLabel: string) {
  const kit = createKit(host, ariaLabel);
  // Inside the root that the kit removes on destroy.
  const style = document.createElement('style');
  style.textContent = STYLE;
  kit.layer.ownerSVGElement?.before(style);
  return {
    ...kit,
    star(cx: number, cy: number, r: number, fill: string, glow = 6) {
      kit.layer.append(svgEl('circle', { class: 'st-glow', cx, cy, r: r + glow, fill }));
      kit.circle(cx, cy, r, fill);
    },
    ring(cx: number, cy: number, r: number) {
      kit.layer.append(svgEl('circle', { class: 'st-marker', cx, cy, r }));
    },
    orbit(cx: number, cy: number, rx: number, ry: number) {
      kit.layer.append(svgEl('ellipse', { class: 'k-axis', cx, cy, rx, ry }));
    },
    region(cx: number, cy: number, rx: number, ry: number) {
      kit.layer.append(svgEl('ellipse', { class: 'st-region', cx, cy, rx, ry }));
    },
  };
}

/** Four significant digits; scientific notation outside 0.001 to 1,000,000. */
export function sig(value: number): string {
  if (value === 0) return '0';
  const rounded = Number(value.toPrecision(4));
  const size = Math.abs(rounded);
  if (size >= 1e6 || size < 1e-3) return formatSci(value, 3);
  return formatNumber(rounded, Math.max(0, 3 - Math.floor(Math.log10(size))));
}

/** Two decimals with a real minus sign. */
export function signed(value: number): string {
  return formatFixed(value, 2).replace('-', '−');
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

const COLOR_STOPS: [number, number[]][] = [
  [2500, [255, 161, 72]],
  [3000, [255, 177, 110]],
  [4000, [255, 206, 166]],
  [5000, [255, 228, 206]],
  [5800, [255, 240, 228]],
  [6500, [255, 249, 253]],
  [8000, [227, 233, 255]],
  [10000, [204, 219, 255]],
  [15000, [179, 204, 255]],
  [30000, [159, 191, 255]],
];

/** Approximate screen colour of a black body at temperature T (K). */
export function starColor(temperature: number): string {
  const t = clamp(temperature, 2500, 30000);
  const i = Math.max(1, COLOR_STOPS.findIndex(([stop]) => t <= stop));
  const [t0, c0] = COLOR_STOPS[i - 1];
  const [t1, c1] = COLOR_STOPS[i];
  const f = (t - t0) / (t1 - t0);
  return `rgb(${c0.map((c, k) => Math.round(c + (c1[k] - c) * f)).join(',')})`;
}

/** Harvard spectral class (rounded textbook boundaries) with its traditional colour name. */
export function spectralClass(temperature: number): string {
  if (temperature < 3700) return 'M (merah)';
  if (temperature < 5200) return 'K (jingga)';
  if (temperature < 6000) return 'G (kuning)';
  if (temperature < 7500) return 'F (putih kekuningan)';
  if (temperature < 10000) return 'A (putih)';
  if (temperature < 30000) return 'B (putih kebiruan)';
  return 'O (biru)';
}

/** Region of the electromagnetic spectrum of a wavelength in nm (visible taken as 380 to 750 nm). */
export function spectrumRegion(nm: number): string {
  if (nm < 380) return 'ultraungu';
  return nm <= 750 ? 'cahaya tampak' : 'inframerah';
}
