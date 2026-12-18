// Alternating current in SI units (V, A, ohm, H, F, Hz, s, rad, W): a source v = Vmax sin(wt) on a resistor, an inductor,
// a capacitor, and a series RLC circuit in the steady state. Pure functions, no DOM access.

function requirePositive(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number, got ${value}`);
}

/** RMS value of a sinusoid with the given peak value: peak / sqrt(2). */
export function rms(peak: number): number {
  requirePositive(peak, 'peak');
  return peak / Math.SQRT2;
}

/** Inductive reactance, ohm: X_L = 2 pi f L. */
export function inductiveReactance(frequency: number, inductance: number): number {
  requirePositive(frequency, 'frequency');
  requirePositive(inductance, 'inductance');
  return 2 * Math.PI * frequency * inductance;
}

/** Capacitive reactance, ohm: X_C = 1 / (2 pi f C). */
export function capacitiveReactance(frequency: number, capacitance: number): number {
  requirePositive(frequency, 'frequency');
  requirePositive(capacitance, 'capacitance');
  return 1 / (2 * Math.PI * frequency * capacitance);
}

/** Resonance frequency of a series RLC circuit, Hz: f0 = 1 / (2 pi sqrt(L C)). */
export function resonanceFrequency(inductance: number, capacitance: number): number {
  requirePositive(inductance, 'inductance');
  requirePositive(capacitance, 'capacitance');
  return 1 / (2 * Math.PI * Math.sqrt(inductance * capacitance));
}

export interface ResistorOnly {
  /** Peak current, A. */
  imax: number;
  vrms: number;
  irms: number;
  /** Average power, W: Vrms Irms = Vmax^2 / (2 R). */
  average: number;
  /** Largest instantaneous power, W: Vmax Imax (twice the average). */
  peak: number;
}

/** A resistor R (ohm) on a source of peak voltage vmax (V). Current is in phase with the voltage. */
export function resistorOnly(vmax: number, resistance: number): ResistorOnly {
  requirePositive(vmax, 'vmax');
  requirePositive(resistance, 'resistance');
  const imax = vmax / resistance;
  const vrms = rms(vmax);
  const irms = rms(imax);
  return { imax, vrms, irms, average: vrms * irms, peak: vmax * imax };
}

export interface SeriesRlc {
  omega: number;
  /** Inductive and capacitive reactance, ohm. */
  xl: number;
  xc: number;
  /** Net reactance X_L - X_C, ohm. */
  x: number;
  /** Impedance, ohm: sqrt(R^2 + (X_L - X_C)^2). */
  z: number;
  /** Phase by which the voltage leads the current, rad: atan((X_L - X_C) / R). Positive = inductive, negative = capacitive. */
  phi: number;
  /** Peak current, A. */
  imax: number;
  irms: number;
  vrms: number;
  /** Peak voltages across R, L and C, V. */
  vr: number;
  vl: number;
  vc: number;
  /** Power factor cos(phi). */
  powerFactor: number;
  /** Average power, W: Vrms Irms cos(phi) = Irms^2 R. */
  average: number;
  /** Resonance frequency, Hz. */
  f0: number;
  /** Quality factor at resonance: (1/R) sqrt(L/C). */
  q: number;
}

/** Series R (ohm), L (H), C (F) on a source of peak voltage vmax (V) and frequency f (Hz). */
export function seriesRlc(resistance: number, inductance: number, capacitance: number, frequency: number, vmax: number): SeriesRlc {
  requirePositive(resistance, 'resistance');
  requirePositive(vmax, 'vmax');
  const xl = inductiveReactance(frequency, inductance);
  const xc = capacitiveReactance(frequency, capacitance);
  const x = xl - xc;
  const z = Math.hypot(resistance, x);
  const imax = vmax / z;
  const phi = Math.atan2(x, resistance);
  const irms = rms(imax);
  const vrms = rms(vmax);
  return {
    omega: 2 * Math.PI * frequency,
    xl,
    xc,
    x,
    z,
    phi,
    imax,
    irms,
    vrms,
    vr: imax * resistance,
    vl: imax * xl,
    vc: imax * xc,
    powerFactor: resistance / z,
    average: irms * irms * resistance,
    f0: resonanceFrequency(inductance, capacitance),
    q: Math.sqrt(inductance / capacitance) / resistance,
  };
}

/** Source voltage at time t (s): vmax sin(omega t). */
export function voltageAt(vmax: number, omega: number, t: number): number {
  return vmax * Math.sin(omega * t);
}

/** Current at time t (s) when the voltage leads the current by phi: imax sin(omega t - phi). */
export function currentAt(imax: number, omega: number, phi: number, t: number): number {
  return imax * Math.sin(omega * t - phi);
}
