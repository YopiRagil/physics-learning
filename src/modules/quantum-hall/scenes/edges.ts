// Lanjut level: electrons skipping along the edge past round obstacles, a hilly sheet where most electrons are trapped so that the
// steps become wide, and the steps used as a standard of the ohm in GaAs and in graphene.
import { formatFixed, formatNumber } from '../../../core/format';
import { fermiSpeed, fieldFor, filling, grapheneStep, ordinary, R_K, stepRange, strike, stuckHall, type Path } from '../../../core/physics/quantum-hall';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, graph, legend, meter, ohms, runner, stage, stepText, texts } from './view';

interface Values {
  topic: 'edge' | 'trap' | 'ohm';
  edge: number; // T
  bump: number; // nm
  stuck: number; // %
  field: number; // T
  material: 'gaas' | 'graphene';
  step: number; // 1 to 4
}

const RAMP = 8;
const END = 10;

// Edge picture
const STRIP = { length: 1e-6, width: 0.5e-6 };
const PX = 0.21; // px per nm
const PS = 1.5; // ps per second on screen
const FRAMES = 600;
const SPEED = fermiSpeed(4e15);
const LAUNCH = [-70, -50, -30, -10, 10, 30, 50, 70]; // degrees

// Hilly sheet
const HILL_DENSITY = 5e15;
const [NX, NZ, CELL] = [20, 13, 9.6];
const height = (x: number, z: number) => Math.sin(0.052 * x + 0.6) * Math.cos(0.071 * z - 0.4) + 0.6 * Math.sin(0.093 * z + 0.041 * x + 1.9) + 0.5 * Math.cos(0.083 * x - 0.057 * z + 0.8);
const [HX, HZ] = [(NX * CELL) / 2, (NZ * CELL) / 2];
const cells = Array.from({ length: NX * NZ }, (_, k) => { const [i, j] = [k % NX, Math.floor(k / NX)]; return { i, j, h: height((i + 0.5) * CELL - HX, (j + 0.5) * CELL - HZ) }; });
const order = cells.map((c) => c.h).sort((a, b) => a - b);
const rank = (h: number) => order.findIndex((x) => x >= h) / (order.length - 1); // 0 the deepest valley, 1 the highest hill
const ranks = cells.map((c) => rank(c.h));

/** Closed walk along a line of equal height (the drift of an orbit in a strong field), from a cell of about the wanted rank. */
function walk(wanted: number, near: [number, number]): Vec3[] {
  let best = 0;
  cells.forEach((c, k) => {
    const cost = (q: number) => 3 * Math.abs(ranks[q] - wanted) + Math.hypot(cells[q].i / NX - near[0], cells[q].j / NZ - near[1]);
    if (cost(k) < cost(best)) best = k;
  });
  let [x, z] = [(cells[best].i + 0.5) * CELL - HX, (cells[best].j + 0.5) * CELL - HZ];
  const out: Vec3[] = [];
  const slope = (a: number, b: number): [number, number] => { const [gx, gz] = [height(a + 0.5, b) - height(a - 0.5, b), height(a, b + 0.5) - height(a, b - 0.5)]; const g = Math.hypot(gx, gz) || 1; return [-gz / g, gx / g]; };
  for (let k = 0; k < 300; k += 1) {
    out.push([x, height(x, z), z]);
    const [a, b] = slope(x, z);
    const [c, d] = slope(x + a * 0.5, z + b * 0.5);
    x = clamp(x + c, -HX, HX);
    z = clamp(z + d, -HZ, HZ);
  }
  return out;
}
const WALKS: [number, Vec3[]][] = [[0.08, walk(0.08, [0.2, 0.5])], [0.12, walk(0.12, [0.8, 0.5])], [0.92, walk(0.92, [0.5, 0.5])]];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 136, scale: 1, yaw: 0.2, pitch: 0.85 };
  const { kit, view, svg } = stage(host, 'Elektron melompat di sepanjang tepi, lembar yang berbukit, atau anak tangga sebagai patokan ohm', camera);
  const orbit = attachOrbit(svg, camera, () => redraw(), { yaw: 0.3, pitch: [0.45, 1.3] });
  let right: Path[] = [];
  let back: Path[] = [];

  const prepare = (v: Values) => {
    if (v.topic !== 'edge') return;
    const strip = { ...STRIP, bump: v.bump * 1e-9 };
    const duration = PS * END * 1e-12;
    right = LAUNCH.map((a) => strike(strip, v.edge, SPEED, [1e-9, 0.24e-6], (a * Math.PI) / 180, duration, FRAMES));
    back = v.edge > 0 ? [-40, 0, 40].map((a) => strike(strip, v.edge, SPEED, [STRIP.length - 1e-9, -0.24e-6], ((180 + a) * Math.PI) / 180, duration, FRAMES)) : [];
  };

  const edge = (v: Values, time: number): Readout => {
    const frame = Math.round((time / END) * FRAMES);
    const place = ([x, y]: [number, number], up = 3): Vec3 => [(x * 1e9 - 500) * PX, up, -y * 1e9 * PX];
    view.box([0, -3, 0], [210, 6, 105], COLORS.plate, { bias: -600 });
    for (const side of [-1, 1]) {
      view.box([0, 3, side * 55], [210, 12, 5], '#64748b', { bias: side < 0 ? -300 : 500 });
      if (v.bump) {
        const rim: Vec3[] = Array.from({ length: 19 }, (_, i) => [v.bump * PX * Math.cos((i * Math.PI) / 18), 8, side * (52.5 - v.bump * PX * Math.sin((i * Math.PI) / 18))]);
        rim.slice(1).forEach((p, i) => view.face([rim[i], p, [p[0], 0, p[2]], [rim[i][0], 0, rim[i][2]]], '#7c4a2d', { bias: side < 0 ? -200 : -150 }));
        view.face(rim, '#b0713f', { bias: side < 0 ? -100 : -90 });
      }
    }
    const trail = (path: Path, color: string, start: number) => {
      const k = frame - start;
      if (k < 0) return;
      const last = Math.min(k, path.points.length - 1);
      view.line(path.points.slice(Math.max(0, last - 45), last + 1).map((p) => place(p)), color, 1.3, { opacity: 0.8, bias: 250 });
      if (k < path.points.length) view.ball(place(path.points[last]), 3.4, color, { bias: 300 });
    };
    right.forEach((p) => trail(p, COLORS.electron, 0));
    back.forEach((p) => trail(p, '#f9a8d4', 0));
    view.line([[-105 + 21, 0, 74], [-105 + 63, 0, 74]], COLORS.hall, 2, { bias: 600 });
    view.label([-63, 0, 74], 'k-muted', '200 nm', { dy: 13, fill: COLORS.hall });
    view.paint(kit.layer);

    const ended = (path: Path, side: number) => path.exit === side && frame >= path.points.length - 1;
    const [through, home] = [right.filter((p) => ended(p, 1)).length, right.filter((p) => ended(p, -1)).length];
    const total = right.filter((p) => p.exit === 1).length;
    const { X, Y } = graph(kit, [0, 2], [0, 8], [], [[0, '0'], [4, '4'], [8, '8']], 'dari 8 elektron biru', 'banyaknya');
    const bar = (x: number, n: number, color: string, name: string) => { kit.rect(X(x), Y(n), 32, Y(0) - Y(n), color); kit.text(X(x) + 16, Y(n) - 5, String(n), 'k-strong', 'middle'); kit.text(X(x) + 16, 206, name, 'k-muted', 'middle'); };
    bar(0.2, through, COLORS.good, 'sampai');
    bar(1.15, home, COLORS.warn, 'kembali');
    legend(kit, 0, v.edge > 0 ? 'merah muda: tepi depan,' : 'tanpa medan:');
    legend(kit, 1, v.edge > 0 ? 'arahnya berlawanan' : 'tidak ada pilihan arah');
    const radius = v.edge > 0 ? (SPEED / ((1.602176634e-19 * v.edge) / (0.067 * 9.1093837e-31))) * 1e9 : 0;
    const status = frame < 40 ? 'Delapan elektron biru berangkat dari kiri' : through + home < 8 ? `${through} sudah sampai di kanan, ${home} kembali ke kiri` : total === 8 ? (v.edge > 0 ? 'Semua sampai: elektron hanya bisa maju di tepi ini' : 'Semua sampai karena jalannya kosong') : `${home} dari 8 akhirnya kembali ke kiri`;
    texts(kit, 'Melompat di tepi', `${formatNumber(v.edge, 1)} T`, v.edge > 0 ? `jari-jari lingkaran ${formatNumber(radius, 0)} nm, rintangan ${v.bump} nm` : `lintasan lurus, rintangan ${v.bump} nm`, status, 'Gerak klasik. Satu detik di layar = 1,5 pikodetik.', through + home < 8 ? COLORS.idle : total === 8 ? COLORS.good : COLORS.warn, '#c4b5fd');
    return {
      formulaHtml: v.edge > 0 ? `r = m* v / (e B) = <b>${formatNumber(radius, 0)} nm</b>` : 'B = 0: lintasan <b>lurus</b>, belok hanya saat menabrak',
      items: [
        { label: 'Sampai di kanan', value: through, unit: 'dari 8' },
        { label: 'Kembali ke kiri', value: home, unit: 'dari 8' },
        { label: 'Laju elektron', value: formatNumber(SPEED / 1000, 0), unit: 'km/detik' },
      ],
      note: 'Dinding dan rintangan memantul seperti cermin. Tolakan antarelektron dan gelombang elektron diabaikan. Penjelasan lengkapnya memakai keadaan tepi kuantum.',
    };
  };

  const trap = (v: Values, time: number): Readout => {
    const field = 3.5 + (v.field - 3.5) * clamp(time / RAMP);
    const stuck = v.stuck / 100;
    const nu = filling(HILL_DENSITY, field);
    const level = Math.floor(nu / 2);
    const share = nu / 2 - level; // of the highest level, 0..1
    const hall = stuckHall(HILL_DENSITY, field, stuck);
    const tall = 9;
    const at = (i: number, j: number): Vec3 => { const [x, z] = [i * CELL - HX, j * CELL - HZ]; return [x, tall * height(x, z), z]; };
    cells.forEach(({ i, j }, k) => {
      const open = Math.abs(ranks[k] - 0.5) < (1 - stuck) / 2;
      const filled = ranks[k] < share;
      view.face([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], filled ? (open ? '#fbbf24' : '#0e7490') : open ? '#6b5a2a' : '#334155', { stroke: '#1e293b' });
    });
    if (stuck > 0.2) for (const [r, path] of WALKS) if (r < share) { const p = path[Math.floor(time * 14) % path.length]; view.ball([p[0], tall * p[1] + 4, p[2]], 4, COLORS.electron, { bias: 40 }); }
    view.paint(kit.layer);
    kit.text(124, 236, 'biru: terisi, terjebak', 'k-muted', 'middle', '#67e8f9');
    kit.text(124, 249, 'kuning: terisi, bisa menyeberang', 'k-muted', 'middle', COLORS.hall);

    const { X, Y, curve, dot } = graph(kit, [3, 10], [0, 16], [[4, '4'], [7, '7'], [10, '10']], [[0, '0'], [R_K / 6000, '4,3'], [R_K / 4000, '6,5'], [R_K / 2000, '12,9']], 'medan (T)', 'hambatan Hall (kΩ)');
    for (const n of [2, 4, 6]) kit.line(X(3), Y(R_K / n / 1000), X(10), Y(R_K / n / 1000), '#475569', 1, '2 3');
    kit.path(curve([[3, ordinary(HILL_DENSITY, 3) / 1000], [10, ordinary(HILL_DENSITY, 10) / 1000]]), COLORS.plain, 1);
    kit.path(curve(Array.from({ length: 141 }, (_, i): [number, number] => { const b = 3 + i / 20; return [b, stuckHall(HILL_DENSITY, b, stuck) / 1000]; })), COLORS.hall, 2.4);
    dot(field, hall / 1000);
    const [from, to] = stepRange(HILL_DENSITY, 4, stuck);
    legend(kit, 0, stuck ? 'anak tangga ν = 4:' : 'tanpa yang terjebak:');
    legend(kit, 1, stuck ? `${formatNumber(from, 2)} sampai ${formatNumber(to, 2)} T` : 'garis lurus biasa', COLORS.hall);
    const exact = R_K / hall / 2;
    const flat = stuck > 0 && Math.abs(exact - Math.round(exact)) < 1e-9;
    texts(kit, 'Lembar yang berbukit', ohms(hall), `${formatNumber(field, 1)} T, ν = ${formatNumber(nu, 2)}, ${v.stuck}% keadaan terjebak`, stuck === 0 ? 'Tidak ada yang terjebak, jadi tidak ada anak tangga' : flat ? 'Yang bertambah atau berkurang hanya yang terjebak: datar' : 'Yang bisa menyeberang sedang terisi: nilainya berubah', 'Tinggi bukit adalah energi, bukan bentuk lembarnya. Model sederhana.', stuck === 0 ? COLORS.idle : flat ? COLORS.good : COLORS.warn);
    return {
      formulaHtml: flat ? `R<sub>H</sub> = h / (${2 * Math.round(exact)} e²) = <b>${stepText(2 * Math.round(exact), 1)}</b>` : `R<sub>H</sub> = <b>${ohms(hall)}</b>, di luar anak tangga`,
      items: [
        { label: 'Faktor pengisian ν', value: formatNumber(nu, 2) },
        { label: 'Isi tingkat teratas', value: formatNumber(share * 100, 0), unit: '%' },
        { label: 'Lebar anak tangga ν = 4', value: stuck ? formatNumber(to - from, 2) : 0, unit: 'T' },
      ],
      note: 'Contoh: 5 × 10¹⁵ elektron per m², suhu nol. Bagian yang terjebak dipilih langsung, bukan dihitung dari kotoran di bahan.',
    };
  };

  const standard = (v: Values, time: number): Readout => {
    const nus = [1, 2, 3, 4].map((k) => (v.material === 'gaas' ? 2 * k : grapheneStep(k - 1)));
    const nu = nus[v.step - 1];
    const value = R_K / nu;
    const swing = (t: number) => 5 * Math.sin((2 * Math.PI * t) / END); // K around 23 degrees
    const wire = value * (1 + 0.0039 * swing(time));
    const size = 128 / (R_K / 2);
    nus.forEach((n, k) => {
      const tall = (R_K / n) * size;
      const x = 66 - k * 44;
      view.box([x, tall / 2 - 62, 0], [42, tall, 44], n === nu ? COLORS.hall : '#475569', { bias: -k });
      view.label([x, tall - 62, 0], 'k-muted', `ν = ${n}`, { dy: -20, fill: n === nu ? COLORS.hall : undefined });
    });
    view.paint(kit.layer);
    meter(kit, 8, 124, 'lembar kuantum', `${formatFixed(value, 3)} Ω`, COLORS.hall);
    meter(kit, 140, 112, 'kumparan tembaga', `${formatFixed(wire, 1)} Ω`, COLORS.warn);
    const { curve, dot } = graph(kit, [0, END], [-2, 2], [[0, '0'], [12 / 2.4, '12'], [END, '24']], [[-2, '−2'], [0, '0'], [2, '+2']], 'jam', 'geseran (%)');
    kit.path(curve(Array.from({ length: 51 }, (_, i): [number, number] => [i / 5, 0.39 * swing(i / 5)])), COLORS.warn, 2);
    kit.path(curve([[0, 0], [END, 0]]), COLORS.hall, 2.4);
    dot(time, 0);
    dot(time, 0.39 * swing(time));
    legend(kit, 0, 'jingga: tembaga', COLORS.warn);
    legend(kit, 1, 'kuning: kuantum', COLORS.hall);
    const field = fieldFor(4e15, nu);
    const off = 0.39 * swing(time);
    texts(kit, v.material === 'gaas' ? 'Patokan ohm: galium arsenida' : 'Patokan ohm: grafena', `ruang ${formatNumber(23 + swing(time), 1)} °C`, `anak tangga ν = ${nu}, tengahnya di ${formatNumber(field, 2)} T (contoh)`, Math.abs(off) < 0.05 ? 'Keduanya menunjukkan nilai yang sama' : `Tembaga bergeser ${formatNumber(off, 1).replace('-', '−')}%, lembar kuantum tetap`, 'Lembar kuantum tetap dingin di dalam pendinginnya.', Math.abs(off) < 0.05 ? COLORS.idle : COLORS.good, COLORS.idle);
    return {
      formulaHtml: `R = h / (ν e²) = 25.812,807 ÷ ${nu} = <b>${formatNumber(value, 3)} Ω</b>`,
      items: [
        { label: 'Hambatan anak tangga', value: formatNumber(value, 3), unit: 'Ω' },
        { label: 'Tegangan pada 40 µA', value: formatNumber(value * 40e-6 * 1000, 2), unit: 'mV' },
        { label: 'Medan di tengah anak tangga', value: formatNumber(field, 2), unit: 'T' },
      ],
      note: 'Suhu ruang dibuat naik turun 5 °C dalam sehari, ditayangkan 10 detik. Laboratorium memakai paduan yang jauh lebih stabil daripada tembaga, tetapi tetap perlu dicocokkan berkala.',
    };
  };

  const draw = (v: Values, time: number): Readout => {
    kit.clear();
    camera.cy = v.topic === 'ohm' ? 146 : 136;
    return v.topic === 'edge' ? edge(v, time) : v.topic === 'trap' ? trap(v, time) : standard(v, time);
  };
  const first: Values = { topic: 'edge', edge: 2, bump: 150, stuck: 80, field: 6, material: 'gaas', step: 1 };
  prepare(first);
  const { scene, redraw } = runner<Values>(first, (v) => (v.topic === 'trap' ? RAMP : 2.5), END, draw, () => orbit.reset(), kit.destroy, prepare);
  return scene;
}
