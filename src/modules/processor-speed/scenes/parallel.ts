// Lanjut level: one long path cut into pipeline stages, and work shared by many cores (Amdahl).
import { amdahl, amdahlLimit, bestDepth, LOGIC, pipeline } from '../../../core/physics/processor-speed';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, chip, clamp, COLORS, curve, GRAPH, niceMax, runner, span, stage } from './view';

interface Values { topic: 'pipe' | 'cores'; stages: number; wrong: number; overhead: number; shared: number; cores: number }

const RIGHT = ['#fde047', '#38bdf8', '#4ade80'];
const ROWS = 4;
const WIDTH = 188;
const LENGTH = ROWS * WIDTH;
const ALONE = 12; // s on screen for one core

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 132, cy: 154, scale: 0.92, yaw: 0.3, pitch: 0.7 };
  const { kit, view, svg } = stage(host, 'Jalur perintah yang dipotong menjadi beberapa tahap, atau pekerjaan yang dibagi ke banyak inti, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.4, pitch: [0.35, 1] });

  /** Point at the distance s along the folded path. */
  const along = (s: number, y = 0): Vec3 => {
    const row = Math.min(ROWS - 1, Math.floor(s / WIDTH));
    const inside = s - row * WIDTH;
    return [(row % 2 ? 1 : -1) * (WIDTH / 2 - inside), y, -54 + row * 36];
  };

  const pipe = (v: Values, t: number): Readout => {
    const k = v.stages;
    const h = v.wrong / 100;
    const now = pipeline(k, h, v.overhead);
    const ps = t * 1000; // slowed one billion times
    const tick = Math.floor(ps / now.period);
    const phase = ps / now.period - tick;
    // every 1/h-th instruction is a wrongly guessed branch; the next right instruction enters k ticks after it
    const gap = h > 0 ? 1 / h : Infinity;
    const branches: number[] = [];
    if (h > 0) for (let m = 0; m < 400; m += 1) {
      const b = Math.floor(gap * (m + 0.5));
      if (b + m * (k - 1) > tick) break;
      branches.push(b);
    }
    /** What entered the pipe at tick n: `id` counts right instructions; a wrongly fetched one carries the id of its branch. */
    const entry = (n: number) => {
      for (let m = branches.length - 1; m >= 0; m -= 1) {
        const start = branches[m] + m * (k - 1);
        if (n === start) return { id: branches[m], branch: true, wrong: false, clears: 0 };
        if (n > start && n < start + k) return { id: branches[m], branch: false, wrong: true, clears: start + k };
        if (n >= start + k) return { id: n - (m + 1) * (k - 1), branch: false, wrong: false, clears: 0 };
      }
      return { id: n, branch: false, wrong: false, clears: 0 };
    };
    chip(view, 214, 150);
    for (let row = 0; row < ROWS; row += 1) view.box([0, 1, -54 + row * 36], [WIDTH + 6, 2, 18], '#475569', { bias: -400 });
    for (let row = 1; row < ROWS; row += 1) view.box([(row % 2 ? 1 : -1) * (WIDTH / 2 + 2), 1, -72 + row * 36], [5, 2, 30], '#475569', { bias: -400 });
    for (let j = 0; j <= k; j += 1) {
      const [x, , z] = j === k ? along(LENGTH - 0.001) : along((j * LENGTH) / k);
      view.box([x, 8, z], [2 + v.overhead / 25, 16, 22], COLORS.register, { bias: -3 });
    }
    const run01 = clamp(phase / (LOGIC / k / now.period));
    const size = Math.min(6, 2.6 + LENGTH / k / 14);
    let lost = 0;
    let live = 0;
    for (let s = 0; s < k; s += 1) {
      const n = tick - s;
      if (n < 0) continue;
      const it = entry(n);
      const p = along(Math.min(LENGTH - 0.01, ((s + run01) * LENGTH) / k), 9);
      if (it.wrong && tick >= it.clears) {
        lost += 1;
        continue;
      }
      if (it.wrong) lost += 1;
      else live += 1;
      view.ball(p, it.branch ? size + 1.5 : size, it.wrong ? COLORS.bad : it.branch ? '#ffffff' : RIGHT[it.id % RIGHT.length], { bias: 30, opacity: it.wrong ? 0.55 : 1 });
    }
    view.label(along(0, 16), 'k-text', 'masuk', { dy: -8 });
    view.label(along(LENGTH - 0.01, 0), 'k-text', 'selesai', { dy: 22 });
    view.paint(kit.layer);

    const best = bestDepth(h, v.overhead);
    const gain = (n: number) => pipeline(n, h, v.overhead).gain;
    const top = niceMax(Math.max(...span(1, 40, 39).map(gain)));
    const { X, Y } = axes(kit, GRAPH, 40, top, 'banyak tahap', 'berapa kali lebih cepat');
    kit.path(curve(span(1, 40).map((n) => [X(n), Y(gain(n))])), COLORS.b, 2.2);
    if (best <= 40) kit.line(X(best), Y(0), X(best), Y(gain(best)), 'var(--c-stage-muted)', 1, '4 3');
    kit.circle(X(k), Y(now.gain), 4.5, '#ffffff', '#0f172a');
    if (best <= 40) kit.text(332, 240, `terbaik ${formatNumber(best, 0)} tahap`, 'k-muted', 'middle');
    const finished = tick >= k ? entry(tick - k).id + 1 : 0;
    kit.text(12, 18, `${k} tahap: detak ${formatNumber(now.ghz, 2)} GHz`, 'k-strong');
    kit.text(388, 18, `${formatNumber(now.gain, 2)} kali`, 'k-strong', 'end', COLORS.b);
    kit.text(12, 34, `${formatNumber(ps / 1000, 1)} ns: ${finished} perintah selesai, ${live} sedang dikerjakan`, 'k-text');
    const drain = lost > 0;
    kit.text(200, 272, k === 1 ? 'Satu tahap: perintah berikutnya menunggu sampai selesai' : drain ? 'Tebakan cabang salah: isi pipa di belakangnya terbuang' : live < k ? 'Pipa sedang diisi' : `Pipa penuh: satu perintah selesai tiap detak`, 'k-strong', 'middle', drain ? COLORS.bad : k === 1 || live < k ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Putih: cabang yang salah tebak. Merah: perintah yang dibuang.', 'k-muted', 'middle');
    return {
      formulaHtml: `T = ${formatNumber(LOGIC, 0)}/${k} + ${v.overhead} = ${formatNumber(now.period, 0)} ps; CPI = 1 + ${formatNumber(h, 2)} × ${k - 1} = ${formatNumber(now.cpi, 2)}; per perintah <b>${formatNumber(now.perInstruction, 0)} ps</b>`,
      items: [
        { label: 'Lebih cepat dari satu tahap', value: formatNumber(now.gain, 2), unit: 'kali' },
        { label: 'Lama satu perintah di dalam pipa', value: formatNumber(now.latency, 0), unit: 'ps' },
        { label: 'Jumlah tahap terbaik', value: Number.isFinite(best) ? formatNumber(best, 1) : 'makin banyak makin cepat' },
      ],
      note: `Diperlambat 1 miliar kali. Model: jalur ${formatNumber(LOGIC, 0)} ps dibagi rata, satu perintah per detak, dan tiap tebakan salah membuang ${k - 1} detak. Semua angkanya contoh.`,
    };
  };

  const cores = (v: Values, t: number): Readout => {
    const p = v.shared / 100;
    const n = v.cores;
    const s = amdahl(p, n);
    const total = ALONE / s;
    const serial = ALONE * (1 - p);
    const now = Math.min(ALONE, t);
    const alone = now / ALONE;
    const phase = now >= total - 1e-9 ? 'done' : now < serial ? 'serial' : 'shared';
    chip(view, 214, 150);
    const side = Math.ceil(Math.sqrt(n));
    const cell = 82 / side;
    for (let i = 0; i < n; i += 1) {
      const [col, row] = [i % side, Math.floor(i / side)];
      const on = phase === 'shared' || (phase === 'serial' && i === 0);
      const tall = on ? 14 : 7;
      view.box([-41 + (col + 0.5) * cell, tall / 2, -66 + (row + 0.5) * cell], [cell * 0.82, tall, cell * 0.82], on ? (phase === 'serial' ? COLORS.a : COLORS.b) : COLORS.block);
    }
    // two time bars in front: one core, and n cores
    const [x0, wide] = [-92, 184];
    const bar = (z: number, first: number, rest: number, progress: number) => {
      const reach = progress * (first + rest);
      view.box([x0 + wide / 2, 1, z], [wide, 2, 16], '#1e293b', { bias: -500 });
      const piece = (from: number, long: number, color: string, opacity: number) => {
        if (long > 0.01) view.box([x0 + ((from + long / 2) / ALONE) * wide, 6, z], [(long / ALONE) * wide, 9, 13], color, { opacity });
      };
      const a = Math.min(first, reach);
      const b = Math.max(0, reach - first);
      piece(0, a, COLORS.a, 1);
      piece(a, first - a, COLORS.a, 0.3);
      piece(first, b, COLORS.b, 1);
      piece(first + b, rest - b, COLORS.b, 0.3);
    };
    bar(34, serial, ALONE * p, alone);
    bar(60, serial, (ALONE * p) / n, clamp(now / total));
    view.label([x0, 10, 34], 'k-text', '1 inti', { dy: -7, anchor: 'start' });
    view.label([x0, 0, 60], 'k-text', `${n} inti`, { dy: 20, anchor: 'start' });
    view.paint(kit.layer);

    const limit = p < 1 ? amdahlLimit(p) : Infinity;
    const top = niceMax(Math.max(2, amdahl(p, 64)));
    const { X, Y } = axes(kit, GRAPH, 64, top, 'banyak inti', 'berapa kali lebih cepat');
    kit.path(curve(span(1, 64, 90).map((c) => [X(c), Y(amdahl(p, c))])), COLORS.b, 2.2);
    if (limit <= top) kit.line(X(0), Y(limit), X(64), Y(limit), COLORS.a, 1.2, '4 3');
    kit.circle(X(n), Y(s), 4.5, '#ffffff', '#0f172a');
    if (limit <= top) kit.text(332, 240, 'putus-putus: batas', 'k-muted', 'middle', COLORS.a);
    const two = (x: number) => formatNumber(x, 2);
    kit.text(12, 18, `${n} inti, ${v.shared}% bisa dibagi`, 'k-strong');
    kit.text(388, 18, `${two(s)} kali`, 'k-strong', 'end', COLORS.b);
    kit.text(12, 34, `selesai ${formatNumber(clamp(now / total) * 100, 0)}%, dengan 1 inti baru ${formatNumber(alone * 100, 0)}%`, 'k-text');
    kit.text(200, 272, phase === 'done' ? (n === 1 ? 'Satu inti: semua bagian dikerjakan bergiliran' : `Selesai dalam ${formatNumber(100 / s, 0)}% waktu satu inti`) : n === 1 ? 'Satu inti: semua bagian dikerjakan bergiliran' : phase === 'serial' ? 'Bagian berurutan: satu inti bekerja, yang lain menunggu' : 'Bagian yang bisa dibagi: semua inti bekerja', 'k-strong', 'middle', phase === 'serial' ? COLORS.a : COLORS.good);
    kit.text(200, 288, 'Jingga: berurutan. Biru: bisa dibagi. Panjang batang = waktu.', 'k-muted', 'middle');
    return {
      formulaHtml: `S = 1 / ((1 − p) + p/N) = 1 / (${two(1 - p)} + ${two(p)}/${n}) = <b>${two(s)}</b>`,
      items: [
        { label: 'Batas dengan inti tak terhingga', value: two(limit), unit: 'kali' },
        { label: 'Rata-rata inti yang terpakai', value: formatNumber((s / n) * 100, 0), unit: '%' },
      ],
      note: 'Pembagian kerja dianggap rata dan tanpa ongkos komunikasi antarinti. Di layar, satu inti selalu perlu 12 detik.',
    };
  };

  const run = runner<Values>({ topic: 'pipe', stages: 10, wrong: 4, overhead: 50, shared: 90, cores: 8 }, (v) => (v.topic === 'pipe' ? (pipeline(v.stages, v.wrong / 100, v.overhead).period * (v.stages + 0.4)) / 1000 : (ALONE / amdahl(v.shared / 100, v.cores)) * 0.7), (v, t) => {
    kit.clear();
    return v.topic === 'pipe' ? pipe(v, t) : cores(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
