// Menengah level: switching on a DC motor that drives a flywheel against a brake. The current starts at V / R and falls while the
// back EMF grows with the speed.
import { MOTOR, motorState, spinUp, spinUpTime } from '../../../core/physics/electric-motor';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, motorBody, stage } from './view';

interface Values {
  voltage: number;
  resistance: number;
  torque: number;
}

/** Rotor plus flywheel, kg m^2. */
const INERTIA = 0.1;
/** Seconds of real motion on the graph, played at a third of the real speed. */
const SPAN = 4;
const SLOW_MOTION = 1 / 3;
const GRAPH = { x: 236, y: 58, width: 146, height: 142 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 98, cy: 128, scale: 1.15, yaw: 0.6, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Motor listrik memutar roda gila yang direm, dan grafik GGL balik serta tegangan pada kumparan terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { voltage: 24, resistance: 3, torque: 1 };
  let time: number | null = null; // s of real motion; null: the finished picture

  const at = (t: number) => spinUp(v.voltage, v.resistance, v.torque, INERTIA, t);

  const draw = (): Readout => {
    const state = motorState(v.voltage, v.resistance, v.torque);
    const shown = time ?? SPAN;
    const now = at(shown);
    const emf = MOTOR.k * now.speed;

    kit.clear();
    view.face([[-60, -34, -50], [62, -34, -50], [62, -34, 70], [-60, -34, 70]], '#1e293b', { bias: -600, stroke: '#475569' });
    motorBody(view, [0, 0, 0], now.angle);
    view.wheel([0, 0, 42], 32, 14, COLORS.drum, { turn: now.angle, bias: 20 });
    // brake pad: closer and redder with more load torque
    const gap = v.torque > 0 ? 0 : 9;
    view.box([0, 32 + 6 + gap, 42], [24, 10, 16], v.torque > 0 ? '#dc2626' : '#7f1d1d', { bias: 30 });
    view.label([0, 43 + gap, 42], 'k-text', v.torque > 0 ? `rem ${formatNumber(v.torque, 1)} N·m` : 'rem dilepas', { dy: -9 });
    view.paint(kit.layer);

    const X = (t: number) => GRAPH.x + (t / SPAN) * GRAPH.width;
    const Y = (volts: number) => GRAPH.y + GRAPH.height * (1 - volts / 36);
    kit.text(GRAPH.x - 22, GRAPH.y - 12, 'tegangan (V)', 'k-muted');
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    for (const mark of [0, 12, 24, 36]) kit.text(GRAPH.x - 5, Y(mark) + 3.5, String(mark), 'k-muted', 'end');
    for (const mark of [1, 2, 3, 4]) kit.text(X(mark), GRAPH.y + GRAPH.height + 14, String(mark), 'k-muted', 'middle');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, 'waktu (s)', 'k-muted', 'middle');
    kit.line(GRAPH.x, Y(v.voltage), GRAPH.x + GRAPH.width, Y(v.voltage), '#e2e8f0', 1.2, '4 3');
    kit.text(GRAPH.x + GRAPH.width, Y(v.voltage) - 5, `sumber ${v.voltage} V`, 'k-text', 'end');
    const curve = Array.from({ length: 81 }, (_, i) => (shown * i) / 80).map((t) => ({ x: X(t), y: Y(MOTOR.k * at(t).speed) }));
    const joined = curve.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ');
    // between the curve and the supply line lies the voltage left for the coil, I R
    kit.path(`M ${joined} L ${X(shown).toFixed(1)} ${Y(v.voltage).toFixed(1)} L ${X(0)} ${Y(v.voltage).toFixed(1)} Z`, 'none', 0, 'rgba(250, 204, 21, 0.28)');
    kit.path(`M ${joined}`, COLORS.emf, 2.2);
    kit.circle(X(shown), Y(emf), 4, '#ffffff', '#0f172a');

    // current gauge under the motor
    kit.text(14, 222, `arus ${formatFixed(now.current, 1)} A`, 'k-strong', 'start', COLORS.current);
    kit.rect(14, 228, 170, 11, '#1e293b', 'none', 2);
    kit.rect(14, 228, (170 * now.current) / state.stallCurrent, 11, COLORS.current, 'none', 2);
    kit.text(12, 18, `t = ${formatFixed(shown, 2)} s (diperlambat 3×)`, 'k-strong');
    kit.text(388, 18, `${formatNumber((now.speed * 60) / (2 * Math.PI), 0)} putaran/menit`, 'k-strong', 'end');
    kit.text(200, 268, state.stalled ? 'Rem terlalu kuat: motor macet, arus tetap terbesar' : `GGL balik ${formatFixed(emf, 1)} V, sisa ${formatFixed(v.voltage - emf, 1)} V untuk kumparan`, 'k-strong', 'middle', state.stalled ? COLORS.heat : COLORS.emf);
    kit.text(200, 286, 'Biru: GGL balik. Daerah kuning: I R. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `V = k ω + I R, k I = τ<sub>rem</sub>; pada laju tetap ω = (V − I R) / k = <b>${formatFixed(state.speed, 1)} rad/s</b>`,
      items: [
        { label: 'Arus saat baru dinyalakan (V / R)', value: formatFixed(state.stallCurrent, 2), unit: 'A' },
        { label: 'Arus pada laju tetap', value: formatFixed(state.current, 2), unit: 'A' },
        { label: 'GGL balik pada laju tetap', value: formatFixed(state.backEmf, 2), unit: 'V' },
        { label: 'Torsi saat mulai', value: formatFixed(state.stallTorque, 2), unit: 'N·m' },
        { label: 'Tetapan waktu', value: formatFixed(spinUpTime(v.resistance, INERTIA), 2), unit: 's' },
        { label: 'Efisiensi pada laju tetap', value: formatFixed(100 * state.efficiency, 1), unit: '%' },
      ],
      note: `Motor contoh: k = ${formatNumber(MOTOR.k, 1)} N·m/A (sama dengan V·s/rad), momen inersia rotor dan roda ${formatNumber(INERTIA, 1)} kg·m². Induktansi kumparan dan gesekan bantalan diabaikan.`,
      done: time !== null && time >= SPAN,
    };
  };

  return {
    update(values) {
      v = values;
      time = null;
      return draw();
    },
    tick(dt) {
      if (time === null || time >= SPAN) time = 0;
      time = Math.min(SPAN, time + dt * SLOW_MOTION);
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
