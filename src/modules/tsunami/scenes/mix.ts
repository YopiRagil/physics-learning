/** Colour between two "#rrggbb" colours; share 0 gives the first and 1 the second. */
export function mix(from: string, to: string, share: number): string {
  const f = Math.min(1, Math.max(0, share));
  const part = (hex: string, i: number) => Number.parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `#${[0, 1, 2].map((i) => Math.round(part(from, i) + (part(to, i) - part(from, i)) * f).toString(16).padStart(2, '0')).join('')}`;
}
