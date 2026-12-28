// Lanjut level: states of a block, a sheet, a wire and a dot; then the light of many dots that are not quite equal.
import { CONFINED, crowd, dotLevels, peakFromSize, sampleSizes, SINGLE_WIDTH, stateDensity, stepEnergy, swapNmEv, type Crowd, type Shape } from '../../../core/physics/quantum-dots';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, curve, fraction, frame, GRAPH, mixed, scattered, stage, waveColor, waveName } from './view';

interface Values {
  show: 'spread' | Shape;
  size: number;
  spread: number;
}

const END = 10; // s
const SHAPES: Record<Shape, { title: string; free: string; status: string }> = {
  bulk: { title: 'Bongkah besar (3D)', free: 'bebas ke tiga arah', status: 'Keadaan rapat dan sambung-menyambung' },
  well: { title: 'Lembaran, sumur kuantum (2D)', free: 'bebas ke dua arah', status: 'Keadaan bertambah seperti anak tangga' },
  wire: { title: 'Kawat kuantum (1D)', free: 'bebas ke satu arah', status: 'Keadaan menumpuk di awal tiap anak tangga' },
  dot: { title: 'Titik kuantum (0D)', free: 'terkurung ke semua arah', status: 'Hanya tingkat terpisah, mirip atom' },
};
const MOST = 2; // eV on the graph
const LONG = 124; // px of a free side
const THIN = 7; // px per nm of a confined side
const DOTS = 30;
const PHOTONS = 260;
const [FROM, TO, BIN] = [460, 684, 8]; // nm

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 148, scale: 1, yaw: 0.45, pitch: 0.4 };
  const { kit, view, svg } = stage(host, 'Bentuk kurungan elektron, atau kumpulan titik kuantum yang ukurannya sedikit berbeda', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.45, pitch: [0.15, 0.6] });
  let v: Values = { show: 'spread', size: 4, spread: 5 };
  let played: number | null = null;
  let group: Crowd = crowd(4, 0.05);
  let sizes: number[] = [];
  let photons: number[] = [];
  const order = mixed(DOTS);
  const photonOrder = mixed(PHOTONS);

  function prepare(): void {
    group = crowd(v.size, v.spread / 100);
    sizes = sampleSizes(v.size, v.spread / 100, DOTS);
    // wavelengths at equal shares of the spectrum, handed out in a fixed mixed order
    const sum: number[] = [];
    group.light.reduce((total, value, i) => (sum[i] = total + value), 0);
    const all = sum[sum.length - 1];
    photons = photonOrder.map((k) => group.from + sum.findIndex((value) => value >= ((k + 0.5) / PHOTONS) * all));
  }
  prepare();

  const drawShape = (shape: Shape, time: number): Readout => {
    const first = stepEnergy(v.size);
    const thin = THIN * v.size;
    const confined = CONFINED[shape];
    // confined first along y, then z, then x
    const side: Vec3 = [confined > 2 ? thin : LONG, confined > 0 ? thin : LONG * 0.8, confined > 1 ? thin : LONG];
    kit.clear();
    const half = side.map((length) => length / 2);
    const corner = (a: number, b: number, c: number): Vec3 => [a * half[0], b * half[1], c * half[2]];
    view.box([0, 0, 0], side, '#475569', { opacity: 0.35, bias: -400 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      view.line([corner(-1, a, b), corner(1, a, b)], '#94a3b8', 1.2, { bias: -300 });
      view.line([corner(a, -1, b), corner(a, 1, b)], '#94a3b8', 1.2, { bias: -300 });
      view.line([corner(a, b, -1), corner(a, b, 1)], '#94a3b8', 1.2, { bias: -300 });
    }
    const free = [confined < 3, confined < 1, confined < 2];
    for (let k = 0; k < 7; k += 1) {
      const start = scattered(k + 11);
      const speed = scattered(k + 70);
      const at = [0, 1, 2].map((axis) => {
        if (!free[axis]) return half[axis] * 0.45 * Math.sin(time * (7 + axis) + k * 2.1);
        const u = fraction(start[axis] + (speed[axis] - 0.5) * 0.5 * time);
        return (half[axis] - 5) * (1 - 4 * Math.abs(u - 0.5));
      });
      if (shape !== 'dot' || k < 2) view.ball([at[0], at[1], at[2]], 5, COLORS.electron, { bias: 100 });
    }
    if (confined > 0) {
      const edge = view.at([half[0], 0, half[2]]);
      kit.text(Math.min(238, edge.x + 6), Math.min(236, edge.y + (confined > 2 ? 20 : 30)), `${formatNumber(v.size, 1)} nm`, 'k-text', confined > 2 ? 'start' : 'end');
    }
    view.paint(kit.layer);

    const dots = shape === 'dot';
    const { X, Y } = frame(kit, [0, MOST], [0, dots ? 12 : 1], [0, 1, 2], dots ? [6, 12] : [0.5, 1], 'energi (eV)', dots ? 'jumlah keadaan' : 'keadaan per eV per nm³');
    const sweep = played === null ? MOST : (MOST * Math.min(played, END * 0.8)) / (END * 0.8);
    if (dots) for (const { energy, states } of dotLevels(v.size, MOST)) kit.line(X(energy), Y(0), X(energy), Y(states), energy <= sweep ? COLORS.electron : '#64748b', 3);
    else {
      const points = (kind: Shape, until: number): [number, number][] => Array.from({ length: 161 }, (_, i): [number, number] => [X((until * i) / 160), Y(stateDensity(kind, (until * i) / 160, v.size))]);
      if (shape !== 'bulk') curve(kit, points('bulk', MOST), '#64748b', 1.4);
      if (sweep > 0) curve(kit, points(shape, sweep), COLORS.electron, 2.2);
    }
    kit.text(328, 240, dots ? 'di antara garis: kosong' : shape === 'bulk' ? 'mulai dari 0 eV' : 'abu-abu: bongkah besar', 'k-muted', 'middle');
    kit.text(12, 18, SHAPES[shape].title, 'k-strong');
    kit.text(388, 18, confined ? `mulai ${formatFixed(confined * first, 2)} eV` : 'mulai 0 eV', 'k-strong', 'end', COLORS.electron);
    kit.text(12, 34, `elektron ${SHAPES[shape].free}`, 'k-text');
    kit.text(200, 272, SHAPES[shape].status, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Arah bebas aslinya jauh lebih panjang. Gerak elektron ilustrasi.', 'k-muted', 'middle');
    return {
      formulaHtml: confined ? `E<sub>awal</sub> = ${confined} × h²/(8 m* L²) = ${confined} × ${formatFixed(first, 3)} = <b>${formatFixed(confined * first, 2)} eV</b>` : 'g(E) = (1/2π²)(2m*/ħ²)<sup>3/2</sup> √E',
      items: [
        { label: 'Arah yang terkurung', value: confined },
        { label: 'Energi terendah di atas pita', value: formatFixed(confined * first, 2), unit: 'eV' },
        { label: 'Tebal kurungan', value: confined ? formatNumber(v.size, 1) : 'tidak ada', unit: confined ? 'nm' : undefined },
      ],
      note: 'Elektron CdSe, m* = 0,13 massa elektron, dinding tak tertembus, kurungan berbentuk kotak. Sebaran ukuran tidak dipakai di pilihan ini.',
      done: played !== null && played >= END,
    };
  };

  const drawSpread = (time: number): Readout => {
    const peak = peakFromSize(v.size);
    kit.clear();
    view.box([0, -66, 0], [186, 5, 92], '#334155', { bias: -300 });
    sizes.forEach((_, i) => {
      const size = sizes[order[i]];
      const [a, b, c] = scattered(i + 200);
      const place: Vec3 = [-75 + (i % 6) * 30 + (a - 0.5) * 8, -44 + Math.floor(i / 6) * 27 + (b - 0.5) * 6, (c - 0.5) * 60];
      const color = waveColor(peakFromSize(size));
      view.ball(place, 2 * size, color);
      const u = fraction(time * 0.45 + a + c);
      if (u < 0.4) view.ball([place[0] + 26 * (b - 0.5) * 5 * u, place[1] + 70 * u, place[2] + 10], 2.6, color, { bias: 200, opacity: 1 - 2 * u });
    });
    view.paint(kit.layer);

    const { X, Y } = frame(kit, [FROM, TO], [0, 1.05], [500, 600], [0.5, 1], 'panjang gelombang (nm)', 'terang (puncak = 1)');
    const counted = played === null ? PHOTONS : Math.round((PHOTONS * Math.min(played, END * 0.9)) / (END * 0.9));
    const bins = Array.from({ length: (TO - FROM) / BIN }, () => 0);
    for (const nm of photons.slice(0, counted)) {
      const k = Math.floor((nm - FROM) / BIN);
      if (k >= 0 && k < bins.length) bins[k] += 1;
    }
    // bars are scaled so that the finished pile follows the curve
    const scale = group.light.reduce((sum, value) => sum + value, 0) / BIN / PHOTONS;
    bins.forEach((count, k) => {
      const height = Math.min(1.05, count * scale);
      if (count) kit.rect(X(FROM + k * BIN) + 0.3, Y(height), GRAPH.width / bins.length - 0.6, Y(0) - Y(height), waveColor(FROM + (k + 0.5) * BIN), 'none', 0);
    });
    curve(kit, group.light.map((value, i): [number, number] => [X(group.from + i), Y(value)]).filter(([x]) => x >= GRAPH.x && x <= GRAPH.x + GRAPH.width), '#ffffff', 1.6);
    kit.line(X(group.peak) - (group.width / 2 / (TO - FROM)) * GRAPH.width, Y(0.5), X(group.peak) + (group.width / 2 / (TO - FROM)) * GRAPH.width, Y(0.5), '#0f172a', 2);
    kit.text(328, 240, `foton tercatat: ${counted}`, 'k-muted', 'middle');

    const [low, high] = [v.size * (1 - v.spread / 100), v.size * (1 + v.spread / 100)];
    const rounded = Math.round(group.width);
    kit.text(12, 18, `Rata-rata ${formatNumber(v.size, 1)} nm, sebaran ${formatNumber(v.spread, 0)}%`, 'k-strong');
    kit.text(388, 18, `lebar ${rounded} nm`, 'k-strong', 'end', waveColor(group.peak));
    kit.text(12, 34, v.spread ? `kebanyakan ${formatNumber(low, 1)} sampai ${formatNumber(high, 1)} nm` : 'semua titik sama besar', 'k-text');
    const status = rounded <= 25 ? `Garis sempit: warna ${waveName(group.peak)} yang murni` : rounded <= 35 ? `Garis melebar: warna ${waveName(group.peak)} mulai tercampur` : `Garis lebar: warna ${waveName(group.peak)} tercampur`;
    kit.text(200, 272, status, 'k-strong', 'middle', rounded <= 25 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Warna tiap bola dihitung dari ukurannya sendiri.', 'k-muted', 'middle');
    const slope = Math.abs(swapNmEv(peakFromSize(v.size + 0.05)) - swapNmEv(peakFromSize(v.size - 0.05))) / 0.1; // eV per nm
    const shift = slope * v.size * (v.spread / 100) * 1000;
    return {
      formulaHtml: `ΔE ≈ |dE/dD| · ΔD = ${formatFixed(slope * 1000, 0)} meV/nm × ${formatFixed((v.size * v.spread) / 100, 2)} nm = <b>${formatFixed(shift, 0)} meV</b>`,
      items: [
        { label: 'Puncak warna kumpulan', value: group.peak, unit: 'nm' },
        { label: 'Lebar garis (setengah tinggi)', value: rounded, unit: 'nm' },
        { label: 'Lebar garis satu titik', value: formatFixed((peak * peak * SINGLE_WIDTH) / swapNmEv(1), 0), unit: 'nm' },
      ],
      note: 'Sebaran adalah simpangan baku dibagi rata-rata. Lebar satu titik 60 meV adalah nilai contoh.',
      done: played !== null && played >= END,
    };
  };

  const draw = (): Readout => {
    const time = played ?? 3;
    return v.show === 'spread' ? drawSpread(time) : drawShape(v.show, time);
  };

  return {
    update(values) {
      v = values;
      prepare();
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
