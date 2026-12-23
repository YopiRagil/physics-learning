// Lanjut level: a body orbiting a central mass. Shows potential energy, escape speed and Kepler's third law.
// Drawn in 3D on a board that lies in the orbital plane; the edge of the board is the edge of the stage the note speaks about.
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
import { arc, BEHIND, createPicture3d } from '../../../core/picture3d';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import type { Readout, ReadoutItem, Scene } from '../../../core/types';
import type { Camera, Vec3 } from '../../../core/view3d';
import { lineAround, litBall } from '../../../core/globe3d';

// Slider units. Keep in sync with the manifest sliders (M in 1e24 kg, r0 in 1e6 m, v0 in km/s).
const MASS_UNIT = 1e24;
const DIST_UNIT = 1e6;
const SPEED_UNIT = 1e3;

const MIN_CLEARANCE = 1.2; // the start distance is never closer than 1.2 radii of the central body
const NEAR_CIRCULAR = 0.02; // eccentricity below this is described as "hampir lingkaran"

// Drawing geometry: a level board with the central mass in the middle. The view radius is fixed from the start distance.
const STAGE_HALF_WIDTH = 200; // half of the board, left to right
const STAGE_HALF_HEIGHT = 150; // half of the board, front to back
const GRID = 50; // drawing units between the lines on the board
const VIEW_HALF = 140; // drawing units from the center to the edge of the usable view
const VIEW_FACTOR = 1.8; // view radius = 1.8 x start distance
const OFFSTAGE_FACTOR = 1.8; // beyond 1.8 view radii the body is outside every corner of the board
const SECONDS_PER_ORBIT = 12; // real seconds for one circular orbit at the start distance
const MAX_TRAIL_POINTS = 2000;

const STYLE = `
.orb-muted { fill: var(--c-stage-muted); font: 11px var(--font-body); }
.orb-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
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
  const { root, svg } = mountSvgRoot(host, 'Benda mengorbit sebuah massa pusat', STYLE);
  svg.append(
    svgEl('text', { class: 'orb-muted orb-halo', x: 10, y: 18 }, 'Bidang orbit dilihat miring dari atas'),
    svgEl('text', { class: 'orb-muted orb-halo', x: 10, y: 290 }, 'Lingkaran putus-putus = jarak awal'),
  );

  const camera: Camera = { cx: 200, cy: 152, scale: 0.92, yaw: 0, pitch: 0.8 };
  const picture = createPicture3d(svg, camera, (view) => {
    const center: Vec3 = [0, 0, 0];
    const [w, h] = [STAGE_HALF_WIDTH, STAGE_HALF_HEIGHT];
    view.face([[-w, 0, -h], [w, 0, -h], [w, 0, h], [-w, 0, h]], '#1e3a5f', { opacity: 0.4, stroke: '#64748b', bias: 2 * BEHIND });
    for (let x = GRID - w; x < w; x += GRID) view.line([[x, 0, -h], [x, 0, h]], '#2f4668', 0.8, { bias: BEHIND });
    for (let z = GRID - h; z < h; z += GRID) view.line([[-w, 0, z], [w, 0, z]], '#2f4668', 0.8, { bias: BEHIND });
    lineAround(view, center, arc(center, calc.r0Clamped * scale, 0, 2 * Math.PI, 'level'), '#94a3b8', 1, { dash: '2 3' });
    litBall(view, camera, center, Math.max(4, calc.R * scale), 'lamp', '#3b82f6');
    lineAround(view, center, trailPoints.map(([x, y]): Vec3 => [x, 0, -y]), '#38bdf8', 1.5);
    const [x, y] = toBoard(state.x, state.y);
    view.ball([x, 0, -y], 5, '#f97316', { bias: 5 });
  }, 'orb-halo');

  let values!: OrbitValues; // assigned by the first update()
  let calc!: OrbitCalc; // set by initialise()
  let state!: OrbitState; // set by initialise()
  let elapsed = 0;
  let status: 'ready' | 'running' | 'escaped' | 'crashed' = 'ready';
  let scale = 1; // drawing units per meter
  let timeScale = 1; // simulated seconds per real second
  let trailPoints: [number, number][] = [];

  /** Place on the board in drawing units: x to the right, y away from the viewer. */
  function toBoard(x: number, y: number): [number, number] {
    return [x * scale, y * scale];
  }

  function render() {
    const [sx, sy] = toBoard(state.x, state.y);
    const last = trailPoints[trailPoints.length - 1];
    if (!last || Math.hypot(sx - last[0], sy - last[1]) >= 0.8) {
      trailPoints.push([sx, sy]);
      if (trailPoints.length > MAX_TRAIL_POINTS) trailPoints.shift();
    }
    picture.redraw();
  }

  function initialise() {
    calc = computeOrbit(values);
    const viewRadius = VIEW_FACTOR * calc.r0Clamped;
    scale = VIEW_HALF / viewRadius;
    const circularPeriod = (2 * Math.PI * calc.r0Clamped) / calc.vCircular;
    timeScale = circularPeriod / SECONDS_PER_ORBIT;
    state = { x: calc.r0Clamped, y: 0, vx: 0, vy: values.v0 * SPEED_UNIT };
    elapsed = 0;
    status = 'ready';
    trailPoints = [];
  }

  function distance() {
    return Math.hypot(state.x, state.y);
  }

  function readout(): Readout {
    const distNow = distance();
    const speedNow = Math.hypot(state.vx, state.vy);
    const [sx, sy] = toBoard(state.x, state.y);
    const onStage = Math.abs(sx) <= STAGE_HALF_WIDTH && Math.abs(sy) <= STAGE_HALF_HEIGHT;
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
      picture.resetView();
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
