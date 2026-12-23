// Keeping heat in or out: a cooling drink, double glazing, and insulation around a thin pipe. SI units unless noted.
// See docs/specs/2026-12-23-insulation-design.md.
import { STEFAN_BOLTZMANN } from './heat-transfer';

export interface Vessel {
  name: string;
  loss: number; // W/K for one litre, example value
}
export const VESSELS: Record<string, Vessel> = {
  mug: { name: 'Cangkir terbuka', loss: 1.1 },
  bottle: { name: 'Botol plastik', loss: 0.6 },
  foam: { name: 'Termos busa', loss: 0.15 },
  vacuum: { name: 'Termos hampa', loss: 0.045 },
};
/** W/K of a vessel of `litres`; the wall grows with the two-thirds power of the volume. */
export const lossOf = (vessel: Vessel, litres: number) => vessel.loss * litres ** (2 / 3);
/** Temperature after `hours`. */
export const cooled = (start: number, room: number, vessel: Vessel, litres: number, hours: number) =>
  room + (start - room) * Math.exp((-lossOf(vessel, litres) * hours * 3600) / (4186 * litres));
export const hoursTo = (start: number, room: number, vessel: Vessel, litres: number, goal: number) =>
  (Math.log((start - room) / (goal - room)) * 4186 * litres) / (lossOf(vessel, litres) * 3600);

export interface Filling {
  name: string;
  k: number; // W/(m K)
  viscosity: number; // kinematic, m^2/s
  diffusivity: number; // m^2/s
}
export const FILLINGS: Record<string, Filling> = {
  air: { name: 'Udara', k: 0.026, viscosity: 1.6e-5, diffusivity: 2.2e-5 },
  argon: { name: 'Argon', k: 0.0177, viscosity: 1.38e-5, diffusivity: 2.05e-5 },
  vacuum: { name: 'Hampa', k: 0, viscosity: 1, diffusivity: 1 },
};
export const FILMS = { inside: 8, outside: 23 }; // W/(m^2 K) of the air at both faces of the window
/** Window with two panes; `gap` in mm, `coating` is the emissivity of one inner face, the other is bare glass. */
export function glazing(filling: Filling, gap: number, inside: number, outside: number, coating: number) {
  const width = gap / 1000;
  const mean = (inside + outside) / 2 + 273.15;
  const radiation = (4 * STEFAN_BOLTZMANN * mean ** 3) / (1 / coating + 1 / 0.84 - 1);
  let [flow, still, stir] = [0, 0, 1];
  for (let i = 0; i < 40; i += 1) {
    const across = flow / (still * stir + radiation || 1) || Math.abs(outside - inside) / 2;
    const rayleigh = (9.81 * across * width ** 3) / (mean * filling.viscosity * filling.diffusivity);
    still = filling.k / width;
    stir = filling.k === 0 ? 1 : Math.max(1, 0.0605 * Math.cbrt(rayleigh));
    const u = 1 / (1 / FILMS.inside + 1 / FILMS.outside + 1 / (still * stir + radiation));
    flow = u * Math.abs(outside - inside);
  }
  return { u: flow / (Math.abs(outside - inside) || 1), flow, gas: still * stir, radiation, stir };
}
export const SINGLE = 1 / (1 / FILMS.inside + 1 / FILMS.outside); // W/(m^2 K), one pane

/** Heat lost by one metre of pipe in W; radius and thickness in mm. */
export function pipeLoss(radius: number, thickness: number, k: number, film: number, difference: number): number {
  const [r, outer] = [radius / 1000, (radius + thickness) / 1000];
  return (2 * Math.PI * difference) / (Math.log(outer / r) / k + 1 / (film * outer));
}
/** Critical radius in mm. */
export const criticalRadius = (k: number, film: number) => (1000 * k) / film;
