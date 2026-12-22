// Menengah level: heat out equals heat removed plus compressor work.
import { heatRemoved } from '../../../core/physics/refrigeration';
import { formatFixed, formatNumber } from '../../../core/format';
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';

export function createScene(host: HTMLElement): Scene<{ work: number; cop: number }> {
  const kit = createKit(host, 'Aliran energi kulkas: kalor dari dalam, kerja listrik, dan kalor ke ruangan');
  return animatedScene(kit, { work: 100, cop: 2.5 }, ({ work, cop }, time) => {
    const cold = heatRemoved(work, cop);
    const hot = cold + work;
    const arrow = (x1: number, y1: number, x2: number, y2: number, size: number, color: string) => {
      kit.line(x1, y1, x2, y2, color, 4 + (size / 1800) * 30);
      for (let i = 0; i < 3; i++) {
        const f = (time * 0.6 + i / 3) % 1;
        kit.circle(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, 4, '#f8fafc');
      }
    };
    kit.clear();
    arrow(200, 210, 200, 70, hot, '#ef4444');
    arrow(330, 140, 215, 140, work, '#facc15');
    kit.rect(110, 20, 180, 46, '#7f1d1d', '#f87171');
    kit.text(200, 48, `Ruangan: Qh = ${formatNumber(hot, 0)} W`, 'k-strong', 'middle');
    kit.rect(110, 214, 180, 46, '#1e3a8a', '#60a5fa');
    kit.text(200, 242, `Dalam kulkas: Qc = ${formatNumber(cold, 0)} W`, 'k-strong', 'middle');
    kit.text(345, 122, `W = ${work} W`, 'k-strong', 'middle');
    kit.text(200, 288, `COP = ${formatFixed(cop, 1)}`, 'k-strong', 'middle');
    return {
      formulaHtml: `Q<sub>h</sub> = Q<sub>c</sub> + W = ${formatNumber(cold, 0)} + ${work} = <b>${formatNumber(hot, 0)} W</b>`,
      items: [
        { label: 'Kalor diambil per detik (Qc)', value: formatNumber(cold, 0), unit: 'W' },
        { label: 'Daya listrik kompresor (W)', value: work, unit: 'W' },
        { label: 'Kalor dibuang ke ruangan (Qh)', value: formatNumber(hot, 0), unit: 'W' },
      ],
      note: 'Membuka pintu kulkas tidak mendinginkan ruangan: kalor yang dibuang lebih besar daripada yang diambil.',
    };
  });
}
