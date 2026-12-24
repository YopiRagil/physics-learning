// Dasar level: two sugar solutions beside a membrane, and plant cells in salt water.
import { CELL_PARTICLES, cellVolume, levelDifference, saltParticles, START_LEVEL, wallPressure } from '../../../core/physics/osmosis';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, fraction, scattered, stage, wander } from './view';

interface Values {
  topic: 'tank' | 'cell';
  left: number; // mg of sugar per litre
  right: number;
  salt: number; // g per 100 mL
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const PLAY = 10; // s
const settle = (time: number) => (1 - Math.exp(-time / 2)) / (1 - Math.exp(-PLAY / 2));
const FLOOR = -66;
const CM = 2.2; // drawn units per cm of water
const HALF = 86; // drawn half width of the tank
const DEEP = 52;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 150, scale: 1, yaw: 0.35, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Bak bersekat membran dengan air gula, atau sel sayuran di air garam', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.4, pitch: [0.12, 0.6] });
  let v: Values = { topic: 'tank', left: 0, right: 100, salt: 2 };
  let played: number | null = null;

  const tank = (time: number): Readout => {
    const end = levelDifference(v.left, v.right);
    const now = end * settle(time);
    const levels = [START_LEVEL - now / 2, START_LEVEL + now / 2];
    view.box([0, FLOOR - 3, 0], [2 * HALF + 6, 5, DEEP + 6], COLORS.steel, { bias: -300 });
    for (const side of [0, 1]) {
      const height = levels[side] * CM;
      const middle = side === 0 ? -HALF / 2 : HALF / 2;
      view.box([middle, FLOOR + height / 2, 0], [HALF - 3, height, DEEP], '#1d4ed8', { bias: -100, opacity: 0.4 });
      const inside = ([a, b, c]: Vec3): Vec3 => [middle + (a - 0.5) * (HALF - 20), FLOOR + 6 + b * (height - 12), (c - 0.5) * (DEEP - 14)];
      for (let k = 0; k < 14; k += 1) view.ball(inside(wander(k + 40 * side, time)), 2.4, COLORS.water, { bias: 40 });
      const sugar = (side === 0 ? v.left : v.right) / 12.5;
      for (let k = 0; k < sugar; k += 1) view.ball(inside(wander(k + 200 + 40 * side, time, 0.09)), 5, COLORS.sugar, { bias: 60 });
      view.label([side === 0 ? -HALF : HALF, FLOOR + height, DEEP / 2], 'k-text', `${formatNumber(levels[side], 1)} cm`, { dx: side === 0 ? 2 : -2, dy: -20, anchor: side === 0 ? 'start' : 'end' });
      view.label([middle, FLOOR, DEEP / 2], 'k-text', `${side === 0 ? 'kiri' : 'kanan'}: ${side === 0 ? v.left : v.right} mg/L`, { dy: 24 });
    }
    // the membrane: a wall with gaps
    for (let k = 0; k < 9; k += 1) view.box([0, FLOOR + 5 + k * 11, 0], [3, 7, DEEP], COLORS.membrane, { bias: 10, opacity: 0.85 });
    // crossings: the same steady exchange both ways, plus the net flow
    if (played !== null && time < PLAY) {
      const cross = (start: number, toRight: boolean, k: number) => {
        const u = (time - start) / 0.9;
        if (u < 0 || u > 1) return;
        const [, b, c] = scattered(k);
        const x = (toRight ? 1 : -1) * (u - 0.5) * 44;
        view.ball([x, FLOOR + 10.5 + 11 * Math.floor(b * 5), (c - 0.5) * 36], 3.2, '#e0f2fe', { bias: 90 });
      };
      for (let k = 0; k < 16; k += 1) {
        cross((k * (PLAY - 1)) / 16, true, 500 + k);
        cross(((k + 0.5) * (PLAY - 1)) / 16, false, 600 + k);
      }
      const net = Math.round(3 * Math.abs(end));
      for (let k = 0; k < net; k += 1) cross(-2 * Math.log(1 - ((k + 0.5) / net) * (1 - Math.exp(-PLAY / 2))), end > 0, 700 + k);
    }
    view.label([0, FLOOR + 100, 0], 'k-text', 'membran', { dy: -8, fill: COLORS.membrane });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, PLAY, 40, 'waktu (dipercepat)', 'tinggi air (cm)', false);
    [-1, 1].forEach((sign, side) => {
      const points = Array.from({ length: 41 }, (_, i) => (i * time) / 40).map((t) => `${X(t).toFixed(1)} ${Y(START_LEVEL + (sign * end * settle(t)) / 2).toFixed(1)}`);
      kit.path(`M ${points.join(' L ')}`, side === 0 ? COLORS.good : COLORS.water, 2.2);
      kit.circle(X(time), Y(levels[side]), 3.5, side === 0 ? COLORS.good : COLORS.water, '#0f172a');
    });
    kit.text(326, 240, 'hijau: kiri', 'k-text', 'middle', COLORS.good);
    kit.text(326, 254, 'biru: kanan', 'k-text', 'middle', COLORS.water);

    const difference = Math.abs(now);
    kit.text(12, 18, 'Air gula di dua sisi membran', 'k-strong');
    kit.text(388, 18, `selisih ${formatNumber(difference, 1)} cm`, 'k-strong', 'end', COLORS.water);
    kit.text(12, 34, 'air bisa lewat, gula tidak', 'k-text');
    const high = end > 0 ? 'kanan' : 'kiri';
    const still = v.left === v.right;
    const status = still ? (v.left === 0 ? 'Air murni di dua sisi: tinggi air tidak berubah' : 'Sama pekat: tinggi air tidak berubah')
      : time < PLAY ? `Lebih banyak air menuju sisi ${high}, yang lebih pekat`
      : `Sisi ${high} naik sampai kedua dorongan seimbang`;
    kit.text(200, 272, status, 'k-strong', 'middle', still || time >= PLAY ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Biru: air. Kuning: gula. Ukuran dan jumlah tidak sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: still ? 'pekatnya sama → tidak ada selisih tinggi' : `sisi yang lebih pekat naik: selisih akhir <b>${formatNumber(Math.abs(end), 1)} cm</b>`,
      items: [
        { label: 'Tinggi kiri', value: formatNumber(levels[0], 1), unit: 'cm' },
        { label: 'Tinggi kanan', value: formatNumber(levels[1], 1), unit: 'cm' },
        { label: 'Selisih', value: formatNumber(difference, 1), unit: 'cm' },
      ],
      note: 'Dihitung untuk gula pasir pada 25 °C dengan membran yang sempurna. Percobaan sungguhan bisa memakan waktu berjam-jam sampai berhari-hari.',
      done: played !== null && played >= PLAY,
    };
  };

  const cells = (time: number): Readout => {
    const end = cellVolume(v.salt);
    const now = 1 + (end - 1) * settle(time);
    const wall = wallPressure(v.salt) * settle(time);
    const [w, h, d] = [56, 52, 42];
    view.box([0, FLOOR + 2, 0], [196, 4, 70], COLORS.steel, { bias: -400 });
    view.box([0, FLOOR + 66, 0], [196, 124, 70], '#1d4ed8', { bias: -300, opacity: 0.25 });
    const leaving = end < 0.999;
    for (let k = 0; k < 6; k += 1) {
      const centre: Vec3 = [(k % 3 - 1) * 60, FLOOR + 34 + Math.floor(k / 3) * 58, 0];
      const size = Math.cbrt(now);
      view.box(centre, [w, h, d], '#a3e635', { bias: -60, opacity: 0.22 });
      view.box(centre, [w * 0.96 * size, h * 0.96 * size, d * 0.96 * size], COLORS.cell, { bias: 0, opacity: 0.85 });
      view.ball([centre[0] + 9 * size, centre[1] - 6 * size, d / 2], 5 * size, '#166534', { bias: 60 });
      const [x, y, z] = [w / 2, h / 2, d / 2 + 1];
      const corner = (a: number, b: number): Vec3 => [centre[0] + a * x, centre[1] + b * y, z];
      view.line([corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1), corner(-1, -1)], '#d9f99d', 1.6, { bias: 80 });
      if (played !== null && time < PLAY && (leaving || v.salt < 0.87)) {
        const flow = leaving ? Math.exp(-time / 3) : Math.exp(-time / 1.2);
        for (let j = 0; j < 5; j += 1) {
          if (j / 5 > flow) continue;
          const u = fraction(time * 0.6 + j / 5);
          const out = leaving ? u : 1 - u;
          const angle = (2 * Math.PI * j) / 5 + k;
          view.ball([centre[0] + Math.cos(angle) * (14 + 20 * out), centre[1] + Math.sin(angle) * (12 + 20 * out), d / 2 + 4], 2.6, COLORS.water, { bias: 120 });
        }
      }
    }
    // salt outside: one ball for a quarter percent
    for (let k = 0; k < v.salt * 8; k += 1) {
      const [a, b] = wander(k + 900, time, 0.08);
      view.ball([(a - 0.5) * 184, FLOOR + 10 + b * 112, 36], 2.6, COLORS.salt, { bias: 140 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 4, 100, 'garam (g per 100 mL)', 'isi sel (%)');
    const curve = Array.from({ length: 81 }, (_, i) => i / 20);
    kit.path(`M ${curve.map((s) => `${X(s).toFixed(1)} ${Y(100 * cellVolume(s)).toFixed(1)}`).join(' L ')}`, COLORS.cell, 2.2);
    kit.circle(X(v.salt), Y(100 * now), 4, '#ffffff', '#0f172a');

    kit.text(12, 18, `Sel sayuran di air garam ${formatNumber(v.salt, 1)}%`, 'k-strong');
    kit.text(388, 18, `isi sel ${formatNumber(100 * now, 0)}%`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `dorongan pada dinding sel ${formatNumber(wall / 1e5, 1)} bar`, 'k-text');
    const status = leaving ? (time < PLAY ? 'Lebih banyak air keluar: isi sel mengerut' : 'Isi sel lepas dari dindingnya: sayuran lemas')
      : time < PLAY ? 'Air masuk dan menekan dinding sel' : 'Dinding sel tertekan dari dalam: sayuran renyah';
    kit.text(200, 272, status, 'k-strong', 'middle', leaving ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Hijau: isi sel. Bingkai: dinding sel. Jingga: garam. Biru: air.', 'k-muted', 'middle');
    return {
      formulaHtml: leaving ? `air garam lebih pekat daripada isi sel → isi sel tinggal <b>${formatNumber(100 * end, 0)}%</b>` : `air di luar lebih encer daripada isi sel → sel kencang, <b>${formatNumber(wallPressure(v.salt) / 1e5, 1)} bar</b>`,
      items: [
        { label: 'Partikel terlarut di luar', value: formatNumber(saltParticles(v.salt), 0), unit: 'mol/m³' },
        { label: 'Di dalam sel penuh', value: CELL_PARTICLES, unit: 'mol/m³' },
        { label: 'Isi sel', value: formatNumber(100 * now, 0), unit: '%' },
      ],
      note: 'Pekatnya isi sel hanya nilai contoh; tiap sayuran berbeda. Garam dianggap tidak masuk ke sel, dan semua isi sel dianggap air.',
      done: played !== null && played >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return (v.topic === 'tank' ? tank : cells)(played ?? PLAY);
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
