// Menengah level: the same thrust from a little fast air or a lot of slow air, and what that costs in fuel.
import { CORE_FLOW, cruise } from '../../../core/physics/jet-engine';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { along, around, axes, blades, COLORS, core, coreAir, GRAPH, hash, heatColor, niceMax, path, shell, stage } from './view';

interface Values {
  bypass: number;
  force: number; // kN
  flight: number; // m/s
}

const PLAY = 8;
const SIZE = 0.42; // the core is drawn smaller here
const CORE = 40 * SIZE; // radius of the core intake, px
const FAN_X = -96;
const DUCT_END = 10;
const TEMPERATURE = [[-100, 288], [-20, 700], [-6, 750], [24, 1500], [60, 1050], [100, 850]] as const;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 146, scale: 1, yaw: 0.38, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Mesin turbofan terbuka: kipas mendorong udara lewat inti dan lewat saluran luar, serta grafik bahan bakar terhadap rasio bypass', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.25, pitch: [0.08, 0.5] });
  let v: Values = { bypass: 5, force: 25, flight: 250 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const now = cruise(v.bypass, v.force * 1000, v.flight);
    const bare = cruise(0, v.force * 1000, v.flight);
    const outer = CORE * Math.sqrt(1 + v.bypass);
    const fan = v.bypass > 0;

    kit.clear();
    if (fan) {
      shell(view, [[-108, outer * 1.03], [-60, outer * 1.03], [DUCT_END, outer * 0.92]], COLORS.duct, -800);
      blades(view, FAN_X, 4, outer * 0.97, 18, time * 3, COLORS.fan, 2.4);
    }
    core(view, time * 7, time, true, SIZE);
    const jet = 30 + (now.exit - 150) * 0.16;
    const inner = path([[-122, -100, 45], [-100, 60, 55], [60, 126, jet]]);
    const wide = path([[-122, FAN_X, 45], [FAN_X, DUCT_END, 60], [DUCT_END, 126, jet]]);
    for (let i = 0; i < 8 * (1 + v.bypass); i += 1) {
      const angle = hash(i, 6) * 2 * Math.PI;
      if (i < 8) {
        const x = inner.at((hash(i) * inner.total + time) % inner.total);
        view.ball(coreAir(x, hash(i, 5), angle, SIZE), 2.3, heatColor(along(TEMPERATURE, x)), { bias: 2 });
      } else {
        const x = wide.at((hash(i) * wide.total + time) % wide.total);
        const r = Math.sqrt(CORE ** 2 * 1.15 + (outer ** 2 * 0.86 - CORE ** 2 * 1.15) * hash(i, 5));
        view.ball(around(x, x > DUCT_END ? r * 0.94 : r, angle), 2.3, COLORS.cold, { bias: 1 });
      }
    }
    if (fan) view.label([FAN_X, outer, 0], 'k-text', 'kipas', { dy: -7 });
    view.label([56, CORE, 0], 'k-text', 'inti', { dy: -9 });
    view.paint(kit.layer);

    const top = niceMax(bare.fuel * 3600);
    const { X, Y } = axes(kit, GRAPH, 12, top, 'rasio bypass', 'bahan bakar (kg/jam)');
    const points = Array.from({ length: 49 }, (_, i) => i / 4).map((b) => `${X(b).toFixed(1)} ${Y(cruise(b, v.force * 1000, v.flight).fuel * 3600).toFixed(1)}`);
    kit.path(`M ${points.join(' L ')}`, COLORS.warn, 2);
    kit.circle(X(v.bypass), Y(now.fuel * 3600), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'dorongan tetap', 'k-muted', 'middle');

    kit.text(12, 18, `Dorongan ${formatNumber(v.force, 0)} kN`, 'k-strong');
    kit.text(388, 18, `efisiensi dorong ${formatNumber(now.efficiency * 100, 0)}%`, 'k-strong', 'end', fan ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `udara ${formatNumber(now.flow, 0)} kg/s, keluar ${formatNumber(now.exit, 0)} m/s`, 'k-text');
    kit.text(200, 272, fan ? `Bahan bakarnya tinggal ${formatNumber((now.fuel / bare.fuel) * 100, 0)}% dari mesin tanpa kipas` : 'Tanpa kipas: sedikit udara, semburannya sangat kencang', 'k-strong', 'middle', fan ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Banyak butir sebanding dengan massa udara. Gerak diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `η<sub>dorong</sub> = 2 / (1 + v<sub>keluar</sub> / v<sub>pesawat</sub>) = 2 / (1 + ${formatNumber(now.exit, 0)} / ${formatNumber(v.flight, 0)}) = <b>${formatNumber(now.efficiency * 100, 0)}%</b>`,
      items: [
        { label: 'Udara lewat inti', value: CORE_FLOW, unit: 'kg/s' },
        { label: 'Udara lewat saluran luar', value: formatNumber(CORE_FLOW * v.bypass, 0), unit: 'kg/s' },
        { label: 'Daya untuk mempercepat udara', value: formatNumber(now.jetPower / 1e6, 1), unit: 'MW' },
        { label: 'Bahan bakar', value: formatNumber(now.fuel * 3600, 0), unit: 'kg/jam' },
      ],
      note: 'Semua udara dianggap keluar dengan satu laju, dan 45% energi bahan bakar menjadi energi gerak udara. Hambatan dan berat kipas yang besar tidak dihitung.',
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
