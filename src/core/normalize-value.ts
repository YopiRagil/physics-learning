// Turn whatever a user typed into a valid slider value.
function decimalsOf(x: number): number {
  const text = String(x);
  const dot = text.indexOf('.');
  return dot < 0 ? 0 : text.length - dot - 1;
}

/**
 * raw: string or number from an input. Accepts "2,5" as well as "2.5".
 * Not a finite number -> fallback. Out of range -> clamped. Snapped to step from min.
 */
export function normalizeValue(
  raw: string | number | null | undefined,
  { min, max, step }: { min: number; max: number; step: number },
  fallback: number,
): number {
  if (raw === null || raw === undefined) return fallback;
  const text = typeof raw === 'string' ? raw.trim().replace(',', '.') : raw;
  if (text === '') return fallback;
  const n = typeof text === 'number' ? text : Number(text);
  if (!Number.isFinite(n)) return fallback;

  const clamped = Math.min(max, Math.max(min, n));
  if (!(step > 0)) return clamped;

  // The small epsilon keeps values like 8.95 (8.95 / 0.1 = 89.4999...) rounding up as a person expects.
  const snapped = min + Math.round((clamped - min) / step + 1e-9) * step;
  const decimals = Math.max(decimalsOf(step), decimalsOf(min));
  return Math.min(max, Number(snapped.toFixed(decimals)));
}
