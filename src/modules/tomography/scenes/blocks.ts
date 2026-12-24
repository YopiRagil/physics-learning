// Menengah level: four hidden blocks. Each ray only tells the sum along its path; more directions rule out more answers.
import { BLOCK, fittings, passed, rays, type Beams, type Four } from '../../../core/physics/tomography';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  beams: Beams;
  a: number; // 1/cm
  b: number;
  c: number;
  d: number;
}

const SIDE = 40; // px per block
const EACH = 1.4; // s per ray
const REACH = 72;
const NAMES = ['A', 'B', 'C', 'D'];
const HOME: [number, number][] = [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]];
const show = (tenths: number) => formatNumber(tenths / 10, 1);

/** Start, end and direction names of the rays on the table. */
const PATHS: [Vec3, Vec3][] = [
  [[-REACH, 0, -SIDE / 2], [REACH, 0, -SIDE / 2]],
  [[-REACH, 0, SIDE / 2], [REACH, 0, SIDE / 2]],
  [[-SIDE / 2, 0, -REACH], [-SIDE / 2, 0, REACH]],
  [[SIDE / 2, 0, -REACH], [SIDE / 2, 0, REACH]],
  [[-62, 0, -62], [62, 0, 62]],
];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 142, scale: 1, yaw: 0.3, pitch: 0.85 };
  const { kit, view, svg } = stage(host, 'Empat balok yang dilewati sinar dari beberapa arah, dan susunan lain yang memberi hasil ukur yang sama', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.8, pitch: [0.45, 1.35] });
  let v: Values = { beams: 'both', a: 0.2, b: 0.4, c: 0.3, d: 0.1 };
  let played: number | null = null;

  const grid = (x: number, y: number, cells: readonly number[], color: string) => {
    const size = 30;
    cells.forEach((tenths, i) => {
      const [cx, cy] = [x + (i % 2) * size, y + Math.floor(i / 2) * size];
      const grey = Math.round(25 + tenths * 30);
      kit.rect(cx, cy, size - 2, size - 2, `rgb(${grey},${grey},${grey + 12})`, color);
      kit.text(cx + size / 2 - 1, cy + 18, show(tenths), 'k-text', 'middle');
    });
  };

  const draw = (): Readout => {
    const cells = [v.a, v.b, v.c, v.d].map((mu) => Math.round(mu * 10)) as Four;
    const used = rays(v.beams);
    const length = used.length * EACH;
    const time = played ?? length;
    const ready = Math.min(used.length, Math.floor(time / EACH + 1e-9));
    const matches = fittings(cells, v.beams);
    const sums = used.map((r) => (r.path * (cells[r.cells[0]] + cells[r.cells[1]])) / 10);

    kit.clear();
    view.box([0, -20, 0], [170, 6, 170], COLORS.plate, { bias: -300 });
    HOME.forEach(([x, z], i) => {
      const grey = Math.round(70 + cells[i] * 28).toString(16).padStart(2, '0');
      view.box([x * SIDE, 0, z * SIDE], [SIDE - 2, 24, SIDE - 2], `#${grey}${grey}${grey}`, { opacity: 0.78 });
      view.label([x * SIDE, 12, z * SIDE], 'k-strong', NAMES[i], { dy: 4 });
    });
    used.forEach((r, i) => {
      const [from, to] = PATHS[i];
      const part = Math.min(1, Math.max(0, (time - i * EACH) / (EACH * 0.85)));
      const at = (t: number): Vec3 => [from[0] + (to[0] - from[0]) * t, 0, from[2] + (to[2] - from[2]) * t];
      view.ball(from, 4.5, COLORS.source);
      const lit = part >= 1;
      view.box([to[0], 0, to[2]], [9, 14, 9], lit ? COLORS.detector : '#1e3a5f', { bias: 30 });
      if (part <= 0) return;
      // width shows how much of the beam is left after each block
      const first = passed((r.path * cells[r.cells[0]]) / 10);
      const all = passed(sums[i]);
      const [enter, centre, leave] = i === 4 ? [(62 - SIDE) / 124, 0.5, (62 + SIDE) / 124] : [(REACH - SIDE) / (2 * REACH), 0.5, (REACH + SIDE) / (2 * REACH)];
      for (const [a, b, share] of [[0, enter, 1], [enter, centre, (1 + first) / 2], [centre, leave, (first + all) / 2], [leave, 1, all]] as const) {
        if (part > a) view.line([at(a), at(Math.min(b, part))], COLORS.beam, 0.8 + 5.2 * share, { bias: 200, opacity: 0.85 });
      }
      if (lit) view.label(to, 'k-text', `${formatNumber(all * 100, 0)}%`, i < 2 ? { dx: 8, dy: 4, anchor: 'start' } : { dy: 20 });
    });
    view.paint(kit.layer);

    kit.text(325, 50, 'isi sebenarnya', 'k-muted', 'middle');
    grid(296, 57, cells, '#64748b');
    const far = matches.reduce((best, m) => (Math.abs(m[0] - cells[0]) > Math.abs(best[0] - cells[0]) || (v.beams === 'rows' && m.reduce((s, q, i) => s + Math.abs(q - cells[i]), 0) > best.reduce((s, q, i) => s + Math.abs(q - cells[i]), 0)) ? m : best), cells);
    const done = ready === used.length;
    kit.text(325, 138, 'jawaban lain yang cocok', 'k-muted', 'middle');
    if (done && matches.length > 1) grid(296, 145, far, COLORS.warn);
    else {
      kit.rect(296, 145, 58, 58, 'none', '#475569');
      kit.text(325, 178, done ? 'tidak ada' : '…', 'k-text', 'middle', done ? COLORS.good : undefined);
    }
    kit.text(325, 222, 'angka: μ dalam 1/cm', 'k-muted', 'middle');
    kit.text(325, 236, 'A B di atas, C D di bawah', 'k-muted', 'middle');

    const current = used[Math.min(ready, used.length - 1)];
    const tint = !done ? COLORS.detector : matches.length === 1 ? COLORS.good : COLORS.warn;
    kit.text(12, 18, done ? `${used.length} sinar terukur` : `Mengukur ${current.name}`, 'k-strong');
    if (done) kit.text(388, 18, `${matches.length} susunan cocok`, 'k-strong', 'end', tint);
    kit.text(12, 34, done ? 'persen: sinar yang lolos ke detektor' : `${ready} dari ${used.length} sinar selesai`, 'k-text');
    kit.text(200, 272, !done ? 'Setiap sinar hanya memberi jumlah di sepanjang jalannya' : matches.length > 1 ? 'Datanya belum cukup untuk memastikan isinya' : v.beams === 'diagonal' ? 'Dengan diagonal, isinya pasti: hanya satu yang cocok' : 'Pada nilai batas ini, kebetulan hanya satu yang cocok', 'k-strong', 'middle', tint);
    kit.text(200, 288, 'Tebal garis: sisa sinar. Balok yang lebih terang menahan lebih banyak.', 'k-muted', 'middle');
    const top = sums[0];
    return {
      formulaHtml: `−ln(I / I<sub>0</sub>) = ${formatNumber(BLOCK, 0)} cm × (μ<sub>A</sub> + μ<sub>B</sub>) = <b>${formatNumber(top, 2)}</b>`,
      items: used.map((r, i) => ({ label: `Jumlah di ${r.name}`, value: i < ready ? formatNumber(sums[i], 2) : '…', unit: i < ready ? `lolos ${formatNumber(passed(sums[i]) * 100, 1)}%` : '' })),
      note: 'Yang dicoba sebagai jawaban adalah semua susunan dengan μ 0 sampai 0,5 per cm, berlangkah 0,1. Bila μ boleh berapa saja, jawabannya lebih banyak lagi.',
      done: played !== null && played >= length,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      const length = rays(v.beams).length * EACH;
      if (played === null || played >= length) played = 0;
      played = Math.min(length, played + dt);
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
