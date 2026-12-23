// Menengah level: heat goes from hot to cold because that raises the total entropy, up to the common temperature.
import { afterHeat, balanceOf, COPPER } from '../../../core/physics/entropy';
import { formatFixed } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage, warmth } from './view';

interface Values {
  hot: number; // Celsius
  cold: number;
  hotMass: number;
  coldMass: number;
  moved: number; // % of the heat that evens out the temperatures
}

const PLAY = 10;
const KELVIN = 273.15;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 170, scale: 1, yaw: 0.35, pitch: 0.32 };
  const { kit, view, svg } = stage(host, 'Balok tembaga panas dan dingin yang bersentuhan dengan kalor berpindah, dan grafik entropi total', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { hot: 80, cold: 20, hotMass: 1, coldMass: 1, moved: 40 };
  let played: number | null = null;

  const draw = (): Readout => {
    const blocks = { hot: v.hot + KELVIN, cold: v.cold + KELVIN, hotMass: v.hotMass, coldMass: v.coldMass };
    const balance = balanceOf(blocks);
    const need = v.hotMass * COPPER * (blocks.hot - balance);
    const moved = played === null ? v.moved : (100 * (1 - Math.exp(-played / 2))) / (1 - Math.exp(-PLAY / 2));
    const now = afterHeat(blocks, (need * moved) / 100);
    const best = afterHeat(blocks, need).total;

    kit.clear();
    view.box([0, -5, 0], [196, 8, 84], '#1e293b', { bias: -400 });
    const size = (mass: number) => 40 * Math.cbrt(mass);
    const [a, b] = [size(v.hotMass), size(v.coldMass)];
    const tint = (kelvin: number) => warmth((kelvin - KELVIN) / 100);
    const middle = (a - b) / 2;
    view.box([middle - a / 2 - 1, a / 2, 0], [a, a, a], tint(now.hot), { bias: 0 });
    view.box([middle + b / 2 + 1, b / 2, 0], [b, b, b], tint(now.cold), { bias: 0 });
    // atoms on the front faces shake harder when hot
    const shake = (kelvin: number, i: number) => 1.6 * Math.sqrt(Math.max(0, kelvin - 230) / 100) * Math.sin(17 * (played ?? 0) + i * 2.1);
    for (const [x, s, kelvin] of [[middle - a / 2 - 1, a, now.hot], [middle + b / 2 + 1, b, now.cold]] as const) {
      for (let i = 0; i < 9; i += 1) view.ball([x + ((i % 3) - 1) * s * 0.3 + shake(kelvin, i), s / 2 + (Math.floor(i / 3) - 1) * s * 0.3 + shake(kelvin, i + 5), s / 2 + 2], 2.6, '#fef3c7', { bias: 60 });
    }
    const back = moved > 100.5;
    if (Math.abs(now.hot - now.cold) > 0.6) {
      const y = Math.max(a, b) + 14;
      view.arrow([middle + -26, y, 0], [middle + 26, y, 0], back ? COLORS.warn : COLORS.heat, 5, { bias: 80 });
      view.label([middle, y, 0], 'k-text', 'kalor', { dy: -9 });
    }
    view.label([middle - 4, 0, a / 2], 'k-strong', `${formatFixed(now.hot - KELVIN, 0)} °C`, { dx: -6, dy: 20, anchor: 'end' });
    view.label([middle + 4, 0, b / 2], 'k-strong', `${formatFixed(now.cold - KELVIN, 0)} °C`, { dx: 6, dy: 20, anchor: 'start' });
    view.paint(kit.layer);

    const top = niceMax(best);
    const { X, Y } = axes(kit, GRAPH, 160, top, 'kalor pindah (% setimbang)', 'entropi total (J/K)');
    kit.path(`M ${Array.from({ length: 81 }, (_, i) => i * 2).map((p) => `${X(p).toFixed(1)} ${Y(Math.max(0, afterHeat(blocks, (need * p) / 100).total)).toFixed(1)}`).join(' L ')}`, COLORS.total, 2.2);
    kit.line(X(100), 66, X(100), 196, COLORS.muted, 1, '3 3');
    kit.circle(X(moved), Y(Math.max(0, now.total)), 4.5, '#ffffff', '#0f172a');

    const sign = (value: number) => `${value < 0 ? '−' : '+'}${formatFixed(Math.abs(value), 1)}`;
    kit.text(12, 18, `Entropi total ${sign(now.total)} J/K`, 'k-strong', 'start', back ? COLORS.warn : COLORS.total);
    kit.text(388, 18, `setimbang pada ${formatFixed(balance - KELVIN, 1)} °C`, 'k-strong', 'end');
    kit.text(12, 34, `kalor pindah ${formatFixed((need * moved) / 100 / 1000, 1)} kJ`, 'k-text');
    kit.text(200, 272, back ? 'Entropi total turun: tidak pernah terjadi sendiri' : moved > 99.5 ? 'Setimbang: entropi total sudah paling besar' : 'Entropi total naik: kalor pindah dengan sendirinya', 'k-strong', 'middle', back ? COLORS.warn : COLORS.good);
    kit.text(200, 288, back ? 'Balok dingin sudah lebih panas, tetapi masih menerima kalor.' : 'Yang dingin bertambah lebih banyak daripada yang panas berkurang.', 'k-muted', 'middle');
    return {
      formulaHtml: `ΔS = m c ln(T<sub>akhir</sub> / T<sub>awal</sub>): ${sign(now.lost)} (panas) ${sign(now.gained)} (dingin) = <b>${sign(now.total)} J/K</b>`,
      items: [
        { label: 'Entropi balok panas', value: sign(now.lost), unit: 'J/K' },
        { label: 'Entropi balok dingin', value: sign(now.gained), unit: 'J/K' },
        { label: 'Paling besar yang bisa dicapai', value: sign(best), unit: 'J/K' },
      ],
      note: 'Dua balok tembaga (385 J/(kg·K)) tanpa kalor yang hilang ke luar. Suhu dalam rumus memakai kelvin. Pada animasi, kalor pindah makin lambat saat suhunya mendekat; lamanya hanya contoh.',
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
