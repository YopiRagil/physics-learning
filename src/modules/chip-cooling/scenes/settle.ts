// Dasar level: the same processor with a bare top, a metal plate or plate fins, with or without a fan. Its temperature climbs until
// it settles, or until the processor switches itself off at 100 °C. One second on screen is one minute.
import { type CoolerKind, FIN_LENGTH, LIMIT, simpleCooler, timeToLimit, warming } from '../../../core/physics/chip-cooling';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { air, axes, board, clamp, COLORS, curve, fan, fins, GRAPH, hash, heat, MM, part, runner, span, stage, WIDE } from './view';

interface Values { cooler: CoolerKind; fan: 'off' | 'on'; power: number; room: number }

const END = 30; // minutes
const NAMES: Record<CoolerKind, string> = { bare: 'tanpa pendingin', plate: 'pelat logam', fins: 'sirip logam' };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 200, scale: 1, yaw: 0.5, pitch: 0.34 };
  const { kit, view, svg } = stage(host, 'Prosesor di papan rangkaian dengan pendingin dan kipas pilihan, serta grafik suhunya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.45, pitch: [0.12, 0.7] });

  const draw = (v: Values, t: number): Readout => {
    kit.clear();
    const blown = v.fan === 'on';
    const { resistance, tau, area } = simpleCooler(v.cooler, blown);
    const goal = v.room + v.power * resistance;
    const stop = timeToLimit(v.room, v.power, resistance, tau) / 60; // minutes
    const at = (minute: number) => (minute <= stop ? warming(v.room, v.power, resistance, tau, minute * 60) : v.room + (LIMIT - v.room) * Math.exp((-60 * (minute - stop)) / tau));
    const minute = Math.min(t, END);
    const now = at(minute);
    const off = minute > stop;
    const color = heat(now);

    // ---- picture
    board(view);
    const low = 24;
    view.box([0, 4, 0], [44, 8, 44], '#334155', { bias: -700 });
    view.box([0, 16, 0], [15 * MM * 1.8, 16, 15 * MM * 1.8], color, { bias: -600 });
    const high = v.cooler === 'fins' ? FIN_LENGTH * 1000 * MM : 0;
    if (v.cooler !== 'bare') view.box([0, low + 3, 0], [WIDE, 5, WIDE], color, { bias: -400 });
    if (v.cooler === 'fins') fins(view, low + 5.5, high, (u) => heat(now - (now - v.room) * 0.35 * u), 8, 4);
    // heat leaving the chip
    const flow = off ? 0 : v.power / 65;
    const beads = Math.round(4 + 14 * flow);
    if (!off) {
      for (let i = 0; i < beads; i += 1) {
        const u = part(hash(i + 300) + t * 0.45);
        const spread = v.cooler === 'bare' ? 13 : 13 + (WIDE / 2 - 18) * clamp(u * 1.6);
        view.ball([(2 * hash(i + 320) - 1) * spread, low + 2 + u * (high + 26), (2 * hash(i + 340) - 1) * spread], 2.6, '#fb923c', { bias: 90 });
      }
    }
    const tall = Math.max(high, 26);
    air(view, low + 4, tall, blown, blown ? 0.55 : 0.12, t, v.room, now, 24);
    if (blown) fan(view, -WIDE / 2 - 16, low + 6 + 24, 27, t * 9, 200);
    view.label([0, 0, 65], 'k-text', off ? 'prosesor mati' : `prosesor ${v.power} W`, { dy: 14, fill: off ? COLORS.warn : COLORS.hot });
    view.paint(kit.layer);

    // ---- graph
    const { X, Y } = axes(kit, GRAPH, END, 120, 'waktu (menit)', 'suhu (°C)');
    kit.line(X(0), Y(LIMIT), X(END), Y(LIMIT), COLORS.warn, 1.3, '4 3');
    kit.path(curve(span(0, END, 150).map((m) => [X(m), Y(at(m))])), 'rgba(203,213,225,0.45)', 1.5);
    kit.path(curve(span(0, Math.max(minute, 0.01), 150).map((m) => [X(m), Y(at(m))])), COLORS.good, 2.4);
    kit.circle(X(minute), Y(now), 4.5, '#ffffff', '#0f172a');
    kit.text(332, 240, 'merah: batas 100 °C', 'k-muted', 'middle', COLORS.warn);

    const settled = !off && stop === Infinity && Math.abs(goal - now) < 0.5;
    const whole = (x: number) => formatNumber(x, 0);
    const cm2 = area * 1e4;
    kit.text(12, 18, `Suhu ${whole(now)} °C`, 'k-strong');
    kit.text(388, 18, `menit ke-${formatNumber(minute, 1)}`, 'k-strong', 'end', COLORS.mark);
    kit.text(12, 34, `${NAMES[v.cooler]}, kipas ${blown ? 'menyala' : 'mati'}`, 'k-text');
    const status = off
      ? `Mencapai 100 °C pada menit ke-${formatNumber(stop, 1)}: mati sendiri`
      : settled
        ? 'Suhunya tetap: panas masuk = panas keluar'
        : stop === Infinity
          ? `Masih naik, menuju ${whole(goal)} °C`
          : 'Masih naik, dan akan sampai ke batas 100 °C';
    kit.text(200, 272, status, 'k-strong', 'middle', off || stop < Infinity ? COLORS.warn : settled ? COLORS.good : COLORS.hot);
    kit.text(200, 288, 'Jingga: panas. 1 detik di layar = 1 menit.', 'k-muted', 'middle');
    return {
      formulaHtml: `suhu akhir = suhu ruang + kenaikan = ${stop === Infinity ? `${v.room} + ${whole(goal - v.room)} = <b>${whole(goal)} °C</b>` : '<b>di atas batas 100 °C</b>'}`,
      items: [
        { label: 'Luas yang disentuh udara', value: formatNumber(cm2, cm2 < 10 ? 2 : 0), unit: 'cm²' },
        { label: 'Kenaikan suhu akhir tiap watt', value: formatNumber(resistance, resistance < 10 ? 2 : 0), unit: '°C' },
      ],
      note: 'Ukuran dan kuat angin adalah contoh. Seluruh logam dianggap sama panas, hanya siripnya yang makin sejuk ke ujung. Digambar 8 dari 20 sirip.',
    };
  };

  const run = runner<Values>({ cooler: 'fins', fan: 'off', power: 35, room: 25 }, 2, draw, orbit.reset, kit.destroy);
  return run.scene;
}
