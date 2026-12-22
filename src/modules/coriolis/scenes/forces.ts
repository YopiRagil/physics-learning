// Menengah level: a bead on a frictionless radial rod that turns counter-clockwise at a constant angular speed omega, seen from
// above. A thread along the rod is paid out so the bead moves outward at a constant speed u relative to the rod. In the rotating
// frame (riding on the rod) the bead feels two fictitious forces, the centrifugal force m omega^2 r (outward) and the Coriolis
// force 2 m omega u (perpendicular to u, to the right of the motion), balanced by the real forces: the thread tension T and the
// normal force N of the rod. Seen from outside (inertial frame) the same real forces give the centripetal acceleration
// omega^2 r and the tangential acceleration 2 omega u. Numbers come from core/physics/coriolis.ts. Animated 3D view
// from above at a slant: the rod turns, the bead moves outward and leaves the path seen from outside. Short runs play slower.
import { centrifugalForce, coriolisForce } from '../../../core/physics/coriolis';
import { svgEl } from '../../../core/svg';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, fixed, mountSvg, rich, sig } from './view';

export interface ForcesValues {
  /** Angular speed of the rod, rad/s (counter-clockwise). */
  omega: number;
  /** Speed of the bead along the rod, m/s. */
  speed: number;
  /** Distance of the bead from the axis, m. */
  radius: number;
  /** Mass of the bead, kg. */
  mass: number;
}

const SCALE = 44; // units per metre along the rod
const ROD_LENGTH = 2.25; // m, drawn
const ARROW_MAX = 42; // units for the larger force pair
const ARROW_MIN = 6; // units, so a small non-zero force stays visible
const U_SCALE = 9; // units per m/s for the velocity arrow
const SHORTEST = 5; // s on screen until the bead reaches the end of the rod
const TRACE_STEPS = 80;

export function createScene(host: HTMLElement): Scene<ForcesValues> {
  const { root, svg } = mountSvg(
    host,
    'Batang yang berputar dilihat dari atas dengan manik yang bergerak keluar, panah gaya sentrifugal, gaya Coriolis, gaya normal batang, dan tegangan tali, serta tabel perbandingan kerangka berputar dan kerangka diam',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const camera: Camera = { cx: 200, cy: 108, scale: 1, yaw: 0, pitch: 0.56 };
  const view = createView3d(camera, rich);
  let current: ForcesValues;
  let elapsed = 0; // s of real time
  const orbit = attachOrbit(svg, camera, () => draw());

  /** Time until the bead reaches the end of the rod (null when it stays put) and the playback rate (1 = real time). */
  function run(): { end: number | null; rate: number } {
    if (current.speed === 0) return { end: null, rate: 1 };
    const end = (ROD_LENGTH - current.radius) / current.speed;
    return { end, rate: Math.min(1, end / SHORTEST) };
  }

  /** Draws the present moment and returns its readout. */
  function draw(): Readout {
    const { omega, speed: u, mass: m } = current;
    const r = current.radius + u * elapsed;
    const radiusText = fixed(r, elapsed > 0 && u > 0 ? 2 : 1);
    const angle = omega * elapsed;
    const fcf = centrifugalForce(m, omega, r);
    const fcor = coriolisForce(m, omega, u);
    const tension = fcf; // the thread holds the bead against the centrifugal force (u constant)
    const normal = fcor; // the rod pushes the bead sideways against the Coriolis force
    const aCentripetal = fcf / m;
    const aTangential = fcor / m;
    const biggest = Math.max(fcf, fcor);
    const len = (f: number) => (f <= 0 ? 0 : Math.max(ARROW_MIN, (ARROW_MAX * f) / biggest));
    layer.replaceChildren();

    // ---- turntable, rod and bead; counter-clockwise seen from above
    const spot = (distance: number, a: number, lift = 0): Vec3 => [distance * SCALE * Math.cos(a), lift, -distance * SCALE * Math.sin(a)];
    const circle = (radius: number): Vec3[] => Array.from({ length: 49 }, (_, i) => spot(radius, (2 * Math.PI * i) / 48));
    view.face(circle(ROD_LENGTH), '#1e293b', { bias: -500, stroke: '#64748b' });
    for (const mark of [1, 2]) view.line(circle(mark), '#475569', 0.8, { bias: -450, dash: '2 3' });
    view.cylinder([0, 0, 0], 7, 14, '#94a3b8', { bias: -100 });
    const rod = spot(ROD_LENGTH, angle, 8);
    view.line([[0, 8, 0], rod], '#cbd5e1', 5, { bias: -90 });
    // path of the bead seen from outside, from the start until now
    const trace = Array.from({ length: TRACE_STEPS + 1 }, (_, i) => {
      const t = (elapsed * i) / TRACE_STEPS;
      return spot(current.radius + u * t, omega * t, 1);
    });
    if (elapsed > 0) view.line(trace, COLORS.ball, 2, { bias: -300, dash: '4 3' });
    const turn: Vec3[] = Array.from({ length: 13 }, (_, i) => spot(0.5, angle + 1.9 + i * 0.12, 1));
    view.line(turn, COLORS.rotation, 2, { bias: -80 });
    view.arrow(turn[10], turn[12], COLORS.rotation, 2, { bias: -80 });
    view.label(turn[7], 'co-text', 'ω', { dy: -5, fill: COLORS.rotation });
    rich(layer, 'co-muted', 8, 14, 'Batang berputar dilihat miring dari atas. Geser gambar untuk memutar.');
    rich(layer, 'co-small', 8, 28, `ω = ${fixed(omega, 1)} rad/s`, 'start', COLORS.rotation);
    rich(layer, 'co-small', 8, 40, `r = ${radiusText} m`);
    const { rate } = run();
    rich(layer, 'co-small', 392, 28, `t = ${fixed(elapsed, 2)} s`, 'end');
    if (rate < 0.95) rich(layer, 'co-small', 392, 40, `diperlambat ${fixed(1 / rate, 1)}×`, 'end');

    // ---- forces on the bead (rotating frame): real forces solid, fictitious forces dashed
    const bead = spot(r, angle, 8);
    const along = (length: number): Vec3 => [bead[0] + length * Math.cos(angle), bead[1], bead[2] - length * Math.sin(angle)]; // outward
    const across = (length: number): Vec3 => [bead[0] - length * Math.sin(angle), bead[1], bead[2] - length * Math.cos(angle)]; // with the rotation
    const lT = Math.min(len(tension), r * SCALE - 10);
    const lCf = len(fcf);
    const lN = len(normal);
    const lCor = len(fcor);
    view.arrow(bead, along(-lT), COLORS.tension, 4, { bias: 60 });
    view.arrow(bead, along(lCf), COLORS.centrifugal, 4, { bias: 60, dash: '3 2' });
    view.arrow(bead, across(lN), COLORS.normal, 4, { bias: 60 });
    view.arrow(bead, across(-lCor), COLORS.coriolis, 4, { bias: 60, dash: '3 2' });
    view.ball(bead, 6.5, COLORS.ball, { bias: 80 });
    if (lT > 0) view.label(along(-lT), 'co-text', 'T', { dy: -5, fill: COLORS.tension });
    if (lCf > 0) view.label(along(lCf + 12), 'co-text', 'F_{sf}', { dy: 4, fill: COLORS.centrifugal });
    if (lN > 0) view.label(across(lN + 9), 'co-text', 'N', { dy: 4, fill: COLORS.normal });
    if (lCor > 0) view.label(across(-lCor - 12), 'co-text', 'F_{Cor}', { dy: 4, fill: COLORS.coriolis });
    if (u > 0) {
      const lift = (p: Vec3): Vec3 => [p[0], p[1] + 16, p[2]];
      view.arrow(lift(along(8)), lift(along(12 + u * U_SCALE)), COLORS.velocity, 2, { bias: 90 });
      view.label(lift(along(18 + u * U_SCALE)), 'co-small', 'u', { dy: 2, fill: COLORS.velocity });
    }
    view.paint(layer);

    // ---- comparison of the two frames
    const top = 186;
    layer.append(svgEl('line', { x1: 200, y1: top - 10, x2: 200, y2: 288, stroke: 'var(--c-border)', 'stroke-opacity': 0.5 }));
    rich(layer, 'co-strong', 8, top, 'Kerangka berputar (ikut batang)');
    rich(layer, 'co-muted', 8, top + 16, `F_{sf} = mω²r = ${sig(fcf)} N, ke luar`, 'start', COLORS.centrifugal);
    rich(layer, 'co-muted', 8, top + 31, `F_{Cor} = 2mωu = ${sig(fcor)} N`, 'start', COLORS.coriolis);
    rich(layer, 'co-muted', 8, top + 46, `T = ${sig(tension)} N,  N = ${sig(normal)} N`);
    rich(layer, 'co-small', 8, top + 61, 'gaya semu + gaya nyata = 0:');
    rich(layer, 'co-small', 8, top + 73, 'manik bergerak lurus di batang, u tetap');
    rich(layer, 'co-strong', 208, top, 'Kerangka diam (dari luar)');
    rich(layer, 'co-muted', 208, top + 16, `a_{pusat} = ω²r = ${sig(aCentripetal)} m/s²`);
    rich(layer, 'co-muted', 208, top + 31, `a_{singgung} = 2ωu = ${sig(aTangential)} m/s²`);
    rich(layer, 'co-muted', 208, top + 46, `T = m a_{pusat} = ${sig(tension)} N`, 'start', COLORS.tension);
    rich(layer, 'co-muted', 208, top + 61, `N = m a_{singgung} = ${sig(normal)} N`, 'start', COLORS.normal);
    rich(layer, 'co-small', 208, top + 73, 'tanpa gaya semu, hanya T dan N');
    rich(layer, 'co-small', 200, 297, 'Panah putus-putus: gaya semu. Panah penuh: gaya nyata.', 'middle');

    return {
      formulaHtml:
        `F<sub>sentrifugal</sub> = m ω² r = ${fixed(m, 1)} × ${fixed(omega, 1)}² × ${radiusText} = <b>${sig(fcf)} N</b> (ke luar)` +
        `<br>F<sub>Coriolis</sub> = 2 m ω u = 2 × ${fixed(m, 1)} × ${fixed(omega, 1)} × ${fixed(u, 1)} = <b>${sig(fcor)} N</b>` +
        `<br>dari luar: a<sub>pusat</sub> = ω² r = <b>${sig(aCentripetal)} m/s²</b>,  a<sub>singgung</sub> = 2 ω u = <b>${sig(aTangential)} m/s²</b>`,
      items: [
        { label: 'Laju sudut batang (ω)', value: fixed(omega, 1), unit: 'rad/s' },
        { label: 'Laju manik terhadap batang (u)', value: fixed(u, 1), unit: 'm/s' },
        { label: 'Jarak manik dari sumbu (r)', value: radiusText, unit: 'm' },
        { label: 'Massa manik (m)', value: fixed(m, 1), unit: 'kg' },
        { label: 'Gaya sentrifugal, semu (m ω² r)', value: sig(fcf), unit: 'N' },
        { label: 'Gaya Coriolis, semu (2 m ω u)', value: sig(fcor), unit: 'N' },
        { label: 'Tegangan tali (T)', value: sig(tension), unit: 'N' },
        { label: 'Gaya normal batang (N)', value: sig(normal), unit: 'N' },
        { label: 'Percepatan ke pusat dilihat dari luar (ω² r)', value: sig(aCentripetal), unit: 'm/s²' },
        { label: 'Percepatan menyinggung dilihat dari luar (2 ω u)', value: sig(aTangential), unit: 'm/s²' },
      ],
      note:
        (u === 0
          ? 'Manik diam terhadap batang (u = 0): tidak ada gaya Coriolis dan batang tidak perlu mendorong ke samping (N = 0); hanya gaya sentrifugal yang diimbangi tegangan tali. '
          : 'Gaya Coriolis tegak lurus u, ke kanan arah gerak manik karena batang berputar berlawanan arah jarum jam; batang mendorong manik ke arah putaran dengan N yang sama besar. ') +
        'Tali di sepanjang batang diulur dengan laju tetap u, jadi manik bergerak keluar dengan u tetap. Garis putus-putus kuning adalah lintasan manik dilihat dari luar. Batang licin, jadi hanya mendorong tegak lurus batang. Gaya berat diimbangi dorongan tegak batang; N di layar hanya bagian mendatar. Gaya sentrifugal dan gaya Coriolis hanya muncul bila kita memilih ikut berputar; dari luar, T dan N sendiri memberi percepatan ke pusat dan percepatan menyinggung. Panjang panah sebanding besar gaya, dengan panjang paling kecil 6 px supaya gaya kecil tetap terlihat; panah u digambar terpisah dan tidak sebanding dengan panah gaya.',
    };
  }

  return {
    update(values: ForcesValues) {
      current = values;
      elapsed = 0;
      return draw();
    },
    tick(dt) {
      const { end, rate } = run();
      elapsed += dt * rate;
      if (end !== null) elapsed = Math.min(end, elapsed);
      return { ...draw(), done: end !== null && elapsed >= end };
    },
    reset() {
      elapsed = 0;
      orbit.reset();
    },
    destroy() {
      root.remove();
    },
  };
}
