// Menengah level: heat out equals heat removed plus compressor work. The width of each solid arrow grows with its power.
import { heatRemoved } from '../../../core/physics/refrigeration';
import { formatFixed, formatNumber } from '../../../core/format';
import { animatedScene } from '../../../core/scene-kit';
import { stage } from '../../../core/stage3d';
import type { Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';

export function createScene(host: HTMLElement): Scene<{ work: number; cop: number }> {
  const camera: Camera = { cx: 192, cy: 140, scale: 1, yaw: 0.16, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Aliran energi kulkas: kalor dari dalam, kerja listrik, dan kalor ke ruangan', camera);
  const scene = animatedScene(kit, { work: 100, cop: 2.5 }, ({ work, cop }, time) => {
    const cold = heatRemoved(work, cop);
    const hot = cold + work;
    const DEPTH = 18;
    /** Solid arrow with dots that move along it. */
    const flow = ([x0, y0]: [number, number], [x1, y1]: [number, number], power: number, color: string, bias: number) => {
      const half = (4 + (power / 1800) * 30) / 2;
      const length = Math.hypot(x1 - x0, y1 - y0);
      const [ux, uy] = [(x1 - x0) / length, (y1 - y0) / length];
      const neck = length - 13;
      const at = (along: number, side: number): [number, number] => [x0 + ux * along - uy * side, y0 + uy * along + ux * side];
      view.prism([at(0, half), at(0, -half), at(neck, -half), at(neck, half)], 0, DEPTH, color, { bias });
      view.prism([at(neck, half + 6), at(neck, -half - 6), at(length, 0)], 0, DEPTH, color, { bias: bias + 1 });
      for (let i = 0; i < 3; i++) {
        const [x, y] = at(((time * 0.6 + i / 3) % 1) * (neck - 4) + 2, 0);
        view.ball([x, y, DEPTH / 2 + 3], 3.5, '#f8fafc', { bias: bias + 40 });
      }
    };
    const place = (y: number, color: string, text: string) => {
      const size: Vec3 = [190, 42, 46];
      view.box([0, y, 0], size, color, { bias: y > 0 ? 300 : -300 });
      view.label([0, y, size[2] / 2], 'k-strong', text, { dy: 4 });
    };
    kit.clear();
    place(98, '#a83232', `Ruangan: Qh = ${formatNumber(hot, 0)} W`);
    place(-98, '#2750b8', `Dalam kulkas: Qc = ${formatNumber(cold, 0)} W`);
    flow([0, -78], [0, -18], cold, '#60a5fa', -100);
    flow([0, 18], [0, 72], hot, '#ef4444', 100);
    flow([140, 0], [28, 0], work, '#facc15', 0);
    view.cylinder([0, -19, 0], 26, 36, '#64748b', { bias: 20 });
    view.label([0, 0, 26], 'k-text', 'Kompresor', { dy: 6 });
    view.label([140, 0, 0], 'k-strong', `W = ${work} W`, { dy: -20 });
    view.paint(kit.layer);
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
  const orbit = attachOrbit(svg, camera, () => scene.tick(0), { yaw: 0.3, pitch: [0.1, 0.3] });
  return {
    ...scene,
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
