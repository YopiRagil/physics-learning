// Lanjut level: excited molecules that go dark at random moments, collisions with a quencher, and a crystal whose traps
// empty by heat.
import { decay, escapeRate, QUENCH_CONSTANT, trapGlow, trapLeft } from '../../../core/physics/fluorescence';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, fraction, GRAPH, mixed, scattered, stage } from './view';

interface Values {
  topic: 'decay' | 'quench' | 'trap';
  radiative: number; // 1e8 / s
  dark: number; // 1e8 / s
  quencher: number; // mmol/L = mol/m^3
  depth: number; // eV
  celsius: number;
}

const PLAY = 10; // s
const PACE = 2; // ns per second on screen
const COUNT = 60;
const ORDER = mixed(COUNT);
const [EARLY, LATE] = [0, 5]; // powers of ten of the afterglow time, s
const share = (x: number) => x > 0 && x < 0.001 ? '<0,1%' : `${formatNumber(100 * x, x < 0.1 ? 1 : 0)}%`;
const digits = (x: number) => formatNumber(x, x < 10 ? 2 : x < 100 ? 1 : 0);
const duration = (s: number) => (s < 0.1 ? `${digits(s * 1000)} milidetik` : s < 90 ? `${digits(s)} detik` : s < 5400 ? `${digits(s / 60)} menit` : s < 172800 ? `${digits(s / 3600)} jam` : `${digits(s / 86400)} hari`);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 150, scale: 1, yaw: 0.35, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Molekul tereksitasi yang padam satu per satu, atau elektron yang lepas dari perangkap di dalam kristal', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.45, pitch: [0.1, 0.6] });
  let v: Values = { topic: 'decay', radiative: 2.3, dark: 0.2, quencher: 30, depth: 0.8, celsius: 25 };
  let played: number | null = null;

  const solution = (time: number): Readout => {
    const quench = v.topic === 'quench';
    const bare = decay(v.radiative * 1e8, v.dark * 1e8);
    const now = quench ? decay(v.radiative * 1e8, v.dark * 1e8, v.quencher) : bare;
    const tau = now.lifetime * 1e9; // ns
    const t = time * PACE; // ns
    const size: Vec3 = [150, 104, 78];
    const at = (k: number): Vec3 => { const [a, b, c] = scattered(k + 40); return [(a - 0.5) * (size[0] - 16), (b - 0.5) * (size[1] - 16), (c - 0.5) * (size[2] - 14)]; };
    view.box([0, 0, 0], size, '#1d4ed8', { bias: -400, opacity: 0.22 });
    let left = 0;
    for (let k = 0; k < COUNT; k += 1) {
      const p = at(k);
      const end = -tau * Math.log(1 - (ORDER[k] + 0.5) / COUNT); // ns, k-th quantile of the exponential law
      const pick = fraction((ORDER[k] + 0.5) * 0.618034);
      const way = pick < now.light ? 'light' : pick < now.light + now.heat ? 'heat' : 'quenched';
      const since = (t - end) / PACE; // s on screen
      if (since < 0) { left += 1; view.ball(p, 5, COLORS.glow, { bias: 10 }); } else {
        view.ball(p, 4, '#475569');
        if (since < 0.7) {
          if (way === 'light') { const [a, b] = scattered(k + 200); const angle = 2 * Math.PI * a; view.ball([p[0] + 60 * since * Math.cos(angle), p[1] + 60 * since * Math.sin(angle), p[2] + 40 * since * (b - 0.5)], 2.6, '#bbf7d0', { bias: 120 }); }
          else view.ball(p, 5 + 5 * since, way === 'heat' ? COLORS.heat : COLORS.quencher, { bias: 30, opacity: 1 - since });
        }
      }
    }
    if (quench) for (let k = 0; k < Math.round(v.quencher / 4); k += 1) {
      const [a, b, c] = scattered(k + 700);
      const wave = (phase: number) => Math.abs(2 * fraction(phase + time * 0.13 * (0.7 + a)) - 1) - 0.5;
      view.ball([wave(a) * (size[0] - 14), wave(b) * (size[1] - 14), wave(c) * (size[2] - 14)], 3.4, COLORS.quencher, { bias: 20 });
    }
    view.paint(kit.layer);

    const remain = Math.exp(-t / tau);
    const ratio = now.total / bare.total;
    if (quench) {
      const top = Math.max(2, Math.ceil(decay(v.radiative * 1e8, v.dark * 1e8, 100).total / bare.total));
      const { X, Y } = axes(kit, GRAPH, 100, top, 'pemadam (mmol/L)', 'F₀/F = τ₀/τ');
      kit.line(X(0), Y(1), X(100), Y(decay(v.radiative * 1e8, v.dark * 1e8, 100).total / bare.total), COLORS.quencher, 2.2);
      kit.circle(X(v.quencher), Y(ratio), 4, '#ffffff', '#0f172a');
      kit.text(326, 240, 'garis lurus dari 1', 'k-muted', 'middle');
    } else {
      const { X, Y } = axes(kit, GRAPH, PLAY * PACE, 100, 'waktu (ns)', 'masih menyala (%)');
      const curve = Array.from({ length: 61 }, (_, i) => { const x = (i / 60) * PLAY * PACE; return `${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(100 * Math.exp(-x / tau)).toFixed(1)}`; }).join(' ');
      kit.path(curve, COLORS.glow, 2.2);
      if (tau <= PLAY * PACE) kit.path(`M ${X(0)} ${Y(100 / Math.E)} H ${X(tau)} V ${Y(0)}`, 'var(--c-stage-muted)', 1);
      kit.circle(X(t), Y(100 * remain), 4, '#ffffff', '#0f172a');
      kit.text(326, 240, 'garis tipis: τ, tinggal 37%', 'k-muted', 'middle');
    }
    kit.text(12, 18, `Umur keadaan tereksitasi ${formatFixed(tau, 2)} ns`, 'k-strong');
    kit.text(388, 18, `Φ = ${formatFixed(now.light, 2)}`, 'k-strong', 'end', COLORS.glow);
    kit.text(12, 34, `t = ${formatNumber(t, 1)} ns, masih menyala ${left} dari ${COUNT}`, 'k-text');
    const status = quench
      ? v.quencher === 0 ? 'Tanpa pemadam: umur dan terangnya penuh' : `Pemadam membuat cahaya tinggal ${share(1 / ratio)} dari semula`
      : `${share(now.light)} memancarkan cahaya, ${share(now.heat)} menjadi panas`;
    kit.text(200, 272, status, 'k-strong', 'middle', quench && v.quencher > 0 ? COLORS.quencher : now.light >= 0.5 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Kilat jingga: panas.${quench ? ' Ungu: pemadam.' : ''} 1 detik di layar = ${PACE} ns.`, 'k-muted', 'middle');
    return {
      formulaHtml: quench
        ? `F₀/F = 1 + k<sub>q</sub> τ₀ [Q] = 1 + 7,4×10⁹ × ${formatFixed(bare.lifetime * 1e9, 2)}×10⁻⁹ × ${formatNumber(v.quencher / 1000, 3)} = <b>${formatFixed(ratio, 2)}</b>`
        : `τ = 1/(k<sub>r</sub> + k<sub>nr</sub>) = 1/(${formatNumber(v.radiative + v.dark, 1)}×10⁸ s⁻¹) = <b>${formatFixed(tau, 2)} ns</b>`,
      items: [
        { label: 'Hasil kuantum Φ', value: formatFixed(now.light, 2) },
        { label: 'Bagian menjadi panas', value: share(now.heat) },
        quench ? { label: 'Bagian dipadamkan', value: share(now.quenched) } : { label: 'Rata-rata masih menyala', value: share(remain) },
      ],
      note: quench
        ? `Tetapan pemadaman ${formatSci(QUENCH_CONSTANT * 1000, 1)} L/(mol s) dihitung untuk air 25 °C bila setiap tumbukan memadamkan.`
        : 'Semua molekul dinyalakan bersama oleh satu kilat cahaya pada t = 0. Saat tiap molekul padam disusun supaya tepat mengikuti hukum rata-rata.',
      done: played !== null && played >= PLAY,
    };
  };

  const trap = (time: number): Readout => {
    const rate = escapeRate(v.depth, v.celsius);
    const started = played !== null && time > 0;
    const seconds = started ? 10 ** (EARLY + (LATE - EARLY) * (time / PLAY)) : 0;
    const left = trapLeft(rate, seconds);
    const reference = escapeRate(v.depth, 25);
    const glow = trapGlow(rate, seconds) / reference;
    const [roof, floor] = [44, -66];
    const deep = roof - 78 * v.depth; // height of the trapped electrons
    view.box([0, roof, 0], [156, 3, 64], COLORS.upper, { bias: -200, opacity: 0.75 });
    view.box([0, floor, 0], [156, 5, 64], COLORS.floor, { bias: -300 });
    view.box([62, floor + 7, 0], [18, 9, 30], left < 0.999 && started ? COLORS.glow : '#166534', { bias: 40 });
    const total = 40;
    const jiggle = (v.celsius + 60) / 40;
    for (let k = 0; k < total; k += 1) {
      const x = -68 + (k % 8) * 15;
      const z = -24 + Math.floor(k / 8) * 12;
      view.box([x, deep - 3, z], [9, 1.6, 7], '#64748b', { bias: -20 });
      const place = ORDER[k % COUNT] % total; // which one goes first
      const rank = Array.from({ length: total }, (_, j) => j).filter((j) => ORDER[j] < ORDER[k]).length;
      const goes = (1 / (1 - (rank + 0.5) / total) - 1) / rate; // s, when the store has fallen to this electron's share
      const screen = goes <= 0 ? 0 : ((Math.log10(goes) - EARLY) / (LATE - EARLY)) * PLAY;
      const since = started ? time - screen : -1;
      if (since < 0) {
        const [a] = scattered(k + 31);
        view.ball([x, deep + 2 + jiggle * Math.abs(Math.sin(time * (5 + 3 * a) + place)), z], 3.4, COLORS.electron, { bias: 10 });
      } else if (since < 1.1 && screen >= 0) {
        const u = since / 1.1;
        const p: Vec3 = u < 0.3 ? [x, deep + (roof + 5 - deep) * (u / 0.3), z] : u < 0.7 ? [x + (62 - x) * ((u - 0.3) / 0.4), roof + 5, z * (1 - (u - 0.3) / 0.4)] : [62, roof + 5 + (floor + 14 - roof) * ((u - 0.7) / 0.3), 0];
        view.ball(p, 3.4, COLORS.electron, { bias: 100 });
      } else if (since < 1.9 && screen >= 0) {
        const u = (since - 1.1) / 0.8;
        view.ball([66 + 26 * u, floor + 14 + 30 * u * (scattered(k)[1] + 0.3), 20 * u], 3, '#bbf7d0', { bias: 100, opacity: 1 - 0.6 * u });
      }
    }
    view.label([-78, roof, 32], 'k-muted', 'elektron bebas bergerak', { dx: 2, dy: -34, anchor: 'start' });
    view.label([-78, deep, 32], 'k-muted', 'perangkap', { dx: 2, dy: 16, anchor: 'start' });
    view.label([62, floor, 32], 'k-muted', 'pusat cahaya', { dy: 14, fill: COLORS.glow });
    view.paint(kit.layer);

    // logarithmic afterglow graph
    const [high, low] = [2, -8]; // powers of ten
    const bottom = GRAPH.y + GRAPH.height;
    const X = (power: number) => GRAPH.x + (GRAPH.width * (power - EARLY)) / (LATE - EARLY);
    const Y = (value: number) => GRAPH.y + (GRAPH.height * (high - Math.log10(value))) / (high - low);
    kit.text(256, 54, 'terang (awal di 25 °C = 1)', 'k-muted');
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${bottom} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    for (const [power, name] of [[0, '1'], [-3, '10⁻³'], [-6, '10⁻⁶']] as const) kit.text(GRAPH.x - 4, Y(10 ** power) + 3.5, name, 'k-muted', 'end');
    for (const [s, name] of [[1, '1 dtk'], [60, '1 mnt'], [3600, '1 jam']] as const) kit.text(X(Math.log10(s)), bottom + 14, name, 'k-muted', 'middle');
    const trace = (f: (s: number) => number) => {
      const points = Array.from({ length: 101 }, (_, i) => EARLY + ((LATE - EARLY) * i) / 100).map((p) => [p, f(10 ** p)]).filter(([, y]) => y >= 10 ** low);
      return points.map(([p, y], i) => `${i ? 'L' : 'M'} ${X(p).toFixed(1)} ${Y(y).toFixed(1)}`).join(' ');
    };
    const single = trace((s) => (rate / reference) * Math.exp(-rate * s));
    if (single) kit.path(single, 'var(--c-stage-muted)', 1.4);
    kit.path(trace((s) => trapGlow(rate, s) / reference), COLORS.glow, 2.4);
    if (started && glow >= 10 ** low) kit.circle(X(Math.log10(seconds)), Y(glow), 4, '#ffffff', '#0f172a');
    kit.text(326, 226, 'hijau: perangkap', 'k-text', 'middle', COLORS.glow);
    kit.text(326, 240, 'abu-abu: bila eksponensial', 'k-muted', 'middle');

    kit.text(12, 18, `Perangkap ${formatFixed(v.depth, 2)} eV, ${formatNumber(v.celsius, 0).replace('-', '−')} °C`, 'k-strong');
    kit.text(388, 18, `masih terisi ${share(left)}`, 'k-strong', 'end', COLORS.electron);
    kit.text(12, 34, started ? `${duration(seconds)} setelah lampu mati` : 'lampu baru saja mati', 'k-text');
    const half = 1 / rate;
    const status = half < 1 ? 'Perangkap dangkal: separuhnya kosong sebelum 1 detik' : half > 36000 ? 'Terlalu dalam atau dingin: tersimpan lama, nyalanya redup' : `Separuh simpanan habis dalam ${duration(half)}`;
    kit.text(200, 272, status, 'k-strong', 'middle', half < 1 || half > 36000 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Tiap 1 detik di layar, waktu sebenarnya menjadi 3,2 kali lipat.', 'k-muted', 'middle');
    return {
      formulaHtml: `k = s e<sup>−E/(k<sub>B</sub>T)</sup> = 10¹² × e<sup>−${formatFixed(-Math.log(rate / 1e12), 1)}</sup> = <b>${rate >= 0.01 ? digits(rate) : formatSci(rate, 1)} per detik</b>`,
      items: [
        { label: 'Separuh habis setelah', value: duration(half) },
        { label: 'Masih terisi', value: share(left) },
        { label: 'Terang dibanding awal pada suhu ini', value: left ** 2 >= 0.001 ? share(left ** 2) : formatSci(left ** 2, 1) },
      ],
      note: 'Satu jenis perangkap yang semula penuh, dengan s = 10¹² per detik sebagai nilai contoh. Bahan sungguhan punya banyak kedalaman perangkap sekaligus.',
      done: played !== null && played >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return v.topic === 'trap' ? trap(played ?? 0) : solution(played ?? 0);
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
