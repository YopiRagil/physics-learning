// Lanjut level: Grover's search. Amplitudes stand on a board; each round flips the wanted one and mirrors all in the average.
import { bestRounds, chanceFound, round, search, type Amplitudes } from '../../../core/physics/qubit';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  qubits: number;
  rounds: number;
}

const [SPREADING, ROUND, REST] = [1.6, 1.7, 0.8]; // s
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const MOST = 8; // rounds on the graph
const HEIGHT = 84; // px for amplitude 1
const GRID: Record<number, [number, number]> = { 4: [2, 2], 8: [4, 2], 16: [4, 4], 32: [8, 4] };

const between = (a: Amplitudes, b: Amplitudes, part: number): Amplitudes => ({ wanted: a.wanted + (b.wanted - a.wanted) * part, other: a.other + (b.other - a.other) * part });

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 178, scale: 1, yaw: 0.4, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Papan berisi batang amplitudo tiap keadaan, dan grafik peluang benar terhadap banyak putaran', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { qubits: 3, rounds: 2 };
  let played: number | null = null;

  const draw = (): Readout => {
    const n = 2 ** v.qubits;
    const total = SPREADING + v.rounds * ROUND + REST;
    const time = played ?? total;
    const equal = search(n, 0);
    const ease = (x: number) => { const p = Math.max(0, Math.min(1, x)); return p * p * (3 - 2 * p); };
    const running = time - SPREADING;
    const complete = Math.max(0, Math.min(v.rounds, Math.floor(running / ROUND + 1e-9)));
    let now = search(n, complete);
    let first = now.other; // amplitude of the state 0...0, where everything starts
    let mean: number | null = null;
    let phase = 'end';
    if (running < 0) {
      phase = 'spread';
      const part = ease(time / (SPREADING * 0.8));
      now = { wanted: equal.wanted * part, other: equal.other * part };
      first = 1 + (equal.other - 1) * part;
    } else if (complete < v.rounds) {
      const part = running / ROUND - complete;
      const step = round(n, now);
      phase = part < 0.42 ? 'flip' : 'mirror';
      now = part < 0.42 ? between(now, step.marked, ease(part / 0.36)) : between(step.marked, step.after, ease((part - 0.46) / 0.44));
      if (phase === 'mirror') mean = step.mean;
      first = now.other;
    }
    const chance = chanceFound(n, v.rounds);
    const best = bestRounds(n);

    kit.clear();
    const [columns, rows] = GRID[n];
    const gap = Math.min(54, 156 / columns);
    const [width, depth] = [columns * gap, rows * gap];
    const wantedAt = Math.floor(columns / 2); // back row, so that nothing hides it
    const cell = (i: number): [number, number] => [((i % columns) + 0.5) * gap - width / 2, (Math.floor(i / columns) + 0.5) * gap - depth / 2];
    const board = (y: number): Vec3[] => [[-width / 2, y, -depth / 2], [width / 2, y, -depth / 2], [width / 2, y, depth / 2], [-width / 2, y, depth / 2]];
    const size = gap * 0.56;
    const order = -400;
    // bars below the board are painted first, then the board, then the bars above it
    const draws3 = (i: number) => {
      const wanted = i === wantedAt;
      const a = wanted ? now.wanted : i === columns * rows - columns ? first : now.other;
      const [x, z] = cell(i);
      const tall = a * HEIGHT;
      const color = a < -1e-6 ? COLORS.negative : wanted ? COLORS.wanted : COLORS.other;
      if (Math.abs(tall) < 0.6) return;
      view.box([x, tall / 2, z], [size, Math.abs(tall), size], color, { bias: (tall < 0 ? -800 : 0) + z * 0.6 });
    };
    for (let i = 0; i < n; i += 1) draws3(i);
    view.face(board(0), '#1e3a5f', { opacity: 0.72, bias: order, stroke: '#475569' });
    for (let c = 0; c <= columns; c += 1) view.line([[c * gap - width / 2, 0, -depth / 2], [c * gap - width / 2, 0, depth / 2]], '#64748b', 0.8, { bias: order + 100 });
    for (let r = 0; r <= rows; r += 1) view.line([[-width / 2, 0, r * gap - depth / 2], [width / 2, 0, r * gap - depth / 2]], '#64748b', 0.8, { bias: order + 100 });
    const [wx, wz] = cell(wantedAt);
    const half = gap / 2;
    view.line([[wx - half, 0, wz - half], [wx + half, 0, wz - half], [wx + half, 0, wz + half], [wx - half, 0, wz + half], [wx - half, 0, wz - half]], COLORS.wanted, 2, { bias: order + 150 });
    if (mean !== null) {
      const level = board(mean * HEIGHT);
      view.line([...level, level[0]], COLORS.arrow, 1.6, { dash: '5 3', bias: 200 });
      view.label(level[3], 'k-text', 'rata-rata', { dy: 16, fill: COLORS.arrow });
    }
    view.label([wx, Math.max(0, now.wanted) * HEIGHT, wz], 'k-text', 'dicari', { dy: -12, fill: COLORS.wanted });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, MOST, 100, 'banyak putaran', 'peluang benar (%)');
    kit.line(X(0), Y(0), X(Math.min(MOST, n)), Y((100 * Math.min(MOST, n)) / n), COLORS.muted, 1.5, '4 3');
    for (let k = 0; k <= MOST; k += 1) {
      if (k) kit.line(X(k - 1), Y(100 * chanceFound(n, k - 1)), X(k), Y(100 * chanceFound(n, k)), COLORS.wanted, 1, '1 2');
      kit.circle(X(k), Y(100 * chanceFound(n, k)), 2.6, COLORS.wanted);
    }
    kit.circle(X(complete), Y(100 * chanceFound(n, complete)), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'abu-abu: buka satu-satu', 'k-muted', 'middle');

    const good = v.rounds === best || chance >= 0.9;
    kit.text(12, 18, `${v.qubits} qubit, ${n} keadaan`, 'k-strong');
    kit.text(388, 18, `peluang benar ${formatNumber(100 * chanceFound(n, complete), 1)}%`, 'k-strong', 'end', chanceFound(n, complete) >= 0.7 ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `putaran ${complete} dari ${v.rounds}`, 'k-text');
    const status = phase === 'spread' ? 'Gerbang H membagi rata amplitudonya'
      : phase === 'flip' ? 'Langkah 1: tanda amplitudo yang dicari dibalik'
      : phase === 'mirror' ? 'Langkah 2: semua dicerminkan terhadap rata-rata'
      : v.rounds === 0 ? 'Tanpa putaran: mengukur sama saja dengan menebak'
      : v.rounds === best ? 'Ini banyak putaran yang terbaik, saatnya mengukur'
      : v.rounds < best ? 'Satu putaran lagi masih menaikkan peluangnya'
      : good ? 'Peluangnya tinggi lagi, tetapi putarannya lebih banyak' : 'Terlalu banyak putaran: puncaknya sudah terlewat';
    kit.text(200, 272, status, 'k-strong', 'middle', phase === 'end' && !good ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Tinggi batang: amplitudo. Merah muda: amplitudo negatif.', 'k-muted', 'middle');
    return {
      formulaHtml: `P = sin²[(2k + 1) t], sin t = 1/√${n}: P = sin²(${formatNumber(((2 * v.rounds + 1) * Math.asin(1 / Math.sqrt(n)) * 180) / Math.PI, 1)}°) = <b>${formatNumber(100 * chance, 1)}%</b>`,
      items: [
        { label: 'Amplitudo yang dicari', value: formatNumber(now.wanted, 3) },
        { label: 'Amplitudo tiap keadaan lain', value: formatNumber(now.other, 3) },
        { label: 'Putaran terbaik', value: best, unit: `(${formatNumber(100 * chanceFound(n, best), 1)}%)` },
      ],
      note: 'Peluang tiap keadaan adalah kuadrat amplitudonya. Gerak batang di antara dua langkah hanya peralihan gambar, bukan keadaan qubit. Penandanya dianggap sudah tersedia dan semua gerbang sempurna; pada perangkat sekarang gangguan menurunkan peluang ini.',
      done: played !== null && played >= total,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      const total = SPREADING + v.rounds * ROUND + REST;
      if (played === null || played >= total) played = 0;
      played = Math.min(total, played + dt);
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
