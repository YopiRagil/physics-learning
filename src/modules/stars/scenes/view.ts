// Shared helpers for the star scenes: solid stars in their exact colour, number formatting, approximate star colours, spectral classes and the peak region.
// The colours are rounded screen approximations of black-body colours, for drawing only.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { arc } from '../../../core/picture3d';
import { stage } from '../../../core/stage3d';
import { svgEl } from '../../../core/svg';
import type { Camera, Vec3, View3d } from '../../../core/view3d';

const STYLE = `
.st-region { fill: var(--c-stage-muted); fill-opacity: 0.16; stroke: var(--c-stage-muted); stroke-opacity: 0.5; stroke-dasharray: 3 3; }
.st-marker { fill: none; stroke: #f472b6; stroke-width: 2; }
`;

export const COLORS = {
  line: '#60a5fa',
  marker: '#f472b6',
  earth: '#38bdf8',
  sun: '#fff0e4',
  limit: '#4ade80',
};

export type StarStage = ReturnType<typeof createStarStage>;

/** The common 3D stage plus the star-specific shapes; `camera` is changed when the learner turns the picture. */
export function createStarStage(host: HTMLElement, ariaLabel: string, camera: Camera) {
  const { kit, view, svg } = stage(host, ariaLabel, camera);
  // Inside the root that the kit removes on destroy.
  const style = document.createElement('style');
  style.textContent = STYLE;
  svg.before(style);
  return {
    kit,
    view,
    svg,
    /**
     * A shining ball: the exact `fill` over the whole disc, a soft glow around it and, on larger balls, a thin darker rim and
     * faint circles of latitude and longitude that show how it is turned.
     */
    star(center: Vec3, r: number, fill: string, glow = 6, bias = 0) {
      view.face(facing(camera, center, r + glow), fill, { opacity: 0.22, stroke: 'none', bias: bias - 20 });
      view.face(facing(camera, center, r), fill, { stroke: 'none', bias });
      if (r < 12) return;
      const rim = facing(camera, center, r * 0.97);
      view.line([...rim, rim[0]], '#0f172a', r * 0.06, { opacity: 0.25, bias: bias + 1 });
      for (const circle of graticule(center, r * 0.94)) nearHalf(view, center, circle, '#0f172a', 0.8, 0.22, bias + 2);
    },
    ring(cx: number, cy: number, r: number) {
      kit.layer.append(svgEl('circle', { class: 'st-marker', cx, cy, r }));
    },
    region(cx: number, cy: number, rx: number, ry: number) {
      kit.layer.append(svgEl('ellipse', { class: 'st-region', cx, cy, rx, ry }));
    },
  };
}

/** Circle around `center` that always faces the viewer. */
export function facing(camera: Camera, center: Vec3, radius: number, parts = 40): Vec3[] {
  const [cy, sy, cp, sp] = [Math.cos(camera.yaw), Math.sin(camera.yaw), Math.cos(camera.pitch), Math.sin(camera.pitch)];
  return Array.from({ length: parts }, (_, i): Vec3 => {
    const a = (2 * Math.PI * i) / parts;
    const [right, up] = [radius * Math.cos(a), radius * Math.sin(a)];
    return [center[0] + right * cy + up * sy * sp, center[1] + up * cp, center[2] + right * sy - up * cy * sp];
  });
}

/** Three circles of latitude and three of longitude on a ball. */
function graticule([x, y, z]: Vec3, r: number): Vec3[][] {
  const parallels = [-0.5, 0, 0.5].map((h) => arc([x, y + h * r, z], r * Math.sqrt(1 - h * h), 0, 2 * Math.PI, 'level'));
  const meridians = [0, 1, 2].map((k) => {
    const [c, s] = [Math.cos((k * Math.PI) / 3 + 0.3), Math.sin((k * Math.PI) / 3 + 0.3)];
    return Array.from({ length: 41 }, (_, i): Vec3 => {
      const a = (Math.PI * i) / 20;
      return [x + r * Math.cos(a) * c, y + r * Math.sin(a), z + r * Math.cos(a) * s];
    });
  });
  return [...parallels, ...meridians];
}

/** Draws the part of a circle on a ball that lies on the side of the viewer. */
function nearHalf(view: View3d, center: Vec3, circle: Vec3[], color: string, width: number, opacity: number, bias: number): void {
  const middle = view.at(center).depth;
  let run: Vec3[] = [];
  const end = () => {
    view.line(run, color, width, { opacity, bias });
    run = [];
  };
  for (const p of circle) {
    if (view.at(p).depth > middle) run.push(p);
    else end();
  }
  end();
}

/** A level grid in space below the stars, which shows how the picture is turned. */
export function spaceGrid(view: View3d, x0: number, x1: number, y: number, depth: number): void {
  const step = 30;
  for (let x = x0; x <= x1 + 0.1; x += step) view.line([[x, y, -depth], [x, y, depth]], '#334155', 0.8, { bias: -5000 });
  for (let z = -depth; z <= depth + 0.1; z += depth / 2) view.line([[x0, y, z], [x1, y, z]], '#334155', 0.8, { bias: -5000 });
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
