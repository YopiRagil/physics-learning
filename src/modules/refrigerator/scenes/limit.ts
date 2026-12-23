// Lanjut level: the Carnot limit of the coefficient of performance: a flat graph beside an open 3D refrigerator.
import { carnotCop } from '../../../core/physics/refrigeration';
import { formatFixed } from '../../../core/format';
import { BEHIND, headedBox } from '../../../core/picture3d';
import { animatedScene } from '../../../core/scene-kit';
import { stage } from '../../../core/stage3d';
import type { Scene } from '../../../core/types';
import { attachOrbit, type Camera, type View3d } from '../../../core/view3d';

const X = (cold: number): number => 40 + ((cold + 30) / 40) * 200;
const Y = (cop: number): number => 240 - (Math.min(cop, 30) / 30) * 200;

const FRIDGE = { width: 78, height: 136, depth: 54, wall: 5 };

/** Refrigerator with an open door; the origin is the middle of its floor. */
function drawFridge(view: View3d): void {
  const { width, height, depth, wall } = FRIDGE;
  const middle = height / 2;
  view.box([0, middle, -depth / 2], [width, height, wall], '#cbd5e1', { bias: BEHIND });
  view.box([0, wall / 2, 0], [width, wall, depth], '#cbd5e1', { bias: BEHIND / 2 });
  view.box([-width / 2, middle, 0], [wall, height, depth], '#94a3b8', { bias: 0 });
  view.box([width / 2, middle, 0], [wall, height, depth], '#94a3b8', { bias: 0 });
  for (const y of [48, 92]) view.box([0, y, 0], [width - wall, 2.5, depth - 8], '#7dd3fc', { bias: -300 + y, opacity: 0.75 });
  // food on the shelves
  view.cylinder([-20, 5, 0], 9, 24, '#f97316', { bias: -290 });
  view.box([14, 15, 0], [26, 20, 20], '#4ade80', { bias: -290 });
  view.box([-14, 59, 0], [26, 18, 20], '#facc15', { bias: -200 });
  view.ball([18, 58, 4], 8, '#ef4444', { bias: -200 });
  view.cylinder([18, 93, 0], 7, 22, '#e2e8f0', { bias: -150 });
  view.box([0, height, 0], [width + wall, wall, depth + 3], '#e2e8f0', { bias: 100 });
  // the door is hinged at the front right edge and stands open
  const open = -1.25;
  const half = width / 2;
  headedBox(view, [half + half * Math.cos(open), middle, depth / 2 - half * Math.sin(open)], [width, height, 5], open, '#cbd5e1', 200);
}

export function createScene(host: HTMLElement): Scene<{ cold: number; hot: number }> {
  const camera: Camera = { cx: 302, cy: 208, scale: 0.88, yaw: 0.28, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Grafik COP maksimum terhadap suhu dalam kulkas, di samping kulkas yang terbuka', camera);
  const scene = animatedScene(kit, { cold: 4, hot: 35 }, ({ cold, hot }, time) => {
    const cop = carnotCop(cold, hot);
    let d = '';
    for (let t = -30; t <= 10; t += 1) d += `${d ? 'L' : 'M'} ${X(t).toFixed(1)} ${Y(carnotCop(t, hot)).toFixed(1)} `;
    kit.clear();
    kit.line(40, 240, 244, 240, 'var(--c-stage-muted)', 1);
    kit.line(40, 30, 40, 240, 'var(--c-stage-muted)', 1);
    for (const v of [0, 10, 20, 30]) kit.text(34, Y(v) + 4, String(v), 'k-muted', 'end');
    for (const t of [-30, -10, 10]) kit.text(X(t), 256, String(t).replace('-', '−'), 'k-muted', 'middle');
    kit.text(140, 272, 'suhu dalam (°C)', 'k-muted', 'middle');
    kit.text(8, 20, 'COP maksimum', 'k-muted');
    kit.path(d, '#38bdf8', 2.5);
    kit.circle(X(cold), Y(cop), 6 + 1.5 * Math.sin(time * 4), '#facc15');
    drawFridge(view);
    const celsius = (t: number) => `${String(t).replace('-', '−')} °C`;
    view.label([0, FRIDGE.height, 0], 'k-text', `ruangan ${celsius(hot)}`, { dy: -20 });
    view.label([0, 78, 0], 'k-strong', celsius(cold));
    view.paint(kit.layer);
    kit.text(200, 292, `COP maksimum ${formatFixed(cop, 2)}`, 'k-strong', 'middle');
    return {
      formulaHtml: `COP<sub>maks</sub> = T<sub>c</sub> / (T<sub>h</sub> − T<sub>c</sub>) = <b>${formatFixed(cop, 2)}</b> (suhu dalam kelvin)`,
      items: [
        { label: 'COP maksimum (Carnot)', value: formatFixed(cop, 2) },
        { label: 'Daya minimum untuk memindahkan 250 W', value: formatFixed(250 / cop, 1), unit: 'W' },
      ],
      note: 'Kulkas nyata jauh di bawah batas ini.',
    };
  });
  const orbit = attachOrbit(svg, camera, () => scene.tick(0), { yaw: 0.2, pitch: [0.1, 0.35] });
  return {
    ...scene,
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
