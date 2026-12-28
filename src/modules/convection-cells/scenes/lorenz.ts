// Lanjut level: the Lorenz model of one roll: its turning, its path through state space, and two almost equal starts.
import { distance, FLUIDS, LYAPUNOV, lorenzPath, R_ATTRACTOR, R_HOPF, type State, STEP, steadyRoll, timeUnit } from '../../../core/physics/convection-cells';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { at, clamp, COLORS, curve, frame, hash, onLoop, paintLayer, plates, runner, type Slab, span, stage } from './view';

interface Values { topic: 'butterfly' | 'roll' | 'twins'; r: number; start: 'far' | 'near'; digits: number }

const RUN = 40; // time units
const PACE = 2; // time units per second on screen
const APART = 10; // distance at which the two paths count as different
const SKIP = 4; // integration steps between drawn points
const SLAB: Slab = { x: 0, y: 40, width: 184, height: 64, depth: 80 };

interface Run { a: State[]; b: State[]; turns: number[]; flips: number[]; split: number }

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 236, scale: 1, yaw: 0.45, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Model Lorenz: gulungan yang berputar bolak-balik, lintasan berbentuk kupu-kupu, atau dua awal yang hampir sama, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.9, pitch: [0.08, 0.6] });
  let key = '';
  let data: Run;

  /** Integrates once for each setting. */
  const solve = (v: Values): Run => {
    const id = `${v.topic === 'twins'}|${v.r}|${v.start}|${v.digits}`;
    if (id === key) return data;
    key = id;
    const c = steadyRoll(v.r) ?? 0;
    const start: State = v.start === 'near' && v.topic !== 'twins' ? [c + 0.5, c, Math.max(0, v.r - 1)] : [0, 1, 0];
    // the twins start after 10 time units, when the path has left its beginning
    const first = v.topic === 'twins' ? lorenzPath(v.r, start, 10).at(-1)! : start;
    const a = lorenzPath(v.r, first, RUN);
    const b = v.topic === 'twins' ? lorenzPath(v.r, [first[0] + 10 ** -v.digits, first[1], first[2]], RUN) : a;
    const turns = [0];
    const flips: number[] = [];
    for (let i = 1; i < a.length; i += 1) {
      turns.push(turns[i - 1] + a[i][0] * STEP);
      if (a[i][0] * a[i - 1][0] < 0) flips.push(i);
    }
    data = { a, b, turns, flips, split: a.findIndex((s, i) => distance(s, b[i]) > APART) };
    return data;
  };

  /** What the model does at this r from this start, in words that hold for the whole run. */
  const fate = (v: Values): { word: string; status: string; color: string } => {
    if (v.r <= 1) return { word: 'berhenti', status: 'Pemanasan terlalu lemah: gulungan melambat dan berhenti', color: COLORS.calm };
    if (v.start === 'near') {
      return v.r < R_HOPF
        ? { word: 'tetap', status: 'Ayunannya mengecil: gulungan berputar tetap', color: COLORS.good }
        : { word: 'tidak stabil', status: 'Ayunannya membesar: putaran tetap tidak bertahan', color: COLORS.warn };
    }
    return v.r < R_ATTRACTOR
      ? { word: 'tetap', status: 'Akhirnya gulungan berputar tetap ke satu arah', color: COLORS.good }
      : { word: 'kacau', status: 'Kacau: arah putarannya berbalik tanpa pola tetap', color: COLORS.bad };
  };

  /** State space: X to the right, Z up, Y toward the viewer. */
  const space = (v: Values, s: State): Vec3 => {
    const k = (3.4 * 28) / Math.max(28, v.r);
    return [s[0] * k, s[2] * k, s[1] * k * 0.8];
  };

  const drawSpace = (v: Values, d: Run, i: number) => {
    view.box([0, -3, 0], [176, 5, 130], '#1e293b', { bias: -900 });
    const c = steadyRoll(v.r);
    if (c !== null) for (const side of [-1, 1]) view.ball(space(v, [side * c, side * c, v.r - 1]), 3.5, COLORS.mark, { bias: 30 });
    const track = (path: State[]) => {
      const points: Vec3[] = [];
      for (let k = 0; k < i; k += SKIP) points.push(space(v, path[k]));
      points.push(space(v, path[i]));
      return points;
    };
    const points = track(d.a);
    // short pieces, so that near and far parts of the path are sorted by depth
    for (let k = 0; k < points.length - 1; k += 40) view.line(points.slice(k, k + 41), COLORS.path, 1.1, { opacity: 0.45 + 0.5 * (k / points.length) });
    if (v.topic === 'twins') {
      const other = track(d.b).slice(-90);
      view.line(points.slice(-90), COLORS.path, 2, { bias: 200 });
      view.line(other, COLORS.twin, 2, { bias: 210 });
      view.ball(space(v, d.b[i]), 5, COLORS.twin, { bias: 420 });
    }
    view.ball(space(v, d.a[i]), 5, v.topic === 'twins' ? COLORS.path : '#ffffff', { bias: 400 });
    view.label([84, 0, 0], 'k-muted', 'X', { dx: 6, dy: 4 });
    view.label([0, 0, 62], 'k-muted', 'Y', { dx: -8, dy: 10 });
    view.line([[-86, 0, -60], [-86, 170, -60]], COLORS.plate, 1, { bias: -500 });
    view.label([-86, 170, -60], 'k-muted', 'Z', { dy: -4 });
  };

  const drawRoll = (v: Values, d: Run, i: number) => {
    const [, y, z] = d.a[i];
    // temperature field of the model, as a share of the difference between the plates
    const field = (u: number, w: number) => clamp(1 - w + (Math.SQRT2 * y * Math.cos(2 * Math.PI * u) * Math.sin(Math.PI * w) - z * Math.sin(2 * Math.PI * w)) / (Math.PI * v.r));
    plates(view, SLAB, '#c2410c', '#0369a1');
    paintLayer(view, camera, SLAB, field, 20, 8);
    for (const cell of [0, 1]) {
      for (let n = 0; n < 14; n += 1) {
        const [x, w] = onLoop(n % 4, hash(n * 5 + cell) + d.turns[i] * 0.045);
        view.ball(at(SLAB, (cell + (cell === 0 ? x : 1 - x)) / 2, w, SLAB.depth / 2 + 1), 2.6, '#f8fafc', { bias: 60 });
      }
    }
    const x = d.a[i][0];
    const long = clamp(Math.abs(x) / 16, 0, 1) * 44;
    if (long > 4) {
      for (const [u, way] of [[0, 1], [0.5, -1], [1, 1]]) {
        const up = Math.sign(x) * way;
        const p = at(SLAB, u, 0.5, SLAB.depth / 2 + 2);
        view.arrow([p[0], p[1] - (up * long) / 2, p[2]], [p[0], p[1] + (up * long) / 2, p[2]], up > 0 ? COLORS.mark : '#a5f3fc', 5, { bias: 300 });
      }
    }
  };

  const draw = (v: Values, t: number): Readout => {
    kit.clear();
    const d = solve(v);
    const time = Math.min(RUN, t * PACE);
    const i = Math.min(d.a.length - 1, Math.round(time / STEP));
    if (v.topic === 'roll') drawRoll(v, d, i);
    else drawSpace(v, d, i);
    view.paint(kit.layer);

    const state = d.a[i];
    const c = steadyRoll(v.r);
    const rText = formatNumber(v.r, 1);
    const { word, status, color } = fate(v.topic === 'twins' ? { ...v, start: 'far' } : v);
    const clockText = `satuan waktu ke-${formatNumber(time, 0)} dari ${RUN}`;
    if (v.topic === 'twins') {
      const gapNow = distance(state, d.b[i]);
      const { X, Y } = frame(kit, [0, RUN], [-9, 3], [[20, '20'], [40, '40']], [[-8, '10⁻⁸'], [-4, '10⁻⁴'], [0, '1']], 'waktu', 'jarak dua lintasan');
      const points: [number, number][] = [];
      for (let k = 0; k <= i; k += 20) points.push([X(k * STEP), Y(clamp(Math.log10(Math.max(1e-12, distance(d.a[k], d.b[k]))), -9, 3))]);
      kit.line(X(0), Y(1), X(RUN), Y(1), COLORS.mark, 1.2, '4 3');
      if (points.length > 1) kit.path(curve(points), COLORS.good, 1.8);
      kit.text(332, 240, 'kuning: jarak 10,', 'k-muted', 'middle', COLORS.mark);
      kit.text(332, 254, 'ramalan meleset', 'k-muted', 'middle', COLORS.mark);
      const chaotic = v.r > R_ATTRACTOR;
      const parted = d.split >= 0;
      const when = formatNumber(d.split * STEP, 1);
      const passed = parted && i >= d.split;
      kit.text(12, 18, `Beda awal ${formatNumber(10 ** -v.digits, v.digits)}`, 'k-strong');
      kit.text(388, 18, parted ? `meleset di ${when}` : chaotic ? 'belum meleset' : 'tidak meleset', 'k-strong', 'end', parted ? COLORS.bad : COLORS.good);
      kit.text(12, 34, `r = ${rText}, ${clockText}`, 'k-text');
      const line = !chaotic
        ? distance(d.a[d.a.length - 1], d.b[d.b.length - 1]) < 0.1 * 10 ** -v.digits
          ? 'Kedua lintasan berakhir sama: beda kecil menghilang'
          : 'Kedua lintasan tetap berdekatan, menuju putaran yang sama'
        : passed
          ? 'Sudah berpisah: beda kecil tumbuh menjadi beda besar'
          : i < d.a.length - 1
            ? 'Belum meleset, tetapi bedanya terus tumbuh'
            : 'Belum berpisah jauh sampai akhir hitungan ini';
      kit.text(200, 272, line, 'k-strong', 'middle', !chaotic ? COLORS.good : passed ? COLORS.bad : COLORS.warn);
      kit.text(200, 288, '1 detik di layar = 2 satuan waktu. Biru dan merah muda: dua awal.', 'k-muted', 'middle');
      return {
        formulaHtml: chaotic ? 'jarak(t) ≈ jarak<sub>awal</sub> × e<sup>λt</sup>, rata-rata selama masih kecil' : 'jarak(t) → 0',
        items: [
          { label: 'Jarak kedua lintasan sekarang', value: gapNow < 0.01 ? gapNow.toExponential(1).replace('.', ',').replace(/e-?(\d+)/, (_, n: string) => ` × 10⁻${[...n].map((x) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(x)]).join('')}`) : formatNumber(gapNow, 2) },
          { label: 'Ramalan meleset (jarak lebih dari 10)', value: parted ? when : '–', unit: 'satuan waktu' },
          { label: 'Tebakan dengan λ = 0,9056 (hanya untuk r = 28)', value: v.r === 28 ? formatNumber(Math.log(APART * 10 ** v.digits) / LYAPUNOV, 1) : '–', unit: 'satuan waktu' },
        ],
        note: 'Kedua awal dihitung dengan rumus dan langkah yang sama. Hanya nilai X awalnya yang berbeda.',
      };
    }

    if (v.topic === 'roll') {
      const top = v.r > 30 ? 30 : 20;
      const { X, Y } = frame(kit, [0, RUN], [-top, top], [[20, '20'], [40, '40']], [[-top, `−${top}`], [0, '0'], [top, `${top}`]], 'waktu', 'X: laju dan arah putar');
      kit.line(X(0), Y(0), X(RUN), Y(0), COLORS.plate, 1);
      const points: [number, number][] = [];
      for (let k = 0; k <= i; k += 10) points.push([X(k * STEP), Y(d.a[k][0])]);
      if (points.length > 1) kit.path(curve(points), COLORS.path, 1.3);
      kit.circle(X(time), Y(state[0]), 3.5, '#ffffff', '#0f172a');
    } else {
      const { X, Y } = frame(kit, [0, 35], [-10, 10], [[1, '1'], [24.74, '24,74']], [[-10, '−10'], [0, '0'], [10, '10']], 'pemanasan r', 'X saat putaran tetap');
      const branch = (a: number, b: number, sign: number) => curve(span(a, b).map((r) => [X(r), Y(sign * (steadyRoll(r) ?? 0))]));
      kit.path(curve([[X(0), Y(0)], [X(1), Y(0)]]), COLORS.good, 2.2);
      kit.line(X(1), Y(0), X(35), Y(0), COLORS.plate, 1, '3 3');
      for (const sign of [-1, 1]) {
        kit.path(branch(1, R_HOPF, sign), COLORS.good, 2.2);
        const [p, q] = [sign * steadyRoll(R_HOPF)!, sign * steadyRoll(35)!];
        kit.line(X(R_HOPF), Y(p), X(35), Y(q), COLORS.bad, 1.8, '4 3');
      }
      kit.line(X(v.r), Y(-10), X(v.r), Y(10), COLORS.mark, 1.2);
      kit.text(332, 240, 'hijau: bertahan', 'k-muted', 'middle', COLORS.good);
      kit.text(332, 254, 'merah: tidak bertahan', 'k-muted', 'middle', COLORS.bad);
    }
    const flips = d.flips.filter((k) => k <= i).length;
    kit.text(12, 18, `r = ${rText}: ${word}`, 'k-strong');
    kit.text(388, 18, flips ? `berbalik ${flips} kali` : 'belum berbalik', 'k-strong', 'end', color);
    kit.text(12, 34, clockText, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', color);
    kit.text(200, 288, v.topic === 'roll' ? '1 detik di layar = 2 satuan waktu. Putaran bola diperlambat.' : '1 detik di layar = 2 satuan waktu. Kuning: dua putaran tetap.', 'k-muted', 'middle');
    const both = v.r > R_ATTRACTOR && v.r < R_HOPF;
    return {
      formulaHtml: c === null ? 'r ≤ 1: satu-satunya keadaan tetap adalah diam (X = Y = Z = 0)' : `putaran tetap: X = Y = ±√(b (r − 1)) = <b>±${formatNumber(c)}</b>, Z = r − 1 = <b>${formatNumber(v.r - 1, 1)}</b>`,
      items: [
        { label: 'X (laju putar; tandanya arah)', value: formatNumber(state[0], 1) },
        { label: 'Y (beda suhu antara arus naik dan turun)', value: formatNumber(state[1], 1) },
        { label: 'Z (lengkungan suhu ke atas)', value: formatNumber(state[2], 1) },
      ],
      note: `${both ? 'Pada r ini dua nasib sama-sama mungkin: tetap bila mulai dekat putaran tetap, kacau bila mulai jauh. ' : ''}σ = 10 dan b = 8/3. Untuk lapisan air setebal 5 mm, satu satuan waktu kira-kira ${formatNumber(timeUnit(FLUIDS.water, 0.005), 0)} detik. Model ini hanya tepat bila r sedikit di atas 1.`,
    };
  };

  const run = runner<Values>({ topic: 'butterfly', r: 28, start: 'far', digits: 3 }, () => RUN / PACE, draw, orbit.reset, kit.destroy);
  return run.scene;
}
