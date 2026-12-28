// Menengah level: directions of superparamagnetic grains in a field (Langevin), and a comparison with an ordinary magnet.
import { alignment, bulkBranch, directionCosine, langevin, moment } from '../../../core/physics/magnetic-nanoparticles';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, GRAPH, hash, runner, span, stage } from './view';

interface Values { topic: 'curve' | 'off'; field: number; size: number; temperature: number }

const STEP = 0.8; // s between two new directions
const CYCLE = 10; // s for one sweep of the field
const SWEEP = 200; // mT

/** Directions of `count` grains at time t: every step a new sample of the Boltzmann distribution, one grain per equal share. */
function directions(count: number, x: number, t: number): Vec3[] {
  const sample = (step: number): Vec3[] => {
    const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => hash(a * 7.3 + step * 31) - hash(b * 7.3 + step * 31));
    const list: Vec3[] = [];
    order.forEach((grain, rank) => {
      const c = directionCosine(x, (rank + 0.5) / count);
      const s = Math.sqrt(1 - c * c);
      const a = 2 * Math.PI * hash(grain * 3.1 + step * 17);
      list[grain] = [s * Math.cos(a), c, s * Math.sin(a)];
    });
    return list;
  };
  const step = Math.floor(t / STEP);
  const mix = clamp((t / STEP - step) / 0.35);
  const [from, to] = [sample(step), sample(step + 1)];
  return from.map((a, i) => {
    const p = a.map((q, k) => q + (to[i][k] - q) * mix);
    const size = Math.hypot(p[0], p[1], p[2]) || 1;
    return [p[0] / size, p[1] / size, p[2] / size];
  });
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 216, scale: 1, yaw: 0.35, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Butir nano dengan panah arah magnetnya di dalam medan, atau dibandingkan dengan magnet biasa, dan grafik kemagnetannya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.55, pitch: [0.1, 0.55] });
  const share = (v: Values, mT: number) => langevin(alignment(v.size * 1e-9, mT / 1000, v.temperature));
  const grain = (at: Vec3, dir: Vec3, radius: number, length: number) => {
    view.ball(at, radius, COLORS.grain);
    const tip = (k: number): Vec3 => [at[0] + k * dir[0], at[1] + k * dir[1], at[2] + k * dir[2]];
    view.arrow(tip(-length), tip(length), COLORS.arrow, 2.4, { bias: 12 });
  };
  const percent = (m: number) => (m !== 0 && Math.abs(m) < 0.001 ? 'kurang dari 0,1%' : `${formatNumber(m * 100, 1)}%`);

  const single = (v: Values, t: number): Readout => {
    const size = v.size * 1e-9;
    const x = alignment(size, v.field / 1000, v.temperature);
    const m = langevin(x);
    view.box([0, -4, 0], [200, 8, 70], COLORS.base, { bias: -900 });
    const list = directions(24, x, t);
    const radius = 2.5 + 0.3 * v.size;
    list.forEach((dir, i) => grain([((i % 6) - 2.5) * 29, 18 + 32 * Math.floor(i / 6), 24 * (hash(i + 5) - 0.5)], dir, radius, 13));
    if (v.field > 0) for (const z of [-20, 20]) view.arrow([-100, 6, z], [-100, 6 + 20 + 0.45 * v.field, z], COLORS.field, 3.5, { bias: 40 });
    if (v.field > 0) view.label([-100, 26 + 0.45 * v.field, 0], 'k-text', 'medan', { dy: -10, fill: COLORS.field });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, SWEEP, 1, 'medan luar (mT)', 'magnetisasi / jenuh');
    kit.path(curve(span(0, SWEEP, 60).map((b) => [X(b), Y(share(v, b))])), COLORS.arrow, 2.4);
    kit.path(curve(span(0, SWEEP, 60).map((b) => [X(b), Y(langevin(alignment(5e-9, b / 1000, v.temperature)))])), 'var(--c-stage-muted)', 1.2);
    kit.path(curve(span(0, SWEEP, 60).map((b) => [X(b), Y(langevin(alignment(20e-9, b / 1000, v.temperature)))])), 'var(--c-stage-muted)', 1.2);
    kit.circle(X(v.field), Y(m), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'abu: 5 nm (bawah),', 'k-muted', 'middle');
    kit.text(332, 254, '20 nm (atas)', 'k-muted', 'middle');
    const [status, tone] = v.field === 0 ? ['Tanpa medan: arahnya acak dan saling meniadakan', undefined]
      : x < 1 ? ['Dorongan panas menang: arahnya hampir acak', COLORS.warn]
        : m < 0.8 ? ['Medan mulai menang: sebagian panah searah', COLORS.arrow]
          : ['Medan menang: hampir semua panah searah', COLORS.good];
    kit.text(12, 18, `Magnetisasi ${percent(m)} dari jenuh`, 'k-strong');
    kit.text(388, 18, `x = ${formatNumber(x, 2)}`, 'k-strong', 'end', COLORS.arrow);
    kit.text(12, 34, `butir ${v.size} nm, ${v.field} mT, ${v.temperature} K`, 'k-text');
    kit.text(200, 272, status as string, 'k-strong', 'middle', tone);
    kit.text(200, 288, 'Panah: arah kutub utara tiap butir. Laju perubahannya hanya gambaran.', 'k-muted', 'middle');
    return {
      formulaHtml: v.field > 0 ? `M/M<sub>s</sub> = coth ${formatNumber(x, 2)} − 1/${formatNumber(x, 2)} = <b>${formatNumber(m, 3)}</b>` : 'x = 0, jadi M/M<sub>s</sub> = <b>0</b>',
      items: [
        { label: 'Momen magnet satu butir m', value: formatSci(moment(size), 2), unit: 'A·m²' },
        { label: 'x = energi magnet / energi panas', value: formatNumber(x, 2) },
        { label: 'M / Mₛ', value: formatNumber(m, 3) },
      ],
      note: 'Butir dianggap tidak saling memengaruhi. Medan di sini berarti μ₀H.',
    };
  };

  const compare = (v: Values, t: number): Readout => {
    const angle = (2 * Math.PI * t) / CYCLE;
    const field = SWEEP * Math.cos(angle);
    const falling = Math.sin(angle) >= 0;
    const bulk = bulkBranch(field / 1000, falling);
    const nano = share(v, field);
    view.box([0, -4, 0], [214, 8, 78], COLORS.base, { bias: -900 });
    const arrowUp = (x: number, y: number, z: number, m: number, reach: number) => {
      if (Math.abs(m) > 0.03) view.arrow([x, y - m * reach, z], [x, y + m * reach, z], COLORS.arrow, 5, { bias: 200 });
    };
    view.box([-58, 46, 0], [58, 92, 40], '#94a3b8', { bias: -50 });
    arrowUp(-58, 46, 21, bulk, 38);
    const list = directions(16, alignment(v.size * 1e-9, field / 1000, v.temperature), t);
    list.forEach((dir, i) => grain([26 + (i % 4) * 22, 12 + 23 * Math.floor(i / 4), 20 * (hash(i + 5) - 0.5)], dir, 5.5, 10));
    const h = 0.17 * field;
    if (Math.abs(h) > 3) view.arrow([-2, 46 - h, 10], [-2, 46 + h, 10], COLORS.field, 4, { bias: 100 });
    view.label([-58, 92, 0], 'k-text', 'magnet biasa', { dy: -20 });
    view.label([60, 92, 0], 'k-text', `butir ${v.size} nm`, { dy: -20 });
    view.paint(kit.layer);

    const box = GRAPH;
    const X = (b: number) => box.x + (0.5 + b / (2 * SWEEP)) * box.width;
    const Y = (m: number) => box.y + box.height * (0.5 - m / 2.1);
    kit.line(X(-SWEEP), Y(0), X(SWEEP), Y(0), 'var(--c-stage-muted)', 1);
    kit.line(X(0), box.y, X(0), box.y + box.height, 'var(--c-stage-muted)', 1);
    kit.text(box.x - 20, box.y - 12, 'magnetisasi / jenuh', 'k-muted');
    for (const b of [-SWEEP, 0, SWEEP]) kit.text(X(b), 210, String(b).replace('-', '−'), 'k-muted', 'middle');
    kit.text(332, 224, 'medan luar (mT)', 'k-muted', 'middle');
    for (const m of [-1, 1]) kit.text(box.x - 5, Y(m) + 3.5, m < 0 ? '−1' : '1', 'k-muted', 'end');
    const all = span(-SWEEP, SWEEP, 80);
    for (const side of [true, false]) kit.path(curve(all.map((b) => [X(b), Y(bulkBranch(b / 1000, side))])), COLORS.warn, 1.8);
    kit.path(curve(all.map((b) => [X(b), Y(share(v, b))])), COLORS.good, 2.2);
    kit.circle(X(field), Y(bulk), 4, COLORS.warn, '#ffffff');
    kit.circle(X(field), Y(nano), 4, COLORS.good, '#ffffff');
    kit.text(332, 240, 'jingga: magnet biasa', 'k-muted', 'middle', COLORS.warn);
    kit.text(332, 254, 'hijau: butir nano', 'k-muted', 'middle', COLORS.good);
    const zero = Math.abs(field) < 8;
    const lag = Math.sign(bulk) !== Math.sign(field) && !zero;
    kit.text(12, 18, `Medan ${formatNumber(Math.abs(field), 0)} mT ${zero ? '' : field > 0 ? 'ke atas' : 'ke bawah'}`.trim(), 'k-strong');
    kit.text(12, 34, `magnet biasa ${percent(Math.abs(bulk))}, nano ${percent(zero ? 0 : Math.abs(nano))}`, 'k-text');
    const [status, tone] = zero ? ['Medan nol: magnet biasa tetap bermagnet, butir nano tidak', COLORS.good]
      : lag ? ['Medan sudah berbalik, magnet biasa belum ikut', COLORS.warn] : ['Medan bekerja: keduanya bermagnet searah medan', undefined];
    kit.text(200, 272, status as string, 'k-strong', 'middle', tone);
    kit.text(200, 288, 'Biru: medan luar. Kurva magnet biasa adalah contoh.', 'k-muted', 'middle');
    return {
      formulaHtml: `pada medan nol: magnet biasa <b>${formatNumber(bulkBranch(0, true) * 100, 1)}%</b>, butir nano <b>0%</b>`,
      items: [
        { label: 'Medan luar', value: formatNumber(field, 0).replace('-', '−'), unit: 'mT' },
        { label: 'Magnet biasa, M / Mₛ', value: formatNumber(bulk, 2).replace('-', '−') },
        { label: 'Butir nano, M / Mₛ', value: formatNumber(nano, 2).replace('-', '−') },
      ],
      note: 'Berlaku bila medannya berubah jauh lebih lambat daripada arah butir membalik. Tingkat Lanjut menghitung waktunya.',
    };
  };

  const run = runner<Values>({ topic: 'curve', field: 50, size: 10, temperature: 300 }, (v) => (v.topic === 'curve' ? 0.6 : CYCLE / 4), (v, t) => {
    kit.clear();
    return v.topic === 'curve' ? single(v, t) : compare(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
