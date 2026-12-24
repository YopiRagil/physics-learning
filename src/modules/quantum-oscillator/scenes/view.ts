// Shared colours and small helpers of the three oscillator scenes.
import { formatNumber } from '../../../core/format';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { quantum: '#38bdf8', classical: '#fb923c', good: '#4ade80', warn: '#fb923c', mark: '#fde047', wall: '#64748b', photon: '#f472b6', spring: '#94a3b8', negative: '#f97316' };
export const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export const signed = (value: number, digits: number): string => formatNumber(value, digits).replace('-', '−');

/** Path through f from `from` to `to`, skipping points above `top`. */
export function trace(f: (x: number) => number, from: number, to: number, X: (x: number) => number, Y: (y: number) => number, top = Infinity, parts = 120): string {
  let pen = 'M';
  let d = '';
  for (let i = 0; i <= parts; i += 1) {
    const x = from + ((to - from) * i) / parts;
    const y = f(x);
    if (y > top) {
      pen = 'M';
      continue;
    }
    d += `${pen}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;
    pen = 'L';
  }
  return d;
}
