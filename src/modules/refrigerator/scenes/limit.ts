// Lanjut level: the Carnot limit of the coefficient of performance.
import { carnotCop } from '../../../core/physics/refrigeration';
import { formatFixed } from '../../../core/format';
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';

const X = (cold: number): number => 40 + ((cold + 30) / 40) * 340;
const Y = (cop: number): number => 240 - (Math.min(cop, 30) / 30) * 200;

export function createScene(host: HTMLElement): Scene<{ cold: number; hot: number }> {
  const kit = createKit(host, 'Grafik COP maksimum terhadap suhu dalam kulkas');
  return animatedScene(kit, { cold: 4, hot: 35 }, ({ cold, hot }, time) => {
    const cop = carnotCop(cold, hot);
    let d = '';
    for (let t = -30; t <= 10; t += 1) d += `${d ? 'L' : 'M'} ${X(t).toFixed(1)} ${Y(carnotCop(t, hot)).toFixed(1)} `;
    kit.clear();
    kit.line(40, 240, 385, 240, 'var(--c-stage-muted)', 1);
    kit.line(40, 30, 40, 240, 'var(--c-stage-muted)', 1);
    for (const v of [0, 10, 20, 30]) kit.text(34, Y(v) + 4, String(v), 'k-muted', 'end');
    for (const t of [-30, -10, 10]) kit.text(X(t), 256, String(t).replace('-', '−'), 'k-muted', 'middle');
    kit.text(215, 272, 'suhu dalam (°C)', 'k-muted', 'middle');
    kit.text(8, 20, 'COP maksimum', 'k-muted');
    kit.path(d, '#38bdf8', 2.5);
    kit.circle(X(cold), Y(cop), 6 + 1.5 * Math.sin(time * 4), '#facc15');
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
}
