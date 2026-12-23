// Dasar level: a DC motor lifts a load. The electric energy splits into lifting and heat; a heavier load slows it down until it stops.
import { HOIST, hoistInertia, hoistTorque, motorState, spinUp } from '../../../core/physics/electric-motor';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, motorBody, stage } from './view';

interface Values {
  voltage: number;
  mass: number;
}

const LIFT = 3;
/** Pixels per metre of lift. */
const SCALE = 36;
const FLOOR = -140;
const DRUM = 17;
const STALL_SHOWN = 4;
const LONGEST = 20;
const BARS = { x: 250, width: 130, y: 92 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 105, cy: 86, scale: 1, yaw: 0.5, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Motor listrik menggulung tali untuk mengangkat beban, dan batang pembagian daya listrik', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { voltage: 24, mass: 4 };
  let time: number | null = null; // s since switching on; null: load on the floor, power bars already shown

  const at = (t: number) => {
    const run = spinUp(v.voltage, HOIST.resistance, hoistTorque(v.mass), hoistInertia(v.mass), t);
    return { ...run, height: Math.min(LIFT, run.angle * HOIST.drum) };
  };
  const finished = (t: number) => at(t).height >= LIFT || t >= (motorState(v.voltage, HOIST.resistance, hoistTorque(v.mass)).stalled ? STALL_SHOWN : LONGEST);

  const draw = (): Readout => {
    const state = motorState(v.voltage, HOIST.resistance, hoistTorque(v.mass));
    const now = at(time ?? 0);
    const turn = now.height / HOIST.drum;
    const loadSize = 12 + 1.8 * v.mass;
    const hook = FLOOR + 38 + now.height * SCALE * 0.75;

    kit.clear();
    view.face([[-70, FLOOR, -45], [75, FLOOR, -45], [75, FLOOR, 60], [-70, FLOOR, 60]], '#1e293b', { bias: -600, stroke: '#475569' });
    for (const x of [-46, 46]) view.box([x, (FLOOR - 34) / 2, -12], [8, -34 - FLOOR, 30], '#334155', { bias: -300 });
    view.box([0, -37, -12], [104, 6, 46], '#7c5a3a', { bias: -40 });
    motorBody(view, [0, 0, 0], turn);
    view.wheel([0, 0, 38], DRUM, 16, COLORS.drum, { turn, bias: 20 });
    view.line([[DRUM, 0, 38], [DRUM, hook, 38]], COLORS.rope, 2, { bias: 40 });
    if (v.mass > 0) {
      view.box([DRUM, hook - 6 - loadSize / 2, 38], [loadSize, loadSize, loadSize], COLORS.load, { bias: 45 });
      view.label([DRUM, hook - 6 - loadSize / 2, 38], 'k-strong', `${formatNumber(v.mass, 1)} kg`, { dx: loadSize / 2 + 12, dy: 4, anchor: 'start' });
    }
    view.ball([DRUM, hook, 38], 3.5, '#e2e8f0', { bias: 50 });
    view.paint(kit.layer);

    // where the electric power goes, at steady speed
    kit.text(BARS.x, BARS.y - 34, 'Pembagian daya', 'k-strong');
    kit.text(BARS.x, BARS.y - 21, 'saat laju tetap', 'k-muted');
    const most = Math.max(state.electricPower, 1e-9);
    [
      ['listrik masuk', state.electricPower, COLORS.electric],
      ['mengangkat beban', state.mechanicalPower, COLORS.motion],
      ['panas di kumparan', state.heat, COLORS.heat],
    ].forEach(([name, power, color], i) => {
      const y = BARS.y + i * 38;
      kit.text(BARS.x, y, `${name}: ${formatNumber(power as number, 1)} W`, 'k-text');
      kit.rect(BARS.x, y + 5, BARS.width, 12, '#1e293b', 'none', 2);
      kit.rect(BARS.x, y + 5, (BARS.width * (power as number)) / most, 12, color as string, 'none', 2);
    });
    kit.text(BARS.x, BARS.y + 122, `arus sekarang ${formatFixed(time === null ? 0 : now.current, 1)} A`, 'k-text', 'start', COLORS.current);
    kit.text(BARS.x, BARS.y + 138, `tinggi beban ${formatFixed(now.height, 2)} m`, 'k-text');

    kit.text(12, 18, `Motor ${v.voltage} V`, 'k-strong');
    kit.text(388, 18, `t = ${formatFixed(time ?? 0, 1)} s`, 'k-text', 'end');
    kit.text(200, 272, state.stalled ? 'Beban terlalu berat: motor macet dan semua daya menjadi panas' : v.mass === 0 ? 'Tanpa beban: motor berputar paling cepat' : `Beban naik ${formatFixed(state.speed * HOIST.drum, 2)} m/s`, 'k-strong', 'middle', state.stalled ? COLORS.heat : COLORS.motion);
    kit.text(200, 288, 'Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `P listrik = V I = m g v + I² R: <b>${formatFixed(state.electricPower, 1)} W = ${formatFixed(state.mechanicalPower, 1)} W + ${formatFixed(state.heat, 1)} W</b>`,
      items: [
        { label: 'Arus motor (I)', value: formatFixed(state.current, 2), unit: 'A' },
        { label: 'Laju beban naik (v)', value: formatFixed(state.speed * HOIST.drum, 2), unit: 'm/s' },
        { label: 'Efisiensi', value: formatFixed(100 * state.efficiency, 1), unit: '%' },
        { label: 'Beban terberat yang bisa diangkat', value: formatFixed(state.stallTorque / hoistTorque(1), 1), unit: 'kg' },
      ],
      note: 'Motor contoh: hambatan kumparan 3 Ω, jari-jari penggulung 5 cm, tanpa gesekan. Bila motor macet, beban ditahan rem supaya tidak jatuh. Motor sungguhan yang macet lama bisa terbakar.',
      done: time !== null && finished(time),
    };
  };

  return {
    update(values) {
      v = values;
      time = null;
      return draw();
    },
    tick(dt) {
      time = time === null || finished(time) ? dt : time + dt;
      return draw();
    },
    reset() {
      time = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
