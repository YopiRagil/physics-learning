// Dasar level: a charged capacitor released into a coil, beside a playground swing that moves in step.
import { angular, naturalFrequency, peakCurrent, period, release, storedEnergy } from '../../../core/physics/lc-oscillation';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, coil, COLORS, field, flow, GRAPH, niceMax, percent, plates, show, si, sig, stage, trace } from './view';

interface Values {
  voltage: number; // V
  inductance: number; // mH
  capacitance: number; // µF
}

const SLOW = 300;
const SPAN = 0.03; // s of circuit time
const PLAY = SPAN * SLOW; // s on screen
const V_MAX = 12;
const I_MAX = 1; // A, sets the drawing scale of the field

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.35, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Kapasitor bermuatan dihubungkan ke kumparan, dengan ayunan yang bergerak seirama', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.12, 0.42] });
  let v: Values = { voltage: 10, inductance: 40, capacitance: 100 };
  let time = 0; // s on screen

  const draw = (): Readout => {
    kit.clear();
    const [L, C] = [v.inductance / 1000, v.capacitance / 1e6];
    const x = angular(L, C) * (time / SLOW);
    const now = release(0, x);
    const volts = v.voltage * now.v;
    const top = peakCurrent(v.voltage, L, C);
    const amps = top * now.i;
    const energy = storedEnergy(v.voltage, C);

    const y = 42;
    const [capX, coilX, edge] = [-62, 52, 34];
    // the points have moved as far as charge has left the plate
    const shift = (26 * (v.voltage - volts)) / V_MAX;
    flow(view, [[capX, y + 13, 0], [capX, y + edge, 0], [coilX, y + edge, 0], [coilX, y + 24, 14]], shift);
    flow(view, [[coilX, y - 24, 14], [coilX, y - edge, 0], [capX, y - edge, 0], [capX, y - 13, 0]], shift);
    plates(view, [capX, y, 0], volts / V_MAX);
    coil(view, [coilX, y + 24, 0], 48, 14, 6, COLORS.copper);
    field(view, [coilX, y, 0], Math.max(-1, Math.min(1, amps / I_MAX)), 22);
    view.label([capX, y, 0], 'k-text', 'kapasitor', { dx: -4, dy: -54, fill: COLORS.electric });
    view.label([coilX, y, 0], 'k-text', 'kumparan', { dx: 14, dy: -44, fill: COLORS.magnetic });

    // swing: the angle follows the voltage, so height stands for electric and speed for magnetic energy
    const [bar, ground, rope] = [-16, -84, 52];
    const angle = (0.75 * volts) / V_MAX;
    view.box([-4, ground, 0], [150, 3, 50], '#166534', { bias: -300 });
    for (const px of [-42, 34]) for (const pz of [-16, 16]) view.line([[px, bar, 0], [px, ground, pz]], COLORS.wood, 3.4, { bias: -10 });
    view.line([[-42, bar, 0], [34, bar, 0]], COLORS.wood, 4);
    // swinging toward and away from the learner would be hidden, so the seat moves along x
    const seat: Vec3 = [-4 + rope * Math.sin(angle), bar - rope * Math.cos(angle), 0];
    for (const dz of [-8, 8]) view.line([[-4, bar, dz / 2], [seat[0], seat[1], dz]], COLORS.wire, 1.4, { bias: 20 });
    view.box(seat, [16, 3, 20], '#dc2626', { bias: 30, turn: angle });
    view.ball([seat[0] - 6 * Math.sin(angle), seat[1] + 8 * Math.cos(angle), 0], 6, '#fde68a', { bias: 40 });
    view.label([-4, ground, 25], 'k-muted', 'ayunan yang seirama', { dy: 15 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 1000 * SPAN, niceMax(1000 * energy), 'waktu (ms)', 'energi (mJ)');
    const steps = 200;
    const share = (part: 'electric' | 'magnetic') => trace(Array.from({ length: steps + 1 }, (_, k): [number, number] => [X((1000 * SPAN * k) / steps), Y(1000 * energy * release(0, (angular(L, C) * SPAN * k) / steps)[part])]));
    kit.path(share('electric'), COLORS.electric, 1.8);
    kit.path(share('magnetic'), COLORS.magnetic, 1.8);
    const ms = (1000 * time) / SLOW;
    kit.line(X(ms), Y(0), X(ms), GRAPH.y, '#ffffff', 0.8, '3 3');
    kit.circle(X(ms), Y(1000 * energy * now.electric), 3.6, COLORS.electric, '#0f172a');
    kit.circle(X(ms), Y(1000 * energy * now.magnetic), 3.6, COLORS.magnetic, '#0f172a');
    kit.text(326, 240, 'kuning: di kapasitor', 'k-text', 'middle', COLORS.electric);
    kit.text(326, 254, 'biru: di kumparan', 'k-text', 'middle', COLORS.magnetic);

    const half = x % Math.PI;
    const turned = Math.round(x / Math.PI) % 2 === 1;
    const status = now.electric > 0.98
      ? turned ? 'Kapasitor penuh lagi, tetapi tandanya terbalik' : 'Kapasitor penuh: semua energi di medan listrik'
      : now.magnetic > 0.98 ? 'Kapasitor kosong, arus terbesar: energi di kumparan'
        : half < Math.PI / 2 ? 'Kapasitor mengosongkan diri, arusnya makin besar' : 'Arus terus mengalir dan mengisi kapasitor lagi';
    kit.text(12, 18, `Tegangan ${show(volts, 'V', v.voltage)}`, 'k-strong');
    kit.text(388, 18, `arus ${show(amps, 'A', top)}`, 'k-strong', 'end', COLORS.magnetic);
    kit.text(12, 34, `di kapasitor ${percent(now.electric)}, di kumparan ${percent(now.magnetic)}`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', now.electric >= now.magnetic ? COLORS.electric : COLORS.magnetic);
    kit.text(200, 288, `Diperlambat ${SLOW} kali. Titik kuning menunjukkan arah arus.`, 'k-muted', 'middle');
    const T = period(L, C);
    return {
      formulaHtml: `T = 2π √(L C) = 2π √(${formatNumber(L, 2)} × ${formatNumber(C, 6)}) = <b>${sig(1000 * T)} ms</b>`,
      items: [
        { label: 'Bolak-balik tiap detik', value: sig(naturalFrequency(L, C)), unit: 'Hz' },
        { label: 'Arus terbesar', ...si(top, 'A') },
        { label: 'Energi seluruhnya', ...si(energy, 'J') },
      ],
      note: 'Kawat dan kumparan dianggap tanpa hambatan, jadi ayunannya tidak pernah berhenti. Tanda minus berarti arah atau kutubnya terbalik dari awal.',
      done: time >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      time = 0;
      return draw();
    },
    tick(dt) {
      if (time >= PLAY) time = 0;
      time = Math.min(PLAY, time + dt);
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
