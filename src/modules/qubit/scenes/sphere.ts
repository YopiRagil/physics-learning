// Menengah level: one qubit as an arrow on the Bloch sphere; gates turn it and measurements give only 0 or 1.
import { chanceZero, GATES, rotate, type Bloch } from '../../../core/physics/qubit';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, draws, stage } from './view';

interface Values {
  first: string;
  phase: number; // degrees about z
  last: string;
  shots: number;
}

const PLAY = 11;
const TURNING = 6.6; // s for the three gates together
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const R = 74;
const START: Bloch = [0, 0, 1];
const PATHS = ['#c084fc', '#38bdf8', '#fb923c'];

/** Bloch x points to the viewer, y to the right and z up. */
const place = ([x, y, z]: Bloch, size = R): Vec3 => [y * size, z * size, x * size];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 152, scale: 1, yaw: -0.45, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Bola Bloch dengan panah keadaan qubit, dan grafik bagian hasil 0', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { first: 'h', phase: 60, last: 'h', shots: 200 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? PLAY;
    const steps = [
      { name: GATES[v.first]?.name, axis: GATES[v.first]?.axis, angle: Math.PI },
      { name: `Rz(${formatNumber(v.phase, 0)}°)`, axis: [0, 0, 1] as Bloch, angle: (v.phase * Math.PI) / 180 },
      { name: GATES[v.last]?.name, axis: GATES[v.last]?.axis, angle: Math.PI },
    ];
    const each = TURNING / 3;
    let state = START;
    let active = -1;
    const trails: Vec3[][] = [];
    steps.forEach((step, k) => {
      const part = Math.max(0, Math.min(1, (time - k * each) / (each * 0.8)));
      if (time >= k * each && time < (k + 1) * each) active = k;
      if (!step.axis || step.angle === 0 || part === 0) return;
      const before = state;
      const axis = step.axis;
      trails[k] = Array.from({ length: 33 }, (_, i) => place(rotate(before, axis, (step.angle * part * i) / 32)));
      state = rotate(before, axis, step.angle * part);
    });
    const chance = chanceZero(state);
    const count = Math.round(v.shots * Math.max(0, Math.min(1, (time - TURNING) / (PLAY - TURNING - 0.3))));
    const share: number[] = [];
    let zeros = 0;
    for (let i = 0; i < count; i += 1) {
      if (draws(i, 7) < chance) zeros += 1;
      share.push(zeros / (i + 1));
    }

    kit.clear();
    const center = view.at([0, 0, 0]);
    kit.circle(center.x, center.y, R, '#1e3a5f55', '#475569');
    const circle = (f: (a: number) => Bloch) => {
      const points = Array.from({ length: 49 }, (_, i) => place(f((i * Math.PI) / 24)));
      for (let i = 0; i < 48; i += 1) {
        const near = view.at(points[i]).depth + view.at(points[i + 1]).depth > 0;
        view.line([points[i], points[i + 1]], '#94a3b8', near ? 1.1 : 0.7, { opacity: near ? 0.8 : 0.35 });
      }
    };
    circle((a) => [Math.cos(a), Math.sin(a), 0]);
    circle((a) => [0, Math.sin(a), Math.cos(a)]);
    circle((a) => [Math.sin(a), 0, Math.cos(a)]);
    for (const axis of [[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Bloch[]) view.line([place(axis, -R), place(axis, R)], '#64748b', 1, { dash: '2 3', bias: -5 });
    trails.forEach((trail, k) => view.line(trail, PATHS[k], 2.4, { bias: 30, opacity: 0.9 }));
    const turning = active >= 0 ? steps[active] : null;
    if (turning?.axis && turning.angle) view.line([place(turning.axis, -R * 1.12), place(turning.axis, R * 1.12)], PATHS[active], 2, { dash: '6 4', bias: 5 });
    view.arrow([0, 0, 0], place(state), COLORS.arrow, 5, { bias: 60 });
    view.ball([0, 0, 0], 3, COLORS.atom, { bias: 50 });
    if (played !== null && count > 0 && count < v.shots) {
      const zero = draws(count - 1, 7) < chance; // the result of this measurement sits at a pole
      view.ball(place([0, 0, zero ? 1 : -1]), 6, zero ? COLORS.up : COLORS.down, { bias: 90 });
    }
    view.label(place([0, 0, 1]), 'k-strong', '|0⟩', { dy: -9, fill: COLORS.up });
    view.label(place([0, 0, -1]), 'k-strong', '|1⟩', { dy: 18, fill: COLORS.down });
    view.label(place([1, 0, 0]), 'k-muted', 'x', { dx: -9, dy: 12 });
    view.label(place([0, 1, 0]), 'k-muted', 'y', { dx: 10, dy: 4 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, v.shots, 100, 'banyak pengukuran', 'hasil 0 (%)');
    if (time >= TURNING) kit.line(GRAPH.x, Y(100 * chance), GRAPH.x + GRAPH.width, Y(100 * chance), COLORS.arrow, 1.2, '4 3');
    const every = Math.max(1, Math.floor(v.shots / 200));
    const shown = share.map((part, i) => [i, part] as const).filter(([i]) => i % every === 0 || i === share.length - 1);
    if (shown.length) kit.path(`M ${shown.map(([i, part]) => `${X(i + 1).toFixed(1)} ${Y(100 * part).toFixed(1)}`).join(' L ')}`, COLORS.up, 1.8);
    if (count) kit.circle(X(count), Y((100 * zeros) / count), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'putus-putus: peluang', 'k-muted', 'middle');

    const names = steps.map((s, k) => (k === 1 && v.phase === 0 ? undefined : s.name)).filter(Boolean);
    const measuring = time >= TURNING;
    kit.text(12, 18, names.length ? `|0⟩ → ${names.join(' → ')}` : '|0⟩ tanpa gerbang', 'k-strong');
    kit.text(388, 18, `peluang 0: ${formatNumber(100 * chance, 1)}%`, 'k-strong', 'end', COLORS.arrow);
    kit.text(12, 34, measuring ? `${formatNumber(zeros, 0)} kali 0, ${formatNumber(count - zeros, 0)} kali 1` : 'belum diukur', 'k-text');
    const moving = turning?.axis && turning.angle;
    const status = !measuring ? (moving ? `Gerbang ${turning.name} memutar panahnya` : 'Tidak ada putaran di langkah ini')
      : chance > 0.9999 ? 'Panah tepat ke atas: hasilnya selalu 0'
      : chance < 0.0001 ? 'Panah tepat ke bawah: hasilnya selalu 1'
      : Math.abs(chance - 0.5) < 0.0001 ? 'Panah di khatulistiwa: 0 dan 1 sama peluangnya'
      : chance > 0.5 ? 'Panah condong ke atas: hasil 0 lebih sering' : 'Panah condong ke bawah: hasil 1 lebih sering';
    kit.text(200, 272, status, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Garis berwarna: jejak ujung panah saat diputar gerbang.', 'k-muted', 'middle');
    return {
      formulaHtml: `P(0) = cos²(θ/2) = (1 + z) / 2 = (1 + ${formatNumber(state[2], 3).replace('-', '−')}) / 2 = <b>${formatNumber(100 * chance, 1)}%</b>`,
      items: [
        { label: 'Sudut panah dari kutub atas (θ)', value: formatNumber((Math.acos(Math.max(-1, Math.min(1, state[2]))) * 180) / Math.PI, 0), unit: '°' },
        { label: 'Hasil 0', value: count ? `${formatNumber(zeros, 0)} dari ${formatNumber(count, 0)}` : 'belum diukur' },
        { label: 'Peluang hasil 1', value: formatNumber(100 * (1 - chance), 1), unit: '%' },
      ],
      note: 'Setiap pengukuran memakai qubit baru yang disiapkan dengan cara sama, karena pengukuran mengubah keadaannya. Gangguan dari luar dan gerbang yang meleset tidak dihitung. Hasil acaknya sama setiap kali diulang.',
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
