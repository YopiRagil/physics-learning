// Lanjut level: bevel differential of a driven axle, in a bend or with one wheel on ice, open or locked. Every gear turns at the
// computed speed: ring = mean of both wheels, and the small carrier gears turn only when the wheels differ.
import { AXLE, bend, toRpm, traction } from '../../../core/physics/drivetrain';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, disc, gear, niceMax, onFrame, stage, type Frame } from './view';

interface Values { topic: 'bend' | 'ice'; lock: 'open' | 'locked'; radius: number; ice: number; grade: number }

const SLOW = 3;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const MODULE = 3;
// teeth: ring 42, pinion 14, side gears 14, carrier gears 10 (even, so both sides and both carrier gears mesh)
const TEETH = { ring: 42, pinion: 14, side: 14, planet: 10 };
const R = { ring: (42 * MODULE) / 2, pinion: (14 * MODULE) / 2, side: (14 * MODULE) / 2, planet: (10 * MODULE) / 2 };
const HIGH = 14;
const WHEEL = 44; // px
const HALF = 98; // px from the middle to a wheel

const around = (angle: number): Vec3 => [0, Math.cos(angle), Math.sin(angle)];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 156, scale: 1, yaw: -0.62, pitch: 0.34 };
  const { kit, view, svg } = stage(host, 'Diferensial dengan roda gigi kerucut di antara dua roda mobil', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.15, 0.6] });
  let v: Values = { topic: 'bend', lock: 'open', radius: 10, ice: 0.1, grade: 10 };
  let time = 0;

  /** `near` is the wheel at +x (inner wheel, or the wheel on ice), `far` the other one; angles in rad. */
  const machine = (near: number, far: number, tint: { near: string; far: string }): void => {
    const carrier = (near + far) / 2;
    const at = (p: Vec3): Vec3 => [p[0], p[1] + HIGH, p[2]];
    const frame = (x: number, inward: 1 | -1): Frame => ({ at: at([x, 0, 0]), u: [0, 1, 0], w: [0, 0, 1], n: [inward, 0, 0] });
    // axles, wheels
    view.line([at([-HALF, 0, 0]), at([-R.pinion, 0, 0])], '#cbd5e1', 6, { bias: -60 });
    view.line([at([R.planet, 0, 0]), at([HALF, 0, 0])], '#cbd5e1', 6, { bias: 40 });
    disc(view, frame(-HALF - 10, 1), WHEEL, 10, tint.far, far, { bias: -80, spokes: 4, spoke: '#e2e8f0' });
    disc(view, frame(HALF, 1), WHEEL, 10, tint.near, near, { bias: 80, spokes: 4, spoke: '#e2e8f0' });
    // bevel gears: every cone points to the middle of the differential
    gear(view, frame(-R.pinion, 1), TEETH.ring, MODULE, 6, COLORS.drive, carrier, { taper: 1 / R.pinion / 4, bias: -40 });
    gear(view, { at: at([0, 0, R.ring]), u: [-1, 0, 0], w: [0, -1, 0], n: [0, 0, -1] }, TEETH.pinion, MODULE, 9, '#fdba74', 3 * carrier, { taper: 1 / R.ring, bias: 20 });
    view.line([at([0, 0, R.ring]), at([0, 0, R.ring + 38])], '#fdba74', 7, { bias: 30 });
    gear(view, frame(-R.planet, 1), TEETH.side, MODULE, 5, COLORS.wheel, far, { taper: 1 / R.planet, bias: -20 });
    gear(view, frame(R.planet, -1), TEETH.side, MODULE, 5, COLORS.wheel, near, { taper: 1 / R.planet, bias: 22 });
    // two carrier gears on a pin that turns with the ring
    const spin = ((near - carrier) * TEETH.side) / TEETH.planet;
    for (const turn of [0, Math.PI]) {
      const d = around(carrier + turn);
      const t: Vec3 = [0, -d[2], d[1]];
      const planet: Frame = { at: at([0, d[1] * R.side, d[2] * R.side]), u: [1, 0, 0], w: t, n: [0, -d[1], -d[2]] };
      gear(view, planet, TEETH.planet, MODULE, 6, COLORS.third, Math.PI / TEETH.planet + spin, { taper: 1 / R.side });
      // arm from the ring to the pin
      const out = onFrame(planet, 0, 0, -8);
      view.line([onFrame(planet, 0, 0, 0), out, [-R.pinion + 4, out[1], out[2]]], COLORS.drive, 3.5, { bias: 4 });
    }
  };

  const ground = HIGH - WHEEL;

  const draw = (): Readout => {
    kit.clear();
    const locked = v.lock === 'locked';
    const rpm = (omega: number) => formatNumber(toRpm(omega), 1);
    const real = time / SLOW;
    const name = locked ? 'terkunci' : 'terbuka';
    if (v.topic === 'bend') {
      const now = bend(v.radius, locked);
      machine(now.inner * real, now.outer * real, { near: '#475569', far: '#475569' });
      view.label([HALF + 6, ground, 0], 'k-text', 'roda dalam', { dy: 16, dx: -6, fill: COLORS.good });
      view.label([-HALF - 6, HIGH + WHEEL, 0], 'k-text', 'roda luar', { dy: -8, fill: COLORS.mark });
      view.paint(kit.layer);
      // map from above: both tracks, drawn at the true ratio of their radii
      const outer = 50;
      const scale = outer / (v.radius + AXLE.track / 2);
      const [mx, my] = [332, 118];
      for (const [r, color] of [[outer, COLORS.mark], [(v.radius - AXLE.track / 2) * scale, COLORS.good]] as const) kit.circle(mx, my, r, 'none', color);
      const a = (AXLE.speed / v.radius) * real;
      const spot = (r: number): [number, number] => [mx + r * scale * Math.cos(a), my - r * scale * Math.sin(a)];
      const [p, q] = [spot(v.radius - AXLE.track / 2), spot(v.radius + AXLE.track / 2)];
      kit.line(p[0], p[1], q[0], q[1], '#e2e8f0', 3);
      kit.circle(p[0], p[1], 3, COLORS.good, '#0f172a');
      kit.circle(q[0], q[1], 3, COLORS.mark, '#0f172a');
      kit.text(332, 60, 'dilihat dari atas', 'k-muted', 'middle');
      kit.text(332, 115, '1 keliling:', 'k-muted', 'middle');
      kit.text(332, 190, `luar ${formatNumber(now.paths.outer, 1)} m`, 'k-text', 'middle', COLORS.mark);
      kit.text(332, 205, `dalam ${formatNumber(now.paths.inner, 1)} m`, 'k-text', 'middle', COLORS.good);
      kit.text(12, 18, `Menikung, jari-jari ${v.radius} m`, 'k-strong');
      kit.text(388, 18, `diferensial ${name}`, 'k-strong', 'end', locked ? COLORS.warn : COLORS.good);
      kit.text(12, 34, `dalam ${rpm(now.inner)}, luar ${rpm(now.outer)} putaran/menit`, 'k-text');
      kit.text(200, 272, locked ? `Putaran dipaksa sama: tiap ban tergeser ${formatNumber(now.scrub, 1)} m tiap lingkaran` : 'Roda luar lebih cepat, roda dalam lebih pelan', 'k-strong', 'middle', locked ? COLORS.warn : COLORS.good);
      kit.text(200, 288, 'Diperlambat 3 kali, giginya digambar terlalu besar.', 'k-muted', 'middle');
      return {
        formulaHtml: `(${rpm(now.inner)} + ${rpm(now.outer)}) / 2 = <b>${rpm(now.ring)} putaran/menit</b> = putaran gigi besar`,
        items: [
          { label: 'Selisih jarak kedua roda tiap lingkaran', value: formatNumber(now.paths.outer - now.paths.inner, 1), unit: 'm' },
          { label: 'Selisih putaran kedua roda', value: rpm(now.outer - now.inner), unit: 'putaran/menit' },
        ],
        note: 'Contoh: jarak antarroda 1,5 m, jari-jari roda 0,3 m, laju di tengah poros 3 m/s. Gesekan di dalam diferensial diabaikan.',
      };
    }

    const now = traction(v.ice, v.grade / 100, locked);
    machine(now.turn.weak * real, now.turn.strong * real, { near: '#475569', far: '#475569' });
    view.face([[HALF - 14, ground, -30], [HALF + 26, ground, -30], [HALF + 26, ground, 34], [HALF - 14, ground, 34]] as Vec3[], '#bae6fd', { bias: -300, opacity: 0.8 });
    view.face([[-HALF - 26, ground, -30], [-HALF + 14, ground, -30], [-HALF + 14, ground, 34], [-HALF - 26, ground, 34]] as Vec3[], '#334155', { bias: -300 });
    const push = (x: number, force: number) => { if (force > 0) view.arrow([x, ground + 1, 8], [x, ground + 1, 8 + 12 + force / 42], COLORS.good, 4, { bias: 300 }); };
    push(HALF + 5, now.force.weak);
    push(-HALF - 5, now.force.strong);
    view.label([HALF + 6, HIGH + WHEEL, 0], 'k-text', 'jalan licin', { dy: -8, fill: '#bae6fd' });
    view.label([-HALF - 6, HIGH + WHEEL, 0], 'k-text', 'jalan kering', { dy: -8, fill: '#cbd5e1' });
    view.paint(kit.layer);
    const { Y } = axes(kit, GRAPH, 1, niceMax(1.12 * Math.max(now.available, now.needed)), '', 'gaya dorong (N)', false);
    const bars: [number, number, string, string][] = [[292, now.available, COLORS.good, 'paling besar'], [346, now.needed, COLORS.drive, 'yang perlu']];
    for (const [x, force, color, text] of bars) {
      kit.rect(x, Y(force), 28, Y(0) - Y(force), color);
      kit.text(x + 14, Y(force) - 5, formatNumber(force, 0), 'k-text', 'middle', color);
      kit.text(x + 14 + (x < 300 ? -4 : 6), 211, text, 'k-muted', 'middle');
    }
    kit.text(12, 18, now.moves ? 'Mobil berjalan' : 'Mobil tidak maju', 'k-strong');
    kit.text(388, 18, `diferensial ${name}`, 'k-strong', 'end', now.moves ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `licin ${rpm(now.turn.weak)}, kering ${rpm(now.turn.strong)} putaran/menit`, 'k-text');
    const words = now.moves ? (locked ? 'Dorongan kedua roda dijumlahkan: cukup' : 'Dorongan kedua roda sama besar dan masih cukup')
      : locked ? 'Kedua roda selip: jalannya terlalu berat' : 'Roda di jalan licin selip, roda satunya diam';
    kit.text(200, 272, words, 'k-strong', 'middle', now.moves ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Tanjakan ${v.grade}%. Diperlambat 3 kali. Hijau: dorongan tiap roda.`, 'k-muted', 'middle');
    const f = (x: number) => formatNumber(x, 0);
    return {
      formulaHtml: locked
        ? `F paling besar = (${formatNumber(v.ice, 2)} + 0,8) × 2.500 = <b>${f(now.available)} N</b>`
        : `F paling besar = 2 × ${formatNumber(v.ice, 2)} × 2.500 = <b>${f(now.available)} N</b>`,
      items: [
        { label: 'Dorongan roda di jalan licin', value: f(now.force.weak), unit: 'N' },
        { label: 'Dorongan roda di jalan kering', value: f(now.force.strong), unit: 'N' },
        { label: 'Gaya yang perlu', value: f(now.needed), unit: 'N' },
      ],
      note: 'Contoh: mobil 1.000 kg, beban 2.500 N di tiap roda penggerak, gesekan jalan kering 0,8. Roda yang selip dianggap tetap mendorong sebesar batas gesekannya.',
    };
  };

  return {
    update(values) { v = values; time = 0; return draw(); },
    tick(dt) { time += dt; return draw(); },
    reset() { time = 0; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
}
