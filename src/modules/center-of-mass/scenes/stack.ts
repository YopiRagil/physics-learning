// Lanjut level: equal blocks stacked over the edge of a table, every step at the same fraction of its limit.
import { maxOverhang, stack } from '../../../core/physics/center-of-mass';
import { formatFixed, formatNumber } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';

const LENGTH = 95;
const DEPTH = 46; // px, blocks and table
const FRONT = DEPTH / 2 + 1; // z of the weight line and the overhang, on the front faces
/** Left and right edge of the table top (height 0), px from the middle of the picture. */
const TABLE = { left: -180, edge: -50, thickness: 13, legs: 38 };

export function createScene(host: HTMLElement): Scene<{ count: number; fraction: number }> {
  const camera: Camera = { cx: 200, cy: 232, scale: 1, yaw: 0.2, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Tumpukan balok yang menjorok melewati tepi meja', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.08, 0.26] });
  let v = { count: 4, fraction: 100 };

  const draw = (): Readout => {
    const { steps, overhang, margin } = stack(v.count, v.fraction / 100);
    const limit = maxOverhang(v.count);
    const stands = margin >= 0;
    const height = Math.min(24, 185 / v.count);
    const topEdge = TABLE.edge + overhang * LENGTH;
    kit.clear();
    for (const x of [TABLE.left + 12, TABLE.left + 66]) {
      for (const z of [-1, 1]) view.box([x, -TABLE.thickness - TABLE.legs / 2, z * (DEPTH / 2 - 6)], [8, TABLE.legs, 8], '#854d0e', { bias: -900 + z });
    }
    view.box([(TABLE.left + TABLE.edge) / 2, -TABLE.thickness / 2, 0], [TABLE.edge - TABLE.left, TABLE.thickness, DEPTH], '#a16207', { bias: -500 });
    let edge = topEdge;
    steps.forEach((step, k) => {
      const level = v.count - k; // 1 = lowest; higher blocks are painted later
      view.box([edge - LENGTH / 2, (level - 0.5) * height, 0], [LENGTH, height - 0.6, DEPTH], stands ? '#3b82f6' : '#dc2626', { bias: 20 * level });
      edge -= step * LENGTH;
    });
    const top = v.count * height;
    const centre = TABLE.edge - margin * LENGTH;
    view.line([[centre, top + 8, FRONT], [centre, -22, FRONT]], '#facc15', 2, { dash: '5 4', bias: 900 });
    view.label([centre, -22, FRONT], 'k-text', 'garis berat tumpukan', { dy: 13 });
    // the overhang, measured above the stack from the table edge
    const ruler = 203;
    view.line([[TABLE.edge, ruler, FRONT], [topEdge, ruler, FRONT]], '#4ade80', 2, { bias: 900 });
    for (const x of [TABLE.edge, topEdge]) view.line([[x, ruler - 6, FRONT], [x, ruler + 6, FRONT]], '#4ade80', 2, { bias: 900 });
    view.label([(TABLE.edge + topEdge) / 2, ruler, FRONT], 'k-strong', `${formatFixed(overhang, 3)} L`, { dy: -9 });
    view.paint(kit.layer);
    const state = margin === 0 ? 'Tepat di batas: gangguan kecil merobohkannya' : stands ? 'Stabil' : 'Tidak mungkin berdiri: tumpukan roboh';
    kit.text(200, 292, state, 'k-strong', 'middle', stands ? undefined : '#f87171');
    return {
      formulaHtml: `D<sub>maks</sub> = (L/2)(1 + 1/2 + … + 1/n) = <b>${formatFixed(limit, 4)} L</b>`,
      items: [
        { label: 'Jumlah balok (n)', value: formatNumber(v.count, 0) },
        { label: 'Jorokan total', value: formatFixed(overhang, 4), unit: 'L' },
        { label: 'Jorokan maksimum', value: formatFixed(limit, 4), unit: 'L' },
        { label: 'Jarak garis berat ke tepi penopang', value: formatFixed(margin, 3), unit: 'L' },
        { label: 'Balok teratas seluruhnya di luar meja', value: overhang > 1 && stands ? 'Ya' : 'Tidak' },
      ],
      note: 'L adalah panjang satu balok. Balok dianggap identik, kaku, dan ditumpuk satu di atas satu tanpa lem. Jarak negatif berarti garis berat sudah melewati tepi penopang.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick: draw,
    reset() {
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
