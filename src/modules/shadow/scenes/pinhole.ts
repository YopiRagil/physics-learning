// Lanjut level: a box with a tiny hole makes an upside-down picture. The best hole is neither large nor very small.
import { bestHole, pinhole } from '../../../core/physics/shadow';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  distance: number; // m
  depth: number; // cm
  hole: number; // mm
}

const TREE = 1.6; // m
const WIDEST = 3; // mm
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 150, scale: 1, yaw: 0.65, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Kotak dengan lubang kecil dan gambar pohon terbalik di dalamnya, serta grafik kekaburan terhadap lebar lubang', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { distance: 4, depth: 20, hole: 0.5 };
  let time = 0;

  const draw = (): Readout => {
    const now = pinhole(TREE, v.distance, v.depth / 100, v.hole / 1000);
    const best = bestHole(v.depth / 100);

    kit.clear();
    const hole = 8;
    const back = hole + 20 + v.depth * 1.3;
    const object = -30 - 60 * (v.distance / 10) ** 0.5;
    const small = Math.min(36, 14 + 300 * now.picture * 0.5); // px, half height of the picture
    const tall = 34;
    // tree: trunk and crown, drawn upright outside and upside down on the back wall
    const tree = (x: number, size: number, opacity: number, shift: number, sideways: number, bias: number) => {
      const p = (y: number, z: number): Vec3 => [x, size * y + shift, Math.abs(size) * z + sideways];
      view.face([p(-1, -0.12), p(-0.2, -0.12), p(-0.2, 0.12), p(-1, 0.12)], '#a16207', { opacity, bias });
      view.face([p(-0.3, -0.55), p(0.35, -0.42), p(1, 0), p(0.35, 0.42), p(-0.3, 0.55)], '#22c55e', { opacity, bias: bias + 0.2 });
    };
    tree(object, tall, 1, 0, 0, 0);
    const size = 46;
    view.face([[back, -size, -size], [back, size, -size], [back, size, size], [back, -size, size]], '#f1f5f9', { bias: -80 });
    view.face([[hole, -size, -size], [back, -size, -size], [back, -size, size], [hole, -size, size]], '#475569', { bias: -90 });
    view.face([[hole, -size, -size], [back, -size, -size], [back, size, -size], [hole, size, -size]], '#334155', { bias: -95 });
    view.line([[hole, size, size], [back, size, size], [back, -size, size], [hole, -size, size], [hole, size, size], [hole, size, -size], [back, size, -size], [back, size, size]], '#94a3b8', 1.4, { bias: 90 });
    view.line([[hole, size, -size], [hole, -size, -size], [hole, -size, size]], '#94a3b8', 1.4, { bias: 80 });
    view.face([[hole, -size, -size], [hole, size, -size], [hole, size, size], [hole, -size, size]], '#64748b', { opacity: 0.35, bias: 70 });
    const blur = Math.min(14, 25 * small * ((now.spot - pinhole(TREE, v.distance, v.depth / 100, best).spot) / now.picture));
    const copies = blur < 1 ? 1 : 9;
    for (let i = 0; i < copies; i += 1) tree(back - 0.5, -small, copies === 1 ? 0.95 : 0.22, blur * Math.sin(i * 2.4) * Math.sqrt(i / 9), blur * Math.cos(i * 2.4) * Math.sqrt(i / 9), -70 + i * 0.1);
    for (const side of [-1, 1]) {
      view.line([[object, side * tall, 0], [hole, 0, 0], [back, -side * small, 0]], side > 0 ? '#22c55e' : '#d97706', 1.4, { bias: 100 });
      for (let i = 0; i < 3; i += 1) {
        const f = (time * 0.4 + i / 3) % 1;
        const x = object + f * (back - object);
        view.ball([x, x < hole ? (side * tall * (hole - x)) / (hole - object) : (-side * small * (x - hole)) / (back - hole), 0], 2.2, COLORS.light, { bias: 110 });
      }
    }
    view.ball([hole, 0, 0], 1.6 + v.hole, '#0f172a', { bias: 95 });
    view.paint(kit.layer);

    const spot = (d: number) => pinhole(TREE, v.distance, v.depth / 100, d / 1000).spot * 1000;
    const most = niceMax(Math.max(2 * spot(best * 1000), spot(WIDEST)));
    const { X, Y } = axes(kit, GRAPH, WIDEST, most, 'lebar lubang (mm)', 'bintik kabur (mm)');
    kit.path(`M ${Array.from({ length: 101 }, (_, i) => i / 100).map((q) => 0.05 + q * (WIDEST - 0.05)).filter((d) => spot(d) <= most).map((d) => `${X(d).toFixed(1)} ${Y(spot(d)).toFixed(1)}`).join(' L ')}`, COLORS.light, 2.2);
    kit.line(X(best * 1000), Y(0), X(best * 1000), Y(most), COLORS.good, 1, '4 4');
    kit.circle(X(v.hole), Y(Math.min(most, now.spot * 1000)), 4.5, '#ffffff', '#0f172a');

    const ratio = (v.hole / 1000) / best;
    kit.text(12, 18, `Gambar ${formatFixed(now.picture * 100, 1)} cm, terbalik`, 'k-strong', 'start', COLORS.good);
    kit.text(388, 18, `lubang ${formatNumber(v.hole, 1)} mm`, 'k-strong', 'end', COLORS.light);
    kit.text(12, 34, `tiap titik menjadi bintik ${formatFixed(now.spot * 1000, 1)} mm`, 'k-text');
    kit.text(200, 272, ratio > 1.6 ? 'Lubang terlalu besar: gambarnya terang tetapi kabur' : ratio < 0.6 ? 'Lubang terlalu kecil: cahaya menyebar dan gambarnya redup' : 'Lubang pas: gambarnya paling tajam', 'k-strong', 'middle', ratio > 1.6 || ratio < 0.6 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Garis hijau pada grafik: lebar lubang yang disarankan.', 'k-muted', 'middle');
    return {
      formulaHtml: `tinggi gambar = tinggi pohon × f / jarak = ${formatNumber(TREE, 1)} m × ${formatNumber(v.depth, 0)} cm / ${formatNumber(v.distance, 1)} m = <b>${formatFixed(now.picture * 100, 1)} cm</b>`,
      items: [
        { label: 'Kabur karena lebar lubang', value: formatFixed(now.shade * 1000, 2), unit: 'mm' },
        { label: 'Kabur karena difraksi', value: formatFixed(now.spread * 1000, 2), unit: 'mm' },
        { label: 'Lebar lubang yang disarankan', value: formatFixed(best * 1000, 2), unit: 'mm' },
        { label: 'Bagian cahaya dibanding lubang 1 mm', value: formatFixed(100 * v.hole ** 2, 0), unit: '%' },
      ],
      note: `Pohon contoh setinggi ${formatNumber(TREE, 1)} m. Difraksi dihitung untuk cahaya hijau (550 nm), dan kedua sebab kabur dijumlahkan begitu saja. Lebar lubang dan kekaburan dibanding lubang terbaik digambar jauh lebih besar.`,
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
