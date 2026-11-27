// Indonesian number formatting (comma as decimal separator).
const SUPERSCRIPT: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};

const formatters = new Map();
function getFormatter(digits: number): Intl.NumberFormat {
  if (!formatters.has(digits)) {
    formatters.set(digits, new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: digits,
    }));
  }
  return formatters.get(digits);
}

/** Rounds to `digits` decimals and turns -0 (and tiny negatives that round to zero) into 0, so "-0,00" never shows. */
function roundedForDisplay(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor + 0;
}

/** Format a number with up to `digits` decimals, e.g. 1234.5 -> "1.234,5". */
export function formatNumber(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '–';
  return getFormatter(digits).format(roundedForDisplay(value, digits));
}

/** Format with exactly `digits` decimals, e.g. 9.8 -> "9,80". */
export function formatFixed(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '–';
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(roundedForDisplay(value, digits));
}

/** Format in scientific notation, e.g. 1.5e19 -> "1,5 × 10¹⁹". */
export function formatSci(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '–';
  if (value === 0) return '0';
  const [mantissa, exponent] = value.toExponential(digits).split('e');
  const sup = String(Number(exponent)).split('').map((c) => SUPERSCRIPT[c] ?? c).join('');
  return `${formatNumber(Number(mantissa), digits)} × 10${sup}`;
}
