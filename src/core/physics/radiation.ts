/** Radiation: a Geiger counter, dose with distance and shielding, and carbon dating. */

const WINDOW = 1.5; // cm, radius of the counter window
export const SOURCE = 10000; // decays per second, example
export const BACKGROUND = 0.5; // counts per second, example
const DEAD = 1e-4; // s
export const ALPHA_RANGE = 4; // cm in air

/** Share that passes each shield (example values) and the share of arriving particles that is counted. */
export const RAYS: Record<string, { name: string; counted: number; pass: Record<string, number> }> = {
  alpha: { name: 'Alfa', counted: 0.8, pass: { none: 1, paper: 0, aluminium: 0, lead: 0 } },
  beta: { name: 'Beta', counted: 0.8, pass: { none: 1, paper: 0.95, aluminium: 0.02, lead: 0 } },
  gamma: { name: 'Gamma', counted: 0.01, pass: { none: 1, paper: 1, aluminium: 0.98, lead: 0.5 } },
};

/** Counts per second at a distance in cm; background included. */
export function countRate(ray: string, shield: string, distance: number) {
  const caught = (1 - distance / Math.hypot(distance, WINDOW)) / 2;
  const kind = RAYS[ray];
  const arrives = ray === 'alpha' && distance > ALPHA_RANGE ? 0 : kind.pass[shield];
  const real = SOURCE * caught * arrives * kind.counted + BACKGROUND;
  return { caught, arrives, real, shown: real / (1 + real * DEAD) };
}

export const AT_ONE_METRE = 100; // µSv/h, example gamma source
export const HALF_LEAD = 1; // cm

/** Dose in µSv: distance in m, time in minutes, lead in cm. */
export function dose(distance: number, minutes: number, lead: number) {
  const rate = (AT_ONE_METRE / distance ** 2) * 2 ** (-lead / HALF_LEAD);
  return { rate, total: (rate * minutes) / 60 };
}
export const NATURAL_YEAR = 2400; // µSv, world average

const MEAN_LIFE = 8267; // years
const PER_GRAM = ((1.25e-12 * 6.02214076e23) / 12.011) / (MEAN_LIFE * 365.25 * 1440); // decays per minute in 1 g of modern carbon

/** What a laboratory finds for a sample of a true age in years with a share of modern carbon mixed in. */
export function carbon(age: number, mixed: number, grams: number, hours: number) {
  const clean = Math.exp(-age / MEAN_LIFE);
  const ratio = clean * (1 - mixed) + mixed;
  const rate = PER_GRAM * grams * ratio; // per minute
  const counts = rate * hours * 60;
  return { clean, ratio, rate, counts, found: -MEAN_LIFE * Math.log(ratio), error: MEAN_LIFE / Math.sqrt(counts) };
}
export { MEAN_LIFE, PER_GRAM };
