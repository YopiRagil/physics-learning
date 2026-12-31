// Menengah level: waves that fit between mirrors, the difference of two large sums, and the fourth-power law.
import { energies, gapEnergy, lineEnergy, modeEnergy, openEnergy, pressure } from '../../../core/physics/casimir';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { both, clamp, COLORS, END, film, graph, GRAPH, legend, short, si, texts, type Frame } from './view';

interface Values {
  topic: 'fit' | 'sum' | 'closer';
  gap: number; // nm
  half: number; // nm, half a wavelength
  reach: number;
  factor: number;
}

const PER_NM = 0.11; // px
const minus = (x: number, digits: number) => formatFixed(x, digits).replace('-', '−');

function fit({ kit, view, v, time }: Frame<Values>): Readout {
  const ratio = v.gap / v.half;
  const fits = Math.abs(ratio - Math.round(ratio)) < 1e-9;
  const edge = (v.gap / 2) * PER_NM;
  const reach = 108;
  const beat = Math.cos(time * 3);
  const ribbon = (from: number, to: number, start: number, color: string, faint: boolean) => {
    const count = Math.max(8, Math.ceil((to - from) / 2));
    const line = (z: number) => Array.from({ length: count + 1 }, (_, i): Vec3 => {
      const x = from + ((to - from) * i) / count;
      return [x, 24 * beat * Math.sin((Math.PI * (x - start)) / (v.half * PER_NM)), z];
    });
    const [a, b] = [line(-9), line(9)];
    if (!faint) for (let i = 0; i < count; i += 1) view.face([a[i], a[i + 1], b[i + 1], b[i]], color, { opacity: 0.4 });
    view.line(b, color, 2.2, { bias: 20, dash: faint ? '4 3' : undefined });
  };
  view.box([0, -50, 0], [232, 4, 84], COLORS.frame, { bias: -300 });
  ribbon(-reach, -edge - 6, -edge - 6, COLORS.open, false);
  ribbon(edge + 6, reach, edge + 6, COLORS.open, false);
  ribbon(-edge, edge, -edge, fits ? COLORS.wave : COLORS.bad, !fits);
  for (const s of [-1, 1]) view.box([s * (edge + 3), -10, 0], [6, 76, 62], COLORS.mirror, { opacity: 0.62, bias: s > 0 ? 40 : -40 });
  view.label([0, 40, 0], 'k-text', `celah ${formatNumber(v.gap, 0)} nm`, { fill: '#7dd3fc' });
  view.label([0, -50, 42], 'k-muted', 'ungu: ruang di luar, semua gelombang boleh', { dy: 18, fill: '#c4b5fd' });
  view.paint(kit.layer);

  // ladder of allowed half wavelengths: a full column outside, separate steps inside
  const { x, y, width, height } = GRAPH;
  const Y = (nm: number) => y + height * (1 - nm / 1000);
  kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
  for (const mark of [0, 500, 1000]) kit.text(x - 5, Y(mark) + 3.5, formatNumber(mark, 0), 'k-muted', 'end');
  kit.text(388, 54, '½ gelombang (nm)', 'k-muted', 'end');
  kit.rect(x + 58, y, 30, height, '#7c3aed88');
  for (let n = 1; n <= 12; n += 1) kit.line(x + 10, Y(v.gap / n), x + 40, Y(v.gap / n), COLORS.wave, 2);
  kit.line(x, Y(v.half), x + width, Y(v.half), fits ? COLORS.good : COLORS.bad, 1.5, '4 3');
  kit.text(x + 25, y + height + 14, 'di celah', 'k-muted', 'middle');
  kit.text(x + 73, y + height + 14, 'di luar', 'k-muted', 'middle');
  legend(kit, 0, 'garis biru: yang muat');

  const count = Math.round(ratio);
  texts(kit, 'Gelombang yang muat', `${formatNumber(ratio, 2)} setengah gelombang`, `setengah gelombang ${formatNumber(v.half, 0)} nm`, fits ? `Muat: tepat ${count} setengah gelombang, diam di kedua cermin` : v.half > v.gap ? 'Tidak muat: gelombangnya lebih panjang daripada celah' : 'Tidak muat: ujung kanannya tidak diam di cermin', 'Getaran diperlambat dan tingginya hanya gambaran.', fits ? COLORS.good : COLORS.bad);
  return {
    formulaHtml: `a ÷ (λ/2) = ${v.gap} ÷ ${v.half} = <b>${formatNumber(ratio, 2)}</b> ${fits ? '(bilangan bulat, boleh)' : '(bukan bilangan bulat, tidak boleh)'}`,
    items: [
      { label: 'Celah', value: v.gap, unit: 'nm' },
      { label: 'Setengah gelombang terpanjang di celah', value: v.gap, unit: 'nm' },
      { label: 'Yang muat berikutnya', value: `${formatNumber(v.gap / 2, 0)}; ${formatNumber(v.gap / 3, 0)}`, unit: 'nm' },
    ],
    note: 'Digambar hanya gelombang yang tegak lurus cermin. Di ruang tiga dimensi ada juga gelombang miring, dan aturan yang sama berlaku untuk bagian yang tegak lurus.',
  };
}

function sum({ kit, view, v, time }: Frame<Values>): Readout {
  const last = 6 * v.reach;
  const done = time >= END - 1;
  const n = Math.min(last, Math.floor(clamp(time / (END - 1)) * last + 1e-9));
  const all = energies(v.reach);
  const top = modeEnergy(v.reach, v.reach);
  const wide = 206;
  const X = (k: number) => (k / last - 0.5) * wide;
  const H = (k: number) => (72 * modeEnergy(k, v.reach)) / top;
  const base = -44;
  view.box([0, base - 3, 0], [224, 4, 70], COLORS.frame, { bias: -300 });
  for (let k = 1; k <= last; k += 1) {
    const h = H(k);
    if (h > 0.6) view.box([X(k), base + h / 2, 14], [Math.min(9, (0.62 * wide) / last), h, 14], k <= n ? COLORS.wave : '#334155', { bias: 40 });
  }
  const smooth = Array.from({ length: 61 }, (_, i) => (last * i) / 60);
  for (let i = 0; i < 60; i += 1) {
    const [a, b] = [smooth[i], smooth[i + 1]];
    view.face([[X(a), base, -18], [X(b), base, -18], [X(b), base + H(b), -18], [X(a), base + H(a), -18]], b <= n + 1e-9 ? '#7c3aed' : '#3b3357', { bias: -100 });
  }
  view.line(smooth.map((k): Vec3 => [X(k), base + H(k), -18]), '#c4b5fd', 2, { bias: -90 });
  view.label([-wide / 2, base, 35], 'k-muted', 'biru: di celah', { dx: 34, dy: 20, fill: '#7dd3fc' });
  view.label([wide / 2, base, 35], 'k-muted', 'ungu: ruang terbuka', { dx: -56, dy: 20, fill: '#c4b5fd' });
  view.paint(kit.layer);

  const partial = (k: number) => gapEnergy(k, v.reach) - openEnergy(k, v.reach);
  const { X: gx, Y: gy, curve, dot } = graph(kit, [0, last], [-0.06, 0], [[0, '0'], [last, String(last)]], [[-0.06, '−0,06'], [-0.03, '−0,03'], [0, '0']], 'gelombang ke-', 'selisih (πħc/a)');
  kit.line(gx(0), gy(-1 / 24), gx(last), gy(-1 / 24), COLORS.good, 1.2, '4 3');
  kit.path(curve(Array.from({ length: n + 1 }, (_, k) => [k, k ? partial(k) : 0])), COLORS.pull, 2.2);
  dot(n, done ? all.difference : n ? partial(n) : 0);
  legend(kit, 0, 'hijau: −1/24', COLORS.good);

  texts(kit, 'Selisih dua jumlah besar', done ? minus(all.difference, 4) : `gelombang ke-${n}`, `batas halus di sekitar gelombang ke-${v.reach}`, done ? `Selisihnya ${minus(all.difference, 4)}, dekat dengan −1/24 = −0,0417` : 'Menjumlahkan energi di celah dan di ruang terbuka', 'Tinggi batang = energi titik nol tiap gelombang, dikalikan batas halus.', done ? COLORS.good : COLORS.idle);
  return {
    formulaHtml: `${formatFixed(all.inside, 4)} − ${formatFixed(all.open, 4)} = <b>${minus(all.difference, 4)}</b> (satuan πħc/a)`,
    items: [
      { label: 'Jumlah di celah', value: formatFixed(all.inside, 4), unit: 'πħc/a' },
      { label: 'Ruang terbuka sepanjang celah', value: formatFixed(all.open, 4), unit: 'πħc/a' },
      { label: `Energi πħc/24a, celah ${v.gap} nm`, value: `−${formatNumber(lineEnergy(v.gap * 1e-9) * 1000, 1)}`, unit: 'meV' },
    ],
    note: 'Dunia satu dimensi, jadi hanya contoh cara menghitung. Selama penjumlahan, batang terakhir dihitung setengah agar panjang yang dibandingkan sama.',
  };
}

function closer({ kit, view, v, time }: Frame<Values>): Readout {
  const ratio = v.factor ** 4;
  const blocks = Math.floor(ratio + 1e-9);
  const u = clamp(time / (END - 1));
  const shown = Math.floor(u * blocks + 1e-9);
  const [p0, p1] = [pressure(v.gap * 1e-9), pressure((v.gap * 1e-9) / v.factor)];
  view.box([0, -54, 0], [230, 4, 90], COLORS.frame, { bias: -400 });
  const pair = (x: number, gap: number, name: string) => {
    for (const s of [-1, 1]) view.box([x + s * (gap / 2 + 3), 28, 0], [6, 40, 40], COLORS.mirror, { bias: s * 5 });
    view.label([x, 50, 0], 'k-text', name, { dy: -8, fill: '#7dd3fc' });
  };
  pair(-60, 36, `${short(v.gap)} nm`);
  pair(52, 36 / v.factor, `${short(v.gap / v.factor)} nm`);
  view.box([-60, -47, 0], [8, 8, 8], COLORS.pull);
  for (let i = 0; i < shown; i += 1) view.box([52 + ((i % 9) - 4) * 9, -47 + 9 * Math.floor(i / 27), (Math.floor(i / 9) % 3 - 1) * 10], [8, 8, 8], COLORS.pull, { bias: 9 * Math.floor(i / 27) });
  view.label([-60, -54, 45], 'k-muted', '1 balok', { dy: 16 });
  view.label([52, -54, 45], 'k-muted', `${shown} balok`, { dy: 16 });
  view.paint(kit.layer);

  const { curve, dot } = graph(kit, [1, 3], [0, 81], [[1, '1'], [2, '2'], [3, '3']], [[0, '0'], [16, '16'], [81, '81']], 'celah dibagi', 'tarikan (kali)');
  kit.path(curve(Array.from({ length: 41 }, (_, i) => [1 + i / 20, (1 + i / 20) ** 4])), COLORS.pull, 2.4);
  dot(v.factor, ratio);
  legend(kit, 0, 'pangkat empat');

  texts(kit, 'Pangkat empat', `${short(ratio)} kali`, `celah dibagi ${formatNumber(v.factor, 1)}`, v.factor === 1 ? 'Celah sama, tarikan sama' : u < 1 ? 'Menghitung tarikan pada celah yang lebih sempit' : `Celah dibagi ${formatNumber(v.factor, 1)}, tarikan menjadi ${short(ratio)} kali`, 'Satu balok = tarikan pada celah kiri. Pecahan balok tidak digambar.', v.factor === 1 ? COLORS.idle : COLORS.good);
  return {
    formulaHtml: `P = π² ħ c / (240 a⁴) = <b>${both(p1, 'Pa')}</b> pada celah ${short(v.gap / v.factor)} nm`,
    items: [
      { label: 'Tekanan pada celah kiri', value: si(p0, 'Pa')[0], unit: si(p0, 'Pa')[1] },
      { label: 'Tekanan pada celah kanan', value: si(p1, 'Pa')[0], unit: si(p1, 'Pa')[1] },
      { label: 'Perbandingan', value: short(ratio), unit: 'kali' },
    ],
    note: 'Untuk cermin sempurna yang sejajar, dekat suhu nol mutlak. Tekanannya selalu menarik kedua cermin.',
  };
}

export function createScene(host: HTMLElement): Scene<Values> {
  return film<Values>(host, 'Gelombang di antara dua cermin, jumlah energinya, dan tarikan pada celah yang lebih sempit', { cx: 124, cy: 150, scale: 1, yaw: 0.35, pitch: 0.32 }, { topic: 'fit', gap: 600, half: 300, reach: 3, factor: 2 }, (frame) => ({ fit, sum, closer })[frame.v.topic](frame), (v) => v.topic === 'fit');
}
