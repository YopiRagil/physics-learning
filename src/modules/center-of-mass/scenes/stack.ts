// Lanjut level: equal blocks stacked over the edge of a table, every step at the same fraction of its limit.
import { maxOverhang, stack } from '../../../core/physics/center-of-mass';
import { formatFixed, formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

const LENGTH = 95;
const TABLE = { x: 150, y: 235 };

export function createScene(host: HTMLElement): Scene<{ count: number; fraction: number }> {
  const kit = createKit(host, 'Tumpukan balok yang menjorok melewati tepi meja');
  let v = { count: 4, fraction: 100 };

  const draw = (): Readout => {
    const { steps, overhang, margin } = stack(v.count, v.fraction / 100);
    const limit = maxOverhang(v.count);
    const stands = margin >= 0;
    const height = Math.min(24, 190 / v.count);
    const topEdge = TABLE.x + overhang * LENGTH;
    kit.clear();
    kit.rect(20, TABLE.y, TABLE.x - 20, 14, '#a16207');
    kit.rect(40, TABLE.y + 14, 10, 40, '#a16207');
    let edge = topEdge;
    steps.forEach((step, k) => {
      const y = TABLE.y - (v.count - k) * height;
      kit.rect(edge - LENGTH, y, LENGTH, height - 1, stands ? '#1e40af' : '#7f1d1d', stands ? '#93c5fd' : '#fca5a5', 1);
      edge -= step * LENGTH;
    });
    const centre = TABLE.x - margin * LENGTH;
    kit.line(centre, TABLE.y - v.count * height - 8, centre, TABLE.y + 22, '#facc15', 2, '5 4');
    kit.text(centre, TABLE.y + 34, 'garis berat tumpukan', 'k-text', 'middle');
    kit.line(TABLE.x, 26, topEdge, 26, '#4ade80', 2);
    kit.line(TABLE.x, 20, TABLE.x, 32, '#4ade80', 2);
    kit.line(topEdge, 20, topEdge, 32, '#4ade80', 2);
    kit.text((TABLE.x + topEdge) / 2, 16, `${formatFixed(overhang, 3)} L`, 'k-strong', 'middle');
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
    reset: () => void draw(),
    destroy: kit.destroy,
  };
}
