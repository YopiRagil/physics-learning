// Electron microscope: what light and electrons can resolve, the electron wavelength and a weak magnetic lens, the best aperture
// of a lens with spherical aberration, and the brightness of a tilted surface in a scanning microscope. SI units unless noted.
// See docs/specs/2026-12-24-electron-microscope-design.md.
import { ELECTRON_MASS, ELEMENTARY_CHARGE, PLANCK_CONSTANT, SPEED_OF_LIGHT, VACUUM_PERMEABILITY } from './constants';

// ---- light or electrons ----
/** Oil-immersion objective: about the largest numerical aperture of a common light microscope. */
export const LIGHT_APERTURE = 1.4;
/** Smallest distance between two points that still look separate (Rayleigh); `aperture` is n sin(alpha). */
export const rayleigh = (wavelength: number, aperture: number) => (0.61 * wavelength) / aperture;

export type Shape = 'hair' | 'cell' | 'bacterium' | 'virus' | 'atoms';
export interface Specimen {
  name: string;
  /** Width of the thing itself (for atoms: distance between neighbours), nm. */
  size: number;
  /** Width of the picture, nm. */
  field: number;
  /** Smallest distance an electron microscope of the suitable kind shows, nm (typical). */
  electron: number;
  kind: 'pemindai' | 'tembus';
}
export const SPECIMENS: Record<Shape, Specimen> = {
  hair: { name: 'Rambut', size: 75000, field: 150000, electron: 1, kind: 'pemindai' },
  cell: { name: 'Sel darah merah', size: 8000, field: 16000, electron: 1, kind: 'pemindai' },
  bacterium: { name: 'Bakteri', size: 1000, field: 3600, electron: 1, kind: 'pemindai' },
  virus: { name: 'Virus', size: 100, field: 200, electron: 0.2, kind: 'tembus' },
  atoms: { name: 'Atom emas', size: 0.288, field: 1.44, electron: 0.2, kind: 'tembus' },
};

/** Brightness 0..1 of the specimen at (x, y), in fields from the centre. The shapes are simple examples. */
export function brightness(shape: Shape, x: number, y: number): number {
  const r = Math.hypot(x, y);
  switch (shape) {
    case 'hair': {
      if (Math.abs(x) > 0.25) return 0;
      const scale = (((y + 0.6 * x * x * 4 + 10) * 6) % 1) < 0.2 ? 0.45 : 1;
      return scale * (0.45 + 0.55 * Math.sqrt(1 - (x / 0.25) ** 2));
    }
    case 'cell':
      return r > 0.25 ? 0 : 0.45 + 0.55 * Math.sin(Math.min(1, r / 0.25) * Math.PI * 0.72);
    case 'bacterium': {
      const along = Math.max(0, Math.abs(x) - 0.17);
      const off = Math.hypot(along, y);
      if (off < 0.139) return 0.55 + 0.45 * Math.sqrt(1 - (off / 0.139) ** 2);
      const tail = x > 0.3 && Math.abs(y - 0.05 * Math.sin((x - 0.3) * 30)) < 0.022;
      return tail ? 0.6 : 0;
    }
    case 'virus': {
      const spikes = r > 0.2 && r < 0.25 && Math.cos(Math.atan2(y, x) * 12) > 0.2;
      if (spikes) return 0.8;
      if (r > 0.2) return 0;
      return r > 0.15 ? 1 : r < 0.09 ? 0.7 : 0.35;
    }
    case 'atoms': {
      const p = 0.2; // neighbour distance in fields
      const row = Math.round(y / (p * Math.sqrt(3) / 2));
      let best = Infinity;
      for (let k = row - 1; k <= row + 1; k += 1) {
        const shift = (Math.abs(k) % 2) * 0.5;
        const px = (Math.round(x / p - shift) + shift) * p;
        best = Math.min(best, Math.hypot(x - px, y - k * p * Math.sqrt(3) / 2));
      }
      return Math.exp(-((best / 0.045) ** 2));
    }
  }
}

/** The picture as n x n brightness values, row by row from the top, blurred so that two points `resolution` nm apart just separate. */
export function picture(shape: Shape, resolution: number, n: number): number[] {
  const { field } = SPECIMENS[shape];
  // the central spot of a round lens is close to a bell curve with this spread
  const sigma = Math.min(1.2, (0.344 * resolution) / field) * n;
  const reach = Math.ceil(3 * sigma);
  const wide = n + 2 * reach;
  const raw = Array.from({ length: wide * wide }, (_, i) => brightness(shape, ((i % wide) - reach + 0.5) / n - 0.5, 0.5 - (Math.floor(i / wide) - reach + 0.5) / n));
  const weight = Array.from({ length: 2 * reach + 1 }, (_, k) => (sigma > 0 ? Math.exp(-((k - reach) ** 2) / (2 * sigma * sigma)) : 1));
  const total = weight.reduce((a, b) => a + b, 0);
  const across: number[] = [];
  for (let y = 0; y < wide; y += 1) for (let x = 0; x < n; x += 1) across.push(weight.reduce((sum, w, k) => sum + w * raw[y * wide + x + k], 0) / total);
  const out: number[] = [];
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) out.push(weight.reduce((sum, w, k) => sum + w * across[(y + k) * n + x], 0) / total);
  return out;
}

// ---- the electron column ----
/** Accelerating voltage with the relativistic correction: p^2 = 2 m e V*. */
export const correctedVoltage = (voltage: number) => voltage * (1 + (ELEMENTARY_CHARGE * voltage) / (2 * ELECTRON_MASS * SPEED_OF_LIGHT ** 2));

export const electronWavelength = (voltage: number) => PLANCK_CONSTANT / Math.sqrt(2 * ELECTRON_MASS * ELEMENTARY_CHARGE * correctedVoltage(voltage));

/** Speed as a fraction of the speed of light. */
export const electronBeta = (voltage: number) => Math.sqrt(1 - 1 / (1 + (ELEMENTARY_CHARGE * voltage) / (ELECTRON_MASS * SPEED_OF_LIGHT ** 2)) ** 2);

/** Example coil: 1000 turns on an iron yoke with a 10 mm gap; the sample lies 40 mm below the gap, the beam is 0.4 mm wide. */
export const COIL = { turns: 1000, gap: 0.01, sample: 0.04, beam: 0.4e-3 };

/** Weak ("thin") magnetic lens with an even field in the gap: 1/f = e/(8 m V*) B^2 L (Busch). */
export function magneticLens(voltage: number, current: number) {
  const field = (VACUUM_PERMEABILITY * COIL.turns * current) / COIL.gap;
  const k2 = ELEMENTARY_CHARGE / (8 * ELECTRON_MASS * correctedVoltage(voltage));
  const focal = 1 / (k2 * field ** 2 * COIL.gap);
  return {
    field,
    focal,
    /** Turn of the beam about the axis, rad. */
    turn: Math.sqrt(k2) * field * COIL.gap,
    /** Width of the beam on the sample, m (geometry only). */
    spot: COIL.beam * Math.abs(1 - COIL.sample / focal),
  };
}

// ---- the best aperture ----
/** Blur radii at the specimen for half-angle `alpha` (rad): diffraction 0.61 l/a, spherical aberration Cs a^3, and their root sum square. */
export function blur(wavelength: number, cs: number, alpha: number) {
  const diffraction = (0.61 * wavelength) / alpha;
  const aberration = cs * alpha ** 3;
  return { diffraction, aberration, total: Math.hypot(diffraction, aberration) };
}
/** Half-angle with the smallest total blur. */
export const bestAngle = (wavelength: number, cs: number) => ((0.61 * wavelength) / (Math.sqrt(3) * cs)) ** 0.25;

// ---- the scanning microscope ----
/** Secondary electrons from a face tilted by `tilt` rad, relative to a face hit head-on. */
export const secondaryYield = (tilt: number) => 1 / Math.cos(tilt);
