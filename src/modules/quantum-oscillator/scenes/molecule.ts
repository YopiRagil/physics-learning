// Menengah level: a two-atom molecule as a quantum spring. An infrared photon lifts it one level only when the photon energy
// matches the step and the two ends of the molecule differ.
import { chance, classicalChance, frequency, lengthUnit, level, matchWavelength, MOLECULES, stepEnergy, stiffness, turningPoint } from '../../../core/physics/quantum-oscillator';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, GRAPH, niceMax, signed, stage, trace } from './view';

interface Values {
  molecule: string;
  graph: 'levels' | 'chance';
  n: number;
  light: number; // wavelength, micrometre
}

const ATOMS: Record<string, { left: [number, string]; right: [number, string] }> = {
  co: { left: [15, '#64748b'], right: [14, '#ef4444'] },
  hcl: { left: [10, '#e2e8f0'], right: [18, '#22c55e'] },
  dcl: { left: [10, '#a5b4fc'], right: [18, '#22c55e'] },
  h2: { left: [10, '#e2e8f0'], right: [10, '#e2e8f0'] },
  d2: { left: [10, '#a5b4fc'], right: [10, '#a5b4fc'] },
};
const NEAR = 0.026; // micrometre, half a slider step
const [HIT, END] = [2.2, 6]; // s
const OMEGA = 5; // rad/s on screen for CO; the others in proportion

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 146, scale: 1, yaw: 0.35, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Molekul dua atom yang dihubungkan pegas disinari foton inframerah, dan grafik tingkat energi atau peluang jarak atomnya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.7, pitch: [0.05, 0.8] });
  let v: Values = { molecule: 'co', graph: 'levels', n: 0, light: 4.6 };
  let played: number | null = null;

  const draw = (): Readout => {
    const m = MOLECULES[v.molecule];
    const time = played ?? 0;
    const matches = Math.abs(v.light - matchWavelength(m)) < NEAR;
    const taken = matches && m.active;
    const past = played !== null && time >= HIT;
    const n = v.n + (taken && past ? 1 : 0);
    const unit = lengthUnit(m);
    const reach = turningPoint(n) * unit; // pm
    const stretch = reach * Math.sin(OMEGA * (m.wavenumber / MOLECULES.co.wavenumber) * time);
    const energy = level(n) * stepEnergy(m);

    kit.clear();
    // the lighter atom moves more; 1 px = 1 pm along the bond
    const [a, b] = m.masses;
    const left: Vec3 = [-m.bond / 2 - (stretch * b) / (a + b), 0, 0];
    const right: Vec3 = [m.bond / 2 + (stretch * a) / (a + b), 0, 0];
    const look = ATOMS[v.molecule];
    const [from, to] = [left[0] + look.left[0] * 0.7, right[0] - look.right[0] * 0.7];
    view.line(Array.from({ length: 97 }, (_, i): Vec3 => {
      const turn = (i / 96) * 14 * Math.PI;
      return [from + ((to - from) * i) / 96, 6 * Math.sin(turn), 6 * Math.cos(turn)];
    }), COLORS.spring, 1.8, { bias: -30 });
    view.ball(left, look.left[0], look.left[1], { bias: 20 });
    view.ball(right, look.right[0], look.right[1], { bias: 20 });
    for (const [side, rest] of [[left, -m.bond / 2], [right, m.bond / 2]] as const) view.line([[rest, -26, 0], [rest, -34, 0]], side === left ? look.left[1] : look.right[1], 1.5);
    view.line([[-m.bond / 2, -30, 0], [m.bond / 2, -30, 0]], COLORS.spring, 0.9, { dash: '3 3' });
    view.label([0, -30, 0], 'k-muted', `jarak seimbang ${formatNumber(m.bond, 0)} pm`, { dy: 16 });

    // the photon comes down along y, with its field along the bond
    const middle = 84 - (84 * time) / HIT;
    if (!(taken && past) && middle > -88) {
      const wave = Array.from({ length: 49 }, (_, i): Vec3 => {
        const s = (i / 48) * 2 - 1;
        return [15 * Math.cos(s * 3 * Math.PI) * Math.cos((s * Math.PI) / 2), middle + s * 22, 0];
      });
      view.line(wave, COLORS.photon, 2.2, { bias: 60 });
      view.label([18, middle, 0], 'k-muted', 'foton', { dx: 6, anchor: 'start', fill: COLORS.photon });
    }
    view.paint(kit.layer);

    const span = v.graph === 'levels' ? niceMax((turningPoint(5) * unit) / 0.95) : niceMax(turningPoint(5) * unit * 1.25);
    const X = (d: number) => GRAPH.x + (GRAPH.width * (1 + d / span)) / 2;
    const bottom = GRAPH.y + GRAPH.height;
    const show = (d: number) => `${d > 0 ? '+' : ''}${signed(d, 0)}`;
    if (v.graph === 'levels') {
      const top = niceMax(6 * stepEnergy(m));
      const { Y } = axes(kit, GRAPH, span, top, 'beda jarak (pm)', 'energi (eV)', false);
      kit.path(trace((d) => ((d / unit) ** 2 / 2) * stepEnergy(m), -span, span, X, Y, top), COLORS.wall, 1.6);
      for (let k = 0; k <= 5; k += 1) {
        const e = level(k) * stepEnergy(m);
        const half = turningPoint(k) * unit;
        kit.line(X(-half), Y(e), X(half), Y(e), k === n ? COLORS.quantum : COLORS.wall, k === n ? 3 : 1);
      }
      const now = X(stretch);
      kit.circle(now, Y(energy), 3.8, COLORS.mark, '#0f172a');
      kit.text(330, 240, `biru: tingkat n = ${n}`, 'k-muted', 'middle', COLORS.quantum);
      kit.text(330, 253, 'abu-abu: energi pegas', 'k-muted', 'middle');
    } else {
      const f = (d: number) => (100 * chance(n, d / unit)) / unit;
      let peak = 0;
      for (let i = 0; i <= 200; i += 1) peak = Math.max(peak, f((i / 200) * span));
      const top = niceMax(peak * 1.15);
      const { Y } = axes(kit, GRAPH, span, top, 'beda jarak (pm)', 'peluang (% per pm)', false);
      for (const side of [-1, 1]) kit.line(X(side * reach), GRAPH.y, X(side * reach), bottom, COLORS.classical, 1, '3 3');
      kit.path(trace((d) => (100 * classicalChance(turningPoint(n), d / unit)) / unit, -reach * 0.999, reach * 0.999, X, Y, top, 160), COLORS.classical, 1.4);
      kit.path(trace(f, -span, span, X, Y, top, 160), COLORS.quantum, 2.2);
      kit.text(330, 240, 'biru: kuantum', 'k-muted', 'middle', COLORS.quantum);
      kit.text(330, 253, 'jingga: pegas biasa', 'k-muted', 'middle', COLORS.classical);
    }
    for (const d of [-span, 0, span]) kit.text(X(d), bottom + 14, show(d), 'k-muted', 'middle');

    kit.text(12, 18, `${m.name}, tingkat n = ${n}`, 'k-strong');
    kit.text(388, 18, `E = ${formatNumber(energy, 3)} eV`, 'k-strong', 'end', COLORS.quantum);
    kit.text(12, 34, `cahaya ${formatFixed(v.light, 2)} µm, yang cocok ${formatFixed(matchWavelength(m), 2)} µm`, 'k-text');
    const status = !past
      ? !matches ? 'Panjang gelombang ini tidak cocok dengan jarak tingkat' : m.active ? 'Panjang gelombang cocok: foton ini akan diserap' : `Energinya cocok, tetapi kedua ujung ${m.name} sama`
      : taken ? `Foton diserap: naik dari n = ${v.n} ke n = ${n}`
      : matches ? `${m.name} simetris: foton lewat, tingkatnya tetap` : 'Tidak cocok: foton lewat, tingkatnya tetap';
    kit.text(200, 272, status, 'k-strong', 'middle', taken ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Ayunan atom sesuai skala jarak, tetapi sangat diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `E = (n + ½)hf = (${n} + ½) × ${formatNumber(stepEnergy(m), 3)} eV = <b>${formatNumber(energy, 3)} eV</b>`,
      items: [
        { label: 'Frekuensi getaran f', value: formatNumber(frequency(m) / 1e12, 1), unit: 'THz' },
        { label: 'Jarak antartingkat hf', value: formatNumber(stepEnergy(m), 3), unit: 'eV' },
        { label: 'Energi titik nol ½hf', value: formatNumber(stepEnergy(m) / 2, 3), unit: 'eV' },
        { label: 'Kekakuan ikatan k', value: formatNumber(stiffness(m), 0), unit: 'N/m' },
        { label: 'Titik balik', value: `± ${formatNumber(reach, 1)}`, unit: 'pm' },
      ],
      note: 'Ayunan yang digambar adalah gambaran klasik dengan energi yang sama. Pada satu tingkat yang pasti, yang bisa diramalkan hanya peluang jaraknya. Ikatan dianggap pegas sempurna; pada ikatan asli jarak antartingkat sedikit lebih kecil.',
      done: played !== null && played >= END,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= END) played = 0;
      played = Math.min(END, played + dt);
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
