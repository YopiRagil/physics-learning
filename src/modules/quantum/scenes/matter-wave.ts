// Lanjut level: electrons through a double slit. An electron accelerated through V has momentum p = sqrt(2 m e V) and
// de Broglie wavelength lambda = h / p. Electrons arrive one at a time as single dots whose positions follow the double-slit
// intensity (same formula as the Waves module); the pattern builds up as more arrive. The dots are drawn with a seeded random
// generator, so every run with the same sliders gives the same picture. Above the flat strip and histogram stands the set-up in 3D;
// the bands on its screen get brighter with the electrons counted there.
import { ELECTRON_MASS, ELEMENTARY_CHARGE, SPEED_OF_LIGHT } from '../../../core/physics/constants';
import { deBroglieWavelength, momentumFromPotential } from '../../../core/physics/quantum';
import { doubleSlitIntensity } from '../../../core/physics/waves';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, mountSvg } from './view';

const SLIT_WIDTH = 0.1e-6; // m, fixed
const WINDOW_UM = 30; // half width of the screen window, micrometres
const TOTAL = 3000; // electrons in one run
const DURATION = 8; // s of screen time for one run
const SEED = 20240617;
const BINS = 170;
const STRIP = { x0: 40, x1: 380, y: 112, height: 30 };
const BANDS = 34; // on the screen of the 3D set-up; each holds BINS / BANDS bins
const SCREEN = { x: 140, half: 26, depth: 84 };
const HIST = { x0: 40, x1: 380, base: 238, height: 82 };

const xOfUm = (um: number): number => STRIP.x0 + ((um + WINDOW_UM) / (2 * WINDOW_UM)) * (STRIP.x1 - STRIP.x0);

/** Small deterministic random generator (mulberry32): returns a function giving numbers in [0, 1). */
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface MatterWaveValues {
  voltage: number;
  separation: number;
  distance: number;
}

/** Double-slit geometry in SI units (m), the argument of doubleSlitIntensity. */
export interface Slits {
  wavelength: number;
  separation: number;
  width: number;
  distance: number;
}

export interface MatterWaveResult {
  momentum: number;
  wavelength: number;
  speed: number;
  slits: Slits;
  fringeSpacing: number;
}

/** Pure physics for this scene: voltage in V, separation in micrometres, distance in m. */
export function computeMatterWave({ voltage, separation, distance }: MatterWaveValues): MatterWaveResult {
  const momentum = momentumFromPotential(-ELEMENTARY_CHARGE, ELECTRON_MASS, voltage);
  const wavelength = deBroglieWavelength(momentum);
  const speed = momentum / ELECTRON_MASS;
  const slits: Slits = { wavelength, separation: separation * 1e-6, width: SLIT_WIDTH, distance };
  return { momentum, wavelength, speed, slits, fringeSpacing: (wavelength * distance) / slits.separation };
}

/** Intensity (0..1) at screen position um (micrometres) for the computed slits. */
const intensityAt = (slits: Slits, um: number): number => doubleSlitIntensity(slits, um * 1e-6);

/** `count` electron arrival positions (micrometres, inside the window) drawn from the pattern by rejection sampling. */
export function sampleArrivals(slits: Slits, count: number, seed = SEED): Float64Array {
  const random = seededRandom(seed);
  const positions = new Float64Array(count);
  for (let i = 0; i < count; i += 1) {
    for (let tries = 0; tries < 10000; tries += 1) {
      const um = -WINDOW_UM + 2 * WINDOW_UM * random();
      // The mean acceptance probability over the window is at least about 0.19 for every slider setting, so the 10000 tries
      // never run out; the fallback position 0 below is only a guard.
      if (random() < intensityAt(slits, um)) {
        positions[i] = um;
        break;
      }
    }
  }
  return positions;
}

export function createScene(host: HTMLElement): Scene<MatterWaveValues> {
  const { root, svg } = mountSvg(host, 'Elektron tiba satu per satu di layar celah ganda dan perlahan membentuk pola pita terang dan gelap');

  const dots = svgEl('path', { fill: 'none', stroke: COLORS.electron, 'stroke-width': 2, 'stroke-linecap': 'round' });
  const histogram = svgEl('path', { fill: COLORS.curve, 'fill-opacity': 0.45, stroke: COLORS.curve, 'stroke-width': 1 });
  const theory = svgEl('polyline', { fill: 'none', stroke: 'var(--c-stage-text)', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' });
  const counter = svgEl('text', { class: 'qm-strong', x: 390, y: 104, 'text-anchor': 'end' });
  const stripBox = svgEl('rect', { x: STRIP.x0, y: STRIP.y, width: STRIP.x1 - STRIP.x0, height: STRIP.height, fill: 'var(--c-stage)', stroke: 'var(--c-stage-muted)', 'stroke-width': 1 });

  const ticks = svgEl('g');
  for (const um of [-30, -20, -10, 0, 10, 20, 30]) {
    ticks.append(
      svgEl('line', { class: 'qm-tick', x1: xOfUm(um), y1: HIST.base, x2: xOfUm(um), y2: HIST.base + 5 }),
      svgEl('text', { class: 'qm-muted', x: xOfUm(um), y: HIST.base + 17, 'text-anchor': 'middle' }, um > 0 ? `+${um}` : String(um)),
    );
  }

  svg.append(
    svgEl('text', { class: 'qm-muted', x: 10, y: 18 }, 'Celah ganda elektron'),
    counter,
    svgEl('text', { class: 'qm-muted', x: 10, y: 104 }, 'skema tidak berskala'),
    stripBox,
    dots,
    histogram,
    theory,
    svgEl('line', { class: 'qm-axis', x1: HIST.x0, y1: HIST.base, x2: HIST.x1, y2: HIST.base }),
    ticks,
    svgEl('text', { class: 'qm-muted', x: 210, y: HIST.base + 31, 'text-anchor': 'middle' }, 'posisi di layar (µm)'),
    svgEl('text', { class: 'qm-muted', x: 10, y: HIST.base - HIST.height + 4 }, 'jumlah'),
    svgEl('text', { class: 'qm-muted', x: 210, y: 292, 'text-anchor': 'middle' }, 'Garis putus = perhitungan gelombang. Titik diacak dengan benih tetap.'),
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: MatterWaveValues;
  let calc!: MatterWaveResult;
  let arrivals!: Float64Array;
  let jitter!: Float64Array;
  let expected: number[] = []; // expected electrons per bin for the full run
  let histMax = 1;
  let t = 0;
  let done = false;
  let drawnCount = -1;
  let counts: number[] = [];

  // Set-up, not to scale: electron gun, wall with two slits, screen.
  const picture = createPicture3d(svg, { cx: 196, cy: 60, scale: 1, yaw: 0.3, pitch: 0.16 }, (view) => {
    view.box([-164, 0, 0], [30, 18, 18], '#64748b');
    view.box([-146, 0, 0], [8, 8, 8], COLORS.electron, { bias: 10 });
    view.label([-164, 9, 0], 'qm-muted', 'sumber', { dy: -9 });
    view.line([[-140, 0, 0], [-43, 0, 0]], '#94a3b8', 1, { dash: '2 3' });
    const depth = 56;
    for (const [low, high] of [[6, 26], [-2.5, 2.5], [-26, -6]]) view.box([-40, (low + high) / 2, 0], [5, high - low, depth], '#64748b', { bias: low });
    for (const side of [-1, 1]) view.box([-40, 0, side * (depth / 2 + 4)], [5, 52, 8], '#64748b', { bias: side * 30 });
    view.label([-40, 26, 0], 'qm-muted', 'dua celah', { dy: -8 });
    for (const up of [-1, 1]) view.line([[-37, up * 4.2, 0], [SCREEN.x - 3, up * 18, 0]], '#94a3b8', 1, { bias: 60 });
    view.box([SCREEN.x, 0, 0], [6, 2 * SCREEN.half + 4, SCREEN.depth], '#475569');
    const perBand = BINS / BANDS;
    const totals = Array.from({ length: BANDS }, (_, i) => counts.slice(i * perBand, (i + 1) * perBand).reduce((a, b) => a + b, 0));
    const full = histMax * perBand;
    totals.forEach((count, i) => {
      if (count === 0) return;
      const [low, high] = [i, i + 1].map((k) => SCREEN.half * ((2 * k) / BANDS - 1));
      const at = (y: number, z: number): Vec3 => [SCREEN.x - 3.2, y, z * (SCREEN.depth / 2 - 3)];
      view.face([at(low, -1), at(high, -1), at(high, 1), at(low, 1)], COLORS.electron, { opacity: Math.min(1, count / full), stroke: 'none', bias: 50 });
    });
    view.label([SCREEN.x, SCREEN.half, 0], 'qm-muted', 'layar', { dy: -10 });
  }, 'qm-halo', { yaw: 0.2, pitch: [0.08, 0.22] });

  function prepare(): void {
    arrivals = sampleArrivals(calc.slits, TOTAL);
    const random = seededRandom(SEED + 1);
    jitter = new Float64Array(TOTAL).map(() => random());
    const binWidth = (2 * WINDOW_UM) / BINS;
    const weights = Array.from({ length: BINS }, (_, i) => intensityAt(calc.slits, -WINDOW_UM + (i + 0.5) * binWidth));
    const sum = weights.reduce((a, b) => a + b, 0);
    expected = weights.map((w) => (TOTAL * w) / sum);
    histMax = Math.max(...expected) * 1.35;
    const points: string[] = [];
    const curveSteps = STRIP.x1 - STRIP.x0;
    for (let i = 0; i <= curveSteps; i += 1) {
      const um = -WINDOW_UM + (i / curveSteps) * 2 * WINDOW_UM;
      const value = (TOTAL * intensityAt(calc.slits, um)) / sum; // expected electrons in a bin centred here
      points.push(`${(STRIP.x0 + i).toFixed(1)},${(HIST.base - Math.min(1, value / histMax) * HIST.height).toFixed(1)}`);
    }
    theory.setAttribute('points', points.join(' '));
    drawnCount = -1;
  }

  const arrivedNow = () => Math.min(TOTAL, Math.floor((TOTAL * Math.min(t, DURATION)) / DURATION));

  function draw(): void {
    const n = arrivedNow();
    if (n === drawnCount) return;
    drawnCount = n;
    counts = new Array<number>(BINS).fill(0);
    let path = '';
    for (let i = 0; i < n; i += 1) {
      const um = arrivals[i];
      path += `M${xOfUm(um).toFixed(1)} ${(STRIP.y + 3 + jitter[i] * (STRIP.height - 6)).toFixed(1)}h0`;
      counts[Math.min(BINS - 1, Math.floor(((um + WINDOW_UM) / (2 * WINDOW_UM)) * BINS))] += 1;
    }
    dots.setAttribute('d', path);
    const barWidth = (HIST.x1 - HIST.x0) / BINS;
    let shape = `M${HIST.x0} ${HIST.base}`;
    counts.forEach((count, i) => {
      const y = HIST.base - Math.min(1, count / histMax) * HIST.height; // raw counts: the bars grow toward the dashed curve
      shape += `L${(HIST.x0 + i * barWidth).toFixed(1)} ${y.toFixed(1)}L${(HIST.x0 + (i + 1) * barWidth).toFixed(1)} ${y.toFixed(1)}`;
    });
    shape += `L${HIST.x1} ${HIST.base}Z`;
    histogram.setAttribute('d', shape);
    picture.redraw();
    counter.textContent = `Elektron tiba: ${formatNumber(n, 0)} / ${formatNumber(TOTAL, 0)}`;
  }

  function readout(): Readout {
    done = t >= DURATION;
    const n = arrivedNow();
    const window = 2 * WINDOW_UM;
    const spacingUm = calc.fringeSpacing * 1e6;
    const pm = (m: number): string => formatFixed(m * 1e12, 2);
    let note: string;
    if (n === 0) note = 'Tekan Mulai: elektron ditembakkan dan tiba satu per satu di layar. ';
    else if (!done) note = 'Tiap elektron tiba sebagai satu titik, di tempat yang tidak bisa diramalkan satu per satu. Setelah banyak elektron, titik-titiknya menumpuk menjadi pola pita. ';
    else note = 'Pola pita terang-gelap terbentuk dari elektron yang datang satu per satu, dan cocok dengan perhitungan gelombang (garis putus). Satu elektron tidak pecah: ia tercatat sebagai satu titik, tetapi kemungkinan tibanya mengikuti pola gelombang. ';
    if (spacingUm > window / 2) note += `Jarak antar pita (${formatFixed(spacingUm, 1)} µm) cukup besar sehingga jendela layar ±${WINDOW_UM} µm hanya memuat sedikit pita. `;
    note += 'Elektron dihitung non-relativistik.';
    return {
      formulaHtml:
        'λ = h / p = h / √(2 m e V),   Δy = λ L / d<br>' +
        `p = ${formatSci(calc.momentum, 2)} kg·m/s → λ = <b>${pm(calc.wavelength)}</b> pm,  Δy = <b>${formatFixed(spacingUm, 2)}</b> µm`,
      items: [
        { label: 'Tegangan pemercepat (V)', value: formatNumber(values.voltage, 0), unit: 'V' },
        { label: 'Kecepatan elektron (v = p / m)', value: formatSci(calc.speed, 2), unit: 'm/s' },
        { label: 'Kecepatan terhadap cahaya (v / c)', value: formatFixed(calc.speed / SPEED_OF_LIGHT, 3), unit: '' },
        { label: 'Momentum (p = √(2 m e V))', value: formatSci(calc.momentum, 2), unit: 'kg·m/s' },
        { label: 'Panjang gelombang de Broglie (λ = h / p)', value: pm(calc.wavelength), unit: 'pm' },
        { label: 'Jarak antar celah (d)', value: formatFixed(values.separation, 2), unit: 'µm' },
        { label: 'Jarak ke layar (L)', value: formatFixed(values.distance, 1), unit: 'm' },
        { label: 'Jarak antar pita terang (Δy = λ L / d)', value: formatFixed(spacingUm, 2), unit: 'µm' },
        { label: 'Elektron yang sudah tiba', value: formatNumber(n, 0), unit: `dari ${formatNumber(TOTAL, 0)}` },
      ],
      note,
      done,
    };
  }

  return {
    update(next: MatterWaveValues) {
      values = next;
      calc = computeMatterWave(values);
      t = 0;
      done = false;
      prepare();
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t = Math.min(DURATION, t + dt);
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      picture.resetView();
      if (calc) {
        drawnCount = -1;
        draw();
      }
    },
    destroy() {
      root.remove();
    },
  };
}
