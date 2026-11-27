// Magnetism and induction in SI units: the Lorentz force on a charge moving across a uniform field, the EMF of a coil
// rotating in a field (Faraday), and a conducting rod pulled along rails (motional EMF with Lenz's law).
// Pure functions, no DOM access. Non-relativistic, ideal models.

/** Input of cyclotronMotion: signed charge in C, mass in kg, speed in m/s, field in T. */
export interface CyclotronParams {
  charge: number;
  mass: number;
  speed: number;
  field: number;
}

/** Result of cyclotronMotion. rotation is +1 (counterclockwise) or -1 (clockwise). */
export interface CyclotronResult {
  force: number;
  radius: number;
  period: number;
  frequency: number;
  angularFrequency: number;
  rotation: number;
  kineticEnergy: number;
}

/** Input of generator: number of turns, field in T, area in m^2, angular frequency in rad/s. */
export interface GeneratorParams {
  turns: number;
  field: number;
  area: number;
  angularFrequency: number;
}

/** Result of generator; flux in Wb, EMF in V, period in s. */
export interface GeneratorResult {
  fluxLinkage: (t: number) => number;
  emf: (t: number) => number;
  peakFlux: number;
  peakEmf: number;
  rmsEmf: number;
  period: number;
}

/** Input of railRod: field in T, length in m, resistance in ohm, mass in kg, force in N. */
export interface RailRodParams {
  field: number;
  length: number;
  resistance: number;
  mass: number;
  force: number;
}

/** State of the rod at one instant (SI units). */
export interface RailRodState {
  speed: number;
  position: number;
  emf: number;
  current: number;
  magneticForce: number;
  netForce: number;
  electricPower: number;
  work: number;
  kineticEnergy: number;
  heat: number;
}

/** Result of railRod. */
export interface RailRodResult {
  terminalSpeed: number;
  timeConstant: number;
  stateAt: (t: number) => RailRodState;
}

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number, got ${value}`);
  }
}

function requireFinite(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number, got ${value}`);
  }
}

/** Magnitude (N) of the magnetic force on a charge q (C) moving at speed (m/s) perpendicular to a field B (T): |q| v B. */
export function lorentzForce(charge: number, speed: number, field: number): number {
  requireFinite(charge, 'charge');
  requirePositive(speed, 'speed');
  requirePositive(field, 'field');
  return Math.abs(charge) * speed * field;
}

/**
 * Circular motion of a charge (signed charge in C, mass in kg) moving at speed (m/s) perpendicular to a uniform field
 * (T) that points into the page. Returns { force, radius, period, frequency, angularFrequency, rotation, kineticEnergy }:
 * rotation is +1 for counterclockwise (positive charge) and -1 for clockwise (negative charge), seen with the field
 * pointing away from the viewer; kineticEnergy (J) is constant because the force does no work.
 */
export function cyclotronMotion({ charge, mass, speed, field }: CyclotronParams): CyclotronResult {
  requireFinite(charge, 'charge');
  if (charge === 0) throw new RangeError('charge must not be zero');
  requirePositive(mass, 'mass');
  requirePositive(speed, 'speed');
  requirePositive(field, 'field');
  const q = Math.abs(charge);
  const angularFrequency = (q * field) / mass;
  return {
    force: lorentzForce(charge, speed, field),
    radius: (mass * speed) / (q * field),
    period: (2 * Math.PI) / angularFrequency,
    frequency: angularFrequency / (2 * Math.PI),
    angularFrequency,
    rotation: Math.sign(charge),
    kineticEnergy: 0.5 * mass * speed * speed,
  };
}

/**
 * Coil of `turns` loops of area (m^2) rotating at angularFrequency (rad/s) in a uniform field (T). The angle between the
 * field and the coil's normal is omega t, so the flux linkage is N B A cos(omega t) (Wb) and the EMF is its negative
 * time derivative, N B A omega sin(omega t) (V). Returns { fluxLinkage(t), emf(t), peakFlux, peakEmf, rmsEmf, period }.
 */
export function generator({ turns, field, area, angularFrequency }: GeneratorParams): GeneratorResult {
  requirePositive(turns, 'turns');
  requirePositive(field, 'field');
  requirePositive(area, 'area');
  requirePositive(angularFrequency, 'angularFrequency');
  const peakFlux = turns * field * area;
  const peakEmf = peakFlux * angularFrequency;
  return {
    fluxLinkage: (t: number) => peakFlux * Math.cos(angularFrequency * t),
    emf: (t: number) => peakEmf * Math.sin(angularFrequency * t),
    peakFlux,
    peakEmf,
    rmsEmf: peakEmf / Math.SQRT2,
    period: (2 * Math.PI) / angularFrequency,
  };
}

/**
 * Rod of length (m) and mass (kg) on frictionless rails closed by a resistance (ohm), in a field (T) perpendicular to
 * the rails, pulled from rest by a constant force (N). m dv/dt = F - B^2 l^2 v / R gives v = vt (1 - exp(-t / tau)).
 * Returns { terminalSpeed, timeConstant, stateAt(t) } where stateAt gives { speed, position, emf, current, magneticForce,
 * netForce, electricPower, work, kineticEnergy, heat } at time t (s >= 0).
 */
export function railRod({ field, length, resistance, mass, force }: RailRodParams): RailRodResult {
  requirePositive(field, 'field');
  requirePositive(length, 'length');
  requirePositive(resistance, 'resistance');
  requirePositive(mass, 'mass');
  requirePositive(force, 'force');
  const coupling = field * field * length * length; // B^2 l^2
  const terminalSpeed = (force * resistance) / coupling;
  const timeConstant = (mass * resistance) / coupling;
  return {
    terminalSpeed,
    timeConstant,
    stateAt(t: number): RailRodState {
      requireFinite(t, 't');
      if (t < 0) throw new RangeError(`t must not be negative, got ${t}`);
      const decay = Math.exp(-t / timeConstant);
      const speed = terminalSpeed * (1 - decay);
      const position = terminalSpeed * (t - timeConstant * (1 - decay));
      const emf = field * length * speed;
      const current = emf / resistance;
      const magneticForce = field * current * length;
      const work = force * position;
      const kineticEnergy = 0.5 * mass * speed * speed;
      return {
        speed,
        position,
        emf,
        current,
        magneticForce,
        netForce: force - magneticForce,
        electricPower: current * current * resistance,
        work,
        kineticEnergy,
        heat: Math.max(0, work - kineticEnergy), // energy dissipated in the resistance so far
      };
    },
  };
}
