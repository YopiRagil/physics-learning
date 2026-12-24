// Menengah level: two energy levels shared by 100 atoms, and a reaction barrier crossed at T and at T + 10 K.
import { ATOMS, factor, hop, JUMPS, random, ratio, speedUp, thermalEnergy, upperShare } from '../../../core/physics/boltzmann';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  topic: 'levels' | 'reaction';
  temperature: number; // K
  warmth: number; // K, for the reaction
  gap: number; // meV
  states: number;
  barrier: number; // eV
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const HOT = 600; // K, right end of the graph
const PLAY = 10; // s
const COLUMNS = 14;
const WARMER = 10; // K
const FAST = 30; // crossings drawn in the warmer lane
const TRY = 1.1; // s for one hop
const small = (x: number) => (x === 0 || x >= 0.001 ? formatNumber(x, 3) : formatSci(x, 1));

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 142, scale: 1, yaw: 0.4, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Atom di dua tingkat energi, atau partikel yang mencoba melewati bukit energi, dengan grafik terhadap suhu', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.2, 0.5] });
  let v: Values = { topic: 'levels', temperature: 300, warmth: 300, gap: 25, states: 1, barrier: 0.5 };
  let atoms = hop(upperShare(0.025, 1, 300), 1);
  let played: number | null = null;

  const levels = (time: number): Readout => {
    const energy = v.gap / 1000;
    const k = Math.min(JUMPS, Math.floor((time / PLAY) * JUMPS));
    const state = atoms.subarray(k * ATOMS, (k + 1) * ATOMS);
    const before = atoms.subarray(Math.max(0, k - 14) * ATOMS, (Math.max(0, k - 14) + 1) * ATOMS);
    const above = state.reduce((sum, s) => sum + (s > 0 ? 1 : 0), 0);
    const r = ratio(energy, v.states, v.temperature);
    const lift = 42 + 0.4 * v.gap; // drawn height of the upper level
    const low = -56;
    const width = 176;
    const each = width / v.states;
    view.box([0, low - 4, 0], [width, 5, 66], '#1d4ed8', { bias: -300 });
    for (let s = 1; s <= v.states; s += 1) view.box([-width / 2 + (s - 0.5) * each, low + lift - 4, 0], [each - 4, 4, 66], '#9a3412', { bias: -50, opacity: 0.75 });
    // each atom keeps its own column, so a jump is a vertical move
    const spot = (i: number, s: number): Vec3 => {
      const [column, row] = [i % COLUMNS, Math.floor(i / COLUMNS)];
      const z = (row - 3.5) * 8;
      if (s === 0) return [(column - (COLUMNS - 1) / 2) * 12.4, low + 3, z];
      return [-width / 2 + (s - 1) * each + 7 + ((column + 0.5) / COLUMNS) * (each - 14), low + lift + 2, z];
    };
    for (let i = 0; i < ATOMS; i += 1) {
      const p = spot(i, state[i]);
      const moved = played !== null && k < JUMPS && before[i] !== state[i];
      view.ball(p, 3.8, state[i] > 0 ? COLORS.warm : COLORS.cold, { bias: state[i] > 0 ? 40 : -150 });
      if (moved) view.line([spot(i, before[i]), p], state[i] > 0 ? COLORS.warm : COLORS.cold, 1.2, { bias: 30, opacity: 0.6 });
    }
    view.arrow([width / 2 + 10, low, 33], [width / 2 + 10, low + lift - 3, 33], '#e2e8f0', 2.6, { bias: 60 });
    view.label([-width / 2, low + lift, -33], 'k-text', v.states > 1 ? `tingkat atas, ${v.states} keadaan` : 'tingkat atas', { dx: -4, dy: v.states > 1 ? -44 : -22, anchor: 'start', fill: COLORS.warm });
    view.label([width / 2 + 10, low + lift / 2, 33], 'k-text', 'ΔE', { dx: 6, dy: 4, anchor: 'start' });
    view.label([-width / 2, low, 33], 'k-text', 'tingkat bawah', { dx: 4, dy: 20, anchor: 'start', fill: COLORS.cold });
    view.paint(kit.layer);

    const top = niceMax(Math.max(ratio(energy, v.states, HOT), 1e-4));
    const { X, Y } = axes(kit, GRAPH, HOT, top, 'suhu (K)', 'N atas / N bawah');
    const curve = Array.from({ length: 60 }, (_, i) => ((i + 1) * HOT) / 60);
    kit.path(`M ${X(0)} ${Y(0)} L ${curve.map((t) => `${X(t).toFixed(1)} ${Y(ratio(energy, v.states, t)).toFixed(1)}`).join(' L ')}`, COLORS.warm, 2.2);
    if (top >= 1) kit.line(X(0), Y(1), X(HOT), Y(1), 'var(--c-stage-muted)', 1, '3 3');
    kit.circle(X(v.temperature), Y(r), 4, '#ffffff', '#0f172a');
    if (top >= 1) kit.text(326, 240, 'putus-putus: sama banyak', 'k-muted', 'middle');

    kit.text(12, 18, `kT = ${formatNumber(1000 * thermalEnergy(v.temperature), 1)} meV, ΔE = ${v.gap} meV`, 'k-strong');
    kit.text(388, 18, `perbandingan ${small(r)}`, 'k-strong', 'end', COLORS.warm);
    kit.text(12, 34, `${above} dari ${ATOMS} atom di atas, ramalan ${formatNumber(100 * upperShare(energy, v.states, v.temperature), 1)}`, 'k-text');
    const settling = played !== null && time < 3.5 && r >= 0.01;
    const status = settling ? 'Atom naik dan turun sampai jumlahnya setimbang'
      : r > 1.0001 ? 'Tingkat atas lebih ramai karena keadaannya lebih banyak'
      : r < 0.01 ? 'kT jauh lebih kecil daripada ΔE: hampir semua di bawah'
      : 'Setimbang: yang naik dan yang turun sama seringnya';
    kit.text(200, 272, status, 'k-strong', 'middle', settling ? COLORS.warm : COLORS.good);
    kit.text(200, 288, 'Satu bola = satu atom. Tinggi tingkat atas mengikuti ΔE.', 'k-muted', 'middle');
    return {
      formulaHtml: `N<sub>atas</sub> / N<sub>bawah</sub> = g e<sup>−ΔE/kT</sup> = ${v.states} × e<sup>−${formatNumber(energy / thermalEnergy(v.temperature), 2)}</sup> = <b>${small(r)}</b>`,
      items: [
        { label: 'kT', value: formatNumber(1000 * thermalEnergy(v.temperature), 1), unit: 'meV' },
        { label: 'ΔE / kT', value: formatNumber(energy / thermalEnergy(v.temperature), 2) },
        { label: 'Bagian di tingkat atas', value: small(100 * upperShare(energy, v.states, v.temperature)), unit: '%' },
      ],
      note: 'Tingkat bawah dianggap punya satu keadaan. Dengan 100 atom, hitungannya bergoyang beberapa atom di sekitar ramalan.',
      done: played !== null && played >= PLAY,
    };
  };

  const reaction = (time: number): Readout => {
    const times = speedUp(v.barrier, v.warmth, v.warmth + WARMER);
    const height = 24 + 56 * v.barrier;
    const base = -52;
    const half = 34; // half width of the hill at its foot
    const hill = (x: number) => (Math.abs(x) >= half ? 0 : (height * (1 + Math.cos((Math.PI * x) / half))) / 2);
    const lanes = [
      { z: 24, kelvin: v.warmth, color: COLORS.cold, total: Math.max(1, Math.round(FAST / times)) },
      { z: -24, kelvin: v.warmth + WARMER, color: COLORS.hot, total: FAST },
    ];
    view.box([0, base - 4, 0], [206, 6, 96], COLORS.slab, { bias: -400 });
    lanes.forEach((lane, side) => {
      const parts = 14;
      const x = (i: number) => -half + (2 * half * i) / parts;
      const front = lane.z + 19;
      view.face([...Array.from({ length: parts + 1 }, (_, i): Vec3 => [x(i), base + hill(x(i)), front])], '#475569', { bias: -20, opacity: 0.95 });
      for (let i = 0; i < parts; i += 1) {
        const [a, b] = [x(i), x(i + 1)];
        view.face([[a, base + hill(a), front], [b, base + hill(b), front], [b, base + hill(b), lane.z - 19], [a, base + hill(a), lane.z - 19]], i < parts / 2 ? '#64748b' : '#526077', { bias: -30 });
      }
      const next = random(21 + side);
      const crossed = (j: number) => ((j + 1) / lane.total) * (PLAY - 0.2);
      const over = lane.total - Array.from({ length: lane.total }, (_, j) => crossed(j)).filter((t) => t > time + 1e-9).length;
      for (let j = 0; j < over; j += 1) view.ball([48 + (j % 6) * 9.4, base + 3 + Math.floor(j / 24) * 7.6, lane.z + (Math.floor(j / 6) % 4 - 1.5) * 9], 3.8, lane.color, { bias: 20 });
      for (let j = 0; j < lane.total; j += 1) {
        const part = 1 - (crossed(j) - time) / TRY;
        if (part > 0 && part < 1) {
          const at = -56 + 104 * part;
          view.ball([at, base + 4 + hill(at), lane.z], 3.8, COLORS.packet, { bias: 50 });
        }
      }
      // the crowd that keeps trying and falls back
      for (let i = 0; i < 16; i += 1) {
        const [phase, reach] = [next(), -Math.log(1 - 0.92 * next()) / 2.6];
        const swing = Math.abs(Math.sin(Math.PI * (time * 0.8 + phase)));
        const rest = -96 + (i % 4) * 12;
        const goal = -half + (half * Math.acos(1 - 2 * Math.min(0.85, reach))) / Math.PI;
        const at = rest + (goal - rest) * swing;
        view.ball([at, base + 3 + hill(at), lane.z + (Math.floor(i / 4) - 1.5) * 9], 3.8, lane.color, { bias: 10 });
      }
      view.label([side === 0 ? -100 : 74, base, side === 0 ? 48 : -48], 'k-text', `${lane.kelvin} K: ${over} lewat`, { dx: side === 0 ? -4 : 0, dy: side === 0 ? 18 : -22, anchor: side === 0 ? 'start' : 'middle', fill: lane.color });
    });
    view.paint(kit.layer);

    const around = (d: number) => speedUp(v.barrier, v.warmth, v.warmth + d);
    const { X, Y } = axes(kit, GRAPH, 40, niceMax(around(20)), 'suhu (K)', 'laju (kali semula)', false);
    kit.path(`M ${Array.from({ length: 41 }, (_, i) => `${X(i).toFixed(1)} ${Y(around(i - 20)).toFixed(1)}`).join(' L ')}`, COLORS.curve, 2.2);
    for (const d of [-20, 0, 20]) kit.text(X(d + 20), 210, String(v.warmth + d), 'k-muted', 'middle');
    kit.circle(X(20), Y(1), 4, COLORS.cold, '#0f172a');
    kit.circle(X(30), Y(times), 4, COLORS.hot, '#0f172a');

    kit.text(12, 18, `Bukit energi ${formatNumber(v.barrier, 2)} eV`, 'k-strong');
    kit.text(388, 18, `${formatNumber(times, 2)} kali lebih cepat`, 'k-strong', 'end', COLORS.hot);
    kit.text(12, 34, `e^(−E/kT) pada ${v.warmth} K: ${formatSci(factor(v.barrier, v.warmth), 1)}`, 'k-text');
    kit.text(200, 272, played !== null && time < 2.5 ? 'Kebanyakan gagal, hanya sedikit yang bisa lewat' : times >= 1.5 ? 'Hanya 10 K lebih panas, jauh lebih banyak yang lewat' : '10 K lebih panas, sedikit lebih banyak yang lewat', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Biru: suhu pilihanmu. Merah: 10 K lebih panas.', 'k-muted', 'middle');
    return {
      formulaHtml: `laju ∝ e<sup>−E<sub>a</sub>/kT</sup>, laju(${v.warmth + WARMER} K) / laju(${v.warmth} K) = <b>${formatNumber(times, 2)}</b>`,
      items: [
        { label: 'kT', value: formatNumber(1000 * thermalEnergy(v.warmth), 1), unit: 'meV' },
        { label: 'E_a / kT', value: formatNumber(v.barrier / thermalEnergy(v.warmth), 1) },
        { label: `Faktor pada ${v.warmth + WARMER} K`, value: formatSci(factor(v.barrier, v.warmth + WARMER), 1) },
      ],
      note: 'Yang digambar hanya perbandingan kedua jalur. Banyaknya percobaan yang gagal jauh lebih besar daripada yang terlihat. Faktor lain di rumus laju dianggap tidak berubah.',
      done: played !== null && played >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return (v.topic === 'levels' ? levels : reaction)(played ?? PLAY);
  };

  return {
    update(values) {
      v = values;
      if (v.topic === 'levels') atoms = hop(upperShare(v.gap / 1000, v.states, v.temperature), v.states);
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
