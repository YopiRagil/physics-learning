// Dasar level: 256 arrows that copy their neighbours while heat shakes them, at one temperature or cooled down slowly.
import { accept, CRITICAL, flipCost, initial, neighbours, simulate, spontaneous } from '../../../core/physics/phase-transition';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, BOARD, COLORS, curve, GRAPH, stage } from './view';

interface Values {
  mode: 'hold' | 'cool';
  temperature: number; // % of the critical temperature
}

const N = 16;
const HOT = 180; // %, where slow cooling starts
const PLAY = 12; // s
const SWEEPS = { hold: 180, cool: 900 };
const CHOSEN = 8 * N + 7;
const STEP = BOARD / N;
const LONG = 7; // half length of an arrow
const WINDOW = 20; // sweeps averaged for the graph

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 152, scale: 1, yaw: 0.4, pitch: 0.55 };
  const { kit, view, svg } = stage(host, 'Papan berisi 256 panah yang meniru tetangganya, dan grafik bagian yang searah terhadap suhu', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.4, 1] });
  let v: Values = { mode: 'hold', temperature: 60 };
  let played: number | null = null;
  /** Temperature in % during sweep k. */
  const heat = (k: number) => (v.mode === 'hold' ? v.temperature : HOT + ((v.temperature - HOT) * k) / SWEEPS.cool);
  const make = () => simulate(initial(N, 'random', 51), N, SWEEPS[v.mode], (k) => (heat(k) / 100) * CRITICAL);
  let run = make();

  const share = (k: number) => (100 * (1 + Math.abs(run.m[k]))) / 2;
  const smooth = (k: number) => {
    const from = Math.max(0, k - WINDOW);
    let sum = 0;
    for (let i = from; i <= k; i += 1) sum += share(i);
    return sum / (k - from + 1);
  };

  const draw = (): Readout => {
    const time = played ?? PLAY;
    const place = (run.sweeps * time) / PLAY;
    const k = Math.min(run.sweeps, Math.floor(place));
    const part = place - k;
    const now = run.spins.subarray(k * N * N, (k + 1) * N * N);
    const next = k < run.sweeps ? run.spins.subarray((k + 1) * N * N, (k + 2) * N * N) : now;
    const percent = heat(k);
    const T = (percent / 100) * CRITICAL;

    kit.clear();
    view.box([0, -9, 0], [BOARD + 6, 6, BOARD + 6], COLORS.slab, { bias: -500 });
    const spot = (i: number): Vec3 => [((i % N) - (N - 1) / 2) * STEP, 0, (Math.floor(i / N) - (N - 1) / 2) * STEP];
    const [cx, , cz] = spot(CHOSEN);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) view.line([[cx, -5, cz], [cx + dx * STEP, -5, cz + dz * STEP]], COLORS.biggest, 3, { bias: -100 });
    for (let i = 0; i < N * N; i += 1) {
      const turn = now[i] === next[i] ? now[i] : now[i] * Math.cos(Math.PI * part);
      const [x, , z] = spot(i);
      const color = turn >= 0 ? COLORS.up : '#38bdf8';
      if (Math.abs(turn) > 0.25) view.arrow([x, -LONG * turn, z], [x, LONG * turn, z], i === CHOSEN ? COLORS.now : color, 3.8);
      else view.ball([x, 0, z], 2, color);
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 200, 100, 'suhu (% suhu kritis)', 'panah searah (%)');
    kit.line(X(100), Y(0), X(100), Y(100), 'var(--c-stage-muted)', 1, '3 3');
    const ideal: [number, number][] = [[X(10), Y(100)]];
    for (let t = 20; t < 100; t += 1) ideal.push([X(t), Y(50 + 50 * spontaneous((t / 100) * CRITICAL))]);
    ideal.push([X(100), Y(50)], [X(200), Y(50)]);
    kit.path(curve(ideal), COLORS.exact, 1.6);
    if (v.mode === 'cool' && k > WINDOW) kit.path(curve(Array.from({ length: Math.floor((k - WINDOW) / 6) + 1 }, (_, i) => [X(heat(WINDOW + i * 6)), Y(smooth(WINDOW + i * 6))])), COLORS.now, 1.6);
    kit.circle(X(percent), Y(v.mode === 'cool' ? smooth(k) : share(k)), 4, COLORS.now, '#0f172a');
    kit.text(326, 240, 'hijau: papan tak berhingga', 'k-muted', 'middle', COLORS.exact);

    const most = share(k);
    const sum = neighbours(now, N, CHOSEN);
    const alike = (4 + now[CHOSEN] * sum) / 2;
    const chance = accept(flipCost(now[CHOSEN], sum), T);
    kit.text(12, 18, `Suhu ${formatNumber(percent, 0)}% dari suhu kritis`, 'k-strong');
    kit.text(388, 18, `searah ${formatNumber(most, 0)}%`, 'k-strong', 'end', most >= 75 ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `panah putih: ${alike} dari 4 tetangganya searah`, 'k-text');
    const status = k === 0 ? 'Awalnya acak: kira-kira separuh ke atas, separuh ke bawah'
      : most >= 90 ? 'Hampir semua panah searah, tanpa ada yang memimpin'
      : percent >= 100 ? (most < 75 ? 'Guncangan terlalu kuat: tidak ada arah yang menang' : 'Dekat suhu kritis: arahnya berayun-ayun')
      : most >= 75 ? 'Satu arah menang, masih ada gumpalan yang melawan'
      : 'Meniru mulai menang: gumpalan searah berebut tempat';
    kit.text(200, 272, status, 'k-strong', 'middle', most >= 75 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Jingga: ke atas. Biru: ke bawah. Garis kuning: tetangga panah putih.', 'k-muted', 'middle');
    return {
      formulaHtml: `peluang panah putih mau berbalik = <b>${chance >= 1 ? '100' : formatNumber(100 * chance, 100 * chance < 1 ? 3 : 1)}%</b> (${alike} dari 4 tetangga searah)`,
      items: [
        { label: 'Panah ke atas', value: Math.round((N * N * (1 + run.m[k])) / 2), unit: `dari ${N * N}` },
        { label: 'Searah, papan tak berhingga', value: formatNumber(50 + 50 * spontaneous(T), 0), unit: '%' },
        { label: 'Putaran giliran', value: k },
      ],
      note: 'Papan ini kecil, jadi peralihannya lebih landai daripada papan tak berhingga. Panah di tepi bertetangga dengan panah di tepi seberangnya. Undiannya sama setiap kali diulang.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      run = make();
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
