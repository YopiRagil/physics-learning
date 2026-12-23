// Menengah level: the ideal Otto cycle on a flat p-V diagram with its efficiency; a 3D cylinder beside it holds the same gas volume.
import { GAMMA, ottoEfficiency } from '../../../core/physics/otto';
import { formatFixed, formatNumber } from '../../../core/format';
import { animatedScene } from '../../../core/scene-kit';
import { stage } from '../../../core/stage3d';
import type { Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { openWall } from './draw';

const CYLINDER = { radius: 34, height: 110 }; // px; the height holds the largest gas volume

export function createScene(host: HTMLElement): Scene<{ ratio: number }> {
  const camera: Camera = { cx: 334, cy: 184, scale: 1, yaw: 0, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Diagram tekanan terhadap volume siklus Otto ideal dan silinder dengan piston pada keadaan yang sama', camera);
  const scene = animatedScene(kit, { ratio: 8 }, ({ ratio }, time) => {
    const efficiency = ottoEfficiency(ratio);
    const top = 3.5 * ratio ** GAMMA; // peak pressure after combustion, relative to intake (illustrative)
    const X = (v: number) => 40 + v * 215;
    const Y = (p: number) => 250 - (p / top) * 215;
    const points: [number, number][] = [];
    const n = 30;
    const vMin = 1 / ratio;
    for (let i = 0; i <= n; i++) { const v = 1 - (1 - vMin) * (i / n); points.push([v, v ** -GAMMA]); }
    for (let i = 0; i <= n; i++) { const v = vMin + (1 - vMin) * (i / n); points.push([v, top * (vMin / v) ** GAMMA]); }
    points.push([1, 1]);
    kit.clear();
    kit.line(40, 250, 262, 250, 'var(--c-stage-muted)', 1);
    kit.line(40, 30, 40, 250, 'var(--c-stage-muted)', 1);
    kit.text(46, 30, 'tekanan', 'k-muted');
    kit.text(262, 266, 'volume', 'k-muted', 'end');
    kit.path(points.map(([v, p], i) => `${i ? 'L' : 'M'} ${X(v).toFixed(1)} ${Y(p).toFixed(1)}`).join(' '), '#fb923c', 2.5);
    const index = Math.floor((time * 16) % points.length);
    const [v, p] = points[index];
    kit.circle(X(v), Y(p), 6, '#facc15');
    // the gas is always at the top, between the head and the piston; its height is proportional to the volume
    const { radius, height } = CYLINDER;
    const burnt = index > n && index <= 2 * n + 1;
    const piston = height * (1 - v);
    openWall(view, [0, -18, 0], radius + 2, height + 18);
    view.cylinder([0, piston - 16, 0], radius, 16, '#94a3b8');
    view.cylinder([0, -40, 0], 6, piston + 24, '#cbd5e1', { bias: -200 });
    view.cylinder([0, piston, 0], radius, height - piston, burnt ? '#fb923c' : '#a78bfa', { bias: 60, opacity: 0.5 });
    view.cylinder([0, height, 0], radius + 5, 10, '#64748b', { bias: 260 });
    view.label([0, height + 10, 0], 'k-text', burnt ? 'usaha' : 'kompresi', { dy: -20 });
    view.label([0, -40, 0], 'k-muted', 'volume gas sama', { dy: 18 });
    view.label([0, -40, 0], 'k-muted', 'dengan titik kuning', { dy: 31 });
    view.paint(kit.layer);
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
  const orbit = attachOrbit(svg, camera, () => scene.tick(0), { pitch: [0.1, 0.5] });
  return {
    ...scene,
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
