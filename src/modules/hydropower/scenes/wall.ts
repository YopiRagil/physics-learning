// Dasar level: the pressure on a dam grows with depth, not with the length of the lake.
import { jet, waterPressure } from '../../../core/physics/hydropower';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  water: number; // m
  hole: number; // m above the foot
  lake: string; // m, length of the lake
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 176, scale: 1, yaw: 0.28, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Bendungan dengan panah tekanan air yang makin panjang ke bawah dan air yang memancar dari lubang', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { water: 40, hole: 10, lake: '1000' };
  let time = 0;

  const draw = (): Readout => {
    const depth = Math.max(0, v.water - v.hole);
    const main = jet(depth, v.hole);
    const kPa = waterPressure(depth) / 1000;
    const bottom = waterPressure(v.water) / 1000;
    const k = 1.8; // px per m
    const top = 55 * k;
    const back = -28; // upstream face
    const face = (y: number) => back + 8 + ((top - y) / top) * 40;
    const DEPTH = 64;

    kit.clear();
    view.box([0, -6, 0], [196, 12, DEPTH + 16], COLORS.rock, { bias: -400 });
    view.prism([[back, 0], [face(0), 0], [face(top), top], [back, top]], 0, DEPTH, COLORS.dam, { bias: -20 });
    const near = v.lake === '100';
    const far = near ? -78 : -98;
    const level = v.water * k;
    if (near) view.prism([[-98, 0], [far, 0], [far, top * 0.98], [-98, top * 1.05]], 0, DEPTH, COLORS.grass, { bias: -60 });
    view.prism([[far, 0], [back, 0], [back, level], [far, level]], 0, DEPTH, COLORS.water, { opacity: 0.55, bias: -30 });
    for (let i = 0; i < 3; i += 1) {
      const x = far + ((i * 0.33 + time * 0.05) % 1) * (back - far - 10);
      view.line([[x, level, -18 + i * 16], [x + 8, level, -18 + i * 16]], COLORS.foam, 1.4, { bias: 20 });
    }
    for (let y = 2.5; y < v.water; y += 5) {
      const long = ((v.water - y) / 50) * 42;
      if (long > 2) view.arrow([back - long - 1, y * k, DEPTH / 2 + 1], [back - 1, y * k, DEPTH / 2 + 1], COLORS.push, 3, { bias: 150 });
    }
    // jets: the chosen hole in front, two fixed ones behind it for comparison
    const spray = (height: number, z: number, strong: boolean) => {
      const { speed, range } = jet(v.water - height, height);
      const x0 = face(height * k);
      view.line([[x0, height * k, z], [x0 + 2.5, height * k, z]], '#0f172a', strong ? 6 : 4, { bias: 190 });
      if (speed === 0) return;
      const at = (part: number): Vec3 => [x0 + part * range * k, height * k * (1 - part * part), z];
      view.line(Array.from({ length: 21 }, (_, i) => at(i / 20)), COLORS.water, strong ? 4 : 2, { opacity: strong ? 1 : 0.6, bias: 200 });
      for (let i = 0; i < 8; i += 1) view.ball(at((i / 8 + time * 0.45) % 1), strong ? 2 : 1.2, COLORS.foam, { bias: 205 });
      view.line([[at(1)[0] - 6, 0.5, z], [at(1)[0] + 6, 0.5, z]], COLORS.foam, 3, { bias: 205 });
    };
    spray(35, -22, false);
    spray(20, -4, false);
    spray(v.hole, 20, true);
    view.label([far, level, 0], 'k-text', near ? 'danau 100 m' : v.lake === '1000' ? '← danau 1 km' : '← danau 10 km', { dy: -14, anchor: 'start' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 50, 500, 'kedalaman (m)', 'tekanan (kPa)');
    kit.line(X(0), Y(0), X(v.water), Y(bottom), COLORS.push, 2);
    if (depth > 0) kit.circle(X(depth), Y(kPa), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, depth > 0 ? 'titik putih: di lubang' : 'garis: sampai dasar', 'k-muted', 'middle');

    kit.text(12, 18, depth > 0 ? `Di lubang: ${formatNumber(kPa, 0)} kPa` : 'Lubang di atas air', 'k-strong');
    kit.text(388, 18, `di dasar: ${formatNumber(bottom, 0)} kPa`, 'k-strong', 'end', '#fdba74');
    kit.text(12, 34, depth > 0 ? `lubang ${formatNumber(depth, 0)} m di bawah permukaan` : 'tidak ada tekanan air di sini', 'k-text');
    kit.text(200, 272, depth > 0 ? 'Makin dalam, makin kuat air mendorong dan memancar' : 'Lubang tidak terendam, jadi tidak ada pancaran', 'k-strong', 'middle', depth > 0 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Lubang hanya percobaan pikiran. Danau tidak sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: `P = ρ g h = 1000 × 9,81 × ${formatNumber(depth, 0)} = <b>${formatNumber(kPa, 0)} kPa</b>`,
      items: [
        { label: 'Dorongan pada tiap m², setara berat', value: formatNumber(depth, 0), unit: 'ton' },
        { label: 'Laju pancaran', value: formatNumber(main.speed, 1), unit: 'm/s' },
        { label: 'Jatuh sejauh', value: formatNumber(main.range, 0), unit: 'm' },
      ],
      note: 'Tekanan yang ditampilkan hanya dari air, tanpa tekanan udara. Pancarannya ideal, tanpa gesekan.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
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
