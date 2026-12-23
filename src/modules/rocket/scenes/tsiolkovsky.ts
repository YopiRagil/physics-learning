// Lanjut level: delta-v against mass ratio, compared with low orbit speed.
import { deltaV } from '../../../core/physics/rocket';
import { formatFixed, formatNumber } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { drawRocket, drawTank } from './draw';

const X = (r: number): number => 40 + ((r - 1) / 19) * 200;
const Y = (dv: number): number => 240 - (dv / 14000) * 210;

export function createScene(host: HTMLElement): Scene<{ ratio: number; exhaust: number }> {
  const camera: Camera = { cx: 318, cy: 228, scale: 1, yaw: 0.2, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Grafik tambahan kecepatan terhadap rasio massa, di samping roket dan tabung porsi bahan bakarnya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.7, pitch: [0.1, 0.7] });
  let v = { ratio: 4, exhaust: 3000 };
  let time = 0;

  const draw = (): Readout => {
    const dv = deltaV(v.exhaust, v.ratio);
    let d = '';
    for (let r = 1; r <= 20.01; r += 0.5) d += `${d ? 'L' : 'M'} ${X(r).toFixed(1)} ${Y(deltaV(v.exhaust, r)).toFixed(1)} `;
    kit.clear();
    kit.line(40, 240, 240, 240, 'var(--c-stage-muted)', 1);
    kit.line(40, 30, 40, 240, 'var(--c-stage-muted)', 1);
    kit.line(40, Y(7800), 240, Y(7800), '#4ade80', 1.5, '5 4');
    kit.text(44, Y(7800) - 6, 'orbit rendah ≈ 7,8 km/s', 'k-muted');
    for (const r of [1, 5, 10, 20]) kit.text(X(r), 256, String(r), 'k-muted', 'middle');
    kit.text(140, 272, 'rasio massa m₀/m_akhir', 'k-muted', 'middle');
    kit.text(8, 18, 'Δv', 'k-muted');
    kit.path(d, '#f87171', 2.5);
    kit.circle(X(v.ratio), Y(dv), 6, '#facc15');
    drawRocket(view, camera, [-32, 110, 0], 20, time);
    // the tube holds the whole starting mass: the orange part is the fuel
    drawTank(view, [40, 6, 0], 15, 120, 1 - 1 / v.ratio);
    view.label([40, 126, 0], 'k-muted', 'massa awal', { dy: -14 });
    view.paint(kit.layer);
    kit.rect(292, 254, 9, 9, '#fb923c', 'none', 1);
    kit.text(305, 262, 'bahan bakar', 'k-muted');
    kit.text(200, 292, `Δv = ${formatFixed(dv / 1000, 2)} km/s, bahan bakar ${formatFixed((1 - 1 / v.ratio) * 100, 0)}% massa awal`, 'k-strong', 'middle');
    return {
      formulaHtml: `Δv = v<sub>e</sub> × ln(m₀/m) = ${v.exhaust} × ln ${formatNumber(v.ratio, 1)} = <b>${formatNumber(dv, 0)} m/s</b>`,
      items: [
        { label: 'Tambahan kecepatan (Δv)', value: formatNumber(dv, 0), unit: 'm/s' },
        { label: 'Porsi bahan bakar dari massa awal', value: formatFixed((1 - 1 / v.ratio) * 100, 1), unit: '%' },
      ],
      note: 'Tanpa gravitasi dan hambatan udara. Karena itu untuk mencapai orbit sebenarnya perlu Δv lebih besar, dan roket dibuat bertingkat.',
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
