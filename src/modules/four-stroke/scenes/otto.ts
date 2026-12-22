// Menengah level: the ideal Otto cycle on a p-V diagram with its efficiency.
import { GAMMA, ottoEfficiency } from '../../../core/physics/otto';
import { formatFixed, formatNumber } from '../../../core/format';
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';

export function createScene(host: HTMLElement): Scene<{ ratio: number }> {
  const kit = createKit(host, 'Diagram tekanan terhadap volume siklus Otto ideal');
  return animatedScene(kit, { ratio: 8 }, ({ ratio }, time) => {
    const efficiency = ottoEfficiency(ratio);
    const top = 3.5 * ratio ** GAMMA; // peak pressure after combustion, relative to intake (illustrative)
    const X = (v: number) => 40 + v * 340;
    const Y = (p: number) => 250 - (p / top) * 215;
    const points: [number, number][] = [];
    const n = 30;
    const vMin = 1 / ratio;
    for (let i = 0; i <= n; i++) { const v = 1 - (1 - vMin) * (i / n); points.push([v, v ** -GAMMA]); }
    for (let i = 0; i <= n; i++) { const v = vMin + (1 - vMin) * (i / n); points.push([v, top * (vMin / v) ** GAMMA]); }
    points.push([1, 1]);
    kit.clear();
    kit.line(40, 250, 390, 250, 'var(--c-stage-muted)', 1);
    kit.line(40, 30, 40, 250, 'var(--c-stage-muted)', 1);
    kit.text(46, 30, 'tekanan', 'k-muted');
    kit.text(390, 266, 'volume', 'k-muted', 'end');
    kit.path(points.map(([v, p], i) => `${i ? 'L' : 'M'} ${X(v).toFixed(1)} ${Y(p).toFixed(1)}`).join(' '), '#fb923c', 2.5);
    const [v, p] = points[Math.floor((time * 16) % points.length)];
    kit.circle(X(v), Y(p), 6, '#facc15');
    kit.text(200, 290, `rasio kompresi ${formatNumber(ratio, 1)} : 1, efisiensi ideal ${formatFixed(efficiency * 100, 1)}%`, 'k-strong', 'middle');
    return {
      formulaHtml: `η = 1 − r<sup>(1−γ)</sup> = 1 − ${formatNumber(ratio, 1)}<sup>−0,4</sup> = <b>${formatFixed(efficiency * 100, 1)}%</b>`,
      items: [
        { label: 'Rasio kompresi (r)', value: formatNumber(ratio, 1) },
        { label: 'Efisiensi ideal (η)', value: formatFixed(efficiency * 100, 1), unit: '%' },
      ],
      note: 'γ = 1,4. Mesin nyata jauh di bawah efisiensi ideal karena gesekan dan rugi panas. Tinggi puncak grafik hanya ilustrasi.',
    };
  });
}
