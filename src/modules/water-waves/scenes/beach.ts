// Lanjut level: waves run onto a beach at an angle. The end in shallow water slows down first, so the crests turn; then they break.
import { BEACH, beachWaves, wavelength, type BeachPoint } from '../../../core/physics/water-waves';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  angle: number;
  period: number;
  height: number;
}

const PX = 0.32; // px per metre on the map
const WIDTH = 330; // m along the beach
const TALL = 7; // px per metre of height
const GRAPH = { x: 274, y: 66, width: 112, height: 132 };
const DEG = Math.PI / 180;
const PACE = 3;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 156, scale: 1, yaw: 0.5, pitch: 0.72 };
  const { kit, view, svg } = stage(host, 'Ombak datang miring ke pantai, membelok, meninggi, lalu pecah; grafik tinggi ombak menuju pantai', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { angle: 35, period: 9, height: 1.5 };
  let points: BeachPoint[] = [];
  let time = 0;

  const draw = (): Readout => {
    const omega = (2 * Math.PI) / v.period;
    const along = (omega * omega * Math.sin(v.angle * DEG)) / 9.80665; // wave number along the beach, the same everywhere
    const breaking = points.find((p) => p.broken);
    const at = (x: number, z: number, y = 0): Vec3 => [(x - BEACH.length / 2) * PX, y, (z - WIDTH / 2) * PX];
    const last = points[points.length - 1];

    kit.clear();
    view.face([at(0, 0), at(BEACH.length, 0), at(BEACH.length, WIDTH), at(0, WIDTH)], '#0c4a6e', { bias: -900 });
    view.face([at(BEACH.length, 0), at(BEACH.length + 70, 0, 8), at(BEACH.length + 70, WIDTH, 8), at(BEACH.length, WIDTH)], COLORS.sand, { bias: -850 });
    // profile lines from the sea to the beach
    for (let row = 0; row <= 6; row += 1) {
      const z = (WIDTH * row) / 6;
      const path = points.map((p) => at(p.x, z, (p.height / 2) * TALL * Math.cos(p.phase + along * z - omega * time)));
      view.line(path, COLORS.surface, 1, { opacity: 0.7, bias: row * 0.01 });
    }
    // crests: phase + along z - omega t = 2 pi n
    const low = -omega * time;
    const high = last.phase + along * WIDTH - omega * time;
    for (let n = Math.ceil(low / (2 * Math.PI)); n <= high / (2 * Math.PI); n += 1) {
      const target = 2 * Math.PI * n + omega * time;
      const calm: Vec3[] = [];
      const foam: Vec3[] = [];
      for (let k = 0; k <= 40; k += 1) {
        const z = (WIDTH * k) / 40;
        const phase = target - along * z;
        if (phase < 0 || phase > last.phase) continue;
        let i = 0;
        let j = points.length - 1;
        while (j - i > 1) {
          const mid = (i + j) >> 1;
          if (points[mid].phase <= phase) i = mid;
          else j = mid;
        }
        const f = (phase - points[i].phase) / (points[j].phase - points[i].phase);
        const p = at(points[i].x + (points[j].x - points[i].x) * f, z, (points[i].height / 2) * TALL + 0.5);
        (points[i].broken ? foam : calm).push(p);
      }
      view.line(calm, '#bae6fd', 2, { bias: 5 });
      view.line(foam, '#ffffff', 4, { bias: 6 });
    }
    view.label(at(BEACH.length + 60, WIDTH / 2), 'k-text', 'pantai', { dy: -6 });
    view.label(at(0, WIDTH), 'k-text', 'laut', { dy: 14 });
    view.paint(kit.layer);

    const most = Math.max(...points.map((p) => p.height));
    const { X, Y } = axes(kit, GRAPH, BEACH.length, niceMax(most), 'jarak ke arah pantai (m)', 'tinggi ombak (m)');
    const path = (list: BeachPoint[]) => `M ${list.map((p) => `${X(p.x).toFixed(1)} ${Y(p.height).toFixed(1)}`).join(' L ')}`;
    const cut = breaking ? points.indexOf(breaking) : points.length - 1;
    kit.path(path(points.slice(0, cut + 1)), COLORS.surface, 2.2);
    if (cut < points.length - 1) kit.path(path(points.slice(cut)), '#ffffff', 2.2);

    kit.text(12, 18, `Datang dari laut dalam dengan sudut ${v.angle}°`, 'k-strong');
    kit.text(388, 18, `dipercepat ${PACE}×`, 'k-text', 'end');
    kit.text(200, 272, breaking ? `Pecah di air sedalam ${formatFixed(breaking.depth, 1)} m, tinggi ${formatFixed(breaking.height, 1)} m, sudut tinggal ${formatFixed(breaking.angle / DEG, 0)}°` : 'Tidak pecah', 'k-strong', 'middle');
    kit.text(200, 288, 'Garis terang: puncak ombak. Putih tebal: pecah. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `sin θ / c = tetap (Snell); θ dari ${v.angle}° menjadi <b>${formatFixed((breaking ?? last).angle / DEG, 1)}°</b> saat pecah`,
      items: [
        { label: 'Panjang gelombang di laut dalam', value: formatFixed(wavelength(v.period, 5000), 0), unit: 'm' },
        { label: 'Panjang gelombang saat pecah', value: breaking ? formatFixed(wavelength(v.period, breaking.depth), 0) : '–', unit: 'm' },
        { label: 'Kedalaman tempat ombak pecah', value: breaking ? formatFixed(breaking.depth, 2) : '–', unit: 'm' },
        { label: 'Tinggi ombak saat pecah', value: breaking ? formatFixed(breaking.height, 2) : '–', unit: 'm' },
      ],
      note: `Dasar laut melandai lurus ${formatNumber(100 * BEACH.slope, 0)} m tiap 100 m. Tinggi dari kekekalan aliran energi, batas pecah dari kriteria Miche (batas atas teori; ombak sungguhan sering pecah lebih awal). Tinggi dilebihkan.`,
    };
  };

  return {
    update(values) {
      v = values;
      points = beachWaves(v.period, v.height, v.angle * DEG);
      return draw();
    },
    tick(dt) {
      time += dt * PACE;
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
