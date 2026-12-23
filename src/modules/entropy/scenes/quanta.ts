// Lanjut level: energy quanta hop at random between two solids and end up near the sharing with the most arrangements.
import { BOLTZMANN, hop, logWays } from '../../../core/physics/entropy';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  left: number;
  right: number;
  quanta: number;
  start: number; // % in the left solid
}

const PLAY = 12;
const RATE = 120; // hops per second
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 176, scale: 1, yaw: 0.35, pitch: 0.55 };
  const { kit, view, svg } = stage(host, 'Dua zat padat dengan tumpukan kuanta energi yang berpindah acak, dan grafik entropi terhadap pembagian energi', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { left: 16, right: 16, quanta: 60, start: 100 };
  let played: number | null = null;

  const draw = (): Readout => {
    const begin = Math.round((v.quanta * v.start) / 100);
    const cells = hop(v.left, v.right, v.quanta, begin, Math.floor((played ?? 0) * RATE));
    const inLeft = cells.slice(0, v.left).reduce((a, b) => a + b, 0);
    const ways = (q: number) => logWays(v.left, q) + logWays(v.right, v.quanta - q);
    const entropy = ways(inLeft);
    let best = 0;
    for (let q = 1; q <= v.quanta; q += 1) if (ways(q) > ways(best)) best = q;
    const relative = Math.exp(entropy - ways(best));

    kit.clear();
    view.box([0, -4, 0], [196, 8, 92], '#1e293b', { bias: -400 });
    const solid = (from: number, count: number, x0: number, color: string) => {
      const side = Math.ceil(Math.sqrt(count));
      for (let i = 0; i < count; i += 1) {
        const [x, z] = [x0 + ((i % side) - (side - 1) / 2) * 13, (Math.floor(i / side) - (side - 1) / 2) * 13];
        view.box([x, 0.8, z], [11, 1.6, 11], '#475569', { bias: -100 });
        const tall = cells[from + i] * 5;
        if (tall > 0) view.box([x, 1.6 + tall / 2, z], [8, tall, 8], color);
      }
    };
    solid(0, v.left, -46, COLORS.left);
    solid(v.left, v.right, 46, COLORS.right);
    view.label([-46, 0, 44], 'k-strong', `${inLeft} kuanta`, { dy: 18, fill: COLORS.left });
    view.label([46, 0, 44], 'k-strong', `${v.quanta - inLeft} kuanta`, { dy: 18, fill: COLORS.right });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, v.quanta, niceMax(ways(best)), 'kuanta di kiri', 'entropi (k)');
    kit.path(`M ${Array.from({ length: v.quanta + 1 }, (_, q) => `${X(q).toFixed(1)} ${Y(ways(q)).toFixed(1)}`).join(' L ')}`, COLORS.total, 2.2);
    kit.line(X(best), 66, X(best), 196, COLORS.muted, 1, '3 3');
    kit.circle(X(inLeft), Y(entropy), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Entropi ${formatFixed(entropy, 1)} k`, 'k-strong', 'start', COLORS.total);
    kit.text(388, 18, `paling mungkin ${best} di kiri`, 'k-strong', 'end');
    kit.text(12, 34, `${formatNumber(v.left, 0)} osilator kiri, ${formatNumber(v.right, 0)} kanan`, 'k-text');
    kit.text(200, 272, relative > 0.1 ? 'Dekat puncak: sebagian besar susunan ada di sini' : 'Jauh dari puncak: susunannya sangat sedikit', 'k-strong', 'middle', relative > 0.1 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Tiap balok adalah satu kuanta energi yang berpindah acak.', 'k-muted', 'middle');
    return {
      formulaHtml: `S = k ln(Ω<sub>kiri</sub> Ω<sub>kanan</sub>), Ω = (q + N − 1)! / [q! (N − 1)!]: <b>S = ${formatFixed(entropy, 1)} k</b>`,
      items: [
        { label: 'Banyak susunan', value: formatSci(Math.exp(entropy)) },
        { label: 'Dibandingkan yang terbanyak', value: relative > 0.01 ? formatFixed(relative * 100, 0) : formatSci(relative * 100), unit: '%' },
        { label: 'Entropi', value: formatSci(entropy * BOLTZMANN), unit: 'J/K' },
        { label: 'Rata-rata kuanta kiri / kanan', value: `${formatFixed(inLeft / v.left, 1)} / ${formatFixed((v.quanta - inLeft) / v.right, 1)}` },
      ],
      note: 'Model zat padat Einstein: semua osilator sama dan energinya bertingkat sama besar. Angka acaknya selalu sama supaya animasinya bisa diulang.',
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
