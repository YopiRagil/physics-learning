// Dasar level: the same valley with an ordinary ball, which may have any energy, or a quantum particle, which only fits on rungs
// and is found somewhere else at every measurement, even on the lowest one.
import { found, level, levelFor, turningPoint } from '../../../core/physics/quantum-oscillator';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, GRAPH, stage } from './view';

interface Values {
  thing: 'ball' | 'quantum';
  energy: number; // offered energy, in steps between two rungs
}

const [ACROSS, UP, DEEP] = [25, 20, 30]; // px per x0, px per step, half depth
const TOP = 6; // steps up to the edge of the valley
const FLOOR = -60;
const SPOTS = 240;
const PACE = 30; // measurements per second
const OMEGA = 2.4; // rad/s on screen, the same for every energy
const at = (x: number, z: number): Vec3 => [x * ACROSS, FLOOR + ((x * x) / 2) * UP, z];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 150, scale: 1, yaw: 0.3, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Lembah berbentuk parabola dengan bola biasa atau partikel kuantum di dalamnya, dan grafik energi yang dipunyai terhadap energi yang ditawarkan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.6, pitch: [0.1, 0.8] });
  let v: Values = { thing: 'ball', energy: 3 };
  let spots = found(2, SPOTS);
  let played: number | null = null;

  const draw = (): Readout => {
    const quantum = v.thing === 'quantum';
    const n = levelFor(v.energy);
    const energy = quantum ? level(n) : v.energy;
    const count = quantum ? Math.min(SPOTS, played === null ? SPOTS : Math.floor(played * PACE)) : 0;
    const swing = Math.sqrt(2 * v.energy) * Math.cos(OMEGA * (played ?? 0));

    kit.clear();
    const edge = Math.sqrt(2 * TOP);
    const parts = 24;
    for (let i = 0; i < parts; i += 1) {
      const [a, b] = [-edge + (2 * edge * i) / parts, -edge + (2 * edge * (i + 1)) / parts];
      view.face([at(a, -DEEP), at(b, -DEEP), at(b, DEEP), at(a, DEEP)], i % 2 ? '#1e3a5f' : '#234569', { opacity: 0.75, bias: -400 });
    }
    for (const z of [-DEEP, DEEP]) view.line(Array.from({ length: 41 }, (_, i) => at(-edge + (edge * i) / 20, z)), COLORS.wall, 1.6, { bias: z > 0 ? 300 : -390 });
    if (quantum) {
      for (let k = 0; k < TOP; k += 1) {
        const [a, y] = [turningPoint(k) * ACROSS, FLOOR + level(k) * UP];
        const here = k === n;
        const plate: Vec3[] = [[-a, y, -DEEP], [a, y, -DEEP], [a, y, DEEP], [-a, y, DEEP]];
        if (here) view.face(plate, COLORS.quantum, { opacity: 0.4, bias: -200 });
        view.line([...plate, plate[0]], here ? COLORS.quantum : COLORS.wall, here ? 1.6 : 0.8, { bias: -190, opacity: here ? 1 : 0.7 });
      }
      const y = FLOOR + energy * UP;
      spots.slice(0, count).forEach(([x, s], i) => {
        const last = i === count - 1;
        view.ball([x * ACROSS, y + 1, (s * 2 - 1) * (DEEP - 4)], last ? 5 : 1.9, last ? COLORS.mark : '#e0f2fe', { bias: last ? 250 : 0 });
      });
    } else {
      const a = Math.sqrt(2 * v.energy);
      if (a > 0) view.line([[-a * ACROSS, FLOOR + v.energy * UP, 0], [a * ACROSS, FLOOR + v.energy * UP, 0]], COLORS.classical, 1.2, { dash: '4 3', bias: 100 });
      const p = at(swing, 0);
      view.ball([p[0], p[1] + 7, 0], 7, COLORS.classical, { bias: 200 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, TOP, TOP, 'ditawarkan (langkah)', 'dipunyai (langkah)');
    kit.line(X(0), Y(0), X(TOP), Y(TOP), COLORS.classical, quantum ? 1 : 2.4);
    let stairs = `M ${X(0)} ${Y(0.5)}`;
    for (let k = 1; k < TOP; k += 1) stairs += ` H ${X(k + 0.5)} V ${Y(k + 0.5)}`;
    kit.path(`${stairs} H ${X(TOP)}`, COLORS.quantum, quantum ? 2.4 : 1);
    kit.circle(X(v.energy), Y(energy), 4, COLORS.mark, '#0f172a');
    kit.text(326, 240, 'jingga: bola biasa', 'k-muted', 'middle', COLORS.classical);
    kit.text(326, 253, 'biru: partikel kuantum', 'k-muted', 'middle', COLORS.quantum);

    kit.text(12, 18, quantum ? 'Partikel kuantum' : 'Bola biasa di lembah', 'k-strong');
    kit.text(388, 18, `energi ${formatNumber(energy, 1)} langkah`, 'k-strong', 'end', quantum ? COLORS.quantum : COLORS.classical);
    kit.text(12, 34, quantum ? `anak tangga ke-${n + 1}, sudah diukur ${count} kali` : `ditawarkan ${formatNumber(v.energy, 1)} langkah, diterima semua`, 'k-text');
    const left = v.energy - energy;
    const status = !quantum
      ? v.energy === 0 ? 'Energi nol: bola diam di dasar lembah' : 'Bola biasa boleh punya energi berapa pun'
      : left < -0.01 ? 'Tidak bisa di bawah 0,5 langkah: tidak pernah diam'
      : left < 0.01 ? 'Tepat di anak tangga: semua energi diterima'
      : `Di antara dua anak tangga: ${formatNumber(left, 1)} langkah tidak terpakai`;
    kit.text(200, 272, status, 'k-strong', 'middle', quantum && Math.abs(left) > 0.01 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, quantum ? 'Bola kuning: temuan terakhir. Titik putih: temuan sebelumnya.' : 'Garis putus-putus: ketinggian paling atas yang dicapai bola.', 'k-muted', 'middle');
    return {
      formulaHtml: quantum ? `energi = ${n} langkah + ½ langkah = <b>${formatNumber(energy, 1)} langkah</b>` : `energi bola = energi yang diberikan = <b>${formatNumber(energy, 1)} langkah</b>`,
      items: [
        { label: 'Energi yang ditawarkan', value: formatNumber(v.energy, 1), unit: 'langkah' },
        { label: 'Energi yang dipunyai', value: formatNumber(energy, 1), unit: 'langkah' },
        { label: 'Energi paling rendah yang mungkin', value: quantum ? '0,5' : '0', unit: 'langkah' },
      ],
      note: 'Satu langkah = jarak antara dua anak tangga. Untuk bola sungguhan satu langkah sangat kecil sehingga tangganya tidak terlihat. Tiap titik putih adalah pengukuran pada partikel baru yang disiapkan sama.',
      done: quantum && played !== null && count >= SPOTS,
    };
  };

  return {
    update(values) {
      if (levelFor(values.energy) !== levelFor(v.energy)) spots = found(levelFor(values.energy), SPOTS);
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || (v.thing === 'quantum' && played * PACE >= SPOTS)) played = 0;
      played += dt;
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
