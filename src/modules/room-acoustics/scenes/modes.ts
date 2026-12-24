// Lanjut level: low notes form standing waves in a room, loud in some places and silent in others.
import { modeFrequency, modesUpTo, schroeder } from '../../../core/physics/room-acoustics';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  length: number; // m
  width: number; // m
  nx: number;
  ny: number;
}

const HEIGHT = 3; // m

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 150, scale: 1, yaw: 0.45, pitch: 0.62 };
  const { kit, view, svg } = stage(host, 'Pola tekanan bunyi di dalam ruangan sebagai permukaan yang naik turun, dan daftar frekuensi ragam', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { length: 5, width: 4, nx: 2, ny: 1 };
  let time = 0;

  const draw = (): Readout => {
    const f = modeFrequency(v.length, v.width, HEIGHT, [v.nx, v.ny, 0]);
    const all = modesUpTo(v.length, v.width, HEIGHT, 120);
    const even = schroeder(v.length * v.width * HEIGHT, 0.5);
    const none = f === 0;

    kit.clear();
    const M = Math.min(150 / v.length, 120 / v.width);
    const [l, w] = [v.length * M, v.width * M];
    const swing = Math.cos(time * 3);
    const level = (x: number, z: number) => (none ? 0 : Math.cos((v.nx * Math.PI * (x + l / 2)) / l) * Math.cos((v.ny * Math.PI * (z + w / 2)) / w));
    view.face([[-l / 2, -26, -w / 2], [l / 2, -26, -w / 2], [l / 2, -26, w / 2], [-l / 2, -26, w / 2]], COLORS.floor, { bias: -500 });
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) view.line([[(x * l) / 2, -26, (z * w) / 2], [(x * l) / 2, 34, (z * w) / 2]], '#94a3b8', 1, { opacity: 0.6, bias: -450 });
    view.line([[-l / 2, 34, -w / 2], [l / 2, 34, -w / 2], [l / 2, 34, w / 2], [-l / 2, 34, w / 2], [-l / 2, 34, -w / 2]], '#94a3b8', 1, { opacity: 0.6, bias: 300 });
    const [nx, nz] = [18, 14];
    for (let i = 0; i < nx; i += 1) for (let k = 0; k < nz; k += 1) {
      const [x0, x1] = [-l / 2 + (l * i) / nx, -l / 2 + (l * (i + 1)) / nx];
      const [z0, z1] = [-w / 2 + (w * k) / nz, -w / 2 + (w * (k + 1)) / nz];
      const p = level((x0 + x1) / 2, (z0 + z1) / 2);
      const y = (x: number, z: number) => 4 + 17 * swing * level(x, z);
      const now = p * swing;
      const strong = Math.abs(p);
      view.face([[x0, y(x0, z0), z0], [x1, y(x1, z0), z0], [x1, y(x1, z1), z1], [x0, y(x0, z1), z1]], strong < 0.12 ? '#f8fafc' : shade(now >= 0 ? COLORS.high : COLORS.low, 0.45 + 0.55 * strong), { opacity: 0.88 });
    }
    view.paint(kit.layer);

    // every mode of the room up to 120 Hz
    const X = (hz: number) => 276 + (hz / 120) * 108;
    kit.text(256, 54, 'semua ragam ruangan', 'k-muted');
    kit.line(276, 196, 384, 196, 'var(--c-stage-muted)', 1);
    for (const hz of all) kit.line(X(hz), 196, X(hz), 120, '#7dd3fc', 1);
    if (!none && f <= 120) { kit.line(X(f), 196, X(f), 84, COLORS.sound, 2.4); kit.text(Math.min(372, Math.max(290, X(f))), 78, `${formatNumber(f, 0)} Hz`, 'k-text', 'middle', COLORS.sound); }
    for (const hz of [0, 40, 80, 120]) kit.text(X(hz), 210, String(hz), 'k-muted', 'middle');
    kit.text(330, 224, 'frekuensi (Hz)', 'k-muted', 'middle');
    kit.text(330, 240, `${all.length} ragam di bawah 120 Hz`, 'k-muted', 'middle');

    const kind = v.nx > 0 && v.ny > 0 ? 'ragam tangensial' : 'ragam aksial';
    kit.text(12, 18, none ? 'Belum ada ragam' : `Ragam (${v.nx}, ${v.ny}, 0)`, 'k-strong');
    kit.text(388, 18, none ? '0 Hz' : `${formatNumber(f, 1)} Hz`, 'k-strong', 'end', COLORS.sound);
    kit.text(12, 34, `ruang ${formatNumber(v.length, 1)} × ${formatNumber(v.width, 1)} × 3 m`, 'k-text');
    kit.text(200, 272, none ? 'Pilih paling sedikit satu bilangan yang bukan nol' : 'Di garis putih nada ini hampir tidak terdengar', 'k-strong', 'middle', none ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Merah: tekanan tinggi, biru: tekanan rendah, bergantian.', 'k-muted', 'middle');
    return {
      formulaHtml: `f = (c / 2) √[(n<sub>x</sub>/L)² + (n<sub>y</sub>/W)²] = 171,5 × √[(${v.nx}/${formatNumber(v.length, 1)})² + (${v.ny}/${formatNumber(v.width, 1)})²] = <b>${formatNumber(f, 1)} Hz</b>`,
      items: [
        { label: 'Jenis ragam', value: none ? 'tidak ada' : kind, unit: '' },
        { label: 'Bunyi mulai merata di atas', value: formatNumber(even, 0), unit: 'Hz' },
      ],
      note: 'Dinding dianggap keras dan tingginya 3 m. Batas merata adalah frekuensi Schroeder untuk waktu dengung 0,5 s. Gerak tekanannya diperlambat.',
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
