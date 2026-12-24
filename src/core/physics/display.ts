/** Displays: pixel size and the eye, a twisted nematic liquid-crystal cell, and contrast in a lit room. */

const INCH = 0.0254; // m
export const EYE_LIMIT = 1; // arc minute, a common value for normal sight

/** Pixel density, pixel size and the angle one pixel covers at a distance in metres. */
export function pixels(diagonalInch: number, wide: number, high: number, distance: number) {
  const ppi = Math.hypot(wide, high) / diagonalInch;
  const size = INCH / ppi;
  return { ppi, size, angle: pixelAngle(size, distance), blend: size / Math.tan((EYE_LIMIT / 60) * (Math.PI / 180)) };
}

/** Angle in arc minutes. */
export const pixelAngle = (size: number, distance: number) => (2 * Math.atan(size / 2 / distance) * 180 * 60) / Math.PI;

export const LCD_THRESHOLD = 0.9; // V rms, an early twisted nematic mixture
const DARK_AT = 1.4; // V rms, where that mixture is 90% dark

/** Share of the polarised light that the twisted cell and second polariser let through; a smooth curve through both points. */
export function cellOpen(volts: number): number {
  const over = Math.max(0, volts - LCD_THRESHOLD) / (DARK_AT - LCD_THRESHOLD);
  return Math.exp(-Math.LN10 * over * over);
}

/** Example losses: first polariser, colour filter, and the part of a pixel that is not covered by wiring. */
export const LCD_LOSS = { polariser: 0.45, filter: 0.3, opening: 0.6 };

export const PANELS: Record<string, { name: string; ratio: number }> = {
  lcd: { name: 'LCD', ratio: 1000 },
  oled: { name: 'OLED', ratio: 1000000 },
};

/** Luminance of white and black in cd/m² when the glass scatters a share of the room light back. */
export function contrast(panel: string, white: number, lux: number, reflect: number) {
  const glare = (reflect * lux) / Math.PI;
  const black = white / PANELS[panel].ratio;
  return { glare, white: white + glare, black: black + glare, ratio: (white + glare) / (black + glare) };
}
