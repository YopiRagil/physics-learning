// Shared colours and helpers for these scenes.
import type { createKit } from '../../../core/scene-kit';
import type { Box } from '../../../core/stage3d';
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, stage } from '../../../core/stage3d';

export const COLORS = { proton: '#ef4444', neutron: '#94a3b8', electron: '#38bdf8', photon: '#fde047', good: '#4ade80', warn: '#fb923c', star: '#fef08a', frame: '#475569', curve: '#fb923c', muted: '#64748b' };

/** Repeatable "random" number from 0 to 1. */
export function noise(seed: number): number {
  const s = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
}
export const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** Moves a coordinate back into -half..half. */
export const wrap = (value: number, half: number) => ((((value + half) % (2 * half)) + 2 * half) % (2 * half)) - half;

/** Color of the glow of a hot gas, only roughly. */
export function glow(kelvin: number): string {
  return kelvin > 9000 ? '#bfdbfe' : kelvin > 5200 ? '#fff1d6' : kelvin > 3600 ? '#fdba74' : '#ea7a35';
}
/** Name and drawing color of radiation with this wavelength (m). */
export function band(wavelength: number): { name: string; color: string } {
  if (wavelength < 1e-11) return { name: 'sinar gama', color: '#c084fc' };
  if (wavelength < 1e-8) return { name: 'sinar X', color: '#a78bfa' };
  if (wavelength < 3.8e-7) return { name: 'ultraungu', color: '#818cf8' };
  if (wavelength < 7.8e-7) return { name: 'cahaya tampak', color: '#fef3c7' };
  if (wavelength < 1e-3) return { name: 'inframerah', color: '#f87171' };
  return { name: 'gelombang mikro', color: '#a3a3a3' };
}

/** Edges of a box around the origin. */
export function frame(view: View3d, half: number, color = COLORS.frame): void {
  const c = (i: number): Vec3 => [i & 1 ? half : -half, i & 2 ? half : -half, i & 4 ? half : -half];
  for (let i = 0; i < 8; i += 1) for (const bit of [1, 2, 4]) if (!(i & bit)) view.line([c(i), c(i | bit)], color, 1, { bias: i === 0 ? -200 : 0 });
}

/** A photon: a short wave with its head at `head`, travelling along the unit vector `dir`. */
export function photon(view: View3d, head: Vec3, dir: Vec3, wave: number, long: number, color: string): void {
  const flat = Math.hypot(dir[0], dir[2]) || 1;
  const side: Vec3 = [(-dir[0] * dir[1]) / flat, flat, (-dir[2] * dir[1]) / flat];
  const n = Math.max(8, Math.min(40, Math.round((long / wave) * 8)));
  const tall = Math.min(4, 1.4 + wave * 0.12);
  const path = Array.from({ length: n + 1 }, (_, i): Vec3 => {
    const s = (long * i) / n;
    const off = tall * Math.sin((2 * Math.PI * s) / wave);
    return [head[0] - dir[0] * s + side[0] * off, head[1] - dir[1] * s + side[1] * off, head[2] - dir[2] * s + side[2] * off];
  });
  view.line(path, color, 1.4, { bias: 5 });
}

/** Unit vectors spread evenly over a sphere. */
export function spread(i: number, n: number): Vec3 {
  const y = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(1 - y * y);
  const angle = i * 2.399963;
  return [r * Math.cos(angle), y, r * Math.sin(angle)];
}

/** Graph with powers of ten on x (and on y when `yLog`); `xMarks` and `yMarks` hold [value, text]. */
export function logAxes(kit: ReturnType<typeof createKit>, box: Box, x: [number, number], y: [number, number], yLog: boolean, xMarks: [number, string][], yMarks: [number, string][], xName: string, yName: string) {
  const X = (value: number) => box.x + ((Math.log10(value) - x[0]) / (x[1] - x[0])) * box.width;
  const Y = (value: number) => box.y + box.height * (1 - ((yLog ? Math.log10(value) : value) - y[0]) / (y[1] - y[0]));
  kit.path(`M ${box.x} ${box.y} V ${box.y + box.height} H ${box.x + box.width}`, 'var(--c-stage-muted)', 1);
  kit.text(box.x - 20, box.y - 12, yName, 'k-muted');
  for (const [value, text] of yMarks) kit.text(box.x - 5, Y(value) + 3.5, text, 'k-muted', 'end');
  for (const [value, text] of xMarks) kit.text(X(value), box.y + box.height + 14, text, 'k-muted', 'middle');
  kit.text(box.x + box.width / 2, box.y + box.height + 28, xName, 'k-muted', 'middle');
  return { X, Y };
}
