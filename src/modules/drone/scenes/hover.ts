// Menengah level: hover power from momentum theory, and how long the battery lasts.
import { BATTERY_WH, bestBattery, hover, USABLE } from '../../../core/physics/drone';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, GRAPH, niceMax, placer, quad, ROTORS, round, scatter, stage } from './view';

interface Values {
  body: number; // kg without battery
  battery: number; // kg
  radius: number; // cm
}

const PLAY = 10;
const FLOOR = -84;
const SCALE = 1.45; // px per cm

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 142, scale: 1, yaw: 0.3, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Drone melayang dengan udara mengalir ke bawah lewat empat baling-baling, dengan grafik waktu terbang terhadap massa baterai', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { body: 0.9, battery: 0.3, radius: 12 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const now = hover(v.body, v.battery, v.radius / 100);
    const best = bestBattery(v.body);
    const part = time / PLAY;
    const left = 1 - USABLE * part;

    kit.clear();
    const radius = v.radius * SCALE;
    const arm = Math.max(24, radius * 1.5);
    const y = 34 - Math.max(0, part - 0.92) * (1 / 0.08) * (34 - FLOOR - 24);
    const put = placer([0, y, 0], 0);
    view.face([[-88, FLOOR, -42], [88, FLOOR, -42], [88, FLOOR, 42], [-88, FLOOR, 42]], COLORS.ground, { bias: -900 });
    const side = 13 * Math.cbrt(v.battery / 0.3);
    quad(view, put, arm, radius, time * 14, [side * 1.3, side * 0.6, side]);
    // the stream narrows to half its area below the rotor
    const depth = Math.max(0, y - FLOOR - 4);
    const wide = (s: number) => radius * (0.707 + 0.293 * Math.exp(-s / Math.max(8, radius * 0.7)));
    for (const [a] of ROTORS) {
      const [x, , z] = round(a, arm);
      for (const s of [0.33, 0.66, 1]) view.line(Array.from({ length: 21 }, (_, i): Vec3 => { const [dx, , dz] = round((i * Math.PI) / 10, wide(s * depth)); return [x + dx, y + 6 - s * depth, z + dz]; }), COLORS.air, 0.8, { opacity: 0.35, bias: -40 });
    }
    for (let i = 0; i < 56; i += 1) {
      const [x, , z] = round(ROTORS[i % 4][0], arm);
      const s = (scatter(i, 3) * depth + time * now.air * 7) % Math.max(1, depth);
      const [dx, , dz] = round(scatter(i, 1) * 6.28, wide(s) * 0.9 * Math.sqrt(scatter(i, 2)));
      const long = Math.min(depth - s, 2 + now.air * 1.1);
      if (long > 1) view.line([[x + dx, y + 5 - s, z + dz], [x + dx, y + 5 - s - long, z + dz]], COLORS.air, 1.3, { opacity: 0.75, bias: -30 });
    }
    view.paint(kit.layer);
    // battery gauge
    kit.rect(12, 44, 60, 11, 'none', '#94a3b8', 2);
    kit.rect(73, 47, 3, 5, '#94a3b8', 'none', 1);
    kit.rect(14, 46, 56 * left, 7, left > 0.35 ? COLORS.good : COLORS.warn, 'none', 1);
    kit.text(82, 53, `${formatNumber(left * 100, 0)}%`, 'k-text');

    const list = Array.from({ length: 77 }, (_, i) => 0.1 + i * 0.025);
    const peak = Math.max(...list.map((m) => hover(v.body, m, v.radius / 100).minutes));
    const { X, Y } = axes(kit, GRAPH, 2, niceMax(peak * 1.05), 'massa baterai (kg)', 'waktu terbang (menit)');
    kit.path(`M ${list.map((m) => `${X(m).toFixed(1)} ${Y(hover(v.body, m, v.radius / 100).minutes).toFixed(1)}`).join(' L ')}`, COLORS.battery, 2);
    if (best <= 2) kit.circle(X(best), Y(hover(v.body, best, v.radius / 100).minutes), 4.5, 'none', COLORS.good);
    kit.circle(X(v.battery), Y(now.minutes), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, best <= 2 ? 'lingkaran hijau: terlama' : `terlama di ${formatNumber(best, 1)} kg`, 'k-muted', 'middle');

    const gap = v.battery - best;
    const near = Math.abs(gap) < 0.051;
    kit.text(12, 18, `Terbang ${formatNumber(now.minutes, 1)} menit`, 'k-strong');
    kit.text(388, 18, `daya ${formatNumber(now.power, 0)} W`, 'k-strong', 'end', COLORS.battery);
    kit.text(12, 34, `massa total ${formatNumber(now.mass, 1)} kg, udara turun ${formatNumber(now.air, 1)} m/s`, 'k-text');
    kit.text(200, 272, near ? 'Massa baterai terbaik: dua kali massa drone tanpa baterai' : gap < 0 ? 'Menambah baterai masih memperpanjang waktu terbang' : 'Baterai terlalu berat: dayanya naik lebih cepat dari isinya', 'k-strong', 'middle', near || gap < 0 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, played === null ? 'Kotak kuning: baterai. Baling-baling sesuai skala.' : `Waktu dipercepat: ${formatNumber(part * now.minutes, 1)} menit sudah lewat.`, 'k-muted', 'middle');
    return {
      formulaHtml: `P = √[T³ / (2 ρ A)] = <b>${formatNumber(now.ideal, 1)} W</b> di udara, ${formatNumber(now.power, 0)} W dari baterai`,
      items: [
        { label: 'Dorongan total (T)', value: formatNumber(now.thrust, 1), unit: 'N' },
        { label: 'Luas sapuan empat baling-baling (A)', value: formatNumber(now.area, 3), unit: 'm²' },
        { label: 'Isi baterai', value: formatNumber(v.battery * BATTERY_WH, 0), unit: 'Wh' },
      ],
      note: 'Contoh: separuh daya baterai sampai ke udara, baterai menyimpan 160 Wh tiap kg, dan drone mendarat saat sisanya 20%. Drone hanya melayang, tanpa angin. Tenaga terbesar motor dan berat baling-baling tidak dihitung.',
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
