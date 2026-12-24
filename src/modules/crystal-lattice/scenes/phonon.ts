// Lanjut level: waves on a chain of two kinds of atoms with both branches of the dispersion curve, or the heat capacity of a solid.
import {
  CHAIN, chainOmega, chainSound, cubicHeat, debyeEnergy, debyeHeat, DULONG_PETIT, einsteinHeat, groupSpeed, SOLIDS, swing, type Branch,
} from '../../../core/physics/crystal-lattice';
import { formatNumber } from '../../../core/format';
import { axes } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  topic: string;
  part: number; // k as a percentage of the zone edge
  branch: string;
  ratio: number;
  solid: string;
  temperature: number;
}

const GRAPH = { x: 280, y: 66, width: 104, height: 130 };
const ATOMS = 17;
const GAP = 13; // px between neighbours
const SWING = 15; // px
const TOP = 8; // THz, top of the graph
const HOTTEST = 600; // K
const SIDE = 4; // atoms per side of the warm block
const STEP = 38; // px between them
const FULL = 6; // px, swing at 600 K if every wave took part
const THZ = 2 * Math.PI * 1e12;

const curve = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 142, scale: 1, yaw: 0.3, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Getaran atom di dalam kristal, dengan grafik frekuensi terhadap bilangan gelombang atau kapasitas kalor terhadap suhu', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.4, pitch: [0.1, 0.8] });
  let v: Values = { topic: 'wave', part: 30, branch: 'acoustic', ratio: 1.5, solid: 'copper', temperature: 100 };
  let time = 0;
  let heat: { debye: [number, number][]; einstein: [number, number][]; cubic: [number, number][] } = { debye: [], einstein: [], cubic: [] };

  const prepare = () => {
    const { debye } = SOLIDS[v.solid];
    const at = (n: number, f: (t: number, d: number) => number): [number, number][] => Array.from({ length: n }, (_, i) => {
      const t = 1 + ((HOTTEST - 1) * i) / (n - 1);
      return [t, f(t, debye)];
    });
    heat = { debye: at(61, debyeHeat), einstein: at(61, einsteinHeat), cubic: at(301, cubicHeat).filter(([, c]) => c <= 1) };
  };
  prepare();

  const drawWave = (): Readout => {
    const branch = v.branch as Branch;
    const part = v.part / 100;
    const omega = chainOmega(part, v.ratio, branch);
    const highest = chainOmega(0, v.ratio, 'optical');
    const angle = (omega / highest) * 2 * Math.PI * time; // the fastest wave takes 1 s on screen
    const [light, heavy] = swing(part, v.ratio, branch);
    const radii = [5, Math.min(9, 5 * Math.cbrt(v.ratio) ** 1.4)];
    for (const z of [-34, 0, 34]) {
      const points: Vec3[] = [];
      for (let i = 0; i < ATOMS; i += 1) {
        const odd = i % 2;
        const y = SWING * (odd ? heavy : light) * Math.cos((part * Math.PI * i) / 2 - angle);
        points.push([(i - (ATOMS - 1) / 2) * GAP, y, z]);
        view.ball(points[i], radii[odd], odd ? COLORS.chlorine : COLORS.sodium);
      }
      view.line(points, COLORS.cell, 1.2, { opacity: 0.6, bias: -8 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 100, TOP, 'k (% tepi zona)', 'f (THz)');
    const edge = [chainOmega(1, v.ratio, 'acoustic') / THZ, chainOmega(1, v.ratio, 'optical') / THZ];
    const gap = edge[1] - edge[0];
    if (gap > 0.01) kit.rect(GRAPH.x, Y(edge[1]), GRAPH.width, Y(edge[0]) - Y(edge[1]), 'rgba(253,224,71,0.18)', 'none', 0);
    for (const name of ['acoustic', 'optical'] as const) {
      const points = Array.from({ length: 41 }, (_, i): [number, number] => [X(i * 2.5), Y(chainOmega(i / 40, v.ratio, name) / THZ)]);
      kit.path(curve(points), COLORS[name], name === branch ? 2.5 : 1.3);
    }
    kit.circle(X(v.part), Y(omega / THZ), 4.5, COLORS.accent, '#0f172a');
    if (gap > 0.6) kit.text(GRAPH.x + 6, (Y(edge[0]) + Y(edge[1])) / 2 + 3.5, 'celah', 'k-muted');

    const optical = branch === 'optical';
    const speed = groupSpeed(part, v.ratio, branch);
    kit.text(12, 18, optical ? 'Cabang optik' : 'Cabang akustik', 'k-strong', 'start', COLORS[branch]);
    kit.text(12, 34, `λ = ${formatNumber(2 / part, 1)} sel, f = ${formatNumber(omega / THZ, 2)} THz`);
    kit.text(388, 18, 'Dispersi', 'k-strong', 'end');
    kit.text(124, 240, `jingga: massa m, hijau: massa ${formatNumber(v.ratio, 1)}m`, 'k-muted', 'middle');
    let status = optical ? 'Atom yang bertetangga cenderung berlawanan arah' : 'Atom yang bertetangga cenderung searah';
    if (v.part === 100) status = gap > 0.01 ? `Tepi zona: hanya atom ${optical ? 'ringan' : 'berat'} yang berayun` : 'Massa sama: kedua cabang bertemu, tidak ada celah';
    else if (v.part > 60) status = optical ? 'Mendekati tepi zona: atom ringan berayun lebih besar' : 'Mendekati tepi zona: kurvanya mulai mendatar';
    if (v.ratio === 1 && optical && v.part > 60 && v.part < 100) status = 'Mendekati tepi zona: kedua cabang makin rapat';
    kit.text(200, 272, status, 'k-strong', 'middle');
    kit.text(200, 288, 'Ayunannya digambar naik-turun, dibesarkan, dan diperlambat', 'k-muted', 'middle');
    return {
      formulaHtml: 'ω² = K(1/m₁ + 1/m₂) ± K√[(1/m₁ + 1/m₂)² − 4 sin²(ka/2)/(m₁m₂)]',
      items: [
        { label: 'Frekuensi', value: formatNumber(omega / THZ, 2), unit: 'THz' },
        { label: 'Panjang gelombang', value: formatNumber(((2 * CHAIN.cell) / part) * 1e9, 2), unit: 'nm' },
        { label: 'Cepat rambat paket', value: formatNumber(Math.abs(speed), 0), unit: 'm/s' },
        { label: 'Cepat bunyi', value: formatNumber(chainSound(v.ratio), 0), unit: 'm/s' },
        { label: 'Lebar celah', value: formatNumber(gap, 2), unit: 'THz' },
      ],
      note: `Rantai contoh: K = ${CHAIN.spring} N/m, m = 23 u, panjang sel 0,564 nm. Angkanya dipilih agar mirip garam, bukan hasil ukur.`,
    };
  };

  const drawHeat = (): Readout => {
    const { name, debye } = SOLIDS[v.solid];
    const share = debyeHeat(v.temperature, debye);
    const amplitude = FULL * Math.sqrt((debyeEnergy(v.temperature, debye) * v.temperature) / HOTTEST);
    const middle = (SIDE - 1) / 2;
    const wobble = (seed: number) => {
      // three steady tones per direction: looks irregular, yet is the same on every run
      const tone = (n: number) => Math.sin(time * (5 + ((seed * 7 + n * 13) % 9) * 0.7) + seed * 2.399 * (n + 1));
      return (amplitude * (tone(0) + tone(1) + tone(2))) / 2;
    };
    const place = (i: number, j: number, k: number): Vec3 => {
      const seed = 3 * (i + SIDE * (j + SIDE * k)) + 1;
      return [(i - middle) * STEP + wobble(seed), (j - middle) * STEP + wobble(seed + 1), (k - middle) * STEP + wobble(seed + 2)];
    };
    const spots = new Map<number, Vec3>();
    for (let i = 0; i < SIDE; i += 1) for (let j = 0; j < SIDE; j += 1) for (let k = 0; k < SIDE; k += 1) spots.set(i * 100 + j * 10 + k, place(i, j, k));
    spots.forEach((p, key) => {
      view.ball(p, 7, COLORS.corner);
      for (const next of [100, 10, 1]) {
        const q = spots.get(key + next);
        if (q) view.line([p, q], COLORS.cell, 1, { opacity: 0.4 });
      }
    });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, HOTTEST, 30, 'T (K)', 'C (J/mol K)');
    const plot = (points: [number, number][]) => curve(points.map(([t, c]) => [X(t), Y(c * DULONG_PETIT)]));
    kit.line(GRAPH.x, Y(DULONG_PETIT), GRAPH.x + GRAPH.width, Y(DULONG_PETIT), COLORS.muted, 1.2, '4 3');
    kit.text(GRAPH.x + GRAPH.width, Y(DULONG_PETIT) - 5, '3R', 'k-muted', 'end');
    kit.path(plot(heat.cubic), COLORS.sodium, 1.3);
    kit.path(plot(heat.einstein), COLORS.optical, 1.3);
    kit.path(plot(heat.debye), COLORS.acoustic, 2.5);
    kit.circle(X(v.temperature), Y(share * DULONG_PETIT), 4.5, COLORS.accent, '#0f172a');
    kit.text(388, 240, 'biru: Debye, merah muda: Einstein', 'k-muted', 'end');
    kit.text(388, 253, 'jingga: hukum T³', 'k-muted', 'end');

    const percent = share < 0.0005 ? 'di bawah 0,1' : formatNumber(100 * share, share < 0.1 || share > 0.99 ? 1 : 0);
    kit.text(12, 18, `${name} pada ${v.temperature} K`, 'k-strong');
    kit.text(12, 34, `Suhu Debye ${formatNumber(debye, 0)} K`);
    kit.text(388, 18, 'Kapasitas kalor', 'k-strong', 'end');
    let status = `Baru ${percent}% dari 3R: banyak getaran masih beku`;
    if (share >= 0.95) status = `Sudah ${percent}% dari 3R: hampir semua getaran ikut`;
    else if (share >= 0.5) status = `Mencapai ${percent}% dari 3R: sebagian getaran belum penuh`;
    kit.text(200, 272, status, 'k-strong', 'middle');
    kit.text(200, 288, 'Goyangan atom dibesarkan; getaran titik nol tidak digambar', 'k-muted', 'middle');
    return {
      formulaHtml: 'C = 9R (T/T<sub>D</sub>)³ ∫<sub>0</sub><sup>T<sub>D</sub>/T</sup> x⁴eˣ/(eˣ − 1)² dx',
      items: [
        { label: 'C menurut Debye', value: formatNumber(share * DULONG_PETIT, 2), unit: 'J/mol K' },
        { label: 'C menurut Einstein', value: formatNumber(einsteinHeat(v.temperature, debye) * DULONG_PETIT, 2), unit: 'J/mol K' },
        { label: 'Batas 3R', value: formatNumber(DULONG_PETIT, 2), unit: 'J/mol K' },
        { label: 'T / T_D', value: formatNumber(v.temperature / debye, 3) },
      ],
      note: 'Yang dihitung hanya getaran atom. Sumbangan elektron, yang terasa pada logam mendekati 0 K, tidak ikut.',
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return v.topic === 'heat' ? drawHeat() : drawWave();
  };

  return {
    update(values) {
      v = values;
      time = 0;
      prepare();
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
