// Shared colours and the graph frame for the spectroscopy scenes.
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { metal: '#64748b', glass: '#7dd3fc', screen: '#334155', good: '#4ade80', warn: '#fb923c', idle: '#cbd5e1', hot: '#fde68a', gauss: '#38bdf8', lorentz: '#fb923c', away: '#f87171', toward: '#60a5fa' };
/** Look of a glowing tube to the eye: a rough impression, not computed from the lines. */
export const TUBE = { h: '#f472b6', he: '#fdba74', na: '#fbbf24', ne: '#fb6a3c', hg: '#93c5fd' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

/** Screen colours for wavelengths in nm, light enough to read on the dark stage: an approximation. */
const HUES: [number, number[]][] = [[400, [167, 120, 250]], [450, [90, 125, 255]], [490, [56, 208, 240]], [530, [74, 222, 128]], [580, [253, 224, 71]], [610, [251, 146, 60]], [650, [248, 80, 80]], [720, [200, 45, 45]]];
export function waveColor(nm: number): string {
  const at = Math.min(720, Math.max(400, nm));
  const k = Math.max(1, HUES.findIndex(([edge]) => at <= edge));
  const [[from, a], [to, b]] = [HUES[k - 1], HUES[k]];
  return `#${a.map((part, i) => Math.round(part + ((b[i] - part) * (at - from)) / (to - from)).toString(16).padStart(2, '0')).join('')}`;
}
export const colorName = (nm: number) => (nm < 440 ? 'ungu' : nm < 490 ? 'biru' : nm < 510 ? 'biru-hijau' : nm < 565 ? 'hijau' : nm < 590 ? 'kuning' : nm < 625 ? 'jingga' : 'merah');

export const fraction = (x: number) => x - Math.floor(x);
/** Fixed random-looking number 0..1 for item k. */
export const hash = (k: number) => fraction(Math.sin(k * 12.9898 + 4.1) * 43758.5453);
