// Seismic P and S waves with constant, typical crustal speeds, and the energy of an earthquake of magnitude M.
export const P_SPEED = 6; // km/s
export const S_SPEED = 3.5;

export const arrivalTimes = (km: number): { p: number; s: number; lag: number } => ({
  p: km / P_SPEED,
  s: km / S_SPEED,
  lag: km / S_SPEED - km / P_SPEED,
});

export const distanceFromLag = (lag: number): number => lag / (1 / S_SPEED - 1 / P_SPEED);

/** Radiated energy in joules (Gutenberg-Richter energy relation). */
export const quakeEnergy = (magnitude: number): number => 10 ** (1.5 * magnitude + 4.8);
