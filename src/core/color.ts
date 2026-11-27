// Color helpers shared by modules.

/**
 * Approximate display color ([r, g, b] array of 0 to 255, full brightness) of visible light of the given wavelength in nm, using
 * a common piecewise approximation (after Dan Bruton). Only an approximation: real color depends on the screen
 * and on the eye.
 */
export function lightRgb(nm: number): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else if (nm <= 780) { r = 1; }
  let factor = 1;
  if (nm < 420) factor = 0.3 + (0.7 * (nm - 380)) / 40;
  else if (nm > 700) factor = 0.3 + (0.7 * (780 - nm)) / 80;
  const channel = (c: number): number => Math.round(255 * (c * factor) ** 0.8);
  return [channel(r), channel(g), channel(b)];
}
