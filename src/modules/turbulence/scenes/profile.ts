// Menengah level: rows of markers show the speed across a pipe, beside the speed profile or the friction chart.
import { churningFriction, flat, FLUIDS, type FluidKey, friction, parabola, PIPE_LENGTH, PIPE_LIMITS, pressureLoss, regime, reynolds, smoothFriction } from '../../../core/physics/turbulence';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, pipe, REGIME, stage, wobble } from './view';

interface Values {
  chart: 'speed' | 'friction';
  fluid: FluidKey;
  speed: number; // cm/s
  diameter: number; // mm
}

const LENGTH = 8;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const HALF = 106;
const ROWS = 9;
const round3 = (x: number) => formatNumber(x, x >= 100 ? 0 : x >= 10 ? 1 : x >= 1 ? 2 : 4);
const pascal = (x: number) => (x >= 1000 ? `${formatNumber(x / 1000, x >= 1e4 ? 1 : 2)} kPa` : `${formatNumber(x, x >= 10 ? 0 : 1)} Pa`);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 146, scale: 1, yaw: 0.3, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Baris titik di dalam pipa yang berubah bentuk mengikuti sebaran laju, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.7, pitch: [0.08, 0.8] });
  let v: Values = { chart: 'speed', fluid: 'water', speed: 10, diameter: 20 };
  let played: number | null = null;

  const draw = (): Readout => {
    const t = played ?? LENGTH;
    const fluid = FLUIDS[v.fluid];
    const [speed, size] = [v.speed / 100, v.diameter / 1000];
    const re = reynolds(fluid, speed, size);
    const kind = regime(re);
    // in the transition range quiet and churning stretches take turns: every second row belongs to a churning one
    const churns = (k: number) => kind === 'churning' || (kind === 'between' && k % 2 !== 0);
    const radius = 20 + 0.4 * v.diameter;
    kit.clear();
    pipe(view, camera, -HALF, HALF, radius);
    // a new row of markers starts every 2 s, straight across, and is stretched by the flow
    const pace = 46; // drawn px/s of the mean speed
    for (let k = -2; k * 2 <= t; k += 1) {
      const age = t - k * 2;
      const rough = churns(k);
      const across = rough ? flat : parabola;
      const middle = -HALF + 8 + pace * age * 0.8;
      const row: Vec3[] = [];
      for (let i = 0; i < ROWS; i += 1) {
        const r = -0.94 + (1.88 * i) / (ROWS - 1);
        const x = -HALF + 8 + pace * age * across(r) * 0.8;
        const jitter = rough ? 4 : 0;
        row.push([x + jitter * wobble(x, t, i), r * radius * 0.98 + (rough ? 2.5 * wobble(x, t * 1.4, i + 20) * (1 - r * r) : 0), jitter * wobble(x, t, i + 40)]);
      }
      const shown = row.filter(([x]) => x < HALF - 3);
      for (const p of shown) view.ball(p, 2.6, COLORS.dye, { bias: 30 });
      if (shown.length === ROWS) view.line(row, COLORS.dye, 1.2, { opacity: 0.6, bias: 20 });
      if (rough) for (let n = 0; n < 3; n += 1) {
        const x = middle + 16 * (n - 1);
        const y = radius * 0.65 * (n - 1);
        if (x > HALF - 12 || x < -HALF + 12) continue;
        const turn = t * 4 * (n % 2 ? 1 : -1);
        view.line(Array.from({ length: 12 }, (_, i): Vec3 => [x + (1 + i * 0.5) * Math.cos(turn + i * 0.55), y + (1 + i * 0.5) * Math.sin(turn + i * 0.55), -6]), COLORS.churning, 1.2, { opacity: 0.7, bias: 10 });
      }
    }
    view.label([0, radius, 0], 'k-text', `diameter ${formatNumber(v.diameter, 0)} mm`, { dy: -14 });
    view.arrow([-23, -radius - 16, 0], [23, -radius - 16, 0], COLORS.water, 3);
    view.label([0, -radius - 16, 0], 'k-text', 'arah aliran', { dy: 17, fill: COLORS.water });
    view.paint(kit.layer);

    const { x: left, y: top, width, height } = GRAPH;
    const bottom = top + height;
    kit.path(`M ${left} ${top} V ${bottom} H ${left + width}`, 'var(--c-stage-muted)', 1);
    if (v.chart === 'speed') {
      const X = (u: number) => left + (u / 2) * width;
      const Y = (r: number) => top + (height * (1 - r)) / 2;
      const curve = (f: (r: number) => number) => `M ${Array.from({ length: 81 }, (_, i) => Math.sign(i - 40) * (1 - (1 - Math.abs(i - 40) / 40) ** 4)).map((r) => `${X(f(r)).toFixed(1)} ${Y(r).toFixed(1)}`).join(' L ')}`;
      kit.text(left - 20, top - 12, 'letak di pipa', 'k-muted');
      for (const [r, word] of [[1, 'dinding'], [0, 'tengah'], [-1, 'dinding']] as const) kit.text(left - 4, Y(r) + 3.5, word, 'k-muted', 'end');
      for (const u of [1, 2]) kit.text(X(u), bottom + 14, formatNumber(u * v.speed, 0), 'k-muted', 'middle');
      kit.text(left + width / 2, bottom + 28, 'laju (cm/s)', 'k-muted', 'middle');
      if (kind !== 'churning') kit.path(curve(parabola), COLORS.smooth, 2.4);
      if (kind !== 'smooth') kit.path(curve(flat), COLORS.churning, 2.4);
      kit.line(X(1), top, X(1), bottom, '#94a3b8', 1, '3 3');
      kit.text(326, 240, 'putus-putus: laju rata-rata', 'k-muted', 'middle');
    } else {
      // logarithmic axes: Re 10 to 1e5, f 0.01 to 10
      const X = (n: number) => left + ((Math.log10(n) - 1) / 4) * width;
      const Y = (f: number) => bottom - ((Math.log10(f) + 2) / 3) * height;
      const curve = (f: (n: number) => number, from: number, to: number) => `M ${Array.from({ length: 25 }, (_, i) => from * (to / from) ** (i / 24)).map((n) => `${X(n).toFixed(1)} ${Y(f(n)).toFixed(1)}`).join(' L ')}`;
      kit.text(left - 20, top - 12, 'faktor gesekan f', 'k-muted');
      for (const [f, word] of [[0.01, '0,01'], [0.1, '0,1'], [1, '1'], [10, '10']] as const) kit.text(left - 5, Y(f) + 3.5, word, 'k-muted', 'end');
      for (const [n, word] of [[10, '10'], [1000, '10³'], [1e5, '10⁵']] as const) kit.text(X(n), bottom + 14, word, 'k-muted', 'middle');
      kit.text(left + width / 2, bottom + 28, 'bilangan Reynolds', 'k-muted', 'middle');
      kit.rect(X(PIPE_LIMITS.low), top, X(PIPE_LIMITS.high) - X(PIPE_LIMITS.low), height, '#fde04740', 'none', 0);
      kit.path(curve(smoothFriction, 10, PIPE_LIMITS.low), COLORS.smooth, 2.2);
      kit.path(curve(churningFriction, PIPE_LIMITS.high, 1e5), COLORS.churning, 2.2);
      const inside = re >= 10 && re <= 1.0001e5;
      if (inside) for (const f of new Set(friction(re))) kit.circle(X(re), Y(f), 4, '#ffffff', '#0f172a');
      kit.text(326, 240, inside ? 'kuning: daerah peralihan' : 'titik di luar grafik', 'k-muted', 'middle', COLORS.between);
    }
    const [low, high] = friction(re);
    const loss = [low, high].map((f) => pressureLoss(f, fluid, speed, size));
    const range = (show: (x: number) => string, [a, b]: number[]) => (a === b ? show(a) : `${show(a)} sampai ${show(b)}`);
    kit.text(12, 18, `Re = ${re < 100 ? formatNumber(re, 1) : formatNumber(re, 0)}`, 'k-strong');
    kit.text(388, 18, `aliran ${REGIME[kind].word}`, 'k-strong', 'end', REGIME[kind].color);
    kit.text(12, 34, `hilang ${range(pascal, loss)} tiap 10 m`, 'k-text');
    const status = kind === 'smooth' ? 'Laju di tengah dua kali laju rata-rata' : kind === 'churning' ? 'Golakan meratakan laju, hanya tepinya yang lambat' : 'Peralihan: bagian tenang dan bergolak bergantian';
    kit.text(200, 272, status, 'k-strong', 'middle', REGIME[kind].color);
    kit.text(200, 288, 'Titik dilepas berbaris lurus. Pusarannya hanya gambaran.', 'k-muted', 'middle');
    const flow = (speed * Math.PI * size ** 2) / 4;
    return {
      formulaHtml: `Re = ρ v D / η = <b>${re < 1e4 ? formatNumber(re, 0) : formatSci(re, 2)}</b>`,
      items: [
        { label: 'Faktor gesekan f', value: range(round3, [low, high]) },
        { label: `Tekanan hilang tiap ${PIPE_LENGTH} m`, value: range(pascal, loss) },
        { label: 'Debit', value: formatNumber(flow * 60000, 2), unit: 'liter/menit' },
        { label: 'Laju di tengah', value: kind === 'between' ? `${formatNumber(v.speed / (98 / 120), 1)} sampai ${formatNumber(2 * v.speed, 1)}` : formatNumber(v.speed * (kind === 'smooth' ? 2 : flat(0)), 1), unit: 'cm/s' },
      ],
      note: kind === 'between'
        ? 'Di daerah peralihan tidak ada rumus yang bisa diandalkan. Dua angka itu berasal dari rumus aliran tenang dan rumus aliran bergolak.'
        : 'Pipa bundar, panjang, dan licin. Bentuk aliran bergolak memakai hukum pangkat sepertujuh, yaitu pendekatan yang kurang tepat di dekat dinding.',
      done: played !== null && played >= LENGTH,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= LENGTH) played = 0;
      played = Math.min(LENGTH, played + dt);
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
