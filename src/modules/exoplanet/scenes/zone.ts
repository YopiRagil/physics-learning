// Lanjut level: the zone around a star where liquid water is possible, and the temperature of a planet there.
import { AU, balance, DAY, distanceFor, periodOf, STARS, type StarKey, ZONE } from '../../../core/physics/exoplanet';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, ring, star, stage } from './view';

interface Values {
  star: StarKey;
  light: number; // compared with the Earth
  albedo: number; // percent
}

const EDGE = 92; // px, outer edge of the picture
const MOST = 4;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 114, cy: 150, scale: 1, yaw: 0, pitch: 0.75 };
  const { kit, view, svg } = stage(host, 'Bintang dengan zona layak huni hijau dan planet yang mengorbit, serta grafik suhu planet terhadap cahaya yang diterima', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { star: 'sun', light: 1, albedo: 30 };
  let time = 0;

  const draw = (): Readout => {
    const host = STARS[v.star];
    const orbit = distanceFor(v.star, v.light);
    const period = periodOf(v.star, orbit);
    const kelvin = balance(v.light, v.albedo / 100);
    const inside = v.light <= ZONE.hot && v.light >= ZONE.cold;
    // distances in the picture: the same for every star when the light is the same
    const px = (light: number) => EDGE * Math.min(1, Math.sqrt(0.25 / light));

    kit.clear();
    const [inner, outer] = [px(ZONE.hot), px(ZONE.cold)];
    for (let i = 0; i < 48; i += 1) {
      const [a0, a1] = [(Math.PI * i) / 24, (Math.PI * (i + 1)) / 24];
      const p = (r: number, a: number): Vec3 => [r * Math.cos(a), 0, r * Math.sin(a)];
      view.face([p(inner, a0), p(outer, a0), p(outer, a1), p(inner, a1)], '#22c55e', { opacity: 0.3, bias: -300 });
      view.face([p(4, a0), p(inner, a0), p(inner, a1), p(4, a1)], '#ef4444', { opacity: 0.14, bias: -300 });
      view.face([p(outer, a0), p(EDGE + 10, a0), p(EDGE + 10, a1), p(outer, a1)], '#3b82f6', { opacity: 0.16, bias: -300 });
    }
    star(view, [0, 0, 0], 11 * Math.max(0.45, host.radius ** 0.4), host.color);
    const r = EDGE * Math.sqrt(0.25 / v.light);
    const shown = Math.min(EDGE + 8, r);
    view.line(ring(shown), '#e2e8f0', 1.2, { dash: '4 4', bias: -100 });
    const a = -(time * 2 * Math.PI) / (3 + 5 * Math.sqrt(shown / EDGE) ** 3);
    const color = kelvin > 330 ? '#f97316' : inside ? '#38bdf8' : v.light > ZONE.hot ? '#fbbf24' : '#e0f2fe';
    view.ball([shown * Math.cos(a), 0, shown * Math.sin(a)], 7, color, { bias: 40 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, MOST, 400, 'cahaya (Bumi = 1)', 'suhu (K)');
    kit.rect(X(ZONE.cold), Y(400), X(ZONE.hot) - X(ZONE.cold), Y(0) - Y(400), 'rgba(34,197,94,0.25)', 'none');
    kit.line(X(0), Y(273), X(MOST), Y(273), COLORS.planet, 1, '4 4');
    kit.text(X(MOST), Y(273) + 12, 'air membeku', 'k-muted', 'end', COLORS.planet);
    kit.path(`M ${Array.from({ length: 80 }, (_, i) => 0.05 + (i * 3.95) / 79).map((s) => `${X(s).toFixed(1)} ${Y(balance(s, v.albedo / 100)).toFixed(1)}`).join(' L ')}`, COLORS.warn, 2.2);
    kit.circle(X(v.light), Y(kelvin), 4.5, '#ffffff', '#0f172a');

    const sa = orbit / AU;
    kit.text(12, 18, `Suhu tanpa atmosfer ${formatFixed(kelvin - 273.15, 0)} °C`, 'k-strong', 'start', COLORS.warn);
    kit.text(388, 18, host.name, 'k-strong', 'end', host.color);
    kit.text(12, 34, `jarak ${formatFixed(sa, sa < 0.1 ? 4 : 2)} SA`, 'k-text');
    kit.text(200, 272, inside ? 'Di zona layak huni: air cair mungkin ada' : v.light > ZONE.hot ? 'Terlalu dekat: air cenderung menguap dan hilang' : 'Terlalu jauh: air membeku', 'k-strong', 'middle', inside ? COLORS.good : v.light > ZONE.hot ? COLORS.warn : '#93c5fd');
    kit.text(200, 288, 'Hijau: zona layak huni. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `T = 278,3 K × [S (1 − A)]<sup>1/4</sup> = 278,3 × (${formatNumber(v.light, 2)} × ${formatFixed(1 - v.albedo / 100, 2)})<sup>1/4</sup> = <b>${formatFixed(kelvin, 0)} K</b>`,
      items: [
        { label: 'Jarak ke bintang', value: formatFixed(sa, sa < 0.1 ? 4 : 2), unit: 'SA' },
        { label: 'Lama satu tahun di planet itu', value: formatFixed(period / DAY, period / DAY < 100 ? 1 : 0), unit: 'hari' },
        { label: 'Zona layak huni bintang ini', value: `${formatFixed(distanceFor(v.star, ZONE.hot) / AU, host.light < 0.1 ? 3 : 2)}–${formatFixed(distanceFor(v.star, ZONE.cold) / AU, host.light < 0.1 ? 3 : 2)}`, unit: 'SA' },
        { label: 'Suhu tanpa atmosfer', value: formatFixed(kelvin - 273.15, 0), unit: '°C' },
      ],
      note: 'Batas zona memakai 0,99 dan 1,67 SA untuk Matahari, lalu diskalakan dengan cahaya bintang; warna cahaya bintang tidak dihitung. Atmosfer menambah suhu: Bumi sekitar 255 K tanpa atmosfer dan 288 K sesungguhnya. Berada di zona ini belum berarti ada kehidupan.',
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
