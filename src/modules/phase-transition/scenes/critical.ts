// Lanjut level: close to the critical point. Cluster sizes, the order parameter against mean field, and the heat-capacity peak,
// each for a chosen lattice size next to the infinite lattice.
import {
  clusterCounts, clusters, correlationLength, CRITICAL, energy, equilibrium, heatFinite, heatInfinite, meanField, measured, simulate, SIZES, spontaneous, TABLE, type Size,
} from '../../../core/physics/phase-transition';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, curve, drawBoard, GRAPH, signed, stage } from './view';

interface Values {
  topic: 'clusters' | 'order' | 'heat';
  temperature: number; // T / T_c
  size: `${Size}`;
}

const SWEEPS = 120;
const PLAY = 10; // s
const CLASSES = 13; // 1, 2-3, 4-7, ... 4096
const LOW = -2; // powers of ten on the cluster axis
const HIGH = 3;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 152, scale: 1, yaw: 0.4, pitch: 0.75 };
  const { kit, svg } = stage(host, 'Kisi Ising di dekat titik kritis dengan grafik ukuran gumpalan, keteraturan, atau kapasitas kalor', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.5, 1.1] });
  let v: Values = { topic: 'clusters', temperature: 1, size: '64' };
  let n: Size = 64;
  const make = () => {
    const T = v.temperature * CRITICAL;
    const first = equilibrium(n, T);
    return { run: simulate(first, n, SWEEPS, () => T), histogram: v.topic === 'clusters' ? clusterCounts(first, n, T, CLASSES) : [] };
  };
  let { run, histogram } = make();
  let counted = true;
  let played: number | null = null;

  const X = (t: number) => GRAPH.x + ((t - TABLE.from) / (TABLE.to - TABLE.from)) * GRAPH.width;
  const frame = (name: string, unit: string) => {
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, name, 'k-muted');
    kit.text(GRAPH.x + GRAPH.width / 2, 224, unit, 'k-muted', 'middle');
  };
  const temperatures = () => {
    for (const t of [0.8, 1, 1.2]) kit.text(X(t), 210, formatNumber(t, 1), 'k-muted', 'middle');
    kit.line(X(1), GRAPH.y, X(1), GRAPH.y + GRAPH.height, 'var(--c-stage-muted)', 1, '3 3');
  };

  const draw = (): Readout => {
    const k = Math.min(SWEEPS, Math.floor((SWEEPS * (played ?? PLAY)) / PLAY));
    const spins = run.spins.subarray(k * n * n, (k + 1) * n * n);
    const t = v.temperature;
    const T = t * CRITICAL;
    const length = correlationLength(T);
    const long = length > n / 3;
    const lengthText = Number.isFinite(length) ? formatNumber(length, 1) : 'tak berhingga';
    const done = played !== null && played >= PLAY;
    const title = `T = ${formatFixed(t, 2)} T_c, kisi ${n} × ${n}`;
    const bottom = GRAPH.y + GRAPH.height;
    kit.clear();

    if (v.topic === 'clusters') {
      const groups = clusters(spins, n, T, k + 1);
      const biggest = groups.sizes[groups.largest];
      drawBoard(kit, camera, spins, n, { marked: (i) => groups.label[i] === groups.largest });
      frame('banyak gumpalan', 'ukuran gumpalan (spin)');
      const Y = (count: number) => bottom - (GRAPH.height * (Math.log10(count) - LOW)) / (HIGH - LOW);
      const wide = GRAPH.width / CLASSES;
      histogram.forEach((count, i) => {
        if (count > 10 ** LOW) kit.rect(GRAPH.x + i * wide + 1, Y(count), wide - 2, bottom - Y(count), COLORS.up, 'none', 1);
      });
      for (const power of [3, 2, 1, 0]) kit.text(GRAPH.x - 5, Y(10 ** power) + 3.5, formatNumber(10 ** power, 1), 'k-muted', 'end');
      for (const i of [0, 4, 8, 12]) kit.text(GRAPH.x + (i + 0.5) * wide, 210, String(2 ** i), 'k-muted', 'middle');
      kit.text(326, 240, 'rata-rata 20 potret', 'k-muted', 'middle');
      kit.text(326, 253, 'kuning: gumpalan terbesar', 'k-muted', 'middle', COLORS.biggest);
      kit.text(12, 18, title, 'k-strong');
      kit.text(388, 18, `ξ = ${lengthText}`, 'k-strong', 'end', COLORS.exact);
      kit.text(12, 34, `${formatNumber(groups.sizes.length, 0)} gumpalan, terbesar ${formatNumber(biggest, 0)} spin`, 'k-text');
      const status = t === 1 ? 'Tepat di titik kritis: gumpalan dari segala ukuran'
        : long ? 'Panjang korelasi menyaingi lebar kisi'
        : t < 1 ? 'Satu gumpalan menguasai kisi, sisanya kecil-kecil'
        : 'Tidak ada arah yang menang, gumpalannya terbatas';
      kit.text(200, 272, status, 'k-strong', 'middle', t === 1 || long ? COLORS.warn : COLORS.good);
      kit.text(200, 288, 'Menonjol: atas. Rata: bawah. Kedua sumbu grafik memakai skala pangkat.', 'k-muted', 'middle');
      return {
        formulaHtml: `ξ = <b>${lengthText}</b> jarak kisi (kisi tak berhingga), lebar kisi ini L = ${n}`,
        items: [
          { label: 'Gumpalan berisi 1 spin', value: formatNumber(histogram[0], 1), unit: 'tiap potret' },
          { label: 'Bagian gumpalan terbesar', value: formatNumber((100 * biggest) / (n * n), 0), unit: '%' },
          { label: 'Magnetisasi m saat ini', value: signed(run.m[k]) },
        ],
        note: 'Dua tetangga searah dianggap tersambung dengan peluang 1 − e^(−2J/kT). Tanpa peluang ini, spin yang searah karena kebetulan ikut terhitung dan gumpalannya tampak terlalu besar.',
        done,
      };
    }

    if (v.topic === 'order') {
      drawBoard(kit, camera, spins, n);
      frame('|m|', 'T / T_c');
      temperatures();
      const Y = (m: number) => bottom - GRAPH.height * m;
      for (const mark of [0.5, 1]) kit.text(GRAPH.x - 5, Y(mark) + 3.5, formatNumber(mark, 1), 'k-muted', 'end');
      // close to T_c the curve is nearly vertical, so the points crowd there
      const below = Array.from({ length: 50 }, (_, i) => 1 - 0.2 * (1 - i / 50) ** 4);
      kit.path(curve([...below.map((x): [number, number] => [X(x), Y(spontaneous(x * CRITICAL))]), [X(1), Y(0)], [X(1.2), Y(0)]]), COLORS.exact, 2);
      kit.path(curve([...below.map((x): [number, number] => [X(x), Y(meanField(x))]), [X(1), Y(0)]]), COLORS.mean, 1.8);
      for (let i = 0; i <= 20; i += 1) kit.circle(X(TABLE.from + i * TABLE.step), Y(measured(n, TABLE.from + i * TABLE.step)), 1.8, COLORS.up);
      kit.circle(X(t), Y(measured(n, t)), 4, COLORS.now, '#0f172a');
      kit.text(326, 240, 'hijau: eksak, ungu: rata-rata', 'k-muted', 'middle');
      kit.text(326, 253, `jingga: kisi ${n} × ${n}`, 'k-muted', 'middle', COLORS.up);
      kit.text(12, 18, title, 'k-strong');
      kit.text(388, 18, `|m| = ${formatNumber(measured(n, t), 2)}`, 'k-strong', 'end', COLORS.up);
      kit.text(12, 34, `saat ini m = ${signed(run.m[k])}`, 'k-text');
      const [exact, mean, own] = [spontaneous(T), meanField(t), measured(n, t)];
      const status = t >= 1 ? (own > 0.15 ? 'Kisi terbatas: |m| belum nol di atas suhu kritis' : 'Keteraturan hampir hilang')
        : own - exact > 0.02 ? 'Kisi kecil lebih teratur daripada yang tak berhingga'
        : 'Medan rata-rata meramalkan keteraturan yang terlalu kecil';
      kit.text(200, 272, t === 1 ? 'Tepat di titik kritis: ukuran kisi menentukan |m|' : status, 'k-strong', 'middle', t >= 1 && own > 0.15 ? COLORS.warn : COLORS.good);
      kit.text(200, 288, 'Jingga menonjol: atas. Biru: bawah.', 'k-muted', 'middle');
      return {
        formulaHtml: t < 1 ? `1 − T/T<sub>c</sub> = ${formatNumber(1 - t, 2)}: eksak |m| = <b>${formatNumber(exact, 3)}</b>, medan rata-rata <b>${formatNumber(mean, 3)}</b>` : 'T ≥ T<sub>c</sub>: |m| = <b>0</b> pada kisi tak berhingga',
        items: [
          { label: `|m| kisi ${n} × ${n}`, value: formatNumber(own, 3) },
          { label: '|m| eksak, tak berhingga', value: formatNumber(exact, 3) },
          { label: '|m| medan rata-rata', value: formatNumber(mean, 3) },
        ],
        note: 'Titik jingga diukur lebih dulu dengan simulasi panjang (cara gumpalan Wolff) lalu disimpan, jadi tidak ikut bergoyang dengan gambar. Angka eksak memakai rumus Onsager dan Yang.',
        done,
      };
    }

    drawBoard(kit, camera, spins, n, { walls: true });
    frame('kapasitas kalor C (k)', 'T / T_c');
    temperatures();
    const top = 3;
    const Y = (c: number) => bottom - (GRAPH.height * Math.min(top, c)) / top;
    for (const mark of [1, 2, 3]) kit.text(GRAPH.x - 5, Y(mark) + 3.5, String(mark), 'k-muted', 'end');
    const grid = Array.from({ length: 81 }, (_, i) => TABLE.from + i * 0.005);
    for (const half of [Array.from({ length: 50 }, (_, i) => 1 - 0.2 * (1 - i / 50) ** 4), Array.from({ length: 50 }, (_, i) => 1 + 0.2 * (1 - i / 50) ** 4)]) kit.path(curve(half.map((x) => [X(x), Y(heatInfinite(x * CRITICAL))])), COLORS.exact, 1.8);
    const finite = grid.map((x) => heatFinite(n, x * CRITICAL));
    kit.path(curve(grid.map((x, i) => [X(x), Y(finite[i])])), COLORS.up, 2);
    const own = heatFinite(n, T);
    const peak = grid[finite.indexOf(Math.max(...finite))];
    kit.circle(X(t), Y(own), 4, COLORS.now, '#0f172a');
    kit.text(326, 240, 'hijau: tak berhingga', 'k-muted', 'middle', COLORS.exact);
    kit.text(326, 253, `jingga: kisi ${n} × ${n}`, 'k-muted', 'middle', COLORS.up);
    kit.text(12, 18, title, 'k-strong');
    kit.text(388, 18, `C = ${formatNumber(own, 2)} k`, 'k-strong', 'end', COLORS.up);
    kit.text(12, 34, `energi saat ini ${signed(energy(spins, n), 3)} J tiap spin`, 'k-text');
    const status = Math.abs(t - peak) <= 0.01 ? 'Dekat puncak: energinya paling mudah berubah' : t < peak ? 'Di bawah puncak: C naik bila dipanaskan' : 'Di atas puncak: C turun bila dipanaskan';
    kit.text(200, 272, status, 'k-strong', 'middle', Math.abs(t - peak) <= 0.01 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Garis kuning: batas tetangga yang berlawanan, tempat energi tersimpan.', 'k-muted', 'middle');
    const ideal = t === 1 ? 'tak berhingga' : `${formatNumber(heatInfinite(T), 2)} k`;
    return {
      formulaHtml: `C tiap spin = (⟨E²⟩ − ⟨E⟩²) / (N kT²) = <b>${formatNumber(own, 2)} k</b>`,
      items: [
        { label: `C kisi ${n} × ${n}`, value: formatNumber(own, 3), unit: 'k' },
        { label: 'C kisi tak berhingga', value: ideal },
        { label: 'Letak puncak kisi ini', value: formatNumber(peak, 3), unit: 'T_c' },
      ],
      note: 'Kedua garis dihitung dari rumus eksak: Onsager untuk kisi tak berhingga dan Kaufman untuk kisi terbatas yang tepinya disambung. Gambar kisinya adalah simulasi.',
      done,
    };
  };

  return {
    update(values) {
      const same = Math.abs(values.temperature - v.temperature) < 1e-6 && values.size === v.size && (counted || values.topic !== 'clusters');
      v = { ...values, temperature: Math.round(values.temperature * 100) / 100 }; // exactly 1 at the critical point
      n = SIZES.find((size) => String(size) === values.size) ?? 64;
      if (!same) {
        ({ run, histogram } = make());
        counted = v.topic === 'clusters';
      }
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
