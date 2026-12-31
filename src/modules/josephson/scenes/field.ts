// Lanjut level: a magnetic field turns the phase along one junction, two junctions in a loop add like arrows, and a field meter.
import { doublePattern, fieldNoise, FLUX_QUANTUM, INSTRUMENT, junctionTurns, MAGNETIC_THICKNESS, singlePattern } from '../../../core/physics/josephson';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, END, graph, legend, marker, stage, texts, timed } from './view';

interface Values {
  topic: 'single' | 'double' | 'meter';
  field: number; // mT
  width: number; // µm
  flux: number; // flux quanta in the loop
  second: number; // %, strength of the second junction
  coil: number; // mm
}

const RISE = 7; // s, the field climbs to its set value
const SIGNALS: [string, number][] = [['medan Bumi', 5e-5], ['derau kota', 1e-7], ['irama alfa otak', 1e-13], ['korteks otak', 1e-14]];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 148, scale: 1, yaw: 0.35, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Sambungan Josephson di dalam medan magnet: arus di sepanjang satu sambungan, cincin dengan dua sambungan, dan pengukur medan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.2, 0.9] });

  const single = (v: Values, time: number): Readout => {
    const b = v.field * clamp(time / RISE);
    const turns = junctionTurns(b * 1e-3, v.width * 1e-6);
    const share = singlePattern(turns);
    // largest total current: the phase in the middle is a quarter turn
    view.box([0, -34, 0], [204, 16, 44], COLORS.left, { bias: -200 });
    view.box([0, 34, 0], [204, 16, 44], COLORS.right, { bias: -190, opacity: 0.45 });
    const count = 17;
    for (let i = 0; i < count; i += 1) {
      const u = (i + 0.5) / count - 0.5;
      const flow = Math.cos(2 * Math.PI * turns * u);
      const x = u * 196;
      if (Math.abs(flow) < 0.08) { view.ball([x, 0, 0], 1.6, '#94a3b8', { bias: 20 }); continue; }
      view.arrow([x, -23 * flow, 0], [x, 23 * flow, 0], flow > 0 ? COLORS.barrier : COLORS.single, 3, { bias: 20 });
    }
    view.paint(kit.layer);
    kit.text(12, 252, 'kuning: arus naik, merah: arus balik turun', 'k-muted');

    const { X, Y, curve } = graph(kit, [0, 5], [0, 1], [[0, '0'], [2.5, '2,5'], [5, '5']], [[0, '0'], [0.5, '50'], [1, '100']], 'medan (mT)', 'batas arus (%)');
    kit.path(curve(Array.from({ length: 201 }, (_, i) => [i / 40, singlePattern(junctionTurns((i / 40) * 1e-3, v.width * 1e-6))] as [number, number])), COLORS.left, 2);
    marker(kit, X(b), Y(share));
    const zero = (FLUX_QUANTUM / (v.width * 1e-6 * MAGNETIC_THICKNESS)) * 1e3;
    legend(kit, 0, `nol tiap ${formatNumber(zero, 2)} mT`);

    const status = share > 0.99 ? 'Semua arus searah: batasnya paling besar' : share < 0.02 ? 'Arus naik dan turun saling meniadakan' : turns < 0.5 ? 'Arus di tepi mulai melemah' : turns < 1 ? 'Sebagian arus di tepi sudah berbalik' : 'Hampir semua saling meniadakan, sisanya sedikit';
    texts(kit, 'Satu sambungan di medan magnet', `${formatNumber(100 * share, 1)}%`, `${formatNumber(b, 2)} mT, lebar ${v.width} µm`, status, 'Medan menembus sambungan ke arah kita. Tebal dilebihkan.', share < 0.02 ? COLORS.warn : COLORS.good);
    return {
      formulaHtml: `I<sub>c</sub> / I<sub>c0</sub> = |sin(πΦ/Φ₀) / (πΦ/Φ₀)| = <b>${formatNumber(100 * share, 1)}%</b>`,
      items: [
        { label: 'Fluks di sambungan', value: formatNumber(turns, 2), unit: 'Φ₀' },
        { label: 'Beda fase kedua tepi', value: formatNumber(360 * turns, 0), unit: '°' },
        { label: 'Batas arus', value: formatNumber(100 * share, 1), unit: '%' },
      ],
      note: 'Medan menembus daerah setebal 169 nm: lapisan 1 nm ditambah 84 nm ke dalam tiap superkonduktor (contoh film niobium). Sambungan dianggap persegi, rata, dan sempit, sehingga medan dari arusnya sendiri diabaikan.',
    };
  };

  const double = (v: Values, time: number): Readout => {
    const turns = v.flux * clamp(time / RISE);
    const second = v.second / 100;
    const most = 1 + second;
    const total = doublePattern(turns, second);
    // ring with the two junctions, field lines through the hole
    const at = (a: number, r = 44): Vec3 => [-56 + r * Math.cos(a), 0, r * Math.sin(a)];
    const arc = (from: number, to: number) => Array.from({ length: 25 }, (_, i) => at(from + ((to - from) * i) / 24));
    for (const i of [-3, -2, -1, 1, 2, 3]) if (turns > 0.01) view.arrow([-56 + i * 7, -24, 0], [-56 + i * 7, -24 + 48 * clamp(0.35 + turns / 3), 0], '#a78bfa', 2, { bias: -10 });
    view.line(arc(0.16, Math.PI - 0.16), COLORS.left, 9, { bias: -40 });
    view.line(arc(Math.PI + 0.16, 2 * Math.PI - 0.16), COLORS.left, 9, { bias: -39 });
    for (const a of [-Math.PI / 2, Math.PI / 2]) view.line([at(a), at(a, 74)], COLORS.left, 9, { bias: -41 });
    for (const [a, big] of [[Math.PI, 1], [0, second]] as const) view.box(at(a), [10, 12, 14 * (0.55 + 0.45 * big)], COLORS.barrier, { bias: 30 });
    for (let k = 0; k < 6; k += 1) for (const side of [0, 1]) {
      const u = (((k / 6 + time * 0.12) % 1) + 1) % 1;
      const a = side ? -Math.PI / 2 + u * Math.PI : -Math.PI / 2 - u * Math.PI;
      const p = at(a);
      view.ball([p[0], 5, p[2]], 2.6, side ? '#fdba74' : '#fef08a', { bias: 60 });
    }
    view.paint(kit.layer);
    // the two contributions as arrows on a flat dial, tip to tail
    const size = 28;
    const base = { x: 160, y: 142 };
    const angle = 2 * Math.PI * turns;
    const [ax, ay] = [base.x + size, base.y];
    const [bx, by] = [ax + size * second * Math.cos(angle), ay - size * second * Math.sin(angle)];
    kit.circle(ax, ay, size * second, 'none', '#334155');
    const head = (x0: number, y0: number, x1: number, y1: number, color: string, width: number) => {
      const long = Math.hypot(x1 - x0, y1 - y0);
      if (long < 2) return;
      const [ux, uy] = [(x1 - x0) / long, (y1 - y0) / long];
      const tip = Math.min(7, long);
      kit.line(x0, y0, x1 - ux * tip * 0.8, y1 - uy * tip * 0.8, color, width);
      kit.path(`M ${x1} ${y1} L ${x1 - ux * tip - uy * 4} ${y1 - uy * tip + ux * 4} L ${x1 - ux * tip + uy * 4} ${y1 - uy * tip - ux * 4} Z`, color, 0.5, color);
    };
    head(base.x, base.y, ax, ay, '#fef08a', 2.4);
    head(ax, ay, bx, by, '#fdba74', 2.4);
    head(base.x, base.y + 7, bx, by + 7, '#ffffff', 1.8);
    kit.text(188, 190, 'jumlah dua panah', 'k-muted', 'middle');
    kit.text(12, 252, 'arus masuk dari belakang, keluar ke depan', 'k-muted');

    const { X, Y, curve } = graph(kit, [0, 2], [0, 1], [[0, '0'], [1, '1'], [2, '2']], [[0, '0'], [0.5, '50'], [1, '100']], 'fluks (Φ₀)', 'batas arus (%)');
    kit.path(curve(Array.from({ length: 121 }, (_, i) => [i / 60, doublePattern(i / 60, second) / most] as [number, number])), COLORS.left, 2.2);
    marker(kit, X(turns), Y(total / most));
    legend(kit, 0, `terendah ${formatNumber((100 * (1 - second)) / most, 0)}%`);

    const part = total / most;
    const low = (1 - second) / most;
    const status = part > 0.99 ? 'Kedua panah searah: batasnya paling besar' : part - low < 0.01 ? (low < 0.005 ? 'Berlawanan dan sama panjang: saling meniadakan' : 'Berlawanan, tetapi tidak sama panjang: masih bersisa') : 'Kedua panah berbeda arah: hanya sebagian dijumlahkan';
    texts(kit, 'Dua sambungan dalam cincin', `${formatNumber(100 * part, 0)}%`, `fluks ${formatNumber(turns, 2)} Φ₀, sambungan kedua ${v.second}%`, status, 'Panah putih adalah jumlahnya. Ungu: medan lewat lubang cincin.', part - low < 0.01 ? COLORS.warn : COLORS.good);
    return {
      formulaHtml: `I<sub>c</sub> = √(I<sub>1</sub>² + I<sub>2</sub>² + 2 I<sub>1</sub> I<sub>2</sub> cos(2πΦ/Φ₀)) = <b>${formatNumber(total, 2)} I<sub>1</sub></b>`,
      items: [
        { label: 'Sudut antara dua panah', value: formatNumber(360 * turns, 0), unit: '°' },
        { label: 'Batas arus cincin', value: formatNumber(100 * part, 0), unit: '% terbesar' },
        { label: 'Batas terendahnya', value: formatNumber(100 * low, 0), unit: '%' },
      ],
      note: 'Medan yang dibuat arus cincin sendiri dan medan di dalam tiap sambungan diabaikan. Banyaknya panah ungu tidak menurut skala.',
    };
  };

  const meter = (v: Values, time: number): Readout => {
    const noise = fieldNoise(v.coil * 1e-3);
    const r = 16 + v.coil * 1.1;
    const swing = Math.sin((2 * Math.PI * time) / 2.5);
    const loop = (radius: number, x: number, y: number) => Array.from({ length: 41 }, (_, i): Vec3 => [x + radius * Math.cos((i * Math.PI) / 20), y, radius * Math.sin((i * Math.PI) / 20)]);
    for (const x of [-0.6, 0, 0.6]) view.arrow([-48 + r * x, -22 * swing, 0], [-48 + r * x, 22 * swing, 0], '#a78bfa', 3, { bias: 0 });
    view.line(loop(r, -48, 0), COLORS.left, 5, { bias: 10 });
    view.line([[-48 + r, 0, 0], [62, 0, 0]], COLORS.left, 3, { bias: 5 });
    view.line(loop(12, 74, 0), COLORS.left, 4, { bias: 12 });
    for (const x of [62, 86]) view.box([x, 0, 0], [6, 8, 8], COLORS.barrier, { bias: 30 });
    view.label([74, 0, 12], 'k-muted', 'SQUID', { dy: 22 });
    view.label([-48, 0, r], 'k-muted', `kumparan ${v.coil} mm`, { dy: 18 });
    view.paint(kit.layer);

    // ruler of fields: every mark is a hundred times the one below
    const { y, height } = { y: 62, height: 176 };
    const Y = (tesla: number) => y + height * (1 - (Math.log10(tesla) + 16) / 12);
    kit.line(290, y, 290, y + height, 'var(--c-stage-muted)', 1);
    for (const [power, name] of [[-4, '100 µT'], [-6, '1 µT'], [-8, '10 nT'], [-10, '100 pT'], [-12, '1 pT'], [-14, '10 fT'], [-16, '0,1 fT']] as const) {
      kit.line(287, Y(10 ** power), 293, Y(10 ** power), 'var(--c-stage-muted)', 1);
      kit.text(284, Y(10 ** power) + 3.5, name, 'k-muted', 'end');
    }
    for (const [name, size] of SIGNALS) {
      const seen = size > noise;
      kit.circle(290, Y(size), 3.4, seen ? COLORS.good : COLORS.single);
      kit.text(298, Y(size) + (size === 1e-13 ? 1 : 3.5), name, 'k-text', 'start', seen ? '#bbf7d0' : '#fecaca');
    }
    kit.line(282, Y(noise), 297, Y(noise), COLORS.barrier, 3);
    kit.text(388, 254, 'garis kuning: batas alat', 'k-muted', 'end', COLORS.barrier);

    const weakest = SIGNALS[3][1] / noise;
    const status = weakest >= 3 ? 'Semua sinyal di penggaris bisa dibaca' : weakest > 1 ? 'Sinyal korteks hampir tenggelam dalam derau alat' : SIGNALS[2][1] / noise > 1 ? 'Sinyal korteks lebih lemah daripada derau alat' : 'Sinyal otak tenggelam dalam derau alat';
    texts(kit, 'Mengukur medan sangat lemah', `${formatNumber(noise * 1e15, 1)} fT`, `kumparan ${v.coil} mm, diukur 1 detik`, status, 'Penggaris berlipat: tiap tanda 100 kali tanda di bawahnya.', weakest >= 3 ? COLORS.good : COLORS.warn);
    return {
      formulaHtml: `B<sub>min</sub> = δΦ / (k A) = <b>${formatNumber(noise * 1e15, 1)} fT</b>`,
      items: [
        { label: 'Luas kumparan', value: formatNumber((Math.PI * v.coil ** 2) / 400, 2), unit: 'cm²' },
        { label: 'Korteks dibanding derau alat', value: formatNumber(weakest, 1), unit: 'kali' },
        { label: 'Bumi dibanding derau alat', value: `${formatNumber(SIGNALS[0][1] / noise / 1e9, 1)} miliar`, unit: 'kali' },
      ],
      note: `Nilai contoh: derau ${formatNumber(INSTRUMENT.noise * 1e6, 0)} sepersejuta Φ₀ untuk pengukuran 1 detik, dan hanya ${formatNumber(INSTRUMENT.coupling * 100, 0)}% fluks kumparan yang sampai ke cincin SQUID. Ayunan medan hanya gambaran. Medan Bumi dan kota harus ditahan pelindung agar sinyal lemah terbaca.`,
    };
  };

  const { scene, draw } = timed<Values>(kit, { topic: 'single', field: 0.8, width: 10, flux: 0.4, second: 100, coil: 20 }, (v, t) => (v.topic === 'single' ? single : v.topic === 'double' ? double : meter)(v, t), (v) => (v.topic === 'meter' ? 0.6 : END), orbit);
  return scene;
}
