// Lanjut level: mass and length ratios, energy bars, and how sensitive the chosen motion is to its starting angle.
import { energy, separation } from '../../../core/physics/double-pendulum';
import type { Params, State } from '../../../core/physics/double-pendulum';
import { formatSci } from '../../../core/format';
import type { Scene } from '../../../core/types';
import { COLORS, atRest, distance, drawPendulum, drawTrail, fixed, mountKit, plain, playedScene, runAt } from './view';

interface Values {
  start: string;
  mass: string;
  length: string;
}

const STARTS: Record<string, [number, number]> = { kecil: [10, 10], sedang: [60, 60], besar: [120, -10] };
const NUDGE = 0.01; // degrees, for the sensitivity readout
const FRAME = { x: 108, y: 138, scale: 38 };
const BASE = 232;
const FULL = 160; // height of the total-energy bar, px

/** Energies in joules, with the potential energy measured from the lowest position (both rods straight down). */
function energies(p: Params, s: State): { kinetic: number; potential: number; total: number } {
  const lowest = energy(p, [0, 0, 0, 0]);
  const total = energy(p, s) - lowest;
  const potential = energy(p, [s[0], s[1], 0, 0]) - lowest;
  return { kinetic: Math.max(0, total - potential), potential, total };
}

export function createScene(host: HTMLElement): Scene<Values> {
  const kit = mountKit(host, 'Bandul ganda dengan batang energi kinetik, potensial, dan total');
  return playedScene<Values>(kit, { start: 'besar', mass: '1', length: '1' }, ({ start, mass, length }, time) => {
    const p: Params = { m1: 1, m2: Number(mass), l1: 1, l2: Number(length) };
    const [theta1, theta2] = STARTS[start];
    const run = runAt(p, atRest(theta1, theta2), time);
    const nudged = runAt(p, atRest(theta1 + NUDGE, theta2), time);
    const state = run.states[run.index];
    const now = energies(p, state);
    const initial = energies(p, run.states[0]).total;

    drawTrail(kit, FRAME, p, run, COLORS.lower, 2, true);
    drawPendulum(kit, FRAME, p, run.shown, {
      rod: COLORS.rod,
      upper: COLORS.upper,
      lower: COLORS.lower,
      radius1: 7,
      radius2: 7 * Math.cbrt(p.m2),
    });

    kit.text(10, 18, `t = ${fixed(time, 1)} s`, 'k-strong');
    kit.text(10, 270, `m₁ = 1 kg, l₁ = 1 m`, 'k-text', 'start', COLORS.upper);
    kit.text(10, 287, `m₂ = ${plain(p.m2)} kg, l₂ = ${plain(p.l2)} m`, 'k-text', 'start', COLORS.lower);

    const bars: [string, number, string][] = [
      ['Kinetik', now.kinetic, COLORS.kinetic],
      ['Potensial', now.potential, COLORS.potential],
      ['Total', now.total, COLORS.total],
    ];
    kit.text(308, 28, 'Energi (J)', 'k-text', 'middle');
    kit.line(234, BASE - FULL, 386, BASE - FULL, COLORS.total, 1, '4 3');
    bars.forEach(([name, value, color], i) => {
      const x = 258 + i * 51;
      const height = (value / initial) * FULL;
      kit.rect(x - 16, BASE - height, 32, height, color, 'none', 2);
      kit.text(x, BASE - height - 6, fixed(value, 2), 'k-text', 'middle');
      kit.text(x, BASE + 15, name, 'k-muted', 'middle');
    });
    kit.line(234, BASE, 386, BASE, '#94a3b8', 1);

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
