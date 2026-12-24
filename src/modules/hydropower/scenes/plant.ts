// Menengah level: falling water drives a turbine and a generator; a narrow pipe wastes part of the head.
import { plant, turbinesFor } from '../../../core/physics/hydropower';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  head: number; // m
  flow: number; // m³/s
  diameter: number; // m
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 150, scale: 1, yaw: 0.24, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Air dari waduk turun lewat pipa pesat, memutar turbin dan generator, lalu listriknya mengalir ke rumah', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { head: 80, flow: 40, diameter: 3.5 };
  let time = 0;

  const draw = (): Readout => {
    const p = plant(v.head, v.flow, v.diameter);
    const MW = p.power / 1e6;
    const homes = Number(p.homes.toPrecision(2));

    kit.clear();
    const level = 18 + 52 * Math.sqrt(v.head / 400); // px, height of the lake above the ground line
    const floor = -62;
    view.box([0, floor - 6, 0], [196, 12, 76], COLORS.rock, { bias: -500 });
    view.prism([[-98, floor], [-20, floor], [-56, level - 24], [-98, level - 24]], 0, 70, COLORS.grass, { bias: -300 });
    view.box([-80, level - 13, 0], [36, 22, 68], COLORS.water, { opacity: 0.75, bias: -100 });
    view.prism([[-62, level - 28], [-44, level - 28], [-55, level + 8], [-62, level + 8]], 0, 70, COLORS.dam, { bias: -60 });
    // penstock with moving water
    const path: Vec3[] = [[-66, level - 18, 20], [-50, level - 20, 20], [-4, floor + 14, 20], [16, floor + 14, 20]];
    const wide = 3 + v.diameter * 1.8;
    view.line(path, COLORS.pipe, wide + 3, { bias: 100 });
    view.line(path, COLORS.water, wide, { bias: 101 });
    const lengths = path.slice(1).map((b, i) => Math.hypot(b[0] - path[i][0], b[1] - path[i][1]));
    const total = lengths.reduce((sum, l) => sum + l, 0);
    const along = (distance: number): Vec3 => {
      let rest = distance;
      let i = 0;
      while (i < lengths.length - 1 && rest > lengths[i]) { rest -= lengths[i]; i += 1; }
      const [a, b] = [path[i], path[i + 1]];
      const f = rest / lengths[i];
      return [a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1]), 20];
    };
    for (let i = 0; i < 14; i += 1) view.ball(along(((i / 14) * total + time * (6 + p.speed * 5)) % total), 1.7, COLORS.foam, { bias: 105 });
    // power house, open at the front
    view.box([26, floor + 27, -20], [50, 54, 6], COLORS.plant, { bias: -80 });
    view.box([26, floor + 57, 0], [56, 5, 50], COLORS.plant, { bias: 40 });
    const turn = time * (1.5 + Math.sqrt(v.head) * 0.35);
    view.cylinder([26, floor + 6, 20], 11, 13, COLORS.water, { bias: 110 });
    for (let i = 0; i < 6; i += 1) {
      const a = turn + (i * Math.PI) / 3;
      if (Math.sin(a) > -0.2) view.line([[26 + 11 * Math.cos(a), floor + 7, 20 + 11 * Math.sin(a)], [26 + 11 * Math.cos(a + 0.35), floor + 18, 20 + 11 * Math.sin(a + 0.35)]], '#e0f2fe', 2.2, { bias: 125 });
    }
    view.cylinder([26, floor + 19, 20], 2.5, 12, '#e2e8f0', { bias: 112 });
    view.cylinder([26, floor + 31, 20], 13, 15, COLORS.generator, { bias: 114 });
    for (let i = 0; i < 6; i += 1) {
      const a = turn + (i * Math.PI) / 3;
      view.line([[26, floor + 46.5, 20], [26 + 10 * Math.cos(a), floor + 46.5, 20 + 10 * Math.sin(a)]], '#78350f', 1.4, { bias: 130 });
    }
    // tail water
    view.box([68, floor + 1.5, 28], [60, 3, 18], COLORS.water, { bias: -40 });
    for (let i = 0; i < 4; i += 1) {
      const x = 40 + ((i * 14 + time * 14) % 56);
      view.line([[x, floor + 3.4, 24 + (i % 2) * 7], [x + 6, floor + 3.4, 24 + (i % 2) * 7]], COLORS.foam, 1.6, { bias: 10 });
    }
    // power line and homes
    const mast: Vec3 = [62, floor + 62, -20];
    view.line([[57, floor, -20], [62, floor + 66, -20], [67, floor, -20]], COLORS.dam, 1.8, { bias: 20 });
    view.line([[55, floor + 58, -20], [69, floor + 58, -20]], COLORS.dam, 1.8, { bias: 20 });
    view.line([[40, floor + 60, -10], [55, floor + 58, -20]], '#fde047', 1.3, { bias: 60 });
    view.line([[69, floor + 58, -20], [80, floor + 42, -22], [90, floor + 30, -24]], '#fde047', 1.3, { bias: 60 });
    const glow = 0.75 + 0.25 * Math.sin(time * 6);
    view.ball([mast[0] + 7 + 21 * ((time * 0.7) % 1), floor + 58 - 28 * ((time * 0.7) % 1), -21], 2, '#fde047', { bias: 70, opacity: glow });
    for (const [x, z] of [[92, -26], [78, -8], [92, 6]] as const) {
      view.box([x, floor + 7, z], [13, 14, 11], COLORS.house, { bias: 10 });
      view.prism([[x - 8, floor + 14], [x + 8, floor + 14], [x, floor + 22]], z, 13, COLORS.roof, { bias: 14 });
      view.box([x, floor + 7, z + 5.8], [4, 5, 0.6], '#fef08a', { bias: 16 });
    }
    view.label([-80, level, 0], 'k-text', 'waduk', { dy: -12 });
    view.label([-34, (level + floor) / 2, 20], 'k-text', 'pipa pesat', { dx: -8, dy: 8, anchor: 'end', fill: '#7dd3fc' });
    view.label([26, floor + 58, 20], 'k-text', 'generator', { dy: -14, fill: '#fcd34d' });
    view.label([26, floor, 40], 'k-text', 'turbin', { dy: 12, fill: '#7dd3fc' });
    view.paint(kit.layer);

    const yMax = niceMax(plant(v.head, 60, v.diameter).ideal / 1e6);
    const { X, Y } = axes(kit, GRAPH, 60, yMax, 'debit (m³/s)', 'daya (MW)');
    const curve = (value: (flow: number) => number) => `M ${Array.from({ length: 31 }, (_, i) => `${X(i * 2).toFixed(1)} ${Y(value(i * 2) / 1e6).toFixed(1)}`).join(' L ')}`;
    kit.line(X(0), Y(0), X(60), Y(plant(v.head, 60, v.diameter).ideal / 1e6), COLORS.muted, 1.4, '4 3');
    kit.path(curve((flow) => plant(v.head, flow, v.diameter).power), COLORS.good, 2);
    kit.circle(X(v.flow), Y(MW), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'putus-putus: tanpa gesekan', 'k-muted', 'middle');

    const share = p.loss / v.head;
    kit.text(12, 18, `Daya listrik ${formatNumber(MW, 1)} MW`, 'k-strong');
    kit.text(388, 18, `≈ ${formatNumber(homes, 0)} rumah`, 'k-strong', 'end', '#fde047');
    kit.text(12, 34, `air di pipa ${formatNumber(p.speed, 1)} m/s`, 'k-text');
    kit.text(200, 272, share > 0.05 ? `Pipa terlalu sempit: ${formatNumber(share * 100, 0)}% tinggi jatuhnya hilang` : 'Pipanya cukup lebar, hampir semua tinggi jatuh terpakai', 'k-strong', 'middle', share > 0.05 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Gambar tidak sesuai skala; ketinggiannya dimampatkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `P = η ρ g Q (H − h<sub>gesek</sub>) = 0,9 × 1000 × 9,81 × ${formatNumber(v.flow, 0)} × ${formatNumber(v.head - p.loss, 1)} = <b>${formatNumber(MW, 1)} MW</b>`,
      items: [
        { label: 'Tinggi jatuh yang hilang di pipa', value: formatNumber(p.loss, 2), unit: 'm' },
        { label: 'Laju air di pipa', value: formatNumber(p.speed, 1), unit: 'm/s' },
        { label: 'Turbin yang cocok', value: turbinesFor(v.head).join(' atau '), unit: '' },
      ],
      note: 'Contoh: efisiensi 90%, faktor gesek 0,015, panjang pipa dua kali tinggi jatuh, dan pemakaian rata-rata 200 W tiap rumah.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
