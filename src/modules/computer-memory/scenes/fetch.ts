// Dasar level: one fetch from three stores at human scale, and a list that is fetched again and again.
import { fetchCosts, SHELF, STRETCH, WAIT, type Place } from '../../../core/physics/computer-memory';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, GRAPH, nano, niceMax, runner, stage } from './view';

interface Values { topic: 'one' | 'list'; place: Place; items: number; rounds: number }

const NAMES: Record<Place, string> = { cache: 'cache', ram: 'RAM', ssd: 'SSD' };
/** Playing time on screen, s: longer waits play longer, but not in proportion. */
const PLAY: Record<Place, number> = { cache: 1, ram: 4, ssd: 8 };
const LIST = 8; // s on screen for the whole list
const CPU: Vec3 = [-86, 12, 26];
const STORE: Record<Place, Vec3> = { cache: [-46, 14, 6], ram: [14, 34, -6], ssd: [84, 58, -26] };
const HUES = ['#f87171', '#fb923c', '#fde047', '#a3e635', '#4ade80', '#2dd4bf', '#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#e2e8f0', '#94a3b8'];

function human(seconds: number): string {
  if (seconds < 59.5) return `${formatNumber(seconds, 1)} detik`;
  if (seconds < 3600) return `${formatNumber(seconds / 60, 1)} menit`;
  return `${formatNumber(seconds / 3600, 1)} jam`;
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 198, scale: 1, yaw: 0.3, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Prosesor mengambil data dari cache kecil yang dekat, RAM yang lebih besar, atau SSD yang jauh, dan grafik waktunya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.35, pitch: [0.15, 0.46] });

  /** The processor and the stores; `active` is drawn bright. */
  const hall = (active: Place | null, places: Place[]) => {
    view.box([0, -3, 0], [226, 6, 104], COLORS.ground, { bias: -900 });
    view.box([CPU[0], 5, CPU[2]], [34, 10, 34], '#64748b');
    view.box([CPU[0], 11, CPU[2]], [20, 3, 20], '#e2e8f0', { bias: 5 });
    for (let i = 0; i < 5; i += 1) view.box([CPU[0] - 14 + 7 * i, 2, CPU[2] + 19], [3, 3, 5], '#fbbf24', { bias: 4 });
    view.label([CPU[0], 0, CPU[2]], 'k-text', 'prosesor', { dy: 24 });
    for (const place of places) {
      const [x, h, z] = STORE[place];
      const [wide, rows, columns] = { cache: [26, 2, 4], ram: [44, 4, 5], ssd: [54, 6, 6] }[place];
      view.box([x, h / 2, z - 4], [wide, h, 18], COLORS[place], { opacity: active === place ? 1 : 0.55 });
      if (place !== 'cache' || places.length === 3) for (let i = 0; i < rows; i += 1) for (let j = 0; j < columns; j += 1) {
        view.box([x + ((j + 0.5) / columns - 0.5) * wide, ((i + 0.5) / rows) * h, z + 6], [wide / columns - 2, h / rows - 2, 2], '#0f172a', { bias: 6, opacity: 0.55 });
      }
      view.label([x, h, z], 'k-text', NAMES[place], { dy: -14, fill: COLORS[place] });
    }
  };

  /** Point on the way from the processor to a store and back; `s` runs from 0 to 1. */
  const way = (place: Place, s: number): Vec3 => {
    const go = s < 0.5 ? 2 * s : 2 - 2 * s;
    const [x, h, z] = STORE[place];
    return [CPU[0] + (x - CPU[0]) * go, 18 + (h * 0.5 - 10) * go + 34 * Math.sin(Math.PI * go) * (place === 'cache' ? 0.4 : 1), CPU[2] + (z + 12 - CPU[2]) * go];
  };

  const one = (v: Values, t: number): Readout => {
    const s = clamp(t / PLAY[v.place]);
    const wait = WAIT[v.place];
    const total = wait * STRETCH;
    hall(v.place, ['cache', 'ram', 'ssd']);
    view.line(Array.from({ length: 21 }, (_, i) => way(v.place, i / 40)), '#e2e8f0', 1, { dash: '3 4', bias: 100, opacity: 0.7 });
    view.ball(way(v.place, s), 6, s < 0.5 ? '#e2e8f0' : COLORS[v.place], { bias: 200 });
    view.paint(kit.layer);

    // bars on a scale of powers of ten
    const Y = (ns: number) => GRAPH.y + GRAPH.height * (1 - Math.log10(ns) / 5.5);
    const floor = GRAPH.y + GRAPH.height;
    for (let p = 0; p <= 5; p += 1) {
      kit.line(GRAPH.x, Y(10 ** p), GRAPH.x + GRAPH.width, Y(10 ** p), 'var(--c-stage-muted)', 0.5);
      if (p % 2 === 0 || p === 5) kit.text(GRAPH.x - 5, Y(10 ** p) + 3.5, ['1', '', '100', '', '10⁴', '10⁵'][p], 'k-muted', 'end');
    }
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'waktu tunggu (ns)', 'k-muted');
    (['cache', 'ram', 'ssd'] as const).forEach((place, i) => {
      const [left, ns] = [GRAPH.x + 7 + i * 34, WAIT[place] * 1e9];
      const top = place === 'cache' ? floor - 3 : Y(ns);
      kit.path(`M ${left} ${floor} V ${top.toFixed(1)} H ${left + 22} V ${floor} Z`, 'none', 0, place === v.place ? COLORS[place] : `${COLORS[place]}66`);
      kit.text(left + 11, floor + 14, NAMES[place], 'k-muted', 'middle', COLORS[place]);
    });
    kit.text(332, 226, 'tiap garis: 10 kali', 'k-muted', 'middle');
    kit.text(12, 18, `Mengambil dari ${NAMES[v.place]}: ${nano(wait)}`, 'k-strong');
    kit.text(388, 18, human(total), 'k-strong', 'end', COLORS[v.place]);
    kit.text(12, 34, `diulur semiliar kali, sudah ${human(total * s)}`, 'k-text');
    const text = s >= 1 ? `Data tiba. Prosesor sudah menunggu ${human(total)}` : s < 0.5 ? 'Permintaan berangkat, prosesor menunggu' : 'Data dalam perjalanan pulang, prosesor masih menunggu';
    kit.text(200, 272, text, 'k-strong', 'middle', s >= 1 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Jam diulur: 1 ns menjadi 1 detik. Putaran di layar dipercepat.', 'k-muted', 'middle');
    return {
      formulaHtml: `${nano(wait)} × 1.000.000.000 = <b>${human(total)}</b>`,
      items: [
        { label: 'Waktu tunggu sebenarnya', value: nano(wait) },
        { label: 'Setelah diulur semiliar kali', value: human(total) },
        { label: 'Dibanding cache', value: formatNumber(wait / WAIT.cache, 0), unit: 'kali' },
      ],
      note: 'Waktu tunggu adalah angka contoh untuk ukuran besarnya. Jarak dan ukuran benda di gambar tidak sesuai skala.',
    };
  };

  const list = (v: Values, t: number): Readout => {
    const costs = fetchCosts(v.items, v.rounds);
    const total = costs.reduce((sum, f) => sum + f.cost, 0);
    const plain = costs.length * WAIT.ram;
    let left = clamp(t / LIST) * total;
    let index = 0;
    while (index < costs.length - 1 && left >= costs[index].cost) {
      left -= costs[index].cost;
      index += 1;
    }
    const over = t >= LIST;
    const now = costs[index];
    const s = over ? 1 : clamp(left / now.cost);
    const finished = over ? costs.length : index;
    hall(now.hit ? 'cache' : 'ram', ['cache', 'ram']);
    // the list lies in front; the shelf holds the last things that were used
    for (let i = 0; i < v.items; i += 1) view.box([44 + (i % 6) * 12, 4 + (i === now.item && !over ? 6 : 0), 20 + Math.floor(i / 6) * 14], [9, 8, 9], HUES[i], { bias: 20 });
    view.label([74, 8, 20], 'k-text', 'daftar', { dy: -16 });
    const seen = [...new Set(costs.slice(0, finished).map((f) => f.item).reverse())].slice(0, SHELF);
    const [cx, ch, cz] = STORE.cache;
    for (let i = 0; i < SHELF; i += 1) view.box([cx - 9.6 + (i % 4) * 6.4, 4 + Math.floor(i / 4) * 6.5, cz + 6], [5, 5, 3], seen[i] === undefined ? '#0f172a' : HUES[seen[i]], { bias: 6 });
    for (let i = 0; i < v.items; i += 1) view.box([STORE.ram[0] - 16 + (i % 4) * 10.6, 6 + Math.floor(i / 4) * 10, STORE.ram[2] + 6], [8, 8, 3], HUES[i], { bias: 6 });
    view.label([cx, ch, cz], 'k-muted', `${seen.length} dari ${SHELF}`, { dy: -27 });
    if (!over) view.ball(way(now.hit ? 'cache' : 'ram', s), 5, HUES[now.item], { bias: 200 });
    view.paint(kit.layer);

    const top = niceMax(Math.max(total, plain) * 1e9);
    const { X, Y } = axes(kit, GRAPH, costs.length, top, 'pengambilan ke-', 'waktu total (ns)');
    let sum = 0;
    const line: [number, number][] = [[X(0), Y(0)], ...costs.map((f, i): [number, number] => [X(i + 1), Y((sum += f.cost * 1e9))])];
    kit.path(curve([[X(0), Y(0)], [X(costs.length), Y(plain * 1e9)]]), COLORS.ram, 1.6);
    kit.path(curve(line), COLORS.cache, 2.2);
    kit.circle(X(finished + (over ? 0 : s)), Y(clamp(t / LIST) * total * 1e9), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'hijau: dengan cache', 'k-muted', 'middle', COLORS.cache);
    kit.text(332, 254, 'biru: tanpa cache', 'k-muted', 'middle', COLORS.ram);
    const hits = costs.filter((f) => f.hit).length;
    const thrash = v.items > SHELF && v.rounds > 1;
    kit.text(12, 18, `${over ? costs.length : index + 1} dari ${costs.length} pengambilan`, 'k-strong');
    kit.text(388, 18, `total ${nano(total)}`, 'k-strong', 'end', total < plain ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `tanpa cache ${nano(plain)}`, 'k-text');
    const text = over
      ? thrash ? 'Rak penuh terus: tidak satu pun ditemukan lagi' : total < plain ? `Cache membuatnya ${formatNumber(plain / total, 1)} kali lebih cepat` : 'Semua baru diambil sekali: cache belum membantu'
      : now.hit ? 'Ada di cache: langsung didapat' : 'Tidak ada di cache: harus ke RAM';
    kit.text(200, 272, text, 'k-strong', 'middle', over ? (total < plain ? COLORS.good : COLORS.warn) : now.hit ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Seluruh daftar diputar dalam 8 detik.', 'k-muted', 'middle');
    return {
      formulaHtml: `${costs.length - hits} × 101 ns + ${hits} × 1 ns = <b>${nano(total)}</b>`,
      items: [
        { label: 'Ditemukan di cache', value: `${hits} dari ${costs.length}` },
        { label: 'Waktu total tanpa cache', value: nano(plain) },
        { label: 'Rata-rata tiap pengambilan', value: nano(total / costs.length) },
      ],
      note: 'Rak contoh hanya muat 8 barang; cache sungguhan menyimpan jauh lebih banyak. Rak yang penuh membuang barang yang paling lama tidak dipakai.',
    };
  };

  const run = runner<Values>({ topic: 'one', place: 'ram', items: 4, rounds: 5 }, (v) => (v.topic === 'one' ? PLAY[v.place] * 0.35 : 1), (v, t) => {
    kit.clear();
    return v.topic === 'one' ? one(v, t) : list(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
