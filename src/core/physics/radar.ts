/** Radar: echo time, dish antenna, radar equation and horizon. */

export const C = 299792458; // m/s

/** Round-trip time in s for a distance in m. */
export const echoTime = (distance: number) => (2 * distance) / C;
/** Two targets closer than this along the beam give one echo; pulse length in s. */
export const resolution = (pulse: number) => (C * pulse) / 2;

export const APERTURE = 0.6; // share of the dish that works, typical 0.55 to 0.70

/** Dish of a diameter in m at a frequency in Hz. */
export function dish(diameter: number, frequency: number) {
  const wave = C / frequency;
  const gain = ((Math.PI * diameter) / wave) ** 2 * APERTURE;
  return { wave, gain, db: 10 * Math.log10(gain), beam: (70 * wave) / diameter }; // beam in degrees
}

export const TARGETS: Record<string, { name: string; area: number }> = {
  bird: { name: 'Burung', area: 0.01 },
  stealth: { name: 'Pesawat siluman', area: 0.001 },
  fighter: { name: 'Pesawat kecil', area: 3 },
  cargo: { name: 'Pesawat kargo', area: 100 },
};

/** Airport-type radar: S band, 34 dB antenna. Bandwidth, receiver noise and threshold are example values. */
export const RADAR = { frequency: 2.8e9, gain: 10 ** 3.4, bandwidth: 1e6, noise: 2, threshold: 20, mast: 20 };
export const NOISE = 1.380649e-23 * 290 * RADAR.bandwidth * RADAR.noise; // W

/** Echo power in W; power in W, radar cross-section in m², distance in m. */
export const echoPower = (power: number, area: number, distance: number) =>
  (power * RADAR.gain ** 2 * (C / RADAR.frequency) ** 2 * area) / ((4 * Math.PI) ** 3 * distance ** 4);
/** Largest distance in m at which the echo stands out from the noise. */
export const reach = (power: number, area: number) => (echoPower(power, area, 1) / (NOISE * RADAR.threshold)) ** 0.25;

export const EARTH = (6371000 * 4) / 3; // m, bends radar beams straight in ordinary air
/** Line-of-sight limit in m between two heights in m. */
export const horizon = (a: number, b: number) => Math.sqrt(2 * EARTH * a) + Math.sqrt(2 * EARTH * b);
