// Lanjut level: a parallel RLC circuit on a current source, RC filters, and a radio tuner with a variable capacitor.
import { cornerFrequency, decibel, naturalFrequency, parallel, parallelQuality, rcFilter, selectivity, type FilterKind } from '../../../core/physics/lc-oscillation';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, coil, COLORS, GRAPH, niceMax, percent, plates, resistor, show, si, sig, stage, trace } from './view';

interface Values {
  topic: 'parallel' | 'filter' | 'tuner';
  kind: FilterKind;
  frequency: number; // kHz
  resistance: number; // kilo-ohm
  capacitance: number; // pF, tuner
  quality: number;
}

const PLAY = 10; // s
const CYCLE = 2.5; // s on screen for one cycle
const REST = 0.7; // rad, phase shown before the start
const SOURCE = 1e-3; // A
const L = 0.01; // H
const C = 1e-7; // F
const TUNER_L = 250e-6; // H
const STATIONS = [
  { name: 'A', khz: 600, color: '#f87171' },
  { name: 'B', khz: 900, color: '#4ade80' },
  { name: 'C', khz: 1000, color: '#38bdf8' },
  { name: 'D', khz: 1400, color: '#c084fc' },
];
const LARGEST = 320; // pF, where the sweep starts
const RESIDUAL = 20; // pF with the plates fully apart

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.35, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Rangkaian RLC paralel, tapis RC, atau penala radio dengan kapasitor putar', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.12, 0.42] });
  let v: Values = { topic: 'parallel', kind: 'low', frequency: 5, resistance: 4, capacitance: 125, quality: 40 };
  let played: number | null = null;
  const phase = () => (played === null ? REST : REST + (2 * Math.PI * played) / CYCLE);
  const slower = (f: number) => formatNumber(Number((CYCLE * f).toPrecision(2)), 0);

  const branches = (): Readout => {
    const f = 1000 * v.frequency;
    const R = 1000 * v.resistance;
    const now = parallel(SOURCE, f, R, L, C);
    const f0 = naturalFrequency(L, C);
    const angle = phase(); // phase of the common voltage
    const volts = Math.cos(angle);
    const biggest = Math.max(SOURCE, now.coil, now.capacitor, now.resistor);
    const [top, low] = [58, -58];
    for (const y of [top, low]) view.line([[-92, y, 0], [92, y, 0]], COLORS.wire, 2.4, { bias: -10 });
    // positive is up in the source and down in the other branches, so the source current is the sum of the three
    const parts: [string, number, number, string][] = [
      ['sumber', -92, SOURCE * Math.cos(angle - now.phase), '#e2e8f0'],
      ['R', -34, -now.resistor * volts, COLORS.heat],
      ['L', 28, -now.coil * Math.cos(angle - Math.PI / 2), COLORS.magnetic],
      ['C', 92, -now.capacitor * Math.cos(angle + Math.PI / 2), COLORS.electric],
    ];
    parts.forEach(([name, x, amps, color]) => {
      view.line([[x, low, 0], [x, top, 0]], COLORS.wire, 2, { bias: -12 });
      const length = (92 * amps) / biggest;
      if (Math.abs(length) > 1.5) view.arrow([x + 17, -length / 2, 14], [x + 17, length / 2, 14], color, 5, { bias: 80 });
      view.label([x, low, 0], 'k-text', name, { dy: 18, fill: color });
    });
    view.cylinder([-92, -15, 0], 13, 30, '#475569', { bias: 6 });
    view.box([-34, 0, 0], [12, 42, 12], '#a8a29e', { bias: 6 });
    for (const dy of [-10, 0, 10]) view.box([-34, dy, 0], [12.8, 3, 12.8], dy === 0 ? '#1e293b' : '#7c2d12', { bias: 8 });
    coil(view, [28, 24, 0], 48, 11, 6, COLORS.copper);
    plates(view, [92, 0, 0], 0.999 * volts);
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 10, niceMax(SOURCE * R), 'frekuensi (kHz)', 'tegangan (V)');
    kit.path(trace(Array.from({ length: 199 }, (_, k): [number, number] => [X(0.1 + k * 0.05), Y(parallel(SOURCE, 100 + k * 50, R, L, C).volts)])), COLORS.good, 2);
    kit.circle(X(v.frequency), Y(now.volts), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'tegangan bersama', 'k-text', 'middle', COLORS.good);

    const near = now.volts > 0.9 * SOURCE * R;
    const ratio = Math.max(now.coil, now.capacitor) / SOURCE;
    kit.text(12, 18, `Tegangan ${show(now.volts, 'V')}`, 'k-strong');
    kit.text(388, 18, `sumber ${show(SOURCE, 'A')}`, 'k-strong', 'end');
    kit.text(12, 34, `puncak: L ${show(now.coil, 'A')}, C ${show(now.capacitor, 'A')}`, 'k-text');
    kit.text(200, 272, near ? `Dekat resonansi: arus L dan C sampai ${sig(ratio)} kali sumber`
      : f < f0 ? 'Di bawah resonansi: arus di L lebih besar daripada di C' : 'Di atas resonansi: arus di C lebih besar daripada di L', 'k-strong', 'middle', near ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Panah: arus saat itu. Diperlambat sekitar ${slower(f)} kali.`, 'k-muted', 'middle');
    const degrees = (now.phase * 180) / Math.PI;
    return {
      formulaHtml: `V = I / √[(1/R)² + (ωC − 1/(ωL))²] = <b>${show(now.volts, 'V')}</b>`,
      items: [
        { label: 'Frekuensi resonansi', value: sig(f0 / 1000), unit: 'kHz' },
        { label: 'Faktor kualitas Q = R √(C/L)', value: sig(parallelQuality(R, L, C)) },
        { label: degrees >= 0 ? 'Tegangan mendahului arus sumber' : 'Tegangan tertinggal dari arus sumber', value: sig(Math.abs(degrees)), unit: '°' },
      ],
      note: 'L = 10 mH dan C = 100 nF tetap. Sumber arus memberi puncak 1 mA berapa pun frekuensinya. Kumparannya dianggap tanpa hambatan.',
      done: played !== null && played >= PLAY,
    };
  };

  const filter = (): Readout => {
    const f = 1000 * v.frequency;
    const corner = cornerFrequency(1000 * v.resistance, C);
    const { gain, phase: lead } = rcFilter(v.kind, f, corner);
    const angle = phase();
    const low = v.kind === 'low';
    const [y, ground] = [62, 6];
    const out = Math.cos(angle + lead) * gain;
    const across = low ? out : Math.cos(angle) - out; // capacitor voltage, V
    view.line([[-98, y, 0], [98, y, 0]], COLORS.wire, 2.2, { bias: -10 });
    view.line([[-98, ground, 0], [98, ground, 0]], COLORS.wire, 2.2, { bias: -10 });
    if (low) {
      resistor(view, [-38, y, 0], 44, '#a8a29e');
      view.line([[38, y, 0], [38, 47, 0]], COLORS.wire, 2);
      view.line([[38, 21, 0], [38, ground, 0]], COLORS.wire, 2, { bias: -20 });
      plates(view, [38, 34, 0], across);
    } else {
      // the series capacitor stands on its side: two upright plates
      for (const dx of [-7, 7]) view.box([-38 + dx, y, 0], [3, 34, 30], COLORS.plate, { bias: dx });
      view.box([-38, y, 0], [11, 34, 30], COLORS.electric, { bias: 2, opacity: Number((0.6 * Math.abs(across)).toFixed(2)) });
      view.line([[38, y, 0], [38, ground, 0]], COLORS.wire, 2, { bias: -10 });
      view.box([38, 34, 0], [12, 36, 12], '#a8a29e', { bias: 10 });
      for (const dy of [-9, 0, 9]) view.box([38, 34 + dy, 0], [12.8, 3, 12.8], dy === 0 ? '#1e293b' : '#7c2d12', { bias: 12 });
    }
    for (const [x, name, color] of [[-98, 'masuk', COLORS.magnetic], [98, 'keluar', COLORS.good]] as const) {
      view.ball([x, y, 0], 4, color, { bias: 20 });
      view.ball([x, ground, 0], 4, '#64748b', { bias: 20 });
      view.label([x, y, 0], 'k-text', name, { dy: -11, fill: color });
    }
    // two strips of recorder paper: the newest value is at the left edge
    const wave = (y0: number, size: number, shift: number, color: string) => {
      const points = Array.from({ length: 81 }, (_, k): Vec3 => [-100 + 2.5 * k, y0 + 16 * size * Math.cos(angle + shift - (4 * Math.PI * k) / 80), 0]);
      view.line([[-100, y0, 0], [100, y0, 0]], '#94a3b8', 1, { bias: -30, opacity: 0.6 });
      for (let k = 0; k < 80; k += 2) {
        const [a, b] = [points[k], points[k + 2]];
        view.face([[a[0], y0, 0], a, b, [b[0], y0, 0]], color, { opacity: 0.3 });
      }
      view.line(points, color, 2.2, { bias: 5 });
    };
    wave(-31, 1, 0, COLORS.magnetic);
    wave(-69, gain, lead, COLORS.good);
    view.paint(kit.layer);

    // logarithmic frequency axis from 0.1 to 10 kHz
    const X = (khz: number) => GRAPH.x + ((Math.log10(khz) + 1) / 2) * GRAPH.width;
    const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - value);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${Y(0)} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'bagian yang lolos', 'k-muted');
    for (const mark of [0.5, 1]) kit.text(GRAPH.x - 5, Y(mark) + 3.5, formatNumber(mark, 1), 'k-muted', 'end');
    for (const khz of [0.1, 1, 10]) kit.text(X(khz), Y(0) + 14, formatNumber(khz, 1), 'k-muted', 'middle');
    kit.text(326, Y(0) + 28, 'frekuensi (kHz)', 'k-muted', 'middle');
    kit.path(trace(Array.from({ length: 61 }, (_, k): [number, number] => {
      const khz = 10 ** (-1 + k / 30);
      return [X(khz), Y(rcFilter(v.kind, 1000 * khz, corner).gain)];
    })), COLORS.good, 2);
    kit.line(X(corner / 1000), Y(0), X(corner / 1000), Y(Math.SQRT1_2), COLORS.electric, 1.2, '3 3');
    kit.circle(X(v.frequency), Y(gain), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, `kuning: batas ${show(corner, 'Hz')}`, 'k-text', 'middle', COLORS.electric);

    const degrees = (Math.abs(lead) * 180) / Math.PI;
    const near = Math.abs(gain - Math.SQRT1_2) < 0.015;
    kit.text(12, 18, `Lolos ${percent(gain)}`, 'k-strong');
    kit.text(388, 18, `${formatNumber(decibel(gain), Math.abs(decibel(gain)) < 0.1 ? 3 : 1).replace('-', '−')} dB`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `${low ? 'lolos rendah, tertinggal' : 'lolos tinggi, mendahului'} ${sig(degrees)}°`, 'k-text');
    kit.text(200, 272, near ? 'Hampir tepat di batas: lolos 71%, dayanya separuh' : gain > Math.SQRT1_2 ? 'Frekuensi ini diloloskan' : 'Frekuensi ini ditahan', 'k-strong', 'middle', near ? COLORS.electric : gain > Math.SQRT1_2 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Biru: masuk. Hijau: keluar. Diperlambat sekitar ${slower(f)} kali.`, 'k-muted', 'middle');
    return {
      formulaHtml: low ? `V<sub>keluar</sub> / V<sub>masuk</sub> = 1 / √[1 + (f/f<sub>c</sub>)²] = <b>${sig(gain)}</b>` : `V<sub>keluar</sub> / V<sub>masuk</sub> = (f/f<sub>c</sub>) / √[1 + (f/f<sub>c</sub>)²] = <b>${sig(gain)}</b>`,
      items: [
        { label: 'Frekuensi batas f_c', ...si(corner, 'Hz') },
        { label: 'Tegangan keluar untuk 1 V masuk', ...si(gain, 'V') },
        { label: low ? 'Keluaran tertinggal' : 'Keluaran mendahului', value: sig(degrees), unit: '°' },
      ],
      note: 'C = 100 nF tetap. Tidak ada beban di keluaran, jadi arus tidak bercabang ke tempat lain.',
      done: played !== null && played >= PLAY,
    };
  };

  const tuner = (): Readout => {
    const part = played === null ? 1 : played / PLAY;
    const eased = Math.min(1, part / 0.85);
    const pico = LARGEST + (v.capacitance - LARGEST) * eased;
    const tuned = naturalFrequency(TUNER_L, pico * 1e-12) / 1000; // kHz
    const heard = STATIONS.map((s) => ({ ...s, level: selectivity(s.khz, tuned, v.quality) })).sort((a, b) => b.level - a.level);
    const width = tuned / v.quality;

    // variable capacitor: fixed half discs (left) and turning half discs on a shaft along z
    const [cx, cy, radius] = [-62, 22, 36];
    const mesh = (pico - RESIDUAL) / (LARGEST - RESIDUAL);
    const turn = Math.PI * (1 - mesh);
    const disc = (start: number, z: number): Vec3[] => Array.from({ length: 15 }, (_, k): Vec3 => {
      const a = start + (Math.PI * k) / 14;
      return [cx + radius * Math.cos(a), cy + radius * Math.sin(a), z];
    });
    for (let k = 0; k < 5; k += 1) {
      view.face(disc(Math.PI / 2, -26 + 12 * k), '#64748b', { stroke: '#cbd5e1' });
      view.face(disc(Math.PI / 2 - turn, -20 + 12 * k), '#d97706', { stroke: '#fde68a' });
    }
    view.line([[cx, cy, -34], [cx, cy, 44]], '#e2e8f0', 4, { bias: 6 });
    view.wheel([cx, cy, 48], 9, 8, '#334155', { turn: -turn, bias: 60 });
    // coil on a ferrite rod
    view.cylinder([16, -14, 0], 7, 76, '#475569', { bias: -4 });
    coil(view, [16, 44, 0], 44, 11, 8, COLORS.copper);
    view.line([[cx, cy + 36, -20], [cx, 66, -20], [16, 66, 0], [16, 44, 11]], COLORS.wire, 1.6, { bias: -30 });
    view.line([[cx, cy - 36, -20], [cx, -22, -20], [16, -22, 0], [16, 0, 11]], COLORS.wire, 1.6, { bias: -30 });
    view.label([cx, cy + radius, 0], 'k-text', `${formatNumber(pico, 0)} pF`, { dx: -26, dy: -16, fill: COLORS.electric });
    view.label([16, 62, 0], 'k-text', '250 µH', { dx: 4, dy: -10, fill: COLORS.copper });
    // strength of each station in the circuit
    const base = -82;
    view.box([6, base - 2, 0], [196, 4, 36], '#475569', { bias: -300 });
    STATIONS.forEach(({ name, khz, color }, k) => {
      const x = -64 + 46 * k;
      const level = selectivity(khz, tuned, v.quality);
      view.box([x, base + 25, 0], [22, 50, 22], '#94a3b8', { opacity: 0.13, bias: 40 });
      view.box([x, base + 25 * level, 0], [20, 50 * level, 20], color, { bias: 30 });
      view.label([x, base, 18], 'k-text', `${name} ${percent(level)}`, { dy: 16, fill: color });
    });
    view.paint(kit.layer);

    const X = (khz: number) => GRAPH.x + ((khz - 400) / 1200) * GRAPH.width;
    const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - value);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${Y(0)} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'tanggapan', 'k-muted');
    for (const mark of [0.5, 1]) kit.text(GRAPH.x - 5, Y(mark) + 3.5, formatNumber(mark, 1), 'k-muted', 'end');
    for (const khz of [400, 1000, 1600]) kit.text(X(khz), Y(0) + 14, formatNumber(khz, 0), 'k-muted', 'middle');
    kit.text(326, Y(0) + 28, 'frekuensi (kHz)', 'k-muted', 'middle');
    // extra points around the narrow peak
    const grid = [...Array.from({ length: 61 }, (_, k) => 400 + 20 * k), ...Array.from({ length: 41 }, (_, k) => tuned + ((k - 20) / 5) * width)].filter((khz) => khz >= 400 && khz <= 1600).sort((a, b) => a - b);
    kit.path(trace(grid.map((khz) => [X(khz), Y(selectivity(khz, tuned, v.quality))])), '#e2e8f0', 1.8);
    for (const { khz, color } of STATIONS) kit.circle(X(khz), Y(selectivity(khz, tuned, v.quality)), 3.6, color, '#0f172a');
    kit.text(326, 240, 'titik: stasiun contoh', 'k-muted', 'middle');

    const [first, second] = heard;
    const clear = first.level >= 0.5 && second.level < first.level / 3;
    kit.text(12, 18, `Ditala ke ${formatNumber(tuned, 0)} kHz`, 'k-strong');
    kit.text(388, 18, `Q = ${v.quality}`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `lebar pita ${sig(width)} kHz`, 'k-text');
    kit.text(200, 272, clear ? `Stasiun ${first.name} jauh lebih kuat daripada yang lain`
      : first.level < 0.5 ? 'Belum tepat: semua stasiun lemah' : `Stasiun ${first.name} dan ${second.name} terdengar bercampur`, 'k-strong', 'middle', clear ? COLORS.good : COLORS.warn);
    kit.text(200, 288, width < 9 ? 'Pita di bawah 9 kHz: nada tinggi siaran ikut melemah.' : 'Pelat jingga berputar masuk ke pelat abu-abu: C membesar.', 'k-muted', 'middle');
    return {
      formulaHtml: `f<sub>0</sub> = 1 / (2π √(L C)) = <b>${formatNumber(tuned, 0)} kHz</b>,&nbsp; Δf = f<sub>0</sub> / Q = <b>${sig(width)} kHz</b>`,
      items: [
        { label: `Stasiun terkuat (${first.name}, ${formatNumber(first.khz, 0)} kHz)`, value: percent(first.level) },
        { label: `Berikutnya (${second.name}, ${formatNumber(second.khz, 0)} kHz)`, value: percent(second.level) },
      ],
      note: 'Keempat stasiun hanya contoh dan dianggap sama kuat di antena. L = 250 µH. Q dianggap sama di semua frekuensi. Bagian penguat dan pengubah sinyal menjadi suara tidak digambar.',
      done: played !== null && played >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return { parallel: branches, filter, tuner }[v.topic]();
  };

  return {
    update(values) {
      v = values;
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
