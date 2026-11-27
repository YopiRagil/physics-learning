// Waves in SI units: traveling sine waves, superposition of two equal-frequency waves and the double slit with
// single-slit diffraction (far field). Pure functions, no DOM access.

function requirePositive(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number, got ${value}`);
  }
}

function requireNonNegative(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative finite number, got ${value}`);
  }
}

function requireFinite(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number, got ${value}`);
  }
}

/** Wave speed (m/s): v = wavelength * frequency. */
export function waveSpeed(wavelength, frequency) {
  requirePositive(wavelength, 'wavelength');
  requirePositive(frequency, 'frequency');
  return wavelength * frequency;
}

/** Period (s), wave number k (rad/m) and angular frequency omega (rad/s) of a wave. */
export function waveParameters(wavelength, frequency) {
  requirePositive(wavelength, 'wavelength');
  requirePositive(frequency, 'frequency');
  return { period: 1 / frequency, waveNumber: (2 * Math.PI) / wavelength, angularFrequency: 2 * Math.PI * frequency };
}

/** Displacement (m) of a wave A sin(k x - omega t + phase) at position x (m) and time t (s). Phase in radians. */
export function displacement({ amplitude, wavelength, frequency, phase = 0 }, x, t) {
  requireNonNegative(amplitude, 'amplitude');
  requireFinite(x, 'x');
  requireFinite(t, 't');
  requireFinite(phase, 'phase');
  const { waveNumber, angularFrequency } = waveParameters(wavelength, frequency);
  return amplitude * Math.sin(waveNumber * x - angularFrequency * t + phase);
}

/**
 * Amplitude (m) of the sum of two waves of the same frequency and wavelength, amplitudes a1 and a2 (m), with a
 * phase difference phase (radians): sqrt(a1^2 + a2^2 + 2 a1 a2 cos(phase)).
 */
export function superposedAmplitude(a1, a2, phase) {
  requireNonNegative(a1, 'a1');
  requireNonNegative(a2, 'a2');
  requireFinite(phase, 'phase');
  // The sum under the root is never negative mathematically; max() guards rounding at exact cancellation.
  return Math.sqrt(Math.max(0, a1 * a1 + a2 * a2 + 2 * a1 * a2 * Math.cos(phase)));
}

/** 'konstruktif' (phase 0), 'destruktif' (phase 180 degrees) or 'sebagian', for phases that are multiples of 15 degrees. */
export function interferenceKind(phase) {
  requireFinite(phase, 'phase');
  const turns = (((phase / (2 * Math.PI)) % 1) + 1) % 1; // fraction of a full cycle in [0, 1)
  if (turns < 1e-9 || turns > 1 - 1e-9) return 'konstruktif';
  if (Math.abs(turns - 0.5) < 1e-9) return 'destruktif';
  return 'sebagian';
}

function validateSlits({ wavelength, separation, width, distance }) {
  requirePositive(wavelength, 'wavelength');
  requirePositive(separation, 'separation');
  requirePositive(width, 'width');
  requirePositive(distance, 'distance');
}

/**
 * Relative intensity I / I0 (0..1) of the double-slit pattern with single-slit diffraction at position y (m) on
 * a screen distance L (m) away: cos^2(beta) * (sin(alpha) / alpha)^2, beta = pi d sin(theta) / lambda and
 * alpha = pi a sin(theta) / lambda, with sin(theta) = y / sqrt(y^2 + L^2). All lengths in meters.
 */
export function doubleSlitIntensity({ wavelength, separation, width, distance }, y) {
  validateSlits({ wavelength, separation, width, distance });
  requireFinite(y, 'y');
  const sinTheta = y / Math.hypot(y, distance);
  const beta = (Math.PI * separation * sinTheta) / wavelength;
  const alpha = (Math.PI * width * sinTheta) / wavelength;
  const envelope = Math.abs(alpha) < 1e-12 ? 1 : Math.sin(alpha) / alpha;
  return Math.cos(beta) ** 2 * envelope ** 2;
}

/** Fringe spacing (m) near the center: lambda L / d (small angles), width of the central diffraction maximum 2 lambda L / a, first diffraction minimum lambda L / a, and d / a. */
export function slitGeometry({ wavelength, separation, width, distance }) {
  validateSlits({ wavelength, separation, width, distance });
  return {
    fringeSpacing: (wavelength * distance) / separation,
    firstMinimum: (wavelength * distance) / width,
    centralWidth: (2 * wavelength * distance) / width,
    ratio: separation / width,
  };
}
