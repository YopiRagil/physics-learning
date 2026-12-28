// Menengah level: a grating spectrometer with a turning arm, the sodium pair seen by more and more slits, and light through a
// coloured solution.
import { ABSORPTIVITY, absorbance, GASES, gratingShape, lineAngle, readWavelength, resolvingPower, SODIUM, SODIUM_NEEDED, spacing, transmitted } from '../../../core/physics/spectroscopy';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, colorName, fraction, GRAPH, hash, niceMax, stage, waveColor } from './view';

interface Values {
  topic: 'angle' | 'pair' | 'solution';
  perMm: number;
  arm: number; // degrees
  order: number;
  slits: number;
  dye: number; // umol/L
  path: number; // cm
}

const END = 6; // s
const SWEEP = 80; // degrees
const MERCURY = GASES.hg.lines;
const NEAR = 0.15; // degrees, half width of a drawn peak
const FEWEST = 100;
const GREEN = '#4ade80';

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 150, scale: 1, yaw: 0.25, pitch: 0.75 };
  const { kit, view, svg } = stage(host, 'Spektrometer kisi dengan lengan berputar, pasangan garis natrium, atau cahaya yang menembus larutan berwarna', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.3, 1.2] });
  let v: Values = { topic: 'angle', perMm: 600, arm: 19.1, order: 1, slits: 600, dye: 100, path: 1 };
  let played: number | null = null;

  /** Every mercury line in the first three orders with its angle. */
  const peaks = () => [1, 2, 3].flatMap((m) => MERCURY.map((nm) => ({ nm, m, angle: lineAngle(nm, v.perMm, m) }))).filter((p): p is { nm: number; m: number; angle: number } => p.angle !== null && p.angle <= SWEEP);

  const angle = (time: number): Readout => {
    const arm = played === null ? v.arm : (SWEEP * time) / END;
    const list = peaks();
    const near = list.map((p) => ({ ...p, off: Math.abs(p.angle - arm) })).sort((a, b) => a.off - b.off)[0];
    const hit = near && near.off <= NEAR ? near : null;
    const nm = readWavelength(arm, v.perMm, v.order);
    const direct = (deg: number, r: number, y = 0): Vec3 => [-34 + r * Math.cos((deg * Math.PI) / 180), y, 34 - r * Math.sin((deg * Math.PI) / 180)];
    // table with a degree scale
    view.cylinder([-10, -12, 6], 92, 6, '#1e293b', { bias: -300 });
    view.line(Array.from({ length: 41 }, (_, i) => direct(i * 2, 92, -5)), COLORS.metal, 1.4, { bias: -60 });
    for (const deg of [0, 20, 40, 60, 80]) { view.line([direct(deg, 88, -5), direct(deg, 96, -5)], COLORS.idle, 1.4, { bias: -50 }); view.label(direct(deg, 104, -5), 'k-muted', `${deg}°`, { dy: 4 }); }
    view.box([-94, 0, 34], [28, 20, 20], '#475569');
    view.line([[-80, 0, 34], [-34, 0, 34]], '#e0f2fe', 2.4, { bias: 30 });
    view.box([-34, 2, 34], [3, 28, 28], COLORS.glass, { opacity: 0.8, bias: 10 });
    view.line([direct(0, 0), direct(0, 86)], '#e0f2fe', 1.2, { opacity: 0.5 });
    for (const p of list) view.line([direct(p.angle, 0), direct(p.angle, 86)], waveColor(p.nm), p.m === 1 ? 1.5 : 0.9, { opacity: p.m === 1 ? 0.9 : 0.5 });
    // the arm: a tube on a rail
    view.line([direct(arm, 6, -5), direct(arm, 92, -5)], '#cbd5e1', 4, { bias: 5 });
    view.line([direct(arm, 58), direct(arm, 88)], hit ? waveColor(hit.nm) : '#94a3b8', 9, { bias: 40 });
    view.ball(direct(arm, 90), 5, hit ? waveColor(hit.nm) : '#475569', { bias: 60 });
    view.label([-94, 10, 34], 'k-muted', 'lampu raksa', { dx: 6, dy: 32 });
    view.label([-34, 16, 34], 'k-muted', 'kisi', { dy: -12 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, SWEEP, 1, 'sudut lengan (°)', 'cahaya yang masuk', true);
    kit.rect(GRAPH.x - 20, GRAPH.y - 6, 18, 80, 'var(--c-stage)', 'none', 0); // no scale: relative brightness only
    const until = played === null ? SWEEP : arm;
    for (const p of list) if (p.angle <= until) kit.line(X(p.angle), Y(0), X(p.angle), Y([0, 0.9, 0.5, 0.3][p.m]), waveColor(p.nm), 1.6);
    kit.line(X(arm), GRAPH.y, X(arm), Y(0), '#ffffff', 1, '3 3');
    kit.circle(X(arm), Y(0), 3.5, '#ffffff', '#0f172a');
    kit.text(330, 240, 'paling tinggi: orde 1', 'k-muted', 'middle');

    kit.text(12, 18, `Lengan di ${formatFixed(arm, 1)}°`, 'k-strong');
    kit.text(388, 18, `terbaca ${formatNumber(nm, 0)} nm`, 'k-strong', 'end', hit ? waveColor(hit.nm) : COLORS.idle);
    kit.text(12, 34, `kisi ${formatNumber(v.perMm, 0)} garis/mm, dibaca sebagai orde ${v.order}`, 'k-text');
    kit.text(200, 272, !hit ? 'Tidak ada garis di sudut ini' : hit.m === v.order ? `Garis ${colorName(hit.nm)} ${formatNumber(hit.nm, 0)} nm, orde ${hit.m}` : `Salah orde: ini garis ${colorName(hit.nm)} ${formatNumber(hit.nm, 0)} nm, orde ${hit.m}`, 'k-strong', 'middle', !hit ? COLORS.idle : hit.m === v.order ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Tinggi garis di grafik hanya gambaran, bukan terang sebenarnya.', 'k-muted', 'middle');
    return {
      formulaHtml: `λ = d sin θ / m = ${formatNumber(spacing(v.perMm), 0)} nm × sin ${formatFixed(arm, 1)}° / ${v.order} = <b>${formatNumber(nm, 0)} nm</b>`,
      items: [
        { label: 'Jarak antargaris d', value: formatNumber(spacing(v.perMm), 0), unit: 'nm' },
        { label: 'Panjang gelombang terbaca', value: formatNumber(nm, 0), unit: 'nm' },
        { label: 'Orde yang dianggap', value: v.order },
      ],
      note: 'Cahaya datang tegak lurus kisi. Orde di atas 3 tidak digambar.',
    };
  };

  const pair = (time: number): Readout => {
    const slits = played === null ? v.slits : Math.round(Math.min(v.slits, FEWEST + ((v.slits - FEWEST) * time) / (END - 1)));
    const power = resolvingPower(v.order, slits);
    const apart = power >= SODIUM_NEEDED;
    const [first, last] = [588.3, 590.3];
    const light = (nm: number) => SODIUM.reduce((sum, centre) => sum + gratingShape(nm, centre, power), 0);
    const grid = Array.from({ length: 101 }, (_, i) => first + (i / 100) * (last - first));
    const top = Math.max(...grid.map(light));
    // grating with its lit part, lens-free beam to a zoomed screen
    view.box([0, -52, 6], [220, 5, 96], '#1e293b', { bias: -400 });
    view.box([-60, -10, 0], [4, 78, 84], '#334155', { bias: -20 });
    const lit = 78 * (slits / 2000);
    const bars = Math.max(2, Math.round(slits / 60));
    for (let i = 0; i < bars; i += 1) { const z = -lit / 2 + ((i + 0.5) * lit) / bars; view.line([[-57.5, -40, z], [-57.5, 20, z]], '#fde047', 1, { bias: 40 }); }
    for (const z of [-lit / 2, lit / 2]) view.line([[-106, -10, z], [-57, -10, z]], '#fde047', 1.6, { opacity: 0.7, bias: 30 });
    for (const z of [-lit / 2, lit / 2]) view.line([[-57, -10, z], [78, -10, 0]], '#fde047', 1.2, { opacity: 0.45, bias: 30 });
    if (played !== null) for (let k = 0; k < 10; k += 1) { const u = fraction(time * 0.5 + k / 10); const z = lit * (hash(k) - 0.5); view.ball(u < 0.3 ? [-106 + 163 * u, -10, z] : [-57 + ((u - 0.3) / 0.7) * 135, -10, z * (1 - (u - 0.3) / 0.7)], 2.2, '#fde047', { bias: 80 }); }
    view.box([82, -10, 0], [4, 78, 92], '#0b1220', { bias: -30 });
    for (let i = 0; i < 56; i += 1) {
      const nm = first + ((i + 0.5) / 56) * (last - first);
      const z = 42 - (i / 56) * 84;
      view.face([[79.5, -44, z], [79.5, 24, z], [79.5, 24, z - 1.6], [79.5, -44, z - 1.6]], '#fde047', { opacity: Number((light(nm) / top).toFixed(3)), bias: 20, stroke: 'none' });
    }
    view.label([-60, 29, 0], 'k-muted', 'kisi', { dy: -10 });
    view.label([82, 38, 0], 'k-muted', 'layar, diperbesar', { dy: -10 });
    view.paint(kit.layer);

    const X = (nm: number) => GRAPH.x + ((nm - first) / (last - first)) * GRAPH.width;
    const Y = (value: number) => GRAPH.y + GRAPH.height - (value / top) * (GRAPH.height - 10);
    kit.text(256, 54, 'terang di layar', 'k-muted');
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    for (const nm of [589, 590]) kit.text(X(nm), GRAPH.y + GRAPH.height + 14, String(nm), 'k-muted', 'middle');
    kit.text(330, GRAPH.y + GRAPH.height + 28, 'panjang gelombang (nm)', 'k-muted', 'middle');
    const curve = (f: (nm: number) => number) => grid.map((nm, i) => `${i ? 'L' : 'M'} ${X(nm).toFixed(1)} ${Y(f(nm)).toFixed(1)}`).join(' ');
    for (const centre of SODIUM) kit.path(curve((nm) => gratingShape(nm, centre, power)), COLORS.metal, 1);
    kit.path(curve(light), '#fde047', 2.2);
    kit.text(330, 240, 'abu-abu: tiap garis', 'k-muted', 'middle');

    kit.text(12, 18, `Daya pisah R = ${formatNumber(power, 0)}`, 'k-strong');
    kit.text(388, 18, `perlu ${formatNumber(SODIUM_NEEDED, 0)}`, 'k-strong', 'end', COLORS.hot);
    kit.text(12, 34, `${formatNumber(slits, 0)} celah disinari, orde ${v.order}`, 'k-text');
    kit.text(200, 272, apart ? 'Dua garis natrium terpisah' : 'Dua garis natrium masih tampak satu', 'k-strong', 'middle', apart ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Kedua garis digambar sama terang. Kuning di kisi: bagian yang disinari.', 'k-muted', 'middle');
    return {
      formulaHtml: `R = m N = ${v.order} × ${formatNumber(slits, 0)} = <b>${formatNumber(power, 0)}</b>; perlu λ / Δλ = 589,3 / 0,597 = <b>${formatNumber(SODIUM_NEEDED, 0)}</b>`,
      items: [
        { label: 'Daya pisah kisi', value: formatNumber(power, 0) },
        { label: 'Selisih terkecil yang terpisah', value: formatFixed(589.2935 / power, 2), unit: 'nm' },
        { label: 'Jarak dua garis natrium', value: '0,60', unit: 'nm' },
      ],
      note: 'Batasnya syarat Rayleigh. Lebar celah masuk dan cacat kisi tidak dihitung.',
    };
  };

  const solution = (time: number): Readout => {
    const a = absorbance(v.dye, v.path);
    const share = transmitted(a);
    const long = 22 * v.path;
    const [left, right] = [-long / 2, long / 2];
    view.box([0, -42, 0], [216, 5, 80], '#1e293b', { bias: -400 });
    view.box([-94, -10, 0], [26, 34, 30], '#475569');
    view.box([0, -8, 0], [long, 62, 40], '#e11d48', { opacity: Math.min(0.8, 0.08 + v.dye / 420), bias: 10 });
    view.box([0, -8, 0], [long + 4, 64, 44], COLORS.glass, { opacity: 0.18, bias: 20 });
    view.box([96, -10, 0], [12, 40, 34], '#0f172a');
    // the beam grows thinner by equal factors per slice
    const pieces = 12;
    view.line([[-80, -8, 0], [left, -8, 0]], GREEN, 8, { opacity: 0.8, bias: 40 });
    for (let i = 0; i < pieces; i += 1) view.line([[left + (long * i) / pieces, -8, 0], [left + (long * (i + 1)) / pieces, -8, 0]], GREEN, 8 * transmitted((a * (i + 0.5)) / pieces), { opacity: 0.8, bias: 40 });
    view.line([[right, -8, 0], [90, -8, 0]], GREEN, Math.max(0.3, 8 * share), { opacity: 0.8, bias: 40 });
    const total = 40;
    for (let k = 0; k < total && played !== null; k += 1) {
      const u = fraction(time * 0.4 + k * 0.618);
      const reach = -Math.log10(Math.max(1e-9, 1 - ((((k * 17) % total) + 0.5) / total))); // absorbance this photon survives
      const x = -80 + 170 * u;
      if (a > 0 && x > left && ((x - left) / long) * a > reach) continue;
      view.ball([x, -8 + 22 * (hash(k) - 0.5), 24 * (hash(k + 50) - 0.5)], 2.3, GREEN, { bias: 70 });
    }
    view.label([-94, 8, 0], 'k-muted', 'lampu hijau', { dy: -12 });
    view.label([96, 10, 0], 'k-muted', 'sensor', { dy: -12 });
    view.label([0, 24, 0], 'k-muted', `larutan ${formatNumber(v.path, 1)} cm`, { dy: -14 });
    view.paint(kit.layer);

    const most = niceMax(absorbance(300, v.path));
    const { X, Y } = axes(kit, GRAPH, 300, most, 'kepekatan (µmol/L)', 'serapan A');
    kit.line(X(0), Y(0), X(300), Y(absorbance(300, v.path)), '#f43f5e', 2.2);
    kit.line(X(v.dye), Y(0), X(v.dye), Y(a), COLORS.metal, 1, '3 3');
    kit.circle(X(v.dye), Y(a), 4, '#ffffff', '#0f172a');
    kit.text(330, 240, 'hubungannya lurus', 'k-muted', 'middle');
    const percent = 100 * share;
    const shown = percent < 0.01 ? '< 0,01' : formatNumber(percent, percent < 1 ? 2 : percent < 10 ? 1 : 0);
    kit.text(12, 18, `Serapan A = ${formatFixed(a, 2)}`, 'k-strong');
    kit.text(388, 18, `lolos ${shown}%`, 'k-strong', 'end', GREEN);
    kit.text(12, 34, `zat merah ${formatNumber(v.dye, 0)} µmol/L, tebal ${formatNumber(v.path, 1)} cm`, 'k-text');
    kit.text(200, 272, v.dye === 0 ? 'Tanpa zat warna: semua cahaya lolos' : a > 2 ? 'Hampir gelap: sulit dibaca dengan teliti' : 'Cahaya berkurang dengan perbandingan yang sama', 'k-strong', 'middle', a > 2 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Tebal garis hijau sebanding dengan cahaya yang tersisa.', 'k-muted', 'middle');
    return {
      formulaHtml: `A = ε c l = ${formatNumber(ABSORPTIVITY, 0)} × ${formatNumber(v.dye, 0)} × 10⁻⁶ × ${formatNumber(v.path, 1)} = <b>${formatFixed(a, 2)}</b>`,
      items: [
        { label: 'Serapan A', value: formatFixed(a, 2) },
        { label: 'Cahaya yang lolos', value: shown, unit: '%' },
        { label: 'Daya serap molar ε (contoh)', value: formatNumber(ABSORPTIVITY, 0), unit: 'L/(mol cm)' },
      ],
      note: 'Berlaku untuk larutan encer dan cahaya satu warna. Pantulan di dinding wadah tidak dihitung.',
    };
  };

  const draw = (): Readout => {
    const time = played ?? 0;
    kit.clear();
    const readout = v.topic === 'angle' ? angle(time) : v.topic === 'pair' ? pair(time) : solution(time);
    return { ...readout, done: played !== null && played >= END };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= END) played = 0;
      played = Math.min(END, played + dt);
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
