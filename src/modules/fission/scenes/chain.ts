// Dasar level: neutrons split uranium and set new neutrons free. The control rods decide whether their number grows or falls.
import { factorOf, NEUTRONS } from '../../../core/physics/fission';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, core, niceMax, stage } from './view';

interface Values {
  rods: number; // percent inside
  start: number;
  generations: number;
}

const PLAY = 10;
const GRAPH = { x: 274, y: 66, width: 110, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 158, scale: 1, yaw: 0.35, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Teras reaktor dengan batang bahan bakar, batang kendali, dan neutron, serta grafik jumlah neutron tiap generasi', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { rods: 50, start: 100, generations: 10 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const k = factorOf(v.rods);
    const at = played === null ? 0 : v.generations * (played / PLAY);
    const count = v.start * k ** at;
    const end = v.start * k ** v.generations;

    kit.clear();
    core(view, v.rods / 100, Math.min(1, (count / v.start) * 0.35));
    // each ball flies from one fuel rod to the next during one generation
    const spot = (i: number, g: number): Vec3 => {
      const a = i * 2.4 + g * 1.9;
      const q = 62 * Math.sqrt((((i * 0.618 + g * 0.377) % 1) + 1) % 1);
      return [q * Math.cos(a), -40 + 74 * (((i * 0.755 + g * 0.57) % 1 + 1) % 1), q * Math.sin(a)];
    };
    const shown = Math.round(Math.min(70, 16 * (count / v.start)));
    const step = Math.floor(time);
    const f = time - step;
    for (let i = 0; i < shown; i += 1) {
      const [a, b] = [spot(i, step), spot(i, step + 1)];
      const p: Vec3 = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
      view.ball(p, 3, COLORS.neutron, { bias: 60 });
      if (i % 3 === 0 && f < 0.3 && played !== null) view.ball(a, 5 + 20 * f, '#fef3c7', { opacity: 0.6 - 2 * f, bias: 50 });
    }
    view.paint(kit.layer);

    const most = niceMax(Math.max(v.start, end) * 1.05);
    const { X, Y } = axes(kit, GRAPH, v.generations, most, 'generasi', 'jumlah neutron');
    kit.path(`M ${Array.from({ length: 41 }, (_, i) => (i / 40) * v.generations).map((g) => `${X(g).toFixed(1)} ${Y(v.start * k ** g).toFixed(1)}`).join(' L ')}`, COLORS.neutron, 2.2);
    kit.circle(X(at), Y(count), 4.5, '#ffffff', '#0f172a');

    const steady = Math.abs(k - 1) < 0.003;
    const color = steady ? COLORS.good : k > 1 ? COLORS.bad : COLORS.warn;
    kit.text(12, 18, `k = ${formatFixed(k, 2)}: ${steady ? 'kritis' : k > 1 ? 'superkritis' : 'subkritis'}`, 'k-strong', 'start', color);
    kit.text(388, 18, `${formatNumber(Math.round(count), 0)} neutron`, 'k-strong', 'end', COLORS.neutron);
    kit.text(12, 34, `generasi ke-${formatFixed(Math.floor(at), 0)}`, 'k-text');
    kit.text(200, 272, steady ? 'Tiap pembelahan memicu tepat satu pembelahan baru' : k > 1 ? 'Neutron bertambah tiap generasi: daya naik' : 'Neutron habis terserap: reaksi padam', 'k-strong', 'middle', color);
    kit.text(200, 288, 'Hijau: uranium. Abu-abu: batang kendali. Kuning: neutron.', 'k-muted', 'middle');
    return {
      formulaHtml: `N = N₀ kⁿ = ${formatNumber(v.start, 0)} × ${formatFixed(k, 2)}<sup>${formatNumber(v.generations, 0)}</sup> = <b>${formatNumber(Math.round(end), 0)}</b>`,
      items: [
        { label: 'Faktor pengali k', value: formatFixed(k, 2), unit: '' },
        { label: `Neutron pada generasi ke-${formatNumber(v.generations, 0)}`, value: formatNumber(Math.round(end), 0), unit: '' },
        { label: 'Neutron baru tiap pembelahan', value: formatNumber(NEUTRONS, 1), unit: '' },
        { label: 'Yang memicu pembelahan lagi', value: formatFixed(k, 2), unit: '' },
      ],
      note: 'Hubungan antara letak batang kendali dan k adalah contoh. Di reaktor sungguhan k dijaga sangat dekat dengan 1, dan daya dikendalikan lewat perubahan yang jauh lebih kecil. Satu bola mewakili banyak neutron.',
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
