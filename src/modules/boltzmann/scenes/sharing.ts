// Dasar level: 60 particles on a staircase trade energy packets at random; the crowd per step settles into a falling curve.
import { averages, MOVES, packetShare, PARTICLES, share, SNAPSHOTS, type Start } from '../../../core/physics/boltzmann';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, ease, LEVEL_COLORS, niceMax, stage } from './view';

interface Values {
  start: Start;
  mean: number;
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const TOP = 10; // the last step holds everyone with 10 packets or more
const [RUN, RISE, DEEP] = [19, 9.5, 62];
const PLAY = 14; // s
const ROWS = 7;

const floor = (n: number) => -52 + n * RISE;
/** Place number `slot` on step `n`: two columns, seven rows, then a new layer. */
const place = (n: number, slot: number): Vec3 => [
  (n - TOP / 2) * RUN + (slot % 2 === 0 ? -4.4 : 4.4),
  floor(n) + 4 + Math.floor(slot / (2 * ROWS)) * 7.4,
  (Math.floor(slot / 2) % ROWS - (ROWS - 1) / 2) * 8.4,
];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 138, scale: 1, yaw: 0.42, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Partikel di tangga energi saling memberi paket energi, dan grafik banyak partikel di setiap anak tangga', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.25, 0.8] });
  let v: Values = { start: 'equal', mean: 2 };
  let run = share(2, 'equal');
  let mean = averages(run, TOP);
  let played: number | null = null;

  /** Positions of all particles after k moves. */
  const spots = (k: number): Vec3[] => {
    const used = new Array<number>(TOP + 1).fill(0);
    return Array.from({ length: PARTICLES }, (_, i) => {
      const n = Math.min(TOP, run.held[k * PARTICLES + i]);
      used[n] += 1;
      return place(n, used[n] - 1);
    });
  };

  const draw = (): Readout => {
    const time = played ?? PLAY;
    // the first trades can be followed one by one, the later ones run ever faster
    const moves = Math.min(MOVES, MOVES * (time / PLAY) ** 3.4);
    const k = Math.floor(moves);
    const held = run.held.subarray(k * PARTICLES, (k + 1) * PARTICLES);
    const counts = new Array<number>(TOP + 1).fill(0);
    for (const n of held) counts[Math.min(TOP, n)] += 1;
    const most = Math.max(...held);

    kit.clear();
    for (let n = 0; n <= TOP; n += 1) {
      const height = 6 + n * RISE;
      view.box([(n - TOP / 2) * RUN, floor(n) - height / 2, 0], [RUN, height, DEEP], COLORS.slab, { bias: -200 + n });
      if (n % 2 === 0) view.label([(n - TOP / 2) * RUN, floor(0) - 6, DEEP / 2], 'k-muted', n === TOP ? '10+' : String(n), { dy: 12 });
    }
    const now = spots(k);
    const slow = k < 60 && k < MOVES;
    const next = slow ? spots(k + 1) : now;
    const part = slow ? ease(moves - k) : 0;
    now.forEach((p, i) => {
      const q = next[i];
      const at: Vec3 = [p[0] + (q[0] - p[0]) * part, p[1] + (q[1] - p[1]) * part, p[2] + (q[2] - p[2]) * part];
      view.ball(at, 4, LEVEL_COLORS[Math.min(9, held[i])], { bias: 30 });
    });
    if (slow && part > 0 && run.givers[k] >= 0) {
      const [a, b] = [now[run.givers[k]], now[run.takers[k]]];
      view.ball([a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part + 8 + 26 * part * (1 - part) * 4, a[2] + (b[2] - a[2]) * part], 3.4, COLORS.packet, { bias: 300 });
    }
    view.paint(kit.layer);

    const expected = Array.from({ length: TOP }, (_, n) => PARTICLES * packetShare(n, v.mean));
    const { X, Y } = axes(kit, GRAPH, TOP, niceMax(Math.max(...counts, expected[0])), 'banyak paket', 'banyak partikel', false);
    const wide = GRAPH.width / (TOP + 1);
    const mid = (n: number) => GRAPH.x + (n + 0.5) * wide;
    counts.forEach((c, n) => kit.rect(mid(n) - wide / 2 + 1, Y(c), wide - 2, Y(0) - Y(c), LEVEL_COLORS[Math.min(9, n)], 'none', 1));
    kit.path(`M ${expected.map((e, n) => `${mid(n).toFixed(1)} ${Y(e).toFixed(1)}`).join(' L ')}`, '#ffffff', 1.6);
    for (const n of [0, 5, TOP]) kit.text(X(0) + (n + 0.5) * wide, 210, n === TOP ? '10+' : String(n), 'k-muted', 'middle');
    kit.text(326, 240, 'putih: ramalan', 'k-muted', 'middle');
    if (k === MOVES) {
      mean.forEach((m, n) => kit.circle(mid(n), Y(m), 2.4, COLORS.good, '#0f172a'));
      kit.text(326, 253, `hijau: rata-rata ${SNAPSHOTS} potret`, 'k-muted', 'middle', COLORS.good);
    }

    const few = counts.slice(0, v.mean + 1).reduce((sum, c) => sum + c, 0);
    kit.text(12, 18, `Rata-rata ${v.mean} paket tiap partikel`, 'k-strong');
    kit.text(388, 18, `terbanyak ${most} paket`, 'k-strong', 'end', COLORS.packet);
    kit.text(12, 34, `${formatNumber(k, 0)} kali undian, ${counts[0]} partikel tanpa paket`, 'k-text');
    const status = k === 0 ? (v.start === 'equal' ? 'Awalnya semua punya jumlah yang sama' : 'Awalnya satu partikel memegang semuanya')
      : v.start === 'one' && most > 0.3 * v.mean * PARTICLES ? `Satu partikel masih memegang ${most} paket`
      : k < 1500 ? 'Setiap undian memindahkan satu paket secara acak'
      : 'Banyak yang punya sedikit, sedikit yang punya banyak';
    kit.text(200, 272, status, 'k-strong', 'middle', k < 1500 ? COLORS.warm : COLORS.good);
    kit.text(200, 288, slow && played !== null ? 'Bola kuning kecil: paket yang sedang berpindah.' : 'Angka di tangga: banyak paket. Undian makin lama makin cepat.', 'k-muted', 'middle');
    const step = v.mean / (1 + v.mean);
    return {
      formulaHtml: `tiap naik satu anak tangga, banyaknya kira-kira × ${v.mean}/${v.mean + 1} = <b>× ${formatNumber(step, 2)}</b>`,
      items: [
        { label: `Punya ${v.mean} paket atau kurang`, value: few, unit: `dari ${PARTICLES}` },
        { label: 'Tanpa paket (ramalan)', value: formatNumber(expected[0], 1), unit: 'partikel' },
        { label: 'Jumlah semua paket', value: v.mean * PARTICLES },
      ],
      note: 'Ramalan dihitung untuk partikel yang sangat banyak. Dengan 60 partikel, batangnya selalu bergoyang di sekitar ramalan; rata-rata banyak potret lebih mulus. Hasil undiannya sama setiap kali diulang.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      run = share(v.mean, v.start);
      mean = averages(run, TOP);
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
