// Lanjut level: how deep the waves reach into food before their power is spent.
import { BANDS, FOODS, type FoodKey, penetration, reflected, wavelength } from '../../../core/physics/microwave';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  food: FoodKey;
  thickness: number; // cm
}

const DEEP = 20; // cm
const PX = 7; // px per cm
const GRAPH = { x: 272, y: 66, width: 112, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 148, scale: 1, yaw: 0.4, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Gelombang mikro yang masuk ke sepotong makanan dan melemah, dan grafik daya yang tersisa terhadap kedalaman', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { food: 'water', thickness: 6 };
  let time = 0;

  const draw = (): Readout => {
    const food = FOODS[v.food];
    const depth = penetration(v.food) * 100; // cm
    const lambda = wavelength(BANDS.home.frequency) * 100;
    const inside = lambda / Math.sqrt(food.real);
    const left = Math.exp(-v.thickness / depth);
    const back = reflected(v.food);

    kit.clear();
    const x0 = -48; // front surface
    const x1 = x0 + v.thickness * PX;
    const slices = 14;
    for (let i = 0; i < slices; i += 1) {
      const [a, b] = [x0 + ((x1 - x0) * i) / slices, x0 + ((x1 - x0) * (i + 1)) / slices];
      const share = Math.exp(-(((i + 0.5) / slices) * v.thickness) / depth);
      view.box([(a + b) / 2, 0, 0], [b - a, 70, 56], food.color, { opacity: 0.12 + 0.4 * share, bias: i });
    }
    const wave = (x: number): Vec3 => {
      const cm = (x - x0) / PX;
      const inFood = cm > 0 && x < x1;
      const passed = x >= x1;
      const phase = cm <= 0 ? (2 * Math.PI * cm) / lambda : inFood ? (2 * Math.PI * cm) / inside : (2 * Math.PI * v.thickness) / inside + (2 * Math.PI * (cm - v.thickness)) / lambda;
      const size = cm <= 0 ? 1 : passed ? Math.sqrt(left) : Math.exp(-cm / depth / 2);
      return [x, 26 * size * Math.sin(phase - time * 6), 0];
    };
    const from = -104;
    view.line(Array.from({ length: 261 }, (_, i) => wave(from + (i * 212) / 260)), COLORS.wave, 2.4, { bias: 150 });
    view.arrow([-104, 46, 0], [-60, 46, 0], COLORS.wave, 4.5, { bias: 160 });
    if (back > 0.12) view.arrow([-60, -48, 0], [-60 - 44 * back, -48, 0], COLORS.warn, 4.5, { bias: 160 });
    if (left > 0.05 && x1 < 78) view.arrow([x1 + 4, 46, 0], [x1 + 4 + 26 * left, 46, 0], COLORS.wave, 4.5, { bias: 160 });
    if (depth < v.thickness) view.line([[x0 + depth * PX, -35, 28], [x0 + depth * PX, 35, 28]], '#ffffff', 1.6, { dash: '4 4', bias: 170 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, DEEP, 100, 'kedalaman (cm)', 'daya tersisa (%)');
    for (const key of Object.keys(FOODS) as FoodKey[]) {
      const d = penetration(key) * 100;
      const chosen = key === v.food;
      kit.path(`M ${Array.from({ length: 81 }, (_, i) => i / 4).map((cm) => `${X(cm).toFixed(1)} ${Y(100 * Math.exp(-cm / d)).toFixed(1)}`).join(' L ')}`, chosen ? FOODS[key].color : '#475569', chosen ? 2.4 : 1.2);
    }
    kit.circle(X(v.thickness), Y(100 * left), 4.5, '#ffffff', '#0f172a');

    const text = depth > 100 ? `${formatFixed(depth / 100, 0)} m` : `${formatFixed(depth, 1)} cm`;
    kit.text(12, 18, `Daya tembus ${text}`, 'k-strong', 'start', food.color);
    kit.text(388, 18, food.name, 'k-strong', 'end', food.color);
    kit.text(12, 34, `di ujung belakang tersisa ${formatFixed(100 * left, left < 0.1 ? 1 : 0)}%`, 'k-text');
    kit.text(200, 272, depth > 100 ? 'Es hampir tidak menyerap gelombang mikro' : left < 0.1 ? 'Bagian dalam hanya panas karena rambatan kalor' : 'Gelombang masih mencapai sisi belakang', 'k-strong', 'middle', left < 0.1 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Kuning: gelombang. Jingga: bagian yang memantul.', 'k-muted', 'middle');
    return {
      formulaHtml: `P = P₀ e<sup>−x/D</sup> = 100% × e<sup>−${formatNumber(v.thickness, 1)} / ${formatFixed(depth, 1)}</sup> = <b>${formatFixed(100 * left, 1)}%</b>`,
      items: [
        { label: 'Daya tembus D (tersisa 37%)', value: text, unit: '' },
        { label: 'Panjang gelombang di dalam bahan', value: formatFixed(inside, 1), unit: 'cm' },
        { label: 'Memantul di permukaan', value: formatFixed(100 * back, 0), unit: '%' },
        { label: 'Diserap di dalam potongan', value: formatFixed(100 * (1 - left), 1), unit: '%' },
      ],
      note: 'Persen tersisa dan diserap dihitung dari daya yang berhasil masuk. Sifat listrik bahan pada 2,45 GHz adalah nilai khas yang berubah menurut suhu, kadar air, dan garam. Pantulan dihitung untuk permukaan datar yang luas; di oven, gelombang yang memantul kembali lagi dari dinding.',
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
