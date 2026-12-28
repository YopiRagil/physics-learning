// Lanjut level: electrons that tunnel onto a floating gate, many levels in one cell, and the average access time with a cache.
import { averageAccess, cellStates, FLASH, oxideField, storedElectrons, thresholdShift, tunnelCurrent, WAIT, WINDOW } from '../../../core/physics/computer-memory';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, GRAPH, hash, nano, niceMax, part, runner, span, stage } from './view';

interface Values { topic: 'program' | 'states' | 'average'; gate: number; oxide: number; bits: number; sigma: number; miss: number; penalty: number }

const PLAY = 6; // s on screen for one pulse, one sweep of the read voltage or all the fetches
const TINTS = ['#e2e8f0', '#38bdf8', '#4ade80', '#fde047', '#fb923c', '#f472b6', '#c084fc', '#2dd4bf'];
const FETCHES = 200;

/** Normal deviate from a number between 0 and 1 (Box-Muller with two fixed hashes). */
const normal = (n: number) => Math.sqrt(-2 * Math.log(1 - 0.9999 * hash(n))) * Math.cos(2 * Math.PI * hash(n + 500));

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 218, scale: 1, yaw: 0.35, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Sel flash dengan gerbang terapung, sederet sel dengan banyak tingkat tegangan, atau 200 pengambilan data dengan cache, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.55, pitch: [0.12, 0.55] });

  const program = (v: Values, t: number): Readout => {
    const oxide = v.oxide * 1e-9;
    const decades = Math.log10(FLASH.pulse / FLASH.start);
    const s = clamp(t / PLAY);
    const time = FLASH.start * 10 ** (decades * s);
    const over = s >= 1;
    const shift = thresholdShift(v.gate, oxide, time);
    const field = oxideField(v.gate, oxide, time);
    const electrons = storedElectrons(shift, oxide);
    const final = thresholdShift(v.gate, oxide, FLASH.pulse);
    const thick = 2 + 2.6 * v.oxide; // px
    view.box([0, 10, 0], [196, 20, 78], COLORS.silicon, { bias: -900 });
    for (const x of [-74, 74]) view.box([x, 21, 0], [44, 3, 70], '#15803d', { bias: -300 });
    const width = 92;
    const base = 20;
    view.box([0, base + thick / 2, 0], [width, thick, 62], '#bae6fd', { opacity: 0.7, bias: -100 });
    const floor = base + thick;
    view.box([0, floor + 17, 0], [width, 34, 62], '#475569', { opacity: 0.85 });
    view.box([0, floor + 42, 0], [width, 16, 62], '#bae6fd', { opacity: 0.45, bias: 20 });
    view.box([0, floor + 65, 0], [width, 30, 62], over ? '#64748b' : COLORS.gate, { bias: 40 });
    const shown = Math.round(electrons / 10);
    for (let i = 0; i < shown; i += 1) view.ball([-39 + (i % 14) * 6, floor + 6 + 7 * (Math.floor(i / 14) % 4), 33], 2.8, COLORS.charge, { bias: 200 });
    // the stream follows the current on a logarithmic scale
    const strength = over ? 0 : clamp((Math.log10(tunnelCurrent(field)) - 1) / 5);
    const stream = Math.round(9 * strength);
    for (let i = 0; i < stream; i += 1) {
      const p = part(hash(i) + t * 1.2);
      view.ball([-34 + 68 * hash(i + 30), 14 + (floor - 8) * p, 33], 2.4, COLORS.charge, { bias: 220 });
    }
    view.label([0, floor + 65, 31], 'k-text', over ? '0 V' : `+${v.gate} V`, { dy: 4, fill: '#ffffff' });
    view.label([46, floor + 24, 31], 'k-text', 'gerbang', { dx: 6, dy: -6, anchor: 'start' });
    view.label([46, floor + 24, 31], 'k-text', 'terapung', { dx: 6, dy: 7, anchor: 'start' });
    view.label([46, base + thick / 2, 31], 'k-text', `oksida ${v.oxide} nm`, { dx: 6, dy: 4, anchor: 'start' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 1, 8, 'waktu (µs)', 'ambang naik (V)', false);
    ['0,01', '0,1', '1', '10'].forEach((text, i) => kit.text(X(i / 3), 210, text, 'k-muted', 'middle'));
    const at = (q: number) => thresholdShift(v.gate, oxide, FLASH.start * 10 ** (decades * q));
    kit.path(curve(span(0, 1, 50).map((q) => [X(q), Y(at(q))])), 'var(--c-stage-muted)', 1.4);
    kit.path(curve(span(0, Math.max(0.01, s), 50).map((q) => [X(q), Y(at(q))])), COLORS.charge, 2.4);
    kit.line(X(0), Y(FLASH.written), X(1), Y(FLASH.written), COLORS.good, 1.8, '5 3');
    kit.circle(X(s), Y(shift), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'hijau: batas contoh', 'k-muted', 'middle', COLORS.good);
    kit.text(332, 254, 'terbaca 0, 2 V', 'k-muted', 'middle', COLORS.good);
    const two = formatNumber(shift, 2);
    const done = shift >= FLASH.written;
    kit.text(12, 18, over ? 'Pulsa 10 µs selesai' : `${formatNumber(time * 1e6, 2)} µs dari 10 µs`, 'k-strong');
    kit.text(388, 18, `ambang naik ${two} V`, 'k-strong', 'end', done ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `${formatNumber(electrons, 0)} elektron terkumpul`, 'k-text');
    const text = over ? (done ? 'Terisi: elektron terkurung, sel terbaca sebagai bit 0' : 'Belum cukup: sel masih terbaca sebagai bit 1') : stream === 0 || (time > 1e-7 && electrons < 1) ? 'Medan terlalu lemah: hampir tidak ada yang menerobos' : 'Elektron menerobos oksida ke gerbang terapung';
    kit.text(200, 272, text, 'k-strong', 'middle', over ? (done ? COLORS.good : COLORS.warn) : undefined);
    kit.text(200, 288, '1 bola = 10 elektron. Waktu di layar berjalan logaritmik.', 'k-muted', 'middle');
    return {
      formulaHtml: `ΔV<sub>T</sub> = −Q/C = ${formatNumber(electrons, 0)} × 1,6 × 10⁻¹⁹ C / C<sub>gerbang</sub> = <b>${two} V</b>`,
      items: [
        { label: 'Medan di oksida', value: formatSci(field, 2), unit: 'V/m' },
        { label: 'Rapat arus terobosan J', value: formatSci(tunnelCurrent(field), 1), unit: 'A/m²' },
        { label: 'Kenaikan ambang di akhir pulsa', value: formatNumber(final, 2), unit: 'V' },
      ],
      note: 'Medan dan arus dihitung selama pulsa berlangsung. Medan yang sangat kuat membuat oksida cepat aus.',
    };
  };

  const states = (v: Values, t: number): Readout => {
    const { count, gap, electrons, wrong } = cellStates(v.bits, v.sigma);
    const s = clamp(t / PLAY);
    const range = WINDOW.volts + 1;
    const level = -0.5 + range * s; // read voltage
    const color = (i: number) => TINTS[i % TINTS.length];
    const [columns, rows] = [8, 5];
    const tall = (x: number) => 10 + ((x + 0.5) / range) * 92;
    view.box([0, -3, 0], [208, 6, 128], COLORS.silicon, { bias: -900 });
    let misread = 0;
    for (let i = 0; i < columns * rows; i += 1) {
      const state = Math.floor(hash(i + 200) * count);
      const volts = clamp(state * gap + v.sigma * normal(i + 1), -0.5, WINDOW.volts + 0.5);
      const seen = clamp(Math.round(volts / gap), 0, count - 1);
      const found = level >= volts;
      if (found && seen !== state) misread += 1;
      const at: Vec3 = [((i % columns) - 3.5) * 24, tall(volts) / 2, (Math.floor(i / columns) - 2) * 23];
      view.box(at, [13, tall(volts), 13], color(state), { opacity: found ? 1 : 0.35 });
      if (found && seen !== state) view.ball([at[0], tall(volts) + 6, at[2]], 4, COLORS.bad, { bias: 200 });
    }
    const y = tall(level);
    if (s < 1) view.face([[-104, y, -64], [104, y, -64], [104, y, 64], [-104, y, 64]], '#ffffff', { opacity: 0.16, bias: 60 });
    view.paint(kit.layer);

    const box = GRAPH;
    const X = (x: number) => box.x + ((x + 0.5) / range) * box.width;
    const Y = (q: number) => box.y + box.height * (1 - q);
    kit.path(`M ${box.x} ${box.y} V ${box.y + box.height} H ${box.x + box.width}`, 'var(--c-stage-muted)', 1);
    kit.text(box.x - 20, box.y - 12, 'banyaknya sel', 'k-muted');
    for (const x of [0, 3, 6]) kit.text(X(x), 210, String(x), 'k-muted', 'middle');
    kit.text(332, 224, 'tegangan ambang (V)', 'k-muted', 'middle');
    for (let i = 0; i < count; i += 1) {
      const low = Math.max(-0.5, i * gap - 3.5 * v.sigma);
      const high = Math.min(WINDOW.volts + 0.5, i * gap + 3.5 * v.sigma);
      kit.path(curve(span(low, high, 24).map((x) => [X(x), Y(0.92 * Math.exp(-((x - i * gap) ** 2) / (2 * v.sigma ** 2)))])), color(i), 1.6);
    }
    kit.line(X(level), Y(0), X(level), Y(1), '#ffffff', 1.4);
    kit.text(332, 240, 'putih: tegangan baca', 'k-muted', 'middle');
    const percent = (x: number) => (x < 1e-12 ? 'praktis 0' : x < 1e-4 ? formatSci(x, 1) : `${formatNumber(x * 100, 2)}%`);
    const quality = wrong < 1e-4 ? 'good' : wrong < 1e-2 ? 'warn' : 'bad';
    kit.text(12, 18, `${v.bits} bit tiap sel: ${count} tingkat`, 'k-strong');
    kit.text(388, 18, `salah baca ${percent(wrong)}`, 'k-strong', 'end', COLORS[quality]);
    kit.text(12, 34, `jarak antartingkat ${formatNumber(gap, 2)} V`, 'k-text');
    const text = s < 1 ? 'Tegangan baca naik: sel di bawahnya mulai menghantar' : quality === 'good' ? 'Tingkat terpisah jelas: hampir semua terbaca benar' : quality === 'warn' ? 'Tingkat mulai bersentuhan: perlu koreksi kesalahan' : 'Tingkat bertumpang tindih: banyak sel salah baca';
    kit.text(200, 272, text, 'k-strong', 'middle', s < 1 ? undefined : COLORS[quality]);
    kit.text(200, 288, `Bola merah: salah baca, ${misread} dari 40 sel contoh.`, 'k-muted', 'middle');
    return {
      formulaHtml: `jarak = 6 V / (2<sup>${v.bits}</sup> − 1) = <b>${formatNumber(gap, 2)} V</b>`,
      items: [
        { label: 'Beda elektron antartingkat', value: formatNumber(electrons, 0) },
        { label: 'Sebaran ambang σ', value: formatNumber(v.sigma, 2), unit: 'V' },
        { label: 'Bagian sel yang salah baca', value: percent(wrong) },
      ],
      note: 'Rentang 6 V, jarak yang sama, dan sebaran yang sama di semua tingkat adalah pilihan contoh. 40 sel hanya cuplikan kecil; persentase dihitung dari kurvanya.',
    };
  };

  const average = (v: Values, t: number): Readout => {
    const miss = v.miss / 100;
    const penalty = v.penalty * 1e-9;
    const mean = averageAccess(miss, penalty);
    const misses = Math.round(FETCHES * miss);
    const total = mean * FETCHES;
    const s = clamp(t / PLAY);
    let left = s * total;
    let [done, waiting, passed] = [0, false, 0];
    const [columns, rows] = [20, 10];
    const places = new Set(Array.from({ length: misses }, (_, j) => Math.floor(((j + 0.98 * hash(j + 7)) * FETCHES) / misses)));
    view.box([0, -3, 0], [212, 6, 124], COLORS.ground, { bias: -900 });
    for (let k = 0; k < FETCHES; k += 1) {
      const isMiss = places.has(k);
      const cost = WAIT.cache + (isMiss ? penalty : 0);
      const share = clamp(left / cost);
      left -= cost;
      if (share >= 1 - 1e-6) {
        done += 1;
        if (isMiss) passed += 1;
      } else if (share > 0) waiting = isMiss;
      const height = share > 0 ? Math.max(1.5, cost * share * 0.55e9) : 0.8;
      view.box([((k % columns) - 9.5) * 10.2, height / 2, (Math.floor(k / columns) - 4.5) * 11.6], [7.5, height, 8], share === 0 ? '#64748b' : isMiss ? COLORS.bad : COLORS.good);
    }
    view.paint(kit.layer);

    const top = niceMax(averageAccess(0.2, penalty) * 1e9);
    const { X, Y } = axes(kit, GRAPH, 20, top, 'meleset (%)', 'rata-rata (ns)');
    kit.path(curve([[X(0), Y(1)], [X(20), Y(averageAccess(0.2, penalty) * 1e9)]]), COLORS.ram, 2.2);
    kit.circle(X(v.miss), Y(mean * 1e9), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'hijau: ada di cache', 'k-muted', 'middle', COLORS.good);
    kit.text(332, 254, 'merah: meleset', 'k-muted', 'middle', COLORS.bad);
    const share = (miss * penalty) / mean;
    const percent = formatNumber(share * 100, 0);
    kit.text(12, 18, `${done} dari ${FETCHES} pengambilan`, 'k-strong');
    kit.text(388, 18, `rata-rata ${nano(mean)}`, 'k-strong', 'end', share > 0.5 ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `${nano(s * total)} berlalu, ${passed} kali meleset`, 'k-text');
    const text = s >= 1 ? (misses ? `${percent}% waktunya habis menunggu RAM` : 'Semua ada di cache: tidak menunggu RAM') : waiting ? 'Meleset: prosesor menunggu RAM' : 'Ada di cache: langsung lanjut';
    kit.text(200, 272, text, 'k-strong', 'middle', s >= 1 ? (share > 0.5 ? COLORS.warn : COLORS.good) : waiting ? COLORS.bad : COLORS.good);
    kit.text(200, 288, 'Tinggi balok = waktu tunggu. Diputar dalam 6 detik.', 'k-muted', 'middle');
    return {
      formulaHtml: `t = 1 ns + ${formatNumber(miss, 3)} × ${v.penalty} ns = <b>${nano(mean)}</b>`,
      items: [
        { label: 'Meleset dari 200 pengambilan', value: misses },
        { label: 'Waktu untuk menunggu RAM', value: percent, unit: '%' },
        { label: 'Dibanding bila semua ada di cache', value: formatNumber(mean / WAIT.cache, 1), unit: 'kali' },
      ],
      note: 'Prosesor dianggap diam sampai data tiba. Prosesor sungguhan mengerjakan hal lain sambil menunggu dan memakai beberapa tingkat cache.',
    };
  };

  const run = runner<Values>({ topic: 'program', gate: 18, oxide: 8, bits: 2, sigma: 0.15, miss: 3, penalty: 100 }, () => PLAY * 0.6, (v, t) => {
    kit.clear();
    return v.topic === 'program' ? program(v, t) : v.topic === 'states' ? states(v, t) : average(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
