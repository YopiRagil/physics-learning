// Menengah level: cells in series or parallel. The internal resistance pulls the voltage down when the current grows.
import { loaded, pack, type Arrangement } from '../../../core/physics/battery';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, lamp, niceMax, stage, wire } from './view';

interface Values {
  arrangement: Arrangement;
  count: number;
  internal: number; // ohm per cell
  load: number; // ohm
}

const EMF = 1.5;
const [HIGH, LOW] = [20, 0.5]; // ohm, start and end of the sweep
const PLAY = 9;
const GRAPH = { x: 268, y: 66, width: 114, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 176, scale: 1, yaw: 0.3, pitch: 0.35 };
  const { kit, view, svg } = stage(host, 'Beberapa baterai tersusun seri atau paralel menyalakan lampu, dan grafik tegangan terhadap arus', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { arrangement: 'series', count: 4, internal: 0.3, load: 10 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const load = played === null ? v.load : HIGH * (LOW / HIGH) ** (played / PLAY);
    const total = pack(v.arrangement, v.count, EMF, v.internal);
    const now = loaded(total.emf, total.internal, load);
    const best = total.emf ** 2 / (4 * total.internal);
    const series = v.arrangement === 'series';

    kit.clear();
    const gap = 29;
    const x = (i: number) => (i - (v.count - 1) / 2) * gap;
    const [first, last] = [x(0), x(v.count - 1)];
    for (let i = 0; i < v.count; i += 1) {
      // in series every second cell stands on its head, so short links join plus to minus
      const upright = !series || i % 2 === 0;
      view.cylinder([x(i), -30, 0], 11, 50, upright ? '#334155' : '#b45309', { bias: i });
      view.cylinder([x(i), upright ? 4 : -30, 0], 11.3, 16, upright ? '#b45309' : '#334155', { bias: i + 1 });
      view.cylinder([x(i), 20, 0], 4, 4, '#e2e8f0', { bias: i + 2 });
      view.label([x(i), 24, 0], 'k-strong', upright ? '+' : '−', { dy: -4 });
    }
    const speed = time * (0.3 + 2 * Math.min(1, now.current / 5));
    const lampAt: [number, number, number] = [0, 82, -10];
    const right = Math.max(last, 20) + 26;
    const left = Math.min(first, -20) - 26;
    if (series) {
      for (let i = 0; i < v.count - 1; i += 1) view.line([[x(i), i % 2 === 0 ? 24 : -32, 0], [x(i + 1), i % 2 === 0 ? 24 : -32, 0]], '#e2e8f0', 3, { bias: 30 });
      // electrons leave the minus end (foot of the first cell) and return to the plus end of the last cell
      const back: [number, number, number][] = v.count % 2 === 1 ? [[right, 44, 0], [last, 44, 0], [last, 24, 0]] : [[right, -32, 0], [last, -32, 0]];
      wire(view, [[first, -32, 0], [left, -32, 0], [left, 82, -10], lampAt, [right, 82, -10], ...back], speed, 14, 40);
    } else {
      for (let i = 0; i < v.count; i += 1) view.line([[x(i), 24, 0], [x(i), 40, 0]], '#e2e8f0', 2.4, { bias: 30 });
      wire(view, [[first, -32, 0], [last, -32, 0], [right, -32, 0], [right, 82, -10], lampAt, [left, 82, -10], [left, 40, 0], [first, 40, 0], [last, 40, 0]], speed, 14, 40);
    }
    lamp(view, lampAt, now.power, 90);
    view.paint(kit.layer);

    const short = total.emf / total.internal;
    const { X, Y } = axes(kit, GRAPH, niceMax(short), niceMax(total.emf), 'arus (A)', 'tegangan (V)');
    kit.line(X(0), Y(total.emf), X(short), Y(0), COLORS.curve, 2.2);
    kit.line(X(now.current), Y(now.voltage), X(now.current), Y(0), 'var(--c-stage-muted)', 1, '3 3');
    kit.circle(X(now.current), Y(now.voltage), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `${v.count} baterai ${series ? 'seri' : 'paralel'}: ${formatFixed(now.voltage, 2)} V`, 'k-strong', 'start', COLORS.curve);
    kit.text(388, 18, `beban ${formatFixed(load, 1)} Ω`, 'k-strong', 'end');
    kit.text(12, 34, `arus ${formatFixed(now.current, 2)} A, daya lampu ${formatFixed(now.power, 1)} W`, 'k-text');
    const drop = 1 - now.voltage / total.emf;
    const status = drop >= 0.5 ? 'Separuh dayanya atau lebih memanaskan baterai' : drop > 0.15 ? 'Tegangan mulai turun karena hambatan dalam' : 'Beban ringan: tegangan hampir penuh';
    kit.text(200, 272, status, 'k-strong', 'middle', drop >= 0.5 ? COLORS.bad : drop > 0.15 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Titik putih: keadaan sekarang. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `V = ε − I r = ${formatFixed(total.emf, 1)} − ${formatFixed(now.current, 2)} × ${formatNumber(total.internal, 3)} = <b>${formatFixed(now.voltage, 2)} V</b>`,
      items: [
        { label: 'GGL dan hambatan dalam susunan', value: `${formatFixed(total.emf, 1)} V; ${formatNumber(total.internal, 3)}`, unit: 'Ω' },
        { label: 'Daya lampu', value: formatFixed(now.power, 2), unit: 'W' },
        { label: 'Daya yang memanaskan baterai', value: formatFixed(now.heat, 2), unit: 'W' },
        { label: 'Daya lampu terbesar (beban = hambatan dalam)', value: formatFixed(best, 1), unit: 'W' },
      ],
      note: `Tiap baterai ${formatNumber(EMF, 1)} V. Hambatan dalam dianggap tetap; pada baterai sungguhan nilainya naik saat baterai menua, kosong, atau dingin.`,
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
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
