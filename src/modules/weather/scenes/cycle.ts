// Dasar level: the sun lifts water from the sea, clouds carry it to the mountain, rain brings it back.
import { evaporation } from '../../../core/physics/weather';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  power: number; // W/m2 used for evaporation
  days: number;
}

const PLAY = 12;
const MOST = 200;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 196, scale: 1, yaw: 0.3, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Laut, awan, gunung, hujan, dan sungai, serta grafik penguapan terhadap energi matahari', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { power: 100, days: 9 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const daily = evaporation(v.power);
    const total = daily * v.days;
    const f = played === null ? 0.5 : played / PLAY;
    // four parts of the film: evaporation, clouds move, rain, river
    const part = Math.min(3, Math.floor(f * 4));
    const full = Math.min(1, total / 60);

    kit.clear();
    view.box([42, -7, 0], [124, 14, 80], COLORS.sea, { bias: -400 });
    view.box([-62, -4, 0], [84, 20, 80], '#4d7c0f', { bias: -390 });
    const peak: Vec3 = [-72, 84, -8];
    const foot: Vec3[] = [[-104, 6, 30], [-28, 6, 34], [-30, 6, -36], [-104, 6, -36]];
    foot.forEach((p, i) => view.face([p, foot[(i + 1) % 4], peak], ['#4d7c0f', '#3f6212', '#365314', '#3f6212'][i], { bias: -200 + (i === 0 ? 30 : i === 1 ? 20 : 0) }));
    const snow = (p: Vec3): Vec3 => [peak[0] + (p[0] - peak[0]) * 0.22, peak[1] + (p[1] - peak[1]) * 0.22, peak[2] + (p[2] - peak[2]) * 0.22];
    view.face([snow(foot[0]), snow(foot[1]), peak], '#f1f5f9', { bias: -150 });
    // river from the mountain to the sea
    const river: Vec3[] = [[-64, 46, 9], [-58, 26, 20], [-50, 7, 35], [-34, 6.5, 36], [-19, 6.5, 32], [-19, 0, 32]];
    view.line(river, COLORS.rain, part >= 2 ? 3 + 4 * full : 2, { bias: 40, opacity: 0.9 });
    if (part === 3) for (let i = 0; i < 6; i += 1) {
      const q = ((time * 0.4 + i / 6) % 1) * 5;
      const k = Math.min(4, Math.floor(q));
      const [a, b] = [river[k], river[k + 1]];
      view.ball([a[0] + (b[0] - a[0]) * (q - k), a[1] + (b[1] - a[1]) * (q - k) + 1, a[2] + (b[2] - a[2]) * (q - k)], 2, '#e0f2fe', { bias: 60 });
    }
    const wave = Array.from({ length: 31 }, (_, i): Vec3 => [-19 + i * 4.1, 0.8 * Math.sin(i * 0.8 + time * 3), 40]);
    view.line(wave, '#e0f2fe', 1.3, { bias: 50 });
    view.ball([92, 128, -30], 12, COLORS.sun, { bias: -100 });
    if (part <= 1 || played === null) for (let i = 0; i < 4; i += 1) view.line([[84 - i * 8, 112 - i * 3, -26], [70 - i * 16, 92 - i * 6, -20]], COLORS.sun, 1.6, { bias: -90, opacity: 0.8 });
    if (part === 0 || played === null) for (let i = 0; i < 6 + v.power / 10; i += 1) {
      const q = (time * 0.35 + i * 0.618) % 1;
      view.ball([-4 + ((i * 0.755) % 1) * 96, q * 86, -26 + ((i * 0.37) % 1) * 54], 1.7, COLORS.vapour, { bias: 30, opacity: 0.85 * (1 - q * 0.6) });
    }
    // cloud: grows over the sea, moves to the mountain, shrinks while it rains
    const grown = part === 0 ? f * 4 : part === 3 ? 0.25 : part === 2 ? 1 - (f * 4 - 2) * 0.75 : 1;
    const x = 44 - 108 * (part === 0 ? 0 : part === 1 ? f * 4 - 1 : 1);
    const size = (7 + 9 * full) * Math.max(0.15, grown);
    const grey = part === 2 ? '#94a3b8' : '#e2e8f0';
    for (const [dx, dy, k] of [[-1.7, 0, 0.8], [-0.7, 0.6, 1], [0.6, 0.7, 1.05], [1.6, 0, 0.8], [0, -0.1, 1]]) view.ball([x + dx * size, 104 + dy * size * 0.7, 10], size * k, grey, { bias: 120 });
    if (part === 2) for (let i = 0; i < 10 + 26 * full; i += 1) {
      const q = (time * 1.1 + i * 0.618) % 1;
      const rx = x - 26 + ((i * 0.755) % 1) * 52;
      view.line([[rx, 96 - q * 78, 14], [rx - 1.5, 89 - q * 78, 14]], COLORS.rain, 1.5, { bias: 110 });
    }
    view.label([60, -14, 40], 'k-text', 'laut', { dy: 14, fill: COLORS.vapour });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, MOST, 8, 'energi matahari (W/m²)', 'penguapan (mm/hari)');
    kit.line(X(0), Y(0), X(MOST), Y(evaporation(MOST)), COLORS.vapour, 2.2);
    kit.circle(X(v.power), Y(daily), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Menguap ${formatFixed(daily, 1)} mm tiap hari`, 'k-strong', 'start', COLORS.vapour);
    kit.text(388, 18, `${formatNumber(v.days, 0)} hari di udara`, 'k-strong', 'end');
    kit.text(12, 34, `terkumpul ${formatFixed(total, 0)} mm air`, 'k-text');
    kit.text(200, 272, ['1. Matahari menguapkan air laut', '2. Uap mengembun menjadi awan dan terbawa angin', '3. Titik air menjadi berat dan turun sebagai hujan', '4. Air mengalir lewat sungai kembali ke laut'][part], 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Air yang sama dipakai berulang-ulang.', 'k-muted', 'middle');
    return {
      formulaHtml: `penguapan = P × 86.400 s / L = ${formatNumber(v.power, 0)} × 86.400 / 2.450.000 = <b>${formatFixed(daily, 1)} mm per hari</b>`,
      items: [
        { label: 'Penguapan tiap hari', value: formatFixed(daily, 1), unit: 'mm' },
        { label: 'Air yang terkumpul di udara', value: formatFixed(total, 0), unit: 'mm' },
        { label: 'Dari laut seluas 1 km²', value: formatFixed(daily * 1000, 0), unit: 'm³ per hari' },
      ],
      note: '1 mm berarti 1 liter tiap meter persegi. Energi yang dipakai adalah rata-rata sehari semalam yang benar-benar menguapkan air, bukan seluruh cahaya matahari. Ukuran dan waktu digambar tidak sesuai skala.',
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
