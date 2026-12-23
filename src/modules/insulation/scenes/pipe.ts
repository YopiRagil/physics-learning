// Lanjut level: wrapping a thin pipe can make it lose more heat, until the critical radius is passed.
import { criticalRadius, pipeLoss } from '../../../core/physics/insulation';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  radius: number; // mm
  thickness: number; // mm
  k: number; // W/(m C)
  film: number; // W/(m^2 C)
}

const HOTTER = 50; // C
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 196, scale: 1, yaw: 0.35, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Pipa panas dengan lapisan isolasi dan kalor yang keluar, serta grafik kalor terhadap tebal lapisan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { radius: 2, thickness: 5, k: 0.2, film: 10 };
  let time = 0;

  const draw = (): Readout => {
    const loss = (thickness: number) => pipeLoss(v.radius, thickness, v.k, v.film, HOTTER);
    const now = loss(v.thickness);
    const bare = loss(0);
    const critical = criticalRadius(v.k, v.film);
    const outer = v.radius + v.thickness;
    const best = Math.max(0, critical - v.radius);
    const skin = now / (2 * Math.PI * (outer / 1000) * v.film); // C above the air

    kit.clear();
    view.box([0, -6, 0], [180, 6, 130], '#1e293b', { bias: -600 });
    const px = Math.min(5, 54 / Math.max(outer, critical));
    view.cylinder([0, 0, 0], Math.max(1.2, v.radius * px), 104, COLORS.hot, { bias: 0 });
    if (v.thickness > 0) view.cylinder([0, 0, 0], outer * px, 82, COLORS.foam, { opacity: 0.4, bias: 40 });
    const ring = Array.from({ length: 49 }, (_, i): Vec3 => [critical * px * Math.cos((i * Math.PI) / 24), 83, critical * px * Math.sin((i * Math.PI) / 24)]);
    view.line(ring, COLORS.coat, 1.8, { dash: '4 3', bias: 90 });
    const long = 6 + 22 * Math.min(1.4, now / Math.max(bare, loss(best)));
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4 + 0.35;
      const start = outer * px + 4 + 5 * ((time * 0.6) % 1);
      view.arrow([start * Math.cos(a), 42, start * Math.sin(a)], [(start + long) * Math.cos(a), 42, (start + long) * Math.sin(a)], COLORS.heat, 3, { bias: 70 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 50, niceMax(Math.max(bare, loss(Math.min(50, best)))), 'tebal lapisan (mm)', 'kalor keluar (W/m)');
    kit.path(`M ${Array.from({ length: 101 }, (_, i) => i / 2).map((d) => `${X(d).toFixed(1)} ${Y(loss(d)).toFixed(1)}`).join(' L ')}`, COLORS.heat, 2.2);
    kit.line(X(0), Y(bare), X(50), Y(bare), COLORS.muted, 1, '3 3');
    if (best > 0 && best <= 50) kit.line(X(best), Y(0), X(best), Y(loss(best)), COLORS.coat, 1.2, '4 3');
    kit.circle(X(v.thickness), Y(now), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'ungu: jari-jari kritis', 'k-muted', 'middle');

    const worse = now > bare * 1.005;
    kit.text(12, 18, `Kalor keluar ${formatNumber(now, 1)} W/m`, 'k-strong', 'start', COLORS.heat);
    kit.text(388, 18, `tanpa lapisan ${formatNumber(bare, 1)} W/m`, 'k-strong', 'end');
    kit.text(12, 34, `jari-jari luar ${formatNumber(outer, 1)} mm`, 'k-text');
    kit.text(200, 272, v.thickness === 0 ? 'Pipa telanjang: tambahkan lapisan, lalu lihat grafiknya' : worse ? 'Lapisan ini justru menambah kalor yang keluar' : 'Lapisan ini mengurangi kalor yang keluar', 'k-strong', 'middle', worse ? COLORS.warn : COLORS.good);
    kit.text(200, 288, `Lingkaran ungu: jari-jari kritis ${formatNumber(critical, 1)} mm.`, 'k-muted', 'middle');
    return {
      formulaHtml: `r<sub>kritis</sub> = k / h = ${formatNumber(v.k, 2)} / ${formatNumber(v.film, 0)} = <b>${formatNumber(critical, 1)} mm</b>`,
      items: [
        { label: 'Dibanding tanpa lapisan', value: formatFixed((100 * now) / bare, 0), unit: '%' },
        { label: 'Permukaan luar lebih panas dari udara', value: formatFixed(skin, 1), unit: '°C' },
        { label: 'Kalor terbanyak pada tebal', value: formatNumber(best, 1), unit: 'mm' },
      ],
      note: 'Pipa atau kawat dianggap 50 °C lebih panas daripada udara dan suhunya tetap. Nilai h dianggap sama untuk semua ukuran; sebenarnya h lebih besar pada benda yang kecil.',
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
