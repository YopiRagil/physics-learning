// Lanjut level: a superconducting ring with two weak links. Its voltage repeats with every flux quantum: a very fine magnetometer.
import { FLUX_QUANTUM, JUNCTION, squidCritical, squidVoltage } from '../../../core/physics/superconductor';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  side: number; // um
  field: number; // uT
  bias: number; // uA
}

const PLAY = 12;
const TOP = 10; // uT, end of the sweep
const HALF = 44; // px, half side of the drawn ring
const GRAPH = { x: 262, y: 66, width: 122, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 152, scale: 1.2, yaw: 0.45, pitch: 0.6 };
  const { kit, view, svg } = stage(host, 'Cincin superkonduktor dengan dua sambungan lemah di medan magnet, dan grafik tegangan terhadap medan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { side: 20, field: 1, bias: 22 };
  let played: number | null = null;
  let clock = 0;

  const draw = (): Readout => {
    const area = (v.side * 1e-6) ** 2;
    const field = played === null ? v.field : (TOP * played) / PLAY;
    const turns = (field * 1e-6 * area) / FLUX_QUANTUM;
    const bias = v.bias * 1e-6;
    const volts = squidVoltage(bias, turns) * 1e6;
    const most = squidVoltage(bias, 0.5) * 1e6;
    const least = squidVoltage(bias, 0) * 1e6;
    // screening current: completes the flux to the nearest whole number
    const missing = Math.round(turns) - turns;
    const period = (FLUX_QUANTUM / area) * 1e6;

    kit.clear();
    const bar = 11;
    const color = '#0891b2';
    // leads, two long sides and two arms that are cut by the weak links
    view.box([-HALF - 26, 0, 0], [40, bar, bar], color);
    view.box([HALF + 26, 0, 0], [40, bar, bar], color);
    for (const x of [-HALF, HALF]) view.box([x, 0, 0], [bar, bar, 2 * HALF + bar], color, { bias: x < 0 ? -1 : 1 });
    for (const z of [-HALF, HALF]) {
      for (const x of [-1, 1]) view.box([(x * (HALF - 4)) / 2 + x * 2, 0, z], [HALF - 14, bar, bar], color, { bias: z });
      view.box([0, 0, z], [7, bar + 3, bar + 3], COLORS.current, { bias: z + 6 });
    }
    // field through the ring
    const strength = Math.min(1, field / TOP);
    if (field > 0.02) for (const x of [-20, 0, 20]) for (const z of [-20, 0, 20]) view.arrow([x, -18 - 14 * strength, z], [x, 18 + 30 * strength, z], COLORS.field, 2, { opacity: 0.55 });
    // moving charges on both arms; the screening current speeds one arm up and slows the other down
    for (const z of [-HALF, HALF]) {
      const speed = 24 * (1 + (z > 0 ? 1 : -1) * missing * 1.4);
      for (let i = 0; i < 4; i += 1) {
        const x = (((i * 22 + clock * speed) % 88) + 88) % 88 - HALF;
        view.ball([x, bar / 2 + 1, z], 2.6, '#ffffff', { bias: 90 });
      }
    }
    if (Math.abs(missing) > 0.04) {
      const size = 12 + 34 * Math.abs(missing);
      const d = Math.sign(missing);
      const show = (from: Vec3, to: Vec3) => view.arrow(from, to, COLORS.good, 3, { bias: 100 });
      show([-d * size * 0.5, 16, HALF], [d * size * 0.5, 16, HALF]);
      show([d * size * 0.5, 16, -HALF], [-d * size * 0.5, 16, -HALF]);
    }
    view.label([-HALF - 46, 0, 0], 'k-text', 'arus masuk', { dy: 20 });
    view.label([0, 0, HALF], 'k-text', 'sambungan lemah', { dy: 24, fill: COLORS.current });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, TOP, 40, 'medan (µT)', 'tegangan (µV)');
    const curve = Array.from({ length: 481 }, (_, i) => (TOP * i) / 480).map((b) => `${X(b).toFixed(1)} ${Y(squidVoltage(bias, (b * 1e-6 * area) / FLUX_QUANTUM) * 1e6).toFixed(1)}`);
    kit.path(`M ${curve.join(' L ')}`, COLORS.current, 1.5);
    kit.circle(X(field), Y(volts), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Medan ${formatFixed(field, 2)} µT`, 'k-strong', 'start', COLORS.field);
    kit.text(388, 18, `tegangan ${formatFixed(volts, 1)} µV`, 'k-strong', 'end', COLORS.current);
    kit.text(200, 272, `${formatFixed(turns, 2)} kuantum fluks menembus cincin`, 'k-strong', 'middle');
    kit.text(200, 288, 'Hijau: arus tambahan yang berputar di cincin. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `Φ₀ = h / 2e = 2,068 × 10<sup>−15</sup> Wb; satu periode = Φ₀ / A = <b>${formatFixed(period, 2)} µT</b>`,
      items: [
        { label: 'Fluks yang menembus cincin', value: formatFixed(turns, 2), unit: 'Φ₀' },
        { label: 'Arus terbesar tanpa tegangan', value: formatFixed(squidCritical(turns) * 1e6, 1), unit: 'µA' },
        { label: 'Tegangan', value: formatFixed(volts, 1), unit: 'µV' },
        { label: 'Tegangan paling kecil; paling besar', value: `${formatFixed(least, 1)}; ${formatFixed(most, 1)}`, unit: 'µV' },
        { label: 'Medan magnet Bumi (sekitar 50 µT) setara', value: formatNumber(50 / period, 0), unit: 'periode' },
      ],
      note: `Contoh: tiap sambungan tahan ${formatNumber(JUNCTION.current * 1e6, 0)} µA dan berhambatan ${JUNCTION.resistance} Ω. Medan magnet yang dibuat arus cincin itu sendiri diabaikan. Saat diputar, medan naik dari 0 sampai ${TOP} µT.`,
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
      clock += dt;
      return draw();
    },
    reset() {
      played = null;
      clock = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
