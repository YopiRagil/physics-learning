// Menengah level: signals that race the clock through a chain of gates, and program time as the volume of a box.
import { caught, maxClock, pathTime, periodPs, programTime, REGISTER } from '../../../core/physics/processor-speed';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, chip, clamp, COLORS, curve, DATA, GRAPH, niceMax, runner, span, stage } from './view';

interface Values { topic: 'path' | 'program'; clock: number; gates: number; delay: number; count: number; cpi: number }

const PACE = 100; // ps per second on screen: slowed ten billion times
const TOP = 8; // GHz, top of the graph
const ROW = 10; // gates per row

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 132, cy: 160, scale: 0.92, yaw: 0.3, pitch: 0.62 };
  const { kit, view, svg } = stage(host, 'Sinyal yang berlomba dengan detak melewati deretan gerbang, atau waktu program sebagai isi balok, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.4, pitch: [0.3, 0.9] });

  const path = (v: Values, t: number): Readout => {
    const T = periodPs(v.clock);
    const need = pathTime(v.gates, v.delay);
    const state = caught(v.clock, v.gates, v.delay);
    const now = t * PACE;
    const cycle = Math.floor(now / T + 1e-9);
    /** Number of the newest data that has passed a point `late` ps after the sending register was told to send. */
    const passed = (late: number, at = now) => Math.floor((at - late) / T + 1e-9);
    const paint = (n: number) => (n < 0 ? COLORS.gate : DATA[n % DATA.length]);
    chip(view, 214, 128);
    const short = Math.ceil(v.gates / 2);
    const chain = (count: number, z0: number, rows: number, color: string) => {
      const spot = (i: number): Vec3 => {
        const row = Math.floor(i / ROW);
        const col = i % ROW;
        return [(row % 2 ? 1 : -1) * (74 - col * 16.4), 5, z0 + row * 22];
      };
      const start: Vec3 = [-94, 5, z0];
      const finish: Vec3 = [94, 5, z0 + (rows - 1) * 22];
      const last = spot(count - 1);
      const way: Vec3[] = [start, ...Array.from({ length: count }, (_, i) => spot(i))];
      if (Math.floor((count - 1) / ROW) % 2) way.push([last[0], 5, last[2] + 11], [94, 5, last[2] + 11]);
      way.push([94, 5, last[2]], finish);
      view.line(way, color, 1.4, { bias: -300 });
      for (let i = 0; i < count; i += 1) {
        const [x, , z] = spot(i);
        const flip = Math.floor(i / ROW) % 2 ? -1 : 1;
        view.prism([[x - 5.5 * flip, 0], [x + 5.5 * flip, 5], [x - 5.5 * flip, 10]], z, 11, paint(passed(REGISTER.out + (i + 1) * v.delay)));
      }
    };
    chain(short, -46, 1 + Math.floor((short - 1) / ROW), '#64748b');
    chain(v.gates, 2, 1 + Math.floor((v.gates - 1) / ROW), '#e2e8f0');
    // registers: the sender shows the data it was given, the receiver what it caught at the last tick
    const sent = passed(REGISTER.out);
    const wanted = cycle - 1;
    const got = passed(REGISTER.out + v.gates * v.delay, cycle * T);
    view.box([-100, 11, -2], [10, 22, 112], sent < 0 ? COLORS.register : paint(sent), { bias: 40 });
    view.box([100, 11, -2], [10, 22, 112], wanted < 0 ? COLORS.register : state === 'unsure' ? '#cbd5e1' : paint(got), { bias: 40 });
    view.label([-94, 0, 54], 'k-text', 'pengirim', { dy: 20 });
    view.label([94, 22, -52], 'k-text', 'penerima', { dy: -8 });
    view.label([-10, 5, -46], 'k-muted', `jalur pendek ${short} gerbang`, { dy: -14 });
    view.label([-4, 5, 2], 'k-text', `jalur terpanjang ${v.gates} gerbang`, { dy: -14 });
    view.paint(kit.layer);

    // the time budget of one tick, front and centre
    const [x0, wide] = [16, 226];
    const full = Math.max(T, need);
    const px = (ps: number) => x0 + (ps / full) * wide;
    const y = 246;
    kit.rect(x0, y, (REGISTER.out / full) * wide, 9, COLORS.register, 'none', 0);
    kit.rect(px(REGISTER.out), y, ((v.gates * v.delay) / full) * wide, 9, '#e2e8f0', 'none', 0);
    kit.rect(px(need - REGISTER.setup), y, (REGISTER.setup / full) * wide, 9, COLORS.setup, 'none', 0);
    kit.line(px(T), y - 5, px(T), y + 13, COLORS.mark, 2.5);
    kit.line(px(Math.min(now - cycle * T, full)), y - 3, px(Math.min(now - cycle * T, full)), y + 12, '#ffffff', 1.2);

    const { X, Y } = axes(kit, GRAPH, 30, TOP, 'banyak gerbang', 'GHz tertinggi');
    kit.path(curve(span(1, 30).map((n): [number, number] => [n, maxClock(n, v.delay)]).filter(([, f]) => f <= TOP).map(([n, f]) => [X(n), Y(f)])), COLORS.good, 2.2);
    const color = state === 'right' ? COLORS.good : state === 'unsure' ? COLORS.warn : COLORS.bad;
    kit.circle(X(v.gates), Y(v.clock), 4.5, color, '#0f172a');
    kit.text(332, 240, 'titik di atas garis:', 'k-muted', 'middle');
    kit.text(332, 254, 'detak terlalu cepat', 'k-muted', 'middle');
    const ps = (x: number) => formatNumber(x, 0);
    const best = maxClock(v.gates, v.delay);
    const cap = formatNumber(best, 2);
    kit.text(12, 18, `Detak ${formatNumber(v.clock, 1)} GHz: ${ps(T)} ps`, 'k-strong');
    kit.text(388, 18, `batas ${cap} GHz`, 'k-strong', 'end', color);
    kit.text(12, 34, wanted < 0 ? 'Data pertama baru berangkat' : state === 'unsure' ? `penerima: tidak pasti, seharusnya data ${wanted + 1}` : `penerima: ${got < 0 ? 'masih kosong' : `data ${got + 1}`}, seharusnya data ${wanted + 1}`, 'k-text');
    kit.text(200, 272, state === 'right' ? 'Data tiba sebelum detak berikutnya: hasil benar' : state === 'unsure' ? 'Data tiba terlalu mepet: hasilnya tidak pasti' : 'Detak terlalu cepat: yang tersimpan bukan data baru', 'k-strong', 'middle', color);
    kit.text(200, 288, 'Batang: ungu kirim, putih gerbang, merah muda siap, kuning detak.', 'k-muted', 'middle');
    return {
      formulaHtml: `T ≥ ${REGISTER.out} + ${v.gates} × ${v.delay} + ${REGISTER.setup} = ${ps(need)} ps, f<sub>maks</sub> = 1/T = <b>${cap} GHz</b>`,
      items: [
        { label: 'Waktu yang tersedia, satu detak', value: ps(T), unit: 'ps' },
        { label: 'Waktu yang diperlukan', value: ps(need), unit: 'ps' },
        { label: T >= need ? 'Sisa waktu' : 'Kurang waktu', value: ps(Math.abs(T - need)), unit: 'ps' },
      ],
      note: 'Diperlambat 10 miliar kali. Tunda gerbang dan register adalah angka contoh. Tunda kabel tidak dihitung (lihat modul Kabel di Dalam Cip).',
    };
  };

  const program = (v: Values, t: number): Readout => {
    const total = programTime(v.count, v.cpi, v.clock);
    const passed = Math.min(total, t);
    const part = clamp(passed / total);
    const over = part >= 1;
    // the volume of the box is the time: instructions × ticks per instruction × length of a tick
    const [W, H, D] = [v.count * 17, v.cpi * 21, 120 / v.clock];
    view.box([0, -3, 0], [214, 6, 150], COLORS.chip, { bias: -900 });
    const left = -90;
    const front = 50;
    const z = front - D / 2;
    if (part > 0) view.box([left + (W * part) / 2, H / 2, z], [W * part, H, D], COLORS.b);
    if (part < 1) view.box([left + W * part + (W * (1 - part)) / 2, H / 2, z], [W * (1 - part), H, D], '#64748b', { opacity: 0.55 });
    view.label([left + W / 2, 0, front], 'k-text', `${v.count} miliar perintah`, { dy: 16 });
    view.label([left, H, front], 'k-text', `${formatNumber(v.cpi, 2)} detak`, { dy: -20, anchor: 'start' });
    view.label([left + W, 0, z], 'k-text', `${formatNumber(periodPs(v.clock), 0)} ps`, { dx: 8, dy: 6, anchor: 'start' });
    view.paint(kit.layer);

    const top = niceMax(programTime(v.count, v.cpi, 1));
    const { X, Y } = axes(kit, GRAPH, 6, top, 'detak (GHz)', 'waktu (detik)');
    kit.path(curve(span(1, 6).map((f) => [X(f), Y(programTime(v.count, v.cpi, f))])), COLORS.b, 2.2);
    kit.circle(X(v.clock), Y(total), 4.5, '#ffffff', '#0f172a');
    const s = formatNumber(total, 2);
    kit.text(12, 18, `Program selesai dalam ${s} detik`, 'k-strong');
    kit.text(388, 18, `${formatNumber(v.clock, 1)} GHz`, 'k-strong', 'end', COLORS.mark);
    kit.text(12, 34, `${formatNumber(passed, 2)} detik berlalu, ${formatNumber(v.count * part, 1)} miliar perintah selesai`, 'k-text');
    kit.text(200, 272, over ? 'Program selesai' : 'Isi balok = waktu. Bagian biru sudah dikerjakan', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Waktu di layar sama dengan waktu sungguhan.', 'k-muted', 'middle');
    return {
      formulaHtml: `waktu = perintah × CPI ÷ f = ${v.count} × ${formatNumber(v.cpi, 2)} ÷ ${formatNumber(v.clock, 1)} = <b>${s} detik</b>`,
      items: [
        { label: 'Perintah per detik', value: formatNumber(v.clock / v.cpi, 2), unit: 'miliar' },
        { label: 'Banyak detak seluruhnya', value: formatNumber(v.count * v.cpi, 2), unit: 'miliar' },
        { label: 'Lama satu detak', value: formatNumber(periodPs(v.clock), 0), unit: 'ps' },
      ],
      note: 'CPI adalah rata-rata detak per perintah, di sini angka contoh. Nilainya berubah menurut program, rancangan prosesor, dan lamanya menunggu memori.',
    };
  };

  const run = runner<Values>({ topic: 'path', clock: 3, gates: 12, delay: 15, count: 6, cpi: 1.5 }, (v) => (v.topic === 'path' ? (periodPs(v.clock) * 1.45) / PACE : programTime(v.count, v.cpi, v.clock) * 0.4), (v, t) => {
    kit.clear();
    return v.topic === 'path' ? path(v, t) : program(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
