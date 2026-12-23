// Hydraulics: a hand pump jack, the brakes of a car, and a cylinder fed by a pump through a hose. SI units unless noted.
// Sizes of the parts are example values; see docs/specs/2026-12-23-hydraulics-design.md.

const G = 9.81;
const ATMOSPHERE = 101325;
/** Area in m^2 of a round piston, diameter in cm. */
export const areaOf = (cm: number) => (Math.PI * (cm / 100) ** 2) / 4;

export const STROKE = 0.15; // m, one push of the small piston
export function jack(load: number, small: number, large: number) {
  const pressure = (load * G) / areaOf(large);
  return { pressure, force: pressure * areaOf(small), lift: (STROKE * areaOf(small)) / areaOf(large) };
}

export const CAR = { mass: 1200, lever: 4, master: 2, stroke: 0.03, gap: 0.0001, pistons: 8, pad: 0.4, disc: 0.12, wheel: 0.3, road: 0.8 };
/** Brakes of a car: pedal force in N, piston diameter in cm, gas trapped in the lines in cm^3 at normal pressure. */
export function brakes(pedal: number, piston: number, gas: number) {
  const master = areaOf(CAR.master);
  const wanted = (pedal * CAR.lever) / master;
  const room = master * CAR.stroke;
  const close = CAR.pistons * areaOf(piston) * CAR.gap; // oil that brings the pads to the disc
  const trapped = gas * 1e-6;
  const squeeze = (pressure: number) => trapped * (1 - ATMOSPHERE / (ATMOSPHERE + pressure));
  const floor = close + squeeze(wanted) > room; // the pedal hits the floor before the pressure is there
  const left = room - close;
  const pressure = floor ? (ATMOSPHERE * left) / (trapped - left) : wanted;
  const travel = (Math.min(room, close + squeeze(pressure)) / master) * CAR.lever; // m at the pedal
  const press = pressure * areaOf(piston);
  const brake = (CAR.pistons * CAR.pad * press * CAR.disc) / CAR.wheel;
  const grip = CAR.road * CAR.mass * G;
  return { pressure, travel, press, floor, locked: brake > grip, slowing: Math.min(brake, grip) / CAR.mass };
}

export const OIL = { density: 870, viscosity: 0.04 };
export const HOSE = 6; // m
export const RELIEF = 25e6; // Pa
/** Pressure lost in the hose (Darcy-Weisbach), flow in m^3/s, inner diameter in m. */
export function hoseLoss(flow: number, diameter: number) {
  const speed = flow / ((Math.PI * diameter ** 2) / 4);
  const reynolds = (OIL.density * speed * diameter) / OIL.viscosity;
  const friction = reynolds < 2300 ? 64 / reynolds : 0.3164 / reynolds ** 0.25;
  return { speed, reynolds, loss: (friction * HOSE * OIL.density * speed ** 2) / (2 * diameter) };
}
/** Load in tonnes, piston in cm, flow in litres per minute, hose in mm. */
export function lifter(load: number, piston: number, litres: number, hose: number) {
  const flow = litres / 60000;
  const needed = (load * 1000 * G) / areaOf(piston);
  const { loss, reynolds, speed } = hoseLoss(flow, hose / 1000);
  const pump = needed + loss;
  const opens = pump > RELIEF;
  const rise = opens ? 0 : flow / areaOf(piston);
  return { needed, loss, reynolds, hoseSpeed: speed, pump, opens, rise, input: Math.min(pump, RELIEF) * flow, useful: load * 1000 * G * rise };
}
