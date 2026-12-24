// Dasar level: air goes in slowly and comes out fast; the difference of momentum per second is the thrust.
import { thrust } from '../../../core/physics/jet-engine';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { along, COLORS, core, coreAir, GRAPH, hash, heatColor, niceMax, path, stage } from './view';

interface Values {
  flow: number; // kg/s
  exit: number; // m/s
  flight: number; // m/s
}

const PLAY = 8;
/** Drawn temperature along the engine; only for the colour. */
const TEMPERATURE = [[-100, 288], [-20, 700], [-6, 750], [24, 1500], [60, 1050], [100, 850]] as const;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 152, scale: 1, yaw: 0.38, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Mesin jet terbuka: udara masuk dari kiri, dimampatkan, dipanaskan, lalu menyembur ke kanan, serta batang momentum udara', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.25, pitch: [0.08, 0.5] });
  let v: Values = { flow: 100, exit: 600, flight: 100 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const force = thrust(v.flow, v.exit, v.flight) / 1000;
    const [into, out] = [(v.flow * v.flight) / 1000, (v.flow * v.exit) / 1000];

    kit.clear();
    core(view, time * 7, time, true);
    const route = path([[-122, -100, 30 + v.flight * 0.1], [-100, 60, 55], [60, 126, 40 + v.exit * 0.16]]);
    const count = Math.round(12 + v.flow / 6);
    for (let i = 0; i < count; i += 1) {
      const x = route.at((hash(i) * route.total + time) % route.total);
      view.ball(coreAir(x, hash(i, 5), hash(i, 6) * 2 * Math.PI), 2.3, heatColor(along(TEMPERATURE, x)), { bias: 1 });
    }
    view.label([-64, 58, 0], 'k-text', 'kompresor');
    view.label([6, 38, 0], 'k-text', 'pembakar');
    view.label([46, 58, 0], 'k-text', 'turbin');
    view.label([98, 38, 0], 'k-text', 'corong');
    const long = 12 + (70 * force) / 320;
    view.arrow([-6, -58, 0], [-6 - long, -58, 0], COLORS.thrust, 5, { bias: 600 });
    view.label([2, -58, 0], 'k-text', 'dorongan pada mesin', { dy: 4, anchor: 'start', fill: COLORS.thrust });
    view.paint(kit.layer);

    // momentum per second as bars
    const top = niceMax(out * 1.1);
    const base = GRAPH.y + GRAPH.height;
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${base} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'tiap detik (kN)', 'k-muted');
    for (const part of [0.5, 1]) kit.text(GRAPH.x - 5, base - GRAPH.height * part + 3.5, formatNumber(top * part, 1), 'k-muted', 'end');
    ([['masuk', into, COLORS.cold], ['keluar', out, COLORS.hot], ['selisih', force, COLORS.thrust]] as const).forEach(([name, value, color], i) => {
      const x = GRAPH.x + 6 + i * 35;
      const h = (GRAPH.height * value) / top;
      kit.rect(x, base - h, 27, h, color, color);
      kit.text(x + 13.5, base + 14, name, 'k-muted', 'middle');
      kit.text(x + 13.5, base - h - 4, formatNumber(value, 1), 'k-text', 'middle');
    });
    kit.text(326, 240, 'momentum udara', 'k-muted', 'middle');

    const weak = force < 0.4 * out;
    kit.text(12, 18, `Dorongan ${formatNumber(force, 1)} kN`, 'k-strong');
    kit.text(388, 18, `udara ${formatNumber(v.flow, 0)} kg/s`, 'k-strong', 'end', COLORS.cold);
    kit.text(12, 34, `masuk ${formatNumber(v.flight, 0)} m/s, keluar ${formatNumber(v.exit, 0)} m/s`, 'k-text');
    kit.text(200, 272, v.flight === 0 ? 'Pesawat diam: semua momentum keluar menjadi dorongan' : weak ? 'Udara hanya sedikit dipercepat: dorongannya kecil' : 'Udara dipercepat ke belakang, mesin terdorong ke depan', 'k-strong', 'middle', weak ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Biru: udara dingin. Kuning sampai merah: panas. Gerak diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `F = ṁ (v<sub>keluar</sub> − v<sub>pesawat</sub>) = ${formatNumber(v.flow, 0)} × (${formatNumber(v.exit, 0)} − ${formatNumber(v.flight, 0)}) = <b>${formatNumber(force, 1)} kN</b>`,
      items: [
        { label: 'Dorongan', value: formatNumber(force, 1), unit: 'kN' },
        { label: 'Laju pesawat', value: formatNumber(v.flight * 3.6, 0), unit: 'km/jam' },
        { label: 'Sama dengan berat', value: formatNumber(force / 9.80665, 1), unit: 'ton' },
      ],
      note: 'Banyaknya udara dan laju keluar dianggap tetap saat laju pesawat diubah. Pada mesin sungguhan keduanya ikut berubah. Massa bahan bakar, sekitar 2% dari udara, tidak dihitung.',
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
