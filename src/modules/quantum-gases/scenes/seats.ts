// Dasar level: a theatre whose rows are energy steps. Fermions take one seat each, bosons may share, heat lets everyone wander.
import { groundRows, meanRow, rowMeans, ROWS, SEATS, seatStory, type Kind } from '../../../core/physics/quantum-gases';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, ease, GRAPH, NAMES, runner, stage } from './view';

interface Values { kind: Kind; count: number; heat: number }

const ROUND = 0.7; // s
const ROUNDS = 16;
const END = ROUND * ROUNDS;
const PITCH = 20; // px between seats
const base = (row: number): Vec3 => [0, -62 + row * 16, 48 - row * 14];
const seatAt = (index: number): Vec3 => {
  const { row, place } = SEATS[index];
  const [, y, z] = base(row);
  return [(place - row / 2) * PITCH, y, z];
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 158, scale: 1, yaw: 0.35, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Gedung pertunjukan: tiap kursi adalah satu keadaan, tiap baris satu tingkat energi', camera);
  const orbit = attachOrbit(svg, camera, () => redraw(), { yaw: 0.45, pitch: [0.25, 0.7] });
  let story: number[][] = [];
  let mean: number[] = [];
  let usual = 0;

  /** Place of every particle in round k; those that share a seat form a small pile. */
  const places = (k: number): Vec3[] => {
    const filled = new Map<number, number>();
    return story[k].map((seat) => {
      const j = filled.get(seat) ?? 0;
      filled.set(seat, j + 1);
      const [x, y, z] = seatAt(seat);
      const alone = story[k].filter((s) => s === seat).length === 1;
      const turn = (j % 3) * 2.094 + Math.floor(j / 3) * 0.6;
      const wide = alone ? 0 : 5;
      return [x + wide * Math.cos(turn), y + 7 + Math.floor(j / 3) * 9, z + wide * Math.sin(turn)];
    });
  };

  const draw = (v: Values, time: number): Readout => {
    const k = Math.min(ROUNDS - 1, Math.floor(time / ROUND));
    const u = ease((time / ROUND - k) / 0.75);
    const [from, to] = [places(k), places(k + 1)];
    kit.clear();
    for (let row = 0; row < ROWS; row += 1) {
      const [x, y, z] = base(row);
      const height = y + 72;
      view.box([x, y - height / 2, z], [(row + 1) * PITCH + 6, height, 14], COLORS.step, { bias: -200 });
      for (let i = 0; i <= row; i += 1) view.box([(i - row / 2) * PITCH, y + 1.5, z], [15, 3, 11], '#64748b', { bias: -190 });
    }
    from.forEach((a, i) => {
      const b = to[i];
      const jump = Math.hypot(a[0] - b[0], a[1] - b[1]) > 12 ? 22 * Math.sin(Math.PI * u) : 0;
      view.ball([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + jump, a[2] + (b[2] - a[2]) * u], 5.5, COLORS[v.kind], { bias: 40 });
    });
    view.paint(kit.layer);

    // rows as horizontal bars, front row at the bottom like the lowest energy
    const now = Array.from({ length: ROWS }, () => 0);
    for (const seat of story[time >= END ? ROUNDS : k]) now[SEATS[seat].row] += 1;
    const most = Math.max(4, v.count + (v.count % 2));
    const step = GRAPH.height / ROWS;
    const X = (n: number) => GRAPH.x + (n / most) * GRAPH.width;
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 24, GRAPH.y - 12, 'baris (energi naik)', 'k-muted');
    now.forEach((n, row) => {
      const y = GRAPH.y + GRAPH.height - (row + 1) * step;
      kit.text(GRAPH.x - 6, y + step / 2 + 3.5, String(row + 1), 'k-muted', 'end');
      if (n) kit.rect(GRAPH.x + 0.5, y + 3, X(n) - GRAPH.x, step - 6, COLORS[v.kind], 'none', 1);
      if (mean[row] > 0) kit.line(X(mean[row]), y + 1, X(mean[row]), y + step - 1, COLORS.warn, 2);
    });
    for (const mark of [most / 2, most]) kit.text(X(mark), GRAPH.y + GRAPH.height + 14, String(mark), 'k-muted', 'middle');
    kit.text(336, GRAPH.y + GRAPH.height + 28, 'banyak partikel', 'k-muted', 'middle');
    kit.text(332, GRAPH.y + GRAPH.height + 43, 'jingga: rata-rata', 'k-muted', 'middle', COLORS.warn);

    const height = meanRow(mean);
    const ratio = height / usual;
    const top = mean.reduce((last, n, row) => (n > 0 ? row + 1 : last), 0);
    const settled = now.every((n, row) => n === groundRows(v.kind, v.count)[row]);
    const status: [string, string] =
      time < ROUND ? ['Mulai dari kursi acak, lalu semua mencari tempat', COLORS.classical]
      : v.heat === 0 && !settled ? ['Turun mencari kursi dengan energi terendah', COLORS.classical]
      : v.count === 1 ? ['Hanya satu partikel: ketiga jenis bersikap sama', COLORS.classical]
      : v.heat === 0 ? (v.kind === 'fermion' ? [`Satu kursi satu fermion: terisi sampai baris ${top}`, COLORS.fermion] : v.kind === 'boson' ? ['Semua boson berbagi satu kursi terdepan', COLORS.boson] : ['Tanpa panas, semuanya turun ke kursi terdepan', COLORS.classical])
      : v.kind === 'classical' ? ['Panas menyebarkan partikel ke baris atas', COLORS.classical]
      : Math.abs(ratio - 1) < 0.05 ? ['Panas dan longgar: hampir sama dengan partikel biasa', COLORS.good]
      : v.kind === 'fermion' ? ['Fermion tidak mau berbagi: terdorong ke baris atas', COLORS.fermion] : ['Boson suka berkumpul: lebih banyak di baris depan', COLORS.boson];
    kit.text(12, 18, `${v.count} ${NAMES[v.kind]}`, 'k-strong', 'start', COLORS[v.kind]);
    kit.text(388, 18, `rata-rata baris ${formatNumber(height + 1, 2)}`, 'k-strong', 'end', COLORS.warn);
    kit.text(12, 34, v.heat === 0 ? 'tanpa panas' : `panas: ${formatNumber(v.heat, 1)} kali jarak antarbaris`, 'k-text');
    kit.text(200, 272, status[0], 'k-strong', 'middle', status[1]);
    kit.text(200, 288, 'Satu kursi = satu keadaan. Urutan lompatan hanya contoh.', 'k-muted', 'middle');
    return {
      formulaHtml: v.kind === 'fermion' ? 'paling banyak <b>1</b> fermion di tiap kursi' : v.kind === 'boson' ? 'banyak boson di satu kursi: <b>bebas</b>' : 'partikel biasa: tiap partikel memilih kursi <b>sendiri-sendiri</b>',
      items: [
        { label: 'Partikel di baris 1', value: now[0] },
        { label: 'Rata-rata baris', value: formatNumber(height + 1, 2) },
        { label: 'Rata-rata baris bila partikel biasa', value: formatNumber(usual + 1, 2) },
      ],
      note: 'Gedung ini hanya punya 8 baris (36 kursi). Rata-rata dihitung dari semua susunan yang mungkin, sedangkan bola menunjukkan satu contoh.',
    };
  };

  const { scene, redraw } = runner<Values>({ kind: 'fermion', count: 10, heat: 0 }, END, (v) => {
    story = seatStory(v.kind, v.count, v.heat, ROUNDS, (round) => (round < 9 ? 8 + 4 * round : 300)) // slow at first, so the filling can be followed;
    mean = rowMeans(v.kind, v.count, v.heat);
    usual = meanRow(rowMeans('classical', v.count, v.heat));
  }, draw, () => orbit.reset(), kit.destroy);
  return scene;
}
