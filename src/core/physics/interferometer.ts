/** Michelson interferometer, gas cell, coherence, and the fringes of a hologram. Lengths in m unless stated. */

export const LASERS: Record<string, { name: string; wave: number }> = {
  red: { name: 'Merah', wave: 632.8e-9 },
  green: { name: 'Hijau', wave: 532e-9 },
  blue: { name: 'Biru', wave: 450e-9 },
};

/** Fringes that pass when a mirror moves; the light covers the extra distance twice. */
export const fringes = (shift: number, wave: number) => (2 * shift) / wave;

/** Brightness between 0 and 1 for a number of wavelengths of path difference. */
export const brightness = (count: number, clearness = 1) => (1 + clearness * Math.cos(2 * Math.PI * count)) / 2;

/** Refractive index minus one at 0 °C and 1 atm. */
export const GASES: Record<string, { name: string; excess: number }> = {
  helium: { name: 'Helium', excess: 3.6e-5 },
  air: { name: 'Udara', excess: 2.93e-4 },
  co2: { name: 'Karbon dioksida', excess: 4.5e-4 },
};

/** Coherence length from the centre and width of the spectrum. */
export const coherenceLength = (wave: number, width: number) => wave ** 2 / width;

export const LAMPS: Record<string, { name: string; wave: number; coherence: number }> = {
  laser: { name: 'Laser merah', wave: 632.8e-9, coherence: 0.2 },
  sodium: { name: 'Lampu natrium', wave: 589.3e-9, coherence: 0.067 },
  led: { name: 'LED kuning', wave: 589e-9, coherence: coherenceLength(589e-9, 15e-9) },
};

/** Gas let into an empty cell of a length; pressure in atm. The light passes the cell twice. */
export function gasCell(gas: string, lamp: string, length: number, pressure: number) {
  const path = 2 * GASES[gas].excess * pressure * length; // extra optical path
  const { wave, coherence } = LAMPS[lamp];
  return { path, count: path / wave, clearness: Math.exp(-((path / coherence) ** 2)), index: 1 + GASES[gas].excess * pressure };
}

export const HOLOGRAM_WAVE = 632.8e-9;
export const EYE = 0.3; // m behind the plate

/** Distance between fringes where the object light arrives head-on and the reference beam at an angle in degrees. */
export const fringeSpacing = (angle: number) => HOLOGRAM_WAVE / Math.sin((angle * Math.PI) / 180);

/** Where the line of sight from the image to an eye beside the axis crosses the plate, and its angle in degrees. */
export const sight = (distance: number, eye: number) => ({
  crossing: (eye * distance) / (distance + EYE),
  angle: (Math.atan2(eye, distance + EYE) * 180) / Math.PI,
});
