// Menengah level: the leaking DRAM cell with refresh, reading by charge sharing, and the SRAM loop.
import { cellElectrons, cellVoltage, DRAM, holdTime, readSignal, sramNodes } from '../../../core/physics/computer-memory';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, GRAPH, hash, part, runner, span, stage, voltColor } from './view';

interface Values { topic: 'hold' | 'read' | 'sram'; age: number; leak: number; line: number; bit: 'one' | 'zero'; kick: number; power: 'on' | 'off' }

const SHOWN = 256; // ms on the time axis
const PACE = 40; // ms per second on screen
const STEPS = [1.5, 3.5, 5, 6.5]; // s on screen: precharge, share, amplify, write back
const mid = DRAM.supply / 2;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 212, scale: 1, yaw: 0.35, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Sel memori: kapasitor kecil dengan satu transistor, atau dua pembalik yang saling mengunci, dan grafik tegangannya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.4, pitch: [0.12, 0.42] });
  const volt = (x: number) => formatNumber(x, 2);

  /** Cell of one transistor and one capacitor; `open` = the word line is on. */
  const cell = (volts: number, line: number, open: boolean, t: number, leaking: boolean) => {
    const share = volts / DRAM.supply;
    view.box([0, 5, 0], [222, 10, 84], COLORS.silicon, { bias: -900 });
    view.box([-72, 25, 0], [70, 14, 16], voltColor(line / DRAM.supply), { bias: -10 });
    view.box([-104, 27, 0], [18, 30, 30], '#7c3aed', { bias: -5 });
    view.box([-28, 13, 0], [22, 8, 30], voltColor(line / DRAM.supply));
    view.box([0, 12, 0], [34, 5, 30], open ? voltColor(share) : '#0f172a');
    view.box([28, 13, 0], [22, 8, 30], voltColor(share));
    view.box([0, 24, 0], [26, 11, 76], open ? COLORS.good : '#64748b', { bias: 20 });
    view.box([48, 13, 0], [22, 8, 14], voltColor(share), { bias: 5 });
    const [x, foot, R, H] = [76, 10, 24, 104];
    view.cylinder([x, foot, 0], R + 4, 4, '#94a3b8', { bias: -20 });
    if (share > 0.004) view.cylinder([x, foot + 4, 0], R - 2, H * share, '#eab308', { bias: 10 });
    view.cylinder([x, foot + 4, 0], R, H, COLORS.glass, { opacity: 0.22, bias: 40, top: 'none' });
    if (leaking && share > 0.03) for (let i = 0; i < 5; i += 1) {
      const p = part(hash(i) + t * 0.5);
      view.ball([x + (hash(i + 9) - 0.5) * 24, foot + 4 - 16 * p, 24 + 10 * p], 2.4, COLORS.charge, { bias: 200 });
    }
    view.label([x, foot + H, 0], 'k-text', `${volt(volts)} V`, { dy: -16, fill: COLORS.charge });
    view.label([-72, 32, 0], 'k-text', 'jalur bit', { dy: -14 });
    view.label([-104, 0, 15], 'k-muted', 'penguat', { dy: 12, dx: 8 });
    view.label([0, 30, -38], 'k-text', open ? 'gerbang buka' : 'gerbang tutup', { dy: -12, fill: open ? COLORS.good : undefined });
    view.label([x, 0, 30], 'k-muted', 'kapasitor', { dy: 12 });
  };

  const hold = (v: Values, t: number): Readout => {
    const leak = v.leak * 1e12;
    const line = v.line * 1e-15;
    const limit = holdTime(leak, line) * 1000;
    const safe = v.age <= limit;
    const now = Math.min(SHOWN, t * PACE);
    // refresh works as long as the bit can still be read; after that it comes too late
    const at = (ms: number) => cellVoltage((safe ? ms % v.age : ms) / 1000, leak);
    const volts = at(now);
    const rounds = Math.floor(now / v.age);
    const lost = !safe && now > limit;
    const flash = safe && rounds > 0 && now % v.age < 6;
    cell(volts, flash ? DRAM.supply : mid, flash, t, !flash);
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, SHOWN, 1.2, 'waktu (ms)', 'tegangan sel (V)');
    const least = cellVoltage(limit / 1000, leak);
    kit.path(curve(span(0, now, 240).map((ms) => [X(ms), Y(at(ms))])), COLORS.charge, 2.2);
    if (limit > 0) kit.line(X(0), Y(least), X(SHOWN), Y(least), COLORS.bad, 1.2, '4 3');
    kit.circle(X(now), Y(volts), 4, lost ? COLORS.bad : '#ffffff', '#0f172a');
    kit.text(332, 240, 'merah: batas', 'k-muted', 'middle', COLORS.bad);
    kit.text(332, 254, 'masih terbaca', 'k-muted', 'middle', COLORS.bad);
    kit.text(12, 18, `Disegarkan tiap ${v.age} ms`, 'k-strong');
    kit.text(388, 18, `${formatNumber(now, 0)} ms`, 'k-strong', 'end', lost ? COLORS.bad : COLORS.good);
    kit.text(12, 34, `bocor lewat ${v.leak} TΩ, batas ${formatNumber(limit, 0)} ms`, 'k-text');
    const text = lost ? 'Terlambat: bit 1 tidak bisa dibaca dengan pasti' : flash ? 'Disegarkan: dibaca lalu diisi penuh lagi' : safe ? 'Muatan bocor, tetapi penyegaran datang tepat waktu' : 'Muatan bocor, dan penyegaran belum datang';
    kit.text(200, 272, text, 'k-strong', 'middle', lost ? COLORS.bad : safe ? COLORS.good : COLORS.warn);
    kit.text(200, 288, '1 detik di layar = 40 ms.', 'k-muted', 'middle');
    return {
      formulaHtml: `V = 1,1 e<sup>−t/RC</sup>, RC = ${v.leak} TΩ × 25 fF = <b>${formatNumber(leak * DRAM.cell * 1000, 0)} ms</b>`,
      items: [
        { label: 'Tegangan sel', value: volt(volts), unit: 'V' },
        { label: `Tegangan setelah ${v.age} ms`, value: volt(cellVoltage(v.age / 1000, leak)), unit: 'V' },
        { label: 'Paling lama tanpa penyegaran', value: formatNumber(limit, 0), unit: 'ms' },
      ],
      note: 'Kapasitas 25 fF, tegangan 1,1 V, dan batas penguat 20 mV adalah angka contoh. Kebocoran dianggap seperti satu resistor besar.',
    };
  };

  const read = (v: Values, t: number): Readout => {
    const stored = v.bit === 'one' ? cellVoltage(v.age / 1000, v.leak * 1e12) : 0;
    const signal = readSignal(stored, v.line * 1e-15);
    const met = mid + signal;
    const clear = Math.abs(signal) >= DRAM.sense;
    const rail = signal > 0 ? DRAM.supply : 0;
    const settle = (from: number, to: number, start: number) => from + (to - from) * (1 - Math.exp(-(t - start) * 3.5));
    let [cellV, lineV] = [stored, mid];
    if (t >= STEPS[0]) [cellV, lineV] = [settle(stored, met, STEPS[0]), settle(mid, met, STEPS[0])];
    if (t >= STEPS[1] && clear) lineV = cellV = settle(met, rail, STEPS[1]);
    const stageNow = STEPS.findIndex((end) => t < end);
    const open = stageNow > 0;
    cell(cellV, lineV, open, t, false);
    if (stageNow === 1 && t < STEPS[0] + 1.2) for (let i = 0; i < 5; i += 1) {
      const p = part(hash(i) + t * 0.9);
      const x = signal > 0 ? 50 - 110 * p : -60 + 110 * p;
      view.ball([x, 24, 16], 2.6, COLORS.charge, { bias: 300 });
    }
    view.paint(kit.layer);

    // both voltages against the steps of one read
    const end = STEPS[3];
    const { X, Y } = axes(kit, GRAPH, end, 1.2, '', 'tegangan (V)', false);
    const lineAt = (x: number) => (x < STEPS[0] ? mid : x < STEPS[1] || !clear ? mid + (met - mid) * (1 - Math.exp(-(x - STEPS[0]) * 3.5)) : met + (rail - met) * (1 - Math.exp(-(x - STEPS[1]) * 3.5)));
    const cellAt = (x: number) => (x < STEPS[0] ? stored : x < STEPS[1] || !clear ? stored + (met - stored) * (1 - Math.exp(-(x - STEPS[0]) * 3.5)) : lineAt(x));
    const upto = Math.max(0.02, Math.min(end, t));
    kit.line(X(0), Y(mid), X(end), Y(mid), 'var(--c-stage-muted)', 1, '3 3');
    kit.path(curve(span(0, upto, 100).map((x) => [X(x), Y(cellAt(x))])), COLORS.charge, 2.2);
    kit.path(curve(span(0, upto, 100).map((x) => [X(x), Y(lineAt(x))])), COLORS.ram, 2.2);
    [0.75, 2.5, 5].forEach((x, i) => kit.text(X(x), 210, `${i + 1}`, 'k-muted', 'middle'));
    for (const x of [STEPS[0], STEPS[1]]) kit.line(X(x), GRAPH.y, X(x), GRAPH.y + GRAPH.height, 'var(--c-stage-muted)', 0.6, '2 3');
    kit.text(332, 226, 'langkah baca', 'k-muted', 'middle');
    kit.text(332, 240, 'kuning: sel', 'k-muted', 'middle', COLORS.charge);
    kit.text(332, 254, 'biru: jalur bit', 'k-muted', 'middle', COLORS.ram);
    const mv = formatNumber(signal * 1000, 1).replace('-', '−');
    const seen = signal > 0 ? 1 : 0;
    const right = seen === (v.bit === 'one' ? 1 : 0);
    kit.text(12, 18, `Membaca bit ${v.bit === 'one' ? 1 : 0}`, 'k-strong');
    kit.text(388, 18, `sinyal ${mv} mV`, 'k-strong', 'end', clear ? COLORS.good : COLORS.bad);
    kit.text(12, 34, v.bit === 'one' ? `${v.age} ms sejak disegarkan, sel ${volt(stored)} V` : 'sel kosong, 0 V', 'k-text');
    const text = [
      '1. Jalur bit disiapkan di 0,55 V, gerbang tertutup',
      '2. Gerbang dibuka: muatan dibagi, isi sel rusak',
      !clear ? '3. Sinyal terlalu kecil: penguat tidak bisa memastikan' : right ? `3. Penguat memutuskan bit ${seen} dan menulis ulang sel` : `3. Penguat salah membaca bit ${seen}`,
    ][Math.min(2, stageNow < 0 ? 2 : stageNow)];
    kit.text(200, 272, text, 'k-strong', 'middle', stageNow === 0 ? undefined : stageNow === 1 ? COLORS.warn : clear && right ? COLORS.good : COLORS.bad);
    kit.text(200, 288, 'Sangat diperlambat: pembacaan sungguhan hanya puluhan nanodetik.', 'k-muted', 'middle');
    return {
      formulaHtml: `ΔV = (${volt(stored)} − 0,55) × 25 / (25 + ${v.line}) = <b>${mv} mV</b>`,
      items: [
        { label: 'Tegangan sel sebelum dibaca', value: volt(stored), unit: 'V' },
        { label: 'Setelah muatan dibagi', value: formatNumber(met, 3), unit: 'V' },
        { label: 'Beda elektron antara bit 1 penuh dan bit 0', value: formatSci(cellElectrons(DRAM.supply), 1) },
      ],
      note: 'Penguat contoh memerlukan beda paling sedikit 20 mV. Bit 0 dianggap tetap 0 V.',
    };
  };

  const sram = (v: Values, t: number): Readout => {
    const powered = v.power === 'on';
    const shown = 8; // time constants
    const now = Math.min(shown, Math.max(0, t - 1) * 1.6);
    const before = t < 1;
    const { a, b } = before ? { a: DRAM.supply, b: 0 } : sramNodes(v.kick, now, powered);
    const flips = powered && v.kick > mid;
    const settled = Math.abs(a - b) > 0.95 * DRAM.supply;
    view.box([0, 3, 0], [214, 6, 96], COLORS.silicon, { bias: -900 });
    for (const [x, volts, name] of [[-74, a, 'A'], [74, b, 'B']] as const) {
      const share = volts / DRAM.supply;
      if (share > 0.004) view.cylinder([x, 6, 0], 19, 88 * share, '#eab308', { bias: 10 });
      view.cylinder([x, 6, 0], 21, 88, COLORS.glass, { opacity: 0.22, bias: 40, top: 'none' });
      view.label([x, 94, 0], 'k-text', `${name}: ${volt(volts)} V`, { dy: -14, fill: COLORS.charge });
    }
    const wire = (from: number, to: number, y: number, z: number, volts: number) => view.box([(from + to) / 2, y, z], [Math.abs(to - from), 5, 5], voltColor(volts / DRAM.supply));
    // upper inverter reads A and drives B, lower one reads B and drives A
    const live = powered || before;
    const body = live ? '#7c3aed' : '#475569';
    wire(-54, -20, 62, -22, a);
    wire(24, 54, 62, -22, b);
    view.prism([[-20, 80], [-20, 44], [18, 62]], -22, 16, body, { bias: -10 });
    view.ball([22, 62, -22], 4, '#e2e8f0');
    wire(20, 54, 26, 24, b);
    wire(-54, -24, 26, 24, a);
    view.prism([[20, 44], [20, 8], [-18, 26]], 24, 16, body, { bias: 30 });
    view.ball([-22, 26, 24], 4, '#e2e8f0', { bias: 40 });
    view.label([0, 0, 48], 'k-text', live ? 'dua pembalik saling mengunci' : 'pembalik mati', { dy: 2 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, shown, 1.2, 'waktu (× τ)', 'tegangan (V)');
    if (!before) for (const [key, color] of [['a', COLORS.charge], ['b', COLORS.ram]] as const) {
      kit.path(curve(span(0, Math.max(0.01, now), 50).map((x) => [X(x), Y(sramNodes(v.kick, x, powered)[key])])), color, 2.2);
      kit.circle(X(now), Y(key === 'a' ? a : b), 3.5, color, '#0f172a');
    }
    kit.text(332, 240, 'kuning: simpul A', 'k-muted', 'middle', COLORS.charge);
    kit.text(332, 254, 'biru: simpul B', 'k-muted', 'middle', COLORS.ram);
    const kick = formatNumber(v.kick, 1);
    kit.text(12, 18, powered ? `Gangguan ${kick} V pada kedua simpul` : 'Listrik diputus', 'k-strong');
    const now1 = a > b;
    const gone = !powered && !before && a < 0.1;
    kit.text(388, 18, gone ? 'bit hilang' : `bit ${now1 ? 1 : 0}`, 'k-strong', 'end', gone || (settled && !now1) ? COLORS.bad : COLORS.good);
    kit.text(12, 34, 'A tinggi dan B rendah berarti bit 1', 'k-text');
    const text = before ? 'Bit 1 tersimpan tanpa perlu disegarkan' : !powered ? (gone ? 'Tanpa listrik, isi SRAM hilang' : 'Tanpa listrik, tidak ada yang mengisi simpul A') : !settled ? 'Kedua pembalik saling mendorong' : flips ? 'Gangguan melewati tengah: bit berbalik menjadi 0' : 'Pembalik mengembalikan tegangan: bit tetap 1';
    kit.text(200, 272, text, 'k-strong', 'middle', before || (powered && settled && !flips) ? COLORS.good : gone || (settled && powered) ? COLORS.bad : COLORS.warn);
    kit.text(200, 288, 'Sangat diperlambat. τ adalah waktu tanggap satu pembalik.', 'k-muted', 'middle');
    return {
      formulaHtml: powered ? `gangguan ${kick} V ${v.kick > mid ? '&gt;' : '&lt;'} V<sub>DD</sub>/2 = 0,55 V: <b>bit ${flips ? 'berbalik' : 'bertahan'}</b>` : 'V<sub>DD</sub> = 0: <b>bit hilang</b>',
      items: [
        { label: 'Simpul A', value: volt(a), unit: 'V' },
        { label: 'Simpul B', value: volt(b), unit: 'V' },
        { label: 'Transistor tiap bit: SRAM / DRAM', value: '6 / 1' },
      ],
      note: 'Bentuk kurva pembalik adalah contoh yang halus dan setangkup. Gangguan diberikan sama besar pada kedua simpul.',
    };
  };

  const run = runner<Values>({ topic: 'hold', age: 64, leak: 8, line: 150, bit: 'one', kick: 0.4, power: 'on' }, (v) => (v.topic === 'hold' ? 1.3 : 0.6), (v, t) => {
    kit.clear();
    return v.topic === 'hold' ? hold(v, t) : v.topic === 'read' ? read(v, t) : sram(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
