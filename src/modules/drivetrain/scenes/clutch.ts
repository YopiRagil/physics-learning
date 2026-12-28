// Menengah level: a friction clutch joins a running engine to a standing car. Both speeds, the heat and a stalled engine follow from
// constant torques.
import { CAR, CAR_INERTIA, carSpeed, clutch, toRpm } from '../../../core/physics/drivetrain';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { addCar, attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, disc, niceMax, pathOf, stage, type Frame } from './view';

interface Values { topic: 'free' | 'held'; force: number; gas: number }

const RUN = 5; // s, longest time shown
const SLOW = 2; // the event
const SPIN = 40; // extra slow-down of the turning discs
const PX = 10; // px per metre of road
const GRAPH = { x: 280, y: 66, width: 104, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 152, scale: 1, yaw: -0.55, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Kopling: cakram mesin, cakram kopling, dan pelat penekan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.1, 0.5] });
  let v: Values = { topic: 'free', force: 1200, gas: 60 };
  let played = 0;

  const draw = (): Readout => {
    kit.clear();
    const held = v.topic === 'held';
    const run = clutch(v.force, v.gas, held);
    const end = run.stalls ? run.stall : Math.min(RUN, run.join + 0.8);
    const time = Math.min(played / SLOW, end);
    const now = run.at(time);
    const angle = run.angles(time);
    const joined = !run.stalls && time >= run.join;
    const dead = run.stalls && time >= run.stall;

    // discs on one shaft along x: flywheel, clutch disc, pressure plate; a small gap keeps the three visible
    const high = 34;
    const frame = (x: number): Frame => ({ at: [x, high, 0], u: [0, 1, 0], w: [0, 0, 1], n: [1, 0, 0] });
    const line = (from: number, to: number, color: string, width: number, bias: number) => view.line([[from, high, 0], [to, high, 0]], color, width, { bias });
    line(-98, -44, COLORS.drive, 9, -40);
    disc(view, frame(-44), 44, 12, COLORS.drive, angle.engine / SPIN, { bias: -20 });
    disc(view, frame(-10), 37, 6, COLORS.wheel, angle.car / SPIN, { spokes: 4 });
    line(-4, 34, COLORS.wheel, 6, 10);
    disc(view, frame(28), 40, 7, COLORS.steel, angle.engine / SPIN, { bias: 20, opacity: 0.5 });
    line(35, 92, COLORS.wheel, 6, 60);
    // pressing force on the plate
    for (const side of [-1, 1]) {
      const y = high + side * 26;
      view.arrow([35 + 14 + v.force / 90, y, 0], [36, y, 0], COLORS.third, 3.5, { bias: 80 });
    }
    // road with marks passing the car
    const ground = -84;
    view.face([[-112, ground, -20], [112, ground, -20], [112, ground, 20], [-112, ground, 20]] as Vec3[], '#334155', { bias: -500 });
    const moved = (angle.car / CAR.gear) * CAR.wheel * PX;
    for (let k = 0; k < 6; k += 1) {
      const x = (((k * 40 - moved) % 240) + 240) % 240 - 120;
      if (Math.abs(x) < 102) view.face([[x - 7, ground, 13], [x + 7, ground, 13], [x + 7, ground, 16], [x - 7, ground, 16]] as Vec3[], '#e2e8f0', { bias: -400 });
    }
    // addCar stands on y = 0, so shift it with a second pass of the same camera
    camera.cy += -ground * Math.cos(camera.pitch);
    addCar(view, 0, 0, '#ef4444');
    camera.cy -= -ground * Math.cos(camera.pitch);
    view.label([-44, high + 46, 0], 'k-text', 'mesin', { dy: -4, fill: COLORS.drive });
    view.label([-4, high - 40, 0], 'k-text', 'cakram kopling', { dy: 16, fill: COLORS.wheel });
    view.label([42, high + 44, 0], 'k-text', 'pelat penekan', { dy: -2, dx: 14, fill: '#cbd5e1' });
    view.paint(kit.layer);

    // graph: both speeds against time
    const steps = Array.from({ length: 81 }, (_, i) => (i / 80) * end);
    const most = Math.max(toRpm(CAR.start), toRpm(run.at(end).engine));
    const { X, Y } = axes(kit, GRAPH, RUN, niceMax(most), 'waktu (detik)', 'putaran tiap menit');
    const curve = (pick: 'engine' | 'car', color: string) => kit.path(pathOf(steps.map((t) => [X(t), Y(toRpm(run.at(Math.min(t, end - 1e-9))[pick]))])), color, 2.2);
    if (!held) kit.line(X(0), Y(toRpm(CAR.stall)), X(RUN), Y(toRpm(CAR.stall)), COLORS.warn, 1, '4 3');
    curve('engine', COLORS.drive);
    curve('car', COLORS.wheel);
    kit.circle(X(time), Y(toRpm(now.engine)), 4, COLORS.drive, '#0f172a');
    kit.circle(X(time), Y(toRpm(now.car)), 4, COLORS.wheel, '#0f172a');
    if (!held) kit.text(332, 240, 'merah: mesin mati', 'k-muted', 'middle', COLORS.warn);

    const kj = (joule: number) => formatNumber(joule / 1000, 1);
    const kmh = formatNumber(carSpeed(now.car) * 3.6, 1);
    kit.text(12, 18, dead ? 'Mesin mati' : joined ? 'Kopling menyatu' : time > 0 ? 'Kopling selip' : 'Mesin berputar, mobil diam', 'k-strong');
    kit.text(388, 18, `mobil ${kmh} km/jam`, 'k-strong', 'end', COLORS.wheel);
    kit.text(12, 34, `kalor ${kj(now.heat)} kJ, energi gerak mobil ${kj(now.carEnergy)} kJ`, 'k-text');
    const seconds = formatNumber(run.join, 2);
    const words: [string, string] = run.stalls ? [dead ? 'Mesin mati: putarannya jatuh di bawah 600' : 'Mesin direm terlalu kuat dan akan mati', COLORS.warn]
      : run.join > RUN ? ['Cengkeramannya kurang: 5 detik pun masih selip', COLORS.warn]
        : joined ? [`Menyatu setelah ${seconds} detik`, COLORS.good]
          : [`Gesekan menyamakan putaran dalam ${seconds} detik`, COLORS.good];
    kit.text(200, 272, words[0], 'k-strong', 'middle', words[1]);
    kit.text(200, 288, 'Waktu diperlambat 2 kali, putaran cakram 80 kali.', 'k-muted', 'middle');
    const total = run.at(Math.min(run.join, end));
    return {
      formulaHtml: `T = μ N R n = 0,3 × ${formatNumber(v.force, 0)} × 0,1 × 2 = <b>${formatNumber(run.torque, 0)} N·m</b>`,
      items: [
        { label: run.stalls ? 'Kalor sampai mesin mati' : run.join > RUN ? 'Kalor sampai 5 detik' : 'Kalor sampai menyatu', value: kj(total.heat), unit: 'kJ' },
        { label: 'Energi gerak mobil saat itu', value: kj(total.carEnergy), unit: 'kJ' },
        { label: 'Putaran mesin sekarang', value: formatNumber(toRpm(now.engine), 0), unit: 'putaran/menit' },
      ],
      note: `Mobil contoh 1.000 kg di gigi satu (perbandingan total 8), setara momen inersia ${formatNumber(CAR_INERTIA, 2)} kg·m² di poros kopling. Momen inersia mesin 0,2 kg·m². Hambatan jalan diabaikan.`,
      done: time >= end,
    };
  };

  return {
    update(values) { v = values; played = 0; return draw(); },
    tick(dt) {
      const run = clutch(v.force, v.gas, v.topic === 'held');
      const end = run.stalls ? run.stall : Math.min(RUN, run.join + 0.8);
      if (played / SLOW >= end) played = 0;
      played += dt;
      return draw();
    },
    reset() { played = 0; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
}
