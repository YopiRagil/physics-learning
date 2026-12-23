// Menengah level: the air has to flow on behind the rotor. Taking too much speed makes it go around instead.
import { BETZ, powerShare, windPower } from '../../../core/physics/wind-turbine';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  rest: number; // percent of the wind speed left behind
  wind: number; // m/s
  blade: number; // m
}

const PLAY = 10;
const [WIDE, SMALL] = [95, 15]; // percent, sweep
const R = 36; // px
const GRAPH = { x: 272, y: 66, width: 112, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 146, scale: 1, yaw: 0.45, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Tabung aliran udara yang melebar di belakang turbin, dan grafik bagian daya yang diambil', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { rest: 33, wind: 8, blade: 60 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const percent = played === null ? v.rest : WIDE + (SMALL - WIDE) * (played / PLAY);
    const x2 = percent / 100;
    const share = powerShare(x2);
    const middle = (1 + x2) / 2;
    /** Speed compared with the wind along the tube, and the radius that keeps the flow the same. */
    const speed = (x: number) => 1 - (1 - x2) / (1 + Math.exp(-x / 14));
    const radius = (x: number) => R * Math.sqrt(middle / speed(x));

    kit.clear();
    const ring = (x: number, a: number): Vec3 => [x, radius(x) * Math.cos(a), radius(x) * Math.sin(a)];
    for (let i = 0; i < 15; i += 1) {
      const [x0, x1] = [-98 + i * 13.07, -98 + (i + 1) * 13.07];
      const s = speed((x0 + x1) / 2);
      const color = `rgb(${Math.round(99 + 26 * s)},${Math.round(102 + 109 * s)},${Math.round(241 + 11 * s)})`;
      for (let k = 0; k < 16; k += 1) {
        const [a0, a1] = [(Math.PI * k) / 8, (Math.PI * (k + 1)) / 8];
        view.face([ring(x0, a0), ring(x1, a0), ring(x1, a1), ring(x0, a1)], color, { opacity: 0.13 });
      }
    }
    // the rotor stands across the x axis: draw its blades in the yz plane
    const turn = time * 2.4;
    for (let i = 0; i < 3; i += 1) {
      const a = turn + (i * 2 * Math.PI) / 3;
      const p = (along: number, across: number): Vec3 => [0, Math.cos(a) * along - Math.sin(a) * across, Math.sin(a) * along + Math.cos(a) * across];
      view.face([p(0, -2), p(R, -0.8), p(R, 0.8), p(8, 4), p(0, 2)], COLORS.blade, { bias: 20 });
    }
    view.cylinder([4, -84, 0], 2.4, 84, '#94a3b8', { bias: -20 });
    // grains of air: equal steps of time, so they crowd where the air is slow
    const total = 7; // s to cross
    for (let i = 0; i < 26; i += 1) {
      let left = ((time * 0.9 + (i * total) / 26) % total) / total;
      let x = -98;
      const step = 4;
      let sum = 0;
      for (let q = -98; q < 98; q += step) sum += step / speed(q);
      left *= sum;
      while (left > 0 && x < 98) {
        left -= step / speed(x);
        x += step;
      }
      const a = i * 2.4;
      const inside = 0.35 + 0.55 * ((i * 0.618) % 1);
      view.ball([Math.min(98, x + left * speed(x)), radius(x) * inside * Math.cos(a), radius(x) * inside * Math.sin(a)], 2.4, '#e0f2fe', { bias: 10 });
    }
    view.arrow([-108, 0, 0], [-108 + 34, 0, 0], COLORS.wind, 5, { bias: 100 });
    view.arrow([66, 0, 0], [66 + 34 * x2, 0, 0], COLORS.slow, 5, { bias: 100 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 100, 80, 'sisa laju angin (%)', 'daya diambil (%)');
    kit.line(X(0), Y(100 * BETZ), X(100), Y(100 * BETZ), COLORS.warn, 1, '4 4');
    kit.text(X(100), Y(100 * BETZ) - 5, 'batas Betz 59,3%', 'k-muted', 'end', COLORS.warn);
    kit.path(`M ${Array.from({ length: 51 }, (_, i) => i * 2).map((p) => `${X(p).toFixed(1)} ${Y(100 * powerShare(p / 100)).toFixed(1)}`).join(' L ')}`, COLORS.power, 2.2);
    kit.circle(X(percent), Y(100 * share), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Diambil ${formatFixed(100 * share, 1)}% daya angin`, 'k-strong', 'start', COLORS.power);
    kit.text(388, 18, `sisa laju ${formatFixed(percent, 0)}%`, 'k-strong', 'end', COLORS.wind);
    const best = Math.abs(x2 - 1 / 3) < 0.05;
    kit.text(200, 272, best ? 'Paling baik: sisa laju sepertiga' : x2 < 1 / 3 ? 'Terlalu direm: udara memilih lewat samping' : 'Terlalu sedikit direm: banyak energi lolos', 'k-strong', 'middle', best ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Tabung: udara yang melewati turbin. Geser untuk memutar.', 'k-muted', 'middle');
    const all = windPower(v.blade, v.wind) / 1e6;
    return {
      formulaHtml: `C<sub>p</sub> = ½ (1 + x)(1 − x²) = ½ × ${formatFixed(1 + x2, 2)} × ${formatFixed(1 - x2 * x2, 2)} = <b>${formatFixed(share, 3)}</b>`,
      items: [
        { label: 'Laju udara di turbin', value: formatFixed(v.wind * middle, 1), unit: 'm/s' },
        { label: 'Laju udara di belakang', value: formatFixed(v.wind * x2, 1), unit: 'm/s' },
        { label: 'Daya angin pada luas sapuan', value: formatFixed(all, 2), unit: 'MW' },
        { label: 'Daya yang bisa diambil', value: formatFixed(all * share, 2), unit: 'MW' },
      ],
      note: 'Turbin dianggap cakram tipis tanpa gesekan, dan udara di belakangnya tidak berputar. Turbin besar sungguhan mencapai 75–80% dari batas Betz. Bila udara direm sangat kuat, alirannya bergolak dan rumus ini tinggal perkiraan.',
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
