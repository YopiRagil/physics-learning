// Shared colours, fixed scattered points and small motions for the osmosis scenes.
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { water: '#38bdf8', sugar: '#fbbf24', salt: '#fb923c', membrane: '#c084fc', glass: '#94a3b8', steel: '#64748b', cell: '#22c55e', good: '#4ade80', warn: '#fb923c', press: '#f87171' };

const part = (x: number) => x - Math.floor(x);
export const fraction = part;
const hash = (n: number) => part(Math.sin(n) * 43758.5453);
/** k-th point of a fixed random-looking sequence, each coordinate 0..1. */
export const scattered = (k: number): [number, number, number] => [hash(k * 12.9898 + 1), hash(k * 78.233 + 2), hash(k * 37.719 + 3)];
/** Back-and-forth motion between 0 and 1, one round trip per unit. */
export const bounce = (u: number): number => Math.abs(2 * part(u) - 1);
/** Point k wandering through the unit box at time t. */
export function wander(k: number, t: number, speed = 0.12): [number, number, number] {
  const [a, b, c] = scattered(k);
  return [bounce(a + t * speed * (0.7 + b)), bounce(b + t * speed * (0.7 + c)), bounce(c + t * speed * (0.7 + a))];
}
