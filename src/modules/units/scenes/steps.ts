// Dasar level: how many small units fill one large unit of length, area or volume.
import { factor, type Kind, POWER } from '../../../core/physics/units';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  kind: Kind;
  pair: string;
  amount: number;
}

const PLAY = 9;
const UNITS = ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'];
const siText = (value: number) => (value >= 1e6 || value < 1e-3 ? formatSci(value) : formatNumber(value, 4));

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 196, scale: 1, yaw: 0.55, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Satuan besar yang diisi satuan kecil sepuluh kali lebih pendek, dan tangga satuan metrik', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { kind: 'volume', pair: 'dm', amount: 2 };
  let played: number | null = null;

  const draw = (): Readout => {
    const small = UNITS[UNITS.indexOf(v.pair) + 1];
    const power = POWER[v.kind];
    const each = factor(v.kind, 10);
    const filled = played === null ? each : Math.max(1, Math.floor(each * Math.min(1, played / (PLAY - 1))));
    const mark = power === 1 ? '' : power === 2 ? '²' : '³';

    kit.clear();
    const [cell, half] = [11, 55];
    const deep = power >= 2 ? half : cell / 2;
    const high = power === 3 ? 110 : power === 2 ? 2 : cell;
    // the large unit as an open frame
    const corner = (x: number, y: number, z: number): Vec3 => [x * half, y * high, z * deep];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const [c, d] = [-b, a];
      if (power !== 2) view.line([corner(a, 0, b), corner(a, 1, b)], COLORS.big, 1.6, { bias: b > 0 ? 80 : -80 });
      for (const y of power === 2 ? [0] : [0, 1]) view.line([corner(a, y, b), corner(c, y, d)], COLORS.big, 1.6, { bias: (b + d) * 40 });
    }
    // whole layers and rows are drawn as one block with a grid, so the picture stays light
    const layers = power === 3 ? Math.floor(filled / 100) : 0;
    const inLayer = filled - layers * 100;
    const rows = power === 1 ? 0 : Math.floor(inLayer / 10);
    const thick = power === 2 ? 2 : cell;
    const grid = (y: number, z0: number, z1: number, bias: number) => {
      for (let i = 0; i <= 10; i += 1) view.line([[-half + i * cell, y, z0], [-half + i * cell, y, z1]], '#92400e', 0.6, { bias });
      for (let z = z0; z <= z1 + 0.01; z += cell) view.line([[-half, y, z], [half, y, z]], '#92400e', 0.6, { bias });
    };
    if (layers > 0) {
      view.box([0, (layers * cell) / 2, 0], [110, layers * cell, 110], COLORS.done, { bias: -20 });
      grid(layers * cell, -half, half, layers === 10 ? 10 : -15 + layers);
      for (let y = 1; y <= layers; y += 1) view.line([[half, y * cell, -half], [half, y * cell, half], [-half, y * cell, half]].map((p) => [camera.yaw > 0 ? -p[0] : p[0], p[1], p[2]] as Vec3), '#92400e', 0.6, { bias: 10 });
    }
    const floor = layers * cell;
    if (rows > 0) {
      view.box([0, floor + thick / 2, -half + (rows * cell) / 2], [110, thick, rows * cell], COLORS.small, { bias: 20 });
      grid(floor + thick, -half, -half + rows * cell, 30);
    }
    for (let i = 0; i < (power === 1 ? filled : inLayer - rows * 10); i += 1) view.box([-half + (i + 0.5) * cell, floor + thick / 2, power === 1 ? 0 : -half + (rows + 0.5) * cell], [cell - 0.6, thick, cell - 0.6], COLORS.small, { bias: 40 + i * 0.01 });
    view.label([0, 0, deep], 'k-text', `1 ${v.pair}`, { dy: 18, fill: COLORS.big });
    view.paint(kit.layer);

    // staircase of the metric units
    const at = UNITS.indexOf(v.pair);
    kit.text(388, 54, `tiap anak tangga × ${formatNumber(each, 0)}`, 'k-muted', 'end');
    UNITS.forEach((unit, i) => {
      const [x, y] = [258 + i * 18, 78 + i * 19];
      const on = i === at || i === at + 1;
      kit.rect(x, y, 18, 214 - y, i === at ? COLORS.big : i === at + 1 ? COLORS.small : '#334155', '#0f172a', 0);
      kit.text(x + 9, y - 4, `${unit}${mark}`, on ? 'k-strong' : 'k-muted', 'middle');
    });

    kit.text(12, 18, `1 ${v.pair}${mark} = ${formatNumber(each, 0)} ${small}${mark}`, 'k-strong', 'start', COLORS.small);
    kit.text(388, 18, `terisi ${formatNumber(filled, 0)}`, 'k-strong', 'end');
    kit.text(12, 34, `isi ${formatNumber(filled, 0)} dari ${formatNumber(each, 0)}`, 'k-text');
    kit.text(200, 256, power === 1 ? 'Satu baris: 10' : power === 2 ? 'Sepuluh baris: 10 × 10' : 'Sepuluh lapis: 10 × 10 × 10', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 272, `${formatNumber(v.amount, 1)} ${v.pair}${mark} = ${formatNumber(v.amount * each, 1)} ${small}${mark}`, 'k-strong', 'middle', COLORS.big);
    kit.text(200, 288, 'Kotak biru: satu satuan besar. Kuning: satuan kecil.', 'k-muted', 'middle');
    return {
      formulaHtml: `${formatNumber(v.amount, 1)} ${v.pair}${mark} = ${formatNumber(v.amount, 1)} × ${power === 1 ? '10' : `10<sup>${power}</sup>`} = <b>${formatNumber(v.amount * each, 1)} ${small}${mark}</b>`,
      items: [
        { label: `Isi 1 ${v.pair}${mark}`, value: formatNumber(each, 0), unit: `${small}${mark}` },
        { label: 'Hasil ubah satuan', value: formatNumber(v.amount * each, 1), unit: `${small}${mark}` },
        { label: 'Dalam satuan SI', value: siText(v.amount * (10 ** (3 - at)) ** power), unit: `m${mark}` },
      ],
      note: v.kind === 'volume' && v.pair === 'dm' ? '1 dm³ sama dengan 1 liter, dan 1 cm³ sama dengan 1 mililiter.' : 'Gambar memakai ukuran layar yang sama untuk semua satuan.',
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
