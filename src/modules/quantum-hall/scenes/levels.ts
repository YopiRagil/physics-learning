// Menengah level: one electron on its orbit, the Landau levels as shelves whose number of places grows with the field, and the two
// resistances that follow from the filling.
import { formatNumber } from '../../../core/format';
import { cyclotron, filling, gap, landau, onStep, orbitRadius, R_K, seats } from '../../../core/physics/quantum-hall';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, curves, DENSITY, graph, legend, measured, meter, ohms, part, plate, runner, stage, stepText, texts } from './view';

interface Values {
  topic: 'orbit' | 'fill' | 'meters';
  field: number; // T
  density: number; // 1e15 per m^2
  level: number;
  heat: number; // K
}

const RAMP = 8;
const END = 10;
const SLOW = 0.2; // ps of real time per second on screen
const NM = 1.45; // px per nm in the orbit picture
const BALL = 1e14; // electrons per m^2 that one ball stands for
const RISE = 4.6; // px per meV in the shelf picture
const FLOOR = -78;
const nm = (r: number) => r * 1e9;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 142, scale: 1, yaw: 0.3, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Lintasan melingkar elektron, tingkat Landau sebagai rak bertumpuk, atau dua meter hambatan', camera);
  const orbit = attachOrbit(svg, camera, () => redraw(), { yaw: 0.35, pitch: [0.2, 1.1] });
  const curveOf = curves();

  /** Energy lines of the levels against the field. */
  const fan = (top: number, count: number, yName: string) => {
    const g = graph(kit, [0, 10], [0, top], [[0, '0'], [5, '5'], [10, '10']], [[0, '0'], [top / 2, String(top / 2)], [top, String(top)]], 'medan (T)', yName);
    for (let n = 0; n < count; n += 1) {
      const end = Math.min(10, top / landau(n, 1));
      kit.path(g.curve([[0, 0], [end, landau(n, end)]]), '#64748b', 1);
    }
    return g;
  };

  const circling = (v: Values, time: number): Readout => {
    const r = nm(orbitRadius(v.level, v.field));
    const turns = cyclotron(v.field) * 1e-12; // per ps
    view.box([0, -2, 0], [200, 4, 160], COLORS.plate, { bias: -500 });
    const ring = (n: number): Vec3[] => { const q = nm(orbitRadius(n, v.field)) * NM; return Array.from({ length: 49 }, (_, i) => [q * Math.cos((i * Math.PI) / 24), 2, q * Math.sin((i * Math.PI) / 24)]); };
    for (let n = 0; n <= v.level; n += 1) view.line(ring(n), n === v.level ? COLORS.electron : '#94a3b8', n === v.level ? 2.4 : 1, { bias: n === v.level ? 10 : 0, dash: n === v.level ? undefined : '3 3' });
    const angle = 2 * Math.PI * turns * SLOW * time;
    const at: Vec3 = [r * NM * Math.cos(angle), 3, -r * NM * Math.sin(angle)];
    view.ball(at, 6, COLORS.electron, { bias: 100 });
    for (const [x, z] of [[-86, -66], [86, -66], [-86, 66], [86, 66]]) view.arrow([x, 1, z], [x, 6 + 4 * v.field, z], COLORS.field, 2, { opacity: 0.7, bias: 60 });
    const bar = 25 * NM;
    view.line([[-bar, 0, 92], [bar, 0, 92]], COLORS.hall, 2, { bias: 200 });
    view.label([0, 0, 92], 'k-muted', '50 nm', { dy: 14, fill: COLORS.hall });
    view.paint(kit.layer);
    const { curve, dot } = fan(40, 5, 'energi (meV)');
    const end = Math.min(10, 40 / landau(v.level, 1));
    kit.path(curve([[0, 0], [end, landau(v.level, end)]]), COLORS.electron, 2.4);
    const energy = landau(v.level, v.field);
    if (energy <= 40) dot(v.field, energy);
    legend(kit, 0, `biru: tingkat ${v.level}`, COLORS.electron);
    legend(kit, 1, energy > 40 ? `${formatNumber(energy, 0)} meV, di luar grafik` : 'satu garis satu tingkat');
    texts(kit, 'Elektron melingkar', `${formatNumber(energy, 1)} meV`, `${v.field} T, tingkat N = ${v.level}, jari-jari ${formatNumber(r, 1)} nm`, `Berputar ${formatNumber(turns, 2)} triliun kali tiap detik`, 'Diperlambat 5 triliun kali. Lingkaran putus-putus: tingkat di bawahnya.', COLORS.idle, COLORS.electron);
    return {
      formulaHtml: `E = (h/2π) ω<sub>c</sub> (N + ½) = ${formatNumber(gap(v.field), 2)} × ${formatNumber(v.level + 0.5, 1)} = <b>${formatNumber(energy, 1)} meV</b>`,
      items: [
        { label: 'Jarak antartingkat', value: formatNumber(gap(v.field), 2), unit: 'meV' },
        { label: 'Jari-jari lintasan', value: formatNumber(r, 1), unit: 'nm' },
        { label: 'Putaran', value: formatNumber(turns, 2), unit: 'triliun/detik' },
      ],
      note: 'Lingkaran ini gambaran setengah klasik. Dalam mekanika kuantum elektron tersebar di sekitar lingkaran itu, bukan satu titik yang beredar.',
    };
  };

  const shelves = (v: Values, time: number): Readout => {
    const field = 2 + (v.field - 2) * clamp(time / RAMP);
    const density = v.density * DENSITY;
    const nu = filling(density, field);
    const full = nu / 2;
    const room = seats(field) / BALL; // balls on one full shelf
    const top = Math.max(0, Math.ceil(full - 1e-9) - 1); // highest shelf in use
    let left = density / BALL;
    for (let n = 0; n <= top + 1; n += 1) {
      const energy = landau(n, field);
      if (energy > 31) break;
      const y = FLOOR + RISE * energy;
      const width = (room / 4) * 9;
      const on = n <= top;
      view.box([0, y - 1.5, 0], [width + 4, 2.4, 40], on ? '#8b6b43' : '#475569', { bias: 60 * n - 200, opacity: on ? 1 : 0.55 });
      const here = Math.min(room, left);
      left -= here;
      for (let k = 0; k < here - 0.05; k += 1) view.ball([-width / 2 + 4.5 + Math.floor(k / 4) * 9, y + 2.6, -13.5 + (k % 4) * 9], 3.4, n === top ? COLORS.hall : COLORS.electron, { bias: 60 * n - 100, opacity: Math.max(0.25, Math.min(1, here - k)) });
      view.label([width / 2, y, 20], 'k-muted', `N = ${n}`, { dx: 8, dy: 4, anchor: 'start' });
    }
    view.paint(kit.layer);
    const { curve, dot } = fan(30, 9, 'energi (meV)');
    const edge = Array.from({ length: 161 }, (_, i): [number, number] => { const b = 2 + i / 20; return [b, landau(Math.max(0, Math.ceil(filling(density, b) / 2 - 1e-9) - 1), b)]; });
    kit.path(curve(edge), COLORS.hall, 2.2);
    dot(field, landau(top, field));
    legend(kit, 0, 'kuning: rak tertinggi', COLORS.hall);
    legend(kit, 1, 'yang terisi');
    const share = full - top; // of the highest shelf, 0..1
    const tight = share > 0.97;
    const percent = clamp(Math.round(share * 100), 1, 99);
    texts(kit, 'Rak tingkat Landau', `ν = ${formatNumber(nu, 2)}`, `${formatNumber(field, 1)} T, tiap rak memuat ${formatNumber(seats(field) / 1e15, 2)} × 10¹⁵ per m²`, tight ? `Rak ${top} penuh: elektron tidak punya tempat kosong di dekatnya` : `Rak teratas (N = ${top}) baru terisi ${percent}%`, 'Satu bola = 10¹⁴ elektron per m². Tinggi rak sesuai skala energi.', tight ? COLORS.good : COLORS.warn);
    return {
      formulaHtml: `ν = n h / (e B) = <b>${formatNumber(nu, 2)}</b>, jadi ${formatNumber(full, 2)} rak terisi`,
      items: [
        { label: 'Isi satu rak (2eB/h)', value: formatNumber(seats(field) / 1e15, 2), unit: '× 10¹⁵ per m²' },
        { label: 'Jarak antarrak', value: formatNumber(gap(field), 2), unit: 'meV' },
        { label: 'Rak yang dipakai', value: top + 1 },
      ],
      note: 'Tiap rak memuat dua arah spin sekaligus, jadi satu rak penuh menambah 2 pada ν. Suhu dianggap nol dan tingkatnya dianggap tajam.',
    };
  };

  const meters = (v: Values, time: number): Readout => {
    const field = 1 + (v.field - 1) * clamp(time / RAMP);
    const density = v.density * DENSITY;
    const { hall, along } = measured(density, field, v.heat);
    const nu = filling(density, field);
    plate(view, field, COLORS.plate, 3);
    view.box([-55, 2, 46], [9, 7, 6], COLORS.along, { bias: 60 });
    view.box([-55, 2, -46], [9, 7, 6], '#e2e8f0', { bias: 40 });
    view.line([[-55, 7, 46], [-55, 15, 60], [20, 15, 60], [20, 7, 46]], COLORS.along, 1.6, { bias: 400 });
    view.line([[20, 7, -46], [20, 26, -30], [20, 26, 30], [20, 7, 46]], COLORS.hall, 1.6, { bias: 380 });
    for (let lane = 0; lane < 4; lane += 1) for (let k = 0; k < 4; k += 1) view.ball([80 - 160 * part(k / 4 + lane * 0.13 + time * 0.11), 3, -30 + lane * 20], 3.2, COLORS.electron, { bias: 100 });
    view.paint(kit.layer);
    meter(kit, 16, 108, 'ke samping', ohms(hall), COLORS.hall);
    meter(kit, 134, 108, 'memanjang', ohms(along), COLORS.along);
    const data = curveOf(density, v.heat);
    const { X, Y, curve, dot } = graph(kit, [0, 10], [0, 16], [[0, '0'], [5, '5'], [10, '10']], [[0, '0'], [R_K / 6000, '4,3'], [R_K / 4000, '6,5'], [R_K / 2000, '12,9']], 'medan (T)', 'hambatan (kΩ)');
    for (const step of [2, 4, 6]) kit.line(X(0), Y(R_K / step / 1000), X(10), Y(R_K / step / 1000), '#475569', 1, '2 3');
    kit.path(curve(data.along.map(([b, r]) => [b, 5 * r])), COLORS.along, 1.8);
    kit.path(curve(data.hall), COLORS.hall, 2.4);
    dot(field, hall / 1000);
    dot(field, along / 200);
    legend(kit, 0, 'kuning: ke samping', COLORS.hall);
    legend(kit, 1, 'hijau: memanjang (×5)', COLORS.along);
    const step = onStep(density, field, v.heat);
    const quiet = along < 100;
    texts(kit, 'Dua meter pada satu lembar', `ν = ${formatNumber(nu, 2)}`, `${formatNumber(field, 1)} T, ${v.heat} K, ${formatNumber(v.density, 1)} × 10¹⁵ elektron per m²`, step ? `Anak tangga ${step}${quiet ? ', dan arus lewat hampir tanpa hambatan' : ', tetapi hambatan memanjang belum hilang'}` : 'Bukan di anak tangga: rak teratas terisi sebagian', 'Hambatan memanjang untuk lembar persegi. Model sederhana.', step && quiet ? COLORS.good : COLORS.warn);
    return {
      formulaHtml: step ? `R<sub>H</sub> = h / (${step} e²) = <b>${stepText(step, 1)}</b>` : `R<sub>H</sub> = <b>${ohms(hall)}</b>, B/(n e) = ${ohms((field / density) / 1.602176634e-19)}`,
      items: [
        { label: 'Hambatan Hall', value: ohms(hall, 3) },
        { label: 'Hambatan memanjang', value: ohms(along) },
        { label: 'Faktor pengisian ν', value: formatNumber(nu, 2) },
      ],
      note: 'Lebar tingkat contoh: 0,6 meV untuk semua keadaan dan 0,08 meV untuk yang bisa mengalir. Bentuk puncak hijau hanya perkiraan. Pada sampel sungguhan anak tangga ganjil juga bisa muncul.',
    };
  };

  const draw = (v: Values, time: number): Readout => {
    kit.clear();
    return v.topic === 'orbit' ? circling(v, time) : v.topic === 'fill' ? shelves(v, time) : meters(v, time);
  };
  const { scene, redraw } = runner<Values>({ topic: 'orbit', field: 6, density: 4, level: 1, heat: 2 }, () => RAMP, END, draw, () => orbit.reset(), kit.destroy);
  return scene;
}
