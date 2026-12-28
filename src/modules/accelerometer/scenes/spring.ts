// Menengah level: the spring law of the sensor, the tilt angle from two axes, and a car on a slope that fools one axis.
import { G, naturalFrequency, restReading, stretch, tiltFrom, twinSlope } from '../../../core/physics/accelerometer';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, niceMax, num, phone, placed, plot, RAD, sig, spring, stage, TAU } from './view';

interface Values {
  topic: 'spring' | 'angle' | 'twin';
  acceleration: number; // m/s^2
  mass: number; // microgram
  stiffness: number; // N/m
  angle: number; // degrees
  speedup: number; // m/s^2
}

const CYCLE = 5; // s on screen for one swing
const TURN = 4; // s on screen for the whole turn
const DRIVE = 5; // s, real time
const PER_MICRON = 16; // drawn way of the mass for 1 micrometre

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.32, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Massa dan pegas di dalam sensor gerak', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.12, 0.42] });
  let v: Values = { topic: 'spring', acceleration: 10, mass: 8, stiffness: 0.1, angle: 40, speedup: 4 };
  let played: number | null = null;

  /** Open box with a block between two springs; `shift` is the drawn way of the block along the box. */
  const sensor = (center: Vec3, turn: number, half: number, shift: number, size: number) => {
    const at = placed(center, turn);
    view.box(at(0, -size * 0.75, 0), [2 * half + 8, 4, size * 1.6], COLORS.body, { turn, bias: -30 });
    for (const side of [-1, 1]) view.box(at(side * (half + 2), 0, 0), [4, size * 1.5, size * 1.6], COLORS.body, { turn, bias: side * -6 });
    view.box(at(shift, 0, 0), [size, size, size], COLORS.mass, { turn, bias: 6 });
    spring(view, at(-half, 0, 0), at(shift - size / 2, 0, 0), size * 0.22, 5, 12);
    spring(view, at(half, 0, 0), at(shift + size / 2, 0, 0), size * 0.22, 5, 12);
  };

  const springTopic = (): Readout => {
    const swing = played === null ? 1 : Math.sin((TAU * played) / CYCLE);
    const a = v.acceleration * swing;
    const [m, k] = [v.mass * 1e-9, v.stiffness];
    const x = -stretch(m, k, a) * 1e6;
    const [now, peak] = [x, stretch(m, k, v.acceleration) * 1e6];
    // the box swings to and fro: its place is opposite to its acceleration
    const place = (-26 * v.acceleration * swing) / 20;
    view.box([0, -46, 0], [226, 4, 60], COLORS.base, { opacity: 0.7, bias: -80 });
    sensor([place, -16, 0], 0, 64, PER_MICRON * x, 26);
    if (Math.abs(a) > 0.2) {
      const reach = (52 * a) / 20;
      view.arrow([place, 34, 0], [place + reach + 8 * Math.sign(a), 34, 0], COLORS.push, 5, { bias: 80 });
      view.label([place, 50, 0], 'k-text', 'percepatan kotak', { dy: -8, fill: COLORS.push });
    }
    view.paint(kit.layer);

    const high = niceMax(Math.max(0.05, stretch(m, k, 20) * 1e6));
    const { X, Y } = plot(kit, [0, 20], [0, high], 0, { x: 'percepatan (m/s²)', y: 'simpangan (µm)', xMarks: [10, 20], yMarks: [high / 2, high] });
    kit.path(`M ${X(0)} ${Y(0)} L ${X(20)} ${Y(stretch(m, k, 20) * 1e6)}`, COLORS.good, 2);
    kit.circle(X(Math.abs(a)), Y(Math.abs(now)), 4, '#ffffff', '#0f172a');
    kit.text(330, 240, 'garis lurus: x = m a / k', 'k-text', 'middle', COLORS.good);
    const f0 = naturalFrequency(m, k);
    const still = Math.abs(a) < 0.2;
    kit.text(12, 18, `Percepatan ${num(a, 1)} m/s²`, 'k-strong');
    kit.text(388, 18, `simpangan ${sig(now)} µm`, 'k-strong', 'end', COLORS.mass);
    kit.text(12, 34, `massa ${v.mass} µg, pegas ${num(k, 2)} N/m`, 'k-text');
    kit.text(200, 272, still ? 'Tanpa percepatan: massa di tengah' : a > 0 ? 'Kotak dipercepat ke kanan: massa tertinggal ke kiri' : 'Kotak dipercepat ke kiri: massa tertinggal ke kanan', 'k-strong', 'middle', still ? COLORS.good : COLORS.push);
    kit.text(200, 288, 'Sangat diperbesar dan diperlambat. Plus berarti ke kanan.', 'k-muted', 'middle');
    return {
      formulaHtml: `x = m a / k = <b>${sig(peak)} µm</b>`,
      items: [
        { label: 'Simpangan terbesar', value: sig(peak), unit: 'µm' },
        { label: 'Gaya pegas terbesar', value: sig(m * v.acceleration * 1e9), unit: 'nN' },
        { label: 'Frekuensi alami', value: sig(f0), unit: 'Hz' },
      ],
      note: 'Sensor contoh, sumbunya mendatar. Goyangannya dianggap jauh lebih pelan daripada frekuensi alami.',
      done: false,
    };
  };

  const angleTopic = (): Readout => {
    const u = played === null ? 1 : Math.min(1, played / TURN);
    const turn = v.angle * RAD * u;
    const [x, y] = restReading(turn);
    const center: Vec3 = [0, 4, 0];
    const at = placed(center, turn);
    view.box([0, -84, 0], [220, 4, 54], COLORS.base, { opacity: 0.8, bias: -80 });
    phone(view, center, turn, [-13 * x, -13 * y], -turn);
    const unit = 66;
    const root = at(0, -16, 12);
    view.arrow(root, [root[0], root[1] + unit, root[2]], '#ffffff', 3, { bias: 70 });
    if (Math.abs(x) > 0.03) view.arrow(root, at(unit * x, -16, 12), COLORS.x, 4, { bias: 72 });
    if (Math.abs(y) > 0.03) view.arrow(root, at(0, -16 + unit * y, 12), COLORS.y, 4, { bias: 72 });
    view.paint(kit.layer);

    const { X, Y, curve } = plot(kit, [-90, 90], [-1, 1], 0, { x: 'sudut (°)', y: 'bacaan (g)', xMarks: [-90, 0, 90], yMarks: [-1, 0, 1] });
    kit.path(curve(-90, 90, (d) => Math.sin(d * RAD)), COLORS.x, 2);
    kit.path(curve(-90, 90, (d) => Math.cos(d * RAD)), COLORS.y, 2);
    kit.circle(X(turn / RAD), Y(x), 4, COLORS.x, '#0f172a');
    kit.circle(X(turn / RAD), Y(y), 4, COLORS.y, '#0f172a');
    kit.text(330, 240, 'biru: X, hijau: Y', 'k-text', 'middle');
    kit.text(330, 253, 'putih: totalnya 1 g', 'k-text', 'middle');

    const degrees = tiltFrom(x, y) / RAD;
    const size = Math.abs(degrees);
    // change of each reading for one degree more, in g
    const [stepX, stepY] = [Math.abs(Math.cos(turn)) * RAD, Math.abs(Math.sin(turn)) * RAD];
    const status = Math.abs(size - 45) < 0.05 ? 'Di 45° kedua sumbu sama peka' : size < 45 ? (size < 0.05 ? 'Tegak: sumbu X peka, sumbu Y hampir tidak berubah' : 'Dekat tegak: sumbu X lebih peka terhadap sudut') : 'Dekat rebah: sumbu Y lebih peka terhadap sudut';
    kit.text(12, 18, `Sudut ${num(degrees, 1)}°`, 'k-strong');
    kit.text(388, 18, `X ${num(x, 2)} g, Y ${num(y, 2)} g`, 'k-strong', 'end', COLORS.mass);
    kit.text(12, 34, 'ponsel dipegang diam', 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Sudut dihitung dari tegak, plus ke kiri. Sensor digambar sangat besar.', 'k-muted', 'middle');
    return {
      formulaHtml: `θ = arctan(X / Y) = arctan(${num(x, 3)} / ${num(y, 3)}) = <b>${num(degrees, 1)}°</b>`,
      items: [
        { label: 'X berubah tiap 1°', value: num(stepX * 1000, 1), unit: 'mg' },
        { label: 'Y berubah tiap 1°', value: num(stepY * 1000, 1), unit: 'mg' },
      ],
      note: 'Hanya benar bila ponsel tidak sedang dipercepat. 1 mg di sini seperseribu g, bukan miligram.',
      done: played !== null && played >= TURN,
    };
  };

  const twinTopic = (): Readout => {
    const a = v.speedup;
    const t = played ?? 0;
    const alpha = twinSlope(a);
    const shift = (-a / G) * 14;
    const total = Math.hypot(a, G);
    const cart = (center: Vec3, turn: number, color: string) => {
      const at = placed(center, turn);
      view.box(at(0, 0, 0), [84, 10, 30], color, { turn, bias: -20 });
      for (const wheelX of [-28, 28]) view.wheel(at(wheelX, -9, 15), 8, 5, '#94a3b8', { bias: 10, turn: turn === 0 ? -(a * t * t) / 2 / 0.3 : 0 });
      sensor(at(0, 18, 0), turn, 30, shift, 14);
    };
    // upper car: flat road, speeding up; the ground marks slide back
    view.box([0, 26, 0], [214, 3, 44], COLORS.base, { opacity: 0.8, bias: -90 });
    const gone = ((a * t * t) / 2) * 12;
    for (let k = 0; k < 6; k += 1) {
      const place = ((((k * 36 - gone) % 216) + 216) % 216) - 106;
      view.line([[place, 28, 20], [Math.min(106, place + 12), 28, 20]], '#f8fafc', 2, { bias: -40 });
    }
    cart([-6, 46, 0], 0, '#0ea5e9');
    if (a > 0) view.arrow([44, 62, 0], [58 + 4 * a, 62, 0], COLORS.push, 5, { bias: 60 });
    // lower car: at rest on a slope, nose up
    const low = placed([0, -58, 0], alpha);
    view.prism([[-74 * Math.cos(alpha), -58 - 74 * Math.sin(alpha)], [74 * Math.cos(alpha), -58 + 74 * Math.sin(alpha)], [74 * Math.cos(alpha), -62 - 74 * Math.sin(alpha)], [-74 * Math.cos(alpha), -62 - 74 * Math.sin(alpha)]], 0, 40, COLORS.base, { opacity: 0.8, bias: -90 });
    cart(low(0, 18, 0), alpha, '#22c55e');
    view.paint(kit.layer);

    const { X, Y, curve } = plot(kit, [0, 90], [0, 10], 0, { x: 'tanjakan (°)', y: 'bacaan X (m/s²)', xMarks: [45, 90], yMarks: [5, 10] });
    kit.path(curve(0, 90, (d) => G * Math.sin(d * RAD)), COLORS.good, 2);
    kit.line(X(0), Y(a), X(90), Y(a), COLORS.push, 1.4, '4 3');
    kit.circle(X(alpha / RAD), Y(a), 4, '#ffffff', '#0f172a');
    kit.text(330, 240, 'hijau: diam di tanjakan', 'k-text', 'middle', COLORS.good);
    kit.text(330, 253, 'merah muda: dipercepat', 'k-text', 'middle', COLORS.push);
    kit.text(12, 18, `Bacaan X keduanya ${num(a, 1)} m/s²`, 'k-strong');
    kit.text(388, 18, `tanjakan ${num(alpha / RAD, 1)}°`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, a > 0 ? `atas: dipercepat ${num(a, 1)} m/s² di jalan datar` : 'atas: diam di jalan datar', 'k-text');
    kit.text(200, 272, a > 0 ? 'Kedua massa bergeser sama jauh: satu sumbu tertipu' : 'Keduanya datar dan diam: massa di tengah', 'k-strong', 'middle', a > 0 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Bawah: mobil diam di tanjakan. Waktunya waktu nyata.', 'k-muted', 'middle');
    return {
      formulaHtml: `sin α = a / g = ${num(a, 1)} / 9,81 → <b>α = ${num(alpha / RAD, 1)}°</b>`,
      items: [
        { label: 'Total tiga sumbu, dipercepat', value: num(total / G, 2), unit: 'g' },
        { label: 'Total tiga sumbu, di tanjakan', value: '1', unit: 'g' },
      ],
      note: 'Ukuran total bisa membedakan kedua keadaan ini, tetapi tidak semua gabungan miring dan percepatan.',
      done: played !== null && played >= DRIVE,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return { spring: springTopic, angle: angleTopic, twin: twinTopic }[v.topic]();
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      const last = v.topic === 'angle' ? TURN : v.topic === 'twin' ? DRIVE : Infinity;
      if (played !== null && played >= last) played = 0;
      played = Math.min(last, (played ?? 0) + dt);
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
