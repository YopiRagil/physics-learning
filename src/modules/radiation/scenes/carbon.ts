// Lanjut level: the share of carbon-14 that is left tells the age, as long as the sample is clean.
import { carbon, MEAN_LIFE } from '../../../core/physics/radiation';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, scatter, stage } from './view';

interface Values {
  age: number; // years
  mixed: number; // %
  grams: number;
  hours: number;
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 142, scale: 1, yaw: 0.36, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Tulang terkubur di lapisan tanah dan sisa atom karbon-14 di dalamnya, serta grafik peluruhan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { age: 17000, mixed: 0, grams: 1, hours: 24 };
  let time = 0;

  const draw = (): Readout => {
    const now = carbon(v.age, v.mixed / 100, v.grams, v.hours);
    const off = now.found - v.age;

    kit.clear();
    // ground layers; the older the bone, the deeper it lies
    const layers = ['#65a30d', '#a16207', '#92400e', '#78350f', '#57340f', '#3f2a14'];
    layers.forEach((color, i) => view.box([-54, 44 - i * 17, -6], [82, 17, 60], color, { bias: -300 + i }));
    const deep = 38 - (v.age / 50000) * 76;
    const face = 25;
    view.box([-52, deep, face], [44, 14, 2], '#1c1917', { bias: 0 });
    view.line([[-68, deep, face + 2], [-36, deep, face + 2]], COLORS.bone, 6, { bias: 30 });
    for (const x of [-68, -36]) for (const y of [-2.6, 2.6]) view.ball([x, deep + y, face + 2], 4, COLORS.bone, { bias: 40 });
    // one hundred carbon-14 atoms from the time of death
    view.box([50, -4, 0], [78, 96, 4], '#0f172a', { bias: -200 });
    for (let i = 0; i < 100; i += 1) {
      const p: Vec3 = [17.5 + (i % 10) * 7.3, 38 - Math.floor(i / 10) * 9.2, 4];
      const rank = ((i * 37) % 100) / 100;
      const alive = rank < now.clean * (1 - v.mixed / 100);
      const fresh = !alive && rank < now.ratio;
      view.ball(p, 2.9, alive ? COLORS.good : fresh ? COLORS.warn : '#334155', { opacity: alive || fresh ? 1 : 0.7, bias: 20 });
    }
    const flash = Math.floor(time * 1.5);
    const pick = Math.floor(100 * scatter(flash, 1));
    const part = (time * 1.5) % 1;
    if (now.rate > 0.02) view.ball([17.5 + (pick % 10) * 7.3 + 20 * part, 38 - Math.floor(pick / 10) * 9.2 + 14 * part, 4 + 34 * part], 2.2, COLORS.beta, { opacity: 1 - part, bias: 90 });
    view.label([50, -52, 4], 'k-text', '100 atom semula', { dy: 14 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 50, 100, 'umur (ribu tahun)', 'C-14 tersisa (%)');
    kit.path(`M ${Array.from({ length: 51 }, (_, i) => `${X(i).toFixed(1)} ${Y(100 * Math.exp((-i * 1000) / MEAN_LIFE)).toFixed(1)}`).join(' L ')}`, COLORS.good, 2);
    kit.line(X(now.found / 1000), 196, X(now.found / 1000), Y(100 * now.ratio), COLORS.warn, 1.4, '3 3');
    kit.circle(X(v.age / 1000), Y(100 * now.clean), 4.5, '#ffffff', '#0f172a');
    kit.circle(X(now.found / 1000), Y(100 * now.ratio), 3.6, COLORS.warn, '#0f172a');
    kit.text(326, 240, 'putih: asli, jingga: terukur', 'k-muted', 'middle');

    const round = (value: number) => formatNumber(Math.round(value / 10) * 10, 0);
    kit.text(12, 18, `Umur asli ${formatNumber(v.age, 0)} tahun`, 'k-strong');
    kit.text(388, 18, `terukur ${round(now.found)} ± ${round(now.error)}`, 'k-strong', 'end', COLORS.warn);
    kit.text(12, 34, v.mixed > 0 ? `tercampur ${formatNumber(v.mixed, 1)}% karbon modern` : 'sampel bersih', 'k-text');
    kit.text(200, 272, Math.abs(off) > 3 * now.error ? 'Sedikit karbon modern membuatnya tampak jauh lebih muda' : now.error > 1000 ? 'Sisa C-14 terlalu sedikit: hasilnya tidak teliti' : 'Umur terukur cocok dengan umur asli', 'k-strong', 'middle', Math.abs(off) > 3 * now.error || now.error > 1000 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Hijau: C-14 yang tersisa. Jingga: C-14 dari karbon modern.', 'k-muted', 'middle');
    return {
      formulaHtml: `t = 8.267 × ln(N<sub>0</sub> / N) = 8.267 × ln(1 / ${formatNumber(now.ratio, 4)}) = <b>${round(now.found)} tahun</b>`,
      items: [
        { label: 'Peluruhan yang terjadi di sampel', value: formatNumber(now.rate, 2), unit: 'per menit' },
        { label: 'Total cacahan', value: formatNumber(now.counts, 0), unit: '' },
        { label: 'Meleset', value: round(Math.abs(off)), unit: 'tahun' },
      ],
      note: 'Semua peluruhan dianggap tercacah dan latar diabaikan. Umur ini belum dikalibrasi: kadar C-14 udara berubah-ubah, jadi laboratorium memakai kurva dari cincin pohon. Laboratorium modern menghitung atomnya langsung.',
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
