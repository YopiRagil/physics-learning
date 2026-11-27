// Lanjut level: a body orbiting a central mass. Shows potential energy, escape speed and Kepler's third law.
// All energies are per kilogram of the orbiting body. The central body is modelled as a uniform
// sphere with Earth's mean density, so its radius follows from its mass.
import { G, EARTH_MEAN_DENSITY } from '../../../core/physics/constants';
import {
  circularVelocity,
  escapeVelocity,
  orbitType,
  orbitalPeriod,
  stepOrbit,
} from '../../../core/physics/gravity';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, ReadoutItem, Scene } from '../../../core/types';

// Slider units. Keep in sync with the manifest sliders (M in 1e24 kg, r0 in 1e6 m, v0 in km/s).
const MASS_UNIT = 1e24;
const DIST_UNIT = 1e6;
const SPEED_UNIT = 1e3;

const MIN_CLEARANCE = 1.2; // the start distance is never closer than 1.2 radii of the central body
const NEAR_CIRCULAR = 0.02; // eccentricity below this is described as "hampir lingkaran"

// Drawing geometry (viewBox 0 0 400 300). The view radius is fixed from the start distance.
const CX = 200;
const CY = 150;
const STAGE_HALF_WIDTH = 200; // half of the viewBox width
const STAGE_HALF_HEIGHT = 150; // half of the viewBox height
const VIEW_HALF = 140; // drawing units from the center to the edge of the usable view
const VIEW_FACTOR = 1.8; // view radius = 1.8 x start distance
const OFFSTAGE_FACTOR = 1.8; // beyond 1.8 view radii the body is outside every corner of the stage
const SECONDS_PER_ORBIT = 12; // real seconds for one circular orbit at the start distance
const MAX_TRAIL_POINTS = 2000;

const STYLE = `
.orb-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.orb-muted { fill: var(--c-stage-muted); font: 11px var(--font-body); }
.orb-center { fill: var(--c-body-a); }
.orb-trail { stroke: var(--c-trail); stroke-width: 1.5; fill: none; }
.orb-start { fill: none; stroke: var(--c-stage-muted); stroke-width: 1; stroke-dasharray: 2 3; }
.orb-body { fill: var(--c-body-b); transform: translate(calc(var(--bx, 0) * 1px), calc(var(--by, 0) * 1px)); }
`;

/** Slider values of this level (ids from the manifest): M in 1e24 kg, r0 in 1e6 m, v0 in km/s. */
export interface OrbitValues {
  M: number;
  r0: number;
  v0: number;
}

/** Position (m) and velocity (m/s) of the orbiting body, with the central mass at the origin. */
interface OrbitState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** Result of computeOrbit (SI units, see its comment). */
export interface OrbitCalc {
  R: number;
  r0Clamped: number;
  clamped: boolean;
  vCircular: number;
  vEscape: number;
  type: ReturnType<typeof orbitType>;
  willCollide: boolean;
  e: number;
  periapsis: number;
  apoapsis: number | null;
  specificPotential: number;
  specificKinetic: number;
  period: number | null;
}

/**
 * Pure physics for this scene. M in 1e24 kg, r0 in 1e6 m, v0 in km/s (slider units).
 * The body starts at distance r0 with speed v0 perpendicular to the radius.
 * Returns SI values: R (radius of the central body), r0Clamped (m), clamped (was r0 raised?),
 * vCircular, vEscape (m/s), type ('lingkaran' | 'elips' | 'lepas'), willCollide (periapsis <= R,
 * from energy and angular momentum), e (eccentricity), periapsis, apoapsis (null if unbound),
 * specificPotential and specificKinetic (J/kg), period (s, null if unbound).
 */
export function computeOrbit({ M, r0, v0 }: OrbitValues): OrbitCalc {
  const mass = M * MASS_UNIT;
  const R = Math.cbrt((3 * mass) / (4 * Math.PI * EARTH_MEAN_DENSITY));
  const wanted = r0 * DIST_UNIT;
  const r0Clamped = Math.max(wanted, MIN_CLEARANCE * R);
  const v = v0 * SPEED_UNIT;

  const gm = G * mass;
  const specificPotential = -gm / r0Clamped;
  const specificKinetic = (v * v) / 2;
  const energy = specificPotential + specificKinetic;
  const h = r0Clamped * v;
  const e = Math.sqrt(Math.max(0, 1 + (2 * energy * h * h) / (gm * gm)));
  const p = (h * h) / gm;
  const periapsis = p / (1 + e);
  const apoapsis = e < 1 ? p / (1 - e) : null;
  const type = orbitType(mass, r0Clamped, v);

  return {
    R,
    r0Clamped,
    clamped: r0Clamped > wanted,
    vCircular: circularVelocity(mass, r0Clamped),
    vEscape: escapeVelocity(mass, r0Clamped),
    type,
    willCollide: periapsis <= R,
    e,
    periapsis,
    apoapsis,
    specificPotential,
    specificKinetic,
    period: energy < 0 ? orbitalPeriod(-gm / (2 * energy), mass) : null,
  };
}

function typeLabel(calc: OrbitCalc): string {
  if (calc.willCollide) return 'Jatuh ke permukaan';
  if (calc.type === 'lepas') return 'Lepas (tidak kembali)';
  if (calc.type === 'lingkaran') return 'Lingkaran';
  return calc.e < NEAR_CIRCULAR ? 'Elips (hampir lingkaran)' : 'Elips';
}

export function createScene(host: HTMLElement): Scene<OrbitValues> {
  const root = document.createElement('div');
  root.style.cssText = 'width:100%;height:100%;';
  const style = document.createElement('style');
  style.textContent = STYLE;

  const svg = svgEl('svg', {
    viewBox: '0 0 400 300',
    preserveAspectRatio: 'xMidYMid meet',
    role: 'img',
    'aria-label': 'Benda mengorbit sebuah massa pusat',
  });
  svg.style.cssText = 'width:100%;height:100%;display:block;';

  const startMark = svgEl('circle', { class: 'orb-start', cx: CX, cy: CY });
  const center = svgEl('circle', { class: 'orb-center', cx: CX, cy: CY });
  const trail = svgEl('polyline', { class: 'orb-trail' });
  const body = svgEl('circle', { class: 'orb-body', cx: CX, cy: CY, r: 5 });
  const caption = svgEl('text', { class: 'orb-muted', x: 10, y: 18 });
  svg.append(startMark, center, trail, body, caption);
  root.append(style, svg);
  host.append(root);

  let values!: OrbitValues; // assigned by the first update()
  let calc!: OrbitCalc; // set by initialise()
  let state!: OrbitState; // set by initialise()
  let elapsed = 0;
  let status: 'ready' | 'running' | 'escaped' | 'crashed' = 'ready';
  let scale = 1; // drawing units per meter
  let timeScale = 1; // simulated seconds per real second
  let trailPoints: [number, number][] = [];

  function toScreen(x: number, y: number): [number, number] {
    return [CX + x * scale, CY - y * scale];
  }

  function render() {
    const [sx, sy] = toScreen(state.x, state.y);
    svg.style.setProperty('--bx', (sx - CX).toFixed(2));
    svg.style.setProperty('--by', (sy - CY).toFixed(2));
    const last = trailPoints[trailPoints.length - 1];
    if (!last || Math.hypot(sx - last[0], sy - last[1]) >= 0.8) {
      trailPoints.push([sx, sy]);
      if (trailPoints.length > MAX_TRAIL_POINTS) trailPoints.shift();
      trail.setAttribute('points', trailPoints.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '));
    }
  }

  function initialise() {
    calc = computeOrbit(values);
    const viewRadius = VIEW_FACTOR * calc.r0Clamped;
    scale = VIEW_HALF / viewRadius;
    const mass = values.M * MASS_UNIT;
    const circularPeriod = (2 * Math.PI * calc.r0Clamped) / calc.vCircular;
    timeScale = circularPeriod / SECONDS_PER_ORBIT;
    state = { x: calc.r0Clamped, y: 0, vx: 0, vy: values.v0 * SPEED_UNIT };
    elapsed = 0;
    status = 'ready';
    trailPoints = [];
    trail.setAttribute('points', '');
    center.setAttribute('r', Math.max(4, calc.R * scale).toFixed(2));
    startMark.setAttribute('r', (calc.r0Clamped * scale).toFixed(2));
    caption.textContent = `Dilihat dari atas · lingkaran putus-putus = jarak awal`;
    return mass;
  }

  function distance() {
    return Math.hypot(state.x, state.y);
  }

  function readout(): Readout {
    const distNow = distance();
    const speedNow = Math.hypot(state.vx, state.vy);
    const [sx, sy] = toScreen(state.x, state.y);
    const onStage = Math.abs(sx - CX) <= STAGE_HALF_WIDTH && Math.abs(sy - CY) <= STAGE_HALF_HEIGHT;
    let message: string;
    if (status === 'crashed') message = 'Menabrak permukaan.';
    else if (status === 'escaped') message = 'Lepas dari gravitasi.';
    else if (calc.willCollide) message = 'Dengan kecepatan awal ini lintasan akan menabrak permukaan.';
    else if (calc.type === 'lepas') message = 'Kecepatan awal sudah mencapai kecepatan lepas, jadi benda tidak akan kembali.';
    else if (!onStage) message = 'Benda sedang berada di luar panggung dan akan kembali.';
    else message = '';
    if (calc.clamped) message += ' Jarak awal dinaikkan agar benda tidak berada di dalam planet.';
    const assumption =
      'Benda pusat dimodelkan sebagai bola homogen berkepadatan rata-rata Bumi. Energi dihitung per kilogram benda yang mengorbit.';

    const items: ReadoutItem[] = [
      { label: 'Jenis lintasan', value: typeLabel(calc), unit: '' },
      { label: 'Kecepatan melingkar', value: formatFixed(calc.vCircular / SPEED_UNIT, 2), unit: 'km/s' },
      { label: 'Kecepatan lepas', value: formatFixed(calc.vEscape / SPEED_UNIT, 2), unit: 'km/s' },
      { label: 'Jarak sekarang', value: formatFixed(distNow / DIST_UNIT, 2), unit: '× 10⁶ m' },
      { label: 'Kecepatan sekarang', value: formatFixed(speedNow / SPEED_UNIT, 2), unit: 'km/s' },
      { label: 'Energi potensial per kg', value: formatSci(-(G * values.M * MASS_UNIT) / distNow, 2), unit: 'J/kg' },
      { label: 'Energi kinetik per kg', value: formatSci((speedNow * speedNow) / 2, 2), unit: 'J/kg' },
      { label: 'Waktu simulasi', value: formatNumber(elapsed / 3600, 2), unit: 'jam' },
    ];
    if (calc.period !== null && !calc.willCollide) {
      items.splice(7, 0, { label: 'Periode (T)', value: formatFixed(calc.period / 3600, 2), unit: 'jam' });
    }

    return {
      formulaHtml:
        `E<sub>p</sub> / m = −G · M / r = <b>${formatSci(calc.specificPotential, 2)}</b> J/kg (pada jarak awal)<br>` +
        `v<sub>lepas</sub> = √(2 · G · M / r) = <b>${formatFixed(calc.vEscape / SPEED_UNIT, 2)}</b> km/s<br>` +
        'Hukum Kepler III: T² = 4π² · a³ / (G · M)',
      items,
      note: `${message} ${assumption}`.trim(),
      done: status === 'escaped' || status === 'crashed',
    };
  }

  function advance(simSeconds: number): void {
    const mass = values.M * MASS_UNIT;
    const gm = G * mass;
    let remaining = simSeconds;
    let guard = 0;
    while (remaining > 0 && status === 'running' && guard < 5000) {
      guard += 1;
      const r = distance();
      const h = Math.min(remaining, 0.01 * Math.sqrt((r * r * r) / gm));
      state = stepOrbit(state, mass, h);
      remaining -= h;
      elapsed += h;
      const rNow = distance();
      if (rNow <= calc.R) {
        const k = calc.R / rNow;
        state = { x: state.x * k, y: state.y * k, vx: 0, vy: 0 };
        status = 'crashed';
      } else if (calc.type === 'lepas' && rNow > OFFSTAGE_FACTOR * VIEW_FACTOR * calc.r0Clamped) {
        status = 'escaped';
      }
    }
  }

  return {
    update(next: OrbitValues): Readout {
      values = next;
      initialise();
      render();
      return readout();
    },
    tick(dt: number): Readout {
      if (status === 'ready') status = 'running';
      if (status === 'running') {
        advance(dt * timeScale);
        render();
      }
      return readout();
    },
    reset() {
      if (values) {
        initialise();
        render();
      }
    },
    destroy() {
      root.remove();
    },
  };
}
