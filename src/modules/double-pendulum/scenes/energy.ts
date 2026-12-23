// Lanjut level: mass and length ratios, energy bars, and how sensitive the chosen motion is to its starting angle.
import { energy, separation } from '../../../core/physics/double-pendulum';
import type { Params, State } from '../../../core/physics/double-pendulum';
import { formatSci } from '../../../core/format';
import type { Scene } from '../../../core/types';
import { createView3d, type Camera } from '../../../core/view3d';
import { COLORS, atRest, distance, drawPendulum, drawStand, drawTrail, fixed, mountStage, plain, playedScene, runAt } from './view';

interface Values {
  start: string;
  mass: string;
  length: string;
}

const STARTS: Record<string, [number, number]> = { kecil: [10, 10], sedang: [60, 60], besar: [120, -10] };
const NUDGE = 0.01; // degrees, for the sensitivity readout
const FRAME = { scale: 38 };
const BARS = { x: 309, y: 230, apart: 51, width: 30, depth: 24 };
const FULL = 160; // height of the total-energy bar, px

/** Energies in joules, with the potential energy measured from the lowest position (both rods straight down). */
function energies(p: Params, s: State): { kinetic: number; potential: number; total: number } {
  const lowest = energy(p, [0, 0, 0, 0]);
  const total = energy(p, s) - lowest;
  const potential = energy(p, [s[0], s[1], 0, 0]) - lowest;
  return { kinetic: Math.max(0, total - potential), potential, total };
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 108, cy: 134, scale: 1, yaw: 0.22, pitch: 0.16 };
  const stage = mountStage(host, 'Bandul ganda dengan batang energi kinetik, potensial, dan total', camera, { yaw: 0.4, pitch: [0.08, 0.36] });
  const { kit, view } = stage;
  // the bars turn together with the pendulum, about their own middle
  const barCamera: Camera = { ...camera, cx: BARS.x, cy: BARS.y };
  const barView = createView3d(barCamera, (_layer, cls, x, y, content, anchor, fill) => kit.text(x, y, content, cls, anchor, fill));
  return playedScene<Values>(stage, { start: 'besar', mass: '1', length: '1' }, ({ start, mass, length }, time) => {
    const p: Params = { m1: 1, m2: Number(mass), l1: 1, l2: Number(length) };
    const [theta1, theta2] = STARTS[start];
    const run = runAt(p, atRest(theta1, theta2), time);
    const nudged = runAt(p, atRest(theta1 + NUDGE, theta2), time);
    const state = run.states[run.index];
    const now = energies(p, state);
    const initial = energies(p, run.states[0]).total;

    drawStand(view, 107, 4);
    drawTrail(view, FRAME, p, run, COLORS.lower, 2, true);
    drawPendulum(view, FRAME, p, run.shown, {
      rod: COLORS.rod,
      upper: COLORS.upper,
      lower: COLORS.lower,
      radius1: 7,
      radius2: 7 * Math.cbrt(p.m2),
    });
    view.paint(kit.layer);

    kit.text(10, 18, `t = ${fixed(time, 1)} s`, 'k-strong');
    kit.text(10, 270, `m₁ = 1 kg, l₁ = 1 m`, 'k-text', 'start', COLORS.upper);
    kit.text(10, 287, `m₂ = ${plain(p.m2)} kg, l₂ = ${plain(p.l2)} m`, 'k-text', 'start', COLORS.lower);

    const bars: [string, number, string][] = [
      ['Kinetik', now.kinetic, COLORS.kinetic],
      ['Potensial', now.potential, COLORS.potential],
      ['Total', now.total, COLORS.total],
    ];
    kit.text(308, 28, 'Energi (J)', 'k-text', 'middle');
    Object.assign(barCamera, { yaw: camera.yaw, pitch: camera.pitch });
    barView.box([0, -3, 0], [156, 6, 40], '#334155', { bias: -3000 });
    barView.line([[-76, FULL, 0], [76, FULL, 0]], COLORS.total, 1, { dash: '4 3', bias: -1000 });
    bars.forEach(([name, value, color], i) => {
      const x = (i - 1) * BARS.apart;
      const height = (value / initial) * FULL;
      barView.box([x, height / 2, 0], [BARS.width, height, BARS.depth], color);
      barView.label([x, height, 0], 'k-text', fixed(value, 2), { dy: -9 });
      barView.label([x, 0, 20], 'k-muted', name, { dy: 18 });
    });
    barView.paint(kit.layer);

    return {
      formulaHtml: `E = EK + EP = <b>${fixed(initial, 2)} J</b>, tetap selama bandul bergerak`,
      items: [
        { label: 'Waktu', value: fixed(time, 1), unit: 's' },
        { label: 'Energi kinetik (EK)', value: fixed(now.kinetic, 2), unit: 'J' },
        { label: 'Energi potensial (EP)', value: fixed(now.potential, 2), unit: 'J' },
        { label: 'Energi total (E)', value: fixed(now.total, 2), unit: 'J' },
        { label: 'Galat relatif energi total', value: formatSci(Math.abs(now.total / initial - 1), 0) },
        { label: 'Pergeseran bandul bawah jika θ₁ awal ditambah 0,01°', value: distance(separation(p, state, nudged.states[nudged.index])), unit: 'm' },
      ],
      note: `Dilepas diam dari θ₁ = ${plain(theta1)}° dan θ₂ = ${plain(theta2)}°. EP diukur dari posisi terendah. Galat energi yang sangat kecil berasal dari perhitungan komputer, bukan dari gesekan.`,
    };
  });
}
