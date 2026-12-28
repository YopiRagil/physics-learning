// Dasar level: a cube built from small cubes, and an ant that keeps its shape while it grows.
import { ANT, antLoad, grown } from '../../../core/physics/scaling-laws';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, GRAPH, LENGTH, runner, span, stage } from './view';

interface Values { topic: 'cube' | 'ant'; cube: number; ant: number }

const mass = (kg: number) => (kg < 1e-3 ? { value: formatNumber(kg * 1e6, 0), unit: 'mg' } : { value: formatNumber(kg * 1e3, 1), unit: 'g' });

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 198, scale: 1, yaw: 0.45, pitch: 0.35 };
  const { kit, view, svg } = stage(host, 'Kubus atau semut yang diperbesar, dan grafik akibatnya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.3, pitch: [0.12, 0.6] });

  const cube = (v: Values, t: number): Readout => {
    const k = v.cube;
    const unit = 19;
    const total = k ** 3;
    const { area } = grown(k);
    const pace = (LENGTH - 1.5) / total; // s between two small cubes
    view.box([5, -3, 0], [204, 6, 128], COLORS.ground, { bias: -400 });
    view.box([-82, unit / 2, 30], [unit, unit, unit], COLORS.length);
    let placed = 0;
    for (let j = 0; j < k; j += 1) for (let l = 0; l < k; l += 1) for (let i = 0; i < k; i += 1) {
      const age = (t - (j * k * k + l * k + i) * pace) / Math.min(0.7, Math.max(0.35, pace));
      if (age <= 0) continue;
      if (age >= 1) placed += 1;
      const drop = age >= 1 ? 0 : 60 * (1 - age ** 2);
      const at: Vec3 = [18 + (i - (k - 1) / 2) * unit, (j + 0.5) * unit + drop, (l - (k - 1) / 2) * unit];
      view.box(at, [unit - 1, unit - 1, unit - 1], j % 2 ? '#fb923c' : '#f59e0b');
    }
    view.label([-82, unit, 30], 'k-text', 'semula', { dy: -12, fill: COLORS.length });
    if (placed === total) view.label([18 - (k * unit) / 2, 0, (k * unit) / 2], 'k-text', `${k} kali lebih panjang`, { dy: 20, anchor: 'start', fill: COLORS.volume });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 5, 125, 'panjang (kali)', 'berapa kali semula');
    for (const [power, color] of [[1, COLORS.length], [2, COLORS.area], [3, COLORS.volume]] as const) {
      kit.path(curve(span(0, 5).map((x) => [X(x), Y(x ** power)])), color, 2.2);
      kit.circle(X(k), Y(k ** power), 3.5, color, '#0f172a');
    }
    kit.text(326, 240, 'jingga: volume, berat', 'k-muted', 'middle', COLORS.volume);
    kit.text(326, 254, 'kuning: luas', 'k-muted', 'middle', COLORS.area);
    kit.text(12, 18, `Panjang rusuk ${k} kali semula`, 'k-strong');
    kit.text(388, 18, `${placed} kubus kecil`, 'k-strong', 'end', COLORS.volume);
    kit.text(12, 34, `luas ${area} kali, volume ${total} kali`, 'k-text');
    kit.text(200, 272, placed < total ? 'Kubus besar disusun dari kubus kecil' : k === 1 ? 'Belum diperbesar: semuanya masih 1 kali' : `Volume tumbuh ${total} kali, luasnya hanya ${area} kali`, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Bahannya sama, jadi beratnya tumbuh seperti volume.', 'k-muted', 'middle');
    return {
      formulaHtml: `luas: k² = ${k}² = <b>${area}</b>,&nbsp; volume: k³ = ${k}³ = <b>${total}</b>`,
      items: [
        { label: 'Luas permukaan (rusuk semula 1 cm)', value: formatNumber(6 * area, 0), unit: 'cm²' },
        { label: 'Volume', value: formatNumber(total, 0), unit: 'cm³' },
        { label: 'Luas untuk tiap cm³', value: formatNumber(6 / k, 1), unit: 'cm²' },
      ],
      note: 'Perbandingan k, k², dan k³ berlaku untuk semua bentuk, asalkan bentuknya tidak berubah.',
    };
  };

  const ant = (v: Values, t: number): Readout => {
    const k = 1 + (v.ant - 1) * clamp(t / 4);
    const load = antLoad(k);
    const fallen = load < 0;
    const sink = fallen ? clamp(-load / 0.1) : 0;
    const lift = load > 0.005 ? 3 * Math.sin(t * 3) * clamp((t - 4) * 2) * clamp((LENGTH - t) * 2) : 0;
    const high = 26 * (1 - 0.6 * sink) + lift;
    view.box([0, -3, 0], [214, 6, 110], COLORS.ground, { bias: -400 });
    // six legs, thick enough to be seen; the picture always shows the ant at the same size
    for (const side of [-1, 1]) for (const [i, dx] of [-16, 0, 16].entries()) {
      const out = side * (26 + 10 * sink);
      const foot = dx * 2.1 + (i - 1) * 4;
      view.line([[dx * 0.5, high, side * 5], [dx * 1.3, high + 13 * (1 - sink), side * 16], [foot, 0, out]], '#b45309', 3, { bias: side > 0 ? 6 : -6 });
    }
    const [head, chest, tail]: Vec3[] = [[36, high + 3, 0], [6, high, 0], [-34, high + 2, 0]];
    view.ball(tail, 20, '#92400e');
    view.ball(chest, 11, '#b45309', { bias: 2 });
    view.ball(head, 13, '#b45309', { bias: 4 });
    view.ball([head[0] + 6, head[1] + 4, 9], 2.4, '#0f172a', { bias: 20 });
    for (const side of [-1, 1]) view.line([[head[0] + 6, head[1] + 9, side * 4], [head[0] + 18, head[1] + 20, side * 10], [head[0] + 28, head[1] + 14, side * 12]], '#b45309', 1.6, { bias: 10 });
    if (load > 0.005) {
      const side = 27 * load ** (1 / 3);
      view.box([8, high + 26 + side / 2, 0], [side, side, side], COLORS.good, { bias: 12 });
    }
    // a 1 cm ruler shrinks as the ant grows
    const ruler = (0.01 / (ANT.length * k)) * 92;
    view.box([-ruler / 2 - 10 + 92, 2, 50], [ruler, 4, 5], COLORS.area, { bias: 30 });
    view.label([82, 0, 50], 'k-text', 'batang 1 cm', { dy: 18, anchor: 'end', fill: COLORS.area });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 15, 10, 'panjang (kali)', 'beban / berat tubuh');
    kit.path(curve(span(1, 10).map((x) => [X(x), Y(antLoad(x))])), COLORS.good, 2.2);
    kit.line(X(10), Y(0), X(15), Y(0), COLORS.bad, 3);
    kit.circle(X(k), Y(Math.max(0, load)), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hijau: beban terberat', 'k-muted', 'middle', COLORS.good);
    kit.text(326, 254, 'merah: tidak bisa berdiri', 'k-muted', 'middle', COLORS.bad);
    const grams = ANT.mass * k ** 3;
    const body = mass(grams);
    const just = Math.abs(load) <= 0.005;
    const held = formatNumber(Math.max(0, load), 1);
    kit.text(12, 18, `Semut ${formatNumber(k, 1)} kali lebih panjang`, 'k-strong');
    kit.text(388, 18, fallen ? 'roboh' : just ? 'beban 0' : `beban ${held} kali berat`, 'k-strong', 'end', fallen ? COLORS.bad : COLORS.good);
    kit.text(12, 34, `panjang ${formatNumber(ANT.length * k * 100, 1)} cm, massa ${body.value} ${body.unit}`, 'k-text');
    kit.text(200, 272, fallen ? 'Kakinya tidak kuat menahan tubuhnya sendiri' : just ? 'Kakinya pas menahan tubuh, tanpa beban' : load >= 1 ? `Masih sanggup memikul ${held} kali berat tubuhnya` : `Bebannya tinggal ${held} kali berat tubuhnya`, 'k-strong', 'middle', fallen ? COLORS.bad : load >= 1 ? COLORS.good : COLORS.area);
    kit.text(200, 288, 'Semut selalu digambar sama besar. Batang 1 cm menunjukkan skalanya.', 'k-muted', 'middle');
    return {
      formulaHtml: `beban / berat = ${ANT.legs} / k − 1 = ${ANT.legs} / ${formatNumber(k, 1)} − 1 = <b>${formatNumber(load, 1)}</b>`,
      items: [
        { label: 'Kekuatan kaki', value: formatNumber(k ** 2, 0), unit: 'kali semula' },
        { label: 'Berat tubuh', value: formatNumber(k ** 3, 0), unit: 'kali semula' },
        { label: 'Beban terberat', value: fallen || just ? '0' : mass(grams * load).value, unit: fallen || just ? '' : mass(grams * load).unit },
      ],
      note: 'Ukuran semut adalah angka contoh. Bentuk dan bahan tubuhnya dianggap tidak berubah saat membesar.',
    };
  };

  const run = runner<Values>({ topic: 'cube', cube: 3, ant: 1 }, (v, t) => {
    kit.clear();
    return v.topic === 'cube' ? cube(v, t) : ant(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
